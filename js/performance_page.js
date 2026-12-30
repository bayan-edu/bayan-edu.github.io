/* ══════════════════════════════════════════════════════════
   بيان — performance_page.js · رسمُ صفحة الأداء «أثر القلم» (b292)

   b352 · تُقرأ أحكام القلم أدناه تاريخاً. بقي اتجاه الزمن وهوية الألوان وفصل المقاييس.
   الرسم الآن حلقة لأسبوع واحد ومنحنى أو أعمدة للأسابيع، وشريط لكل محاولة أو فرع.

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
/* «واحدة» للواحد وحده. يعيد NW صيغة المفرد للمئة أيضاً. */
const answers = n => +n === 1 ? 'إجابة واحدة' : N(n, 'إجابة', 'إجابتان', 'إجابات', 'إجابة');
const ansOf   = n => +n === 2 ? 'إجابتين' : answers(n);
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

/* b352 · النقطة أسبوع أو محاولة فعلية. الحبر يملأ المساحة تحت الأسابيع المتصلة فقط.
   في وضع العدد أعمدة بمقياس مستقل، فلا تُقرأ كثرة الإجابات على محور النسب. */
const limit = n => Math.max(0, Math.min(100, Number(n) || 0));
const f1 = n => n.toFixed(1);
const text = (x, y, t, o = '') => `<text x="${f1(x)}" y="${f1(y)}" ${o}>${t}</text>`;
/* ⚠️ والرسمُ `direction:ltr` لئلّا ينقلب `text-anchor`، فتقع «٪» يميناً — و`U+200F` بعدها يردّها إلى موضعها */
const P = v => pct(v) + '\u200f';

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
/* تسميات b292 أدناه توثّق وظيفة الرسوم قبل إحلال الخطّ والأعمدة والأشرطة في b352.
   ضربةٌ مفردةٌ من x0 إلى x1 على سطرٍ مستوٍ — للفرع وللمحاولات.
   كان السُّمكُ من عدد الإجابات، وسقفُه يضيق حين تتقارب الأسابيع لئلّا تنسدّ الضربة.
   فرعٌ أو مادّة: من الصفر يميناً إلى إتقانه.
   أثرُ المحاولة: من نتيجة الأولى (معيّنٌ مفرّغ) إلى آخرها (ممتلئ)، والقلمُ يغلظ في اتجاه الصعود. والخطُّ المنقّطُ حدُّ نجاح هذا الاختبار */

/* كان عقد b292 للرسم s: [{ v القيمة أو null, w عددُ الإجابات, label تحت المحور, tip فوق النقطة أو '' }]
   وo: { pass حدٌّ يُرسم أو null } ⇒ { svg, at(x) أقربُ نقطة, mark(i) علامتُها }.
   في b352 تمرّ الأسابيع والمحاولات كما هي. ونقطتان فأكثر، الواحدة لا خطّ لها (firstWeek). */
let uid = 0;
function chart(s, W, H, { pass = null, attempts = false, volume = false } = {}){
  const n = s.length, left = 36, right = W - 46, top = attempts ? 32 : 15, base = H - 34;
  const step = (right - left) / Math.max(1, n - 1);
  const max = volume ? 4 * Math.ceil(Math.max(1, ...s.map(q => q.answered)) / 4) : 100;
  const X = i => right - step * i, Y = v => base - v / max * (base - top);
  const id = 'pmArea' + (++uid), grid = [], shapes = [], dates = [];
  const label = v => volume ? AR(v) : P(v);
  const rule = (v, goal) => {
    grid.push(`<path class="${goal ? 'pm-pass' : 'pm-rule'}" d="M${left-10} ${Y(v)}H${right+8}"/>`,
      text(W-1, Y(v)+4, label(v), 'text-anchor="end"'));
  };
  for(let i=0; i<=4; i++){
    const v = max*i/4;
    if(pass == null || Math.abs(Y(v)-Y(pass)) > 18) rule(v, false);
  }
  if(pass != null) rule(pass, true);

  /* ما بلا نشاط: جسرٌ منقّطٌ بين ما قبله وما بعده، ومعيّنٌ مفرّغٌ لكلّ أسبوع، وعبارةٌ واحدةٌ للفجوة كلِّها حيث تتّسع لها.
     ⚠️ ولا يُوصل بضربة: وصلُه يرسم تعلّماً لم يقع (b50).
     هكذا كان في b292. يفصل الآن بين جزأين من المنحنى،
     ويظلّ تاريخه قابلاً للاختيار، دون أن توحي علامة عند الصفر بإجابات خاطئة. */
  let run = [];
  const flush = () => {
    if(run.length > 1){
      const a = run[0], b = run[run.length-1], d = `M${a.x} ${a.y}${curve(run)}`;
      shapes.push(`<path fill="url(#${id})" d="${d}L${b.x} ${base}H${a.x}Z"/><path class="pm-trace" d="${d}"/>`);
    }
    for(const pt of run) shapes.push(`<circle class="pm-point" cx="${pt.x}" cy="${pt.y}" r="${step < 16 ? 2.2 : 4}"/>`);
    run = [];
  };
  /* التواريخ: الأخيرُ دائماً، وما قبله على مسافةٍ واحدةٍ لا يتلاصق فيها نصّان، والأوّلُ إن بقي له مكان */
  const every = Math.max(1, Math.ceil(80 / step));
  s.forEach((q,i) => {
    const x = X(i), y = Y(volume ? q.answered : q.mastery);
    if((n-1-i) % every === 0){
      dates.push(text(x, H-7, attempts ? `محاولة ${AR(q.no)}` : dayMon(q.from), `text-anchor="middle" data-d="${i}"`));
      if(attempts && q.mastery != null) dates.push(text(x, y-12, P(q.mastery), 'class="pm-tip" text-anchor="middle"'));
    }
    if(q.mastery == null){ flush(); return; }
    if(volume){
      const w = Math.min(24,step*.6);
      shapes.push(`<rect class="pm-volume" x="${x-w/2}" y="${y}" width="${w}" height="${base-y}" rx="${Math.min(5,w/3)}"/>`);
    }else run.push({x,y});
  });
  flush();
  return {
    svg: `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true">
      <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">
        <stop stop-color="var(--ink-bright)" stop-opacity=".26"/><stop offset="1" stop-color="var(--ink-bright)" stop-opacity=".025"/>
      </linearGradient></defs>${grid.join('')}<g class="pm-pen">${shapes.join('')}</g>${dates.join('')}<g class="pm-at"></g></svg>`,
    at: x => Math.max(0, Math.min(n-1, Math.round((right-x)/step))),
    mark(i){
      const x = X(i), q = s[i], y = Y(volume ? q.answered : q.mastery);
      return `<path class="pm-drop" d="M${x} ${top}V${base}"/>` + (q.mastery == null ? '' :
        `<circle class="pm-halo" cx="${x}" cy="${y}" r="11"/><circle class="pm-dot" cx="${x}" cy="${y}" r="5.5"/>`);
    }
  };
}

/* للمادة والفرع شريط من الصفر. في سجلّ المحاولات تبقى علامة الأولى عند قيمتها
   وخط النجاح عند حدّ الاختبار نفسه. حتى الصفر لا تُمنح له مساحة وهمية. */
const meter = (value, pass = null, first = null) => `<span class="pm-track" aria-hidden="true">
  <i style="width:${limit(value)}%"></i>
  ${first == null ? '' : `<i class="pm-origin" style="inset-inline-start:${limit(first)}%"></i>`}
  ${pass == null ? '' : `<i class="pm-target" style="inset-inline-start:${limit(pass)}%"></i>`}
</span>`;

const symbols = {
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  book: '<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5Q17 3 12 6v14"/>',
  quiz: '<rect x="5" y="4" width="14" height="17" rx="3"/><rect x="9" y="2" width="6" height="4" rx="1.5" fill="var(--paper)"/><path d="m9 13 2 2 4-5"/>',
  pie: '<path d="M10 3a9 9 0 1 0 11 11H10Z"/><path d="M14 2v8h8a9 9 0 0 0-8-8Z"/>',
  chart: '<path d="M3 3v17h18M6 14l5-6 4 3 6-7"/>',
  dx: '<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5M10.5 7v4m0 3h.01"/>',
  time: '<path d="M3 11a9 9 0 1 1 3 8M3 5v6h6m3-4v5l3 2"/>',
  date: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18"/>',
  layers: '<path d="m12 3 10 5-10 5L2 8Zm-10 9 10 5 10-5M2 16l10 5 10-5"/>'
};
const icon = key => line(symbols[key], 1.8, 21);
const title = (id, key, name) => `<h2 id="${id}">${icon(key)}${name}</h2>`;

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
  const start = R(a.mastery) === R(end.mastery) ? `وهي النسبة نفسها في ${when}` : `مقابل ${b(a.mastery)} في ${when}`;
  return `نسبة الصواب هذا الأسبوع ${b(end.mastery)}، ${start}.`;
}

/* 🆕 b183 · «الإنجاز» دروسٌ نجح فيها (179) بعدّاد الرئيسة نفسِه، ومن دخل ولم ينجح لا يضيع: «و٣ دروس قيد المحاولة» عدداً لا نسبةً ثانية (قرارُ المالك) */

/* b352 · للمادتين الوزن نفسه في الإجمالي ولو اختلف عدد الأسئلة، أمّا الرسم
   الأسبوعي فلكل إجابة وزنها. لا نجمع إجابات الإعادات في بطاقة آخر المحاولات. */
function stats(o, cp, quizzes){
  const count = quizzes.filter(q => q.mastery != null).length;
  // ومن له نتيجةٌ فله درس: لا تُقال له «لا دروس منشورة بعد». انعدام المطلوب لا ينفي وجود اختبارات.
  const tile = (key, name, value, hint, bar = '') => `<div class="pm-stat">
    <span class="pm-badge">${icon(key)}</span><div><span>${name}</span><strong>${value}</strong>
    <small>${hint}</small></div>${bar}</div>`;
  const pending = cp.trying ? N(cp.trying,'درس','درسان','دروس','درساً') + ' قيد المحاولة' : '';
  return `<div class="pm-stats">
    ${tile('target','إتقان الاختبارات',pct(o.mastery),o.subjects > 1 ? 'متوسط إتقان المواد' : count === 1 ? 'نتيجة آخر محاولة' : 'متوسط آخر نتيجة لكل اختبار')}
    ${tile('book','الدروس المنجزة',cp.required ? `${AR(cp.done)} <em>من ${AR(cp.required)}</em>` : '—',
      cp.required ? [pct(cp.pct),pending].filter(Boolean).join('، ') : 'لا دروس مطلوبة هنا', cp.required ? meter(cp.pct) : '')}
    ${tile('quiz','الاختبارات',AR(count),
      o.answered ? `${answers(o.answered)} في ${count === 1 ? 'آخر محاولة' : 'آخر المحاولات'}` : 'لا إجابات بعد')}
  </div>`;
}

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
  const { me, sel } = p, weak = (d.quizzes || []).filter(x => low(x) && !gone(x)).sort((a, b) => a.mastery - b.mastery)[0];
  let open = d.next || [];
  const first = weak ? null : open[0];
  if(first) open = open.slice(1);
  const wait = (d.locked || []).reduce((s, x) => s + (x.count || 0), 0), show = p.more.next ? open : open.slice(0, 2);
  const eye = (t, x) => `<p class="pm-eye"><span>${t}${sel.subject || !x.subject ? '' : `، ${bdi(x.subject)}`}</span>`;
  const subj = x => ({ ...x, subject: (p.opts.find(s => String(s.subject_id) === String(x.subject_id)) || {}).name });
  const main = weak ? `<section class="pm-focus warm">${eye('للمراجعة', subj(weak))}<b>${pctOf(weak)}</b></p><h2 dir="auto">${esc(nameOf(weak))}</h2>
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

/* b352 · قطاعان فقط، بلا ترتيب زمني مختلق للأسئلة. فوق ألف إجابة قد تُمثّل
   النسبة المقرّبة أكثر من عدد صحيح، فتظهر النسب وحدها بجوار المجموع. */
function firstWeek(w, now){
  const a = w.answered, c = Math.round(w.mastery * a / 100);
  const slice = (name, count, value) => `<div><span>${name}</span>${a <= 1000 ? `<strong>${AR(count)}</strong>` : ''}<bdi>${pct(value)}</bdi></div>`;
  const right = R(w.mastery);  // التقريب مستقلّاً قد يكتب ١٣٪ و٨٨٪ لمجموع واحد
  return `<div class="pm-first">
    <div class="pm-ring"><svg viewBox="0 0 120 120" aria-hidden="true">
      <circle cx="60" cy="60" r="51"/><circle cx="60" cy="60" r="51" pathLength="100"
        stroke-dasharray="${limit(w.mastery)} 100" transform="rotate(-90 60 60)"/>
      </svg><div><b>${AR(a)}</b><span>${NW(a,'إجابة','إجابة','إجابات','إجابة')}</span></div></div>
    <div class="pm-legend">${slice('صحيحة',c,right)}${slice('غير صحيحة',a-c,100-right)}</div>
  </div><p class="pm-next">${icon('chart')}${now ? 'تبدأ المقارنة مع أول إجابة في أسبوع آخر.' : 'تظهر المقارنة عند تسجيل إجابات في أسبوع آخر.'}</p>`;
}

const seg = v => `<div class="pm-seg" role="group" aria-label="طريقة العرض">${[['strands', 'الفروع'], ['weeks', 'الأسابيع']].map(([k, t]) =>
  `<button type="button" data-view="${k}" aria-pressed="${v === k}">${t}</button>`).join('')}</div>`;

function stage(d, p, strands){
  const tr = d.trend || [], act = tr.filter(q => q.mastery != null), one = act.length === 1 ? act[0] : null;
  const both = strands.length > 1 && p.sel.strand == null, branches = both && p.sel.view === 'strands';
  const heading = branches ? 'إتقان الفروع' : one ? 'توزيع الإجابات' : 'الأداء الأسبوعي';
  const top = `<header class="pm-sh">${title('pmChart',branches ? 'layers' : one ? 'pie' : 'chart',heading)}
    ${both ? seg(p.sel.view) : ''}${one && !branches ? `<span class="pm-date">${icon('date')}أسبوع ${dayMon(one.from)}</span>` : ''}</header>`;
  let body;
  if(branches) body = `<div class="pm-brs">${strands.map(b => {
    const tone = b.thin ? 'faint' : b.mastery < WEAK ? 'warm' : '', tag = b.strand_id == null ? 'div' : 'button';
    return `<${tag}${tag === 'button' ? ` type="button" data-br="${escA(b.strand_id)}"` : ''} class="pm-br ${tone}"><span class="pm-bn">${bdi(b.name)}${b.thin ? '<small>عيّنة صغيرة</small>' : ''}</span>
      ${meter(b.mastery)}<b>${pct(b.mastery)}</b></${tag}>`; }).join('')}</div>`;
  else if(act.length > 1) body = `<div class="pm-tools">
      <div class="pm-seg" role="group" aria-label="مقياس الرسم">
        <button type="button" data-mode="score" aria-pressed="true">نسبة الصواب</button>
        <button type="button" data-mode="volume" aria-pressed="false">عدد الإجابات</button>
      </div>
      <div class="pm-weeks">
        <button type="button" data-shift="-1" aria-label="الأسبوع السابق">${BACK}</button>
        <button type="button" data-shift="1" aria-label="الأسبوع التالي">${GO}</button>
      </div></div>
      <div class="pm-ink wk" data-ink="weeks"></div><p class="pm-read" id="pmRead"></p>`;
  else body = one ? firstWeek(one, one === tr.at(-1)) : `<div class="pm-none">${icon('chart')}<p>تظهر النتائج هنا بعد أول اختبار.</p></div>`;
  return `<section class="pm-stage" aria-labelledby="pmChart">${top}${body}</section>`;
}

/* سطرُ القراءة. كان يحذف نسبة الأسبوع الأخير إذا قالها الرأس، وقد يختلف نطاقه عن الإجمالي. */
const week = w => `<b>أسبوع ${dayMon(w.from)}</b> ${[w.mastery == null ? 'بلا نشاط' : `الصواب <b>${pct(w.mastery)}</b>`,
  w.mastery != null ? answers(w.answered) : '', w.done != null ? `الإنجاز ${pct(w.done)}` : ''].filter(Boolean).map(x => `<span>${x}</span>`).join(' ')}`;

/* ═══════════ الموادّ ═══════════ */
const letter = n => { const s = String(n || '').trim(); return ([...s.replace(/^ال(?=\S{2})/, '')][0] || '').toUpperCase(); };
function strip(p){
  const all = p.opts; if(!all.length) return '';
  const show = p.more.subs || all.length <= 8 ? all : all.slice(0, 8);
  return `<div class="pm-subs" role="group" aria-label="المواد، الأضعف أوّلاً">
    <button type="button" class="pm-sub" data-s="" aria-pressed="${p.sel.subject == null}">${icon('layers')}كل المواد</button>
    ${show.map(s => { const art = p.art(s);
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

export function errors(dx, p){
  const { me } = p, all = dx.patterns || [], r = dx.rush || {}, has = x => x.note && String(x.note).trim();
  /* 🔴 نمطٌ بلا صياغةٍ لا يحمل للطالب شيئاً (الكودُ والاسمُ محجوبان · 62) ⇒ يُطوى عنه **ويُعدّ**؛ وللمعلّم يُعرض موسوماً: هو من يملك أن يكتبها */
  const list = (me ? all.filter(has) : all), hidden = all.length - list.length;
  const order = (me ? ['cleared', 'persistent', 'partial', 'untested'] : ['persistent', 'partial', 'cleared', 'untested']).flatMap(s => list.filter(x => x.state === s));
  const show = p.more.dx ? order : order.slice(0, 3);
  /* 🎓 الاندفاعُ قبل الأنماط حين يكثر (93): من كان خُمسُ إجاباته نقراً بلا قراءةٍ لا يرفعه شرحٌ ولا مراجعة — يرفعه أن يقرأ */
  const rush = !r.gradable || (r.pct || 0) < 20 ? '' : `<article class="pm-rush">
      <div>${CLOCK}<strong>إجابات سريعة</strong><b>${pct(r.pct)}</b></div>${meter(r.pct)}
      <p>${AR(r.rushed)} من ${AR(r.gradable)} ${NW(r.gradable,'إجابة','إجابتين','إجابات','إجابة')} كانت خاطئة في أقل من ${N(r.threshold,'ثانية','ثانيتين','ثوان','ثانية')}.</p>
      <p>${me ? 'قراءة السؤال مرة ثانية قبل الاختيار قد تساعدك على الانتباه لما يطلبه.' : 'استُبعدت هذه الإجابات من حساب أنماط الأخطاء.'}</p>
    </article>`;
  const card = x => { const [what, fix] = halves(x.note), t = me ? what : x.name || what || x.code || 'نمط بلا تعريف';
    return `<article class="pm-dx ${x.state}"><p class="pm-dt"><span class="pm-state">${MARK[x.state] || ''}${DXS[x.state] || ''}</span><span class="pm-seen">${seen(x)}</span></p>
      <p class="pm-what" dir="auto">${fmt(t)}${!me && x.code ? ` <small><bdi>${esc(x.code)}</bdi></small>` : ''}</p>
      ${!me && x.name && has(x) ? `<p class="pm-note" dir="auto">${fmt(what)}</p>` : ''}${!me && !has(x) ? '<p class="pm-note">بلا صياغة للطالب، فلا يراه.</p>' : ''}
      ${(me ? fix : x.remedy || fix) ? `<p class="pm-fix"><b>${me ? 'الحل' : 'العلاج'}:</b> ${fmt(me ? fix : x.remedy || fix)}</p>` : ''}</article>`; };
  return `<section class="pm-sec" aria-labelledby="pmDx"><header class="pm-sh">${title("pmDx","dx","أنماط الأخطاء")}<p>${p.sel.strand != null ? 'للمادة كلها' : me ? '' : 'المستعصي أولاً'}</p></header>
    ${dx.unavailable ? '<p class="pm-empty">تعذّر تحميل التشخيص.</p>' : rush}${show.map(card).join('')}
    ${!dx.unavailable && !order.length && !hidden && !rush ? `<p class="pm-empty">لا أنماط أخطاء مسجَّلة حتى الآن.</p>` : ''}
    ${order.length > show.length ? `<button type="button" class="pm-more" data-more="dx">عرض المزيد (${AR(order.length - show.length)})</button>` : ''}
    ${hidden ? `<p class="pm-empty">${order.length ? `و${N(hidden, 'نمط آخر لم تُكتب له', 'نمطان آخران لم تُكتب لهما', 'أنماط أخرى لم تُكتب لها', 'نمطاً آخر لم تُكتب لها')}` : `رُصد ${N(hidden, 'نمط واحد لم تُكتب له', 'نمطان لم تُكتب لهما', 'أنماط لم تُكتب لها', 'نمطاً لم تُكتب لها')}`} صياغة بعد.</p>` : ''}</section>`;
}

/* ═══════════ أثرُ المحاولة ═══════════
   كانت قائمتين («ما تحسّن» و«يستحقّ عودة»)، وصارت واحدةً يقول القلمُ فيها الاثنين. وفي الوجه المختصر من كلٍّ أبرزُه،
   فلا يحجب كثيرُ التحسّنِ ما يستحقّ عودة ولا العكس؛ والمعلّمُ يبدأ بما يستحقّ عودة.
   📌 والذروةُ تُقال حين يكون الحاضرُ دونها: الفرقُ عن الأولى وحده يخفي انحداراً (b50). */
const KEEP = 5;
function tries(d, p){
  const { me } = p, q = (d.quizzes || []).filter(x => x.mastery != null), gain = x => x.attempts > 1 && x.first != null ? R(x.mastery) - R(x.first) : null;
  const up = q.filter(x => gain(x) > 0).sort((a, b) => gain(b) - gain(a)), weak = q.filter(x => low(x) && !up.includes(x)).sort((a, b) => a.mastery - b.mastery);
  const rest = q.filter(x => !up.includes(x) && !weak.includes(x)).sort((a, b) => String(b.at).localeCompare(String(a.at)));
  const [A, B] = me ? [up, weak] : [weak, up], full = [...A, ...B, ...rest];
  const brief = full.length <= KEEP ? full : [...A.slice(0, Math.max(3, KEEP - B.length)), ...B.slice(0, 2), ...rest].slice(0, KEEP), show = p.more.quiz ? full : brief;
  const twice = full.map(nameOf).filter((n, i, l) => l.indexOf(n) !== i);
  const row = x => { const g = gain(x), n = nameOf(x), tone = low(x) ? 'warm' : '', s = p.opts.find(o => String(o.subject_id) === String(x.subject_id));
    const bits = [p.sel.subject || !s || s.subject_id == null ? '' : bdi(s.name), twice.includes(n) && x.lesson && x.title !== x.lesson ? bdi(x.title) : '',
      x.attempts > 1 ? N(x.attempts, '', 'محاولتان', 'محاولات', 'محاولة') : `محاولة واحدة من ${ansOf(x.answered)}`,
      g == null ? '' : g ? `الأولى ${pct(x.first)}، والأخيرة ${g > 0 ? 'أعلى' : 'أقلّ'} بـ ${points(Math.abs(g))}` : 'بلا تغيّر',
      x.pass != null ? `النجاح من ${pct(x.pass)}` : ''].filter(Boolean);
    const tag = gone(x) ? 'div' : 'button';                             // ولا تفاصيلَ تُفتح لما حُجبت أسئلتُه
    return `<${tag}${gone(x) ? '' : ` type="button" data-q="${escA(x.quiz_id)}"`} class="pm-q ${tone}"><span class="pm-qh"><span class="pm-qt"><bdi>${esc(n)}</bdi></span><b class="${tone}">${pctOf(x)}</b></span>
      ${meter(x.mastery,x.pass,g ? x.first : null)}
      <span class="pm-qm"><span>${bits.join('، ')}</span></span>${x.since_best != null && x.since_best < -2 && R(x.best) > R(x.first)
        ? `<span class="pm-qp">أعلى نتيجة كانت ${pct(x.best)} في المحاولة ${nth(x.best_no)}</span>` : ''}
      <span class="pm-qm"><span>${dayMon(x.at)}</span>${gone(x) ? '' : `<span class="pm-details">التفاصيل${GO}</span>`}</span></${tag}>`; };
  const key = [show.some(x=>gain(x)) ? 'الدائرة للمحاولة الأولى' : '',show.some(x=>x.pass != null) ? 'الخط لحدّ النجاح' : ''].filter(Boolean).join('، ');
  return `<section class="pm-sec" aria-labelledby="pmTr"><header class="pm-sh">${title("pmTr","time","نتائج المحاولات")}<p>${key}</p></header>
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
        ${br ? pill('data-br=""', 'كلّ الفروع') + bdi(br.name) : ''}
        ${headLine(tr, me, br || sub).replace(/^(?=.)(.*)$/s, '<p class="pm-line">$1</p>')}${me ? '' : levelLines(d.levels, sub)}</div></header>
    ${strip(p)}
    ${stats(o, d.completion || {}, d.quizzes || [])}
    <div class="pm-hero">${stage(d, p, strands)}${stepCard(d, p)}</div>
    ${opts.length ? `<div class="pm-low">${errors(p.dx, p)}${tries(d, p)}</div>` : ''}
  </div></div>`;
}

/* ما يُرى قبل الردّ: العنوانُ معروفٌ فيُكتب، وما تحته بهيئته ومقاسه — «شبحٌ مخالفٌ للقادم يُحدث قفزة» (ui.js · SKEL) */
const shell = (title, inner) => `<div class="lp pm"><div class="pm-in"><header class="pm-head"><div class="pm-ttl"><h1>${bdi(title)}</h1></div></header>${inner}</div></div>`;
export const waitHTML = title => shell(title, `<span class="sr-only" role="status">جار التحميل…</span>
    <div class="pm-stats">${'<i class="sk-b pm-sk low"></i>'.repeat(3)}</div><div class="pm-hero"><i class="sk-b pm-sk"></i><i class="sk-b pm-sk"></i></div>`);
/* `inner` جاهزٌ للصفحة (صندوقُ الخطأ أو جملة) */
export const noteHTML = (title, inner, back) => shell(title, `${back ? `<p>${pill('id="bk"', 'تحليل الأداء')}</p>` : ''}${inner}`);

/* ═══════════ الحبر: يُرسم بعد أن يُعرف العرض ═══════════
   🔑 و`first` للكتابة الأولى وحدها: إعادةُ الرسم بتبدّل العرض (درجُ القائمة · دورانُ الهاتف) لا تُعيد الحركة.
   📌 والأسبوعُ يُقرأ بالمرور وباللمس وبالسهمين، ولا يُعاد رسمُ الصفحة له: العلامةُ وسطرُ القراءة وحدهما. */

export function ink(root, trend){
  const wk = root.querySelector('[data-ink="weeks"]'), read = root.querySelector('#pmRead');
  if(!wk) return;
  trend = trend.slice(Math.max(0, trend.findIndex(q => q.mastery != null)));  // نافذةُ ٢٦ أسبوعاً قد تبدأ بفراغ، والخطُّ يبدأ من أوّل عمل
  const n = trend.length;
  const shifts = root.querySelectorAll('[data-shift]');
  let plot, volume = false, cur = n-1, shown = -1;
  while(cur > 0 && trend[cur].mastery == null) cur--;             // يبدأ بآخر أسبوعٍ فيه عمل: «بلا نشاط» قالها الرأس
  const tell = i => {
    if(!plot || shown === i) return;
    shown = i;
    wk.querySelector('.pm-at').innerHTML = plot.mark(i);
    wk.querySelectorAll('[data-d]').forEach(e => e.classList.toggle('on', +e.dataset.d === i));
    read.innerHTML = week(trend[i]);
    wk.setAttribute('aria-valuenow', i+1);
    wk.setAttribute('aria-valuetext', read.textContent.replace(/\s+/g, ' ').trim());
  };
  const draw = () => {
    if(!wk.clientWidth) return;
    plot = chart(trend, wk.clientWidth, wk.clientHeight, { volume });
    wk.innerHTML = plot.svg;
    shown = -1;
    tell(cur);
  };
  const attrs = { tabindex:0, role:'slider', 'aria-label':'الأسبوع المعروض', 'aria-valuemin':1, 'aria-valuemax':n };
  for(const [key,v] of Object.entries(attrs)) wk.setAttribute(key,v);
  draw();
  const ro = new ResizeObserver(() => wk.isConnected ? draw() : ro.disconnect());
  ro.observe(wk);
  /* يضيق موضع الأسبوع في سجلّ من ٢٦ أسبوعاً على الهاتف. السهمان يثبتان الاختيار
     حتى عند بلوغ الطرف، ولا يُعلَن كلّ مرور عابر للفأرة لقارئ الشاشة. */
  const choose = i => {
    cur = Math.max(0, Math.min(n-1, i));
    tell(cur);
    shifts.forEach(btn => btn.setAttribute('aria-disabled', String(!trend[cur + Number(btn.dataset.shift)])));
  };
  choose(cur);
  shifts.forEach(btn => btn.onclick = () => {
    read.setAttribute('aria-live','polite');
    choose(cur + Number(btn.dataset.shift));
  });
  const modes = root.querySelectorAll('[data-mode]');
  modes.forEach(btn => btn.onclick = () => {
    volume = btn.dataset.mode === 'volume';
    modes.forEach(b => b.setAttribute('aria-pressed',String(btn === b)));
    draw();
  });
  const at = e => plot.at(e.clientX - wk.getBoundingClientRect().left);
  wk.onpointermove = e => { if(plot && e.pointerType === 'mouse'){ read.removeAttribute('aria-live'); tell(at(e)); } };
  wk.onpointerleave = () => tell(cur);
  wk.onclick = e => { if(plot) choose(at(e)); };
  wk.onkeydown = e => { const go = { ArrowLeft: cur+1, ArrowDown: cur-1, ArrowUp: cur+1, ArrowRight: cur-1, Home:0, End:n-1 }[e.key];
    if(go != null){ e.preventDefault(); choose(go); } };
}

/* محاولاتُ اختبارٍ واحدٍ بالقلم نفسه، ومعها حدُّ نجاحه — لشاشة تفاصيله (`openQuiz` · analytics.js). و`box` ذو ارتفاعٍ من CSS */
export function attemptsInk(box, atts, pass){
  box.setAttribute('role','img');
  box.setAttribute('aria-label',atts.map(a => `المحاولة ${AR(a.no)}، ${pct(a.mastery)}`).join('، '));
  const go = () => {
    if(box.clientWidth) box.innerHTML = chart(atts, box.clientWidth, box.clientHeight, {pass, attempts:true}).svg;
  };
  go();
  const ro = new ResizeObserver(() => box.isConnected ? go() : ro.disconnect());
  ro.observe(box);
}
