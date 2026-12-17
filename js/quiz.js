/* ══════════════════════════════════════════════════════════
   بيان — quiz.js
   الاختبار · العدّاد · التسليم · المراجعة التشخيصية

   🔒 التصحيح كله في submit_attempt داخل قاعدة البيانات.
      لا يصل المتصفح مفتاح إجابة واحد.

   🔓 b22 — الاختيار تبديلُ فئة لا إعادةَ رسم.
      كانت renderQ() تُستدعى عند كل اختيار في mcq، فتهدم <audio>
      (يعود التسجيل إلى صفر)، وتُعيد بناء النصّ المشترك، ثم تقفز
      بالطالب إلى أعلى الصفحة وزرُّ «التالي» في أسفلها.
      وأثرُه أبعد من الراحة: وقتُ التمرير يُحسب في a.sec، فيُقاس
      التردّدُ حركةً لا فهماً — وذاك أساس التشخيص كله.

   ⏱️ b23 — الوقت يُحسب من المعروض، ولا يُقرأ من عمود.
      كان العدّاد يشتقّ n من qs.length والمؤقّت يقرأ quizzes.minutes.
      نجا العدُّ ولم ينجُ الزمن: البنك ينتقي نسخةً من كل خانة فيتغيّر
      عددُ المعروض من محاولةٍ إلى أخرى، والعمودُ رقمٌ ثابت لا يعلم.
      ⇒ اختبارٌ أُلِّف بأربعةٍ وخمسين سؤالاً ويُقدَّم منه ثمانية عشر
        كان يأخذ ميزانية الأربعة والخمسين.

   📄 b24 — الصفحةُ تتبع الحاويةَ لا العدّ.
      أسئلة النصّ (أو المقطع) الواحد تُعرض معاً في صفحة واحدة:
      ① فلا يُهدَم <audio> بين الأسئلة — علّةُ b22 تُحذَف لا تُرقَّع
      ② والرجوع من س٥ إلى س١ حركةُ عينٍ لا رحلةُ تنقّل
      ③ ويرى الطالب الأسئلة قبل التشغيل، فيستمع بغرض

      🔗 وتصدُق به فرضيّةُ b23: COST.pg تحسب النصَّ مرّةً «مهما كثرت
         أسئلته»، وكان الشكلُ القديم يكذّبها — يُعاد بناء النصّ مع كل
         سؤال فيُقرأ خمساً وقد رُصدت له واحدة. والصفحةُ تجعلها صادقةً
         بالبناء. ⚠️ إلا أن يتشابك نصّان في position، فيظهر النصّ
         بطاقتين ويُدفع مرّتين ويُرصد مرّة.

      🔴 والفراغ صار مسموحاً بتحذير. لأن الإجابة المُجبَرة تخمينٌ
         مُكرَه، والتخمين يقع في مشتّتٍ فيُسجَّل له dx_code كاذب،
         فيُرسَل الطالب إلى علاجٍ لا يخصّه. الفراغ يُفقدنا بياناً،
         والكودُ الكاذب يُفقدنا الطالب.

      ⚠️ دَينٌ موثَّق — كلفةُ قراءة النصّ ما تزال داخل a.sec.
         الفترة السابقة لأول لمسةٍ في الصفحة تُنسَب إلى أول سؤالٍ
         يُلمَس، كما كانت تُنسَب أمسِ إلى أول سؤالٍ يُعرَض. والفصل
         (زمنُ الصفحة / زمنُ السؤال) يمسّ submit_attempt ⇒ خطوةٌ
         مستقلّة. ولاحظ أنه سيصير حينئذٍ **قياساً لما تقدّره COST.pg
         حَدْساً** — أوّلُ بيّنةٍ على أرقام الميزانية.
   ➕ b69/b70 — المزاوجة.
      الدرجةُ للبند لا للسؤال، خلافاً لـmsq — وعلّةُ المنع هناك ثغرةُ
      التوسّع («من يختار الخيارات كلها يأخذ الدرجة كاملة»)، ولا وجود
      لها حين يُسنَد مقابلٌ واحد لكلّ بند. والتصحيحُ كلُّه في القاعدة
      كما كان: الواجهة ترسل النصوص وتستقبل الحكم.
   ══════════════════════════════════════════════════════════ */
import * as api from './api.js';
import { S } from './state.js';
import { app, bar, head, toast, esc, escA, fmt, AR, pgMedia, srcOf,
        optLabel, dirOf, ICONS, nav, scrollTop, waiting, contentDir, enSubject,
        /* `N` محجوزةٌ هنا لخريطة أرقام الأسئلة (السطر ٦٦) — فتُستورد
           دالّةُ العدد والمعدود باسمٍ آخر، ولا يُعاد تسميةُ المحلّية:
           هي في أربعة عشر موضعاً وتلك في موضعٍ واحد. */
        N as عدد, pushView, joinList, quizName, plainErr } from './ui.js';
/* 🆕 b324 · مسجِّلُ السؤال الشفهيّ (435) — وحدةُ القراءة الجهريّة نفسُها، ونصوصُه من quiz_page.js (`spkT`) */
import { mountAnswer } from './recorder.js';
import { loadList, loadLessons, openLessonAt, isLibrary, showLevelChoice, reenterSubject } from './student.js';
/* `kindLabel` لا `KIND_LABEL`: اسمُ النمط صار يتبع لسانَ الورقة
   (render_q.js · b142)، والخريطةُ الخام لم يبقَ لها قارئٌ هنا. */
import { questionText, questionBody, kindLabel, paperIsEnglish, gapCount,
         bodyRead, sentenceText, sentencesOf, sentencePart, judgments, orderingUnit } from './render_q.js';   // 🆕 b255 · sentencePart
import { wireMatching } from './match_dnd.js';
/* 🆕 b288 · الرسمُ وحده في quiz_page.js (ويرسم به المؤلّفُ معاينتَه) — والإجاباتُ والزمنُ والمسودّةُ والتسليمُ باقيةٌ هنا */
import { SKY, hudHTML, clockText, qCard, sheetHTML, pillHTML, footHTML, clayHTML, waitHTML, noteHTML,
         WIDE, sheetTo, wireSheet, spkT } from './quiz_page.js';
import { BACK } from './lesson_page.js';

/* مشتقّاتُ عرضٍ لا حالةَ محاولة — تُبنى كلُّها من S.quiz و S.ans عند
   البدء، ولو ضاعت أُعيد بناؤها بسطر. فمكانها الوحدة لا الحالة:
   ما يُستنتَج لا يُخزَّن مرّتين، لئلا تختلف النسختان.
     A     — معرّف السؤال ← بطاقةُ إجابته
     N     — معرّفه ← رقمُه المعروض
     pages — الصفحات المشتقّة من النصوص
   أما «في أيّ صفحةٍ أنا» فحالةٌ حقيقية ⇒ S.p */
let A = null, N = null, pages = null;

/* ═══════════ ⓪ ميزانية الوقت — سقفٌ لا إيقاع ═══════════

   الأرقام أدناه أحكامٌ لا قياسات: لا بيّنات طلاب بعد، وما سُجّل من
   ثوانٍ قبل النشر نقراتُ فحص. وهي مجموعةٌ هنا في موضعٍ واحد ليُبدَّل
   الرقمُ وحده حين تصل أوّل محاولةٍ حقيقية.

   وهي سقفٌ لا وسيط — والخطآن غير متكافئَين:
     سقفٌ أوسع من اللازم  ⇒  رقمٌ لا يبلغه أحد، ولا ثمن.
     إيقاعٌ أضيق من اللازم ⇒  يقرأ الجميع سطحيّاً تحت الضغط، فيقيس
       كودٌ مثل SU السرعةَ لا المفهوم، ويُرسَل الطالب إلى علاجٍ
       لا يخصّه. والتشخيص هو ميزة المنصّة.
   ⇒ تحت انعدام البيّنة يُختار الطرف الذي خطؤه أرخص.               */

export const COST = {
  q:  { mcq: 75, msq: 150, essay: 300, speaking: 240 },   // ثانيةً لكل سؤال · 🆕 b324 الشفهيّ: تفكيرٌ وتسجيلٌ واستماعٌ وإعادةٌ إن لزمت
  pair: 60,      // ثانيةً لكلّ بندٍ في المزاوجة — البندُ قرارٌ بدرجته
  pg: { text: 240, image: 120, audio: 300, video: 300 },  // مرّةً لكل نصّ
  media: 90,     // وسيطٌ ملحقٌ بالسؤال نفسه (audio/video في السؤال)
  floor: 300,    // أدنى ميزانية مهما قصُر الاختبار — خمس دقائق
  cap:   5400    // أقصاها — تسعون دقيقة
};

/* تُصدَّر ليستعملها المحرّر أيضاً:
   ساعةُ المعاينة يجب أن تُري ما يراه الطالب لا ما في العمود. */
export function budget(quiz){
  const qs  = quiz?.questions || [];
  const pgs = quiz?.passages  || [];

  /* ① كلفةٌ ثابتة — النصُّ يُقرأ مرّةً مهما كثرت أسئلته.
     و«المستعمَل» يُشتقّ من الأسئلة المعروضة لا من الاختبار:
     get_quiz تُرشّح الأسئلة بالبنك ولا تُرشّح النصوص، فاختبارٌ
     بثلاثة نصوصٍ متوازية يُرسلها كلَّها والطالب يُختبر في واحد.
     ولولا الترشيح هنا لأعطيناه اثنتي عشرة دقيقةَ قراءةٍ لأربع. */
  const used  = new Set(qs.map(q => q.passage_id).filter(Boolean));
  const fixed = pgs.filter(p => used.has(p.id))
                   .reduce((s, p) => s + (COST.pg[p.kind] ?? COST.pg.text), 0);

  /* ② كلفةٌ لكل سؤال بحسب نمطه، وزيادةٌ إن حمل وسيطاً خاصّاً به.
     و ?? حارسٌ لازم لا زينة: المخطّط يسمح بأربعة أنماطٍ لا تعرضها
     الواجهة بعد، ونمطٌ مجهول بلا حارسٍ يُنتج undefined فتصير
     الميزانية كلُّها NaN، وNaN <= 0 كاذبة فلا يُسلَّم الاختبار
     أبداً ويبقى العدّاد يعرض NaN:NaN.

     🆕 والمزاوجة وحدها تُحسب بالبند لا بالسؤال: بندٌ ثالثٌ وبندٌ
        ثامن ليسا سؤالاً واحداً في الكلفة كما ليسا واحداً في الدرجة.
        والأدنى ثلاثة — وهو ما تفرضه save_question أصلاً.
     🆕 b243 · والترتيبُ مثلُها (210): كلُّ بندٍ يُقرأ ويُوضع، وحدودُه حدودُها (٣–٨). */
  const perQ = qs.reduce((s, q) =>
        s + ((q.kind === 'matching' || q.kind === 'ordering')
               ? COST.pair * Math.max(3, (q.options || []).length)
               : (COST.q[q.kind] ?? COST.q.mcq))
          + ((q.audio || q.video) ? COST.media : 0), 0);

  const sec = Math.min(COST.cap, Math.max(COST.floor, fixed + perQ));
  return Math.ceil(sec / 60) * 60;          // يُجبَر إلى دقيقةٍ كاملة
}

/* ═══════════ ① الصفحات ═══════════ */

/* تُضَمّ الأسئلةُ المتجاورة التي تشترك في نصّ واحد.
   والمفرد يبقى صفحةً وحده ⇒ الاختبارات بلا نصوص تعمل كما كانت
   حرفاً بحرف. ولا يُعاد ترتيب شيء: position على حاله. */
function paginate(qs){
  const pages = [];
  qs.forEach(q => {
    const last = pages[pages.length - 1];
    if (last && q.passage_id && last.pg === q.passage_id) last.qs.push(q);
    else pages.push({ pg: q.passage_id || null, qs: [q] });
  });
  return pages;
}

/* ═══════════ ② الزمن — يُنسَب باللمسة لا بالعرض ═══════════

   كانت الشاشة تحمل سؤالاً واحداً، فكلُّ زمنها له. وصارت تحمل ستّة،
   فلا يصحّ أن يُقسَم الزمن بالتساوي: قسمةُ متوسّطٍ تخترع بياناً لا
   يُميَّز عن المقيس، و answers.seconds هو ما يُفحَص به أثرُ العجلة
   على التشخيص — فلو دخله المخترَع سقطت البيّنة كلّها.

   فالمقياس: كلُّ فترةٍ بين لمستين تُنسَب إلى السؤال المَلموس —
   «الزمن الذي سبق نقرتك على س٥ أنفقتَه في س٥». وما لم يُلمَس
   يبقى صفراً، وهو صدقٌ لا نقص.                                   */

let mark = 0, touched = null;

function credit(qid){
  const now = Date.now(), a = A.get(qid);
  if(a) a.sec += Math.round((now - mark) / 1000);
  mark = now; touched = qid;
}

/* ما بعد آخر لمسةٍ يُنسَب إلى صاحبها. وصفحةٌ لم تُلمَس لا مالك
   لزمنها ⇒ يسقط. والمجموع محفوظ: التسليم يرسل زمنه كاملاً. */
function leavePage(){
  if(touched !== null) credit(touched);
  touched = null; mark = Date.now();
}

/* ═══════════ ③ بدء الاختبار ═══════════ */

export async function startQuiz(meta){
  /* 🆕 b139 · الترويسةُ تُمسح مع وضع الهيكل — انظر `waiting` في ui.js. */
  waiting('screen');
  /* 🆕 b142 · حارسٌ لا زينة: اتجاهُ ورقة التسكين سمةٌ على `body`، ومسلكُ
     الخطأ في التسليم يترك الطالبَ في شاشةٍ بلا مخرج. فإن عاد بعدها إلى
     درسٍ بقيت المنصّةُ كلُّها مقلوبة — ويُردّ هنا حيث يبدأ كلُّ اختبارٍ
     عاديّ. (ولا يكفي ردُّه عند «بدء التعلّم»: ذاك مسلكُ النجاح وحده.) */
  paperDir(false);
  sweepDrafts();

  /* 🆕 b266 · **ما بقي على الجهاز يسبق الجلب** — انظر «المسودّة» (③-ب) أدناه.
     تسليمٌ لم يصل يُرسَل بمفتاحه وبأسئلته المحفوظة معه: `get_quiz` بعد محاولةٍ سُجّلت تقدّم صيغاً أخرى،
     والنتيجةُ تُقرأ على الأسئلة التي أُجيب عنها لا على ما يُجلب الآن. */
  const kept = readDraft(meta.id);
  if(kept?.state === 'sending'){ resumeSend(kept, meta); return; }

  const { data, error } = await api.getQuiz(meta.id);
  if(error){ toast(error.message); loadList(); return; }

  /* ومسودّةٌ مفتوحة تُقبل ما دامت الأسئلةُ هي هي (`sigOf`) — وإلّا تُحذف ويبدأ الاختبارُ كما كان يبدأ. */
  const draft = kept && kept.sig === sigOf(data) ? kept : null;
  if(kept && !draft) dropDraft(meta.id);
  if(draft && leftOf(draft) > 0){ offer(data, meta, draft); return; }
  begin(data, meta, draft);    // بلا مسودّة: بدايةٌ كما كانت · ومسودّةٌ انتهى وقتُها: تُسلَّم (حكمُ المالك)
}

/* `draft` غائبة ⇒ محاولةٌ جديدة كما كانت حرفاً. وحاضرة ⇒ المحاولةُ نفسُها تُستأنف: إجاباتُها وصفحتُها ومفتاحُها،
   **وساعتُها من لحظة بدئها الأولى** (حكمُ المالك · ٢٩ نوفمبر) — فالغيابُ لا يوقفها. */
function begin(data, meta, draft){
  S.quiz = data;
  S.passages = {};
  (data.passages||[]).forEach(pg => S.passages[pg.id] = pg);
  S.itemId = meta.item_id || null;
     S.ans = data.questions.map(q=>({ q:q.id, kind:q.kind, o:null, os:[], j:null,   // 🆕 b242 · j: الحكم (209)
                                   seq:[],                                       // 🆕 b243 · ترتيبُ الطالب (210)
                                   txt:Array(gapCount(q.body)||1).fill(""),
                                   pairs:{},                                     // 112 · { مفتاح البند: مفتاح المقابل }
                                   rec:null, recPath:"",                         // 🆕 b324 · التسجيلُ المعتمَد ومسارُه (435)
                                   essay:"", sec:0, chg:0 }));
  if(draft) restore(draft.ans);

  A = new Map(S.ans.map(a => [a.q, a]));
  N = new Map(data.questions.map((q,i) => [q.id, i+1]));
  pages = paginate(data.questions);
  S.p = draft ? Math.min(pages.length - 1, Math.max(0, draft.p | 0)) : 0;

  /* S.total تُحفظ لأن paintClock تحتاج المقام، ولو أعدنا حساب
     budget() في كل ثانية لَحسبناها ستّين مرّة في الدقيقة بلا داعٍ.
     🆕 b266 · ومن المسودّة إن وُجدت: الميزانيّةُ وعدٌ قُطع عند البدء، فلا يتبدّل بنسخةٍ جديدةٍ من `COST`. */
  S.total = draft ? draft.total : budget(data);
  S.t0    = draft ? draft.t0    : Date.now();
  S.left  = draft ? leftOf(draft) : S.total;
  S.key   = draft ? draft.key   : newKey();    // 🆕 b265 · مفتاحُ هذه المحاولة: يولد معها ويُرسل مع كلّ تسليمٍ لها — انظر «التسليمُ الذي لا يضيع»
  mark = Date.now(); touched = null;           // وما غابه الطالبُ لا يُنسَب إلى سؤال
  sig = sigOf(data); stored = !!draft; drafting = true;
  enter = draft ? 'rest' : 'first';

  starsBefore();   // 🆕 b257 · صورةُ النجوم قبل المحاولة — انظر paintStars
  pushView();      // 🆕 b168 · الرجوعُ من النتيجة يبلغ الدرس — التعليلُ عند pushView في ui.js

  clearInterval(S.tick);
  if(S.left <= 0){ timeUp(); return; }         // 🆕 b266 · انتهى وقتُها وصاحبُها غائب ⇒ تُسلَّم كما لو انتهى وهو حاضر
  S.tick = setInterval(()=>{
    S.left--; paintClock();
    if(S.left<=0) timeUp();
  }, 1000);

  renderPage();
}

/* 🆕 b288 · وبلا توستٍ: سطرُ الانتظار نفسُه يقولها، وصفحةُ النتيجة تُبقيها («سُلّم تلقائياً») — وكانت تُقال ثلاثاً. */
function timeUp(){ clearInterval(S.tick); finish(true); }

/* ═══════════ ③-ب المسودّة — b266 (الخطوةُ الرابعة من «التسليم الذي لا يضيع») ═══════════

   كانت الإجاباتُ في ذاكرة الصفحة وحدها: تحديثٌ، أو إغلاقٌ، أو متصفّحُ جوّالٍ يطرد التبويبَ من الذاكرة ⇒ يضيع ما حُلّ.
   وبطاقةُ b265 تقول «إجاباتك محفوظة» وهي صادقةٌ ما بقيت الصفحةُ مفتوحة لا أكثر. ⇒ تُكتب على الجهاز (`localStorage`).

   🔑 **حالتان لشيءٍ واحد:** `open` محاولةٌ تُحلّ — إجاباتُها وصفحتُها ولحظةُ بدئها. و`sending` محاولةٌ سُلّمت ولم يُعلم
      أنّها وصلت — حمولتُها كما أُرسلت، **والأسئلةُ التي قُدّمت معها** (النتيجةُ تُقرأ عليها · رأسُ `startQuiz`).
   🔑 **والمفتاحُ يسافر مع المسودّة** (`S.key` · 386): الاستئنافُ يكمل المحاولةَ نفسَها، وإعادةُ إرسالها بعد يومٍ آمنةٌ
      كإعادتها بعد ثانيتين — إن كانت وصلت ردّت القاعدةُ بنتيجتها هي.
   🔑 **وتُعرض ولا تُفرض:** «لديك اختبار لم يكتمل» ثمّ «متابعة» أو «بداية جديدة» (نصُّ المالك بحرفه). و«بداية جديدة»
      لا تمنح ما لم يكن: مغادرةُ الاختبار وبدؤه من جديد كانا متاحَين قبلها.
   🔑 **ولا مسودّةَ بلا جواب:** من فتح اختباراً ونظر فيه وخرج لم يبدأ شيئاً يُستأنف — وعودتُه بدايةٌ كما كانت.
   ⚠️ **والساعةُ على الجدار عند العودة، وعلى النبض ما بقيت الصفحةُ حيّة:** `S.left` تنقص بنبضةٍ كلَّ ثانية، والمتصفّحُ
      يُبطئ نبضَ التبويب المخفيّ — فمن أخفى التبويبَ وعاد وجد ساعتَه شبهَ واقفة، ومن طُرد تبويبُه وعاد وجدها مضت.
      فرقٌ قائمٌ قبل هذه الخطوة في نصفه الأوّل، ومكتوبٌ في STATE ليُحكم فيه.
   ⚠️ **وحدُّ التشغيل (`plays`) لا يُحفظ:** عدُّه يُصفَّر مع كلّ رسمٍ للصفحة كما كان (رأسُ المستمع في `renderPage`).
   ⚠️ **والتخزينُ قد يُرفض** (تصفّحٌ خاصّ · امتلاء) ⇒ كلُّ نداءٍ في `try`، والاختبارُ يجري كما كان في b265.
   🔒 **والتسكينُ خارجها:** جلستُه في القاعدة وتُستأنف منها (`placement_start`).

   `function` لا `const` لما يُنادى من `startQuiz` — وحجّتُه عند `newKey` أدناه. */
const DRAFT_PRE = 'bayan.draft.', DRAFT_V = 1, DRAFT_DAYS = 30;
let drafting = false,     // بين البدء والتسليم — وما عداه لا يُكتب
    stored   = false,     // كُتبت لهذه المحاولة مسودّةٌ (أو استؤنفت من واحدة)
    keepT    = 0,
    sig      = '',
    swept    = false;

function draftKey(quiz){ return S.user?.id ? `${DRAFT_PRE}${S.user.id}.${quiz}` : null; }

/* بصمةُ ما قُدّم: المعرّفاتُ والأنماطُ وعددُ الفراغات — **لا النصوص**. تصحيحُ خطأٍ إملائيٍّ في سؤالٍ لا يُسقط ما أجابه
   الطالب، وسؤالٌ زِيد أو حُذف أو صيغةٌ أخرى من الخانة (محاولةٌ سُجّلت من جهازٍ آخر) تُسقطه. والترتيبُ خارجها: الخلطُ عرضٌ. */
function sigOf(quiz){
  const qs = quiz?.questions || [];
  const s = JSON.stringify(qs.map(q => [q.id, q.kind, gapCount(q.body),
    (q.options || []).map(o => `${o.id}~${o.k ?? ''}`).sort(),
    (Array.isArray(q.bank) ? q.bank : []).map(b => b.k).sort()]));
  let h = 5381;
  for(let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return `${qs.length}.${(h >>> 0).toString(36)}`;
}

function readDraft(quiz){
  const k = draftKey(quiz); if(!k) return null;
  try{
    const d = JSON.parse(localStorage.getItem(k) || 'null');
    const ok = d && d.v === DRAFT_V && d.key && d.t0 > 0 && d.total > 0
      && (d.state === 'open' ? Array.isArray(d.ans)
        : d.state === 'sending' && Array.isArray(d.job?.payload) && Array.isArray(d.served?.questions));
    if(ok) return d;
    if(d) localStorage.removeItem(k);          // صيغةٌ لا تُقرأ ⇒ لا تبقى تُسأل في كلّ فتح
  }catch(e){}
  return null;
}

function writeDraft(more){
  const k = S.quiz && draftKey(S.quiz.id); if(!k) return;
  try{ localStorage.setItem(k, JSON.stringify({ v: DRAFT_V, key: S.key, t0: S.t0, total: S.total, at: Date.now(), ...more })); }
  catch(e){}
}

/* و`key` حارس: لا تُحذف مسودّةُ محاولةٍ بنداءٍ يخصّ أخرى */
function dropDraft(quiz, key){
  const k = draftKey(quiz); if(!k) return;
  try{
    if(key && JSON.parse(localStorage.getItem(k) || 'null')?.key !== key) return;
    localStorage.removeItem(k);
  }catch(e){}
}

/* مرّةً في تحميل الصفحة: ما مضى عليه شهرٌ يُزال — لأيّ حسابٍ كان على هذا الجهاز. اختبارٌ لم يُفتح شهراً لن يُستأنف،
   ومسودّاتٌ تتراكم بلا حدٍّ تملأ حصّةَ التخزين على ما سواها (موضع القارئ · السِّمة). */
function sweepDrafts(){
  if(swept) return; swept = true;
  try{
    const old = Date.now() - DRAFT_DAYS * 864e5;
    for(let i = localStorage.length - 1; i >= 0; i--){
      const k = localStorage.key(i);
      if(!k || !k.startsWith(DRAFT_PRE)) continue;
      let at = 0;
      try{ at = JSON.parse(localStorage.getItem(k))?.at || 0; }catch(e){}
      if(at < old) localStorage.removeItem(k);
    }
  }catch(e){}
}

/* ما بقي من وقتها **الآن** — من لحظة البدء الأولى. والسقفُ لساعة جهازٍ رُدّت إلى الوراء: لا تزيد على ميزانيّتها. */
function leftOf(d){ return Math.min(d.total, d.total - Math.floor((Date.now() - d.t0) / 1000)); }

function answered(a){
  return a.o !== null || a.j !== null || a.os.length > 0 || a.seq.length > 0
      || a.txt.some(v => v) || Object.keys(a.pairs).length > 0 || !!a.essay || a.rec !== null;
}

/* كلُّ تبديلٍ في الإجابات يمرّ من هنا (`onAns` في `renderPage`) — والكتابةُ تتأخّر لحظةً لئلّا تُكتب مع كلّ حرفٍ في المقال. */
function keep(){ if(drafting){ clearTimeout(keepT); keepT = setTimeout(saveNow, 400); } }

function saveNow(){
  clearTimeout(keepT);
  if(!drafting || PL || !S.quiz) return;
  if(!stored && !S.ans.some(answered)) return;
  writeDraft({ state: 'open', sig, p: S.p, ans: S.ans });
  stored = true;
}

/* والتبويبُ يُخفى أو يُغلق قبل أن تنقضي اللحظة ⇒ يُكتب فوراً. و`pagehide` لـiOS: لا يضمن `beforeunload`. */
addEventListener('pagehide', saveNow);
document.addEventListener('visibilitychange', () => { if(document.hidden) saveNow(); });

/* المحفوظُ يُصبّ في البطاقات الطازجة حقلاً حقلاً، **وبنوعه**: ما في التخزين نصٌّ يملكه المتصفّح لا الشيفرة، وحقلٌ
   فسد شكلُه يُسقط `renderPage` فلا يُفتح الاختبارُ أبداً. وحقلٌ يُضاف إلى البطاقة غداً يُستعاد بلا تعديلٍ هنا. */
function restore(saved){
  const by = new Map(saved.map(s => [s?.q, s]));
  const fits = (t, v) => t === null ? (v === null || Number.isFinite(v))
    : Array.isArray(t)      ? Array.isArray(v)
    : typeof t === 'object' ? !!v && typeof v === 'object' && !Array.isArray(v)
    :                         typeof v === typeof t;
  for(const a of S.ans){
    const s = by.get(a.q);
    if(!s || s.kind !== a.kind) continue;
    for(const k of Object.keys(a)){
      if(k === 'q' || k === 'kind' || !(k in s) || !fits(a[k], s[k])) continue;
      if(k === 'txt' && s.txt.length !== a.txt.length) continue;
      a[k] = s[k];
    }
  }
}

/* بطاقةُ العودة — من عائلة «في الطريق» كبطاقة التسليم الذي لم يصل: شيءٌ ينتظر صاحبَه، لا حكمٌ عليه.
   وشريطُ المنصّة باقٍ فوقها (لم يبدأ عدّادٌ بعد)، فمن لا يريد الآن يخرج كما دخل. */
function offer(data, meta, draft){
  S.quiz = data;                         // `PT()` تسأل: أهذا اختبارُ كتابٍ في المكتبة الإنجليزيّة؟
  clearInterval(S.tick);
  const T = PT();
  contentDir(pageEN());
  head(quizName(data.title, pageEN()), '');
  pushView();
  app.innerHTML = noteHTML({ id: 'q-draft', title: T.undone, name: noteName(), lines: [T.kept],
    buttons: `<button type="button" class="qz-quiet" id="fresh">${esc(T.fresh)}</button>
      <button type="button" class="qz-btn" id="goon">${esc(T.goOn)}</button>` });
  /* ومن أطال الوقوفَ على البطاقة حتى انتهى وقتُه سُلّمت له عند «متابعة» — `begin` تحسب الباقي لحظتَها */
  document.getElementById('goon').onclick  = () => begin(data, meta, draft);
  document.getElementById('fresh').onclick = () => { dropDraft(meta.id); begin(data, meta, null); };
}

/* أيُّ اختبارٍ هذا؟ — اسمُ الدرس، فعنوانُ الاختبار في أكثر الدروس «الاختبار» وحدها فلا يقول شيئاً */
function noteName(){ return quizInLesson() && S.lesson?.title ? S.lesson.title : quizName(S.quiz.title, pageEN()); }

/* تسليمٌ بقي على الجهاز: يُرسَل كما هو — المفتاحُ نفسُه والحمولةُ نفسُها والمدّةُ التي ثبتت يومَها — وما بعده لـ`send`
   (نتيجةٌ أو بطاقة). والاختبارُ يُبنى من المحفوظ لا من جلبٍ جديد: لا نداءَ قبل النداء الذي ينتظره الطالب. */
function resumeSend(d, meta){
  S.quiz = d.served;
  S.passages = {};
  (S.quiz.passages||[]).forEach(pg => S.passages[pg.id] = pg);
  S.itemId = meta.item_id || null;
  S.ans = [];
  S.key = d.key; S.t0 = d.t0; S.total = d.total;
  drafting = false;
  clearInterval(S.tick);
  contentDir(pageEN());
  head(quizName(S.quiz.title, pageEN()), '');
  starsBefore();
  pushView();
  send(d.job);
}

/* ═══════════ نجومُ الكتاب (b257 · 224 · `spec-reading-motivation.md` §٧) ═══════════
   🔑 **«الجديد» فرقُ صورتين لا عمودٌ يُضاف:** تُقرأ نجومُ الطالب حين يبدأ الاختبار، ثمّ بعد التسليم — والقاعدةُ تكتبها في
      معاملة التسليم نفسِها (مُطلِقُ `attempts`). فما زاد بينهما يطير إلى خانته، وما كان قبلُ يُرسم ساكناً.
   ⚠️ **وتعذُّرُ الصورة الأولى لا يكذب:** بلا «قبل» لا لحظة — الخاناتُ تُرسم بما هي عليه، لا تطير نجومٌ قديمة كأنّها جديدة.
   وللطالب في المكتبة وحده: المعلّمُ يحلّ الاختبارَ مؤلّفاً، ولا نجومَ له (224 ⑧). */
const starsHere = () => isLibrary(S.subj) && (S.roleInfo?.role || S.prof?.role) === 'student' && !!S.lesson?.id
  && quizInLesson();                               // 🆕 b260 · الحارسُ نفسُه — انظر `quizInLesson`

function starsBefore(){
  S.starsBefore = null;
  if(!starsHere()) return;
  const quiz = S.quiz.id;
  api.myStars(S.subj.id).then(({ data }) => { if(data && S.quiz?.id === quiz) S.starsBefore = { quiz, data }; }, () => {});
  import('./star_fx.js').then(m => { m.loadCss(); m.preloadStarSounds(); }, () => {});
}

/* 🆕 b258 · والكتلةُ نفسُها في star_fx.js (`bookStars`) — يرسمها ختامُ الكتاب أيضاً */
async function paintStars(){
  const host = document.getElementById('bkStars');
  if(!host) return;
  const fx = await import('./star_fx.js').catch(() => null);
  const quiz = S.quiz.id, lid = S.lesson.id;
  const before = S.starsBefore?.quiz === quiz ? S.starsBefore.data : null;
  const { data: after } = await api.myStars(S.subj.id).then(x => x, () => ({}));
  if(!host.isConnected || !fx || !after?.rule){ host.remove(); return; }
  /* كتابٌ بلا بطاقات لا نجمةَ كلماتٍ له (224 ⑦) — فلا تُرسم خانةٌ لا تُملأ أبداً */
  const groups = ['read', 'quiz', 'cards'].filter(k => k !== 'cards' || Number(S.lesson.cards || 0) > 0);
  const num = (await import('./library.js').catch(() => null))?.libNum(S.subj);    // 🆕 b259 · أرقامُ المكتبة الإنجليزيّة 0-9
  await fx.bookStars(host, { after, groups, num, en: libEN(), k1: after.lessons?.[lid] || {},
                             k0: before ? (before.lessons?.[lid] || {}) : null });
}

/* 🆕 b288 · الوقتُ في حبّته رقمٌ وحده، والدقيقةُ الأخيرة تبدّل هيئتَها (`last`) — بلا أحمر ولا نبض (hudHTML · quiz_page.js) */
function paintClock(){
  const c = document.getElementById("clock"); if(!c) return;
  c.textContent = clockText(Math.max(0, S.left), !!PL?.en || pageEN());
  c.parentElement?.classList.toggle('last', S.left <= 60);
}

/* ═══════════ جلسةُ التسكين ═══════════
   حدُّ المحطّة حقيقةٌ عن الأداة لا عن التجربة: الطالب لا يرى تسليماً
   ولا نتيجةً ولا دخولاً ثانياً — بل قسماً يتلو قسماً.
   ولا عدّادَ بنود: المجموع ٣٤ إلى ٥٢، فإعلانُ رقمٍ كذب. والزمن
   هو الإطار الصادق، والدليل مبنيٌّ عليه.

   🔴 **وعنوانُ المحطّة كان يُفشي ما أخفاه الزرّ (b142).** `head()` تكتب
      `S.quiz.title` فيقرأ الطالب «Routing Station» ثمّ «Panel L» ثمّ
      «فحص الحدّ ١» — فيعلم أنّه يُوجَّه، وأين وُجِّه، وكم بقي. وهو عينُ
      ما مُنع في الزرّ أسفلَ الصفحة بالحجّة المكتوبة تحته.
      ⇒ العنوانُ **اسمُ الاختبار لا اسمُ المحطّة**، ثابتاً في المحطّات
        كلِّها: `IELTS Placement Test`. والقسمُ يتلو القسمَ بلا حدٍّ يُرى.
      ⚠️ فلا يُعاد `S.quiz.title` إلى الترويسة ظنّاً أنّ الشاشة بلا عنوان. */
let PL = null;                      // { session, subject, en }

/* ── لسانُ الورقة ──────────────────────────────────────────────────
   التوجيهاتُ تتبع لسانَ الأسئلة لا لسانَ المنصّة. والحجّةُ مكتوبةٌ في
   ui.js منذ وُلد `L_EN`: «الفجوة بين التدريب والامتحان في مادة لغة
   مسألة تعليمية لا شكلية». ومن يُمتحن في IELTS يقرأ في ورقته
   `Choose the correct answer` و`You will listen to the track ONCE
   only` — فلتقل له الشاشةُ ما تقوله الورقة.

   🔑 والمقياسُ نفسُه في `render_q.js` (`paperIsEnglish`) ليقرأه المؤلّفُ
      كما يقرؤه الطالب — والثابت ⑨ لا يحتمل نسختين.
   📌 **ويُحسب مرّةً للجلسة لا لكلّ محطّة**: الجلسةُ جَلسةٌ واحدة، ولسانٌ
      يتبدّل بين قسمٍ وقسم يُقرأ عطلاً لا دقّة. والأولى هي المقياس.
   🔒 **والتسكينُ وحده** — لا الاختبار العاديّ: ذاك **درسٌ يُقوَّم**، شرحُه
      وتشخيصُه بلسان الطالب لأنّ التشخيص يُقرأ ليُفهَم؛ وهذا **محاكاةُ
      امتحان**، فلسانُه لسانُ الامتحان. ⇒ `PL` هي الحارس.              */

/* ── اتجاه الصفحة ─────────────────────────────────────────────────
   و`dir` سمةٌ على `body` لا صنفٌ ولا نمطٌ في `css/`:
   ① الترويسة (`#head` · `#subhead`) و`#bar` خارج `#app` كلاهما، وهما
      أوّلُ ما تقع عليه العين ⇒ الجذرُ وحده يسعهما.
   ② والسمةُ تجرّ معها عزلَ الاتجاه (`unicode-bidi:isolate`) من نمط
      المتصفّح نفسِه، وهو ما لا يفعله `direction:ltr` وحده.
   ③ ولم يُحتَج `css/` بحرف: أنماطُ شاشة الاختبار كلُّها منطقيّة —
      `border-inline-start` و`text-align:start` و`margin-inline-start`
      و`margin-inline` — فتنقلب وحدها. (قِيس على `.q-sec` و`.psg`
      و`.opt` و`.tick` و`.pair-slot` و`.psg-audio` و`.timerbar`.)
   ⚠️ ويُردّ عند الخروج — وإلّا بقيت المنصّةُ كلُّها مقلوبة. */
const paperDir = on => on ? document.body.setAttribute('dir', 'ltr')
                          : document.body.removeAttribute('dir');

/* نصوصُ الجلسة بلسانَيها. والعربيةُ تبقى كما كانت حرفاً — فالمُضاف
   لسانٌ ثانٍ لا تعديلٌ على الأوّل. */
const PT_AR = {
  once:    'يُشغَّل المقطع مرّة واحدة — والاطّلاع على الأسئلة قبل تشغيله',
  plays:   n => `يُشغَّل المقطع ${AR(n)} مرّات — والاطّلاع على الأسئلة أولاً`,
  free:    'الاطّلاع على الأسئلة أولاً ثمّ تشغيل المقطع',
  next:    'التالي',
  prev:    'السابق',
  blank:   'متابعة دون إجابة',
  q:       n => `سؤال ${AR(n)}`,
  qShort:  n => 'س' + AR(n),
  noPlays: 'انتهى التشغيل المتاح',
  timeUp:  'انتهى وقت هذا القسم',
  /* 🔓 b319 · وسقط `resumed` («نُستأنف من حيث توقّفت»): كان إشعاراً يظهر بعد أن تبدأ الساعة، ويَعِد بما لا يقع — ساعةُ القسم
     لا تُحفظ، فالقسمُ يبدأ من أوّله. وصارت شاشةُ العودة (`showPlacementResume`) تقول ذلك قبل الساعة. */
  /* 🆕 b319 · الخروجُ من جلسة التسكين (`leaveHTML`): سؤالٌ واحدٌ في الشريط نفسِه لا نافذةُ متصفّح، ونصُّه صادقٌ عن الكلفة. */
  exit:    'خروج',
  stay:    'متابعة الاختبار',
  leaveS:  'عند العودة يبدأ هذا القسم من أوله، وما قبله محفوظ.',
  leavePS: 'عند العودة يبدأ التمهيد من أوله.',
  marking: 'جار التصحيح…',
  failed:  'تعذّر المتابعة',
  /* 🆕 b265 · بطاقةُ التسليم الذي لم يصل — **نصُّها قرارُ المالك (٢٩ نوفمبر) بحرفه**، والسطرُ «إجاباتك محفوظة» لا يُزاد عليه.
     🔑 **و«إعادة الإرسال» لا «إعادة المحاولة»:** «المحاولة» في المنصّة حلُّ الاختبار نفسِه (معجمُ الفروق)، والزرُّ يعيد
        إرسالَ ما حُلّ ولا يعيد حلَّه. و`refused` نصٌّ قائمٌ نُقل إلى هنا من سطر التسليم ولم يُغيَّر. */
  unsent:  'لم يصل التسليم',
  kept:    'إجاباتك محفوظة',
  resend:  'إعادة الإرسال',
  refused: 'تعذّر التسليم',
  /* 🆕 b266 · بطاقةُ العودة إلى اختبارٍ لم يكتمل — **نصُّها قرارُ المالك (٢٩ نوفمبر) بحرفه**، وسطرُها «إجاباتك محفوظة» نفسُه.
     والزرّان مصدران بلا مخاطبة: لا `G()` فيهما. */
  undone:  'لديك اختبار لم يكتمل',
  goOn:    'متابعة',
  fresh:   'بداية جديدة',
  /* 🆕 b288 · والتنبيهُ سطرٌ واحد في ذيل البطاقة: ما الناقص، والحكمُ القائم منذ b24 بلفظٍ أقصر — التخمينُ يقع في مشتّتٍ فيُسجَّل
     للطالب تشخيصٌ لا يخصّه. فلا يُكتب هنا ما يحثّ على ملء الفراغ. */
  blank1:  'السؤال بلا إجابة. وتركه أفضل من التخمين.',
  blanks:  list => `بلا إجابة: ${list}. وتركها أفضل من التخمين.`,
  finish:  'إنهاء وتسليم',
  anyway:  'تسليم دون إكمال',
  auto:    'انتهى الوقت — تسليم تلقائي',
  title:   s => `اختبار تحديد المستوى، ${s}`,
  level:   l => `مستواك: ${l}`,
  go:      'بدء التعلّم ←',
  splitAria: 'عرض عمود النصّ — يُسحب، أو يُحرَّك بالأسهم',
  num:     AR,
  /* 🆕 b179 · الفاصلُ بلسان الورقة: «،» هنا — «·» تُقرأ صفراً بجوار «سؤال ٣» (joinList · ui.js) */
  sep:     '، ',
  /* 🆕 b246 · الجلسةُ التكيّفيّة (213 · ق١٧): التمهيدُ والتوقّفُ والمستوى المبدئيّ.
     🔑 **ولا أمرَ فيها يحتاج `G()`:** «ولا عجلة» تقول «خذ وقتك» بلا صيغة، والباقي اسمٌ أو ماضٍ. */
  practice:  'تمهيد',
  practiceS: 'سؤالان للتعرّف على طريقة الاختبار، ولا يدخلان في النتيجة.',
  again:     'مرّة أخرى',
  againS:    'السؤالان نفساهما، ولا عجلة.',
  started:   'انتهى التمهيد، وبدأ الاختبار',
  paused:    'توقّف الاختبار',
  pausedS:   'وأُبلغ معلمك ليفتحه لك من جديد.',
  back:      'العودة إلى المواد',
  levelP:    'مستواك المبدئيّ:',
  /* «التسكينُ نقطةُ بداية لا حكم» (ق١٧ ⑧) — والرفوفُ اسمُ المكتبة عند الطالب (library.js) */
  levelPS:   'بداية لا حكم، ورفوفك صارت على هذا المستوى.',
  /* 🆕 b332 · النتيجةُ توصيةٌ حيث يُفتح الاختيار (ق٤ · spec-exam-path.md §٢·٤) — نصُّ الوثيقة بحرفه، والزرّان مصدران */
  rec:       'ننصح بالبدء من:',
  here:      'البدء من هذا المستوى',
  other:     'اختيار مستوى آخر'
};

const PT_EN = {
  once:    'You will listen to the track ONCE only — read the questions before you play it',
  plays:   n => `You may play the track ${n} times — read the questions first`,
  free:    'Read the questions first, then play the track',
  next:    'Next',
  prev:    'Previous',
  blank:   'Continue without answering',
  q:       n => `Question ${n}`,
  qShort:  n => 'Q' + n,
  noPlays: 'No plays left',
  timeUp:  'Time is up for this section',
  exit:    'Exit',
  stay:    'Back to the test',
  leaveS:  'When you come back, this section starts again. Earlier sections are saved.',
  leavePS: 'When you come back, the practice starts again.',
  marking: 'Marking…',
  failed:  'Could not continue',
  unsent:  'Your answers were not sent',
  kept:    'Your answers are saved',
  resend:  'Send again',
  refused: 'Could not submit',
  undone:  'You have an unfinished quiz',
  goOn:    'Continue',
  fresh:   'Start over',
  blank1:  'No answer yet. Leaving it blank is better than guessing.',
  blanks:  list => `No answer yet: ${list}. Leaving them blank is better than guessing.`,
  finish:  'Finish and submit',
  anyway:  'Submit anyway',
  auto:    'Time is up. Your quiz is being submitted.',
  /* 🆕 b246 · واسمُ المادّة العربيّ لا يُسبَق به العنوانُ الإنجليزيّ: «مكتبة بيان Placement Test» سطرٌ بلسانين
     ينقلب ترتيبُه (قِيس في المختبر) ⇒ العنوانُ وحده. وIELTS اسمٌ لاتينيّ فيبقى كما كان. */
  title:   s => dirOf(s) === 'ltr' ? `${s} Placement Test` : 'Placement Test',
  level:   l => `Your level: ${l}`,
  go:      'Start learning →',
  splitAria: 'Passage column width — drag, or use the arrow keys',
  num:     String,
  sep:     ' · ',         // أرقامُها غربيّة — فلا صفرَ يُلتبس
  practice:  'Practice',
  practiceS: 'Two questions to show how the test works. They do not count.',
  again:     'Once more',
  againS:    'The same two questions. Take your time.',
  started:   'Practice done. The test begins.',
  paused:    'The test has paused',
  pausedS:   'Your teacher has been told and will reopen it for you.',
  back:      'Back to subjects',
  levelP:    'Your starting level:',
  levelPS:   'A starting point, not a verdict. Your shelves now match it.',
  rec:       'We recommend starting at:',
  here:      'Start at this level',
  other:     'Choose another level'
};

/* `PL` غائبةٌ في الاختبار العاديّ ⇒ العربية دائماً، فلا يتبدّل فيه شيء. */
/* 🆕 b260 · **واختبارُ كتابٍ في المكتبة الإنجليزيّة بلسانها أيضاً** — قرارُ المالك (٢٢ نوفمبر): «استخدم اللغة الإنجليزية أيضاً داخل المكتبة
   الإنجليزية · وحافظ على شريط المنصة والتشخيص عربي». ⇒ صفحاتُ الأسئلة وبطلُ النتيجة بالإنجليزيّة (`PT_EN` نفسُه — جُرّب في ورقة التسكين)،
   **والمراجعةُ التشخيصيّة عربيّةٌ كما هي** (`renderResult`).
   ⚠️ وهذا لا ينقض «🔒 والتسكينُ وحده» أعلاه بل يحدّه: حجّتُه أنّ «التشخيص يُقرأ ليُفهَم» فيبقى بلسان الطالب — وهو باقٍ.
   🔑 **والاتجاهُ على المحتوى لا على `body`** (`contentDir` · ui.js): `paperDir` تقلب الشريطَ والدرج، والمالكُ أبقاهما عربيّين هنا. */
/* ⚠️ **والاختبارُ من كتابٍ فُتح لا من مادّةٍ بقيت في الذاكرة:** `S.subj` تبقى على آخر مادّةٍ دُخلت، واختبارٌ يُفتح من البحث أو
      «المتابعة» لا يمرّ بشاشة مادّته — فلولا هذا لخرج اختبارُ الرياضيّات بالإنجليزيّة وبنجوم المكتبة. ⇒ الاختبارُ في الكتاب المفتوح نفسِه. */
const quizInLesson = () => !!S.quiz && (S.lesson?.items || []).some(i => String(i.quiz_id) === String(S.quiz.id));
const libEN = () => !PL && S.subj?.code === 'sk_read' && quizInLesson();
/* 🆕 b288 · **وموادُّ الإنجليزيّة معها** (المرحلةُ الثانية من قرار ٩ ديسمبر: «ابدأ في English, STEP, English Lab, IELTS … مع بقاء
   شريط المنصّة والتشخيص بالعربية كما في المكتبة»): صفحاتُ الأسئلة وبطاقتا الانتظار ورأسُ النتيجة بالإنجليزيّة يساراً، والمراجعةُ عربيّة.
   🔑 و`libEN` تبقى لما يخصّ المكتبةَ وحدها من الألفاظ (الرفوف · الكتاب · النجوم)، و`pageEN` للّسان والاتّجاه.
   ⚠️ وبالحارس نفسِه (`quizInLesson`): `S.subj` تبقى على آخر مادّةٍ دُخلت، فلا يخرج اختبارُ الرياضيّات بالإنجليزيّة. */
const pageEN = () => libEN() || (!PL && enSubject(S.subj) && quizInLesson());
const PT = () => (PL?.en || pageEN()) ? PT_EN : PT_AR;

/* 🆕 b246 · و`stage` من الجلسة التكيّفيّة (213): «تمهيد» يكتب بطاقتَه فوق سؤاليه، ومحطّاتُ IELTS بلا مرحلة كما كانت
   📌 b319 · و`resumed` باقٍ في التوقيع ولا يُقرأ هنا: شاشةُ العودة قبله تقول ما كان يقوله الإشعار (student.js · startPlacement). */
export function startPlacementQuiz(session, quiz, subject, resumed, stage){
  PL = { session, subject, en: paperIsEnglish(quiz), stage: stage || null, retry: false };
  paperDir(PL.en);
  mountStation(quiz);
}

/* ═══════════ 🆕 b246 · شاشتا الجلسة التكيّفيّة خارج الورقة (213 · ق١٧) ═══════════
   🔑 **شاشةُ البالغ لـM1 قبل التمهيد** (ق١٧ ⑪): الطفلُ لا يقرأ تعليماتٍ مكتوبة، فالخطابُ للبالغ الذي بجواره —
      **بالعربيّة دائماً**، فهو قارئُ المنصّة لا قارئُ الورقة. وحدُّها جملةٌ واحدة: **لا يقرأ النصَّ للطفل** —
      فالقراءةُ بصوتٍ تحوّل الاختبارَ إلى استماع (أبحاثُ التيسيرات · Sireci)، ويخرج المستوى أعلى من قراءته.
   🔑 **والموقوفةُ عائلةُ «في الطريق»** كشاشة انتظار المعلّم (`.pend-hero`): تنتظر معلّماً، لا حكمٌ على الطالب.
      ولسانُها لسانُ الورقة إن كانت الجلسةُ جاريةً هنا، والعربيّةُ إن عاد إليها الطالبُ من المواد. */
export function showPlacementAdult(subject, go){
  head(PT_AR.title(subject?.name || ''), '');
  bar.innerHTML = '';
  app.innerHTML = `
    <div class="card pl-card">
      <div class="pl-h">قبل البدء</div>
      <p>يبقى بجوار الطفل بالغ حتى نهاية الاختبار.</p>
      <ul class="pl-do">
        <li><b>نعم:</b> المساعدة في الجهاز، وإعادة التعليمات عند الحاجة.</li>
        <li><b>لا:</b> قراءة النصوص أو الأسئلة للطفل بصوت.</li>
      </ul>
      <p class="pl-why">فالقراءة بصوت تجعل الاختبار استماعاً، فيظهر مستواه أعلى من قراءته.</p>
      ${/* 🆕 b313 · وسطرا الوقت والخروج من تمهيد التسكين أدناه: البالغُ يقرأ هنا ما يقرؤه الطالبُ الأكبر هناك */''}
      <ul class="pl-do">${PL_TIME}${PL_EXIT}</ul>
      <div class="nav"><button class="btn primary" id="plgo">البدء</button></div>
    </div>`;
  document.getElementById('plgo').onclick = go;
}

/* ═══════════ 🆕 b313 · تمهيدُ التسكين قبل أن تبدأ الساعة — لكلّ المستويات ═══════════
   ملاحظةُ المراجعة التي أرسلها المالك (١٦ ديسمبر): كانت الساعةُ تبدأ مع أوّل سؤال، والطالبُ لا يعرف ما الاختبار
   ولا كم يطول ولا أيجوز له الخروج — وكانت شاشةُ «قبل البدء» لـM1 وحدها، وهي للبالغ لا للطالب.
   🔑 **وثلاثة أسطرٍ صادقةٌ لا وعود:**
      ① الوقتُ لكلّ قسمٍ لا للاختبار كلِّه: الأداةُ التكيّفيّة تحسم بين ثلاثة أقسامٍ وخمسة (213 · `placement_submit_adaptive`)،
         فمجموعُها لا يُعرف قبل البدء — ولا يُكتب رقمٌ قد يكذب.
      ② **وعددُ الأسئلة لا يُذكر** — مخفيٌّ قصداً منذ `b142` (اسمُ المحطّة لا يظهر)، وبقي كذلك في قرار ١٦ ديسمبر.
      ③ والخروجُ يعود إلى **القسم** الذي توقّف عنده لا إلى سؤاله: الجلسةُ في القاعدة تُستأنف بمحطّتها (`placement_start`)،
         أمّا ساعةُ القسم فلا تُحفظ بعد — فلا يُقال «من حيث توقّفت» هنا.
   📌 وتُعرض للجلسة الجديدة وحدها: المستأنَفةُ رأت التمهيدَ مرّة، ويقول لها الإشعارُ `resumed` ما يلزم.
   📌 والنصُّ محايدٌ بلا `G()`: «دروسك» فاعلٌ لا مخاطَب، و«توقّفت» ماضٍ مخاطبٌ لا يُشكَل (§٤). */
const PL_TIME = '<li><b>الوقت:</b> أقسام قصيرة متتابعة، ولكل قسم وقته يظهر في أعلى الشاشة.</li>';
/* 🆕 b319 · وسطرُ الخروج يسمّي زرَّه ويقول الكلفة: كان «متاح في أي وقت، والعودة إلى القسم الذي توقفت عنده» ولا زرَّ في الشاشة —
   فالوعدُ بلا وسيلة. وصار الزرُّ في الشريط (`leaveHTML`)، والعودةُ إلى **أوّل** القسم لأنّ ساعتَه لا تُحفظ. */
const PL_EXIT = '<li><b>الخروج:</b> بزر «خروج» أعلى الشاشة، والعودة إلى أول القسم الذي توقفت عنده.</li>';

/* 🆕 b332 · **وقتُ الاختبار كلِّه حين يُعرف مسارُه** (439 · spec-exam-path.md §٢·٢): `placement_door` تُرجع هيكلَ محطّات أقصرِ مسار،
      و`budget()` نفسُها تُجمع عليه — فالرقمُ في التمهيد هو ما تعدّه الساعاتُ واحدةً بعد واحدة، لا عمودُ `quizzes.minutes`
      (قِيس على IELTS: العمودُ ٣٠ دقيقة، والساعاتُ ٦٥).
   🔑 **و«نحو» و«قد يزيد» صادقتان لا تحوّط:** الأقصرُ قسمان، والتوجيهُ قد يضيف قسماً حدّيّاً. والتكيّفيّةُ (213) بلا هيكل ⇐ سطرُ b313 كما هو.
   ⚠️ ولا يُذكر عددُ الأسئلة — حكمُ b142 باقٍ (أعلاه ②). */
function planMinutes(door){
  const st = door?.stations;
  if(!Array.isArray(st) || !st.length) return 0;
  return Math.round(st.reduce((s, q) => s + budget(q), 0) / 60);
}

/* 🆕 b332 · **التمهيدُ ينصح ولا يُلزم حيث يُفتح الاختيار** (ق١–ق٣ · `subjects.level_choice` — IELTS وحدها اليوم):
      التوصيةُ نصُّ القرار بحرفه، و«تخطّي الاختبار» زرٌّ ثانٍ يفتح «مستواك الآن» (`skip` من student.js).
   📌 **وحيث لا اختيار** (المكتبة) يبقى سطرُ b313 «يحدّد هذا الاختبار مستواك»: هناك الاختبارُ هو الباب، فلا يُنصح بما لا بديلَ له.
   📌 والنصُّ محايدٌ بلا `G()`: «يدلّك» كافٌ لا تُشكَل، والزرّان مصدران (§٤). */
export function showPlacementIntro(subject, go, door = null, skip = null){
  const m = planMinutes(door), choice = !!(door?.choice && skip);
  head(PT_AR.title(subject?.name || ''), '');
  bar.innerHTML = '';
  app.innerHTML = `
    <div class="card pl-card">
      <div class="pl-h">قبل البدء</div>
      <p>${choice ? 'يدلّك هذا الاختبار على المستوى الذي يناسبك، لذا ننصح بأدائه.'
                  : 'يحدّد هذا الاختبار مستواك، فتبدأ دروسك من حيث يناسبك.'}</p>
      <ul class="pl-do">
        ${m ? `<li><b>الوقت:</b> نحو ${عدد(m, 'دقيقة', 'دقيقتين', 'دقائق', 'دقيقة')}، وقد يزيد إن احتاج الاختبار قسماً آخر. ولكل قسم وقته في أعلى الشاشة.</li>` : PL_TIME}
        <li><b>الإجابة:</b> ترك السؤال فارغاً أفضل من التخمين.</li>
        ${PL_EXIT}
      </ul>
      <div class="nav"><button class="btn primary" id="plgo">البدء</button>${
        choice ? '<button class="btn" id="plskip">تخطّي الاختبار</button>' : ''}</div>
    </div>`;
  document.getElementById('plgo').onclick = go;
  if(choice) document.getElementById('plskip').onclick = skip;
}

/* ═══════════ 🆕 b319 · شاشةُ العودة قبل الساعة — للجلسة المستأنَفة ═══════════
   ملاحظةُ المراجع (١٧ ديسمبر): نقرةٌ على المكتبة فتحت الاختبارَ والساعةُ تعدّ (٧:٠٠ ثمّ ٦:٥٨)، بلا عنوانٍ ولا مخرج، ثمّ ظهر
   إشعارُ «نُستأنف من حيث توقّفت». **فتمهيدُ b313 كان للجلسة الجديدة وحدها**، والمستأنَفةُ تبدأ ساعتُها قبل أن يعلم الطالبُ أين هو —
   وهو ما يقع لكلّ من خرج مرّةً ثمّ عاد، أي لمن وعده التمهيدُ نفسُه بالعودة.
   🔑 **وتقول ما يقع لا ما يُتمنّى:** القسمُ يبدأ من أوّله بوقتٍ جديد (`placement_start` يعيد المحطّةَ الجارية، والساعةُ لا تُحفظ)،
      وما سُلّم قبله محفوظ. والتمهيدُ كذلك في مرحلته.
   📌 وزرّان مصدران: «متابعة» تبدأ الساعة، و«العودة إلى المواد» لمن لم يقصد الاختبار — والنقرةُ على بطاقة المادّة قد تكون كذلك.
   📌 وبالعربيّة دائماً كالتمهيد: صوتُ المنصّة قبل الورقة لا صوتُ الورقة. */
export function showPlacementResume(subject, stage, go){
  head(PT_AR.title(subject?.name || ''), '');
  bar.innerHTML = '';
  app.innerHTML = `
    <div class="card pl-card">
      <div class="pl-h">اختبار لم يكتمل</div>
      <p>${stage === 'practice' ? 'توقفت في التمهيد، ويبدأ من أوله بوقت جديد.'
                                : 'إجاباتك في الأقسام السابقة محفوظة، وهذا القسم يبدأ من أوله.'}</p>
      <ul class="pl-do">${PL_TIME}${PL_EXIT}</ul>
      <div class="nav">
        <button class="btn primary" id="plgo">متابعة</button>
        <button class="btn" id="plback">العودة إلى المواد</button>
      </div>
    </div>`;
  document.getElementById('plgo').onclick = go;
  document.getElementById('plback').onclick = () => loadList();
}

export function showPlacementPaused(subject){
  const T = PT();
  clearInterval(S.tick);
  PL = null;
  head(T.title(subject?.name || ''), '');
  bar.innerHTML = '';
  app.innerHTML = `
    <div class="pl-paused">
      <div class="pend-hero" role="status">
        <div class="pend-t">${esc(T.paused)}</div>
        <div class="pend-s">${esc(T.pausedS)}</div>
      </div>
      <div class="nav"><button class="btn primary" id="plback">${esc(T.back)}</button></div>
    </div>`;
  document.getElementById('plback').onclick = () => { paperDir(false); loadList(); };
}

/* ═══════════ 🆕 b319 · الخروجُ من جلسة التسكين ═══════════
   🔑 **سؤالٌ في الشريط لا `confirm()`:** نافذةُ المتصفّح تُوقف الصفحةَ وساعتَها، ولا تُكتب بلسان الورقة ولا بخطّ المنصّة.
      والسؤالُ يقول الكلفةَ وحدها: القسمُ الجاري يُعاد من أوّله (ساعتُه وإجاباتُه في الذاكرة لا في القاعدة)، وما قبله محفوظ.
   ⚠️ **والساعةُ لا تقف أثناء السؤال:** وقفُها يجعل الخروجَ وسيلةً لكسب الوقت في القسم نفسِه.
   📌 و«خروج» يُفرغ الشريطَ بيده — فيسقط حارسا المغادرة في ui.js معه (`.timerbar` هو دليلُهما)، ويُردّ اتجاهُ الصفحة. */
const leaveHTML = T => `
  <div class="pl-leave" id="plLeave" role="group" aria-labelledby="plLeaveT" hidden>
    <p id="plLeaveT">${esc(PL?.stage === 'practice' ? T.leavePS : T.leaveS)}</p>
    <div class="pl-leave-acts">
      <button type="button" class="qz-quiet" id="plStay">${esc(T.stay)}</button>
      <button type="button" class="qz-btn" id="plOut">${esc(T.exit)}</button>
    </div>
  </div>`;
function wireLeave(){
  const btn = document.getElementById('plExit'), box = document.getElementById('plLeave');
  if(!btn || !box) return;
  const show = on => {
    box.hidden = !on;
    btn.setAttribute('aria-expanded', String(on));
    (on ? document.getElementById('plStay') : btn).focus({ preventScroll: true });
  };
  btn.onclick = () => show(box.hidden);
  document.getElementById('plStay').onclick = () => show(false);
  document.getElementById('plOut').onclick = () => {
    clearInterval(S.tick);
    PL = null;
    paperDir(false);
    bar.innerHTML = '';
    loadList();
  };
  box.addEventListener('keydown', e => { if(e.key === 'Escape') show(false); });
}

/* محطّةٌ تُركَّب في مكان سابقتها — بلا مغادرةٍ ولا دخولٍ ثانٍ */
function mountStation(data){
  S.quiz = data;
  S.passages = {};
  (data.passages||[]).forEach(pg => S.passages[pg.id] = pg);
  S.itemId = null;
  S.ans = data.questions.map(q=>({ q:q.id, kind:q.kind, o:null, os:[], j:null, seq:[],
                                   txt:Array(q.gaps||1).fill(""),
                                   pairs:{},                                     // 112 · { مفتاح البند: مفتاح المقابل }
                                   rec:null, recPath:"",                         // 🆕 b324 · شكلٌ واحد للإجابة — والتسكينُ لا شفهيَّ فيه (435)
                                   essay:"", sec:0, chg:0 }));
  A = new Map(S.ans.map(a => [a.q, a]));
  N = new Map(data.questions.map((q,i) => [q.id, i+1]));
  pages = paginate(data.questions);
  S.p = 0; enter = 'first';
  S.total = budget(data); S.left = S.total;
  S.t0 = Date.now();
  mark = Date.now(); touched = null;

  clearInterval(S.tick);
  S.tick = setInterval(()=>{
    S.left--; paintClock();
    if(S.left<=0){ clearInterval(S.tick); toast(PT().timeUp); finish(true); }
  }, 1000);

  pushView();      // 🆕 b168 · ومحطّاتُ التسكين في مدخلٍ واحد (pushView لا تُكرّر)
  renderPage();
}

/* ═══════════ ③·ب قسمةُ شاشة النصّ المشترك (b143) ═══════════

   عمودان: النصُّ في جَنبة والأسئلة في أخرى، لكلٍّ تمريرُها، وبينهما
   مقبضٌ يُوسّع أيَّهما شاء الطالب. والوسمُ في `renderPage`، والأنماطُ
   في `screens.css`، وهذه آلتُه.

   🔒 **القانون الحاكم — b22: المقبضُ يكتب نمطاً ولا يُعيد رسماً.**
      `renderPage()` عند كلّ حركةِ مؤشّرٍ تهدم `<audio>` (فيعود المقطع
      إلى صفره) وتُحسب حركتُها في `a.sec` — فيُقاس التردّدُ حركةً لا
      فهماً، وذاك أساسُ التشخيص كلِّه. ⇒ لا شيءَ هنا يمسّ `innerHTML`.

   ♿ **والمقبضُ لوحةُ مفاتيحٍ كما هو فأرة** — الأسهمُ تحرّكه، و`Home`
      و`End` طرفاه، والنقرةُ المزدوجة تردّه. وضبطٌ لذي الفأرة وحده
      مرفوضٌ في هذا المشروع صراحةً (match_dnd.js · ③).                */

const SPLIT_MIN = 24, SPLIT_MAX = 72, SPLIT_DEF = 50;   // 🆕 b288 · كان ٣٨ حين كانت الأسئلةُ متراصّةً في عمودها؛ والآن سؤالٌ واحد، فالنصُّ أحوجُ إلى العرض
const SPLIT_KEY = 'bayan.split';

/* النسبةُ تُحفَظ للجهاز لا للحساب: ضبطُ نافذةٍ لا صفةُ طالب.
   ⚠️ و`localStorage` يرمي في التصفّح الخاصّ ببعض المتصفّحات، فلولا
      `try` لسقطت الشاشةُ كلُّها لأجل حفظٍ فاشل (نظيرُ `toggleTheme`). */
const splitPct = () => {
  try { const v = +localStorage.getItem(SPLIT_KEY);
        return v >= SPLIT_MIN && v <= SPLIT_MAX ? v : SPLIT_DEF; }
  catch(e){ return SPLIT_DEF; }
};

/* 📐 العلوُّ يُقاس ولا يُقطع: ترويسةُ الشاشة سطرٌ أو سطران بحسب
   التوجيه، فرقمٌ ثابت في `calc()` يترك فرجةً أو يقطع الزرّ. والقياسُ
   هنا على مذهب الملفّ أصلاً: «الدرجة ②
   تُضاف بالقياس لا بنقطة قطعٍ في @media» (screens.css).
   📌 و`offsetTop` لا `getBoundingClientRect`: الأوّلُ لا يتأثّر بموضع
      تمرير الصفحة، فيصحّ القياسُ قبل أن تستقرّ.

   🔴 **وحشوُ `body` السفليُّ يُطرح ولا يُنسى — قِيس قبل العلاج:**
      `body{padding:0 0 90px}` في base.css، فكان علوُّ المستند ٨٩٦ في
      نافذةٍ ٨٢٠ **فظهر شريطُ تمريرٍ ثالثٌ للصفحة** بجوار شريطَي
      الجَنبتين، وتحت الوعاء تسعون بكسلاً فارغة. ويُقرأ من النمط لا
      يُكتب رقماً: من غيّره في base.css لا يمرّ من هنا.                */
function fitSplit(){
  const sp = document.getElementById('split'); if(!sp) return;
  const pad = parseFloat(getComputedStyle(document.body).paddingBottom) || 0;
  sp.style.setProperty('--h',
    Math.max(340, window.innerHeight - sp.offsetTop - pad - 8) + 'px');
}
/* مستمعٌ واحدٌ لعمر الوحدة — والحارسُ أعلاه يُسقطه في كلّ شاشةٍ
   بلا قسمة. وربطُه عند كلّ رسمٍ يُراكم مستمعاً لكلّ صفحة. */
addEventListener('resize', fitSplit);

function wireSplit(){
  const sp = document.getElementById('split'); if(!sp) return;
  const h  = document.getElementById('splitH'),
        a  = document.getElementById('splitA'),
        b  = document.getElementById('splitB');

  /* ⚠️ الجَنبتان تُصفَّران صراحةً: `scrollTop()` في ذيل `renderPage`
     يحرّك النافذة لا الأوعية — فصفحةٌ جديدة كانت ستُفتح على موضع
     تمرير سابقتها، وهو صمتٌ يراه الطالب ولا يفهمه. */
  a.querySelector('.qz-sheet').scrollTop = 0; b.querySelector('.qz-qs').scrollTop = 0;   // 🆕 b288 · اللوحُ والبطاقةُ هما ما يُمرَّر، لا العمودان
  fitSplit();

  const set = p => {
    const v = Math.min(SPLIT_MAX, Math.max(SPLIT_MIN, Math.round(p)));
    sp.style.setProperty('--split', v + '%');     // 🔒 نمطٌ لا رسم
    h.setAttribute('aria-valuenow', v);
    try { localStorage.setItem(SPLIT_KEY, v); } catch(e){}
  };

  /* النسبةُ **منطقيّة لا فيزيائية**: جَنبةُ النصّ أولى في الوسم، فهي
     يمينُ الشاشة في الورقة العربية ويسارُها في الإنجليزية. ولولا
     القلبُ هنا لسار المقبضُ عكسَ اليد في إحداهما. */
  const pctAt = x => {
    const r = sp.getBoundingClientRect();
    const d = getComputedStyle(sp).direction === 'rtl' ? r.right - x : x - r.left;
    return d / r.width * 100;
  };

  h.onpointerdown = e => {
    e.preventDefault();                       // لئلّا يُحدَّد النصُّ تحته
    sp.classList.add('sizing');
    /* الالتقاطُ يرمي حين لا يكون المؤشّر حيّاً (يقع في الفحص الآليّ)،
       ويُلتقط الرميُ ولا يُوقف السحب — نظيرُ ما في match_dnd.js. */
    try { h.setPointerCapture(e.pointerId); } catch(e){}
    const move = ev => set(pctAt(ev.clientX));
    const up = () => {
      sp.classList.remove('sizing');
      h.removeEventListener('pointermove', move);
      h.removeEventListener('pointerup', up);
      h.removeEventListener('pointercancel', up);
    };
    h.addEventListener('pointermove', move);
    h.addEventListener('pointerup', up);
    h.addEventListener('pointercancel', up);
  };

  h.onkeydown = e => {
    const k = e.key;
    if(!['ArrowLeft','ArrowRight','Home','End'].includes(k)) return;
    e.preventDefault();
    const rtl = getComputedStyle(sp).direction === 'rtl';
    const cur = +h.getAttribute('aria-valuenow') || SPLIT_DEF;
    set(k === 'Home' ? SPLIT_MIN : k === 'End' ? SPLIT_MAX
        : cur + (k === 'ArrowRight' ? 2 : -2) * (rtl ? -1 : 1));
  };

  h.ondblclick = () => set(SPLIT_DEF);
}

/* ═══════════ ④ عرض الصفحة ═══════════

   🆕 b288 · **سؤالٌ واحد في النظر** — التصميمُ المعتمد: بطاقةٌ فيها السؤالُ وزرّاه، والنصُّ بجوارها (أو في لوحٍ يصعد على الهاتف).
   🔑 **والصفحةُ لم تتغيّر:** `pages` و`S.p` والمسودّةُ والزمنُ على صفحات النصوص كما كانت (`paginate`). وأسئلةُ النصّ الواحد تُرسم
      كلُّها مرّةً، ويُظهَر منها واحد (`show`) — فالانتقالُ بينها إظهارٌ لا رسم: لا يُهدم نصٌّ ولا تُنسى جملةٌ اختيرت.
   🔒 **ولا يُحسب زمنٌ عند الانتقال بينها** (`leavePage` عند مغادرة الصفحة وحدها كما كان): الوقتُ السابقُ للّمسة يُنسب إلى السؤال
      الملموس، وهو القياسُ نفسُه حين كانت الأسئلةُ متراصّة.
   ⚠️ **وصفحةُ الصوت أسئلتُها كلُّها ظاهرة:** المقطعُ يجري والطالبُ يتنقّل بينها بعينه، وقد يُشغَّل مرّةً واحدة — فسؤالٌ محجوبٌ وراء
      «التالي» يُسمع جوابُه قبل أن يُقرأ. */
let enter = 'first';      // أين تُفتح الصفحة: أوّلُ أسئلتها · آخرُها (بالسابق) · أوّلُ ما بقي منها بلا إجابة (مسودّةٌ تُستأنف)

/* أبلا إجابةٍ هو؟ — موضعٌ واحد يسأل عنه التنبيهُ والاستئناف */
function blankQ(q){
  const a = A.get(q.id);
  return (a.kind==='mcq' || a.kind==='sentence') ? a.o === null     // 🆕 b241
       : a.kind==='judge' ? (a.j === null || a.o === null)               // 🆕 b242 · نصفُ جوابٍ فراغٌ يُنبَّه عليه
       : a.kind==='ordering' ? a.seq.length < (q.options || []).length   // 🆕 b243 · ترتيبٌ ناقصٌ كذلك
       : a.kind==='msq' ? a.os.length === 0
       : a.kind==='gap' ? a.txt.every(v => !v.trim())
       /* 114 · و«إكمال من قائمة» كالمزاوجة: كائنٌ فارغ ⇒ لم يُسنَد شيء */
       : (a.kind==='matching' || a.kind==='cloze')
           ? Object.values(a.pairs).every(v => !v)
       /* 🆕 b324 · والشفهيُّ بما اعتُمد: تسجيلٌ سُمع ولم يُعتمد لم يُرسل — فالتنبيهُ يصدق إذ يقول «بلا إجابة» */
       : a.kind==='speaking' ? a.rec === null
       :                  !a.essay.trim();
}

function renderPage(){
  const P = pages[S.p], qs = P.qs, tot = S.quiz.questions.length;
  const last = S.p === pages.length - 1;
  const pg   = P.pg ? S.passages[P.pg] : null;

  /* نصوصُ الزرّ في موضعٍ واحد وبحارسٍ واحد: صار النصُّ يتبدّل عند
     التنبيه ويعود بعد الإجابة، فلو كُتب كلٌّ في موضعه لافترقا —
     ولعاد «إنهاء وتسليم» بعد التنبيه «التالي».
     🔒 و`PL` تُستثنى في الاثنين معاً: آخرُ صفحةٍ في محطّة تسكينٍ
     ليست آخرَ الجلسة — المحطّةُ التالية تُركَّب مكانها. فزرٌّ يقول
     «سلّم» يُفشي للطالب حدَّ المحطّة وأصلُه يقول «التالي»، ويُخبره
     أنّ ما مضى قُضي فيه — وهو ما يمنعه التسكين عمداً. */
  const T = PT(), EN = !!PL?.en || pageEN();
  const LBL_NEXT  = last && !PL ? T.finish : T.next;
  const LBL_BLANK = last && !PL ? T.anyway : T.blank;
  contentDir(pageEN(), true);                      // 🆕 b260 · الصفحةُ وشريطُ العدّاد بلسان المادّة — و`nav()` التالية تردّهما

  /* pgMedia تعرض الصوت في كل ما ليس صورةً ولا فيديو — فليكن
     التمييز هنا بالقاعدة نفسها، لا بقائمةٍ ثانية تتباعد عنها. */
  const isAudio = !!(pg && pg.media && pg.kind !== 'video' && pg.kind !== 'image');
  const solo    = !isAudio;                        // 🆕 b288 · سؤالٌ واحد في النظر — وعلّةُ استثناء الصوت في رأس القسم

  /* حدُّ التشغيل خاصّةٌ للاختبار لا مبدأ للمنصّة:
     في الدرس الإعادة مباحة — وإلا قاس الكودُ الذاكرةَ العاملة لا الفهم.
     وفي التسكين مرّةٌ واحدة — والإعادة ترفع التقدير نصف نطاق. */
  const lim = S.quiz.plays || null;

  /* 🔓 b288 · وسقط سطرُ «فكّر جيداً، وأجب بتأنّ» و«أسئلة نصّ واحد — يُرجَع إليه عند الحاجة» من رأس الصفحة: التصميمُ المعتمد بلا
     ترويسة — السؤالُ أوّلُ ما يُقرأ، والنصُّ يُرى بجوار سؤاله فلا يُقال إنّه يُرجَع إليه. وتعليمةُ الصوت وحدها باقية (فوق المشغّل):
     مرّةٌ واحدةٌ تضيع على من لم يقرأها. والعنوانُ لقارئ الشاشة (‎.sr-only‎ في الصفحة). */
  const TITLE = PL ? T.title(PL.subject?.name || '') : quizName(S.quiz.title, EN);
  head(TITLE, '');

  let at = !solo || enter === 'first' ? 0 : qs.length - 1;
  if(solo && enter === 'rest'){ const k = qs.findIndex(blankQ); if(k >= 0) at = k; }
  const fresh = enter === 'first' && qs.every(blankQ);       // صفحةٌ تُرى أوّلَ مرّة
  enter = 'first';

  const num  = q => T.num(N.get(q.id));
  const many = !solo && qs.length > 1;
  const hud  = () => {
    const a = qs[at], z = solo ? a : qs[qs.length - 1];
    const l = many ? `<bdi>${num(a)}–${num(z)}</bdi>` : num(a);
    return { label: PL ? l : `${l} / ${T.num(tot)}`, part: PL ? null : N.get(z.id) / tot };       /* بلا مقام في الجلسة */
  };
  /* 🆕 b319 · وفي التسكين عنوانُه ظاهرٌ في الشريط وزرُّ الخروج آخرَه، وسؤالُ الخروج تحته (رأسُ `hudHTML` · quiz_page.js) */
  bar.innerHTML = hudHTML({ ...hud(), left: Math.max(0, S.left), en: EN, ...(PL ? { title: TITLE, exit: T.exit } : {}) })
                + (PL ? leaveHTML(T) : '');
  if(PL) wireLeave();

  /* المقطع الصوتي يخرج من بطاقة النصّ إلى شريطٍ ملتصق: الصفحة
     طويلة، وزرُّ الإعادة يجب أن يبقى في المتناول — فالإعادة غير
     المحدودة هي ما يمنع الكود من قياس الذاكرة العاملة بدل الفهم. */
  /* 🆕 b241 · اختيارُ الجملة (208 · ق١٦): **النصُّ المشترك نفسُه يصير مَنقراً** — الجملُ تُلفّ في متنه
     (`sentenceText` · render_q.js)، والنقرُ يُسنَد إلى السؤال «المسلَّح» (`S.arm`): أوّلُ سؤال جملةٍ في الصفحة،
     ونقرُ بطاقةِ غيره يسلّحها. ⚠️ ولفٌّ تعذّر (النصُّ تغيّر بعد تقسيمه) ⇒ النصُّ كما هو، والجملُ قائمةٌ في البطاقة. */
  /* 🆕 b242 · و«حكمٌ ودليلُه» (209) يشارك اختيارَ الجملة نقرَه: دليلُه جملةٌ في النصّ نفسِه — وجملُه `S…` من خياراته (`sentencesOf`) */
  const sq = qs.filter(q => q.kind === 'sentence' || q.kind === 'judge');
  const isSq = q => sq.includes(q);
  /* 🆕 b288 · وحيث يُرى سؤالٌ واحد فالمسلَّحُ هو ما يُرى — وسؤالٌ ليس من هذا النمط لا يُسلَّح أحدٌ عنه: نقرةٌ في النصّ كانت ستُجيب
     عن سؤالٍ محجوب */
  if(solo) S.arm = isSq(qs[at]) ? qs[at].id : null;
  else if(!sq.some(q => q.id === S.arm)) S.arm = sq[0]?.id ?? null;
  /* 🆕 b255 · **يُلفّ نطاقُ السؤال المسلَّح وحده** (ق٢٠): كان يُلفّ نطاقُ السؤال الأوّل (`sq[0]`) ويُطابَق غيرُه بنصّ الجملة —
     وذاك صحيحٌ ما دام النطاقُ النصَّ كلَّه في كلّ سؤال. وفي المكتبة لكلّ سؤالٍ فقرتُه، فجملُ الثاني لا تكون ملفوفةً أصلاً.
     ⇒ يُعاد لفُّ النصّ حين يُسلَّح سؤالٌ آخر (`rewrap`)، والجملةُ الملفوفة تحمل معرّفَ خيارها (`data-o`) فلا مطابقةَ بالنصّ.
     ⚠️ ولفٌّ تعذّر يخصّ سؤالَه: قائمتُه الاحتياطيّة تظهر وحدها، والنصُّ يُعرض كما هو حين يُسلَّح. */
  const armQ   = () => sq.find(q => q.id === S.arm) || null;
  const wrapOf = q => q && pg?.body ? sentenceText(pg.body, sentencesOf(q), A.get(q.id)?.o ?? null) : null;
  const partOf = q => !!(q && pg?.body && sentencePart(pg.body, q));
  const wrapOk = new Map(sq.map(q => [q.id, !!wrapOf(q)]));
  const sntHtml = sq.length ? wrapOf(armQ()) : null;
  const psgCls  = sntHtml ? ` snt-on${partOf(armQ()) ? ' snt-part' : ''}` : '';

  /* والقسمُ يُكتب حيث في الاختبار أكثرُ من قسم: عنوانٌ واحدٌ على كلّ سؤالٍ لا يميّز شيئاً */
  const secs = new Set(S.quiz.questions.map(q => q.section).filter(Boolean)).size > 1
            || (S.quiz.questions.some(q => q.section) && S.quiz.questions.some(q => !q.section));
  let seen = null;                       // آخرُ عنوان قسمٍ كُتب في هذه الصفحة
  const cards = qs.map((q, i) => {
    const a = A.get(q.id), multi = q.kind === 'msq';
    const picked = o => multi ? a.os.includes(o.id) : a.o === o.id;
    const sec = secs && q.section && (solo || q.section !== seen) ? q.section : '';
    seen = q.section || seen;
    return qCard(q, { n: num(q), name: `${T.q(N.get(q.id))}${T.sep}${kindLabel(q.kind, EN)}`, num: many, sec, kind: !!PL, en: EN,
      hidden: solo && i !== at, values: q.kind === 'cloze' ? a.pairs : a.txt,
      body: { picked, essay: a.essay, values: a.txt, seq: a.seq, pairs: a.pairs, pickedJ: o => a.j === o.id,
              part: isSq(q) && partOf(q) } });   // 🆕 b255 · «في الجزء المظلّل»
  }).join("");

  const card = clayHTML(cards, footHTML(T.prev, LBL_NEXT), solo ? '' : ' all');

  /* 🆕 b143 · قسمةُ شاشة النصّ المشترك — عمودان بمقبض.
     الدَّينُ مسجَّلٌ فوق `.psg` في screens.css منذ كُتب: «والحلّ الناضج
     عمودان — ينتظر طالباً يقول إن التمرير أزعجه». وقيل، فبُني.

     🔑 **والبنيةُ واحدةٌ في العرضين**: الوعاءُ يُكتب دائماً، و`@media`
        وحدها تقرّر أعمودان أم عمودٌ واحد. ولو اختُلف الوسمُ بالعرض
        لاحتاج دورانُ الجهاز إعادةَ رسم — **وإعادةُ الرسم تهدم `<audio>`
        وتُلوّث `a.sec`**، وهي علّةُ b22 بعينها.
     🔒 **وصفحةُ الصوت خارجها**: أسئلتُها كلُّها ظاهرة وشريطُها ملتصقٌ بأعلى الصفحة، فيفسد داخل جَنبة.
     🆕 b288 · والصورةُ والمقطعُ المرئيّ كالنصّ: يُنظر إليهما والسؤالُ بجوارهما. ودون حدّ القسمة يصير العمودُ لوحاً يصعد من أسفل
        (`sheetTo` · quiz_page.js) — **إلّا حيث الجوابُ نقرةٌ في النصّ نفسِه** (`inl`): لوحٌ يغطّي السؤالَ وهو يُجاب فيه يُضيّعه. */
  const splitable = !!(pg && !isAudio && (pg.body || pg.media));
  const inl  = sq.length > 0;
  const body = pg?.body ? (sntHtml ?? fmt(pg.body)) : '';

  /* 🆕 b246 · بطاقةُ التمهيد (213 · ق١٧): فوق سؤاليه، محايدةٌ لا عائلةَ لها — تشرح ولا تحكم.
     وفي المرّة الثانية تقول ذلك («السؤالان نفساهما») فلا يظنّ الطالبُ أنّ الشاشة علقت. */
  const plNote = PL?.stage === 'practice' ? `
    <div class="pl-note" role="note"><b>${esc(PL.retry ? T.again : T.practice)}</b><span>${
      esc(PL.retry ? T.againS : T.practiceS)}</span></div>` : '';

  app.innerHTML = `<div class="lp qz qz-run"${EN ? ' data-en' : ''}>${SKY}
    <h1 class="sr-only"><bdi>${esc(TITLE)}</bdi></h1>${plNote}${!splitable ? `
    ${isAudio ? `<div class="psg-audio">${pg.title ? `<div class="psg-t" dir="auto">${esc(pg.title)}</div>` : ''}
      ${pgMedia(pg)}<p class="qz-say">${esc(lim === 1 ? T.once : lim ? T.plays(lim) : T.free)}</p></div>
      ${pg.body ? `<section class="qz-sheet flat"><div class="psg${psgCls}" dir="auto">${body}</div></section>` : ''}` : ''}
    ${card}` : `
    <div class="split${inl ? ' inl' : ''}" id="split" style="--split:${splitPct()}%">
      <div class="split-a" id="splitA">${sheetHTML(pg, EN, body, psgCls)}</div>
      <div class="split-h" id="splitH" role="separator" aria-orientation="vertical"
           tabindex="0" aria-label="${esc(T.splitAria)}"
           aria-valuemin="${SPLIT_MIN}" aria-valuemax="${SPLIT_MAX}"
           aria-valuenow="${splitPct()}"></div>
      <div class="split-b" id="splitB">${inl ? '' : pillHTML(pg, EN)}${card}</div>
    </div>`}</div>`;

  const root = app.firstElementChild;
  if(splitable){ wireSplit(); wireSheet(); }
  /* والنصُّ أوّلاً على الشاشة الضيّقة: صفحةٌ تُرى أوّلَ مرّة يُفتح لوحُها، فلا يُجاب عن نصٍّ لم يُعلم أنّه هناك. وما بعدها بزرّه. */
  if(splitable && !inl && fresh) sheetTo(true, false);

  /* 🆕 b241 · لفٌّ تعذّر ⇒ القائمةُ الاحتياطيّة في بطاقات الجمل (رأسُ `sentenceText`) —
     🆕 b255 · لكلّ سؤالٍ بلفّه هو: سؤالٌ تعذّر لفُّه تظهر قائمتُه وحدها، وأخوه الملفوفُ يُنقر في النصّ */
  sq.forEach(q => { if(!wrapOk.get(q.id))
    app.querySelector(`.qcard[data-q="${q.id}"] .snt-list`)?.removeAttribute('hidden'); });

  /* ── 🆕 b241 · نقرُ الجملة في النصّ — يُسنَد إلى السؤال المسلَّح ──
     🆕 b255 · **والملفوفُ جملُ المسلَّح نفسُه** (`rewrap`)، فالجملةُ تُعرف بمعرّف خيارها (`data-o`) — وجملةٌ ليست من خياراته
        لا تُسنَد (لا يُخمَّن له جواب).
     ♿ والجملةُ زرٌّ بدوره وتبويبه: Enter والمسافة تختارانها كالنقر. */
  const sntOf = (q, span) => sentencesOf(q).find(o => o.id === +span.dataset.o) || null;
  const paintSnt = () => {
    const a = A.get(S.arm);
    app.querySelectorAll('.psg .snt').forEach(s =>
      s.classList.toggle('sel', !!a && a.o === +s.dataset.o));
    app.querySelectorAll('.qcard').forEach(c =>
      c.classList.toggle('armed', !solo && sq.length > 1 && +c.dataset.q === S.arm));
  };
  /* 🆕 b255 · والنطاقُ يُرى: يُمرَّر إليه **داخل وعائه وحده** — الجَنبةُ في القسمة، والنصُّ نفسُه في العمود الواحد (سقفُه ٤٤vh) —
     ولا تتحرّك الصفحة: الطالبُ نقر بطاقةَ سؤاله، وصفحةٌ تقفز عنها تُضيّعه. ونطاقٌ ظاهرٌ كلُّه لا يُحرَّك. */
  const showRange = () => {
    const box = app.querySelector('.psg.snt-part'); if(!box) return;
    const spans = box.querySelectorAll('.snt'); if(!spans.length) return;
    const pane = [box, box.closest('.qz-sheet')].find(el => el && el.scrollHeight > el.clientHeight + 1
                   && getComputedStyle(el).overflowY !== 'visible');
    if(!pane) return;
    const r = pane.getBoundingClientRect(), f = spans[0].getBoundingClientRect(),
          l = spans[spans.length - 1].getBoundingClientRect();
    if(f.top >= r.top && l.bottom <= r.bottom) return;
    pane.scrollTop += f.top - r.top - 12;
  };
  const rewrap = () => {
    const box = app.querySelector('.psg'); if(!box || !pg?.body || !sq.length) return;
    const q = armQ(), html = wrapOf(q);
    box.innerHTML = html ?? fmt(pg.body);
    box.classList.toggle('snt-on', !!html);
    box.classList.toggle('snt-part', !!html && partOf(q));
    paintSnt();
    showRange();
  };
  showRange(); paintSnt();
  const pickSnt = span => {
    const q = sq.find(z => z.id === S.arm), a = A.get(S.arm);
    const o = sntOf(q, span);
    if(!q || !a || !o) return;
    credit(q.id);
    if(a.o !== null && a.o !== o.id) a.chg++;
    a.o = o.id;
    const card = app.querySelector(`.qcard[data-q="${q.id}"]`);
    const pick = card?.querySelector('.snt-pick');
    if(pick){ pick.innerHTML = fmt(o.body); pick.dir = dirOf(o.body); pick.classList.add('on'); }
    card?.querySelectorAll('.snt-list .opt').forEach(x => x.classList.toggle('sel', +x.dataset.o === o.id));
    paintSnt();
    syncWarn(); syncAria();
  };
  /* ⚠️ على النصّ نفسِه لا على `#app`: `#app` باقٍ بين الصفحات، ومستمعٌ يُضاف إليه في كلّ رسمٍ يتكاثر.
     🆕 b255 · وعلى `.psg` لا `.psg.snt-on`: المسلَّحُ أوّلاً قد يتعذّر لفُّه، ويُلفّ أخوه حين يُسلَّح (`rewrap`) */
  if(sq.length) app.querySelector('.psg')?.addEventListener('keydown', e => {
    const s = e.target.closest?.('.snt');
    if(!s || (e.key !== 'Enter' && e.key !== ' ')) return;
    e.preventDefault(); pickSnt(s); keep();   // 🆕 b266 · هذا المستمعُ خارج `onAns` — فيكتب مسودّتَه بيده
  });

  /* ── التفويض: مستمعٌ واحد للصفحة كلها ──
     صارت الصفحة تحمل عشرات الأزرار؛ وربطُ مستمعٍ بكلٍّ منها عملٌ
     يتضاعف بلا داعٍ. والحدثُ يصعد من الزرّ إلى ما يحويه، فيكفي أن
     ننصت عند الجذر ونسأل: من أين جئت؟ */
  /* الحدُّ يُطبَّق على المشغّل نفسه — والعدّ لا يُحفظ بين الصفحات
     لأن المقطع يُرسم مع صفحته، ولا رجوع بين الصفحات في التسكين. */
  if(lim) app.querySelectorAll('audio').forEach(a => {
    let n = 0;
    a.onplay = () => { n++; };
    a.onended = () => { if(n >= lim){
      a.insertAdjacentHTML('afterend',
        `<div class="qz-over" role="status">${esc(T.noPlays)}</div>`);
      a.remove(); } };
  });
  /* ⚠️ كلُّ تبديلٍ في الإجابات يمرّ من هذه المستمعات الثلاثة، فيُلحق
     بها جميعاً تحديثُ التنبيه في موضعٍ واحد — ولا يُترك تذكّرُه لكلّ
     فرعٍ على حدة، فالفروعُ تنمو والنسيان يقع في أحدثها. */
  /* 🆕 b266 · والمسودّةُ معه للعلّة نفسِها (`keep` · ③-ب): إجابةٌ من فرعٍ جديدٍ تُحفظ على الجهاز بلا سطرٍ يُتذكَّر. */
  const onAns = fn => (...args) => { fn(...args); syncWarn(); syncAria(); keep(); };

  /* ── المزاوجة: الإسنادُ بنقرتين أو بسحب ──
     الحالةُ تبقى في a.pairs كما كانت، والعقدُ نفسه: مفتاحُ البند
     ⇐ مفتاحُ المقابل. تغيّرت اليدُ ولم يتغيّر ما تكتبه. */
  wireMatching(app, onAns((ik, bk, slot) => {
    const card = slot.closest('.qcard'); if(!card) return;
    const qid = +card.dataset.q, a = A.get(qid); if(!a) return;
    credit(qid);
    if(a.pairs[ik] && a.pairs[ik] !== bk) a.chg++;   // تبديلٌ بعد إسناد = تغيير
    if(bk) a.pairs[ik] = bk; else delete a.pairs[ik];
  }));

   app.onclick = onAns(e => {
    /* 🆕 b241 · جملةٌ في النصّ ⇒ للسؤال المسلَّح · وبطاقةُ سؤالِ جملةٍ تُنقر ⇒ تُسلَّح */
    const s = e.target.closest('.psg .snt');
    if(s){ pickSnt(s); return; }
    const arm = e.target.closest('.qcard');
    if(arm && +arm.dataset.q !== S.arm && sq.some(z => z.id === +arm.dataset.q)){
      S.arm = +arm.dataset.q; rewrap();   // 🆕 b255 · لكلّ سؤالٍ نطاقُه — يُلفّ من جديد لا يُلوَّن وحده
    }

    /* 🆕 b243 · الترتيب (210): بندٌ في القائمة ⇒ إلى الخانة التالية · وبندٌ مرتّب ⇒ يعود، وما بعده يتقدّم.
       وتُعاد الوحدةُ وحدها بالدالّة نفسها (`orderingUnit`) لا الصفحة — فلا يُهدم صوتٌ ولا يُصفَّر زمن (b22).
       ♿ والتركيزُ لا يضيع مع الزرّ المهدوم: بعد الوضع إلى أوّل ما بقي في القائمة — فـEnter المتكرّرة ترتّب بالمفاتيح —
       وبعد الإعادة إلى البند نفسه في القائمة. */
    const ob = e.target.closest('[data-ord]');
    if(ob && !ob.disabled){
      const card = ob.closest('.qcard'); if(!card) return;
      const qid = +card.dataset.q, a = A.get(qid), q = qs.find(z => z.id === qid);
      if(!a || !q) return;
      credit(qid);
      const v = +ob.dataset.ord, i = a.seq.indexOf(v);
      if(i >= 0){ a.seq.splice(i, 1); a.chg++; } else a.seq.push(v);   // إعادةُ بندٍ مرتّب = تغيير
      const unit = card.querySelector('.ord');
      if(unit) unit.outerHTML = orderingUnit(q, a.seq, false, EN);
      const next = i >= 0 ? card.querySelector(`.ord-pool [data-ord="${v}"]`)
                          : (card.querySelector('.ord-pool [data-ord]') || card.querySelector(`.ord-seq [data-ord="${v}"]`));
      next?.focus();
      return;
    }

    const b = e.target.closest('.opt'); if(!b) return;
    const card = b.closest('.qcard'), qid = +card.dataset.q;
    const a = A.get(qid), v = +b.dataset.o;
    credit(qid);

    /* 🆕 b242 · حكمٌ ودليلُه (209): زرُّ الحكم (`data-j`) يُسنَد إلى `a.j` ويُلوَّن بين الأحكام وحدها،
       وقائمةُ الدليل الاحتياطيّة (`data-o`) تُسنَد إلى `a.o` وتُلوَّن بين الجمل وحدها — فلا يمحو أحدُهما الآخر */
    if(a.kind === 'judge'){
      if(b.dataset.j){
        const jv = +b.dataset.j;
        if(a.j !== null && a.j !== jv) a.chg++;
        a.j = jv;
        card.querySelectorAll('.jd-a .opt').forEach(x => x.classList.toggle('sel', +x.dataset.j === jv));
      } else {
        if(a.o !== null && a.o !== v) a.chg++;
        a.o = v;
        card.querySelectorAll('.snt-list .opt').forEach(x => x.classList.toggle('sel', +x.dataset.o === v));
        const o = sentencesOf(qs.find(z => z.id === qid)).find(x => x.id === v);
        const pick = card.querySelector('.snt-pick');
        if(o && pick){ pick.innerHTML = fmt(o.body); pick.dir = dirOf(o.body); pick.classList.add('on'); }
        paintSnt();
      }
      return;
    }

    if(a.kind === 'msq'){
      const j = a.os.indexOf(v);
      if(a.os.length) a.chg++;                 // تبديلٌ بعد أول اختيار = تغيير
      if(j>=0) a.os.splice(j,1); else a.os.push(v);
      const on = a.os.includes(v);
      b.classList.toggle('sel', on);
      const t = b.querySelector('.tick'); if(t) t.textContent = on ? '✔' : '';
      return;
    }
    /* mcq — صِف الحالة النهائية ولا تُعِد بناء الشاشة. و toggle
       بوسيطها الثاني تفرض الحالة ولا تقلبها، فيستحيل أن تبقى
       فئتا sel على زرّين. والنطاق بطاقةُ السؤال لا الصفحة. */
    if(a.o!==null && a.o!==v) a.chg++;
    a.o = v;
    card.querySelectorAll('.opt').forEach(x =>
      x.classList.toggle('sel', +x.dataset.o === v));
    /* 🆕 b241 · والقائمةُ الاحتياطيّة لاختيار الجملة تكتب سطرَ «المختارة» كالنقر في النصّ */
    if(a.kind === 'sentence'){
      const o = (qs.find(z => z.id === qid)?.options || []).find(x => x.id === v);
      const pick = card.querySelector('.snt-pick');
      if(o && pick){ pick.innerHTML = fmt(o.body); pick.dir = dirOf(o.body); pick.classList.add('on'); }
      paintSnt();
    }
  });

    app.oninput = onAns(e => {
    const t = e.target;
    const card = t.closest('.qcard'); if(!card) return;
    const qid = +card.dataset.q, a = A.get(qid);

    /* 🔓 ومزاوجةُ القائمة زالت من هنا: صار الإسنادُ أزراراً لا حقلاً
       يُطلق input، فمستمعُه في match_dnd.js ونداؤه أعلاه.
       ⚠️ و 112 قائمٌ كما هو: المفتاح هُويّةُ البند لا موضعُه، والقيمةُ
          مفتاحُ المقابل — فلا يقطعها تحريرُ نصّه. */
    if(t.classList.contains('gap-in')){ credit(qid);
      const i = +t.dataset.i;
      if(a.txt[i] && a.txt[i] !== t.value) a.chg++;   // تبديلٌ بعد كتابة = تغيير
      a.txt[i] = t.value;
      return;
    }
    if(t.classList.contains('essay')){ credit(qid); a.essay = t.value; }
  });

  /* ── الفراغ: يُنبَّه عليه مرّة، ثم يُحترَم ──
     🆕 b288 · وحيث يُرى سؤالٌ واحد فالتنبيهُ عنه وحده: يُقال والسؤالُ أمام صاحبه، لا أرقاماً يبحث عنها. */
  const $ = id => document.getElementById(id);
  let warned = false;
  const edge   = () => !solo || at === qs.length - 1;          // آخرُ سؤالٍ في الصفحة: ما بعده صفحةٌ أو تسليم
  const blanks = () => (solo ? [qs[at]] : qs).filter(blankQ);

  /* والتنبيهُ لا يتجمّد بعد ظهوره: كلُّ إجابةٍ تُعيد حسابه، فيضيق
     بما بقي فارغاً ويزول هو ونصُّ الزرّ معاً إذا لم يبقَ شيء.
     ⚠️ زرٌّ يقول «متابعةٌ دون إجابة» وقد أجاب الطالب يكذّب عليه —
     ووعدُ الشاشة أن تصف الحاضر لا ما مضى. */
  const paintFoot = () => {
    const b = warned ? blanks() : [];
    const html = !b.length ? '' : `<p>${esc(solo ? T.blank1 : T.blanks(b.map(num).join(T.sep)))}</p>`;
    const w = $('warn'), n = $('next'), p = $('prev');
    if(!w || !n || !p) return;
    if(w.innerHTML !== html) w.innerHTML = html;               // لا يُعاد النطقُ بما لم يتغيّر (`role=status`)
    n.textContent = b.length ? (edge() ? LBL_BLANK : T.blank) : (edge() ? LBL_NEXT : T.next);
    p.hidden = !(S.p > 0 || (solo && at > 0));
  };
  const syncWarn = () => { if(warned) paintFoot(); };
  /* ♿ المختارُ يُقال كما يُرى: الصنف `sel` لونٌ لا يسمعه قارئُ الشاشة */
  const syncAria = () => app.querySelectorAll('.opt[data-o],.opt[data-j]').forEach(b =>
    b.setAttribute('aria-pressed', String(b.classList.contains('sel'))));
  syncAria();

  /* ── الانتقالُ بين أسئلة الصفحة — إظهارٌ لا رسم (رأسُ القسم) ── */
  const show = i => {
    at = i; warned = false;
    app.querySelectorAll('.qcard').forEach((c, k) => { c.hidden = k !== at; });
    if(sq.length){ S.arm = isSq(qs[at]) ? qs[at].id : null; rewrap(); }
    const h = hud();
    $('qcount').innerHTML = h.label;
    $('qpart')?.style.setProperty('--p', h.part);
    paintFoot(); settle();
  };
  /* السؤالُ الظاهر من أوّله، والتركيزُ عليه: من يتنقّل بالمفاتيح أو يسمع الشاشة يجده حيث وقف، لا على زرٍّ زال */
  const settle = () => {
    $('qzQs').scrollTop = 0;
    if(!root.querySelector('.split-a.open')) app.querySelector('.qcard:not([hidden])')?.focus({ preventScroll: true });
    scrollTop();
  };

  /* ♿ والأسهمُ تتنقّل بين خيارات السؤال. على جذر الصفحة لا على `#app`: `#app` باقٍ بين الصفحات، ومستمعٌ يُضاف إليه يتكاثر. */
  root.addEventListener('keydown', e => {
    const d = { ArrowDown: 1, ArrowUp: -1, ArrowRight: EN ? 1 : -1, ArrowLeft: EN ? -1 : 1 }[e.key];
    const o = d && e.target.closest?.('.opts .opt'); if(!o) return;
    const all = [...o.parentElement.querySelectorAll('.opt')], to = all[all.indexOf(o) + d];
    e.preventDefault(); to?.focus();
  });

  /* 🆕 b266 · والصفحةُ تُكتب مع تقليبها (`saveNow`): العودةُ تفتح حيث وقف الطالب لا حيث أجاب آخرَ مرّة */
  $('prev').onclick = () => {
    if(solo && at > 0){ show(at - 1); return; }
    if(S.p === 0) return;
    leavePage(); S.p--; enter = 'last'; saveNow(); renderPage();
  };

  $('next').onclick = () => {
    if(edge()) leavePage();
    const b = blanks();
    if(b.length && !warned){
      warned = true; paintFoot();
      if(!solo) $('q' + b[0].id)?.scrollIntoView({ behavior:'smooth', block:'start' });
      return;
    }
    if(!edge()){ show(at + 1); return; }
    if(last) finish(false); else { S.p++; saveNow(); renderPage(); }
  };

  /* 🆕 b324 · السؤالُ الشفهيّ (435): المسجِّلُ في موضعه من البطاقة (`.spk` · render_q.js) — والإجابةُ ما اعتُمد.
     🔑 و`rec` معرّفُ التسجيل يُرسل مع الإجابة، و`recPath` ليُسمع المعتمَدُ بعد استئناف المسودّة. وتغييرُه يمرّ بما يمرّ به
        كلُّ تبديل (`onAns`): التنبيهُ والقراءةُ والمسودّة — من فرعٍ لا يُطلقه نقرٌ ولا كتابة. */
  qs.filter(q => q.kind === 'speaking').forEach(q => {
    const host = app.querySelector(`.qcard[data-q="${q.id}"] .spk`), a = A.get(q.id);
    if(!host || !a) return;
    mountAnswer(host, {
      qid: q.id, t: spkT(EN, S.prof?.gram_gender), num: EN ? String : AR, maxSec: 180, privacyUrl: '/privacy.html', toast,
      saved: a.rec !== null ? { id: a.rec, path: a.recPath } : null,
      api: { start: api.startRecording, upload: api.uploadRecording, url: api.recordingUrl },
      onStart: () => credit(q.id),
      onChange: onAns(r => { credit(q.id); if(a.rec !== null) a.chg++; a.rec = r.id; a.recPath = r.path; })
    });
  });

  paintFoot(); settle();
}

/* ═══════════ ⑤ التسليم ═══════════ */

async function finish(auto){
  clearInterval(S.tick); leavePage();
  drafting = false; clearTimeout(keepT);   // 🆕 b266 · ما بعد التسليم لا يُكتب مسودّةً مفتوحة فوق التسليم المحفوظ
  app.onclick = null; app.oninput = null;
  /* ⚠️ نصٌّ لا شبح — والفرقُ مقصود (b68): الشبحُ يقول «المحتوى قادم»،
     وهنا لا يُنتظر محتوى بل **حكم**. والطالبُ الذي سلّم للتوّ يسأل
     «ماذا يجري الآن؟» لا «أين سيقع النصّ؟» — فـ«جارٍ التصحيح» جوابٌ،
     وقضبانٌ رماديةٌ تمحوه. ⇒ الشبح للتحميل، والنصُّ للمعالجة. */
  app.innerHTML = waitHTML(auto && !PL ? PT().auto : PT().marking); bar.innerHTML = "";

    const payload = S.ans.map(a =>
      (a.kind==='mcq' || a.kind==='sentence')                          // 🆕 b241 · الجملةُ خيارٌ كالاختيار
                     ? { q:a.q, o:a.o,   sec:a.sec, chg:a.chg }
    : a.kind==='judge' ? { q:a.q, j:a.j, o:a.o, sec:a.sec, chg:a.chg }   // 🆕 b242 · الحكمُ والدليل
    : a.kind==='ordering' ? { q:a.q, seq:a.seq, sec:a.sec, chg:a.chg }   // 🆕 b243 · الترتيبُ معرّفاتٍ بترتيبه
    : a.kind==='msq' ? { q:a.q, os:a.os, sec:a.sec, chg:a.chg }
    : a.kind==='gap' ? { q:a.q, txt:a.txt.map(v=>v.trim()), sec:a.sec, chg:a.chg }
    : (a.kind==='matching' || a.kind==='cloze')
                     ? { q:a.q, pairs:a.pairs, sec:a.sec, chg:a.chg }
    /* 🆕 b324 · الشفهيُّ معرّفُ تسجيله المعتمَد (435): `submit_attempt` تتحقّق أنّه لصاحبه ولسؤاله وأنّه رُفع، وإلّا فلا إجابة */
    : a.kind==='speaking' ? { q:a.q, rec:a.rec, sec:a.sec }
    :                  { q:a.q, essay:a.essay, sec:a.sec });

  /* 🔒 في الجلسة: لا مراجعة ولا درجة — المحطّة التالية تُركَّب مكانها.
     ومحطّةٌ تعرض «١٤/١٨» تُخبر الطالب أين وُجِّه. */
  if(PL){
    const T = PT(), EN = !!PL.en;
    const { data, error } = await api.placementSubmit(
      PL.session, payload, Math.round((Date.now()-S.t0)/1000));

    /* 🆕 b246 · نقرتان أرسلتا المحطّةَ نفسَها (213 يردّ الثانية `stale`) ⇒ الجارية من الخادم، بلا شاشة خطأ */
    if(data?.stale){
      const r = await api.placementStart(PL.subject?.tool);
      if(r.data?.ok && r.data.quiz){ PL.stage = r.data.stage || PL.stage; PL.retry = false; mountStation(r.data.quiz); return; }
    }
    if(!error && data?.stage === 'paused'){ showPlacementPaused(PL.subject); return; }   // 🆕 b246 · أخطأ التمهيدَ مرّتين

    if(error || !data?.ok){
      app.innerHTML = `<div class="err"><b>${esc(T.failed)}</b>${
        esc(plainErr(error?.message || data?.error || ''))}</div>`; return; }

    if(!data.done){
      /* 🆕 b246 · الجلسةُ التكيّفيّة: التمهيدُ يُعاد مرّةً بقوله، ثمّ يبدأ الاختبار — وIELTS بلا مرحلةٍ كما كان */
      if(PL.stage === 'practice' && data.stage === 'stations') toast(T.started);
      if(data.stage){ PL.stage = data.stage; PL.retry = !!data.retry; }
      mountStation(data.quiz); return;
    }

    /* ⚠️ `PL` تُصفَّر هنا، فما بعدها يُبنى من `T` و`EN` المحفوظتين أعلاه —
       و`PT()` بعد التصفير تردّ العربية. والاتجاهُ يبقى حتى يُغادر
       الطالبُ الشاشة فعلاً: هذه آخرُ صفحةٍ من الورقة، لا أوّلُ صفحةٍ
       من المنصّة. */
    const n = data.stations || 0, sub = PL.subject;
    PL = null;
    /* 🆕 b332 · **والنتيجةُ توصيةٌ حيث يُفتح الاختيار** (ق٤): الموصى به محفوظٌ قبل هذه الشاشة (`placement_submit` كما هي) — فمن
          أغلقها وجد مستواه — و«اختيار مستوى آخر» يفتح «مستواك الآن» والموصى به موسوم. و`door` من التمهيد (`startPlacement`).
       🔑 **و«البدء من هذا المستوى» يدخل المادّة لا الرئيسة:** الزرُّ يعِد بالبدء، فيبلغ الدروسَ (`reenterSubject` · بعد البوّابات الباقية).
       📌 والمكتبةُ (والتكيّفيّةُ كلُّها) على حالها: لا اختيارَ فيها بعد، والمستوى المبدئيُّ سطرُه كما هو. */
    const choice = !!sub?.door?.choice && !data.provisional;
    /* 🆕 b246 · والترويسةُ تُعاد بلا سطرها الثاني — كان سطرُ آخر صفحةٍ («أسئلة نصّ واحد…») يبقى فوق النتيجة (قِيس في المختبر) */
    head(T.title(sub?.name || ''), '');
    /* 🆕 b246 · والمستوى المبدئيّ (213 · ق١٠ ④): اسمُه يقول إنّه بداية، وسطرُه يقول معناها — لا «حُدِّد بعد ٣ أقسام» وحده.
       و`<bdi>` لأنّ «R12 · A2» لاتينيٌّ في سطرٍ عربيّ: نقطتُه الوسطى تنقلب بلا عزل. */
    app.innerHTML = `
      <div class="card" style="text-align:center;padding:34px;max-width:520px;margin:0 auto">
        <div class="rev-q">${data.provisional
          ? `${esc(T.levelP)} <bdi>${esc(data.level || '')}</bdi>`
          : choice ? `${esc(T.rec)} <bdi>${esc(data.level || '')}</bdi>`
          : esc(T.level(data.level || ''))}</div>
        <div class="line" style="margin-top:10px">${data.provisional ? esc(T.levelPS) : EN
          ? `Set after ${n} section${n === 1 ? '' : 's'}. Your lessons now match your level.`
          : `حُدِّد بعد ${عدد(n,'قسم','قسمين','أقسام','قسماً')}. ودروسك صارت على مقاسك.`}</div>
        <div class="nav" style="margin-top:22px${choice ? ';justify-content:center;flex-wrap:wrap' : ''}">
          <button class="btn primary" id="plgo">${esc(choice ? T.here : T.go)}</button>${
          choice ? `<button class="btn" id="plother">${esc(T.other)}</button>` : ''}</div>
      </div>`;
    document.getElementById("plgo").onclick = choice
      ? () => { paperDir(false); reenterSubject(sub.id); }
      : () => { paperDir(false); loadList(); };
    if(choice) document.getElementById("plother").onclick = () => {
      paperDir(false); showLevelChoice(sub, { back: () => reenterSubject(sub.id) }); };
    return;
  }

  /* 🆕 b265 · والمدّةُ تثبت هنا: ما تأخذه إعادةُ الإرسال ليس من وقت الحلّ، ولا يدخل `attempts.duration_sec`.
     🆕 b266 · والتسليمُ الآليّ لا يزيد على ميزانيّته: محاولةٌ انتهى وقتُها وصاحبُها غائب تُسلَّم حين يعود — بعد ساعةٍ أو
        بعد أيّام — ومدّةُ حلّها ما أُتيح لها لا ما غابه. */
  const secs = Math.round((Date.now()-S.t0)/1000);
  const job = { key: S.key, quiz: S.quiz.id, payload, secs: auto ? Math.min(secs, S.total) : secs, auto };
  /* 🆕 b266 · **ويُكتب قبل أن يُرسَل** (③-ب): الحمولةُ والأسئلةُ التي قُدّمت — فإن أُغلقت الصفحةُ والنداءُ في الطريق،
     أو والبطاقةُ قائمة، أُرسل بمفتاحه عند فتح الاختبار من جديد. وبه يصدق «إجاباتك محفوظة» بعد إغلاق الصفحة أيضاً. */
  writeDraft({ state: 'sending', job, served: S.quiz });
  send(job);
}

/* ═══════════ ⑤-ب التسليمُ الذي لا يضيع — b265 (385 · 386) ═══════════

   كان التسليمُ نداءً واحداً، وخطؤه شاشةً بلا مخرج: «تعذّر التسليم» ولا زرّ — والإجاباتُ في ذاكرة الصفحة وحدها.
   وقِيس قبله (٢٩ نوفمبر) أنّ التسليم خفيفٌ في القاعدة (٩–١٦ م.ث)، **فالخطرُ عطلُ الطريق لا الحِمل**: شبكةُ جوّالٍ
   تنقطع لحظةَ الإرسال.

   🔑 **والإعادةُ آمنةٌ بالمفتاح وحده** (`S.key` · 386): نداءٌ انقطع لا يُعرف أوصل قبل انقطاعه أم لا. فإن كان قد
      وصل وسُجّل ردّت القاعدةُ على الإعادة بنتيجته هو — لا محاولةَ ثانية، ولا قفزةَ في صيغ الخانات (بذرةُ `get_quiz`
      فيها عددُ المحاولات المسجَّلة).
   🔑 **ثلاثُ إعاداتٍ ثمّ الزرّ:** الانقطاعُ العابر يُصلح نفسَه في ثوانٍ فلا يُسأل عنه الطالب، وما طال يُعرض عليه
      ولا يُترك يدور. والعشوائيّةُ في التباعد لئلّا يعود صفٌّ كاملٌ في لحظةٍ واحدة بعد انقطاعٍ عمّهم.
   🔑 **ويُعاد ما لم يصل، لا ما رُفض:** بلا ردٍّ أو خطأُ خادمٍ ⇒ إعادة. ورفضٌ من القاعدة (الاختبارُ غيرُ متاح، الجلسةُ
      انتهت) ⇒ تُعرض رسالتُها فوراً — والزرُّ معها، فما كان شاشةً بلا مخرج صار له مخرج.
   ⚠️ **ومن غادر الشاشةَ والنداءُ في الطريق لا يُعاد عنه ولا تُفرض عليه النتيجة** (`mine`) — الإعادةُ الآليّةُ تقف
      والشاشةُ التي ذهب إليها لا تُمسّ. 🆕 b266 · **وتسليمُه لا يُترك:** باقٍ على الجهاز، ويُرسَل حين يفتح الاختبار.
   🆕 b266 · **و«إجاباتك محفوظة» صادقةٌ بعد إغلاق الصفحة أيضاً:** التسليمُ يُكتب على الجهاز قبل أن يُرسَل، ويُمحى حين
      يصل (المسودّة · ③-ب). **والرفضُ يُبقيه** — جلسةٌ انتهت تُصلحها عودةُ الدخول، والتسليمُ ينتظرها — فصار لبطاقة
      الرفض زرٌّ ثانٍ «بداية جديدة»: لولاه لَحُبس الاختبارُ على هذا الجهاز ما دام الرفضُ قائماً (كلُّ فتحٍ له يعيد
      الإرسالَ فيُرفض). وبطاقةُ ما لم يصل بلا هذا الزرّ: لا رفضَ فيها يُحبَس عليه، وزرٌّ يمحو ما حُفظ بجوار
      «إعادة الإرسال» خطرٌ بلا حاجة.

   `function` لا `const` لما يُنادى من أعلى الملفّ (`startQuiz` ⇐ `newKey`): الوحدةُ في دورة استيرادٍ مع student.js. */
const SEND_WAITS = [2000, 5000, 10000];   // م.ث قبل كلّ إعادةٍ آليّة — وبعد الثالثة البطاقة
const SEND_LIMIT = 20000;                 // مهلةُ النداء الواحد — ومهلةُ الجملة في القاعدة ثمانٍ

function newKey(){
  if(crypto.randomUUID) return crypto.randomUUID();
  /* متصفّحٌ أقدم من `randomUUID` (Safari دون ١٥٫٤): UUID v4 من `getRandomValues` نفسِها */
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40; b[8] = (b[8] & 0x3f) | 0x80;
  const h = [...b].map(x => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0,8)}-${h.slice(8,12)}-${h.slice(12,16)}-${h.slice(16,20)}-${h.slice(20)}`;
}

/* بلا حالةِ ردٍّ (انقطاعٌ أو مهلة) أو خطأُ خادمٍ عابر ⇒ يُعاد. وما عداه حكمٌ من القاعدة لا يتغيّر بالإعادة. */
function worthRetry(r){ return !r.status || r.status === 408 || r.status === 429 || r.status >= 500; }

async function sendOnce(job){
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), SEND_LIMIT);
  try      { return await api.submitAttemptOnce(job.key, job.quiz, job.payload, job.secs, job.auto, ctl.signal); }
  catch(e) { return { data: null, error: { message: String(e?.message || e) }, status: 0 }; }
  finally  { clearTimeout(t); }
}

let sendRun = 0;   // 🆕 b266 · دورةُ الإرسال الجارية — من غادر والنداءُ في الطريق ثمّ فتح الاختبارَ بدأ دورةً ثانيةً بالمفتاح نفسِه

async function send(job){
  /* لي الشاشةُ ما دامت المحاولةُ هي الجارية وسطرُ الإرسال قائماً — وإلّا فقد غادر الطالب.
     🆕 b266 · وما دامت دورتي هي الأخيرة: دورتان بمفتاحٍ واحد لا تتنازعان الشاشة. */
  const run = ++sendRun;
  const mine = () => run === sendRun && S.key === job.key && !!document.getElementById('q-send');
  app.innerHTML = waitHTML(job.auto ? PT().auto : PT().marking, 'q-send');
  for(let i = 0; ; i++){
    const r = await sendOnce(job);
    /* 🆕 b266 · وصل وسُجّل ⇒ لا يبقى على الجهاز ما يُرسَل — بقي الطالبُ على الشاشة أم غادرها */
    if(!r.error) dropDraft(job.quiz, job.key);
    if(!mine()) return;
    if(!r.error){ S.result = { ...r.data, auto: job.auto, secs: job.secs }; renderResult(); return; }
    if(!worthRetry(r)){ unsent(job, r.error.message || ''); return; }
    if(i >= SEND_WAITS.length){ unsent(job, null); return; }
    await new Promise(ok => setTimeout(ok, SEND_WAITS[i] + Math.random() * 1000));
    if(!mine()) return;
  }
}

/* `refusal` نصُّ رفض القاعدة، و`null` لما لم يصل أصلاً. والبطاقةُ من عائلة «في الطريق» (`.pend-hero`) كالتسكين
   الموقوف: شيءٌ ينتظر، لا حكمٌ على الطالب. */
function unsent(job, refusal){
  const T = PT();
  head(quizName(S.quiz.title, pageEN()), '');
  app.innerHTML = noteHTML({ id: 'q-unsent', title: refusal === null ? T.unsent : T.refused, name: noteName(), lines: [refusal, T.kept],
    buttons: `${refusal !== null ? `<button type="button" class="qz-quiet" id="fresh">${esc(T.fresh)}</button>` : ''}
      <button type="button" class="qz-btn" id="resend">${esc(T.resend)}</button>` });
  const again = () => {
    removeEventListener('online', again);
    if(S.key === job.key && document.getElementById('q-unsent')) send(job);
  };
  document.getElementById('resend').onclick = again;
  /* 🆕 b266 · مخرجُ الرفض — وحجّتُه في رأس هذا القسم. يمحو التسليمَ المحفوظ ويبدأ محاولةً بمفتاحٍ جديد. */
  const fresh = document.getElementById('fresh');
  if(fresh) fresh.onclick = () => { dropDraft(job.quiz, job.key); startQuiz({ id: job.quiz, item_id: S.itemId }); };
  /* عاد الاتصالُ والبطاقةُ قائمة ⇒ يُرسَل بلا نقرة. وللرفض لا: عودةُ الاتصال لا تغيّر حكماً. */
  if(refusal === null) addEventListener('online', again);
}

/* ═══════════ ⑥ النتيجة والتشخيص ═══════════ */

/* 🆕 b288 · **الصفحةُ بالتصميم المعتمد:** شريطُ الدرجة، ثمّ ما يحتاج مراجعةً مفتوحاً بسببه، ثمّ ما أُصيب مطويّاً بسؤاله.
   🔓 وسقط سطرُ الحكم («إتقان ممتاز …» · `verdict`) ووسمُ «صحيحة/خاطئة» على كلّ بطاقة ورقمُ السؤال: الدرجةُ تقول الأوّل، والقسمُ الذي
      فيه البطاقةُ يقول الثاني، والرقمُ لا يُكتب إلّا حيث يُشار إليه («تكرّر لديك في السؤالين ٢ و٥»).
   🔑 **ولسانان بحدٍّ واحد** (قرارُ ٢٢ نوفمبر ثمّ ٩ ديسمبر): ما فوق المراجعة خبرٌ عن المحاولة بلسان المادّة، والمراجعةُ تشخيصٌ يُقرأ
      ليُفهَم فتبقى عربيّةً يميناً. و`#app` يبقى يميناً (`nav()` ردّته)، والرأسُ وحده في صندوقٍ إنجليزيّ. */
const RT = {
  ar: { title: 'نتيجتك', again: 'إعادة الاختبار', time: s => `زمن الحل ${s}`, autoT: 'سُلّم تلقائياً', autoS: 'انتهى الوقت قبل إنهائك للاختبار.',
        shelf: 'العودة إلى الرفوف', lesson: 'العودة إلى الدرس', list: 'العودة إلى الدروس', subjects: 'العودة إلى المواد',
        doneL: 'أتممت هذا الدرس', doneB: 'أتممت هذا الكتاب', open: s => `فُتح لك الآن: ${s}`, sep: '، ',
        sent: 'وصلت إجاباتك', hidden: 'ولا تُعرض نتيجة هذا الاختبار هنا.' },
  en: { title: 'Your result', again: 'Retake quiz', time: s => `Time ${s}`, autoT: 'Submitted automatically', autoS: 'Time ran out before you finished the quiz.',
        shelf: 'Back to shelves', lesson: 'Back to lesson', list: 'Back to lessons', subjects: 'Back to subjects',
        doneL: 'You finished this lesson', doneB: 'You finished this book', open: s => `Now open: ${s}`, sep: ', ',
        sent: 'Your answers have been received', hidden: 'This quiz does not show its result here.' }
};

function renderResult(){
  const r = S.result, en = pageEN(), T = en ? RT.en : RT.ar;
  nav('subjects');
  head(T.title, quizName(S.quiz.title, en));

  /* الحرف يُشتقّ هنا أيضاً — فما يقرؤه الطالب في المراجعة
     هو ما رآه في السؤال بالضبط */
  const opt = id => {
    for(const q of S.quiz.questions){
      const j = (q.options||[]).findIndex(o => o.id === id);
      if(j >= 0) return { ...q.options[j], _l: optLabel(q.options[j], j) };
    }
    return null;
  };

  /* بنودُ المزاوجة — نصُّها عند السؤال المعروض لا في المراجعة:
     المراجعة تحمل ما أسنده الطالب والمفتاح، والنصُّ يُقرأ من S.quiz
     فيرى الطالب البند كما رآه لحظة الإجابة. */
  const prompts = qid =>
    (S.quiz.questions.find(z => z.id === qid)?.options) || [];

  /* حكمٌ على كل خيار — لا على السؤال. فيرى الطالب حدّ المفهوم كاملاً:
     ما أدخله وليس منه، وما أخرجه وهو منه. */
  const jrows = x => {
    const seen = new Set();                                   // 🆕 نصٌّ مرّةً واحدة
    return (x.judgments||[]).map(j=>{
    const o = opt(j.o); if(!o) return '';
    const hit  = (j.key === j.picked);
    const cls  = hit ? (j.key ? 'hit' : 'dim') : 'err';
    const mark = j.key ? (j.picked ? '✔ صحيحة، اخترتها' : '✗ صحيحة، أغفلتها')
                       : (j.picked ? '✗ خاطئة، اخترتها' : '✔ خاطئة، تجنّبتها');
    const txt  = j.note || (j.dx_name ? j.dx_name + (j.remedy?' — '+j.remedy:'') : '');
    const show = !hit && txt && !seen.has(txt);                // 🆕
    if(show) seen.add(txt);                                    // 🆕
    return `<div class="jd ${cls}">
      <span class="key">${esc(o._l)}</span>
      <div style="flex:1">
        <span dir="${dirOf(o.body)}" style="display:block">${fmt(o.body)}</span>
        <span class="jd-m">${mark}</span>
        ${show ? `<span class="jd-dx">${fmt(txt)}</span>` : ''}
      </div></div>`;
  }).join("");
  };

  const countJ = (x, key, picked) =>
    (x.judgments||[]).filter(j => j.key===key && j.picked===picked).length;

  /* تشخيص الإغفال من النمط لا من وسمٍ يكتبه المؤلّف.
     ثلاث حالات تصف ما فعله الطالب — لا ما دار في ذهنه. */
  const patternOf = (wide, narr, keys) =>
      (wide && narr) ? { t:'الحدّ مضطرب من طرفيه',
        s:`أدخلت ${AR(wide)} مما ليس منه، وأغفلت ${AR(narr)} مما هو منه.` }
    : wide           ? { t:'توسيع للمفهوم',
        s:`عرفت المجموعة كلها ثم زدت عليها ${AR(wide)}. والسؤال عن كل خيار وحده: أينتمي حقاً؟` }
    : (narr >= keys) ? { t:'الحدّ لم يتّضح بعد',
        s:'لا صواب من هذه المجموعة — وتُعاد قراءة الشرح قبل الإعادة.' }
    :                  { t:'توقُّف قبل الإكمال',
        s:`لا خطأ في حكم واحد، لكن بقي ${AR(narr)} من المجموعة. والتعليمة تطلب كلّ ما ينطبق — فتُكمَل الخيارات كلها قبل الانتقال.` };

  /* ⚠️ والمراجعةُ قد لا تصل: اختبارٌ إعدادُه «لا تُعرض النتيجة» (`reveal = never`) تردّ القاعدةُ عنه رقمَ المحاولة وحده —
     وكانت الصفحةُ تسقط عنده بيضاء (`r.review` غائبة). */
  /* 🆕 b324 · والشفهيُّ كالمقاليّ: لا يُصحَّح آليّاً، فمكانُه «بانتظار تصحيح معلمك» لا «للمراجعة» (435) */
  const byTeacher = x => x.kind === 'essay' || x.kind === 'speaking';
  const auto = (r.review || []).filter(x => !byTeacher(x));
  const pair = (mine, right) => `<div class="qz-pair"><div class="mine">إجابتك: <b><bdi>${mine || 'بلا إجابة'}</bdi></b></div>${
    right === null ? '' : `<div class="true">الصحيحة: <b><bdi>${right || '—'}</bdi></b></div>`}</div>`;
  const card = (x, n) => {
    const c = opt(x.chosen), k = opt(x.correct);
    const msq = x.kind==='msq';
    const wide = msq ? countJ(x,false,true) : 0;                    // أدخل ما ليس منه
    const narr = msq ? countJ(x,true,false) : 0;                    // أخرج ما هو منه
    const keys = msq ? narr + countJ(x,true,true) : 0;              // حجم المجموعة
    const pat  = (msq && !x.is_correct) ? patternOf(wide, narr, keys) : null;

        const answer = msq
      ? `<div class="jds">${jrows(x)}</div>
         ${pat?`<div class="line"><b>${pat.t}</b> — ${pat.s}</div>`:''}`
      : x.kind==='matching'
      ? `<div class="jds">${prompts(x.q).map((p,j) => {
            const g  = String((x.given  || [])[j] || '').trim();
            const kk = String((x.accept || [])[j] || '').trim();
            const hit = !!g && g === kk;
            return `<div class="jd ${hit?'hit':'err'}">
              <div style="flex:1">
                <span dir="${dirOf(p.body)}" style="display:block">${fmt(p.body)}</span>
                <span class="jd-m">${g ? (hit ? '✔ ' + esc(g) : '✗ ' + esc(g))
                                       : 'بلا إجابة'}</span>
                ${hit ? '' : `<span class="jd-dx">الصواب: ${fmt(kk || '—')}</span>`}
              </div></div>`;
          }).join("")}</div>`
      /* 🆕 114 · إكمال من قائمة — صفٌّ لكلّ فراغٍ برقمه، يقابل ترقيمَ
         الفراغات في نصّ السؤال أعلاه. ولا سطرَ بندٍ كالمزاوجة: البندُ
         هنا **موضعٌ في الجملة** والجملةُ مقروءةٌ فوقه، فتكرارُها لكلّ
         فراغٍ يُغرق الصفحة بما قُرئ. */
      : x.kind==='cloze'
      ? `<div class="jds">${(x.accept || []).map((kk, j) => {
            const g  = String((x.given || [])[j] || '').trim();
            const k2 = String(kk || '').trim();
            const hit = !!g && g === k2;
            return `<div class="jd ${hit?'hit':'err'}">
              <span class="key">${AR(j+1)}</span>
              <div style="flex:1">
                <span class="jd-m">${g ? (hit ? '✔ ' + esc(g) : '✗ ' + esc(g))
                                       : 'بلا إجابة'}</span>
                ${hit ? '' : `<span class="jd-dx">الصواب: ${fmt(k2 || '—')}</span>`}
              </div></div>`;
          }).join("")}</div>`
      /* 🆕 b241 · اختيارُ الجملة (208) — الجملتان بنصّهما بلا حرف: الجملةُ تُعرف بنصّها.
         والصوابُ من موضعيه (`correct` لجملةٍ واحدة · `correct_ids` لأكثر)، و«الصحيحة» تتّسع لجملتين. */
      /* 🆕 b242 · حكمٌ ودليلُه (209) — الحكمُ والدليلُ كلٌّ بحكمه، ثمّ الدرجةُ من مقامها (٢ أو ١). والمفتاحُ بعد التسليم
         كلُّه (`accept`): **ما يدعمه النصّ** أحكاماً بجملها — فيرى الطالبُ أنّ غيرَ حكمه قد يُقبل بدليله (لا «رأيَ صحيحٌ سرّيّ»). */
      : x.kind==='judge'
      ? (() => {
          const q   = S.quiz.questions.find(z => z.id === x.q) || {};
          const byK = k => (q.options || []).find(o => o.k === k);
          const g = x.given || {}, acc = x.accept || {}, map = acc.map || {};
          const jo = opt(g.j), so = opt(g.o);
          const keyed = !!(jo && map[jo.k]);
          const sup   = keyed && !!so && (map[jo.k] || []).includes(so.k);
          const max   = acc.mode === 'two' ? 2 : 1;
          return `<div class="line">حكمك: <b>${jo ? fmt(jo._l + ') ' + jo.body) : 'بلا إجابة'}</b>${
              jo ? ` <span class="jd-m">${keyed ? '✔' : '✗'}</span>` : ''}</div>
            <div class="line">دليلك: ${so ? `<b class="snt-q"><bdi>${fmt(so.body)}</bdi></b>${
              keyed ? ` <span class="jd-m">${sup ? '✔' : '✗'}</span>` : ''}` : '<b>بلا إجابة</b>'}</div>
            <div class="line">الدرجة: <b>${AR(g.score ?? 0)} من ${AR(max)}</b></div>
            ${x.is_correct ? '' : `<div class="line" style="margin-top:8px">ما يدعمه النص:</div>
              ${Object.entries(map).map(([jk, ss]) => `<div class="line">${fmt(byK(jk)?.body || '')} — ${
                (ss || []).map(sk => `<b class="snt-q"><bdi>${fmt(byK(sk)?.body || '')}</bdi></b>`).join(' · ')}</div>`).join('')}`}`;
        })()
      /* 🆕 b243 · الترتيب (210) — ترتيبُ الطالب مرقّماً، وعلى كلّ بندٍ بعد الأوّل حكمُ رابطه: ✔ إن جاء بعد ما يسبقه
         في الصواب مباشرة. ثمّ الدرجةُ بالروابط — وهي ما صُحِّح به، فيُقال كيف — والترتيبُ الصحيح إن لم يكتمل.
         ولا تشخيص: الخطأُ في الموضع لا في البند (210 ④)، فيُقال ما فعله الطالب كالمزاوجة. */
      : x.kind==='ordering'
      ? (() => {
          const key = x.accept || [], g = x.given || [];
          const link = i => i > 0 && key.indexOf(g[i]) >= 0 && key.indexOf(g[i]) === key.indexOf(g[i-1]) + 1;
          const hits = g.filter((_, i) => link(i)).length;
          const short = key.every(id => String(opt(id)?.body || '').length <= 24)
            ? ` data-l="s" dir="${dirOf(key.map(id => opt(id)?.body || '').join(' '))}"` : '';   // كلماتٌ: صفٌّ يُقرأ جملةً كما رُتّبت، من جهة لغته
          const row = (id, i, cls) => {
            const o = opt(id);
            return `<div class="jd${cls ? ' ' + cls : ''}">
              <span class="key">${AR(i+1)}</span>
              <div><span dir="${dirOf(o?.body || '')}">${fmt(o?.body || '')}</span></div>
              ${cls ? `<span class="jd-m">${cls === 'hit' ? '✔' : '✗'}</span>` : ''}</div>`;
          };
          return `<div class="line">ترتيبك:</div>
            ${g.length ? `<div class="jds ord-r"${short}>${g.map((id, i) => row(id, i, i ? (link(i) ? 'hit' : 'err') : '')).join('')}</div>`
                       : '<div class="line"><b>بلا إجابة</b></div>'}
            <div class="line">الدرجة: <b>${AR(hits)} من ${AR(Math.max(0, key.length - 1))}</b> — درجة لكل بند جاء بعد ما يسبقه في الترتيب الصحيح</div>
            ${x.is_correct ? '' : `<div class="line" style="margin-top:8px">الترتيب الصحيح:</div>
              <div class="jds ord-r"${short}>${key.map((id, i) => row(id, i, '')).join('')}</div>`}`;
        })()
      : x.kind==='sentence'
      ? (() => {
          const ks = (x.correct_ids?.length ? x.correct_ids : [x.correct]).map(opt).filter(Boolean);
          return pair(c && fmt(c.body), x.is_correct ? null : ks.map(k => fmt(k.body)).join('</bdi></b> · <b><bdi>'));
        })()
      : x.kind==='gap'
      ? pair(esc(joinList((x.given||[]).filter(v=>v.trim()), '  ·  ')),
             x.is_correct ? null : fmt(joinList((x.accept||[]).map(s=>s.join(' / ')), '  ·  ')))
      : pair(c && fmt(c.body), x.is_correct ? null : k && fmt(k.body));
    /* 🆕 b288 · السببُ أوّلاً ثمّ الإجابتان: «لماذا» هو ما جاء الطالبُ يقرؤه، و«أيُّها» تحته. والشرحُ نثرٌ عربيّ، وملاحظةُ التشخيص
       (`note`) خطوتُه التالية تحت خطٍّ — وكلٌّ يُكتب إن وُجد. */
    const q = bodyRead(x.body), hint = !msq && (x.note || x.remedy);
    if(x.is_correct) return `<details class="qz-right"><summary><span dir="auto">${q}</span></summary><div class="qz-rb">${answer}</div></details>`;
    return `<article class="qz-wrong">
      <h3 class="qz-rq">${n ? `<span class="qz-n">${AR(n)}</span>` : ''}<span dir="auto">${q}</span></h3>
      ${x.explanation || hint ? `<div class="qz-why">${x.explanation ? `<div dir="auto">${fmt(x.explanation)}</div>` : ''}${
        hint ? `<div class="qz-do" dir="auto">${fmt(hint)}</div>` : ''}</div>` : ''}
      ${answer}
      ${x.remedial ? `<a class="qz-quiet" href="${esc(x.remedial.url||'#')}" target="_blank" rel="noopener">${ICONS[x.remedial.kind]||''} <bdi>${esc(x.remedial.title)}</bdi></a>` : ''}
    </article>`;
  };

     /* ما تكرّر — يُجمع على النصّ لا على الكود، لأن النصّ هو ما يقرؤه الطالب.
     ويُوصف الوقوع ولا يُضاف إلى الطالب: «تكرّر لديك» لا «نمطك».
     والأرقام تحمل العدد، فلا يُذكر معها. */
  const recur = (() => {
    const map = new Map();                                  // نصّ → مجموعة أرقام
    auto.forEach((x, i) => {
      const n = i + 1;
      const add = t => { if(!t) return;
        if(!map.has(t)) map.set(t, new Set());
        map.get(t).add(n); };                               // Set ⇒ رقمٌ مرّةً واحدة
      if(!x.is_correct) add(x.note);                        // البند المفرد
      (x.judgments || []).forEach(j => {                    // وخيارات msq
        if(j.picked && !j.key) add(j.note);
      });
    });

    const rows = [...map.entries()]
      .filter(([, s]) => s.size > 1)
      .sort((a, b) => b[1].size - a[1].size)
      .map(([txt, s]) => {
        const ns = [...s].sort((a,b) => a-b).map(AR);
        const lbl = ns.length === 2
          ? `في السؤالين ${ns[0]} و${ns[1]}`
          : `في الأسئلة ${ns.slice(0,-1).join(' و')} و${ns.at(-1)}`;
        return `<div class="rc-row"><div class="rc-where">تكرّر لديك ${lbl}:</div>
                     <div class="rc-note">${fmt(txt)}</div></div>`;
      });

    return rows.length
      ? `<section class="qz-again"><h2 class="qz-h">ما تكرّر معك اليوم</h2>${rows.join("")}</section>`
      : '';
  })();
  /* 🆕 b324 · والشفهيُّ يُسمع تسجيلُه بجوار النموذج — والمقارنةُ هنا أذنٌ بنصّ: يسمع نفسَه ويقرأ ما كان يُنتظر.
     والمشغّلُ بلا مصدرٍ حتى يصل الرابطُ الموقَّع (`spkSrc` بعد الرسم): المخزنُ خاصّ، وحارسُه يعطي الرابطَ صاحبَه ومعلّمَه.
     ⚠️ و`recording` فارغٌ لتسجيلٍ لم يُعتمد أو حُذف بعد أيامه — فـ«بلا إجابة» كالمقاليّ الفارغ. */
  const ess = (r.review || []).filter(byTeacher).map(x=>`
    <article class="qz-essay">
      <h3 class="qz-rq"><span dir="auto">${fmt(x.body)}</span></h3>
      <div class="qz-et"><strong>إجابتك</strong>${x.kind === 'speaking'
        ? (x.recording ? `<audio class="spk-audio" controls preload="metadata" data-rec-path="${esc(x.recording)}"></audio>` : '<div>بلا إجابة</div>')
        : `<div dir="auto">${x.essay ? esc(x.essay).replace(/\n/g,"<br>") : 'بلا إجابة'}</div>`}</div>
      ${x.model ? `<div class="qz-et model"><strong>الإجابة النموذجية للمقارنة</strong><div dir="auto">${fmt(x.model)}</div></div>` : ''}
    </article>`).join("");

  /* 🆕 b237 · وكتابُ المكتبة: «العودة» تقول وِجهتَها — الرفوف (`loadLessons` للمكتبة رفوف) لا عنوانَ الكتاب الذي تغادره،
     وسطرُ الإتمام «الكتاب» لا «الدرس»: الطالبُ لم يرَ في المكتبة درساً. */
  const lib = isLibrary(S.subj);
  /* 🆕 b288 · **و«العودة إلى الدرس» تعود إليه** — كانت تحمل اسمَ الدرس وتفتح قائمةَ الدروس. والدرسُ يُجلب من جديد (`openLessonAt`):
     المحاولةُ قد أتمّته أو فتحت ما بعده. واختبارٌ لم يُفتح من درسه (البحث · المتابعة) لا درسَ يُعاد إليه. */
  const home = lib ? 'shelf' : S.subj && S.lesson?.id && quizInLesson() ? 'lesson' : S.subj ? 'list' : 'subjects';
  const shown = !!r.review;                              // `reveal = never` ⇒ خبرُ الوصول وحده
  const wrong = [], right = [];
  auto.forEach((x, i) => (x.is_correct ? right : wrong).push(card(x, recur ? i + 1 : 0)));
  const num = v => en ? String(v) : AR(v);
  const time = `<div class="qz-time">${esc(T.time(clockText(r.secs || 0, en)))}</div>`;
  app.innerHTML = `<div class="lp qz qz-res">${SKY}
    <div${en ? ' dir="ltr" lang="en"' : ''}>
      <h1 class="sr-only">${esc(T.title)}</h1>
      <div class="qz-bar"><button type="button" class="lp-back" id="back">${BACK}<span>${esc(T[home])}</span></button>
        <button type="button" class="qz-quiet" id="again">${esc(T.again)}</button></div>
      ${r.auto ? `<p class="qz-auto"><b>${esc(T.autoT)}.</b> ${esc(T.autoS)}</p>` : ''}
      <div class="qz-score">
        <img class="qz-3d" src="/img/kind/quiz.webp" alt="" width="76" height="76" draggable="false">
        <div class="qz-fig">${shown && r.total > 0 ? `<div class="qz-num">${num(r.score)} / ${num(r.total)}</div>${time}`
          : `<div class="qz-sent">${esc(T.sent)}</div>${shown ? time : `<div class="qz-time">${esc(T.hidden)}</div>`}`}</div>
        ${r.lesson_done || (r.unlocked || []).length ? `<div class="qz-news">${
          r.lesson_done ? `<p>${esc(lib ? T.doneB : T.doneL)}</p>` : ''}${
          (r.unlocked || []).length ? `<p>${T.open(`<bdi>${esc(r.unlocked.join(T.sep))}</bdi>`)}</p>` : ''}</div>` : ''}
        ${lib && starsHere() ? '<div class="nj-box" id="bkStars" hidden></div>' : ''}
      </div>
    </div>
    ${wrong.length ? `<section><h2 class="qz-h">للمراجعة</h2>${wrong.join('')}</section>` : ''}
    ${recur}
    ${ess ? `<section><h2 class="qz-h">بانتظار تصحيح معلمك</h2>${ess}</section>` : ''}
    <div id="lsn"></div>
    ${right.length ? `<section><h2 class="qz-h">إجابات صحيحة</h2>${right.join('')}</section>` : ''}
  </div>`;

  document.getElementById("again").onclick = ()=>startQuiz({ id:S.quiz.id, item_id:S.itemId });
  document.getElementById("back").onclick  = ()=>{
    if(home === 'lesson') openLessonAt(S.subj.id, S.lesson.id);
    else if(S.subj) loadLessons(S.subj);
    else loadList();
  };
  scrollTop();
  spkSrc();
  listenText(r);
  paintStars();    // 🆕 b257 · بعد الرسم: النجومُ تطير إلى خاناتٍ قائمة، والمراجعةُ التشخيصيّة تحتها كما هي
}

/* 🆕 b324 · صوتُ الإجابات الشفهيّة في النتيجة: رابطٌ موقَّعٌ لكلّ تسجيل (ساعةٌ واحدة · `recordingUrl`).
   ورابطٌ تعذّر ⇒ سطرٌ يقوله مكانَ مشغّلٍ صامت لا يُدرى أفارغٌ هو أم معطّل. */
function spkSrc(){
  app.querySelectorAll('audio[data-rec-path]').forEach(async el => {
    const { data } = await api.recordingUrl(el.dataset.recPath).catch(() => ({}));
    if(!el.isConnected) return;
    if(data?.signedUrl) el.src = data.signedUrl;
    else el.outerHTML = '<div class="spk-err">تعذّر تحميل التسجيل. ربما تكون المشكلة في الاتصال.</div>';
  });
}

/* 🆕 b220 · نصُّ الاستماع بعد التسليم (200 ② · مختبر الصوتيّات ٣) — خيارُ المعلّم في إعدادات الاختبار، والافتراضُ «لا يُكشف»
   (حكمُ المالك: «كشف النص في أسئلة وتمارين الاستماع … خيار يحدده المعلم في الاعدادات وليس افتراضيا»).
   🔑 **والحكمُ في القاعدة لا هنا:** `attempt_lines` تردّ نصوصَ ما قُدّم في هذه المحاولة بعينها إن أذن الخيار، وإلّا لا شيء —
      فيُسأل عنها حيث في الاختبار نصٌّ صوتيّ وحده، ولا يُرسم شيءٌ لم يصل. والمشغّلُ مشغّلُ الدرس (`lines_player.js`): ⟲ السطر،
      والنصُّ مطويٌّ حتى «كشف النص» — الاستماعُ ثانيةً أوّلاً. وتعذُّرُ الطلب صامتٌ: المراجعةُ قائمةٌ بدونه. */
async function listenText(r){
  const slot = document.getElementById('lsn');
  const audio = Object.values(S.passages || {}).some(p => p.media && p.kind !== 'video' && p.kind !== 'image');
  if(!slot || !r?.attempt_id || !audio) return;
  const { data, error } = await api.attemptLines(r.attempt_id).then(x => x, e => ({ error: e }));
  if(error || !data?.ok || !data.passages?.length || !slot.isConnected) return;
  slot.innerHTML = `<h2 class="qz-h">نص الاستماع</h2>${data.passages.map((p, k) => `
    <div class="card al-rvw" data-k="${k}">
      ${p.title ? `<div class="psg-t" dir="auto">${esc(p.title)}</div>` : ''}
      <div class="aud"><audio class="aud-p" controls preload="metadata" src="${esc(srcOf(p.media) || '')}"></audio></div>
    </div>`).join('')}`;
  const m = await import('./lines_player.js').catch(() => null);
  if(!m) return;
  slot.querySelectorAll('.al-rvw').forEach(c => {
    const p = data.passages[+c.dataset.k];
    m.attachLines(c.querySelector('.aud'), c.querySelector('audio'), null,
      { data: { ok: true, script: p.id, lang: p.lang, reveal: 'open', text: true, lines: p.lines || [] } });
  });
}
