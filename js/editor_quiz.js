/* ══════════════════════════════════════════════════════════
   بيان — editor_quiz.js  ③  الأسئلة والتشخيص

   شريطُ أوامرَ بعرض الصفحة، وتحته عمودان: شريط الأسئلة │ التحرير.

   🔴 وكانت ثلاثة أعمدة (أسئلة │ تحرير │ جاهزية)، فكان الوسطُ — وهو
      موضع العمل كلِّه — يُخنق بين ٢٩٠ و٢٦٠ فلا يبقى له إلا ٥٦٠px
      داخل ١١٨٠. والعمود الثالث كان يعرض **حكماً لا يتغيّر إلا عند
      الحفظ**، فيدفع الكاتب عرضَه في كلّ حرفٍ يكتبه. ⇒ فُرّقت
      الجاهزية بحسب ما تفعله كلُّ قطعةٍ منها:
        · الأفعال (إعدادات · معاينة · نشر) ⇐ شريط الأوامر — فالفعل
          الواقع على الاختبار كلِّه لا يسكن عموداً بجانب سؤالٍ واحد.
        · العدّ بحسب النمط ⇐ رقائق في الشريط نفسه، وهي **فلاتر**
          تُصيب شريط الأسئلة كما كانت (setFilter).
        · العوائق ⇐ لافتةٌ بعرض الصفحة: ما يمنع النشر أحقُّ بالعرض
          من عمودٍ يقطّع سطرَه أربع كلمات.
      ⇒ صار للوسط ما يقارب ١١٠٠px، فيسع الخيارَ وكودَ تشخيصه في سطر.

   🔑 المبدأ الحاكم: المشتّت وتشخيصه فكرة واحدة ⇒ صفٌّ واحد.
      لا لوحة جانبية ولا نافذة منبثقة للأكواد — تكتب الخيار
      وأنت تفكّر لماذا سيقع فيه الطالب، فتختار الكود في اللحظة
      نفسها. ولو أُخفي في درج لصار واجباً إدارياً يُملأ آخر الوقت.
      ⚠️ ويُستثنى صندوق الاستيراد: من يكتب JSON خارج المنصّة لا يرى
         القائمة المنسدلة، فيخترع كوداً ثم يُفاجأ بالرفض. فالقائمة
         هناك ليست درجاً بل إرشادٌ عند نقطة القرار.

   🎨 والوسط يستعمل فئات شاشة الطالب نفسها (.qtext .opts .opt .key)
      فيرى المؤلّف ما سيراه الطالب — لا محاكاةً له. وأي تغيير في
      تنسيق الاختبار ينعكس هنا تلقائياً: مصدر واحد للشكل.

   🔒 b23 — تسمية المعرّفات بنطاقها.
      كان زرّ النشر id="pb" ومربّع نصّ الفقرة id="pb" أيضاً، وهما
      يسكنان الصفحة معاً (#ready و#main). و getElementById تُرجع
      **الأول في ترتيب المستند** — و#main يسبق #ready في الشبكة —
      فيُركَّب معالج النشر على مربّع النصّ. نائمٌ حتى b21، إذ صارت
      setFilter تنادي readiness. ⇒ بادئة rd* وبحثٌ مقيَّد بالصندوق.

   ⚖️ وحكمُ الخانة صار مصدراً واحداً: verdict() تخدم الشريط
      و variantBar و pairForm و compareVariant. وكانت مكتوبةً
      مرّتين ناقصتين، تمنحان ✅ لكل خانةٍ مقالية — لأن fp() تُرجع []
      فتصير المقارنة '' !== '' ⇒ false. **صدقٌ فارغ.**
   ══════════════════════════════════════════════════════════ */
import * as api from './api.js';
import { S } from './state.js';
import { app, head, toast, esc, fmt, AR, errBox, nav, setWide, scrollTop, L,
                  pgMedia, srcOf, SAFE_HOSTS, optLabel, dirOf, backText, N, icon,
         authorLang, plainErr } from './ui.js';
import { attachUpload } from './upload.js';
import { openCourse, openTools, toolBtn, cmdHead } from './editor.js';
import { openItems, backToLesson, backLabel } from './editor_items.js';
import { questionText, KIND_LABEL, kindLabel, paperIsEnglish,
         gapCount, orderingUnit } from './render_q.js';
import { wireMatching } from './match_dnd.js';
import { SKY, hudHTML, qCard as studentCard, sheetHTML, pillHTML, footHTML, clayHTML, wireSheet, spkT } from './quiz_page.js';   // 🆕 b288 · بطاقةُ الطالب بعينها في المعاينة
import { practiceLinkBox } from './practice_links.js';
import { canVoid, countedOld, voidDialog, answersN } from './question_void.js';   // 🆕 b342 · 459
import { splitSentences, expandKinds } from './sentences.js';   // 🆕 b244 · قاعدةُ التقسيم وصيغُ ق١٦ المختصرة
import { openBanks, openForm } from './editor_banks.js';
import { TRANSCRIPT } from './audio_lines.js';
import { MIC_ICON, mountAnswer } from './recorder.js';   // 🆕 b323 · أيقونةُ «شفهي» في قائمة «سؤال جديد» — جيرانُها رموزٌ أحاديّة اللون، والإيموجي يُرسم فيها باهتاً

let Z    = null;   // الاختبار المحمَّل
let cur  = 0;      // فهرس السؤال المعروض
let ctx  = null;   // { course, lesson } — و`bank` (المادّة) حين يُحرَّر بنكٌ (b196)
let dirty = false; // تغييرات غير محفوظة في السؤال الحالي
let pvOnly = false; // دخلنا للمعاينة وحدها — فلا بابَ منها إلى التحرير
let OB   = null;   // أهدافُ هذا الاختبار — تُحمَّل معه مرّةً (139)
let LK   = null;   // روابطُ البطاقات — { map, error } تُحمَّل مع الاختبار (158)
let CD   = null;   // قائمةُ بطاقات الدرس المفتوحة الآن — { qid, rows, lesson, err }
let BKT  = null;   // نصوصُ الكتاب في درس هذا الاختبار — { lesson, texts } للإدراج منها (b190)
let OLD  = null;   // إصداراتٌ متقاعدة ما زالت محسوبة — { rows, error } تصل بعد الرسم (b342)


/* ═══════════ الدخول ═══════════ */

export async function openQuiz(course, lesson){
  pvOnly = false;
  ctx = { course, lesson };
  nav('editor'); setWide(true);

  /* مساران: اختبارُ درسٍ (course, lesson) · ومحطّةُ أداة (station) بلا
     مقرَّرٍ ولا درس. والفرق في المدخل وحده — والمحرّر بعده واحد. */
  const st = course && course.station === true;
  /* 🔑 اسمُ الدرس مرّةً واحدة: كان في وصف الترويسة وفي شريط الأوامر
     معاً، فيأكل سطراً كاملاً من صدر الصفحة ليقول ما هو مقروءٌ تحته.
     ⚠️ والمحطّة لا درسَ لها، فاسمُها لا يظهر في زرّ الرجوع (وجهتُه
        فهرسُ الأدوات) — فيبقى في الترويسة وحدَها، ولا يُحذف معه. */
  head(st ? (course.title ? "محطّة قياس — " + course.title : "محطّة قياس")
          : "اختبار الدرس");
  app.innerHTML = `<div class="status">جار التحميل…</div>`;

  const qid = st ? course.id : lesson.quiz_id;
  if(!qid) return offerCreate();
  return load(qid);
}

/* 🆕 b196 · وبابٌ ثالث: بنكُ المادّة (185) — اختبارٌ بلا درسٍ ولا محطّة، يُحرَّر بالمحرّر نفسِه
   بلا تغيير (خانات · نصوص · تشخيص · أهداف · أقسام). والفرقُ في الشريط وحده: لا نشرَ ولا رابطَ
   تدرّب — والقاعدةُ تردّهما (`publish_quiz` · `create_practice_session`) — والرجوعُ إلى البنوك. */
export async function openBank(course, subject, bankId){
  pvOnly = false;
  ctx = { course, lesson: null, bank: subject };
  nav('editor'); setWide(true);
  head("بنك المادة");
  app.innerHTML = `<div class="status">جار التحميل…</div>`;
  return load(bankId);
}

/* التحميلُ واحدٌ للأبواب الثلاثة — والنموذجُ يتفرّع منه إلى شاشة تركيبه */
async function load(qid){
  const { data, error } = await api.quizForEdit(qid);
  if(error){ app.innerHTML = errBox(error, 'تحميل الاختبار'); return; }
  if(!data.ok){ app.innerHTML = errBox({ message: data.error }, 'تحميل الاختبار'); return; }

  /* 🔴 b211 · وحالُ الشريط تتبع الاختبار لا الجلسة: كانت `LS` تعبر من اختبارٍ إلى اختبار، فيرث
     الثاني فلترَ الأوّل وبحثَه. وأسوأُها `lastCur`: يُفتح الثاني على سؤالٍ رقمُه رقمُ آخرِ ما
     وُقف عليه في الأوّل ⇒ لا يتغيّر ⇒ لا يُفتح مظروفُ سؤاله، فتبدو القائمة بلا سؤالٍ محدَّد.
     ⚠️ والمعاد فتحُه (`reopen` بعد الإعدادات) هو نفسُه، فيبقى له ما طواه المؤلّف. */
  if(Z?.id !== data.id) LS = { open: new Set(), q: '', f: 'all', lastCur: -1 };
  Z = data; cur = 0; dirty = false;

  /* 🆕 b196 · والنموذجُ لا أسئلةَ له من عنده (185): محرّرُه شاشةُ تركيبٍ من خانات البنوك، لا شريطُ
     أسئلة. فلا أهدافَ تُحمَّل له هنا ولا روابطُ بطاقات — تلك لأسئلةٍ يملكها. */
  if(Z.role === 'form') return openForm(ctx.course, ctx.lesson, Z);

  /* الأهدافُ تُحمَّل مع الاختبار لا مع كلّ سؤال: `objectives_for_quiz` تحصر
     الخيارَ في أهداف دروس هذا الاختبار (139). وتعذّرُها لا يُعطّل التحرير —
     فالوسمُ إضافةٌ على ما كان يعمل.

     🔴 **لكنّه يُقال ولا يُسكَت عنه.** أوّلُ صياغةٍ جعلت الفشلَ يُخفي المنتقيَ
     صامتاً، فاستوى عند العين «لم يُحمَّل» و«لا أهدافَ لهذا الدرس» و«الشيفرةُ
     القديمة في المتصفّح» — ثلاثُ عللٍ بمظهرٍ واحد، ولا دليلَ يفرّق. */
  const ob = await api.objectivesForQuiz(qid);
  OB = ob?.data?.ok ? ob.data
     : { objectives: [], scope: null,
         error: ob?.error?.message || ob?.data?.error || 'تعذّر تحميل الأهداف' };

  /* روابطُ البطاقات: نداءٌ واحدٌ لكلّ الاختبار، فيعرف زرُّ كلِّ سؤالٍ حالَه
     بلا نداءٍ لكلّ سؤال. و`quiz_for_edit` تبقى كما هي — لها سابقةٌ موجعة
     (٥ سبتمبر)، ونداءٌ شقيقٌ صغيرٌ أرخصُ من فتحها (158 · ثابت ④).
     🔴 والتعذّرُ يُقال كما في الأهداف: الصمتُ يُسوّي «لم يُحمَّل» و«لا روابطَ
        بعد» و«الشيفرةُ القديمة في المتصفّح» — ثلاثُ عللٍ بمظهرٍ واحد. */
  const lk = await api.quizCardLinks(qid);
  LK = (!lk?.error && Array.isArray(lk?.data))
     ? { map: Object.fromEntries(lk.data.map(r => [String(r.question_id), r])) }
     : { map: {}, error: lk?.error?.message || 'تعذّر قراءة روابط البطاقات' };
  CD = null; BKT = null; OLD = null;

  render('top');
  loadOld();
}

/* 🔒 مدخلُ من لا يملك التحرير: الشاشةُ الوحيدة التي تُفتح له هي المعاينة.
   ولا يُبنى محرّرٌ ثمّ يُعطَّل بابُه باباً — فالمعطَّلُ بابٌ يُجرَّب،
   والمعاينةُ شبّاكٌ يُرى منه ولا يُدخَل. ومنها الرجوعُ إلى المصادر لا
   إلى تحريرٍ لم يُفتح.

   🔴 وبابُها `get_quiz` لا `quiz_for_edit`، ودرسٌ كلّف ردّاً:
      · quiz_for_edit  حارسُها can_edit_quiz ⇒ **تردّ من جاء يُعاين**،
        فالشاشةُ تقول «لا تملك تحرير هذا الاختبار» وهو لم يطلب تحريراً.
      · get_quiz       حارسُها can_access **أو** is_teacher ⇒ تمرّ،
        وتُرجع ما يُرجَع للطالب بعينه: بلا مفاتيح ولا تشخيص ولا كود.
      والمعاينة «كما يراها الطالب» تُقرأ من مصدر الطالب نفسِه، وإلا كانت
      محاكاةً تُصدَّق. ولا تُسجَّل محاولة: القراءة لا تكتب. */
export async function openQuizPreview(course, lesson, from){
  /* 🆕 b196 · والنموذجُ يُعاين من شاشة تركيبه ويُرجع إليها (`from = 'form'`): لا أسئلةَ له في
     `quiz_for_edit`، فمعاينتُه سحبةٌ من `get_quiz` كما يراها طالب — وهو بابُ هذه الدالّة نفسُه. */
  pvOnly = from === 'form' ? 'form' : true;
  ctx = { course, lesson };
  nav('editor'); setWide(true);
  head("معاينة الأسئلة", lesson?.title || '');
  app.innerHTML = `<div class="status">جار التحميل…</div>`;

  const { data, error } = await api.getQuiz(lesson.quiz_id);
  if(error){ app.innerHTML = errBox(error, 'معاينة الأسئلة'); return; }

  /* 🔒 والمعاينةُ لا تحرير: `LK` تُصفَّر صراحةً ولا تُتوارث من اختبارٍ
     حُرِّر قبلها — حالةُ ربطٍ لاختبارٍ آخر أسوأُ من غيابها. */
  Z = data; cur = 0; dirty = false; pv = 0; LK = null; CD = null;
  preview();
}

/* درس بلا اختبار — لا يكتمل عند الطالب أبداً */
function offerCreate(){
  app.innerHTML = `
    <div class="crumb" id="bk">→ ${backLabel(ctx.course)}</div>
    <div class="card" style="text-align:center;padding:32px">
      <div style="font-size:2.2rem;margin-bottom:12px">📝</div>
      <div class="rev-q">هذا الدرس بلا اختبار</div>
      <div class="line" style="margin-bottom:18px">
        الدرس لا يكتمل عند الطالب إلا باختبار مُدرَج — وبدونه تتوقّف سلسلة الدروس بعده.</div>
      <div class="nav" style="justify-content:center">
        <button class="btn primary" id="mk">إنشاء اختبار الدرس</button>
        ${/* 🆕 b196 · والبابُ الثاني نموذجٌ من بنوك المادّة (185) — للمحاكاة واختبار البداية */''}
        <button class="btn ghost" id="mkf">إنشاء نموذج من البنوك</button>
      </div>
      <p class="small" style="margin-top:12px">النموذج يُركَّب من خانات بنوك المادة، ولا أسئلة له من عنده.</p>
    </div>`;
  document.getElementById("bk").onclick = () => backToLesson(ctx.course);
  document.getElementById("mk").onclick = createQuiz;
  document.getElementById("mkf").onclick = createForm;
}

/* 🆕 b196 · والنموذجُ يُنشأ في الدرس كأيّ اختبار (185 · §٤): بندٌ مُدرَجٌ مطلوبٌ بعنوان بند الاختبار
   نفسِه — فمسارُ الطالب لا يتغيّر — ثمّ تُفتح شاشةُ تركيبه فارغة. والحارسُ `can_curate` في القاعدة. */
async function createForm(){
  const { course, lesson } = ctx;
  app.innerHTML = `<div class="status">جار الإنشاء…</div>`;

  const f = await api.createForm({ subject: course.subject_id, title: lesson.title });
  if(f.error || !f.data.ok){ toast(f.error?.message || f.data.error); offerCreate(); return; }

  const it = await api.saveItem({
    lesson: lesson.id, kind: 'quiz', title: 'الاختبار التشخيصي',
    quiz: f.data.id, official: true, isGraded: true, required: true, position: 99 });
  if(it.error || !it.data.ok){ toast(it.error?.message || it.data.error); return; }

  toast("أُنشئ النموذج");
  ctx.lesson = { ...lesson, quiz_id: f.data.id, has_quiz: true };
  openQuiz(course, ctx.lesson);
}

/* 🆕 b362 · وللنموذج («إضافة مصدر» ⇐ «اختبار» ⇐ «مطلوب») البابُ نفسُه بلا شاشة العرض — `addRequired` في editor_items.js */
export function createLessonQuiz(course, lesson){
  pvOnly = false;
  ctx = { course, lesson };
  nav('editor'); setWide(true);
  head("اختبار الدرس");
  return createQuiz();
}

async function createQuiz(){
  const { course, lesson } = ctx;
  app.innerHTML = `<div class="status">جار الإنشاء…</div>`;

  const q = await api.saveQuiz({ course: course.id, title: lesson.title, official: true });
  if(q.error || !q.data.ok){ toast(q.error?.message || q.data.error); offerCreate(); return; }

  // العنصر المُدرَج هو ما يربط الاختبار بالدرس ويجعله شرط الانتقال
  const it = await api.saveItem({
    lesson: lesson.id, kind: 'quiz', title: 'الاختبار التشخيصي',
    quiz: q.data.id, official: true, isGraded: true, required: true, position: 99 });
  if(it.error || !it.data.ok){ toast(it.error?.message || it.data.error); return; }

  toast("أُنشئ الاختبار");
  ctx.lesson = { ...lesson, quiz_id: q.data.id, has_quiz: true };
  openQuiz(course, ctx.lesson);
}


/* ═══════════ الهيكل ═══════════ */

/* أين تقف الصفحة بعد الرسم؟ ثلاثة أحوال لا حالان:
     'top'   دخولٌ جديد ⇒ أعلى الصفحة.
     'focus' عودةٌ من شاشةٍ أخرى (معاينة · استيراد · مقارنة) أو تغيّرٌ
             في البنية (حفظ · إضافة · حذف) ⇒ إلى بطاقة التحرير.
     'keep'  تبديلُ سؤالٍ من الشريط ⇒ **لا تتحرّك الصفحة**.
   🔴 و'keep' جوابُ عطلٍ قِيس: الشريط ملازمٌ للشاشة، فالمؤلّف يبدّل
      السؤال وهو ينظر إليه — ولا ينتقل بين شاشتين. وكانت كلُّ نقرةٍ
      تقذفه إلى أعلى الصفحة، فيعود بالتمرير إلى حيث كان. حركةٌ تحت
      القدمين تُفقد الموضع، ولا تُشترى بشيء.
   🔴 b211 · و'keep' صانت الصفحةَ ونسيت القائمة: موضعُ التمرير يسكن العنصر، و`app.innerHTML`
      يهدم جسدَ الشريط ⇒ تعود القائمة إلى أوّلها مع كلّ نقرة والسؤالُ المختار خارجها — قيس:
      السؤال ٢٨ عند y=١٩٩٤ والقائمة تعرض ٣٥٦–٥٥٨. ⇒ يُحفظ قبل الهدم ويُعاد بعده، ثمّ يُظهَر
      الحاضر إن كان خارجها (revealCur). ودخولٌ جديد ('top') يبدأ من أوّلها. */
function render(at = 'focus'){
  const qs = Z.questions || [];
  const q  = qs[cur] || null;
  const lt = at === 'top' ? 0 : (app.querySelector('#lbody')?.scrollTop || 0);

  app.innerHTML = `
    <div class="eq-sc">
      ${toolbar()}
      ${issueBanner()}
      <div class="eq">
        <aside class="eq-list">${sidebar()}</aside>
        <section class="eq-main" id="main">${q ? qCard(q) : emptyCard()}</section>
      </div>
    </div>`;

  wireToolbar();
  wireList();
  if(q) wire(q);
  const lb = app.querySelector('#lbody');
  if(lb) lb.scrollTop = lt;
  revealCur();
  if(at === 'top')        scrollTop();
  else if(at === 'focus') focusMain();
}

/* البطاقة الفارغة تحمل الفعلين اللذين يخرجان منها — ولا تُحيل إلى
   «الجانب»: إحالةٌ تُقرأ أسرعَ ممّا يُبحث عنها فعلاً. */
const emptyCard = () => `<div class="card" style="text-align:center;padding:34px">
  <div style="font-size:2rem;margin-bottom:10px">◉</div>
  <div class="rev-q">لا أسئلة بعد</div>
  <div class="line">البداية بستّة أسئلة اختيار من متعدد — وهو الحدّ الذي تبقى معه عتبة ٦٥٪ ذات معنى.</div>
  <div class="nav" style="justify-content:center;margin-top:16px">
    <button class="btn primary" id="add0" aria-controls="addmenu" aria-expanded="false">＋ إضافة أوّل سؤال</button>
    <button class="btn ghost" id="imp0">⇪ استيراد اختبار</button>
  </div>
</div>`;

function go(i){
  /* نقرةٌ على الحاضر: تقريبٌ لا انتقال — وهي المنفذ الوحيد إلى البطاقة
     بعد أن صار تبديل السؤال لا يُحرّك الصفحة.
     🔴 b211 · وهذا حين تكون البطاقة معروضة: كان الوسط إذا عرض مقارنةً أو نموذجاً لا يعود إلى
        السؤال الحاضر بنقرته — و«✏️ حرّر» في عموده زرٌّ لا يفعل شيئاً. (‎#qb‎ في كلّ بطاقة سؤال.) */
  if(i === cur && document.getElementById('qb')) return focusMain();
  if(dirty && !confirm("تغييرات غير محفوظة في هذا السؤال — أتتركها؟")) return;
  cur = i; dirty = false;
  /* 🆕 b211 · وعلّةُ 'keep' أنّ الشريط ملازمٌ للشاشة — وفي الضيّق ليس كذلك: هو في المجرى فوق
     البطاقة، فمن يختار سؤالاً يبقى أمام القائمة والسؤالُ تحتها. ⇒ يُنقل إليه هناك وحده. */
  render(listSticks() ? 'keep' : 'focus');
}

function leave(){
  if(dirty && !confirm("تغييرات غير محفوظة — أتتركها؟")) return;
  // محطّةُ أداةٍ تعود إلى فهرس الأدوات · وبنكُ المادّة إلى بنوكها · واختبارُ درسٍ إلى مقرَّره
  if(ctx.course?.station === true) return openTools();
  if(ctx.bank) return openBanks(ctx.course, ctx.bank);
  backToLesson(ctx.course);   // 🆕 b298 · إلى صفحة الدرس إن جاء منها، وإلا إلى مقرَّره
}

/* 🆕 b196 · والفتحُ من جديدٍ بابُ من جاء: البنكُ إلى نفسه، والدرسُ والمحطّةُ كما كانا —
   والنموذجُ يعود من `openQuiz` إلى شاشة تركيبه (`load`). */
const reopen = () => ctx.bank ? openBank(ctx.course, ctx.bank, Z.id) : openQuiz(ctx.course, ctx.lesson);

/* إعدادات الاختبار — تُحرَّر مرّةً في مكانٍ واحد.
   وكانت كلُّها تُضبط عند الإنشاء ولا تُعدَّل بعده.
   🆕 b196 · وتُنادى من شاشة تركيب النموذج أيضاً (editor_banks.js): `save_quiz` تكتب الحقولَ
   كلَّها، فصندوقٌ ثانٍ بحقولٍ أقلّ يُعيد ما لم يعرضه إلى افتراضه بصمت. */
export function quizSettings(){
  const A = Z.attempts || 0;
  const TB = Z.station_kind === 'adaptive';     // 🆕 b247 · بنكُ اختبار المستوى: دورُه وكتمانُه ثابتان (214 ⑧)
  const box = document.createElement('div');
  box.className = 'modal';
  box.innerHTML = `
    <div class="card" style="max-width:520px;margin:auto">
      <div class="ed-t" style="margin-bottom:16px">إعدادات الاختبار</div>

      <label class="fl">العنوان</label>
      <input id="qs_t" dir="auto" value="${esc(Z.title||'')}">

      <label class="fl" style="margin-top:12px">الكود</label>
      <input id="qs_c" dir="ltr" value="${esc(Z.code||'')}" ${A?'disabled':''}>
      ${A ? `<div class="eq-hint">أجاب عنه ${AR(A)} — الكود مِرساة المحاولات فلا يُبدَّل.</div>` : ''}

      <div style="display:flex;gap:12px;margin-top:12px">
        <div style="flex:1"><label class="fl">الدقائق</label>
          <input id="qs_m" type="number" min="1" max="240" value="${Z.minutes||25}"></div>
        <div style="flex:1"><label class="fl">درجة النجاح ٪</label>
          <input id="qs_p" type="number" min="1" max="100" value="${Z.pass_mark||65}"></div>
      </div>

      <label class="fl" style="margin-top:12px">تشغيل المقطع الصوتيّ</label>
      <select id="qs_pl">
        <option value="" ${!Z.plays?'selected':''}>بلا حدّ — التشخيص يقيس الفهم</option>
        <option value="1" ${Z.plays===1?'selected':''}>مرّة — كما في الامتحان الحقيقيّ</option>
        <option value="2" ${Z.plays===2?'selected':''}>مرّتان</option>
        <option value="3" ${Z.plays===3?'selected':''}>ثلاث</option>
      </select>
      <div class="eq-hint" id="qs_pw" style="${Z.plays?'':'display:none'}">
        ⚠️ أكواد تشخيص الاستماع تصير أضعف — قد يكون الخطأ فوات سمع لا سوء فهم.</div>

      <label class="fl" style="margin-top:12px">بعد التسليم</label>
      <select id="qs_r" ${TB ? 'disabled' : ''}>
        <option value="immediate" ${Z.reveal!=='never'?'selected':''}>تُعرض المراجعة والتشخيص</option>
        <option value="never" ${Z.reveal==='never'?'selected':''}>لا يُعرض شيء — لمحطّات القياس</option>
      </select>

      ${/* 🆕 b220 · نصُّ الاستماع خيارُ المعلّم لا الافتراض (200 ① · حكمُ المالك: «خيار يحدده المعلم في الاعدادات وليس
            افتراضيا»): سطورُ النصّ الصوتيّ بنصّها في المراجعة بعد التسليم — وتتبعها، فلا نصَّ حيث لا يُعرض شيء */ ''}
      <label class="fl" style="margin-top:12px" for="qs_tr">نص الاستماع</label>
      <select id="qs_tr">${Object.entries(TRANSCRIPT).map(([v, t]) =>
        `<option value="${v}" ${(Z.transcript || 'never') === v ? 'selected' : ''}>${t}</option>`).join('')}</select>
      <div class="eq-hint" id="qs_trh"></div>

      ${/* 🆕 b196 · والنموذجُ بترتيب سطوره دائماً (185 ③) — فخيارُ الخلط فيه وعدٌ لا يقع */
        Z.role === 'form' ? `<div class="eq-hint" style="margin-top:14px">والنموذج بترتيب سطوره دائماً — لا يُخلط.</div>` : `
      <label class="eq-ck" style="display:flex;gap:9px;margin-top:14px;align-items:flex-start">
        <input type="checkbox" id="qs_s" ${Z.shuffle?'checked':''}>
        <span>ترتيب متغيّر لكل طالب
          <div class="eq-hint" style="margin-top:3px">الأقسام والنصوص تبقى كتلاً بترتيبها،
            والخلط داخلها. وأسئلة النصّ المشترك لا تُخلط.</div></span></label>`}

      ${/* 🆕 b247 · بنكُ اختبار المستوى: قائمةُ الأدوار أدناه بلا «adaptive»، فيختار المتصفّحُ أوّلَها ويكتبه الحفظ (214 ⑧)
            ⇒ تُخفى فيه ويُقال ما هو. والكتمانُ ثابتٌ فيه (quizzes_adaptive_chk)، فقائمتُه معطّلةٌ أعلاه */
        TB ? `
        <div class="eq-hint" style="margin-top:14px">بنك اختبار المستوى · <bdi>${esc(Z.tier || '')}</bdi> ·
          <bdi dir="ltr">${esc(Z.tool || '')}</bdi> — الطبقة والأداة من ملف الاستيراد، ولا تُبدَّل هنا.</div>` : Z.tool ? `
        <div style="display:flex;gap:12px;margin-top:14px">
          <div style="flex:1"><label class="fl">الأداة</label>
            <input id="qs_tl" dir="ltr" value="${esc(Z.tool)}"></div>
          <div style="flex:1"><label class="fl">رقم المحطّة</label>
            <input id="qs_st" type="number" min="1" value="${Z.station||''}"></div>
        </div>

        <label class="fl" style="margin-top:12px">دور المحطّة في التوجيه</label>
        <select id="qs_k">
          <option value="routing"   ${Z.station_kind==='routing'?'selected':''}>محطّة التوجيه — يدخلها الجميع، ولا مستوى يخرج منها</option>
          <option value="panel"     ${Z.station_kind==='panel'?'selected':''}>محطّة قياس — يخرج منها مستوًى أو إحالة إلى حدّ</option>
          <option value="boundary"  ${Z.station_kind==='boundary'?'selected':''}>محطّة حدّ — تحسم لبساً، ويخرج منها مستوًى دائماً</option>
          <option value="productive" ${Z.station_kind==='productive'?'selected':''}>محطّة إنتاج — يصحّحها المعلّم، ولا توجيه لها</option>
        </select>` : ''}

      <div class="nav" style="margin-top:20px">
        <button class="btn primary" id="qs_ok">حفظ</button>
        <button class="btn ghost" id="qs_x">إلغاء</button>
      </div>
    </div>`;
  document.body.appendChild(box);

  const $ = id => box.querySelector('#' + id);
  $('qs_pl').onchange = e => $('qs_pw').style.display = e.target.value ? '' : 'none';
  $('qs_x').onclick = () => box.remove();
  /* نصُّ الاستماع يتبع المراجعة: حيث لا يُعرض شيءٌ بعد التسليم يُعطَّل ويقول لماذا (والقاعدةُ تحكم به كذلك · `attempt_lines`) */
  const syncTr = () => {
    const off = $('qs_r').value === 'never';
    $('qs_tr').disabled = off;
    $('qs_trh').textContent = off ? 'لا يُعرض شيء بعد التسليم، فلا نص كذلك.'
      : 'سطور المقطع بنصها لمن سلّم المحاولة، وتُكتب في النص الصوتي. ولا يرى الطالب منها شيئاً قبل التسليم.';
  };
  $('qs_r').onchange = syncTr;
  syncTr();

  $('qs_ok').onclick = async e => {
    const b = e.currentTarget; if(b.disabled) return;
    b.disabled = true; b.textContent = "…";

    const { data, error } = await api.saveQuiz({
      id: Z.id, title: $('qs_t').value.trim(),
      code: A ? null : $('qs_c').value.trim(),
      minutes: +$('qs_m').value || 25, passMark: +$('qs_p').value || 65,
      plays: +$('qs_pl').value || null, reveal: $('qs_r').value,
      shuffle: $('qs_s') ? $('qs_s').checked : !!Z.shuffle,
      tool: $('qs_tl')?.value.trim() || null,
      station: +($('qs_st')?.value) || null,
      stationKind: $('qs_k')?.value || null,       
      official: Z.official });

    if(error || !data.ok){
      b.disabled = false; b.textContent = "حفظ";
      toast(error?.message || data.error); return;
    }
    /* 🆕 b220 · وخيارُ نصّ الاستماع بابُه `set_quiz_transcript` لا `save_quiz` (200 ①) — فيُكتب بعده إن خالف المحفوظ */
    const tr = $('qs_tr').value;
    if(tr !== (Z.transcript || 'never')){
      const t = await api.setQuizTranscript(Z.id, tr);
      if(t.error || !t.data?.ok){
        b.disabled = false; b.textContent = "حفظ";
        toast('حُفظت الإعدادات إلا «نص الاستماع»: ' + (t.error?.message || t.data?.error || '')); return;
      }
    }
    box.remove(); toast("حُفظت الإعدادات");
    reopen();
  };
}

/* ═══════════ بطاقة السؤال — تحرير ومعاينة معاً ═══════════ */

function qCard(q){
  const locked = q.answered > 0;
  const multi  = q.kind === 'msq';
  /* 🆕 b247 · بنكُ اختبار المستوى لا يُري الطالبَ شيئاً (reveal = never): فالحقلُ فيه دليلُ الإجابة الصحيحة
     للتوثيق، لا شرحٌ للطالب ولا شرطٌ للحفظ (214 ⑦ · قرارُ المالك ١٤ نوفمبر). وما خصّ النمطَ من الإرشاد باقٍ:
     «أيّ الأحكام يدعمه النص، وبأيّ جملة؟» سؤالُ دليلٍ أصلاً. */
  const TB = Z?.station_kind === 'adaptive';
  const EL = TB ? 'دليل الإجابة الصحيحة — للتوثيق، ولا يراه الطالب' : 'شرح الخطأ — يراه الطالب بعد التسليم *';
  const EP = TB ? 'ما دليل الإجابة الصحيحة من النص أو المسموع؟' : 'لماذا الإجابة الصحيحة صحيحة، وأين يزلّ الفهم؟';
  const dx = (S.tree?.dx) || [];
  const fams = [...new Set(dx.map(d => d.family || 'عام'))];

  /* 🔑 164 · الكودُ اختياريّ على المشتّت: خلوُّه حالٌ مقصودةٌ لا نقصٌ
     يُنبَّه عليه. غيابُه يعني أنّ الخلل في المعرفة، والهدفُ المربوطُ
     بالسؤال يحمله ⇒ سقطت `.miss` الحمراء، ويقول الخيارُ الفارغ معناه
     بدل أن يقرأه المؤلّفُ طلباً للتعبئة. */
  const dxSelect = (val, i) => `
    <select class="eq-dx" data-o="${i}" ${locked?'disabled':''}>
      <option value="">— بلا كود · نقص معرفة —</option>
      ${fams.map(f => `<optgroup label="${esc(f)}">
        ${dx.filter(d => (d.family||'عام')===f).map(d =>
          `<option value="${esc(d.code)}" ${d.code===val?'selected':''}>${esc(d.name)}</option>`).join("")}
      </optgroup>`).join("")}
    </select>`;

  const opt = (o, i) => `
    <div class="eq-opt ${o.correct?'ok':''}" dir="${dirOf(o.body)}">
      <span class="key">${esc(optLabel(o,i))}</span>
      <input class="eq-ob" data-o="${i}" dir="auto" value="${esc(o.body||'')}"
             placeholder="نصّ الخيار" ${locked?'disabled':''}>
      <label class="eq-c" title="${multi?'من الإجابات الصحيحة':'الإجابة الصحيحة'}">
        <input type="${multi?'checkbox':'radio'}" name="corr" data-o="${i}"
               ${o.correct?'checked':''} ${locked?'disabled':''}>
        صحيحة
      </label>
      ${o.correct ? '<span class="eq-sp"></span>' : dxSelect(o.dx, i)}
      ${locked ? '' : `<button class="eq-x" data-rm="${i}" title="حذف الخيار">✕</button>`}
    </div>`;

  return `
    ${strip(q, locked)}
    ${sectionBar(q, locked)}
    ${passageBar(q, locked)}
    ${variantBar(q, locked)}

    <div class="card">
            <div class="qnum">سؤال ${AR(cur+1)} · ${KIND_LABEL[q.kind]||'سؤال'}
        ${locked ? '<span class="badge lock">مقفل</span>' : ''}</div>
      ${moveBar(q)}
      ${measureRow(q, locked)}
      ${mediaRow(q, locked)}

      <textarea id="qb" class="eq-qt" dir="auto" placeholder="نصّ السؤال…"
        ${locked?'disabled':''}>${esc(q.body||'')}</textarea>

      ${(q.kind === 'mcq' || multi) ? `
        ${multi ? `<div class="eq-hint" style="display:block;margin-bottom:9px;line-height:1.85">
          صحيحان فأكثر · وخاطئ واحد على الأقل · ولا يُعلَن العدد للطالب.
          والكود للمشتّت وحده — والإغفال يُشخَّص من نمط الإجابة لا من وسم تكتبه.</div>` : ''}
        <div class="opts eq-opts">${(q.options||[]).map(opt).join("")}</div>
        ${locked ? '' : '<button class="btn ghost eq-addo" id="addo">＋ خيار</button>'}

        <label class="fl" style="margin-top:20px">${EL}</label>
        <textarea id="qe" placeholder="${EP}"
          ${locked?'disabled':''}>${esc(q.explanation||'')}</textarea>
             ` : q.kind === 'gap' ? `

        <div class="gaprow">
          <div class="gaplive" id="gaplive">${
            gapCount(q.body||'') ? questionText(q, [], true)
                                 : '<span class="eq-hint">…هكذا يراه الطالب</span>'}</div>
        </div>
        <div id="gapbox">${gapFields(q, locked)}</div>

        <label class="fl" style="margin-top:20px">${EL}</label>
        <textarea id="qe" placeholder="${EP}"
          ${locked?'disabled':''}>${esc(q.explanation||'')}</textarea>
      ` : q.kind === 'cloze' ? `

        <div id="gapbox">${clozeFields(q, locked)}</div>

        <label class="fl" style="margin-top:20px">${EL}</label>
        <textarea id="qe" placeholder="${EP}"
          ${locked?'disabled':''}>${esc(q.explanation||'')}</textarea>

        <div class="cz-pv">
          <div class="cz-pv-h">👁️ هكذا يراه الطالب</div>
          <div class="gaplive" id="gaplive">${
            gapCount(q.body||'') ? czLive(q)
                                 : '<span class="eq-hint">الجملة وفراغاتها تُكتب أعلاه</span>'}</div>
        </div>
      ` : q.kind === 'judge' ? `

        <div class="eq-hint" style="display:block;margin-bottom:9px;line-height:1.85">
          حكمٌ يختاره الطالب، ثمّ جملةٌ من النص تدلّ عليه. والمقبولُ كلُّ حكمٍ يدعمه النص بجمله —
          حكمٌ واحدٌ أو أكثر، ومعه حكمٌ مرفوضٌ واحدٌ على الأقل. والكودُ للمرفوض وللجملة التي لا تدلّ.</div>
        <div id="jdbox">${judgeFields(q, locked, dxSelect)}</div>

        <label class="fl" style="margin-top:20px">${EL}</label>
        <textarea id="qe" placeholder="أيّ الأحكام يدعمه النص، وبأيّ جملة؟"
          ${locked?'disabled':''}>${esc(q.explanation||'')}</textarea>
      ` : q.kind === 'ordering' ? `

        <div class="eq-hint" style="display:block;margin-bottom:9px;line-height:1.85">
          البنود تُكتب بترتيبها الصحيح، من الأول إلى الأخير — والطالب يراها مخلوطة ويرتّبها.
          من ثلاثة إلى ثمانية، ولكل بند جاء بعد سابقه الصحيح درجة.</div>
        <div id="ordbox">${ordFields(q, locked)}</div>

        <label class="fl" style="margin-top:20px">${EL}</label>
        <textarea id="qe" placeholder="ما الذي يدلّ على الترتيب — كلمات الزمن، أو السبب ونتيجته؟"
          ${locked?'disabled':''}>${esc(q.explanation||'')}</textarea>
      ` : q.kind === 'sentence' ? `

        <div class="eq-hint" style="display:block;margin-bottom:9px;line-height:1.85">
          الجمل شرائح من النص المشترك بعينه، فلا تُحرَّر هنا: تُقسَّم آلياً بالنقطة والاستفهام والتعجّب،
          ويُدمج ما انقسم خطأً ويُفصل ما اجتمع. وصحيحة واحدة أو أكثر، والكود للخاطئة وحدها.</div>
        <div id="sntbox">${sntFields(q, locked, dxSelect)}</div>

        <label class="fl" style="margin-top:20px">${EL}</label>
        <textarea id="qe" placeholder="لماذا هذه الجملة تدلّ، وما الذي يُغري بغيرها؟"
          ${locked?'disabled':''}>${esc(q.explanation||'')}</textarea>
      ` : q.kind === 'matching' ? `

        <div id="mtbox">${matchFields(q, locked)}</div>

        <label class="fl" style="margin-top:20px">${EL}</label>
        <textarea id="qe" placeholder="${EP}"
          ${locked?'disabled':''}>${esc(q.explanation||'')}</textarea>
      ` : `
        ${q.kind === 'speaking' ? `<div class="eq-hint" style="display:block;margin-top:14px;line-height:1.85">
          يسجّل الطالب إجابته بصوته، فيسمعها معلّمه ويضع درجتها.
          ويُحذف التسجيل بعد خمسة أيام، وتبقى الدرجة والملاحظات.</div>` : ''}
        <label class="fl" style="margin-top:16px">الإجابة النموذجية — يقارن بها الطالب نفسه *</label>
        <textarea id="qm" dir="auto" style="min-height:130px"
          ${locked?'disabled':''}>${esc(q.model||'')}</textarea>
      `}
    </div>

    <div class="nav">
      ${locked ? '' : `<button class="btn primary" id="sq">حفظ السؤال</button>`}
      <button class="btn ghost" id="dq">⧉ تكرار</button>
      ${!locked ? `<button class="btn ghost eq-del" id="xq">🗑 حذف</button>`
        : canVoid(Z) ? `<button class="btn ghost eq-del" id="voidq" title="${esc(VOID_HINT)}">🗑 حذف</button>` : ''}
    </div>`;
}


/* ═══════════ شريطُ حال السؤال وأفعاله — سطرٌ واحد ═══════════
   🔴 كانت ثلاثةَ صفوفٍ بعرض العمود: لافتةُ القفل، و«اصنع بديلاً
      مكافئاً»، و«اقرن بسؤالٍ قائم». وكلُّ صفٍّ يشرح نفسه بجملةٍ
      كاملة — جملةٌ تُقرأ مرّةً ثمّ تُعرَف، ثمّ تبقى تأكل صدرَ العمود
      في كلِّ سؤالٍ يُفتح بعدها. (١٦٣px ⇐ ٤٥.)
   🔑 والقاعدة التي فُرز بها: **الحالُ يُعرض والفعلُ يُسمّى والشرحُ
      يُطلب.** فالحال رقيقةٌ، والفعلُ كلمتان، والجملةُ الكاملة في
      `title` عند الوقوف.
   ⚠️ و«i» تبقى مع `title` ولا تُغني عنها: اللمسُ لا وقوفَ فيه،
      وقارئُ الشاشة لا يقف. فالشرحُ يُفتح في موضعه لمن لا مؤشّر له. */

/* 🆕 b342 · «حذف» في المُجاب عنه (459) بابٌ غير باب ما لم يُجب عنه: نافذةُ أثرٍ لا `confirm` — وشرحُه هنا مرّةً للزرّ وللتفاصيل */
const VOID_HINT = 'للسؤال الخاطئ الذي لا يُراد له بديل: يُحذف بإجاباته، وتُحسب النسب من الأسئلة الباقية.';

function strip(q, locked){
  const canVar = !!q.id && !q.variant_key;
  if(!locked && !canVar) return '';

  const T = {
    lock: `أُجيب عن هذا السؤال ${AR(q.answered)} مرة، والتعديل يكسر ربط الإجابات بما رآه الطلاب فعلاً — ولهذا قُفلت الحقول.`,
    nv:   'يَنسخ السؤال بخياراته وأكواده وخانته وموضعه فتحرّره بحرّية، والقديم يتقاعد بإجاباته سليمة — يختفي من الاختبار ولا يُمحى.',
    mk:   'يبدأ نسخة من هذا السؤال ثمّ تبدّل محتواها إلى نسخة مكافئة تقيس نفس المهارة بنصّ مختلف.',
    pair: 'لوضع هذا السؤال في خانة واحدة مع سؤال آخر قائم، لإعلان أنّهما يقيسان نفس المهارة.',
    /* 🔓 القفل يخصّ المحتوى لا الخانة — وهذا موضع الحجّة الآن */
    tag:  'والخانة تُعدَّل ولو كان السؤال مقفلاً: هي وسم تجميع لا محتوى، فلا تمسّ إجابة سابقة.' };

  const det = [];
  if(locked){ det.push(T.lock); det.push('و«إصدار جديد» ' + T.nv); }
  if(locked && canVoid(Z)) det.push('و«حذف» ' + VOID_HINT);
  if(canVar){
    det.push('و«بديل مكافئ» ' + T.mk);
    det.push('و«اقرِن» ' + T.pair);
    if(locked) det.push(T.tag);
  }

  return `<div class="eq-strip">
    ${locked ? `<span class="eq-lockc" title="${esc(T.lock)}">
      🔒 مقفل · ${N(q.answered,'إجابة','إجابتان','إجابات','إجابة')}</span>` : ''}
    <span class="eq-strip-g"></span>
    ${locked ? `<button class="eq-sb go" id="nv" title="${esc(T.nv)}">✎ إصدار جديد</button>` : ''}
    ${canVar ? `<button class="eq-sb" id="mkvar"  title="${esc(T.mk)}">⇄ بديل مكافئ</button>
                <button class="eq-sb" id="pairvar" title="${esc(T.pair)}">⇄ اقرِن</button>` : ''}
    <button class="eq-i-b" id="nvi" aria-expanded="false" aria-controls="nvd"
            title="التفاصيل">i</button>
    <div class="eq-strip-d" id="nvd" hidden>${det.map(x => `<div>${esc(x)}</div>`).join('')}</div>
  </div>`;
}


/* ═══════════ الحاويات: القسم والنصّ المشترك ═══════════
   كلاهما يعلو **مجموعة** أسئلة لا سؤالاً واحداً. فالتحرير يقع
   على مدى: هذا السؤال وما بعده حتى تتغيّر القيمة. */

function range(i, key){
  const v = Z.questions[i]?.[key] ?? null;
  const ids = [], idx = [];
  for(let j = i; j < Z.questions.length; j++){
    if((Z.questions[j][key] ?? null) !== v) break;
    idx.push(j + 1);
    if(Z.questions[j].id) ids.push(Z.questions[j].id);
  }
  return { ids, from: idx[0], to: idx[idx.length - 1], n: idx.length };
}

const span = r => r.n > 1 ? `يشمل الأسئلة ${AR(r.from)}–${AR(r.to)}`
                          : `يشمل السؤال ${AR(r.from)}`;

function sectionBar(q, locked){
  const r = range(cur, 'section');
  if(!q.section) return locked ? '' :
    `<button class="eq-bar add" id="addsec">＋ عنوان قسم يشمل هذا السؤال وما بعده</button>`;
  return `<div class="eq-bar sec"><div class="eq-brow">
    <span class="eq-bt" dir="auto">${esc(q.section)}</span>
    <span class="eq-bs">${span(r)}</span>
    ${locked ? '' : `<button class="it-b" id="edsec">✏️</button>
                     <button class="it-b" id="rmsec">✕</button>`}</div></div>`;
}

/* ═══════════ منتقي الهدف — ما يقيسه هذا السؤال ═══════════
   والسلسلةُ التي يفتحها: **سؤال ← هدفُه ← علاجُه ← الطالب.** فـ`submit_attempt`
   تقرأ `objective_id` لتُخرج للطالب عنوانَ عنصر العلاج — وبلا وسمٍ لا يقول
   التشخيصُ إلى أين يذهب، فيبقى حكماً على إجابةٍ لا طريقاً.

   ⚠️ وصنفُه `eq-obj` لا `eq-dx`، وبينهما فرقٌ لا شكليّ: `.eq-dx` مربوطٌ
      بمعالجٍ يقرأ `data-o` ويكتب في خيارٍ بعينه — فلو شاركناه الصنفَ
      لكتب تشخيصاً في خيارٍ لا وجودَ له.

   والقائمةُ تُجمَّع تحت عنوانها العريض: المعلّم يقرأ «فهم المقروء ⇒ يستخرج
   الفكرة الرئيسة»، لا بنداً عارياً بين عشرين. */
/* 📌 b131 · تُرجع الآن **قطعتين**: عنواناً فوق السطر ومُنتقياً فيه. وزرُّ
   البطاقة يقف بجوار المنتقي نفسِه لا بجوار الكتلة كلِّها — فيستوي
   ارتفاعُهما بالبناء (`align-items:stretch`) **لا برقمٍ يُجرَّب**. */
function objectiveRow(q, locked){
  const hint = h => ({ lab:'', ctl:`<div class="eq-hint" style="display:block">${h}</div>` });

  if(!OB) return { lab:'', ctl:'' };   // معاينةٌ لا تحرير — لا نداءَ أصلاً
  if(OB.error) return hint(`⚠︎ ${esc(plainErr(OB.error))} — فلا منتقيَ هدفٍ في هذا السؤال.`);
  const list = OB.objectives || [];
  const now  = list.find(o => String(o.id) === String(q.objective_id));

  /* 🔴 المقفل يُخبِر ولا يُخفى. وأوّلُ صياغةٍ ردّت `''` للمقفل بلا هدف،
     وأسئلةُ المنصّة كلُّها مقفلةٌ تقريباً — فلم يظهر شيءٌ في أيّ شاشة،
     واستوى «لا منتقيَ هنا» و«الشيفرةُ لم تصل». والصمتُ لا يُشخَّص. */
  if(locked) return hint(`ما يقيسه: ${now ? esc(now.name) : '— بلا هدف —'}
    · أُجيب عن هذا السؤال، والقاعدةُ تمنع تعديلَه.`);

  if(!list.length) return hint(
    `${OB.scope === 'subject' ? 'لا أهدافَ في هذه المادة بعد — فهرسُها لم يُدرَج'
                              : 'لا أهدافَ على درس هذا الاختبار بعد'}
     · وبلا هدفٍ يقول التشخيصُ أين أخطأ ولا يقول إلى أين يذهب.`);

  const heads = [...new Set(list.map(o => o.heading_name || '—'))];
  return {
    lab: `<label class="fl">ما يقيسه هذا السؤال${OB.scope === 'subject'
      ? ' — <span style="color:var(--warn)">من المادة كلّها: هذا الاختبار لا درسَ له</span>'
      : ''}</label>`,
    ctl: `<select class="eq-obj ${q.objective_id ? '' : 'miss'}" id="qobj" ${locked?'disabled':''}>
      <option value="">— بلا هدف —</option>
      ${heads.map(h => `<optgroup label="${esc(h)}">
        ${list.filter(o => (o.heading_name || '—') === h).map(o =>
          `<option value="${o.id}" ${String(o.id) === String(q.objective_id) ? 'selected' : ''}>${
            esc(o.name)}${o.remedy ? '' : ' ⚠︎ بلا علاج'}</option>`).join("")}
      </optgroup>`).join("")}
    </select>` };
}

/* ═══════════ بطاقةُ السؤال — يُحيل إلى علاجه ═══════════
   والسلسلةُ التي يفتحها زرٌّ واحد: **أخفق في السؤال ⇒ تتصدّر بطاقتُه
   طابورَه غداً، ومعها سببُ تقديمها.** محرّكٌ كاملٌ مبنيٌّ منذ الملفّ
   `100`، وعموده `questions.card_id` موجودٌ وله فهرس — **وصفرُ ربطٍ من
   ٢٤٥٢ سؤالاً حيّ.** ميزةٌ تنتظر يداً تصلها، وهذا الزرُّ هو اليد.

   🔴 **ولا يُعطَّل بالقفل.** وهذا موضعُ الحجّة لا تفصيلَ تنسيق: أسئلةُ
      المنصّة كلُّها مُجابٌ عنها تقريباً — وهي بعينها التي يحتاج
      طلّابُها العلاج. فلو حجبنا الربطَ عن المقفل لوُلدت الميزةُ ميّتة.
      والسابقةُ قائمةٌ وصريحة: الخانةُ تُعدَّل ولو كان السؤال مقفلاً
      «هي وسمُ تجميعٍ لا محتوى، فلا تمسّ إجابةً سابقة» — والربطُ مثلُها:
      `link_question_card` تكتب `card_id` وحده ولا تُدخل `save_question`،
      فلا يُمسّ نصٌّ رآه طالبٌ ولا خيارٌ أُجيب عنه.

   🔑 والحارسُ التربويُّ **في الشاشة لا في القاعدة**: «اربط ما كان خطؤه
      أنّه لم يعرف الاسم» قرارٌ لا يُقاس بـSQL — ويُكتب حيث يقع الفعل. */

/* 🔴 b131 · **وكان سطراً كاملاً فصار زرّاً على سطر الهدف.** والفرقُ
   ليس في البكسلات بل فيما يقوله الترتيب: سطرٌ مستقلٌّ بعنوانٍ ورقاقةٍ
   و«i» يُعلن «هذا بابٌ يُملأ» في كلِّ سؤالٍ يُفتح — وأكثرُ الأسئلة لا
   بطاقةَ لها أصلاً (ربطُ خطأ التطبيق يكذب على `dx_code`). فإعلانٌ
   دائمٌ عن بابٍ نادرِ الدخول يُعلّم العينَ أن تتخطّاه، ثمّ تتخطّاه
   يومَ يُحتاج. ⇒ زرٌّ ساكنٌ في فراغِ سطرِ الهدف، **ولا شيءَ ينشط إلا
   بالضغط** — والشرحُ انتقل إلى داخل القائمة، حيث يقع القرار. */

const THint = 'اربط ما كان خطؤه أنّ الطالب لم يعرف الاسم: مصطلحٌ خُلط '
            + 'بمصطلح. أمّا «طبّق القاعدة مقلوبة» فعلاجُه مثالٌ محلول — '
            + 'وبطاقةٌ هناك تُعلّمه جملةً يردّدها بلا فهم، وتُظهر '
            + 'لـdx_code علاجاً لم يقع.';

/* سطرٌ واحدٌ يحمل ما يقيسه السؤال وما يُعالجه: هدفٌ يملأ العرض، وزرُّ
   البطاقة في آخره. والقائمةُ تُفتح تحتهما بعرض البطاقة. */
function measureRow(q, locked){
  const { lab, ctl } = objectiveRow(q, locked);
  const cd = cardBtn(q);
  if(!ctl && !cd) return '';
  return `${lab}
  <div class="eq-mrow">
    <div class="eq-mob">${ctl}</div>
    <div id="qcdwrap">${cd}</div>
  </div>
  <div id="qcdbox">${cardBoxIn(q)}</div>`;
}

/* حاويتان تُعادان وحدَهما: فتحُ القائمة وربطُها لا يُعيدان رسمَ البطاقة
   كلِّها — و`repaint` تمرّ على `collect` فتُفقد موضعَ المؤشّر في نصٍّ يُكتب. */
function cardBtn(q){
  if(!LK) return '';                       // معاينةٌ لا تحرير — لا نداءَ أصلاً
  if(LK.error) return `<button class="eq-cb bad" disabled
    title="${esc(LK.error)}">🂠 تعذّر</button>`;

  /* 🔴 وسؤالٌ لم يُحفظ بعد لا يُربط: الربطُ يكتب على `id`، ولا id له.
     ويُقال في `title` ولا يُخفى الزرُّ — فالاختفاءُ يُقرأ «لا ربطَ هنا». */
  if(!q.id) return `<button class="eq-cb" disabled
    title="يُربط بعد حفظ السؤال — الربطُ يحتاج معرّفاً">🂠 بطاقة</button>`;

  const now  = LK.map[String(q.id)] || null;
  const open = !!(CD && String(CD.qid) === String(q.id));

  return `<button class="eq-cb${now ? ' on' : ''}" id="qcd" dir="auto"
    aria-expanded="${open}" aria-controls="qcdbox"
    title="${esc(now ? 'البطاقة: ' + (now.front || '') + ' — للتغيير أو الفكّ'
                     : 'اربط السؤال ببطاقته. ' + THint)}">
    🂠 ${open ? 'أغلق' : (now ? esc(now.front || '—') : 'بطاقة')}</button>`;
}

const cardBoxIn = q =>
  (LK && !LK.error && q.id && CD && String(CD.qid) === String(q.id))
    ? cardPick(q, LK.map[String(q.id)] || null) : '';

/* القائمةُ تُفتح في موضعها لا في نافذةٍ منبثقة: المؤلّف يقرأ نصَّ السؤال
   وهو يختار بطاقتَه — ولو فُتحت فوقه لحجبت ما يُقرَّر به.

   و⟨✓⟩ اقتراحٌ لا حكم: `card_key` في القاعدة تُسقط التشكيلَ وصورَ الألف
   ثمّ تبحث عن المصطلح في نصّ السؤال وخياراته (158 · ثابت ③). والمطابقُ
   يتصدّر، والبقيّةُ تظهر كاملةً — فالاقتراحُ يُسرِّع ولا يحجب. */
function cardPick(q, now){
  if(CD.err) return `<div class="eq-bar" style="border-style:dashed">
    <div class="eq-hint" style="display:block">⚠︎ ${esc(plainErr(CD.err))}</div></div>`;
  if(CD.load) return `<div class="eq-bar" style="border-style:dashed">
    <div class="status" style="padding:8px">جار تحميل بطاقات الدرس…</div></div>`;

  const rows = CD.rows || [];
  if(!rows.length) return `<div class="eq-bar" style="border-style:dashed">
    <div class="eq-hint" style="display:block">
      ${CD.lesson ? `لا بطاقاتَ على درس «${esc(CD.lesson)}» بعد`
                  : 'هذا الاختبار لا درسَ له، فلا قائمةَ بطاقاتٍ تُحصر به'}
      · والبطاقاتُ تُدرَج من محرّر البطاقات ثمّ تُوسم بدرسها.</div></div>`;

  const hit = rows.filter(r => r.match).length;
  return `<div class="eq-bar cd">
    <div class="eq-brow" style="margin-bottom:9px">
      <span class="eq-bt" dir="auto">${esc(CD.lesson || 'بطاقات الدرس')}</span>
      ${now ? `<button class="it-b" id="qcdx">✕ فكّ الربط</button>` : ''}
      <span class="eq-bs">${hit ? `⟨✓⟩ ${N(hit,'مقترح','مقترحان','مقترحات','مقترحاً')}`
                                : 'لا بطاقةَ من هذه القائمة يظهر وجهُها في نصّ السؤال'}</span>
    </div>
    ${/* والشرحُ هنا لا على سطر الهدف: يُقرأ لحظةَ الاختيار لا في كلّ
         سؤالٍ يُفتح — فالحارسُ الدائمُ يصير أثاثاً تتخطّاه العين. */''}
    <div class="eq-hint" style="display:block;margin-bottom:10px">🔑 ${esc(THint)}</div>
    <div class="cd-grid">
      ${rows.map(r => {
        const on = now && String(now.card_id) === String(r.id);
        return `<button class="cd-t${on?' on':''}${r.match?' sug':''}" data-cd="${r.id}"
                        dir="auto" title="${esc(r.back || '')}">
          ${r.match ? '<span class="cd-s">✓</span>' : ''}
          <span class="cd-f">${esc(r.front || '—')}</span>
          ${/* 🔴 ويُطوى الفراغُ دون السطر الجديد: `\s` يبتلعه، فيعود
               الخطّان إلى سطرٍ واحد — وهو ما جئنا نفكّه. */''}
          <span class="cd-b">${esc(backText(r.back || '')
                                 .replace(/[^\S\n]+/g,' ').slice(0,72))}</span>
          ${on ? '<span class="cd-on">مربوط — انقر للفكّ</span>' : ''}
        </button>`; }).join('')}
    </div></div>`;
}

/* 🆕 b215 · قائمةُ ⋮ في لوحتَي النصّ والخانة — طلبُ المالك (٥ نوفمبر): تجميعُ الخيارات في درجٍ نقطيّ.
   🔴 كانت أربعةَ أزرارٍ وثلاثةً بوزنٍ واحد، و«✕ فصل» يلاصق «تحرير» ويُنفَّذ بنقرةٍ واحدة بلا تأكيد.
   ⇒ يبقى ظاهراً الفعلُ الأوّل في كلّ لوحة، والباقي وراء نقرة. واختيارُه تقديرٌ لا قياس: المحرّر لا يسجّل الاستعمال.
   🔑 وشريطُ الأوامر خارجها عمداً: زرُّ النشر وحالُه لا يُطويان، والأدواتُ لها طيُّها (`fitKinds`).
   🔑 و`.ed-tm` بعينها لا قائمةٌ ثانية: الفتحُ وإعلانُ الحال من `<details>`، والنقرُ خارجها وEsc في editor.js.
   📌 والمعرّفاتُ هي هي: `bind` في `wire` لم يُمسّ. واسمُ الزرّ يسمّي لوحتَه لأنّ قارئ الشاشة يسمعه وحده (الهوية اللغوية §١٣ ④). */
const moreMenu = (label, items) => `<details class="ed-tm eq-more">
    <summary class="it-b" title="${esc(label)}" aria-label="${esc(label)}">${icon('more')}</summary>
    <div class="ed-tpop">${items}</div>
  </details>`;

function passageBar(q, locked){
  const p = (Z.passages||[]).find(x => String(x.id) === String(q.passage_id));
  const r = range(cur, 'passage_id');
  if(!p) return locked ? '' :
    `<button class="eq-bar add" id="addpg">＋ نصّ مشترك ${
       r.n > 1 ? `— سيشمل الأسئلة ${AR(r.from)}–${AR(r.to)}`
               : `— سيشمل السؤال ${AR(r.from)}`}</button>`;
  /* والمقفلُ يسقط منه «تحرير» و«فصل» فيبقى فعلان: قائمةٌ لهما نقرةٌ تخفي كلَّ ما في اللوحة ولا تكسب شيئاً. */
  const both = c => `<button class="${c}" id="pgrange" title="عدّل نطاق الأسئلة">⇢ النطاق</button>
        <button class="${c}" id="pairpg">⇄ اقرن الكتلة</button>`;
  return `<div class="eq-bar pg">
    <div class="eq-brow">
      <span class="eq-bs">${span(r)}</span>
      <span class="eq-bact">
        ${locked ? both('it-b') : `<button class="it-b" id="edpg">✏️ تحرير</button>
        ${moreMenu('أدوات النصّ المشترك', both('ed-tb') + `
        <button class="ed-tb" id="rmpg">✕ فصل</button>`)}`}
      </span>
    </div>
    ${p.media ? `<div style="margin-top:9px">${pgMedia(p)}</div>` : ''}
    ${p.body ? `<div class="psg" dir="auto" style="max-height:160px;margin-top:9px">
      ${fmt((p.body||'').slice(0,700))}${(p.body||'').length>700?'…':''}</div>` : ''}
  </div>`;
}

/* ═══════════ 🆕 b241 · اختيارُ الجملة (208 · ق١٦) ═══════════

   🔑 **الجملُ شرائحُ من متن النصّ المشترك بعينه** (`slice` لا كتابة) — فتطابقه حرفاً، وهو شرطُ `save_question`
      وحارسِ النشر (بلا مسافات) وشرطُ لفّها في النصّ عند الطالب (`sentenceText` · بالبحث المتتابع). ⇒ لا حقلَ
      يُكتب فيه نصُّ جملة: التقسيمُ آليّ، والتصحيحُ دمجٌ وفصلٌ بنقرة، وكلاهما شرائحُ من الشرائح.
   🔑 **والتقسيمُ بالنقطة والاستفهام والتعجّب إلا ثلاثة** — وقاعدتُه في `sentences.js` منذ b244: يقرؤها المحرّرُ
      ومسارا الاستيراد معاً، فلا تفترق نسختان. ويُعاد تصديرُها من هنا لمن استوردها من هذا الملفّ. */
export { splitSentences };

/* مواضعُ الجمل في المتن بالبحث المتتابع — `null` إن غابت واحدة (تغيّر النصُّ بعد تقسيمه) */
function sntSpans(text, list){
  const s = String(text || ''); let at = 0;
  const out = [];
  for(const o of list){
    const k = s.indexOf(o.body, at);
    if(!o.body || k < 0) return null;
    out.push({ a: k, b: k + o.body.length });
    at = k + o.body.length;
  }
  return out;
}

const pgBody = q => ((Z.passages || []).find(x => String(x.id) === String(q.passage_id)) || {}).body || '';

function sntFields(q, locked, dxSelect){
  const body = pgBody(q), list = q.options || [];
  if(!q.passage_id) return `<div class="warnbox">يُضاف نص مشترك أولاً — جمله هي خيارات هذا السؤال.</div>`;
  if(!body.trim())  return `<div class="warnbox">النص المشترك بلا متن — اختيار الجملة يحتاج نصاً مقروءاً.</div>`;
  if(!list.length)  return locked ? '' : `<button class="btn primary" id="sntsplit">✂ تقسيم النص إلى جمل</button>`;

  const drift = !sntSpans(body, list);
  return `
    ${drift ? `<div class="warnbox">تغيّر النص المشترك بعد تقسيمه — فلا يُحفظ السؤال حتى يُعاد التقسيم.</div>` : ''}
    <div class="eq-snts">${list.map((o, i) => `
      <div class="eq-snt ${o.correct ? 'ok' : ''}" data-i="${i}">
        <span class="key">${AR(i + 1)}</span>
        <span class="eq-snt-t" dir="${dirOf(o.body)}">${fmt(o.body)}</span>
        <span class="eq-snt-c">
          <label class="eq-c"><input type="checkbox" class="eq-sc" data-o="${i}"
            ${o.correct ? 'checked' : ''} ${locked ? 'disabled' : ''}> صحيحة</label>
          ${o.correct ? '' : dxSelect(o.dx, i)}
          ${locked ? '' : `${i < list.length - 1
              ? `<button class="it-b" data-merge="${i}" title="دمجها مع التي بعدها">⤓ دمج</button>` : ''}
            <button class="it-b" data-cut="${i}" title="فصلها جملتين">✂ فصل</button>`}
        </span>
      </div>`).join('')}</div>
    ${locked ? '' : `<button class="btn ghost" id="sntsplit" style="margin-top:10px">↻ إعادة التقسيم من النص</button>`}`;
}

/* أفعالُ القائمة — كلُّها تُعيد رسمَ البطاقة (`repaint`) ولا تكتب نصّاً لم يكن في المتن */
function wireSnt(q, main){
  const mark = () => { dirty = true; };              // كأختها في `wire` — محلّيّةٌ هناك
  const split = main.querySelector('#sntsplit');
  if(split) split.onclick = () => {
    if((q.options || []).some(o => o.correct || o.dx)
       && !confirm('إعادة التقسيم تمحو الصحيحة والأكواد — أتمضي؟')) return;
    q.options = splitSentences(pgBody(q)).map(t => ({ label: null, body: t, correct: false, dx: null }));
    if(q.options.length < 3) toast('في النص أقلّ من ثلاث جمل — والسؤال يحتاج ثلاثاً على الأقل');
    mark(); repaint(q);
  };

  main.querySelectorAll('.eq-sc').forEach(el => el.onchange = () => {
    const o = q.options[+el.dataset.o];
    o.correct = el.checked; o.dx = null;            // الكودُ جوابُ «لماذا تُغري وهي خاطئة؟» — يسقط مع الصواب
    mark(); repaint(q);
  });

  main.querySelectorAll('[data-merge]').forEach(el => el.onclick = () => {
    const i = +el.dataset.merge, sp = sntSpans(pgBody(q), q.options);
    if(!sp){ toast('تغيّر النص بعد تقسيمه — يُعاد التقسيم أولاً'); return; }
    const t = pgBody(q).slice(sp[i].a, sp[i + 1].b);       // بما بينهما من مسافةٍ أو سطر — شريحةٌ من المتن
    q.options.splice(i, 2, { label: null, body: t, correct: false, dx: null });
    mark(); repaint(q);
  });

  /* الفصلُ موضعُه المؤشّر: الجملةُ تُعرض في حقلٍ للقراءة، ويُوضع المؤشّر حيث تنقسم */
  main.querySelectorAll('[data-cut]').forEach(el => el.onclick = () => {
    const i = +el.dataset.cut, row = el.closest('.eq-snt'), o = q.options[i];
    row.innerHTML = `<span class="key">${AR(i + 1)}</span>
      <div style="flex:1">
        <textarea class="eq-cut" readonly dir="${dirOf(o.body)}" rows="2">${esc(o.body)}</textarea>
        <div class="eq-hint" style="display:block">يُوضع المؤشّر حيث تنقسم الجملة</div>
        <div class="nav" style="margin:6px 0 0">
          <button class="btn primary" data-cutgo>فصل هنا</button>
          <button class="btn ghost" data-cutno>إلغاء</button></div>
      </div>`;
    const ta = row.querySelector('.eq-cut');
    ta.focus(); ta.setSelectionRange(Math.floor(o.body.length / 2), Math.floor(o.body.length / 2));
    row.querySelector('[data-cutno]').onclick = () => repaint(q);
    row.querySelector('[data-cutgo]').onclick = () => {
      const p = ta.selectionStart ?? 0;
      const a = o.body.slice(0, p).trimEnd(), b = o.body.slice(p).trimStart();
      if(!a || !b){ toast('المؤشّر في طرف الجملة — يُوضع في وسطها'); return; }
      q.options.splice(i, 1, { label: null, body: a, correct: false, dx: null },
                             { label: null, body: b, correct: false, dx: null });
      mark(); repaint(q);
    };
  });

  /* والكودُ للخاطئة — بحقل `.eq-dx` نفسِه في الاختيار، فيلتقطه مستمعُه القائم في `wire` */
}

/* ═══════════ 🆕 b242 · حكمٌ ودليلُه (209 · ق١٦) ═══════════

   🔑 **الأحكامُ `J…` والجملُ `S…` خياراتٌ بمفاتيح ثابتة**، والمفتاحُ «حكمٌ ⇐ جملُه» في `q.accept.map` — فالمقبولُ ما له
      مدخلٌ في الخريطة، والمرفوضُ ما ليس له. **والمفاتيحُ لا يُعاد ترقيمُها:** الجديدُ يأخذ رقماً لم يُستعمل (`jKey`)، فلا
      تنقلب إشارةٌ في الخريطة إلى غير صاحبها حين يُحذف حكمٌ أو تُدمج جملتان.
   🔑 **والجملُ كاختيار الجملة سواءً** (`splitSentences` · `sntSpans` أعلاه): شرائحُ من المتن، تُدمج وتُفصل ولا تُكتب.
      والدمجُ يحمل إشاراتِ الجملتين إلى الجملة الجديدة (الدليلُ فيها ما زال)، والفصلُ يُسقطها (أيُّ النصفين الدليل؟ — يقوله المؤلّف).
   📌 **والأحكامُ مرقّمةٌ بأرقامٍ لا بحروف:** الطالبُ يراها مخلوطة (`get_quiz` · 209 ⑤) فحرفُ المحرّر ليس حرفَه. */
const jKey = (q, p) => p + (Math.max(0, ...(q.options || [])
  .filter(o => (o.k || '').startsWith(p)).map(o => +o.k.slice(1) || 0)) + 1);
const jShort = t => { const s = String(t || '').trim(); return s.length > 22 ? s.slice(0, 21) + '…' : (s || '—'); };

function judgeFields(q, locked, dxSelect){
  const acc = (q.accept ||= { mode: 'two', map: {} }); acc.map ||= {};
  const js = (q.options || []).filter(o => /^J/.test(o.k || ''));
  const ss = (q.options || []).filter(o => /^S/.test(o.k || ''));
  const keyed = js.filter(o => acc.map[o.k]);
  const body = pgBody(q);
  const idx = o => q.options.indexOf(o);

  const partA = `
    <label class="fl" style="margin-top:4px">الدرجة</label>
    <select id="jmode" ${locked ? 'disabled' : ''}>
      <option value="two"   ${acc.mode !== 'point' ? 'selected' : ''}>من ٠ إلى ٢ — حكمٌ مقبول بدليله ٢، وبغير دليله ١ (من R9)</option>
      <option value="point" ${acc.mode === 'point' ? 'selected' : ''}>نقطة واحدة للحكم ودليله معاً (R6–R8)</option>
    </select>
    <label class="fl" style="margin-top:16px">الأحكام — يختار الطالب واحداً منها</label>
    <div class="opts eq-opts">${js.map((o, i) => `
      <div class="eq-opt ${acc.map[o.k] ? 'ok' : ''}" dir="${dirOf(o.body)}">
        <span class="key">${AR(i + 1)}</span>
        <input class="eq-ob" data-o="${idx(o)}" dir="auto" value="${esc(o.body || '')}"
               placeholder="نصّ الحكم" ${locked ? 'disabled' : ''}>
        <label class="eq-c"><input type="checkbox" class="eq-jk" data-k="${o.k}"
          ${acc.map[o.k] ? 'checked' : ''} ${locked ? 'disabled' : ''}> يدعمه النص</label>
        ${acc.map[o.k] ? '<span class="eq-sp"></span>' : dxSelect(o.dx, idx(o))}
        ${locked ? '' : `<button class="eq-x" data-jrm="${o.k}" title="حذف الحكم">✕</button>`}
      </div>`).join('')}</div>
    ${locked ? '' : '<button class="btn ghost eq-addo" id="jadd">＋ حكم</button>'}`;

  let partB;
  if(!q.passage_id)     partB = `<div class="warnbox">يُضاف نص مشترك أولاً — جمله هي الأدلّة.</div>`;
  else if(!body.trim()) partB = `<div class="warnbox">النص المشترك بلا متن — الدليل جملة من نص مقروء.</div>`;
  else if(!ss.length)   partB = locked ? '' : `<button class="btn primary" id="jsplit">✂ تقسيم النص إلى جمل</button>`;
  else partB = `
    ${!sntSpans(body, ss) ? `<div class="warnbox">تغيّر النص المشترك بعد تقسيمه — فلا يُحفظ السؤال حتى يُعاد التقسيم.</div>` : ''}
    ${keyed.length ? '' : `<div class="eq-hint" style="display:block">يُعلَّم حكمٌ «يدعمه النص» أعلاه، فتظهر هنا خاناتُ دليله.</div>`}
    <div class="eq-snts">${ss.map((o, i) => {
      const sup = keyed.filter(j => (acc.map[j.k] || []).includes(o.k));
      return `
      <div class="eq-snt ${sup.length ? 'ok' : ''}">
        <span class="key">${AR(i + 1)}</span>
        <span class="eq-snt-t" dir="${dirOf(o.body)}">${fmt(o.body)}</span>
        <span class="eq-snt-c">
          ${keyed.map(j => `<label class="eq-c"><input type="checkbox" class="eq-sup" data-j="${j.k}" data-s="${o.k}"
              ${(acc.map[j.k] || []).includes(o.k) ? 'checked' : ''} ${locked ? 'disabled' : ''}>
              دليلُ «<bdi>${esc(jShort(j.body))}</bdi>»</label>`).join('')}
          ${sup.length === keyed.length && keyed.length ? '' : dxSelect(o.dx, idx(o))}
          ${locked ? '' : `${i < ss.length - 1
              ? `<button class="it-b" data-jmerge="${i}" title="دمجها مع التي بعدها">⤓ دمج</button>` : ''}
            <button class="it-b" data-jcut="${i}" title="فصلها جملتين">✂ فصل</button>`}
        </span>
      </div>`; }).join('')}</div>
    ${locked ? '' : `<button class="btn ghost" id="jsplit" style="margin-top:10px">↻ إعادة التقسيم من النص</button>`}`;

  return `${partA}
    <label class="fl" style="margin-top:20px">الأدلّة — جمل النص المشترك</label>
    ${partB}`;
}

function wireJudge(q, main){
  const mark = () => { dirty = true; };
  const acc  = (q.accept ||= { mode: 'two', map: {} }); acc.map ||= {};
  const Js = () => q.options.filter(o => /^J/.test(o.k || ''));
  const Ss = () => q.options.filter(o => /^S/.test(o.k || ''));
  const setSs = list => { q.options = [...Js(), ...list]; };

  /* 🔴 **تغييرُ ترتيب الخيارات لا يمرّ بـ`repaint`:** هي تقرأ الحقولَ أوّلاً (`collect`) بمواضعها **في الرسم القديم**
     (`data-o`) — فحذفُ حكمٍ يُزيح الجملَ موضعاً، ويُكتب حقلُ الحكم المحذوف في أوّل جملةٍ فيمحوها. قِيس: «S6» بلا نصّ
     في الحفظ بعد إضافة حكمٍ ثمّ حذفه. ⇒ تُقرأ الحقولُ **قبل** التغيير، ثمّ يُرسم بلا قراءة. */
  const restructure = fn => {
    collect(q); fn(); mark();
    document.getElementById("main").innerHTML = qCard(q);
    wire(q);
  };

  const md = main.querySelector('#jmode');
  if(md) md.onchange = () => { acc.mode = md.value; mark(); };

  main.querySelectorAll('.eq-jk').forEach(el => el.onchange = () => {
    const k = el.dataset.k;
    if(el.checked){ acc.map[k] ||= []; const o = q.options.find(x => x.k === k); if(o) o.dx = null; }
    else delete acc.map[k];
    mark(); repaint(q);
  });

  const add = main.querySelector('#jadd');
  if(add) add.onclick = () => {
    if(Js().length >= 5){ toast('خمسة أحكام حدّ كافٍ'); return; }
    restructure(() => { q.options = [...Js(), { k: jKey(q, 'J'), body: '', dx: null }, ...Ss()]; });
  };
  main.querySelectorAll('[data-jrm]').forEach(el => el.onclick = () => {
    if(Js().length <= 2){ toast('يلزم حكمان على الأقل'); return; }
    restructure(() => {
      q.options = q.options.filter(o => o.k !== el.dataset.jrm);
      delete acc.map[el.dataset.jrm];
    });
  });

  const split = main.querySelector('#jsplit');
  if(split) split.onclick = () => {
    const touched = Ss().some(o => o.dx) || Object.values(acc.map).some(v => v.length);
    if(touched && !confirm('إعادة التقسيم تمحو الأدلّة وأكواد الجمل — أتمضي؟')) return;
    restructure(() => {
      setSs(splitSentences(pgBody(q)).map((t, i) => ({ k: 'S' + (i + 1), body: t, dx: null })));
      Object.keys(acc.map).forEach(k => { acc.map[k] = []; });
    });
    if(Ss().length < 3) toast('في النص أقلّ من ثلاث جمل — والسؤال يحتاج ثلاثاً على الأقل');
  };

  main.querySelectorAll('.eq-sup').forEach(el => el.onchange = () => {
    const l = (acc.map[el.dataset.j] ||= []), s = el.dataset.s;
    acc.map[el.dataset.j] = el.checked ? [...new Set([...l, s])] : l.filter(x => x !== s);
    mark(); repaint(q);
  });

  main.querySelectorAll('[data-jmerge]').forEach(el => el.onclick = () => {
    const i = +el.dataset.jmerge, list = Ss(), sp = sntSpans(pgBody(q), list);
    if(!sp){ toast('تغيّر النص بعد تقسيمه — يُعاد التقسيم أولاً'); return; }
    const nk = jKey(q, 'S'), gone = [list[i].k, list[i + 1].k];
    restructure(() => {
      list.splice(i, 2, { k: nk, body: pgBody(q).slice(sp[i].a, sp[i + 1].b), dx: null });
      setSs(list);
      for(const j in acc.map){                                // الدليلُ في إحداهما ما زال في المدموجة
        const l = acc.map[j];
        if(l.some(x => gone.includes(x))) acc.map[j] = [...new Set([...l.filter(x => !gone.includes(x)), nk])];
      }
    });
  });

  main.querySelectorAll('[data-jcut]').forEach(el => el.onclick = () => {
    const i = +el.dataset.jcut, list = Ss(), o = list[i], row = el.closest('.eq-snt');
    row.innerHTML = `<span class="key">${AR(i + 1)}</span>
      <div style="flex:1">
        <textarea class="eq-cut" readonly dir="${dirOf(o.body)}" rows="2">${esc(o.body)}</textarea>
        <div class="eq-hint" style="display:block">يُوضع المؤشّر حيث تنقسم الجملة</div>
        <div class="nav" style="margin:6px 0 0">
          <button class="btn primary" data-cutgo>فصل هنا</button>
          <button class="btn ghost" data-cutno>إلغاء</button></div>
      </div>`;
    const ta = row.querySelector('.eq-cut');
    ta.focus(); ta.setSelectionRange(Math.floor(o.body.length / 2), Math.floor(o.body.length / 2));
    row.querySelector('[data-cutno]').onclick = () => repaint(q);
    row.querySelector('[data-cutgo]').onclick = () => {
      const p = ta.selectionStart ?? 0;
      const a = o.body.slice(0, p).trimEnd(), b = o.body.slice(p).trimStart();
      if(!a || !b){ toast('المؤشّر في طرف الجملة — يُوضع في وسطها'); return; }
      const ka = jKey(q, 'S'), kb = 'S' + (+ka.slice(1) + 1);
      restructure(() => {
        list.splice(i, 1, { k: ka, body: a, dx: null }, { k: kb, body: b, dx: null });
        setSs(list);
        for(const j in acc.map) acc.map[j] = acc.map[j].filter(x => x !== o.k);   // أيُّ النصفين الدليل؟ يقوله المؤلّف
      });
    };
  });
}

/* ═══════════ 🆕 b243 · الترتيب (210 · ق١٦) ═══════════

   🔑 **البنودُ تُكتب بترتيبها الصحيح — فموضعُها هو المفتاح** (210 ③): لا علامةَ «صحيحة» ولا مفتاحَ ثانٍ يُحفظ فيختلف
      عن الأوّل بصمت. والطالبُ يراها مخلوطة (`ordering_pool`)، فترتيبُ المحرّر ليس ترتيبَه.
   🔴 **والنقلُ والحذفُ والإضافةُ تغييرُ بنية** ⇒ تُقرأ الحقولُ قبله ثمّ يُرسم بلا قراءة (`restructure` · درسُ b242 في `wireJudge`).
   ♿ والتركيزُ يتبع البندَ المنقول: سهمُه في موضعه الجديد — فيُنقل بالمفاتيح خطوةً بعد خطوة. */
function ordFields(q, locked){
  const list = q.options || [];
  return `<div class="opts eq-opts">${list.map((o, i) => `
      <div class="eq-opt" dir="${dirOf(o.body)}">
        <span class="key">${AR(i + 1)}</span>
        <input class="eq-ob" data-o="${i}" dir="auto" value="${esc(o.body || '')}"
               placeholder="${i === 0 ? 'البند الأول' : 'البند ' + AR(i + 1)}" ${locked ? 'disabled' : ''}>
        ${locked ? '' : `
        <button class="it-b" data-oup="${i}" title="تقديمه" aria-label="تقديم البند ${AR(i + 1)}" ${i === 0 ? 'disabled' : ''}>↑</button>
        <button class="it-b" data-odn="${i}" title="تأخيره" aria-label="تأخير البند ${AR(i + 1)}" ${i === list.length - 1 ? 'disabled' : ''}>↓</button>
        <button class="eq-x" data-orm="${i}" title="حذف البند">✕</button>`}
      </div>`).join('')}</div>
    ${locked ? '' : '<button class="btn ghost eq-addo" id="oadd">＋ بند</button>'}`;
}

function wireOrd(q, main){
  const mark = () => { dirty = true; };
  const restructure = (fn, focus) => {
    collect(q); fn(); mark();
    document.getElementById("main").innerHTML = qCard(q);
    wire(q);
    if(focus) focus();
  };
  const at = (attr, i) => document.querySelector(`#main [${attr}="${i}"]:not([disabled])`);
  const move = (i, j) => restructure(() => {
    const o = q.options; [o[i], o[j]] = [o[j], o[i]];
  }, () => (at(j < i ? 'data-oup' : 'data-odn', j) || at(j < i ? 'data-odn' : 'data-oup', j))?.focus());

  main.querySelectorAll('[data-oup]').forEach(el => el.onclick = () => {
    const i = +el.dataset.oup; if(i > 0) move(i, i - 1);
  });
  main.querySelectorAll('[data-odn]').forEach(el => el.onclick = () => {
    const i = +el.dataset.odn; if(i < q.options.length - 1) move(i, i + 1);
  });
  main.querySelectorAll('[data-orm]').forEach(el => el.onclick = () => {
    if(q.options.length <= 3){ toast('يلزم ثلاثة بنود على الأقل'); return; }
    restructure(() => { q.options.splice(+el.dataset.orm, 1); });
  });
  const add = main.querySelector('#oadd');
  if(add) add.onclick = () => {
    if(q.options.length >= 8){ toast('ثمانية بنود حدّ كافٍ'); return; }
    restructure(() => { q.options.push({ label: null, body: '', correct: false, dx: null }); },
                () => document.querySelector(`#main .eq-ob[data-o="${q.options.length - 1}"]`)?.focus());
  };
}

/* ═══════════ الخانة — النسخ المكافئة ═══════════
   ⚠️ الخانة ليست مدى كالقسم والنصّ: النسخ قد تتباعد في الترتيب،
      فلا تُستعمل range() هنا بل بحثٌ بالمفتاح في كل الأسئلة.

   والبصمة تُحسب في الواجهة لا في القاعدة: quiz_for_edit تُرجع
   خيارات كل الأسئلة بأكوادها أصلاً — فالمقارنة بلا نداء. */

/* بصمة الفخاخ — نظير array_agg(distinct dx order by dx) في القاعدة.
   والشرط «يحمل كوداً» لا «ليس صحيحاً»: يصف ما نريده بذاته لا بما
   يصادف أن يساويه. النتيجة واحدة اليوم، والصياغة تصمد غداً.

   ⚠️ وتُرجع [] للمقاليّ — فلا تُقارَن بصمتان بلا التحقّق من وجود
      خيارات أصلاً، وإلا صار «لا اختلاف» و«لا شيء يُقارَن» سواءً. */
const fp = q => [...new Set((q.options || [])
    .map(o => o.dx).filter(Boolean))].sort();

const partners = q => !q.variant_key ? []
  : (Z.questions || []).filter(x => x.variant_key === q.variant_key && x.id !== q.id);

/* عددُ نسخ الخانة بعبارته — كان «٢ نسخ» في أربعة مواضع: المثنّى لا يُكتب رقماً وجمعاً. */
const copies = n => N(n, 'نسخة', 'نسختان', 'نسخ', 'نسخة');

const dxName = code => ((S.tree?.dx) || []).find(d => d.code === code)?.name || code;

function variantBar(q, locked){
  /* 🔓 القفل يخصّ المحتوى لا الخانة.
     تعديل نصّ سؤالٍ أُجيب عنه يكسر ربط المحاولات، أما variant_key
     فوسمُ تجميع: لا يمسّ إجابةً سابقة، وأثره في السحب القادم وحده.
     و set_variant نفسها لا تسأل عن الإجابات — فالحظر كان في الواجهة. */
  const note = locked ? `<div class="eq-bs" style="margin-top:8px;line-height:1.7">
      🔓 الخانة تُعدَّل ولو كان السؤال مقفلاً — هي وسم تجميع لا محتوى.</div>` : '';

  /* فعلا الإنشاء (mkvar · pairvar) انتقلا إلى strip() — سطرٌ واحد
     أعلى البطاقة. وهنا يبقى ما لا يُختصر: لوحةُ خانةٍ قائمة. */
  if(!q.variant_key) return '';

  /* الحكم من verdict() لا من مقارنةِ بصمتين: هي وحدها التي تميّز
     «لا اختلاف» من «لا مادّة للفحص»، وتنظر إلى النصّ والقسم والنمط. */
  const ps = partners(q);
  const v  = verdict([q, ...ps]);

  const traps = p => (p.options || []).filter(o => o.dx)
    .map(o => `<span class="chip">${esc(dxName(o.dx))}</span>`).join('');

  /* 🆕 b213 · صفٌّ لكلّ نسخة، وسطرٌ واحدٌ لنصّها (كاملاً عند الوقوف) — والحكمُ حين يكون ✅ كلمتان
     بجانب العدد: لا صفَّ له، فلا شيءَ يُعمل فيه. وما يحتاج قراءةً يبقى تحته بعرض البطاقة. */
  return `<div class="eq-bar sec">
    <div class="eq-brow">
      <span class="eq-bt">⇄ خانة ${esc(q.variant_key)}</span>
      <span class="eq-bs">${copies(ps.length + 1)} في الخانة${
        v.cls === 'ok' ? ' · ✅ متّسقة فيما يُفحص آلياً' : ''}</span>
      <span class="eq-bact">
        <button class="it-b" id="cmpv">⇄ قارِن النسخ</button>
        ${moreMenu('أدوات الخانة', `<button class="ed-tb" id="addvar">＋ نسخة قائمة</button>
        <button class="ed-tb" id="rmvar">✕ فكّ</button>`)}
      </span>
    </div>

    ${ps.map(p => `<div class="eq-brow" style="margin-top:8px">
        <span class="eq-bs">سؤال ${AR(p.position)}</span>
        <span class="eq-bt eq-fill eq-cut" dir="auto" title="${esc(p.body || '')}">${rowText(p)}</span>
        <span class="eq-vt">${traps(p)}</span>
      </div>`).join('')}

    ${v.cls === 'ok' ? ''
      : `<div class="${v.cls === 'none' ? 'eq-bs' : 'warnbox'}" style="margin-top:10px">
          ${v.icon} ${(v.fails || []).map(f => esc(f)).join('<br>')}
          ${v.cls === 'warn' && !v.manual
            ? '<br>صحّح <b>الخيار</b> لا الكود — الكود يصف المشتّت ولا يصنعه.' : ''}
        </div>`}
    ${note}
  </div>`;
}

/* ═══════════ اقتران كتلتَي نصّ ═══════════
   وحدةُ الاقتران هنا ليست السؤال بل **الكتلة**: الطالب يقرأ الفقرة
   مرّةً ويجيب أسئلتها كلها، وآلة الانتقاء تسحب النصّ كتلةً فتأخذ
   أسئلته معاً. فاقترانُ سؤالٍ بسؤال سبعُ عملياتٍ لعملٍ واحد.

   🔑 والمزاوجة بالترتيب لا بالاختيار: أوّل أسئلة النصّ بأوّل أسئلة
      نظيره — وهو الصحيح في البنود المتوازية البناء. ودورُ المؤلّف
      أن يتحقّق ويوقّع، لا أن يختار سبع مرات.

   ⚠️ ولا يلزم فكٌّ لإضافة نصٍّ ثالث: set_variant تتبنّى المفتاح
      القائم، فيُقرن p3 بـp1 فتتّسع الخانات القائمة إلى ثلاث نسخ. */

const pgQs = pid => (Z.questions || [])
  .filter(x => x.id && String(x.passage_id) === String(pid))
  .sort((a, b) => (a.position || 0) - (b.position || 0));

const pgTitle = pid => {
  const p = (Z.passages || []).find(y => String(y.id) === String(pid));
  return p ? (p.title || 'نصّ مشترك') : '—';
};

const groupOf = x => [x.id, ...partners(x).map(p => p.id)];

function pairPassage(q){
  if(dirty && !confirm("تغييرات غير محفوظة — أتتركها؟")) return;
  const n = pgQs(q.passage_id).length;
  const others = (Z.passages || []).filter(p => String(p.id) !== String(q.passage_id));

  document.getElementById("main").innerHTML = `
    <div class="card">
      <div class="qnum">⇄ اقرن كتلة «${esc(pgTitle(q.passage_id))}» بنصّ آخر</div>
      <div class="line" style="margin-bottom:6px">
        تُزاوَج الأسئلة <b>بالترتيب</b>: الأول بالأول والثاني بالثاني — فتُصنع
        ${N(n,'خانة','خانتين','خانات','خانة')} دفعة واحدة، ويسحب الاختبار نصّاً واحداً بأسئلته كلها.</div>
      <div class="eq-bs" style="margin-bottom:14px">
        ولإضافة نصّ ثالث: اقرنه بأحد المقترنَين — تتّسع الخانات ولا تحتاج فكّاً.</div>

      ${others.length ? others.map(p => {
        const m = pgQs(p.id).length;
        return `<button class="eq-bar ${m === n ? 'pg' : 'sec'}" data-pg="${p.id}"
                  style="cursor:pointer;text-align:start">
          <div class="eq-brow">
            <span class="eq-bt eq-fill" dir="auto">📖 ${esc(p.title || 'نصّ مشترك')}</span>
            <span class="eq-bs">${AR(m)} أسئلة</span>
            <span class="eq-bs">${m === n ? '✅ عدد مطابق'
              : '❌ العدد مختلف — الكتلتان غير متوازيتين'}</span>
          </div></button>`;
      }).join('') : `<div class="warnbox">لا نصّ مشترك آخر في هذا الاختبار.</div>`}

      <div class="nav" style="margin-top:16px">
        <button class="btn ghost" id="ppc">إلغاء</button>
      </div>
    </div>`;

  document.getElementById("ppc").onclick = () => render();
  document.querySelectorAll("[data-pg]").forEach(el => el.onclick = () => {
    if(pgQs(el.dataset.pg).length !== n){
      toast("الكتلتان مختلفتا العدد — لا تُزاوَجان بالترتيب"); return;
    }
    pairBlock(q, q.passage_id, el.dataset.pg);
  });
  scrollTop();
}

/* المعاينة قبل التوقيع: صفٌّ لكل مزاوجة بحكمٍ عليها */
function pairBlock(back, pidA, pidB){
  const A = pgQs(pidA), B = pgQs(pidB);
  const keyOf = id => ((Z.questions || []).find(x => x.id === id) || {}).variant_key;

  const rows = A.map((a, i) => {
    const b = B[i];
    const ids  = [...new Set([...groupOf(a), ...groupOf(b)])];
    const keys = [...new Set(ids.map(keyOf).filter(Boolean))];
    const noFp = !(a.options || []).length || !(b.options || []).length;
    const v =
        (a.kind !== b.kind)                        ? '❌ نمطان مختلفان'
      : (keys.length > 1)                          ? '❌ خانتان — فُكّ إحداهما'
      : noFp                                       ? '⬜ لا فحص آليّ'
      : (fp(a).join(' · ') !== fp(b).join(' · '))  ? '⚠️ الفخاخ غير متطابقة'
      : (keys.length === 1)                        ? `✅ تتّسع ${keys[0]} إلى ${AR(ids.length)}`
      :                                              '✅ مطابق';
    return { a, b, ids, v, ok: !v.startsWith('❌') };
  });

  const doable = rows.filter(r => r.ok).length;

  document.getElementById("main").innerHTML = `
    <div class="card">
      <div class="qnum">⇄ ${esc(pgTitle(pidA))} ↔ ${esc(pgTitle(pidB))}</div>
      <div class="line" style="margin-bottom:12px">
        ${AR(rows.length)} مزاوجة بالترتيب · <b>${AR(doable)}</b> قابلة للتنفيذ</div>

      ${rows.map((r, i) => `
        <div class="eq-bar ${r.v.startsWith('✅') ? 'pg' : 'sec'}">
          <div class="eq-brow">
            <span class="eq-bs">${AR(i + 1)}</span>
            <span class="eq-bt eq-fill" dir="auto">
              ${AR(r.a.position)}. ${esc((r.a.body || '').slice(0, 40))}</span>
            <span class="eq-bt eq-fill" dir="auto">
              ${AR(r.b.position)}. ${esc((r.b.body || '').slice(0, 40))}</span>
            <span class="eq-bs">${esc(r.v)}</span>
          </div>
          <div class="eq-brow" style="margin-top:5px">
            <span class="eq-bs">${esc(fp(r.a).join(' · ') || '—')}</span>
            <span class="eq-bs">${esc(fp(r.b).join(' · ') || '—')}</span>
          </div>
        </div>`).join('')}

      <div class="nav" style="margin-top:16px">
        ${doable ? `<button class="btn primary" id="pbgo">قرْن ${
          N(doable,'خانة','خانتين','خانات','خانة')}</button>` : ''}
        <button class="btn ghost" id="pbb">رجوع</button>
      </div>
    </div>`;

  document.getElementById("pbb").onclick = () => pairPassage(back);
  const go = document.getElementById("pbgo");
  if(go) go.onclick = async () => {
    const bad  = rows.filter(r => r.ok && r.v.startsWith('⚠️')).length;
    const none = rows.filter(r => r.ok && r.v.startsWith('⬜')).length;
    if(bad && !confirm(`${bad} مزاوجة فخاخُها غير متطابقة.\n\n` +
        "الاقتران ممكن، لكن صحّح الخيارات بعده.\n\nأتقرن؟")) return;
    if(none && !confirm(`${none} مزاوجة مقالية — لا فحص آليّ لها.\n\n` +
        "التكافؤ إعلان منك: أمتقاربة في الجنس والطول والألفة؟\n\nأتقرن؟")) return;

    const box = document.getElementById("main");
    let done = 0, fail = [];
    for(const [i, r] of rows.entries()){
      if(!r.ok) continue;
      box.innerHTML = `<div class="status">جار الاقتران… ${AR(i + 1)} من ${AR(rows.length)}</div>`;
      const v = await api.setVariant(r.ids);
      if(v.error || !v.data?.ok) fail.push(`${AR(i + 1)}: ${v.error?.message || v.data?.error}`);
      else done++;
    }
    toast(`قُرنت ${N(done,'خانة','خانتان','خانات','خانة')}${
      fail.length ? ` · وتعذّرت ${AR(fail.length)}` : ''}`);
    if(fail.length) console.warn('تعذّر اقتران:', fail);
    reload(back.id);
  };
  scrollTop();
}


/* ═══════════ اقتران مكتوبَين ═══════════
   المحرّر كان يصنع الخانة بالتكرار وحده. ومن يؤلّف البنود المتكافئة
   معاً (في JSON مثلاً) لا يملك ما ينسخه — فكان يضطرّ إلى SQL لعمليةٍ
   تربوية خالصة: إعلان أن هذين يقيسان الشيء نفسه.

   🔑 والبصمة تُعرض **قبل** الإعلان لا بعده: أن يرى المؤلّف عدم
      التطابق وهو يختار خيرٌ من أن يراه تحذيراً بعد أن أعلن.

   ── حدود set_variant كما هي في نصّها (لا كما خُمّنت):
      • تشترط اختباراً واحداً ونمطاً واحداً وسؤالين فأكثر
      • بين المحدَّدين مفتاحان مختلفان ⇒ رفض «فُكّ إحداهما أولاً»
      • مفتاحٌ واحد ⇒ **يُتبنّى فتتّسع الخانة** — ولا يُعاد توليده
      • لا مفتاح ⇒ يُولَّد من أصغر معرّف
      ⇒ فالمقترن بخانة أخرى مرشَّحٌ صالح ما دام هذا السؤال حرّاً:
        ينضمّ إليها ولا ينشئ خانة جديدة. */

function pairForm(q){
  if(dirty && !confirm("تغييرات غير محفوظة في هذا السؤال — أتتركها؟")) return;

  const mine  = fp(q).join(' · ');
  const group = new Set([q.id, ...partners(q).map(p => p.id)]);

  /* هذا السؤال حرّ ⇒ يجوز أن ينضمّ إلى خانة مرشَّحٍ قائمة.
     وهو مقترنٌ ⇒ لا يُقبل إلا مرشّحٌ حرّ، وإلا كانا خانتين فتُرفض. */
  const free  = !q.variant_key;
  const all   = (Z.questions || []).filter(x => x.id && !group.has(x.id) && x.kind === q.kind);
  /* الترتيب يقرّب النظير: القسم أولاً — فهو أقوى إشارة حين تبلغ
     أسئلة الاختبار العشرات — ثم تطابق الفخاخ، ثم اختلاف النصّ. */
  const rank = x => (((x.section || '') === (q.section || '')) ? 0 : 8)
                  + ((fp(x).join(' · ') === mine) ? 0 : 4)
                  + ((q.passage_id && x.passage_id &&
                      String(q.passage_id) !== String(x.passage_id)) ? 0 : 2);

  const cands = all.filter(x => free || !x.variant_key)
                   .sort((a, b) => rank(a) - rank(b)
                                 || (a.position || 0) - (b.position || 0));
  const taken = all.length - cands.length;

  const pgName = id => {
    const p = (Z.passages || []).find(y => String(y.id) === String(id));
    return p ? (p.title || 'نصّ مشترك') : null;
  };

  /* حكمٌ ثلاثيّ على النصّ المشترك — نظير ما في variant_report:
     نصّان مختلفان هو المقصود، ونصٌّ واحد يجعل الخانة بلا فائدة
     (النسختان تُقرآن من الفقرة نفسها)، وواحدٌ بلا نصّ سياقان مختلفان.
     ⚠️ ولا يُحكم بالنقص هنا: سؤال الكتابة بلا فقرة هو الصواب لا
        خللاً — فالمفحوص **الاتّساق** بين النسخ، لا الحاجة إلى نصّ. */
  const pgVerdict = x =>
      (!q.passage_id && !x.passage_id) ? ''
    : (!q.passage_id || !x.passage_id) ? '⚠️ أحدهما بلا نصّ — سياقان'
    : String(q.passage_id) === String(x.passage_id) ? '⚠️ النصّ نفسه'
    : '✅ نصّ آخر';

  /* بلا خيارات لا بصمة ⇒ لا يُقال «مطابق» ولا «مختلف» بل «لا فحص» */
  const noFpWith = x => !(q.options || []).length || !(x.options || []).length;
  /* 🆕 b323 · واسمُ ما لا خيارات له يتبع نمطَه: المرشّحون من نمط السؤال نفسه، والشفهيُّ لا يُسمّى «مقاليّاً» (435) */
  const freeW = q.kind === 'speaking' ? 'شفهيّ' : 'مقاليّ';

  const row = x => {
    const his  = fp(x).join(' · ');
    const noFp = noFpWith(x);
    const same = !noFp && his === mine;
    const pgv  = pgVerdict(x);
    const dif  = [
      (noFp || same) ? '' : 'الفخاخ',
      (x.difficulty || 'medium') === (q.difficulty || 'medium') ? '' : 'الصعوبة',
      (x.section || '') === (q.section || '') ? '' : 'القسم'
    ].filter(Boolean);

    return `<button class="eq-bar ${same ? 'pg' : 'sec'}" data-pair="${x.id}"
              style="cursor:pointer;text-align:start">
      <div class="eq-brow">
        <span class="eq-bt eq-fill" dir="auto">
          ${AR(x.position)}. ${esc((x.body || '').slice(0, 55))}</span>
        ${x.variant_key ? `<span class="chip g">⇄ ينضمّ إلى ${esc(x.variant_key)}
          · ${copies(partners(x).length + 2)}</span>` : ''}
        <span class="eq-bs">${
          noFp ? '⬜ لا فحص آليّ — والاثنان يُقرآن'
        : dif.length ? '⚠️ يختلف في: ' + esc(dif.join(' · '))
        : '✅ مطابق'}</span>
      </div>
      <div class="eq-brow" style="margin-top:5px">
        <span class="eq-bs" dir="auto">${esc(x.section || 'بلا قسم')}</span>
        ${pgName(x.passage_id) ? `<span class="eq-bs" dir="auto">📖 ${esc(pgName(x.passage_id))}</span>` : ''}
        ${pgv ? `<span class="eq-bs">${pgv}</span>` : ''}
      </div>
      <div class="eq-brow" style="margin-top:7px">
        ${(x.options || []).filter(o => o.dx)
            .map(o => `<span class="chip">${esc(dxName(o.dx))}</span>`).join('')
          || `<span class="eq-bs">${noFp ? `${freeW} — بلا خيارات` : 'بلا أكواد'}</span>`}
      </div>
    </button>`;
  };

  document.getElementById("main").innerHTML = `
    <div class="card">
      <div class="qnum">⇄ اقرن بسؤال قائم</div>
      <div class="line" style="margin-bottom:6px">
        الاقتران <b>إعلان</b> لا نسخ: تقول إن السؤالين يقيسان المهارة نفسها،
        فيسحب البنك واحداً منهما في كل اختبار.</div>
      <div class="line" style="margin-bottom:6px">
        فخاخ هذا السؤال: ${fp(q).map(c => `<span class="chip">${esc(dxName(c))}</span>`).join(' ')
          || ((q.options||[]).length ? '—' : `<b>${freeW} — لا بصمة تُفحص</b>`)}
        ${pgName(q.passage_id) ? ` · 📖 ${esc(pgName(q.passage_id))}` : ''}</div>
      <div class="eq-bs" style="margin-bottom:14px">
        المرشّحون مرتَّبون: قسمُك أولاً · ثم تطابق الفخاخ · ثم من كان تحت نصّ آخر —
        فنسختان تحت نصّ واحد لا تُغنيان عن قراءته مرّتين.</div>

      ${cands.length ? cands.map(row).join('') : `
        <div class="warnbox">لا سؤال صالحاً للاقتران في هذا الاختبار.
          الشرط: محفوظ · من النمط نفسه · وغير مقترن بخانة أخرى.</div>`}

      ${taken ? `<div class="eq-bs" style="margin-top:10px">
        و${N(taken,'سؤال','سؤالان','أسئلة','سؤالاً')} من النمط نفسه في خانة أخرى — ودمج خانتين ترفضه القاعدة،
        ففُكّ إحداهما أولاً.</div>` : ''}

      <div class="nav" style="margin-top:16px">
        <button class="btn ghost" id="pxc">إلغاء</button>
      </div>
    </div>`;

  document.getElementById("pxc").onclick = () => render();
  document.querySelectorAll("[data-pair]").forEach(el => el.onclick = async () => {
    const x = (Z.questions || []).find(y => y.id === +el.dataset.pair);
    const noFp = noFpWith(x);
    const msg = noFp
      ? `لا فحص آليّ لل${freeW} — التكافؤ إعلان منك.\n\n` +
        "أمتقاربان في الجنس والطول والألفة عند طالب هذا الصف؟\n\nأتقرن؟"
      : "الفخاخ غير متطابقة — النسختان لا تقيسان الشيء نفسه.\n\n" +
        "الاقتران ممكن، لكن صحّح الخيارات بعده.\n\nأتقرن؟";
    if((noFp || fp(x).join(' · ') !== mine) && !confirm(msg)) return;

    /* العضوية كاملة لا الطرفان: set_variant تتبنّى المفتاح القائم
       فلا يلزم ذلك تقنياً — لكنه يجعل النداء وصفاً للحالة النهائية
       لا حركةً عليها، فيصحّ تكراره ولا يعتمد على تفاصيلها. */
    const ids = [...group, x.id];
    const v = await api.setVariant(ids);
    if(v.error){ toast(v.error.message); return; }
    if(!v.data?.ok){ toast(v.data?.error || "تعذّر الاقتران"); return; }
    toast(`خانة ${v.data.key} — ${copies(v.data.size ?? ids.length)}`);
    reload(q.id);
  });
  scrollTop();
}

/* التكرار حركة · والاقتران إعلان — وهذا الزرّ إعلانُ الكاتب صراحةً */
async function makeVariant(q){
  if(!q.id){ toast("يُحفظ السؤال أولاً ثمّ يُصنع بديله"); return; }
  if(dirty && !confirm("تغييرات غير محفوظة في هذا السؤال — أتتركها؟")) return;

  const d = await api.duplicateQuestion(q.id);
  if(d.error){ toast(d.error.message); return; }
  if(!d.data.ok){ toast(d.data.error); return; }

  const v = await api.setVariant([q.id, d.data.id]);
  if(v.error || !v.data?.ok) toast(v.error?.message || v.data?.error || "تعذّر الاقتران");
  else toast(`أُنشئ بديل في خانة ${v.data.key} — بدّل المحتوى وأبق الفخاخ`);

  reload(d.data.id);              // تُعيد التحميل وتنتقل إلى البديل معاً
}

async function unVariant(q){
  const { data, error } = await api.clearVariant([q.id]);
  if(error){ toast(error.message); return; }
  if(!data.ok){ toast(data.error); return; }
  toast("فُكّت الخانة");
  reload(q.id);
}


/* وسائط السؤال — الأعمدة موجودة في القاعدة ولم يكن لها منفذ */
function mediaRow(q, locked){
  if(locked) return '';
  const f = (id, val, ph) => val !== null
    ? `<input class="eq-md" id="${id}" dir="ltr" value="${esc(val)}" placeholder="${ph}">` : '';
  /* 🆕 b96 · ‎eq-tool‎ لا ‎eq-tb‎: الثاني اسمُ حاوية شريط الأوامر أعلى
     الشاشة، وكان الصنفان واحداً فتغلّب تنسيقُ الزرّ على الشريط (انظر
     تعليق ‎.eq-tool‎ في screens.css). */
  return `<div class="eq-tools">
      <button class="eq-tool ${q.image?'on':''}" data-m="image">🖼️ صورة</button>
      <button class="eq-tool ${q.audio?'on':''}" data-m="audio">🎧 صوت</button>
      <button class="eq-tool ${q.video?'on':''}" data-m="video">🎬 فيديو</button>
            ${(q.kind === 'gap' || q.kind === 'cloze') && !locked
        ? `<button class="eq-tool gapbtn" id="addgap" title="أدرج فراغاً">⌷ فراغ</button>` : ''}
      <span class="eq-sep"></span>
      <button class="eq-tool" data-w="**" title="غامق"><b>B</b></button>
      <button class="eq-tool" data-w="_"  title="مائل"><i>I</i></button>
      <button class="eq-tool" data-w="__" title="مسطَّر"><u>U</u></button>
                  <span class="eq-sep"></span>
      <button class="eq-tool" data-a="\\(" data-b="\\)" title="معادلة — بترميز الكتاب العربيّ">∑</button>
      <button class="eq-tool eq-alt" data-a="\\(\\en{" data-b="}\\)" title="معادلة بالرموز اللاتينية">∑EN</button>
      <button class="eq-tool" data-a="\\frac{" data-b="}{}" title="كسر — داخل المعادلة">½</button>
      <button class="eq-tool" data-a="\\sqrt{" data-b="}"   title="جذر — داخل المعادلة">√</button>
      <button class="eq-tool" data-a="^{" data-b="}"        title="أسّ — داخل المعادلة">x²</button>
      <button class="eq-tool" data-a="_{" data-b="}"        title="سفليّ — داخل المعادلة">xₙ</button>
      <button class="eq-tool" data-a="\\left(" data-b="\\right)" title="قوسان يتمدّدان">( )</button>
    </div>
    ${f('qi', q.image ?? null, 'رابط الصورة')}
    ${f('qa', q.audio ?? null, 'رابط المقطع الصوتي')}
    ${f('qv', q.video ?? null, 'رابط الفيديو')}`;
}

/* إحاطة ما حُدِّد بعلامات التنسيق */
function wrapSel(id, mark){
  const el = document.getElementById(id); if(!el) return;
  const a = el.selectionStart ?? el.value.length, b = el.selectionEnd ?? a;
  const sel = el.value.slice(a, b) || 'نصّ';
  el.value = el.value.slice(0, a) + mark + sel + mark + el.value.slice(b);
  el.focus();
  if(el.setSelectionRange) el.setSelectionRange(a + mark.length, a + mark.length + sel.length);
}

/* إدراج قالب — طرفان مختلفان والمؤشّر بينهما.
   تُكمل wrapSel ولا تحلّ محلّها: تلك للتنسيق المتماثل (**نص**)،
   وهذه للبنى الرياضية (\frac{…}{…}) حيث الطرفان مختلفان. */
function ins(id, before, after = ''){
  const el = document.getElementById(id); if(!el) return;
  const a = el.selectionStart ?? el.value.length, b = el.selectionEnd ?? a;
  const sel = el.value.slice(a, b);
  el.value = el.value.slice(0, a) + before + sel + after + el.value.slice(b);
  el.focus();
  /* بلا تحديد ⇒ المؤشّر بين الطرفين · مع تحديد ⇒ يبقى محدَّداً
     ليُلَفّ بقالبٍ ثانٍ فوراً: \frac ثم \sqrt على البسط نفسه. */
  const p = a + before.length;
  el.setSelectionRange(p, p + sel.length);
}
/* ── المعاينة الحيّة للرياضيات ──────────────────────────────
   لا تظهر إلا حين يحوي الحقل معادلة. ⇒ ١٩٤ سؤالاً قائماً لا
   يتغيّر شكل تحريرها بشيء، ومن لا يكتب رياضيات لا يرى صندوقاً.

   🔑 ولا رسمَ هنا: نضع خرْج fmt في عنصرٍ داخل #app، فيلتقطه
      المراقب المسجَّل في start(). الممرّ الإجباريّ نفسه يخدم
      المؤلّف كما يخدم الطالب — بلا سطرٍ ثانٍ.

   ولماذا للرياضيات وحدها دون **غامق**؟ لأن `**نص**` يُقرأ مفهوماً
   في مصدره، أما \frac{-64}{9} فلا يُعرف أصحيحٌ هو إلا مرسوماً. */
const HAS_TEX = /\\\(|\\\[/;

function livePreview(id){
  const ta = document.getElementById(id);
  if(!ta) return;
  let box = null, timer = null;

  const draw = () => {
    if(!HAS_TEX.test(ta.value)){ box?.remove(); box = null; return; }
    if(!box){
      box = document.createElement('div');
      box.className = 'tex-prev';
      box.dir = 'auto';
      ta.after(box);
    }
    box.innerHTML = fmt(ta.value);
  };

  /* التأخير ٤٠٠ملّي: أثناء كتابة \frac{ يمرّ النصّ بحالاتٍ مكسورة،
     ورسمُها يُري المؤلّف أحمرَ لم يُخطئه بعد. ننتظر توقّف اليد. */
  ta.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(draw, 400);
  });
  draw();                       // عند فتح بطاقةٍ فيها معادلة أصلاً
}

/* ═══════════ الربط ═══════════ */

function wire(q){
  const mark = () => { dirty = true; };
  const main = document.getElementById("main");

  /* الحقل المقصود = آخر ما لمسه المؤلّف. وكانت "qb" مثبَّتةً، فزرّ
     التنسيق يكتب في نصّ السؤال ولو كان المؤلّف في «شرح الخطأ». */
  let field = "qb";
  ["qb","qe","qm"].forEach(id =>
    document.getElementById(id)?.addEventListener('focus', () => field = id));
  const target = () => document.getElementById(field) ? field : "qb";
   ["qb","qe","qm"].forEach(id => {
    const el = document.getElementById(id); if(el) el.oninput = mark;
    livePreview(id);                 // ← السطر الجديد الوحيد
  });
  ["qi","qa","qv"].forEach(id => {
    const el = document.getElementById(id);
    if(el) el.oninput = e => {
      q[{qi:'image',qa:'audio',qv:'video'}[id]] = e.target.value || null; mark();
    };
  });
  /* qa قد لا يكون موجوداً (زرّ 🎧 مطفأ) — attachUpload تتجاهل بصمت.
     و wire تُنادى بعد كل رسم، فالزرّ يظهر لحظة فتح الحقل. */
  attachUpload('qa', 'q' + (Z?.id ?? ''));
  /* 🆕 b282 · وصورةُ السؤال تُرفع إلى R2 كما في البطاقات ونصّ الدرس (`r2:img/q<الاختبار>-…`) — وكان حقلُها رابطاً يُلصق
     وحده، فكانت صورةُ المعلّم تمرّ بمخزنٍ خارجيّ أو بلوحة Cloudflare. والحقلُ باقٍ: اللصقُ يعمل كما كان.
     🆕 b366 · **وأُخفي الحقلان** (الصوتُ والصورة) ومعاينتُهما مكانهما، فلا لصقَ بعد اليوم (upload.js). والفيديو `qv` رابطٌ بطبعه فباقٍ. */
  attachUpload('qi', 'q' + (Z?.id ?? ''), 'image');
   
  main.querySelectorAll("[data-m]").forEach(el => el.onclick = () => {
    const k = el.dataset.m;
    q[k] = (q[k] === null || q[k] === undefined) ? '' : null;   // إظهار/إخفاء الحقل
    mark(); repaint(q);
  });
  main.querySelectorAll("[data-w]").forEach(el => el.onclick = () => {
    wrapSel(target(), el.dataset.w); mark();
  });
  main.querySelectorAll("[data-a]").forEach(el => el.onclick = () => {
    ins(target(), el.dataset.a, el.dataset.b || ''); mark();
  });
  const bind = (id, fn) => { const e = main.querySelector('#' + id); if(e) e.onclick = fn; };
  bind("addsec", () => editSection(''));
  bind("edsec",  () => editSection(q.section || ''));
  bind("rmsec",  () => applySection(null));
  bind("addpg",  () => passageForm(null));
  bind("edpg",   () => passageForm((Z.passages||[]).find(x => String(x.id) === String(q.passage_id))));
  bind("rmpg",   () => applyPassage(null));
  bind("mkvar",  () => makeVariant(q));
  bind("pairvar",() => pairForm(q));
  bind("pairpg", () => pairPassage(q));
  bind("pgrange", () => passageRange(q.passage_id));
  bind("cmpv",   () => compareVariant(q.variant_key));
  bind("addvar", () => pairForm(q));
  bind("rmvar",  () => unVariant(q));
  /* 🆕 b215 · قائمةُ ⋮ تُطوى قبل أن يعمل بندُها، فالالتقاطُ هنا لا الفقاعة: «النطاق» يفتح `prompt` يوقف الصفحة،
     و«فكّ» ينتظر الخادم — والقائمةُ مفتوحةٌ فوق النصّ طوال ذلك. والتركيزُ إلى زرّها: البندُ المنقور صار مخفيّاً. */
  main.querySelectorAll('.eq-more').forEach(d => {
    d.addEventListener('click', e => {
      if(!e.target.closest('.ed-tpop button')) return;
      d.open = false;
      d.querySelector('summary').focus({ preventScroll: true });
    }, true);
    /* 🔴 وتنفتح إلى أعلى إن لم تتّسع تحتها — قيس عند ١٤١٢×٥٧٤ (نافذةُ المالك) بقسمٍ ونصٍّ وخانة: قائمةُ الخانة تنتهي
       عند y=٦١٦، فيقع «فكّ» خارج النافذة. والقلبُ لا التمرير: الصفحةُ لا تتحرّك تحت يد المؤلّف (حكمُ b211).
       وتُقاس بعد الفتح لا قبله: القائمةُ المطويّة لا حجمَ لها. */
    d.addEventListener('toggle', () => {
      d.classList.remove('up');
      if(d.open && d.querySelector('.ed-tpop').getBoundingClientRect().bottom > innerHeight)
        d.classList.add('up');
    });
  });

  /* الهدف: يُكتب في السؤال نفسِه لا في نموذجٍ جانبيّ، و`saveQ` تقرؤه
     من `q.objective_id` فلا يحتاج سطراً في `collect`. */
  const obSel = main.querySelector('#qobj');
  if(obSel) obSel.onchange = e => {
    q.objective_id = e.target.value ? +e.target.value : null;
    obSel.classList.toggle('miss', !e.target.value);
    mark();
  };

  main.querySelectorAll(".eq-ob").forEach(el => el.oninput = e => {
    q.options[+el.dataset.o].body = e.target.value; mark();
  });
  main.querySelectorAll(".eq-dx").forEach(el => el.onchange = e => {
    q.options[+el.dataset.o].dx = e.target.value || null;
    mark();          // 🔑 164 · ولا toggle('miss'): خلوُّ الكود حالٌ لا نقص
  });
  main.querySelectorAll('input[name="corr"]').forEach(el => el.onchange = () => {
    const i = +el.dataset.o;
    /* الاختيار الواحد إسنادٌ يُلغي ما سواه · والمتعدّد تبديلُ خيارٍ وحده.
       ⚠️ والكود يُبطَل مع كل تبديل: هو جوابٌ عن «لماذا يأخذها وهي خاطئة؟»،
       فمتى صار الخيار صحيحاً سقط السؤال وسقط جوابه معه. والإبطال هنا
       لا التبديل — لأن الجواب الجديد لا يُشتقّ من القديم بحال. */
    if(q.kind === 'msq'){
      q.options[i].correct = el.checked;
      q.options[i].dx = null;
    } else {
      q.options.forEach((o, j) => { o.correct = (j === i); if(o.correct) o.dx = null; });
    }
    mark(); repaint(q);
  });
  main.querySelectorAll("[data-rm]").forEach(el => el.onclick = () => {
    const min = q.kind === 'msq' ? 3 : 2;
    if(q.options.length <= min){
      toast(min === 3 ? "الاختيار المتعدّد يحتاج ثلاثة خيارات على الأقل"
                      : "السؤال يحتاج خيارين على الأقل"); return; }
    /* 🔴 b243 · لا `repaint` بعد الحذف: هي تقرأ الحقولَ بمواضعها في الرسم القديم (`collect`)، والحذفُ يُزيحها — فيعود
       نصُّ المحذوف ويُزاح كلُّ نصٍّ عن صوابه وكوده. قِيس: حذفُ «أ» من أ ب✔ ج د جعل الصوابَ على نصّ «أ» المحذوف، وسقط «د»،
       وانتقل كودُه إلى «ج». ⇒ تُقرأ الحقولُ **قبل** الحذف ثمّ يُرسم بلا قراءة (درسُ b242 في `wireJudge`). */
    collect(q);
    q.options.splice(+el.dataset.rm, 1); mark();
    main.innerHTML = qCard(q); wire(q);
  });

  if(q.kind === 'sentence') wireSnt(q, main);        // 🆕 b241 · 208
  if(q.kind === 'judge')    wireJudge(q, main);      // 🆕 b242 · 209
  if(q.kind === 'ordering') wireOrd(q, main);        // 🆕 b243 · 210

  const ao = main.querySelector("#addo");
  if(ao) ao.onclick = () => {
    if(q.options.length >= 6){ toast("ستة خيارات حدّ كاف"); return; }
    q.options.push({ label: null, body: '', correct: false, dx: null });
    mark(); repaint(q);
  };

     /* الفراغات تُشتقّ من النصّ ⇒ حقول المقبولات تتبع الكتابة فوراً.
     ولا يُعاد رسم البطاقة كلّها لئلّا يقفز المؤشّر من مربّع النصّ.
     🆕 113 · والنمطان سواءٌ هنا: مصدرُ الفراغ نصُّ السؤال في كليهما،
        ويختلف ما يُرسَم تحته — مقبولاتٌ تُكتب، أو كلماتٌ تُختار. */
    const qb = main.querySelector("#qb");
  const cz = q.kind === 'cloze';
  if(qb && (q.kind === 'gap' || cz)){
    let last = gapCount(q.body || '');

    /* المعاينة الحيّة تستدعي دالّة الطالب نفسها — فما يُرى هو ما سيُرى. */
    const live = () => {
      q.body = qb.value;
      const lv = main.querySelector("#gaplive");
      if(lv) lv.innerHTML = gapCount(qb.value)
        ? (cz ? czLive(q) : questionText(q, [], true))
        : `<span class="eq-hint">${cz ? 'الجملة وفراغاتها تُكتب أعلاه'
                                      : '…هكذا يراه الطالب'}</span>`;
    };

    qb.oninput = () => {
      mark();     // 🆕 b342 · هذا المستمعُ يحلّ محلّ `oninput = mark` أعلاه، فكان تعديلُ النصّ وحده يضيع بلا سؤال
      const n = gapCount(qb.value);
      if(n !== last){
        /* حذفُ فراغٍ من الوسط يترك فجوة ⇒ يُعاد الترقيم فوراً،
           فلا يرى المؤلّف {{2}} و{{3}} بلا {{1}}. */
        const p = qb.selectionStart ?? qb.value.length;
        let i = 0;
        const v = qb.value.replace(/\{\{\d+\}\}/g, () => `{{${++i}}}`);
        if(v !== qb.value){ qb.value = v; qb.setSelectionRange(p, p); }
        last = n;
        collect(q); q.body = qb.value;
        const box = main.querySelector("#gapbox");
        /* ⚠️ والحقول تُعاد وتُربط معاً: إعادةُ الرسم وحدها تُنتج حقولاً
           مرئيّةً لا مستمعَ لها — يكتب فيها المؤلّف ولا يصل شيءٌ
           إلى الكائن، ولا يظهر العطل إلا عند الحفظ. */
        if(box){
          box.innerHTML = cz ? clozeFields(q, false) : gapFields(q, false);
          if(cz) wireCloze();
        }
      }
      live();
    };

    /* ── حقول «إكمال من قائمة» ────────────────────────────────
       آلةُ المزاوجة نفسها (wire2) بفارقين: لا بندَ يُضاف أو يُحذف —
       الفراغُ يُولد ويموت في النصّ وحده — والمفتاح الأيسر رقمُ فراغٍ. */
    function wireCloze(){
      const box = main.querySelector("#gapbox"); if(!box) return;
      const redraw = () => { box.innerHTML = clozeFields(q, false); wireCloze(); mark(); };

      /* نصُّ الكلمة — في صفّها أو في الزائد سواء. والمفتاح في data-bk
         فلا تنقطع إشارةٌ إليه حين يُحرَّر حرفٌ من نصّها (112). */
      box.querySelectorAll(".mt-mb,.mt-sb").forEach(el => el.oninput = () => {
        const b = (q.bank || []).find(x => x.k === el.dataset.bk);
        if(!b) return;
        b.t = el.value;
        if(el.value.trim()) el.classList.remove('miss');
        if(el.dataset.bk) box.querySelectorAll(`option[value="${CSS.escape(b.k)}"]`)
           .forEach(op => op.textContent = el.value);
        mark();
      });

      box.querySelectorAll(".mt-wt,.mt-wc").forEach(el => el.onchange = () => {
        el.classList.toggle('miss', !el.value);
        collect(q); mark();
      });

      /* صفُّ الخلط يُدرَج في موضعه ولا يُعاد الرسم: صفٌّ ناقص يُتجاوَز
         في collect، فإعادةُ الرسم تُخفيه فورَ ظهوره. */
      /* 🔑 الزرّ صار في رأس الخليّة ⇒ يُذيَّل بالخليّة ولا يُسبَق بالزرّ:
         beforebegin كان سيدسّ الصفَّ **داخل الرأس** بجوار الحقل. */
      box.querySelectorAll("[data-aw]").forEach(el => el.onclick = () => {
        el.closest('.cz-cell')?.insertAdjacentHTML('beforeend',
          mtWrongRow(q.bank || [], el.dataset.aw, '', '', false, L_CLOZE));
        wireCloze(); mark();
      });

      box.querySelectorAll(".mt-rmw").forEach(el => el.onclick = () => {
        el.closest('.mt-wrow')?.remove(); collect(q); mark();
      });

      /* حذفُ كلمةٍ زائدة: تُسقَط من القائمة ويُرفَع كلُّ خلطٍ يشير إليها.
         وتركُه يُنتج مفتاحاً يشير إلى لا شيء — وهو الصمت. */
      box.querySelectorAll(".mt-rmb").forEach(el => el.onclick = () => {
        collect(q);
        const k = el.dataset.bk; if(!k) return;
        q.bank = (q.bank || []).filter(b => b.k !== k);
        if(q.wrong){
          Object.keys(q.wrong).forEach(key => {
            if(key.split(':')[1] === k) delete q.wrong[key]; });
          if(!Object.keys(q.wrong).length) q.wrong = null;
        }
        redraw();
      });

      const ab = box.querySelector("#addbank");
      if(ab) ab.onclick = () => {
        if((q.bank || []).length >= 12){ toast("اثنتا عشرة كلمة حدّ كاف"); return; }
        collect(q);
        (q.bank = q.bank || []).push({ k: mtKey('b', czBankKeys(q)), t: '' });
        redraw();
        box.querySelector('.mt-chip:last-of-type .mt-sb')?.focus();
      };
    }
    if(cz) wireCloze();

    const ag = main.querySelector("#addgap");
    if(ag) ag.onclick = () => {
      /* الرقم يُحسب فلا يُخطئ المؤلّف في التتابع.
         والإدراج عند المؤشّر لا في الذيل — فالفراغ يقع حيث يريد. */
      const p = qb.selectionStart ?? qb.value.length;
      let v = qb.value.slice(0,p) + '{{§}}' + qb.value.slice(p);
      let i = 0;
      v = v.replace(/\{\{(\d+|§)\}\}/g, () => `{{${++i}}}`);   // ترقيمٌ شامل
      qb.value = v;
      qb.focus();
      const after = v.indexOf('}}', p) + 2;
      qb.setSelectionRange(after, after);
      qb.dispatchEvent(new Event('input'));   // يُشغّل ما سبق ⇒ لا تكرار
      mark();
    };
  }
  /* ── المزاوجة ──────────────────────────────────────────────
     112 · لا مربّعَ عمودٍ يُعاد تقطيعُه، ولا معاينةً تكرّر ما يُحرَّر.
     الصندوقُ واحد، وكلُّ تغييرٍ في بنيته (إضافةُ مقابلٍ أو بندٍ أو حذفُه)
     يُعيد رسمَه بعد collect — فالمفاتيحُ في الكائن لا في الـDOM. */
  if(q.kind === 'matching'){
    const box = main.querySelector("#mtbox");

    const redraw = () => { box.innerHTML = matchFields(q, false); wire2(); mark(); };

    function wire2(){
      if(!box) return;

      /* نصُّ البند — يُكتب في الكائن ولا يُعاد الرسم (لئلّا يقفز المؤشّر) */
      box.querySelectorAll(".eq-ob").forEach(el => el.oninput = () => {
        const o = q.options?.[+el.dataset.o];
        if(o) o.body = el.value;
        mark();
      });

      /* 🔑 نصُّ المقابل — في صفّه أو في الزائد سواء. ولا شيء ينقطع:
         المفتاح في data-bk والنصُّ وحده يتغيّر. وهذا موضعُ العطل
         الأوّل في 112، وقد زال. */
      box.querySelectorAll(".mt-mb,.mt-sb").forEach(el => el.oninput = () => {
        const b = (q.bank || []).find(x => x.k === el.dataset.bk);
        if(!b) return;
        b.t = el.value;
        /* يُرفع الوسمُ لحظةَ الكتابة، ولا يُوضَع هنا: وضعُه على كلّ
           فراغٍ يُحمّر سؤالاً بكراً بأكمله — والإنذارُ الدائم لا يُرى. */
        if(el.value.trim()) el.classList.remove('miss');
        /* قوائمُ «الخلط المتوقَّع» تعرض النصَّ نفسه ⇒ تُحدَّث في موضعها */
        if(el.dataset.bk) box.querySelectorAll(`option[value="${CSS.escape(b.k)}"]`)
           .forEach(op => op.textContent = el.value);
        mark();
      });

      /* .miss تُرفع لحظة الاختيار — فالحقلُ الناقص يبقى ظاهراً وحده */
      box.querySelectorAll(".mt-wt,.mt-wc").forEach(el => el.onchange = () => {
        el.classList.toggle('miss', !el.value);
        collect(q); mark();
      });

      /* الصفُّ يُدرَج في الصفحة ولا يُعاد الرسم: صفٌّ فارغ لا يبقى
         بعد collect (يُتجاوَز)، فلو أعدنا الرسم لاختفى فور ظهوره. */
      box.querySelectorAll("[data-aw]").forEach(el => el.onclick = () => {
        el.insertAdjacentHTML('beforebegin',
          mtWrongRow(q.bank || [], el.dataset.aw, '', '', false));
        wire2(); mark();
      });

      box.querySelectorAll(".mt-rmw").forEach(el => el.onclick = () => {
        el.closest('.mt-wrow')?.remove(); collect(q); mark();
      });

      /* حذفُ بند: المفاتيحُ لا تُزاح — يُسقَط مفتاحُه ومعه خلطُه وحدهما.
         وكان هذا الموضعُ يُعيد ترقيم wrong_map يدوياً لئلّا يُنسَب خلطُ
         بندٍ إلى جاره. زال المنطقُ لأن زالت علّتُه. */
      box.querySelectorAll("[data-rmp]").forEach(el => el.onclick = () => {
        if((q.options || []).length <= 3){
          toast("المزاوجة تحتاج ثلاثة بنود على الأقل"); return; }
        collect(q);
        const k    = el.dataset.rmp;
        const mate = (q.accept?.pairs || {})[k];
        q.options = (q.options || []).filter(o => o.k !== k);
        if(q.accept?.pairs) delete q.accept.pairs[k];

        /* 🆕 ويذهب مقابلُه الصحيح معه — فالصفُّ وحدةٌ واحدة. إلا أن
           يشير إليه بندٌ آخر (اقترانٌ مشترك جاء من استيراد)، فيبقى. */
        const still = Object.values(q.accept?.pairs || {}).includes(mate);
        if(mate && !still) q.bank = (q.bank || []).filter(b => b.k !== mate);

        if(q.wrong){
          Object.keys(q.wrong).forEach(key => {
            const [ik, bk] = key.split(':');
            if(ik === k || (bk === mate && !still)) delete q.wrong[key]; });
          if(!Object.keys(q.wrong).length) q.wrong = null;
        }
        redraw();
      });

      /* حذفُ مقابل: يُسقَط من البنك، ويُيتَّم كلُّ ما أشار إليه — فيُرفَع
         معه صراحةً. وتركُه يُنتج مفتاحاً يشير إلى لا شيء، وهو الصمت. */
      box.querySelectorAll(".mt-rmb").forEach(el => el.onclick = () => {
        collect(q);
        const k = el.dataset.bk; if(!k) return;
        q.bank = (q.bank || []).filter(b => b.k !== k);
        if(q.accept?.pairs)
          Object.keys(q.accept.pairs).forEach(ik => {
            if(q.accept.pairs[ik] === k) delete q.accept.pairs[ik]; });
        if(q.wrong){
          Object.keys(q.wrong).forEach(key => {
            if(key.split(':')[1] === k) delete q.wrong[key]; });
          if(!Object.keys(q.wrong).length) q.wrong = null;
        }
        redraw();
      });

      const ab = box.querySelector("#addbank");
      if(ab) ab.onclick = () => {
        if((q.bank || []).length >= 12){ toast("اثنا عشر مقابلاً حدّ كاف"); return; }
        collect(q);
        (q.bank = q.bank || []).push({ k: mtKey('b', mtBankKeys(q)), t: '' });
        redraw();
        box.querySelector('.mt-chip:last-of-type .mt-sb')?.focus();
      };

      /* بندٌ جديد: يُضاف وحدَه، و mtEnsure تُولّد مقابلَه عند الرسم —
         فموضعُ الاقتران واحد، ولا يُكتب مرّتين. */
      const ap = box.querySelector("#addprompt");
      if(ap) ap.onclick = () => {
        if((q.options || []).length >= 8){ toast("ثمانية بنود حدّ كاف"); return; }
        collect(q);
        (q.options = q.options || []).push(
          { k: mtKey('i', mtItemKeys(q)), label:null, body:'', correct:false, dx:null });
        redraw();
        box.querySelector('.mt-item:last-of-type .eq-ob')?.focus();
      };
    }

    wire2();
  }

  const sq = main.querySelector("#sq"); if(sq) sq.onclick = () => saveQ(q);
  const dq = main.querySelector("#dq"); if(dq) dq.onclick = () => dupQ(q);
  const nv = main.querySelector("#nv"); if(nv) nv.onclick = () => newVersion(q);
  /* «i» تفتح الشرح في موضعه — والحالة في aria-expanded لا في صنفٍ
     موازٍ، فقارئ الشاشة يقرأ ما يراه المبصر. */
  const nvi = main.querySelector("#nvi");
  if(nvi) nvi.onclick = () => {
    const d = main.querySelector("#nvd");
    d.hidden = !d.hidden;
    nvi.setAttribute('aria-expanded', String(!d.hidden));
  };
  const xq = main.querySelector("#xq"); if(xq) xq.onclick = () => delQ(q);
  const vq = main.querySelector("#voidq"); if(vq) vq.onclick = () => voidQ({ id: q.id, body: q.body });
  const mu = main.querySelector("#mvup"); if(mu) mu.onclick = () => moveQ(-1);
  const md = main.querySelector("#mvdn"); if(md) md.onclick = () => moveQ(+1);
  wireCardRow(q);
}

/* ═══════════ أفعالُ زرِّ البطاقة ═══════════
   وتُربط بعد كلِّ رسمٍ للحاوية وحدَها، لا بعد رسم البطاقة فقط — فالفتحُ
   والربطُ يُعيدان الحاوية، ولو بقي الربطُ في `wire` لعملت النقرةُ مرّةً
   ثمّ مات الزرُّ صامتاً. */
function wireCardRow(q){
  const w = document.getElementById("qcdwrap");
  const x = document.getElementById("qcdbox");
  if(!w) return;

  const b = w.querySelector("#qcd");
  if(b) b.onclick = () => {
    if(CD && String(CD.qid) === String(q.id)){ CD = null; paintCardRow(q); return; }
    openCardPick(q);
  };
  if(!x) return;

  const u = x.querySelector("#qcdx");
  if(u) u.onclick = () => applyCardLink(q, null);

  x.querySelectorAll("[data-cd]").forEach(el => el.onclick = () => {
    const id  = +el.dataset.cd;
    const now = LK.map[String(q.id)];
    /* النقرةُ على المربوط تفكّه — زرٌّ واحدٌ يُبدّل حاله، لا زرّان. */
    applyCardLink(q, (now && String(now.card_id) === String(id)) ? null : id);
  });
}

/* الزرُّ وصندوقُه يُعادان معاً: حالُ الزرِّ («أغلق» ⇄ وجهُ البطاقة) تتبع
   فتحَ الصندوق، فرسمُ أحدهما دون الآخر يُنتج زرّاً يكذب على ما تحته. */
function paintCardRow(q){
  const w = document.getElementById("qcdwrap");
  const x = document.getElementById("qcdbox");
  if(!w || !x) return;
  w.innerHTML = cardBtn(q);
  x.innerHTML = cardBoxIn(q);
  wireCardRow(q);
}

async function openCardPick(q){
  CD = { qid: q.id, load: true }; paintCardRow(q);
  const { data, error } = await api.questionCards(q.id);
  /* ⚠️ والمؤلّف قد بدّل السؤالَ وهو ينتظر — فالجوابُ يُرمى إن لم يعد له موضع. */
  if(!CD || String(CD.qid) !== String(q.id)) return;
  CD = error || !data
     ? { qid: q.id, err: error?.message || 'تعذّر تحميل بطاقات الدرس' }
     : { qid: q.id, rows: data.cards || [], lesson: data.lesson || null };
  paintCardRow(q);
}

async function applyCardLink(q, card){
  const { data, error } = await api.linkQuestionCard(q.id, card);
  if(error){ toast(error.message); return; }
  if(card === null) delete LK.map[String(q.id)];
  else LK.map[String(q.id)] = { question_id: q.id, card_id: data.card_id, front: data.front };
  CD = null;                               // الفعلُ وقع ⇒ تُغلق القائمة
  paintCardRow(q);
  toast(card === null ? "فُكّ الربط" : "رُبطت البطاقة: " + (data.front || ''));
}

/* إعادة رسم الوسط وحده — فلا يفقد الشريط موضعه */
function repaint(q){
  collect(q);
  document.getElementById("main").innerHTML = qCard(q);
  wire(q);
}

/* حقول «إكمال الناقص» — عددُها يُشتقّ من {{n}} في نصّ السؤال،
   فيراها المؤلّف تظهر وتختفي وهو يكتب. لا عمود يتفارق مع النصّ. */
function gapFields(q, locked){
  const n = gapCount(q.body || '');
  if(!n) return `<div class="eq-hint" style="display:block;padding:14px 0">
    لا فراغ بعد — يُكتب <code>{{1}}</code> في نصّ السؤال أعلاه.</div>`;

  const slots = q.accept?.slots || [];
  const rows = Array.from({length:n}, (_,i) => `
    <label class="fl">الفراغ ${AR(i+1)} — المقبولات، والبدائل بينها <b>|</b> *</label>
    <input class="gp-acc" data-i="${i}" dir="auto" ${locked?'disabled':''}
           value="${esc((slots[i]||[]).join(' | '))}"
           placeholder="45 | £45 | forty-five">`).join("");

  const ord = n > 1 ? `
    <label class="eq-ck" style="display:flex;gap:9px;margin-top:13px;align-items:center">
      <input type="checkbox" id="gpord" ${locked?'disabled':''}
             ${q.accept?.ordered === false ? '' : 'checked'}>
      <span>الترتيب ملزم — أزل العلامة إن قُبلت الإجابات بأيّ ترتيب</span></label>` : '';

  const w = Object.entries(q.wrong || {}).map(([k,v]) => `${k} = ${v}`).join('\n');

  return `${rows}${ord}
    <label class="fl" style="margin-top:18px">أخطاء متوقّعة وأكوادها — اختياريّ</label>
    <textarea id="gpw" dir="ltr" style="min-height:78px" ${locked?'disabled':''}
      placeholder="1:30 = RTR">${esc(w)}</textarea>
    <div class="eq-hint" style="display:block;margin-top:6px;line-height:1.8">
      سطر لكل خطأ، والرقم قبل النقطتين رقم الفراغ.
      واتركه فارغاً إن لم تتوقّع خطأ بعينه — تُقاس الأخطاء الشائعة لاحقاً من إجابات الطلاب.</div>`;
}
/* ═══════════ حقول المزاوجة ═══════════
   🔑 المبدأ الحاكم نفسه: المشتّت وتشخيصه صفٌّ واحد. والمشتّت هنا
      **اقترانٌ** لا خيار — فلا يُعرف إلا بطرفيه. ولذلك يسكن الكودُ
      تحت بنده مباشرةً: تكتب البند، وتختار صوابه، وتسأل في اللحظة
      نفسها «بأيّ مقابلٍ سيلتبس؟» فتضع كوده.
      ولو أُخفي في مربّعٍ أسفل الصفحة لصار واجباً إدارياً يُملأ آخر الوقت.

   🆕 112 · والهُويّةُ حلّت محلَّ النصّ والموضع:
     · البندُ يحمل k يولّده المحرّر ويعبر الحفظ  ⇒ إعادةُ الترتيب لا تُزيح كوداً
     · المقابلُ عنصرٌ في bank له k  ⇒ تحريرُ نصّه لا يقطع إشارةً إليه
     · accept.pairs { مفتاح البند: مفتاح المقابل }
     · wrong_map   { "مفتاح البند:مفتاح المقابل": كود }

   ولذلك زال منطقُ الإزاحة عند الحذف (كان يُعيد ترقيم wrong_map يدوياً):
   المفتاحُ لا يُزاح، فلا شيء يُصحَّح بعده. */

/* مفتاحٌ قصيرٌ فريدٌ داخل السؤال. والبادئة تقول ما هو عند القراءة. */
const mtKey = (pre, taken) => {
  let n = 1;
  while(taken.has(pre + n)) n++;
  const k = pre + n; taken.add(k); return k;
};
const mtItemKeys = q => new Set((q.options || []).map(o => o.k).filter(Boolean));
const mtBankKeys = q => new Set((q.bank    || []).map(b => b.k).filter(Boolean));

/* 🔧 ترميمُ ما جاء بلا مفاتيح — سؤالٌ أُلّف قبل 112، أو استيرادٌ خام.
   يُدعى عند الرسم: فيفتحه المؤلّف فيُبنى مفتاحُه، ويحفظه فيثبت.

   🆕 ويضمن أيضاً أنّ **لكلّ بندٍ مقابلَه الصحيح** — فالصفُّ في المحرّر
      هو الاقتران نفسه، لا بندٌ يُختار له صوابٌ من قائمة. وبندٌ بلا
      صوابٍ (سؤالٌ قديم · استيرادٌ ناقص · بندٌ أُضيف الآن) يُولَّد له
      مقابلٌ فارغ: **يُرى فراغاً يُملأ لا صمتاً يُحفظ** — و save_question
      ترفض المقابلَ الفارغ، فالفراغ هنا إنذارٌ صادق.
   ⚠️ وهي **مُتماثلة**: ما اقترن لا يُعاد اقترانُه، فلا تتكاثر المقابلات
      مع كلّ رسم. */
function mtEnsure(q){
  const ik = mtItemKeys(q), bk = mtBankKeys(q);
  (q.options || []).forEach(o => { if(!o.k) o.k = mtKey('i', ik); });
  (q.bank    || []).forEach(b => { if(!b.k) b.k = mtKey('b', bk); });

  q.accept = q.accept || {};
  const pairs = q.accept.pairs = q.accept.pairs || {};
  const have  = new Set((q.bank || []).map(b => b.k));
  (q.options || []).forEach(o => {
    if(pairs[o.k] && have.has(pairs[o.k])) return;
    const b = { k: mtKey('b', bk), t: '' };
    (q.bank = q.bank || []).push(b);
    have.add(b.k);
    pairs[o.k] = b.k;
  });
}

/* مقابلُ البند الصحيح — الكائن لا المفتاح، فالنصُّ يُحرَّر في موضعه */
const mtMate = (q, ik) => (q.bank || []).find(b => b.k === (q.accept?.pairs || {})[ik]);

const mtBankSel = (bank, cls, val, ik, ph, locked) => `
  <select class="${cls}${val ? '' : ' miss'}" data-ik="${esc(ik)}" ${locked?'disabled':''}>
    <option value="">— ${ph} —</option>
    ${bank.map(b => `<option value="${esc(b.k)}"${b.k === val ? ' selected' : ''}
      >${esc(b.t)}</option>`).join("")}
  </select>`;

const mtDxSel = (val, locked) => {
  const dx = (S.tree?.dx) || [];
  const fams = [...new Set(dx.map(d => d.family || 'عام'))];
  return `
    <select class="mt-wc${val ? '' : ' miss'}" ${locked?'disabled':''}>
      <option value="">— التشخيص —</option>
      ${fams.map(f => `<optgroup label="${esc(f)}">
        ${dx.filter(d => (d.family||'عام')===f).map(d =>
          `<option value="${esc(d.code)}"${d.code===val ? ' selected' : ''}>${esc(d.name)}</option>`).join("")}
      </optgroup>`).join("")}
    </select>`;
};

const mtWrongRow = (bank, ik, bkey, code, locked, L = L_MATCH) => `
  <div class="mt-wrow" data-ik="${esc(ik)}">
    <span class="mt-rail">↳</span>
    <span class="mt-cap">${L.wrongCap}</span>
    ${mtBankSel(bank, 'mt-wt', bkey, ik, L.wrongPh, locked)}
    ${locked ? '<span></span>' : `<button class="eq-x mt-rmw" title="احذف هذا الخلط">✕</button>`}
    <span></span>
    <span class="mt-cap">فالتشخيص</span>
    ${mtDxSel(code, locked)}
    <span></span>
  </div>`;

/* شريطُ القياس — نصيحةٌ كانت تُقرأ فصارت حُكماً يُرى.
   🔑 والمقابلُ الزائد ليس زينة: بلا زائدٍ يُحلّ البندُ الأخير بالاستبعاد،
      فيُصيبه من يجهله ولا يُسجَّل له كود — وصمتُ التشخيص أخطر من خطئه. */
/* 🆕 113 · وتسميتان لبنيةٍ واحدة. والمزاوجةُ و«إكمال من قائمة» شيءٌ
   واحد في القاعدة (bank بمفاتيح · accept.pairs · wrong «طرف:طرف»)
   ويختلفان في الاسم وحده: بندٌ ومقابل هناك، وفراغٌ وكلمة هنا.
   ⇒ تُمرَّر التسمياتُ ولا تُنسخ الشيفرة — فالنسختان تتفارقان دائماً،
   وهو الداء الذي وُلدت render_q.js لدفعه. */
const L_MATCH = {
  one:'بند', two:'بندان', many:'بنود',
  pool1:'مقابل', pool2:'مقابلان', poolN:'مقابلات',
  spN:'مقابلات زائدة', sp2:'مقابلان زائدان', sp1:'مقابل زائد',
  sp0:'لا مقابل زائداً',
  lack:'المقابلات أقلّ من البنود', last:'البند الأخير',
  spare:'مقابلات زائدة', spareOf:'لا بند لها — وهي التي تمنع حلّ البند الأخير بالاستبعاد',
  chip:'مقابل زائد', addSp:'＋ مقابل زائد', delSp:'احذف المقابل الزائد',
  wrongCap:'إن زاوجه بـ', wrongPh:'المقابل الخاطئ' };

const L_CLOZE = {
  one:'فراغ', two:'فراغان', many:'فراغات',
  pool1:'كلمة', pool2:'كلمتان', poolN:'كلمات',
  spN:'كلمات زائدة', sp2:'كلمتان زائدتان', sp1:'كلمة زائدة',
  sp0:'لا كلمة زائدة',
  lack:'الكلمات أقلّ من الفراغات', last:'الفراغ الأخير',
  spare:'كلمات زائدة', spareOf:'لا فراغ لها — وهي التي تمنع حلّ الفراغ الأخير بالاستبعاد',
  chip:'كلمة زائدة', addSp:'＋ كلمة زائدة', delSp:'احذف الكلمة الزائدة',
  wrongCap:'إن اختار', wrongPh:'الكلمة الخاطئة' };

/* العددُ والمعدود — تُفرد العربية وتُثنّي وتجمع، و«٢ كلمات» خطأٌ
   يقرؤه المعلّم في كلّ سؤال. والمثنّى يُغني عن رقمه فلا يُسبَق به. */
const cnt = (n, L1, L2, LN) => n === 1 ? L1 : n === 2 ? L2 : `${AR(n)} ${LN}`;

function mtCount(n, m, L = L_MATCH){
  const sp = m - n;
  const say = sp > 2 ? `${AR(sp)} ${L.spN}`
            : sp === 2 ? L.sp2
            : sp === 1 ? L.sp1
            : sp === 0 ? L.sp0 : L.lack;
  return `<span class="mt-count${sp > 0 ? '' : ' warn'}">
      ${cnt(n, L.one, L.two, L.many)} &nbsp;—&nbsp;
      ${cnt(m, L.pool1, L.pool2, L.poolN)} &nbsp;—&nbsp; ${say}</span>
    <span class="mt-note">${sp > 0
      ? 'الزائد يمنع حلّ الأخير بالاستبعاد.'
      : `بلا زائد يُصيب ${L.last} من يجهله — ولا يُسجَّل له كود.`}</span>`;
}

/* المقابلاتُ الزائدة — لا بندَ لها، وهي **ميزةُ السؤال لا حشوُه**:
   بلا زائدٍ يُحلّ البندُ الأخير بالاستبعاد، فيُصيبه من يجهله ولا
   يُسجَّل له كود. وصمتُ التشخيص أخطر من خطئه. */
function mtSpares(q, locked, L = L_MATCH){
  const used  = new Set(Object.values(q.accept?.pairs || {}));
  const spare = (q.bank || []).filter(b => !used.has(b.k));
  return `
    <div class="mt-spare">
      <div class="mt-spare-h">
        <label class="fl" style="margin:0">${L.spare}</label>
        <span class="mt-note">${L.spareOf}</span>
      </div>
      <div class="mt-spares">
        ${spare.map(b => `
          <span class="mt-chip">
            <input class="mt-sb${b.t.trim() ? '' : ' miss'}" data-bk="${esc(b.k)}"
                   dir="auto" value="${esc(b.t)}" placeholder="${L.chip}"
                   ${locked?'disabled':''} aria-label="${L.chip}">
            ${locked ? '' : `<button class="eq-x mt-rmb" data-bk="${esc(b.k)}"
                                     title="${L.delSp}">✕</button>`}
          </span>`).join("")}
        ${locked ? '' : `<button class="mt-addb" id="addbank">${L.addSp}</button>`}
      </div>
    </div>`;
}

/* ═══ الشبكة: صفٌّ لكلّ اقتران ═══
   🔴 كان العرضُ عمودَ بنودٍ وقائمةَ مقابلاتٍ منفصلة، فيُنشئ المؤلّف
      المقابلات أوّلاً ثم يعود يختار لكلّ بندٍ صوابَه من قائمةٍ منسدلة.
      وهي **خطوةُ ربطٍ لا وجودَ لها في ذهنه**: هو يفكّر «التشبيه ←
      مشابهةٌ بأداة» دفعةً واحدة. ⇒ الصفُّ هو الاقتران: البندُ يساره
      مقابلُه، ويُكتبان معاً.
   ⚠️ والترتيب هنا للتأليف وحده: get_quiz تخلط عمودَ المقابلات
      بـ md5(بذرة‖السؤال‖مفتاح المقابل) — **بالمفتاح لا بالموضع**،
      فلا يقفز مقابلٌ أمام الطالب إن حُرِّر نصُّه بين محاولتين. */
function matchFields(q, locked){
  mtEnsure(q);
  const bank = q.bank || [];

  /* wrong_map مفتاحُها "مفتاح البند:مفتاح المقابل" ⇒ تُجمَّع تحت بندها */
  const wrongBy = {};
  Object.entries(q.wrong || {}).forEach(([k, code]) => {
    const m = /^([A-Za-z0-9_-]{1,16}):([A-Za-z0-9_-]{1,16})$/.exec(k); if(!m) return;
    (wrongBy[m[1]] = wrongBy[m[1]] || []).push({ b: m[2], code });
  });

  const rows = (q.options || []).map((p, i) => {
    const mate = mtMate(q, p.k) || { k:'', t:'' };
    return `
    <div class="mt-item" data-ik="${esc(p.k)}">
      <div class="mt-line">
        <span class="key">${AR(i+1)}</span>
        <input class="eq-ob" data-o="${i}" dir="auto" value="${esc(p.body||'')}"
               placeholder="نصّ البند" ${locked?'disabled':''}>
        <span class="mt-arrow" aria-hidden="true">←</span>
        <input class="mt-mb${(p.body||'').trim() && !mate.t.trim() ? ' miss' : ''}" data-bk="${esc(mate.k)}"
               dir="auto" value="${esc(mate.t)}" placeholder="مقابلُه الصحيح"
               ${locked?'disabled':''} aria-label="مقابل البند ${AR(i+1)}">
        ${locked ? '<span></span>'
                 : `<button class="eq-x" data-rmp="${esc(p.k)}" title="احذف البند">✕</button>`}
      </div>
      ${(wrongBy[p.k] || []).map(w => mtWrongRow(bank, p.k, w.b, w.code, locked)).join("")}
      ${locked ? '' : `<button class="mt-addw" data-aw="${esc(p.k)}">＋ خلط متوقَّع</button>`}
    </div>`;
  }).join("");

  return `
    <div class="mt-meta">${mtCount((q.options||[]).length, (q.bank||[]).length)}
      <span class="mt-note">والترتيب هنا للتأليف — يرى الطالب المقابلات مخلوطة.</span>
    </div>
    <div class="mt-tbl">
      <div class="mt-hdr">
        <span>#</span><span>البند</span><span></span><span>مقابلُه الصحيح</span><span></span>
      </div>
      ${rows}
    </div>
    ${locked ? '' : `<button class="btn ghost eq-addo" id="addprompt">＋ بند</button>`}
    ${mtSpares(q, locked)}`;
}


/* ═══════════ حقول «إكمال من قائمة» ═══════════
   🔑 البنيةُ مزاوجةٌ موضعُ بنودها الجملة: القائمةُ [{k,t}] بمفاتيح،
      و accept.pairs { رقم الفراغ: مفتاح الكلمة }، و wrong
      { "رقم الفراغ:مفتاح الكلمة": كود }. ولذلك تُعاد هنا آلةُ المزاوجة
      نفسها بتسمياتٍ أخرى (L_CLOZE) — لا شيفرةٌ موازية.

   🔴 والفرق الجوهريّ عن «إكمال الناقص»: هناك المجالُ مفتوح والطالب
      يكتب، فلا يُشخَّص خطؤه إلا إن خمّن المؤلّفُ حرفَ ما سيُكتب — ولهذا
      wrong في gap ناقصةٌ بطبيعتها. وهنا الاختيارُ مغلق: كلُّ كلمةٍ في
      القائمة ليست صواباً **مشتّتٌ معلومٌ باسمه**، فيسعها كودُها.
      وذاك سببُ وجود النمط، لا زينةً في عرضه.

   ⚠️ والصفُّ لا زرَّ حذفٍ له: الفراغُ يُحذف من **النصّ** لا من الجدول.
      وزرٌّ يحذف صفّاً بينما مصدرُه سطرٌ فوقه يُنتج جدولاً يكذب على نصّه. */

/* 🔴 وسقط «سياقُ الفراغ» الذي كان يتصدّر كلَّ صفّ (‎…This is a ▭‎):
   الجملةُ مكتوبةٌ بحرفها في الصندوق فوقه، ومرسومةٌ بخاناتها في المعاينة
   تحته ⇒ ثالثةٌ لا تزيد علماً. **ورقمُ الفراغ وحده يكفي للإشارة إليه**،
   وهو ما يُرسَل في المفتاح أصلاً. وكلُّ تكرارٍ يُنفق عرضاً ويُعلّم القارئ
   أن يقفز الصفَّ كلَّه. */

/* المعاينة: **السؤالُ كاملاً كما يراه الطالب** — قائمةُ الكلمات وجملتُها.
   وموضعُها ذيلُ الصياغة لا صدرُها: أعلى الشاشة موضعُ ما يُكتب، وأسفلُها
   موضعُ ما يُراجَع. والمؤلّف يكتب أوّلاً ثم ينظر ماذا صنع. */
const czLive = q => questionText(q, {}, true);

/* 🔧 ترميمٌ متماثل — نظيرُ mtEnsure:
     · كلُّ كلمةٍ بمفتاح                · لكلّ فراغٍ كلمتُه الصحيحة
     · وفراغٌ حُذف من النصّ يسقط مفتاحُه وخلطُه معه
   وكلمةُ فراغٍ محذوفٍ لا تُمحى بل تصير زائدة: المؤلّف كتبها، وحذفُها
   من تحت يده أشدُّ من بقائها ظاهرةً في صندوق الزائد. */
function czEnsure(q){
  const bk = czBankKeys(q);
  (q.bank || []).forEach(b => { if(!b.k) b.k = mtKey('b', bk); });

  q.accept = q.accept || {};
  const pairs = q.accept.pairs = q.accept.pairs || {};
  const have  = new Set((q.bank || []).map(b => b.k));
  const n     = gapCount(q.body || '');

  for(let i = 1; i <= n; i++){
    const k = String(i);
    if(pairs[k] && have.has(pairs[k])) continue;
    const b = { k: mtKey('b', bk), t: '' };
    (q.bank = q.bank || []).push(b);
    have.add(b.k);
    pairs[k] = b.k;
  }

  /* مفتاحٌ لفراغٍ لم يعد في النصّ: يُقرأ أبداً ولا يُصاب، و save_question
     ترفضه. ⇒ يُسقَط ناطقاً لا يُترك صامتاً. */
  Object.keys(pairs).forEach(k => { if(!(+k >= 1 && +k <= n)) delete pairs[k]; });
  if(q.wrong){
    Object.keys(q.wrong).forEach(key => {
      const i = +key.split(':')[0];
      if(!(i >= 1 && i <= n)) delete q.wrong[key];
    });
    if(!Object.keys(q.wrong).length) q.wrong = null;
  }
}

const czBankKeys = q => new Set((q.bank || []).map(b => b.k).filter(Boolean));
const czMate = (q, k) => (q.bank || []).find(b => b.k === (q.accept?.pairs || {})[k]);

function clozeFields(q, locked){
  const n = gapCount(q.body || '');
  if(!n) return `<div class="eq-hint" style="display:block;padding:14px 0">
    لا فراغ بعد — يُكتب <code>{{1}}</code> و<code>{{2}}</code> في نصّ السؤال أعلاه،
    أو بزرّ «⌷ فراغ».</div>`;

  czEnsure(q);
  const bank = q.bank || [];

  const wrongBy = {};
  Object.entries(q.wrong || {}).forEach(([k, code]) => {
    const m = /^([1-9][0-9]*):([A-Za-z0-9_-]{1,16})$/.exec(k); if(!m) return;
    (wrongBy[m[1]] = wrongBy[m[1]] || []).push({ b: m[2], code });
  });

  /* خليّةٌ لكلّ فراغٍ برقمه — لا صفٌّ بعرض الصفحة لحقلٍ كلمتُه واحدة.
     والشبكةُ تتبع العرض (‎auto-fill‎): عمودان في الشاشة الواسعة وواحدٌ في
     الضيّقة، فتُرى المفاتيحُ كلُّها دفعةً واحدة كما يُقرأ مفتاحُ إجابة.
     🔑 والخلطُ المتوقَّع **داخل خليّته** لا في مربّعٍ أسفل الصفحة: المشتّتُ
        وتشخيصُه فكرةٌ واحدة، وتكتبه وأنت تفكّر بأيّ كلمةٍ سيلتبس هذا
        الفراغ بعينه. */
  const cells = Array.from({length:n}, (_, i) => {
    const k = String(i + 1);
    const mate = czMate(q, k) || { k:'', t:'' };
    return `
    <div class="cz-cell" data-ik="${esc(k)}">
      <div class="cz-head">
        <span class="key">${AR(i+1)}</span>
        <input class="mt-mb${mate.t.trim() ? '' : ' miss'}" data-bk="${esc(mate.k)}"
               dir="auto" value="${esc(mate.t)}" placeholder="الكلمة الصحيحة"
               ${locked?'disabled':''} aria-label="كلمة الفراغ ${AR(i+1)}">
        ${locked ? '' : `<button class="mt-addw cz-addw" data-aw="${esc(k)}"
                                 title="بأيّ كلمة سيلتبس هذا الفراغ؟">＋ خلط متوقَّع</button>`}
      </div>
      ${(wrongBy[k] || []).map(w =>
          mtWrongRow(bank, k, w.b, w.code, locked, L_CLOZE)).join("")}
    </div>`;
  }).join("");

  return `
    <div class="mt-meta">${mtCount(n, bank.length, L_CLOZE)}
      <span class="mt-note">والترتيب هنا للتأليف — يرى الطالب الكلمات مخلوطة.</span>
    </div>
    <label class="fl" style="margin-top:2px">كلمة كلّ فراغ برقمه *</label>
    <div class="cz-grid">${cells}</div>
    ${mtSpares(q, locked, L_CLOZE)}`;
}

/* جمع ما في الحقول إلى الكائن قبل أي إعادة رسم أو حفظ */
function collect(q){
  const main = document.getElementById("main");
  const v = id => main.querySelector('#' + id)?.value ?? null;
  if(v("qb") !== null) q.body = v("qb");
  if(v("qe") !== null) q.explanation = v("qe");
  if(v("qm") !== null) q.model = v("qm");
  if(v("qi") !== null) q.image = v("qi") || null;
  if(v("qa") !== null) q.audio = v("qa") || null;
  if(v("qv") !== null) q.video = v("qv") || null;
   main.querySelectorAll(".eq-ob").forEach(el => {
    const o = q.options?.[+el.dataset.o];      // حقلٌ لخيارٍ حُذف ⇒ يُتجاوز
    if(o) o.body = el.value;
  });
  if(q.kind === 'gap'){
    const slots = [];
    main.querySelectorAll(".gp-acc").forEach(el =>
      slots[+el.dataset.i] = el.value.split('|').map(s=>s.trim()).filter(Boolean));
    const ord = main.querySelector("#gpord");
    q.accept = { ordered: ord ? ord.checked : true, slots };

    // "1:30 = RTR" — الرقم قبل النقطتين رقمُ الفراغ
    const w = {};
    (main.querySelector("#gpw")?.value || '').split('\n').forEach(ln => {
      const m = ln.match(/^\s*(\d+\s*:\s*.+?)\s*=\s*([A-Z_]+)\s*$/);
      if(m) w[m[1].replace(/\s*:\s*/, ':')] = m[2];
    });
    q.wrong = Object.keys(w).length ? w : null;
  }
  /* 🆕 113 · والنمطان فرعٌ واحد: بنيتُهما في القاعدة واحدة (bank
     بمفاتيح · accept.pairs · wrong «طرف:طرف»)، ويختلفان في مصدر
     المفتاح الأيسر وحده — بندٌ هناك ورقمُ فراغٍ هنا. وفرعان متطابقان
     يتفارقان عند أوّل إصلاح يقع في أحدهما. */
  if(q.kind === 'matching' || q.kind === 'cloze'){
    /* 🔑 112 · النصوص تُقرأ من الرقائق والمفاتيحُ تبقى كما هي.
       وكان العمودُ مربّعَ نصّ يُعاد تقطيعُه كلَّ ضغطة مفتاح، فينقطع
       كلُّ ما يشير إلى سطرٍ عُدِّل — صامتاً. والرقاقةُ تحمل مفتاحها
       في data-bk، فتحريرُ نصّها لا يمسّ شيئاً سواه. */
    const byKey = new Map((q.bank || []).map(b => [b.k, b]));
    main.querySelectorAll('.mt-mb,.mt-sb').forEach(el => {
      const b = byKey.get(el.dataset.bk);
      if(b) b.t = el.value;
    });

    /* 🔑 و accept.pairs لا تُقرأ من الـDOM بعد اليوم: صارت **بنيةَ
       الصفّ** لا اختياراً فيه — البندُ ومقابلُه في سطرٍ واحد، فمن
       يملك الحقيقة هو الكائن. وكانت تُبنى من قوائمَ منسدلة، فلو
       غابت القائمةُ من الشاشة (لأيّ سبب) لخرجت المفاتيحُ فارغة. */
    q.accept = { pairs: { ...(q.accept?.pairs || {}) } };

    /* صفٌّ ناقصٌ (بلا مقابلٍ أو بلا كود) يُتجاوَز ولا يُحفَظ — فالمؤلّف
       يفتح صفّاً ثم يعدل عنه، ولا يُرفَض حفظُه لأجل نيّةٍ لم تكتمل. */
    const w = {};
    main.querySelectorAll(".mt-wrow").forEach(row => {
      const t = row.querySelector('.mt-wt')?.value || '';
      const c = row.querySelector('.mt-wc')?.value || '';
      if(t && c) w[row.dataset.ik + ':' + t] = c;
    });
    q.wrong = Object.keys(w).length ? w : null;
  }}


/* ═══════════ العمليات ═══════════ */

/* 🔑 الأنماط التي تحمل مفاتيحَها في question_keys لا في options.
   تُقرأ في ثلاثة مسارات: الحفظ · التصدير · الاستيراد — وواحدٌ منها
   تخلّف عن الآخرَين مرّةً فعلاً (112). فصار الشرطُ اسماً لا نسخاً. */
const KEYED = new Set(['gap','matching','cloze','judge']);   // 🆕 b242 · والحكمُ ودليلُه مفتاحُه في accept (209)

async function saveQ(q){
  collect(q);
  const { data, error } = await api.saveQuestion({
    id: q.id ?? null, quiz: Z.id, kind: q.kind, body: q.body,
    position: cur + 1,
    /* 🔴 ‎o.k‎ لازمٌ ولا يُسقَط: save_question ترفض بندَ مزاوجةٍ بلا
       مفتاح («كل بندٍ يحتاج مفتاحاً ثابتاً»). وكان يُسقَط هنا منذ 112
       ⇒ **لا تُحفَظ مزاوجةٌ من المحرّر قطّ**، والرفضُ يظهر إشعاراً
       عابراً عند الحفظ وحده — فيُنسب إلى القاعدة لا إلى هذا السطر.
       وفي سائر الأنماط ‎k‎ غيرُ معرَّف ⇒ JSON يُسقطه، فلا أثر له. */
    options: (q.options || []).map(o => ({
      k: o.k, label: o.label, body: o.body, correct: !!o.correct, dx: o.dx })),
    explanation: q.explanation, model: q.model,
    passage: q.passage_id, objective: q.objective_id, section: q.section,
    points: q.points, lang: q.lang, difficulty: q.difficulty,
    image: q.image, video: q.video, audio: q.audio,
    /* 🔴 KEYED لا شرطٌ يُكتب في ثلاثة مواضع: سقط 'matching' من هذا
       السطر مرّةً (112) فعاد الاستيرادُ بلا مفاتيحَ ولا تشخيص وبلا شكوى،
       ثمّ كاد يسقط 'cloze' (113). ⇒ اسمٌ واحد يُضاف إليه النمط مرّة. */
    accept: KEYED.has(q.kind) ? q.accept : null,
    wrong:  KEYED.has(q.kind) ? q.wrong  : null,
    bank:   KEYED.has(q.kind) ? q.bank   : null });

  if(error){ toast(error.message); return; }
  if(!data.ok){ toast(data.error); return; }
  dirty = false;
  toast("حُفظ السؤال");
  reload(data.id);
}

async function addQuestion(kind){
  if(dirty && !confirm("تغييرات غير محفوظة — أتتركها؟")) return;
  const blank = {
    mcq:   { id:null, kind:'mcq',   body:'', answered:0, explanation:'',
             options: [0,1,2,3].map(i => ({ label:null, body:'', correct:i===0, dx:null })) },
    msq:   { id:null, kind:'msq',   body:'', answered:0, explanation:'',
             options: [0,1,2,3].map(i => ({ label:null, body:'', correct:i<2,   dx:null })) },
         gap:   { id:null, kind:'gap',   body:'', answered:0, explanation:'', options:[],
             accept:{ ordered:true, slots:[] }, wrong:{}, bank:null },
    /* 113 · الفراغُ هو البند ⇒ options فارغةٌ أبداً، والمفاتيحُ أرقامُ
       الفراغات. و czEnsure تُولّد لكلّ فراغٍ كلمتَه عند أوّل رسم. */
    cloze: { id:null, kind:'cloze', body:'', answered:0, explanation:'', options:[],
             accept:{ pairs:{} }, wrong:{}, bank:[] },
    matching:{ id:null, kind:'matching', body:'', answered:0, explanation:'',
             options: [0,1,2].map(() => ({ label:null, body:'', correct:false, dx:null })),
             accept:{ pairs:{} }, wrong:{}, bank:[] },   // 112 · بالهُويّة
    /* 🆕 b241 · 208 · الجملُ تُولَّد من النصّ المشترك بزرّ «تقسيم النص» — فتبدأ فارغة */
    sentence:{ id:null, kind:'sentence', body:'', answered:0, explanation:'', options:[] },
    /* 🆕 b242 · 209 · حكمان يُكتبان، والجملُ من النصّ المشترك بزرّ التقسيم، والدرجةُ ٠–٢ افتراضاً (من R9) */
    judge:   { id:null, kind:'judge', body:'', answered:0, explanation:'',
               options: [{ k:'J1', body:'', dx:null }, { k:'J2', body:'', dx:null }],
               accept: { mode:'two', map:{} } },
    /* 🆕 b243 · 210 · ثلاثة بنودٍ تُكتب بترتيبها الصحيح — وهو المفتاح */
    ordering:{ id:null, kind:'ordering', body:'', answered:0, explanation:'',
               options: [0,1,2].map(() => ({ label:null, body:'', correct:false, dx:null })) },
    essay: { id:null, kind:'essay', body:'', answered:0, model:'', options:[] },
    /* 🆕 b323 · 435 · الشفهيُّ قالبُه المقاليّ: إجابةٌ نموذجيّة ولا خيارات — والجوابُ تسجيلٌ يرفعه الطالب */
    speaking:{ id:null, kind:'speaking', body:'', answered:0, model:'', options:[] }
  };
  Z.questions.push(blank[kind] || blank.mcq);
  // b326 · حركة الانتقال الباقية من السؤال الأوّل تطوي قائمة الثاني إن أعاد المعلّم فتحها سريعاً.
  cur = Z.questions.length - 1; dirty = true; render('keep');
  focusMain('instant');
}

/* ═══════════ الترتيب ═══════════
   🔑 المدى = من يشارك السؤالَ نصَّه المشترك. ومن لا نصّ له، مداه
      إخوته الذين لا نصّ لهم. وبهذا القيد وحده تبقى كتلة النصّ
      متجاورة — و range() في شريطَي القسم والنصّ تقرأ **مدى
      متجاوراً**، فسهمٌ حرٌّ يُخرج سؤالاً من كتلته يشقّ المدى نصفين،
      فتصير أداة التعليق تُعلّق بعضَ ما تعرضه. */
function scopeIdx(){
  const qs = Z.questions || [];
  const k  = qs[cur]?.passage_id ?? null;
  return qs.map((x, i) => ((x.passage_id ?? null) === k ? i : -1))
           .filter(i => i >= 0);
}

/* 🔴 والذي يراه الطالب ترتيبُ **خانات** لا أسئلة: get_quiz ترتّب
   الخانة بأصغر موضعٍ بين نسخها — المِرساة. فنسخةٌ لها توأمٌ أسبق،
   ترتيبُ كتلتها بكارةٌ لا تصل إلى أحد. والصمتُ هنا أسوأ من العجز:
   المؤلّف يرتّب نصّه الثالث بعناية ويظنّ أنه رتّب اختباراً. */
function orderLead(q){
  if(!q.variant_key) return null;
  const ms = members(q.variant_key);
  if(ms.length < 2) return null;
  const lead = ms.reduce((a, b) => (a.position || 0) <= (b.position || 0) ? a : b);
  return lead.id === q.id ? null : lead;
}

function moveBar(q){
  const sc = scopeIdx();
  if(sc.length < 2) return '';
  const at    = sc.indexOf(cur);
  const where = q.passage_id            ? '📖 ' + esc(pgTitle(q.passage_id))
              : (Z.passages||[]).length ? 'أسئلة بلا نصّ'
                                        : 'الاختبار';
  const lead = orderLead(q);
  return `<div class="qmove">
      <button class="qmv" id="mvup" ${at === 0 ? 'disabled' : ''}
        title="ارفعه داخل ${where}">▲</button>
      <button class="qmv" id="mvdn" ${at === sc.length - 1 ? 'disabled' : ''}
        title="أنزله داخل ${where}">▼</button>
      <span class="qmv-s">${AR(at + 1)} من ${AR(sc.length)} · ${where}</span>
    </div>
    ${lead ? `<div class="eq-bs" style="margin:-7px 0 13px;line-height:1.8">
      ⚠️ نسخة تابعة — مِرساة هذه الخانة في
      ${lead.passage_id ? '📖 ' + esc(pgTitle(lead.passage_id)) : 'سؤال بلا نصّ'}
      عند الموضع ${AR(lead.position)}. رتّبْ هناك ليصل الأثر إلى الطالب.
    </div>` : ''}`;
}

async function moveQ(dir){
  const qs = Z.questions || [];
  const sc = scopeIdx(), at = sc.indexOf(cur), j = sc[at + dir];
  if(j === undefined) return;

  if(qs.some(x => !x.id)){
    toast("يُحفظ السؤال الجديد أولاً — الترتيب يحتاج معرّفاً"); return; }
  if(dirty && !confirm("تغييرات غير محفوظة — أتتركها؟")) return;

  const me  = qs[cur].id;
  const ids = qs.map(x => x.id);
  [ids[cur], ids[j]] = [ids[j], ids[cur]];      // تبديلٌ داخل المدى

  const { data, error } = await api.reorderQuestions(Z.id, ids);
  if(error){ toast(error.message); return; }
  if(!data.ok){ toast(data.error); return; }

  dirty = false;
  toast(`صار ${AR(at + dir + 1)} في مدى ${AR(sc.length)}`);
  reload(me);                                   // البؤرة تتبع السؤال لا الرقم
}
async function dupQ(q){
  if(!q.id){ toast("يُحفظ السؤال أولاً ثمّ يُكرَّر"); return; }
  const { data, error } = await api.duplicateQuestion(q.id);
  if(error){ toast(error.message); return; }
  if(!data.ok){ toast(data.error); return; }
  toast("كُرّر السؤال بخياراته وأكواده");
  reload(data.id);
}


/* ✎ الإصدار الجديد — الجواب عن معضلة «سؤالٌ أُجيب عنه لا يُعدَّل».
   القديم يتقاعد ولا يُمحى، فتبقى إجاباته وتشخيصها صادقة عمّا رآه
   الطالب. والوريث يولد في موضعه وخانته، فارغاً من الإجابات ⇒ قابلاً
   للتحرير بكل قواعد save_question. */
async function newVersion(q){
  if(!confirm(
    `إصدار جديد من هذا السؤال؟\n\n` +
    `• يتقاعد الحاليّ وتبقى إجاباته ${AR(q.answered)} سليمة\n` +
    `• تحلّ محلّه نسخة قابلة للتحرير في موضعه وخانته\n` +
    `• لا يتغيّر شيء في وجه الاختبار`)) return;

  const { data, error } = await api.retireQuestion(q.id);
  if(error){ toast(error.message); return; }
  if(!data.ok){ toast(data.error); return; }

  toast(`أُنشئ الإصدار · ${N(data.answers_kept,'إجابة محفوظة','إجابتان محفوظتان','إجابات محفوظة','إجابة محفوظة')}` +
        (data.reviews_moved ? ` · ${AR(data.reviews_moved)} مراجعة انتقلت` : ''));
  await reload(data.id);
  loadOld();
}

async function delQ(q){
  if(!q.id){ Z.questions.splice(cur,1); cur = Math.max(0, cur-1); dirty=false; render(); return; }
  if(!confirm("حذف هذا السؤال؟")) return;
  const { data, error } = await api.deleteQuestion(q.id);
  if(error){ toast(error.message); return; }
  if(!data.ok){ toast(data.error); return; }
  toast("حُذف السؤال");
  cur = Math.max(0, cur - 1);
  await reload();
  loadOld();                                    // حذفُ الوريث يُعيد سلفَه من التقاعد
}

/* 🆕 b342 · الإبطال — للحيّ المُجاب عنه من بطاقته، وللمتقاعد من ذيل القائمة. والمتقاعدُ لا يُحرّك السؤالَ المفتوح. */
async function voidQ(q){
  if(dirty && !confirm("تغييرات غير محفوظة في هذا السؤال — أتتركها؟")) return;
  const here = Z.id, me = Z.questions[cur]?.id;
  if(!await voidDialog(q) || Z?.id !== here) return;
  if(!q.retired) cur = Math.max(0, cur - 1);
  else if(OLD) OLD.rows = OLD.rows.filter(x => x.id !== q.id);
  await reload(q.retired ? me : undefined);
  loadOld();
}

/* بعد الرسم لا قبله: أكثرُ الاختبارات بلا متقاعد، فلا ينتظر فتحُ المحرّر سؤالاً عنه */
async function loadOld(){
  if(!canVoid(Z)) return;
  const here = Z.id, r = await countedOld(here);
  if(Z?.id !== here) return;
  OLD = r;
  const box = app.querySelector('.eq-list');
  if(!box) return;
  box.querySelector('.eq-old')?.remove();
  box.insertAdjacentHTML('beforeend', oldFoot());
  wireOld(box);
}

/* إعادة التحميل من القاعدة — فتتحدّث الجاهزية وعدّاد الإجابات معاً */
async function reload(focusId){
  const { data } = await api.quizForEdit(Z.id);
  if(data?.ok){
    Z = data;
    if(focusId){
      const i = Z.questions.findIndex(x => x.id === focusId);
      if(i >= 0) cur = i;
    }
    cur = Math.min(cur, Math.max(0, Z.questions.length - 1));
  }
  dirty = false; render();
}


/* ═══════════ المعاينة ═══════════
   بفئات شاشة الطالب نفسها (.psg .qtext .opts .opt .key) — فما
   يراه المؤلّف هو ما سيراه الطالب، لا محاكاةً له.
   ولا تُسجَّل محاولة: النقر يُبرز الخيار ولا يُرسل شيئاً. */

let pv = 0;

/* الخروجُ من المعاينة: إلى التحرير لمن جاء منه، وإلى المصادر لمن لا تحرير له */
const pvBack = () => pvOnly === 'form' ? openQuiz(ctx.course, ctx.lesson)
                   : pvOnly ? openItems(ctx.course, ctx.lesson) : render();

/* 🆕 b286 · **التنقّلُ في المعاينة لا يرمي المؤلّفَ إلى أعلى الصفحة** (طلبُ المالك ١٢ ديسمبر: «للوصول إلى سؤالٍ قد يكون
   الأخير لا بدّ من استعراض الأسئلة كلّها من البداية … وعند التالي تقفز الشاشة لأعلى الصفحة وهو أمرٌ مزعج»).
   فبابان: `preview()` للدخول — يبدأ من أعلى الصفحة كما كان، و`pvGo(i)` للتنقّل داخلها — بالتالي والسابق وشريطِ الأرقام —
   يُبقي موضعَ التمرير حيث هو، فيبقى زرُّ «التالي» تحت إصبع من ضغطه، والشريطُ في مكانه لمن قفز منه.
   ⚠️ و`preview` بلا وسيط «أبقِ الموضع» عن قصد: كانت تُعلَّق على `onclick` مباشرةً، وحدثٌ صادقٌ كان سيُقرأ «نعم» فتُفتح
      المعاينةُ من منتصف الصفحة. */
function preview(){ pvDraw(false); }

/* 🆕 b343 · **«تجربة كاملة»** (463): الاختبارُ على شاشة الطالب نفسِها (quiz.js · `startTrial`) بدرجته وتغذيته الراجعة، ولا يُسجَّل شيء.
   🔒 ولمن يحرّره وحده، وهو حارسُ القاعدة (`can_edit_quiz`): النتيجةُ تكشف الصواب. ومن دخل ليعاين (`pvOnly === true`) لا زرَّ له.
   ⛔ ولا للبنك (لا يفتحه الطالبُ كاملاً) ولا لمحطّات القياس (لا نتيجةَ يراها الطالبُ فيها) — والقاعدةُ تردّهما.
   ⚠️ والتجربةُ تقرأ المحفوظ: تعديلٌ لم يُحفظ يُنبَّه عليه، ويبقى في المحرّر كما هو بعد العودة. */
const canTry = () => pvOnly !== true && !Z.tool && Z.role !== 'bank' && ctx?.course?.station !== true;

async function tryFull(en){
  if(dirty && !confirm('لديك تعديلات لم تُحفظ، فلن تظهر في التجربة. بدء التجربة بدونها؟')) return;
  const b = document.getElementById('pvTry'), label = b.textContent;
  const h = document.getElementById('head').textContent, s = document.getElementById('subhead').textContent;
  b.disabled = true; b.textContent = 'جار التحضير…';
  try{
    const { startTrial } = await import('./quiz.js');
    await startTrial({ quiz: Z.id, en, from: b, back: () => {
      nav('editor'); setWide(true); head(h, s);
      preview();
      document.getElementById('pvTry')?.focus({ preventScroll: true });
    } });
  }catch(e){ toast(plainErr(e?.message || e)); }
  if(b.isConnected){ b.disabled = false; b.textContent = label; }
}
const pvGo = i => { pv = i; pvDraw(true); };

function pvDraw(keep){
  const qs = Z.questions || [];
  if(!qs.length){
    /* 🔴 ومن دخل للمعاينة وحدها لا محرِّرَ تحته يرجع إليه — فلو اكتُفي
       بالتنبيه بقيت شاشة «جار التحميل» معلّقةً: صمتٌ يُصدَّق. */
    if(!pvOnly){ toast("لا أسئلة للمعاينة"); return; }
    const fm = pvOnly === 'form';
    app.innerHTML = `
      <div class="crumb" id="pvx">→ ${fm ? 'رجوع إلى التركيب' : 'مصادر الدرس'}</div>
      <div class="card" style="text-align:center;padding:32px">
        <div style="font-size:2.2rem;margin-bottom:12px">📝</div>
        <div class="rev-q">${fm ? 'النموذج بلا سطور بعد' : 'هذا الاختبار بلا أسئلة بعد'}</div>
        <div class="line">${fm ? 'تُضاف السطور من بنوك المادة.' : 'يضع الأسئلةَ فريقُ الإشراف.'}</div>
      </div>`;
    document.getElementById("pvx").onclick = () => pvBack();
    scrollTop();
    return;
  }
  pv = Math.min(pv, qs.length - 1);
  const q = qs[pv];
  const p = (Z.passages||[]).find(x => String(x.id) === String(q.passage_id));

  /* 🆕 b142 · الثابت ⑨: المعاينةُ تُري ما يراه الطالب — ولسانُها لسانُ صفحته هو:
     ورقةُ التسكين تتبع الورقة (أداةٌ أي محطّة · `Z.tool`)، وما عداها يتبع **المادّة** (🆕 b288 · `pageEN` في quiz.js): اختباراتُ
     الموادّ الإنجليزيّة تُفتح للطالب بالإنجليزيّة يساراً، وكانت عربيّةً فكانت المعاينةُ عربيّة.
     ⚠️ ولو عُلِّق على لغة الأسئلة **لكذبت المعاينة** في اختبارٍ إنجليزيّ الأسئلة من مادّةٍ عربيّة. وكذبُ المعاينة أسوأ من غيابها.
     📌 والإطارُ حولها عربيٌّ عمداً (فُتات الطريق · لافتة المعاينة · شريط الأرقام): ذاك خطابُ المؤلّف لا الورقة، فلا يُقلب معها. */
  const pvEn = Z.tool ? paperIsEnglish(Z) : authorLang(Z.subject_id ?? ctx?.bank?.id ?? ctx?.course?.subject_id) === 'en';

  /* 🆕 b243 · الترتيبُ في المعاينة كما عند الطالب: مخلوطٌ لا بترتيب التأليف (وإلا عرضت المعاينةُ الجوابَ مرتّباً)،
     ولا بترتيبه أبداً، ويُرتَّب بالنقر بالدالّة نفسها. وبندٌ لم يُحفظ بعد يأخذ معرّفاً للمعاينة وحدها. */
  const pvSeq = [];
  const pq = q.kind !== 'ordering' ? q : (() => {
    const os = (q.options || []).map((o, i) => ({ ...o, id: o.id ?? -(i + 1) }));
    const sh = [...os];
    for(let i = sh.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [sh[i], sh[j]] = [sh[j], sh[i]]; }
    return { ...q, options: sh.every((o, i) => o === os[i]) ? sh.reverse() : sh };
  })();

  const num = v => pvEn ? String(v) : AR(v);
  const split = !!p && !(p.media && p.kind !== 'video' && p.kind !== 'image');       // والصوتُ فوق البطاقة كما عند الطالب
  const card = clayHTML(
    studentCard(q, { n: num(pv + 1), name: kindLabel(q.kind, pvEn), sec: q.section, kind: !!Z.tool, en: pvEn, values: [], bodyQ: pq,
               body: { bank: q.bank, pairs: [], list: true, seq: pvSeq } }),
    footHTML(pvEn ? 'Previous' : 'السابق', pv === qs.length-1 ? (pvEn ? 'End of preview' : 'نهاية المعاينة') : (pvEn ? 'Next' : 'التالي'), ['pvp', 'pvn']));

  const y0 = window.scrollY;   // يُقرأ قبل استبدال المحتوى: القصيرُ يقصّ الصفحةَ فيُقصّ الموضعُ معه
  app.innerHTML = `
    <div class="crumb" id="pvx">→ ${pvOnly === 'form' ? 'رجوع إلى التركيب'
                                     : pvOnly ? 'مصادر الدرس' : 'رجوع إلى التحرير'}</div>
    <div class="warnbox pv-note"><div>👁️ معاينة — هكذا يرى الطالب هذا السؤال.
      لا تُسجَّل محاولة ولا تُعرض الإجابة الصحيحة.${pvOnly === 'form'
        ? ' وهي صيغة واحدة من كلّ سطر، وقد يرى طالب آخر صيغة غيرها.'
        : pvOnly ? ' <b>وتحرير الأسئلة لفريق الإشراف.</b>' : ''}${
      canTry() ? ' والتجربة الكاملة تعرض الدرجة والتغذية الراجعة، ولا تُسجَّل أيضاً.' : ''}</div>${
      canTry() ? '<button type="button" class="btn primary" id="pvTry">تجربة كاملة</button>' : ''}</div>

    ${/* 🆕 b286 · شريطُ أرقام الأسئلة: نقرةٌ تفتح السؤالَ مباشرةً بدل المرور على ما قبله.
         📌 وهو للمعاينة وحدها لا لشاشة الطالب: الطالبُ يمضي بترتيبه والوقتُ يجري، والمؤلّفُ يفحص سؤالاً بعينه.
         والسؤالُ الحاليّ بلون التفاعل (`accent`: «أنت هنا») والباقي محايد — فلا حكمَ في المعاينة ولا إجابة تُصحَّح. */''}
    ${qs.length > 1 ? `<nav class="pv-nums" id="pvNums" aria-label="أرقام الأسئلة">${qs.map((x, i) =>
        `<button type="button" class="pv-num" data-pvj="${i}" title="${esc(kindLabel(x.kind, false))}"
                 aria-label="السؤال ${AR(i+1)}"${i === pv ? ' aria-current="true"' : ''}>${AR(i+1)}</button>`).join('')}</nav>` : ''}

    ${/* 🆕 b288 · ما تحت الشريط صفحةُ الطالب نفسُها (quiz_page.js): شريطُه وبطاقتُه ونصُّه بجوارها ما اتّسعت الشاشة */''}
    <div class="lp qz qz-pv"${pvEn ? ' dir="ltr" lang="en" data-en' : ''}>${SKY}
    ${hudHTML({ label: `${num(pv + 1)} / ${num(qs.length)}`, part: (pv + 1) / qs.length, left: Z.minutes * 60, en: pvEn })}
    ${split ? `<div class="split" id="split">
        <div class="split-a" id="splitA">${sheetHTML(p, pvEn, fmt(p.body || ''))}</div><div class="split-h" aria-hidden="true"></div>
        <div class="split-b" id="splitB">${pillHTML(p, pvEn)}${card}</div></div>`
      : `${p ? `<div class="psg-audio">${p.title ? `<div class="psg-t" dir="auto">${esc(p.title)}</div>` : ''}${pgMedia(p)}</div>
          ${p.body ? `<section class="qz-sheet flat"><div class="psg" dir="auto">${fmt(p.body)}</div></section>` : ''}` : ''}${card}`}
    </div>`;
  if(split) wireSheet();

  document.getElementById("pvx").onclick = () => pvBack();
  const tr = document.getElementById("pvTry"); if(tr) tr.onclick = () => tryFull(pvEn);
  const pp = document.getElementById("pvp"); pp.hidden = pv === 0; pp.onclick = () => pvGo(pv - 1);
  document.getElementById("pvn").onclick = () => {
    if(pv === qs.length-1){ toast("انتهت المعاينة"); pv = 0; pvBack(); return; }
    pvGo(pv + 1);
  };
  const nums = document.getElementById("pvNums");
  if(nums){
    nums.onclick = e => { const b = e.target.closest('[data-pvj]'); if(b && +b.dataset.pvj !== pv) pvGo(+b.dataset.pvj); };
    /* الرقمُ الحاليّ في وسط الشريط إن طال الشريطُ عن عرضه. ⚠️ لا `scrollIntoView`: تحرّك الصفحةَ عموديّاً أيضاً
       إن كان الشريطُ خارج الشاشة — وهو القفزُ نفسُه الذي أُزيل. والفرقُ بالبكسل يصحّ في الاتجاهين (RTL وLTR). */
    const on = nums.querySelector('[aria-current]');
    if(on){ const a = on.getBoundingClientRect(), b = nums.getBoundingClientRect();
            nums.scrollLeft += (a.left + a.width/2) - (b.left + b.width/2); }
  }
  /* المزاوجة في المعاينة تعمل كما تعمل عند الطالب — والدالّة نفسها،
     فما يجرّبه المؤلّف هو ما سيلمسه الطالب لا محاكاةً له. */
  wireMatching(app);

  /* 🆕 b324 · والشفهيُّ كذلك: المسجِّلُ نفسُه بنصوص الطالب — **بلا رفع** (لا `api`): يُسجَّل ويُسمع على جهاز المؤلّف ولا يُرسل شيء،
     فلا يأكل من حدّ التسجيل اليوميّ ولا يُكتب تسجيلٌ لمعلّمٍ في جدول الطلاب. والصيغةُ المحايدة: المعاينةُ لا طالبَ فيها. */
  if(q.kind === 'speaking'){
    const host = app.querySelector('.qcard .spk');
    if(host) mountAnswer(host, { qid: q.id, t: spkT(pvEn, null), num: pvEn ? String : AR, maxSec: 180, toast });
  }

  if(q.kind === 'ordering') app.querySelector('.qcard').addEventListener('click', e => {
    const b = e.target.closest('[data-ord]'); if(!b) return;
    const v = +b.dataset.ord, i = pvSeq.indexOf(v);
    if(i >= 0) pvSeq.splice(i, 1); else pvSeq.push(v);
    document.querySelector('.qcard .ord').outerHTML = orderingUnit(pq, pvSeq, false, pvEn);
    (document.querySelector(i >= 0 ? `.qcard .ord-pool [data-ord="${v}"]` : '.qcard .ord-pool [data-ord]')
      || document.querySelector(`.qcard [data-ord="${v}"]`))?.focus();
  });

  app.querySelectorAll("[data-pvo]").forEach(el => el.onclick = () => {
    if(q.kind === 'msq'){                       // تبديلٌ في مكانه — لا إلغاء لما سواه
      el.classList.toggle('sel');
      const t = el.querySelector('.tick');
      if(t) t.textContent = el.classList.contains('sel') ? '✔' : '';
      return;
    }
    el.closest('.opts').querySelectorAll(".opt").forEach(x => x.classList.remove('sel'));   // والحكمُ ودليلُه قائمتان
    el.classList.add('sel');
  });
  if(keep) window.scrollTo(0, y0); else scrollTop();
}




/* ═══════════ الاستيراد ═══════════
   يُضيف ولا يستبدل · ويعاين قبل الإدراج · وكل سؤال يمرّ بـ
   save_question — فالحراسة نفسها: شرحٌ للخطأ، وكودُ تشخيصٍ **لمشتّتٍ
   يكشف خللَ تفكير**. والكودُ اختياريّ (164): غيابُه يعني أنّ الخلل في
   المعرفة، والهدفُ يحمله. الاستيراد باب أوسع لا باب خلفي. */

const SAMPLE = JSON.stringify({
  passages: [{ ref: "p1", title: "Reading Passage", body: "Egypt is a land…", lang: "en" }],
  questions: [
    { section: "A. Vocabulary", body: "\"Crossroads\" here means a ……",
      explanation: "Crossroads = ملتقى طرق، وأقربها junction.",
      options: [ { body: "barrier",  dx: "REV"  },
                 { body: "junction", correct: true },
                 { body: "pathway",  dx: "ECHO" },
                 { body: "boundary" } ] },
    { section: "B. Reading", passage: "p1", body: "The best title is ……",
      explanation: "العنوان يجمع الماضي والحاضر.",
      options: [ { body: "Trade Routes", dx: "PART" },
                 { body: "A Nation Proud of Its Past", correct: true } ] },
    { kind: "msq", section: "B. Reading", passage: "p1",
      body: "Which statements does the passage support? (Choose all that apply)",
      explanation: "الأوليان منصوصتان في الفقرة؛ والأخريان إسقاط من خارج النصّ.",
      options: [ { body: "Egypt lies where old trade routes met", correct: true },
                 { body: "Its past still shapes its identity",     correct: true },
                 { body: "Its economy depends mainly on tourism",  dx: "GAP" },
                 { body: "It stayed untouched by other cultures",  dx: "GAP" } ] }
  ]
}, null, 2);

function parseImport(txt){
  const dxCodes = new Set(((S.tree?.dx) || []).map(d => d.code));
  const out = { passages: [], questions: [], groups: {}, issues: [], warns: [], notes: [] };
  /* 🆕 b247 · وبنكُ اختبار المستوى معفًى من «شرح الخطأ» (214 ⑦ · قرارُ المالك): الحقلُ فيه دليلُ الإجابة الصحيحة
     للتوثيق — فالسؤالُ بلا دليلٍ يُعدّ ويُحذَّر منه مرّةً في الذيل، ولا يُردّ به الملفّ.
     ⚠️ وفي `notes` لا في `warns`: صندوقُ warns يختمه سطرٌ عن فخاخ الخانات («صحّح الخيارات بعده»)
        يُقرأ هراءً تحت تنبيهٍ عن الدليل. */
  const TB = Z?.station_kind === 'adaptive';
  let noEv = 0;
  const noExpl = n => TB ? noEv++ : out.issues.push(`س${n}: بلا شرح للخطأ`);
  let j;
  try { j = JSON.parse(txt); }
  catch(e){ out.issues.push('JSON غير صالح: ' + e.message); return out; }

  if(Array.isArray(j)) j = { questions: j };

  /* 🔑 تطبيعٌ عند المدخل: شكلان مقبولان وشكلٌ داخليّ واحد.
     groups تُسطَّح إلى questions بوسمٍ يجمعها، فيسير التحقّق
     والإدراج على مسارٍ واحد ولا تتضاعف الحالات. */
  if(!Array.isArray(j.questions) && Array.isArray(j.groups)){
    j = { ...j, questions: j.groups.flatMap((g, i) =>
      (Array.isArray(g.questions) ? g.questions : [])
        .map(q => ({ ...q, variant: q.variant || g.variant || ('g' + (i + 1)) }))) };
  }

  out.passages  = Array.isArray(j.passages)  ? j.passages  : [];
  out.questions = Array.isArray(j.questions) ? j.questions : [];
  if(!out.questions.length){
    out.issues.push(Array.isArray(j.groups)
      ? 'المجموعات في groups بلا أسئلة'
      : 'لا مصفوفة questions في الجذر — وإن كانت أسئلتك داخل مجموعات متكافئة فسمّها groups');
    return out;
  }

  /* 🔑 مُعرِّفُ النصّ المشترك: `ref` أو `id` — اسمانِ لمعنًى واحد (148).
     التصديرُ يكتب `ref` وحده (قانونٌ واحدٌ للخارج)، والاستيرادُ يقبل
     الاثنين لأنّ ملفّاتٍ سُلّمت كُتبت بـ`id`. والأولويّة لـ`ref`.
     ⚠️ والمرادفةُ في موضعين لا موضع: هنا وفي حلقة runImport أدناه —
     ومثلُها في `import_quiz` بالقاعدة. ومسارٌ يقبل وآخرُ يردّ هو
     العلّةُ التي جاء العقدُ الواحد يُنهيها. */
  const pref = p => (p.ref ?? p.id ?? null);
  const refs = new Set(out.passages.map(pref).filter(Boolean));

  /* 🆕 b244 · صيغُ ق١٦ المختصرة تُوسَّع أوّلاً (`expandKinds` · sentences.js) — الجملةُ بنصّها والحكمُ بدليله والبنودُ
     بترتيبها — فما يُفحص تحت ويُحفظ هو الصيغةُ الكاملة نفسُها، كما يحفظها المحرّر. والتوسيعُ نفسُه في بوّابة المقرّر. */
  { const x = expandKinds({ passages: out.passages, questions: out.questions });
    out.questions = x.payload.questions; out.issues.push(...x.errors); }
  const pgText = ref => String((out.passages.find(p => String(pref(p)) === String(ref)) || {}).body || '');
  const sameText = (ref, list) =>
    pgText(ref).replace(/\s/g, '') === list.map(o => String(o.body || '')).join('').replace(/\s/g, '');

  /* 🔑 الهدفُ يُكتب في الملفّ **بكوده** لا بمعرّفه: المؤلّفُ يعرف
     «U1.IDEA» ولا يعرف «417». والترجمةُ هنا مرّةً واحدة، ويُثبَّت ما
     حُلَّ على السؤال (`_obj`) فيقرؤه runImport ولا يُعيد الحلّ.

     ⚠️ وكان `objective` يسقط من الاستيراد **صامتاً**: يُكتب في الحفظ
     (saveQ) ويُنسى في التصدير والاستيراد. وهي ثالثةُ مرّةٍ لهذه العلّة
     بعينها في هذا الملفّ — سقط `matching` من سطر المفاتيح (112)، وكاد
     يسقط `cloze` (113). ⇒ **حقلٌ يُكتب في مسارٍ يُفحَص في المسارات
     الثلاثة: الحفظ · التصدير · الاستيراد.** */
  const obList   = (OB && !OB.error) ? (OB.objectives || []) : null;
  const obByCode = new Map((obList || []).map(o => [String(o.code), o.id]));
  if(!obList && out.questions.some(q => String(q.objective ?? '').trim()))
    out.issues.push('الملفُّ يحمل أهدافاً وأهدافُ المادة لم تُحمَّل — '
      + 'أعد تحميل الشاشة، ولا تستورد الآن فتدخل الأسئلة بلا أهداف');

  out.questions.forEach((q, i) => {
    const n = i + 1, kind = q.kind || 'mcq';
    /* 🔴 opts كانت تُعرَّف في ذيل الدالّة بـ const، وفرعُ المزاوجة
       يقرؤها في صدرها ⇒ ReferenceError في منطقة الموت الزمنيّ: كلُّ
       ملفٍّ فيه سؤال مزاوجةٍ يسقط تحليلُه بخطأٍ في الطرفيّة لا في
       اللافتة. ⇒ رُفعت إلى الرأس حيث تُقرأ. */
    const opts = Array.isArray(q.options) ? q.options : [];
    if(!String(q.body || '').trim()) out.issues.push(`س${n}: بلا نصّ`);
    if(q.passage && !refs.has(q.passage)) out.issues.push(`س${n}: النصّ "${q.passage}" غير معرَّف`);

    /* الهدف قبل تفرّع الأنماط: فالمقاليُّ والإكمالُ والمزاوجةُ ترجع من
       فروعها، فلو وُضع في الذيل لم يُفحص إلا الاختيارُ من متعدّد. */
    const obRaw = String(q.objective ?? '').trim();
    if(!obRaw){
      /* 🆕 b247 · وبنكُ اختبار المستوى لا يُلزَم فيه هدفٌ ولا يُعرض منه تشخيص (214 ②) — فلا يُعدّ غيابُه سؤالاً سؤالاً */
      if(!TB) out.warns.push(`س${n}: بلا هدف — التشخيصُ لا ينطق عنه`);
    } else if(obList){
      if(/^\d+$/.test(obRaw))
        out.issues.push(`س${n}: الهدف يُكتب بكوده لا برقمه — "${obRaw}"`);
      else if(!obByCode.has(obRaw))
        out.issues.push(`س${n}: هدفٌ غير معروف "${obRaw}"`);
      else
        q._obj = obByCode.get(obRaw);
    }

    if(kind === 'essay' || kind === 'speaking'){   // 🆕 b323 · والشفهيُّ كالمقاليّ (435)
      if(!String(q.model || '').trim())
        out.issues.push(`س${n}: ${kind === 'speaking' ? 'شفهي' : 'مقالي'} بلا إجابة نموذجية`);
      return;
    }

    /* ── إكمال الناقص ──────────────────────────────────────────
       عددُ الفراغات يُشتقّ من {{n}} في النصّ، فلا عمود يتفارق معه.
       والمقبولات خانةٌ لكل فراغ — وفراغٌ بلا مقبولٍ لا يُصيبه أحد. */
    if(kind === 'gap'){
      const ids = [...String(q.body||'').matchAll(/\{\{(\d+)\}\}/g)].map(m => +m[1]);
      const g   = new Set(ids).size;
      if(!g){ out.issues.push(`س${n}: إكمال بلا {{1}} في نصّه`); return; }
      const seq = [...new Set(ids)].sort((a,b)=>a-b).join(',');
      if(seq !== Array.from({length:g},(_,x)=>x+1).join(','))
        out.issues.push(`س${n}: أرقام الفراغات متتالية من ١ بلا فجوة`);

      const slots = q.accept?.slots;
      if(!Array.isArray(slots)){
        out.issues.push(`س${n}: بلا مقبولات — { "ordered":…, "slots":[[…]] }`); return; }
      if(slots.length !== g)
        out.issues.push(`س${n}: في النصّ ${AR(g)} فراغاً والمقبولات ${AR(slots.length)}`);
      slots.forEach((s, k) => {
        if(!Array.isArray(s) || !s.length || s.some(a => !String(a||'').trim()))
          out.issues.push(`س${n}: الفراغ ${AR(k+1)} بلا مقبول صالح`);
      });

      // المفتاح "الفراغ:النصّ" — بلا الرقم يُطابَق خطأُ فراغٍ بآخر
      Object.entries(q.wrong || {}).forEach(([key, code]) => {
        if(!/^[1-9]\d*:./.test(key))
          out.issues.push(`س${n}: مفتاح الخطأ يبدأ برقم الفراغ ثم نقطتين — "${key}"`);
        else if(+key.split(':')[0] > g)
          out.issues.push(`س${n}: الخطأ "${key}" يشير إلى فراغ غير موجود`);
        // سطرٌ كتبه المؤلّف بكودٍ فارغ تردّه القاعدة — فيُقال قبل الرفع
        if(!code) out.issues.push(`س${n}: الخطأ "${key}" بكودٍ فارغ — يُحذف السطر أو يُكتب كودُه`);
        else if(!dxCodes.has(code)) out.issues.push(`س${n}: كود غير معروف "${code}"`);
      });

      if(Array.isArray(q.bank) && q.bank.length){
        const bad = slots.flat().find(a => !q.bank.includes(a));
        if(bad) out.issues.push(`س${n}: مقبول ليس في القائمة — "${bad}"`);
      }

      if(!String(q.explanation || '').trim()) noExpl(n);
      return;
    }

    /* ── المزاوجة ──────────────────────────────────────────────
       البنودُ options بلا حكمٍ ولا كود · والمقابلاتُ bank ·
       والمفتاحُ accept.pairs بترتيب البنود · والأكوادُ wrong. */
    if(kind === 'matching'){
      if(opts.length < 3 || opts.length > 8){
        out.issues.push(`س${n}: المزاوجة من ثلاثة بنود إلى ثمانية — والموجود ${AR(opts.length)}`); return; }
      if(opts.some(o => !String(o.body||'').trim()))
        out.issues.push(`س${n}: بند بلا نصّ`);
      if(opts.some(o => (o.dx||'').trim()))
        out.issues.push(`س${n}: الكود للاقتران لا للبند — ضعه في «خلط متوقَّع»`);

      /* 112 · المفاتيحُ أوّلاً: بلا مفتاحٍ لا تُقرأ إشارةٌ إليه */
      const ik = opts.map(o => o.k).filter(Boolean);
      if(ik.length !== opts.length)
        out.issues.push(`س${n}: بند بلا مفتاح — افتحه في المحرّر واحفظه`);
      if(new Set(ik).size !== ik.length)
        out.issues.push(`س${n}: مفتاحان متطابقان لبندين`);

      const bank = Array.isArray(q.bank) ? q.bank : [];
      if(!bank.length){
        out.issues.push(`س${n}: المزاوجة تحتاج عمود مقابلات`); return; }
      if(bank.some(b => !b || !String(b.t||'').trim()))
        out.issues.push(`س${n}: لا مقابل فارغاً في القائمة`);
      const bk = bank.map(b => b && b.k).filter(Boolean);
      if(bk.length !== bank.length || new Set(bk).size !== bk.length)
        out.issues.push(`س${n}: مقابل بلا مفتاح أو بمفتاح مكرَّر`);
      if(bank.length <= opts.length)
        out.warns.push(`س${n}: لا مقابل زائداً — البند الأخير يُحلّ بالاستبعاد فلا يُشخَّص`);

      const pr = q.accept?.pairs;
      if(!pr || typeof pr !== 'object' || Array.isArray(pr)){
        out.issues.push(`س${n}: المزاوجة تحتاج مفاتيح — { "مفتاح البند": "مفتاح المقابل" }`); return; }

      const bset = new Set(bk), iset = new Set(ik);
      opts.forEach((o, z) => {
        if(!pr[o.k]) out.issues.push(`س${n}: البند ${AR(z+1)} بلا صواب`);
        else if(!bset.has(pr[o.k]))
          out.issues.push(`س${n}: صواب البند ${AR(z+1)} ليس في القائمة`);
      });
      Object.keys(pr).forEach(k => {
        if(!iset.has(k)) out.issues.push(`س${n}: مفتاح بند «${k}» لا وجود له بين البنود`);
      });

      Object.entries(q.wrong || {}).forEach(([key, code]) => {
        const m = /^([A-Za-z0-9_-]{1,16}):([A-Za-z0-9_-]{1,16})$/.exec(key);
        if(!m){ out.issues.push(`س${n}: مفتاح خلط غير سليم: ${key}`); return; }
        if(!iset.has(m[1])) out.issues.push(`س${n}: خلط لبند لا وجود له: ${key}`);
        if(!bset.has(m[2])) out.issues.push(`س${n}: خلط إلى مقابل لا وجود له: ${key}`);
        if(!code)           out.issues.push(`س${n}: خلط بكودٍ فارغ: ${key} — يُحذف السطر أو يُكتب كودُه`);
        else if(!dxCodes.has(code)) out.issues.push(`س${n}: كود غير معروف "${code}"`);
      });
      return;     // 🔴 وبلا هذا السطر يسقط الفرعُ إلى «نمط غير معروف» تحته
    }

    /* ── 113 · إكمال من قائمة ─────────────────────────────────
       الفراغاتُ من النصّ · والكلماتُ bank بمفاتيح · والمفتاحُ
       accept.pairs { رقم الفراغ: مفتاح الكلمة } · والأكوادُ wrong. */
    if(kind === 'cloze'){
      const ids = [...String(q.body||'').matchAll(/\{\{(\d+)\}\}/g)].map(m => +m[1]);
      const g   = new Set(ids).size;
      if(g < 2){
        out.issues.push(`س${n}: «إكمال من قائمة» يحتاج فراغين على الأقل — وفراغ واحد من قائمة اختيار من متعدد متنكّر`); return; }
      if(g > 8){ out.issues.push(`س${n}: ثمانية فراغات حدّ كاف — والموجود ${AR(g)}`); return; }
      const seq = [...new Set(ids)].sort((a,b)=>a-b).join(',');
      if(seq !== Array.from({length:g},(_,x)=>x+1).join(','))
        out.issues.push(`س${n}: أرقام الفراغات متتالية من ١ بلا فجوة`);

      if(opts.length)
        out.issues.push(`س${n}: الفراغ هو البند ⇒ لا خيارات — الكلمات كلُّها في bank`);

      const bank = Array.isArray(q.bank) ? q.bank : [];
      if(!bank.length){
        out.issues.push(`س${n}: «إكمال من قائمة» يحتاج قائمة كلمات`); return; }
      if(bank.some(b => !b || !String(b.t||'').trim()))
        out.issues.push(`س${n}: لا كلمة فارغة في القائمة`);
      const bk = bank.map(b => b && b.k).filter(Boolean);
      if(bk.length !== bank.length || new Set(bk).size !== bk.length)
        out.issues.push(`س${n}: كلمة بلا مفتاح أو بمفتاح مكرَّر`);
      if(bank.length <= g)
        out.warns.push(`س${n}: لا كلمة زائدة — الفراغ الأخير يُحلّ بالاستبعاد فلا يُشخَّص`);

      const pr = q.accept?.pairs;
      if(!pr || typeof pr !== 'object' || Array.isArray(pr)){
        out.issues.push(`س${n}: يحتاج مفاتيح — { "رقم الفراغ": "مفتاح الكلمة" }`); return; }

      const bset = new Set(bk);
      for(let z = 1; z <= g; z++){
        if(!pr[String(z)]) out.issues.push(`س${n}: الفراغ ${AR(z)} بلا صواب`);
        else if(!bset.has(pr[String(z)]))
          out.issues.push(`س${n}: صواب الفراغ ${AR(z)} ليس في القائمة`);
      }
      Object.keys(pr).forEach(k => {
        if(!/^[1-9][0-9]*$/.test(k) || +k > g)
          out.issues.push(`س${n}: مفتاح لفراغ لا وجود له: «${k}»`);
      });

      Object.entries(q.wrong || {}).forEach(([key, code]) => {
        const m = /^([1-9][0-9]*):([A-Za-z0-9_-]{1,16})$/.exec(key);
        if(!m){ out.issues.push(`س${n}: مفتاح خلط غير سليم: ${key}`); return; }
        if(+m[1] > g)        out.issues.push(`س${n}: خلط لفراغ لا وجود له: ${key}`);
        if(!bset.has(m[2]))  out.issues.push(`س${n}: خلط إلى كلمة لا وجود لها: ${key}`);
        if(pr[m[1]] === m[2])
          out.issues.push(`س${n}: خلط إلى صواب الفراغ نفسه: ${key} — كود لا يُقرأ أبداً`);
        if(!code)            out.issues.push(`س${n}: خلط بكودٍ فارغ: ${key} — يُحذف السطر أو يُكتب كودُه`);
        else if(!dxCodes.has(code)) out.issues.push(`س${n}: كود غير معروف "${code}"`);
      });

      if(!String(q.explanation || '').trim()) noExpl(n);
      return;
    }

    /* ── 🆕 b244 · أنماطُ ق١٦ (208 · 209 · 210) ─────────────────
       حدودُ `save_question` نفسُها تُقال قبل الإدراج: هذا الصندوقُ يُدرج سؤالاً سؤالاً (`runImport`)، فسؤالٌ يُردّ في
       وسط الملفّ يترك ما قبله مُدرَجاً. والقاعدةُ تبقى الحَكَم عند كلّ حفظ. */
    if(kind === 'sentence'){
      if(!q.passage){ out.issues.push(`س${n}: اختيار الجملة يحتاج نصاً مشتركاً — جمله هي الخيارات`); return; }
      const nOk = opts.filter(o => o.correct).length;
      if(opts.length < 3) out.issues.push(`س${n}: يلزم ثلاث جمل على الأقل`);
      if(nOk < 1) out.issues.push(`س${n}: بلا جملة صحيحة`);
      else if(nOk >= opts.length) out.issues.push(`س${n}: يلزم جملة خاطئة واحدة على الأقل`);
      if(refs.has(q.passage) && opts.length && !sameText(q.passage, opts))
        out.issues.push(`س${n}: الجمل لا تطابق النص المشترك — تُقسَّم من النص نفسه بلا حذف ولا زيادة`);
      opts.forEach(o => { if(o.dx && !o.correct && !dxCodes.has(o.dx)) out.issues.push(`س${n}: كود غير معروف "${o.dx}"`); });
      if(!String(q.explanation || '').trim()) noExpl(n);
      return;
    }
    if(kind === 'judge'){
      if(!q.passage){ out.issues.push(`س${n}: الحكم ودليله يحتاج نصاً مشتركاً — جمله هي الأدلّة`); return; }
      const js = opts.filter(o => /^J\d{1,3}$/.test(o.k || '')), ss = opts.filter(o => /^S\d{1,3}$/.test(o.k || ''));
      if(js.length + ss.length !== opts.length) out.issues.push(`س${n}: كل حكم مفتاحه J ورقم، وكل جملة S ورقم`);
      if(js.length < 2) out.issues.push(`س${n}: يلزم حكمان على الأقل`);
      if(ss.length < 3) out.issues.push(`س${n}: يلزم ثلاث جمل على الأقل`);
      if(refs.has(q.passage) && ss.length && !sameText(q.passage, ss))
        out.issues.push(`س${n}: الجمل لا تطابق النص المشترك — تُقسَّم من النص نفسه بلا حذف ولا زيادة`);
      const map = q.accept?.map, mode = q.accept?.mode;
      if(mode !== 'two' && mode !== 'point') out.issues.push(`س${n}: الدرجة mode إمّا "two" (٠–٢) أو "point" (٠/١)`);
      if(!map || typeof map !== 'object' || Array.isArray(map)){
        out.issues.push(`س${n}: المفتاح { "mode": …, "map": { "J1": ["S5"] } } — أو judgments مختصرة`); return; }
      const keyed = Object.keys(map);
      if(!keyed.length) out.issues.push(`س${n}: لا حكم مقبول — المقبول حكمٌ له دليل`);
      else if(keyed.length >= js.length) out.issues.push(`س${n}: يلزم حكم لا يدعمه النص — وإلا صار اختيار الحكم هبة`);
      keyed.forEach(k => {
        if(!js.some(o => o.k === k)) out.issues.push(`س${n}: حكم في المفتاح لا وجود له: ${k}`);
        if(!Array.isArray(map[k]) || !map[k].length) out.issues.push(`س${n}: الحكم المقبول ${k} بلا دليل`);
        else map[k].filter(s => !ss.some(o => o.k === s)).forEach(s => out.issues.push(`س${n}: دليل ليس من جمل النص: ${s}`));
      });
      opts.forEach(o => {
        if(!o.dx) return;
        if(map[o.k]) out.issues.push(`س${n}: الحكم المقبول لا كود له: ${o.k}`);
        else if(!dxCodes.has(o.dx)) out.issues.push(`س${n}: كود غير معروف "${o.dx}"`);
      });
      if(js.some(o => !String(o.body || '').trim())) out.issues.push(`س${n}: حكم بلا نصّ`);
      if(!String(q.explanation || '').trim()) noExpl(n);
      return;
    }
    if(kind === 'ordering'){
      if(opts.length < 3 || opts.length > 8){
        out.issues.push(`س${n}: الترتيب من ثلاثة بنود إلى ثمانية — والموجود ${AR(opts.length)}`); return; }
      if(opts.some(o => !String(o.body || '').trim())) out.issues.push(`س${n}: بند بلا نصّ`);
      const bs = opts.map(o => String(o.body || '').replace(/\s+/g, ' ').trim().toLowerCase());
      if(new Set(bs).size !== bs.length) out.issues.push(`س${n}: بندان بنص واحد — والترتيب لا يفرّق بينهما`);
      if(opts.some(o => String(o.dx || '').trim())) out.issues.push(`س${n}: لا كود في الترتيب — الخطأ في موضع البند لا فيه`);
      if(!String(q.explanation || '').trim()) noExpl(n);
      return;
    }

    if(kind !== 'mcq' && kind !== 'msq'){
      out.issues.push(`س${n}: نمط غير معروف "${kind}"`); return;
    }

    const multi = kind === 'msq';
    const nOk   = opts.filter(o => o.correct).length;

    if(opts.length < (multi ? 3 : 2))
      out.issues.push(`س${n}: يحتاج ${multi ? 'ثلاثة خيارات' : 'خيارين'} على الأقل`);

    if(multi){
      /* صحيحٌ واحد = اختيارٌ واحد متنكّر · وكلٌّ صحيح = لا تمييز */
      if(nOk < 2) out.issues.push(`س${n}: الاختيار المتعدّد يلزمه خياران صحيحان على الأقل`);
      if(nOk && nOk >= opts.length) out.issues.push(`س${n}: يلزم خيار خاطئ واحد على الأقل`);
    } else if(nOk !== 1){
      out.issues.push(`س${n}: يلزم خيار صحيح واحد بالضبط`);
    }

    if(!String(q.explanation || '').trim()) noExpl(n);

    opts.forEach((o, k) => {
      if(!String(o.body || '').trim()) out.issues.push(`س${n}: خيار ${k+1} بلا نصّ`);
      if(o.correct) return;              // الكود للمشتّت وحده — في النمطين
      // 🔑 164 · مشتّتٌ بلا كود = نقصُ معرفة، والهدفُ يحمله ⇒ لا يُنبَّه عليه
      if(o.dx && !dxCodes.has(o.dx)) out.issues.push(`س${n}: كود غير معروف "${o.dx}"`);
    });
  });

  /* ── الخانات ──────────────────────────────────────────────
     التكافؤ في الملف إعلانٌ صريح من المؤلّف كما هو بالزرّ —
     لا استنتاجاً من التشابه. فالمبدأ محفوظ والكلفة تسقط. */
  out.questions.forEach((q, i) => {
    const v = String(q.variant || '').trim();
    if(v) (out.groups[v] = out.groups[v] || []).push({ q, n: i + 1 });
  });

  Object.entries(out.groups).forEach(([v, arr]) => {
    const at = ' (' + arr.map(a => 'س' + a.n).join(' · ') + ')';

    // شرطان ترفضهما set_variant ⇒ يُحجبان قبل الرفع لا بعده
    if(arr.length < 2)
      out.issues.push(`خانة "${v}": عضو واحد${at} — سؤال وحده ليس نسخة لشيء`);
    if(new Set(arr.map(a => a.q.kind || 'mcq')).size > 1)
      out.issues.push(`خانة "${v}": أنماط مختلطة${at} — لا تُقرن أسئلة مختلفة النمط`);

    /* والفخاخ تحذيرٌ لا حجب: قد يقرن المؤلّف ثم يصحّح الخيارات.
       ⚠️ والمقاليّ بلا بصمة — فلا يُقال «متطابقة» عمّا لم يُفحص. */
    /* 🆕 b323 · والشفهيُّ مثلُه (435) — والمختلطةُ رُدّت فوقه، فالخانةُ هنا من نمطٍ واحد */
    const k0 = arr[0]?.q.kind || 'mcq';
    const essay = (k0 === 'essay' || k0 === 'speaking') && arr.every(a => (a.q.kind || 'mcq') === k0);
    if(essay){
      out.warns.push(`خانة "${v}": ${k0 === 'speaking' ? 'شفهية' : 'مقالية'}${at} — لا فحص آليّ، والتكافؤ إعلان منك`);
    } else {
      const fps = arr.map(a => [...new Set((a.q.options || [])
        .map(o => o.dx).filter(Boolean))].sort().join(' · '));
      if(new Set(fps).size > 1)
        out.warns.push(`خانة "${v}": الفخاخ غير متطابقة${at} — ${fps.join('  ≠  ')}`);
    }
  });

  if(noEv) out.notes.push(`أسئلة بلا دليل للإجابة الصحيحة: ${AR(noEv)} — يُكتب في explanation للتوثيق، ولا يراه الطالب`);
  return out;
}

/* الملف يُقرأ في المتصفح — لا رفع إلى خادم ولا Storage.
   ثم يمرّ بـ parseImport كما يمرّ اللصق: لا باب خلفي. */
const MAX_KB = 2048;

function readFile(file){
  if(!file) return;
  if(file.size > MAX_KB * 1024){
    toast(`الملف أكبر من ${AR(MAX_KB/1024)} ميجابايت`); return;
  }
  const r = new FileReader();
  r.onload = () => {
    document.getElementById("ij").value = r.result;
    toast(`قُرئ ${esc(file.name)}`);
    document.getElementById("ian").onclick();      // تحليل فوري
  };
  r.onerror = () => toast("تعذّرت قراءة الملف");
  r.readAsText(file, 'utf-8');
}

/* التصدير: نسخة احتياطية · ونقل بين المقرَّرات · ودورة تحرير خارجية */
function exportQuiz(){
  const pgs = (Z.passages || []);
  const refOf = id => { const i = pgs.findIndex(p => String(p.id) === String(id));
                        return i < 0 ? null : 'p' + (i + 1); };
  /* الهدفُ يُصدَّر بكوده: المعرّفاتُ تختلف بين القواعد، والكودُ لا يختلف.
     وبه يعود الذهابُ والعودةُ بروابطه — وكان يفقدها. */
  const obCode = new Map(((OB && !OB.error) ? (OB.objectives || []) : [])
                           .map(o => [String(o.id), o.code]));
  const lostOb = !obCode.size && (Z.questions || []).some(q => q.objective_id);
  const doc = {
    quiz: { title: Z.title, minutes: Z.minutes },
    passages: pgs.map((p, i) => ({ ref: 'p' + (i + 1), title: p.title || null,
      body: p.body || null, media: p.media || null,
      kind: p.kind || 'text', lang: p.lang || null })),   // 🆕 b271 · المخزونُ كما هو — والغائبُ لغةُ المادّة عند الاستيراد (409)
    questions: (Z.questions || []).map(q => {
      const o = { section: q.section || null, kind: q.kind, body: q.body };
      /* 🆕 b271 · ولغةُ السؤال تُصدَّر — كانت تسقط فيعود الملفُّ المستورَدُ ar كلُّه (`runImport` · 409) */
      if(q.lang) o.lang = q.lang;
      // بلا هذا السطر تعود النسخة الاحتياطية مفكوكة الخانات كلها
      if(q.variant_key) o.variant = q.variant_key;
      const r = refOf(q.passage_id); if(r) o.passage = r;
      // قبل رجوع المقاليّ: فللمقاليِّ هدفٌ كما لغيره
      const oc = obCode.get(String(q.objective_id)); if(oc) o.objective = oc;
      if(q.kind === 'essay' || q.kind === 'speaking'){ o.model = q.model || null; return o; }   // 🆕 b323 · 435
      o.explanation = q.explanation || null;
      if(q.difficulty) o.difficulty = q.difficulty;

      /* 🆕 مفاتيحُ الإكمال والمزاوجة. وكانت تسقط من التصدير في gap —
         فتعود «النسخة الاحتياطية» بأسئلةٍ بلا مقبولات، ويرفضها
         parseImport عند الاستيراد. عطلٌ صامتٌ أُصلح مع بناء المزاوجة. */
      if(KEYED.has(q.kind)){
        if(q.accept) o.accept = q.accept;
        if(q.wrong && Object.keys(q.wrong).length) o.wrong = q.wrong;
        if((q.bank || []).length) o.bank = q.bank;
      }

      /* 112 · ومفتاحُ البند يُصدَّر معه: إليه تشير accept و wrong_map،
         فملفٌّ بلا مفاتيح يعود بمفاتيحَ يتيمة. */
      if(q.kind === 'cloze') return o;      // 113 · الفراغُ هو البند ⇒ لا خيارات
      /* 🔴 b244 · و«حكمٌ ودليلُه» كان يُصدَّر بلا مفتاحَي J…/S… — و`accept.map` يشير إليهما ⇒ ملفٌّ يعود بخريطةٍ يتيمة
         تردّه القاعدة. والترتيبُ بنودُه نصوصٌ بترتيبها لا خياراتٌ بكود. (والجملةُ خيارٌ كالاختيار: صحيحةٌ أو كودُها.) */
      o.options = (q.options || []).map(x =>
          q.kind === 'matching' ? { k: x.k, body: x.body }  // بندٌ بلا حكمٍ ولا كود
        : q.kind === 'judge'    ? { k: x.k, body: x.body, ...(x.dx ? { dx: x.dx } : {}) }
        : q.kind === 'ordering' ? { body: x.body }          // الموضعُ هو المفتاح (210)
        : x.correct             ? { body: x.body, correct: true }
        :                         { body: x.body, dx: x.dx || null });
      return o;
    })
  };
  const name = (Z.code || 'quiz') + '.json';
  const blob = new Blob([JSON.stringify(doc, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name;
  a.click(); URL.revokeObjectURL(a.href);
  toast(`صُدِّر ${N((Z.questions||[]).length,'سؤال','سؤالان','أسئلة','سؤالاً')}`
        + (lostOb ? ' — بلا أهداف: لم تُحمَّل أهدافُ المادة' : ''));
}

function importBox(){
  document.getElementById("main").innerHTML = `
    <div class="card">
      <div class="qnum">⇪ استيراد اختبار · يُضاف إلى ${
        N((Z.questions||[]).length,'سؤال قائم','سؤالين قائمين','أسئلة قائمة','سؤالاً قائماً')}</div>
      <div class="line" style="margin-bottom:12px">يُلصق JSON — أسئلة ونصوصاً مشتركة وأقساماً.
        كل سؤال يمرّ بنفس التحقّق: كود تشخيص لكل مشتّت${Z.station_kind === 'adaptive'
          ? '. ودليل الإجابة الصحيحة يُكتب للتوثيق، ولا يُشترط' : '، وشرح للخطأ'}.<br>
        ولوسم ما يقيسه السؤال: <code dir="ltr">"objective": "U1.IDEA"</code> —
        بكود الهدف لا برقمه. وسؤالٌ بلا هدفٍ يُستورد، لكنّ التشخيصَ لا ينطق عنه.<br>
        ولإعلان التكافؤ: تُضاف <code dir="ltr">"variant": "F1"</code> إلى البندين —
        أو يُوضعان داخل <code dir="ltr">groups</code>. ويُقرنان بعد الإدراج تلقائياً.<br>
        ولأنماط القراءة الجملةُ بنصّها كما في النص المشترك، والنص يُقسَّم آلياً:
        <code dir="ltr">"kind": "sentence", "answer": "…"</code> ·
        <code dir="ltr">"kind": "judge", "judgments": [{ "body": "…", "evidence": ["…"] }, { "body": "…" }]</code> ·
        <code dir="ltr">"kind": "ordering", "items": ["…", "…", "…"]</code> بترتيبها الصحيح.</div>

      <!-- 🔑 القائمة عند نقطة القرار: من يكتب JSON خارج المنصّة لا يرى
           أكواده، فيخترع ما يظنّه معقولاً ثم يُفاجأ بالرفض. وأرخص من
           رسالة خطأ دقيقة أن تُعرض القائمة قبل أن يُكتب الملف. -->
      <details class="eq-dxlist" style="margin-bottom:12px">
        <summary style="cursor:pointer;font-family:'Almarai';font-weight:700;font-size:.82rem">
          أكواد التشخيص المتاحة (${AR(((S.tree?.dx)||[]).length)}) — يُنسخ الرمز كما هو</summary>
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:9px">
          ${[...new Set(((S.tree?.dx)||[]).map(d => d.family || 'عام'))].map(f => `
            <div style="width:100%;margin-top:4px;font-size:.74rem;opacity:.6">${esc(f)}</div>
            ${((S.tree?.dx)||[]).filter(d => (d.family||'عام') === f).map(d =>
              `<span class="chip" title="${esc(d.name)}" dir="ltr">${esc(d.code)}</span>
               <span style="font-size:.76rem;opacity:.75;margin-inline-end:10px">${esc(d.name)}</span>`
            ).join('')}`).join('')}
        </div>
      </details>

      <!-- 🔑 والمبدأ أعلاه يحكم الأهدافَ كما يحكم التشخيص: من يكتب JSON
           خارج المنصّة لا يرى أكواد الأهداف، فيخترعها فيُردّ ملفُّه.
           فتُعرض قبل أن يُكتب الملفّ، مجموعةً تحت عناوينها. -->
      ${(() => {
        if(!OB || OB.error) return `<div class="eq-hint" style="display:block;margin-bottom:12px">
          ⚠︎ أهدافُ المادة لم تُحمَّل — فملفٌّ يحمل أهدافاً يُردّ حتى تُحمَّل.</div>`;
        const ls = OB.objectives || [];
        if(!ls.length) return `<div class="eq-hint" style="display:block;margin-bottom:12px">
          لا أهدافَ لهذه المادة بعد — فالأسئلةُ تُستورد بلا وسمٍ، والتشخيصُ لا ينطق عنها.</div>`;
        const hs = [...new Set(ls.map(o => o.heading_name || '—'))];
        return `<details class="eq-dxlist" style="margin-bottom:12px">
          <summary style="cursor:pointer;font-family:'Almarai';font-weight:700;font-size:.82rem">
            أكواد الأهداف المتاحة (${AR(ls.length)}) — يُنسخ الكود كما هو</summary>
          <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:9px">
            ${hs.map(h => `
              <div style="width:100%;margin-top:4px;font-size:.74rem;opacity:.6">${esc(h)}</div>
              ${ls.filter(o => (o.heading_name || '—') === h).map(o =>
                `<span class="chip" dir="ltr">${esc(o.code)}</span>
                 <span style="font-size:.76rem;opacity:.75;margin-inline-end:10px">${
                   esc(o.name)}${o.remedy ? '' : ' ⚠︎ بلا علاج'}</span>`
              ).join('')}`).join('')}
          </div>
        </details>`;
      })()}
      <div class="drop" id="idz">
        <div class="drop-i">⇪</div>
        <div>بسحب ملف JSON هنا · أو <span class="drop-a" id="ipick">باختيار ملفّ</span>
          · أو بلصقه أدناه</div>
        <div class="drop-s">الملف يُقرأ في متصفحك — لا يُرفع إلى أي خادم · حتى ٢ ميجابايت</div>
        <input type="file" id="ifile" accept=".json,.txt,application/json" hidden>
      </div>
      <textarea id="ij" class="eq-wide" dir="ltr" style="min-height:220px;font-family:monospace;font-size:.78rem"
        placeholder='{ "questions": [ … ] }'></textarea>
      <div class="nav" style="margin-top:12px">
        <button class="btn primary" id="ian">تحليل</button>
        <button class="btn ghost" id="ism">قالب مثال</button>
        <button class="btn ghost" id="iex">⇩ تصدير الحالي</button>
        <button class="btn ghost" id="ic">إلغاء</button>
      </div>
      <div id="ipv"></div>
    </div>`;
  document.getElementById("ic").onclick  = () => render();
  document.getElementById("ism").onclick = () => { document.getElementById("ij").value = SAMPLE; };
  document.getElementById("iex").onclick = exportQuiz;

  const pick = document.getElementById("ifile");
  document.getElementById("ipick").onclick = () => pick.click();
  pick.onchange = e => readFile(e.target.files?.[0]);

  const dz = document.getElementById("idz");
  ['dragenter','dragover'].forEach(ev => dz.addEventListener(ev, e => {
    e.preventDefault(); dz.classList.add('on');
  }));
  ['dragleave','drop'].forEach(ev => dz.addEventListener(ev, e => {
    e.preventDefault(); dz.classList.remove('on');
  }));
  dz.addEventListener('drop', e => readFile(e.dataTransfer?.files?.[0]));
  document.getElementById("ian").onclick = () => {
    const p = parseImport(document.getElementById("ij").value || '');
    const box = document.getElementById("ipv");
    const okAll = !p.issues.length;
    const nG = Object.keys(p.groups || {}).length;
    box.innerHTML = `
      <div class="eq-ready ${okAll?'ok':''}" style="margin-top:14px">
        <div class="line"><b>${AR(p.questions.length)}</b> سؤالاً ·
          <b>${AR(p.passages.length)}</b> نصاً مشتركاً ·
          <b>${AR(new Set(p.questions.map(q=>q.section).filter(Boolean)).size)}</b> قسماً${
          nG ? ` · <b>${AR(nG)}</b> خانة تُقرن بعد الإدراج` : ''}</div>
        ${okAll ? '<div class="eq-ok">✅ جاهز للاستيراد</div>'
                : p.issues.slice(0,14).map(x => `<div class="eq-iss">⚠️ ${esc(x)}</div>`).join("")
                  + (p.issues.length > 14 ? `<div class="eq-iss">… و${AR(p.issues.length-14)} غيرها</div>` : '')}
      </div>
      ${/* تحذيرٌ لا حجب — يُعرض ولا يمنع الزرّ */''}
      ${p.warns.length ? `<div class="warnbox" style="margin-top:10px">
        ${p.warns.map(x => `<div>⚠️ ${esc(x)}</div>`).join('')}
        <div style="margin-top:7px;opacity:.85">الاستيراد ممكن — لكن صحّح <b>الخيارات</b> بعده،
        فالنسخة التي تخالف فخاخ شريكها لا تقيس ما يقيسه.</div></div>` : ''}
      ${p.notes.length ? `<div class="warnbox" style="margin-top:10px">
        ${p.notes.map(x => `<div>⚠️ ${esc(x)}</div>`).join('')}</div>` : ''}
      ${okAll ? `<div class="nav" style="margin-top:12px">
        <button class="btn primary" id="igo">استيراد ${
          N(p.questions.length,'سؤال','سؤالين','أسئلة','سؤالاً')}</button></div>` : ''}`;
    const go = document.getElementById("igo");
    if(go) go.onclick = () => runImport(p);
  };
}

async function runImport(p){
  const box = document.getElementById("ipv");
  const say = t => { if(box) box.innerHTML = `<div class="status">${esc(plainErr(t))}</div>`; };

  /* الفشل يُعرض ولا يُخفى: رسالة باقية + زرّ عودة.
     كان التوقّف يترك الشاشة عالقة على «جارٍ…» ورسالةً عابرة. */
  const stop = (where, msg, done) => {
    if(box) box.innerHTML = `
      <div class="err" style="margin-top:14px">
        <b>توقّف الاستيراد عند ${esc(where)}</b>${esc(plainErr(msg || 'خطأ غير معروف'))}
        ${done ? `<div class="line" style="margin-top:7px">استُورد ${AR(done)} قبل التوقّف —
          صحّح الملف واستورد الباقي وحده.</div>` : ''}
      </div>
      <div class="nav" style="margin-top:12px">
        <button class="btn ghost" id="iback">رجوع إلى الأسئلة</button>
      </div>`;
    const b = document.getElementById("iback");
    if(b) b.onclick = () => reload();
  };

  const refMap = {}, byVar = {};
  let done = 0, paired = 0;
  try {
    for(const [k, pg] of p.passages.entries()){
      say(`جار إضافة النصوص المشتركة… ${AR(k+1)} من ${AR(p.passages.length)}`);
      const { data, error } = await api.savePassage({
        quiz: Z.id, title: pg.title || null, body: pg.body || null,
        media: pg.media || null, kind: pg.kind || 'text',
        lang: pg.lang || null,   // 🆕 b271 · والغائبُ لغةُ المادّة في القاعدة (409)
        position: (Z.passages || []).length + k + 1 });
      if(error || !data?.ok){
        stop(`النصّ المشترك ${AR(k+1)}`, error?.message || data?.error, 0); return;
      }
      // الأسئلة تشير إلى النصّ بـ ref (أو id · 148)، والقاعدة تعرف المعرّف وحده
      const k0 = pg.ref ?? pg.id ?? null;
      if(k0) refMap[k0] = data.id;
    }
    const base = (Z.questions || []).length;
    for(const [i, q] of p.questions.entries()){
      say(`جار الاستيراد… ${AR(i+1)} من ${AR(p.questions.length)}`);
      const { data, error } = await api.saveQuestion({
        quiz: Z.id, kind: q.kind || 'mcq', body: q.body,
        position: base + i + 1,
        section: q.section || null,
        passage: q.passage ? (refMap[q.passage] ?? null) : null,
        /* 🔴 الهدف — وهذا السطرُ هو العلّةُ التي كانت: `saveQ` تُرسله
           و`runImport` لا، فيدخل المستورَدُ كلُّه بلا هدف بلا شكوى،
           ثمّ يُوسَم بالمئات بيدٍ في المحرّر. وقد حلّته parseImport من
           كوده، فلا ترجمةَ هنا. */
        objective: q._obj ?? null,
        explanation: q.explanation || null, model: q.model || null,
        difficulty: q.difficulty || null, lang: q.lang || null,   // 🆕 b271 · والغائبُ لغةُ المادّة (409)
        /* 🔴 و‎o.k‎ هنا كذلك — والمسار الثاني كان يسقط بالعلّة نفسها.
           parseImport تشترط المفتاح في الملفّ، ثم يُسقطه هذا السطر. */
        options: (q.options || []).map(o => ({
          k: o.k, label: o.label, body: o.body, correct: !!o.correct, dx: o.dx })),
        /* 🔴 مفاتيحُ الإكمال **والمزاوجة** — تُرسَل للنمطين لا لواحد.
           وكان الشرطُ 'gap' وحده، والتصديرُ يكتبهما معاً (انظر أعلاه) ⇒
           ملفٌّ صُدِّر ثمّ استُورد يعود بلا مفتاحٍ ولا بنكٍ ولا تشخيص،
           بلا شكوى. عطلٌ صامتٌ أُصلح مع 112. */
        accept: KEYED.has(q.kind) ? (q.accept || null) : null,
        wrong:  KEYED.has(q.kind) ? (q.wrong  || null) : null,
        bank:   KEYED.has(q.kind) ? (q.bank   || null) : null });
      if(error || !data?.ok){
        stop(`السؤال ${AR(i+1)}`, error?.message || data?.error, done); return;
      }
      done++;
      const v = String(q.variant || '').trim();
      if(v) (byVar[v] = byVar[v] || []).push(data.id);
    }

    /* الاقتران بعد الإدراج كله: المعرّفات لا تُعرف قبل الحفظ.
       ولو فشل هنا لبقيت الأسئلة مُدرَجة — فالرسالة تقول ذلك صراحةً. */
    for(const [v, ids] of Object.entries(byVar)){
      if(ids.length < 2) continue;
      say(`جار اقتران الخانات… ${v}`);
      const r = await api.setVariant(ids);
      if(r.error || !r.data?.ok){
        stop(`اقتران الخانة "${v}"`, r.error?.message || r.data?.error, done); return;
      }
      paired++;
    }
  } catch(e){
    stop('الاتصال', e?.message, done); return;
  }

  toast(`استُورد ${N(done,'سؤال','سؤالان','أسئلة','سؤالاً')}${
    paired ? ` · وقُرنت ${N(paired,'خانة','خانتان','خانات','خانة')}` : ''}`);
  reload();
}


/* ═══════════ تطبيق الحاويات على المدى ═══════════ */

async function applySection(sec){
  const r = range(cur, 'section');
  if(!r.ids.length){                       // سؤال لم يُحفظ بعد
    Z.questions[cur].section = sec; dirty = true; render(); return;
  }
  const { data, error } = await api.setSection(sec, r.ids);
  if(error){ toast(error.message); return; }
  if(!data.ok){ toast(data.error); return; }
  toast(sec ? `طُبّق على ${N(data.count,'سؤال','سؤالين','أسئلة','سؤالاً')}` : "أُزيل العنوان");
  reload();
}

async function applyPassage(pid){
  const r = range(cur, 'passage_id');
  if(!r.ids.length){
    Z.questions[cur].passage_id = pid; dirty = true; render(); return;
  }
  const { data, error } = await api.attachPassage(pid, r.ids);
  if(error){ toast(error.message); return; }
  if(!data.ok){ toast(data.error); return; }
  toast(pid ? `رُبط بـ${N(data.count,'سؤال','سؤالين','أسئلة','سؤالاً')}` : "فُصل النصّ");
  reload();
}

function editSection(cur_val){
  const v = prompt("عنوان القسم — يشمل هذا السؤال وما بعده حتى يتغيّر:\n" +
    ((Z.sections||[]).length ? "المستعملة: " + Z.sections.join(' · ') : ""), cur_val || '');
  if(v === null) return;
  applySection(v.trim() || null);
}

/* نطاق النصّ صراحةً — يُلغي «أين أقف؟».
   والمدى يبقى محسوباً من passage_id، وهذا يكتبه على مدًى يختاره
   المؤلّف: ما داخل النطاق يُربط، وما خرج منه يُفصل. */
async function passageRange(pid){
  const qs = Z.questions || [];
  const cur_ids = qs.filter(q => String(q.passage_id) === String(pid))
                    .map(q => qs.indexOf(q) + 1);
  const a = prompt(`نطاق أسئلة هذا النصّ — من أيّ سؤال؟\n` +
                   `(الأسئلة ١–${AR(qs.length)})`, cur_ids[0] || (cur + 1));
  if(a === null) return;
  const b = prompt("وإلى أيّ سؤال؟", cur_ids[cur_ids.length-1] || (cur + 1));
  if(b === null) return;

  const from = Math.max(1, +a), to = Math.min(qs.length, +b);
  if(!(from >= 1 && to >= from)){ toast("نطاق غير صالح"); return; }

  const inIds  = qs.slice(from - 1, to).map(q => q.id).filter(Boolean);
  const outIds = qs.filter((q, i) => (i < from - 1 || i > to - 1)
                    && String(q.passage_id) === String(pid))
                   .map(q => q.id).filter(Boolean);

  if(!inIds.length){ toast("لا أسئلة محفوظة في هذا النطاق"); return; }

  if(outIds.length){
    const r0 = await api.attachPassage(null, outIds);   // فصلُ ما خرج
    if(r0.error || !r0.data?.ok){
      toast(r0.error?.message || r0.data?.error); return; }
  }
  const { data, error } = await api.attachPassage(pid, inIds);
  if(error){ toast(error.message); return; }
  if(!data.ok){ toast(data.error); return; }
  toast(`رُبط بـ${N(data.count,'سؤال','سؤالين','أسئلة','سؤالاً')}`);
  reload();
}

/* ═══════════ النصّ المشترك ═══════════ */

/* صندوق يتمدّد في مكانه — لا صفحة تنفصل عن الأسئلة
   ⚠️ معرّفات الحقول بادئتها pf* لا pb/pl: لوحة الجاهزية تسكن الصفحة
      معها، و getElementById تُرجع الأول في ترتيب المستند — و#main
      يسبق #ready — فكان معالج النشر يُركَّب على مربّع نصّ الفقرة. */
/* مُعامِلان لا واحد:
     p     نصٌّ محفوظٌ في القاعدة  ⇒ «تحرير» · و«حفظ»
     draft ما كُتب ولم يُحفظ بعد   ⇒ «جديد»  · و«إضافة وربط»
   وخلطُهما كان يجعل تبديلَ نوع الوسيط يُنشئ كائناً حيث كان null،
   فتنقلب الحال ويسقط الربط. */
function passageForm(p, draft){
  const isNew = !p;
  const d = p || draft || {};              // ما يملأ الحقول
  /* 🆕 b271 · والنصُّ الجديد يبدأ بلغة مادّته (409 · `authorLang`) — وكان يبدأ بالعربيّة في كلّ مادّة. والمادّةُ من الاختبار
     نفسِه (`quiz_for_edit` ترسلها) فتصدق في الأبواب كلِّها: المحطّةُ تُفتح بلا مقرَّرٍ ذي مادّة، ومحطّاتُ IELTS الثماني
     إنجليزيّة — والمقرَّرُ والبنكُ بديلان */
  const pLang = d.lang || authorLang(Z?.subject_id ?? ctx?.bank?.id ?? ctx?.course?.subject_id) || 'ar';
  const r = range(cur, 'passage_id');
  let pk = d.kind && d.kind !== 'text' ? d.kind : null;   // نوع الوسيط المختار
  /* 🆕 b247 · بنكُ اختبار المستوى (214 · ق١٧): نطاقُ كلّ نصٍّ حقلُه هنا — ومنه صعوبةُ أسئلته في المحرّك.
     و«مجموعةُ كلمات» لـM1 وحده (ق١٧ ⑫): «استمع واختر»، تعليمتُها المسموعة وسيطُها، وعنوانُها يكفي. */
  const TB = Z.station_kind === 'adaptive', M1 = TB && Z.tier === 'M1';
     const main = document.getElementById("main");
  main.innerHTML = `
    <div class="card eq-pgbox">
      <div class="qnum">${isNew ? 'نصّ مشترك جديد' : 'تحرير النصّ المشترك'}
        · ${isNew ? span(r) : ''}</div>

      <label class="fl">العنوان <span style="opacity:.6">(اختياري)</span></label>
         <input id="pfTitle" value="${esc(d.title || '')}" placeholder="Reading Passage 1">

      <div class="eq-tools" style="margin-top:14px">
        <button class="eq-tool" data-pw="**" title="غامق"><b>B</b></button>
        <button class="eq-tool" data-pw="_"  title="مائل"><i>I</i></button>
        <button class="eq-tool" data-pw="__" title="مسطَّر"><u>U</u></button>
        <span class="eq-sep"></span>
        <button class="eq-tool ${pk==='image'?'on':''}" data-pk="image">🖼️ صورة</button>
        <button class="eq-tool ${pk==='audio'?'on':''}" data-pk="audio">🎧 صوت</button>
        <button class="eq-tool ${pk==='video'?'on':''}" data-pk="video">🎬 فيديو</button>
        ${M1 ? `<button class="eq-tool ${pk==='words'?'on':''}" data-pk="words">🔤 مجموعة كلمات</button>` : ''}
        <span class="eq-sep" id="pfBookSep" hidden></span>
        <button class="eq-tool" id="pfBook" hidden aria-expanded="false">📖 إدراج من نصّ الكتاب</button>
        <span class="eq-bk-err" id="pfBookErr" hidden>تعذّر قراءة نصّ الكتاب</span>
        ${/* 🆕 b366 · قائمةُ المواقع للفيديو وحده: الصورةُ والصوتُ يُرفعان ولا حقلَ يُلصق فيه (upload.js) — فسطرٌ يدعو إلى
              «Google Drive · imgur» تحت «صورة» يدلّ على بابٍ أُغلق */''}
        ${pk === 'video' ? `<span class="eq-hint">${SAFE_HOSTS}</span>` : ''}
      </div>
      <div class="eq-bk" id="pfPick" hidden></div>
      <textarea id="pfBody" style="min-height:240px"
        placeholder="الفقرة كاملة…">${esc(d.body || '')}</textarea>

        <input id="pfMedia" dir="ltr" class="eq-md" value="${esc(d.media || '')}"
             placeholder="${pk==='image'?'رابط الصورة':pk==='video'?'رابط الفيديو':pk==='words'?'رابط التعليمة المسموعة (اختياري)':'رابط المقطع الصوتي'}"
             ${pk ? '' : 'hidden'}>

      <label class="fl" style="margin-top:16px">اللغة</label>
      <select id="pfLang">
        <option value="ar" ${pLang!=='en'?'selected':''}>العربية</option>
        <option value="en" ${pLang==='en'?'selected':''}>English</option>
      </select>

      ${TB ? `
      <label class="fl" style="margin-top:16px" for="pfBand">النطاق</label>
      <input id="pfBand" type="number" min="0" max="24" step="1" inputmode="numeric" dir="ltr"
             value="${d.band ?? ''}" style="max-width:120px">
      <div class="eq-hint">من ١ إلى ٢٤، و٠ لنصّ التمهيد. ومنه صعوبة أسئلته في الاختبار.</div>` : ''}

      ${/* 🆕 b196 · مجموعةُ البدائل — في البنك وحده (185): نصوصٌ هي صيغٌ لنصٍّ واحد، والنموذجُ يختار
            منها حارةً واحدة في كلّ محاولة (`get_quiz`). والاختبارُ العاديّ حارتُه للاختبار كلِّه كما كانت. */
        /* 🆕 b247 · ولا في بنك اختبار المستوى: المحرّكُ يختار المقتطفَ بنطاقه (`placement_pick`) لا بحارة — فحقلٌ لا أثرَ له يُضلّل */
        Z.role === 'bank' && !TB ? `
      <label class="fl" style="margin-top:16px">مجموعة البدائل <span style="opacity:.6">(اختياري)</span></label>
      <input id="pfGroup" dir="auto" value="${esc(d.group || '')}" placeholder="مثال: نص-١">
      <div class="eq-hint">النصوص البديلة لنصّ واحد تحمل الاسم نفسه، ويُختار منها نصّ واحد في كلّ محاولة.
        والفارغ نصّ بلا بديل.</div>` : ''}

      <div class="nav" style="margin-top:16px">
        <button class="btn primary" id="pfSave">${isNew ? 'إضافة وربط' : 'حفظ'}</button>
        <button class="btn ghost" id="pfCancel">إلغاء</button>
        ${!isNew && !p.used ? '<button class="btn ghost eq-del" id="pfDel">🗑 حذف</button>' : ''}
      </div>
    </div>`;

  main.querySelectorAll("[data-pw]").forEach(el =>
    el.onclick = () => wrapSel("pfBody", el.dataset.pw));
  wireBookInsert(main, isNew);

    /* pfMedia حقلٌ واحد يقبل صوتاً وصورةً وفيديو، وهو مخفيّ (hidden) حتى يُختار نوع الوسيط، فالزرّ يظهر معه.
     🆕 b282 · **والزرّ بنوع الوسيط:** صورةٌ ⇒ «رفع صورة» إلى R2 · صوتٌ ومجموعةُ كلمات (تعليمتُها مسموعة) ⇒ «رفع ملفّ صوتيّ» ·
     فيديو ⇒ لا زرّ (رابطُه YouTube أو Drive). وكان زرُّ الصوت يُركَّب تحت الثلاثة — فتحت «صورة» زرٌّ لا يقبل صورة،
     وهو العطلُ نفسُه الذي أُسقط من نموذج المصدر في b231. والتبديلُ يُعيد رسمَ الصندوق، فالزرُّ يتبع النوعَ بلا حارسٍ آخر. */
  const upKind = { image: 'image', audio: 'audio', words: 'audio' }[pk];
  if(upKind) attachUpload('pfMedia', 'q' + (Z?.id ?? ''), upKind);
  /* 🆕 b220 · وتحت حقل الصوت سطورُه وحوارٌ يُولَّد (200 · مختبر الصوتيّات ٣) — كما في نموذج «مقطع صوتي» */
  if(pk === 'audio') attachPassageLines(main.querySelector('#pfMedia'), p);

  main.querySelectorAll("[data-pk]").forEach(el => el.onclick = () => {
    const keep = { title: main.querySelector("#pfTitle").value,
                   body:  main.querySelector("#pfBody").value,
                   media: main.querySelector("#pfMedia").value,
                   lang:  main.querySelector("#pfLang").value,
                   group: main.querySelector("#pfGroup")?.value,
                   band:  main.querySelector("#pfBand")?.value ?? d.band,   // 🆕 b247 · لا يضيع النطاقُ بتبديل نوع الوسيط
                   kind:  pk === el.dataset.pk ? 'text' : el.dataset.pk };
    /* 🔑 المحفوظ يبقى محفوظاً والجديد يبقى جديداً.
       وتمريرُ كائنٍ حيث كان null كان يجعل isNew = !p تصير false،
       فينقلب «إضافة وربط» إلى «حفظ» ويسقط الربط. */
    p ? passageForm({ ...p, ...keep })
      : passageForm(null, keep);
  });
  main.querySelector("#pfCancel").onclick = () => render();
  const pd = main.querySelector("#pfDel");
  if(pd) pd.onclick = () => delPassage(p.id);

  main.querySelector("#pfSave").onclick = async () => {
    const v = id => (main.querySelector('#' + id)?.value || '').trim();
    const words = pk === 'words';
    if(!v("pfBody") && !v("pfMedia") && !(words && v("pfTitle"))){
      toast(words ? "مجموعة الكلمات تحتاج عنواناً أو تعليمة مسموعة" : "النصّ يحتاج نصاً أو مقطعاً صوتياً"); return; }
    /* 🆕 b247 · والنطاقُ يُفحص قبل الحفظ لا بعده — فلا يُحفظ النصّ ويُردّ نطاقُه */
    const band = !TB || v("pfBand") === '' ? null : Number(v("pfBand"));
    if(TB && band !== null && !(Number.isInteger(band) && band >= 0 && band <= 24)){
      toast("النطاق عدد من ٠ إلى ٢٤"); return; }
    const { data, error } = await api.savePassage({
      id: p?.id ?? null, quiz: Z.id, title: v("pfTitle") || null,
      body: v("pfBody") || null, media: v("pfMedia") || null,
      kind: words ? 'words' : v("pfMedia") ? (pk || 'audio') : 'text',
      lang: v("pfLang") || null,
      position: p?.position ?? ((Z.passages||[]).length + 1) });
    if(error){ toast(error.message); return; }
    if(!data.ok){ toast(data.error); return; }

    /* 🆕 b196 · ومجموعةُ البدائل بابُها `set_passage_group` لا `save_passage` — فحفظُ النصّ لا يمسّها،
       وتُكتب بعده إن خالفت المحفوظ. والمقارنةُ بما في القاعدة لا بما في الحقل: تبديلُ نوع الوسيط
       يُعيد رسمَ الصندوق بما كُتب، فيستوي المكتوبُ والمحفوظ في العين وهما مختلفان. */
    if(Z.role === 'bank' && !TB){
      const pid = p?.id ?? data.id;
      const was = (Z.passages || []).find(x => String(x.id) === String(pid))?.group || '';
      if(v("pfGroup") !== was){
        const g = await api.setPassageGroup([pid], v("pfGroup") || null);
        if(g.error || !g.data?.ok) toast(g.error?.message || g.data?.error);
      }
    }
    /* 🆕 b247 · والنطاقُ بابُه `set_passage_band` (214) كالمجموعة — ويُقارَن بالمحفوظ لا بالحقل، للعلّة نفسِها */
    if(TB){
      const pid = p?.id ?? data.id;
      const was = (Z.passages || []).find(x => String(x.id) === String(pid))?.band ?? null;
      if(band !== was){
        const b = await api.setPassageBand(pid, band);
        if(b.error || !b.data?.ok) toast(b.error?.message || b.data?.error);
      }
    }
    if(isNew){ await applyPassage(data.id); toast("أُضيف النصّ ورُبط"); return; }
    toast("حُفظ النصّ"); reload();
  };
}

/* 🆕 b220 · سطورُ النصّ الصوتيّ وحوارٌ يُولَّد (`lines_panel.js` · `dialogue_panel.js` · 200): تحت حقل الصوت وزرِّ رفعه، كما
   في نموذج «مقطع صوتي» (`attachLines` في editor_items.js). وتعذُّرُ تحميلهما لا يمسّ النصَّ ولا حفظَه.
   🔑 **والسطورُ لملفٍّ حُفظ:** تُقرأ من المحفوظ في الاختبار (`Z.passages`) لا من `p` — فتبديلُ نوع الوسيط يُعيد رسمَ الصندوق
      بما في الحقول، وما في الحقل لم يُحفظ بعد. ونصٌّ صار صوتاً ولم يُحفظ ⇒ «تُكتب السطور بعد حفظ النص المشترك».
   🔑 **والحوارُ يُبنى في درس الاختبار** (`dialogue_problem(lesson)` · 199 ①): ملفّاتُه في مجلّد الدرس — فالمحطّةُ والبنكُ بلا لوحته. */
function attachPassageLines(inp, p){
  const saved = p?.id ? (Z?.passages || []).find(x => String(x.id) === String(p.id)) : null;
  const pass = saved?.kind === 'audio' && saved.media ? { id: saved.id, media: saved.media, lang: saved.lang } : { id: null };
  const lesson = ctx?.course?.station === true || ctx?.bank ? null : (ctx?.lesson?.id ?? null);
  Promise.all([import('./lines_panel.js'), lesson ? import('./dialogue_panel.js') : null]).then(([m, dm]) => {
    if(!inp?.isConnected) return;                    // غادر المؤلّفُ قبل التحميل
    const lp = m.linesPanel({ field: inp, passage: pass });
    const up = inp.nextElementSibling?.classList.contains('mf') ? inp.nextElementSibling : inp;
    up.insertAdjacentElement('afterend', lp.el);
    if(!dm) return;
    const dp = dm.dialoguePanel({ field: inp, lesson, host: 'النص المشترك',
      loadRecipe: pass.id ? () => api.passageLines(pass.id).then(r => !r.error && r.data?.ok ? r.data.draft ?? null : null) : null });
    lp.el.insertAdjacentElement('afterend', dp.el);
  }).catch(e => console.error(e));
}

/* 🆕 b190 · «إدراجٌ من نصّ الكتاب» — المقتطفُ يولد من نصّ الدرس حرفاً بدل أن يُنسخ باليد، ثمّ هو نصٌّ
   مستقلٌّ يُعدَّل كما يشاء مؤلّفُه: **لا مقارنةَ بعده ولا مزامنة** (حكمُ المالك · ٢٤ أكتوبر — نصوصُ الكتاب
   كاملةٌ ونصوصُ الاختبار مقتطفةٌ غالباً، فالتطابقُ لا يُطلب).
   🔑 والفقراتُ كما يقسمها الكتاب (`textBlocks` في book.js) وبترقيم هامشه — فـ«الفقرة ٣» هنا هي «الفقرة ٣»
      التي قرأها الطالب. والإدراجُ بـ`insertText` فيبقى Ctrl+Z.
   📐 ونصوصُ الدرس تُقرأ عند أوّل فتحٍ للمحرّر لا مع الاختبار — لا يدفع ثمنَها من لا يحرّر نصّاً — وتبقى للجلسة.
      و`lesson_items` حارسُها `can_author`، وهو من يحرّر هنا. والمحطّةُ بلا درس ⇒ لا زرّ.
   🔴 **والتعذّرُ يُقال** كما في الأهداف والروابط أعلاه: زرٌّ يغيب صامتاً يُسوّي «لا نصَّ في الدرس» و«لم يُقرأ». */
async function bookTexts(){
  const lid = ctx.course?.station === true ? null : ctx.lesson?.id;
  if(!lid) return { texts: [] };
  if(BKT?.lesson === lid) return BKT;
  const r = await api.lessonItems(lid).then(x => x, e => ({ error: e }));
  if(r?.error || !r?.data?.ok) return { texts: [], error: true };
  BKT = { lesson: lid,
          texts: (r.data.items || []).filter(x => x.kind === 'text' && String(x.body || '').trim()) };
  return BKT;
}

function wireBookInsert(main, isNew){
  const btn = main.querySelector('#pfBook'), pick = main.querySelector('#pfPick');
  if(!btn) return;
  bookTexts().then(b => {
    if(!btn.isConnected) return;                       // أُغلق المحرّرُ قبل الوصول
    if(b.error){ main.querySelector('#pfBookErr').hidden = false; return; }
    if(!b.texts.length) return;
    btn.hidden = false;
    main.querySelector('#pfBookSep').hidden = false;
    btn.onclick = () => {
      if(!pick.hidden){ pick.hidden = true; btn.setAttribute('aria-expanded', 'false'); return; }
      openPick(b.texts, 0);
    };
  });

  async function openPick(texts, at){
    const { textBlocks, textDir } = await import('./book.js');
    const item = texts[at];
    const blocks = textBlocks(item.body, item.title);
    pick.hidden = false;
    btn.setAttribute('aria-expanded', 'true');
    pick.innerHTML = `
      <div class="eq-bk-h">${texts.length > 1
          ? `<select id="pkText" aria-label="نصّ الكتاب">${texts.map((t, i) =>
              `<option value="${i}" ${i === at ? 'selected' : ''}>${esc(t.title)}</option>`).join('')}</select>`
          : `<b dir="auto">${esc(item.title)}</b>`}
        <span>تُدرج الفقرات المختارة كما هي حيث المؤشّر.</span></div>
      <div class="eq-bk-list">${blocks.map((x, i) => `
        <label class="eq-bk-i${x.type === 'h' ? ' h' : ''}">
          <input type="checkbox" data-bi="${i}">
          <span class="eq-bk-n">${x.type === 'h' ? 'عنوان' : x.n ? AR(x.n) : '•'}</span>
          <span class="eq-bk-t" dir="auto">${esc(x.raw.replace(/\*\*|__/g, ''))}</span>
        </label>`).join('')}</div>
      <div class="eq-bk-f">
        <button type="button" class="btn primary" id="pkGo">إدراج المختار</button>
        <button type="button" class="btn ghost" id="pkNo">إلغاء</button>
      </div>`;
    pick.querySelector('#pkText')?.addEventListener('change', e => openPick(texts, +e.target.value));
    pick.querySelector('#pkNo').onclick = () => { pick.hidden = true; btn.setAttribute('aria-expanded', 'false'); };
    pick.querySelector('#pkGo').onclick = () => {
      const sel = [...pick.querySelectorAll('[data-bi]:checked')].map(c => blocks[+c.dataset.bi].raw);
      if(!sel.length){ toast("لم تُختر فقرة بعد"); return; }
      insertParas(main.querySelector('#pfBody'), sel.join('\n\n'));
      /* والجديدُ يأخذ لغةَ نصّه من حروفه، وعنوانَه إن خلا — والقائمُ لا يُمسّ منه إلا المتن */
      if(isNew){
        main.querySelector('#pfLang').value = textDir(item.body) === 'ltr' ? 'en' : 'ar';
        const t = main.querySelector('#pfTitle');
        if(!t.value.trim()) t.value = item.title || '';
      }
      pick.hidden = true;
      btn.setAttribute('aria-expanded', 'false');
      toast("أُدرجت " + N(sel.length, 'فقرة', 'فقرتان', 'فقرات', 'فقرة'));
    };
  }
}

/* فقراتٌ حيث المؤشّر، يفصلها عمّا قبلها وما بعدها سطرٌ فارغ — فاصلُ الفقرة في النصّ المشترك وفي الكتاب */
function insertParas(ta, text){
  const a = ta.selectionStart ?? ta.value.length, b = ta.selectionEnd ?? a;
  const before = ta.value.slice(0, a), after = ta.value.slice(b);
  const gap = (s, atEnd) => !s.trim() ? ''
    : (atEnd ? s.endsWith('\n\n') : s.startsWith('\n\n')) ? ''
    : (atEnd ? s.endsWith('\n') : s.startsWith('\n')) ? '\n' : '\n\n';
  const t = gap(before, true) + text + gap(after, false);
  ta.focus();
  ta.setSelectionRange(a, b);
  if(!document.execCommand?.("insertText", false, t)){
    ta.setRangeText(t, a, b, "end");
    ta.dispatchEvent(new Event("input", { bubbles: true }));
  }
}

async function delPassage(id){
  if(!confirm("حذف هذا النصّ المشترك؟")) return;
  const { data, error } = await api.deletePassage(id);
  if(error){ toast(error.message); return; }
  if(!data.ok){ toast(data.error); return; }
  toast("حُذف النصّ"); reload();
}


/* ═══════════ شريط الأوامر · الجاهزية · النشر ═══════════
   🔴 كانت الجاهزية عموداً ثالثاً بعرض ٢٦٠px ملازماً للشاشة، يعرض
      حكماً لا يتغيّر إلا عند الحفظ — فيدفع الكاتب عرضَه في كلّ حرف.
      ⇒ فُرّقت بحسب ما تفعله كلُّ قطعةٍ منها، لا بحسب أصلها:
        · فعلٌ يقع على الاختبار كلِّه ⇐ شريط الأوامر بعرض الصفحة.
        · عدٌّ هو في حقيقته **فلتر** ⇐ رقيقةٌ تُصيب شريط الأسئلة.
        · عائقٌ يمنع النشر ⇐ لافتةٌ بعرض الصفحة، لا سطرٌ في عمودٍ
          يقطّعه أربع كلمات.
   🔒 وبادئة rd* باقية (درس b23): المعرّف يُسمّى بنطاقه، والبحث
      مقيَّدٌ بالشريط — فلا يعتمد على ترتيب العناصر في المستند. */

function toolbar(){
  const r   = Z.readiness || { ok:false, mcq:0, essay:0, issues:[] };
  /* محطّةُ أداةٍ بلا درس — فلا معنى فيها لـ«الدرس مسودّة» */
  const st  = ctx.course?.station === true;
  /* 🆕 b196 · والبنكُ لا يُنشر أبداً (185): حالُه من يسحب منه لا النشر، ولا نشرَ ولا رابطَ تدرّب */
  const bk  = !!ctx.bank;
  const uses = (Z.used_by || []).length;
  const pub = !!Z.published;
  const live = pub && (st || !!ctx.lesson?.published);
  const s = bk    ? { c:'draft', t: uses ? 'بنك · يسحب منه ' + N(uses,'نموذج','نموذجان','نماذج','نموذجاً')
                                         : 'بنك — لا يُنشر' }
          : !pub  ? { c:'draft', t:'مسودّة — لا يظهر لأحد' }
          : live  ? { c:'live',  t:'منشور ويصل الطلاب' }
                  : { c:'half',  t:'منشور — والدرس مسودّة' };

  /* 🆕 b214 · ثلاثُ مجموعاتٍ على سطح `.ed-tools` (التعليلُ عند `.eq-tb` في screens.css):
     «ما هذا» (الرجوعُ والعنوانُ والدرس والرقائق) ⇐ «أدواته» ⇐ «حالُ نشره وفعلُه» متجاورَين في الطرف:
     الكلمةُ التي تقول حالَه بجانب الزرّ الذي يبدّلها.
     📌 والمعرّفاتُ هي هي (rd*): ربطُها في `wireToolbar` لم يُمسّ.
     📌 واسمُ البنك يظهر تحت عنوانه — ولم يكن في الشاشة موضعٌ يقوله؛ والمحطّةُ اسمُها في العنوان (`openQuiz`). */
  const backTo = bk ? 'عودة لبنوك المادة' : st ? 'عودة لأدوات القياس' : backLabel(ctx.course);

  return `
    <div class="ed-tools eq-tb">
      ${cmdHead('rdBack', backTo, bk ? Z.title : ctx.lesson?.title)}

      <div class="eq-kinds">${kindChips()}</div>

      <div class="ed-tg eq-acts">
        ${toolBtn('rdSet', 'settings', 'الإعدادات', '', 'title="الإعدادات"')}
        ${toolBtn('rdPrev', 'eye', 'معاينة', '', 'title="معاينة بعين الطالب"')}
        ${/* 🆕 b89 · الفعلُ واقعٌ على الاختبار كلِّه ⇒ موضعُه شريطُ الأوامر
              لا بطاقةُ سؤال. ولا يشترط نشراً: النشرُ يُدخل البوّابةَ
              والدرجة، وهذه جلسةٌ لا تُقيَّم — وحالُ الأصل يُقال في
              الصندوق قبل التوليد، فلا يُجمَّد مسودّةٌ على غفلة. */''}
        ${bk ? '' : toolBtn('rdLink', 'link', 'رابط تدرّب', '', 'title="رابط يتدرّب به من لا حساب له"')}
      </div>

      <div class="ed-tg">
        <span class="eq-state ${s.c}"${bk ? ' title="البنك لا يراه الطالب إلا داخل نموذج"' : ''}>${s.t}</span>
        ${pub && !live ? toolBtn('rdLsn', 'publish', 'نشر الدرس أيضاً', ' warn') : ''}
        ${bk ? '' : toolBtn('rdPub', pub ? 'unpublish' : 'publish',
             pub ? 'إلغاء النشر' : 'نشر الاختبار', pub ? '' : ' pri',
             `${r.ok ? '' : 'disabled '}title="${r.ok ? '' : pub
               ? 'الجاهزية ناقصة — والزرّ محجوب حتى تكتمل، والتفصيل في اللافتة تحته'
               : 'لا يُنشر قبل أن تكتمل الجاهزية'}"`)}
      </div>
    </div>`;
}

/* رقائق الأنماط — عدٌّ وفلترةٌ في عنصرٍ واحد.
   🔴 والرقمان مختلفان عمداً: quiz_readiness تعدّ **البنود** (وبوّابة
      «٦ مطلوبة» تقيسها)، والطالب يرى **خانات**. فحيث اختلفا كُتب
      الاثنان — والفرق هو ما كان مخفيّاً.
   ⚠️ و«إكمال الناقص» يُعدّ محلّياً: quiz_readiness لا تُرجعه، فلا
      يُنسب إلى البوّابة عددٌ لم تقله. */
function kindChips(){
  const r = Z.readiness || {};
  /* 🆕 b248 · الحدُّ من البوّابة نفسِها (`min` · 216): خمسةٌ لاختبار الكتاب في المكتبة، وستّةٌ لغيره.
     وتعدّه كما تعدّه: الأسئلةُ الموضوعيّةُ كلُّها لا الاختيارُ من متعدّد وحده — فكانت «٦ مطلوبة» تظهر
     على اختبارٍ مكتملٍ أنماطُه غيرُ الاختيار. */
  const min = r.min || 6;
  const obj = ['mcq', 'msq', 'gap', 'match', 'cloze', 'sentence', 'judge', 'ordering'].reduce((t, k) => t + (r[k] || 0), 0);
  const chip = (k, label, n, always) => {
    if(!n && !always) return '';
    const s = kindStat(k);
    const lack = k === 'mcq' && obj < min;
    return `<button class="eq-kb ${LS.f===k?'on':''} ${lack?'lack':''}" data-f="${k}"
        aria-pressed="${LS.f===k}"
        title="${esc(label)} — عرضه وحده في شريط الأسئلة">
        <i>${kIcon(k)}</i><b>${AR(n)}</b><span>${esc(label)}</span>
        ${lack ? `<em>${AR(min)} مطلوبة</em>` : ''}
        ${s.slots !== s.n ? `<em>${N(s.slots,'خانة','خانتان','خانات','خانة')}</em>` : ''}
      </button>`;
  };
  return chip('mcq',      'اختيار من متعدد', r.mcq   || 0, true)
       + chip('msq',      'اختيار متعدّد',   r.msq   || 0)
       + chip('matching', 'مزاوجة',          r.match || 0)
       + chip('gap',      'إكمال ناقص',      kindStat('gap').n)
       + chip('cloze',    'إكمال من قائمة',  r.cloze || 0)
       + chip('sentence', 'اختيار الجملة',   r.sentence || 0)        // 🆕 b241 · 208
       + chip('judge',    'حكم ودليله',      r.judge || 0)           // 🆕 b242 · 209
       + chip('ordering', 'ترتيب',           r.ordering || 0)        // 🆕 b243 · 210
       + chip('essay',    'مقالي',           r.essay || 0)
       + chip('speaking', 'شفهي',            kindStat('speaking').n);   // 🆕 b323 · 435 — محلّيٌّ كالإكمال: quiz_readiness لا تُرجعه
}

/* ما يحول دون الاكتمال — بعرض الصفحة، فيُقرأ سطراً لا عموداً */
function issueBanner(){
  const r  = Z.readiness || {};
  const ms = kindStat('mcq');
  const out = (r.issues || []).map(esc);

  /* فرقُ البنود عن الخانات: حكمٌ على الاختبار كلِّه لا على نمطٍ فيه */
  if((r.mcq || 0) >= 6 && ms.slots < 6)
    out.push(`البوّابة تعدّ البنود (${AR(r.mcq)}) والطالب يرى ${AR(ms.slots)}
      — وعتبة ٦٥٪ على هذا العدد هشّة.`);

  if(!out.length) return '';
  return `<div class="eq-warns">
    <div class="eq-warns-h">⚠️ ما يحول دون اكتمال الاختبار</div>
    <ul>${out.map(x => `<li>${x}</li>`).join('')}</ul>
  </div>`;
}

function wireToolbar(){
  const tb = app.querySelector('.eq-tb'); if(!tb) return;

  tb.querySelector("#rdBack").onclick = leave;
  tb.querySelector("#rdSet").onclick  = quizSettings;
  /* 🔴 b343 · وما كُتب ولم يُحفظ يُجمع قبل المعاينة: كانت ترسم مكانَ المحرّر بلا `collect`، فلا يظهر التعديلُ فيها ويضيع بعد العودة بلا تنبيه */
  tb.querySelector("#rdPrev").onclick = () => {
    const q = Z.questions?.[cur];
    if(dirty && q && document.getElementById('qb')) collect(q);
    preview();
  };

  /* 🆕 b89 · حالُ الأصل يُقال قبل التجميد لا بعده.
     🆕 b196 · والبنكُ بلا الزرّين — فالربطُ يسأل عنهما ولا يفترضهما */
  const lk = tb.querySelector("#rdLink");
  if(lk) lk.onclick = () => practiceLinkBox({
    kind: 'quiz', source: Z.id, title: Z.title,
    note: Z.published ? null
        : 'هذا الاختبار مسودّة — واللقطة تُجمَّد على حاله الآن.' });

  const pl = tb.querySelector("#rdLsn");
  /* ⚠️ pl.onclick = pubLesson كان يمرّر **حدث النقر** إلى quiet،
     فيصير صادقاً ⇒ لا إعادة تحميل ⇒ الزرّ يبقى بعد النشر. */
  if(pl) pl.onclick = () => pubLesson(false);

  wireKinds(tb);
  watchKinds(tb);   /* 🆕 b96 · الرقائق تنكمش قبل أن تُبتر */

  const pb = tb.querySelector("#rdPub");
  if(pb) pb.onclick = async () => {
    const { data, error } = await api.publishQuiz(Z.id, !Z.published);
    if(error){ toast(error.message); return; }
    if(!data.ok){ toast(data.error); return; }
    if(Z.published){ toast("أُلغي النشر"); reload(); return; }
    toast("نُشر الاختبار");
    /* اختبارٌ منشور داخل درسٍ مسودّة لا يصل أحداً — نسأل ولا نفترض */
    if(ctx.lesson && !ctx.lesson.published &&
       confirm("نُشر الاختبار.\n\nوالدرس ما زال مسودّة — فلن يظهر لأحد.\nأتنشر الدرس أيضاً؟")){
      await pubLesson(true);
    }
    reload();
  };
}

const wireKinds = box => box.querySelectorAll(".eq-kb").forEach(el =>
  el.onclick = () => setFilter(el.dataset.f));

/* الرقائق وحدها — فلا يُعاد رسم الشريط كلِّه عند تبديل فلتر */
function paintKinds(){
  const box = app.querySelector('.eq-kinds');
  if(!box) return;
  box.innerHTML = kindChips();
  wireKinds(box);
  fitKinds();   /* 🆕 b96 · عددُ الرقائق وشاراتُها تتغيّر ⇒ يُعاد القياس */
}

/* ═══════════ b96 · الرقائق تنكمش قبل أن تُبتر ═══════════
   🔴 كانت الرقائق تُقصّ صامتةً: ‎flex:1 1 0‎ جعلها بقيّةَ ما فضل،
      وشريطُ التمرير مخفيّ ⇒ ما خرج لا أثرَ له. قيس عند ١٠١٠px
      فسقطت رقيقةٌ كاملة وبُترت أخرى في منتصف كلمتها. والتفصيل في
      تعليق ‎.eq-kinds‎ بـ screens.css — وهنا القياسُ وحده.
   ⚠️ والقياسُ للاحتياج لا لعرض الشاشة: الفيض يتبع طولَ اسم الدرس
      وعددَ الأنماط الحاضرة وحضورَ زرّ «نشر الدرس أيضاً» — فلا
      يُحسم بنقطة قطعٍ في ‎@media‎. */

/* وستّةُ بكسلاتٍ تُغتفر: حشو الرقيقة ٩px وحدُّها ١، فما دون ذلك يقصّ
   من الفراغ لا من الحرف — ولا معلومةَ تُفقد. وبغيرها يُطوى الشريطُ
   كلُّه لأجل بكسلين: قيس «اختيار من متعدد + اختيار متعدّد» عند أوسع
   شاشة فاحتاج ٢٥٢px واتّسع ٢٥٠ — فتسقط التسميتان بلا مقابل.
   🔒 وهي عتبةٌ واحدة للطيّ وللأثر: لو تسامح أحدُهما دون الآخر لرُسم
      تلاشٍ عرضُه ٢٢px على بترٍ عرضُه اثنان — ضجيجٌ يُعلّم تجاهلَه. */
const KTOL = 6;

function fitKinds(){
  const box = app?.querySelector('.eq-kinds');
  if(!box) return;
  const bar = box.closest('.eq-tb');
  const over = () => box.scrollWidth - box.clientWidth > KTOL;

  /* ⚠️ يُقاس موسَّعاً دائماً: لو قيس مطويّاً لوجده يتّسع فرفع الطيَّ،
     فيفيض فيُعاد — تذبذبٌ لا يسكن. فالسؤال «أيتّسع مبسوطاً؟» لا
     «أيتّسع على حاله الآن؟».
     🆕 b214 · ودرجةٌ بعد طيّ الرقائق: أسماءُ الأدوات تُطوى إن بقي الفيض (`.eq-tb.icons`).
     🔴 لأنّ الشريط صار يحمل العنوانَ والسهم معهما — قيس «منشور والدرس مسودّة» عند ١٠١٠px بلا
        هذه الدرجة: الرقائقُ صفرُ عرضٍ، والشريطُ يفيض عن إطاره ٣٩px ويدفع الصفحةَ ٢٠px. وطيُّها يردّ
        نحو ١٧٠px، والاسمُ باقٍ في `title`. وزرُّ النشر وحالُه لا يُطويان: هما ما لا يُخطأ فيه. */
  box.classList.remove('tight');
  bar?.classList.remove('icons');
  if(over()){
    box.classList.add('tight');
    if(over()) bar?.classList.add('icons');
  }

  edgeMark(box);
}

/* وما بقي خارجاً بعد الطيّ يترك أثراً على الجهة التي أخفته.
   ⚠️ والمقدارُ وحده يُعوَّل عليه: ‎scrollLeft‎ في RTL اختلفت فيه
      المتصفّحات إشارةً وأصلاً، واتّفقت على بُعده عن المبتدأ. */
function edgeMark(box){
  const max = box.scrollWidth - box.clientWidth;
  const at  = Math.abs(box.scrollLeft);
  box.classList.toggle('m-s', at > KTOL);
  box.classList.toggle('m-e', max - at > KTOL);
}

/* ═══════════ b96 · ارتفاع الشريط يُقاس ولا يُنقل ═══════════
   🔴 ‎--eqtb‎ كان رقماً مكتوباً بيدٍ في screens.css، وعليه يُبنى ثلاثةٌ:
      التصاقُ عمود الأسئلة تحته · سقفُ ارتفاعه · مرساةُ التمرير. فانحرافُه
      يُغطّي رأسَ العمود **بلا شكوى**. قيس فكان ٤٩ مكتوباً و٥٢ واقعاً —
      ولولا تصادمُ ‎.eq-tb‎ لكان ٥٨. أي أنّ عطلاً كان يستر عطلاً.
   ⇒ يُقرأ من الشريط نفسه كلّما تغيّر حجمُه. والقيمةُ في CSS تبقى قاعاً
     لِما قبل أوّل قياسٍ ولِمن لا جافاسكربت عنده. */
function syncTbH(tb){
  const sc = tb.closest('.eq-sc');
  if(sc) sc.style.setProperty('--eqtb',
    Math.round(tb.getBoundingClientRect().height) + 'px');
}

/* مراقبٌ واحدٌ يُعاد توجيهه لا مراقبٌ لكلّ رسم — والشاشة تُرسم عشراتِ
   المرّات في الجلسة. ويُراقَب الشريطُ لا الرقائق: الطيُّ يغيّر عرضَ
   الرقائق، فمراقبتُها تستدعي القياسَ الذي غيّرها ⇒ حلقة.
   ⚠️ والعنصرُ يُؤخذ من الحدث لا من إغلاقِ أوّل ربط: المراقب يُنشأ مرّةً
      و‎.eq-tb‎ يُعاد بناؤه مع كلّ رسم — فإغلاقٌ يحمل الأوّل يقيس ميّتاً. */
let kindsRO = null;

function watchKinds(tb){
  if(!kindsRO && window.ResizeObserver)
    kindsRO = new ResizeObserver(es => { es.forEach(e => syncTbH(e.target)); fitKinds(); fitList(); });
  if(kindsRO){ kindsRO.disconnect(); kindsRO.observe(tb); }

  const box = tb.querySelector('.eq-kinds');
  if(box) box.onscroll = () => edgeMark(box);

  /* والخطُّ قد لا يكون حُمِّل بعدُ، وعرضُ الرقيقة وارتفاعُ الشريط يتبعانه
     — فيُقاس مرّةً الآن ومرّةً بعد حضوره. ‎document.fonts‎ غير مضمونةٍ في
     كلّ متصفّح، فيُسأل عن وجودها ولا يُفترض. */
  const tick = () => { syncTbH(tb); fitKinds(); fitList(); };
  tick();
  document.fonts?.ready?.then(tick);
}

async function pubLesson(quiet){
  const { data, error } = await api.publishLesson(ctx.lesson.id, true);
  if(error){ toast(error.message); return; }
  if(!data.ok){ toast(data.error); return; }
  ctx.lesson.published = true;
  toast("نُشر الدرس — صار يظهر لطلابه");
  if(!quiet) reload();
}


/* ══════════════════════════════════════════════════════════
   ④ الشريط الهرميّ والمقارنة

   🔑 البنية شبكة لا شجرة: النصّ المشترك **صفّ** (كتلةٌ تُقرأ مرّة)
      والخانة **عمود** (مهارةٌ تُقاس)، والبند نقطة تقاطع. والشجرة
      تختار محوراً واحداً ⇒ العقدة هي الخانة، والنصّ شارة عليها.
      ولماذا لا العكس؟ لأن النصوص تتكرّر بالتصميم (ثلاثة متوازية)
      فتجميعٌ بها يُنتج ثلاث نسخٍ من الشاشة نفسها.

   🔴 والحكم ليس بصمة الفخاخ وحدها: fp() تُرجع [] للمقاليّ، فكانت
      المقارنة '' !== '' ⇒ false ⇒ «✅ متطابقة» لأيّ خانةٍ مقالية
      مهما تباعدت نسخُها. **صدقٌ فارغ** — والعلاج حالةٌ ثالثة:
      لا «متطابق» ولا «مختلف» بل **«لا مادّة للفحص»**.

   🔓 والشريط يُرسَم وحده بـ paintList (وجسدُه وحده بـ paintBody · b211)
      — نظير repaint(q) في الاتجاه المعاكس. فالبحث والطيّ والفلترة لا
      تمسّ cur ولا dirty ولا بطاقة التحرير المفتوحة.
   ══════════════════════════════════════════════════════════ */

let LS = { open: new Set(), q: '', f: 'all', lastCur: -1 };

const members = k => (Z.questions || []).filter(x => x.variant_key === k);
const NOSEC   = '— بلا قسم —';

/* ⚠️ كلُّ نمطٍ يقبله nodePass له سطرٌ هنا — وإلا عُرض مفتاحُه خاماً
   في شارة الفلتر. و«gap» سقط سهواً فكان يُكتب بحروفه اللاتينية. */
const F_LABEL = { mcq:'◉ اختيار من متعدد', msq:'☑ اختيار متعدّد الإجابات',
                  matching:'⇄ المزاوجة', gap:'✎ إكمال الناقص',
                  cloze:'⇢ إكمال من قائمة', essay:'✍️ مقالي', speaking:'🎙️ شفهي',   // 🆕 b323 · 435
                  /* 🔴 b243 · و`sentence` و`judge` سقطا هنا في b241 وb242 — بالعطل نفسِه الذي يصفه رأسُ هذه الخريطة:
                     شارتاهما في عدّاد الأنماط، ونقرُ إحداهما كان يُخفي الأسئلةَ كلَّها ويكتب المفتاحَ خاماً */
                  sentence:'❝ اختيار الجملة', judge:'⚖ حكم ودليله', ordering:'⇅ الترتيب' };
const F_JUDGE = new Set(['all','warn','none','free']);   // ما يسكن الشريط نفسه
/* ⚠️ ومفاتيحُ الأنماط تُشتقّ من F_LABEL لا تُعاد كتابتها: كانت قائمةً
   ثانيةً في nodePass، فنمطٌ يُضاف إلى إحداهما يسقط من الأخرى صامتاً —
   يظهر في القائمة ولا يُفلتِر. (وقع في gap، ويقع في كلّ نمطٍ بعده.) */
const F_KIND  = new Set(Object.keys(F_LABEL));

/* الحكم على الخانة — مصدرٌ واحد يخدم الشريط و variantBar والمقارنة.
   ويُفحص **الاتّساق** لا الحاجة: غياب النصّ المشترك في أسئلة الكتابة
   هو الصواب لا نقص. و❌ تنحصر فيما لا يحتمل تأويلاً. */
function verdict(ms){
  if(ms.length < 2) return { cls:'none', icon:'⬜', fails:['نسخة واحدة'] };
  if(new Set(ms.map(x => x.kind)).size > 1)
    return { cls:'bad', icon:'❌', fails:['نمطان مختلفان — لا يتكافآن'] };
  if(new Set(ms.map(x => x.section || '')).size > 1)
    return { cls:'bad', icon:'❌', fails:['الخانة تعبر قسمين — مهارتان'] };

  const fails = [];
  const withPg = ms.filter(x => x.passage_id).length;
  const pgs    = new Set(ms.filter(x => x.passage_id).map(x => String(x.passage_id)));
  if(withPg && withPg < ms.length)
    fails.push('بعضها بنصّ وبعضها بلا نصّ — سياقان مختلفان');
  else if(withPg === ms.length && pgs.size < ms.length)
    fails.push('نسختان تحت نصّ واحد — لا تُغنيان عن قراءته مرّتين');

  /* ⚠️ الحالة الثالثة: بلا خيارات فلا بصمة — ولا يُمنح ✅ على فحصٍ لم يقع */
  /* 🆕 المزاوجة: خياراتُها **بنود** بلا أكواد، فبصمتُها [] دائماً —
     ومقارنةُ [] بـ[] تمنح ✅ لخانةٍ لم تُفحص. وهو «الصدق الفارغ»
     الذي أوقع المقاليّ من قبل، فيُسبَق هنا بحالته الثالثة. */
  if(ms.some(x => x.kind === 'matching'))
    return fails.length
      ? { cls:'warn', icon:'⚠️', fails, manual:true }
      : { cls:'none', icon:'⬜', manual:true,
          fails:['لا فحص آليّ للمزاوجة — التكافؤ حكمُك أنت'] };

  /* 🆕 113 · والرسالةُ تسمّي النمط ولا تقول «المقاليّ» عن كلّ ما لا
     خيارات له: «إكمال من قائمة» خيارُه في bank لا في options، فيقع
     هنا — ولافتةٌ تُسمّيه بغير اسمه تُعلّم الناظرَ ألّا يقرأها. */
  if(!ms.every(x => (x.options || []).length))
    return fails.length
      ? { cls:'warn', icon:'⚠️', fails, manual:true }
      : { cls:'none', icon:'⬜', manual:true,
          fails:[`لا فحص آليّ لـ«${KIND_LABEL[ms[0].kind] || 'هذا النمط'}» — التكافؤ حكمُك أنت`] };

  if(new Set(ms.map(x => fp(x).join('·'))).size > 1)
    fails.push('الفخاخ غير متطابقة — صحّح الخيار لا الكود');
  if(new Set(ms.map(x => x.difficulty || 'medium')).size > 1)
    fails.push('الصعوبة مختلفة');

  return fails.length ? { cls:'warn', icon:'⚠️', fails }
                      : { cls:'ok',   icon:'✅', fails:[] };
}

/* ═══════════ بناء الشجرة ═══════════ */

/* Map لا كائن: المفتاح نصٌّ من عند المؤلّف — و«constructor» اسمُ قسمٍ صالح */
function groups(){
  const g = new Map();
  (Z.questions || []).forEach((q, i) => {
    const k = q.section || NOSEC;
    if(!g.has(k)) g.set(k, []);
    g.get(k).push(i);
  });
  return g;
}

/* عُقَدُ القسم: خانةٌ واحدة لكل مفتاح، وسؤالٌ حرٌّ لكل بندٍ بلا مفتاح */
function nodes(idxs){
  const out = [], seen = new Map();
  for(const i of idxs){
    const k = Z.questions[i].variant_key;
    if(!k){ out.push({ t:'q', i }); continue; }
    if(!seen.has(k)){ const n = { t:'v', key:k, idx:[] }; seen.set(k, n); out.push(n); }
    seen.get(k).idx.push(i);
  }
  return out;
}

const kIcon = k => k === 'essay' ? '✍️' : k === 'speaking' ? '🎙️' : k === 'msq' ? '☑'
                 : k === 'matching' ? '⇄' : k === 'gap' ? '✎'
                 : k === 'cloze' ? '⇢' : k === 'sentence' ? '❝' : k === 'judge' ? '⚖'
                 : k === 'ordering' ? '⇅' : '◉';

/* نصُّ الصفّ في الشريط — والقصُّ هنا سقفٌ للرسم لا حدٌّ لما يُرى: ما يُرى يحكمه عرضُ الصفّ ونقاطُ CSS.
   🔴 b212 · كان ٣٠ حرفاً في الخانة و٣٨ في السؤال، والحركاتُ تُعدّ أحرفاً ⇒ يُقطع النصّ قبل أن يمتلئ
      الصفّ بلا نقاطٍ تدلّ على القطع، ويضيع ما يُفسَح له. و١٦٠ لأنّ الشريط في الضيّق بعرض الصفحة. */
const rowText = x => esc((x.body || '').slice(0, 160) || '—');

function stats(){
  const qs = Z.questions || [];
  const keys = [...new Set(qs.map(x => x.variant_key).filter(Boolean))];
  let warn = 0, none = 0;
  keys.forEach(k => { const v = verdict(members(k));
    if(v.cls === 'warn' || v.cls === 'bad') warn++; else if(v.cls === 'none') none++; });
  const free = qs.filter(x => !x.variant_key).length;
  return { n: qs.length, slots: keys.length + free, warn, none, free };
}

/* 🔴 عدّ الخانات — ما يراه الطالب.
   quiz_readiness تعدّ **البنود**، ومجموعها مجموع المؤلَّف كله.
   والفرق بين الرقمين هو ما كان مخفيّاً، وبوّابة «٦ مطلوبة» تقيس الأول. */
function kindStat(k){
  const qs = (Z.questions || []).filter(x => x.kind === k);
  const slots = new Set(qs.map((x, i) => x.variant_key || ('q' + (x.id ?? 'n' + i)))).size;
  return { n: qs.length, slots };
}

function nodePass(n){
  const f = LS.f, s = LS.q.trim().toLowerCase();
  const qs = n.t === 'q' ? [Z.questions[n.i]] : n.idx.map(i => Z.questions[i]);
  if(s && !/^\d+$/.test(s) && !qs.some(x => (x.body || '').toLowerCase().includes(s)))
    return false;
  if(f === 'all')  return true;
  if(f === 'free') return n.t === 'q';
  if(F_KIND.has(f)) return qs.some(x => x.kind === f);
  if(n.t !== 'v')  return false;
  const v = verdict(members(n.key));
  if(f === 'warn') return v.cls === 'warn' || v.cls === 'bad';
  if(f === 'none') return v.cls === 'none';
  return true;
}

/* ═══════════ الرسم ═══════════ */

/* 🔴 b211 · قسمان يُرسم كلٌّ منهما وحده. كان الشريط يُرسم جملةً مع كلّ طيٍّ وكلّ حرفٍ في البحث،
   وموضعُ التمرير يسكن العنصر ⇒ نقرةُ قسمٍ في آخر القائمة تُعيدها إلى أوّلها فيخرج ما نُقر عليه
   — قيس: الموضع ١٢٩٨ ⇒ ٠ والرأسُ المنقور عند y=١٨١١ والقائمة تعرض ٣٥٦–٥٥٨. وبقاءُ الجسد
   نفسِه يحفظ موضعَه بلا حسابٍ يُكتب، وحقلُ البحث يبقى بتركيزه بلا إعادةٍ يدويّة. */
const sidebar = () => `<div class="eq-top">${listHead()}</div>
    <div class="eq-body" id="lbody">${listBody()}</div>${oldFoot()}`;

/* 🆕 b342 · ذيلُ القائمة: إصداراتٌ قديمة ما زالت في درجات من أجاب عنها (459). «إصدار جديد» يُخرج السؤالَ من الاختبار
   ولا يُخرجه من النسب، فإن كان خاطئاً فهذا بابُه الوحيد. وخارجَ الجسد المُمرَّر ليُرى، ولا يُرسم حيث لا شيء. */
function oldFoot(){
  if(OLD?.error) return `<div class="eq-old err">تعذّر تحميل الإصدارات القديمة</div>`;
  if(!OLD?.rows.length) return '';
  return `<details class="eq-old"><summary>إصدارات قديمة أُجيب عنها <span>${AR(OLD.rows.length)}</span></summary>
    <div class="eq-old-l">${OLD.rows.map(q => `<button type="button" data-old="${q.id}" title="معاينة الحذف">
      <span class="eq-b" dir="auto">${rowText(q)}</span><span class="eq-old-n">${q.answers ? answersN(q.answers) : ''}</span></button>`).join('')}</div>
  </details>`;
}
const wireOld = box => box.querySelectorAll('[data-old]').forEach(el => el.onclick = () => {
  const q = OLD.rows.find(x => String(x.id) === el.dataset.old);
  if(q) voidQ({ id: q.id, body: q.body, retired: true });
});

function listBody(){
  const qs = Z.questions || [];
  const pg = new Map((Z.passages || []).map((p, i) => [String(p.id), i + 1]));

  /* الانتقال يفتح مظروفَ السؤال — والطيّ اليدويّ يبقى بعده */
  if(LS.lastCur !== cur){
    const q = qs[cur];
    if(q){
      LS.open.add('s:' + (q.section || NOSEC));
      if(q.variant_key) LS.open.add('v:' + q.variant_key);
    }
    LS.lastCur = cur;
  }

  const searching = !!LS.q.trim() || LS.f !== 'all';

  /* 🆕 b300 · السحبُ للترتيب — ولا سحبَ والبحثُ قائم (القائمةُ مصفّاةٌ فالجارُ الظاهرُ ليس الجار)،
     ولا وسؤالٌ جديدٌ لم يُحفظ (reorder_questions تأخذ معرّفاتٍ كاملة). */
  const canDrag = !searching && qs.every(x => x.id);
  const qRow = i => {
    const x = qs[i];
    return `<div class="eq-item ${i===cur?'on':''}" data-i="${i}"${canDrag
        ? ' draggable="true" title="السحب ينقله إلى موضع آخر"' : ''}>
      <span class="eq-n">${AR(i+1)}</span>
      <span class="eq-b" dir="auto">${rowText(x)}</span>
      <span class="eq-k">${x.passage_id?'📖':''}${kIcon(x.kind)}</span></div>`;
  };

  const vRow = n => {
    const ms    = members(n.key);
    const v     = verdict(ms);
    const open  = LS.open.has('v:' + n.key) || searching;
    const here  = n.idx.includes(cur);
    const first = qs[n.idx[0]];              // لا تسمَّ head: مستوردةٌ من ui.js
    /* 🔴 b212 · ومفتاحُ الخانة لا يُكتب في صفّها: `v8940` يولّده `set_variant` من أصغر معرّف، وعملُه
       جمعُ النسخ عند السحب. لا يكتبه المعلّم ولا يبحث به (رقمُ البحث رقمُ السؤال)، وكان يأخذ
       من نصّ السؤال — وبالنصّ وحده تُعرف الخانة. ويبقى العدد، وهو ما يتغيّر به قرارُ المعلّم.
       والمفتاحُ عند الوقوف: فبه يسمّيها عمودُ التحرير والمقارنة، وهو الجسرُ بينهما وبين الشريط. */
    return `<div class="eq-var ${here?'on':''}">
      <div class="eq-vh" data-v="${esc(n.key)}">
        <span class="eq-ar">${open?'▾':'▸'}</span>
        <span class="eq-vk" title="خانة ${esc(n.key)} · ${copies(ms.length)}">⇄ ${AR(ms.length)}</span>
        <span class="eq-vb" dir="auto">${rowText(first)}</span>
        <span class="eq-flag ${v.cls}" data-cmp="${esc(n.key)}"
              title="قارِن نسخ الخانة" style="cursor:pointer">${v.icon}</span>
      </div>
      ${open ? `<div class="eq-subs">
        ${n.idx.map(i => `<span class="eq-sub ${i===cur?'on':''}" data-i="${i}">
            ${AR(i+1)}${qs[i].passage_id ? ' 📖'+AR(pg.get(String(qs[i].passage_id))||0) : ''}
          </span>`).join('')}
        <span class="eq-sub" data-cmp="${esc(n.key)}">⇄ قارِن</span>
      </div>` : ''}</div>`;
  };

  let body = '';
  for(const [sec, idxs] of groups()){
    const ns = nodes(idxs).filter(nodePass);
    if(!ns.length) continue;
    const open = LS.open.has('s:' + sec) || searching;
    const slots = new Set(idxs.map(i => qs[i].variant_key || ('q' + i))).size;
    const pgs = [...new Set(idxs.map(i => qs[i].passage_id).filter(Boolean).map(String))];

    /* المظروف عنصرٌ يحوي رأسَه وصفوفَه — ليلتصق الرأس في حدود قسمه ويدفعه القسم التالي */
    body += `<div class="eq-sec"><div class="eq-grp" data-s="${esc(sec)}">
        <span class="eq-ar">${open?'▾':'▸'}</span>
        <span class="eq-gt" dir="auto">${esc(sec)}</span>
        <span class="eq-gc">${AR(idxs.length)} · ${N(slots,'خانة','خانتان','خانات','خانة')}</span></div>`;
    if(open){
      if(pgs.length) body += `<div class="eq-pgs">${pgs.map(id =>
          `<span class="eq-pgc" data-pg="${esc(id)}">📖 ${AR(pg.get(id)||0)}
            ${esc(((Z.passages||[]).find(p => String(p.id)===id)?.title) || 'نصّ مشترك')}
          </span>`).join('')}</div>`;
      body += ns.map(n => n.t === 'q' ? qRow(n.i) : vRow(n)).join('');
    }
    body += '</div>';
  }

  return body || '<div class="eq-none">لا سؤال يطابق البحث أو الفلتر</div>';
}

/* b326 · في سطرٍ واحد لا يتّسع المكان لشرح الفرق بين «من متعدّد» و«متعدّد».
   لذلك سُمّي الخياران بعدد الإجابات، وبقي الشرح عند الوقوف على النوع. */
function addMenu(){
  const line = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"
    stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  const item = (kind, mark, label, hint) =>
    `<button type="button" data-k="${kind}" title="${hint}">${mark}${label}</button>`;
  return `<div class="addmenu" id="addmenu" role="group" aria-label="نوع السؤال" hidden>
    <div class="addmenu-list">
      ${item('mcq', icon('target'), 'اختيار إجابة واحدة', 'إجابة واحدة صحيحة')}
      ${item('msq', line('M3 6l2 2 4-5M12 6h9M3 16l2 2 4-5M12 16h9'), 'اختيار عدّة إجابات', 'أكثر من إجابة صحيحة')}
      ${item('gap', icon('edit'), 'إكمال الناقص', 'يكتب الطالب الإجابة')}
      ${item('cloze', line('M3 5h18M6 11h12M9 16l3 3 3-3'), 'إكمال من قائمة', 'يختار من كلمات مُعطاة')}
      ${item('matching', line('M3 7h18l-4-4M21 17H3l4 4'), 'المزاوجة', 'لكلّ بند درجة')}
      ${item('ordering', line('M7 20V4L3 8M7 4l4 4M17 4v16l-4-4M17 20l4-4'), 'الترتيب', 'لكلّ رابطٍ صحيح درجة')}
      ${item('sentence', line('M4 5h16M4 19h16M3 9h18v6H3z'), 'اختيار الجملة', 'ينقر الطالب جملةً في النصّ المشترك')}
      ${item('judge', line('M12 3v17M7 20h10M3 6h18M6 6l-4 9q4 4 8 0zM18 6l-4 9q4 4 8 0z'), 'حكم ودليله', 'حكمٌ يُختار، ثمّ جملةٌ تدلّ عليه')}
      ${item('essay', icon('worksheet'), 'مقالي قصير', 'يصحّحه المعلّم')}
      ${item('speaking', MIC_ICON, 'شفهي', 'يجيب الطالب بصوته')}
    </div>
    <button type="button" class="addmenu-more"><span></span>${icon('chev')}</button>
  </div>`;
}

function listHead(){
  const st = stats();
  const fb = (k, label, n, cls) => `<button class="eq-fb ${cls || ''} ${LS.f===k?'on':''}"
      data-f="${k}">${label}${n !== undefined ? ' ' + AR(n) : ''}</button>`;

  /* 🔑 b211 · الفلترُ الذي لا يغيّر شيئاً لا يُعرض: صفرٌ لا نتيجةَ له، و«بلا خانة» في اختبارٍ
     كلُّه بلا خانات هو «الكلّ» باسمٍ ثانٍ. وكانت الأربعة تُرسم أبداً فتلتفّ صفَّين (٦٠px)
     لتقول ما لا يُفيد — قيس: «٢٨ · ٠ · ٠ · ٢٨». ولا تُفقَد معلومة: حكمُ الخانة على صفّها،
     والعددُ الكلّيّ في العنوان. وإذا ظهر «⚠️ يحتاج نظرة ٣» صار خبراً لا زخرفة.
     ⚠️ والفعّال يبقى وإن صار صفراً: هو منفذُ الخروج من نفسه. */
  const judge = [['warn', '⚠️ يحتاج نظرة', st.warn, 'warn'],
                 ['none', '⬜ بلا فحص',    st.none],
                 ['free', 'بلا خانة',      st.free]]
    .filter(([k, , n]) => LS.f === k || (n > 0 && !(k === 'free' && n === st.n)));

  /* 🔑 «سؤال جديد» يتصدّر الشريط بكلمته لا برمزه: كان ＋ وحده في
     صندوقٍ يقاسمه ⇪ نصفين، فبدا الفعلُ الأكثرُ تكراراً في المحرّر
     كلِّه زرَّ أداةٍ ثانوية. والاستيراد فعلُ مرّةٍ في عمر الاختبار
     ⇒ أيقونةٌ مربّعة بجانبه، لا نصفُ الصفّ.
     🆕 b211 · ويقاسم العنوانَ صفَّه: صفٌّ للعنوان وصفٌّ للفعل كانا ٨٥px، والعنوانُ لا يشغل
     إلا ثلثَ عرضه. والخانات تحت الأسئلة وحيث تختلف عنها فقط — سنّةُ رقائق الأنماط (kindChips). */
  return `
      <div class="eq-hrow">
        <div class="eq-h"><b>الأسئلة ${AR(st.n)}</b>${st.slots !== st.n
          ? `<span>${N(st.slots,'خانة','خانتان','خانات','خانة')}</span>` : ''}</div>
        <div class="eq-adds">
          <button class="eq-new" id="addq" aria-controls="addmenu" aria-expanded="false">
            <span class="eq-new-p">＋</span><span>سؤال جديد</span>
            <span class="eq-new-c">▾</span></button>
          <button class="eq-ab ico" id="imp" title="استيراد وتصدير">⇪</button>
        </div>
      </div>
      ${addMenu()}

      <input class="eq-sr" id="lsq" value="${esc(LS.q)}"
             placeholder="بحث في النصّ · أو رقم ثمّ Enter">
      ${judge.length ? `<div class="eq-f">
        ${fb('all','الكل', st.n)}
        ${judge.map(([k, label, n, cls]) => fb(k, label, n, cls)).join('')}
      </div>` : ''}
      ${F_JUDGE.has(LS.f) ? '' : `<button class="eq-chipf" id="lclr">
        <span>${esc(F_LABEL[LS.f] || LS.f)}</span>
        <span style="margin-inline-start:auto">✕</span></button>`}`;
}

/* الشريط كلُّه — لتبدّل الفلتر وحده: رقائقُه في الرأس ونتيجتُه في الجسد */
function paintList(){
  const box = app.querySelector('.eq-list');
  if(!box) return;
  box.innerHTML = sidebar();
  wireList();
  revealCur();
}

/* الجسد وحده — لِما لا يمسّ الرأس: طيٌّ وفتحٌ وبحث. والعنصرُ باقٍ فموضعُه باقٍ. */
function paintBody(){
  const body = app.querySelector('#lbody');
  if(!body) return null;
  body.innerHTML = listBody();
  wireBody(body);
  return body;
}

/* ═══════════ b211 · القائمة لا تتحرّك تحت يد المؤلّف ═══════════
   🔴 كان بعد كلّ رسمٍ ‎.on‎.scrollIntoView — وهو **يحرّك كلَّ ما يقبل التمرير حتى الصفحة**،
      و‎.on‎ هو السؤال الحاضر لا ما نُقر عليه. ففي الضيّق نقرةُ قسمٍ في أسفل القائمة تقذف
      الصفحة إلى السؤال الحاضر في أعلاها — قيس: ١٣٩٦ ⇒ ٥١٦، والرأسُ المنقور من y=٢٠٠ إلى ١٠٨٠.
   ⇒ لا ‎scrollIntoView‎ هنا: الحساب على جسد الشريط وحده، والصفحة لا تُمسّ. */

/* الشريطُ ملازمٌ للشاشة في الحاسوب، وفي الضيّق عنصرٌ في المجرى وجسدُه لا يُمرَّر.
   والسؤالُ للنمط نفسِه لا لعرضٍ يُكتب هنا: نقطةُ القطع تسكن @media في screens.css. */
const listSticks = () => {
  const b = app?.querySelector('.eq-list');
  return !!b && getComputedStyle(b).position === 'sticky';
};

/* رأسُ القسم لاصقٌ فوق الجسد، فما تحته محجوبٌ وإن كان «داخل» القائمة */
const stuckH = el => el.closest('.eq-sec')?.querySelector('.eq-grp')?.offsetHeight || 0;

/* الحاضر — يُظهَر إن كان خارج القائمة ولا يتحرّك شيءٌ إن كان ظاهراً.
   والخانةُ كلُّها لا نسختُها: صفُّها هو ما يُقرأ، و‎.eq-var.on‎ تبقى وإن طوى المؤلّف نسخَها. */
function revealCur(){
  const body = app.querySelector('#lbody');
  const on = body?.querySelector('.eq-item.on, .eq-var.on');
  if(!on || !listSticks()) return;
  const B = body.getBoundingClientRect(), R = on.getBoundingClientRect();
  const top = B.top + stuckH(on) + 4, bottom = B.bottom - 6;
  if(R.top < top) body.scrollTop -= top - R.top;
  else if(R.bottom > bottom) body.scrollTop += Math.min(R.bottom - bottom, R.top - top);
}

/* الطيّ والفتح: ما نُقر عليه يبقى تحت المؤشّر.
   والتصحيحُ لرأسٍ لاصق يُطوى: موضعُه الطبيعيّ فوق الجسد، فيختفي من تحت اليد لولاه.
   ثمّ ما انفتح يُظهَر كاملاً — فلا يبقى على المؤلّف أن يمرّر ليرى ما طلبه — ولا يخرج رأسُه. */
function toggleNode(key, el){
  const y = el.getBoundingClientRect().top;
  const opening = !LS.open.has(key);
  opening ? LS.open.add(key) : LS.open.delete(key);

  const body = paintBody();
  const now = [...(body?.querySelectorAll(key[0] === 's' ? '.eq-grp' : '.eq-vh') || [])]
    .find(x => (x.dataset.s ?? x.dataset.v) === key.slice(2));
  if(!now) return;

  const dy = now.getBoundingClientRect().top - y, sticks = listSticks();
  if(dy){
    if(sticks) body.scrollTop += dy;
    else window.scrollBy({ top: dy, behavior: 'instant' });
  }
  if(!opening || !sticks) return;

  const box = now.closest('.eq-var') || now.closest('.eq-sec');
  const B = body.getBoundingClientRect(), R = box.getBoundingClientRect();
  const over = R.bottom - B.bottom + 6;
  if(over <= 0) return;
  const room = R.top - B.top - (box.matches('.eq-var') ? stuckH(box) : 0);
  body.scrollBy({ top: Math.min(over, room),
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}

/* 🔴 ارتفاعُ الشريط يتبع ما بقي من الشاشة: سقفُه في CSS محسوبٌ لحال الالتصاق، وأعلى الصفحة
   يبدأ أدنى من ذلك بعنوان الشاشة ⇒ يفيض أسفلها — قيس ٥٦px عند ارتفاع ٥٧٤، فتختفي آخرُ
   الأسئلة ولا يدلّ على ذلك شيء. ⇒ يُقاس ما بقي فعلاً كلّما تحرّكت الصفحة.
   والمستمعان مرّةً في عمر الوحدة (درسُ shutMenuOnce أدناه)، ويبحثان عن الشريط عند الحاجة.
   ⚠️ وقاعٌ ٢٤٠: شاشةٌ أقصرُ من ذلك يمرّرها ‎.eq-list‎ نفسُه، خيرٌ من قائمةٍ لا تُرى. */
function fitList(){
  const box = app?.querySelector('.eq-list');
  if(!box) return;
  if(!listSticks()){ box.style.maxHeight = ''; return; }
  /* b327 · عند نهاية الشبكة يدفع المتصفّح الشريط اللاصق إلى أعلى.
     قياسُ رأس الشريط نفسه كان يزيد ارتفاعه مع كلّ دفعة تمرير فيرتفع أكثر،
     حتى يتّسع لكلّ الأسئلة ويزول التمرير الداخلي. نأخذ بداية الشبكة وحدّ
     الالتصاق من CSS، وكلاهما مستقلّ عن ارتفاع الشريط. */
  const top = Math.max(box.parentElement.getBoundingClientRect().top,
                       parseFloat(getComputedStyle(box).top));
  box.style.maxHeight = Math.max(240, Math.floor(innerHeight - top - 10)) + 'px';
}
addEventListener('scroll', fitList, { passive: true });
addEventListener('resize', fitList);

function wireList(){
  const box = app.querySelector('.eq-list');
  if(!box) return;
  wireHead(box);
  wireBody(box.querySelector('#lbody'));
  wireOld(box);
}

function wireHead(box){
  const sr = box.querySelector("#lsq");
  if(sr){
    sr.oninput = e => {
      LS.q = e.target.value;
      const body = paintBody();
      /* نتائجُ جديدة ⇒ من أوّلها · وأُفرغ البحث ⇒ عودةٌ إلى حيث كان المؤلّف */
      if(LS.q.trim()){ if(body) body.scrollTop = 0; }
      else revealCur();
    };
    sr.onkeydown = e => {
      if(e.key !== 'Enter') return;
      const m = /^\d+$/.exec(LS.q.trim());
      if(!m) return;
      const i = +m[0] - 1;
      /* ⚠️ ويُفرَغ الحقل هنا لا بالرسم بعده: رقمُ السؤال الحاضر لا تُعيد `go` رسمَ شيءٍ لأجله،
         فيبقى الرقم في الحقل والأقسامُ كلُّها مفتوحة. */
      if(i >= 0 && i < (Z.questions||[]).length){
        LS.q = ''; e.target.value = ''; paintBody(); go(i);
      }
      else toast("لا سؤال بهذا الرقم");
    };
  }

  box.querySelectorAll("[data-f]").forEach(el =>
    el.onclick = () => setFilter(el.dataset.f));
  const cl = box.querySelector("#lclr");
  if(cl) cl.onclick = () => setFilter(LS.f);     // نقضٌ لنفسه ⇒ 'all'

  wireAddMenu(box.querySelector("#addmenu"));
  box.querySelector("#imp").onclick = importBox;
  const i0 = document.getElementById("imp0");      // في البطاقة الفارغة وسط الشاشة
  if(i0) i0.onclick = importBox;
}

function closeAddMenu(am, restore = false){
  am.hidden = true;
  const trigger = document.getElementById(am.dataset.trigger);
  trigger?.setAttribute('aria-expanded', 'false');
  if(restore) trigger?.focus({ preventScroll:true });
}

function wireAddMenu(am){
  const list = am.querySelector('.addmenu-list');
  const items = [...list.querySelectorAll('[data-k]')];
  const more = am.querySelector('.addmenu-more');
  const label = more.querySelector('span');
  // الصفّ المقطوع لا يُعَدّ ظاهراً. يتغيّر العدد مع اللمس وقِصر الشاشة والتكبير.
  function updateMore(){
    const bottom = list.getBoundingClientRect().bottom;
    const n = items.filter(el => el.getBoundingClientRect().bottom > bottom + 1).length;
    const text = n ? N(n,'خيار آخر','خياران آخران','خيارات أخرى','خيارًا آخر') : 'العودة للأعلى';
    if(label.textContent !== text) label.textContent = text;
    more.classList.toggle('back', !n);
  }
  list.onscroll = updateMore;
  more.onclick = () => {
    list.scrollTo({ top:more.classList.contains('back') ? 0 : list.scrollTop + list.clientHeight,
      behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };

  /* زنادان لقائمةٍ واحدة: زرّ الشريط، وزرّ البطاقة الفارغة وسط
     الشاشة. فالموضع وسيطٌ لا ثابت. */
  const openMenu = (an, keyboard) => {
    if(!am.hidden) return closeAddMenu(am);
    am.dataset.trigger = an.id;
    am.dataset.pageY = scrollY;
    an.setAttribute('aria-expanded','true');
    am.style.maxHeight = '';
    am.hidden = false;                     // يُقاس بعد الإظهار: المخفيّ بلا مقاس
    list.scrollTop = 0;
    const r = an.getBoundingClientRect(), w = am.offsetWidth, h = am.offsetHeight;
    /* ⚠️ وتُحاذى بالحافّة **الموافقة لاتّجاه الصفحة**: محاذاة يسارٍ
       ثابتة كانت تُخرج القائمة من تحت الزرّ في صفحةٍ من اليمين. */
    const rtl  = getComputedStyle(document.documentElement).direction === 'rtl';
    const want = rtl ? r.right - w : r.left;
    /* ⚠️ وتُقلب فوق الزرّ إذا ضاق ما تحته، ولا تُقصّ إلى أعلاه:
       القصُّ كان يُجلسها **على الزرّ نفسه** فتحجب ما نُقر عليه. */
    /* b326 · يبدأ الحيّز بعد الترويسة وشريط الأدوات الملتصق، لا عند صفر النافذة.
       وإذا ضاق الجانبان نقصت صفوف القائمة وبقي زرّ المزيد في متناول اليد. */
    const tb = app.querySelector('.eq-tb');
    const top = Math.max(document.getElementById('bar').getBoundingClientRect().bottom,
      getComputedStyle(tb).position === 'sticky' ? tb.getBoundingClientRect().bottom : 0) + 6;
    const bottom = innerHeight - 8;
    const down = Math.max(top, r.bottom + 6), below = bottom - down, above = r.top - 6 - top;
    const up = below < h && above > below;
    const room = up ? above : below;
    const row = items[0].offsetHeight, frame = h - list.clientHeight;
    // في الهاتف الأفقي قد لا يبقى إلا سطر واحد. نستعير الحيّز بجانب الزرّ إن اتّسع.
    const side = r.left >= w + 14 ? r.left - w - 6 : r.right + w + 14 <= innerWidth ? r.right + 6 : null;
    const beside = room < frame + 3 * row && side !== null;
    const tight = beside || room < frame + row;
    am.style.left = (beside ? side : Math.max(8, Math.min(want, innerWidth - w - 8))) + 'px';
    const space = tight ? bottom - top : room;
    // لا نقطع سطراً في آخر القائمة، فتبدأ الدفعة التالية بأوّل خيار لم يُرَ.
    const rows = Math.floor((space - frame) / row);
    am.style.maxHeight = Math.max(0, rows > 0 ? frame + rows * row : space) + 'px';
    am.style.top = (tight ? Math.max(top, Math.min(r.top, bottom - am.offsetHeight))
                  : up ? r.top - 6 - am.offsetHeight : down) + 'px';
    updateMore();
    if(keyboard) items[0].focus({preventScroll:true});
  };

  for(const btn of app.querySelectorAll('#addq, #add0')){
    btn.setAttribute('aria-expanded','false');
    btn.onclick = e => { e.stopPropagation(); openMenu(btn, e.detail === 0); };
    btn.onkeydown = e => {
      if(e.key !== 'ArrowDown') return;
      e.preventDefault();
      if(am.hidden) openMenu(btn, true);
      else items[0].focus();
    };
  }
  am.onkeydown = e => {
    const i = items.indexOf(e.target);
    const next = {ArrowDown:i+1, ArrowUp:i<0 ? items.length-1 : i-1, Home:0, End:items.length-1}[e.key];
    if(!Number.isInteger(next)) return;
    e.preventDefault();
    const el = items[Math.max(0, Math.min(items.length-1, next))];
    el.focus({preventScroll:true});
    const a = el.getBoundingClientRect(), b = list.getBoundingClientRect();
    if(a.top < b.top) list.scrollTop += a.top - b.top;
    else if(a.bottom > b.bottom) list.scrollTop += a.bottom - b.bottom;
  };
  items.forEach(el => el.onclick = () => { closeAddMenu(am, true); addQuestion(el.dataset.k); });
  shutMenuOnce();
}

function wireBody(body){
  if(!body) return;
  body.querySelectorAll("[data-s]").forEach(el => el.onclick = () =>
    toggleNode('s:' + el.dataset.s, el));
  body.querySelectorAll(".eq-vh").forEach(el => el.onclick = () =>
    toggleNode('v:' + el.dataset.v, el));

  /* ⚠️ الحكم داخل الرأس — فلولا إيقاف الفقاعة لطوى المظروفَ معه */
  body.querySelectorAll("[data-cmp]").forEach(el => el.onclick = e => {
    e.stopPropagation(); compareVariant(el.dataset.cmp); });
  body.querySelectorAll("[data-i]").forEach(el => el.onclick = e => {
    e.stopPropagation(); go(+el.dataset.i); });
  body.querySelectorAll("[data-pg]").forEach(el => el.onclick = () => {
    const i = (Z.questions||[]).findIndex(x => String(x.passage_id) === el.dataset.pg);
    if(i >= 0) go(i);
  });
  wireDrag(body);
}

/* ═══════════ 🆕 b300 · الترتيب بالسحب في الشريط ═══════════
   كان الترتيبُ سهمين يُبدِّل كلٌّ منهما السؤالَ بجاره، فنقلُ سؤالٍ خمسة مواضع خمسُ نقرات
   وخمسُ رحلاتٍ إلى القاعدة. ⇒ يُسحب الصفُّ ويُفلَت فوق صفٍّ آخر أو تحته، والإرسالُ مرّة.
   🔑 والقيدُ قيدُ السهمين نفسُه (scopeIdx): لا يُفلَت سؤالٌ إلا بين أسئلة نصّه المشترك وقسمه،
      وإلا شقّ كتلةَ النصّ نصفين. فالصفُّ الممنوعُ لا يُظهر خطَّ الإفلات ويُظهر المؤشّرُ المنع.
   ⚠️ والسحبُ سحبُ المتصفّح (HTML5) ⇒ لا يعمل باللمس؛ والسهمان باقيان في الهاتف وللوحة المفاتيح.
   ⚠️ وصفوفُ الخانات (⇄) لا تُسحب: نسخُها قد تسكن نصوصاً مختلفة، فنقلُها كتلةً قرارٌ لم يُتّخذ. */
let dragI = null;
const sameScope = (a, b) => {
  const qs = Z.questions || [];
  return (qs[a]?.passage_id ?? null) === (qs[b]?.passage_id ?? null)
      && (qs[a]?.section || NOSEC) === (qs[b]?.section || NOSEC);
};
function wireDrag(body){
  const clear = () => body.querySelectorAll('.drop-b, .drop-a, .drag-src')
    .forEach(x => x.classList.remove('drop-b', 'drop-a', 'drag-src'));
  body.querySelectorAll('.eq-item[draggable]').forEach(el => {
    el.ondragstart = e => {
      dragI = +el.dataset.i;
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', String(dragI));
      requestAnimationFrame(() => el.classList.add('drag-src'));
    };
    el.ondragend = () => { dragI = null; clear(); };
    el.ondragover = e => {
      const to = +el.dataset.i;
      if(dragI === null || to === dragI || !sameScope(dragI, to)){
        if(dragI !== null) e.dataTransfer.dropEffect = 'none';
        return;
      }
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      const R = el.getBoundingClientRect(), after = e.clientY > R.top + R.height / 2;
      if(!el.classList.contains(after ? 'drop-a' : 'drop-b')){
        clear(); body.querySelector(`.eq-item[data-i="${dragI}"]`)?.classList.add('drag-src');
        el.classList.add(after ? 'drop-a' : 'drop-b');
      }
    };
    el.ondragleave = e => {
      if(!el.contains(e.relatedTarget)) el.classList.remove('drop-a', 'drop-b');
    };
    el.ondrop = e => {
      e.preventDefault();
      const from = dragI, to = +el.dataset.i, after = el.classList.contains('drop-a');
      dragI = null; clear();
      if(from === null || from === to || !sameScope(from, to)) return;
      dropQ(from, to, after);
    };
  });
}
async function dropQ(from, to, after){
  const qs = Z.questions || [];
  if(dirty && !confirm("تغييرات غير محفوظة — أتتركها؟")) return;
  const me = qs[from].id, target = qs[to].id;
  const ids = qs.map(x => x.id).filter(id => id !== me);
  const at = ids.indexOf(target) + (after ? 1 : 0);
  ids.splice(at, 0, me);
  if(ids.every((id, k) => id === qs[k].id)) return;            // أُفلت حيث كان

  const { data, error } = await api.reorderQuestions(Z.id, ids);
  if(error){ toast(error.message); return; }
  if(!data.ok){ toast(data.error); return; }
  dirty = false;
  toast(`نُقل السؤال إلى الموضع ${AR(ids.indexOf(me) + 1)}`);
  reload(me);
}

/* 🔴 عطلٌ صامت: كانت مستمعات scroll/resize/click تُركَّب داخل
   wireList — و wireList تُنادى مع **كلّ حرفٍ** يُكتب في صندوق
   البحث (paintList). فتتراكم مئاتُ المستمعات على النافذة في جلسةٍ
   واحدة، ولا شيء يظهر إلا بطءٌ يُنسب إلى المتصفّح.
   ⇒ تُركَّب مرّةً واحدة، وتبحث عن القائمة عند الحاجة لا عند التركيب
     (فالعنصر نفسه يُعاد بناؤه مع كلّ رسم). */
let menuShut = false;
function shutMenuOnce(){
  if(menuShut) return;
  menuShut = true;
  /* الموضع يُحسب لحظة الفتح ⇒ يتقادم عند التمرير أو تغيير التكبير.
     والأبسط أن تُطوى، فالقائمة لحظيّةٌ لا تُترك مفتوحة. */
  /* ⚠️ والمرحلة capture تسبق زرَّ الزناد نفسه — فلولا استثناؤه لطوت
     القائمةَ ثمّ فتحها الزرُّ من جديد، فلا تُغلق بنقرةٍ ثانية أبداً. */
  const shut = e => {
    const am = document.getElementById("addmenu");
    if(!am || am.hidden) return;
    if(e.type === 'keydown'){
      if(e.key !== 'Escape') return;
      e.preventDefault();
      return closeAddMenu(am, true);
    }
    // التمرير داخل الأنواع ونقرة «المزيد» لا يغيّران موضع الزناد.
    if(e.target?.closest?.('#addq, #add0, #addmenu')) return;
    // قد يصل حدث إظهار زرّ البطاقة بالتمرير بعد نقره، وموضع الصفحة لم يتغيّر منذ الفتح.
    if(e.type === 'scroll'){
      if(e.target === document && scrollY === Number(am.dataset.pageY)) return;
      if(e.target !== document && !e.target.contains(document.getElementById(am.dataset.trigger))) return;
    }
    closeAddMenu(am);
  };
  addEventListener('scroll', shut, true);
  addEventListener('resize', shut);
  document.addEventListener('keydown', shut);
  document.addEventListener('focusin', shut);
  // نقرةٌ خارج القائمة تطويها — وإلا بقيت مفتوحةً تحجب ما تحتها
  document.addEventListener('click', shut, { capture:true });
}

/* زنادٌ واحد لمصدرين: صفُّ الحكم في الشريط، ورقيقةُ النمط في شريط
   الأوامر. والنقر على الفلتر الفعّال يُلغيه — فلا يحتاج زرّ إلغاءٍ ثانياً.
   🔑 والشارة تبقى في الشريط وإن بعُد الزناد (eq-chipf): الحالة تسكن
      حيث ينظر المستخدم، لا حيث ضغط. */
function setFilter(k){
  LS.f = (LS.f === k) ? 'all' : k;
  paintList(); paintKinds();
}

/* الوجهة بطاقةُ التحرير لا رأس الصفحة.
   والإزاحة تحت الشريط في CSS (.eq-main{scroll-margin-top}) — فعلوّ الشريط
   شأنُ CSS، ورقمٌ في جافاسكربت يصف مقاساً في CSS ينكسر صامتاً حين يتغيّر. */
function focusMain(behavior = 'smooth'){
  document.getElementById("main")?.scrollIntoView({ behavior, block:'start' });
}

/* ═══════════ مقارنة نسخ الخانة ═══════════
   الحارس الوحيد للمقاليّ — إذ لا بصمة تُفحص فيه.
   وأقصى ما تفعله الشاشة: تُحضِر المادّة كاملةً في مجالٍ بصريّ واحد.
   والحكم بعد ذلك بشريّ: أيقع الطالب في هذا وذاك **للسبب نفسه**؟ */

function compareVariant(key){
  if(!key){ toast("هذا السؤال بلا خانة"); return; }
  if(dirty && !confirm("تغييرات غير محفوظة في هذا السؤال — أتتركها؟")) return;
  const ms = members(key).sort((a,b) => (a.position||0) - (b.position||0));
  if(ms.length < 2){ toast("الخانة نسخة واحدة"); return; }

  const v   = verdict(ms);
  const pgN = id => (Z.passages||[]).find(p => String(p.id) === String(id));
  /* كودٌ لا يظهر في كل النسخ ⇒ يُعلَّم: هو موضع الاختلاف بعينه */
  const all = ms.map(x => new Set(fp(x)));
  const odd = c => !all.every(s => s.has(c));

  const col = x => `
    <div class="cmp-col ${x.id === (Z.questions[cur]||{}).id ? 'on' : ''}">
      <div class="cmp-h">
        <span class="cmp-p">${AR(x.position)} · ${kIcon(x.kind)}</span>
        ${x.passage_id
          ? `<span class="chip g" dir="auto">📖 ${esc(pgN(x.passage_id)?.title || 'نصّ')}</span>`
          : `<span class="chip">بلا نصّ</span>`}
        <button class="it-b" data-cmed="${x.id}" style="margin-inline-start:auto">✏️ حرّر</button>
      </div>
      <div class="cmp-q" dir="auto">${fmt(x.body || '—')}</div>
      ${(x.options||[]).length ? `
        <div class="cmp-lb">الخيارات وأكوادها</div>
        ${(x.options||[]).map((o,j) => `
          <div class="cmp-o ${o.correct?'ok':''}" dir="${dirOf(o.body)}">
            <span class="key">${esc(optLabel(o,j))}</span>
            <span class="cmp-tx">${fmt(o.body || '—')}</span>
            ${o.dx ? `<span class="cmp-dx ${odd(o.dx)?'cmp-mark':''}">${esc(dxName(o.dx))}</span>`
                   : (o.correct ? '' : '<span class="cmp-dx">نقص معرفة</span>')}
          </div>`).join('')}
        <div class="cmp-lb">شرح الخطأ</div>
        <div class="cmp-note" dir="auto">${esc(x.explanation || '—')}</div>`
      : `<div class="cmp-lb">الإجابة النموذجية</div>
         <div class="cmp-note" dir="auto">${fmt(x.model || '—')}</div>`}
    </div>`;

  document.getElementById("main").innerHTML = `
    <div class="card">
      <div class="qnum">⇄ خانة ${esc(key)} · ${copies(ms.length)}</div>
      <div class="eq-bar ${v.cls==='ok'?'pg':'sec'}">
        <div class="eq-brow"><span class="eq-bt">${v.icon} ${
          v.cls==='ok' ? 'متّسقة فيما يُفحص آلياً'
        : v.cls==='none' ? 'لا فحص آليّ' : 'تحتاج نظرة'}</span></div>
        ${(v.fails||[]).map(f => `<div class="eq-bs" style="margin-top:6px">· ${esc(f)}</div>`).join('')}
      </div>
      <div class="cmp-note" style="margin:10px 0 14px">
        الشاشة تُحضِر المادّة ولا تحكم. والسؤال الأخير حكمُك:
        <b>أيقع الطالب في مشتّت هذه وفي مشتّت تلك للسبب نفسه؟</b>
        وبصمة متطابقة قد تُخفي مشتّتاً جذّاباً وآخر ميتاً.</div>
    </div>
    <div class="cmp" style="grid-template-columns:repeat(${ms.length},minmax(0,1fr))">
      ${ms.map(col).join('')}
    </div>
    <div class="nav" style="margin-top:14px">
      <button class="btn ghost" id="cmpb">رجوع إلى التحرير</button>
    </div>`;

  const main = document.getElementById("main");
  main.querySelector("#cmpb").onclick = () => render();
  main.querySelectorAll("[data-cmed]").forEach(el => el.onclick = () => {
    const i = (Z.questions||[]).findIndex(x => x.id === +el.dataset.cmed);
    if(i >= 0) go(i);
  });
  /* 🔴 b211 · وكانت ‎scrollTop()‎: مقارنةُ خانةٍ تُفتح من الشريط، فتقذف الصفحةَ إلى أعلاها قبل أن
     تُرى نسخُ الخانة. والوجهة ما تقوله ‎focusMain‎: الوسطُ لا رأسُ الصفحة. */
  focusMain();
}
