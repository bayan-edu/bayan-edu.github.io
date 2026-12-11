/* ══════════════════════════════════════════════════════════
   بيان — sentence_units.js  جملُ المقطع للتدرّب: بالمعنى أوّلاً ثمّ بالصوت (🆕 b278 · بطاقة الجملة الواحدة)

   🎯 **شكوى المالك (١١ ديسمبر):** «The sentences are not divided upon good breaks. some sentences break between two segments».
      وسببُها في `audio_parts.js` (b274): الحدودُ تُختار من الصوت (أطولُ الوقفات) ثمّ **يُوزَّع النصُّ عليها بالنسبة** — فإن قرأ
      القارئُ جملةً بلا وقفةٍ ووقف وسط أخرى انقسمت الجملةُ بين جزأين.
   ⇐ **هنا العكس حيث يُعرف النصّ:**
      ① **الحدودُ من النصّ:** آخرُ كلّ جملة (`. ! ? … ؟` ولا تُعدّ نقطةُ الاختصار «Dr.») — وجملةٌ أطولُ من `maxMs` تُقسم عند
         فواصلها (`, ; : — ،`) لا في وسط عبارة. وجملةٌ بلا فاصلةٍ تبقى كاملةً وإن طالت: المعنى مقدَّمٌ على طول الرسم.
      ② **والزمنُ من الصوت:** موضعُ الحدّ بنسبة حروفه من الكلام المجهور ⇐ ثمّ يُلصق بأقرب وقفةٍ حقيقيّة في الأصل إن وُجدت في
         نافذته (`snap`) — فالقطعُ يقع في الصمت بين الجملتين لا على آخر كلمة.
      ③ **والقصيرُ جدّاً يُضمّ** (`minWords`): «Yes.» وحدها لا لحنَ فيها يُقارَن، فتُلحق بما بعدها إن لم يتجاوز الحدّ.
   ⇐ **وبلا نصّ** (المعلّم لم يكشفه · `reveal = 'never'`): `audio_parts.plan` كما كان — الحدودُ من الوقفات وحدها.

   📌 مفتاحُ الوحدة كما كان (`uKey`): '3' للسطر الذي هو جملةٌ واحدة، و'3.1' لجملته الثانية — فلا يتغيّر ما بُني عليه
      (التسجيلات · الرسم · الحكم).
   نقيٌّ يُقاس في node (`tools/sentence_units.test.mjs`).
   ══════════════════════════════════════════════════════════ */

import * as PA from './audio_parts.js';

/* `maxMs` نافذةُ الرسم (= `PI.PITCH.tailMs`): ما زاد عليها يُطلب له حدٌّ أصغر · `snapMs` نافذةُ الإلصاق بالوقفة حول الموضع
   المقدّر · `minWords` جملةٌ أقصرُ من هذا تُضمّ إلى ما بعدها · `hardMs` لا تبقى وحدةٌ فوقه بلا قطع: يُقطع عند أقرب وقفةٍ بين كلمتين */
export const UNITS = Object.freeze({ maxMs: 6000, snapMs: 900, minWords: 3, hardMs: 12000 });

const ABBR = /(?:^|\s)(?:Dr|Mr|Mrs|Ms|Prof|St|Mt|Jr|Sr|vs|etc|e\.g|i\.e)\.$/i;
const isEnd = before => /[.!?…؟]["'”’)»]*$/.test(before) && !ABBR.test(before);
const isClause = before => /[,;:—–،؛]["'”’)»]*$/.test(before);
const words = s => (String(s).match(/[\p{L}\p{N}]+(?:['’][\p{L}]+)*/gu) || []).length;

/* حدودُ النصّ ⇒ [{ pos, kind }] — pos موضعُ أوّل حرفٍ بعد الفراغ · kind 'end' آخرُ جملة · 'clause' فاصلة · 'word' بين كلمتين */
export function cutsOf(text){
  const t = String(text || ''), out = [];
  const re = /\s+/g;
  let m;
  while((m = re.exec(t))){
    const pos = m.index + m[0].length;
    if(m.index === 0 || pos >= t.length) continue;
    const before = t.slice(0, m.index);
    out.push({ pos, kind: isEnd(before) ? 'end' : isClause(before) ? 'clause' : 'word' });
  }
  return out;
}

/* الكلامُ المجهور ⇐ الزمن: عكسُ `PA.voicedFrom` — كم من الزمن الحقيقيّ يبلغ v من المجهور */
const realAt = ps => v => {
  let t = v;
  for(const p of ps || []){
    const a = p.at - p.len / 2;
    if(a >= t) break;
    t += p.len;
  }
  return t;
};

/* موضعٌ مقدَّرٌ (م.ث) ⇐ أحسنُ وقفةٍ في نافذته بعد lo: الأطولُ ثمّ الأقرب — أو الموضعُ نفسُه إن لم تكن */
function snap(at, ps, lo, hi, P){
  let best = null, cost = Infinity;
  for(const p of ps){
    if(p.at <= lo || p.at >= hi) continue;
    const d = Math.abs(p.at - at);
    if(d > P.snapMs) continue;
    const c = d - 1.5 * Math.min(p.len, 500);
    if(c < cost){ cost = c; best = p; }
  }
  return best ? best.at : Math.round(at);
}

/* سطرٌ واحد ⇒ [{ start, end, text }] بالمللي ثانية في الملفّ.
   span { start, end } · text نصُّ السطر أو null · pcm { data, rate } الأصلُ كلُّه أو null */
export function lineUnits(span, text, pcm = null, o = {}){
  const P = { ...UNITS, ...o };
  if(!span || span.end == null || !Number.isFinite(span.end)) return null;
  const t = String(text || '').trim();
  const D = span.end - span.start;
  /* بلا نصّ: الوقفاتُ وحدها (`audio_parts`) */
  if(!t){
    const p = PA.plan(span, pcm, null, { maxMs: P.maxMs });
    return p || [{ start: span.start, end: span.end, text: null }];
  }
  let ps = [];
  if(pcm?.data?.length){
    const a = Math.max(0, Math.floor(span.start / 1000 * pcm.rate));
    const b = Math.min(pcm.data.length, Math.ceil(span.end / 1000 * pcm.rate));
    if(b > a) ps = PA.pauses(pcm.data.subarray(a, b), pcm.rate);
  } else ps = PA.textPauses(t, D);
  const V = PA.voicedFrom(ps)(D), toMs = realAt(ps);
  const timeOf = pos => toMs(pos / t.length * V);

  const all = cutsOf(t);
  /* ① الجملُ — ثمّ ② ما طال منها يُقسم عند فواصله، ثمّ ③ ما بقي فوق `hardMs` عند أطول الوقفات بين كلماته */
  let chosen = all.filter(c => c.kind === 'end').map(c => c.pos);
  const pieces = cs => { const b = [0, ...cs, t.length]; return b.slice(1).map((e, i) => [b[i], e]); };
  const approxMs = ([a, b]) => timeOf(b) - timeOf(a);
  const refine = (kinds, limit) => {
    const out = [];
    for(const pc of pieces(chosen)){
      out.push(pc[0]);
      if(approxMs(pc) <= limit) continue;
      const inner = all.filter(c => kinds.includes(c.kind) && c.pos > pc[0] && c.pos < pc[1]);
      if(!inner.length) continue;
      /* أقلُّ القطع: كلّما بلغ ما قبله الحدَّ قُطع عند آخر حدٍّ لا يتجاوزه */
      let from = pc[0];
      for(let i = 0; i < inner.length; i++){
        const next = inner[i + 1]?.pos ?? pc[1];
        if(timeOf(next) - timeOf(from) > limit && words(t.slice(from, inner[i].pos)) >= P.minWords){ out.push(inner[i].pos); from = inner[i].pos; }
      }
    }
    chosen = out.slice(1);
  };
  refine(['clause'], P.maxMs);
  refine(['word'], P.hardMs);

  /* ③ القصيرُ يُضمّ إلى ما بعده (أو إلى ما قبله إن كان الأخير) ما لم يتجاوز الحدّ */
  let segs = pieces(chosen);
  for(let i = 0; i < segs.length && segs.length > 1; i++){
    if(words(t.slice(...segs[i])) >= P.minWords) continue;
    const j = i < segs.length - 1 ? i + 1 : i - 1;
    const m = [Math.min(segs[i][0], segs[j][0]), Math.max(segs[i][1], segs[j][1])];
    if(approxMs(m) > P.maxMs && words(t.slice(...segs[j])) >= P.minWords) continue;
    segs.splice(Math.min(i, j), 2, m);
    i = -1;
  }

  /* الزمن: كلُّ حدٍّ يُلصق بأقرب وقفة، ولا يرجع قبل سابقه */
  const out = [];
  let a = 0;
  segs.forEach(([s, e], i) => {
    const last = i === segs.length - 1;
    const b = last ? D : snap(timeOf(e), ps, a + 300, D - 300, P);
    out.push({ start: span.start + a, end: span.start + b, text: t.slice(s, e).trim() });
    a = b;
  });
  return out;
}

/* السطورُ كلُّها ⇒ Map(رقمُ السطر ⇒ [{ start, end, text }]) لما كان أكثرَ من وحدة — والسطرُ الذي هو وحدةٌ واحدة لا يُذكر.
   `span(k)` حدّا السطر k (`L.span`) */
export function plan(lines, span, pcm = null, o = {}){
  const out = new Map();
  (lines || []).forEach((l, k) => {
    if(l?.start == null) return;
    const u = lineUnits(span(k), l.text ?? null, pcm, o);
    if(u && u.length > 1) out.set(k, u);
  });
  return out;
}
