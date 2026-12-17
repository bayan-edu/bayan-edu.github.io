/* ══════════════════════════════════════════════════════════
   بيان — profile.js  ·  الملفّ الشخصيّ — للطالب وللمعلّم

   ثلاثةُ أقسام: **البيانات الشخصية** · القسمُ الخاصُّ بالدور · **الحساب**.
     الطالب:  الاسم · الصفّ والمسار · الصورة   ‖  تعلّمي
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
import { app, head, esc, AR, N, errBox, nav, scrollTop, G, goRoute, icon, birthProblem, skeleton, dateField, focusDateField, pwField, wirePw } from './ui.js';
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
    const [scRes, sbRes, bdRes] = await Promise.all([ api.academicScales(), api.listSubjects(),
                                                      api.myBirthdate().then(r => r, () => ({})) ]);
    Z = { scales: scRes.data || [], subjects: sbRes.data || [],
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

/* ═══ حقولُ البيانات — لكلّ دورٍ ما يخصّه ═══ */
function studentFields(p){
  /* الصفّ: القيمةُ «سلّم|صفّ» كما في البوابة — صيغةٌ واحدة في الموضعين،
     فلا تتفارق قراءتان لشيءٍ واحد. (🔁 b319 · وانتقل إلى `gradeFields` أدناه) */
  return `
    ${fld('<label class="sx-lab" for="pfName">اسمك كما يظهر في التقارير</label>',
          `<input type="text" id="pfName" class="sx-field" dir="auto" value="${esc(p.full_name || '')}">`, { wide: true })}

    ${/* 🆕 b240 · تاريخُ الميلاد (207 · ق٦ ④) — ومن أخطأه يصحّحه هنا، فتُعاد طبقتُه في المكتبة على مستواه نفسِه.
          ولا يُمحى من هنا: المكتبةُ تحتاجه، ومن أراد محوَه فبابُه حذفُ الحساب (§٩). */''}
    ${/* 🆕 b313 · بثلاث قوائم عربيّة الترتيب والأرقام — والتعليلُ عند `dateField` (ui.js). والعنوانُ بلا `for`: لا حقلَ واحداً يُشار إليه */''}
    ${fld('<span class="sx-lab">تاريخ ميلادك</span>',
          dateField('pfBirth', /^\d{4}-\d{2}-\d{2}$/.test(Z.birth || '') ? Z.birth : '', 'sx-field'),
          { wide: true, note: 'تُختار به كتب مكتبة بيان المناسبة لعمرك، ولا يراه معلمك.' })}`;
}

/* 🆕 b319 · الصفُّ والمسارُ في بطاقة «تعلّمي» لا في «البيانات الشخصية» — ملاحظةُ مراجع التصميم:
   «المنهج والصفّ مدفونان في البيانات الشخصية».
   🔑 والفرقُ ليس ترتيباً: الاسمُ والميلادُ تصحيحُ بيان، والصفُّ **يُبدّل الموادَّ التي تظهر** (التنبيهُ
      تحته). فحفظٌ واحدٌ يجمعهما يجعل تصحيحَ حرفٍ في الاسم ومرورَ الطالب إلى صفٍّ آخر ضغطةً واحدة
      لا يُفرّق بينهما. ⇒ لكلّ بطاقةٍ حفظُها، وكلُّ حفظٍ يقول ما حفظ. */
function gradeFields(p){
  const opts = Z.scales.map(sc => `
    <optgroup label="${esc(sc.name)}">
      ${(sc.levels || []).slice().sort((a,b)=>a.rank-b.rank).map(l => `
        <option value="${sc.id}|${l.id}" ${
          String(p.scale_id)===String(sc.id) && String(p.level_id)===String(l.id)
            ? 'selected' : ''}>${esc(l.name)}</option>`).join('')}
    </optgroup>`).join('');
  return `
    ${fld('<label class="sx-lab" for="pfGrade">صفّك الدراسيّ</label>',
          `<select id="pfGrade" class="sx-field"><option value="">— الصفّ —</option>${opts}</select>`, { cls: 'sx-grade' })}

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
    <p class="sx-note is-wide">تغيير الصفّ أو المسار يُبدّل الموادّ التي تظهر لك.</p>`;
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

/* اسمُ المسار المحفوظ — من السلّم نفسِه، فلا نداءَ له
   🔓 b319 · ولا يُنادى الآن: سطرُ «المسار» في «تعلّمي» صار حقلَه (التعليلُ عند `learnCard`). باقٍ لمن أعاد عرضَه نصّاً. */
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
  /* 🆕 b319 · العددُ عددُ ما تعرضه الرئيسةُ بطاقاتٍ — ملاحظةُ مراجع التصميم: «موادّ صفّك ٦» هنا و٣ في الرئيسة.
     🔑 الرئيسةُ تعرض المفتوحةَ بطاقاتٍ، وتجمع المغلقةَ في سطرٍ واحد («قيد الإعداد: …» · `soon` في home_page.js).
        وكان هذا العددُ يعدّهما معاً، فرقمان لشيءٍ واحد في شاشتين يتفارقان والطالبُ يصدّق أيَّهما.
     ⇒ يُعدّ بحكم الرئيسة نفسِه (`notReady` بلا شُعَب ⇒ مغلقة)، ويُقال الباقي في سطرٍ تحته لا يُخفى. */
  const shut    = x => notReady(x) && !(x.streams || []).length;
  const open    = subs.filter(x => !shut(x)).length, soon = subs.length - open;
  const mentors = Z.subjects.filter(x => x.mentor_name);
  return `
    <section class="sx-card sx-sec" id="pfLearn" aria-labelledby="pfH2">
      <h2 class="sx-sh" id="pfH2">تعلّمي</h2>
      ${/* 🔓 b319 · وسقط سطرا «الصفّ الحاليّ» و«المسار» من هنا: صار الحقلان في هذه البطاقة نفسِها، والقائمةُ تعرض المختار.
            وكان حكمُ b173 فيهما: المسارُ باسمه (لا «الشعبة: محفوظة») و«لم يُختر بعد» حين ينتظر الحقل — والقائمةُ الفارغة
            «— المسار —» تقولها الآن في موضع الاختيار نفسِه. */''}
      <div class="sx-form">${gradeFields(p)}</div>
      <div class="sx-acts">
        <button type="button" class="sx-btn is-main" id="pfGSave" disabled>حفظ</button>
        <p class="sx-say" id="pfGSay" role="status" aria-live="polite"></p>
      </div>
      <div class="sx-kvs">
        ${kv('موادّ صفّك', AR(open))}
        ${soon ? `<p class="sx-note">و${N(soon,'مادّة أخرى','مادّتان أخريان','موادّ أخرى','مادّةً أخرى')} قيد الإعداد.</p>` : ''}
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
let FLASH = null;   // 🔁 b319 · { id, t } — حفظان في بطاقتين، فالقولُ يعود إلى سطر صاحبه

function render(){
  const p = S.prof || {};
  const said = FLASH; FLASH = null;

  app.innerHTML = `<div class="sx sx-read sx-pf">
    <div class="sx-top"><h1 class="sx-h1">ملفّي</h1></div>
    ${Z.err ? errBox(Z.err, 'ملفّك') : ''}
    <section class="sx-card sx-sec" id="pfMe" aria-labelledby="pfH1">
      <h2 class="sx-sh" id="pfH1">البيانات الشخصية</h2>
      ${idHead(p)}
      <div class="sx-form">
        ${isTeacher() ? teacherFields(p) : studentFields(p)}
      </div>
      <div class="sx-acts">
        ${/* 🆕 b319 · معطّلٌ حتى يتغيّر شيء — ملاحظةُ مراجع التصميم: «الحفظ مفعّلٌ دائماً».
              زرٌّ رئيسٌ أزرقُ لا شيءَ وراءه يدعو إلى ضغطةٍ جوابُها «لا جديد يُحفظ». والحكمُ عند `watchSave` أدناه. */''}
        <button type="button" class="sx-btn is-main" id="pfSave" disabled>حفظ</button>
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
  if(said) setTimeout(() => { const el = document.getElementById(said.id); if(el) el.textContent = said.t; }, 60);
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

  /* 🔁 b319 · حفظان لا حفظ: البياناتُ الشخصيةُ في بطاقتها، والصفُّ والمسارُ في «تعلّمي» (التعليلُ عند `gradeFields`).
     والكتابةُ نفسُها بنداءاتها وأحكامها كما كانت حرفاً — انقسم الزرُّ لا المنطق. */
  const sayIn = id => (t, warn) => { const el = document.getElementById(id); el.textContent = t; el.classList.toggle('is-warn', !!warn); };
  const val   = id => document.getElementById(id)?.value ?? '';

  /* ما في حقول الصفّ الآن — يقرؤه الحفظُ ويقرؤه حكمُ «تغيّر شيء» فلا يتفارقان */
  const gradeNow = () => {
    const g = val('pfGrade');
    if(!g) return null;
    const [sc, lv] = g.split('|');
    const pv  = document.getElementById('pfPathWrap')?.hidden ? '' : val('pfPath');
    const pth = pv ? Number(pv) : null;
    return { sc, lv, pth, moved: String(sc) !== String(S.prof.scale_id) || String(lv) !== String(S.prof.level_id)
                                || pth !== (S.prof.path_id ?? null) };
  };
  /* وما في حقول البيانات الشخصية — بالمقارنات التي يكتب بها الحفظُ نفسُه */
  const teachNow = () => {
    const yr = val('pfYears').replace(/[^\d]/g, '');
    return { school: val('pfSchool').trim() || null, bio: val('pfBio').trim() || null, years: yr === '' ? null : Number(yr) };
  };
  const meMoved = () => {
    if(val('pfName').trim() !== (S.prof.full_name || '')) return true;
    if(isTeacher()){
      const t = teachNow();
      return t.school !== (S.prof.school ?? null) || t.bio !== (S.prof.bio ?? null) || t.years !== (S.prof.years_exp ?? null);
    }
    const bd = val('pfBirth');
    return !!bd && bd !== (Z.birth || '');
  };

  /* 🆕 b319 · «حفظ» يُضاء حين يتغيّر حقلٌ في بطاقته ويُطفأ إن عاد كما كان.
     ⚠️ والحكمُ بعد دورة الحدث (`setTimeout`): تاريخُ الميلاد يُكتب في حقله الخفيّ بمستمِعٍ على المستند
        (`syncDate` · ui.js)، ومستمِعُ البطاقة يسبقه في الصعود — فلو حُكم فوراً لقُرئت القيمةُ قبل كتابتها.
     ⚠️ والزرُّ في أثناء الحفظ («…») لا يُمسّ: الحفظُ يعيده بنفسه. */
  const watchSave = (sec, btn, moved) => {
    if(!sec || !btn) return;
    const judge = () => setTimeout(() => { if(btn.textContent !== '…') btn.disabled = !moved(); });
    sec.addEventListener('input', judge); sec.addEventListener('change', judge);
  };

  const meBtn = document.getElementById('pfSave');
  watchSave(document.getElementById('pfMe'), meBtn, meMoved);
  meBtn.onclick = async () => {
    const b = meBtn, say = sayIn('pfSay');
    /* 🔁 b295 · والقولُ سطرٌ بجوار الزرّ (`aria-live`) لا نافذةٌ عابرة — والخطأُ فيه كهرمانيّ (انتبه) */
    say('');
    const name = val('pfName').trim();
    if(!name){ say('الاسم الكامل مطلوب', true); return; }

    b.disabled = true; b.textContent = '…';
    const fail = t => { b.disabled = false; b.textContent = 'حفظ'; say(t, true); };
    let changed = 0;

    /* ① الاسم — عمودٌ ممنوحٌ (٥٠). و«صفر صفوف» ليس نجاحاً (نظير ١٠٦) */
    if(name !== (S.prof.full_name || '')){
      const { data, error } = await api.setMyName(S.user.id, name);
      if(error || !data?.length){ fail('تعذّر حفظ الاسم — ' + (error?.message || 'لم يمسّ صفَّك شيء')); return; }
      S.prof.full_name = name; changed++;
    }

    /* ①ب حقولُ المعلّم — **كتابةٌ واحدة لا ثلاث.** ثلاثةُ نداءاتٍ
       متتابعة تُنتج نجاحاً جزئياً عند انقطاعٍ في الوسط: يُحفظ الاسمُ
       وتسقط النبذة، ولا يعرف صاحبُها أيُّهما وقع. */
    if(isTeacher()){
      const { school, bio, years } = teachNow();
      const same = school === (S.prof.school ?? null)
                && bio    === (S.prof.bio ?? null)
                && years  === (S.prof.years_exp ?? null);
      if(!same){
        const { data, error } = await api.setMyTeacherInfo(S.user.id, { school, bio, years });
        if(error || !data?.length){ fail('تعذّر الحفظ — ' + (error?.message || 'لم يمسّ صفَّك شيء')); return; }
        S.prof.school = school; S.prof.bio = bio; S.prof.years_exp = years; changed++;
      }
    }

    /* ①ج 🆕 b240 · تاريخُ الميلاد — للطالب وحده، ويُكتب إن تغيّر. والفراغُ لا يُرسل: لا محوَ من هنا (التعليلُ عند الحقل) */
    const bd = val('pfBirth');
    if(bd && bd !== (Z.birth || '')){
      const bad = birthProblem(bd);
      if(bad){ fail(bad); focusDateField('pfBirth'); return; }
      const { data: r, error } = await api.setMyBirthdate(bd);
      if(error || !r?.ok){ fail('تعذّر حفظ تاريخ الميلاد — ' + (error?.message || r?.error || '')); return; }
      Z.birth = bd; changed++;
    }

    b.textContent = 'حفظ';
    if(!changed){ b.disabled = true; say('لا جديد يُحفظ'); return; }
    FLASH = { id: 'pfSay', t: 'حُفظت بياناتك' };
    /* 🔑 والشاشةُ تُعاد بناءً على الجديد: فعرضٌ قديمٌ بعد حفظٍ ناجح يُقرأ فشلاً. */
    loadProfile();
  };

  /* ② الصفّ — دالّةٌ لا UPDATE: تتحقّق أنّ الصفّ ينتمي للسلّم.
     وللطالب وحده: المعلّمُ لا صفَّ له، والحقلُ غيرُ مرسومٍ عنده.
     🆕 b173 · **والمسارُ معه في نداءٍ واحد** — والدالّةُ تكتبهما معاً:
        حفظُ الصفّ بلا مسارٍ يمحو المسارَ المحفوظ (api.setMyGrade). فيُرسَل
        ما في الحقل، والحقلُ يحمل المحفوظَ ما دام صالحاً للصفّ (`fillPaths`). */
  const gBtn = document.getElementById('pfGSave');
  watchSave(document.getElementById('pfLearn'), gBtn, () => !!gradeNow()?.moved);
  if(gBtn) gBtn.onclick = async () => {
    const b = gBtn, say = sayIn('pfGSay'), g = gradeNow();
    say('');
    if(!g?.moved){ b.disabled = true; say('لا جديد يُحفظ'); return; }
    b.disabled = true; b.textContent = '…';
    const { data:r, error } = await api.setMyGrade(Number(g.sc), Number(g.lv), g.pth);
    if(error || !r?.ok){
      b.disabled = false; b.textContent = 'حفظ';
      say('تعذّر حفظ الصفّ — ' + (error?.message || r?.error || ''), true); return;
    }
    S.prof.scale_id = Number(g.sc); S.prof.level_id = Number(g.lv); S.prof.path_id = g.pth;
    FLASH = { id: 'pfGSay', t: 'حُفظ صفّك' };
    /* 🔑 والشاشةُ تُعاد: الصفُّ يُبدّل الموادَّ والمستوى، فعددُ «موادّ صفّك» القديمُ بعد حفظٍ ناجح يُقرأ فشلاً. */
    loadProfile();
  };

  wirePw(app);
  document.getElementById('pfPwGo').onclick = async e => {
    const inp = document.getElementById('pfPw');
    const say = (t, warn) => { const el = document.getElementById('pfPwSay'); el.textContent = t; el.classList.toggle('is-warn', !!warn); };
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
