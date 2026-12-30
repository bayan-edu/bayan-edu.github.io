/* ══════════════════════════════════════════════════════════
   بيان — auth.js
   البوابة · التسجيل · تسجيل المعلم · الإقلاع · لوحة المدير

   ⚠️ كل دالة تُستدعى من وحدة أخرى تُعرَّف بـ function لا بـ const،
      لأن الاستيراد الدائري يعتمد على الرفع (hoisting).
   ══════════════════════════════════════════════════════════ */
import * as api from './api.js';
import { S } from './state.js';
import { app, bar, head, toast, esc, AR, errBox, nav, registerRoutes,
         registerCounts, registerSearch, registerGram, refreshCounts,
         mathBoot, scrollTop, N, birthProblem, dateField, setDateField, focusDateField,
         openAddress, registerDeep, watchAddress, addressKey, plainErr } from './ui.js';
import { loadList, loadFeedback, loadMessages, loadChat, openSearchHit, openLessonAt, reenterSubject } from './student.js';
import { loadTeacher, loadInbox, loadMySubjects } from './teacher.js';
import { openEditor } from './editor.js';
import { openAvatarEdit } from './avatar_edit.js';
import { loadProfile } from './profile.js';
import { loadStudents, loadMyPerformance } from './analytics.js';
import { loadConsole } from './admin.js';
import { loadContact } from './contact.js';
import { loadFlashcards } from './flashcards.js';
import { openPractice } from './practice.js';
import { roleTabs, wireRoleTabs, gramSelect, wireGram, teacherFields,
         fillSubjects, readTeacher, GRAM_MSG } from './role_form.js';
import { POLICY_VERSION, POLICY_CHANGES, POLICY_URL, policyCheck, policyOk, POLICY_MSG } from './policy.js';

/* ═══════════ ① البوابة ═══════════ */

export function renderGate(msg){
  S.role ||= 'student';
  /* 🆕 123 · `S.gramG` تبقى `undefined` حتى يقع اختيار — فلا خيارَ مُسبقاً
     ولا افتراضَ مذكّر. وشكلُ النموذج يتبع `S.role` وحده (حقولاً لا
     مخاطبةً)، ولذلك لم تُدمَج القيمتان في حقلٍ واحد.
     🆕 b108 · و`S.rolePicked` ثالثةٌ لا رابعة: تقول **أوقعت نقرةٌ على
     الدور**. ولم تُقرأ من `S.role` لأنّ افتراضَه 'student' يجعله معروفاً
     قبل أن يُختار.
     🆕 b110 · وعليها الآن **يُفتح النموذجُ كلُّه** لا صفُّ الصيغة وحده. */
  bar.innerHTML = "";
  head("", "", true);
  /* الترويسة تُخفى وتُنقَل هويتها إلى العمود — ونستنسخ #brand كما هو
     ليتبعنا الشعارُ إن وُجد والوردمارك إن لم يوجد، بلا افتراض. */
  document.body.classList.add("gate");
  const bEl = document.getElementById("brand");
  const reg = S.gate==="register";
  app.innerHTML = `
   <div class="gatex">
    <div class="gate-say">
      <div class="${bEl.className} hero">${bEl.innerHTML}</div>
    </div>

    <div class="gate-form">
    ${msg?`<div class="err"><b>تنبيه</b>${esc(msg)}</div>`:''}
    ${/* 🆕 b90 · بوابةٌ واحدة: مسارُ «انضم كمعلم» المنفصل أُدمج هنا.
          والاختيارُ أوّلُ ما يُرى — فالحقول تتبعه، ولا يُملأ نموذجٌ
          ثمّ يُقال للمسجِّل إنّه ملأ نموذجَ غيره. */''}
    ${reg ? roleTabs(S.role, S.rolePicked) : ''}
    ${reg && !S.rolePicked
      ? `<p class="hint" style="margin:10px 0 0">اختر دورك لتبدأ</p>` : ''}

    ${/* 🆕 b110 · **القفل: لا شيء قبل الدور.** وهو يُرسَم ثمّ يُعطَّل لا
          يُحجَب: الحجبُ يُفرغ الشاشةَ فتُقرأ عطلاً، ثمّ يقفز التخطيطُ
          عند أوّل نقرة. و`fieldset` أصيلٌ يحمل التعطيل إلى كلّ حقلٍ
          فيه بلا مرورٍ عليها واحداً واحداً — ونمطُه يُصفَّر في CSS.
          ⚠️ ويبقى **خارجَه** شيئان: «لديك حساب؟ دخول» — فالدخولُ لا
             دورَ فيه وحبسُه يسجن من جاء ليدخل — و**روابطُ السياسة**،
             وهي ليست حقولاً فلا يمسّها التعطيل أصلاً. */''}
    <fieldset class="gate-lk" ${reg && !S.rolePicked ? 'disabled' : ''}>

    ${/* 🆕 b92 · وطريقُ المزوّد يتصدّر ولا يُذيَّل — وكان تحت النموذج
          كلِّه: **من قصده لم يكن ليقرأ حقلاً واحداً**، فكان يُمرِّر
          نموذجاً لن يملأه ليبلغ زرّاً يُغنيه عنه. وهو ترتيبُ أكثر
          المنصّات: الطريقُ الأسرع أولاً، ثمّ «أو» ثمّ البريد. */''}
    ${GOOGLE_BTN}
    <div class="gate-or">أو ${reg ? 'بالبريد الإلكتروني' : 'الدخول بالبريد'}</div>

    <div class="card">
      <label class="fl">البريد الإلكتروني</label>
      <input type="email" id="em" value="${esc(draft.em||'')}"
             placeholder="name@example.com" autocomplete="email">
      <label class="fl" style="margin-top:16px">كلمة المرور</label>
      <input type="password" id="pw" placeholder="٦ أحرف على الأقل" autocomplete="${reg?'new-password':'current-password'}">

      ${/* 🆕 b110 · صيغةُ المخاطبة **هنا: بعد المرور وقبل الاسم**.
            🔑 وهو موضعُ اللقب من المُلَقَّب: بعد «أحمد» يُقرأ السؤالُ
               عجزاً عن قراءة ما كُتب قبل سطر. وقبله يُقرأ ما هو —
               وتفصيلُه في رأس `role_form.js`.
            📌 وسطرٌ واحد يخدم الفرعين: كلاهما يبدأ بالاسم بعده. */''}
      ${reg ? gramSelect(S.role, S.gramG ?? null) : ''}
      ${/* 🆕 b93 · وعاد نموذجُ المعلّم خطوةً واحدة. كان منقسماً لأنّ
            `p_subjects_read` تشترط حساباً فلا تُقرأ قائمةُ المواد قبله
            — **والعلاجُ بابٌ ضيّق لا سياسةٌ تُرخى** (122): دالّةٌ
            تُعيد الاسمَ والمعرّفَ فقط، ممنوحةٌ لـ`anon`.
            ⚠️ و`renderTeacherDetails` تبقى: هي مسلكُ من سجّل ولم تُفتح
               له جلسةٌ (تأكيدُ البريد مفعَّل)، أو تَرَك قبل أن يُتمّ. */''}
      ${reg && S.role === 'teacher' ? teacherFields(draft.t) : ''}
      ${reg && S.role !== 'teacher' ? `
      <label class="fl" style="margin-top:16px">اسمك كما يظهر في التقارير</label>
      <input type="text" id="nm" value="${esc(draft.nm||'')}" placeholder="الاسم الثلاثي">
      ${/* 🆕 b240 · تاريخُ الميلاد (207 · ق٦) — **إجباريّ** بقرار المالك (١٢ نوفمبر): «يحلّ مشكلة الفئة العمريّة،
            ولأغراضٍ أخرى قد تنشأ». ويعبر في البيانات الوصفية ويُختم عند أوّل دخول (`sealBirth`) ثمّ يُمحى منها.
            ومن سجّل بـGoogle يُسأل في شاشة صفّه (`renderGradePicker`)، ومن سجّل قبل هذا يُسأل مرّةً حين يدخل المكتبة. */''}
      ${/* 🆕 b313 · بثلاث قوائم عربيّة الترتيب والأرقام — والتعليلُ عند `dateField` (ui.js) */''}
      <label class="fl" style="margin-top:16px">تاريخ ميلادك</label>
      ${dateField('bd', draft.bd || '')}
      <p class="small">تُختار به كتب المكتبة المناسبة لعمرك، ولا يراه معلمك.</p>
      ${studyFields(`
        <label class="fl" style="margin-top:16px">مدرستك <span style="opacity:.6">(اختياري)</span></label>
        <input type="text" id="kl" value="${esc(draft.kl||'')}" placeholder="مثال: مدرسة النيل الثانوية">`)}`:''}
    </div>
    ${/* 🆕 b91 · الموافقة شرطُ تسجيلٍ لا شرطُ دخول: من دخل فقد وافق
          يوم سجّل. وعرضُها عند كلّ دخولٍ يُعلّم النقرَ بلا قراءة. */''}
    ${reg ? policyCheck() : ''}
    <div class="nav"><button class="btn primary" id="go">${reg?'إنشاء الحساب':'دخول'}</button></div>
    ${reg?'':'<p class="hint" id="fp" style="cursor:pointer;text-decoration:underline">نسيت كلمة المرور؟</p>'}
    </fieldset>
    <div class="gate-sep"></div>
    <button class="gate-alt" id="alt">${reg?'لديك حساب؟ دخول':'إنشاء حساب جديد'}</button>
    ${/* 🔓 وسقط رابط «انضم كمعلم ←»: صار الدورُ خياراً في التسجيل
          نفسِه، ورابطٌ ثانٍ إلى الشيء نفسِه يُنتج نموذجين يتفارقان. */''}
    </div>
   </div>`;

  /* مشهد الافتتاح — يُكتب الشعارُ بجانب النموذج لا فوقه.
     ⚠️ مرّةً واحدة في الجلسة: renderGate تُعاد عند كل تبديلٍ بين دخولٍ
        وتسجيل، والمشهد المتكرّر يصير عائقاً لا ترحيباً.
     ⚠️ ولا شيء يتوقّف عليه: النموذج صالحٌ للكتابة من اللحظة الأولى،
        وبلا is-playing يظهر الشعار تامّاً (base.css · مشهد الافتتاح). */
  const heroEl = app.querySelector(".brand.hero");
  if(heroEl){
    let seen = false;
    try{ seen = sessionStorage.getItem("bayan.splash.seen") === "1"; }catch(e){}
    if(!seen){
      try{ sessionStorage.setItem("bayan.splash.seen","1"); }catch(e){}
      if(matchMedia("(prefers-reduced-motion: reduce)").matches) heroEl.classList.add("is-soft");
      heroEl.classList.add("is-playing");
    }
  }

  document.getElementById("alt").onclick = ()=>{ S.gate = reg ? "login" : "register"; renderGate(); };
  document.getElementById("go").onclick = submitGate;
  ["em","pw","nm","kl"].forEach(id=>{
    const el = document.getElementById(id);
    if(el) el.onkeydown = e => { if(e.key==="Enter") submitGate(); };
  });

  const fp = document.getElementById("fp");
  if(fp) fp.onclick = async ()=>{
    const em = (document.getElementById("em").value||"").trim();
    if(!em){ toast("بريدك أولاً"); return; }
    const { error } = await api.sendResetLink(em);
    toast(error ? "تعذّر الإرسال" : "أُرسل رابط الاستعادة لبريدك");
  };

  /* 🆕 b90 · تبديلُ الدور يُعيد الرسم — **وما كُتب يُحفظ قبله**.
     ولولا ذلك لفقد المسجِّلُ بريدَه واسمَه لأنّه صحّح دورَه، فتعلّم
     ألّا يصحّحه. ⚠️ وكلمةُ المرور لا تُحفَظ عمداً: قيمتُها لا تُكتب
     في HTML، ولا تُترك في كائنٍ يعيش في الذاكرة بلا داعٍ. */
  wireRoleTabs(app, r => {
    keepDraft(); S.role = r; S.rolePicked = true; renderGate(msg);
  });

  /* 🆕 b110 · والصيغةُ تُكتب في الحالة **بلا إعادة رسم** — وإلا مُحيت
     كلمةُ المرور ومربّعُ الموافقة، وكلاهما خارج `draft` عمداً. */
  wireGram(app, g => { S.gramG = g; });

  /* 🆕 b91 · والموافقةُ شرطٌ قبل الانطلاق إلى Google أيضاً — التسجيلُ
     بمزوّدٍ تسجيلٌ. أمّا في الدخول فلا مربّعَ ولا شرط. */
  document.getElementById("goog").onclick = async e => {
    if(reg && !policyOk(app)){ askPolicy(); return; }
    if(location.pathname === '/register' || addressKey() === 'contact'){
      try{
        sessionStorage.removeItem('bayan.study');
        if(reg && S.role === 'student') sessionStorage.setItem('bayan.study', JSON.stringify(keepStudy()));
      }catch{}
    }
    const b = e.currentTarget; b.disabled = true;
    rememberContact(addressKey() === 'contact');
    const { error } = await api.signInWithGoogle();
    if(error){ rememberContact(false); b.disabled = false; toast(translate(error.message)); }
    /* ولا شيء بعدها: الصفحة تغادر إلى Google وتعود بجلسةٍ إلى boot. */
  };

  if(reg && S.role === 'teacher') fillSubjects(app, draft.t?.subject);
  else if(reg)                    fillStudy(draft.st);

  /* 🆕 b110 · والتركيزُ يتبع ما انفتح: البريدُ معطَّلٌ قبل اختيار الدور،
     وإنزالُ التركيز على معطَّلٍ يُسقطه إلى أوّل الصفحة بلا خبر. */
  (app.querySelector('fieldset[disabled]')
    ? app.querySelector('#rf_tabs button')
    : document.getElementById("em"))?.focus();
}

/* 🆕 b139 · انتظارُ البوّابة يقع **داخل عمود النموذج**، لا محلَّ الشاشة.

   🔴 وكانت `app.innerHTML = '<div class="status">جار التحقق…</div>'` تمحو
      `#app` كلَّه **و`body` لا يزال يحمل `gate`** — فتذهب شبكةُ `.gatex`
      وتبقى أنماطُ البوّابة المبنيّةُ عليها: ترويسةٌ مخفيّة · غلافٌ بلا
      حشوٍ ولا عرضٍ أقصى · ونصفٌ كحليٌّ في خلفيّة `body`. **وقِيس على
      ١٤٠٠px: سطرٌ وحيدٌ أعلاه صفرٌ ويساره صفرٌ وعرضُه ١٤٠٠ يقطع حدَّ
      النصفين، وتذييلٌ معلَّقٌ وحده عند ٨٦٤.**

   🔑 **والعلّة أنّ `gate` صنفُ تخطيطٍ لا صنفُ لحظة.** فمن محا الشبكةَ
      وأبقاه ورّث أنماطاً لا موضوعَ لها. وبابان لا ثالث: يُرفع الصنفُ
      (وهو ما تفعله `head()` في كلّ شاشةٍ تالية)، أو **تبقى الشبكةُ
      ويُستبدل ما فيها** — وهذا أولى في انتظارٍ يدوم ثانيةً: اللوحةُ
      الكحليّةُ والتذييلُ في مواضعهما، ولا يقفز التخطيطُ ثمّ يعود.

   ⚠️ ولا تُنادى إلا من البوّابة، و`.gate-form` قائمةٌ فيها دائماً.
      والارتدادُ إلى `#app` حارسٌ لا فرعٌ ميّت: **شاشةٌ بلا خبرٍ أسوأ
      من شاشةٍ بخبرٍ في غير موضعه.** */
function gateWait(t){
  const f = app.querySelector('.gate-form');
  (f || app).innerHTML = `<div class="status">${t}</div>`;
}

/* 🆕 b92 · نداءٌ على مربّع الموافقة حين يُردّ فعلٌ لأجله.
   🔴 وسببُه أنّ زرّ Google صار يتصدّر الصفحة والمربّعُ تحت النموذج ⇒
      **رسالةٌ عابرة تُشير إلى ما لا يراه المستخدم**، فيقرأ «وافق» ولا
      يجد على ماذا. ⇒ يُمرَّر إليه ويُومَض ويأخذ التركيز.
   ⚠️ والإيماضُ يُعاد تشغيله: إزالةُ الصنف وحدها لا تُعيد الحركة —
      المتصفّح لا يُعيد تشغيل animation إلا بعد إعادة حساب التخطيط. */
function askPolicy(){
  toast(POLICY_MSG);
  const box = app.querySelector('.pol-ck'); if(!box) return;
  box.scrollIntoView({ behavior:'smooth', block:'center' });
  box.classList.remove('ask'); void box.offsetWidth; box.classList.add('ask');
  app.querySelector('#pol_ok')?.focus({ preventScroll:true });
}

/* 🆕 b110 · ونداءٌ على المنسدلة بالعلّة نفسِها. موضعُها وسطُ النموذج —
   ومن نقر «إنشاء الحساب» وهو في أسفله **لا يراها**، فرسالةٌ عابرة
   تقول «يُختار» ولا تدلّ على أين. ⇒ يُمرَّر إليها وتُومَض وتأخذ
   التركيز، كمربّع الموافقة سواءً بسواء. */
function askGram(){
  toast(GRAM_MSG);
  const box = app.querySelector('#rf_gram'); if(!box) return;
  box.scrollIntoView({ behavior:'smooth', block:'center' });
  box.classList.remove('ask'); void box.offsetWidth; box.classList.add('ask');
  app.querySelector('#rf_g')?.focus({ preventScroll:true });
}

/* مسوّدةُ البوابة — تعيش بين رسمةٍ وأخرى لا أكثر */
let draft = {};
function keepDraft(){
  const g = id => document.getElementById(id)?.value ?? undefined;
  /* 🆕 b334 · وما جاء لأجله يعبر نموذجَ المعلّم ذهاباً وإياباً: هناك لا بطاقات، فيبقى ما حُفظ قبله */
  draft = { em: g('em'), nm: g('nm'), kl: g('kl'), bd: g('bd'), st: keepStudy() ?? draft.st,
            t: { fullName: g('rf_nm'), school: g('rf_sc'),
                 subject: g('rf_sb'), years: g('rf_yr'), note: g('rf_nt') } };
}

/* ═══════════ «ما جئت لأجله»: بطاقتان قبل المنهج (b334 · ق١١ · 444) ═══════════

   🔑 **بطاقتان تُنقر إحداهما، ثمّ ما يخصّها وحده:** «أدرس منهجاً مدرسياً» ⇐ «منهجك» ثمّ «صفّك» كما كانا ·
      «أستعد لاختبار» ⇐ «الاختبار» اختيارٌ متعدّد. وكانت منسدلةً واحدة تخلط منهجاً («البكالوريا المصرية»)
      بصفةٍ («جامعي») بغرضٍ («أخرى»)، فلم يجد من جاء لـIELTS نفسَه فيها.
   🔑 **ولا يُكتب في الشيفرة أيُّ منهجٍ أين:** ما له صفوفٌ منهجٌ مدرسيّ، وما لا صفوفَ له منهجُ «أستعد لاختبار»
      (`444`: المنصّةُ لا تُدخل أحداً بلا منهج، فصار منهجاً بلا صفوف). والاختباراتُ من علامة المادّة (`subjects.exam` · ق٩)
      عبر `signup_subjects` — **فالقائمةُ تُدار من القاعدة لا من هنا**.
   ⚠️ **ولا تظهر البطاقةُ الثانية إلّا ومعها ما تعرضه:** منهجٌ بلا صفوف **و**اختبارٌ معلَّم. وإلّا فالمنهجُ المدرسيّ وحده
      بلا بطاقات — فواجهةٌ تسبق `444` (أو قاعدةٌ بلا اختبارات) لا تعرض بطاقةً فارغة.
   📌 وصيغتا البطاقتين للمتكلّم، فتصلحان للطالب والطالبة بلا `G()`.
   📌 والمكوّنُ واحدٌ لشاشتين: البوّابة وشاشةُ من دخل بـGoogle (`renderGradePicker`) — ونسختان تتفارقان. */
let studyCache = null;    // { school: [المناهج ذات الصفوف], examScale, exams: [{id,name}] } — يُجلب مرّةً في الجلسة

function studyFields(schoolExtra = ''){
  return `
      <div id="sk" class="stk-cards" role="group" aria-label="ما جئت لأجله" hidden>
        <button type="button" class="stk-card" data-k="school" aria-pressed="false">
          <b>أدرس منهجاً مدرسياً</b><span id="sk_s1"></span></button>
        <button type="button" class="stk-card" data-k="exam" aria-pressed="false">
          <b>أستعد لاختبار</b><span id="sk_s2"></span></button>
      </div>
      <div id="sk_school" hidden>
        <label class="fl" style="margin-top:16px" for="cur">منهجك</label>
        <select id="cur"><option value="">— المنهج —</option></select>
        <div id="grwrap">
          <label class="fl" style="margin-top:14px" for="gr">صفّك</label>
          <select id="gr" disabled><option value="">— يُختار المنهج أولاً —</option></select>
        </div>
        <p class="small" id="grnote">يحدّدان المواد التي تظهر لك، ويمكنك تغييرهما لاحقاً</p>
        ${schoolExtra}
      </div>
      <div id="sk_exam" hidden>
        <label class="fl" style="margin-top:16px">الاختبار</label>
        <div id="exs" class="stk-exams" role="group" aria-label="الاختبار"></div>
        <p class="small">يمكنك اختيار أكثر من اختبار.</p>
      </div>`;
}

/* 📌 وما اختير يعبر إعادةَ الرسم (تبديلُ الدور) — كالبريد والاسم في `draft` */
function keepStudy(){
  const box = document.getElementById('sk'); if(!box) return undefined;
  return { k: box.querySelector('[aria-pressed="true"]')?.dataset.k || null,
           ex: [...document.querySelectorAll('#exs [aria-pressed="true"]')].map(b => b.dataset.id),
           cur: document.getElementById('cur')?.value || '', gr: document.getElementById('gr')?.value || '' };
}

// قائمة واحدة للتجربة والبوابة. لا تُحفظ قائمة ناقصة إن فشل طلب الاختبارات.
async function loadStudy(){
  if(!studyCache){
    if(!S.scales.length){
      const { data, error } = await api.academicScales();
      if(error) throw error;
      S.scales = data || [];
    }
    const { data: subs, error } = await api.signupSubjects();
    const options = { school:    S.scales.filter(sc => (sc.levels || []).length),
              examScale: S.scales.find(sc => !(sc.levels || []).length) || null,
              exams:     (subs || []).filter(x => x.exam) };
    if(error) return {...options, examError:true};
    studyCache = options;
  }
  return studyCache;
}

async function fillStudy(keep){
  const cs = document.getElementById("cur"), gs = document.getElementById("gr");
  if(!cs || !gs) return;
  let STUDY;
  try{ STUDY = await loadStudy(); }
  catch{ toast("تعذّر تحميل المناهج"); return; }
  if(STUDY.examError) toast("تعذّر تحميل الاختبارات");
  if(!document.body.contains(cs)) return;                  // رُسمت الشاشةُ ثانيةً قبل أن يصل الجواب
  if(!STUDY.school.length && !STUDY.exams.length){ toast("لا توجد مناهج مُعدّة بعد"); return; }

  const both = STUDY.school.length && STUDY.examScale && STUDY.exams.length;
  const box = document.getElementById('sk');

  // تجميع حسب البلد حين تتعدد
  const byCountry = {};
  STUDY.school.forEach(sc => (byCountry[sc.country||'مناهج'] ||= []).push(sc));
  const many = Object.keys(byCountry).length > 1;
  Object.keys(byCountry).forEach(c=>{
    const target = many ? document.createElement('optgroup') : cs;
    if(many) target.label = c;
    byCountry[c].forEach(sc=>{
      const o = document.createElement('option');
      o.value = sc.id; o.textContent = sc.name;
      target.appendChild(o);
    });
    if(many) cs.appendChild(target);
  });

  /* سطرُ كلّ بطاقةٍ من القاعدة: أسماءُ المناهج المدرسيّة، وأسماءُ الاختبارات — فيعرف كلٌّ بطاقتَه قبل أن ينقر */
  document.getElementById('sk_s1').textContent = STUDY.school.map(sc => sc.name).join('، ');
  document.getElementById('sk_s2').innerHTML   = STUDY.exams.map(x => `<bdi>${esc(x.name)}</bdi>`).join('، ');
  document.getElementById('exs').innerHTML = STUDY.exams.map(x =>
    `<button type="button" data-id="${x.id}" aria-pressed="false"><bdi>${esc(x.name)}</bdi></button>`).join('');   // والزرُّ عربيُّ الاتّجاه: علامةُ ✔ في أوّله لكلّ اسم

  const pick = k => {
    box.querySelectorAll('.stk-card').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.k === k)));
    document.getElementById('sk_school').hidden = k !== 'school';
    document.getElementById('sk_exam').hidden   = k !== 'exam';
  };
  box.querySelectorAll('.stk-card').forEach(b => b.onclick = () => pick(b.dataset.k));
  document.querySelectorAll('#exs button').forEach(b => b.onclick = () =>
    b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')));

  box.hidden = !both;
  cs.onchange = fillLevels;

  // ما عبر إعادةَ الرسم يُعاد، وإلّا فمنهجٌ مدرسيٌّ واحد يُختار تلقائياً
  if(keep?.cur && STUDY.school.some(sc => String(sc.id) === keep.cur)) cs.value = keep.cur;
  else if(STUDY.school.length === 1) cs.value = STUDY.school[0].id;
  fillLevels();
  if(keep?.gr) gs.value = keep.gr;
  document.querySelectorAll('#exs button').forEach(b => {
    if(Array.isArray(keep?.ex) && keep.ex.includes(b.dataset.id)) b.setAttribute('aria-pressed','true');
  });
  if(!both) pick('school');
  else if(['school','exam'].includes(keep?.k)) pick(keep.k);

  function fillLevels(){
    const sc = STUDY.school.find(x=>String(x.id)===cs.value);
    gs.innerHTML = '<option value="">— صفّك —</option>';
    gs.disabled  = !sc;
    if(!sc) return;
    [...sc.levels].sort((a,b)=>a.rank-b.rank).forEach(l=>{
      const o = document.createElement('option');
      o.value = `${sc.id}|${l.id}`; o.textContent = l.name;
      gs.appendChild(o);
    });
  }
}

/* ⇒ { ok, scaleId, levelId, exams, kind } أو { ok: false, msg, at } — وفحصُه بحسب البطاقة: الصفُّ للمدرسيّ، واختبارٌ للثاني */
function readStudy(){
  const k = document.querySelector('#sk [aria-pressed="true"]')?.dataset.k;
  if(k === 'exam'){
    const exams = [...document.querySelectorAll('#exs [aria-pressed="true"]')].map(b => Number(b.dataset.id));
    return exams.length ? { ok: true, kind: 'exam', scaleId: studyCache.examScale.id, levelId: null, exams }
                        : { ok: false, msg: 'الاختبار مطلوب', at: '#exs' };
  }
  if(k === 'school'){
    const g = document.getElementById('gr')?.value || '';
    if(!g) return { ok: false, msg: 'صفّك الدراسي مطلوب', at: document.getElementById('cur')?.value ? '#gr' : '#cur' };
    const [sc, lv] = g.split('|');
    return { ok: true, kind: 'school', scaleId: Number(sc), levelId: lv ? Number(lv) : null, exams: [] };
  }
  return { ok: false, msg: 'يُختار أحد الخيارين: منهج مدرسي أو اختبار', at: '#sk' };
}

/* ونداءٌ على ما نقص بعلّة `askGram`: موضعُه وسطَ النموذج، ومن نقر «إنشاء الحساب» في أسفله لا يراه */
function askStudy(r){
  toast(r.msg);
  const el = document.querySelector(r.at); if(!el) return;
  el.scrollIntoView({ behavior:'smooth', block:'center' });
  el.classList.remove('ask'); void el.offsetWidth; el.classList.add('ask');
  (el.matches('select') ? el : el.querySelector('button'))?.focus({ preventScroll:true });
}

async function submitGate(){
  const reg = S.gate==="register";
  const em  = (document.getElementById("em").value||"").trim();
  const pw  = (document.getElementById("pw").value||"").trim();
  if(!em || !pw){ toast("البريد وكلمة المرور مطلوبان"); return; }
  if(pw.length < 6){ toast("كلمة المرور ٦ أحرف على الأقل"); return; }
  if(reg && !policyOk(app)){ askPolicy(); return; }

  /* 🆕 123 · الامتناعُ **قبل تفرّع الدور**: الخطوتان تجمعان الدورَ
     والصيغة، فلو فُحصتا في كلّ فرعٍ وحده لسقطتا من أحدهما يوماً.
     ⚠️ و`gramG` وحدها تكفي حارساً: القفلُ لا يُفتح قبل نقرة الدور،
        **فلا تُكتب صيغةٌ بغير دورٍ مختار**. */
  if(reg && !S.gramG){ askGram(); return; }

  /* 🆕 b90 · مسارُ المعلّم يتفرّع هنا وحده — والدخولُ واحدٌ للدورين
     ولا يُسأل فيه عن دور: الدورُ صفةٌ في profiles تُقرأ **بعد**
     المصادقة، ولو سُئل عنه عند الدخول لصار سؤالاً يُجاب عنه ولا أثرَ
     لجوابه — يختار «معلم» فيدخل طالباً، فيظنّ العطلَ في حسابه. */
  if(reg && S.role === 'teacher') return submitTeacherGate(em, pw);

  const nm = (document.getElementById("nm")||{}).value || "";
  const bd = (document.getElementById("bd")||{}).value || "";
  if(reg && !nm.trim()){ toast("الاسم مطلوب — وهو ما يظهر في التقارير"); return; }
  /* 🆕 b240 · إجباريٌّ بحارس القاعدة نفسِه (`birthProblem` · ui.js) — ويُردّ قبل أن يُنشأ الحساب: بلا جلسةٍ يُختم
     عند أوّل دخول، وتاريخٌ يردّه الحارسُ يومئذٍ يضيع بصمت */
  const bdErr = reg ? birthProblem(bd) : null;
  if(bdErr){ toast(bdErr); focusDateField('bd'); return; }
  /* 🆕 b334 · وما جاء لأجله بعد الميلاد — بترتيب الشاشة (ق١١). ومدرستُه للبطاقة الأولى وحدها: حقلُها فيها */
  const st = reg ? readStudy() : null;
  if(st && !st.ok){ askStudy(st); return; }
  const kl = st?.kind === 'school' ? (document.getElementById("kl")||{}).value || "" : "";
  const scaleId = st?.scaleId ?? null, levelId = st?.levelId ?? null;

  gateWait("جار التحقق…");
  const r = reg
    ? await api.signUp(em, pw, nm.trim(), kl.trim(), scaleId, levelId, POLICY_VERSION, S.gramG, bd || null, st.exams)
    : await api.signIn(em, pw);

  if(r.error){ renderGate(translate(r.error.message)); return; }

  /* 🆕 b91 · الختمُ يقع ساعةَ توجد الجلسة — وقبل أيّ شاشةٍ تالية.
     وبلا جلسةٍ يُؤجَّل إلى أوّل دخول: `boot` تختمه لمن لم يُختم له. */
  if(reg && r.data.session) await api.acceptPolicy(POLICY_VERSION);

  // جلسة فورية (تأكيد البريد معطّل) → احفظ الصف الآن
  if(reg && r.data.session && scaleId){
    const { data:g1, error:e1 } = await api.setMyGrade(scaleId, levelId);
    if(e1 || !g1?.ok) toast(e1?.message || g1?.error || "تعذّر حفظ الصف");
  }
  if(reg && !r.data.session){
    S.gate = "login";
    renderGate("تم إنشاء حسابك ✔ رابط التفعيل في بريدك — يُضغط ثمّ يُسجَّل الدخول.");
    return;
  }
  await boot();
}

/* 🆕 b90 · تسجيل المعلّم من البوابة الموحّدة
   🔓 وحلّ محلّ renderTeacherSignup/submitTeacher: لا `pending_teacher`
      ولا «⏳ طلبك قيد المراجعة» — الدورُ يُمنح فوراً، **والتأليفُ لا
      يُمنح إلا بشهادةٍ** (120). واللوحةُ القديمة تبقى في القاعدة. */
async function submitTeacherGate(em, pw){
  if(!policyOk(app)){ askPolicy(); return; }
  const f = readTeacher(app);
  if(!f.ok){ toast(f.msg); return; }

  keepDraft();
  gateWait("جار إنشاء الحساب…");

  /* بريدٌ مسجَّلٌ سلفاً: يُدخَل به بدل أن يُردّ — فمن سجّل طالباً ثمّ
     عاد معلّماً لا يُطلب منه بريدٌ ثانٍ. وخطأُ كلمة المرور يُقال. */
  let r = await api.signUpTeacher(em, pw, f.v.fullName, POLICY_VERSION, S.gramG);
  if(r.error && /already registered/i.test(r.error.message)){
    r = await api.signIn(em, pw);
    if(r.error){ renderGate("هذا البريد مسجّل — وكلمة المرور غير صحيحة"); return; }
  } else if(r.error){ renderGate(translate(r.error.message)); return; }

  /* ⚠️ بلا جلسةٍ لا تُنادى `register_teacher` — وما كُتب في النموذج
     يضيع. ⇒ `wants_teacher` تحفظ النيّة، و`renderTeacherDetails`
     تستأنف عند أوّل دخول. وهي الحالةُ الوحيدة التي بقي الانقسامُ لها. */
  if(!r.data.session){
    S.gate = "login";
    renderGate("أُنشئ حسابك ✔ يُفعَّل بريدك ثمّ يُسجَّل الدخول لإكمال بيانات المعلّم.");
    return;
  }

  await api.acceptPolicy(POLICY_VERSION);

  const { data, error } = await api.registerTeacher(f.v);
  if(error || !data?.ok){
    /* الحسابُ أُنشئ والجلسةُ قائمة — فلا يُعاد إلى البوابة، بل إلى
       شاشة التفاصيل برسالتها. وإعادتُه إلى البوابة تُوهمه أنّ حسابه
       لم يُنشأ فيُعيد التسجيل بالبريد نفسه. */
    return renderTeacherDetails(error?.message || data?.error);
  }

  draft = {};
  await boot();
}


/* ═══════════ ②-أ إكمالُ الملفّ بعد الدخول بمزوّد ═══════════

   🔑 شاشةُ اختيارٍ لا نموذج: الدورُ يُسأل عنه هنا كما يُسأل في البوابة
      — **بالمكوّن نفسِه** (`roleTabs`) — ثمّ يُساق صاحبُه إلى الشاشة
      التي تخصّه. ولا تُنسخ حقولُ الطالب ولا المعلّم هنا: لكلٍّ شاشتُه
      القائمة، وهذه تختار بينهما.
   ⚠️ والموافقةُ تُعرض **إن لم تكن قد خُتمت** — فمن نقرها في البوابة ثمّ
      انطلق إلى Google لا يُسأل مرّتين، ومن دخل من زرّ «الدخول» بلا
      مربّعٍ يُسأل هنا. */

export function renderCompleteProfile(msg){
  S.role ||= 'student';
  nav();   // 🆕 b167 · التهيئةُ بلا قسم: 'subjects' كانت تمحو الرابطَ قبل أن يُبلَغ (ui.js · PATHS)
  head("أهلاً بك في بيان", S.prof?.full_name || '');
  const need = !S.prof?.policy_accepted_at;

  app.innerHTML = `
    ${msg ? `<div class="err"><b>تنبيه</b>${esc(plainErr(msg))}</div>` : ''}
    <div class="card">
      <div class="line" style="color:var(--text);font-size:var(--fs-read)">
        قبل أن نبدأ — من أنت في بيان؟</div>
      <div style="margin-top:14px">${roleTabs(S.role, S.rolePicked)}</div>
      <div class="line">${S.role === 'teacher'
        ? 'نسألك بعدها عن مادّتك ومدرستك، وتظهر لطلابك في «اختيار معلمك».'
        : 'نسألك بعدها عن منهجك وصفّك أو عن اختبارك، لتظهر لك موادّك.'}</div>

      ${/* 🆕 b110 · **والشاشتان على قاعدةٍ واحدة:** الدورُ يقفل ما بعده،
            والصيغةُ **مفصولةٌ عنه بسطرٍ ناطق** لا ملاصقة. ولولا الفصلُ
            لعادت الأربعةُ المتجاورة التي نُقضت في `b108`. وعنوانُ
            الشاشة «من أنت في بيان؟» يُغني عن سطر «اختر دورك لتبدأ»
            الذي في البوابة — **وتكرارُ الإرشاد يُضعفه**. */''}
      <fieldset class="gate-lk" ${S.rolePicked ? '' : 'disabled'}>
        ${gramSelect(S.role, S.gramG ?? S.prof?.gram_gender ?? null)}
        ${need ? policyCheck() : ''}
      </fieldset>
    </div>
    <div class="nav" style="margin-top:16px">
      <button class="btn primary" id="cp_go" ${S.rolePicked ? '' : 'disabled'}>متابعة ←</button>
    </div>`;

  wireRoleTabs(app, r => {
    S.role = r; S.rolePicked = true; renderCompleteProfile(msg);
  });
  wireGram(app, g => { S.gramG = g; });

  document.getElementById("cp_go").onclick = async e => {
    /* 🆕 123 · **المدخلُ الثاني — وهو الذي يُغفل لأنّه حديث (⑤).** من
       سجّل بـGoogle ولم يُسأل هنا يخرج بـ`null` إلى الأبد، والمحفِّزُ
       لا يعرف صيغتَه: لا بياناتِ وصفية عبرت، إنّما مطالبةُ المزوّد. */
    if(!S.gramG){ askGram(); return; }
    if(need && !policyOk(app)){ toast(POLICY_MSG); return; }
    const b = e.currentTarget; b.disabled = true; b.textContent = '…';

    if(need){
      const { data, error } = await api.acceptPolicy(POLICY_VERSION);
      if(error || !data?.ok){
        b.disabled = false; b.textContent = 'متابعة ←';
        toast(error?.message || data?.error || 'تعذّر تسجيل الموافقة'); return;
      }
      S.prof.policy_accepted_at = data.at;
    }

    /* والصيغةُ تُكتب **قبل** الانتقال — والشاشةُ التالية تخاطب صاحبَها،
       فكتابتُها بعدها تعني أنّ أوّل ما يقرؤه محايدٌ ثمّ يتغيّر. */
    const { error: eg } = await api.setMyGram(S.user.id, S.gramG);
    if(eg){
      b.disabled = false; b.textContent = 'متابعة ←';
      toast('تعذّر حفظ صيغة المخاطبة — ' + eg.message); return;
    }
    S.prof.gram_gender = S.gramG;

    if(S.role === 'teacher') return renderTeacherDetails();
    renderGradePicker();
  };
  scrollTop();
}


/* ═══════════ ②-ب تفاصيل المعلّم — بعد الجلسة لا قبلها ═══════════
   🔑 وهي الشاشةُ نفسُها التي يصلها داخلُ Google: الدورُ يُختار في
      البوابة أو بعد OAuth، **والحقولُ واحدة** — مكوّنٌ واحد في
      `role_form.js` لا نسختان. */

export function renderTeacherDetails(msg){
  nav();   // 🆕 b167 · التهيئةُ بلا قسم: 'subjects' كانت تمحو الرابطَ قبل أن يُبلَغ (ui.js · PATHS)
  head("إكمال بيانات المعلّم", S.prof?.full_name || '');
  app.innerHTML = `
    ${msg ? `<div class="err"><b>تنبيه</b>${esc(plainErr(msg))}</div>` : ''}
    <div class="card">
      <div class="line">تظهر هذه البيانات لطلابك في شاشة «اختيار معلمك».</div>
      ${teacherFields({ fullName: S.prof?.full_name }, { name:false })}
    </div>
    <div class="nav" style="margin-top:16px">
      <button class="btn primary" id="td_ok">متابعة</button>
    </div>`;

  fillSubjects(app);
  document.getElementById("td_ok").onclick = async e => {
    const f = readTeacher(app, { name:false, fullName: S.prof?.full_name });
    if(!f.ok){ toast(f.msg); return; }

    const b = e.currentTarget; b.disabled = true; b.textContent = '…';
    const { data, error } = await api.registerTeacher(f.v);
    b.disabled = false; b.textContent = 'متابعة';

    if(error){ toast(error.message); return; }
    if(!data?.ok){ renderTeacherDetails(data.error); return; }
    await boot();
  };
  scrollTop();
}


/* ═══════════ ②-ب شهادةُ التأليف — خطوةُ بريدٍ خاصّة بالمعلّم ═══════════

   🔑 ولماذا خطوةٌ مستقلّة لا `email_confirmed_at`: ذاك تابعٌ لإعداد
      `Confirm email` العامّ — لا يميّز الأدوار، وإن عُطّل صار كلُّ بريدٍ
      «مؤكَّداً» لحظةَ التسجيل فيسقط الحارسُ. (120)
   🔒 والواجهةُ **تطلب** الشهادة ولا تمنحها: `mark_author_verified`
      تقرأ طريقةَ الجلسة من `auth.mfa_amr_claims` — جدولُ المصادِق. */

export function renderVerifyAuthor(msg){
  nav();   // 🆕 b167 · التهيئةُ بلا قسم: 'subjects' كانت تمحو الرابطَ قبل أن يُبلَغ (ui.js · PATHS)
  head("بريدك", S.prof?.full_name || '');
  app.innerHTML = `
    ${msg ? `<div class="err"><b>تنبيه</b>${esc(plainErr(msg))}</div>` : ''}
    <div class="card">
      <div class="line" style="color:var(--text);font-size:var(--fs-read)">
        حسابك مفعّل كمعلّم — ويبقى <b>التأليف</b> معلّقاً على خطوة واحدة.</div>
      <div class="line" style="margin-top:8px">
        نرسل رمزاً إلى <b dir="ltr">${esc(S.user?.email || '')}</b>.
        وهي الخطوة التي تُثبت أنّ البريد بريدُك — ولا علاقة لها بتفعيل
        الحساب عند التسجيل.</div>

      <div class="nav" style="margin-top:16px">
        <button class="btn primary" id="va_send">إرسال الرمز</button>
      </div>

      <div id="va_step" hidden>
        <label class="fl" style="margin-top:16px">الرمز الذي وصلك</label>
        <input type="text" id="va_code" dir="ltr" inputmode="numeric"
               autocomplete="one-time-code" placeholder="٦ أرقام">
        <div class="nav" style="margin-top:12px">
          <button class="btn primary" id="va_ok">تأكيد</button>
          <button class="btn ghost" id="va_again">إعادة الإرسال</button>
        </div>
      </div>

      <p class="small">ويمكنك تصفّح المنصّة الآن — التأليف وحده ينتظر.</p>
    </div>
    <div class="nav" style="margin-top:14px">
      <button class="btn ghost" id="va_skip">لاحقاً</button>
    </div>`;

  const $ = id => document.getElementById(id);
  const send = async b => {
    b.disabled = true;
    const { error } = await api.sendEmailOtp(S.user.email);
    b.disabled = false;
    if(error){ toast(translate(error.message)); return; }
    $('va_step').hidden = false; $('va_code').focus();
    toast("أُرسل الرمز إلى بريدك");
  };

  $('va_send').onclick    = e => send(e.currentTarget);
  $('va_again').onclick   = e => send(e.currentTarget);
  $('va_skip').onclick    = () => addressKey() === 'contact' ? landing(loadTeacher) : loadTeacher();
  $('va_code').onkeydown  = e => { if(e.key === 'Enter') $('va_ok').click(); };

  $('va_ok').onclick = async e => {
    const code = ($('va_code').value || '').replace(/\s/g, '');
    if(!code){ toast("الرمز مطلوب"); return; }
    const b = e.currentTarget; b.disabled = true; b.textContent = '…';

    const { error } = await api.verifyEmailOtp(S.user.email, code);
    if(error){ b.disabled = false; b.textContent = 'تأكيد';
               toast(translate(error.message)); return; }

    /* 🔑 والشهادة تُطلب من القاعدة بعد أن صارت الجلسةُ جلسةَ رمز —
       فهي التي تقرأ الطريقة، لا هذه الشاشة. */
    const { data, error: e2 } = await api.markAuthorVerified();
    b.disabled = false; b.textContent = 'تأكيد';

    if(e2){ toast(e2.message); return; }
    if(!data?.ok){
      /* 🔴 ويُقال السببُ بنصّه لا «تعذّر»: الرسالةُ الغامضة تُبقي
         المعلّم يعيد المحاولة على ما لا يُصلحه. */
      renderVerifyAuthor(data?.error || 'تعذّر إتمام التحقّق'); return;
    }
    toast("اكتمل التحقّق — صار لك التأليف");
    await boot();
  };
}

export function translate(m){
  if(/Invalid login/i.test(m))       return "البريد أو كلمة المرور غير صحيحة";
  if(/Token has expired|expired/i.test(m)) return "انتهت صلاحية الرمز — يُطلب رمز جديد";
  if(/Invalid token|otp/i.test(m))   return "الرمز غير صحيح — يُراجَع أو يُطلب غيره";
  if(/rate limit|too many/i.test(m)) return "أكثرت من الطلب — انتظار قليل ثمّ إعادة المحاولة";
  if(/already registered/i.test(m))  return "هذا البريد مسجّل بالفعل — فالدخول لا التسجيل";
  if(/Email not confirmed/i.test(m)) return "يُفعَّل بريدك أولاً من رابط التفعيل";
  /* 🆕 b338 · وانقطاعُ الاتصال («Failed to fetch» …) بكلام الناس — والتعليلُ عند `plainErr` (ui.js).
     ⚠️ وصندوقُ البوّابة نفسُه لا يمرّ بها: كلُّ ما يبلغه يمرّ بهذه الدالّة أو نصٌّ عربيٌّ مكتوب. */
  return plainErr(m);
}

/* ═══════════ ② الإقلاع ═══════════ */

// قد يعود مزوّد الدخول إلى جذر الموقع في تبويبة أخرى. نحفظ وقت الطلب وحده
// على الأصل نفسه، ونستعيد مساراً ثابتاً مرة واحدة قبل شاشات التهيئة.
const contactIntent = 'bayan.contact.googleAt';
function rememberContact(wanted){
  try{
    if(wanted) localStorage.setItem(contactIntent, String(Date.now()));
    else localStorage.removeItem(contactIntent);
  }catch{} // يبقى رابط /contact المباشر صالحاً عند حظر التخزين.
}

function restoreContact(user){
  let since;
  try{ since = Number(localStorage.getItem(contactIntent)); }catch{ return; }
  if(!since) return;
  const elapsed = Date.now() - since;
  if(elapsed < 0 || elapsed > 10 * 60 * 1000){
    rememberContact(false);
    return;
  }
  // لا تقطع رابط درس أو اختبار، ولا تستعمل جلسة أقدم من طلب التواصل.
  if(addressKey() === 'contact'){ rememberContact(false); return; }
  if(location.pathname !== '/' || location.hash) return;
  const google = user.app_metadata?.provider === 'google' || user.app_metadata?.providers?.includes('google');
  if(!google || !(Date.parse(user.last_sign_in_at) >= since - 30000)) return;
  rememberContact(false);
  history.replaceState(history.state, '', '/contact');
}

/* 🆕 b166 · بيتُ كلّ دورٍ يمرّ من هنا: من جاء بعنوان قسمٍ يفتحه دورُه بلغه،
   وإلّا فبيتُ دوره — **والعنوانُ يُردّ إلى «/»** فلا يبقى اسمُ قسمٍ فوق
   شاشةِ غيره (طالبٌ على /grading مثلاً). ثمّ nav() تكتب عنوانَ البيت.
   🔑 **ولا يُلمَس مسلكُ التهيئة قبله:** من لم يختر صفَّه أو لم يؤكّد بريدَه
      يبلغ شاشتَها أوّلاً، والعنوانُ ينتظره — فيصل إلى قسمه بعدها.
   📌 والدخولُ بـGoogle يعود إلى العنوان نفسه (`redirectTo` في api.js
      يُبنى من `location.pathname`)، فالرابطُ يعبر البوّابة. */
function landing(home){
  if(addressKey()==='contact' && new URLSearchParams(location.search).has('signup')){
    history.replaceState(history.state, '', '/contact');
  }
  if(openAddress()) return;            // 🆕 b167 · القسمُ أو المادّةُ أو الدرس — ما يسمّيه العنوان
  if(location.pathname !== '/') history.replaceState(null, '', '/');
  return home();
}

export async function boot(){
  const { data:{ user } } = await api.currentUser();
  if(!user){
    if(isTeachersPage()){
      try {
        const { showTeachers } = await import('./teachers_welcome.js');
        showTeachers();
      }catch(error){
        console.error(error);
        renderGate('تعذّر عرض صفحة المعلّمين. يمكنك الدخول أو إنشاء حساب هنا.');
      }
      return;
    }
    if(location.pathname === '/try'){
      try{
        const { showTrial } = await import('./try.js');
        showTrial({ loadStudy, google: GOOGLE_SVG, register(st){
          draft.st = st;
          S.role = 'student'; S.rolePicked = true; S.gate = 'register';
          history.replaceState(null, '', '/register');
          renderGate();
          window.scrollTo(0,0);
        }});
      }catch(error){
        console.error(error);
        renderGate('تعذّر فتح التجربة. يمكنك الدخول أو إنشاء حساب هنا.');
      }
      return;
    }
    /* صفحة الزائر عند الجذر وحده. روابط الدروس والاختبارات تعبر بوّابتها
       المعتادة، ومن عاد بجلسة صالحة يبلغ بيته بلا ومضة من صفحة التعريف. */
    if(location.pathname === '/' && !location.hash && !new URLSearchParams(location.search).has('code')){
      try {
        const { showWelcome } = await import('./welcome.js');
        showWelcome();
      } catch(error) {
        console.error('تعذّر عرض صفحة التعريف', error);
        renderGate('تعذّر عرض صفحة التعريف. يمكنك الدخول أو إنشاء حساب هنا.');
      }
      return;
    }
    // يحتفظ المسار بوجهة المراسلة عند تبديل البوّابة أو العودة من Google.
    if(addressKey() === 'contact'){
      S.gate = new URLSearchParams(location.search).get('signup') === '1' ? 'register' : 'login';
      S.rolePicked = false;
    }
    if(location.pathname === '/register'){
      S.gate = 'register';
      S.role = new URLSearchParams(location.search).get('role') === 'teacher' ? 'teacher' : 'student';
      S.rolePicked = true;
    }
    /* 🆕 b336 · زائرُ رابط الاختبار (/ielts …) يُستقبَل بالتسجيل لا بالدخول: طالباً، و«أستعد لاختبار» مختارةً ومعها اختبارُه.
       ومرّةً واحدة (`linkGate`): من انتقل بعدها إلى «دخول» أو خرج لا يُعاد إلى التسجيل. والتعليلُ عند `LINK` */
    const x = linkGate ? await LINK : null;
    if(x){ linkGate = false; S.gate = 'register'; S.role = 'student'; S.rolePicked = true; draft.st = { k: 'exam', ex: [String(x.id)] }; }
    renderGate(); return;
  }
  S.user = user;
  restoreContact(user);
  if(location.pathname === '/register' || addressKey() === 'contact'){
    try {
      const saved = sessionStorage.getItem('bayan.study');
      sessionStorage.removeItem('bayan.study');
      if(saved) draft.st = JSON.parse(saved);
    }catch{}
  }

  const { data:p, error:eProf } = await api.myProfile(user.id);
  S.prof = p || { full_name:'طالب', role:'student' };

  const { data:ri, error:eRole } = await api.myRole();
  if(eProf || eRole){
    /* 🆕 b139 · و`head("")` ترفع `gate`: هذا المسلك يُبلَغ **بعد نجاح
       التسجيل** و`boot` لم تُنادِ `head()` بعدُ، فكان الصندوق يرث علّةَ
       `gateWait` نفسَها — أنماطُ بوّابةٍ بلا شبكتها. وهنا تُرفع ولا
       تبقى: هذه نهايةُ مسلكٍ لا انتظارُ ثانية. */
    head("");
    app.innerHTML = errBox(eProf || eRole, 'تحميل حسابك')
      + `<div class="nav"><button class="btn ghost" id="out">خروج</button></div>`;
    document.getElementById("out").onclick = signOut; return;
  }
  S.roleInfo = ri || { role: S.prof.role };
  const role = S.roleInfo.role;
  const meta = user.user_metadata || {};

  /* 🆕 b91 · موافقةٌ وقعت ولم تُختَم: حين يكون «تأكيد البريد» مفعَّلاً
     لا توجد جلسةٌ لحظةَ التسجيل. فالنيّةُ عبرت في البيانات الوصفية،
     وتُختَم هنا عند أوّل جلسة. **وإلا ضاعت موافقةٌ وقعت فعلاً.** */
  if(!S.prof.policy_accepted_at && meta.policy_version){
    await api.acceptPolicy(meta.policy_version);
    S.prof.policy_accepted_at = new Date().toISOString();
    S.prof.policy_version = meta.policy_version;   // 🆕 b240 · تُقارَن أدناه — نسخةُ التسجيل قد تسبق الحاليّة
  }

  /* 🆕 123 · وصيغةُ المخاطبة تُختَم بالمسلك نفسِه وللسبب نفسِه —
     وهو ما أغنى عن تعديل `handle_new_user` (رأس `sql/123`).
     ⚠️ **وقبل أوّل رسم:** كلُّ شاشةٍ بعدها تخاطب صاحبَها، فلو خُتمت
        بعد الرسم لقرأ أوّلَ سطرٍ بصيغةٍ ثمّ رآه يتغيّر.
     🔑 وتُنتظَر (`await`) خلافاً لـ`refreshCounts` أدناه: الرقمُ يلحق
        بالشاشة، **والخطابُ لا يلحق بها**. */
  await api.sealGram(user.id, S.prof, meta);

  /* 🆕 b240 · وتاريخُ الميلاد بالمسلك نفسِه (207) — ثمّ يُمحى من بيانات الحساب (`sealBirth`) */
  await api.sealBirth(meta);

  /* 🆕 b240 · **نسخةُ السياسة تُقارَن** — وكان رأسُ policy.js يعد بها ولا شيفرة: من وافق على نسخةٍ قبل
     الحاليّة (أو لم يوافق قطّ) يُعرض عليه ما تغيّر ويوافق قبل أيّ شاشة. **ولكلّ دور:** السياسةُ واحدة.
     ⚠️ ويُستثنى حسابُ المزوّد الذي لم يُكمل ملفَّه: شاشتُه (`renderCompleteProfile`) تسأل الموافقةَ في موضعها. */
  const fresh = (user.app_metadata || {}).provider !== 'email' && !S.prof.scale_id && role === 'student'
             && !S.prof.policy_accepted_at;
  if(!fresh && S.prof.policy_version !== POLICY_VERSION) return renderPolicyUpdate();

  /* الأعداد تُجلب مرّةً هنا لا في كل شاشة — والشارات تُدهَن حين تصل.
     وبلا await عمداً: الشاشة لا تنتظر رقماً، و paintCounts تلحق بها. */
  refreshCounts();

  /* 🔓 b90 · pending_teacher لم يعد يُنتَج: register_teacher تمنح الدور
     فوراً. وتبقى الشاشة لحسابٍ قديمٍ إن وُجد — ولا يوجد اليوم. */
  if(role === 'pending_teacher') return renderPending();
  if(role === 'admin')           return landing(loadStudents);
  /* 🆕 b90 · والمعلّمُ بلا شهادةٍ يُساق إلى خطوتها — **ولا يُحجب عن
     المنصّة**: التأليفُ وحده ينتظر، ومن حُجب كلُّه ظنّ حسابَه معطّلاً. */
  if(role === 'teacher'){
    /* 🆕 b91 · محاولةٌ صامتةٌ واحدة قبل عرض شاشة الرمز: جلسةٌ نشأت
       بمزوّدٍ (Google) أو برمزِ بريدٍ تُمنح الشهادةَ من نفسها.
       🔑 **ولا استثناءَ في الواجهة لـGoogle:** الدالّة تقرأ طريقةَ
          الجلسة من `auth.mfa_amr_claims` فتقرّر — والعميلُ لا يقول
          «أنا Google»، وقولُه لا يُصدَّق أصلاً. وجلسةُ كلمةِ المرور
          تُردّ فتظهر الشاشة كما ينبغي. */
    if(!S.prof.author_verified_at){
      const { data: mv } = await api.markAuthorVerified();
      if(mv?.ok) S.prof.author_verified_at = mv.at;
    }
    return S.prof.author_verified_at ? landing(loadTeacher) : renderVerifyAuthor();
  }

  /* 🆕 b90 · نيّةُ التعليم تعبر الفجوة: من أنشأ حسابه معلّماً ثمّ ترك
     شاشةَ التفاصيل يعود إليها هنا. **ولولاها لبقي طالباً بلا بابٍ
     يعود منه** — إذ سقط رابط «انضم كمعلم» حين دُمج في البوابة. */
  if(meta.wants_teacher) return renderTeacherDetails();

  /* 🆕 b91 · داخلٌ بمزوّدٍ لم يختر دوره بعد ⇒ شاشةُ الاختيار.
     🔑 والشرطُ بالمزوّد لا بنقص الصفّ: مسجِّلُ البريد اختار دورَه في
        البوابة، فسؤالُه ثانيةً يُقرأ شكّاً فيما قاله. */
  if((user.app_metadata || {}).provider !== 'email' && !S.prof.scale_id)
    return renderCompleteProfile();

  // طالب بلا منهج: طبّق ما اختاره عند التسجيل، وإلا اسأله.
  if(!S.prof.scale_id){
    if(meta.scale_id){
      const { data:g } = await api.setMyGrade(
        Number(meta.scale_id), meta.level_id ? Number(meta.level_id) : null);
      if(g?.ok){
        S.prof.scale_id = Number(meta.scale_id);
        S.prof.level_id = meta.level_id ? Number(meta.level_id) : null;
      }
    }
    if(!S.prof.scale_id) return renderGradePicker();
  }

  /* 🆕 b334 · و«اختباراتي» بالمسلك نفسِه (444): تُختم عند أوّل دخولٍ ثمّ تُمحى من بيانات الحساب (`sealExams`).
     🔑 **ومن اختار اختباراً واحداً يصله مباشرةً (ق١٠):** IELTS ⇐ تمهيدُ تحديد المستوى · STEP ⇐ دروسها · القدرات ⇐ شعبتُها —
        وكلُّها بابُ المادّة نفسُه (`reenterSubject`)، فلا تفرّعَ هنا باسم اختبار. **وأكثرُ من واحد ⇐ الرئيسة.**
     📌 ومرّةً واحدة: البيتُ في الدخول التالي هو البيت (`landOn` تُستهلك). والعنوانُ إن سمّى شيئاً أولى (`landing`). */
  const ex = await api.sealExams(meta);
  if(ex?.length === 1) landOn = ex[0].id;
  if(landOn){ const id = landOn; landOn = null; return landing(() => reenterSubject(id)); }

  landing(loadList);
}

/* 🆕 b334 · الاختبارُ الذي يُوصَل إليه بعد التسجيل — تكتبه شاشةُ الصفّ أو ختمُ أوّل دخول، و`boot` تستهلكه */
let landOn = null;

/* ═══════════ 🆕 b336 · رابطُ الاختبار: bayanclass.com/ielts · /step · /qudurat (٣·٤ · 445) ═══════════

   🔑 **والاسمُ من القاعدة** (`subjects.slug` عبر `signup_subjects`، المفتوحةِ للزائر): لا يُكتب هنا اسمُ اختبارٍ ولا رقمُ مادّة (ق٩)،
      واختبارٌ جديدٌ يُعطى رابطَه هناك. **ويُقرأ للمادّة المعلَّمة وحدها** (`exam`).
   🔑 **ثلاثةُ مسالكَ وكلُّها أبوابٌ قائمة، لا شاشةَ جديدة:**
      ① زائرٌ بلا حساب ⇐ التسجيلُ طالباً، و«أستعد لاختبار» مختارةً ومعها اختبارُه (`boot`) — ثمّ يجري كما جرى في b334:
         القائمةُ تعبر في بيانات الحساب، وأوّلُ دخولٍ بعد التفعيل يوصله إليه (ق١٠). 🔴 **فالرابطُ لا يعبر رسالةَ التفعيل**
         (تفتح جذرَ الموقع — قِيس ٢١ ديسمبر)، **والذي يعبر اختيارُه في النموذج.**
      ② داخلٌ بـGoogle ⇐ يعود إلى العنوان نفسه (`redirectTo`)، فشاشةُ «خطوة أخيرة» تُفتح على الاختبار نفسِه (`renderGradePicker`).
      ③ طالبٌ له حساب ⇐ بابُ الاختبار إن كان يراه (`reenterSubject`)، وإلّا فملفُّه عند قرص الاختبار: **يضيفه بنقرةٍ وحفظ —
         والرابطُ لا يكتب في قائمته شيئاً**: نقرةٌ على رابطٍ في رسالةٍ ليست قراراً. والمعلّمُ والمديرُ إلى بيتهما (حارسُ القسم `keyAllowed`).
   ⚠️ **ولا يزاحم عنواناً قائماً:** يُقرأ الاسمُ حين لا يسمّي العنوانُ قسماً (`addressKey`)، فـ/subjects · /profile … أولى منه أبداً.
   📌 وعنوانٌ مجهول (/foo) يجري كما كان: البوّابةُ للزائر، والبيتُ وعنوانُه «/» لصاحب الحساب. */
let LINK = Promise.resolve(null);    // { id, name, slug } للاختبار الذي يسمّيه العنوان — يُقرأ مرّةً عند الفتح (`start`)
let linkGate = true;

/* الاسمُ في العنوان إن كان مقطعاً واحداً لا يسمّي قسماً — قبل أن يُسجَّل نمطُه */
function isTeachersPage(){
  return location.pathname === '/teachers' || location.pathname === '/teachers/';
}
function linkSlug(){
  if(isTeachersPage() || ['/login', '/register', '/try'].includes(location.pathname)) return null;
  const m = /^\/([a-z][a-z0-9-]{1,30})$/.exec(location.pathname.replace(/\/+$/, ''));
  return m && !addressKey() ? m[1] : null;
}

const linkKeep = async () => { const x = await LINK; return x ? { k: 'exam', ex: [String(x.id)] } : undefined; };

/* ③ — وتُسجَّل نمطاً عميقاً (`registerDeep`)، فتمرّ بحارس القسم وبـ`landing` كما يمرّ رابطُ المادّة */
async function openExamLink(){
  const x = await LINK;
  if(!x){ history.replaceState(null, '', '/'); return loadList(); }
  return reenterSubject(x.id, async () => {
    await loadProfile();
    const pill = document.querySelector(`#pfExams [data-id="${x.id}"]`);
    if(!pill) return;
    toast(`يمكنك إضافة ${x.name} إلى اختباراتك من هنا`);
    pill.scrollIntoView({ behavior: 'smooth', block: 'center' });
    pill.classList.remove('ask'); void pill.offsetWidth; pill.classList.add('ask');
    pill.focus({ preventScroll: true });
  });
}

/* ═══════════ ②-ب نسخةٌ جديدة من سياسة الخصوصية (b240) ═══════════

   🔑 **تعرض ما تغيّر قبل المربّع** (`POLICY_CHANGES`): «وافقت» على نصٍّ لم يُعرض جديدُه إقرارٌ مبهم — وهو ما يمنعه
      رأسُ policy.js في المربّع نفسِه. ومن لم يوافق قطّ يُسأل بالجملة المعتادة بلا قائمة: لا جديدَ عنده، كلُّها جديد.
   🔑 **ولا تجاوزَ ولا تأجيل:** الموافقةُ شرطُ المتابعة كما في التسجيل، والبابُ الآخر «خروج» — والحذفُ في ملفّه
      (§٩ من السياسة). **وسياسةٌ تُتجاوز بنقرةٍ لا تُطلب موافقتُها أصلاً.** */
export function renderPolicyUpdate(){
  bar.innerHTML = "";
  head("سياسة الخصوصية", S.prof?.full_name || '');
  const had = !!S.prof?.policy_accepted_at;
  app.innerHTML = `
    <div class="card">
      <div class="line" style="color:var(--text);font-size:var(--fs-read)">
        ${had ? 'حدّثنا سياسة الخصوصية، وهذا الجديد فيها:' : esc(POLICY_MSG)}</div>
      ${had ? `<ul class="pol-new">${POLICY_CHANGES.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
      <p class="small"><a href="${POLICY_URL}" target="_blank" rel="noopener">قراءة السياسة كاملة</a></p>
      ${policyCheck()}
    </div>
    <div class="nav" style="margin-top:16px"><button class="btn primary" id="pu_go">متابعة ←</button></div>
    <div class="nav"><button class="btn ghost" id="out">خروج</button></div>`;

  document.getElementById("out").onclick = signOut;
  document.getElementById("pu_go").onclick = async e => {
    if(!policyOk(app)){ toast(POLICY_MSG); return; }
    const b = e.currentTarget; b.disabled = true; b.textContent = '…';
    const { data, error } = await api.acceptPolicy(POLICY_VERSION);
    if(error || !data?.ok){
      b.disabled = false; b.textContent = 'متابعة ←';
      toast(error?.message || data?.error || 'تعذّر تسجيل الموافقة'); return;
    }
    S.prof.policy_version = POLICY_VERSION;
    S.prof.policy_accepted_at = data.at;
    boot();
  };
  scrollTop();
}

/* ═══════════ شاشة «صفّك الدراسي» ═══════════
   شبكة الأمان: تصلح الحسابات القائمة والقادمة معاً — بموافقة
   الطالب لا بإسناد صفٍّ عنه. */

export function renderGradePicker(msg){
  bar.innerHTML = "";
  /* 🆕 b334 · «خطوة أخيرة» لا «صفّك الدراسي»: صار في الشاشة من لا صفَّ له (ق١١) — والبطاقتان نفسُهما (`studyFields`) */
  head("خطوة أخيرة", S.prof.full_name);
  app.innerHTML = `
    ${msg?`<div class="err"><b>تنبيه</b>${esc(plainErr(msg))}</div>`:''}
    <div class="card">
      <div class="line" style="color:var(--text)">بقي أن نعرف ما جئت لأجله، لتظهر لك موادّك.</div>
      ${studyFields()}
      ${/* 🆕 b240 · وتاريخُ الميلاد إجباريٌّ هنا كما في البوّابة — وهذه شاشةُ من سجّل بـGoogle: لم يرَ حقلَ البوّابة قطّ.
            ويُملأ بالمحفوظ إن وُجد (من ختم التسجيل)، فلا يُسأل مرّتين عمّا قاله. */''}
      <label class="fl" style="margin-top:16px">تاريخ ميلادك</label>
      ${dateField('bd')}
      <p class="small">تُختار به كتب المكتبة المناسبة لعمرك، ولا يراه معلمك.</p>
    </div>
    <div class="nav"><button class="btn primary" id="go">حفظ ومتابعة</button></div>
    <div class="nav"><button class="btn ghost" id="out">خروج</button></div>`;

  linkKeep().then(keep => fillStudy(keep ?? (location.pathname === '/register' ? draft.st : undefined)));  // رابط الاختبار أولى من مسوّدة التجربة
  let savedBd = '';
  api.myBirthdate().then(r => {
    const d = r?.data?.birth_date, f = document.getElementById("bd");
    if(d && f && !f.value){ setDateField('bd', d); savedBd = d; }
  }, () => null);
  document.getElementById("out").onclick = signOut;
  document.getElementById("go").onclick  = async ()=>{
    const st = readStudy();
    if(!st.ok){ askStudy(st); return; }
    const bd = (document.getElementById("bd")||{}).value || "";
    const bdErr = birthProblem(bd);
    if(bdErr){ toast(bdErr); focusDateField('bd'); return; }
    if(bd !== savedBd){
      const { data:b, error:eb } = await api.setMyBirthdate(bd);
      if(eb || !b?.ok){ toast(eb?.message || b?.error || "تعذّر حفظ تاريخ الميلاد"); return; }
      savedBd = bd;
    }
    /* 🆕 b334 · الاختباراتُ **قبل** المنهج: منهجٌ حُفظ يُخرج صاحبَه من هذه الشاشة في الدخول التالي، فلو سقطت القائمةُ
       بعده لبقي على «أستعد لاختبار» بلا اختبار ولا شاشةٍ تسأله. وبالترتيب هذا يعود إليها حتى تُحفظ القائمة */
    let exams = [];
    if(st.kind === 'exam'){
      const { data:e, error:ee } = await api.setMyExams(st.exams);
      if(ee || !e?.ok){ renderGradePicker(ee?.message || e?.error || "تعذّر حفظ الاختبارات"); return; }
      exams = e.exams || [];
    }
    const { data:r, error } = await api.setMyGrade(st.scaleId, st.levelId);
    if(error){ renderGradePicker(error.message); return; }
    if(!r.ok){ renderGradePicker(r.error); return; }
    toast(st.kind === 'exam' ? "حُفظت اختباراتك: " + exams.map(x => x.name).join('، ')
                             : "حُفظ صفّك: " + (r.level || r.scale));
    if(exams.length === 1) landOn = exams[0].id;    // ق١٠ — و`boot` تستهلكه
    boot();
  };
}

export async function signOut(){
  rememberContact(false);
  await api.signOutSession();
  S.user = null;
  S.counts = {};        // وإلا ورث الداخلُ التالي أرقام من خرج
  landOn = null;        // 🆕 b334 · وما بقي من وجهة الداخل السابق لا يرثه التالي
  S.gate = "login";
  renderGate();
}

/* ═══════════ ③ تسجيل المعلم — ⛔ متقاعد (b90) ═══════════

   🔓 لا يناديه شيء: الدورُ صار خياراً في البوابة الموحّدة، والتسجيلُ
      يمرّ بـ`submitTeacherGate` ثمّ `register_teacher` (120).
   ⚠️ **ويبقى ولا يُحذف** — تقاعدٌ رخيصٌ قابلٌ للتراجع. لكنّه **لا
      يُعاد وصلُه**: مسارُه يُنتج `pending_teacher` ولوحةُ البتّ فيه
      تقاعدت من شريط المدير، فمن وصله سقط في حالةٍ لا مخرجَ منها. */

export function renderTeacherSignup(msg){
  bar.innerHTML = "";
  head("الانضمام كمعلم","يُفعَّل الحساب بعد مراجعة إدارية");
  app.innerHTML = `
    ${msg?`<div class="err"><b>تنبيه</b>${esc(plainErr(msg))}</div>`:''}
    <div class="card">
      <label class="fl">البريد الإلكتروني</label>
      <input type="email" id="em" placeholder="name@school.com" autocomplete="email">
      <label class="fl" style="margin-top:16px">كلمة المرور</label>
      <input type="password" id="pw" placeholder="٦ أحرف على الأقل" autocomplete="new-password">
      <label class="fl" style="margin-top:16px">الاسم الكامل</label>
      <input type="text" id="nm" placeholder="الاسم الثلاثي">
      <label class="fl" style="margin-top:16px">المدرسة أو الجهة</label>
      <input type="text" id="sc" placeholder="مثال: مدرسة النيل الثانوية">
      <label class="fl" style="margin-top:16px">المواد التي تدرّسها</label>
      <input type="text" id="sb" placeholder="مثال: الأحياء والكيمياء">
      <label class="fl" style="margin-top:16px">سنوات الخبرة</label>
      <input type="text" id="yr" inputmode="numeric" placeholder="مثال: 8">
      <label class="fl" style="margin-top:16px">تعريف موجز بك</label>
      <textarea id="nt" placeholder="اذكر ما يساعد المدير على مراجعة طلبك…"></textarea>
      <p class="small">تُراجَع الطلبات يدوياً. ستصلك النتيجة عند دخولك التالي.</p>
    </div>
    <div class="nav">
      <button class="btn primary" id="go">إرسال الطلب</button>
      <button class="btn ghost" id="bk">رجوع</button>
    </div>`;

  document.getElementById("bk").onclick = ()=>{ S.gate="login"; renderGate(); };
  document.getElementById("go").onclick = submitTeacher;
  document.getElementById("em").focus();
}

async function submitTeacher(){
  const v = id => (document.getElementById(id)?.value||"").trim();
  const em=v("em"), pw=v("pw"), nm=v("nm"), sc=v("sc"), sb=v("sb"), yr=v("yr"), nt=v("nt");

  if(!em || !pw){ toast("البريد وكلمة المرور مطلوبان"); return; }
  if(pw.length < 6){ toast("كلمة المرور ٦ أحرف على الأقل"); return; }
  if(!nm){ toast("الاسم الكامل مطلوب"); return; }
  if(!sc){ toast("المدرسة أو الجهة مطلوبة"); return; }

  app.innerHTML = `<div class="status">جار إنشاء الحساب…</div>`;

  let r = await api.signUp(em, pw, nm, sc);

  if(r.error && /already registered/i.test(r.error.message)){
    r = await api.signIn(em, pw);
    if(r.error){ renderTeacherSignup("هذا البريد مسجّل — كلمة المرور غير صحيحة"); return; }
  } else if(r.error){
    renderTeacherSignup(translate(r.error.message)); return;
  }

  if(!r.data.session){
    S.gate = "login";
    renderTeacherSignup("أُنشئ الحساب ✔ يُفعَّل بريدك ثمّ يُسجَّل الدخول لإكمال الطلب.");
    return;
  }

  const { data:res, error } = await api.requestTeacherAccess({
    school:sc, subject:sb, years: yr?Number(yr):null, note:nt });

  if(error){ renderTeacherSignup(error.message); return; }
  if(!res.ok){ renderTeacherSignup(res.error); return; }
  await boot();
}

/* ═══════════ ④ شاشة الانتظار ═══════════ */

export function renderPending(){
  nav();   // 🆕 b167 · التهيئةُ بلا قسم: 'subjects' كانت تمحو الرابطَ قبل أن يُبلَغ (ui.js · PATHS)
  const rq = S.roleInfo?.request || {};
  head("طلبك قيد المراجعة", S.prof.full_name);
  app.innerHTML = `
    <div class="pend-hero">
      <div class="pend-ic">⏳</div>
      <div class="pend-t">طلب الانضمام كمعلم قيد المراجعة</div>
      <div class="pend-s">
        قُدّم الطلب ${rq.created_at?new Date(rq.created_at).toLocaleDateString('ar-EG'):''}<br>
        ستُفتح لوحة المعلم تلقائياً فور الموافقة.
      </div>
    </div>
    <div class="card">
      <div class="rev-q">في انتظار المراجعة، يمكنك:</div>
      <div class="line">• تصفّح الاختبارات المتاحة كطالب</div>
      <div class="line">• الاطلاع على أسلوب الأسئلة وتشخيص الفخاخ</div>
      <div class="line">• تجهيز أسئلتك استعداداً لإضافتها</div>
    </div>
    <div class="nav">
      <button class="btn primary" id="brw">تصفّح كطالب</button>
      <button class="btn ghost" id="rf">تحديث الحالة</button>
    </div>`;

  document.getElementById("brw").onclick = loadList;
  document.getElementById("rf").onclick  = boot;
}

/* ═══════════ ⑤ لوحة المدير ═══════════ */

export async function loadAdmin(status){
  const st = status || 'pending';
  nav('requests');
  head("لوحة المدير", "طلبات الانضمام كمعلم");
  app.innerHTML = `<div class="status">جار التحميل…</div>`;

  const { data, error:eReq } = await api.adminRequests(st);
  if(eReq){ app.innerHTML = errBox(eReq,'طلبات المعلمين'); return; }

  const list = data || [];
  app.innerHTML = `
    <div class="subtabs">
      <div class="tab ${st==='pending'?'on':''}"  data-s="pending">قيد المراجعة</div>
      <div class="tab ${st==='approved'?'on':''}" data-s="approved">مقبولة</div>
      <div class="tab ${st==='rejected'?'on':''}" data-s="rejected">مرفوضة</div>
    </div>
    ${list.length?list.map(r=>`
      <div class="req" data-id="${r.id}">
        <div class="req-h">${esc(r.full_name)}</div>
        <div class="req-m">
          ${esc(r.email)}<br>
          ${esc(r.school||'—')} · ${esc(r.subject_area||'—')}
          ${r.years_exp?` · ${N(r.years_exp,'سنة خبرة','سنتا خبرة','سنوات خبرة','سنة خبرة')}`:''}<br>
          ${new Date(r.created_at).toLocaleString('ar-EG')}
        </div>
        ${r.note?`<div class="req-note">${esc(r.note).replace(/\n/g,"<br>")}</div>`:''}
        ${r.decision_note?`<div class="req-note">📝 ${esc(r.decision_note)}</div>`:''}
        ${st==='pending'?`<div class="rowbtn">
          <button class="ok-b" data-a="ok"  data-id="${r.id}">✔ قبول</button>
          <button class="no-b" data-a="no" data-id="${r.id}">✕ رفض</button>
        </div>`:''}
      </div>`).join(""):'<div class="status">لا توجد طلبات في هذه الحالة</div>'}`;

  app.querySelectorAll(".tab").forEach(t=>t.onclick=()=>loadAdmin(t.dataset.s));
  app.querySelectorAll("[data-a]").forEach(b=>b.onclick=async()=>{
    const ok = b.dataset.a === 'ok';
    const note = prompt(ok?"ملاحظة ترحيب (اختياري):":"سبب الرفض:", ok?"":"");
    if(!ok && note===null) return;
    const { data:res, error } = await api.adminDecide(Number(b.dataset.id), ok, note||null);
    if(error){ toast(error.message); return; }
    toast(res.result || "تم");
    refreshCounts();        // بُتَّ في طلب ⇒ ينقص عدّاد الطلبات
    loadAdmin(st);
  });
}

/* ═══════════ ⑥ التشغيل ═══════════ */

/* 🆕 b91 · شعارُ Google مضمَّنٌ لا مرتبط — ملفٌّ خارجيّ طلبٌ ثانٍ
   يتأخّر أو يسقط، فيظهر زرٌّ بلا علامةٍ تُعرف بها الطريقة.
   ⚠️ وألوانُه ألوانُ المزوّد لا ألوانَ الهوية: لا تُبدَّل — هي علامةٌ
      مسجَّلة، وتغييرُها يخالف إرشادات Google ويُربك من يعرفها. */
const GOOGLE_SVG = `<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
  <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.9 2.4 30.400 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.2C12.4 13.7 17.7 9.5 24 9.5z"/>
  <path fill="#4285F4" d="M46.1 24.6c0-1.6-.1-3.1-.4-4.6H24v9.1h12.4c-.5 2.9-2.2 5.3-4.7 6.9l7.2 5.6c4.2-3.9 6.6-9.6 6.6-16.3z"/>
  <path fill="#FBBC05" d="M10.5 28.6c-.5-1.4-.8-2.9-.8-4.6s.3-3.2.8-4.6l-7.9-6.2C1 16.3 0 20 0 24s1 7.7 2.6 10.8l7.9-6.2z"/>
  <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.2-5.6c-2 1.4-4.6 2.2-8.7 2.2-6.3 0-11.6-4.2-13.5-10l-7.9 6.2C6.5 42.6 14.6 48 24 48z"/>
</svg>`;

const GOOGLE_BTN = `<button type="button" class="gate-oauth" id="goog">
  ${GOOGLE_SVG}<span>المتابعة بحساب Google</span></button>`;

/* 🆕 b89 · توكنُ جلسة التدرّب في العنوان: ‎#/t/‹توكن›‎
   والنمطُ يُحكَم هنا لا في الدالّة: ما لا يشبه توكناً لا يُرسَل أصلاً. */
const practiceToken = () => {
  const m = /^#\/t\/([A-Za-z0-9]{16,64})$/.exec(location.hash || '');
  return m ? m[1] : null;
};

export function start(){
  /* 🆕 b89 · وجلسةُ التدرّب تسبق كلَّ شيء — وقبل `boot` عمداً:
     ① زائرٌ بلا حساب، فلا بوابةَ ولا أدوارَ ولا جرس. و`boot` تُظهر
        البوابة لمن لا حساب له — أي للزائر دائماً.
     ② ولا مستمعَ لتغيّر الجلسة: `SIGNED_OUT` يصل كلَّ تبويبةٍ مفتوحة،
        فيقذف الزائرَ إلى البوابة وهو لا حسابَ له يخرج منه.
     ③ و`mathBoot` وحدها تبقى — أسئلةُ الجلسة قد تحمل معادلات. */
  const tok = practiceToken();

  /* 🆕 b89 · وتبديلُ الـhash وحده لا يُعيد تحميل الوحدات، فلصقُ رابط
     تدرّبٍ في شريط العنوان **لا يفعل شيئاً وبصمت** (قيس). والمنصّة لا
     تستعمل الـhash في موضعٍ آخر إطلاقاً، فالتحميلُ هنا لا يقطع مساراً. */
  addEventListener('hashchange', () => {
    if(practiceToken() !== tok) location.reload();
  });

  if(tok){ mathBoot(app); openPractice(tok); return; }

  // خريطة الوجهات — الموضع الوحيد الذي يربط الشريط بالشاشات
  /* ui.js لا تلمس القاعدة (الثابت ①) — فتُسلَّم الجالب ولا تعرف مصدره */
  registerCounts(async () => (await api.myCounts()).data || {});

  /* والبحثُ مثلُه: النداءُ من api والوجهةُ من student — وui.js تجهل
     مصدرَ الأول ومحتوى الثاني، فتبقى ورقةً بلا دورةِ استيراد. */
  registerSearch(api.searchAll, openSearchHit);

  /* 🆕 125 · وكاتبُ صيغة المخاطبة كذلك: الدرجُ يسأل، و`api` تكتب،
     و`ui.js` لا تعرف أيَّهما. ويُعيد الخطأَ ولا يبتلعه. */
  registerGram(async g => {
    const { data, error } = await api.setMyGram(S.user.id, g);
    if(error) return error;
    /* 🔴 وصفرُ صفوفٍ ليس نجاحاً — RLS تحجب بلا خطأ (نظير `106`) */
    if(!data?.length) return { message:'لم يمسّ الحفظ صفَّك' };
    return null;
  });

  registerRoutes({
    subjects:   loadList,
    cards:      loadFlashcards,
    perf:       loadMyPerformance,
    feedback:   loadFeedback,
    chat:       loadMessages,
    grade:      loadTeacher,
    students:   loadStudents,
    inbox:      loadInbox,
    mySubjects: loadMySubjects,
    editor:     openEditor,
    requests:   loadAdmin,
    /* 🆕 b119 · لوحةُ الإدارة (152) — الصلاحياتُ والسجلُّ والنبض.
       وحارسُها `is_admin()` في كلّ دالّةٍ تناديها، لا في المسار. */
    console:    loadConsole,
    contact:    loadContact,
    /* 🆕 125 · وليست في DEST عمداً: تلك وجهاتُ العمل التي يعدّ لها
       الجرسُ ويضع لها الشريطُ أيقونة. والعلامةُ إعدادُ حسابٍ يُفتح
       من قائمة الحساب (b107)، **ووجهةٌ في الشريط لا عدد لها تُقرأ
       عملاً ينتظر.** */
    avatar:     openAvatarEdit,
    profile:    loadProfile,
    out:        signOut
  });

  /* 🆕 b166 · الرجوعُ والتقدّم يستعيدان القسمَ من العنوان — وتعليلُه عند
     PATHS في ui.js. و«/» وما لا يفتحه الدورُ يمرّان بـboot: هي وحدها تعرف
     أين يبيت كلُّ دورٍ وأيَّ تهيئةٍ ينتظر. */
  /* 🆕 b167 · المادّةُ والدرسُ بمعرّفَيهما — والنمطُ يُطابَق على العنوان بلا شرطةٍ
     أخيرة. وكلاهما يمرّ بـopenLessonAt: هي تحمل القفلَ والغياب، فلا يُلتفّ
     عليهما برابطٍ كما لا يُلتفّ ببحث. */
  /* 🆕 b173 · والوجهُ السابقُ للمادّة عنوانُه — دروسُ الصفوف التي مضت.
     ورابطُ الدرس واحدٌ للوجهين: openLessonAt تعرف وجهَه من وسم القاعدة. */
  /* 🆕 b336 · ورابطُ الاختبار (/ielts …) — يُقرأ اسمُه قبل أن يُسجَّل نمطُه، ونمطُه الاسمُ نفسُه لا كلُّ مقطع. والتعليلُ عند `LINK` */
  const slug = linkSlug();
  if(slug){
    LINK = api.signupSubjects().then(({ data }) => (data || []).find(x => x.exam && x.slug === slug) || null, () => null);
    registerDeep([{ re: new RegExp('^/' + slug + '$'), key: 'subjects', open: openExamLink }]);
  }
  registerDeep([
    { re: /^\/messages\/teacher$/, key: 'chat', open: loadChat },
    { re: /^\/subjects\/(\d+)\/lessons\/(\d+)$/, key: 'subjects', open: (s, l) => openLessonAt(s, l) },
    { re: /^\/subjects\/(\d+)\/past$/,           key: 'subjects', open: s => openLessonAt(s, null, true) },
    { re: /^\/subjects\/(\d+)$/,                 key: 'subjects', open: s => openLessonAt(s, null) },
  ]);
  watchAddress(boot);

   /* الرياضيات: مراقبٌ واحد على #app يلتقط أي معادلة تُرسم — هنا
     لا في كل شاشة، فأوّلُ شاشة تُكتب بعد شهر لن تنساه. */
  mathBoot(app);
   
  api.onAuthChange((e)=>{
    if(e === 'SIGNED_OUT'){ S.gate = "login"; renderGate(); }
  });
  boot();
}
