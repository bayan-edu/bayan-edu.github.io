/* ══════════════════════════════════════════════════════════
   بيان — word_track.js  الكلمةُ المنطوقة ونبرُها في نصّ «الحوار» (🆕 b280)

   🎯 **طلبُ المالك (١٢ ديسمبر):** «إذا اختار الطالب اظهار النص من الافضل إظهار علامات stress اثناء الاستماع. مع highlight على
      الكلمة المنطوقة» — كما في قارئ الدروس التفاعليّة (`ajyal-reader.js`: `is-spoken` على الكلمة بزمنها).
   ① **الزمنُ تقديرٌ ما لم يُعرف** (`estimate`): هناك يُحسب زمنُ كلّ كلمةٍ مسبقاً بنموذجٍ عند التأليف، وليس في بيان زمنُ
      الكلمات بعد. فيُوزَّع زمنُ الجملة (من حدود السطر أو جمل التدرّب) على كلماتها بعدد مقاطعها، ومعه وقفةٌ عند الفاصلة
      والنقطة. ويُستبدل بزمن النموذج الحقيقيّ (`refine`) حيث حاذى «التدرّب بصوتك» الأصلَ بنصّه (`ogW` · lines_practice.js).
   ② **والنبرُ من المعجم** (CMUdict · `stress.js`): المقطعُ المنبورُ في الكلمة ذات المقطعين فأكثر يُكتب بارزاً («re**PORT**»).
      وذاتُ المقطع الواحد وكلماتُ الربط بلا علامة — علامةٌ على كلّ كلمةٍ تُطفئ العلامات كلَّها.
   نقيٌّ يُقاس في node (`tools/word_track.test.mjs`).
   ══════════════════════════════════════════════════════════ */
import { digits, marks } from './stress.js';

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/* الكلماتُ داخل القطعة («well-known» كلمتان · «don't» واحدة) — بنمط `assess` في pron_engine.js نفسِه */
const RX = /[A-Za-z]+(?:['’ʼ][A-Za-z]+)*/g;
export const coreWords = tok => String(tok || '').match(RX) || [];
/* النصُّ ⇒ قطعٌ بالمسافة، كما تُكتب (بعلامات ترقيمها) */
export const tokens = text => String(text || '').split(/\s+/).filter(Boolean);

/* مقاطعُ الكلمة: من المعجم إن وُجدت فيه، وإلّا من مجموعات حروف العلّة في كتابتها — وواحدٌ على الأقلّ */
export function syl(word, entry){
  const d = entry ? digits(entry(word)) : [];
  if(d.length) return d.length;
  const g = String(word).toLowerCase().replace(/e$/, '').match(/[aeiouy]+/g);
  return Math.max(1, g ? g.length : 1);
}

/* وزنُ القطعة: مقاطعُها، ووقفةٌ بعدها إن ختمتها علامة. وقطعةٌ بلا حروف (رقمٌ، شرطة) وزنُها صغير لا صفر */
export function weight(tok, entry){
  const ws = coreWords(tok);
  const w = ws.length ? ws.reduce((s, x) => s + syl(x, entry), 0) : (/\d/.test(tok) ? 2 : 0.3);
  const pause = /[.!?…]["'”’)]*$/.test(tok) ? 1.4 : /[,;:—–]["'”’)]*$/.test(tok) ? 0.8 : 0;
  return { w, pause };
}

/* قطعُ جملةٍ بين start و end (م.ث) ⇒ [{ a, b }] لكلّ قطعة. والكلامُ يبدأ بعد هامشٍ قصير في أوّل الجملة ويقف قبل آخرها */
export function estimate(toks, start, end, entry){
  if(!toks.length || !(end > start)) return toks.map(() => null);
  const ws = toks.map(t => weight(t, entry));
  const pad = Math.min(150, (end - start) * 0.06);
  const a0 = start + pad, b0 = end - pad * 0.5;
  const tot = ws.reduce((s, x, i) => s + x.w + (i < ws.length - 1 ? x.pause : 0), 0) || 1;
  const k = (b0 - a0) / tot;
  let t = a0;
  return ws.map((x, i) => {
    const a = t, b = t + x.w * k;
    t = b + (i < ws.length - 1 ? x.pause * k : 0);
    return { a, b };
  });
}

/* زمنُ النموذج يحلّ محلّ التقدير حيث وُجد: og [{ t0, t1 }] بالثواني من بداية الوحدة (`start` م.ث)، بترتيب `coreWords`.
   وإن اختلف العدد فلا يُستعمل — كلمةٌ تُزاح عن زمنها أسوأ من تقديرٍ قريب */
export function refine(toks, est, og, start){
  const n = toks.reduce((s, t) => s + coreWords(t).length, 0);
  if(!Array.isArray(og) || og.length !== n) return est;
  let i = 0;
  return toks.map((t, j) => {
    const c = coreWords(t).length;
    if(!c) return est[j];
    const f = og[i], l = og[i + c - 1];
    i += c;
    return f?.t0 != null && l?.t1 != null ? { a: start + f.t0 * 1000, b: start + l.t1 * 1000 } : est[j];
  });
}

/* القطعةُ الجارية عند ms — أو -1 بين الكلمات وخارج الجملة */
export function at(times, ms){
  for(let i = 0; i < times.length; i++){
    const x = times[i];
    if(x && ms >= x.a - 40 && ms < x.b + 60) return i;
  }
  return -1;
}

/* القطعةُ بعلامة نبرها: «report,» ⇒ re<b class="al-st">port</b>, — والكلمةُ خارج المعجم أو ذاتُ المقطع الواحد كما هي */
export function stressHTML(tok, entry){
  const m = String(tok).match(/^([^A-Za-z]*)([A-Za-z]+(?:['’ʼ][A-Za-z]+)*)(.*)$/);
  if(!m || !entry) return esc(tok);
  const [, pre, core, post] = m;
  const d = digits(entry(core));
  if(d.length < 2) return esc(tok);
  const ms = marks(core, d);
  if(!ms) return esc(tok);
  return esc(pre) + ms.map(x => x.on ? `<b class="al-st">${esc(x.s)}</b>` : esc(x.s)).join('') + esc(post);
}

/* أسوأُ الأحوال لقطعةٍ فيها أكثرُ من كلمة: «well-known» نصفُها سليمٌ ونصفُها غيرُ واضح ⇒ غيرُ واضح */
const RANK = { word: 4, sub: 4, miss: 4, sound: 3, ok: 2, skip: 1 };
/* أحكامُ الكلمات (بترتيب `coreWords`) ⇒ حكمٌ لكلّ قطعة، أو null إن اختلف العدد */
export function perToken(toks, vs){
  const n = toks.reduce((s, t) => s + coreWords(t).length, 0);
  if(!Array.isArray(vs) || vs.length !== n) return null;
  let i = 0;
  return toks.map(t => {
    const c = coreWords(t).length, xs = vs.slice(i, i + c);
    i += c;
    return xs.length ? xs.reduce((a, b) => (RANK[b?.st] || 0) > (RANK[a?.st] || 0) ? b : a) : null;
  });
}
