/* ══════════════════════════════════════════════════════════
   🆕 b288 · رسمُ صفحات الاختبار — «Clay Studio» (تصميمٌ من Gemini راجعناه، ورآه المالك ١٢ ديسمبر: «التصميم جيد»،
   وأذن ببنائه ١٣ ديسمبر)

   🔑 **يرسم ولا يقيس:** الإجاباتُ والزمنُ والمسودّةُ والتسليمُ كلُّها في quiz.js كما كانت حرفاً. وما هنا وسمٌ وحده —
      ولوحُ النصّ على الشاشة الضيّقة (`sheetTo`)، وهو إظهارٌ وإخفاء لا يمسّ سؤالاً.
   🔑 **ويرسم به اثنان** (الثابت ⑨): الطالبُ في quiz.js، والمؤلّفُ في معاينته (editor_quiz.js · pvDraw). فما يراه
      المؤلّفُ بطاقةُ الطالب نفسُها لا محاكاةً لها.
   ⚠️ **وما بداخل البطاقة من render_q.js** — خياراتٌ وحقولٌ ومزاوجةٌ بأصنافها وسِماتها (`.opt` · `data-o` · `.pair-slot` …).
      مستمعاتُ quiz.js وmatch_dnd.js تعيش عليها، والتدرّبُ (practice.js) يرسم بها شكلَه القائم. فلا يُنسخ منها شيءٌ هنا،
      والطينُ كلُّه في screens.css تحت ‎.qz‎.
   ══════════════════════════════════════════════════════════ */
import { esc, escA, AR, media, pgMedia, srcOf, mmss } from './ui.js';
import { questionText, questionBody, kindLabel } from './render_q.js';

/* ألفاظُ الشريط والصفحة بلسانَيها. وألفاظُ الأزرار والتنبيه في `PT_AR/PT_EN` (quiz.js) حيث كانت. */
const W = {
  ar: { time: 'الوقت المتبقي', text: 'نص القراءة', image: 'الصورة', video: 'المقطع', toQ: 'إلى السؤال' },
  en: { time: 'Time left',     text: 'Reading text', image: 'Picture', video: 'Video', toQ: 'Go to the question' }
};
const words = en => en ? W.en : W.ar;

export const SKY = '<div class="lp-sky" aria-hidden="true"><i data-kind="quiz"></i><i data-kind="deck"></i><i data-kind="quiz"></i></div>';
/* الأيقونةُ الجاثمة على حافّة البطاقة — زينةٌ بلا نصّ (قارئُ الشاشة يتجاوزها) */
export const PERCH = '<img class="qz-3d" src="/img/kind/quiz.webp" alt="" width="70" height="70" draggable="false">';
const svg = d => `<svg class="qz-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const CLOCK = svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>');
const UP    = svg('<path d="m6 15 6-6 6 6"/>');

/* ── شريطُ الاختبار: أين أنا · وكم بقي ──
   🔑 **والشريطُ الكهرمانيّ موضعُ السؤال لا الوقت**: كان خطّاً يقصر مع كلّ ثانية، فيُقرأ ضيقاً لا تقدّماً. والوقتُ رقمٌ في
      حبّته وحده — وفي الدقيقة الأخيرة تتبدّل هيئتُها وثقلُها، بلا أحمر ولا نبض: الأحمرُ «أخطأت» وحدها.
   🔒 وفي جلسة التسكين رقمٌ بلا مقام ولا شريط (`part` غائبة): طولُ الجلسة لا يُعلن (رأسُ `PL` في quiz.js).
   ⚠️ والصنف `.timerbar` عقدٌ: به تعرف ui.js أنّ اختباراً يجري (تحذيرُ المغادرة)، وبه يُفسح base.css الشاشةَ من القائمة. */
export const clockText = (sec, en) => en ? mmss(sec) : AR(mmss(sec));
/* 🆕 b319 · `title` و`exit` لجلسة التسكين وحدها (ملاحظةُ مراجع تجربة الطالب · ١٧ ديسمبر): كانت الجلسةُ تُفتح بنقرةٍ على بطاقة
   المادّة، والشريطُ يحلّ محلّ الدرج والترويسةُ مخفيّة (`.wrap:has(.lp)>header`) — فلا يقرأ الطالبُ أيَّ اختبارٍ هذا، ولا يجد مخرجاً،
   والرجوعُ محروسٌ قصداً (`watchAddress` · ui.js). والتمهيدُ يعده «الخروج متاح في أي وقت» ولا زرَّ يفي بالوعد.
   🔑 **والاختبارُ العاديّ بلاهما كما كان:** يُدخَل من درسٍ اختاره الطالبُ بنفسه فيعرف ما هو، وتسليمُه هو مخرجُه — وتصميمُ b288 المعتمد
      بلا ترويسة. والتسكينُ يُدخَل بنقرةٍ على مادّة، ولا تسليمَ فيه يراه الطالب (رأسُ `PL` في quiz.js).
   ⚠️ و`#plExit` يقرؤه حارسُ الرجوع في ui.js: الرجوعُ في التسكين يفتح سؤالَ الخروج بدل إشعارٍ يقول «بعد تسليمه». */
export const hudHTML = ({ label, part = null, left, en, title = '', exit = '' }) => `
  <div class="timerbar qz-hud">
    <div class="qz-prog">${title ? `<span class="qz-ttl" dir="auto"><bdi>${esc(title)}</bdi></span>` : ''}<span class="qcount" id="qcount">${label}</span>${part === null ? ''
      : `<span class="qz-track" aria-hidden="true"><i id="qpart" style="--p:${part}"></i></span>`}</div>
    <span class="qz-clock${left <= 60 ? ' last' : ''}" role="timer" aria-label="${words(en).time}">${CLOCK}<span class="clock" id="clock">${clockText(left, en)}</span></span>
    ${exit ? `<button type="button" class="qz-quiet qz-exit" id="plExit" aria-expanded="false" aria-controls="plLeave">${esc(exit)}</button>` : ''}
  </div>`;

/* ── السؤال ──
   `o`: { n: رقمُه بلسانه · name: اسمُه لقارئ الشاشة · num: يُكتب رقمُه (حيث الأسئلةُ كلُّها في صفحة) · sec: عنوانُ القسم ·
          kind: يُكتب نمطُه (ورقةُ التسكين محاكاةُ امتحان، والورقةُ تقول «Choose the correct answer») · en · hidden · values · body: وسائطُ questionBody } */
export function qCard(q, o){
  const m = media(q), au = srcOf(q.audio), en = !!o.en;
  return `<div class="qcard qz-q${m ? ' has-m' : ''}" id="q${q.id}" data-q="${q.id}" role="group" tabindex="-1"
      aria-label="${escA(o.name)}"${o.hidden ? ' hidden' : ''}>
    ${m || au ? `<div class="qz-media">${m}${au ? `<audio controls preload="metadata" src="${esc(au)}"></audio>` : ''}</div>` : ''}
    <div class="qz-top">
      ${o.num ? `<span class="qz-n" aria-hidden="true">${o.n}</span>` : ''}
      <div class="qz-stem">
        ${o.sec ? `<div class="q-sec" dir="auto">${esc(o.sec)}</div>` : ''}
        ${o.kind ? `<div class="qz-kd">${kindLabel(q.kind, en)}</div>` : ''}
        ${questionText(q, o.values, false, en)}
      </div>
    </div>
    <div class="qz-ans">${questionBody(o.bodyQ || q, { en, ...o.body })}</div>
  </div>`;
}

/* ── النصُّ المشترك ── لوحُ قراءةٍ بلا زينةٍ وراء الحروف. والزرُّ «إلى السؤال» للشاشة الضيّقة وحدها (screens.css) */
export const sheetHTML = (pg, en, inner, cls = '') => `
  <section class="qz-sheet" id="qzSheet" tabindex="-1" aria-label="${escA(pg.title || words(en)[pg.kind] || words(en).text)}">
    <div class="qz-sh"><div class="psg-t" dir="auto">${esc(pg.title || '')}</div>
      <button type="button" class="qz-btn" id="psgShut">${words(en).toQ}</button></div>
    ${pgMedia(pg)}
    ${pg.body ? `<div class="psg${cls}" dir="auto">${inner}</div>` : ''}
  </section>`;
export const pillHTML = (pg, en) => `<button type="button" class="qz-pill" id="psgOpen" aria-expanded="false" aria-controls="splitA">
    <span dir="auto">${esc(pg.title || words(en)[pg.kind] || words(en).text)}</span>${UP}</button>`;

/* ── ذيلُ البطاقة ── «السابق» أوّلُ السطر و«التالي» آخرُه، والتنبيهُ بينهما */
export const footHTML = (prev, next, ids = ['prev', 'next']) => `
  <div class="qz-foot">
    <button type="button" class="qz-quiet" id="${ids[0]}" hidden>${prev}</button>
    <div class="qz-warn" id="warn" role="status"></div>
    <button type="button" class="qz-btn" id="${ids[1]}">${next}</button>
  </div>`;

export const clayHTML = (cards, foot, cls = '') => `
  <div class="qz-card${cls}">${PERCH}<div class="qz-qs" id="qzQs">${cards}</div>${foot}</div>`;

/* سطرُ انتظار، وبطاقةُ ما ينتظر صاحبَه (اختبارٌ لم يكتمل · تسليمٌ لم يصل) */
export const waitHTML = (text, id = '') => `<div class="lp qz">${SKY}<div class="status"${id ? ` id="${id}"` : ''}>${esc(text)}</div></div>`;
export const noteHTML = ({ id, title, name, lines, buttons }) => `
  <div class="lp qz">${SKY}<div class="qz-note" id="${id}">
    <img class="qz-3d" src="/img/kind/quiz.webp" alt="" width="96" height="96" draggable="false">
    <div role="status"><h1 class="qz-nt">${esc(title)}</h1>${name ? `<p class="qz-nn"><bdi>${esc(name)}</bdi></p>` : ''}${
      lines.filter(Boolean).map(l => `<p>${esc(l)}</p>`).join('')}</div>
    <div class="qz-acts">${buttons}</div>
  </div></div>`;

/* ═══ لوحُ النصّ على الشاشة الضيّقة ═══
   🔑 العنصرُ نفسُه (‎.split-a‎) عمودٌ في الواسعة ولوحٌ يصعد من أسفل في الضيّقة — لا نسختان من نصٍّ واحد: دورانُ الجهاز
      يبدّل الهيئةَ بـ`@media` بلا إعادة رسم (علّةُ b22 · b143 في quiz.js).
   ⚠️ والشرطُ شرطُ القسمة في screens.css وbase.css بحرفه. */
export const WIDE = '(min-width:1000px) and (min-height:520px)';
export function sheetTo(on, focus = true){
  const a = document.getElementById('splitA'), b = document.getElementById('splitB'), pill = document.getElementById('psgOpen');
  if(!a || !b || !pill) return;
  on = !!on && !matchMedia(WIDE).matches;
  if(a.classList.contains('open') === on) return;
  a.classList.toggle('open', on);
  b.inert = on;
  pill.setAttribute('aria-expanded', String(on));
  if(on){ a.setAttribute('role', 'dialog'); a.setAttribute('aria-modal', 'true'); }
  else  { a.removeAttribute('role'); a.removeAttribute('aria-modal'); }
  if(focus) (on ? document.getElementById('qzSheet') : pill)?.focus({ preventScroll: true });
}
export function wireSheet(){
  const a = document.getElementById('splitA'), pill = document.getElementById('psgOpen');
  if(!a || !pill) return;
  pill.onclick = () => sheetTo(true);
  document.getElementById('psgShut').onclick = () => sheetTo(false);
  a.addEventListener('click', e => { if(e.target === a) sheetTo(false); });                    // ما حول اللوح يغلقه
  a.addEventListener('keydown', e => { if(e.key === 'Escape') sheetTo(false); });
}
/* واتّسعت الشاشةُ واللوحُ مفتوح ⇒ يعود عموداً، ولا تبقى الأسئلةُ معطّلةً وراءه */
addEventListener('resize', () => { if(matchMedia(WIDE).matches) sheetTo(false, false); });
