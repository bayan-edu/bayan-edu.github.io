/* ══════════════════════════════════════════════════════════
   بيان — analytics.js
   الأداء: شاشة الطالب · بطاقة المعلّم · قائمة الطلاب · اللوحة

   📐 يقرأ 89 و86/87 عبر api.js وحدها.

   🔒 لا شرطَ صلاحيةٍ في هذه الوحدة — ولا يُضاف.
      الدوالّ `security invoker`، وRLS هي التي تفصل:
        المعلّم ⇒ طلابه · المدير ⇒ الجميع · الطالب ⇒ نفسه.

   🎓 شاشتا الطالب والمعلّم **مُصيِّرٌ واحد بوضعين** (M.forMe):
      ولو كُتبتا مرّتين لافترقتا يوماً، فرأى المعلّم رقماً ورأى
      الطالبُ غيرَه عن الشيء نفسه — وأيُّهما الصادق لا يُقرأ.

   🎓 وفرقُ الوضعين قرارٌ تربويّ لا ذوق:
      · للطالب: اللونُ لا يحكم على إتقانه (شريطٌ بلونٍ واحد)،
        ويحكم على **تغيّره** وحده. الطولُ يخبره أين هو — يحتاجها؛
        واللونُ الأحمر يخبره ما هو — لا يحتاجها.
        🔁 b292 · والكهرمانيُّ في صفحته لما دون حدّ النجاح وحده: «يستحقّ عودة» دعوةٌ إلى فعلٍ ومعها زرُّه، لا حكمٌ عليه.
      · للمعلّم: ألوان النطاقات، لأن عمله فرزٌ وتدخّل.

   ⚠️ **الفلتر يُبنى ممّا كان قبل الفلترة لا ممّا بقي بعدها** (b47).
      كانت قائمةُ المواد تُبنى من الاستجابة المُصفّاة، فإذا اختار
      الطالبُ مادةً عادت الاستجابةُ بمادةٍ واحدة — فابتلع الفلترُ
      خياراتِه وصار بابُه يُغلق خلفه. ⇒ M.opts تُملأ مرّةً بلا فلتر.

   ⚠️ التاريخ باسم الشهر لا بـ«يوم/شهر»: الأرقامُ العربية والخطُّ
      المائل نصٌّ ثنائيُّ الاتجاه، فترتيبُه على الشاشة ليس ترتيبَه
      في المصدر. «١٠ أغسطس» لا تحتمل قلباً.

   🎓 والاندفاعُ يُعلن قبل كلّ رقم (93): إجابةٌ خاطئةٌ في أقلّ من
      خمس ثوانٍ ليست خطأً في الفهم بل نقرةٌ بلا قراءة. ومن كان
      ثلثُ إجاباته كذلك، لا يرفعه شرحٌ ولا مراجعة — يرفعه أن يقرأ.
      ⇒ فتتصدّر الشاشةَ حين تكثر، ولا تُدفن تحت نِسَبٍ لا تصفه.
      🔁 b292 · وصارت تتصدّر قسمَ الأخطاء (فوق ٢٠٪) لا الشاشة: أوّلُ الشاشة الخطُّ والخطوةُ التالية.

   🔁 b292 · **والرسمُ خرج إلى performance_page.js «أثر القلم»** (والقرارُ والعقدُ في رأسه)، وبقي هنا الجلبُ والربط وشاشاتُ المعلّم.
      وسقطت معه Chart.js: كانت تأتي من cdn.jsdelivr.net، وشبكةُ المالك لا تبلغه — فكان الرسمُ عنده رسالةَ عطل.
      والرسمُ اليوم SVG بألوانٍ من CSS، فيتبع السِمتين بلا مراقبٍ ولا إعادة بناء.

   ⚠️ الفاصل «،» لا «·»: الصفر العربيّ «٠» نقطةٌ مرفوعة كالفاصل.
   ══════════════════════════════════════════════════════════ */
import * as api from './api.js';
import { app, head, toast, esc, escA, fmt, AR, errBox, nav, BUILD, scrollTop,
         skeleton, waiting, N } from './ui.js';
import * as PF from './performance_page.js';                     // 🆕 b292 · رسمُ صفحة الأداء
import { subjectArt, openLessonAt } from './student.js';         // 🆕 b292 · صورُ الموادّ، وفتحُ درسٍ من الأداء بحارسه

/* 🔑 ختمُ هذه الوحدة وحدها.
   BUILD تسكن ui.js، فالرقمُ المعروض يشهد لها لا لهذا الملفّ — وقد
   شخّصنا في هذه الجلسة ثلاثَ مرّات منطقاً سليماً وسببُ العطل ملفٌّ
   لم يصل. ⇒ حين يختلف الختمان يُعلَن الاختلاف في الشاشة.
   ⚠️ ويُرفع مع BUILD في كلّ نسخة — وإلّا صار إنذاراً كاذباً يُتجاهل. */
const MOD = "b394";

/* `rows` ما وصل للفلتر الحاليّ · `total` طلابُه كلُّهم بلا فلتر · `state` حالةٌ من STATES · `tok` يُبطل ردّاً سبقه اختيارٌ أحدث */
const F = { level:null, subject:null, view:'list', search:'', state:null, opts:null, rows:null, total:0, tok:0 };
/* 🔁 b292 · `d` و`dx` ما يُعرض الآن (لإعادة الرسم بلا جلب) · `more` ما فُتح باقيه · `view` فروعُ المادّة أم أسابيعُها · `tok` يُبطل ردّاً سبقه اختيارٌ أحدث */
const M = { uid:null, forMe:false, subject:null, strand:null, view:'strands',
            more:{}, opts:null, base:null, d:null, dx:null, dx0:null, tok:0 };

/* ═══════════ أدوات العرض ═══════════ */

const pct   = v => v==null ? '—' : AR(v)+'٪';
const num   = v => v==='' ? null : Number(v);
const empty = t => `<div class="status">${esc(t)}</div>`;

/* يصمت حين يتّفق الختمان، ويُنذر حين يفترقان */
const stamp = () => MOD === BUILD ? ''
  : ` <b style="color:var(--danger)">⚠ التحليلات ${MOD}</b>`;

/* حدود اللون في موضعٍ واحد. وفي وضع الطالب لا نطاقَ للإتقان.
   🎨 ألوانُ النطاقات في شاشات المعلّم (`.tx` · screens.css) — **لا أخضرَ ولا أحمر:** الإتقانُ فرزٌ لا حكمٌ على إجابة.
      المنخفضُ كهرمانيّ («انتبه») · الأوسطُ نصٌّ عاديّ وشريطٌ نيليٌّ فاتح · العالي نيليُّ حبر صفحة الأداء (`.pm`).
      والحدودُ هنا لم تتغيّر: دون ٦٠ · دون ٨٠ · فما فوق.
   ⚠️ والحلقةُ (`gauge`) وسطرُ الاندفاع (`rushLine`) باقيان بهيئتهما القديمة: لا تستعملهما اليوم إلّا تفاصيلُ الاختبار (`openQuiz`). */
function band(m, judge){ return !judge ? 'flat'
  : m==null ? 'na' : m<60 ? 'low' : m<80 ? 'mid' : 'high'; }

/* العيّنةُ الصغيرة وسمٌ محايدٌ بحدٍّ متقطّع، وشريطُها يبهت: «لا تحكم بعد» ليست «انتبه» — والكهرمانيُّ هنا للمنخفض */
const thinTag = t => t ? `<span class="tx-tag tx-thin">عيّنة صغيرة</span>` : '';

/* ‎span‎ لا ‎div‎: الشريطُ يسكن صفّاً هو زرّ */
function bar(m, thin, judge){
  const w = Math.max(0, Math.min(100, Number(m)||0));
  return `<span class="tx-trk" aria-hidden="true"><span class="tx-fill ${band(m,judge)}${thin?' thin':''}"
            style="width:${w}%"></span></span>`;
}

/* النسبةُ للعين بفاصلةٍ عربيّة (٦٧٫٥٪) — و`pct` أعلاه باقيةٌ لتفاصيل الاختبار كما هي */
const pctA = v => v==null ? '—' : AR(String(v)).replace('.', '٫')+'٪';

/* ── الحلقة ──
   النصُّ خارج الـSVG: الحلقة تُعكس أفقياً لتسير من الأعلى يساراً —
   اتجاه التقدّم في صفحةٍ عربية — والنصُّ ينعكس معها لو دخلها. */
function gauge(m, thin, sub, small, judge){
  const R = 52, C = 2 * Math.PI * R;
  const v = Math.max(0, Math.min(100, Number(m) || 0));
  const on = (v / 100) * C;
  return `<div class="an-gauge${small?' sm':''}">
    <svg viewBox="0 0 120 120" aria-hidden="true">
      <circle class="an-gbg" cx="60" cy="60" r="${R}"/>
      <circle class="an-gfg ${band(m,judge)}${thin?' thin':''}" cx="60" cy="60" r="${R}"
              stroke-dasharray="${on.toFixed(1)} ${(C-on).toFixed(1)}"
              transform="rotate(-90 60 60)"/>
    </svg>
    <div class="an-gt"><div class="an-gn ${band(m,judge)}">${pct(m)}</div>
      ${sub?`<div class="an-gs">${esc(sub)}</div>`:''}</div>
  </div>`;
}

/* ═══════════ ① شاشة الطالب ═══════════ */

export async function loadMyPerformance(){
  nav('perf');
  await openPerformance(null, true);
}

/* ═══════════ ② بطاقة الطالب — للمعلّم والمدير ═══════════ */

export async function openStudentCard(uid){ await openPerformance(uid, false); }


/* ═══════════ الجلبُ والربطُ المشتركان ═══════════
   🔁 b292 · والرسمُ كلُّه في performance_page.js (`pageHTML` · `ink`)، والعقدُ بينهما سماتُ `data-…` في رأس ذلك الملفّ. */

async function openPerformance(uid, forMe){
  Object.assign(M, { uid, forMe, subject:null, strand:null, view:'strands', more:{}, opts:null, base:null, d:null, dx:null, dx0:null });
  await drawPerformance();
}

/* ⚠️ ورأسُ المنصّة يُنادى لعنوان التبويب وحده: عنوانُ الصفحة يُرسم فيها، ورأسُها مخفيٌّ هناك (‎.wrap:has(.lp)‎ · screens.css) */
const pageTitle = () => M.forMe ? 'أدائي' : 'بطاقة الطالب';

/* `focus` محدِّدُ ما ضُغط: الصفحةُ تُرسم من جديد، فلولا ردُّ التركيز لضاع موضعُ من يتنقّل بلوحة المفاتيح */
async function drawPerformance(focus){
  const tok = ++M.tok, here = () => tok === M.tok && app.querySelector('.pm');
  head(pageTitle());
  /* الأوّلُ بهيكلٍ ينتظر، وما بعده والصفحةُ في مكانها تخفت: كان كلُّ اختيارِ مادّةٍ يمسح الشاشة */
  if(!M.d) app.innerHTML = PF.waitHTML(pageTitle());
  else app.querySelector('.pm')?.setAttribute('aria-busy', 'true');
  const fail = inner => { app.innerHTML = PF.noteHTML(pageTitle(), inner, !M.forMe); bindBack(); };

  /* ⚠️ b47 · النداء الأول بلا فلتر — ومنه وحده تُبنى القوائم.
     ولو بُنيت من المُصفّى لأغلق الفلترُ بابَه خلف مستعمِله.
     🆕 b292 · والتشخيصُ معه لا بعده: كانا نداءين متتابعين في كلّ فتح */
  const asked = [M.subject, M.strand], none = !asked[0] && !asked[1];
  const [pr, xr] = await Promise.all([
    none && M.base ? { data: M.base } : api.studentPerformance(M.uid, ...asked),
    none && M.dx0  ? { data: M.dx0 }  : api.studentDx(M.uid, M.subject)]);
  if(!here()) return;                                   // غادر الشاشةَ أو اختار غيرَه قبل الوصول
  if(pr.error){
    if(!M.d) return fail(errBox(pr.error, 'الأداء'));
    Object.assign(M, M.shown); paint(focus);             // تعذّرَ اختيارُ مادّةٍ ⇒ ما كان معروضاً يبقى، لا صفحةُ عطلٍ بلا بابٍ يعود
    return toast('تعذّر التحميل، ربما تكون المشكلة في الاتصال'); }
  M.d  = pr.data || {};
  M.dx = xr.error ? { unavailable:true } : (xr.data || {});
  if(none){ M.base = M.d; M.opts = M.d.subjects || []; if(!xr.error) M.dx0 = M.dx; }
  if(!M.d.student) return fail(empty(M.forMe            // 🆕 b313 · «أدائي» فارغاً يخاطب الطالب بما يفعله، لا بجملة المعلم
    ? "لا محاولات بعد. أداؤك يظهر هنا بعد أول اختبار أو تدريب."
    : "لا بيانات — أو ليس ضمن طلابك"));
  M.shown = { subject: M.subject, strand: M.strand };
  if(!M.forMe) head(M.d.student.name || pageTitle());
  paint(focus);
  scrollTop();
}

const bindBack = () => { const b = document.getElementById('bk'); if(b) b.onclick = loadStudents; };

/* رسمٌ ممّا وصل بلا جلب — لـ«عرض المزيد» وللفروع والأسابيع وللعودة من تفاصيل اختبار. ⚠️ ولا تُمرَّر الصفحةُ هنا: كان «عرض المزيد» يقفز إلى أعلاها */
function paint(focus){
  app.innerHTML = PF.pageHTML({ me: M.forMe, d: M.d, dx: M.dx, opts: M.opts, more: M.more, sel: { subject: M.subject, strand: M.strand, view: M.view },
    art: x => subjectArt({ id: x.subject_id }) });
  PF.ink(app.querySelector('.pm-in'), M.d.trend || []);
  bindBack();
  const on = (attr, f) => app.querySelectorAll(`[data-${attr}]`).forEach(el => el.onclick = () => f(el.dataset[attr], el));
  on('s', v => { const id = num(v), same = String(M.subject) === String(id);          // والمختارةُ تُضغط ثانيةً فتعود كلُّ الموادّ
    Object.assign(M, { subject: same ? null : id, strand: null, view: 'strands', more: { subs: M.more.subs } });
    drawPerformance(id == null ? 'h1' : `[data-s="${id}"]`); });
  on('br',   v => { M.strand = num(v); M.more = { subs: M.more.subs }; drawPerformance('h1'); });
  on('view', v => { M.view = v; paint(`[data-view="${v}"]`); });
  on('more', v => { M.more[v] = true; paint({ next: '.pm-also .pm-open', subs: '.pm-subs .pm-sub:nth-child(10)', dx: '#pmDx', quiz: `.pm-q:nth-child(6)` }[v]); });
  on('q',    v => openQuiz(Number(v)));
  /* 🔒 والدرسُ يُفتح بحارس `openLessonAt` نفسِه (القفلُ والشُّعبة)، ومن اختباره: القاعدةُ لا ترسل معرّفَ الدرس هنا */
  on('go',   (v, el) => { el.disabled = true; openLessonAt(el.dataset.in, null, false, v).finally(() => { el.disabled = false; }); });
  if(focus){ const el = app.querySelector(focus); if(el){ if(!el.matches('button')) el.tabIndex = -1; el.focus({ preventScroll: true }); } }
}


/* ═══════════ شاشةُ اختبارٍ واحد ═══════════
   🔑 التشخيصُ متنٌ والإجابةُ سياق — ولا مفتاحَ البتّة (91).
      لو رأى الطالبُ الصوابَ متى شاء ثمّ أعاد، لقاست الإعادةُ
      الذاكرةَ لا التعلّم، وفرغ أثمنُ رقمٍ في المنصة. */
async function openQuiz(quizId){
  /* 🆕 b139 · الترويسةُ تُمسح مع وضع الهيكل — انظر `waiting` في ui.js.
     🔁 b295 · والشاشةُ بهيئة «الناس» الهادئة (‎.sx‎ · screens.css): المخرجُ والعنوانُ في الصفحة، ورأسُ المنصّة مخفيٌّ تحتها.
        والانتظارُ داخلها بمخرجه، فلا يقفز شيءٌ حين يصل الردّ. */
  const y = scrollY, tok = ++M.tok;
  /* أيقوناتُ هذه الشاشة بمسارات `ICO` في ui.js (السهمُ والعين) والساعة — هنا لا في سطر الاستيراد: الوحدةُ يحرّرها غيرُها */
  const ic = d => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const crumb = `<button type="button" class="sx-back" id="bq">${ic('<path d="M5 12h14"/><path d="M13 6l6 6-6 6"/>')}<span>${M.forMe ? 'أدائي' : 'بطاقة الطالب'}</span></button>`;
  head('', '');
  app.innerHTML = `<div class="sx sx-read sx-qd"><div class="sx-top">${crumb}</div>${skeleton('screen')}</div>`;
  const { data, error } = await api.quizDetail(quizId, M.uid);
  if(tok !== M.tok) return;
  /* 🔁 b292 · والعودةُ إلى موضع الصفّ الذي ضُغط، ممّا وصل بلا جلبٍ ثانٍ */
  const back  = () => { head(M.forMe ? pageTitle() : M.d.student?.name || pageTitle()); paint(`.pm-q[data-q="${quizId}"]`);
    scrollTo({ top: y, behavior: 'instant' }); };

  if(error){ app.innerHTML = `<div class="sx sx-read sx-qd"><div class="sx-top">${crumb}</div>${errBox(error,'تفاصيل الاختبار')}</div>`;
             document.getElementById('bq').onclick = back; return; }

  const d = data || {}, qz = d.quiz || {}, atts = d.attempts || [];
  head(qz.title || 'اختبار', qz.lesson || '');
  const judge = !M.forMe;
  const scored = atts.filter(a => a.mastery != null), last = scored[scored.length-1];      // 🆕 b292 · ومحاولةٌ تنتظر التصحيح لا نقطةَ لها

  /* 🔑 قانونُ الألوان هنا بحرفه (رأس base.css): الأخضرُ والأحمرُ حكمٌ على **إجابة** — خطُّ الصفّ ووسمُه، والوسمُ نصٌّ
        (✔ صحيحة · ✗ خاطئة) فلا يُحمل الحكمُ على اللون وحده. والبرقوقيُّ صوتُ التشخيص وحده، ومتنُه بحبر `--dx-text`.
        والكهرمانيُّ لما يستحقّ انتباهاً: سطرُ الاندفاع وصندوقُه. وما بقي محايد.
     ⚠️ والتشخيصُ للطالب `note` وحدها (`dx_notes` بلا شكلٍ ولا صيغة: «خلطت» تصحّ للطالب والطالبة)، و`name`·`code`·`remedy`
        للمعلّم وحده — القاعدةُ تحجبها عن غيره (`quiz_detail` · `is_teacher()`). */
  const ansRow = a => {
    const k = a.is_correct===true ? 'ok' : a.is_correct===false ? 'no' : 'na';
    const dx = !a.rushed && (a.note || a.name || a.remedy);
    return `
    <article class="sx-card sx-ans is-${k}">
      <div class="sx-ans-h">
        <span class="sx-ans-n">${AR(a.position)}</span>
        <div class="sx-ans-q">${fmt(a.body || '')}</div>
        ${k === 'ok' ? '<span class="sx-judge is-ok">✔ صحيحة</span>' : k === 'no' ? '<span class="sx-judge is-no">✗ خاطئة</span>' : ''}
      </div>
      ${a.chosen  ? `<p class="sx-ans-c">اخترت: <b>${fmt(a.chosen)}</b></p>` : ''}
      ${a.written ? `<p class="sx-ans-c">كتبت: <b dir="auto">${esc(a.written)}</b></p>` : ''}
      ${a.rushed
        ? `<p class="sx-rush">أُجيب في ${N(a.seconds,'ثانية','ثانيتين','ثوان','ثانية')} — أسرع من قراءة السؤال، فلا تشخيص له.</p>`
        : dx ? `<div class="sx-dx">
            <span class="sx-dx-k">التشخيص</span>
            ${a.note ? `<p class="sx-dx-t">${fmt(a.note)}</p>` : ''}
            ${a.name ? `<p class="sx-dx-c">${esc(a.name)}${a.code ? ` · <bdi dir="ltr">${esc(a.code)}</bdi>` : ''}</p>` : ''}
            ${a.remedy ? `<p class="sx-dx-r">${fmt(a.remedy)}</p>` : ''}
          </div>` : ''}
    </article>`;
  };

  /* الرقمُ الكبير بحبر «أثر القلم» للطالب. وللمعلّم نطاقُه (`band`): الأدنى كهرمانيّ، والأوسطُ حبرُ النصّ، والأعلى نيليّ — بلا أخضرَ ولا أحمر */
  const big = m => `<p class="sx-big is-${band(m, judge)}"><b>${pct(m)}</b> إتقان</p>`;

  /* 🆕 b295 · سطرُ الاندفاع للمعلّم بلا ضمير: `student_performance` لا تحمل صيغةَ الطالب، و«إجاباته» تُخاطئ الطالبة */
  const rush = r => !r || !r.gradable || !r.rushed ? '' : `<p class="sx-warn sx-rushline">
      ${ic('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>')}<span><b>${AR(r.rushed)} من ${AR(r.gradable)}</b> ${M.forMe
      ? `من إجاباتك هنا كانت في أقلّ من ${N(r.threshold,'ثانية','ثانيتين','ثوان','ثانية')}.`
      : `من الإجابات هنا دون ${N(r.threshold,'ثانية','ثانيتين','ثوان','ثانية')} وخاطئة.`}</span></p>`;

  app.innerHTML = `<div class="sx sx-read sx-qd">
    <div class="sx-top">${crumb}
      <h1 class="sx-h1" dir="auto">${esc(qz.title || 'اختبار')}</h1>
      ${qz.lesson ? `<p class="sx-sub" dir="auto">${esc(qz.lesson)}</p>` : ''}
    </div>
    ${scored.length > 1 ? `
      <section class="sx-card sx-sum">
        <p class="sx-cap">الإتقان في كلّ محاولة، والخطّ المنقّط حدّ النجاح</p>
        <div class="pm-tok pm-ink pm-atts" id="anQChart"></div>
      </section>` : last ? `
      <section class="sx-card sx-sum">
        ${big(last.mastery)}
        <p class="sx-cap">${atts.length > 1 ? '' : 'محاولة واحدة، '}${N(last.answered,'إجابة','إجابتان','إجابات','إجابة')}،
          عتبة النجاح ${pct(qz.pass)}</p>
      </section>` : ''}

    ${rush(d.rush)}

    ${!d.revealed
      ? `<div class="sx-card sx-empty">${ic('<path d="M2.8 12s3.4-6.3 9.2-6.3 9.2 6.3 9.2 6.3-3.4 6.3-9.2 6.3S2.8 12 2.8 12z"/><circle cx="12" cy="12" r="2.9"/><path d="M4 4l16 16"/>')}<p>هذا الاختبار لا تُعرض مراجعتُه — قرار اتّخذه
           مؤلّفه، ومحطّات تحديد المستوى كلُّها كذلك.</p></div>`
      : `<div class="sx-rh"><h2 class="sx-sh">تفاصيل آخر محاولة</h2>
         <p class="sx-note">الصواب من الخطأ والتشخيص — <b>بلا الإجابة الصحيحة</b>،
           لتبقى الإعادة قياساً لفهمك لا لذاكرتك.</p></div>
         ${(d.answers||[]).length ? `<div class="sx-list">${d.answers.map(ansRow).join("")}</div>` : empty("لا إجابات")}`}

    <p class="hint">نسخة الواجهة ${BUILD}${stamp()}</p></div>`;

  document.getElementById('bq').onclick = back;
  if(scored.length > 1) PF.attemptsInk(document.getElementById('anQChart'), scored, qz.pass ?? null);
  scrollTop();
}

function rushLine(r, forMe){
  if(!r || !r.gradable || !r.rushed) return '';
  return `<div class="an-rush">
    <b>${AR(r.rushed)} من ${AR(r.gradable)}</b> ${forMe
      ? `من إجاباتك هنا كانت في أقلّ من ${N(r.threshold,'ثانية','ثانيتين','ثوان','ثانية')}.`
      : `من إجاباته دون ${N(r.threshold,'ثانية','ثانيتين','ثوان','ثانية')} وخاطئة.`}</div>`;
}


/* ═══════════ ③ الطلاب: القائمة واللوحة — للمعلّم والمدير ═══════════
   🎨 الهيئةُ `.tx` (آخرُ screens.css) كشاشات المعلّم الأخرى: الفلاترُ في صفٍّ واحد، والعرضان زرّان متجاوران،
      ودليلُ النطاقات تحتهما يقول ما يعنيه كلُّ لون قبل أن يُرى في صفّ.
   🆕 b394 · **كان «الأداء» وفيه من له نتيجةٌ وحده، فصار «الطلاب» وفيه كلُّهم** (قرارُ المالك · ٢ يناير ٢٠٢٧ · sql/481):
      من لم يبدأ أوّلُ من يحتاج متابعة، وكان غائباً عن القائمة بلا كلمةٍ تقول ذلك.
   🔑 والحالاتُ والبحثُ على ما وصل بلا نداءٍ جديد: العددُ على كلّ زرٍّ هو عددُ الصفوف تحته. والصفُّ والمادّةُ من القاعدة:
      بهما تتغيّر النتيجةُ نفسُها لا الظهور. */

const SILENT_DAYS = 7;
/* الترتيبُ ترتيبُ الفعل: ما ينتظر المعلّم، ثمّ من لم يبدأ، ثمّ من توقّف، ثمّ من تعثّر.
   📌 و«بلا نشاط» لمن بدأ وحده: من لم يبدأ له زرُّه، فلا يُعدّ الطالبُ مرّتين لسببٍ واحد */
const STATES = [
  ['wait',   'ينتظر التصحيح',         r => r.waiting > 0],
  ['new',    'لم يبدأ',               r => r.started === false],
  ['silent', 'بلا نشاط منذ أسبوع',    r => r.started !== false && r.days_silent >= SILENT_DAYS],
  ['low',    `إتقان أقل من ${AR(60)}٪`, r => r.mastery != null && band(r.mastery, true) === 'low']
];
/* «احمد» تجد «أحمد»، و«فاطمه» تجد «فاطمة» */
const fold = s => String(s || '').toLowerCase().replace(/[\u064B-\u0652\u0640]/g, '')
  .replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/\s+/g, ' ').trim();

export async function loadStudents(){
  nav('students');
  head("الطلاب", "الأقل إتقاناً أولاً، ثم من لا نتيجة له بعد");
  app.innerHTML = `<div class="tx">${skeleton('rows')}</div>`;

  /* القوائمُ من النداء غير المُصفّى — نفس درس b47.
     🔁 b394 · وتُبنى في كلّ دخولٍ لا مرّةً في الجلسة، ومن الطلاب لا من المحاولات: صفٌّ لم يبدأ فيه أحدٌ لا يغيب عن الفلتر */
  const [ros, coh] = await Promise.all([api.studentsOverview(null, null, null), api.cohortPerformance(null, null)]);
  if(!app.querySelector('.tx')) return;
  if(ros.error){ app.innerHTML = `<div class="tx">${errBox(ros.error,'قائمة الطلاب')}</div>`; return; }
  const all = ros.data || [], levels = new Map(), subjects = new Map();
  (coh.data?.by_level   || []).forEach(x => x.level_id   != null && levels.set(x.level_id, x.name));
  (coh.data?.by_subject || []).forEach(x => x.subject_id != null && subjects.set(x.subject_id, x.name));
  all.forEach(r => { if(r.level_id != null) levels.set(r.level_id, r.level);
                     (r.taught || []).forEach(t => subjects.set(t.id, t.name)); });
  const byName = m => [...m].sort((a, b) => String(a[1]).localeCompare(String(b[1]), 'ar'));
  F.opts = { levels: byName(levels), subjects: byName(subjects) };
  /* ما اختير في زيارةٍ سابقةٍ ولم يعد في القائمة يُنسى: وإلّا صُفّيت الشاشةُ بما لا يُرى */
  if(!levels.has(F.level))     F.level = null;
  if(!subjects.has(F.subject)) F.subject = null;
  F.total = all.length;
  F.rows  = F.level == null && F.subject == null ? all : null;

  const sel = (id, cur, list, all) => `
    <select id="${id}" class="tx-in tx-fl" aria-label="${escA(all)}">
      <option value="">${esc(all)}</option>
      ${list.map(([v,n]) => `<option value="${v}" ${String(cur)===String(v)?'selected':''}>${esc(n)}</option>`).join("")}
    </select>`;
  const seg = (v, t) => `<button type="button" class="tx-segb" data-v="${v}" aria-pressed="${F.view===v}">${t}</button>`;

  app.innerHTML = `<div class="tx">
    <div class="tx-filters">
      ${sel('flLevel',   F.level,   F.opts.levels,   'كل الصفوف')}
      ${sel('flSubject', F.subject, F.opts.subjects, 'كل المواد')}
      <input id="flSearch" class="tx-in tx-fl" type="search" placeholder="بحث بالاسم" aria-label="بحث بالاسم"
             value="${escA(F.search)}">
      <div class="tx-seg" role="group" aria-label="طريقة العرض">${seg('list','القائمة')}${seg('board','اللوحة')}</div>
    </div>
    <div class="tx-chips" id="anChips" role="group" aria-label="حالة الطلاب"></div>
    <p class="tx-legend"><span class="tx-lgd">نطاقات الإتقان:</span>
      <span><i class="tx-sw low" aria-hidden="true"></i>أقل من ${AR(60)}٪</span>
      <span><i class="tx-sw mid" aria-hidden="true"></i>${AR(60)}–${AR(80)}٪</span>
      <span><i class="tx-sw high" aria-hidden="true"></i>${AR(80)}٪ فأكثر</span></p>
    <div id="anBody">${skeleton('rows')}</div>
    <p class="tx-foot">نسخة الواجهة <bdi>${BUILD}</bdi>${stamp()}</p></div>`;

  const refilter = () => { F.rows = null; render(); };
  document.getElementById('flLevel').onchange   = e => { F.level = num(e.target.value); refilter(); };
  document.getElementById('flSubject').onchange = e => { F.subject = num(e.target.value); refilter(); };
  document.getElementById('flSearch').oninput   = e => { F.search = e.target.value; if(F.view==='list' && F.rows) paintList(); };
  app.querySelectorAll('.tx-segb').forEach(b => b.onclick = () => {
    F.view = b.dataset.v;
    app.querySelectorAll('.tx-segb').forEach(x => x.setAttribute('aria-pressed', String(x===b)));
    render();
  });

  render();
  scrollTop();
}

async function render(){
  const box = document.getElementById('anBody');
  if(!box) return;
  const tok = F.tok = (F.tok || 0) + 1, late = () => tok !== F.tok || !document.body.contains(box);
  /* الحالاتُ والبحثُ للقائمة وحدها: اللوحةُ متوسّطاتٌ لا أسماء */
  const list = F.view === 'list';
  document.getElementById('anChips').hidden = !list;
  document.getElementById('flSearch').hidden = !list;
  if(list && F.rows) return paintList();
  box.innerHTML = skeleton('rows');
  box.setAttribute('aria-busy', 'true');
  if(list){
    const { data, error } = await api.studentsOverview(F.level, F.subject, null);
    if(late()) return;                       // اختيارٌ أحدثُ سبق هذا الردّ
    if(error){ document.getElementById('anChips').innerHTML = ''; box.innerHTML = errBox(error,'قائمة الطلاب'); }
    else { F.rows = data || []; paintList(); }
  }
  else await renderBoard(box, late);
  if(!late()) box.removeAttribute('aria-busy');
}

function paintList(){
  const box = document.getElementById('anBody'), chips = document.getElementById('anChips');
  if(!box || !chips) return;
  box.removeAttribute('aria-busy');
  const key = fold(F.search), named = F.rows.filter(r => !key || fold(r.name).includes(key));
  const n = Object.fromEntries(STATES.map(([k, , f]) => [k, named.filter(f).length]));
  /* حالةٌ لا أحدَ فيها لا زرَّ لها — إلّا المختارة، فزرُّها بابُ الخروج منها */
  const chip = (k, t, c) => `<button type="button" class="tx-chip" data-st="${k}" aria-pressed="${(F.state || '') === k}">${t}
      <span class="tx-chn">${AR(c)}</span></button>`;
  const shown = F.total ? STATES.filter(([k]) => n[k] || F.state === k) : [];
  const focus = document.activeElement?.dataset?.st;
  chips.innerHTML = shown.length ? chip('', 'الكل', named.length) + shown.map(([k, t]) => chip(k, t, n[k])).join('') : '';
  chips.querySelectorAll('[data-st]').forEach(b => {
    b.onclick = () => { F.state = b.dataset.st || null; paintList(); };
    if(b.dataset.st === focus) b.focus({ preventScroll: true });
  });

  const st = STATES.find(([k]) => k === F.state), rows = st ? named.filter(st[2]) : named;
  if(!rows.length){
    /* لا طلابَ أصلاً · لا اسمَ يطابق · لا أحدَ في هذه الحالة أو الفلتر — أربعةٌ لا تُخلط */
    box.innerHTML = `<p class="tx-empty" role="status">${
      !F.total       ? 'لا طلاب بعد. يظهر هنا كل طالب يختارك معلماً.'
      : key && !named.length ? 'لا اسم يطابق البحث'
      : st           ? 'لا أحد في هذه الحالة'
                     : 'لا طلاب ضمن هذا الفلتر'}</p>`;
    return;
  }
  box.innerHTML = studentListHTML(rows);
  box.querySelectorAll('[data-u]').forEach(el =>
    el.onclick = () => openStudentCard(el.dataset.u));
}

// الرسم فقط مشترك مع جولة الزائر. يبقى فتح الملفّ الحقيقي في paintList.
export function studentListHTML(rows){
  /* 🎨 الصفُّ زرٌّ إلى بطاقة الطالب: الاسمُ ثمّ النسبةُ بلون نطاقها وشريطُها، ثمّ ما يُعرف عنه سطراً واحداً.
     و«أكثر أخطائه» بالبرقوقيّ: صوتُ التشخيص وحده — يقول **لماذا** لا **كم**
     🆕 b394 · ومن لا نتيجةَ له لا شريطَ له: «٠٪» أو شريطٌ فارغٌ يُقرأ إتقاناً منخفضاً، وهو غيابُ قياس */
  const facts = r => [
    r.level ? `<bdi>${esc(r.level)}</bdi>` : '',
    r.subjects ? N(r.subjects,'مادة','مادتان','مواد','مادة') : '',
    r.attempts ? N(r.attempts,'محاولة','محاولتان','محاولات','محاولة') : '',
    r.started === false
      ? (r.days_joined > 0 ? `التسجيل قبل ${N(r.days_joined,'يوم','يومين','أيام','يوماً')}` : r.days_joined === 0 ? 'التسجيل اليوم' : '')
      : r.days_silent > 0 ? `بلا نشاط ${N(r.days_silent,'يوم','يومين','أيام','يوماً')}` : ''
  ].filter(Boolean).join('، ');
  return `<div class="tx-list">${rows.map(r => `
    <button type="button" class="tx-row tx-go tx-stu" data-u="${escA(r.user_id)}">
      <span class="tx-rb">
        <span class="tx-sh"><span class="tx-nm">${esc(r.name||'طالب')}</span>${r.mastery == null
          ? `<span class="tx-tag tx-thin">${r.started === false ? 'لم يبدأ' : 'بلا نتيجة محسوبة'}</span>` : thinTag(r.thin)}${
          r.waiting ? `<span class="tx-tag on">${N(r.waiting,'محاولة تنتظر','محاولتان تنتظران','محاولات تنتظر','محاولة تنتظر')} التصحيح</span>` : ''}</span>
        ${r.mastery == null ? '' : `<span class="tx-mrow"><span class="tx-pct ${band(r.mastery,true)}">${pctA(r.mastery)}</span>${bar(r.mastery, r.thin, true)}</span>`}
        <span class="tx-meta">${facts(r)}</span>
        ${r.dx_top ? `<span class="tx-dx">أكثر أخطائه: <bdi>${esc(r.dx_top.name||r.dx_top.code)}</bdi>
                       <span class="tx-dxn">${AR(r.dx_top.n)}</span></span>` : ''}
      </span>
      <svg class="tx-chev" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="M15 18l-6-6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
    </button>`).join("")}</div>`;

}

async function renderBoard(box, late){
  const { data, error } = await api.cohortPerformance(F.level, F.subject);
  if(late()) return;
  if(error){ box.innerHTML = errBox(error,'لوحة الأداء'); return; }
  const d = data || {}, o = d.overall || {};
  if(!o.students){ box.innerHTML = `<p class="tx-empty" role="status">لا محاولات بعد ضمن هذا الفلتر</p>`; return; }

  const subjName = {};
  (d.by_subject||[]).forEach(x => subjName[x.subject_id] = x.name);

  const line = (name, x) => `
    <div class="tx-gr">
      <div class="tx-sh"><span class="tx-gn" dir="auto">${esc(name)}</span>
        <span class="tx-pct ${band(x.mastery,true)}">${pctA(x.mastery)}</span></div>
      ${bar(x.mastery, x.thin, true)}
      <div class="tx-meta">${N(x.students,'طالب','طالبان','طلاب','طالباً')}، ${
        N(x.attempts,'محاولة','محاولتان','محاولات','محاولة')} ${thinTag(x.thin)}</div>
    </div>`;

  const group = (title, arr, nameOf) => !arr?.length ? '' : `
    <section class="tx-card tx-grp"><h2 class="tx-h3">${esc(title)}</h2>
      <div class="tx-grows">${arr.map(x => line(nameOf(x), x)).join("")}</div></section>`;

  box.innerHTML = `
    <div class="tx-card tx-kpi">
      <div class="tx-kt">
        <p class="tx-big"><span class="tx-pct ${band(o.mastery,true)}">${pctA(o.mastery)}</span> إتقان</p>
        <p class="tx-meta">${N(o.students,'طالب','طالبان','طلاب','طالباً')}، ${
          N(o.attempts,'محاولة','محاولتان','محاولات','محاولة')}</p>
      </div>
      <div class="tx-kbar">${bar(o.mastery, o.thin, true)}</div>
    </div>
    ${o.thin ? `<p class="tx-note och" role="note">العيّنة أصغر من أن يُبنى عليها حكم.
       الرقم صحيح الحساب، والخريطة هنا تكشف <b>أين ينقصنا المحتوى</b>
       أكثر مما تقيس أداء.</p>` : ''}
    <div class="tx-board">
    ${group('المواد',  d.by_subject, x => x.name)}
    ${group('الصفوف',  d.by_level,   x => x.name)}
    ${(() => {
      /* غير المصنَّف يكرّر by_subject حرفاً بحرف ⇒ يُستبعد، ويُقال سببُه */
      const tagged = (d.by_strand||[]).filter(x => x.strand_id != null);
      if(tagged.length) return group('الفروع', tagged, x =>
        (subjName[x.subject_id] ? subjName[x.subject_id]+' — ' : '') + x.name);
      return `<section class="tx-card tx-grp"><h2 class="tx-h3">الفروع</h2>
        <p class="tx-ai-note">لم تُصنَّف الدروس بفروع بعد — التصنيف يفتح هذا التقسيم.</p></section>`;
    })()}
    </div>`;
}
