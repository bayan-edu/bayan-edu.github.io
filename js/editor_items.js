/* ══════════════════════════════════════════════════════════
   بيان — editor_items.js  ②  صفحة الدرس ومصادره

   قسمان لا يختلطان:
     📦 المصادر المعتمدة  — تُحسب في البوّابة وشرط الانتقال
      إضافات المعلمين   — إثراء لا يحجب · باسم مؤلّفه

   الأنماط تُقرأ من item_kinds عبر author_tree — فإضافة نمط
   جديد سطرٌ في القاعدة، لا نشرٌ للواجهة.
   ══════════════════════════════════════════════════════════ */
import * as api from './api.js';
import { S } from './state.js';
import { app, head, toast, esc, escA, AR, N, errBox, nav, setWide, scrollTop, srcOf, SAFE_HOSTS,
         videoOf, VIDEO_HOSTS, ICONS, KINDS, KINDS_EN, icon, authorLang, enAuthor, contentDir, plainErr } from './ui.js';
import { attachUpload, insertLine } from './upload.js';
import { openCourse, courseTags, removeLesson } from './editor.js';
import { termOf } from './lessons_page.js';
import { openCards } from './editor_cards.js';
import { strandsOf, strandSelect, clearStrands } from './editor_strands.js';
import { bookLook, bookEnd } from './student.js';
import { openQuiz, openQuizPreview, createLessonQuiz } from './editor_quiz.js';

let ctx = null;   // { course, lesson }
let D   = null;   // { ok, curate, items }
let ROW = null, OTHERS = [], UNITS = [], STRANDS = [];   // صفُّ الدرس من author_lessons · والدروسُ الأخرى · والوحدات · والفروع

/* 🆕 b300 · **وفي موادّ الإنجليزيّة بالإنجليزيّة يساراً** — قرارُ المالك (١٤ ديسمبر): «هل يمكن أن تكون لغة واتجاه الصفحات باللغة
   الانجليزية طالما المادة تنتمي للغة الانجليزية؟» ثمّ «نعم، ابدأ بهما» (صفحتا المقرَّر والدرس، ونموذجُ المصدر معهما).
   فحدُّ صفحات الطالب نفسُه (`enSubject` · b271، وفي المحرّر `enAuthor` بلغة المحتوى): المحتوى يساراً (`contentDir`) وشريطُ المنصّة عربيّ.
   🔑 **لفظان في سطرٍ واحد (`tr`) لا قاموسٌ بعيد** — كما في صفحة الدرس عند الطالب يُقرأ كلُّ لفظٍ بجوار نظيره، فلا يُنسى
      أحدُهما حين يُغيَّر الآخر. والعددُ لاتينيٌّ بجمعه الإنجليزيّ (`cnt`) لا `N` الهنديّة.
   ⚠️ **ولا تمسّ ما يُحفظ:** «اللغة» في النموذج تبقى وسمَ المحتوى (`authorLang`)، وهذه لسانُ الواجهة وحدها.
   📌 وما يُفتح من هنا في وحداتٍ أخرى (محرّرُ الأسئلة والبطاقات، ولوحاتُ الصوت والسطور والسور) باقٍ عربيّاً بعد — مؤجَّلٌ بقرار. */
let EN = false;
const tr  = (ar, en) => EN ? en : ar;
const num0 = v => EN ? String(v) : AR(v);
const cnt = (v, ar, en) => EN ? `${v} ${Number(v) === 1 ? en[0] : en[1]}` : N(v, ...ar);
const subjOf = course => (S.tree?.subjects || []).find(s => String(s.id) === String(course?.subject_id));


/* 🆕 b228 · و`open` يفتح نموذجَ مصدرٍ بعينه بعد التحميل — أيقونةُ المقطع الصوتيّ في «دروس المقرَّر» (`editor.js`).
   وبحكم القائمة نفسِه: من يعدّله يحرّره، ومن لا يعدّله يعاينه (`canEdit`) · والرجوعُ منه إلى مصادر الدرس كما لو فُتح
   من قائمتها. ومصدرٌ لم يُوجد (حُذف من نافذةٍ أخرى) ⇒ القائمةُ نفسُها، لا نموذجٌ فارغ */
/* 🆕 b361 · و`add` يفتح نموذجَ «إضافة مصدر» مباشرةً — زرُّ «إضافة مصدر» وزرُّ «+» بجوار عدد المصادر في «دروس المقرَّر».
   ملاحظةُ المالك (٢٨ ديسمبر): الزرُّ يعد بالإضافة فيفتح صفحةَ الدرس، فيُضغط ثانيةً. والرجوعُ من النموذج إلى صفحة الدرس
   كما لو فُتح منها، والحفظُ يعود إليها — وبحكمها: المشرفُ يضيف معتمداً، وغيرُه باسمه. */
export async function openItems(course, lesson, { open = null, add = false } = {}){
  ctx = { course, lesson };
  ORIGIN = { course, lesson };
  nav('editor'); setWide(true);
  /* 🆕 b300 · والمادّةُ والصفُّ بروازان في صفّ العنوان كـ«دروس المقرَّر» (`openCourse` · editor.js) — لا سطراً تحته.
     ملاحظةُ المالك (١٤ ديسمبر): «الهامش العلويّ عاد أكبر من اللازم، وتمّ التراجع عن بطاقة المادة والصف». كان عنوانُ المقرَّر
     وصفاً تحت العنوان (`subhead`) فزاد سطراً فوق الغلاف، وانفردت الصفحةُ بهيئةٍ غير هيئة أختها. والطلابُ في الغلاف لا هنا. */
  const tags = await courseTags(course);   // تملأ `S.tree` إن خلا، فالمسارُ والمادّةُ يُقرآن بعدها
  const path = (S.tree?.paths || []).find(p => String(p.id) === String(course.path_id));
  EN = enAuthor(subjOf(course));
  if(EN) contentDir(true);                  // بعد `nav()` لأنّها تردّ الاتجاه
  head(tr("صفحة الدرس", "Lesson page"), "", false, [...tags, path?.name]);
  app.innerHTML = `<div class="status">${tr('جار التحميل…', 'Loading…')}</div>`;

  /* 🆕 b298 · وصفُّ الدرس نفسُه يُقرأ من جديد مع مصادره — عددُ البطاقات وحالُ النشر والفرعُ تتغيّر من شاشاتٍ أخرى،
     والدرسُ الممرَّر قد يكون نسخةَ «دروس المقرَّر» قبل دقائق. ومنه قائمةُ «يشترط إتمام» (الدروسُ الأخرى). */
  const [it, ls, strands] = await Promise.all([
    api.lessonItems(lesson.id), api.authorLessons(course.id), strandsOf(course.subject_id)]);
  const { data, error } = it;
  if(error){ app.innerHTML = errBox(error, tr('صفحة الدرس', 'Lesson page')); return; }
  if(!data.ok){ app.innerHTML = errBox({ message: data.error }, tr('صفحة الدرس', 'Lesson page')); return; }
  D = data;
  ROW = (ls.data || []).find(l => String(l.id) === String(lesson.id)) || null;
  if(ROW){ ctx.lesson = ROW; ORIGIN.lesson = ROW; }
  OTHERS = (ls.data || []).filter(l => String(l.id) !== String(lesson.id));
  /* والمستعارةُ ليست هنا: درسُها يُحرَّر في بيتها (b195 · كنموذج «تحرير الدرس») */
  UNITS = (course.units || []).slice().sort((a, b) => a.position - b.position).filter(u => !u.borrowed);
  STRANDS = strands || [];
  const it1 = open != null ? (D.items || []).find(x => String(x.id) === String(open)) : null;
  if(it1 && it1.kind !== 'quiz'){ form(it1, undefined, !canEdit(it1)); scrollTop(); return; }
  if(add){ form(null, !!D.curate); scrollTop(); return; }
  render();
}

/* 🆕 b298 · ومن خرج من صفحة الدرس إلى اختباره أو بطاقاته يرجع إليها لا إلى «دروس المقرَّر» — وإلا قطع الرجوعُ
   ما بدأه. والأصلُ يُنسى عند فتح المقرَّر (`openCourse`): من جاء من هناك يرجع إلى هناك. */
let ORIGIN = null;
export const lessonOrigin = course => ORIGIN && course && String(ORIGIN.course.id) === String(course.id) ? ORIGIN : null;
export const forgetLesson = () => { ORIGIN = null; };
export function backToLesson(course){
  const o = lessonOrigin(course);
  return o ? openItems(o.course, o.lesson) : openCourse(course);
}
export const backLabel = (course, en = false) => en   // يقرؤه محرّرا الأسئلة والبطاقات
  /* 🆕 b302 · `en` لمحرّر البطاقات في مادّةٍ إنجليزيّة؛ وبلا العَلَم فالعربيُّ بحرفه */
  ? (lessonOrigin(course) ? 'Back to the lesson' : 'Back to the course lessons')
  : (lessonOrigin(course) ? 'عودة إلى الدرس' : 'عودة لدروس المقرَّر');

const kinds = () => (S.tree?.kinds) || [];
const kind  = c => kinds().find(k => k.code === c) || { icon:'•', label:c, needs:'url' };

/* 🔑 القفل يُرسم بحارس القاعدة لا بظنّ الواجهة — قُرئ الحيُّ في ١ أكتوبر ٢٠٢٦،
   وهو **حارسان لا حارسٌ واحد**، فلا يُجمعان في شرطٍ واحد:
     · save_item     : المعتمد ⇐ is_admin()    · الإضافي ⇐ صاحبه
     · can_edit_quiz : المعتمد ⇐ can_curate    · الإضافي ⇐ صاحبه أو مدير
       (وإليها ترجع retire_question — وهي بابُ تحرير الأسئلة فعلاً)
     · delete_item   : المعتمد ⇐ can_curate    · الإضافي ⇐ صاحبه
   ⚠️ ومن ثَمّ: مشرفٌ غيرُ مدير **يحذف المصدر المعتمد ولا يُعدِّله**، ويحرّر
      أسئلته. فجوةٌ في القاعدة لا في الشاشة — تُرى هنا ولا تُخفى، وعلاجها
      قرارٌ يُناقَش لا يُفترَض.
   ومن لا يملك التعديل لا يُفتح له بابٌ ثمّ يُردّ خلفه — بل يُقفل البابُ
   أمامه ويُفتح له شبّاك: معاينةٌ تُري ولا تُغيِّر. */
const isAdmin  = () => S.roleInfo?.role === 'admin';
const canEdit  = i => i.official ? isAdmin()  : !!i.mine;   // مصدرٌ عاديّ
const canEditQ = i => i.official ? !!D.curate : !!i.mine;   // أسئلةُ اختبار

/* 🏷️ 🆕 b362 · **نوعٌ واحد «اختبار»، ودورُه يُقال بجواره** — قرارُ المالك (٢٨ ديسمبر ٢٠٢٦): «استخدام practice بدلا من quiz
   ترقيع وازدواجية تصميم»، ثمّ «اعتمد البطاقة الواحدة، وما يستورد الان هو المطلوب فقط».
   كان المنتقي يسمّي النوعَ نفسَه «تدريب» في بابٍ و«اختبار تشخيصي» في باب، فمن يبحث عن «اختبار» لا يجده.
   ⇒ البطاقةُ «اختبار» أبداً، والدورُ حقلٌ في النموذج (`roleHtml`): **مطلوب** يُحتسب ويحجب، أو **تدريب إضافي** لا يفعل —
      والفرقُ يبقى مقولاً للمؤلّف، فلا يَعِد التدريبُ بما لا يقع.
   🔑 والدورُ هو `official` نفسُه لا عمودٌ جديد: المعتمدُ مطلوبٌ ومحتسب، والإضافيُّ لا هذا ولا ذاك (`save_item` تردّ غيرَه).
      و`import_quiz` تُنشئ المطلوبَ وحده (`p_official` افتراضُها true، والواجهةُ لا ترسل غيره).
   ⚠️ والنمط في القاعدة يبقى `quiz` — شاشةُ الطالب تتفرّع على كوده (`student.js` · `i.kind==='quiz'`). */
const kLabel = (label, needs, code) =>
  needs === 'quiz' ? tr('اختبار', 'Quiz') : ((EN && KINDS_EN[code]) || label || '');
const roleName = official => official ? tr('مطلوب', 'Required') : tr('تدريب إضافي', 'Extra practice');

/* ومن يملكه يُسمَّى باسمه: «فريق الإشراف» على المعتمد كذبٌ لو كان
   المصدر من تأليف زميل — وتنويهٌ يكذب أسوأ من تنويهٍ لا يكون.
   ⚠️ ويُكتب داخل `title="…"` و`esc` لا تمسّ علامة التنصيص — فتُبدَّل هنا. */
const owner = i => i.official ? tr('فريق الإشراف', 'the review team')
                 : (i.author ? tr('أ. ', '') + esc(i.author).replace(/"/g, '&quot;') : tr('مؤلّفه', 'its author'));


/* ═══════════ صفحةُ الدرس (b298) ═══════════

   🆕 b298 · كانت هنا قائمةُ «مصادر الدرس» وحدها، وتفاصيلُ الدرس في شاشةٍ ثانية («تحرير الدرس»)، واختبارُه وبطاقاتُه
   في ثالثةٍ ورابعة — فالمؤلّفُ يجمع الدرسَ في رأسه من أربع شاشات. **وطلبُ المالك (١٤ ديسمبر ٢٠٢٦): «ابنِ الصفحة بتصميمٍ
   عصريٍّ فعّال ومنجَز»** بعد ثلاث جولاتٍ مع Gemini، آخرُها حُرّةُ الألوان بشرط التناسق.
   ⇒ **صفحةٌ واحدة تقول الدرسَ كما يمشيه الطالب:** غلافٌ بهويّة بيان (العنوانُ والوحدةُ والفرعُ والحالُ ومن يبلغه)، ثمّ
      **مسارٌ بثلاث محطّات** — مواد التعلّم ⇐ المراجعة والتثبيت ⇐ اختبار الإتمام، وبين الثانية والثالثة رايةُ العتبة —
      وعمودٌ جانبيّ بجاهزيّته وتفاصيله. وما كان شاشةَ «تحرير الدرس» صار بطاقةً فيه.
   🔑 **والمحطّاتُ بترتيب شاشة الطالب نفسِها** (`lesson_page.js`: المصادر ⇐ البطاقات ⇐ عتبةُ الاختبار) — فما يرتّبه
      المؤلّفُ هنا هو ما يمشيه الطالبُ هناك، لا ترتيبٌ ثانٍ يُترجَم في الرأس.
   🎨 **وألوانُ الهويّة (الكحليّ والفيروزيّ والذهبيّ) زينةٌ هنا لا معنى** — الغلافُ والمسارُ والعُقَد والراية. ولا تحمل حكماً:
      الأزرقُ يبقى للتفاعل وحده، والمغرةُ للناقص وحده، ولا أخضرَ ولا أحمر. والتعليلُ كاملاً عند `.ld` في screens.css. */

const ACT = { audio: 'استماع', recording: 'استماع', text: 'قراءة', video: 'مشاهدة', quiz: 'اختبار',
              image: 'عرض', mindmap: 'عرض', infographic: 'عرض', slides: 'عرض', simulation: 'تجربة' };
const ACT_EN = { audio: 'Listen', recording: 'Listen', text: 'Read', video: 'Watch', quiz: 'Quiz',
                 image: 'View', mindmap: 'View', infographic: 'View', slides: 'View', simulation: 'Try' };
const actOf = k => EN ? (ACT_EN[k] || 'Open') : (ACT[k] || 'فتح');

/* زرٌّ أيقونيٌّ في صفّ المصدر — والوصفُ يحمل اسمَ المصدر: قارئُ الشاشة يسمعه وحده بلا ما حوله */
const ib = (attrs, ic, label, cls = '') =>
  `<button type="button" class="ld-ib${cls}" ${attrs} aria-label="${escA(label)}" title="${escA(label)}">${icon(ic)}</button>`;

function tile(i, idx, n, ordered){
  const cur = D.curate, ro = i.kind === 'quiz' ? !canEditQ(i) : !canEdit(i);
  const meta = [
    `<span class="ld-act">${actOf(i.kind)}</span>`,
    `<span>${esc(i.kind === 'quiz' ? roleName(i.official) : kLabel(i.label || KINDS[i.kind], i.needs, i.kind) || i.kind)}</span>`,
    i.duration ? `<span>${icon('clock')}${EN ? `${i.duration} min` : N(i.duration, 'دقيقة', 'دقيقتان', 'دقائق', 'دقيقة')}</span>` : '',
    i.required && !i.is_graded ? `<span>${tr('إلزامي', 'Required')}</span>` : '',
    !i.official && i.author ? `<span>${tr('أ. ', '')}${esc(i.author)}</span>` : '',
    i.reviewed ? `<span>${tr('اعتمدته بيان', 'Approved by Bayan')}</span>` : '',
    i.touched ? `<span>${EN ? `Used by ${i.touched}` : `تفاعل ${AR(i.touched)}`}</span>` : '',
    i.quiz_published === false ? `<span class="ld-warn">${tr('لم يُنشر، فلا يراه الطالب', 'Not published, so students can’t see it')}</span>` : ''
  ].filter(Boolean).join('');

  const open = i.kind === 'quiz'
    ? (ro ? ib(`data-pvq="${i.quiz_id}"`, 'lock', tr(`معاينة الأسئلة: ${i.title} · يحرّرها ${owner(i)}`,
                                                    `Preview questions: ${i.title} · edited by ${owner(i)}`))
          : `<button type="button" class="ld-go" data-quiz="${i.quiz_id}">${icon('edit')}<span>${tr('تحرير الأسئلة', 'Edit questions')}</span></button>`)
    : (ro ? ib(`data-pv="${i.id}"`, 'lock', tr(`معاينة: ${i.title} · يعدّله ${owner(i)}`, `Preview: ${i.title} · edited by ${owner(i)}`))
          : ib(`data-ed="${i.id}"`, 'edit', tr(`تحرير: ${i.title}`, `Edit: ${i.title}`)));

  return `<li class="ld-tile${i.kind === 'quiz' ? ' is-quiz' : ''}">
    <span class="ld-kic" aria-hidden="true">${ICONS[i.kind] || icon(i.kind)}</span>
    <div class="ld-tb">
      <div class="ld-tt" dir="auto">${esc(i.title)}</div>
      <div class="ld-tm">${meta}</div>
    </div>
    <div class="ld-ta">
      ${ordered && cur ? ib(`data-up="${i.id}"${idx === 0 ? ' disabled' : ''}`, 'up', tr(`تقديم: ${i.title}`, `Move up: ${i.title}`))
                       + ib(`data-dn="${i.id}"${idx === n - 1 ? ' disabled' : ''}`, 'down', tr(`تأخير: ${i.title}`, `Move down: ${i.title}`)) : ''}
      ${open}
      ${(i.official ? cur : i.mine) && !i.touched ? ib(`data-rm="${i.id}"`, 'trash', tr(`حذف: ${i.title}`, `Delete: ${i.title}`), ' is-quiet') : ''}
    </div>
  </li>`;
}

/* الفراغُ بطاقةٌ تقول ما ينقص ولماذا، وفيها زرُّ سدّه — لا سطرٌ رماديّ يُتجاوَز */
const empty = (ic, t, why, btn = '') => `<div class="ld-empty">
    <span class="ld-eic" aria-hidden="true">${icon(ic)}</span>
    <div><b>${t}</b><p>${why}</p></div>${btn}</div>`;

function render(){
  const L = ROW || ctx.lesson, cur = D.curate;
  const all = D.items || [];
  const off = all.filter(i => i.official && i.kind !== 'quiz');
  const qz  = all.filter(i => i.official && i.kind === 'quiz');
  const ext = all.filter(i => !i.official);
  const cards = Number(L.cards || 0), pass = L.pass_mark ?? 65;
  const unit = UNITS.find(u => String(u.id) === String(L.unit_id));
  const req  = OTHERS.find(l => String(l.id) === String(L.requires_id));
  /* 🆕 b329 · الفصلُ الدراسيّ (436): فعليٌّ في الغلاف، ومختارٌ في التفاصيل — «مثل الوحدة» أو فصلٌ يخالفها (`set_lesson_term`) */
  const TERM = [tr('في الفصلين', 'Both terms'), tr('الفصل الدراسي الأول', 'Term 1'), tr('الفصل الدراسي الثاني', 'Term 2')];
  const lt = termOf(L), own = L.term_own == null ? 0 : termOf({ term: L.term_own });

  /* الجاهزيّةُ بحكم «دروس المقرَّر» نفسِه (`editor.js` · `ready`): ما تردّه القاعدةُ عند النشر أوّلاً، ثمّ ما يُكمل الدرس */
  const MUST = tr('شرط للنشر', 'Needed to publish'), FULL = tr('لاكتمال الدرس', 'To complete the lesson');
  const R = [
    { k: 'quiz',   ok: !!L.has_quiz,  t: tr('اختبار الإتمام', 'Completion quiz'), note: MUST, go: 'ld-s3' },
    ...(STRANDS.length ? [{ k: 'st', ok: !!L.strand, t: tr('فرع المادة', 'Subject strand'), note: MUST, go: 'st' }] : []),
    { k: 'res',    ok: off.length > 0, t: tr('مواد التعلّم', 'Learning materials'), note: FULL, go: 'ld-s1' },
    { k: 'cards',  ok: cards > 0,      t: tr('بطاقات المراجعة', 'Review cards'), note: FULL, go: 'ld-s2' }];
  const done = R.filter(r => r.ok).length, C = 2 * Math.PI * 26;

  const cover = `
    <header class="ld-cover">
      <div class="ld-kick">
        <span>${unit ? `<bdi>${esc(unit.title)}</bdi>` : tr('بلا وحدة', 'No unit')}</span>
        ${L.strand ? `<span class="ld-pill">${icon('strands')}<bdi>${esc(L.strand.name)}</bdi></span>`
          : STRANDS.length ? (cur ? `<button type="button" class="ld-pill is-gap" data-go="st">${tr('بلا فرع · شرط للنشر', 'No strand · Needed to publish')}</button>`
                                  : `<span class="ld-pill is-gap">${tr('بلا فرع', 'No strand')}</span>`) : ''}
        ${lt ? `<span class="ld-pill">${icon('calendar')}${TERM[lt]}</span>` : ''}
      </div>
      <h1 class="ld-title" dir="auto">${esc(L.title)}</h1>
      <div class="ld-facts">
        <span>${icon('students')}${ctx.course.students
          ? (EN ? `${cnt(ctx.course.students, [], ['student', 'students'])} in the course`
                : `${N(ctx.course.students, 'طالب', 'طالبان', 'طلاب', 'طالباً')} في المقرَّر`)
          : tr('لا طلاب في المقرَّر بعد', 'No students in the course yet')}</span>
        <span>${icon('flag')}${tr(`الاجتياز ${AR(pass)}٪`, `Pass mark ${pass}%`)}</span>
        ${req ? `<span>${icon('lock')}${tr('بعد', 'After')} <bdi>${esc(req.title)}</bdi></span>` : ''}
        <span>${icon('subjects')}${off.length ? cnt(off.length, ['مصدر واحد', 'مصدران', 'مصادر', 'مصدراً'], ['resource', 'resources'])
                                              : tr('بلا مصادر', 'No resources')}</span>
      </div>
      ${cur ? `<div class="ld-state" role="group" aria-label="${tr('حال الدرس', 'Lesson status')}">
          <button type="button" data-pub="0" aria-pressed="${!L.published}">${tr('مسودّة', 'Draft')}</button>
          <button type="button" data-pub="1" aria-pressed="${!!L.published}">${tr('منشور', 'Published')}</button>
        </div>` : `<span class="ld-badge">${L.published ? tr('منشور', 'Published') : tr('مسودّة', 'Draft')}</span>`}
    </header>`;

  const s1 = `
    <section class="ld-stage" id="ld-s1">
      <span class="ld-node" aria-hidden="true">${num0(1)}</span>
      <div class="ld-sh"><h2>${tr('مواد التعلّم', 'Learning materials')}</h2><p>${tr('ما يقرؤه الطالب ويشاهده ويسمعه قبل الاختبار، بهذا الترتيب.',
        'What students read, watch and hear before the quiz, in this order.')}</p></div>
      ${off.length ? `<ol class="ld-tiles">${off.map((i, x) => tile(i, x, off.length, true)).join('')}</ol>`
        : empty('subjects', tr('لا مصادر بعد', 'No resources yet'), tr('الدرس يبدأ عند الطالب بما يتعلّم منه، ثمّ يُختبر فيه.',
                'Students start the lesson with what they learn from, then take the quiz on it.'),
                cur ? `<button type="button" class="btn ghost" data-add="1">${icon('plus')}${tr('إضافة مصدر', 'Add a resource')}</button>` : '')}
      ${/* 🆕 b361 · واختبارٌ اختياريّ من هنا — طلبُ المالك (٢٨ ديسمبر): «إضافة quiz إضافيّ غير إلزاميّ من صفحة المصادر».
            وهو تدريبٌ باسم المشرف (`official=false`) لا بندٌ معتمد: `import_quiz` يعرف اختبارَ الدرس بـ`created_by is null`،
            فاختبارٌ معتمدٌ ثانٍ يلتبس بالأوّل عند الاستيراد. فيقع في «إضافات المعلمين»، ولا يُحتسب ولا يحجب (`save_item`). */''}
      ${cur ? `<div class="ld-adds">
          ${off.length ? `<button type="button" class="ld-add" data-add="1">${icon('plus')}<span>${tr('إضافة مصدر', 'Add a resource')}</span></button>` : ''}
          <button type="button" class="ld-add" data-add="0" data-start="quiz">${icon('quiz')}<span>${tr('إضافة تدريب إضافي', 'Add extra practice')}</span></button>
        </div>` : ''}
      ${ext.length || !cur ? `<div class="ld-extra">
          <div class="ld-xh"><b>${tr('إضافات المعلمين', 'Added by teachers')}</b>
            <span>${tr('إثراء لا يُحتسب في البوّابة ولا يحجب الانتقال، ونتائجه تُسجَّل في سجلّ الطالب.',
              'Extra practice. It doesn’t count toward moving on, and results go to the student’s record.')}</span></div>
          ${ext.length ? `<ol class="ld-tiles">${ext.map((i, x) => tile(i, x, ext.length, false)).join('')}</ol>` : ''}
          ${!cur ? `<button type="button" class="ld-add" data-add="0">${icon('plus')}<span>${tr('إضافة مصدر باسمي', 'Add a resource in my name')}</span></button>` : ''}
        </div>` : ''}
    </section>`;

  const s2 = `
    <section class="ld-stage" id="ld-s2">
      <span class="ld-node" aria-hidden="true">${num0(2)}</span>
      <div class="ld-sh"><h2>${tr('المراجعة والتثبيت', 'Review and recall')}</h2><p>${tr('بطاقاتٌ تعود إلى الطالب على فترات، فيثبت ما تعلّمه.',
        'Cards come back to students over time, so what they learned stays.')}</p></div>
      ${cards ? `<button type="button" class="ld-deck" data-cards="1">
            <span class="ld-kic" aria-hidden="true">${icon('cards')}</span>
            <span class="ld-tb"><span class="ld-tt">${cnt(cards, ['بطاقة واحدة', 'بطاقتان', 'بطاقات', 'بطاقة'], ['card', 'cards'])}</span>
              <span class="ld-tm"><span class="ld-act">${tr('مراجعة', 'Review')}</span><span>${tr('تُفتح في محرّر البطاقات', 'Opens in the cards editor')}</span></span></span>
            <span class="ld-chev" aria-hidden="true">${icon('back')}</span></button>`
        : empty('cards', tr('لا بطاقات بعد', 'No cards yet'), tr('من دونها يتعلّم الطالب الدرس مرّة ثمّ ينساه.',
                'Without them, students learn the lesson once and then forget it.'),
                cur ? `<button type="button" class="btn ghost" data-cards="1">${icon('plus')}${tr('إضافة بطاقات', 'Add cards')}</button>` : '')}
    </section>`;

  const mile = `<div class="ld-mile"><span class="ld-dia" aria-hidden="true">${icon('flag')}</span>
      <span>${tr(`يُتمّ الطالب الدرس إذا أحرز <b>${AR(pass)}٪</b> في اختباره`,
                 `Students finish the lesson when they score <b>${pass}%</b> on its quiz`)}</span></div>`;

  const s3 = `
    <section class="ld-stage" id="ld-s3">
      <span class="ld-node" aria-hidden="true">${num0(3)}</span>
      <div class="ld-sh"><h2>${tr('اختبار الإتمام', 'Completion quiz')}</h2><p>${tr('يُحتسب في البوّابة، واجتيازه يفتح الدرس الذي بعده.',
        'It counts toward moving on, and passing it opens the next lesson.')}</p></div>
      ${qz.length ? `<ol class="ld-tiles">${qz.map((i, x) => tile(i, x, qz.length, false)).join('')}</ol>`
        : empty('quiz', tr('لا اختبار بعد', 'No quiz yet'), tr('الدرس لا يكتمل عند الطالب إلا باختبار، وبدونه تتوقّف الدروس بعده.',
                'Students can’t finish the lesson without a quiz, and the lessons after it stay locked.'),
                cur ? `<button type="button" class="btn ghost" data-mkq="1">${icon('plus')}${tr('إضافة اختبار', 'Add a quiz')}</button>` : '')}
    </section>`;

  const ready = `
    <div class="ld-card ld-ready">
      <div class="ld-rh">
        <span class="ld-ring" aria-hidden="true"><svg viewBox="0 0 64 64">
          <circle class="trk" cx="32" cy="32" r="26"/>
          <circle class="dn" cx="32" cy="32" r="26" stroke-dasharray="${C * done / R.length} ${C}"/></svg>
          <b>${num0(done)}/${num0(R.length)}</b></span>
        <div><b>${done === R.length ? tr('الدرس مكتمل', 'Lesson complete') : tr('جاهزيّة الدرس', 'Lesson readiness')}</b>
          <p>${L.has_quiz && (L.strand || !STRANDS.length) ? tr('شروط النشر مستوفاة', 'Ready to publish')
                                                         : tr('ينقصه ما يشترطه النشر', 'Missing what publishing needs')}</p></div>
      </div>
      <ul class="ld-checks">${R.map(r => `<li class="${r.ok ? 'is-ok' : 'is-gap'}">
          <span class="ld-ck" aria-hidden="true">${r.ok ? '✔' : ''}</span>
          <span class="ld-cl">${r.t}${r.ok ? '' : `<small>${r.note}</small>`}</span>
          ${!r.ok && cur ? `<button type="button" class="ld-jump" data-go="${r.go}">${tr('إضافة', 'Add')}</button>` : ''}</li>`).join('')}
      </ul>
    </div>`;

  const details = cur ? `
    <div class="ld-card ld-form" id="ld-form">
      <h3>${tr('تفاصيل الدرس', 'Lesson details')}</h3>
      <label class="fl" for="ti">${tr('العنوان', 'Title')}</label>
      <input type="text" id="ti" dir="auto" value="${escA(L.title || '')}">
      <label class="fl" for="un">${tr('الوحدة', 'Unit')}</label>
      <select id="un"><option value="">${tr('بلا وحدة', 'No unit')}</option>${UNITS.map(u => `<option value="${u.id}"
        ${String(L.unit_id) === String(u.id) ? 'selected' : ''}>${esc(u.title)}</option>`).join('')}</select>
      ${STRANDS.length ? `<label class="fl" for="st">${tr('فرع المادة', 'Subject strand')}</label>${
        strandSelect(STRANDS, L.strand?.id).replace('— الفرع —', tr('— الفرع —', '— Strand —'))}` : ''}
      <label class="fl" for="tm">${tr('الفصل الدراسي', 'Term')}</label>
      <select id="tm"><option value=""${own ? '' : ' selected'}>${tr('مثل الوحدة', 'Same as the unit')}${unit ? ` · ${TERM[termOf(unit)]}` : ''}</option>${
        [1, 2].map(x => `<option value="${x}"${own === x ? ' selected' : ''}>${TERM[x]}</option>`).join('')}</select>
      <label class="fl" for="su">${tr('ملخّص', 'Summary')} <span class="ld-opt">${tr('للتأليف، ولا يراه الطالب', 'For authors. Students don’t see it')}</span></label>
      <textarea id="su" dir="auto">${esc(L.summary || '')}</textarea>
      <div class="ld-2">
        <div><label class="fl" for="pm">${tr('عتبة الاجتياز ٪', 'Pass mark %')}</label>
          <input type="text" id="pm" inputmode="numeric" value="${num0(pass)}"></div>
        <div><label class="fl" for="po">${tr('الترتيب', 'Order')}</label>
          <input type="text" id="po" inputmode="numeric" value="${num0(L.position ?? '')}"></div>
      </div>
      <label class="fl" for="rq">${tr('يشترط إتمام', 'Requires finishing')}</label>
      <select id="rq"><option value="">${tr('لا شيء', 'Nothing')}</option>${OTHERS.map(l => `<option value="${l.id}"
        ${String(L.requires_id) === String(l.id) ? 'selected' : ''}>${esc(l.title)}</option>`).join('')}</select>
      <button type="button" class="btn primary" id="ld-sv">${tr('حفظ التفاصيل', 'Save details')}</button>
    </div>
    <button type="button" class="ld-remove" id="ld-rm">${icon('trash')}<span>${tr('إزالة الدرس', 'Remove lesson')}</span></button>` : '';

  /* السهمُ يتبع الاتجاه: «→» في العربيّة تشير إلى اليمين حيث البداية، و«←» في الإنجليزيّة إلى اليسار */
  app.innerHTML = `<div class="ld">
    <div class="crumb" id="bk">${tr('→ دروس المقرَّر', '← Course lessons')}</div>
    ${cover}
    <div class="ld-grid">
      <div class="ld-path">${s1}${s2}${mile}${s3}</div>
      <aside class="ld-side">${cur ? ready : ''}${details}</aside>
    </div></div>`;
  bind();
  scrollTop();
}

/* الأرقامُ تُكتب هنديّةً في الحقل (`AR`) وقد يكتبها المؤلّفُ لاتينيّة — فتُقرأ بالاثنين */
const num = s => Number(String(s || '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).trim());

function bind(){
  const L = ROW || ctx.lesson, root = app.querySelector('.ld');
  document.getElementById("bk").onclick = () => openCourse(ctx.course);
  const find = id => D.items.find(x => String(x.id) === String(id));

  root.onclick = e => {
    const el = e.target.closest('button');
    if(!el || el.disabled) return;
    const d = el.dataset;
    if(d.add)  return form(null, d.add === '1', false, d.start);
    if(d.ed)   return form(find(d.ed));
    if(d.pv)   return form(find(d.pv), undefined, true);
    if(d.quiz) return openQuiz(ctx.course, { ...L, quiz_id: +d.quiz, has_quiz: true });
    if(d.pvq)  return openQuizPreview(ctx.course, { ...L, quiz_id: +d.pvq, has_quiz: true });
    if(d.mkq)  return openQuiz(ctx.course, L);
    if(d.cards) return openCards(ctx.course, L.id);
    if(d.rm)   return remove(+d.rm);
    if(d.up)   return move(+d.up, -1);
    if(d.dn)   return move(+d.dn, +1);
    if(d.pub)  return publish(d.pub === '1');
    if(d.go){
      const t = document.getElementById(d.go);
      if(!t) return;
      t.scrollIntoView({ behavior: 'smooth', block: 'center' });
      if(t.matches('select, input')) t.focus({ preventScroll: true });
    }
  };
  const sv = document.getElementById("ld-sv");
  if(sv) sv.onclick = () => saveDetails(sv);
  const rm = document.getElementById("ld-rm");
  if(rm) rm.onclick = () => removeLesson(ctx.course, L);
}

/* الحفظُ يُرسل الدرسَ كاملاً: `save_lesson` تكتب كلَّ حقلٍ يصلها، فحقلٌ يُترك فارغاً يُمحى (الوحدةُ والشرط) —
   إلا الملخّصَ والفرع: `null` فيهما «اترك المحفوظ» (`b124` · `strandSelect`). */
async function saveLesson(patch){
  const L = ROW || ctx.lesson;
  const { data, error } = await api.saveLesson({
    id: L.id, course: ctx.course.id, title: L.title, unitId: L.unit_id ?? null, summary: null,
    position: L.position ?? 0, requires: L.requires_id ?? null, passMark: L.pass_mark ?? 65,
    published: !!L.published, strand: null, ...patch });
  if(error){ toast(error.message); return false; }
  if(!data.ok){ toast(data.error); return false; }
  S.tree = null;                        // عدّادُ الدروس ونشرُها تغيّرا
  clearStrands(ctx.course.subject_id);  // 🌿 وعدّادُ دروس الفرع
  return true;
}

async function publish(on){
  const L = ROW || ctx.lesson;
  if(!!L.published === on) return;
  if(await saveLesson({ published: on })){
    toast(on ? tr("نُشر الدرس، ويراه الطلاب الآن", "Lesson published. Students can see it now")
             : tr("صار الدرس مسودّة، ولا يراه الطلاب", "Lesson is a draft now. Students can’t see it"));
    openItems(ctx.course, L);
  }
}

async function saveDetails(btn){
  const v = id => (document.getElementById(id)?.value || '').trim();
  const ti = v("ti");
  if(!ti){ toast(tr("عنوان الدرس مطلوب", "The lesson needs a title")); document.getElementById("ti").focus(); return; }
  btn.disabled = true;
  const L0 = ROW || ctx.lesson, un = v("un") ? Number(v("un")) : null;
  let ok = await saveLesson({
    title: ti, unitId: un, summary: v("su"),
    position: num(v("po")) || 0, requires: v("rq") ? Number(v("rq")) : null,
    passMark: num(v("pm")) || 65, strand: v("st") ? Number(v("st")) : null });
  /* 🆕 b329 · والفصلُ بعد الدرس لا معه: `set_lesson_term` تقيسه على وحدة الدرس، فإن نُقل الدرسُ قِيس على وحدته الجديدة.
     ويُرسل إن تغيّر أو تغيّرت الوحدة — فدرسٌ نُقل إلى وحدةٍ من فصله يعود «مثل الوحدة» ولا يبقى وسمُه مكرَّراً. */
  const tm = v("tm") ? Number(v("tm")) : null;
  if(ok && (tm !== (L0.term_own ?? null) || String(un ?? '') !== String(L0.unit_id ?? ''))){
    const { data, error } = await api.setLessonTerm(L0.id, tm);
    if(error || !data?.ok){ toast(error?.message || data?.error); ok = false; }
  }
  btn.disabled = false;
  if(ok){ toast(tr("حُفظت التفاصيل", "Details saved")); openItems(ctx.course, { ...(ROW || ctx.lesson), title: ti }); }
}


/* ═══════════ النموذج ═══════════ */

/* 🆕 b231 · النموذجُ على هيئة نمطه — طلبُ المالك (٨ نوفمبر ٢٠٢٦، بلقطةٍ من هذا النموذج): «أقترح أولاً فصل جزء نوع المصدر
   في إطار منفصل عن باقي الصفحة. باقي الصفحة يجب أن يتناسب تنسيقه وترتيبه مع نوع المصدر الذي تم اختياره … هذه شاشة المعلم
   وليس الطالب فهناك مرونة في استخدام الألوان بما يخدم أهداف التنسيق».
   ⇒ إطاران: **النمطُ إطارُه وحده** (للمصدر الجديد — والقائمُ نمطُه ثابت فلا منتقي له)، و**النموذجُ بعده برأسٍ بلون النمط**
      وأيقونته يقول كيف يصل الطالبَ، ثمّ «المحتوى» حقلُه باسم النمط ومثالِه، ثمّ «تفاصيل إضافية». والإرشادُ في العمود الجانبيّ
      إرشادُ النمط وحده — وكان سطرين للصوت ولـ«غيره» تحت كلّ نمط.
   🔑 **والأنماطُ تبقى من القاعدة** (`item_kinds` عبر `author_tree`) — فهذا الجدولُ **هيئةٌ لا قائمة**: اسمُ الحقل ومثالُه، وكيف
      يصل الطالبَ إن خالف «رابطٌ يُفتح في تبويب». ونمطٌ جديدٌ في القاعدة بلا سطرٍ هنا يأخذ هيئةَ متطلَّبه (`needs`) ولوناً محايداً
      (screens.css) — يعمل ولا يكسر.
   📌 وكلُّ «كيف يصل» هنا قُرئ من شاشة الطالب لا من الذاكرة (`openItem` في student.js): الصوتُ يُشغَّل في الدرس إن كان مفتاحاً
      في المخزن أو ملفاً صوتياً مباشراً (`canEmbed`) · والمحاكاةُ في إطارٍ داخله (`isSim`) · والنصُّ كتابٌ · وما سواها `window.open`. */
const LOOK = {
  pdf:         { field: 'رابط الملف',        en: 'File link',        ph: 'https://drive.google.com/file/d/…' },
  video:       { field: 'رابط المقطع',       en: 'Video link',       ph: 'https://youtu.be/…' },
  audio:       { field: 'الملف الصوتي',      en: 'Audio file',       ph: 'r2:audio/…  أو  https://…/clip.mp3', say: 'مقطع يسمعه الطالب داخل الدرس',
                 sayEn: 'A clip students hear inside the lesson', phEn: 'r2:audio/…  or  https://…/clip.mp3' },
  image:       { field: 'رابط الصورة',       en: 'Picture link',     ph: 'https://…' },
  link:        { field: 'رابط المرجع',       en: 'Link',             ph: 'https://…' },
  mindmap:     { field: 'رابط الخريطة',      en: 'Mind map link',    ph: 'https://…' },
  infographic: { field: 'رابط الإنفوجرافيك', en: 'Infographic link', ph: 'https://…' },
  slides:      { field: 'رابط العرض',        en: 'Slides link',      ph: 'https://docs.google.com/presentation/d/…' },
  worksheet:   { field: 'رابط الورقة',       en: 'Worksheet link',   ph: 'https://drive.google.com/file/d/…' },
  simulation:  { field: 'مسار المحاكاة',     en: 'Simulation path',  ph: 'sims/الاسم.html  أو  https://…', say: 'تجربة تفاعلية تُعرض داخل الدرس',
                 sayEn: 'An interactive activity shown inside the lesson', phEn: 'sims/name.html  or  https://…' }
};
/* ⚠️ ومثالُ المحاكاة بصيغتيه لا بمساره وحده: الفحصُ ③ في tools/build.mjs يقرأ كلَّ مسارٍ محصورٍ بين علامتي تنصيص
   (`'sims/…html'`) طلباً يُحلّ على عنوان الصفحة — فأفشل البناءَ على مثالٍ لا يُطلب. والصيغتان أصدقُ للمعلّم أيضاً:
   الإرشادُ يقبل المسارَ النسبيّ والرابطَ الكامل، و`siteUrl` تُسند الأوّلَ إلى جذر الموقع عند الطالب. */
const lookOf  = k => LOOK[k.code] || {};
const fieldOf = k => EN ? (lookOf(k).en || 'Link') : (lookOf(k).field || 'الرابط');
const phOf    = k => (EN && lookOf(k).phEn) || lookOf(k).ph || 'https://…';
const sayOf   = k =>
    k.needs === 'quiz' ? tr('أسئلة يجيب عنها الطالب داخل الدرس', 'Questions students answer inside the lesson')   // والدورُ يقوله حقلُه (b362)
  : k.needs === 'body' ? tr('كتاب منسّق يقلّبه الطالب داخل الدرس', 'A formatted book students page through inside the lesson')
  : (EN ? lookOf(k).sayEn : lookOf(k).say) || tr('رابط يفتحه الطالب في تبويب جديد', 'A link students open in a new tab');
/* أيقونةُ النمط المجسَّمة (`ICONS` في ui.js) — وما لا مجسَّمَ له يبقى رمزَه المكتوب في القاعدة */
const kindIcon = k => ICONS[k.code] || `<span class="it-k-em" aria-hidden="true">${esc(k.icon || '•')}</span>`;

/* إرشادُ النمط في العمود الجانبيّ — بلونه (`.rk-guide`). وكان سطرَين ثابتين تحت كلّ رابط: «الصوت: …» و«غيره: …»،
   وزرُّ رفعٍ صوتيّ تحت «ملف للقراءة» و«صورة» معاً — وسطرٌ يقول «تجاهله هنا» تحت المحاكاة. والرفعُ اليوم للصوت وحده.
   🔑 ولا مصدرَ قائماً غيرَ صوتيّ يحمل مفتاحاً في المخزن — قِيس على القاعدة الحيّة قبل أن يسقط الزرّ (٨ نوفمبر: صفر) */
const GUIDE_EN = {
  audio: `<b>File:</b> upload it with the button and its key goes in the field (<code dir="ltr">r2:audio/…</code>), and it plays inside the lesson.
    A direct audio file link (mp3) plays the same way. Any other link opens in a new tab.`,
  video: `<b>Video link:</b> from YouTube or Google Drive, and it opens for students in a new tab.
    So anyone with the link needs to be able to open it.`,
  simulation: `<b>Path:</b> a separate file in the site repository. Write its relative path (for example <code dir="ltr">sims/name.html</code>)
    or its full link. It shows inside the lesson in its own frame, not in a new tab.`
};
const GUIDE = {
  audio: `<b>الملف:</b> يُرفع بالزر فيُكتب مفتاحه في الحقل (<code dir="ltr">r2:audio/…</code>)، ويُشغَّل داخل الدرس.
    ورابط ملف صوتي مباشر (mp3) يُشغَّل كذلك، وغيره يُفتح في تبويب جديد.`,
  video: `<b>رابط المقطع:</b> من YouTube أو Google Drive، ويُفتح للطالب في تبويب جديد.
    فيلزم أن يكون متاحاً لمن معه الرابط.`,
  simulation: `<b>المسار:</b> ملف مستقل في مستودع الموقع، يُكتب مساره النسبي (مثلاً <code dir="ltr">sims/الاسم.html</code>)
    أو رابطه الكامل. ويُعرض داخل الدرس في إطار مستقل، لا في تبويب.`
};
/* ⚠️ و`dir="ltr"` على المسار والمفتاح لازمة: سطرٌ عربيٌّ يقلب ما فيه — «sims/الاسم.html» كان يُرى «html.الاسم/sims»
   و«r2:audio/…» يُرى «…/r2:audio» (قِيس بلقطةٍ مكبَّرة، وكان كذلك في الإرشاد القديم أيضاً) */
const guideOf = (k, isNew, ro) => {
  if(k.needs === 'body') return ro ? '' : textRules(isNew && matchMedia('(min-width: 901px)').matches)
    + (EN ? `<div class="rk-guide"><b>Pictures and videos in the text:</b> the two buttons put the line where the cursor is, and the caption
        goes before “]”. The most useful caption is a question that points to something in the text.<br>
        <b>Put a video before or after the text, not in the middle:</b> a clip that tells what the text says gets watched
        instead of read, and then the quiz measures listening, not reading.</div>`
      : `<div class="rk-guide"><b>الصورة والفيديو في النص:</b> الزرّان يضعان السطر حيث المؤشّر، ويُكتب التعليق قبل «]».
        وأنفع تعليق سؤال يوجّه النظر إلى ما في النص.<br>
        <b>وموضع الفيديو قبل النص أو بعده لا وسطه:</b> مقطع يحكي مضمون النص يُشاهَد بدل أن يُقرأ، فيقيس الاختبار
        الاستماع لا القراءة.</div>`);
  if(k.needs !== 'url') return '';
  return `<div class="rk-guide">${(EN ? GUIDE_EN : GUIDE)[k.code] || tr(`<b>${esc(fieldOf(k))}:</b> يُفتح للطالب في تبويب جديد،
    فيلزم أن يكون متاحاً لمن معه الرابط بلا تسجيل دخول.`, `<b>${esc(fieldOf(k))}:</b> opens for students in a new tab,
    so anyone with the link needs to be able to open it without signing in.`)}${k.code === 'audio' && !ro
    ? tr('<br>أو يُبنى حوار بأصوات Google في إطاره تحت النموذج، فيملأ الحقل بعد تجميعه.',
         '<br>Or build a dialogue with Google voices in its frame below the form, and it fills the field once it’s put together.') : ''}</div>`;
};

/* ═══ 🆕 b234 · سؤالُ الفكرة العامة — إطارُه في نموذج المقطع الصوتيّ (202) ═══
   حكمُ المالك: سؤالٌ واحدٌ بأربعة خيارات يوجّه الاستماعَ الأوّل، يُختار أثناء الاستماع ويُسلَّم بعد انتهاء المقطع، ولا يُسجَّل.
   🔑 **ويُحفظ بزرّ «حفظ» نفسِه** بعد المصدر — كسور الآيات في النصّ (`saveAyat`): فيعمل في المقطع الجديد، ولا زرَّ ثانياً يُنسى.
      والسؤالُ الناقص يوقف الحفظَ كلَّه قبل أن يبدأ (`gistError`) — فلا يُحفظ مقطعٌ وسؤالُه نصفُه.
   🔑 **واتّجاهُ الحقول ولغةُ الحروف تتبع «اللغة» في التفاصيل** — سؤالُ مقطعٍ إنجليزيٍّ يُكتب ويُرى من اليسار.
   ⚠️ **وحكمُ الشكل صدى `gist_problem` في 202** — تغيّر أحدهما ⇒ يُغيَّر الآخر. والقاعدةُ هي الحارس، وهذا راحةٌ تقول الناقصَ قبل الإرسال. */
const GL = { ar: ['أ', 'ب', 'ج', 'د'], en: ['A', 'B', 'C', 'D'] };
const GQ_PH = { ar: 'مثلاً: عمّ يدور الحوار؟', en: 'e.g. What is the conversation mainly about?' };
const blankGist = () => ({ q: '', choices: ['', '', '', ''], key: null, why: ['', '', '', ''] });

const gistHtml = (g, lang, dis, hidden) => {
  const L = GL[lang] || GL.ar, dir = lang === 'en' ? 'ltr' : 'rtl';
  return `<section class="rk-gq" id="rkGq" aria-labelledby="rkGqH"${hidden ? ' hidden' : ''}>
    <div class="rk-gq-top">
      <span class="rk-gq-ic" aria-hidden="true">${ICONS.quiz || ''}</span>
      <div class="rk-hd">
        <h2 class="rk-gq-h" id="rkGqH">${tr('سؤال الفكرة العامة', 'Main idea question')}</h2>
        <p class="rk-say">${tr('يظهر للطالب قبل الاستماع، ويُسلَّم بعد انتهاء المقطع، ولا تُسجَّل إجابته. وهو اختياري.',
          'Students see it before listening and submit it when the clip ends. Their answer isn’t recorded. It’s optional.')}</p>
      </div>
    </div>
    <label class="fl" for="gq">${tr('السؤال', 'Question')}</label>
    <input type="text" id="gq" dir="${dir}" maxlength="300" value="${esc(g.q)}" placeholder="${esc(GQ_PH[lang] || GQ_PH.ar)}"${dis}>
    <fieldset class="rk-gq-opts">
      <legend class="fl">${tr('الخيارات، وتُعلَّم الصحيحة منها', 'Choices. Mark the correct one')}</legend>
      ${[0, 1, 2, 3].map(i => `<div class="rk-gq-o${g.key === i ? ' on' : ''}" dir="${dir}">
        <span class="rk-gq-l" aria-hidden="true">${L[i]}</span>
        <input type="text" class="rk-gq-c" id="gc${i}" dir="${dir}" maxlength="200" value="${esc(g.choices[i] || '')}"
               aria-label="${tr('الخيار', 'Choice')} ${L[i]}"${dis}>
        <label class="rk-gq-k"><input type="radio" name="gk" value="${i}"${g.key === i ? ' checked' : ''}${dis}>
          <span>${tr('الصحيحة', 'Correct')}</span></label>
        <input type="text" class="rk-gq-w" id="gw${i}" dir="${dir}" maxlength="300" value="${esc(g.why[i] || '')}"
               placeholder="${tr('لماذا؟ يراه الطالب بعد التسليم (اختياري)', 'Why? Students see it after submitting (optional)')}"
               aria-label="${tr('لماذا الخيار', 'Why choice')} ${L[i]}"${dis}>
      </div>`).join('')}
    </fieldset>
    <p class="rk-gq-tip">${tr('أقوى الخيارات الخاطئة تفصيلةٌ صحيحة وردت في المقطع، لكنها ليست الفكرة العامة.',
      'The strongest wrong choice is a true detail from the clip that isn’t the main idea.')}</p>
  </section>`;
};

/* السؤالُ كما في الإطار الآن ⇒ { q, choices, key, why } — و`null` إن لم يكن في الشاشة إطار */
function readGist(){
  if(!document.getElementById('rkGq')) return null;
  const v = id => (document.getElementById(id)?.value || '').trim();
  const k = document.querySelector('#rkGq input[name="gk"]:checked');
  return { q: v('gq'), choices: [0, 1, 2, 3].map(i => v('gc' + i)), key: k ? +k.value : null,
           why: [0, 1, 2, 3].map(i => v('gw' + i)) };
}
const gistEmpty = g => !g || (!g.q && g.choices.every(c => !c) && g.key == null && g.why.every(w => !w));
/* أوّلُ ما ينقص السؤالَ، أو null — بألفاظ `gist_problem` */
function gistError(g){
  if(gistEmpty(g)) return null;
  if(!g.q) return tr('السؤال فارغ', 'the question is empty');
  const i = g.choices.findIndex(c => !c);
  if(i >= 0) return tr(`الخيار ${i + 1} فارغ`, `choice ${i + 1} is empty`);
  const low = g.choices.map(c => c.toLowerCase());
  const d = low.findIndex((c, j) => low.indexOf(c) !== j);
  if(d >= 0) return tr(`الخيار ${d + 1} مكرر`, `choice ${d + 1} is repeated`);
  if(g.key == null) return tr('لم تُحدَّد الإجابة الصحيحة', 'no correct answer is marked');
  return null;
}
const gistKey = g => JSON.stringify(gistEmpty(g) ? null : g);

/* اللغةُ تتبدّل ⇒ اتّجاهُ الحقول وحروفُ الخيارات ومثالُ السؤال معها، بلا إعادة رسم (فلا يضيع ما كُتب) */
function gistLang(lang){
  const box = document.getElementById('rkGq');
  if(!box) return;
  const L = GL[lang] || GL.ar, dir = lang === 'en' ? 'ltr' : 'rtl';
  /* والصفُّ كلُّه باتّجاه لغته: حرفُ A في يسار خيارٍ إنجليزيّ كما سيراه الطالب، لا في يمينه */
  box.querySelectorAll('#gq, .rk-gq-o, .rk-gq-c, .rk-gq-w').forEach(el => el.dir = dir);
  box.querySelectorAll('.rk-gq-l').forEach((el, i) => el.textContent = L[i]);
  box.querySelectorAll('.rk-gq-c').forEach((el, i) => el.setAttribute('aria-label', tr('الخيار ', 'Choice ') + L[i]));
  box.querySelector('#gq').placeholder = GQ_PH[lang] || GQ_PH.ar;
}

function fillGist(g){
  const box = document.getElementById('rkGq');
  if(!box || !g) return;
  const set = (id, v) => { const el = document.getElementById(id); if(el) el.value = v || ''; };
  set('gq', g.q);
  [0, 1, 2, 3].forEach(i => { set('gc' + i, g.choices?.[i]); set('gw' + i, g.why?.[i]); });
  box.querySelectorAll('input[name="gk"]').forEach(r => r.checked = +r.value === g.key);
  markKey();
}
/* الصحيحةُ صفُّها بلونها — والوسمُ «الصحيحة» بجوار زرّها هو الحامل لا اللون */
function markKey(){
  document.querySelectorAll('#rkGq .rk-gq-o').forEach((o, i) =>
    o.classList.toggle('on', !!o.querySelector('input[name="gk"]')?.checked));
}

/* 🆕 b362 · دورُ الاختبار الجديد — سؤالٌ في النموذج لا نوعٌ في المنتقي: النوعُ «ما شكلُه؟» والدورُ «ما وظيفتُه في الدرس؟».
   · **للدرس اختبارٌ مطلوبٌ واحد:** `import_quiz` تعرفه بأنّه المعتمد، فثانٍ يلتبس به. فإن وُجد أُقفل الخيارُ وقيل لماذا.
   · **ومن لا يشرف لا يُسأل:** المطلوبُ يردّه `save_item` عنه، فلا يُعرض عليه خيارٌ يُردّ.
   ⚠️ والدورُ ثابتٌ بعد الإضافة كالنوع: `save_item` لا تنقل بنداً بين المعتمد والإضافيّ — ويُقال ذلك في النموذج. */
const hasRequired = items => (items || []).some(i => i.official && i.kind === 'quiz');
const roleHtml = (role, taken) => `<fieldset class="rk-role">
    <legend class="fl">${tr('استعمال الاختبار في الدرس', 'How will students use it?')}
      <span class="rk-opt">${tr('(ثابت بعد الإضافة)', '(can’t change after you add it)')}</span></legend>
    ${[['req', tr('اختبار مطلوب', 'Required quiz'),
          taken ? tr('لهذا الدرس اختبار مطلوب، وأسئلته تُحرَّر من صفحة الدرس.', 'This lesson already has one. Edit its questions from the lesson page.')
                : tr('اجتيازه شرط لإتمام الدرس.', 'Students need to pass it to finish the lesson.')],
       ['extra', roleName(false), tr('اختياري لمزيد من التمرّن، ولا يمنع الانتقال.', 'Optional, for more training. It never holds students back.')]]
      .map(([v, t, say]) => `<label class="rk-ro${role === v ? ' on' : ''}${v === 'req' && taken ? ' is-off' : ''}">
        <input type="radio" name="role" value="${v}"${role === v ? ' checked' : ''}${v === 'req' && taken ? ' disabled' : ''}>
        <span><b>${t}</b><small>${say}</small></span></label>`).join('')}
  </fieldset>`;

function form(item, official, ro, start = null){
  const isNew = !item;
  const taken = hasRequired(D.items);
  let role = !D.curate || taken || start === 'quiz' ? 'extra' : 'req';   // «إضافة تدريب إضافي» تفتحه على دوره
  let k = kind(item?.kind || start || 'pdf');   // 🆕 b361 · `start` نمطٌ يُختار سلفاً («إضافة اختبار اختياري»)
  const dis = ro ? ' disabled' : '';     // الحقول تُقرأ ولا تُكتب
  /* 🆕 b231 · وما كُتب يبقى حين يتبدّل النمط: كان التبديلُ يرسم النموذجَ من جديد فارغاً، فيضيع عنوانٌ كُتب قبل اختيار
     النمط — والإطارُ المنفصل يدعو إلى الاختيار بعد الكتابة كما يدعو إليه قبلها. ويُحفظ كلُّ حقلٍ رُئي ولو غاب عن النمط
     الجديد: نصٌّ كُتب ثمّ جُرّب «ملف للقراءة» يعود بالرجوع إلى «نصّ». */
  let keep = {};
  const grab = () => {
    for(const id of ['ti', 'ur', 'bo', 'de', 'du', 'rq', 'ln']){
      const el = document.getElementById(id);
      if(el) keep[id] = el.value;
    }
    const g = readGist();                     // 🆕 b234 · وسؤالُ الفكرة العامة كما كُتب
    if(g) keep.gist = g;
  };
  /* 🆕 b234 · السؤالُ المحفوظ كما قُرئ (`gistKey`) — فلا يُرسل الحفظُ نداءً لم يتغيّر فيه شيء. ومقطعٌ جديدٌ لا سؤالَ له */
  const gst = { saved: isNew ? gistKey(null) : undefined };
  const val = (id, saved) => keep[id] ?? saved;

  const draw = () => {
    const off = !isNew ? item.official : k.needs === 'quiz' ? role === 'req' : official;
    const kl = kLabel(k.label, k.needs, k.code) || k.code;
    /* 🆕 b362 · والاختبارُ المطلوب يُنشأ من هنا أيضاً، بالدالّة نفسِها (`createLessonQuiz`) — وكان النموذجُ لافتةً تردّ إلى بابه.
       يحمل اسمَ درسه كما من بابه الأوّل، فلا عنوانَ يُطلب ولا تفاصيل: سؤالُ الدور ثمّ الأسئلة */
    const need = k.needs === 'quiz' && off;
    /* 🆕 b271 · والمصدرُ الجديد يبدأ بلغة مادّته (409 · `authorLang`) — وكان يبدأ بالعربيّة في كلّ مادّة */
    const lang = val('ln', (item ? item.lang : authorLang(ctx.course?.subject_id)) === 'en' ? 'en' : 'ar');
    const req  = val('rq', item?.required ? '1' : '0');
    app.innerHTML = `
      <div class="crumb" id="bk">${tr('→ عودة إلى الدرس', '← Back to the lesson')}</div>
      ${isNew ? `<section class="rk-pick" aria-labelledby="rkPickH">
        <div class="rk-pick-top">
          <h2 class="rk-pick-h" id="rkPickH">${tr('نوع المصدر', 'Resource type')}</h2>
          <span class="rk-pick-say">${tr('يحدّد حقول النموذج، ولا يتغيّر بعد الإضافة', 'It sets the form’s fields and can’t change after you add it')}</span>
        </div>
        <div class="it-kinds">
          ${kinds().map(x => `<button type="button" class="it-k${x.code === k.code ? ' on' : ''}" data-k="${esc(x.code)}"
              aria-pressed="${x.code === k.code}">${kindIcon(x)}<span>${esc(kLabel(x.label, x.needs, x.code))}</span></button>`).join("")}
        </div>
      </section>` : ''}

      <div class="ed-form rk" data-kd="${esc(k.code)}">
        <div class="ed-side">
          <div class="ed-hint">${off
            ? tr('📦 <b>مصدر معتمد</b> — جزء من المنهج، ويمكن أن يكون شرط انتقال.',
                 '📦 <b>Official resource</b>. Part of the course, and it can be required to move on.')
            : tr('➕ <b>مصدر إضافي باسمك</b> — إثراء لا يحجب ولا يدخل البوّابة.',
                 '➕ <b>Extra resource in your name</b>. Enrichment that never blocks and doesn’t count toward moving on.')}</div>
          ${ro ? `<div class="warnbox">${EN ? `🔒 <b>Preview</b>. ${off ? 'The review team edits this resource'
            : 'A colleague wrote this resource'}, so you can read it here but not save it.`
            : `🔒 <b>معاينة</b> — هذا المصدر ${off ? 'يعدّله فريق الإشراف' : 'من تأليف زميلٍ لك'}، فيُقرأ هنا ولا يُحفظ.`}</div>` : ''}
          ${guideOf(k, isNew, ro)}
        </div>

        <div class="rk-main">
        <div class="card rk-card">
          <div class="rk-head">
            <span class="rk-ico">${kindIcon(k)}</span>
            <div class="rk-hd">
              <h2 class="rk-name">${esc(kl)}</h2>
              <p class="rk-say">${esc(sayOf(k))}</p>
            </div>
            ${isNew ? '' : `<span class="chip rk-fix">${tr('النوع ثابت بعد الإضافة', 'Type is fixed after adding')}</span>`}
          </div>

          <section class="rk-sec" aria-labelledby="rkSec1">
            <h3 class="rk-sec-h" id="rkSec1">${tr('المحتوى', 'Content')}</h3>
            ${isNew && k.needs === 'quiz' && D.curate ? roleHtml(role, taken) : ''}
            ${need ? '' : `<label class="fl" for="ti">${tr('العنوان', 'Title')} *</label>
            <input type="text" id="ti" dir="auto" value="${esc(val('ti', item?.title || ''))}"${dis}
                   placeholder="${EN ? `e.g. ${esc(k.needs === 'quiz' ? roleName(false) : kl)}: Taking Pride in Egypt`
                                     : `مثال: ${esc(k.needs === 'quiz' ? roleName(false) : kl)} — الغلاف المائي`}">`}

            ${k.needs === 'url' ? `
              <label class="fl" for="ur">${esc(fieldOf(k))} *</label>
              <input type="text" id="ur" dir="ltr" value="${esc(val('ur', item?.url || ''))}"${dis}
                     placeholder="${esc(phOf(k))}">` : ''}
            ${k.needs === 'body' ? `
              <label class="fl" for="bo">${tr('النصّ', 'Text')} *</label>
              <div class="rk-body">
                <textarea id="bo" dir="auto"${dis}>${esc(val('bo', item?.body || ''))}</textarea>
              </div>` : ''}
            ${k.needs === 'quiz' ? `<p class="rk-role-say">${need
              ? tr('يحمل اسم الدرس، وتُفتح شاشة أسئلته بعد إنشائه.', 'It takes the lesson’s name, and its questions screen opens next.')
              : tr('نتائجه تُسجَّل في سجلّ الطالب، وتُفتح شاشة أسئلته بعد إنشائه.', 'Results go to the student’s record, and its questions screen opens next.')}</p>` : ''}
          </section>

          ${need ? '' : `<section class="rk-sec" aria-labelledby="rkSec2">
            <h3 class="rk-sec-h" id="rkSec2">${tr('تفاصيل إضافية', 'More details')}</h3>
            <label class="fl" for="de">${tr('وصف موجز', 'Short description')} <span class="rk-opt">${tr('(اختياري)', '(optional)')}</span></label>
            <input type="text" id="de" dir="auto" value="${esc(val('de', item?.description || ''))}"${dis}>

            <div class="ed-3">
              <div>
                <label class="fl" for="du">${tr('المدّة (دقيقة)', 'Length (minutes)')}</label>
                <input type="text" id="du" inputmode="numeric" value="${esc(val('du', item?.duration ?? ''))}"${dis}>
              </div>
              ${off ? `<div>
                <label class="fl" for="rq">${tr('إلزامي', 'Required')}</label>
                <select id="rq"${dis}>
                  <option value="0" ${req === '1' ? '' : 'selected'}>${tr('اختياري', 'Optional')}</option>
                  <option value="1" ${req === '1' ? 'selected' : ''}>${tr('شرط لإتمام الدرس', 'Needed to finish the lesson')}</option>
                </select></div>` : ''}
              <div>
                <label class="fl" for="ln">${tr('اللغة', 'Language')}</label>
                <select id="ln"${dis}>
                  <option value="ar" ${lang !== 'en' ? 'selected' : ''}>${tr('العربية', 'Arabic')}</option>
                  <option value="en" ${lang === 'en' ? 'selected' : ''}>English</option>
                </select>
              </div>
            </div>
          </section>`}
        </div>
        ${/* 🆕 b234 · سؤالُ الفكرة العامة إطارُه بعد النموذج وقبل الحوار — وفي المعاينة مخفيٌّ حتى يُعرف أنّ للمقطع سؤالاً */''}
        ${k.code === 'audio' ? gistHtml(keep.gist || blankGist(), lang, dis, ro) : ''}
        ${/* 🆕 b232 · الحوارُ المولَّد إطارُه وحده تحت النموذج — يُملأ حين تُحمَّل لوحتُه (`attachLines`)، ومخفيٌّ حتى تُحمَّل
              فلا يومض إطارٌ فارغ */''}
        ${!ro && k.code === 'audio' ? '<section class="rk-gen" id="rkGen" hidden></section>' : ''}
        </div>
      </div>
      ${ro ? '' : `<div class="nav" style="margin-top:16px">
        <button class="btn primary" id="sv">${!isNew ? tr('حفظ', 'Save')
          : k.needs === 'quiz' ? tr('إنشاء وكتابة الأسئلة', 'Create and add questions') : tr('إضافة', 'Add')}</button>
      </div>`}`;

    document.getElementById("bk").onclick = () => render();
      // ctx.lesson لا S.lesson
    /* 🆕 b231 · زرُّ الرفع للصوت وحده — كان يُركَّب تحت كلّ رابط («رفع ملفّ صوتيّ» تحت «ملف للقراءة»)، ومفتاحُ صوتٍ في
       مصدرٍ غيرِ صوتيّ يُفتح للطالب تبويباً لا يُحمَّل (`siteUrl` لا تعرف `r2:`) */
    /* 🆕 b366 · `en` لا `label`: الزرُّ يتبدّل بعد الرفع («استبدال الملف») ومعه الإزالةُ والرسائل — والحقلُ مخفيٌّ ومعاينتُه مكانه (upload.js) */
    if(!ro && k.code === 'audio') attachUpload('ur', 'l' + (ctx.lesson?.id ?? ''), 'audio', { en: EN });
    /* 🆕 b165 · صورةٌ داخل نصّ «الكتاب» — تُرفع وتُدرَج سطراً حيث المؤشّر.
       وكلمةُ السطر بلغة النصّ (`image` للإنجليزي): سطرٌ عربيٌّ وسط نصٍّ لاتينيّ
       يقلب اتجاهَ الأسطر في مربّع المعلّم. */
    if(!ro) attachUpload('bo', 'l' + (ctx.lesson?.id ?? ''), 'image', {
      label: tr('⬆ إدراج صورة', '⬆ Insert picture'),
      insert: (key, f) => `[${kw(f, 'image', 'صورة')}: ${key} | ]`
    });
    if(!ro) attachVideo('bo');
    /* 🆕 b199 · سورُ الآيات تحت الأدوات كلّها — وعدٌ يُنتظر عند الحفظ والمعاينة (`attachAyat`) */
    const ayat = !ro && k.needs === 'body' ? attachAyat('bo', item) : null;
    attachPreview('bo', item, ayat);        // والمعاينةُ تُري ولا تُغيّر — فلمن يقرأ فقط أيضاً
    if(!ro) attachTidy('bo');
    /* 🆕 b203 · صوتُ النصّ تحت محدِّد السور (`attachVoice`) — لمن يحرّر، والحارسُ في الدالّة لا هنا */
    if(!ro && k.needs === 'body') attachVoice('bo', item, ayat);
    /* 🆕 b218 · سطورُ المقطع الصوتيّ تحت حقل رابطه (`attachLines` · 197) — لمن يحرّر، والحارسُ في القاعدة لا هنا */
    if(!ro && k.code === 'audio') attachLines('ur', item);
    /* 🆕 b234 · سؤالُ الفكرة العامة: الصحيحةُ تُعلَّم، واللغةُ تقلب الاتّجاه، والمحفوظُ يُقرأ مرّةً للمقطع القائم */
    if(k.code === 'audio'){
      app.querySelectorAll('#rkGq input[name="gk"]').forEach(r => r.onchange = markKey);
      const ln = document.getElementById('ln');
      if(ln) ln.addEventListener('change', () => gistLang(ln.value));
      if(item?.id && gst.saved === undefined){
        api.itemGist(item.id).then(({ data, error }) => {
          if(error || !data?.ok){ gst.saved = null; toast(tr('تعذّر جلب سؤال الفكرة العامة', 'Couldn’t load the main idea question')); return; }
          gst.saved = gistKey(data.gist);
          if(!document.getElementById('rkGq')) return;           // تبدّل النوعُ قبل الوصول
          if(data.gist && gistEmpty(readGist())) fillGist(data.gist);
          if(ro && data.gist) document.getElementById('rkGq').hidden = false;
        }, () => { gst.saved = null; });
      }
    }
    app.querySelectorAll("[data-k]").forEach(el => el.onclick = () => {
      if(!isNew || el.dataset.k === k.code) return;    // النمط لا يتغيّر بعد الإنشاء
      grab();
      k = kind(el.dataset.k); draw();
      app.querySelector(`[data-k="${CSS.escape(k.code)}"]`)?.focus();   // ولوحةُ المفاتيح تبقى على الزرّ الذي ضُغط
    });
    app.querySelectorAll('input[name="role"]').forEach(el => el.onchange = () => {
      grab(); role = el.value; draw();
      app.querySelector('input[name="role"]:checked')?.focus();         // والأسهمُ تتابع بين الدورين
    });
    const sv = document.getElementById("sv");
    if(sv && need) sv.onclick = () => addRequired(sv);
    else if(sv) sv.onclick = () => save(item, off, k, ayat, gst);
  };
  draw();
}

/* 🆕 b188 · قواعدُ كتابة النصّ — بجوار المربّع لا في دليلٍ يُفتح مرّةً في السنة: الحجّةُ
   تُكتب حيث يقع السؤال. مفتوحةٌ في النصّ الجديد ومطويّةٌ في القائم — **وفي الضيّق مطويّةٌ
   دائماً:** العمودُ يصعد فوق المربّع تحت ٩٠٠px (screens.css)، فبطاقةٌ مفتوحة تدفعه شاشةً كاملة.
   🔴 **وهي صدى `parse()` في book.js — تغيّر أحدهما ⇒ يُغيَّر الآخر.** كلُّ سطرٍ هنا حكمٌ
      من أحكامه: الفقرةُ ما فصله سطرٌ فارغ والسطرُ المفرد كسرٌ مقصود (الشعر والحوار) ·
      السطرُ الواحد القصير (ثماني كلمات فأقلّ) بلا علامة وقف يُقرأ عنواناً · الحروفُ A–H
      و«(١)» تحلّ محلّ الترقيم الآليّ · والعلامةُ لا تعبر السطر (`KEEP`). وكلُّها قِيست على
      المحرّك الحقيقيّ يوم كُتبت.
   🎯 **والتمييزُ قليلٌ ولكلّ علامةٍ معنى:** اللونُ من بطاقات الدرس وحدها (عائلةُ `accent`
      تقول «اضغط»، فلا يُلوَّن ما لا يُنقر) · والغامقُ للمصطلح · والخطُّ لكلمةٍ يُسأل عنها.
      **ولا يُغمَّق ما هو إجابة:** يصير السؤالُ بحثاً عن كلمةٍ لا فهماً، ويُسجَّل للطالب
      تشخيصٌ لا يخصّه أو يُخفى خللُه — وهو ما بُنيت المنصّةُ لتمنعه. */
const textRules = open => EN ? textRulesEn(open) : `<details class="ed-hint ed-rules"${open ? ' open' : ''}>
    <summary>قواعد كتابة النص</summary>
    <p>يظهر النص للطالب كتاباً منسَّقاً تلقائياً، فيكفي نص عادي بهذه القواعد:</p>
    <ul>
      <li><b>الفقرة</b> فكرة واحدة، وبين كل فقرتين سطر فارغ. والسطر المفرد يبقى سطراً، وهو للشعر والحوار.</li>
      <li><b>المنسوخ من PDF</b> تُدمج أسطره قبل الحفظ، وإلا ظهر للطالب مكسوراً.</li>
      <li><b>العنوان الفرعي</b> سطر قصير بلا علامة وقف، أو بين <code>**</code> و<code>**</code>. فالفقرة القصيرة تُختم بعلامة وقف. وعنوان النص على الغلاف فلا يُكرَّر.</li>
      <li><b>الترقيم</b> آلي في الهامش، ويحلّ محلّه حرف (A · B · C) أو رقم «(١)» في أول كل فقرة.</li>
    </ul>
    <p class="ed-rules-h">التمييز قليل، ولكل علامة معنى</p>
    <ul>
      <li><code>**غامق**</code> للمصطلح الذي يعرّفه النص، من واحد إلى ثلاثة.</li>
      <li><code>__خط تحتها__</code> للكلمة التي يسأل عنها سؤال.</li>
      <li><b>اللون</b> لا يُكتب: مفردات بطاقات الدرس تتلوّن وحدها، وتُفتح بنقرة.</li>
      <li><b>ولا يُغمَّق ما هو إجابة:</b> يصير السؤال بحثاً عن كلمة لا فهماً، ويفسد التشخيص.</li>
    </ul>
    <p>والعلامة تُفتح وتُغلق في السطر نفسه. ويُشكَّل في العربية ما يُلبِس وحده.</p>
  </details>`;

/* 🆕 b300 · والقواعدُ نفسُها بالإنجليزيّة لموادّ الإنجليزيّة — حكماً بحكم، فتغيّرُ أحدهما يُغيّر الآخر (وكلاهما صدى `parse()`) */
const textRulesEn = open => `<details class="ed-hint ed-rules"${open ? ' open' : ''}>
    <summary>How to write the text</summary>
    <p>Students see the text as a book that is laid out for them, so plain text that follows these rules is enough:</p>
    <ul>
      <li><b>A paragraph</b> is one idea, with an empty line between paragraphs. A single line stays a line, for poems and dialogue.</li>
      <li><b>Text copied from a PDF</b> needs its lines joined before you save, or students see it broken.</li>
      <li><b>A subheading</b> is a short line with no end punctuation, or text between <code>**</code> and <code>**</code>. So end a short paragraph with punctuation. The text’s title is on the cover, so don’t repeat it.</li>
      <li><b>Numbering</b> is added in the margin. A letter (A · B · C) or a number “(1)” at the start of each paragraph replaces it.</li>
    </ul>
    <p class="ed-rules-h">Use marks sparingly, and give each one a meaning</p>
    <ul>
      <li><code>**bold**</code> for a term the text defines, one to three of them.</li>
      <li><code>__underline__</code> for a word a question asks about.</li>
      <li><b>Colour</b> isn’t typed: words from the lesson’s cards are coloured by themselves and open with a tap.</li>
      <li><b>Don’t bold an answer:</b> the question turns into a hunt for a word instead of understanding, and the diagnosis goes wrong.</li>
    </ul>
    <p>Open and close each mark on the same line.</p>
  </details>`;

/* كلمةُ سطر الوسيط بلغة النصّ (`image`/`video` للإنجليزي): سطرٌ عربيٌّ وسط نصٍّ
   لاتينيّ يقلب اتجاهَ الأسطر في مربّع المعلّم. */
/* 🆕 b170 · ومربّعُ النصّ نفسُه `dir="auto"`: كان النصُّ الإنجليزيّ يُعرض فيه من اليمين،
   فتقفز علامةُ الوقف إلى أوّل السطر ويبدو سطرُ الوسيط مكسوراً («[?video: …»). */
function kw(f, en, ar){
  const t = f.value, a = (t.match(/[\u0600-\u06FF]/g) || []).length,
        l = (t.match(/[A-Za-z]/g) || []).length;
  return l > a ? en : ar;
}

/* 🆕 b170 · «إدراج فيديو» — لا رفعَ هنا: المقطعُ رابطٌ (YouTube · Drive)، ورفعُ ملفّات
   الفيديو إلى R2 قرارٌ لم يُتّخذ (حجمٌ وكلفةٌ ودالّةٌ طرفيّة لا تعرف الفيديو). ⇒ حقلٌ
   يُلصق فيه الرابط **ويُفحص لحظةَ الإدراج بحارس الطالب نفسِه (videoOf)** — فلا يُكتشف
   رابطٌ معطوبٌ يومَ القراءة. والمؤشّرُ يُحفظ قبل أن ينتقل التركيزُ إلى الحقل، فيُدرَج
   السطرُ حيث كان المعلّم. وزرُّه بجوار زرّ الصورة لا تحته في سطرٍ بعيد. */
function attachVideo(id){
  const inp = document.getElementById(id);
  if(!inp || inp.dataset.vid) return;
  inp.dataset.vid = "1";
  const wrap = document.createElement("div");
  wrap.className = "mf";
  wrap.innerHTML = `<button type="button" class="mf-up">${tr('إدراج فيديو', 'Insert video')}</button>
    <span class="mf-row" hidden><input type="url" dir="ltr" class="mf-url" placeholder="https://youtu.be/…"
      aria-label="${tr('رابط المقطع', 'Video link')}"><button type="button" class="mf-up">${tr('إدراج', 'Insert')}</button></span>
    <span class="mf-note"></span>`;
  const near = inp.nextElementSibling?.classList.contains("mf") ? inp.nextElementSibling : inp;
  near.insertAdjacentElement("afterend", wrap);

  const [open, ok] = wrap.querySelectorAll("button");
  const row = wrap.querySelector(".mf-row"), url = wrap.querySelector(".mf-url");
  const note = wrap.querySelector(".mf-note");
  const say = (t, bad) => { note.textContent = plainErr(t); note.className = "mf-note" + (bad ? " bad" : ""); };
  let sel = null;

  open.onclick = () => {
    sel = [inp.selectionStart, inp.selectionEnd];
    row.hidden = false; url.value = "";
    say(tr("يُلصق رابطُ المقطع من YouTube أو Google Drive", "Paste the video link from YouTube or Google Drive"));
    url.focus();
  };
  const go = () => {
    const v = url.value.trim();
    /* «|» و«]» يكسران السطر — ولا يحملهما رابطُ مقطعٍ صحيح */
    if(/[|\]\s]/.test(v) || !videoOf(v)) return say(tr(`رابطٌ لا يُشغَّل — المقبول: ${VIDEO_HOSTS}`, `This link won’t play. Accepted: ${VIDEO_HOSTS}`), true);
    if(sel) inp.setSelectionRange(sel[0], sel[1]);
    insertLine(inp, `[${kw(inp, 'video', 'فيديو')}: ${v} | ]`);
    inp.dispatchEvent(new Event("input",  { bubbles: true }));
    inp.dispatchEvent(new Event("change", { bubbles: true }));
    row.hidden = true;
    say(tr("أُدرج المقطع ✔ — ويُكتب تعليقُه قبل «]»، ثمّ الحفظ", "Video inserted ✔. Write its caption before “]”, then save"));
  };
  ok.onclick = go;
  url.onkeydown = e => {
    if(e.key === "Enter"){ e.preventDefault(); go(); }
    else if(e.key === "Escape"){ row.hidden = true; say(""); inp.focus(); }
  };
}

/* آخرُ صفٍّ من أدوات المربّع (`.mf`) — ليُلحَق الجديدُ بعدها بترتيب إضافته */
const lastTool = inp => {
  let n = inp;
  while(n.nextElementSibling?.classList.contains("mf")) n = n.nextElementSibling;
  return n;
};

/* 🆕 b189 · معاينةُ النصّ كما يراه الطالب — الكتابُ الحقيقيّ بمظهر الطالب نفسِه (`bookLook`
   و`bookEnd` في student.js)، من المربّع كما هو الآن قبل الحفظ: فيرى المعلّمُ التقسيمَ
   والترقيمَ والكلماتِ الملوّنة ويصلح قبل أن يراها طالب.
   📐 **شاشةٌ كاملة لا نافذةٌ صغيرة:** الكتابُ يقيس الشاشةَ ليملأها (`layout` في book.js)،
      ونافذةٌ صغيرة تُريه أصغرَ ممّا يراه الطالب. **ويحسب موضعَه بـ`scrollY`** ⇒ تُرفع الصفحةُ
      إلى أوّلها وتُقفل تحت المعاينة، وتعود عند الإغلاق حيث كانت.
   🔑 والجنسُ محايد (`g = null`): المعلّمُ يرى الخانةَ الرابعة من `G()`، والطالبُ يرى صيغتَه.
   ⚠️ وما يخصّ الطالبَ لا يُعاين: موضعُ القراءة والإتمامُ والقراءةُ الجهريّة وفتحُ الاختبار. */
function attachPreview(id, item, ayat){
  const inp = document.getElementById(id);
  if(!inp || inp.dataset.pv) return;
  inp.dataset.pv = "1";
  const row = document.createElement("div");
  row.className = "mf";
  row.innerHTML = `<button type="button" class="mf-up">${tr('معاينة كما يراها الطالب', 'Preview as students see it')}</button>`;
  lastTool(inp).insertAdjacentElement("afterend", row);
  const btn = row.querySelector("button");
  btn.onclick = () => openPreview(inp, btn, item, ayat);
}

async function openPreview(inp, btn, item, ayat){
  const v = id => (document.getElementById(id)?.value || '').trim();
  const body = inp.value.trim();
  if(!body){ toast(tr("لا نص للمعاينة بعد", "There’s no text to preview yet")); return; }
  const ay = ayat && await ayat;
  return previewText({
    course: ctx.course, lesson: ctx.lesson, btn, body,
    title: v("ti") || ctx.lesson.title, subtitle: v("de"), lang: v("ln") || 'ar',
    quiz: (D.items || []).some(x => x.kind === 'quiz' && x.quiz_id),
    /* 🆕 b198 · وسورُ الآيات — فيسمع المعلّمُ التلاوةَ قبل الطالب.
       🆕 b199 · المختارةُ الآن في المحدِّد لا المحفوظة (`result`): ما سيسمعه الطالبُ لو حُفظ النصُّ الآن، فاختيارٌ
       ناقصٌ يُعاين صامتاً كما سيُحفظ. ولمن يقرأ فقط (لا محدِّد) المحفوظةُ، وكتلةٌ لا يطابق مداها ما حُفظ تصمت */
    quranRefs: ay ? ay.result().refs : item?.quran_refs || null,
    /* 🆕 b203 · والصوتُ المولَّد **المعتمدُ وحده** — ما يسمعه الطالب لا أكثر (خطّةُ الخطوة ٦ · أقرّها المالك)، وما لم
       يُعتمد يُسمع في لوحة الصوت. والجملةُ التي عُدّلت في المربّع ولم تُحفظ تصمت: صوتُها لنصّها المحفوظ */
    voices: item?.id ? await api.approvedVoices(item.id).then(r => r.data || null, () => null) : null,
    from: 'من المربّع قبل الحفظ، ولا تحفظ شيئاً'
  });
}

/* 🆕 b199 · سورُ الآيات — محدِّدٌ لا محرِّر (`select_ayat.js`): يسأل عن سورة كلّ كتلة ﴿…﴾ ولا يمسّ النصّ.
   يُحمَّل للنصّ وحده، ومعه book.js (وقد طلبه منظّفُ اللصق قبله)، ويوضع بعد الأدوات كلّها ومنظّفِ اللصق:
   الوعدُ يُحلّ بعد أن رُسمت. **وإن تعذّر تحميلُه فالوعدُ null** — فلا يمسّ الحفظُ السورَ المحفوظة. */
function attachAyat(id, item){
  const inp = document.getElementById(id);
  return import('./select_ayat.js').then(m => {
    const ay = m.selectAyat(inp, { saved: item?.quran_refs || null,
      names: [document.getElementById("ti"), document.getElementById("de")] });
    const near = lastTool(inp), tp = near.nextElementSibling;
    (tp?.classList.contains("tp") ? tp : near).insertAdjacentElement("afterend", ay.el);
    return ay;
  }, e => { console.error(e); return null; });
}

/* 🆕 b203 · صوتُ النصّ (`voice_panel.js` · الخطوة ٦ من ستّ): يولّد صوتَ كلّ جملةٍ ويُسمعه ويعتمده. ويُحمَّل للنصّ وحده
   بعد محدِّد السور — يُنتظر وعدُه ليوضع تحته، وإلّا فبعد الأدوات ومنظّفِ اللصق كما يوضع المحدِّد. **وتعذُّرُ تحميله لا
   يمسّ النصَّ ولا حفظَه:** اللوحةُ لا تكتب في المربّع، والصوتُ في جدوله (189). */
function attachVoice(id, item, ayat){
  const inp = document.getElementById(id);
  Promise.resolve(ayat).then(ay => import('./voice_panel.js').then(m => {
    if(!inp.isConnected) return;                       // غادر المعلّمُ قبل التحميل
    const vp = m.voicePanel(inp, { item, title: document.getElementById("ti"), lang: document.getElementById("ln") });
    let near = ay?.el?.isConnected ? ay.el : lastTool(inp);
    if(near === lastTool(inp) && near.nextElementSibling?.classList.contains("tp")) near = near.nextElementSibling;
    near.insertAdjacentElement("afterend", vp.el);
  })).catch(e => console.error(e));
}

/* 🆕 b218 · سطورُ المقطع الصوتيّ (`lines_panel.js` · مختبر الصوتيّات، الخطوة ١): تحت حقل الرابط وزرِّ رفعه، كما توضع لوحةُ
   صوت النصّ تحت مربّعه. **وتعذُّرُ تحميلها لا يمسّ المقطعَ ولا حفظَه:** اللوحةُ لا تكتب في الحقل، والسطورُ في جدولها (197). */
function attachLines(id, item){
  const inp = document.getElementById(id);
  /* 🆕 b219 · ومعها «حوار يُولَّد» (`dialogue_panel.js` · 199): يُبنى في الدرس ولو لم يُحفظ المصدرُ بعد — والتجميعُ يملأ هذا الحقل */
  Promise.all([import('./lines_panel.js'), import('./dialogue_panel.js')]).then(([m, dm]) => {
    if(!inp?.isConnected) return;                    // غادر المعلّمُ قبل التحميل
    const lp = m.linesPanel({ field: inp, item });
    const dp = dm.dialoguePanel({ field: inp, item, lesson: ctx.lesson?.id });
    const up = inp.nextElementSibling?.classList.contains('mf') ? inp.nextElementSibling : inp;
    up.insertAdjacentElement('afterend', lp.el);
    /* 🆕 b232 · والحوارُ إطارٌ وحده تحت النموذج (`#rkGen`) — طلبُ المالك بلقطة: «من الأفضل فصل الجزء الخاص بتوليد الصوت في
       إطار منفصل». فهو أداةٌ تصنع الملفّ كلَّه (مشهدٌ ومتحدّثون وسطور)، لا حقلٌ من حقول المصدر — وكان صندوقاً ثانياً بهيئة
       «سطور المقطع» وسط «المحتوى». وما زال يملأ حقلَ الملفّ نفسَه، و«سطور المقطع» في موضعها: تتبع الملفَّ أيّاً كان مصدرُه */
    const gen = document.getElementById('rkGen');
    if(gen){ gen.append(dp.el); gen.hidden = false; }
    else lp.el.insertAdjacentElement('afterend', dp.el);
  }).catch(e => console.error(e));
}

/* 🆕 b191 · والكتابُ نفسُه يخدم شاشةَ الاستيراد (معاينةُ كلّ نصٍّ في خطّة «نصوص القراءة») —
   فصُدِّر ولم يُنسخ: معاينتان تبني كلٌّ منهما كتابَها بيدها تفترقان يوماً بصمت (حجّةُ `bookLook`).
   والفرقُ بين الموضعين في المُدخَلات وحدها: من أين النصّ (`from`) وأيُّ درس.
   ⚠️ والدرسُ قد يغيب (`lesson = null`): فالمعاينةُ بلا كلماتٍ ملوّنة، ولا تتعطّل. */
export async function previewText({ course, lesson, title, subtitle = '', body, lang = 'ar',
                                    quiz = false, quranRefs = null, voices = null, btn, from }){
  btn.disabled = true;
  const [{ createBook }, cardsRes, tags] = await Promise.all([
    import('./book.js'),
    /* مُنشئُ Supabase يملك `then` وحدها (علّةُ b156) ⇒ `.then(نجاح، فشل)` لا `.catch` */
    lesson?.id ? api.lessonCards(lesson.id).then(r => r, e => ({ error: e })) : { data: [] },
    courseTags(course).catch(() => [])
  ]);
  btn.disabled = false;
  if(!lesson?.id) toast("لم يتحدّد الدرس، فالمعاينة بلا كلمات ملوّنة");
  else if(cardsRes.error) toast("تعذّر جلب بطاقات الدرس، فالمعاينة بلا كلمات ملوّنة");

  const y = scrollY;
  scrollTo(0, 0);
  document.documentElement.classList.add("pv-lock");
  const box = document.createElement("div");
  box.className = "bkpv";
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-modal", "true");
  box.setAttribute("aria-label", "معاينة النص كما يراه الطالب");
  box.innerHTML = `<div class="bkpv-in">
      <div class="bkpv-head">
        <b>معاينة كما يراها الطالب</b>
        <span>${esc(from)}</span>
        <button type="button" class="bkpv-x" aria-label="إغلاق المعاينة">×</button>
      </div>
      <div class="bkpv-book"><div class="status">جار التحميل…</div></div>
    </div>`;
  document.body.append(box);

  let ctl = null;
  /* Escape في طور الالتقاط: نافذةُ الكلمة والصورةُ المكبَّرة يُغلقهما الكتابُ أوّلاً، ولا تُغلَق
     المعاينةُ معهما بالضغطة نفسِها */
  const onEsc = e => {
    if(e.key !== 'Escape' || box.querySelector('.bk-pop, .bk-zoom')) return;
    e.preventDefault(); close();
  };
  const close = () => {
    ctl?.destroy();
    box.remove();
    document.removeEventListener("keydown", onEsc, true);
    document.documentElement.classList.remove("pv-lock");
    scrollTo(0, y);
    btn.focus();
  };
  box.querySelector(".bkpv-x").onclick = close;
  document.addEventListener("keydown", onEsc, true);
  box.querySelector(".bkpv-x").focus();

  try {
    ctl = await createBook(box.querySelector(".bkpv-book"), {
      ...bookLook({ cards: cardsRes.data, g: null, subject: tags[0], lesson, title, quranRefs, voices, preview: true }),
      title, subtitle, body, lang,
      /* 🆕 b250 · والمعاينةُ تُري زرَّ المكتبة كما يراه الطالب — والجنسُ من `author_tree` (218) */
      endHtml: () => bookEnd(null, quiz, (S.tree?.subjects || [])
        .find(s => String(s.id) === String(course?.subject_id))?.family === 'reading'),
      onAction: (act, book) => {
        if(act === 'again') return book.restart();
        if(act === 'back') return close();
        if(act === 'quiz') toast("وهنا يُفتح للطالب اختبار الدرس");
      }
    });
    if(!box.isConnected) ctl.destroy();    // أُغلقت المعاينةُ قبل أن يكتمل الكتاب
  } catch(e){
    console.error(e);
    const h = box.querySelector(".bkpv-book");
    if(h) h.innerHTML = errBox(e, 'المعاينة');
  }
}

/* 🆕 b189 · منظّفُ اللصق — **يقترح ولا يفرض** (الحكمُ وعلّتُه عند `tidyPaste` في book.js).
   يُلصق النصُّ كما هو أوّلاً، ثمّ يُقاس **ما لُصق وحده** لا المربّعُ كلُّه: فلا يمسّ ما كتبه
   المعلّمُ قبله. والدمجُ بـ`insertText` فيبقى «تراجع» المتصفّح (Ctrl+Z) ومعه زرٌّ صريح.
   🎨 والاقتراحُ من عائلة `warn` — «انتبه»: نصٌّ سيظهر للطالب مكسوراً. وبعد الدمج محايد:
      خبرٌ لا تنبيه. */
function attachTidy(id){
  const inp = document.getElementById(id);
  if(!inp || inp.dataset.tidy) return;
  inp.dataset.tidy = "1";
  const bar = document.createElement("div");
  bar.className = "tp";
  bar.hidden = true;
  bar.setAttribute("role", "status");
  lastTool(inp).insertAdjacentElement("afterend", bar);
  const mod = import('./book.js');                   // يُحمَّل قبل أوّل لصق

  const hide = () => { bar.hidden = true; bar.innerHTML = ""; };
  const put = (a, b, text) => {
    inp.focus();
    inp.setSelectionRange(a, b);
    if(!document.execCommand?.("insertText", false, text)){
      inp.setRangeText(text, a, b, "end");
      inp.dispatchEvent(new Event("input", { bubbles: true }));
    }
  };

  inp.addEventListener("paste", e => {
    const t = (e.clipboardData?.getData("text/plain") || "").replace(/\r\n?/g, "\n");
    hide();
    if(!t.includes("\n")) return;
    const s = inp.selectionStart;
    setTimeout(async () => {
      const r = (await mod).tidyPaste(t);
      if(r && inp.value.slice(s, s + t.length) === t) offer(r, s, t);
    });
  });

  function offer(r, s, t){
    const wrap = r.mode === 'wrap';
    bar.className = "tp";
    bar.hidden = false;
    bar.innerHTML = `<span>${wrap
        ? tr('يبدو النص منسوخاً من PDF: أسطره مكسورة داخل الفقرات، فيظهر للطالب مكسوراً.',
             'This text looks copied from a PDF. Its lines break inside paragraphs, so students would see it broken.')
        : tr('الفقرات مفصولة بسطر واحد، فيقرؤها الكتاب فقرة واحدة طويلة.',
             'Paragraphs are split by a single line break, so the book reads them as one long paragraph.')}</span>
      <button type="button" class="mf-up" data-t="go">${wrap ? tr('دمج الأسطر', 'Join the lines') : tr('فصل الفقرات', 'Split the paragraphs')}</button>
      <button type="button" class="mf-up" data-t="no">${tr('إبقاء النص كما هو', 'Keep the text as it is')}</button>`;
    bar.querySelector('[data-t="no"]').onclick = hide;
    bar.querySelector('[data-t="go"]').onclick = () => {
      if(inp.value.slice(s, s + t.length) !== t){
        bar.querySelector("span").textContent = tr("تغيّر النص بعد اللصق، فبقي كما هو.", "The text changed after pasting, so it stayed as it was.");
        return;
      }
      put(s, s + t.length, r.text);
      bar.className = "tp done";
      bar.innerHTML = EN ? `<span>${wrap ? 'Lines joined into ' : 'Text split into '}${cnt(r.paras, [], ['paragraph', 'paragraphs'])}${
          r.dropped ? ', and what looked like page numbers was removed' : ''}. Preview shows the result before you save.</span>
        <button type="button" class="mf-up" data-t="undo">Undo</button>`
        : `<span>${wrap ? 'دُمجت الأسطر في ' : 'فُصل النص إلى '}${
          N(r.paras, 'فقرة', 'فقرتين', 'فقرات', 'فقرة')}${
          r.dropped ? '، وحُذف ما بدا رقم صفحة' : ''}. والمعاينة تُري النتيجة قبل الحفظ.</span>
        <button type="button" class="mf-up" data-t="undo">تراجع</button>`;
      bar.querySelector('[data-t="undo"]').onclick = () => {
        if(inp.value.slice(s, s + r.text.length) === r.text) put(s, s + r.text.length, t);
        hide();
      };
    };
  }
}

/* 🆕 b362 · الاختبارُ المطلوب من النموذج — بدالّة بابه الأوّل نفسِها، فلا نسختان لإنشائه.
   ⚠️ ويُسأل الدرسُ من جديد قبلها: نافذةٌ أخرى أو استيرادٌ قد أنشأ مطلوباً منذ فُتح النموذج، والقاعدةُ لا تردّ الثاني */
async function addRequired(btn){
  btn.disabled = true;
  const { data, error } = await api.lessonItems(ctx.lesson.id);
  if(error || !data?.ok){ toast(error?.message || data?.error); btn.disabled = false; return; }
  if(hasRequired(data.items)){
    toast(tr("لهذا الدرس اختبار مطلوب", "This lesson already has a required quiz"));
    return openItems(ctx.course, ctx.lesson);
  }
  return createLessonQuiz(ctx.course, ROW || ctx.lesson);
}

async function save(item, official, k, ayat, gst = {}){
  const v = id => (document.getElementById(id)?.value || '').trim();
  const ti = v("ti");
  if(!ti){ toast(tr("العنوان مطلوب", "The title is required")); return; }
  /* 🆕 b366 · والمقطعُ الصوتيّ لا رابطَ يُكتب فيه بعد اليوم — الحقلُ مخفيٌّ وزرُّ الرفع مكانه، فالرسالةُ تسمّي الزرّ */
  if(k.needs === 'url'  && !v("ur")){ toast(k.code === 'audio'
    ? tr('يُرفع الملف الصوتي أولاً', 'Upload the audio file first')
    : tr(k.label + " يحتاج رابطاً", `${fieldOf(k)} is required`)); return; }
  if(k.needs === 'body' && !v("bo")){ toast(tr(k.label + " يحتاج نصاً", "The text is required")); return; }
  /* 🆕 b234 · سؤالُ الفكرة العامة يُحكم قبل الحفظ كلِّه — فلا يُحفظ مقطعٌ وسؤالُه نصفُه */
  const gist = k.code === 'audio' ? readGist() : null;
  const gErr = gist && gistError(gist);
  if(gErr){ toast(tr("سؤال الفكرة العامة: ", "Main idea question: ") + gErr); document.getElementById('gq')?.focus(); return; }
  /* 🆕 b165 · صورةٌ مصدرُها غير مأذون تسقط عند الطالب صامتة (حارسُ srcOf) —
     فالإنذارُ هنا، للمعلّم قبل الحفظ، لا فجوةٌ يكتشفها طالبٌ في قراءته. */
  if(k.needs === 'body'){
    const { mediaLines } = await import('./book.js');
    const bad = mediaLines(v("bo")).find(m => m.kind === 'vid' ? !videoOf(m.src) : !srcOf(m.src));
    if(bad){
      toast(bad.kind === 'vid' ? tr(`رابط فيديو لا يُشغَّل: ${bad.src} — المقبول: ${VIDEO_HOSTS}`,
                                    `This video link won’t play: ${bad.src}. Accepted: ${VIDEO_HOSTS}`)
                               : tr(`مصدر صورة غير مسموح: ${bad.src} — المسموح: ${SAFE_HOSTS}`,
                                    `This picture source isn’t allowed: ${bad.src}. Allowed: ${SAFE_HOSTS}`));
      return;
    }
  }

  /* 🆕 تدريبٌ باسم المعلّم — خطوتان لا خطوة: الاختبار يُخلق أوّلاً
     (`save_quiz` · official=false ⇒ created_by = صاحبُه ⇒ يملك تحريره)،
     ثمّ يُدرَج مصدراً إضافياً يحمل مفتاحه. والمطلوبُ لا يمرّ من هنا (`addRequired` · b362).
     🔴 ولو أُدرج البندُ قبل أن يُخلق الاختبار لصار مصدراً بلا وجهة —
        فالترتيب شرطٌ لا تفصيل. */
  let quizId = item?.quiz_id ?? null;
  if(k.needs === 'quiz'){
    if(!quizId){
      const q = await api.saveQuiz({ course: ctx.course.id, title: ti, official: false });
      if(q.error){ toast(q.error.message); return; }
      if(!q.data.ok){ toast(q.data.error); return; }
      quizId = q.data.id;
    }
  }

  const req = official && document.getElementById("rq")?.value === '1';
  const { data, error } = await api.saveItem({
    id: item?.id ?? null, lesson: ctx.lesson.id, kind: k.code, title: ti,
    description: v("de") || null,
    url: k.needs === 'url' ? v("ur") : null,
    body: k.needs === 'body' ? v("bo") : null,
    quiz: quizId,
    position: item?.position ?? ((D.items || []).length + 1),
    duration: v("du") ? Number(v("du")) : null,
    lang: v("ln") || null,   // 🆕 b271 · والغائبُ لغةُ المادّة (409)
    official, isGraded: false, required: req,
    visibility: official ? 'class' : 'class' });

  if(error){ toast(error.message); return; }
  if(!data.ok){ toast(data.error); return; }

  /* 🆕 b199 · وسورُ الآيات بعد النصّ — دالّتُها لا وسيطٌ في `save_item` (188 ②)، والنصُّ محفوظٌ مهما جرى هنا */
  const ay = ayat && await ayat;
  const said = ay ? await saveAyat(item?.id ?? data.id, ay.result(), item?.quran_refs) : null;
  /* 🆕 b234 · وسؤالُ الفكرة العامة بعد المصدر — دالّتُه لا وسيطٌ في `save_item`، والمصدرُ محفوظٌ مهما جرى هنا.
     ⚠️ ولا يُرسل ما لم يتغيّر، **ولا يُمحى سؤالٌ لم يصل بعد**: إطارٌ فارغٌ قبل أن يُقرأ المحفوظ (`saved` لم يُعرف) لا يُرسل شيئاً */
  let gSaid = null;
  if(gist && gistKey(gist) !== gst.saved && !(gst.saved === undefined && gistEmpty(gist))){
    const r = await api.saveItemGist(item?.id ?? data.id, gistEmpty(gist) ? null : gist).then(x => x, e => ({ error: e }));
    const err = r.error ? r.error.message : r.data?.ok ? null : r.data?.error;
    if(err) gSaid = tr("حُفظ المقطع، وتعذّر حفظ سؤال الفكرة العامة: ", "Clip saved, but the main idea question couldn’t be saved: ") + err;
  }

  /* وتدريبٌ بلا أسئلة لا معنى له — فشاشةُ الأسئلة تُفتح في الحال،
     ولا يُترك المعلّم يبحث عن بابها في قائمةٍ رجع إليها. */
  if(k.needs === 'quiz' && !item){
    toast(tr("أُضيف التدريب — أضِف أسئلته الآن", "Practice added. Add its questions now"));
    openQuiz(ctx.course, { ...ctx.lesson, quiz_id: quizId, has_quiz: true });
    return;
  }
  toast(gSaid || said || (item ? tr("حُفظ المصدر", "Resource saved") : tr("أُضيف المصدر", "Resource added")));
  openItems(ctx.course, ctx.lesson);
}

/* 🆕 b199 · قواعدُ حفظ السور (خطّةُ الخطوة الثالثة · أقرّها المالك):
     لكلّ كتلةٍ سورةٌ تسعها ⇒ تُحفظ · نصٌّ بلا آيات ⇒ تُمسح القديمة · ناقصةٌ ⇒ تُمسح القديمةُ ويُقال إنّ الآياتِ صامتة.
   🔑 ومسحُ القديمة حين لا تتمّ الجديدة شرطٌ لا تنظيف: سورةٌ قديمةٌ تبقى فتصادف كتلةً جديدةً بأرقامها تُتلى من غير
      سورتها. ولا نداءَ إن لم يتغيّر شيء — والقاعدةُ تحفظ [] null، فهما سواء.
   ⇒ نصُّ الإشعار إن كان ما يُقال غيرَ «حُفظ»، وإلا null */
const refsKey = rs => JSON.stringify((rs || []).map(r => [r.surah, r.from, r.to]));
async function saveAyat(id, { refs, why }, old){
  if(refsKey(refs) !== refsKey(old)){
    const { data, error } = await api.saveItemQuran(id, refs);
    const err = error ? error.message : data?.ok ? null : data?.error;
    if(err) return "حُفظ النص، وتعذّر حفظ سور الآيات: " + err;
  }
  if(why === 'num')  return "حُفظ النص، وتبقى الآيات صامتة حتى تُصحَّح أرقامها";
  if(why === 'pick') return "حُفظ النص، وتبقى الآيات صامتة حتى تُختار سورها";
  return null;
}

async function remove(id){
  if(!confirm(tr("حذف هذا المصدر؟", "Delete this resource?"))) return;
  const { data, error } = await api.deleteItem(id);
  if(error){ toast(error.message); return; }
  if(!data.ok){ toast(data.error); return; }
  toast(tr("حُذف المصدر", "Resource deleted"));
  openItems(ctx.course, ctx.lesson);
}

/* الترتيب بسهمين — أبسط من السحب والإفلات وبلا مكتبة.
   🆕 b298 · والاختبارُ في محطّته لا بين المواد، فالسهمان يبدّلان مصدرين متجاورين **في المواد وحدها** ويُبقيان
   الاختبارَ في موضعه من الترتيب المحفوظ — لا يُدفَع إلى آخره صامتاً. */
async function move(id, dir){
  const off = D.items.filter(i => i.official);
  const slots = off.map((i, x) => i.kind === 'quiz' ? -1 : x).filter(x => x >= 0);
  const at = slots.findIndex(x => off[x].id === id), to = at + dir;
  if(at < 0 || to < 0 || to >= slots.length) return;
  [off[slots[at]], off[slots[to]]] = [off[slots[to]], off[slots[at]]];

  const { data, error } = await api.reorderItems(ctx.lesson.id, off.map(i => i.id));
  if(error){ toast(error.message); return; }
  if(!data.ok){ toast(data.error); return; }
  openItems(ctx.course, ctx.lesson);
}
