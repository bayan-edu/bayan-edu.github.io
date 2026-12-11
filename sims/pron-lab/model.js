/* ══════════════════════════════════════════════════════════
   بيان — model.js  مختبرُ النطق: تنزيلُ النموذج مرّةً وتشغيلُه على الجهاز (نموذجٌ تجريبيّ · لا يُنشر)

   🎯 **«ينزّل الطالب الأداة أوّل مرّة فقط ثمّ تعمل محلّياً»** (المالك · ١١ ديسمبر):
      ① الملفُّ يُطلب من رابطٍ واحد (`url` — اليومَ Hugging Face، وغداً R2 إن قُبلت التجربة)، ويُحفظ بـ**Cache API** باسمٍ فيه
         إصدارُه (`bayan-pron-v1`) ⇒ المرّةُ الثانية تقرأ من القرص بلا شبكة. ونسخةٌ جديدةٌ من النموذج اسمٌ جديدٌ لا كتابةٌ فوق القديم.
      ② والتشغيلُ بـ**ONNX Runtime Web** (WASM بخيطٍ واحد — كما يعمل Whisper اليوم في `/js/speech_engine.js`: بيان لا يُخدم
         بترويسات العزل التي تتيح الخيوط). وWebGPU خيارٌ يُقاس ولا يُفترض.
   🔒 **ولا يخرج الصوت:** التسجيلُ يُقرأ في الذاكرة ويُترك.

   الملفُّ يعمل في المتصفّح وفي node (`bench.mjs`): `ort` يُمرَّر إليه ولا يُستورد هنا.
   ══════════════════════════════════════════════════════════ */

/* ملفّاتُ النماذج المرشّحة — ⚠️ الأحجامُ من بطاقاتها، والروابطُ لم تُفتح من جلسة البناء (Hugging Face محجوب): أوّلُ تنزيلٍ يصحّحها */
export const PROFILES = Object.freeze({
  /* charsiu (MIT) — wav2vec2-base مدرَّبٌ على LibriSpeech لتصنيف كلّ إطارٍ من ١٠ م.ث صوتاً من ٣٩ + صمت. صُنع للمحاذاة */
  charsiu: { name: 'charsiu en_w2v2_fc_10ms (int8)', license: 'MIT؟', kind: 'frames',
             url: 'https://huggingface.co/mnaoizyyy/charsiu-js-models/resolve/main/en_w2v2_fc_10ms/model_quantized.onnx',
             vocab: 'vocab_en.json', sil: '[SIL]', minFrames: 3, cardMB: 123 },
  /* والصغيرُ منه (٦ طبقات · ٢٣ مليون معامل) — لا نسخةَ ONNX منشورةً له: يُصدَّر من pytorch_model.bin بـtorch ثمّ يُكمَّم int8.
     ⚠️ بطاقتا النموذجين على Hugging Face لا تذكران رخصة، والشيفرةُ MIT ⇒ يُسأل أصحابُه قبل الاستعمال التجاريّ */
  tiny: { name: 'charsiu en_w2v2_tiny_fc_10ms (int8 · يُصدَّر)', license: 'MIT؟', kind: 'frames',
          /* رفعه المالك إلى R2 في ١١ ديسمبر (باسم ‎.bin‎) · SHA-256 يطابق المصدَّر ba38721d… · و CORS يسمح لـbayanclass.com */
          url: 'https://media.bayanclass.com/models/pron/charsiu_tiny_int8.bin',
          vocab: 'vocab_en.json', sil: '[SIL]', minFrames: 3, cardMB: 24,
          /* طبقةُ تقييمٍ تعلّمت من مصحّحي speechocean762 (train_scorer.py · ٣٢ كيلوبايت) — لهذا النموذج وحده */
          scorer: 'scorer_tiny.json' },
  /* Meta (Apache-2.0) — wav2vec2-large lv-60 مدرَّبٌ على CommonVoice ليكتب أصواتَ espeak (IPA). أدقُّ ما يُعرف مفتوحاً، وأكبرُه */
  espeak: { name: 'wav2vec2-lv-60-espeak-cv-ft (fp16)', license: 'Apache-2.0', kind: 'ctc',
            url: 'https://huggingface.co/sadda-speech/wav2vec2-espeak-ctc/resolve/main/model.onnx',
            vocab: 'vocab_espeak.json', blank: '<pad>', minFrames: 1, cardMB: 631 },
});

/* ① بايتاتُ الملفّ من ذاكرة المتصفّح أو من الشبكة مرّةً ⇒ { bytes, fromCache, ms }
   onProgress(٠–١٠٠) · في node لا caches ⇒ يُقرأ من الشبكة كلَّ مرّة (bench يقرأ ملفّاً محلّيّاً) */
export async function cachedBytes(url, { cacheName = 'bayan-pron-v1', onProgress, fetchFn = globalThis.fetch } = {}){
  const t0 = performance.now();
  const cache = globalThis.caches ? await caches.open(cacheName) : null;
  const hit = cache && await cache.match(url);
  if(hit){
    const bytes = new Uint8Array(await hit.arrayBuffer());
    onProgress?.(100);
    return { bytes, fromCache: true, ms: performance.now() - t0 };
  }
  const res = await fetchFn(url);
  if(!res.ok) throw new Error(`HTTP ${res.status} ${url}`);
  const total = +res.headers.get('content-length') || 0;
  const parts = [];
  let got = 0;
  const reader = res.body.getReader();
  for(;;){
    const { done, value } = await reader.read();
    if(done) break;
    parts.push(value); got += value.length;
    if(total) onProgress?.(Math.round(100 * got / total));
  }
  const bytes = new Uint8Array(got);
  let off = 0;
  for(const p of parts){ bytes.set(p, off); off += p.length; }
  if(cache) await cache.put(url, new Response(bytes, { headers: { 'content-type': 'application/octet-stream' } }));
  onProgress?.(100);
  return { bytes, fromCache: false, ms: performance.now() - t0 };
}

/* هل حُفظ؟ — ليُقال للطالب قبل التنزيل كم سيأخذ */
export async function isCached(url, cacheName = 'bayan-pron-v1'){
  if(!globalThis.caches) return false;
  return !!(await (await caches.open(cacheName)).match(url));
}

/* ② الجلسة ⇒ { session, ms } · bytes: Uint8Array */
export async function createSession(ort, bytes, { device = 'wasm', threads = 1 } = {}){
  if(ort.env?.wasm){ ort.env.wasm.numThreads = threads; ort.env.wasm.proxy = false; }
  const t0 = performance.now();
  const session = await ort.InferenceSession.create(bytes, { executionProviders: [device], graphOptimizationLevel: 'all' });
  return { session, ms: performance.now() - t0 };
}

/* تطبيعُ wav2vec2: متوسّطٌ صفر وتباينٌ واحد */
export function normalize(x){
  let m = 0;
  for(const v of x) m += v;
  m /= x.length || 1;
  let s = 0;
  for(const v of x) s += (v - m) * (v - m);
  const sd = Math.sqrt(s / (x.length || 1) + 1e-7);
  const out = new Float32Array(x.length);
  for(let i = 0; i < x.length; i++) out[i] = (x[i] - m) / sd;
  return out;
}

/* ③ احتمالاتُ الأصوات لكلّ إطار ⇒ { logits, T, V, frameSec, ms } · samples: Float32Array بستّة عشر ألفاً */
export async function posteriors(ort, session, samples, rate = 16000){
  const x = normalize(samples);
  const t0 = performance.now();
  const out = await session.run({ [session.inputNames[0]]: new ort.Tensor('float32', x, [1, x.length]) });
  const ms = performance.now() - t0;
  const lg = out[session.outputNames[0]];
  const [, T, V] = lg.dims;
  /* fp16 ⇒ يُحوَّل إلى float32 (ort-web يعطيه Uint16Array حيث لا Float16Array) */
  const logits = lg.type === 'float16' && lg.data instanceof Uint16Array ? halfToFloat(lg.data)
               : lg.data instanceof Float32Array ? lg.data : Float32Array.from(lg.data, Number);
  return { logits, T, V, frameSec: samples.length / rate / T, ms };
}

function halfToFloat(h){
  const out = new Float32Array(h.length);
  for(let i = 0; i < h.length; i++){
    const v = h[i], s = v & 0x8000 ? -1 : 1, e = (v >> 10) & 0x1f, f = v & 0x3ff;
    out[i] = e === 0 ? s * 2 ** -14 * (f / 1024) : e === 31 ? (f ? NaN : s * Infinity) : s * 2 ** (e - 15) * (1 + f / 1024);
  }
  return out;
}

/* أصواتُ ARPAbet إلى رموز espeak (IPA بلهجة en-us) — لنموذج espeak وحده. ⚠️ AH واحدٌ هنا (ə)، والمعجمُ يفرّق بالنبر
   بين ʌ وə — يُقاس قبل أن يُعتمد. وما لا يوجد في مفردات النموذج يُذكر في `missing` */
export const ARPA_IPA = Object.freeze({ AA: 'ɑː', AE: 'æ', AH: 'ə', AO: 'ɔː', AW: 'aʊ', AY: 'aɪ', B: 'b', CH: 'tʃ', D: 'd', DH: 'ð',
  EH: 'ɛ', ER: 'ɚ', EY: 'eɪ', F: 'f', G: 'ɡ', HH: 'h', IH: 'ɪ', IY: 'iː', JH: 'dʒ', K: 'k', L: 'l', M: 'm', N: 'n', NG: 'ŋ',
  OW: 'oʊ', OY: 'ɔɪ', P: 'p', R: 'ɹ', S: 's', SH: 'ʃ', T: 't', TH: 'θ', UH: 'ʊ', UW: 'uː', V: 'v', W: 'w', Y: 'j', Z: 'z', ZH: 'ʒ' });

/* مفرداتُ النموذج بأسماء ARPAbet ⇒ { vocab: { AA: 7, … , '<pad>': 0 }, missing: [...] } */
export function arpaVocab(raw, profile){
  if(profile.kind !== 'ctc') return { vocab: raw, missing: [] };
  const vocab = { [profile.blank]: raw[profile.blank] }, missing = [];
  for(const [a, ipa] of Object.entries(ARPA_IPA)){
    if(raw[ipa] != null) vocab[a] = raw[ipa]; else missing.push(`${a}=${ipa}`);
  }
  return { vocab, missing };
}
