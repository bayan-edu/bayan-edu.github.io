/* ══════════════════════════════════════════════════════════
   بيان — lesson_page.js · رسمُ صفحة الدرس (🆕 b281)

   قرارُ المالك (١٢ ديسمبر): «المصادر تحتاج طريقة عصرية لعرضها، مع العلم ان البطاقات تعتبر من مصادر الدرس»، ثمّ اختار
   «Clay Studio» بدايةً، للّغتين معاً. وقبله بلاغان: «لماذا مكرر ولماذا الارقام؟!» — فكان الدرسُ العربيّ قائمةَ صفوف،
   والإنجليزيّ ألسنةً مرقّمة (b280) تحتها الاسمُ نفسُه مرّةً ثانية.

   🔑 **صفحةٌ واحدةٌ للّسانين** — والفرقُ بينهما نصٌّ واتجاه، لا هيكل: رأسٌ (رجوعٌ باسم الوحدة · المادّة · العنوان · المطلوب
      للإتمام)، ثمّ بطاقةٌ لكلّ مصدرٍ بلون أيقونته وزرٍّ واحدٍ يقول ما سيقع، وتحتها ما يعمل في مكانه (صوت · محاكاة).
   🔑 **ولا شيءَ يُقال مرّتين:** البطاقةُ تحمل اسمَ المصدر وحده، ونوعُه تقوله أيقونتُه (ويسمعه قارئُ الشاشة). ومصدرٌ اسمُه هو
      اسمُ الدرس يُسمّى بنوعه (`nameOf`)، وسقط عدّادُ «١ / ٢» وأرقامُ الألسنة.
   🔑 **والبطاقاتُ مصدرٌ كغيره** (`deck`) — قبل الاختبار، والاختبارُ آخراً: ما يُدرس ثمّ ما يَحكم.

   ⚠️ **وهذا الملفُّ يرسم ولا يفعل:** لا نداءَ قاعدةٍ فيه ولا تشغيل — الفتحُ والحفظُ في student.js (`openLesson` · `openItem`).
      ولا يستورد student.js، فلا دائرةَ بينهما.
   ⚠️ **و`[data-s="<id>"]` عقدٌ لا زينة:** مشغّلُ الصوت (`toggleAudio`) والمحاكاةُ (`simulations.js`) يكتبان فيها «✔» عند الإتمام —
      وهي هنا شارةُ البطاقة، تظهر متى كُتب فيها شيء (CSS ‎`:empty`‎).
   ══════════════════════════════════════════════════════════ */
import { esc, escA, AR, N, ICONS, KINDS, KINDS_EN, quizName } from './ui.js';

const line = d => `<svg class="lp-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"
  stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
/* سهمُ الرجوع يشير إلى أوّل السطر في اللسانين: يُقلب بـCSS في العربيّة (`.lp-flip`) */
export const BACK = line('<path d="M19 12H5"/><path d="M11 18l-6-6 6-6"/>').replace('lp-ic', 'lp-ic lp-flip');
const GOAL = line('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/>');
const OUT  = line('<path d="M7 17 17 7"/><path d="M9 7h8v8"/>').replace('lp-ic', 'lp-ic lp-flip');

/* زرُّ كلّ نوع — فعلُه لا «فتح» للجميع: يُعرف قبل الضغط ماذا سيقع. والعربيُّ مصادرُ لا أوامر (bayan-language-identity §٦) */
const ACT = {
  en: { audio: 'Listen', recording: 'Listen', text: 'Read', video: 'Watch', quiz: 'Start quiz', deck: 'Review',
        image: 'View', mindmap: 'View', infographic: 'View', slides: 'View', simulation: 'Open', else_: 'Open' },
  ar: { audio: 'استماع', recording: 'استماع', text: 'قراءة', video: 'مشاهدة', quiz: 'بدء الاختبار', deck: 'مراجعة',
        image: 'عرض', mindmap: 'عرض', infographic: 'عرض', slides: 'عرض', simulation: 'فتح', else_: 'فتح' }
};
const L_ = {
  en: { back: u => u ? `Back to <bdi>${esc(u)}</bdi>` : 'Back to lessons', goal: p => `Score ${p}% on the quiz to finish this lesson`,
        res: 'Lesson resources', none: 'No resources in this lesson yet', extra: 'Added by teachers', done: 'Completed', close: 'Close',
        deck: 'Cards', cards: n => `${n} ${n === 1 ? 'card' : 'cards'} · They come back to you over time`, min: n => `${n} min`,
        graded: 'Counts toward your result', req: 'Required', tab: 'opens in a new tab', train: 'Start', sep: ' · ' },
  ar: { back: u => u ? `العودة إلى <bdi>${esc(u)}</bdi>` : 'العودة إلى الدروس', goal: p => `المطلوب ${AR(p)}٪ في الاختبار لإتمام الدرس`,
        res: 'مصادر الدرس', none: 'لم تُضف مصادر لهذا الدرس بعد', extra: 'إضافات المعلمين', done: 'مكتمل', close: 'إغلاق',
        deck: 'البطاقات', cards: n => N(n, 'بطاقة واحدة', 'بطاقتان', 'بطاقات', 'بطاقة'), min: n => N(n, 'دقيقة', 'دقيقتان', 'دقائق', 'دقيقة'),
        graded: 'يُحتسب في النتيجة', req: 'إلزامي', tab: 'يُفتح في تبويب جديد', train: 'البدء', sep: '، ' }
};
export const words = en => L_[en ? 'en' : 'ar'];

/* للمقارنة وحدها: بلا تشكيلٍ ولا ترقيمٍ ولا رقمِ الدرس في أوّله («1 - 6 النصوص: …») */
const bare = s => String(s || '').replace(/[ً-ٰٟـ]/g, '').replace(/^\s*[\d٠-٩]+\s*[-–]\s*[\d٠-٩]+\s*/, '')
  .replace(/[^\p{L}\p{N}]+/gu, ' ').trim().toLowerCase();

/* ⇒ اسمُ المصدر كما يُعرض. 🔴 ونصوصُ القراءة تحمل اسمَ درسها حرفاً («1 - 6 النصوص: قيم الحياة…» وفيه «النصوص: قيم الحياة…» —
   قِيس على ١٥ نصّاً منشوراً ١٢ ديسمبر)، فكان الاسمُ الطويلُ يُقرأ مرّتين في شاشةٍ واحدة. فما احتواه عنوانُ الدرس يُسمّى بنوعه */
export function nameOf(i, title, en){
  if(i.kind === 'quiz') return quizName(i.title, en) || (en ? KINDS_EN.quiz : KINDS.quiz);
  const a = bare(i.title);
  if(a && !(a.length > 3 && bare(title).includes(a))) return String(i.title).trim();
  return i.kind === 'text' ? (en ? KINDS_EN.text : 'نصّ الدرس') : (en ? KINDS_EN[i.kind] : KINDS[i.kind]) || KINDS[i.kind] || i.kind;
}

/* i المصدرُ كما ردّته القاعدة · o: { en, title عنوانُ الدرس, by نسبتُه (HTML من `credit`), embed يعمل في مكانه؟, out يُفتح في تبويب؟, extra إضافةُ معلّم؟ } */
export function tileOf(i, o){
  const T = words(o.en), act = ACT[o.en ? 'en' : 'ar'];
  const facts = [i.duration ? T.min(i.duration) : '', i.is_graded ? T.graded : '', i.required && !i.is_graded ? T.req : ''];
  return { id: i.id, kind: i.kind, name: nameOf(i, o.title, o.en), sort: (o.en ? KINDS_EN[i.kind] : KINDS[i.kind]) || KINDS[i.kind] || '',
    fact: facts.filter(Boolean).join(T.sep), by: o.by || '', done: i.status === 'completed', embed: !!o.embed, out: !!o.out, art: ICONS[i.kind] || '•',
    /* وتدريبُ المعلّم (اختبارٌ إضافيّ لا يُحتسب) زرُّه «البدء»: تسميتُه اختباراً تَعِد بما لا يقع — الحكمُ عند `kLabel` في editor_items.js */
    act: i.kind === 'quiz' && o.extra ? T.train : act[i.kind] || act.else_ };
}
export const deckTile = (n, art, en) => ({ id: 'deck', kind: 'deck', name: words(en).deck, sort: '', fact: words(en).cards(n), by: '',
  done: false, embed: false, out: false, art, act: ACT[en ? 'en' : 'ar'].deck });

/* وراء الأيقونة حركةٌ من معناها: موجاتٌ للصوت، وبطاقتان تنفرجان للبطاقات. والباقي ساكن */
const behind = k => k === 'audio' || k === 'recording' ? '<i class="lp-wave"></i><i class="lp-wave b"></i>'
  : k === 'deck' ? '<i class="lp-fan"></i><i class="lp-fan b"></i>' : '';

function card(t, T){
  const label = `${t.act}: ${t.name}${t.out ? ` (${T.tab})` : ''}`;
  return `<article class="lp-card" data-kind="${escA(t.kind)}" data-t="${escA(t.id)}">
      <div class="lp-art" aria-hidden="true">${behind(t.kind)}${t.art}</div>
      ${t.id === 'deck' ? '' : `<span class="lp-done" role="img" aria-label="${T.done}" data-s="${escA(t.id)}">${t.done ? '✔' : ''}</span>`}
      <div class="lp-body">
        <div class="lp-txt"><h2 class="lp-name"><bdi>${esc(t.name)}</bdi></h2>${
          t.sort && t.sort !== t.name && t.kind !== 'quiz' ? `<span class="lp-sr">${esc(t.sort)}</span>` : ''}${
          t.fact || t.by ? `<p class="lp-fact">${t.fact}${t.fact ? t.by : t.by.replace(/^\s*[·،]\s*/, '')}</p>` : ''}</div>
        <button type="button" class="lp-go" data-go="${escA(t.id)}" data-act="${escA(t.act)}" aria-label="${escA(label)}"${
          t.embed ? ' aria-expanded="false"' : ''}><span>${esc(t.act)}${t.out ? OUT : ''}</span></button>
      </div>
    </article>`;
}
/* والعددُ على الشبكة: به تُختار الأعمدة (CSS)، و`more` لما فوق الأربعة */
const grid = (tiles, T, name) => `<div class="lp-res"><section class="lp-grid" data-n="${tiles.length > 4 ? 'more' : tiles.length}"
    aria-label="${name}">${tiles.map(t => card(t, T)).join('')}</section></div><div class="lp-stage" hidden></div>`;

/* p: { title, unit, subject, passMark (null بلا اختبار), tiles, extras, en } ⇒ HTML الصفحة كلِّها */
export function pageHTML({ title, unit, subject, passMark, tiles, extras, en }){
  const T = words(en);
  const kinds = [...new Set(tiles.map(t => t.kind))];
  return `<div class="lp">
    <div class="lp-sky" aria-hidden="true">${[0, 1, 2].map(k => `<i data-kind="${escA(kinds[k] || kinds[0] || 'text')}"></i>`).join('')}</div>
    <header class="lp-head">
      <div class="lp-crumbs"><button type="button" class="lp-back" id="bk">${BACK}<span>${T.back(unit)}</span></button>${
        subject ? `<span class="lp-subj"><bdi>${esc(subject)}</bdi></span>` : ''}</div>
      <div class="lp-top"><h1 class="lp-title"><bdi>${esc(title)}</bdi></h1>${
        passMark != null ? `<p class="lp-goal">${GOAL}<span>${T.goal(passMark)}</span></p>` : ''}</div>
    </header>
    ${tiles.length ? grid(tiles, T, T.res) : `<div class="status">${T.none}</div>`}
    ${extras.length ? `<h2 class="lp-sec">${T.extra}</h2>${grid(extras, T, T.extra)}` : ''}
  </div>`;
}
