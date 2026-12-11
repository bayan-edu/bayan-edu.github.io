/* ══════════════════════════════════════════════════════════
   بيان — pitch_view.js  رسمُ خطّ التنغيم في «التدرّب بصوتك» (b276) — منطقٌ نقيّ يُرجع نصّاً، فيُقاس في node ويُعرض في المتصفّح

   🎯 **طلبُ المالك (١١ ديسمبر):** «أصلح … ظهور التمثيل البصري، بحيث يظهر بشكل مقبول ومفهوم ويمكن استلهام ما تستعمله
      تطبيقات مثل elsa speak». ولقطتُه («Intonation of line 1, part 4») فيها ثلاثُ علل:
      ① **قصٌّ عند الحافّة:** خطُّ الأصل يستلقي مسطّحاً على «Lower» — مداه أوسعُ من ±٦ نغمات، فما تجاوزها رُسم على الحدّ.
         ⇐ المدى يتّسع لما في الخطّين (`rangeOf` · بين ٦ و١٠) ولا يضيق عن ستّ أبداً: فرجفةُ الصوت الرتيب لا تُكبَّر.
      ② **جروفٌ قائمة:** العبورُ يصل طرفي فجوةٍ بينهما خمسُ نغمات ⇐ قفزةٌ فوق `jumpSt` في عُشر ثانيةٍ تقطع الخطّ.
      ③ **خطّان لا يلتقيان في الزمن:** الطالبُ يتمهّل أو يُسرع، فتقع كلمتُه تحت كلمةٍ أخرى من الأصل. ⇐ **وبنموذج النطق**
         (`/js/pron_engine.js`) تُعرف حدودُ كلّ كلمةٍ في الصوتين، فيُنقل خطُّ الطالب كلمةً كلمة إلى زمن الأصل (`warp`)،
         وتُكتب الكلماتُ تحت الخطّين — كما في ELSA: يُرى أين صعد الصوتُ وأين نزل **على أيّ كلمة**. وبلا نموذجٍ يبقى الرسمُ
         على الزمن كما كان.
   ══════════════════════════════════════════════════════════ */

import * as PI from './audio_pitch.js';
import { warp } from './pron_score.js';

/* `h` ارتفاعُ الرسم · `bridgeMs` العبورُ هنا أوسعُ من ٨٠: الحرفُ المهموس بين كلمتين متّصلتين يبلغ مئةً وخمسين، وكان يقطع خطَّ
   الطالب نُتَفاً (اللقطة) · `jumpSt` أربعُ نغماتٍ في إطارين ⇒ قطع · `minRange`/`maxRange` حدّا المدى بأنصاف النغمات */
export const VIEW = Object.freeze({ h: 150, padX: 10, padY: 18, k: 3, bridgeMs: 150, jumpSt: 4, minRange: 6, maxRange: 10 });

/* المدى: النسبةُ ٩٥ من |st| في الخطّين، بين `minRange` و`maxRange` ⇒ عددٌ صحيح */
export function rangeOf(cs, { minRange = VIEW.minRange, maxRange = VIEW.maxRange } = {}){
  const v = cs.flatMap(c => c?.span ? c.points.filter(p => p.st != null && p.t >= c.span[0] && p.t <= c.span[1]).map(p => Math.abs(p.st)) : [])
    .sort((a, b) => a - b);
  const q = v.length ? v[Math.min(v.length - 1, Math.floor(v.length * 0.95))] : 0;
  return Math.max(minRange, Math.min(maxRange, Math.ceil(q + 0.5)));
}

/* كلماتٌ بزمنٍ (ثوانٍ) ⇒ [t0, t1] بالمللي ثانية، أو null */
const wspan = ws => {
  const t = (ws || []).filter(w => w.t0 != null);
  return t.length ? [t[0].t0 * 1000, t[t.length - 1].t1 * 1000] : null;
};

/* الخطّان في نافذةٍ واحدة ⇒ { og, me, words, trimmed }
   بكلماتٍ (og/me من النموذج، متناظرة): خطُّ الطالب منقولٌ إلى زمن الأصل، والنافذةُ من أوّل كلمةٍ إلى آخرها في الأصل.
   وبلا كلمات: `PI.pair` كما كان (والأصلُ مرجعُ النافذة) */
export function frame(og, me, words = null){
  const sp = words?.og && wspan(words.og);
  if(sp && og?.span && me?.span){
    const mp = warp(me.points, words.me, words.og);
    return { og: { ...og, span: sp }, me: { ...me, points: mp, span: sp }, words: words.og.filter(w => w.t0 != null), trimmed: false };
  }
  const w = PI.pair(og, me);
  return { og: w.og, me: w.me, words: null, trimmed: w.trimmed };
}

/* الرسمُ ⇒ { grid, curves, ogEnd, meEnd, labels, range, ends } — `grid` و`curves` محتوى SVG بإحداثيّات W × h، و`labels`
   [{ w, x (٪), row }] تُكتب تحت الرسم: صفّان متناوبان إن ضاقت كلمةٌ عن عرضها (`charPx` تقديرُ عرض الحرف) */
export function draw(fr, { W, rtl = false, h = VIEW.h, charPx = 7 } = {}){
  const sm = c => c?.span ? { ...c, points: PI.smooth(c.points, VIEW.k) } : c;
  const og = sm(fr.og), me = sm(fr.me);
  const range = rangeOf([og, me]);
  const opt = c => ({ w: W, h, pad: VIEW.padX, padY: VIEW.padY, rtl, range, bridgeMs: VIEW.bridgeMs, jumpSt: VIEW.jumpSt,
    step: Math.max(1, Math.round((c.span[1] - c.span[0]) / PI.PITCH.hopMs / (W / 2))) });
  const g = c => c?.span ? PI.geometry(c, opt(c)) : { d: '', end: null };
  const go = g(og), gm = g(me);
  const f = v => Math.round(v * 10) / 10;
  const yAt = st => f(h / 2 - st / range * (h / 2 - VIEW.padY));
  const hl = (st, cls) => `<line class="${cls}" x1="0" y1="${yAt(st)}" x2="${W}" y2="${yAt(st)}"/>`;
  let bands = '', labels = [];
  if(fr.words?.length && og?.span){
    const [t0, t1] = og.span, dt = Math.max(1, t1 - t0);
    const X = t => { const x = VIEW.padX + (t - t0) / dt * (W - 2 * VIEW.padX); return rtl ? W - x : x; };
    fr.words.forEach((w, i) => {
      const a = X(w.t0 * 1000), b = X(w.t1 * 1000), x0 = Math.min(a, b), x1 = Math.max(a, b);
      if(i % 2 === 0) bands += `<rect class="al-pc-b" x="${f(x0)}" y="0" width="${f(Math.max(1, x1 - x0))}" height="${h}"/>`;
      labels.push({ w: w.s ?? w.w, x: f((x0 + x1) / 2 / W * 100), px: x1 - x0 });
    });
    /* كلمةٌ أعرضُ من عمودها ⇒ صفّان متناوبان */
    const tight = labels.some(l => l.w.length * charPx > l.px + 4);
    labels = labels.map((l, i) => ({ w: l.w, x: l.x, row: tight ? i % 2 : 0 }));
  }
  /* والحكمُ على آخر السطر بالخطوط المرسومة نفسِها */
  const endOpt = { bridgeMs: VIEW.bridgeMs, jumpSt: VIEW.jumpSt };
  const ends = { og: go.d ? PI.ending(og, endOpt) : null, me: gm.d ? PI.ending(me, endOpt) : null };
  return {
    grid: `${bands}${hl(3, 'al-pc-q')}${hl(-3, 'al-pc-q')}${hl(0, 'al-pc-mid')}`,
    curves: `${go.d ? `<path class="al-pc-o" d="${go.d}"/>` : ''}${gm.d ? `<path class="al-pc-mh" d="${gm.d}"/><path class="al-pc-m" d="${gm.d}"/>` : ''}`,
    ogEnd: go.end, meEnd: gm.end, hasOg: !!go.d, hasMe: !!gm.d, labels, range, ends
  };
}
