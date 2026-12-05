/* ══════════════════════════════════════════════════════════
   بيان — editor.js  ①  الوجهة والدرس

   المسار:  المقرّرات ← دروس المقرَّر ← نموذج الدرس
   والأسئلة في editor_quiz.js — فلا يتضخّم هذا الملف.

   ⚠️ هذا الملف مصمَّم للحاسوب أولاً، بخلاف بقية المنصة.
      التأليف عمل مكتب: قوائم متجاورة ومعاينة وترتيب.
      استثناء واعٍ لا سهو.
   ══════════════════════════════════════════════════════════ */
import * as api from './api.js';
import { S } from './state.js';
import { app, head, toast, esc, escA, AR, errBox, nav, setWide, scrollTop, N,
         ICONS, KINDS, icon, gradesText, yearsText } from './ui.js';
import { openQuiz } from './editor_quiz.js';
import { openItems } from './editor_items.js';
import { mediaUrl } from './media.js';
import { openCards } from './editor_cards.js';
import { openStrands, strandsOf, strandSelect, clearStrands } from './editor_strands.js';
import { openObjectives } from './editor_objectives.js';
import { openBanks } from './editor_banks.js';
import { openQuizImport, openCardsImport, openMapImport, openIndexImport,
         openTextsImport, openBankImport } from './editor_import.js';

/* شجرة التأليف تُحمَّل مرة وتُخزَّن — لا تتغيّر أثناء الجلسة */
async function tree(){
  if(S.tree) return S.tree;
  const { data, error } = await api.authorTree();
  if(error){ return { _error: error }; }
  S.tree = data || {};
  return S.tree;
}

const byId  = (arr, id) => (arr || []).find(x => String(x.id) === String(id));
/* 🆕 b195 · وحداتُ المقرَّر بمواضعها فيه — وحداتُه والمستعارةُ معاً (184) */
const sortUnits = us => (us || []).slice().sort((a,b) => a.position - b.position);
const isNarrow = () => window.innerWidth < 900;

/* 🆕 b201 · التنويهُ يظهر مرّةً في عمر الجهاز ويُغلَق — قرارُ المالك (٢٧ أكتوبر): «يظهر مرة ويغلق».
   كان سدسَ الشاشة في كلّ زيارةٍ وكلِّ تبديلِ منهج، وخبرٌ عُرف مرّةً لا يزيد بالتكرار شيئاً.
   🔑 ويُعَدّ «رُئي» لحظةَ رسمه لا لحظةَ إغلاقه: فالإغلاقُ يُخفيه من الشاشة القائمة، وما بعدها بلا تنويه
      أُغلق أو لم يُغلق — وهو «مرّة» بحرفها.
   ⚠️ و`localStorage` يرمي في التصفّح الخاصّ ⇒ يعود التنويهُ كما كان قبلُ في كلّ زيارة، والإغلاقُ يعمل. */
const NARROW_SEEN = 'ed-narrow-seen';
const narrowNote = () => {
  if(!isNarrow()) return '';
  try{
    if(localStorage.getItem(NARROW_SEEN)) return '';
    localStorage.setItem(NARROW_SEEN, '1');
  }catch(e){}
  return `<div class="warnbox ed-nn"><span>المحرّر مصمَّم للحاسوب — الشاشة الضيّقة تعمل، لكن الترتيب
       والمعاينة أوضح على شاشة أوسع.</span>
     <button type="button" class="iconbtn" data-nn-x aria-label="إغلاق التنبيه">${icon('close')}</button></div>`;
};
/* مستمعٌ واحدٌ على المستند في عمر الوحدة — كقائمة الاستيراد أسفل: التنويهُ يُرسم في ثلاث شاشات */
document.addEventListener('click', e => {
  e.target.closest?.('[data-nn-x]')?.closest('.ed-nn')?.remove();
});


/* ═══════════ ① المقرّرات ═══════════ */

export async function openEditor(scaleId, levelId){
  nav('editor'); setWide(true);
  /* 🔓 b139 · وسقط الوصف — **قرارُ صاحب المنصّة: حشوٌ وثقيلُ الصياغة.**
     وهو واحدٌ من ثلاثةٍ سقطت معاً، ومِعيارُها واحد: **وصفٌ يقول ما يقوله
     العنوانُ فوقه أو ما تراه العينُ تحته يُرفع، ووصفٌ يقول ما لا يُعرف
     من مكانٍ آخر يبقى** (كـ«الأضعف أوّلاً — الترتيب توجيه» في الأداء،
     و«اختبارات قائمة بذاتها — لا تتبع درساً ولا مقرَّراً» في أدوات القياس).
     📌 وهنا أبينُ ما كان: «المقرَّر الذي يكون فيه التأليف» تحت عنوان
        «التأليف» — **إعادةُ العنوان بعبارةٍ أطول منه.**
     ⚠️ والفارغُ يُخفى ولا يُفرَّغ: `head()` تُسقط `.sub` حين تغيب. */
  head("التأليف", "");
  app.innerHTML = `<div class="status">جار التحميل…</div>`;

  const t = await tree();
  if(t._error){ app.innerHTML = errBox(t._error, 'شجرة التأليف'); return; }

  /* 🏠 بيتُ المقرَّر سُلّمُ مادته لا مستواه.
     ومادةٌ بلا سُلّم تسكن سلّماً اصطلاحياً id='free'.
     🆕 b210 · وكانت «كيف أذاكر؟» مثالَها واسمُها «🚀 مهارات عامة» — حتى رُبطت بالمنهج ١٢ (٣٠ أكتوبر)، وسُمّي
     المنهجُ باسم المجموعة بقرار المالك. فصار الاسمُ يكرّر منهجاً حقيقيّاً ⇒ «بلا منهج»، اسمُ المنصّة للفراغ
     نفسه (`admin_content.js` · «— بلا منهج»). ولا مادّةَ فيها اليوم (قِيس ٣١ أكتوبر). */
  const FREE    = { id:'free', name:'🗂️ بلا منهج', kind:'proficiency' };
  const scaleOf = c => (byId(t.subjects, c.subject_id) || {}).scale_id ?? 'free';
  const owned   = new Set((t.courses || []).map(scaleOf));
  const scales  = [...(t.scales || []), FREE].filter(s => owned.has(s.id));

  if(!scales.length){
    app.innerHTML = `<div class="card" style="text-align:center;padding:30px">
      <div style="font-size:2rem;margin-bottom:10px">🗂️</div>
      <div class="rev-q">لا مقرّرات متاحة لك للتأليف</div>
      <div class="line">صلاحية التأليف تُمنح من المدير.</div></div>`;
    return;
  }

  /* || لا ? : — فمعرّفٌ قديمٌ من زرّ رجوع يرتدّ للأول بدل أن يُنتج undefined */
  const sc     = (scaleId ? byId(scales, scaleId) : null) || scales[0];
  const levels = (t.levels || []).filter(l => l.scale_id === sc.id)
                                 .sort((a,b) => a.rank - b.rank);

  const mine = (t.courses || []).filter(c => scaleOf(c) === sc.id);
  const free = mine.some(c => c.level_id === null);
  const lv   = (levelId ? byId(levels, levelId) : null) || (free ? null : levels[0] || null);
  const courses = mine.filter(c => lv ? c.level_id === lv.id : c.level_id === null);

  /* نكرةٌ تُبنى منها المعرفة: ال+نطاق */
  const rung = sc.kind === 'proficiency' ? 'مستوى' : 'صف';

  /* 🆕 b192 · المقرَّرُ بلا صفٍّ يراه طلابُ الصفوف كلِّها (`courses_of`: الفراغُ حاليٌّ لكلّ صفّ)
     ⇒ الخيارُ يسمّي **أثرَه** لا فراغَه. كان «— بلا صف —» فيقرؤه المؤلّفُ نقصاً.
     ⚠️ و«مشترك» لا «كل»: «كلّ الصفوف» في قائمة تصفيةٍ تُقرأ «بلا تصفية»، وهو لا يعرض
        إلا المشترك — فمؤلّفٌ يختاره يومَ تُضاف موادُّ الصفوف يبحث عن رياضيات الثاني فلا يجدها.
     قرارُ المالك (٢٥ أكتوبر) — نزل مع «القدرات العامة» (`182`)، أوّلِ مقرَّرٍ صفّيٍّ بلا صفّ. */
  const shared = sc.kind === 'proficiency' ? 'مشترك بين المستويات' : 'مشترك بين الصفوف';

  const subj = id => byId(t.subjects, id) || {};
  const path = id => byId(t.paths, id);

  /* 🆕 b240 · طبقاتُ السلّم من القاعدة (`author_tree.tiers` · 207): الأعمارُ والسقف — وسقطت `TIER_AGES` التي كانت
     نسختَها الثانية هنا (b239). والمعدودُ يحكمه العدد (`yearsText`): «٥–٧ سنوات» · «١١–١٣ سنة».
     🔑 **والسقفُ يُرى على البطاقة** (ق١٤ · ق١٥): مقرَّرُ السقف يحمل «سقف الطبقة» — منه يعبر الطالبُ إلى الطبقة التي فوقها —
        وما فوقه **يُعتَّم ولا يُغلق** («فوق سقف الطبقة»): لا يصل إليه طالب، والمصمّمُ قد يبني فيه. */
  const tierOf = c => c.tier && (t.tiers || []).find(x => String(x.scale_id) === String(sc.id) && x.code === c.tier);

  /* 🆕 b252 · **بابُ معاينة المكتبة** (220 · قرارُ المالك ١٩ نوفمبر: «ضع باب المعاينة في شاشة التأليف»): رفوفُ هذا المستوى كما يراها
     طالبُه — بأغلفتها وترتيبها، والمسودّاتُ بقلمٍ لمن يؤلّف (`previewLibrary` · student.js). والمكتبةُ تُعرف بجنسها (`family = 'reading'`)
     كما تعرفها خانةُ «عنوان الرف» (218). وبلا مستوى (المشترك) لا باب: رفوفُ المكتبة لمستوًى بعينه.
     📌 والطبقةُ أوّلُ طبقةٍ في المستوى فيها كتب (ترتيبُ رموزها `M1`…`M4` ترتيبُ أعمارها)، وإلّا أوّلُها — ومن الرفوف يُبدَّلان معاً. */
  const libSubj = lv && courses.map(c => subj(c.subject_id)).find(s => s.family === 'reading');
  const pvTier  = libSubj && ([...courses].filter(c => c.lessons > 0)
                    .sort((a, b) => String(a.tier).localeCompare(String(b.tier)))[0] || courses[0])?.tier || null;
  const ages   = x => `${AR(x.age_from)}–${yearsText(x.age_to ?? x.age_from)}`;

  const card = c => {
    const s = subj(c.subject_id), p = path(c.path_id);
    const T = tierOf(c);
    const above = !!(T && lv && lv.rank > T.ceiling), atTop = !!(T && lv && lv.rank === T.ceiling);
    return `<div class="ed-card ${c.curate?'':'ro'}${above ? ' off' : ''}" data-c="${c.id}">
      <div class="ed-ic">${esc(s.icon || '📘')}</div>
      <div style="flex:1;min-width:0">
        ${/* 🆕 b172 · بطاقةُ المقرَّر — والشاشةُ السابقةُ لقائمة الدروس، فلو
              صحّت الثانيةُ وحدَها لانتقل القارئُ من سطرٍ مستقيمٍ إلى مائل.
              وأربعُ موادّ من عشرين لاتينيّةُ الاسم (٢٢ أكتوبر). */''}
        ${/* 🆕 b239 · والمقرَّرُ ذو الطبقة بعنوانه (206): طبقاتُ المستوى الواحد أربعُ بطاقاتٍ لمادّةٍ واحدة،
              فاسمُ المادّة يكرّرها أربعاً، وعنوانُها «مكتبة بيان — البراعم» يفرّقها. */''}
        <div class="ed-t" dir="auto">${esc(c.tier ? c.title : (s.name || c.title))}</div>
        <div class="ed-m">
          ${p ? `<span class="chip g" dir="auto">${esc(p.name)}</span>` : ''}
          ${T ? `<span class="chip g">${ages(T)}</span>` : ''}
          ${atTop ? '<span class="chip">سقف الطبقة</span>' : above ? '<span class="chip">فوق سقف الطبقة</span>' : ''}
          ${/* 🆕 b194 · شارةُ الشُّعبة (183) — والبطاقةُ تحمل اسمَ المادّة لا المقرَّر، فمقرَّرا القدرات
                (علميّ · نظريّ) بطاقتان بالاسم نفسِه لا يفرّقهما غيرُها. وعلى نسق المسار: كلاهما «لمن». */''}
          ${c.stream ? `<span class="chip g" dir="auto">${esc(c.stream)}</span>` : ''}
          ${/* 🆕 b210 · شارةُ مدى الصفوف (193) — «لمن» كالمسار والشعبة، فبلونهما */''}
          ${c.min_rank != null ? `<span class="chip g">${gradesText(c)}</span>` : ''}
          ${c.elective_group ? '<span class="chip">اختيارية</span>' : ''}
          <span class="chip">👥 ${N(c.students,'طالب','طالبان','طلاب','طالباً')}</span>
          <span class="chip ${c.lessons ? 'g' : ''}">${N(c.lessons,'درس','درسان','دروس','درساً')}</span>
          ${c.curate ? '' : '<span class="chip">مصادر فقط</span>'}
        </div>
      </div>
      <div class="qz-go">←</div>
    </div>`;
  };

  app.innerHTML = `
    ${narrowNote()}
    <div class="ed-bar ed-scope">
      <label class="fl" style="margin:0">المنهج</label>
      <select id="sc">${scales.map(x =>
        `<option value="${x.id}" ${x.id===sc.id?'selected':''}>${esc(x.name)}</option>`).join("")}</select>
           ${levels.length ? `
        <label class="fl" style="margin:0">ال${rung}</label>
        <select id="lv">
          ${free ? `<option value="" ${lv?'':'selected'}>— ${shared} —</option>` : ''}
          ${levels.map(x => `<option value="${x.id}"
            ${lv && x.id===lv.id?'selected':''}>${esc(x.name)}</option>`).join("")}
        </select>` : ''}
      ${libSubj ? `<button class="btn ghost" id="pvLib" style="margin-inline-start:auto">معاينة الرفوف</button>` : ''}
      ${S.roleInfo?.role === 'admin' ? `<button class="btn ghost" id="tools"
         ${libSubj ? '' : 'style="margin-inline-start:auto"'}>🎯 أدوات القياس</button>` : ''}
    </div>
    ${/* 🆕 b210 · الفهرسُ يُرفض لمادّةٍ بلا منهج («لا يُكتب هدفٌ بلا سلّم») — فيُقال قبل أن يُطلب */''}
    ${sc.id === 'free' ? '<div class="line">لا يُكتب فهرسُ أهدافٍ لمادّةٍ بلا منهج</div>' : ''}
    <div class="ed-grid">${courses.map(card).join("")}</div>
    ${!courses.length ? `<div class="status">لا مقرّرات في هذا ال${rung}</div>` : ''}`;

  document.getElementById("sc").onchange = e => openEditor(e.target.value, null);
    const lvEl = document.getElementById("lv");        // ⚠️ قد لا يوجد — سُلّم بلا مستويات
  if(lvEl) lvEl.onchange = e => openEditor(sc.id, e.target.value);
   const tb = document.getElementById("tools");
  if(tb) tb.onclick = () => openTools();
  /* 🆕 b252 · والرجوعُ إلى المنهج والمستوى نفسَيهما — و`import()` لا استيرادٌ ثابت: student.js وحدةُ الطالب، ولا تُحمَّل للمؤلّف إلا هنا */
  const pvb = document.getElementById("pvLib");
  if(pvb) pvb.onclick = async () => {
    const { previewLibrary } = await import('./student.js');
    previewLibrary(libSubj.id, lv.id, pvTier, () => openEditor(sc.id, lv.id));
  };
  app.querySelectorAll(".ed-card").forEach(el =>
    el.onclick = () => openCourse(byId(t.courses, el.dataset.c)));
  scrollTop();
}

/* ═══════════ ①ب أدوات القياس ═══════════
   أداةٌ قائمة بذاتها: لا درسَ لها ولا مقرَّر — لأن التسكين يسبق التسكين.
   والمحطّة اختبارٌ كامل في quizzes، والذي يربطها جدولُ التوجيه. */

export async function openTools(){
  nav('editor'); setWide(true);
  head("أدوات القياس", "اختبارات قائمة بذاتها — لا تتبع درساً ولا مقرَّراً");
  app.innerHTML = `<div class="ed-bar">
    <button class="btn ghost" id="bk2">→ رجوع إلى التأليف</button></div>
    <div class="status">جار التحميل…</div>`;
  const { data, error } = await api.listTools();
  /* 🔧 errBox يقرأ error.message — فتمريرُ النصّ يُنتج «خطأ غير معروف» */
  if(error){ app.innerHTML = errBox(error, 'أدوات القياس'); return; }
  const tools = data || [];

  const stationRow = st => `
    <div class="ed-card" data-q="${st.id}">
      <div class="ed-ic">${st.published ? '🟢' : '⚪'}</div>
      <div style="flex:1;min-width:0">
        ${/* 🆕 b172 · وأدواتُ القياس أشدُّ المواضع حاجةً لا أقلَّها: **تسعُ
              محطّاتٍ من تسع لاتينيّةُ العنوان** (`Routing Station` …) —
              قِيس ٢٣ أكتوبر. وعنوانُ المحطّة هو لسانُ ورقتها. */''}
        <div class="ed-t" dir="auto">${esc(st.title || st.code)}</div>
        <div class="ed-m">
          ${st.station != null ? `<span class="chip g">محطّة ${AR(st.station)}</span>` : ''}
          <span class="chip ${st.n ? 'g' : ''}">${AR(st.n || 0)} بنداً</span>
          ${st.published ? '' : '<span class="chip">غير منشورة</span>'}
        </div>
      </div>
      <button class="it-b st-del" data-del="${st.id}" title="حذف">🗑</button>
      <div class="qz-go">←</div>
    </div>`;
  app.innerHTML = `
    ${narrowNote()}
    <div class="ed-bar">
      <button class="btn ghost" id="bk2">→ رجوع إلى التأليف</button>
      <button class="btn primary" id="newst" style="margin-inline-start:auto">＋ محطّة جديدة</button>
    </div>
    ${tools.map(t => `
      <div class="ed-sec">
        <div class="ed-sec-h">
          ${/* واسمُ الأداة لاتينيٌّ دائماً (`ielts_placement`) — ومعه المادّة. */''}
          <span class="ed-t" dir="auto">${esc(t.tool)}</span>
          <span class="chip" dir="auto">${esc(t.subject)}</span>
          <span class="chip g">${AR((t.stations||[]).length)} محطّة</span>
          <button class="btn ghost" data-rt="${esc(t.tool)}"
                  style="margin-inline-start:auto;padding:5px 12px;font-size:.85em">⇢ شجرة التوجيه</button>          
        </div>
        <div class="ed-grid">${(t.stations||[]).map(stationRow).join("")}</div>
      </div>`).join("")}
    ${!tools.length ? `<div class="card" style="text-align:center;padding:30px">
      <div style="font-size:2rem;margin-bottom:10px">🎯</div>
      <div class="rev-q">لا أدوات قياس بعد</div>
      <div class="line">أداة تُنشأ بأن يُعطى اختبار اسم أداة ورقم محطّة.</div></div>` : ''}`;

  document.getElementById("bk2").onclick = () => openEditor();
     document.getElementById("newst").onclick = () => newStation(tools);
     app.querySelectorAll(".st-del").forEach(el => el.onclick = async ev => {
    ev.stopPropagation();                    // لئلّا يُفتح الاختبار مع الحذف
    const id = +el.dataset.del;
    const { data } = await api.deleteQuiz(id);
    if(!data?.confirm){ toast(data?.error || "تعذّر الحذف"); return; }

    const msg = data.n > 0
      ? `«${data.title}» فيها ${AR(data.n)} بنداً — أتُحذف كلُّها؟`
      : `أتُحذف المحطّة «${data.title}»؟`;
    if(!confirm(msg)) return;

    const r = await api.deleteQuiz(id, true);
    if(!r.data?.ok){ toast(r.data?.error || r.error?.message); return; }
    toast("حُذفت"); openTools();
  });
  app.querySelectorAll(".ed-card").forEach(el =>
    el.onclick = () => openQuiz({ id: +el.dataset.q, station: true,
                                  title: el.querySelector('.ed-t')?.textContent || '' }));
  app.querySelectorAll("[data-rt]").forEach(el =>
    el.onclick = () => openRoutes(el.dataset.rt));
  scrollTop();
}

/* محطّةٌ جديدة — تُنشأ باسم أداةٍ ومادّة، لا بمقرَّر.
   والأداة تُخلق بأوّل محطّةٍ تحمل اسمها: لا جدولَ لها. */
async function newStation(tools){
  const t = await tree();
  // author_tree تُرجع المواد النشطة كلَّها بلا وسم إشراف.
  // والحارس في save_quiz (can_curate) ⇒ يردّ من لا يملك، برسالةٍ تقول السبب.
  const subs = t.subjects || [];
  if(!subs.length){ toast("لا مواد نشطة"); return; }
   
  const names = [...new Set((tools||[]).map(x => x.tool))];

  app.innerHTML = `
    <div class="card" style="max-width:560px;margin:0 auto">
      <div class="ed-t" style="margin-bottom:16px">محطّة جديدة</div>

      <label class="fl">المادة</label>
      <select id="ns_sub">${subs.map(s =>
        `<option value="${s.id}">${esc(s.name)}</option>`).join("")}</select>

      <label class="fl" style="margin-top:14px">اسم الأداة</label>
      <input id="ns_tool" list="ns_tools" dir="auto"
             placeholder="ielts_placement" value="${esc(names[0] || '')}">
      <datalist id="ns_tools">${names.map(n =>
        `<option value="${esc(n)}">`).join("")}</datalist>
      <div class="eq-hint">يُكتب اسم قائم لتُضاف المحطّة إليه، أو اسم جديد لأداة جديدة.</div>

      <label class="fl" style="margin-top:14px">عنوان المحطّة</label>
      <input id="ns_title" dir="auto" placeholder="التوجيه · اللوحة L · فحص الحدّ ١">

      <div style="display:flex;gap:12px;margin-top:14px">
        <div style="flex:1"><label class="fl">رقم المحطّة</label>
          <input id="ns_no" type="number" min="1" value="1"></div>
        <div style="flex:1"><label class="fl">الدقائق</label>
          <input id="ns_min" type="number" min="1" value="12"></div>
      </div>

      <label class="fl" style="margin-top:14px">دور المحطّة في التوجيه</label>
      <select id="ns_k">
        <option value="routing">محطّة التوجيه — يدخلها الجميع، ولا مستوى يخرج منها</option>
        <option value="panel">محطّة قياس — يخرج منها مستوًى أو إحالة إلى حدّ</option>
        <option value="boundary">محطّة حدّ — تحسم لبساً، ويخرج منها مستوًى دائماً</option>
        <option value="productive">محطّة إنتاج — يصحّحها المعلّم، ولا توجيه لها</option>
      </select>

      <div class="nav" style="margin-top:20px">
        <button class="btn primary" id="ns_ok">إنشاء</button>
        <button class="btn ghost" id="ns_no2">إلغاء</button>
      </div>
    </div>`;

  document.getElementById("ns_no2").onclick = () => openTools();
    document.getElementById("ns_ok").onclick = async (e) => {
    const btn = e.currentTarget;
    if(btn.disabled) return;
   
    const g = id => document.getElementById(id).value.trim();
    if(!g("ns_tool") || !g("ns_title")){ toast("اسم الأداة وعنوان المحطّة مطلوبان"); return; }

    const { data, error } = await api.saveQuiz({
      subject: +g("ns_sub"), tool: g("ns_tool"), title: g("ns_title"),
      station: +g("ns_no") || null, minutes: +g("ns_min") || 25,
      stationKind: g("ns_k"), official: true });

    if(error){ toast(error.message); return; }
    if(!data.ok){ toast(data.error); return; }
    toast("أُنشئت المحطّة");
    openTools();
  };
  scrollTop();
}

/* ═══════════ ①ج شجرة التوجيه ═══════════
   التوجيه بياناتٌ لا شيفرة: الدليل يقول إن العتبات تُعاير بعد ١٠٠ طالب،
   فتعديلُها صفٌّ في شاشة لا نشرُ إصدار. */

export async function openRoutes(tool){
  nav('editor'); setWide(true);
  head("شجرة التوجيه", tool);
  app.innerHTML = `<div class="status">جار التحميل…</div>`;

  const { data, error } = await api.toolRoutes(tool);
  if(error){ app.innerHTML = errBox(error, 'التوجيه'); return; }
  const T = data, R = T.readiness || {};
  const st = T.stations || [], lv = T.levels || [];

  const KIND = { routing:'توجيه', panel:'قياس', boundary:'حدّ', productive:'إنتاج' };

  const routeRow = r => `
    <div class="rt" data-r="${r.id}">
      <span class="rt-n">${AR(r.min)}–${AR(r.max)}</span>
      <span class="rt-a">${r.verdict === 'next'
        ? `→ ${esc(r.to_title || '⚠️ محطّة محذوفة')}`
        : `⇒ ${esc(r.level || '⚠️ مستوًى محذوف')}`}</span>
      ${r.note ? `<span class="rt-note">${esc(r.note)}</span>` : ''}
      <button class="it-b" data-red="${r.id}" title="تحرير">✏️</button>
      <button class="it-b" data-rdel="${r.id}" title="حذف">🗑</button>
    </div>`;

  app.innerHTML = `
    ${narrowNote()}
    <div class="ed-bar">
      <button class="btn ghost" id="bk3">→ رجوع إلى الأدوات</button>
    </div>

    <div class="card ${R.ok ? 'rt-ok' : 'rt-bad'}" style="margin-bottom:18px">
      <div class="ed-t">${R.ok ? '✅ شجرة مكتملة' : '⚠️ الشجرة ناقصة'}</div>
      <div class="ed-m" style="margin-top:6px">
        <span class="chip g">${AR(R.stations || 0)} محطّة</span>
        <span class="chip g">${AR(R.routes || 0)} مسار</span></div>
      ${(R.issues || []).length ? `<ul class="rt-iss">${
        R.issues.map(i => `<li>${esc(i)}</li>`).join("")}</ul>` : ''}
    </div>

    ${st.map(s => `
      <div class="ed-sec">
        <div class="ed-sec-h">
          <span class="ed-t">${s.station != null ? AR(s.station) + ' · ' : ''}${esc(s.title)}</span>
          <span class="chip">${KIND[s.kind] || '—'}</span>
          <span class="chip g">${AR(s.n || 0)} بنداً</span>
          ${s.published ? '' : '<span class="chip">غير منشورة</span>'}
          <button class="btn ghost" data-radd="${s.id}"
                  style="margin-inline-start:auto;padding:5px 12px;font-size:.85em">＋ مسار</button>
        </div>
        ${(s.routes || []).length
          ? `<div class="rt-list">${s.routes.map(routeRow).join("")}</div>`
          : `<div class="eq-hint" style="display:block;padding:10px 3px">
               ${s.kind === 'productive' ? 'محطّة إنتاج — لا توجيه لها'
                                         : '⚠️ لا مسار يغادر هذه المحطّة'}</div>`}
      </div>`).join("")}`;

  document.getElementById("bk3").onclick = () => openTools();

  app.querySelectorAll("[data-radd]").forEach(el =>
    el.onclick = () => routeForm(tool, +el.dataset.radd, null, st, lv));

  app.querySelectorAll("[data-red]").forEach(el => el.onclick = () => {
    const id = +el.dataset.red;
    const s  = st.find(x => (x.routes||[]).some(r => r.id === id));
    routeForm(tool, s.id, s.routes.find(r => r.id === id), st, lv);
  });

  app.querySelectorAll("[data-rdel]").forEach(el => el.onclick = async () => {
    if(!confirm("حذف هذا المسار؟ ⚠️ وقد يُنتج فجوة في المدى.")) return;
    const { data, error } = await api.deleteRoute(+el.dataset.rdel);
    if(error || !data?.ok){ toast(error?.message || data?.error); return; }
    toast("حُذف المسار"); openRoutes(tool);
  });
  scrollTop();
}


/* نموذج المسار — والحقول تتبع الحكم: next تحتاج وجهة · done تحتاج مستوًى */
function routeForm(tool, fromId, r, stations, levels){
  const s = stations.find(x => x.id === fromId) || {};
  const box = document.createElement('div');
  box.className = 'modal';
  box.innerHTML = `
    <div class="card" style="max-width:520px;margin:auto">
      <div class="ed-t" style="margin-bottom:4px">${r ? 'تحرير مسار' : 'مسار جديد'}</div>
      <div class="eq-hint" style="display:block;margin-bottom:16px">
        من «${esc(s.title || '')}» · ${AR(s.n || 0)} بنداً</div>

      <div style="display:flex;gap:12px">
        <div style="flex:1"><label class="fl">من درجة</label>
          <input id="rf_min" type="number" min="0" max="${s.n || 0}" value="${r?.min ?? 0}"></div>
        <div style="flex:1"><label class="fl">إلى درجة</label>
          <input id="rf_max" type="number" min="0" max="${s.n || 0}" value="${r?.max ?? (s.n || 0)}"></div>
      </div>

      <label class="fl" style="margin-top:14px">الحكم</label>
      <select id="rf_v">
        <option value="next" ${r?.verdict !== 'done' ? 'selected' : ''}>→ إلى محطّة تالية</option>
        <option value="done" ${r?.verdict === 'done' ? 'selected' : ''}>⇒ ينتهي بمستوًى</option>
      </select>

      <div id="rf_next" style="${r?.verdict === 'done' ? 'display:none' : ''}">
        <label class="fl" style="margin-top:12px">المحطّة التالية</label>
        <select id="rf_to">${stations.filter(x => x.id !== fromId).map(x =>
          `<option value="${x.id}" ${r?.to_quiz === x.id ? 'selected' : ''}>${
            x.station != null ? AR(x.station) + ' · ' : ''}${esc(x.title)}</option>`).join("")}</select>
      </div>

      <div id="rf_done" style="${r?.verdict === 'done' ? '' : 'display:none'}">
        <label class="fl" style="margin-top:12px">المستوى</label>
        <select id="rf_lv">${levels.map(l =>
          `<option value="${l.id}" ${r?.level_id === l.id ? 'selected' : ''}>${esc(l.name)}</option>`).join("")}</select>
      </div>

      <label class="fl" style="margin-top:14px">سبب القاعدة — يقرؤه من يُعاير بعد سنة</label>
      <input id="rf_note" dir="auto" value="${esc(r?.note || '')}"
             placeholder="P2/P3 ملتبس ⇒ محطّة الحدّ ١">

      <div class="nav" style="margin-top:20px">
        <button class="btn primary" id="rf_ok">حفظ</button>
        <button class="btn ghost" id="rf_x">إلغاء</button>
      </div>
    </div>`;
  document.body.appendChild(box);

  const $ = id => box.querySelector('#' + id);
  $('rf_v').onchange = e => {
    $('rf_next').style.display = e.target.value === 'next' ? '' : 'none';
    $('rf_done').style.display = e.target.value === 'done' ? '' : 'none';
  };
  $('rf_x').onclick = () => box.remove();

  $('rf_ok').onclick = async e => {
    const b = e.currentTarget; if(b.disabled) return;
    b.disabled = true; b.textContent = "…";
    const v = $('rf_v').value;
    const { data, error } = await api.saveRoute({
      id: r?.id ?? null, from: fromId,
      min: +$('rf_min').value, max: +$('rf_max').value, verdict: v,
      to:    v === 'next' ? +$('rf_to').value : null,
      level: v === 'done' ? +$('rf_lv').value : null,
      note:  $('rf_note').value.trim() || null });
    if(error || !data?.ok){
      b.disabled = false; b.textContent = "حفظ";
      toast(error?.message || data?.error); return; }
    box.remove(); toast("حُفظ المسار"); openRoutes(tool);
  };
}

/* أيقونةُ البطاقات — صورةٌ لا رسمٌ خطّيّ، كأخواتها منذ `b146`.
   ⚠️ وليست في `ICONS`: البطاقاتُ ليست `item_kind` (التعليلُ في
      `student.js` عند نظيرتها). */
const DECK_IMG = `<img src="/img/kind/deck.webp" class="ic-3d" alt=""
  width="40" height="40" loading="lazy">`;

/* ═══════════ ② دروس المقرَّر ═══════════ */

/* 🆕 b186 · قائمةُ الاستيراد في شريط الأدوات (`.ed-tm`) تُطوى بنقرةٍ خارجها وبـEsc —
   كلوحتَي الجرس والحساب في ui.js وبحكمهما: **مستمعان على المستند مرّةً في عمر
   الوحدة** لا في كلّ رسم، وإلّا تراكما مع كلّ فتحٍ للمقرَّر.
   📌 وEsc يُعيد التركيزَ إلى زرّها، والنقرُ خارجها لا يُعيده (التعليلُ عند `shutPop`). */
document.addEventListener('click', e => {
  document.querySelectorAll('.ed-tm[open]').forEach(d => {
    if(!d.contains(e.target)) d.open = false;
  });
});
document.addEventListener('keydown', e => {
  if(e.key !== 'Escape') return;
  const d = document.querySelector('.ed-tm[open]');
  if(d){ d.open = false; d.querySelector('summary')?.focus(); }
});

/* 🆕 b187 · بروازُ المقرَّر وزرُّ شريطه — مصدرٌ واحدٌ لشاشتين: دروسِه هنا وبطاقاتِه
   (`editor_cards.js`). ونسختان لبرواز واحد تفترقان يوماً بصمت.
   📌 والبروازُ المادّةُ والصفّ وحدهما: هما مفتاحُ مجموعة البطاقات بعينه (مادّة ·
      صفّ — رأسُ `editor_cards.js`)، ودروسُ المقرَّر تزيد عليهما المسارَ والعدد. */
export async function courseTags(course){
  const t = await tree();
  return [(byId(t.subjects, course.subject_id) || {}).name || course.title,
          byId(t.levels, course.level_id)?.name];
}

/* و`attrs` لما يزيد على الزرّ — حالُ زرٍّ يُبدِّل وضعاً (`aria-pressed`) مثلاً. */
export const toolBtn = (id, ic, label, cls = '', attrs = '') =>
  `<button type="button" class="ed-tb${cls}" id="${id}"${attrs ? ' ' + attrs : ''}>${
    icon(ic)}<span>${label}</span></button>`;

/* 🆕 b214 · رأسُ شريط الأوامر (`.eq-tb`) — سهمُ الرجوع وعنوانُ الشاشة وما يخصّها، لمحرّر الاختبار
   وشاشة تركيب النموذج معاً. والتعليلُ البصريّ عند `.eq-tb` في screens.css.
   🔑 **والعنوانُ يُقرأ من `#head` ولا يُمرَّر:** `head()` تكتبه هناك وتبني منه عنوانَ التبويب — فنصٌّ
      ثانٍ يُكتب هنا يفترق عنه يوماً. والترويسةُ مخفيّةٌ بنمطٍ على هذه الشاشات، فهذا موضعُه المرئيّ الوحيد.
   📌 والرجوعُ سهمٌ يقول وجهتَه في `title` و`aria-label` — حكمُ b186: «اسمُ الوجهة وحده لا يقول إنّه رجوع»،
      والسهمُ وحده لا يقول إلى أين. وكان زرُّه يحمل اسمَ الدرس فيَعِد بالدرس، ووجهتُه قائمةُ الدروس. */
export const cmdHead = (id, backTo, sub) => {
  const t = document.getElementById('head')?.textContent || '';
  return `
    <button type="button" class="iconbtn eq-back" id="${id}"
            aria-label="${escA(backTo)}" title="${escA(backTo)}">${icon('back')}</button>
    <div class="eq-id">
      <h1 class="eq-ttl" dir="auto" title="${escA(t)}">${esc(t)}</h1>
      ${sub ? `<div class="eq-lsn" dir="auto" title="${escA(sub)}">${esc(sub)}</div>` : ''}
    </div>`;
};

export async function openCourse(course){
  nav('editor'); setWide(true);
  const t = await tree();
  const s = byId(t.subjects, course.subject_id) || {};
  const p = byId(t.paths, course.path_id);

  /* 🔓 b172 · وسقطت `esc` من النداء: `head()` تكتب بـ`textContent` لا
     بـ`innerHTML` (مصرَّحٌ به عندها: «الأسماءُ تأتي من القاعدة»)، فالتهريبُ
     هنا **يُظهر `&amp;` حرفاً** في اسم مادّةٍ فيها «&».
     ⚠️ وهذا بابُها الوحيد (قِيس على `js/` كلِّه: نداءٌ واحد)، **وصفرُ مادّةٍ
        اليوم فيها محرفُ تهريب** — فالعطلُ نائمٌ لا قائم، ويُسدّ قبل أن يستيقظ.
     🆕 b186 · **والمادّةُ وعددُ الطلاب نزلا إلى البرواز** كشاشة دروس الطالب
        (`loadLessons` · `b139`) — طلبُ المالك (٢٤ أكتوبر). كان اسمُ المادّة عنواناً
        وتحته سطرٌ فيه «طالب» وحدها: صيغةُ الواحد بلا رقم (`N`) صحيحةٌ في جملة، **وفي
        سطرٍ منفردٍ تُقرأ اسمَ دورٍ لا عدداً.** ⇒ «طالب واحد»، وما سواه بـ`N` كما كان.
     📌 والعنوانُ «دروس المقرَّر» اسمُ الشاشة القائم (فتاتُ نموذج الدرس يعود إليها
        به)، والبروازُ بترتيب الطالب: المادّةُ ثمّ الصفّ — الأعمُّ قبل الأخصّ — ثمّ
        المسارُ إن كان، والعددُ آخراً. **والصفُّ جديدٌ هنا:** لم تكن الشاشةُ تقوله،
        فمقرَّرا الإنجليزيّة لصفّين كانا يحملان «English» عنواناً واحداً.
     ⚠️ و`head()` تُسقط الفارغ — فمقرَّرٌ بلا صفٍّ ولا مسارٍ يحمل بروازين.
     🆕 b187 · والمادّةُ والصفّ من `courseTags` — وبها يبدأ بروازُ البطاقات أيضاً. */
  const n = Number(course.students) || 0;
  head("دروس المقرَّر", "", false, [...await courseTags(course), p?.name,
       n === 1 ? 'طالب واحد' : N(n, 'طالب', 'طالبان', 'طلاب', 'طالباً')]);
  app.innerHTML = `<div class="status">جار تحميل الدروس…</div>`;

  const { data, error } = await api.authorLessons(course.id);
  const lessons = data || [];
  const strands = await strandsOf(course.subject_id);

  /* التجميع بالوحدة — والوحدات من الشجرة لا من الدروس،
     فتظهر الوحدة الفارغة أيضاً */
  const units = sortUnits(course.units);
  const group = uid => lessons.filter(l =>
    String(l.unit_id ?? '') === String(uid ?? ''));

  /* 🌿 والشارة آخر الشارات عمداً: الثلاث قبلها تقول «أيصلح للنشر؟»
     والفرع رابعُ شروطه — فمن يمسح الصفّ يقرأ نواقصه دفعةً واحدة.
     ولا تظهر «بلا فرع» في مادةٍ بلا فروع: إنذارٌ لا فعلَ بعده ضجيج. */
  /* ⛔ ومن لا يملك الهيكل (`curate`) يرى البابين مغلقَين لا مفتوحَين ثمّ
     يُردّ خلفهما: زرٌّ يُفتح ثمّ يقول «لا صلاحية لك» يُعلِّم أنّ الشاشة
     تكذب. والتعطيل يُرى — فالفجوة تُرى والصمت لا يُرى — والمصادر وحدها
     حيّة، وعليها تنويهٌ يقول ما تفعل. */
  /* 🆕 b195 · ودرسُ الوحدة المستعارة يُقرأ هنا ويُحرَّر في بيتها (184): أبوابُه مغلقةٌ تُرى
     كأبواب «مصادر فقط»، وصفُّه بلا `data-l` فلا يُفتح — والمشغّلُ يردّ حفظَه من هنا لو فُتح. */
  const HOME_ONLY = 'يُحرَّر في بيت الوحدة';
  const acts = l => l.borrowed ? `
      <button class="it-b wide" disabled title="${HOME_ONLY}">📦 المصادر (${AR(l.official_items)})</button>
      <button class="eq-go" disabled title="${HOME_ONLY}">📝 الاختبار</button>
      <div class="qz-go off" title="${HOME_ONLY}">تحرير ←</div>` : `
      <button class="it-b wide" data-it="${l.id}"${course.curate ? ''
        : ' title="اضغط هنا لإضافة مصدر جديد"'}>📦 المصادر (${AR(l.official_items)})</button>
      ${course.curate ? `
      <button class="eq-go ${l.has_quiz?'':'warn'}" data-q="${l.id}">
        ${l.has_quiz ? '📝 الاختبار' : '⚠️ إضافة اختبار'}</button>
      <div class="qz-go">تحرير ←</div>` : `
      <button class="eq-go" disabled title="الاختبار لفريق الإشراف">📝 الاختبار</button>
      <div class="qz-go off" title="تحرير الدرس لفريق الإشراف">تحرير ←</div>`}`;
  /* 🆕 b200 · `ed-lsn` و`ed-main` صنفان لا نمطٌ مضمَّن — بهما يلتفّ الصفُّ في الجوّال (screens.css). */
  const row = l => `<div class="ed-row ed-lsn${course.curate && !l.borrowed ? '' : ' ro'}"${
      l.borrowed ? '' : ` data-l="${l.id}"`}>
      <div class="ed-main">
        ${/* 🆕 b172 · `dir="auto"` — وهي القاعدةُ نفسُها التي يحملها عنوانُ
              الدرس عند الطالب (`lsn-t` · `b123`)، **وسقطت من شاشة المؤلّف**.
           🔴 والصفحةُ `rtl`، فعنوانٌ إنجليزيٌّ فيها فقرةٌ عربيّةُ الاتجاه:
              علامتُه الأخيرة محايدةٌ **تتبع الفقرةَ لا جملتَها** فتُرحَّل إلى
              أوّل السطر — `?Reading: Whose Responsibility Is It`.
           🔑 و`auto` لا `ltr`: الاتجاهُ من أوّل حرفٍ قويّ، فيصحّ للّسانين
              بسطرٍ واحد. وقِيس في Chromium بصندوق الحرف نفسِه (`Range`):
              الإنجليزيُّ انقلب إلى موضعه، **والعربيُّ لم يتزحزح بكسرٍ واحد.**
           📌 ولم تُقلَب الشاشة: الاتجاهُ لسانُ النصّ لا تخطيطُ الصفّ —
              فالشاراتُ والأزرارُ عربيّةٌ باقيةٌ على منطقها.
           📊 **والعطلُ لم يكن في صفٍّ دون صفّ** (قِيس في القاعدة · ٢٢ أكتوبر):
              ٩٩ عنواناً من ٢٦٦ يبدأ بلاتينيّ — ٥١ في الثاني الثانوي و٤٦ في
              الأول و٢ في IELTS، **وكلُّها كانت تُحاذى يميناً**. وثلاثةٌ تنتهي
              بمحايدٍ فتُرحَّل علامتُها إلى الصدر — واحدٌ منها في الأوّل الثانوي
              واثنان في الثاني، **فظهر الكسرُ حيث كثُر لا حيث وقع وحدَه.** */''}
        <div class="ed-t" dir="auto">${esc(l.title)}</div>
        ${/* 🔓 b150 · وسقطت شارتان كانتا تقولان ما يقوله الزرّان بجوارهما —
              **قرارُ صاحب المنصّة**: «N مصدراً» يقولها زرُّ «📦 المصادر (N)»،
              و«📝 اختبار» يقولها زرُّ «📝 الاختبار». واحدةٌ تُقرأ وأخرى
              تُنقَر والمعنى واحد — فبقي القابلُ للنقر وحدَه.
           🔑 **ولا معلومةَ ضاعت:** تحذيرُ «بلا اختبار» يحمله الزرُّ نفسُه
              بصنف `warn` ونصِّ «⚠️ إضافة اختبار». */''}
        <div class="ed-m">
          <span class="chip ${l.published ? 'g' : ''}">${l.published ? '✅ منشور' : '✏️ مسودّة'}</span>
          ${l.extras ? `<span class="chip">+${AR(l.extras)} إضافي</span>` : ''}
          ${/* 🔑 و`bdi` في الشارة لا `dir`: الشارةُ وسمٌ وعبارة، فقلبُها كلِّها
                يُخرج 🌿 من صدرها. **وقِيس: `🌿 Grammar` لا يتبدّل بها حرفاً**
                — والمكسبُ في اسمٍ ينتهي بمحايد: `Listening & Speaking?` بلا
                عزلٍ تُرحَّل علامتُه إلى صدر الشارة (`?Listening…`)، وبه تبقى.
             📌 **فهي حارسُ فجوةٍ نائمة:** ٣٤ فرعاً اليوم، ٨ لاتينيّةُ الاسم،
                **وصفرٌ ينتهي بمحايد** (قِيس ٢٢ أكتوبر) — فما يُكتب غداً لا
                ينكسر، ولا يُنتظر أن ينكسر ليُرى. */''}
          ${l.strand ? `<span class="chip">🌿 <bdi>${esc(l.strand.name)}</bdi></span>`
            : (strands.length ? `<span class="chip w">🌿 بلا فرع</span>` : '')}
        </div>
        ${/* 🆕 b150 · وحلّ محلّهما صفُّ مصادرِ الدرس — أيقوناتٌ تُنقَر فتفتح
              مصدرَها، واسمُها عند التمرير. (أضافها `166` إلى `author_lessons`،
              وكانت تردّ أعداداً فقط.)
           🎓 **وقيمتُها للمعلّم أكبرُ من اختصار نقرة: يرى غذاءَ الدرس بنظرة.**
              درسٌ كلُّه ملفّاتٌ للقراءة بلا مرئيٍّ ولا محاكاة يُفضح على
              البطاقة بلا أن يُفتح — وذاك عائقُ محتوًى يُرى قبل أن يُسأل عنه.
           ⚠️ والصفُّ يُحذف كلُّه حين لا مصدر: صفٌّ فارغٌ يُزيد ارتفاعَ كلّ
              سطرٍ بلا خبر. */''}
        ${(l.items||[]).length ? `<div class="kico ed-kico">
          ${[...l.items].sort((a,b) => (a.kind==='quiz') - (b.kind==='quiz'))
            .map((i,x,arr) => `${i.kind==='quiz' && x && arr[x-1].kind!=='quiz'
                                 ? '<i class="kico-sep"></i>' : ''}
            <button type="button" class="kic${i.kind==='quiz'?' q':''}"
            data-ed-it="${i.id}" data-tip="${escA(i.title)}"
            aria-label="${escA((KINDS[i.kind]||i.kind)+' · '+i.title)}"
            >${ICONS[i.kind]||'•'}</button>`).join("")}
          ${/* 🆕 b151 · وبطاقاتُ الدرس آخرَ الصفّ كما عند الطالب — وعدُّها
                من `author_lessons` (أضافه `167`).
             🎓 **والخبرُ الحقيقيُّ هو غيابُها لا حضورُها:** ٢١٣ درساً من
                ٢١٥ لها بطاقات، فالدرسُ الخالي يُفضح بأيقونةٍ ناقصةٍ في
                صفٍّ تعوّدت العينُ أن تراها فيه. */''}
          ${Number(l.cards||0) ? `<button type="button" class="kic" data-ed-deck="${l.id}"
            data-tip="${escA(N(l.cards,'بطاقة','بطاقتان','بطاقات','بطاقة'))}"
            aria-label="${escA('بطاقات الدرس · '+N(l.cards,'بطاقة','بطاقتان','بطاقات','بطاقة'))}"
            >${DECK_IMG}</button>` : ''}
        </div>` : ''}
      </div>
      ${acts(l)}
    </div>`;

  /* 🆕 b195 · والوحدةُ العابرة (184) تقول حالَها تحت عنوانها: في المستعير «مستعارة من» وبابُ
     بيتها، ولفريق الإشراف موضعُها وإزالتُها؛ وفي بيتها «تظهر أيضاً في» — فمن يحرّرها يعرف
     من يقرؤها قبل أن يغيّرها. */
  const posOptions = u => {
    const i = units.indexOf(u), prev = i > 0 ? units[i - 1] : null;
    return `<option value="" ${prev ? '' : 'selected'}>في البداية</option>` + units
      .filter(x => x !== u)
      .map(x => `<option value="${x.id}" ${x === prev ? 'selected' : ''}>بعد: ${esc(x.title)}</option>`).join('');
  };
  const unitBar = u => u.borrowed ? `<div class="ed-m ed-ub">
        <span class="chip g">مستعارة من: <bdi>${esc(u.home?.title || '')}</bdi></span>
        <button type="button" class="btn ghost" data-uhome="${u.home?.course_id ?? ''}">فتح في بيتها</button>
        ${course.curate ? `
        <select data-upos="${u.id}" aria-label="موضع الوحدة">${posOptions(u)}</select>
        <button type="button" class="btn ghost" data-unlink="${u.id}">إزالة من هذا المقرَّر</button>` : ''}
      </div>`
    : (u.shared || []).length ? `<div class="ed-m ed-ub"><span class="chip">تظهر أيضاً في: ${
        u.shared.map(x => `<bdi>${esc(x.title)}</bdi>`).join('، ')}</span></div>` : '';

  /* 🆕 b268 · قلمُ الوحدة وسهماها بجوار عنوانها — طلبُ المالك (٥ ديسمبر ٢٠٢٦): «رمز القلم بجوار اسم الوحدة لإمكانية
     تعديلها، وسهمٌ بجوارها لأعلى أو أسفل حسب موقعها لتحريك الوحدة (بدروسها)».
     كانت القاعدةُ تقبل الأمرين من قبل (`save_unit` تعدّل العنوانَ والموضع إن أُعطيت معرّفاً)، و`placeUnit` يرقّم الوحداتِ
     كلَّها (b195) — **ولم يُرسم لهما بابٌ إلا قائمةُ موضع المستعارة**، فبقيت الوحدةُ الأصيلة باسمها الأوّل وموضعِها الأوّل.
     🔑 والسهمُ يظهر حيث يُمكن التحريك وحده: الأولى بلا «أعلى» والأخيرةُ بلا «أسفل» — سهمٌ لا يفعل شيئاً وعدٌ كاذب.
     🔑 والدروسُ تتبع وحدتَها بلا كتابة: `list_lessons` ترتّب بموضع الوحدة ثمّ بموضع الدرس، فلا يُمسّ درس.
     📌 والقلمُ للأصيلة وحدها: المستعارةُ تُسمّى في بيتها (184). والسهمان للوحدات كلِّها: الترتيبُ واحدٌ بين النوعين،
        و`placeUnit` يكتب كلّاً بدالّته. وقائمةُ موضع المستعارة باقيةٌ كما هي: تقفز إلى موضعٍ بعيدٍ بنقرة. */
  const unitTools = u => {
    const i = units.indexOf(u);
    const b = (attrs, ic, label) => `<button type="button" class="ed-ui" ${attrs}
        aria-label="${label}" title="${label}">${icon(ic)}</button>`;
    return `<span class="ed-ut">
        ${u.borrowed ? '' : b(`data-uren="${u.id}"`, 'edit', 'تعديل اسم الوحدة')}
        ${i > 0 ? b(`data-umv="${u.id}" data-d="up"`, 'up', 'نقل الوحدة لأعلى') : ''}
        ${i < units.length - 1 ? b(`data-umv="${u.id}" data-d="down"`, 'down', 'نقل الوحدة لأسفل') : ''}
      </span>`;
  };

  const block = u => {
    const ls = group(u?.id ?? null);
    /* 🆕 b172 · وعنوانُ الوحدة كعنوان الدرس — `UNIT 1 · Living Well…`
          كان يُرسم من اليمين وعدّادُه عن يساره.
       🔑 والعدّادُ لا يُفسد الحكم: أرقامُه هنديّةٌ (`AR`)، **والرقمُ ليس
          حرفاً قويّاً** في خوارزمية `auto` — فالحَكَمُ أوّلُ حرفٍ من العنوان
          وحده. وقِيس: وحدةٌ عربيّةٌ بعدّادها لم تتبدّل.
       📊 و٤١ عنوانَ وحدةٍ من ٧٧ يبدأ بلاتينيّ (٢٢ أكتوبر). */
    return `<div class="grp" dir="auto"${u ? ` data-u="${u.id}"` : ''}>${esc(u ? u.title : 'دروس بلا وحدة')} <span class="chip">${
      AR(ls.length)}</span>${u && course.curate ? unitTools(u) : ''}</div>
      ${u ? unitBar(u) : ''}
      ${ls.length ? ls.map(row).join("") : '<div class="ed-empty">لا دروس بعد</div>'}`;
  };

  /* 🆕 b186 · شريطُ الأدوات — طلبُ المالك (٢٤ أكتوبر): «فكرةٌ تصميميّةٌ عصريّة للوضوح».
     كان تسعةَ أزرارٍ متساويةِ العرض (`button.btn` · `flex:1`) يلتفّ نصُّها أسطراً،
     وأربعةٌ منها تبدأ بـ«⇪ استيراد». ⇒ ثلاثُ مجموعاتٍ في سطحٍ واحد: الإنشاءُ ·
     المادّةُ · والاستيرادُ قائمةً واحدة في الطرف (`<details>`) — فالظاهرُ ستّةُ أزرار،
     كلٌّ بعرض كلمته. والتعليلُ البصريّ عند `.ed-tools` في screens.css.
     🔑 **والمعرّفاتُ هي هي** (`new` · `nu` · `cards` · `nst` · `nob` · `im*`): ربطُها
        أسفلُ لم يُمسّ، وزرُّ الاستيراد داخل القائمة يُنقَر كما كان خارجها.
     📌 و«＋ وحدة» صارت «وحدة جديدة» توأمَ «درس جديد»: زرّان بأيقونةٍ واحدة يفرّقهما
        الاسم. و«تستطيع» صارت «يمكنك» — مضارعٌ مخاطَبٌ يفرض المذكّر (الهويّة اللغويّة §٤). */
  app.innerHTML = `
    ${/* 🆕 b186 · «عودة للمقرّرات» — طلبُ المالك: اسمُ الوجهة وحده لا يقول إنّه رجوع. */''}
    <div class="crumb" id="bk">→ عودة للمقرّرات</div>
    ${errBox(error, 'دروس المقرَّر')}
    ${course.curate ? `<div class="ed-tools">
        <div class="ed-tg">
          ${toolBtn('new', 'plus', 'درس جديد', ' pri')}
          ${toolBtn('nu', 'plus', 'وحدة جديدة')}
          ${/* 🆕 b195 · ثالثُ أبواب الهيكل: وحدةٌ من مقرَّرٍ آخر بسطرٍ لا بنسخة (184) */''}
          ${toolBtn('nbu', 'link', 'استعارة وحدة')}
        </div>
        <div class="ed-tg">
          ${toolBtn('cards', 'cards', 'البطاقات')}
          ${/* 🆕 b196 · رابعُ أبواب المادّة: بنوكُها (185) — للمادّة لا للمقرَّر كفروعها وأهدافها */''}
          ${s.id ? toolBtn('nst', 'strands', 'فروع المادة') + toolBtn('nob', 'target', 'أهداف المادة')
                 + toolBtn('nbk', 'bank', 'بنوك المادة') : ''}
        </div>
        <details class="ed-tm">
          <summary class="ed-tb">${icon('import')}<span>استيراد</span>${icon('chev')}</summary>
          <div class="ed-tpop">
            ${toolBtn('imq', 'quiz', 'اختبار')}
            ${toolBtn('imc', 'cards', 'بطاقات')}
            ${toolBtn('imm', 'mindmap', 'خريطة الدروس')}
            ${toolBtn('imo', 'target', 'فهرس الأهداف')}
            ${toolBtn('imt', 'text', 'نصوص القراءة')}
            ${/* 🆕 b208 · سادسُ البوّابات (192): بنكُ أسئلةٍ للمادّة — وبابُه الثاني في «بنوك المادة» */''}
            ${s.id ? toolBtn('imb', 'bank', 'بنك أسئلة') : ''}
          </div>
        </details>
      </div>` :`<div class="warnbox">يمكنك إضافة مصادر إلى الدروس القائمة.</div>`}

    ${/* 🆕 b238 · شرطُ الترقية (205) — يُكتب حيث تُبنى الكتب (editor_promotion.js). لفريق الإشراف وحده، ويُرفع إن لم ينطبق */''}
    ${course.curate ? '<div id="edPromo"></div>' : ''}

    ${units.map(u => block(u)).join("")}
    ${group(null).length || !units.length ? block(null) : ''}

    ${!lessons.length && course.curate
      ? `<p class="hint">البداية بوحدة ثمّ درس — أو بدرس مباشرة.</p>` : ''}`;

   document.getElementById("bk").onclick = () => openEditor(
    (byId(t.subjects, course.subject_id) || {}).scale_id ?? 'free', course.level_id);
  const nb = document.getElementById("new");
  if(nb) nb.onclick = () => editLesson(course, null);
  const nu = document.getElementById("nu");
  if(nu) nu.onclick = () => newUnit(course);
  const cb = document.getElementById("cards");
  if(cb) cb.onclick = () => openCards(course);
  const ns = document.getElementById("nst");
  if(ns) ns.onclick = () => openStrands(course, s);
  const nob = document.getElementById("nob");
  if(nob) nob.onclick = () => openObjectives(course, s);
  const nbk = document.getElementById("nbk");
  if(nbk) nbk.onclick = () => openBanks(course, s);
  const imq = document.getElementById("imq");
  if(imq) imq.onclick = () => openQuizImport(course);
  const imm = document.getElementById("imm");
  if(imm) imm.onclick = () => openMapImport(course);
  const imo = document.getElementById("imo");               // 🎯 b177 · المرحلة ②
  if(imo) imo.onclick = () => openIndexImport(course);
  const imc = document.getElementById("imc");
  if(imc) imc.onclick = () => openCardsImport(course);
  const imt = document.getElementById("imt");               // 📖 b191 · بوّابةُ النصوص (180)
  if(imt) imt.onclick = () => openTextsImport(course);
  const imb = document.getElementById("imb");               // 🆕 b208 · بوّابةُ البنك (192)
  if(imb) imb.onclick = () => openBankImport(course);
  /* 🆕 b238 · لوحةُ الشرط بعد الرسم وبتحميلٍ كسول — فلا تؤخّر الدروسَ، ولا يدفع ثمنَها مقرَّرٌ لا ترقيةَ فيه */
  const ep = document.getElementById("edPromo");
  if(ep) import('./editor_promotion.js').then(m => m.mountPromotion(course, ep), () => ep.remove());
  /* 🆕 b195 · و`[data-l]` لا كلُّ صفّ: صفُّ الدرس المستعار بلا مفتاح، وبلا الشرط يفتح «درساً جديداً» */
  if(course.curate) app.querySelectorAll(".ed-row[data-l]").forEach(el =>
    el.onclick = () => editLesson(course, lessons.find(x => String(x.id) === el.dataset.l)));
  app.querySelectorAll("[data-q]").forEach(el => el.onclick = e => {
    e.stopPropagation();                       // لا يفتح تحرير الدرس معه
    openQuiz(course, lessons.find(x => String(x.id) === el.dataset.q));
  });
  app.querySelectorAll("[data-it]").forEach(el => el.onclick = e => {
    e.stopPropagation();
    openItems(course, lessons.find(x => String(x.id) === el.dataset.it));
  });
  /* 🆕 b150 · أيقونةُ المصدر على صفّ المعلّم تفتح مصدرَها.
     🔑 **والاختبارُ يفتح شاشةَ أسئلته لا يبدأ الاختبار** — فالمعلّم يؤلّف
        ولا يُمتحَن، وهو بابُ `openQuiz` نفسُه الذي يفتحه الزرُّ بجواره.
     ⚠️ وما لا رابطَ له (نصٌّ مكتوبٌ في `body`) يفتح شاشةَ المصادر، فهناك
        يُقرأ ويُحرَّر — ولا تُفتح نافذةٌ على `undefined`. */
  app.querySelectorAll("[data-ed-deck]").forEach(el => el.onclick = e => {
    e.stopPropagation();
    openCards(course, el.dataset.edDeck);        // مُرشَّحةً بهذا الدرس
  });
  app.querySelectorAll("[data-ed-it]").forEach(el => el.onclick = e => {
    e.stopPropagation();
    const l = lessons.find(x => (x.items||[]).some(i => String(i.id) === el.dataset.edIt));
    const i = l && (l.items||[]).find(x => String(x.id) === el.dataset.edIt);
    if(!i) return;
    /* 🆕 b195 · ومصدرُ الدرس المستعار يُفتح ليُقرأ، وما يُحرَّر منه (الاختبارُ وما بلا رابط) في بيته */
    if(l.borrowed && (i.kind === 'quiz' || !i.url)) return toast(HOME_ONLY);
    if(i.kind === 'quiz') return openQuiz(course, l);
    /* 🆕 b228 · والمقطعُ الصوتيّ يفتح نموذجَه لا ملفَّه — طلبُ المالك (٧ نوفمبر): «تفتح تبويب برابط الملف على r2 وليس شاشة
       تحرير الصوت (وهو المفترض)». ففي نموذجه سطورُه وكشفُها وحوارُه المولَّد (مختبر الصوتيّات)، والملفُّ يُسمع من مشغّله.
       وكان فتحُ الرابط حكمَ b150 يومَ لم يكن للمقطع ما يُحرَّر غيرُ رابطه. والمستعارُ على حكمه: ملفُّه يُسمع، ونموذجُه في بيته */
    if(i.kind === 'audio' && !l.borrowed) return openItems(course, l, { open: i.id });
    /* 🔴 b228 · وملفُّ الصوت يُفتح برابطه لا بمفتاحه: `r2:audio/…` ليس عنواناً يعرفه المتصفّح — كان التبويبُ يُفتح على ما لا
       يُحمَّل (قِيس في التجربة: مقطعُ الدرس المستعار). **والصوتُ وحده:** رابطُ المحاكاة مسارٌ في الموقع (`sims/…`) يُفتح كما هو،
       و`mediaUrl` تقرؤه مفتاحاً في المخزن فتكسره · ورابطُ المعلّم الخارجيّ كما هو — و`srcOf` حارسُ التضمين لا الفتح، يردّه */
    if(i.url) return window.open(i.kind === 'audio' ? (mediaUrl(i.url) || i.url) : i.url, '_blank', 'noopener');
    openItems(course, l);
  });

  /* 🆕 b195 · الوحدةُ العابرة: استعارتُها، وبيتُها، وإزالتُها، وموضعُها */
  const nbu = document.getElementById("nbu");
  if(nbu) nbu.onclick = () => borrowUnit(course);
  app.querySelectorAll("[data-uhome]").forEach(el => el.onclick = () => {
    const h = byId(t.courses, el.dataset.uhome);
    if(h) openCourse(h); else toast("بيت الوحدة غير متاح لك");
  });
  app.querySelectorAll("[data-unlink]").forEach(el => el.onclick = async () => {
    const u = byId(units, el.dataset.unlink);
    if(!u || !confirm(`أتُزال «${u.title}» من هذا المقرَّر؟ تبقى في بيتها كما هي.`)) return;
    el.disabled = true;
    const { data, error } = await api.unlinkUnit({ course: course.id, unit: u.id });
    if(error || !data?.ok){ el.disabled = false; toast(error?.message || data?.error); return; }
    toast("أُزيلت الاستعارة");
    reopenCourse(course.id);
  });
  app.querySelectorAll("[data-upos]").forEach(el => el.onchange = async () => {
    el.disabled = true;
    if(await placeUnit(course, el.dataset.upos, el.value || null)) toast("نُقلت الوحدة");
    reopenCourse(course.id);
  });

  /* 🆕 b268 · قلمُ الوحدة وسهماها (`unitTools` أعلاه).
     🔑 والصعودُ «بعد السابقة لسابقتها» والنزولُ «بعد التالية» — لغةُ `placeUnit` نفسُها، فلا دالّةَ ثانية للترتيب.
     ⚠️ والأسهمُ كلُّها تُعطَّل حتى يُعاد الرسم: نقرتان متتاليتان تكتبان ترقيمين من صورةٍ واحدةٍ قديمة فيتسابقان. */
  app.querySelectorAll("[data-uren]").forEach(el => el.onclick = async () => {
    const u = byId(units, el.dataset.uren);
    if(!u || !await renameUnit(course, u)) return;
    await reopenCourse(course.id);
    unitBack(u.id, '[data-uren]');
  });
  app.querySelectorAll("[data-umv]").forEach(el => el.onclick = async () => {
    const i = units.findIndex(u => String(u.id) === el.dataset.umv);
    const up = el.dataset.d === 'up';
    if(i < 0 || (up ? i === 0 : i === units.length - 1)) return;
    app.querySelectorAll("[data-umv]").forEach(x => x.disabled = true);
    const ok = await placeUnit(course, el.dataset.umv, up ? (units[i - 2]?.id ?? null) : units[i + 1].id);
    await reopenCourse(course.id);
    if(!ok) return;                                  // و`placeUnit` قالت سببَها
    toast("نُقلت الوحدة");
    unitBack(el.dataset.umv, `[data-d="${el.dataset.d}"]`);
  });
  scrollTop();
}

/* 🆕 b268 · بعد القلم والسهم تعود العينُ إلى الوحدة لا إلى رأس الصفحة: إعادةُ الرسم تُصعِد (`scrollTop`)،
   ومن ينقل وحدةً ثلاث درجاتٍ ينقر السهمَ ثلاثاً — فيجده تحت المؤشّر وفي يد لوحة المفاتيح، وإن بلغت الطرفَ
   فاختفى سهمُها أخذ التركيزَ أخوه. */
function unitBack(uid, sel){
  const h = app.querySelector(`.grp[data-u="${uid}"]`);
  if(!h) return;
  h.scrollIntoView({ block: 'center' });
  (h.querySelector(sel) || h.querySelector('[data-umv]') || h.querySelector('.ed-ui'))?.focus({ preventScroll: true });
}


/* ═══════════ ③ وحدة جديدة ═══════════ */

async function newUnit(course){
  const title = prompt("عنوان الوحدة:");
  if(!title) return;
  /* 🆕 b195 · بعد آخر وحدةٍ لا بعددها: المستعارةُ (184) في القائمة بمواضعها، والعددُ قد يساوي موضعاً قائماً */
  const { data, error } = await api.saveUnit({ course: course.id, title,
                            position: Math.max(0, ...(course.units || []).map(u => Number(u.position) || 0)) + 1 });
  if(error){ toast(error.message); return; }
  if(!data.ok){ toast(data.error); return; }
  toast("أُضيفت الوحدة");
  S.tree = null;                       // الشجرة تغيّرت
  const t = await tree();
  openCourse(byId(t.courses, course.id));
}

/* 🆕 b268 · تسميةُ الوحدة — بـ`save_unit` نفسِها بمعرّفها (القلمُ بجوار العنوان · `unitTools`).
   🔴 **والموضعُ يُمرَّر كما هو:** `saveUnit` تجعل الغائبَ صفراً (api.js)، فنداءٌ بلا موضعٍ يرمي الوحدةَ
      إلى صدر المقرَّر وهو يُسمّيها.
   ⚠️ والحارسُ يردّ عنواناً تحمله وحدةٌ أصيلةٌ في المقرَّر، ولا يرى المستعارة (184 · «حدٌّ معلن») ⇒ يُردّ
      هنا قبل النداء، بمطابقة الحارس نفسِها (`normAr` مرآةُ `norm_ar`) وبرسالته نفسِها.
   📌 والوحدةُ التي يستعيرها غيرُ مقرَّرها يتبدّل اسمُها هناك أيضاً — فيُقال قبل الحفظ لا بعده. */
async function renameUnit(course, u){
  const title = (prompt("عنوان الوحدة:", u.title) || '').trim();
  if(!title || title === u.title) return false;
  if((course.units || []).some(x => String(x.id) !== String(u.id) && normAr(x.title) === normAr(title))){
    toast('توجد وحدة بهذا العنوان في المقرَّر'); return false;
  }
  if((u.shared || []).length && !confirm(`يتغيّر الاسم أيضاً حيث تظهر: ${
       u.shared.map(x => x.title).join('، ')}. أيُحفَظ؟`)) return false;
  const { data, error } = await api.saveUnit({ id: u.id, course: course.id, title, position: u.position });
  if(error || !data?.ok){ toast(error?.message || data?.error); return false; }
  toast("عُدِّل اسم الوحدة");
  return true;
}


/* ═══════════ ③ب الوحدةُ العابرة ═══════════
   🆕 b195 · تُؤلَّف الوحدةُ في بيتها مرّة، ويستعيرها مقرَّرٌ آخر بسطرٍ لا بنسخة (184).
   والمرشَّحةُ ما يقبله الحارس: وحدةُ مقرَّرٍ آخر في المادّة نفسها والصفّ نفسه، من وحداته
   هو لا ممّا استعاره. وما يردّه الحارسُ مقدَّماً يُرى معطَّلاً بسببه ولا يُخفى، والباقي
   (درسٌ فيها يتطلّب درساً خارجها) يقوله الحارسُ برسالته عند النقر. */

/* مرآةُ `norm_ar` في القاعدة حرفاً — بها يحكم الحارسُ على العنوان، فلا يُعطَّل هنا ما يقبله هناك */
const normAr = s => String(s || '').trim()
  .replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
  .replace(/[ً-ْـ]/g, '').replace(/\s+/g, ' ');

async function borrowUnit(course){
  nav('editor'); setWide(true);
  const t = await tree();
  head("استعارة وحدة", "", false, await courseTags(course));
  const mine  = sortUnits(course.units);
  const here  = new Set(mine.map(u => String(u.id)));
  const names = new Set(mine.map(u => normAr(u.title)));
  const from  = (t.courses || [])
    .filter(c => c.id !== course.id && c.subject_id === course.subject_id
              && (c.level_id ?? null) === (course.level_id ?? null))
    .map(c => ({ c, units: sortUnits(c.units).filter(u => !u.borrowed) }))
    .filter(x => x.units.length);

  const why = u => here.has(String(u.id)) ? 'مستعارة هنا'
                 : names.has(normAr(u.title)) ? 'في المقرَّر وحدة بهذا العنوان' : '';
  const unitRow = u => `<div class="ed-row ro">
      <div style="flex:1;min-width:0">
        <div class="ed-t" dir="auto">${esc(u.title)}</div>
        ${(u.shared || []).length ? `<div class="ed-m"><span class="chip">تظهر أيضاً في: ${
          u.shared.map(x => `<bdi>${esc(x.title)}</bdi>`).join('، ')}</span></div>` : ''}
      </div>
      ${why(u) ? `<span class="chip">${why(u)}</span>`
               : `<button type="button" class="btn primary ed-bu" data-bu="${u.id}">استعارة</button>`}
    </div>`;

  app.innerHTML = `
    <div class="crumb" id="bk">→ دروس المقرَّر</div>
    ${from.length ? `
    <div class="ed-bar">
      <label class="fl" style="margin:0" for="bpos">موضعها هنا</label>
      <select id="bpos">
        <option value="">في الآخر</option>
        <option value="0">في البداية</option>
        ${mine.slice(0, -1).map(u => `<option value="${u.id}">بعد: ${esc(u.title)}</option>`).join('')}
      </select>
    </div>
    ${from.map(x => `<div class="ed-sec">
        <div class="ed-sec-h"><span class="ed-t" dir="auto">${esc(x.c.title)}</span>
          ${x.c.stream ? `<span class="chip g" dir="auto">${esc(x.c.stream)}</span>` : ''}</div>
        ${x.units.map(unitRow).join('')}
      </div>`).join('')}` : `
    <div class="card" style="text-align:center;padding:30px">
      <div class="rev-q">لا وحدات تُستعار</div>
      <div class="line">الاستعارة بين مقرَّرين في المادة نفسها والصف نفسه، ولا مقرَّر غير هذا.</div></div>`}`;

  document.getElementById("bk").onclick = () => openCourse(course);
  app.querySelectorAll("[data-bu]").forEach(b => b.onclick = async () => {
    b.disabled = true;
    const at = document.getElementById("bpos").value;
    /* تُستعار في الآخر أوّلاً فيحكم الحارسُ قبل أن يُرقَّم شيء، ثمّ تُنقل إن طُلب غيرُ الآخر */
    const { data, error } = await api.linkUnit({ course: course.id, unit: Number(b.dataset.bu) });
    if(error || !data?.ok){ b.disabled = false; toast(error?.message || data?.error); return; }
    if(at){
      S.tree = null;
      const c = byId((await tree()).courses, course.id);
      if(c) await placeUnit(c, b.dataset.bu, at === '0' ? null : at);
    }
    toast("استُعيرت الوحدة");
    reopenCourse(course.id);
  });
  scrollTop();
}

/* موضعُ الوحدة بين وحدات المقرَّر — ولا موضعَ بين عددين متتاليين، فيُعاد ترقيمُ وحداته
   كلِّها ١…ن بترتيبها الجديد ويُكتب ما تغيّر وحده: وحدتُه بـ`save_unit`، والمستعارةُ
   بـ`link_unit` (184 · تحدّث موضعَها ولا تكرّرها).
   ⚠️ والترقيمُ شرطٌ لا تجميل: موضعان متساويان يخلطان دروسَ الوحدتين عند الطالب،
      و`list_lessons` ترتّب بموضع الوحدة ثمّ بموضع الدرس. */
async function placeUnit(course, uid, afterId){
  const me  = byId(course.units, uid);
  if(!me) return false;
  const all = sortUnits(course.units).filter(u => u !== me);
  all.splice(afterId == null ? 0 : all.findIndex(u => String(u.id) === String(afterId)) + 1, 0, me);
  for(const [i, u] of all.entries()){
    if(Number(u.position) === i + 1) continue;
    const { data, error } = u.borrowed
      ? await api.linkUnit({ course: course.id, unit: u.id, position: i + 1 })
      : await api.saveUnit({ id: u.id, course: course.id, title: u.title, position: i + 1 });
    if(error || !data?.ok){ toast(error?.message || data?.error); return false; }
  }
  return true;
}

/* الشجرةُ تغيّرت ⇒ تُعاد، ويُفتح المقرَّرُ منها لا من نسخته القديمة.
   🆕 b268 · ويُردّ وعدُ الرسم: القلمُ والسهمُ ينتظرانه ليعيدا العينَ إلى الوحدة (`unitBack`) */
async function reopenCourse(id){
  S.tree = null;
  const c = byId((await tree()).courses, id);
  if(c) return openCourse(c);
}


/* ═══════════ ④ نموذج الدرس ═══════════ */

export async function editLesson(course, lesson){
  nav('editor'); setWide(true);
  const t = await tree();
  const isNew = !lesson;
  head(isNew ? "درس جديد" : "تحرير الدرس", course.title);

  const { data: all } = await api.authorLessons(course.id);
  const others = (all || []).filter(l => !lesson || l.id !== lesson.id);
  /* 🆕 b195 · والمستعارةُ ليست هنا: درسُها يُحرَّر في بيتها، ودرسٌ يُنقل إليها يردّه المشغّل (184) */
  const units  = sortUnits(course.units).filter(u => !u.borrowed);
  const strands = await strandsOf(course.subject_id);

  app.innerHTML = `
    <div class="crumb" id="bk">→ دروس المقرَّر</div>
    <div class="ed-form">
      <div class="ed-side">
        <div class="ed-hint">👥 سيصل هذا الدرس إلى
          <b>${N(course.students,'طالب','طالبان','طلاب','طالباً')}</b> في ${esc(course.title)}</div>
        ${isNew ? '' : `<div class="ed-hint">
          ${AR(lesson.official_items)} مصدراً · ${lesson.has_quiz ? 'له اختبار' : 'بلا اختبار'}</div>`}
        <div class="ed-hint" style="opacity:.7">
          الدرس لا يكتمل عند الطالب إلا باختبار مُدرَج — أضِفه بعد الحفظ.</div>
      </div>

      <div class="card" style="flex:1">
        <label class="fl">عنوان الدرس *</label>
        ${/* 🆕 b172 · والحقلان `dir="auto"` كمربّع النصّ في `editor_items.js`
              (`b170`): العنوانُ الإنجليزيُّ كان يُكتب من اليمين فتقفز نقطتُه
              إلى أوّله — **والمؤلّفُ يرى ما لا يراه الطالب.** */''}
        <input type="text" id="ti" dir="auto" value="${esc(lesson?.title || '')}"
               placeholder="مثال: الغلاف المائي على كوكب الأرض">
        <p class="small">العنوان فريد داخل المقرَّر — والتشابه يُكشف بعد التطبيع
          (الهضمي = الهضمى)</p>

        <label class="fl" style="margin-top:16px">الوحدة</label>
        <select id="un">
          <option value="">— بلا وحدة —</option>
          ${units.map(u => `<option value="${u.id}"
            ${String(lesson?.unit_id) === String(u.id) ? 'selected' : ''}>${esc(u.title)}</option>`).join("")}
        </select>

        ${strands.length ? `
        <label class="fl" style="margin-top:16px">فرع المادة</label>
        ${strandSelect(strands, lesson?.strand?.id)}
        <p class="small">موضع هذا الدرس في خريطة المادة — به يقرأ الطالب
          «بلاغة ٤١٪» بدل «العربية ٦٢٪». وشرط النشر.</p>` : ''}

        <label class="fl" style="margin-top:16px">ملخّص <span style="opacity:.6">(اختياري)</span></label>
        <textarea id="su" dir="auto" style="min-height:80px"
          placeholder="سطر أو سطران — للتأليف والمراجعة، ولا يراهما الطالب">${esc(lesson?.summary || '')}</textarea>

        <div class="ed-3">
          <div>
            <label class="fl">الترتيب</label>
            <input type="text" id="po" inputmode="numeric"
                   value="${lesson?.position ?? (all?.length || 0) + 1}">
          </div>
          <div>
            <label class="fl">عتبة النجاح</label>
            <input type="text" id="pm" inputmode="numeric" value="${lesson?.pass_mark ?? 65}">
          </div>
          <div>
            <label class="fl">يشترط إتمام</label>
            <select id="rq">
              <option value="">— لا شيء —</option>
              ${others.map(l => `<option value="${l.id}"
                ${String(lesson?.requires_id) === String(l.id) ? 'selected' : ''}>${esc(l.title)}</option>`).join("")}
            </select>
          </div>
        </div>

        <label class="fl" style="margin-top:18px;display:flex;align-items:center;gap:9px">
          <input type="checkbox" id="pu" style="width:auto" ${lesson?.published ? 'checked' : ''}>
          منشور — يظهر للطلاب
        </label>
        <p class="small">لا تنشره قبل أن تكتمل مصادره واختباره.</p>
      </div>
    </div>

    <div class="nav" style="margin-top:16px">
      <button class="btn primary" id="sv">${isNew ? 'إنشاء الدرس' : 'حفظ'}</button>
      ${/* 🆕 b264 · إزالةُ الدرس (379) — في الطرف المقابل للحفظ وبعرض كلمته: الحفظُ فعلُ الشاشة،
            وهذا خروجٌ منها. و`ghost` القائم لا لونٌ جديد. ولا يُرسم في «درس جديد»: لا درسَ يُزال. */''}
      ${isNew ? '' : `<button class="btn ghost" id="rm" style="flex:0 0 auto">إزالة الدرس</button>`}
    </div>`;

  document.getElementById("bk").onclick = () => openCourse(course);
  if(!isNew) document.getElementById("rm").onclick = () => removeLesson(course, lesson);
  document.getElementById("ti").focus();
  document.getElementById("sv").onclick = async () => {
    const v  = id => (document.getElementById(id)?.value || '').trim();
    const ti = v("ti");
    if(!ti){ toast("عنوان الدرس مطلوب"); return; }

    const { data, error } = await api.saveLesson({
      id:        lesson?.id ?? null,
      course:    course.id,
      title:     ti,
      unitId:    v("un") ? Number(v("un")) : null,
      /* 🆕 b124 · `v("su")` لا `v("su") || null` — والفرقُ ليس تجميلاً:
         بعد `156` صار `null` يعني «لم يُرسَل فاترك ما هو مكتوب»،
         والسلسلةُ الفارغة وحدها تعني «امحُ». ولو بقي `|| null` لتعذّر
         المحوُ المتعمَّد: يمسح المشرفُ الصندوقَ فلا يُمحى شيء. */
      summary:   v("su"),
      position:  Number(v("po")) || 0,
      requires:  v("rq") ? Number(v("rq")) : null,
      passMark:  Number(v("pm")) || 65,
      published: document.getElementById("pu").checked,
      strand:    v("st") ? Number(v("st")) : null
    });

    if(error){ toast(error.message); return; }
    if(!data.ok){ toast(data.error); return; }

    toast(isNew ? "أُنشئ الدرس" : "حُفظ");
    S.tree = null;                      // عدّاد الدروس تغيّر
    clearStrands(course.subject_id);    // 🌿 عدّاد دروس الفرع تغيّر
    const t2 = await tree();
    openCourse(byId(t2.courses, course.id));
  };
  scrollTop();
}

/* 🆕 b264 · إزالةُ الدرس (379) — قرارُ المالك (٢٩ نوفمبر): زرٌّ واحد، والقاعدةُ تختار المسلك.
   درسٌ لم يمسّه طالب يُحذف نهائياً بمصادره واختباره؛ ودرسٌ فيه أثرٌ يُؤرشَف فيبقى ما سجّله
   الطلاب. والنداءُ الأوّل يعرض، والثاني يُنفّذ — كحذف المحطّة (`delete_quiz`).
   🔑 **والنصُّ يقول المسلكَ وكلفتَه قبل «موافق»:** ما يُحذف معه، ومن يشترطه وإلى أين ينتقل
      شرطُه، وما يبقى بلا درس. فالمؤلّفُ يقرّر على عدٍّ من القاعدة نفسِها، لا على ظنّ.
   📌 والعناوينُ معزولةُ الاتجاه (`FSI…PDI`): نافذةُ `confirm` نصٌّ خام لا `<bdi>` فيه، وعنوانٌ
      لاتينيٌّ بين «» في جملةٍ عربيّة يقلب علامتيه بلا عزل.
   ⚠️ والأفعالُ قبل المعدود عمداً («تبقى بطاقتان»): فعلٌ بعده يلزمه التثنيةُ والجمع. */
const iso = s => '⁨' + s + '⁩';
function removalText(d){
  const dep = d.dependents || [], L = [];
  if(d.mode === 'delete'){
    L.push(`سيُحذف «${iso(d.title)}» نهائياً، ولا يُسترجع.`);
    const parts = [
      d.items     ? N(d.items, 'مصدر واحد', 'مصدران', 'مصادر', 'مصدراً') : '',
      d.quizzes   ? N(d.quizzes, 'اختبار', 'اختباران', 'اختبارات', 'اختباراً') : '',
      d.questions ? N(d.questions, 'سؤال واحد', 'سؤالان', 'أسئلة', 'سؤالاً') : ''
    ].filter(Boolean);
    if(parts.length) L.push(`يُحذف معه: ${parts.join(' · ')}.`);
    if(d.published) L.push('الدرس منشور ويراه الطلاب الآن.');
  } else {
    L.push(`في «${iso(d.title)}» أثر طلاب، فلن يُحذف بل يُؤرشَف.`);
    L.push('يختفي من الطلاب ومن هذه القائمة، ويبقى ما سجّلوه محفوظاً، ويمكن استرجاعه.');
  }
  if(dep.length === 1)
    L.push(`«${iso(dep[0])}» يشترطه، ` + (d.next ? `وسيصير شرطه «${iso(d.next)}».` : 'وسيصير بلا شرط.'));
  else if(dep.length)
    L.push(`يشترطه ${N(dep.length, 'درس', 'درسان', 'دروس', 'درساً')}، `
         + (d.next ? `وسينتقل الشرط إلى «${iso(d.next)}».` : 'وسيسقط الشرط.'));
  if(d.mode === 'delete'){
    if(d.cards_orphaned)
      L.push(`تبقى ${N(d.cards_orphaned, 'بطاقة واحدة', 'بطاقتان', 'بطاقات', 'بطاقة')} بلا درس.`);
    if(d.kept)
      L.push(`يبقى ${N(d.kept, 'اختبار واحد', 'اختباران', 'اختبارات', 'اختباراً')} لأن غيره يستعمله.`);
    if(d.remedial)
      L.push('فيه مصدر علاجي لهدف، وسيبقى الهدف بلا مصدر علاجي.');
  }
  if(d.borrowers) L.push('الوحدة مستعارة في مقرَّر آخر، وسيختفي الدرس منه أيضاً.');
  L.push(d.mode === 'delete' ? 'أيُحذف؟' : 'أيُؤرشَف؟');
  return L.join('\n');
}

async function removeLesson(course, lesson){
  const { data: d, error } = await api.removeLesson(lesson.id);
  if(error){ toast(error.message); return; }
  if(!d?.confirm){ toast(d?.error || "تعذّرت الإزالة"); return; }
  if(!confirm(removalText(d))) return;

  const r = await api.removeLesson(lesson.id, true);
  if(r.error){ toast(r.error.message); return; }
  if(!r.data?.ok){ toast(r.data?.error || "تعذّرت الإزالة"); return; }

  /* المسلكُ يُحسم عند التأكيد: أثرٌ ظهر بين النداءين يقلب الحذفَ أرشفة — فيُقال ما وقع لا ما وُعد. */
  toast(r.data.mode === 'delete' ? "حُذف الدرس"
      : d.mode === 'delete' ? "ظهر فيه أثر طلاب، فأُرشف ولم يُحذف" : "أُرشف الدرس");
  S.tree = null;                      // عدّاد الدروس تغيّر
  clearStrands(course.subject_id);    // 🌿 عدّاد دروس الفرع تغيّر
  const t2 = await tree();
  openCourse(byId(t2.courses, course.id));
}
