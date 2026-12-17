/* ══════════════════════════════════════════════════════════
   بيان — profile.js  ·  الملفّ الشخصيّ — للطالب وللمعلّم

   ثلاثةُ أقسام: **البيانات الشخصية** · القسمُ الخاصُّ بالدور · **الحساب**.
     الطالب:  الاسم · ما جاء لأجله (منهجٌ وصفٌّ ومسار، أو اختبار) · اختباراتُه · الصورة   ‖  تعلّمي
     المعلّم: الاسم · المدرسة · الخبرة · النبذة · الصورة  ‖  تدريسي

   🔑 **وشاشةٌ واحدةٌ تتفرّع لا شاشتان — وهذا قرارُ الملفّ الأوّل.**
      قسمُ «الحساب» واحدٌ حرفاً للدورين (بريدٌ وكلمةُ مرورٍ وسياسةٌ
      وحذف)، ونسختان منه **تتفارقان عند أوّل إضافةِ حقل**. وهو داءٌ وقع
      في هذا المشروع ثلاث مرّات (KEYED · F_KIND · L_MATCH/L_CLOZE)
      ولأجله كُتب `role_form.js` مكوّناً واحداً — **فلا يُعاد رابعةً.**

   🔑 **وهذه الشاشةُ تُوفي وعداً مكتوباً لا تضيف ميزة:** سياسةُ الخصوصية
      (§٩ · «حقوقك») تقول للطالب صراحةً: «**تصحّح بيانات حسابك من صفحة
      ملفّك مباشرةً**». فغيابُها كان نقضاً لالتزامٍ منشور.

   🔑 **وما لا يقع لا يُعرَض زرّاً.** حذفُ الحساب يقع **بالمراسلة** في
      السياسة نفسِها (§٩ + §١٣)، ولا دالّةَ حذفٍ في القاعدة، ومصيرُ
      المحاولات والرسائل قرارُ احتفاظٍ لم يُتَّخذ. ⇒ يُعرَض **الطريقُ
      الذي وعدت به السياسة** بنصّه ومدّته، لا زرٌّ يوهم بما لا يقع.

   ⚠️ **والبريدُ يُعرَض ولا يُغيَّر:** تغييرُه يُرسل تأكيداً إلى العنوان
      الجديد ولا يقع حتى يُضغط، ومسارُ العودة غيرُ مبنيّ — فشاشةٌ تقول
      «حُفظ» تكذب. تفصيلُه في رأس `api.updatePassword`.

   🔒 وتلمس القاعدة (كـ`student.js`) — بخلاف `ui.js`.
   ══════════════════════════════════════════════════════════ */
import * as api from './api.js';
import { S } from './state.js';
import { app, head, esc, AR, N, errBox, nav, scrollTop, G, goRoute, icon, birthProblem, skeleton, dateField, focusDateField, plainErr, pwField, wirePw } from './ui.js';
/* 🆕 b319 · حكمُ «قيد الإعداد» من الرئيسة نفسِها لا نسخةٌ منه — والتعليلُ عند `learnCard` */
import { notReady } from './student.js';
import { renderMark } from './avatar.js';
import { POLICY_URL } from './policy.js';
import { openAvatarEdit } from './avatar_edit.js';
import { loadMyPerformance } from './analytics.js';

const MAIL = 'info@bayanclass.com';
const fmtDate = d => d ? new Date(d).toLocaleDateString('ar-EG',
  { year:'numeric', month:'long', day:'numeric' }) : '—';
/* 🆕 b319 · يومٌ بلا ساعة («2026-11-12») يُقرأ بتقويم صاحبه لا بتوقيت غرينتش: `new Date('2026-11-12')`
   منتصفُ ليلٍ عالميّ، فيصير ١١ نوفمبر في كلّ منطقةٍ غربيّ غرينتش. والسببُ أنّ نسخةَ السياسة كانت
   تُعرض «2026-11-12» بأرقامٍ لاتينيّة في سطرٍ عربيّ — ملاحظةُ مراجع التصميم «التواريخ معكوسة». */
const isDay = v => /^\d{4}-\d{2}-\d{2}$/.test(v || '');
const fmtDay = v => { const [y, m, d] = v.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('ar-EG', { year:'numeric', month:'long', day:'numeric' }); };

/* حالةُ الشاشة — تُجلب مرّةً ولا تُعاد مع كلّ رسم */
let Z = null;

const isTeacher = () => ['teacher','admin'].includes(S.roleInfo?.role || S.prof?.role);

export async function loadProfile(){
  /* 🆕 b166 · قسمُها لا قسمُ «المواد»: nav() تكتب العنوانَ من القسم
     (ui.js · PATHS)، فلو بقيت 'subjects' لصار عنوانُ ملفّي /subjects. */
  nav('profile');
  /* 🔓 b107 · بلا وصفٍ تحت العنوان: كان الاسمَ، **والاسمُ حقلٌ في هذه
     الشاشة لا ترويسةٌ لها.** وشاشةُ تعديلٍ تعرض القيمةَ في خانتها. */
  head('ملفّي');
  /* 🔁 b295 · والانتظارُ بهيئة الشاشة وعنوانِها (‎.sx‎): رأسُ المنصّة مخفيٌّ تحتها، فلا يقفز العنوانُ حين تصل البيانات */
  app.innerHTML = `<div class="sx sx-read sx-pf"><div class="sx-top"><h1 class="sx-h1">ملفّي</h1></div>${skeleton('rows', 3)}</div>`;

  /* 🔑 كلُّ دورٍ يجلب ما يعرضه وحدَه — ولا يُجلب للطالب جدولُ موادّ
     التدريس ولا للمعلّم سلالمُ الصفوف. نداءٌ لا يُعرض ناتجُه ثمنٌ بلا
     مقابل، وشاشةُ الملفّ تُفتح كثيراً. */
  if(isTeacher()){
    const { data, error } = await api.listTeachableSubjects();
    Z = { teach: data || [], err: error };
  } else {
    /* 🆕 b240 · وتاريخُ الميلاد (207) — بدالّته: جدولُه لا يقرؤه غيرُ صاحبه. وفشلُه لا يحجب الشاشة: يُرسم الحقلُ فارغاً */
    /* 🆕 b335 · وقائمةُ الاختبارات من علامة المادّة (`signup_subjects` · ق٩) كما في التسجيل — وفشلُها يُسقط حقلَها وحده */
    const [scRes, sbRes, bdRes, exRes] = await Promise.all([ api.academicScales(), api.listSubjects(),
                                                      api.myBirthdate().then(r => r, () => ({})),
                                                      api.signupSubjects().then(r => r, () => ({})) ]);
    const scales = scRes.data || [];
    /* والقسمةُ قسمةُ التسجيل (b334 · `fillStudy`): ما له صفوفٌ منهجٌ مدرسيّ، وما لا صفوفَ له منهجُ «أستعد لاختبار» */
    Z = { scales, subjects: sbRes.data || [],
          school:    scales.filter(sc => (sc.levels || []).length),
          examScale: scales.find(sc => !(sc.levels || []).length) || null,
          exams:     sbRes.error ? [] : (exRes?.data || []).filter(x => x.exam),
          birth: bdRes?.data?.birth_date || '',
          err: scRes.error || sbRes.error };
  }
  render();
  scrollTop();
}

/* ═══ ترويسةُ البطاقة — واحدةٌ للدورين، وسطرُها يتبع الدور ═══

   🔓 **b107 · والاسمُ سقط من هنا.** كان يُعرَض **ثلاثَ مرّات في شاشةٍ
      واحدة**: وصفاً تحت العنوان · في هذه الترويسة · وفي خانة «اسمك كما
      يظهر». **وشاشةُ تعديلٍ تعرض القيمةَ في حقلها** — وما عداه تكرارٌ
      يُشغل الصدر ولا يُضيف خبراً. وبقي سطرُ الدور لأنّه ليس حقلاً هنا.

   🔓 **و«تغيير صورتي» صار قلماً على العلامة** — نظيرُ ما في قائمة
      الحساب، **والفعلُ يسكن الشيءَ الذي يغيّره**. والصنفان `.av-edit`
      و`.av-pen` في `base.css` يخدمان الموضعين، فلا يفترق قلمان.

   🔁 b295 · **والشاشةُ بهيئة «الناس» الهادئة (‎.sx‎ · screens.css):** ثلاثُ بطاقاتٍ بيضاءَ بعناوينها، والحقولُ في شبكةٍ
      بعمودين حيث يتّسع المكان (الصفُّ والمسارُ جنباً إلى جنب)، وما يُقال بعد الحفظ سطرٌ بجوار الزرّ (`aria-live`). */
function idHead(p){
  const sub = isTeacher()
    ? [G(p.gram_gender,'معلّم','معلّمة',''), p.school].filter(Boolean).join('، ')   // 🆕 b179 · «،» — joinList في ui.js
    : [G(p.gram_gender,'طالب','طالبة',''), p.klass].filter(Boolean).join('، ');
  return `
    <div class="sx-pf-id">
      <button type="button" class="av-edit sx-pf-mark" id="pfAv" aria-label="تغيير صورتي">
        ${renderMark(p, 64)}
        <span class="av-pen">${icon('pen')}</span>
      </button>
      ${sub ? `<p class="sx-pf-role" dir="auto">${esc(sub)}</p>` : ''}
    </div>`;
}

/* حقلٌ بعنوانه وملاحظته — `wide` يملأ السطر في الشبكة */
const fld = (lab, ctl, { note = '', wide = false, id = '', cls = '' } = {}) => `
    <div class="sx-fg${wide ? ' is-wide' : ''}${cls ? ' ' + cls : ''}"${id ? ` id="${id}"` : ''}>
      ${lab}${ctl}${note ? `<p class="sx-note">${note}</p>` : ''}
    </div>`;

/* 🆕 b335 · أعلى منهج «أستعد لاختبار» هو؟ */
const onExamScale = p => !!Z.examScale && String(p.scale_id) === String(Z.examScale.id);

/* ═══ حقولُ البيانات — لكلّ دورٍ ما يخصّه ═══ */
function studentFields(p){
  /* الصفّ: القيمةُ «سلّم|صفّ» كما في البوابة — صيغةٌ واحدة في الموضعين،
     فلا تتفارق قراءتان لشيءٍ واحد. 🆕 b335 · والمناهجُ المدرسيّةُ وحدها: منهجُ الاختبار بطاقةٌ لا مجموعةٌ فارغة هنا */
  const opts = Z.school.map(sc => `
    <optgroup label="${esc(sc.name)}">
      ${(sc.levels || []).slice().sort((a,b)=>a.rank-b.rank).map(l => `
        <option value="${sc.id}|${l.id}" ${
          String(p.scale_id)===String(sc.id) && String(p.level_id)===String(l.id)
            ? 'selected' : ''}>${esc(l.name)}</option>`).join('')}
    </optgroup>`).join('');
  /* 🆕 b335 · **ما جئت لأجله — بطاقتا التسجيل نفسُهما** (ق١١ · §٢·٦: «والتصميمُ نفسُه … وفي الملفّ»): «أدرس منهجاً مدرسياً» ⇐ الصفُّ
        والمسار · «أستعد لاختبار» ⇐ لا صفّ. وتظهران بشرط التسجيل نفسِه: منهجٌ مدرسيّ **و**منهجٌ بلا صفوف **و**اختبارٌ معلَّم.
     🔑 **و«اختباراتك» لكلّ طالبٍ أيّاً كانت بطاقتُه** (٣·٣): الثانويُّ يستعدّ لاختبارٍ وهو في صفّه — والمطلوبُ منها واحدٌ لبطاقة الاختبار وحدها.
     📌 والمكوّنُ هنا لا من `auth.js`: حقولُ الملفّ شبكةٌ بقائمة صفٍّ واحدة ومسار (`.sx-form`)، وحقولُ البوّابة منهجٌ ثمّ صفّ — والمشتركُ
        الشكلُ (`.stk-cards` · `.stk-exams` في screens.css) وقاعدةُ القسمة، وكلاهما في موضعٍ واحد. */
  const both = Z.school.length && Z.examScale && Z.exams.length;
  const kind = both && onExamScale(p) ? 'exam' : 'school';
  const chosen = new Set(Z.subjects.filter(x => x.my_exam).map(x => String(x.id)));
  return `
    ${fld('<label class="sx-lab" for="pfName">اسمك كما يظهر في التقارير</label>',
          `<input type="text" id="pfName" class="sx-field" dir="auto" value="${esc(p.full_name || '')}">`, { wide: true })}

    ${/* 🆕 b240 · تاريخُ الميلاد (207 · ق٦ ④) — ومن أخطأه يصحّحه هنا، فتُعاد طبقتُه في المكتبة على مستواه نفسِه.
          ولا يُمحى من هنا: المكتبةُ تحتاجه، ومن أراد محوَه فبابُه حذفُ الحساب (§٩). */''}
    ${/* 🆕 b313 · بثلاث قوائم عربيّة الترتيب والأرقام — والتعليلُ عند `dateField` (ui.js). والعنوانُ بلا `for`: لا حقلَ واحداً يُشار إليه */''}
    ${fld('<span class="sx-lab">تاريخ ميلادك</span>',
          dateField('pfBirth', /^\d{4}-\d{2}-\d{2}$/.test(Z.birth || '') ? Z.birth : '', 'sx-field'),
          { wide: true, note: 'تُختار به كتب مكتبة بيان المناسبة لعمرك، ولا يراه معلمك.' })}

    ${both ? `
    <div id="pfKind" class="stk-cards is-wide" role="group" aria-label="ما جئت لأجله">
      <button type="button" class="stk-card" data-k="school" aria-pressed="${kind === 'school'}">
        <b>أدرس منهجاً مدرسياً</b><span>${esc(Z.school.map(sc => sc.name).join('، '))}</span></button>
      <button type="button" class="stk-card" data-k="exam" aria-pressed="${kind === 'exam'}">
        <b>أستعد لاختبار</b><span>${Z.exams.map(x => `<bdi>${esc(x.name)}</bdi>`).join('، ')}</span></button>
    </div>` : ''}

    ${fld('<label class="sx-lab" for="pfGrade">صفّك الدراسيّ</label>',
          `<select id="pfGrade" class="sx-field"><option value="">— الصفّ —</option>${opts}</select>`, { cls: 'sx-grade', id: 'pfGradeWrap' })}

    ${/* 🆕 b173 · والمسارُ تحت الصفّ — ويظهر حين يكون لصفٍّ مختارٍ مسارات.
          🔴 كان هنا سطرٌ في «تعلّمي» يقول «الشعبة: محفوظة» بلا اسم، **ولا
             حقلَ يُختار فيه** — فطالبُ الثاني بلا مسارٍ لا يرى إلا الموادَّ
             المشتركة، ولا بابَ له إلى غيرها. وخياراتُه تُبنى من الصفّ
             المختار في القائمة فوقه لا المحفوظ (`fillPaths`).
          🔁 b295 · وبجوار الصفّ في الشاشة الواسعة، والصفُّ يملأ السطرَ حين يغيب (‎.sx-form:has(#pfPathWrap[hidden])‎). */''}
    <div class="sx-fg" id="pfPathWrap" hidden>
      <label class="sx-lab" for="pfPath">مسارك</label>
      <select id="pfPath" class="sx-field"></select>
    </div>
    ${/* 🔑 والتنبيهُ يُقال قبل الحفظ لا بعده: تغييرُ الصفّ يُبدّل
          الموادَّ المعروضة، وهو أثرٌ يُفاجئ من ظنّه تصحيحَ بيان. */''}
    <p class="sx-note is-wide" id="pfGradeNote">تغيير الصفّ أو المسار يُبدّل الموادّ التي تظهر لك.</p>

    ${Z.exams.length ? fld('<span class="sx-lab" id="pfExL">اختباراتك</span>',
          `<div id="pfExams" class="stk-exams" role="group" aria-labelledby="pfExL">${Z.exams.map(x => `
            <button type="button" data-id="${x.id}" aria-pressed="${chosen.has(String(x.id))}"><bdi>${esc(x.name)}</bdi></button>`).join('')}
          </div>`,
          { wide: true, note: 'تظهر أعلى صفحتك الرئيسة، ويمكنك اختيار أكثر من اختبار.' }) : ''}`;
}

/* 🆕 b173 · مساراتُ الصفّ المختار — بحكم `set_my_grade` بحرفه: مسارٌ نشطٌ في
   سلّمه بلغ الصفُّ رتبتَه (`from_rank <= rank`)، و`from_rank` الفارغُ لا يبلغه صفّ.
   والقيمةُ «سلّم|صفّ» كما في قائمة الصفّ. */
function pathsFor(value){
  const [sc, lv] = String(value || '').split('|');
  const scale = Z.scales.find(s => String(s.id) === sc);
  const level = (scale?.levels || []).find(l => String(l.id) === lv);
  if(!level) return [];
  return (scale.paths || [])
    .filter(x => x.active && x.from_rank != null && x.from_rank <= level.rank)
    .sort((a, b) => a.sort_order - b.sort_order);
}

/* اسمُ المسار المحفوظ — من السلّم نفسِه، فلا نداءَ له */
function pathName(p){
  const scale = Z.scales.find(s => String(s.id) === String(p.scale_id));
  return (scale?.paths || []).find(x => String(x.id) === String(p.path_id))?.name || '';
}

/* يملأ حقلَ المسار بحسب الصفّ المختار، ويُبقي المحفوظَ مختاراً ما دام صالحاً.
   ⚠️ وصفٌّ بلا مسارات يُخفي الحقلَ **ويُفرغه**: الحفظُ يقرأ القيمة، ومسارٌ
      قديمٌ باقٍ في حقلٍ مخفيٍّ يُرسَل مع صفٍّ لا يقبله فيُردّ الحفظُ كلُّه. */
function fillPaths(value){
  const wrap = document.getElementById('pfPathWrap'), sel = document.getElementById('pfPath');
  if(!wrap || !sel) return;
  const list = pathsFor(value);
  wrap.hidden = !list.length;
  sel.innerHTML = list.length
    ? `<option value="">— المسار —</option>` + list.map(x => `
        <option value="${x.id}" ${String(x.id) === String(S.prof?.path_id) ? 'selected' : ''}>${esc(x.name)}</option>`).join('')
    : '';
}

function teacherFields(p){
  /* ⚠️ وهذه الحقولُ **يراها الطلاب** في بطاقة «اختيار معلمك» — فيُقال
     ذلك هنا، وإلا ظنّها صاحبُها بياناتٍ إدارية لا يقرؤها أحد. */
  return `
    ${fld('<label class="sx-lab" for="pfName">اسمك كما يظهر لطلابك</label>',
          `<input type="text" id="pfName" class="sx-field" dir="auto" value="${esc(p.full_name || '')}">`, { wide: true })}
    ${fld('<label class="sx-lab" for="pfSchool">المدرسة أو الجهة</label>',
          `<input type="text" id="pfSchool" class="sx-field" dir="auto" value="${esc(p.school || '')}">`)}
    ${fld('<label class="sx-lab" for="pfYears">سنوات الخبرة</label>',
          `<input type="text" id="pfYears" class="sx-field" inputmode="numeric" value="${esc(p.years_exp ?? '')}">`)}
    ${fld('<label class="sx-lab" for="pfBio">تعريف موجز بك</label>',
          `<textarea id="pfBio" class="sx-field" rows="3" dir="auto">${esc(p.bio || '')}</textarea>`,
          { wide: true, note: 'الاسم والمدرسة والخبرة والتعريف تظهر لطلابك في شاشة «اختيار معلمك».' })}`;
}

/* صفُّ مفتاحٍ وقيمة — والقيمةُ `dir="auto"` لأنّ اسمَ مادّةٍ أو معلّمٍ قد يكون لاتينيّاً */
const kv = (k, v, cls = '') => `<div class="sx-kv${cls ? ' ' + cls : ''}"><span dir="auto">${k}</span><b dir="auto">${v}</b></div>`;

/* ═══ القسمُ الخاصُّ بالدور ═══ */
function learnCard(p){
  const subs    = Z.subjects.filter(x => x.group_key === '1_grade');
  const mentors = Z.subjects.filter(x => x.mentor_name);
  /* 🆕 b335 · ومن على منهج الاختبار لا صفَّ له يُعدّ: سطرُه عددُ اختباراته، كما سطرُ غيره عددُ موادّ صفّه */
  const mineN   = Z.subjects.filter(x => x.my_exam).length;
  /* 🆕 b319 · العددُ عددُ ما تعرضه الرئيسةُ بطاقاتٍ تحت «موادّ صفّي» — ملاحظةُ مراجع التصميم: «موادّ صفّك ٦» هنا و٣ في الرئيسة.
     🔑 الرئيسةُ تعرض المفتوحةَ بطاقاتٍ، وتجمع المغلقةَ في سطرٍ واحد («قيد الإعداد: …» · `soon` في home_page.js)،
        وترفع ما في «اختباراتي» إلى أعلاها (b335 · `loadList`). وكان هذا العددُ يعدّها كلَّها، فرقمان لشيءٍ واحد يتفارقان.
     ⇒ يُعدّ بحكم الرئيسة نفسِه (`notReady` بلا شُعَب ⇒ مغلقة)، ويُقال الباقي في سطرٍ تحته لا يُخفى. */
  const inGrade = subs.filter(x => !(x.my_exam && x.group_key !== '2_past'));
  const shut    = x => notReady(x) && !(x.streams || []).length;
  const open    = inGrade.filter(x => !shut(x)).length, soon = inGrade.length - open;
  return `
    <section class="sx-card sx-sec" aria-labelledby="pfH2">
      <h2 class="sx-sh" id="pfH2">تعلّمي</h2>
      <div class="sx-kvs">
        ${onExamScale(p) ? kv('اختباراتك', AR(mineN)) : `
        ${kv('الصفّ الحاليّ', esc(subs[0]?.my_level || p.klass || '—'))}
        ${/* 🆕 b173 · المسارُ باسمه — وكان «الشعبة: محفوظة»: خبرٌ لا يقول شيئاً.
              وصفٌّ له مساراتٌ ولم يُختر فيه ⇒ يُقال ذلك، فالحقلُ فوقه ينتظر. */''}
        ${p.path_id ? kv('المسار', esc(pathName(p) || '—'))
          : pathsFor(p.scale_id + '|' + p.level_id).length ? kv('المسار', 'لم يُختر بعد') : ''}
        ${kv('موادّ صفّك', AR(open))}
        ${soon ? `<p class="sx-note">و${N(soon,'مادّة أخرى','مادّتان أخريان','موادّ أخرى','مادّةً أخرى')} قيد الإعداد.</p>` : ''}`}
      </div>

      <h3 class="sx-sub-h">من يتابعني</h3>
      ${/* 🔁 b295 · والمعلّمُ «أ. فلان» في الصيغ الثلاث — وكان محايدُه «مع فلان» فيقع بين «أ. سامي» و«أ. هدى» ناقصاً.
            «أ.» لقبٌ يصحّ للمعلّم والمعلّمة، فلا `G()` هنا أصلاً. والاسمُ معزولٌ (`bdi`): بعضُه لاتينيّ. */''}
      <div class="sx-kvs">
      ${mentors.length ? mentors.map(m => kv(esc(m.name), `أ. <bdi>${esc(m.mentor_name)}</bdi>`)).join('')
        : `<p class="sx-note">لم تنضمّ إلى معلّم بعد — يُختار من شاشة المادة.</p>`}
      </div>

      <div><button type="button" class="sx-btn" id="pfPerf">تقدّمي بالتفصيل ←</button></div>
    </section>`;
}

function teachCard(){
  const mine = (Z.teach || []).filter(x => x.chosen);
  const load = mine.reduce((s,x) => s + (x.students || 0), 0);
  const cap  = mine.reduce((s,x) => s + (x.capacity || 0), 0);
  return `
    <section class="sx-card sx-sec" aria-labelledby="pfH2">
      <h2 class="sx-sh" id="pfH2">تدريسي</h2>
      <div class="sx-kvs">
        ${kv('الموادّ المختارة', AR(mine.length))}
        ${kv('الطلاب الآن', AR(load) + (cap ? ' من ' + AR(cap) : ''))}
      </div>

      <h3 class="sx-sub-h">موادّي وسعتُها</h3>
      <div class="sx-kvs">
      ${mine.length ? mine.map(x => kv(esc(x.name), `<bdi>${AR(x.students || 0)} / ${AR(x.capacity || 0)}</bdi>`)).join('')
        : `<p class="sx-note">لم تُختَر موادّ بعد — تُختار من شاشة «موادّي».</p>`}
      </div>

      ${/* 🔑 والسعةُ تُعرَض هنا ولا تُحرَّر: موضعُها الوحيد شاشةُ «موادّي»
            (b88 · «ورقمان لشيءٍ واحد يتفارقان»). وحقلان لقيمةٍ واحدة في
            شاشتين يُنتجان حفظَين يتسابقان. */''}
      <div class="sx-acts">
        <button type="button" class="sx-btn" data-go="mySubjects">موادّي وسعتُها ←</button>
        <button type="button" class="sx-btn" data-go="students">لوحة التحليلات ←</button>
      </div>
    </section>`;
}

/* 🆕 b295 · ما يُقال بعد الحفظ يعيش رسمةً واحدة: الحفظُ الناجح يعيد بناء الشاشة (`loadProfile`)، فيُحمل القولُ إليها هنا */
let FLASH = '';

function render(){
  const p = S.prof || {};
  const said = FLASH; FLASH = '';

  app.innerHTML = `<div class="sx sx-read sx-pf">
    <div class="sx-top"><h1 class="sx-h1">ملفّي</h1></div>
    ${Z.err ? errBox(Z.err, 'ملفّك') : ''}
    <section class="sx-card sx-sec" aria-labelledby="pfH1">
      <h2 class="sx-sh" id="pfH1">البيانات الشخصية</h2>
      ${idHead(p)}
      <div class="sx-form">
        ${isTeacher() ? teacherFields(p) : studentFields(p)}
      </div>
      <div class="sx-acts">
        <button type="button" class="sx-btn is-main" id="pfSave">حفظ</button>
        <p class="sx-say" id="pfSay" role="status" aria-live="polite"></p>
      </div>
    </section>
    ${isTeacher() ? teachCard() : learnCard(p)}

    <section class="sx-card sx-sec" aria-labelledby="pfH3">
      <h2 class="sx-sh" id="pfH3">الحساب</h2>
      <div class="sx-blk">
        <div class="sx-kv"><span>البريد</span><b class="sx-ltr" dir="ltr">${esc(S.user?.email || '—')}</b></div>
        <p class="sx-note">البريد لا يُغيَّر من هنا — راسلنا إن لزم.</p>
      </div>

      <div class="sx-blk">
        <label class="sx-lab" for="pfPw">كلمة مرور جديدة</label>
        <div class="sx-crow">
          ${/* 🆕 b319 · بعينٍ تُظهرها كالبوّابة — والتعليلُ عند `pwField` (ui.js) */''}
          ${pwField('pfPw', '٦ أحرف على الأقل', 'new-password', 'sx-field')}
          <button type="button" class="sx-btn" id="pfPwGo">تغيير كلمة المرور</button>
        </div>
        <p class="sx-say" id="pfPwSay" role="status" aria-live="polite"></p>
      </div>

      <div class="sx-blk">
        <div class="sx-kv"><span>سياسة الخصوصية</span>
          ${/* ⚠️ «وافقت» بلا شكلة — صالحةٌ للصيغتين (المهمّة ١). وكانت
                مشكولةً في أوّل كتابةٍ لهذا الملفّ فأُصلحت: **القاعدةُ تُخرق
                في النصّ الجديد أسرعَ ممّا تُخرق في القديم.** */''}
          <b>${p.policy_accepted_at
                ? 'وافقت في ' + esc(fmtDate(p.policy_accepted_at))
                : 'لم تُسجَّل موافقة'}</b></div>
        ${/* 🆕 b319 · والنسخةُ تاريخٌ يُقرأ بالعربية («١٢ نوفمبر ٢٠٢٦») كسطر الموافقة فوقها — والتعليلُ عند `fmtDay`.
              وما ليس تاريخاً يبقى كما كُتب، باتّجاهه اللاتينيّ. */''}
        ${p.policy_version ? `<div class="sx-kv"><span>النسخة</span>
          ${isDay(p.policy_version) ? `<b>${esc(fmtDay(p.policy_version))}</b>`
            : `<b class="sx-ltr" dir="ltr">${esc(p.policy_version)}</b>`}</div>` : ''}
        <a class="sx-link" href="${POLICY_URL}" target="_blank" rel="noopener">قراءة السياسة</a>
      </div>

      ${/* 🔑 الحذفُ كما وعدت به السياسة — نصّاً ومدّةً، لا زرّاً يوهم */''}
      <div class="sx-blk">
        <h3 class="sx-sub-h">حذف الحساب</h3>
        <p class="sx-txt">
          لك أن تطلب حذف حسابك وبياناتك الشخصية. يُطلب بالمراسلة على
          <a class="sx-ltr" href="mailto:${MAIL}" dir="ltr">${MAIL}</a>،
          والاستجابة خلال ثلاثين يوماً على الأكثر — كما في
          <a href="${POLICY_URL}" target="_blank" rel="noopener">§٩ من السياسة</a>.
        </p>
      </div>
    </section></div>`;

  wire();
  /* والقولُ يُكتب بعد الرسم لا معه: منطقةٌ حيّةٌ وُلدت بنصّها لا يُعلنها قارئُ الشاشة */
  if(said) setTimeout(() => { const el = document.getElementById('pfSay'); if(el) el.textContent = said; }, 60);
}

function wire(){
  document.getElementById('pfAv').onclick = openAvatarEdit;

  const perf = document.getElementById('pfPerf');
  if(perf) perf.onclick = loadMyPerformance;

  /* وجهاتُ المعلّم تمرّ بالمُوجِّه نفسِه الذي يخدم الدرج — لا نسخةَ ثانية */
  app.querySelectorAll('[data-go]').forEach(b => b.onclick = () => goRoute(b.dataset.go));

  /* 🆕 b173 · حقلُ المسار يتبع الصفَّ المختار لحظةَ اختياره، لا بعد الحفظ */
  const grade = document.getElementById('pfGrade');
  if(grade){ fillPaths(grade.value); grade.onchange = () => fillPaths(grade.value); }

  /* 🆕 b335 · البطاقةُ تُظهر ما يخصّها: الصفُّ ومسارُه وسطرُه للمدرسيّ، ولا شيءَ للاختبار — والمسارُ يُعاد بناؤه من الصفّ لا يُترك على حاله */
  const kindBox = document.getElementById('pfKind');
  if(kindBox){
    const pick = k => {
      kindBox.querySelectorAll('.stk-card').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.k === k)));
      const school = k === 'school';
      ['pfGradeWrap', 'pfGradeNote'].forEach(id => { const el = document.getElementById(id); if(el) el.hidden = !school; });
      if(school) fillPaths(grade?.value);
      else { const w = document.getElementById('pfPathWrap'); if(w) w.hidden = true; }
    };
    kindBox.querySelectorAll('.stk-card').forEach(b => b.onclick = () => pick(b.dataset.k));
    pick(kindBox.querySelector('[aria-pressed="true"]')?.dataset.k || 'school');
  }
  app.querySelectorAll('#pfExams button').forEach(b => b.onclick = () =>
    b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')));

  /* 🆕 b319 · «حفظ» يُضاء حين يتغيّر شيءٌ في بطاقته ويُطفأ إن عاد كما كان — ملاحظةُ مراجع التصميم: «زرّ الحفظ مفعّل دائماً».
     🔑 والحكمُ صورةُ البطاقة كلِّها لا حقلٌ حقل: قيمُ الحقول (والخفيُّ منها: تاريخُ الميلاد) وأزرارُ الاختيار (`aria-pressed`:
        بطاقتا «ما جئت لأجله» واختباراتُك · b335) — فما يُضاف إلى البطاقة غداً يدخل الحكمَ بلا سطرٍ هنا.
     ⚠️ والحكمُ بعد دورة الحدث (`setTimeout`): تاريخُ الميلاد يُكتب في حقله الخفيّ بمستمِعٍ على المستند (`syncDate` · ui.js)،
        ومستمِعُ البطاقة يسبقه في الصعود — فلو حُكم فوراً لقُرئت القيمةُ قبل كتابتها.
     ⚠️ والزرُّ في أثناء الحفظ («…») لا يُمسّ: الحفظُ يعيده بنفسه، والشاشةُ تُرسم بعده فتُؤخذ صورةٌ جديدة. */
  {
    const btn = document.getElementById('pfSave'), sec = btn?.closest('section');
    if(sec){
      const snap = () => JSON.stringify([
        ...[...sec.querySelectorAll('input, select, textarea')].map(e => e.type === 'checkbox' ? e.checked : e.value),
        ...[...sec.querySelectorAll('[aria-pressed]')].map(e => e.getAttribute('aria-pressed'))]);
      const base = snap();
      btn.disabled = true;
      const judge = () => setTimeout(() => { if(btn.textContent !== '…') btn.disabled = snap() === base; });
      ['input', 'change', 'click'].forEach(ev => sec.addEventListener(ev, judge));
    }
  }

  document.getElementById('pfSave').onclick = async e => {
    const b = e.currentTarget;
    /* 🔁 b295 · والقولُ سطرٌ بجوار الزرّ (`aria-live`) لا نافذةٌ عابرة — والخطأُ فيه كهرمانيّ (انتبه) */
    const say = (t, warn) => { const el = document.getElementById('pfSay'); el.textContent = plainErr(t); el.classList.toggle('is-warn', !!warn); };
    say('');
    const name = document.getElementById('pfName').value.trim();
    if(!name){ say('الاسم الكامل مطلوب', true); return; }

    /* 🆕 b335 · ما جئت لأجله يُفحص قبل أيّ كتابة — فلا يُحفظ الاسمُ ثمّ يُردّ الباقي. والبطاقةُ تقرّر المطلوب:
       الصفُّ للمدرسيّ، واختبارٌ واحدٌ على الأقلّ لـ«أستعد لاختبار». وبلا بطاقاتٍ فالمدرسيّ (والمعلّمُ لا يمرّ هنا) */
    const kind  = document.querySelector('#pfKind [aria-pressed="true"]')?.dataset.k || 'school';
    const exBox = document.getElementById('pfExams');
    const exNow = exBox ? [...exBox.querySelectorAll('[aria-pressed="true"]')].map(x => Number(x.dataset.id)) : null;
    if(!isTeacher()){
      if(kind === 'exam' && !exNow?.length){ say('اختبار واحد على الأقل مطلوب', true); exBox?.querySelector('button')?.focus(); return; }
      if(kind === 'school' && !document.getElementById('pfGrade')?.value){
        say('صفّك الدراسي مطلوب', true); document.getElementById('pfGrade')?.focus(); return; }
    }

    b.disabled = true; b.textContent = '…';
    let changed = 0;

    /* ① الاسم — عمودٌ ممنوحٌ (٥٠). و«صفر صفوف» ليس نجاحاً (نظير ١٠٦) */
    if(name !== (S.prof.full_name || '')){
      const { data, error } = await api.setMyName(S.user.id, name);
      if(error || !data?.length){
        b.disabled = false; b.textContent = 'حفظ';
        say('تعذّر حفظ الاسم — ' + (error?.message || 'لم يمسّ صفَّك شيء'), true); return;
      }
      S.prof.full_name = name; changed++;
    }

    /* ①ب حقولُ المعلّم — **كتابةٌ واحدة لا ثلاث.** ثلاثةُ نداءاتٍ
       متتابعة تُنتج نجاحاً جزئياً عند انقطاعٍ في الوسط: يُحفظ الاسمُ
       وتسقط النبذة، ولا يعرف صاحبُها أيُّهما وقع. */
    if(isTeacher()){
      const school = document.getElementById('pfSchool').value.trim() || null;
      const bio    = document.getElementById('pfBio').value.trim() || null;
      const yrRaw  = document.getElementById('pfYears').value.replace(/[^\d]/g, '');
      const years  = yrRaw === '' ? null : Number(yrRaw);
      const same = school === (S.prof.school ?? null)
                && bio    === (S.prof.bio ?? null)
                && years  === (S.prof.years_exp ?? null);
      if(!same){
        const { data, error } = await api.setMyTeacherInfo(S.user.id, { school, bio, years });
        if(error || !data?.length){
          b.disabled = false; b.textContent = 'حفظ';
          say('تعذّر الحفظ — ' + (error?.message || 'لم يمسّ صفَّك شيء'), true); return;
        }
        S.prof.school = school; S.prof.bio = bio; S.prof.years_exp = years; changed++;
      }
    }

    /* ①ج 🆕 b240 · تاريخُ الميلاد — للطالب وحده، ويُكتب إن تغيّر. والفراغُ لا يُرسل: لا محوَ من هنا (التعليلُ عند الحقل) */
    const bd = document.getElementById('pfBirth')?.value || '';
    if(bd && bd !== (Z.birth || '')){
      const bad = birthProblem(bd);
      if(bad){ b.disabled = false; b.textContent = 'حفظ'; say(bad, true); focusDateField('pfBirth'); return; }
      const { data: r, error } = await api.setMyBirthdate(bd);
      if(error || !r?.ok){
        b.disabled = false; b.textContent = 'حفظ';
        say('تعذّر حفظ تاريخ الميلاد — ' + (error?.message || r?.error || ''), true); return;
      }
      Z.birth = bd; changed++;
    }

    /* ② الصفّ — دالّةٌ لا UPDATE: تتحقّق أنّ الصفّ ينتمي للسلّم.
       وللطالب وحده: المعلّمُ لا صفَّ له، والحقلُ غيرُ مرسومٍ عنده.
       🆕 b173 · **والمسارُ معه في نداءٍ واحد** — والدالّةُ تكتبهما معاً:
          حفظُ الصفّ بلا مسارٍ يمحو المسارَ المحفوظ (api.setMyGrade). فيُرسَل
          ما في الحقل، والحقلُ يحمل المحفوظَ ما دام صالحاً للصفّ (`fillPaths`). */
    /* ②أ 🆕 b335 · «اختباراتك» — تُستبدل القائمةُ كلُّها (`set_my_exams`) إن تغيّرت. **وقبل المنهج:** من انتقل إلى «أستعد لاختبار»
       ثمّ انقطع ما بين النداءين يبقى على صفّه ومعه اختباراتُه، لا على منهجٍ بلا صفوفٍ وبلا اختبار */
    if(exNow && !isTeacher()){
      const ids = l => [...l].sort((a, b) => a - b).join();
      if(ids(exNow) !== ids(Z.subjects.filter(x => x.my_exam).map(x => Number(x.id)))){
        const { data:r, error } = await api.setMyExams(exNow);
        if(error || !r?.ok){
          b.disabled = false; b.textContent = 'حفظ';
          say('تعذّر حفظ اختباراتك — ' + (error?.message || r?.error || ''), true); return;
        }
        changed++;
      }
    }

    /* ②ب 🆕 b335 · وإلى منهج الاختبار — بلا صفٍّ ولا مسار (`set_my_grade` تقبل الصفَّ الفارغ لمنهجٍ لا صفوفَ له) */
    if(kind === 'exam' && Z.examScale && !onExamScale(S.prof) && !isTeacher()){
      const { data:r, error } = await api.setMyGrade(Number(Z.examScale.id), null, null);
      if(error || !r?.ok){
        b.disabled = false; b.textContent = 'حفظ';
        say('تعذّر حفظ المنهج — ' + (error?.message || r?.error || ''), true); return;
      }
      S.prof.scale_id = Number(Z.examScale.id); S.prof.level_id = null; S.prof.path_id = null; changed++;
    }

    const g = kind === 'exam' ? '' : (document.getElementById('pfGrade')?.value || '');
    if(g){
      const [sc, lv] = g.split('|');
      const pv  = document.getElementById('pfPathWrap')?.hidden ? ''
                : (document.getElementById('pfPath')?.value || '');
      const pth = pv ? Number(pv) : null;
      if(String(sc) !== String(S.prof.scale_id) || String(lv) !== String(S.prof.level_id)
         || pth !== (S.prof.path_id ?? null)){
        const { data:r, error } = await api.setMyGrade(Number(sc), Number(lv), pth);
        if(error || !r?.ok){
          b.disabled = false; b.textContent = 'حفظ';
          say('تعذّر حفظ الصفّ — ' + (error?.message || r?.error || ''), true); return;
        }
        S.prof.scale_id = Number(sc); S.prof.level_id = Number(lv); S.prof.path_id = pth; changed++;
      }
    }

    b.disabled = false; b.textContent = 'حفظ';
    if(!changed){ say('لا جديد يُحفظ'); return; }
    FLASH = 'حُفظت بياناتك';
    /* 🔑 والشاشةُ تُعاد بناءً على الجديد: الصفُّ يُبدّل الموادَّ والمستوى،
       فعرضٌ قديمٌ بعد حفظٍ ناجح يُقرأ فشلاً. */
    loadProfile();
  };

  wirePw(app);
  document.getElementById('pfPwGo').onclick = async e => {
    const inp = document.getElementById('pfPw');
    const say = (t, warn) => { const el = document.getElementById('pfPwSay'); el.textContent = plainErr(t); el.classList.toggle('is-warn', !!warn); };
    const pw = inp.value.trim();
    if(pw.length < 6){ say('كلمة المرور ٦ أحرف على الأقل', true); return; }
    const b = e.currentTarget; b.disabled = true; b.textContent = '…';
    const { error } = await api.updatePassword(pw);
    b.disabled = false; b.textContent = 'تغيير كلمة المرور';
    if(error){ say('تعذّر التغيير — ' + error.message, true); return; }
    inp.value = '';
    say('تغيّرت كلمة المرور');
  };
}
