/* ══════════════════════════════════════════════════════════
   بيان — speech_engine.js  محرّكُ سماع الكلام في «التدرّب بصوتك» (b273)

   🔁 **منقولٌ من أداة الدروس التفاعليّة** — `speech-engine-router.js` الإصدار 1.1.0 (٩ ديسمبر)، ومصدرُها الوحيد
      `interactive-lessons/.agents/skills/lab-module-skill/assets/speech-engine/`. أُخذت منها **المحرّكات** وحدها: سؤالُ المتصفّح
      عن السماع على الجهاز (`processLocally`)، وWhisper داخل المتصفّح بـtransformers.js. ⚠️ **تغيّرت هناك؟ قارن هنا** —
      والإصدارُ المنقول مكتوبٌ في `FROM` ليُعرف متى تأخّرت هذه.
   ⛔ **ولم يُنقل الحكم** (`evaluatePhrase`): تطابق كلَّ كلمةٍ بأقرب كلمةٍ في أيّ موضع، فالجملةُ المقلوبة تنال مئة. والحكمُ
      في `word_match.js` بمقارنة القراءة الجهريّة نفسِها · **ولا نافذةُ الموافقة**: الموافقةُ سطرٌ في اللوحة بلغة المادّة ·
      **ولا ميكروفونُ Whisper** (`ScriptProcessor`): التسجيلُ قائمٌ في اللوحة، وWhisper يقرأ ما سُجّل بعد انتهائه.

   🎯 **ترتيبُ المالك (١٠ ديسمبر):** «المحلي، إن لم يتوفر الارسال لخادم المتصفح … ثم whisper»
      ① محرّكُ المتصفّح **على الجهاز** — لا يخرج الصوت.
      ② محرّكُ المتصفّح **على خادمه** (Chrome ⇐ Google · Edge ⇐ Microsoft · Safari بحسب الجهاز) — والأداةُ تقفله افتراضاً
         (`privacy: 'on-device'`)، وبيان تفتحه بقرار المالك: «كلها عبارات اكاديمية بسيطة غرضها تعليمي». **ويُقال للطالب**
         تحت النتيجة أيُّ المحرّكين كتب ما سمع (`lines_practice.js`).
      ③ **Whisper داخل المتصفّح** (`whisper-tiny.en` · نحو ٤٠ م.ب) — بموافقة الطالب مرّةً، ويُحفظ في ذاكرة المتصفّح، ولا يخرج
         الصوت. وهو للمتصفّح بلا محرّك (Firefox) ولخادمٍ تعذّر (`network` · `service-not-allowed` · `language-not-supported`).
   ⚠️ **ويُحمَّل من خارج بيان وقت الحاجة:** المكتبةُ من jsDelivr والنموذجُ من Hugging Face. ونقلُهما إلى R2 خطوةٌ لاحقة
      (`MODEL_HOST`) — والأداةُ تتيحها.
   🔒 **ولا يُرفع شيء:** ما سُمع نصٌّ في ذاكرة اللوحة يُترك معها، كالتسجيل.
   ══════════════════════════════════════════════════════════ */

export const FROM = 'speech-engine-router.js 1.1.0';
export const LANG = 'en-US';
const LIB = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/dist/transformers.min.js';
const MODEL = 'Xenova/whisper-tiny.en';
const MODEL_HOST = null;                          // رابطُ R2 حين يُنقل النموذج إليه — وإلى ذلك Hugging Face
export const MODEL_MB = 40;

const SR = () => globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition || null;
/* أخطاءُ الخادم لا الطالب: إن وقعت مرّةً لم يُعد إليه في الجلسة، ويُعرض Whisper */
const SERVER_FAIL = new Set(['network', 'service-not-allowed', 'language-not-supported']);
let cloudBroken = false, pipe = null, loading = null;

/* أيُّ المحرّكات متاحٌ الآن — بلا طلب موافقةٍ ولا تنزيل:
   'local' · 'cloud' · 'whisper' (في الذاكرة) · 'whisper-cached' (نُزّل من قبل) · 'whisper-offer' (يحتاج موافقة) · 'none' */
export async function probe(lang = LANG){
  const R = SR();
  if(R && typeof R.available === 'function'){
    try { if(await R.available({ langs: [lang], processLocally: true }) === 'available') return 'local'; } catch(e){}
  }
  if(R && !cloudBroken) return 'cloud';
  if(pipe) return 'whisper';
  if(!globalThis.WebAssembly || !navigator.mediaDevices?.getUserMedia) return 'none';
  try { if(globalThis.caches && (await caches.keys()).some(n => /transformers/i.test(n))) return 'whisper-cached'; } catch(e){}
  return 'whisper-offer';
}

/* سماعٌ حيّ مع التسجيل: يبدأ حين يبدأ الدور ويقف حين ينتهي ⇒ { done: Promise<{ text, error }>, stop(), abort() }
   `continuous`: وقفةُ الطالب في منتصف السطر لا تُنهي السماع — يُجمع كلُّ ما ثبت حتى يُوقف */
export function listen(lang = LANG, local = false){
  const R = SR();
  if(!R) return { done: Promise.resolve({ text: null, error: 'none' }), stop(){}, abort(){} };
  const rec = new R();
  rec.lang = lang;
  if(local) rec.processLocally = true;
  rec.continuous = true;
  rec.interimResults = false;
  rec.maxAlternatives = 1;
  let parts = [], err = null, settle, guard = 0;
  const done = new Promise(res => { settle = res; });
  const end = () => {
    clearTimeout(guard);
    if(!settle) return;
    const s = settle; settle = null;
    if(err && SERVER_FAIL.has(err) && !local) cloudBroken = true;
    s(err && err !== 'no-speech' ? { text: null, error: err } : { text: parts.join(' ').trim(), error: null });
  };
  rec.onresult = ev => {
    parts = [];
    for(let i = 0; i < ev.results.length; i++) if(ev.results[i].isFinal !== false) parts.push(ev.results[i][0]?.transcript || '');
  };
  rec.onerror = ev => { err = ev.error || 'error'; };
  rec.onend = end;
  try { rec.start(); } catch(e){ err = 'start'; end(); }
  return {
    done,
    /* وبعد الإيقاف يكتب المحرّكُ آخرَ ما سمع ثمّ ينتهي — وحارسٌ إن لم ينتهِ */
    stop(){ try { rec.stop(); } catch(e){} guard = setTimeout(end, 4000); },
    abort(){ err = 'aborted'; try { rec.abort(); } catch(e){} end(); }
  };
}

export const whisperReady = () => !!pipe;

/* تنزيلُ Whisper (أو قراءتُه من ذاكرة المتصفّح) ⇒ true/false · onProgress(٠–١٠٠) */
export function loadWhisper(onProgress){
  if(pipe) return Promise.resolve(true);
  if(loading) return loading;
  const prog = {};
  loading = (async () => {
    try {
      const tf = await import(/* @vite-ignore */ LIB);
      tf.env.allowLocalModels = false;
      if(MODEL_HOST){ tf.env.allowRemoteModels = true; tf.env.remoteHost = MODEL_HOST; }
      /* بلا SharedArrayBuffer: خيطٌ واحد — كما في الأداة */
      if(tf.env.backends?.onnx?.wasm){ tf.env.backends.onnx.wasm.numThreads = 1; tf.env.backends.onnx.wasm.proxy = false; }
      pipe = await tf.pipeline('automatic-speech-recognition', MODEL, { dtype: 'q8', device: 'wasm',
        progress_callback: i => {
          if(i?.status !== 'progress' || !i.file) return;
          prog[i.file] = i.progress || 0;
          const v = Object.values(prog);
          onProgress?.(Math.round(v.reduce((a, b) => a + b, 0) / v.length));
        } });
      return true;
    } catch(e){ console.warn('[speech] تعذّر تحميل Whisper:', e); return false; }
    finally { loading = null; }
  })();
  return loading;
}

/* أفي التسجيل صوتٌ يُسمع؟ أعلى طاقةٍ في نوافذ من ٣٠ م.ث فوق ٠٫٠١ (نحو −٤٠ dB) — والميكروفونُ في غرفةٍ هادئة دونها بكثير */
export function voiced(samples, rate = 16000){
  const win = Math.round(rate * 0.03);
  for(let i = 0; i + win <= samples.length; i += win){
    let e = 0;
    for(let j = i; j < i + win; j++) e += samples[j] * samples[j];
    if(Math.sqrt(e / win) > 0.01) return true;
  }
  return false;
}

/* ما في التسجيل نصّاً — العيّناتُ قناةٌ واحدة بستّة عشر ألفاً (كما يفكّها `pcm(…, 16000)` في اللوحة) */
export async function whisperText(samples){
  if(!pipe) return null;
  const out = await pipe(samples);
  return String(out?.text || '').trim();
}
