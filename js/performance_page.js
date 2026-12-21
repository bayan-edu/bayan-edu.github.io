/* ══════════════════════════════════════════════════════════
   بيان — performance_page.js · رسمُ صفحة الأداء «أثر القلم» (b292)

   تصميمٌ من Gemini طلبه المالك بمساحةٍ لإبداعه، وراجعناه جولتين وأقرّه (١٣ ديسمبر): «نعم، ابنِها».
   الفكرةُ واحدة: **تقدّمُ الأسابيع ضربةُ قلمِ قصبٍ** تُكتب من اليمين إلى اليسار — ارتفاعُها الإتقان وسُمكُها عددُ الإجابات — وبالقلم نفسِه
   تُرسم فروعُ المادّة وأثرُ المحاولة. والنقطةُ المعيّنةُ (نقطةُ الخطّ العربيّ) علامةُ الأسبوع، والمفرّغةُ أسبوعٌ بلا نشاط.

   ① **الصفحةُ تبدأ بالخطّ والخطوة التالية معاً**، ثمّ الموادّ، ثمّ الأخطاء والمحاولات. وكانت رسمين وحلقتين وأربعَ قوائمَ متتابعة.
   ② **والإتقانُ والجهدُ في شكلٍ واحد:** كانا لوحتين لأنّ مقياسين في إطارٍ واحدٍ يُقرأ بينهما ما ليس بينهما (b50) — والسُّمكُ ليس محوراً، فلا مقياسَ ثانياً هنا.
      وخطُّ «الإنجاز» لم يُرسم معه: ٢٨٪ إنجازاً كانت تقع على محور الإتقان عند ٥٠ فتُقرأ خمسين. وهو عددٌ في الرأس، ولكلّ أسبوعٍ في سطر القراءة.
   ③ **واللونُ ثلاثة:** حبرٌ كحليٌّ لما كُتب · كهرمانيٌّ لما يستحقّ عودة · وأزرقُ المنصّة لما يُضغط. ولا أخضرَ ولا أحمر: ذانك للإجابة وحدها.
   ④ **ولا شيءَ يُقال مرّتين**، والفاصلُ «،» أو خطٌّ لا «·» (تُقرأ صفراً بجوار رقمٍ عربيّ).
   ⑤ **والرسمُ SVG من هنا لا مكتبة:** Chart.js كانت تأتي من cdn.jsdelivr.net وشبكةُ المالك لا تبلغه — فكان الرسمُ رسالةَ عطل.
   ⑥ 🆕 b294 · **والأسبوعُ الأوّل جملةٌ لا خطّ** (المالك بعد رؤيته حيّاً: «ماذا يعني هذا الخط في هذه الصورة بالنسبة لهذا الطالب؟»): نقطةٌ واحدة لا تقول
      صعوداً ولا نزولاً، والمنقّطُ أمامها كان يُقرأ توقّعاً. فيُقال «٨ إجابات صحيحة من ٣١» وتحتها نقطةٌ لكلّ إجابة، والخطُّ من الأسبوع الثاني.

   ⚠️ **وهذا الملفُّ يرسم ولا يفعل:** لا نداءَ قاعدةٍ ولا فتحَ درسٍ هنا — الجلبُ والربطُ في analytics.js (`drawPerformance`). والعقدُ بينهما:
      `data-s` مادّة (`''` كلُّ الموادّ) · `data-br` فرع (`''` كلُّ الفروع) · `data-view` الأسابيع أو الفروع · `data-q` تفاصيلُ اختبار ·
      `data-go` درسُ اختبارٍ (و`data-in` مادّتُه) · `data-more` ما يُفتح باقيه · و`#bk` رجوعُ المعلّم. و`ink(root)` تُنادى بعد وضع الصفحة.
   ⚠️ وكلُّ رسمٍ بعرض مكانه بالبكسل لا بـ`viewBox` يُمطّ: فالنصُّ داخله ١٣ حقيقيّةً على الهاتف والحاسوب معاً.
   ══════════════════════════════════════════════════════════ */
import { esc, escA, fmt, AR, N, NW } from './ui.js';
import { plainTitle } from './lessons_page.js';

const MON = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
/* التاريخُ باسم الشهر لا «يوم/شهر»: الأرقامُ العربيّةُ والخطُّ المائل نصٌّ ثنائيُّ الاتجاه (رأسُ analytics.js) */
const dayMon = s => { const [, m, d] = String(s).split('-'); return `${AR(+d)} ${MON[+m - 1]}`; };
const R   = v => Math.round(Number(v) || 0);
const pct = v => v == null ? '—' : AR(R(v)) + '٪';
/* 📌 وما قارب حدَّ النجاح ولم يبلغه يُكتب بكسره: ٦٤٫٦ تُقرّب إلى ٦٥ فتُقرأ ناجحةً وهي دونه */
const pctOf = x => x.mastery != null && x.mastery < x.pass && R(x.mastery) >= x.pass
  ? AR(Number(x.mastery).toFixed(1)).replace('.', '٫') + '٪' : pct(x.mastery);
const points  = n => N(n, 'نقطة واحدة', 'نقطتين', 'نقاط', 'نقطة');
const answers = n => N(n, 'إجابة واحدة', 'إجابتان', 'إجابات', 'إجابة');
const ansOf   = n => N(n, 'إجابة واحدة', 'إجابتين', 'إجابات', 'إجابة');
const nth = n => +n === 1 ? 'الأولى' : AR(n);
const bdi = s => `<bdi>${esc(s)}</bdi>`;
/* 🆕 b294 · اختبارٌ أُرشف درسُه أو سُحب بعد أن حُلّ: نتيجتُه باقية، واسمُه ومادّتُه محجوبان عن الطالب — فترسل القاعدةُ «اختبار ‹رقمه›» ومادّةً «—» */
const gone = x => !x.lesson && x.title === `اختبار ${x.quiz_id}`;
const nameOf = x => gone(x) ? 'اختبار لم يعد متاحاً' : plainTitle(x.lesson || x.title || 'اختبار');
const low = x => x.mastery != null && x.mastery < x.pass;
const WEAK = 60;                                     // دونها فرعٌ أو مادّةٌ يستحقّ عودة — حدُّ `band` في analytics.js

const line = (d, w, s = 18) => `<svg class="pm-ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const GO   = line('<path d="M15 18l-6-6 6-6"/>', 2);
const BACK = line('<path d="M9 18l6-6-6-6"/>', 2, 16);
const CLOCK = line('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', 1.85);
/* علامةُ الحال: معيّنُ القلم ممتلئاً أو نصفَه أو مفرّغاً — فالحالُ تُعرف بشكلها لا بلونها وحده */
const mark = d => `<svg class="pm-ic" width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const MARK = {
  cleared:    mark('<path d="M7 1.2L12.8 7 7 12.8 1.2 7z" fill="currentColor" stroke="none" opacity=".2"/><path d="M4.3 7.2l2 2 3.6-4"/>'),
  persistent: mark('<path d="M10.8 7A3.9 3.9 0 1 1 9 3.7"/><path d="M9.8 1.9L9 4l2.1.4"/>'),
  partial:    mark('<path d="M7 1.4L12.6 7 7 12.6 1.4 7z"/><path d="M7 1.4L12.6 7 7 12.6z" fill="currentColor"/>'),
  untested:   mark('<path d="M7 1.6L12.4 7 7 12.4 1.6 7z" stroke-dasharray="2.4 2"/>')
};

/* ═══════════ القلم ═══════════
   قَطّةُ القصبة مائلة: كلُّ نقطةٍ في الضربة لها حافّتان على خطٍّ مائلٍ (‎DX‎ · ‎DY‎) — فتبدأ وتنتهي بقطعٍ مائلٍ كالقصب لا باستدارة. */
const DX = .54, DY = .84, f1 = n => n.toFixed(1);
const dia = (x, y, r) => `${f1(x)},${f1(y - r * .92)} ${f1(x + r * 1.05)},${f1(y)} ${f1(x)},${f1(y + r * .92)} ${f1(x - r * 1.05)},${f1(y)}`;
const text = (x, y, t, o = '') => `<text x="${f1(x)}" y="${f1(y)}" ${o}>${t}</text>`;
/* ⚠️ والرسمُ `direction:ltr` لئلّا ينقلب `text-anchor`، فتقع «٪» يميناً — و`U+200F` بعدها يردّها إلى موضعها */
const P = v => pct(v) + '‏';

/* منحنىً لا يتجاوز نقاطَه (Fritsch–Carlson): لا يرسم قمّةً ولا قاعاً بين أسبوعين لم يقعا.
   📌 وكان في النموذج يستوي عند كلّ أسبوع، فصار ستّةٌ وعشرون أسبوعاً أمواجاً. */
function curve(p){
  const n = p.length, d = [], m = [];
  for(let i = 0; i < n - 1; i++) d.push((p[i + 1].y - p[i].y) / (p[i + 1].x - p[i].x));
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for(let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]);
  return p.slice(1).map((b, i) => { const a = p[i], h = (b.x - a.x) / 3;
    return `C${f1(a.x + h)} ${f1(a.y + m[i] * h)} ${f1(b.x - h)} ${f1(b.y - m[i + 1] * h)} ${f1(b.x)} ${f1(b.y)}`; }).join('');
}
const edge = (p, s) => p.map(q => ({ x: q.x + s * q.h * DX, y: q.y - s * q.h * DY }));
function stroke(p){
  const up = edge(p, 1), dn = edge(p, -1).reverse();
  return `M${f1(up[0].x)} ${f1(up[0].y)}${curve(up)}L${f1(dn[0].x)} ${f1(dn[0].y)}${curve(dn)}Z`;
}
/* ضربةٌ مفردةٌ من ‎x0‎ إلى ‎x1‎ على سطرٍ مستوٍ — للفرع وللمحاولات */
const dash = (x0, x1, y, h0, h1) => { const q = (x0 + x1) / 2, a = h0 * DX, b = h0 * DY, c = h1 * DX, e = h1 * DY;
  return `M${f1(x0 + a)} ${f1(y - b)}Q${f1(q)} ${f1(y - (h0 + h1) * .56)} ${f1(x1 + c)} ${f1(y - e)}L${f1(x1 - c)} ${f1(y + e)}Q${f1(q)} ${f1(y + (h0 + h1) * .36)} ${f1(x0 - a)} ${f1(y + b)}Z`; };

let _uid = 0;
const grads = id => `<defs><linearGradient id="${id}" x1="1" y1=".2" x2="0" y2=".8"><stop offset="0" stop-color="var(--ink-deep)" stop-opacity=".82"/><stop offset=".4" stop-color="var(--ink-mid)"/>
  <stop offset=".76" stop-color="var(--ink-deep)"/><stop offset="1" stop-color="var(--ink-bright)"/></linearGradient>
  <linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--ink-bright)" stop-opacity=".22"/><stop offset="1" stop-color="var(--ink-deep)" stop-opacity=".26"/></linearGradient></defs>`;

/* s: [{ v القيمة أو null, w عددُ الإجابات, label تحت المحور, tip فوق النقطة أو '' }] · o: { pass حدٌّ يُرسم أو null }
   ⇒ { svg, at(x) أقربُ نقطة, mark(i) علامتُها } · ⚠️ ونقطتان فأكثر: الواحدةُ لا خطَّ لها (`firstWeek`) */
function strokeOf(s, W, H, o = {}){
  const phone = W < 520, n = s.length, r = phone ? 46 : 58, l = phone ? 18 : 30, t = o.tips ? 40 : 28, b = 38, pw = W - r - l, ph = H - t - b;
  const on = s.filter(q => q.v != null).map(q => q.v);
  const lo = Math.min(46, Math.floor((Math.min(...on) - 10) / 5) * 5), hi = Math.max(86, Math.ceil((Math.max(...on) + 8) / 5) * 5);
  const Y = v => t + (hi - v) / (hi - lo) * ph, X = i => W - r - i / (n - 1) * pw, step = pw / (n - 1);
  /* السُّمكُ من عدد الإجابات، وسقفُه يضيق حين تتقارب الأسابيع لئلّا تنسدّ الضربة */
  const top = Math.min(phone ? 11.5 : 15, 2.5 + step * .36), most = Math.max(35, ...s.map(q => q.w || 0));
  const half = w => 3 + Math.pow(Math.max(0, Math.min(1, ((w || 0) - 10) / (most - 10))), 1.32) * top;
  const id = 'pm' + (++_uid), g = [], ink = [];
  const lines = [50, 80].filter(v => o.pass == null || Math.abs(v - o.pass) > 9); if(o.pass != null) lines.push(+o.pass);
  lines.forEach(v => g.push(`<path class="${v === +o.pass ? 'pm-pass' : 'pm-rule'}" d="M${l} ${f1(Y(v))}H${W - r}"/>`, text(W - 4, Y(v) + 4.5, P(v), 'text-anchor="end"')));

  const spot = i => ({ x: X(i), y: Y(s[i].v), h: half(s[i].w), i }), runs = [], gaps = [];
  s.forEach((q, i) => { const box = q.v == null ? gaps : runs, last = box[box.length - 1];
    if(last && last[last.length - 1] === i - 1) last.push(i); else box.push([i]); });
  const ys = s.map((q, i) => q.v != null ? Y(q.v) : null);

  /* ما بلا نشاط: جسرٌ منقّطٌ بين ما قبله وما بعده، ومعيّنٌ مفرّغٌ لكلّ أسبوع، وعبارةٌ واحدةٌ للفجوة كلِّها حيث تتّسع لها.
     ⚠️ ولا يُوصل بضربة: وصلُه يرسم تعلّماً لم يقع (b50). */
  gaps.forEach(k => { const a = k[0] - 1, z = k[k.length - 1] + 1, ya = ys[a], yz = z < n ? ys[z] : ya, xa = X(a), xz = z < n ? X(z) : X(n - 1);
    const at = i => ya + (yz - ya) * ((X(i) - xa) / ((xz - xa) || 1)) - (z < n ? 4 : 0);
    g.push(`<path class="pm-gap" d="M${f1(xa - half(s[a].w) * DX - 4)} ${f1(ya)}L${f1(xz + (z < n ? half(s[z].w) * DX + 4 : 0))} ${f1(yz)}"/>`);
    k.forEach(i => { ys[i] = at(i); g.push(`<polygon class="pm-hole" points="${dia(X(i), ys[i], k.length > 6 ? 3.4 : 5)}"/>`); });
    const words = k.length === 1 ? 'بلا نشاط' : `${N(k.length, 'أسبوع', 'أسبوعان', 'أسابيع', 'أسبوعاً')} بلا نشاط`, room = Math.abs(xz - xa) - (z < n ? 34 : 14);
    if(!o.tips && room > words.length * 6.4) g.push(text((xa + xz) / 2, Math.min(...k.map(i => ys[i])) - 14, words, 'text-anchor="middle"')); });

  runs.forEach(k => { const p = k.map(spot);
    if(p.length === 1) return ink.push(`<polygon fill="url(#${id})" points="${dia(p[0].x, p[0].y, Math.max(6.5, p[0].h * 1.15))}"/>`);
    const d = stroke(p); ink.push(`<path fill="url(#${id})" d="${d}"/><path fill="url(#${id}s)" d="${d}"/>`); });

  /* التواريخ: الأخيرُ دائماً، وما قبله على مسافةٍ واحدةٍ لا يتلاصق فيها نصّان، والأوّلُ إن بقي له مكان */
  const every = Math.max(1, Math.ceil((o.min || 84) / step)), dates = [];
  for(let i = n - 1; i >= 0; i -= every) dates.push(i);
  if(dates[dates.length - 1] !== 0 && (dates[dates.length - 1] * step) >= (o.min || 84)) dates.push(0);
  s.forEach((q, i) => {
    const x = X(i);
    if(!o.tips) g.push(`<polygon class="pm-tick" points="${dia(x, H - b + 4, 2.4)}"/>`);
    if(dates.includes(i)) g.push(text(Math.max(phone ? 28 : 24, x), H - 10, q.label, `text-anchor="middle" data-d="${i}"`));
    if(o.tips && q.v != null) g.push(text(x, Y(q.v) - Math.max(6.5, half(q.w)) * DY - 12, P(q.v), 'class="pm-tip" text-anchor="middle"'));
  });
  return {
    svg: `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true">${grads(id)}${g.join('')}<g class="pm-pen">${ink.join('')}</g><g class="pm-at"></g></svg>`,
    at: x => Math.max(0, Math.min(n - 1, Math.round((W - r - x) / step))),
    mark(i){ const q = s[i], x = X(i), y = ys[i], h = q.v == null ? 5 : Math.max(3, half(q.w)) * DY, from = y + h + 7, to = H - b - 4;
      return (from < to ? `<path class="pm-drop" d="M${f1(x)} ${f1(from)}V${f1(to)}"/>` : '') + (q.v == null ? '' : `<polygon class="pm-dot" points="${dia(x, y - h - 10, 4.6)}"/>`); }
  };
}

/* فرعٌ أو مادّة: من الصفر يميناً إلى إتقانه */
const rowInk = (v, W, H, tone) => { const x0 = W - 8, x1 = x0 - Math.max(.03, Math.min(1, v / 100)) * (W - 24), y = H / 2;
  return `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true"><path class="pm-rule" d="M4 ${y}H${W - 4}"/><g class="pm-pen ${tone}"><path d="${dash(x0, x1, y, 3.6, 9.6)}"/></g></svg>`; };

/* أثرُ المحاولة: من نتيجة الأولى (معيّنٌ مفرّغ) إلى آخرها (ممتلئ)، والقلمُ يغلظ في اتجاه الصعود. والخطُّ المنقّطُ حدُّ نجاح هذا الاختبار */
function sweepInk(a, z, pass, W, H, tone){
  const X = v => W - 12 - Math.max(0, Math.min(100, v)) / 100 * (W - 24), y = H / 2, up = z >= a, one = a === z, xa = one ? Math.min(W - 6, X(z) + 26) : X(a), xz = X(z);
  return `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true"><path class="pm-rule" d="M8 ${y}H${W - 8}"/>${pass == null ? '' : `<path class="pm-pass up" d="M${f1(X(pass))} 1V${H - 1}"/>`}
    <g class="pm-pen ${tone}"><path d="${dash(xa, xz, y, one ? 2 : up ? 2.6 : 6.4, one ? 5.6 : up ? 8 : 3.4)}"${one ? ' opacity=".55"' : ''}/></g>
    ${one ? '' : `<polygon class="pm-from ${tone}" points="${dia(X(a), y, 4.6)}"/>`}<polygon class="pm-to ${tone}" points="${dia(xz, y, 5.2)}"/></svg>`;
}

/* ═══════════ الرأس ═══════════ */

/* 🎓 واقعةٌ تُرى في الرسم لا خلاصةُ نافذةٍ مختارة: هذا الأسبوعُ وأوّلُ أسبوع — طرفا الضربة بعينهما.
   ⚠️ والقاعدةُ تردّ ستّةً وعشرين أسبوعاً على الأكثر: فإن امتلأت فأوّلُها ليس أوّلَ أسبوعٍ للطالب، ويُسمّى بتاريخه. */
function headLine(tr, me, scope){
  const act = tr.filter(q => q.mastery != null), end = tr[tr.length - 1], b = v => `<b>${pct(v)}</b>`;
  if(!act.length) return '';                                           // يقولها المسرحُ في مكان الخطّ
  if(scope?.thin) return `عيّنة صغيرة من ${ansOf(scope.answered)}، لا تكفي لصورة ثابتة بعد.`;
  if(end.mastery == null){ let gap = 0; for(let i = tr.length - 1; tr[i].mastery == null; i--) gap++;
    return `لا إجابات هذا الأسبوع، وآخر نشاط${me ? 'ك' : ''} قبل ${N(gap, 'أسبوع', 'أسبوعين', 'أسابيع', 'أسبوعاً')}.`; }
  if(act.length === 1) return '';                                      // ويقولها المسرحُ أيضاً: أوّلُ أسبوعٍ جملةٌ لا خطّ
  const a = act[0], when = tr.length >= 26 ? `أسبوع ${dayMon(a.from)}` : 'أوّل أسبوع';
  return R(a.mastery) === R(end.mastery) ? `هذا الأسبوع ${b(end.mastery)}، كما كان في ${when}.` : `هذا الأسبوع ${b(end.mastery)}، وكان ${b(a.mastery)} في ${when}.`;
}

/* 🆕 b183 · «الإنجاز» دروسٌ نجح فيها (179) بعدّاد الرئيسة نفسِه، ومن دخل ولم ينجح لا يضيع: «و٣ دروس قيد المحاولة» عدداً لا نسبةً ثانية (قرارُ المالك) */
const stats = (o, cp) => { const none = o.mastery == null;
  const lessons = !cp.required ? (none ? 'لا دروس منشورة بعد' : '')          // ومن له نتيجةٌ فله درس: لا تُقال له
    : (cp.done ? `أُنجز <b>${AR(cp.done)}</b> من ${AR(cp.required)} ${NW(cp.required, 'درس', 'درسين', 'دروس', 'درساً')} (${pct(cp.pct)})` : `لا درس منجز بعد من ${AR(cp.required)}`)
      + (cp.trying ? `، و${N(cp.trying, 'درس واحد', 'درسان', 'دروس', 'درساً')} قيد المحاولة` : '');
  return `<div class="pm-stats">${[none ? '' : `<b>${pct(o.mastery)}</b> إتقان الاختبارات`, lessons].filter(Boolean).map(t => `<span class="pm-stat">${t}</span>`).join('<i class="pm-sep"></i>')}</div>`; };

const pill = (attr, t) => `<button type="button" class="pm-pill" ${attr}>${BACK}${t}</button>`;

/* 🆕 b333 · **مستوى الطالب ومن أين جاء — للمعلّم** (443 · spec-exam-path.md ق٦: «المعلّمُ يرى السطرين: نتيجةَ الاختبار، وما اختاره المتعلّم»).
      قِيس قبلها: لا شاشةَ معلّمٍ كانت تعرض المستوى، ومنذ b332 يختار طالبُ IELTS مستواه بنفسه.
   🔑 **جملةٌ واحدة لا سطران حين يتّفقان** (④ أعلاه: لا شيءَ يُقال مرّتين): «من نتيجة الاختبار» تقول السطرين معاً.
      وحين يختلفان يُقالان في الجملة نفسها، والمقارنةُ بالمعرّف (`level_id` · `test_id`) لا بالاسم.
   📌 والمصدرُ اسمٌ لا خطاب (§٤ من الهويّة اللغويّة): «باختيار الطالب» تصحّ للطالبة والطالب في سجلّ المعلّم.
   📌 وللمعلّم وحده: الطالبُ يرى مستواه في صفحة مادّته («مستواك · تغيير» · b332)، و«باختيار الطالب» بصيغة الغائب لا تخاطبه. */
const LV_SRC = { test: 'من نتيجة الاختبار', self: 'باختيار الطالب', teacher: 'بتعيين المعلم', promotion: 'بالترقية',
                 provisional: 'مبدئيّاً', profile: 'من بيانات التسجيل' };
function levelLines(ls, sub){
  if(!Array.isArray(ls) || !ls.length) return '';
  const b = s => `<b>${bdi(s)}</b>`;
  return ls.map(x => {
    const at = x.test_at ? ` في ${dayMon(x.test_at)}` : '', how = LV_SRC[x.source] || '';
    const t = x.level_id == null
        ? `أوصى الاختبار${at} بمستوى ${b(x.test)}، ولا مستوى محفوظ بعد`
      : x.source === 'test' && (x.test_id == null || x.test_id === x.level_id)
        ? `المستوى ${b(x.level)} من نتيجة الاختبار${at}`
      : `المستوى ${b(x.level)}${how ? ' ' + how : ''}` + (x.test_id == null
          ? (x.source === 'self' ? '، دون اختبار تحديد المستوى' : '')
          : x.test_id === x.level_id ? `، وهو ما أوصى به الاختبار${at}` : `، وأوصى الاختبار${at} بمستوى ${b(x.test)}`);
    return `<p class="pm-line pm-lv">${sub ? '' : `${bdi(x.subject)}: `}${t}</p>`;
  }).join('');
}

/* ═══════════ الخطوةُ التالية ═══════════
   أضعفُ ما لم يبلغ حدَّ النجاح، وإلّا فأوّلُ المفتوح، وإلّا فلا شيءَ ينتظر. وتحتها الجبهةُ وحدها لا الباقي كلُّه:
   🎓 درسٌ مقفلٌ خلف سلسلةٍ لم تُستوفَ يُقال عدداً **مع سببه** — رقمٌ بلا سببٍ يُقرأ حجباً، وبسببه يُقرأ طريقاً (96).
   ⚠️ والمعلّمُ لا يفتح درسَ طالبه من هنا: زرُّه «تفاصيل الاختبار»، والمفتوحُ لطالبه يُقرأ ولا يُضغط. */
function stepCard(d, p){
  const { me, sel } = p, weak = (d.quizzes || []).filter(low).sort((a, b) => a.mastery - b.mastery)[0];
  let open = d.next || [];
  const first = weak ? null : open[0];
  if(first) open = open.slice(1);
  const wait = (d.locked || []).reduce((s, x) => s + (x.count || 0), 0), show = p.more.next ? open : open.slice(0, 2);
  const eye = (t, x) => `<p class="pm-eye"><span>${t}${sel.subject || !x.subject ? '' : `، ${bdi(x.subject)}`}</span>`;
  const subj = x => ({ ...x, subject: (p.opts.find(s => String(s.subject_id) === String(x.subject_id)) || {}).name });
  const main = weak ? `<section class="pm-focus warm">${eye('يستحقّ عودة', subj(weak))}<b>${pctOf(weak)}</b></p><h2 dir="auto">${esc(nameOf(weak))}</h2>
        <p class="pm-why">النجاح من ${pct(weak.pass)}${weak.since_best < -2 ? `، وأعلى نتيجة كانت ${pct(weak.best)} في المحاولة ${nth(weak.best_no)}` : ''}.</p>
        ${me && weak.lesson ? `<button type="button" class="pm-main" data-go="${escA(weak.quiz_id)}" data-in="${escA(weak.subject_id ?? '')}">العودة إلى الدرس${GO}</button>`
                            : `<button type="button" class="pm-main" data-q="${escA(weak.quiz_id)}">تفاصيل الاختبار${GO}</button>`}</section>`
    : first ? `<section class="pm-focus">${eye('الدرس التالي', first)}</p><h2 dir="auto">${esc(nameOf(first))}</h2>
        ${me ? `<button type="button" class="pm-main" data-go="${escA(first.quiz_id)}" data-in="${escA(first.subject_id ?? '')}">فتح الدرس${GO}</button>` : ''}</section>`
    : `<section class="pm-focus"><h2>لا شيء مفتوح الآن</h2><p class="pm-why">${me ? 'أتممت كلّ ما فُتح لك.' : 'اكتمل كلّ ما فُتح.'}</p></section>`;
  const row = x => { const tx = `<span class="pm-otx"><span class="pm-ot" dir="auto" title="${escA(nameOf(x))}">${esc(nameOf(x))}</span>${sel.subject ? '' : `<span class="pm-os">${bdi(x.subject || '')}</span>`}</span>`;
    return me ? `<button type="button" class="pm-open" data-go="${escA(x.quiz_id)}" data-in="${escA(x.subject_id ?? '')}">${tx}<span class="pm-act">فتح</span></button>` : `<div class="pm-open">${tx}</div>`; };
  return `<aside class="pm-step" aria-label="الخطوة التالية">${main}${open.length || wait ? `<div class="pm-also">
      ${open.length ? `<div class="pm-ah"><h3>${first ? 'ومتاح أيضاً' : 'متاح الآن'}</h3>${open.length > show.length ? `<button type="button" class="pm-all" data-more="next">عرض الكلّ (${AR(open.length)})</button>` : ''}</div>${show.map(row).join('')}` : ''}
      ${wait ? `<p class="pm-wait">${open.length || first ? `وبعدها ${N(wait, 'اختبار واحد', 'اختباران', 'اختبارات', 'اختباراً')}` : N(wait, 'اختبار واحد', 'اختباران', 'اختبارات', 'اختباراً')}${
        wait > 2 ? '، يُفتح كلّ منها بإتمام ما قبله.' : wait === 2 ? '، يُفتح كلّ منهما بإتمام ما قبله.' : '، يُفتح بإتمام ما قبله.'}</p>` : ''}</div>` : ''}</aside>`;
}

/* ═══════════ المسرح: أسابيعُ أو فروع ═══════════ */

/* 🆕 b294 · الأسبوعُ الوحيد الذي فيه إجابات: ما وقع عدداً يُفهم بلا مفتاح، ونقطةٌ لكلّ إجابة والممتلئةُ صحيحة. وما فوق المئة شريطٌ بالقلم.
   📌 و`correct` لا ترسلها القاعدة، وتُردّ من النسبة: خانتُها العشريّةُ تكفي لألف إجابةٍ في الأسبوع. */
const dots = (c, a) => { const k = a <= 10 ? a : a <= 32 ? 16 : a <= 60 ? 20 : 25, rows = Math.ceil(a / k), q = 30;
  return `<svg class="pm-dots" viewBox="0 0 ${k * q} ${rows * q}" style="max-width:${k * (k <= 16 ? 30 : k === 20 ? 26 : 22)}px" aria-hidden="true">${Array.from({ length: a }, (_, i) =>
    `<polygon${i < c ? ' class="on"' : ''} points="${dia((k - i % k - .5) * q, (Math.floor(i / k) + .5) * q, i < c ? 10.5 : 9.6)}"/>`).join('')}</svg>`; };
function firstWeek(w, now){
  const a = w.answered, c = Math.min(a, Math.round(w.mastery * a / 100)), B = n => `<b>${n}</b>`;
  const say = a === 1 ? `إجابة واحدة، ${c ? 'وهي صحيحة' : 'ولم تصحّ بعد'}`
    : c === a ? (a === 2 ? 'إجابتان، وكلتاهما صحيحة' : `${B(AR(a))} ${NW(a, '', '', 'إجابات', 'إجابة')}، كلّها صحيحة`)
    : `${!c ? 'لا إجابات صحيحة بعد' : c === 1 ? 'إجابة واحدة صحيحة' : c === 2 ? 'إجابتان صحيحتان' : `${B(AR(c))} ${NW(c, '', '', 'إجابات صحيحة', 'إجابة صحيحة')}`} من ${a === 2 ? 'اثنتين' : B(AR(a))}`;
  return `<div class="pm-first"><p class="pm-say">${say}</p>${a <= 100 ? dots(c, a) : `<div class="pm-ink" data-ink="row" data-v="${w.mastery}" data-t=""></div>`}
    <p class="pm-next">${now ? 'رسم التقدّم يبدأ من الأسبوع الثاني.' : 'رسم التقدّم يبدأ مع أوّل إجابات جديدة.'}</p></div>`;
}

const seg = v => `<div class="pm-seg" role="group" aria-label="طريقة العرض">${[['strands', 'الفروع'], ['weeks', 'الأسابيع']].map(([k, t]) =>
  `<button type="button" data-view="${k}" aria-pressed="${v === k}">${t}</button>`).join('')}</div>`;

function stage(d, p, strands){
  const tr = d.trend || [], act = tr.filter(q => q.mastery != null), any = act.length > 1, one = act.length === 1 ? act[0] : null, both = strands.length > 1 && !p.sel.strand, view = both ? p.sel.view : 'weeks';
  if(view === 'strands') return `<section class="pm-stage" aria-label="إتقان الفروع"><div class="pm-meta">${seg(view)}</div><div class="pm-brs">${strands.map(b => {
      const tone = b.thin ? 'faint' : b.mastery < WEAK ? 'warm' : '', tag = b.strand_id == null ? 'div' : 'button';
      return `<${tag}${tag === 'button' ? ` type="button" data-br="${escA(b.strand_id)}"` : ''} class="pm-br ${tone}"><span class="pm-bn">${bdi(b.name)}${b.thin ? '<small>عيّنة صغيرة</small>' : ''}</span>
        <span class="pm-ink" data-ink="row" data-v="${b.mastery}" data-t="${tone}"></span><b>${pct(b.mastery)}</b></${tag}>`; }).join('')}</div></section>`;
  return `<section class="pm-stage" aria-label="الأداء عبر الأسابيع"><div class="pm-meta">${both ? seg(view) : ''}${any ? `<p class="pm-read" id="pmRead"></p>
        <p class="pm-key"><i></i>الارتفاع: الإتقان، والسُّمك: عدد الإجابات</p>` : one ? `<p class="pm-read"><b>${tr.length < 26 ? 'أوّل أسبوع، من ' : 'أسبوع '}${dayMon(one.from)}</b></p>` : ''}</div>
      ${any ? `<div class="pm-ink wk" data-ink="weeks"></div>` : one ? firstWeek(one, one === tr[tr.length - 1])
            : `<div class="pm-none"><svg width="220" height="60" viewBox="0 0 220 60" aria-hidden="true"><path class="pm-gap" d="M196 42Q120 30 12 14"/><polygon class="pm-hole" points="${dia(204, 43, 6)}"/></svg>
                <p>${p.me ? 'أوّل اختبار يرسم بداية الخطّ هنا.' : 'يظهر الخطّ هنا مع أوّل اختبار.'}</p></div>`}</section>`;
}

/* سطرُ القراءة. 📌 وآخرُ أسبوعٍ بلا نسبته: قالها الرأسُ فوقه */
const week = (w, last) => `<b>أسبوع ${dayMon(w.from)}</b>${[w.mastery == null ? 'بلا نشاط' : '', w.mastery != null && !last ? `إتقان <b>${pct(w.mastery)}</b>` : '', w.mastery != null ? answers(w.answered) : '',
  !last && w.done != null ? `الإنجاز ${pct(w.done)}` : ''].filter(Boolean).map(x => `<i class="pm-sep"></i><span>${x}</span>`).join('')}`;

/* ═══════════ الموادّ ═══════════ */
const letter = n => { const s = String(n || '').trim(); return ([...s.replace(/^ال(?=\S{2})/, '')][0] || '').toUpperCase(); };
function strip(p){
  const all = p.opts; if(!all.length) return '';
  const show = p.more.subs || all.length <= 8 ? all : all.slice(0, 8);
  return `<div class="pm-subs" role="group" aria-label="المواد، الأضعف أوّلاً">${show.map(s => { const art = p.art(s);
    /* 🆕 b294 · وما لا مادّةَ له (`gone`) يُسمّى ولا يُضغط: لا شيءَ يُصفّى به */
    if(s.subject_id == null) return `<div class="pm-sub thin"><span class="pm-pic" aria-hidden="true">${MARK.untested}</span><span class="pm-stx"><span class="pm-sn"><span>دروس غير متاحة</span><b>${pct(s.mastery)}</b></span>
        <span class="pm-sm">${N(s.quizzes, 'اختبار واحد', 'اختباران', 'اختبارات', 'اختباراً')}، ${answers(s.answered)}</span></span></div>`;
    return `<button type="button" class="pm-sub${s.thin ? ' thin' : ''}" data-s="${escA(s.subject_id)}" aria-pressed="${String(p.sel.subject) === String(s.subject_id)}">
      <span class="pm-pic" aria-hidden="true">${art ? `<img src="${escA(art)}" alt="" width="50" height="50" decoding="async">` : `<b>${esc(letter(s.name))}</b>`}</span>
      <span class="pm-stx"><span class="pm-sn"><span dir="auto" title="${escA(s.name)}">${esc(s.name)}</span><b class="${!p.me && s.mastery < WEAK ? 'warm' : ''}">${pct(s.mastery)}</b></span>
        <span class="pm-sm">${s.thin ? `<span class="pm-thin">عيّنة صغيرة</span> ${answers(s.answered)}` : `${N(s.quizzes, 'اختبار واحد', 'اختباران', 'اختبارات', 'اختباراً')}، ${answers(s.answered)}`}</span></span></button>`; }).join('')}</div>
    ${show.length < all.length ? `<button type="button" class="pm-more" data-more="subs">باقي المواد (${AR(all.length - show.length)})</button>` : ''}`;
}

/* ═══════════ أنماطُ الأخطاء ═══════════
   🎓 الترتيبُ يختلف بالقارئ لا بالبيانات: للطالب ما زال أوّلاً — دليلٌ أنّ جهده أثمر، وللمعلّم المستعصي أوّلاً — عملُه فرزٌ وتدخّل.
   ⚠️ و`untested` لا يُعرض حكماً: اختبارٌ بمحاولةٍ واحدةٍ لم يُختبر علاجُه أصلاً. */
const DXS = { persistent: 'يحتاج عودة', partial: 'في الطريق', cleared: 'زال', untested: 'لم يُختبر' };
const seen = x => { const q = x.quizzes, r = x.retried, c = x.cleared, some = n => n === 1 ? 'واحد' : n === 2 ? 'اثنان' : AR(n);
  if(q === 1) return `ظهر في اختبار واحد، ${!r ? 'ولم يُعَد بعد' : c ? 'وزال بعد إعادته' : 'وبقي بعد إعادته'}`;
  const of = q === 2 ? 'هما' : 'ها', head = `ظهر في ${N(q, '', 'اختبارين', 'اختبارات', 'اختباراً')}، `, gone = `وزال من ${c === 1 ? 'واحد' : c === 2 ? 'اثنين' : AR(c)}`;
  if(!r) return `${head}ولم يُعَد أيّ من${of} بعد`;
  if(r === q) return head + (c === 0 ? `وبقي بعد إعادت${of}` : c === r ? `وزال بعد إعادت${of}` : `${gone} بعد إعادت${of}`);
  return `${head}أُعيد من${of} ${some(r)}، ${c === 0 ? 'ولم يزل' : c === r ? 'وزال' : gone}`; };
/* نصُّ الطالب في القاعدة «كذا. والحل: كذا.» ⇐ جملتان: ما وقع، وما يُفعل. والنصُّ لا يُمسّ، وما بلا «والحل» يبقى كما هو */
const halves = t => { const m = String(t || '').trim().split(/\s*والحلّ?\s*:\s*/); return [m[0], m.slice(1).join(' ')]; };

function errors(dx, p){
  const { me } = p, all = dx.patterns || [], r = dx.rush || {}, has = x => x.note && String(x.note).trim();
  /* 🔴 نمطٌ بلا صياغةٍ لا يحمل للطالب شيئاً (الكودُ والاسمُ محجوبان · 62) ⇒ يُطوى عنه **ويُعدّ**؛ وللمعلّم يُعرض موسوماً: هو من يملك أن يكتبها */
  const list = (me ? all.filter(has) : all), hidden = all.length - list.length;
  const order = (me ? ['cleared', 'persistent', 'partial', 'untested'] : ['persistent', 'partial', 'cleared', 'untested']).flatMap(s => list.filter(x => x.state === s));
  const show = p.more.dx ? order : order.slice(0, 3);
  /* 🎓 الاندفاعُ قبل الأنماط حين يكثر (93): من كان خُمسُ إجاباته نقراً بلا قراءةٍ لا يرفعه شرحٌ ولا مراجعة — يرفعه أن يقرأ */
  const rush = !r.gradable || (r.pct || 0) < 20 ? '' : `<article class="pm-rush">${CLOCK}<p><b>${AR(r.rushed)} من ${AR(r.gradable)} ${NW(r.gradable, 'إجابة', 'إجابتين', 'إجابات', 'إجابة')} (${pct(r.pct)})</b>
      جاءت خاطئة في أقلّ من ${N(r.threshold, 'ثانية', 'ثانيتين', 'ثوان', 'ثانية')}${me ? '، وهذا أسرع من قراءة السؤال. وقراءته مرّتين قبل الاختيار قد ترفع النتيجة أكثر من أيّ مراجعة.' : '، أي نقراً بلا قراءة. والأنماط هنا محسوبة بعد استبعادها.'}</p></article>`;
  const card = x => { const [what, fix] = halves(x.note), t = me ? what : x.name || what || x.code || 'نمط بلا تعريف';
    return `<article class="pm-dx ${x.state}"><p class="pm-dt"><span class="pm-state">${MARK[x.state] || ''}${DXS[x.state] || ''}</span><span class="pm-seen">${seen(x)}</span></p>
      <p class="pm-what" dir="auto">${fmt(t)}${!me && x.code ? ` <small><bdi>${esc(x.code)}</bdi></small>` : ''}</p>
      ${!me && x.name && has(x) ? `<p class="pm-note" dir="auto">${fmt(what)}</p>` : ''}${!me && !has(x) ? '<p class="pm-note">بلا صياغة للطالب، فلا يراه.</p>' : ''}
      ${(me ? fix : x.remedy || fix) ? `<p class="pm-fix"><b>${me ? 'الحل' : 'العلاج'}:</b> ${fmt(me ? fix : x.remedy || fix)}</p>` : ''}</article>`; };
  return `<section class="pm-sec" aria-labelledby="pmDx"><header class="pm-sh"><h2 id="pmDx">أنماط الأخطاء</h2><p>${me ? 'ما كشفته إجاباتك وكيف يتغيّر' : 'المستعصي أوّلاً'}</p></header>
    ${rush}${show.map(card).join('')}
    ${!order.length && !hidden ? `<p class="pm-empty">لا أنماط أخطاء مسجَّلة حتى الآن.</p>` : ''}
    ${order.length > show.length ? `<button type="button" class="pm-more" data-more="dx">عرض المزيد (${AR(order.length - show.length)})</button>` : ''}
    ${hidden ? `<p class="pm-empty">${order.length ? `و${N(hidden, 'نمط آخر لم تُكتب له', 'نمطان آخران لم تُكتب لهما', 'أنماط أخرى لم تُكتب لها', 'نمطاً آخر لم تُكتب لها')}` : `رُصد ${N(hidden, 'نمط واحد لم تُكتب له', 'نمطان لم تُكتب لهما', 'أنماط لم تُكتب لها', 'نمطاً لم تُكتب لها')}`} صياغة بعد.</p>` : ''}</section>`;
}

/* ═══════════ أثرُ المحاولة ═══════════
   كانت قائمتين («ما تحسّن» و«يستحقّ عودة»)، وصارت واحدةً يقول القلمُ فيها الاثنين. وفي الوجه المختصر من كلٍّ أبرزُه،
   فلا يحجب كثيرُ التحسّنِ ما يستحقّ عودة ولا العكس؛ والمعلّمُ يبدأ بما يستحقّ عودة.
   📌 والذروةُ تُقال حين يكون الحاضرُ دونها: الفرقُ عن الأولى وحده يخفي انحداراً (b50). */
const KEEP = 5;
function tries(d, p){
  const { me } = p, q = (d.quizzes || []).filter(x => x.mastery != null), gain = x => x.attempts > 1 ? R(x.mastery) - R(x.first) : null;
  const up = q.filter(x => gain(x) > 0).sort((a, b) => gain(b) - gain(a)), weak = q.filter(x => low(x) && !up.includes(x)).sort((a, b) => a.mastery - b.mastery);
  const rest = q.filter(x => !up.includes(x) && !weak.includes(x)).sort((a, b) => String(b.at).localeCompare(String(a.at)));
  const [A, B] = me ? [up, weak] : [weak, up], full = [...A, ...B, ...rest];
  const brief = full.length <= KEEP ? full : [...A.slice(0, Math.max(3, KEEP - B.length)), ...B.slice(0, 2), ...rest].slice(0, KEEP), show = p.more.quiz ? full : brief;
  const twice = full.map(nameOf).filter((n, i, l) => l.indexOf(n) !== i);
  const row = x => { const g = gain(x), n = nameOf(x), tone = low(x) ? 'warm' : '', s = p.opts.find(o => String(o.subject_id) === String(x.subject_id));
    const bits = [p.sel.subject || !s || s.subject_id == null ? '' : bdi(s.name), twice.includes(n) && x.lesson && x.title !== x.lesson ? bdi(x.title) : '',
      x.attempts > 1 ? N(x.attempts, '', 'محاولتان', 'محاولات', 'محاولة') : `محاولة واحدة من ${ansOf(x.answered)}`,
      g == null ? '' : g > 0 ? `أعلى بـ ${points(g)}` : g < 0 ? `أقلّ بـ ${points(-g)}` : 'بلا تغيّر', low(x) ? `والنجاح من ${pct(x.pass)}` : ''].filter(Boolean);
    const tag = gone(x) ? 'div' : 'button';                             // ولا تفاصيلَ تُفتح لما حُجبت أسئلتُه
    return `<${tag}${gone(x) ? '' : ` type="button" data-q="${escA(x.quiz_id)}"`} class="pm-q"><span class="pm-qh"><span class="pm-qt"><bdi>${esc(n)}</bdi></span><b class="${tone}">${g ? `${pct(x.first)} ← ${pctOf(x)}` : pctOf(x)}</b></span>
      <span class="pm-ink" data-ink="sweep" data-a="${g ? x.first : x.mastery}" data-z="${x.mastery}" data-p="${x.pass ?? ''}" data-t="${tone}"></span>
      <span class="pm-qm"><span>${bits.join('، ')}</span><span>${dayMon(x.at)}</span></span>${x.since_best != null && x.since_best < -2 && R(x.best) > R(x.first)
        ? `<span class="pm-qp">أعلى نتيجة كانت ${pct(x.best)} في المحاولة ${nth(x.best_no)}</span>` : ''}</${tag}>`; };
  return `<section class="pm-sec" aria-labelledby="pmTr"><header class="pm-sh"><h2 id="pmTr">أثر المحاولة</h2><p>من أوّل محاولة إلى آخرها، والخطّ المنقّط حدّ النجاح</p></header>
    ${show.length ? `<div class="pm-qs">${show.map(row).join('')}</div>` : '<p class="pm-empty">لا محاولات هنا بعد.</p>'}
    ${full.length > show.length ? `<button type="button" class="pm-more" data-more="quiz">عرض الكلّ (${AR(full.length)})</button>` : ''}</section>`;
}

/* ═══════════ الصفحة ═══════════
   p: { me الطالبُ نفسُه, d ردُّ `student_performance`, dx ردُّ `student_dx`, opts موادُّه كلُّها (من النداء غير المصفّى — b47),
        sel: { subject, strand, view }, more: { next, subs, dx, quiz }, art(s) صورةُ المادّة } */
export function pageHTML(p){
  const { me, d, sel, opts } = p, o = d.overall || {}, tr = d.trend || [];
  /* 🔴 b294 · و`null` هنا «لا اختيار»: كان يطابق مادّةً أو فرعاً بلا معرّف، فيصير عنوانُ الصفحة «—، غير مصنَّف» */
  const pick = (l, k, v) => v == null ? undefined : l.find(x => String(x[k]) === String(v));
  const sub = pick(opts, 'subject_id', sel.subject), strands = sub?.strands || [], br = pick(strands, 'strand_id', sel.strand);
  const names = [me ? (sub ? '' : 'أدائي') : d.student?.name || 'طالب', sub?.name, br?.name].filter(Boolean);
  return `<div class="lp pm"><div class="pm-in">
    <header class="pm-head"><div class="pm-ttl">${me ? '' : `<button type="button" class="pm-pill" id="bk">${BACK}تحليل الأداء</button>`}<h1>${names.map(bdi).join('، ')}</h1>
        ${br ? pill('data-br=""', 'كلّ الفروع') : sub ? pill('data-s=""', 'كلّ المواد') : ''}
        ${headLine(tr, me, br || sub).replace(/^(?=.)(.*)$/s, '<p class="pm-line">$1</p>')}${me ? '' : levelLines(d.levels, sub)}</div>${stats(o, d.completion || {})}</header>
    <div class="pm-hero">${stage(d, p, strands)}${stepCard(d, p)}</div>
    ${strip(p)}
    ${opts.length ? `<div class="pm-low">${errors(p.dx, p)}${tries(d, p)}</div>` : ''}
  </div></div>`;
}

/* ما يُرى قبل الردّ: العنوانُ معروفٌ فيُكتب، وما تحته بهيئته ومقاسه — «شبحٌ مخالفٌ للقادم يُحدث قفزة» (ui.js · SKEL) */
const shell = (title, inner) => `<div class="lp pm"><div class="pm-in"><header class="pm-head"><div class="pm-ttl"><h1>${bdi(title)}</h1></div></header>${inner}</div></div>`;
export const waitHTML = title => shell(title, `<span class="sr-only" role="status">جار التحميل…</span>
    <div class="pm-hero"><i class="sk-b pm-sk"></i><i class="sk-b pm-sk"></i></div><div class="pm-subs">${'<i class="sk-b pm-sk low"></i>'.repeat(4)}</div>`);
/* `inner` جاهزٌ للصفحة (صندوقُ الخطأ أو جملة) */
export const noteHTML = (title, inner, back) => shell(title, `${back ? `<p>${pill('id="bk"', 'تحليل الأداء')}</p>` : ''}${inner}`);

/* ═══════════ الحبر: يُرسم بعد أن يُعرف العرض ═══════════
   🔑 و`first` للكتابة الأولى وحدها: إعادةُ الرسم بتبدّل العرض (درجُ القائمة · دورانُ الهاتف) لا تُعيد الحركة.
   📌 والأسبوعُ يُقرأ بالمرور وباللمس وبالسهمين، ولا يُعاد رسمُ الصفحة له: العلامةُ وسطرُ القراءة وحدهما. */
export function ink(root, trend){
  const boxes = [...root.querySelectorAll('[data-ink]')], wk = root.querySelector('[data-ink="weeks"]'), read = root.querySelector('#pmRead');
  if(!boxes.length) return;
  trend = trend.slice(Math.max(0, trend.findIndex(q => q.mastery != null)));      // نافذةُ ٢٦ أسبوعاً قد تبدأ بفراغ، والخطُّ يبدأ من أوّل عمل
  const n = trend.length;
  let pen = null, wide = 0, cur = n - 1;
  while(cur > 0 && trend[cur].mastery == null) cur--;             // يبدأ بآخر أسبوعٍ فيه عمل: «بلا نشاط» قالها الرأس
  const tell = i => { if(!pen) return;
    wk.querySelector('.pm-at').innerHTML = pen.mark(i);
    wk.querySelectorAll('[data-d]').forEach(e => e.classList.toggle('on', +e.dataset.d === i));
    read.innerHTML = week(trend[i], i === n - 1);
    wk.setAttribute('aria-valuenow', i + 1); wk.setAttribute('aria-valuetext', read.textContent.replace(/\s+/g, ' ').trim()); };
  const draw = first => { wide = root.clientWidth;
    boxes.forEach(el => { const W = Math.floor(el.clientWidth), H = el.clientHeight, v = el.dataset; if(!W || !H) return;
      if(v.ink === 'weeks'){ pen = strokeOf(trend.map(q => ({ v: q.mastery, w: q.answered, label: dayMon(q.from) })), W, H); el.innerHTML = pen.svg; }
      else el.innerHTML = v.ink === 'row' ? rowInk(+v.v, W, H, v.t) : sweepInk(+v.a, +v.z, v.p === '' ? null : +v.p, W, H, v.t);
      el.classList.toggle('write', !!first); });
    if(wk) tell(cur); };
  draw(true);
  const ro = new ResizeObserver(() => { if(!root.isConnected) return ro.disconnect(); if(root.clientWidth !== wide) draw(false); });
  ro.observe(root);
  if(!wk) return;
  const a = { tabindex: 0, role: 'slider', 'aria-label': 'الأسابيع', 'aria-valuemin': 1, 'aria-valuemax': n };
  Object.keys(a).forEach(k => wk.setAttribute(k, a[k]));
  const at = e => pen.at(e.clientX - wk.getBoundingClientRect().left);
  wk.onpointermove  = e => { if(e.pointerType === 'mouse') tell(at(e)); };
  wk.onpointerleave = () => tell(cur);
  wk.onclick   = e => tell(cur = at(e));
  wk.onkeydown = e => { const go = { ArrowLeft: cur + 1, ArrowDown: cur - 1, ArrowUp: cur + 1, ArrowRight: cur - 1, Home: 0, End: n - 1 }[e.key];
    if(go != null){ e.preventDefault(); tell(cur = Math.max(0, Math.min(n - 1, go))); } };
}

/* محاولاتُ اختبارٍ واحدٍ بالقلم نفسه، ومعها حدُّ نجاحه — لشاشة تفاصيله (`openQuiz` · analytics.js). و`box` ذو ارتفاعٍ من CSS */
export function attemptsInk(box, atts, pass){
  const go = () => { const W = Math.floor(box.clientWidth); if(W) box.innerHTML = strokeOf(atts.map(a => ({ v: a.mastery, w: a.answered, label: `محاولة ${AR(a.no)}` })), W, box.clientHeight, { pass, tips: true, min: 78 }).svg; };
  let wide = box.clientWidth; go();
  const ro = new ResizeObserver(() => { if(!box.isConnected) return ro.disconnect(); if(box.clientWidth !== wide){ wide = box.clientWidth; go(); } });
  ro.observe(box);
}
