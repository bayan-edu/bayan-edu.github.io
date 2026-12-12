/* ══════════════════════════════════════════════════════════
   بيان — pron_engine.js  نموذجُ النطق في «التدرّب بصوتك» (b276)

   🎯 **قرارُ المالك (١١ ديسمبر):** «في بيان … يكون هو الخيار الأول ثم تأتي الخيارات الحالية بعده … تظهر الكلمات التي سجلها
      الطالب بصوته إذا كانت صحيحة باللون الأخضر، وإن كان هناك كلمة خطأ تظهر باللون الأحمر، وإن كان صوت فيها خطأ تظهر بلون
      أحمر أفتح قليلاً» — **وبلا مقارنة الأصوات التفصيليّة** (تلك في المختبر `/sims/pron-lab/` وحده).
   ① **النموذج** charsiu الصغير (`/js/pron_model.js` · ٢٤ م.ب من R2) يصنّف كلَّ ١٠ م.ث صوتاً، فيُحاذى بنصّ السطر المعروف
      ويُقيَّم كلُّ صوت (`/js/pron_score.js` — ومعه طبقةُ التقييم المتعلَّمة ودرسُ «cut بدل pass»).
   ② **والحكمُ ثلاثةٌ للكلمة** (`verdict`): سليمة · قيلت غيرُها (أو لم تُقل) · صوتٌ فيها يحتاج انتباهاً. والحدودُ أشدُّ من
      المختبر عمداً: الطالبُ يرى لوناً لا درجة، والإنذارُ الكاذب يُحبط — فالحدّان قِيسا على ١٠٠٠ تسجيلٍ من speechocean762
      (عند `VERDICT`).
   ③ **ويُنزَّل مرّةً بموافقة الطالب** ثمّ يُحفظ (Cache API · `bayan-pron-v1`) فيعمل بلا شبكة. وإلى أن يُنزَّل تعمل المحرّكاتُ
      الحاليّة (`/js/speech_engine.js`) كما هي.
   🔒 **ولا يخرج الصوت:** التسجيلُ يُقرأ في الذاكرة ويُترك.
   ⚠️ **رخصةُ الأوزان:** شيفرةُ charsiu بـMIT، وبطاقتا النموذج على Hugging Face بلا رخصة — قرارُ المالك قبل التعميم.
   ══════════════════════════════════════════════════════════ */

import { cachedBytes, isCached, createSession, posteriors } from './pron_model.js';
import { judge } from './pron_score.js';
import { FIX, american, alternatives, oneStress } from './pron_variants.js';

const R2 = 'https://media.bayanclass.com/models/pron/';
export const SRC = Object.freeze({
  model: R2 + 'charsiu_tiny_int8.bin', vocab: R2 + 'vocab_en.json', scorer: R2 + 'scorer_tiny.json',
  /* المعجمُ (CMUdict · BSD) والمكتبةُ من jsDelivr كما في المختبر — ونقلُهما إلى R2 خطوةٌ لاحقة */
  dict: 'https://cdn.jsdelivr.net/npm/charsiu-js@0.2.0/assets/cmudict.json',
  ort: 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.23.2/dist/ort.wasm.min.mjs',
});
/* ما يُنزَّل أوّلَ مرّة: النموذج ٢٤ · مكتبةُ التشغيل نحو ٣ مضغوطةً · المعجم نحو ١ — فيُقال للطالب «نحو ٣٠» لا ٢٤ */
export const MB = 30;
const SIL = '[SIL]', MIN_FRAMES = 3;

/* 🎯 حدودُ الحكم للطالب — قِيست على تفريغ ١٠٠٠ تسجيلٍ من speechocean762 (٦٣٩٠ كلمة، منها ٣٩١١ سليمةٌ عند المصحّحين):
   ① **«قيلت غيرُها»** (أحمر): درجةُ الكلمة الخامّ (متوسّطُ GOP بوزن الإطارات، من ١٠٠) دون `word`، وفي ثلثيها فأكثر صوتٌ
      سُمع غيرَه بدرجةٍ خامّ دون `phone` (صوتان على الأقلّ إن كانت من صوتين فأكثر) ⇒ ١٫٨٪ من السليمة. وحدُّ المختبر
      (٢٠ · ٢٠ · النصف) يعلّم ٧٫٩٪ منها — وهناك تُرى الأصواتُ فيُفهم، وهنا كلمةٌ حمراء بلا تفسير.
   ② **«صوتٌ يحتاج انتباهاً»** (أحمر فاتح): أضعفُ أصواتها دون `weak` بطبقة التقييم ⇒ نحو ٩٪ من السليمة و٦٠٪ ممّا فيه خطأٌ
      بيّن. وحدُّ المختبر (٨٥٫٧) يعلّم ربعَ السليمة. ⚠️ والمتكلّمون صينيّون: لم يُقس على متعلّمين عرب بعد */
export const VERDICT = Object.freeze({ word: 5, phone: 10, frac: 0.67, weak: 65 });

/* نتيجةُ `judge` ⇒ [{ w, st, t0, t1 }] — st: 'ok' · 'word' (قيلت غيرُها) · 'sound' (صوتٌ فيها) · 'skip' (خارج المعجم: بلا حكم) */
export function verdict(j, o = VERDICT){
  return (j?.words || []).map(w => {
    const ph = (w.phones || []).filter(p => p.b > p.a);
    const base = { w: w.w, t0: w.t0, t1: w.t1 };
    if(!ph.length || w.score == null) return { ...base, st: 'skip' };
    const n = ph.reduce((s, p) => s + (p.b - p.a), 0);
    const wraw = 100 * Math.exp(ph.reduce((s, p) => s + p.gop * (p.b - p.a), 0) / n);
    const bad = ph.filter(p => p.heard !== p.id && (p.raw ?? p.score) < o.phone);
    const need = ph.length >= 2 ? Math.max(2, Math.ceil(o.frac * ph.length)) : 1;
    if(wraw < o.word && bad.length >= need) return { ...base, st: 'word' };
    return { ...base, st: ph.some(p => p.score < o.weak) ? 'sound' : 'ok' };
  });
}

/* 🆕 b284 · كلمةٌ لم تسلم في صوت **الأصل** نفسِه موضعُ شكٍّ في القياس لا في الطالب ⇒ لا يُحكم عليها ('skip'): اسمُ علمٍ، أو نطقٌ لا
   يعرفه الجدول. وكلمةٌ ضعُف فيها صوتٌ عند الأصل وقيلت غيرُها عند الطالب يبقى حكمُها. v و og بترتيبٍ واحد */
export const fair = (v, og) => og?.length === v.length
  ? v.map((w, i) => (w.st === 'sound' || w.st === 'word') && (og[i].st === 'word' || og[i].st === w.st) ? { ...w, st: 'skip' } : w) : v;

/* ═══════════ الحالة ═══════════ */
const S = { ort: null, session: null, vocab: null, scorer: null, dict: null, loading: null, failed: false, dictP: null };

/* أيُّ حالٍ للنموذج — بلا تنزيل: 'ready' في الذاكرة · 'cached' نُزّل من قبل (يُحمَّل بلا سؤال) · 'offer' يحتاج موافقة · 'none' */
export async function probe(){
  if(S.session) return 'ready';
  if(!globalThis.WebAssembly || !globalThis.fetch || S.failed) return 'none';
  try { if(await isCached(SRC.model) && await isCached(SRC.dict)) return 'cached'; } catch(e){}
  return 'offer';
}
export const ready = () => !!S.session;

/* التنزيلُ (أو القراءةُ من ذاكرة المتصفّح) ⇒ true/false · onProgress(٠–١٠٠) على النموذج، وهو الأكبر */
export function load(onProgress){
  if(S.session) return Promise.resolve(true);
  if(S.loading) return S.loading;
  S.loading = (async () => {
    try {
      const json = u => fetch(u).then(r => { if(!r.ok) throw new Error(`HTTP ${r.status} ${u}`); return r.json(); });
      const [ort, vocab, scorer, dictB, model] = await Promise.all([
        import(/* @vite-ignore */ SRC.ort), json(SRC.vocab), json(SRC.scorer).catch(() => null),
        cachedBytes(SRC.dict), cachedBytes(SRC.model, { onProgress })]);
      const dict = JSON.parse(new TextDecoder().decode(dictB.bytes));
      const { session } = await createSession(ort, model.bytes, { device: 'wasm', threads: 1 });
      Object.assign(S, { ort, session, vocab, scorer, dict });
      return true;
    } catch(e){ console.warn('[pron] تعذّر تحميل النموذج:', e); S.failed = true; return false; }
    finally { S.loading = null; }
  })();
  return S.loading;
}

/* عيّناتٌ بستّة عشر ألفاً ونصُّها ⇒ { ok, words: verdict(…), oov } أو null إن لم يُحمَّل النموذج */
export async function assess(samples, text, { variants = true } = {}){
  if(!S.session || !text) return null;
  const post = await posteriors(S.ort, S.session, samples, 16000);
  /* 🆕 b284 · والكلمةُ تُقبل بأيّ نطقٍ صحيحٍ لها (`pron_variants.js`) — «our» بنطقيها، و`pr` ما اختير منها بنبره */
  const j = judge(post.logits, post.T, post.V, text, entry,
    { vocab: S.vocab, sil: SIL, minFrames: MIN_FRAMES, scorer: S.scorer, alts: variants ? alternatives : null }, post.frameSec);
  /* والكلمةُ تُعرض كما كُتبت في السطر (`s`: «Don't» لا «don't») — والكلماتُ تُعدّ بنمط `tokens` نفسِه، فإن اختلف العددُ بقيت كما هي */
  const sf = String(text).replace(/[‘’ʼ]/g, "'").match(/[A-Za-z]+(?:'[A-Za-z]+)*/g) || [];
  const v = verdict(j);
  /* 🆕 b278 — وأصواتُ كلّ كلمةٍ بحدودها (`ph`) و`frameSec`: منها يُقاس النبرُ في `stress.js` */
  return { ok: j.ok, oov: j.oov, frameSec: post.frameSec,
    words: v.map((w, i) => ({ ...w, s: sf.length === v.length ? sf[i] : w.w, pr: j.words[i]?.pr || null,
      ph: (j.words[i]?.phones || []).map(p => ({ ph: p.ph, a: p.a, b: p.b })) })) };
}

/* 🆕 b280 · **المعجمُ وحده** — لعلامات النبر في «الحوار» حين يكشف الطالبُ النصّ (`word_track.js`)، بلا النموذج: نحو ١ م.ب
   مضغوطاً لا ثلاثون. ويُحفظ في ذاكرة المتصفّح نفسِها (`cachedBytes`) فيجده النموذجُ إن نُزّل بعدُ ⇒ true/false */
export function loadDict(){
  if(S.dict) return Promise.resolve(true);
  if(!S.dictP) S.dictP = cachedBytes(SRC.dict).then(b => {
    S.dict ??= JSON.parse(new TextDecoder().decode(b.bytes));
    return true;
  }, e => { console.warn('[pron] المعجم:', e); S.dictP = null; return false; });
  return S.dictP;
}
export const hasDict = () => !!S.dict;

/* مدخلُ الكلمة في المعجم بأرقام نبرها ('R IH0 P AO1 R T') — أو null إن لم يُحمَّل أو لم تكن فيه (🆕 b278).
   🆕 b284 · و«honoured» تُقرأ من «honored»، و«Dr.» طبيبٌ لا شارع (`pron_variants.js`) */
export function entry(w){
  const D = S.dict, k = String(w || '').toLowerCase().replace(/[‘’ʼ]/g, "'");
  if(!D || !k) return null;
  const at = x => Object.hasOwn(D, x) ? D[x] : null;
  if(Object.hasOwn(FIX, k)) return FIX[k];
  return at(k) ?? american(k).map(at).find(Boolean) ?? null;
}
/* 🆕 b284 · ولعلامة النبر في نصٍّ بلا تسجيل: كلمةٌ يتبدّل موضعُ نبرها بمعناها (REcord الاسم · reCORD الفعل) لا تُعلَّم — والمعجمُ
   لا يحمل إلا أحدَهما، فكانت «important record» تُعلَّم على الفعل */
export const stressEntry = w => {
  const e = entry(w);
  return e && oneStress(String(w).toLowerCase(), e) ? e : null;
};
