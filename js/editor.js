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
         ICONS, KINDS, KINDS_EN, icon, gradesText, yearsText, enAuthor, contentDir } from './ui.js';
import { openQuiz } from './editor_quiz.js';
import { openItems, forgetLesson } from './editor_items.js';
import { mediaUrl } from './media.js';
import { openCards } from './editor_cards.js';
import { openStrands, strandsOf, strandSelect, clearStrands } from './editor_strands.js';
import { openObjectives } from './editor_objectives.js';
import { openBanks } from './editor_banks.js';
import { openQuizImport, openCardsImport, openMapImport, openIndexImport,
         openTextsImport, openBankImport } from './editor_import.js';
import { toneOf, termOf } from './lessons_page.js';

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
/* 🆕 b331 · **تسميةُ الوحدة من عنوانها لا من عدِّها** — المالك (٢٠ ديسمبر) على «Unit 7» فوق «UNIT 6 · Job Hunting»:
   «العد التلقائي للوحدات يظهر بشكل مختلف عن رقم وحدة الكتاب». كان السطرُ الصغير موضعَ الوحدة في المقرَّر، فيعدّ معها
   REVIEW وSTORY و«روائع الأدب»، ويقول «الوحدة ٣» عن «الفصل 1 · المفهوم 3»، ويكرّر «الوحدة ١» فوق «الوحدة الأولى: …».
   ⇒ التسميةُ التي يفتتح بها العنوانُ (كلمةُ وحدةٍ ثمّ ما بعدها إلى « · » أو «:») تصعد سطراً صغيراً، والباقي هو الاسم.
      وعنوانٌ لا يفتتح بها (رياضيّات الصفّ الأوّل · موادّ المهارات · «الكتابة والتعبير») يُعرض كاملاً بلا سطرٍ صغير.
   🔑 **والكلماتُ قائمةٌ مسمّاة لا «أوّلُ ما قبل الفاصل»:** «الجبر · للتخصص العلمي» اسمُ وحدةٍ كامل، لا «الجبر» فوق «للتخصص العلمي».
   📌 و«الفصل» هنا فصلُ الكتاب (الكيمياء · الرياضيّات)، والفصلُ الدراسيّ يُكتب «الفصل الدراسي» دائماً فلا يلتبسان. */
const UNIT_LABEL = /^((?:UNIT|FINAL REVIEW|REVIEW|STORY|الوحدة|الفصل|الجزء|القصة)(?:\s[^·:]*?)?)\s*[·:]\s*(\S.*)$/i;
export const unitLabel = title => {
  const s = String(title || ''), m = s.match(UNIT_LABEL);
  return m && m[1].trim().length <= 32 ? { kick: m[1].trim(), name: m[2] } : { kick: '', name: s };
};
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

  /* 🆕 b344 · **المنهجُ ذو المادّة الواحدة مستوياتُه هي البطاقات** — المالك على صورة IELTS (٢٥ ديسمبر): «وجود بطاقة المقرر
     الواحد في المستوى مع فراغ الصفحة غير مناسب». الشاشةُ تسأل «أيّ مادّةٍ في هذا الصفّ؟»، وحيث لا يحمل المستوى إلا
     مقرَّراً واحداً فالاختيارُ هو المستوى نفسُه، وكان مخبّأً في قائمةٍ منسدلة تحتها بطاقةٌ تكرّر اسمَ المنهج.
     🔑 **والقاعدةُ من البيانات لا من اسمٍ:** مادّةٌ واحدة، في مستويين فأكثر، ومقرَّرٌ واحدٌ لكلّ مستوى، ولا مشتركَ بينها.
        ومقرَّرٌ ثانٍ في أيّ مستوى يعيد القائمة وحده. والمعدودُ ما يراه المؤلّف: معلّمُ مادّةٍ واحدةٍ في صفّين يرى صفَّيه بطاقتين.
     📌 والمكتبةُ خارجها بطبقاتها (`tier`): بابا المعاينة والمراجعة لمستوًى بعينه، فلا تُرفع عنها قائمتُه. */
  const rungs  = mine.map(c => byId(levels, c.level_id));
  const ladder = mine.length > 1 && rungs.every(Boolean) && new Set(rungs).size === mine.length
              && new Set(mine.map(c => c.subject_id)).size === 1 && !mine.some(c => c.tier);

  const lv   = ladder ? null : (levelId ? byId(levels, levelId) : null) || (free ? null : levels[0] || null);
  const courses = ladder ? levels.map(l => mine.find(c => c.level_id === l.id)).filter(Boolean)
                         : mine.filter(c => lv ? c.level_id === lv.id : c.level_id === null);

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
  /* 🆕 b309 · **بابُ منضدة المراجعة** (433 · قرارُ المالك ١٥ ديسمبر): المراجعُ مديرٌ أو مشرفُ مكتبة — أي من يملك `curate`
     على مقرَّرٍ من المكتبة. والمكتباتُ في المبدّل ما يملك منها وحدها: الدوالُّ تردّ غيرَها، فلا يُعرض بابٌ يُغلق. */
  const revLibs = [...new Map((t.courses || []).filter(c => c.curate && subj(c.subject_id).family === 'reading')
                    .map(c => [c.subject_id, { id: c.subject_id, name: subj(c.subject_id).name }])).values()];
  const canRev  = libSubj && revLibs.some(x => x.id === libSubj.id);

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
        ${/* 🆕 b344 · و`<bdi>` لا `dir="auto"` في بطاقة المستوى: «Band 4» يبقى مرتَّباً، ويقف مع شاراته يميناً لا في الطرف الآخر */''}
        ${ladder ? `<div class="ed-t"><bdi>${esc(byId(levels, c.level_id).name)}</bdi></div>`
                 : `<div class="ed-t" dir="auto">${esc(c.tier ? c.title : (s.name || c.title))}</div>`}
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
           ${levels.length && !ladder ? `
        <label class="fl" style="margin:0">ال${rung}</label>
        <select id="lv">
          ${free ? `<option value="" ${lv?'':'selected'}>— ${shared} —</option>` : ''}
          ${levels.map(x => `<option value="${x.id}"
            ${lv && x.id===lv.id?'selected':''}>${esc(x.name)}</option>`).join("")}
        </select>` : ''}
      ${libSubj ? `<button class="btn ghost" id="pvLib" style="margin-inline-start:auto">معاينة الرفوف</button>` : ''}
      ${canRev ? `<button class="btn ghost" id="revLib">مراجعة المكتبة</button>` : ''}
      ${S.roleInfo?.role === 'admin' ? `<button class="btn ghost" id="tools"
         ${libSubj ? '' : 'style="margin-inline-start:auto"'}>🎯 أدوات القياس</button>` : ''}
    </div>
    ${/* 🆕 b210 · الفهرسُ يُرفض لمادّةٍ بلا منهج («لا يُكتب هدفٌ بلا سلّم») — فيُقال قبل أن يُطلب */''}
    ${sc.id === 'free' ? '<div class="line">لا يُكتب فهرسُ أهدافٍ لمادّةٍ بلا منهج</div>' : ''}
    ${/* 🆕 b344 · واسمُ المادّة مرّةً فوق مستوياتها، حيث لا يقوله اسمُ المنهج («نطاقات IELTS» يقوله، وسلّمُ CEFR لا يقول «English Lab») */''}
    ${ladder && !sc.name.includes(subj(mine[0].subject_id).name) ? `<h2 class="ed-subj"><bdi>${esc(subj(mine[0].subject_id).name)}</bdi></h2>` : ''}
    <div class="ed-grid${ladder ? ' rungs' : ''}">${courses.map(card).join("")}</div>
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
  /* 🆕 b309 · والمنضدةُ تُفتح على المستوى والطبقة نفسَيهما، والرجوعُ إليهما — و`import()` لأنّها لا تُحمَّل إلا لمراجع */
  const rvb = document.getElementById("revLib");
  if(rvb) rvb.onclick = async () => {
    const { openLibraryDesk } = await import('./library_desk.js');
    openLibraryDesk({ subject: libSubj.id, libs: revLibs, rank: lv.rank, tier: pvTier,
                      back: () => openEditor(sc.id, lv.id) });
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
      🔁 b322 · **ولم يعد الوحيد:** حزامُ «اللوحة» (b313 · `syncBand`) ينسخ `#head` فيقوله في أعلى الصفحة، فيُخفى
      هذا بصرياً حيث الحزامُ يقوله (`css/lawha.css` · قسمُ b322) ويصعد `sub` (اسمُ الدرس أو البنك) إلى موضعه.
      والـ`h1` باقٍ في الشيفرة: قارئُ الشاشة يسمعه، وشاشةٌ بلا حزامٍ تراه كما كان.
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

/* 🆕 b296 · صفحةُ المقرَّر بترتيبٍ جديد — طلبُ المالك (١٤ ديسمبر ٢٠٢٦): «أصبح جدولاً وليس صفحة ويب»، فقُرئت منصّاتُ
   تأليفٍ معروفة وأُخذ منها ما يناسب، واعتمد المالكُ النموذجَ المنشور («بناء»).
   🔑 **خمسةُ أجزاء، ولكلٍّ سؤالٌ واحد يجيب عنه:**
      ① الرأس: ما هذا المقرَّر، وكم اكتمل منه؟ — حلقةُ الاكتمال بالحبر، والناقصُ منها بالمغْرة (`warn`).
      ② «ما ينتظر الاستكمال»: أين النقص؟ — كلُّ بندٍ يُرشِّح الدروسَ به (Udemy: قائمةُ ما قبل النشر).
      ③ الخريطةُ الجانبيّة: أين أنا؟ — الوحداتُ بمقياسها، والعرضُ، والبحث (Google Classroom).
      ④ الوحدة: رأسٌ بعدّاده ومقياسه وأدواته، و«نشر الجاهز» (Teachable).
      ⑤ الدرس: بطاقةٌ بحالته ووقائعه، والناقصُ زرٌّ يُكمله من مكانه (Kajabi · Canvas).
   🎨 **ولا معنى لونٍ جديد:** الاكتمالُ حبرٌ محايد، والنقصُ مغْرةُ «انتبه»، والتفاعلُ أزرق. ولا أخضرَ في الصفحة:
      «منشور» حالٌ لا حكمٌ على إجابة. **و«منشور» نزل من صبغة التفاعل (`chip g`) إلى المحايد** — كان يلبس لونَ
      «اضغط هنا» وهو لا يُضغط.
   📌 **والشرطان من القاعدة لا من الظنّ** (`publish_lesson` · قُرئت حيّةً ١٤ ديسمبر): اختبارٌ مُدرَجٌ، وفرعٌ إن
      كان للمادّة فروع. والمصدرُ والبطاقاتُ «لاكتمال الدرس» لا شرطٌ — فلا يُقال للمؤلّف ما لا تقوله القاعدة.
   ⚠️ **والمستعارُ خارج الحساب:** درسُه يُحرَّر في بيت وحدته (184)، فنقصُه لا يُكمَل من هنا ولا يُعدّ عليه. */
const CP = { course: null, filter: 'all', q: '', closed: new Set(), term: 0, tclosed: new Set() };

const lessonsWordAr = n => !n ? '' : n === 1 ? 'درس واحد' : N(n, 'درس', 'درسان', 'دروس', 'درساً');
const unitsGen    = n => n === 1 ? 'وحدة واحدة' : n === 2 ? 'وحدتين' : N(n, 'وحدة', 'وحدتان', 'وحدات', 'وحدة');

export async function openCourse(course){
  forgetLesson();   // 🆕 b298 · من فتح المقرَّر يرجع إليه من الاختبار والبطاقات، لا إلى صفحة درسٍ قديمة
  nav('editor'); setWide(true);
  const t = await tree();
  const s = byId(t.subjects, course.subject_id) || {};
  const p = byId(t.paths, course.path_id);

  /* 🆕 b300 · **وفي موادّ الإنجليزيّة بالإنجليزيّة يساراً** — قرارُ المالك (١٤ ديسمبر): «نعم، ابدأ بهما» (صفحتا المقرَّر والدرس).
     حدُّ صفحات الطالب نفسُه (`enSubject` · b271، وفي المحرّر `enAuthor` بلغة المحتوى): المحتوى يساراً والشريطُ عربيّ. ولفظان في سطرٍ واحد (`tr`) — التعليلُ عند
     `tr` في editor_items.js. 📌 وما يُفتح من «أدوات المادة» و«استيراد» شاشاتٌ عربيّةٌ بعد: أسماؤها هنا وحدها بالإنجليزيّة. */
  const EN = enAuthor(s);
  if(EN) contentDir(true);                  // بعد `nav()` لأنّها تردّ الاتجاه
  const tr  = (ar, en) => EN ? en : ar;
  const n0  = v => EN ? String(v) : AR(v);
  const cnt = (v, ar, en) => EN ? `${v} ${Number(v) === 1 ? en[0] : en[1]}` : N(v, ...ar);
  const lessonsWord = v => !v ? '' : EN ? cnt(v, [], ['lesson', 'lessons']) : lessonsWordAr(v);
  const studentsWord = v => EN ? cnt(v, [], ['student', 'students']) : v === 1 ? 'طالب واحد' : N(v, 'طالب', 'طالبان', 'طلاب', 'طالباً');

  /* 🆕 b341 · **ولوحةُ شرط الترقية في المكتبة وحدها** — المالك على صورة مقرَّرٍ من IELTS (٢٢ ديسمبر): «هذه البطاقة العربية خاصة
     بمكتبة بيان، لماذا تظهر في ielts؟». القاعدةُ تقول «ينطبق» لكلّ مادّةٍ تدرّجُها بالمستوى (205 ⑦: المكتبتان وIELTS)، لكنّ ما يقرأ
     الشرطَ عند الطالب — ما أنجز والمنارةُ (`paintProgress` · library.js) — في رفوف المكتبة وحدها، ولا شيءَ ينادي `promote_level`
     في غيرها: فشرطٌ يُكتب في IELTS لا يرقّي أحداً، ولوحتُه وعدٌ صامت. والمكتبةُ تُعرف بجنسها (`family = 'reading'` · حكمُ 216)
     كبابَي المعاينة والمراجعة في شاشة المقرّرات.
     📌 **وإن بُني لطالب IELTS ما يقرأ الشرط** فلوحتُه هناك سطرٌ واحدٌ بالإنجليزيّة لا هذه البطاقة — قيدُ المالك في الرسالة نفسها. */
  const promo = course.curate && s.family === 'reading';

  /* 🔓 b172 · و`head()` تكتب بـ`textContent`، فلا تهريبَ هنا (التعليلُ القديم في سجلّ b186). */
  const n = Number(course.students) || 0;
  const tags = await courseTags(course);
  head(tr("دروس المقرَّر", "Course lessons"), "", false, tags);
  /* 🆕 b300 · **والبروازُ مخفيٌّ في هذه الصفحة** — المالك على صورتها: «لماذا كل هذا التكرار في البيانات؟». غلافُها يقول
     الصفَّ واسمَ المقرَّر وعددَ الطلاب في سطرٍ مقروء (`cp-hero`)، فكان الرأسُ يكرّرها ثلاثتها فوقه بأسطر. وتُمرَّر الوسومُ
     مع ذلك لأنّ `head()` تبني منها عنوانَ التبويب («دروس المقرَّر · المادة»)، ثمّ يُخفى البروازُ وحده.
     📌 وفي صفحة الدرس يبقى: غلافُها يقول الوحدةَ والعنوان، لا المادّةَ ولا الصفّ.
     🆕 **وفي مادّةٍ إنجليزيّةٍ يصعد الصفُّ إلى البرواز** — المالك: «الصف الاول الثانوي تصعد الى بطاقة لاعلى اليمين فهي العربية
     الوحيدة في الصفحة». اسمُ الصفّ عربيٌّ في القاعدة، فسطرُه فوق «English» في الغلاف كان النشازَ الوحيد؛ وفي البرواز
     (طرفُ صفّ العنوان، يميناً لأنّ الصفَّ يُقلب يساراً · screens.css) هو وسمُ سياقٍ كبروازات المنصّة العربيّة. فيغيب من الغلاف. */
  const kick = [tags[1], p?.name].filter(Boolean);
  const tg = document.getElementById("headtags");
  if(EN && kick.length) tg.replaceChildren(...kick.map(x => {
    const e = document.createElement("span");
    e.className = "head-tag"; e.dir = "auto"; e.textContent = x; return e;
  }));
  else tg.hidden = true;
  app.innerHTML = `<div class="status">${tr('جار تحميل الدروس…', 'Loading lessons…')}</div>`;

  const { data, error } = await api.authorLessons(course.id);
  const lessons = data || [];
  const strands = await strandsOf(course.subject_id);
  const units = sortUnits(course.units);
  const group = uid => lessons.filter(l => String(l.unit_id ?? '') === String(uid ?? ''));

  /* المرشِّحُ والبحثُ والطيُّ للمقرَّر الواحد: فتحُ مقرَّرٍ آخر يبدأ من الكلّ */
  if(CP.course !== course.id){ CP.course = course.id; CP.filter = 'all'; CP.q = ''; CP.closed = new Set(); CP.term = 0; CP.tclosed = new Set(); }

  /* 🆕 b329 · الفصلُ الدراسيّ (436) — قرارُ المالك (٢٠ ديسمبر): في المحرّر أزرارُ الطالب نفسُها، **والبدءُ على «العام كاملاً»** لأنّ
     المؤلّفَ يعمل على السنة كلِّها، **وعنوانُ الفصل يُطوى** حيث ظهر.
     🔑 **الفصلُ يُختار في رأس الوحدة** (`set_unit_term`)، **والدرسُ المخالفُ وحدتَه في صفحته** (`set_lesson_term` · editor_items.js)
        وعليه هنا وسمٌ بفصله — فالوحدةُ المقسومةُ (القصّة) صينيّةٌ واحدةٌ يُرى فيها ما خالفها.
     ~~🔑 والعناوينُ بفصل الوحدة لا الدرس: هنا يؤلَّف، فالوحدةُ لا تنقسم صينيّتين.~~ — نُقض في b331 (أدناه).
        وتحت مرشِّح فصلٍ تقع الوحدةُ التي ظهرت بدروسٍ خالفتها تحت الفصل المختار — لا تحت فصلها، فلا يقول العنوانُ غيرَ ما تحته.
     📌 والمرشِّحُ والطيُّ ذاكرةُ الجلسة لا الجهاز، كطيّ الوحدات هنا (`CP.closed`).
     🆕 b331 · **والوحدةُ المقسومةُ صينيّتان، كما عند الطالب** (`listHTML` · lessons_page.js) — المالك (٢٠ ديسمبر) على قصّة الإنجليزيّ:
        «على الرغم من اختيار الفصل الثاني تظهر محتويات من الفصل الاول». كانت في «العام كاملاً» تحت عنوان فصلها وحده بدروسها
        الاثني عشر، ففصولُها ٧–١٢ تحت «الفصل الدراسي الأول». فغُيّرت قائمتُها إلى الثاني — والقائمةُ تنقل معها كلَّ درسٍ يرثها،
        فانتقلت ١–٦ (`438` يعيدها). ⇒ تحت كلّ عنوانٍ دروسُه منها، ورأسُ الجزء يقول عددَه وما ينقصه، والترقيمُ ترقيمُ الوحدة
        كلِّها (٧–١٢ لا ١–٦). وأدواتُ الوحدة وقائمةُ فصلها في جزء فصلها وحده، والجزءُ الآخر يقول أين أوّلُها أو تكملتُها.
        وتحت مرشِّح فصلٍ الشيءُ نفسُه: الجزءُ المعروض جزءٌ، لا وحدةٌ بعددٍ لا يطابق ما تحته.
        🔑 **وقائمةُ فصل الوحدة المقسومة تسأل قبل أن تنقل** — كم درساً سينتقل معها، لأنّ ذلك هو ما لا يُرى. */
  const TERM   = [tr('في الفصلين', 'Both terms'), tr('الفصل الدراسي الأول', 'Term 1'), tr('الفصل الدراسي الثاني', 'Term 2')];
  const inTerm = l => !CP.term || [CP.term, 0].includes(termOf(l));
  const ugroup = u => { const t = termOf(u); return CP.term && t && t !== CP.term ? CP.term : t; };
  const hasTerms = units.some(u => termOf(u)) || lessons.some(l => termOf(l));

  const res   = l => (l.items || []).filter(i => i.kind !== 'quiz');
  const ready = l => ({
    res:    res(l).length > 0,
    quiz:   !!l.has_quiz,
    strand: !strands.length || !!l.strand,
    cards:  Number(l.cards || 0) > 0 });
  const full    = l => { const r = ready(l); return r.res && r.quiz && r.strand && r.cards; };
  const canPub  = l => { const r = ready(l); return r.quiz && r.strand; };
  const own     = lessons.filter(l => !l.borrowed);

  /* البنودُ بترتيب شرطيّتها: ما تردّه القاعدة أوّلاً، ثمّ ما يُكمل الدرس */
  const MUST = tr('شرط للنشر', 'needed to publish'), FULL = tr('لاكتمال الدرس', 'to complete the lesson');
  const GAPS = [
    { k: 'no-quiz',   ic: 'quiz',     label: tr('بلا اختبار', 'No quiz'),       note: MUST, t: r => !r.quiz },
    ...(strands.length ? [
    { k: 'no-strand', ic: 'strands',  label: tr('بلا فرع', 'No strand'),        note: MUST, t: r => !r.strand }] : []),
    { k: 'no-res',    ic: 'subjects', label: tr('بلا مصدر', 'No resources'),    note: FULL, t: r => !r.res },
    { k: 'no-cards',  ic: 'cards',    label: tr('بلا بطاقات', 'No cards'),      note: FULL, t: r => !r.cards }];
  const FILTERS = EN ? { gaps: 'Lessons that need work', draft: 'Drafts', published: 'Published lessons' }
                     : { gaps: 'دروس تحتاج استكمالاً', draft: 'المسودّات', published: 'الدروس المنشورة' };
  GAPS.forEach(g => { FILTERS[g.k] = EN ? 'Lessons with ' + g.label.toLowerCase() : 'دروس ' + g.label; });

  const matches = l => {
    const f = CP.filter, g = GAPS.find(x => x.k === f);
    if(!inTerm(l)) return false;
    if(f !== 'all' && l.borrowed) return false;
    if(f === 'gaps' && full(l)) return false;
    if(f === 'draft' && l.published) return false;
    if(f === 'published' && !l.published) return false;
    if(g && !g.t(ready(l))) return false;
    const q = normAr(CP.q).toLowerCase();
    return !q || normAr(l.title).toLowerCase().includes(q)
              || normAr(l.strand?.name).toLowerCase().includes(q);
  };
  const filtering = () => CP.filter !== 'all' || CP.q.trim();

  const meter = ls => ls.length ? `<span class="cp-meter" aria-hidden="true">${
    ls.map(l => `<i${l.borrowed || full(l) ? '' : ' class="gap"'}></i>`).join('')}</span>` : '';

  /* ── ⑤ بطاقةُ الدرس ── */
  const HOME_ONLY = tr('يُحرَّر في بيت الوحدة', 'Edited in the unit’s home course');
  const gapBtn = (attrs, label) => `<button type="button" class="cp-gap" ${attrs}>${icon('plus')}<span>${label}</span></button>`;
  const gapTxt = label => `<span class="cp-gap off">${label}</span>`;
  const fact   = (attrs, ic, label) => attrs === null
    ? `<span class="cp-fact">${ic}<span>${label}</span></span>`
    : `<button type="button" class="cp-fact" ${attrs}>${ic}<span>${label}</span></button>`;

  const card = (l, pos) => {
    const r = ready(l), cur = course.curate && !l.borrowed, rs = res(l);
    const f = [];
    /* المصادرُ عدُّها وأيقوناتُها معاً: العددُ يفتح شاشتَها، وكلُّ أيقونةٍ تفتح مصدرَها (b150 · «غذاءُ الدرس بنظرة») */
    /* 🆕 b361 · و«+» بجوار العدد يفتح نموذجَ الإضافة مباشرةً، كزرّ «إضافة مصدر» حين لا مصدر (`openItems` · `add`) */
    if(rs.length) f.push(`<span class="cp-res">${fact(l.borrowed ? null : `data-it="${l.id}"`,
        icon('subjects'), cnt(rs.length, ['مصدر واحد', 'مصدران', 'مصادر', 'مصدراً'], ['resource', 'resources']))}${l.borrowed ? ''
        : `<button type="button" class="cp-plus" data-it-add="${l.id}" aria-label="${tr('إضافة مصدر', 'Add a resource')}" data-tip="${tr('إضافة مصدر', 'Add a resource')}">${icon('plus')}</button>`}<span class="cp-kico">${
        rs.map(i => `<button type="button" class="kic" data-ed-it="${i.id}" data-tip="${escA(i.title)}"
          aria-label="${escA(((EN && KINDS_EN[i.kind]) || KINDS[i.kind] || i.kind) + ' · ' + i.title)}">${ICONS[i.kind] || '•'}</button>`).join('')}</span></span>`);
    else f.push(l.borrowed ? gapTxt(tr('بلا مصدر', 'No resources')) : gapBtn(`data-it-add="${l.id}"`, tr('إضافة مصدر', 'Add a resource')));

    if(r.quiz) f.push(fact(cur ? `data-q="${l.id}"` : null, icon('quiz'), tr('الاختبار', 'Quiz')));
    else f.push(cur ? gapBtn(`data-q="${l.id}"`, tr('إضافة اختبار', 'Add a quiz')) : gapTxt(tr('بلا اختبار', 'No quiz')));

    if(strands.length) f.push(l.strand
      ? fact(cur ? `data-l="${l.id}"` : null, icon('strands'), `<bdi>${esc(l.strand.name)}</bdi>`)
      : cur ? gapBtn(`data-l="${l.id}"`, tr('تحديد الفرع', 'Set the strand')) : gapTxt(tr('بلا فرع', 'No strand')));

    /* 🆕 b329 · والدرسُ الذي خالف فصلَ وحدته يقول فصلَه — وحده: الموافقُ يقوله رأسُ الوحدة.
       ويُقاس الخلافُ بالفصلين لا بوجود `term_own`: الدالّتان لا تحفظان فصلاً يساوي فصلَ الوحدة، والوسمُ لا يتّكئ على ذلك. */
    /* 🆕 b331 · ورُفع الوسم: الدرسُ المخالفُ وحدتَه صار في جزءٍ تحت عنوان فصله (`unitsHtml`)، فوسمُه يكرّر العنوانَ على كلّ بطاقة
       (ستُّ «Term 2» تحت «Term 2»). وفصلُه يُرى ويُغيَّر في صفحته كما كان. */

    if(r.cards) f.push(fact(l.borrowed ? null : `data-ed-deck="${l.id}"`, icon('cards'),
        cnt(l.cards, ['بطاقة واحدة', 'بطاقتان', 'بطاقات', 'بطاقة'], ['card', 'cards'])));
    else f.push(cur ? gapBtn(`data-ed-deck="${l.id}"`, tr('إضافة بطاقات', 'Add cards')) : gapTxt(tr('بلا بطاقات', 'No cards')));

    if(l.extras) f.push(`<span class="cp-fact">${EN ? `+${l.extras} extra` : `+${AR(l.extras)} إضافي`}</span>`);

    /* 🆕 b307 · ومربّعُ الرقم بلون نوع الدرس (`toneOf` · ألوانُ قائمة الطالب نفسُها) — المالك (١٥ ديسمبر): «تباين البطاقات مع الخلفية
       ضعيف». كان رماديَّ `--fill` وهو لونُ الصفحة نفسُه (‎#F5F5F4)، فتُقرأ البطاقةُ إطاراً مفرّغاً لا شيئاً قائماً. وما لا نوعَ له يبقى محايداً. */
    const tone = toneOf(l.title, byId(units, l.unit_id)?.title);
    return `<li class="cp-lesson${l.published ? '' : ' is-draft'}">
      <span class="cp-num"${tone ? ` data-tone="${tone}"` : ''} aria-hidden="true">${n0(pos + 1)}</span>
      <div class="cp-lbody">
        <div class="cp-ltop">
          ${cur ? `<button type="button" class="cp-ltitle" dir="auto" data-l="${l.id}">${esc(l.title)}</button>`
                : `<span class="cp-ltitle" dir="auto">${esc(l.title)}</span>`}
          <span class="cp-status${l.published ? '' : ' draft'}">${l.published ? tr('منشور', 'Published') : tr('مسودّة', 'Draft')}</span>
          ${l.borrowed ? `<span class="cp-status draft" title="${HOME_ONLY}">${tr('مستعار', 'Borrowed')}</span>` : ''}
        </div>
        <div class="cp-facts">${f.join('')}</div>
      </div>
      ${cur ? `<button type="button" class="iconbtn cp-open" data-l="${l.id}" aria-label="${tr('فتح الدرس', 'Open lesson')}" title="${tr('فتح الدرس', 'Open lesson')}">${icon('back')}</button>` : ''}
    </li>`;
  };

  /* ── ④ الوحدة ── */
  const posOptions = u => {
    const i = units.indexOf(u), prev = i > 0 ? units[i - 1] : null;
    return `<option value="" ${prev ? '' : 'selected'}>${tr('في البداية', 'At the start')}</option>` + units
      .filter(x => x !== u)
      .map(x => `<option value="${x.id}" ${x === prev ? 'selected' : ''}>${tr('بعد', 'After')}: ${esc(x.title)}</option>`).join('');
  };
  const unitBar = u => u.borrowed ? `<div class="cp-ubar">
        <span>${tr('مستعارة من', 'Borrowed from')}: <bdi>${esc(u.home?.title || '')}</bdi></span>
        <button type="button" class="btn ghost" data-uhome="${u.home?.course_id ?? ''}">${tr('فتح في بيتها', 'Open in its home course')}</button>
        ${course.curate ? `
        <select data-upos="${u.id}" aria-label="${tr('موضع الوحدة', 'Unit position')}">${posOptions(u)}</select>
        <button type="button" class="btn ghost" data-unlink="${u.id}">${tr('إزالة من هذا المقرَّر', 'Remove from this course')}</button>` : ''}
      </div>`
    : (u.shared || []).length ? `<div class="cp-ubar"><span>${tr('تظهر أيضاً في', 'Also shown in')}: ${
        u.shared.map(x => `<bdi>${esc(x.title)}</bdi>`).join(tr('، ', ', '))}</span></div>` : '';

  const ib = (attrs, ic, label) => `<button type="button" class="ed-ui" ${attrs}
      aria-label="${label}" title="${label}">${icon(ic)}</button>`;

  /* 🆕 b329 · ما تعرضه الوحدةُ، أو `null` إن غابت. وتحت مرشِّح الفصل تغيب الوحدةُ التي لا يبقى من دروسها شيء،
     والفارغةُ تبقى إن كانت من الفصل المختار أو من الفصلين — فيُضاف إليها درسُه الأول. */
  const view = u => {
    const all = group(u?.id ?? null), vis = all.filter(matches), t = termOf(u);
    const hide = filtering() ? !vis.length : CP.term ? (all.length ? !vis.length : !!t && t !== CP.term) : false;
    return hide ? null : { all, vis };
  };

  /* فصلُ الوحدة في سطر وصفها: قائمةٌ لفريق الإشراف في وحدةٍ من بيتها، ونصٌّ لغيرهم وللمستعارة (فصلُها يُختار في بيتها) */
  const termCtl = u => {
    if(!u) return '';
    const t = termOf(u);
    if(!course.curate || u.borrowed) return t ? `<span class="cp-uterm">${icon('calendar')}${TERM[t]}</span>` : '';
    return `<label class="cp-uterm">${icon('calendar')}<select data-uterm="${u.id}" aria-label="${tr('الفصل الدراسي للوحدة', 'Unit term')}">${
      [1, 2, 0].map(x => `<option value="${x || ''}"${x === t ? ' selected' : ''}>${TERM[x]}</option>`).join('')}</select></label>`;
  };

  /* 🆕 b331 · الجزءُ الآخر من وحدةٍ مقسومة يقول أين بقيّتُها: قبله أم بعده */
  const partNote = (t, parts) => {
    const o = parts.find(x => x && x !== t);
    if(!t || !o) return '';
    return `<span class="cp-upart">${o > t ? tr(`تكملتها في ${TERM[o]}`, `Continues in ${TERM[o]}`)
                                         : tr(`أوّلها في ${TERM[o]}`, `Begins in ${TERM[o]}`)}</span>`;
  };

  /* v: { all دروسُ الوحدة كلُّها (للترقيم) · vis المعروضُ منها · part فصلُ الجزء إن كانت مقسومة · scope ما يتكلّم عنه الرأس } */
  const block = (u, ui, v, H = 'h2') => {
    const { all, vis } = v, part = v.part != null, home = !part || v.home;
    const sc = v.scope || all;
    const key = String(u?.id ?? 'none'), fkey = part ? `${key}@${v.part}` : key, shut = CP.closed.has(fkey) && !filtering();
    const gaps = sc.filter(l => !l.borrowed && !full(l)).length;
    const toPub = course.curate ? sc.filter(l => !l.borrowed && !l.published && canPub(l)).length : 0;
    const tools = u && course.curate && home ? `
        ${u.borrowed ? '' : ib(`data-uren="${u.id}"`, 'edit', tr('تعديل اسم الوحدة', 'Rename unit'))}
        ${ui > 0 ? ib(`data-umv="${u.id}" data-d="up"`, 'up', tr('نقل الوحدة لأعلى', 'Move unit up')) : ''}
        ${ui < units.length - 1 ? ib(`data-umv="${u.id}" data-d="down"`, 'down', tr('نقل الوحدة لأسفل', 'Move unit down')) : ''}` : '';
    const nextPos = Math.max(0, ...(part ? sc : all).map(l => Number(l.position) || 0)) + 1;
    /* ودرسٌ جديدٌ من جزءٍ غيرِ فصل الوحدة يُكتب عليه فصلُ جزئه (`editLesson` · preset.term) */
    const newTerm = part && v.part && v.part !== termOf(u) ? v.part : 0;
    const lab = u ? unitLabel(u.title) : { kick: tr('خارج الوحدات', 'Outside units'), name: tr('دروس بلا وحدة', 'Lessons with no unit') };
    return `<section class="cp-unit${shut ? ' shut' : ''}" data-u="${u ? u.id : ''}" id="cpu-${key}${part && !v.first ? '-' + v.part : ''}">
      <header class="cp-uhead">
        <div class="cp-uhd">
          ${lab.kick ? `<div class="cp-ukick" dir="auto">${esc(lab.kick)}</div>` : ''}
          <${H} class="cp-utitle" dir="auto">${esc(lab.name)}</${H}>
          <div class="cp-umeta">${meter(sc)}<span>${lessonsWord(sc.length) || tr('لا دروس', 'No lessons')}</span>${
            sc.length ? (gaps ? `<span class="warn">${tr(`${AR(gaps)} للاستكمال`, `${gaps} need work`)}</span>`
                              : `<span>${tr('مكتملة', 'Complete')}</span>`) : ''}${home ? termCtl(u) : ''}${part ? partNote(v.part, v.parts) : ''}</div>
        </div>
        <div class="cp-utools">
          ${toPub ? `<button type="button" class="btn ghost cp-pubr" data-pubr="${key}"${v.scope ? ` data-pt="${part ? v.part : CP.term}"` : ''}>${icon('publish')}<span>${tr(`نشر الجاهز (${AR(toPub)})`, `Publish ready (${toPub})`)}</span></button>` : ''}
          ${tools}
          ${sc.length ? ib(`data-ufold="${fkey}" aria-expanded="${!shut}"`, 'chev', shut ? tr('فتح الوحدة', 'Expand unit') : tr('طيّ الوحدة', 'Collapse unit')) : ''}
        </div>
      </header>
      ${u && home ? unitBar(u) : ''}
      <ol class="cp-lessons">${vis.length ? vis.map(l => card(l, all.indexOf(l))).join('')
        : `<li class="cp-empty">${tr('لا دروس في هذه الوحدة بعد', 'No lessons in this unit yet')}</li>`}</ol>
      ${course.curate && !u?.borrowed && !filtering() ? `<button type="button" class="cp-add" data-newin="${u ? u.id : ''}" data-pos="${nextPos}"${
        newTerm ? ` data-term="${newTerm}"` : ''}>${icon('plus')}<span>${tr('درس جديد في هذه الوحدة', 'New lesson in this unit')}</span></button>` : ''}
    </section>`;
  };
  const showNone = group(null).length || !units.length;
  /* 🆕 b329 · والوحداتُ تحت عناوين فصولها إن جمع المعروضُ فصلين فأكثر: الأوّل ثمّ الثاني ثمّ «في الفصلين»،
     وكلُّ عنوانٍ يُطوى (`CP.tclosed`) — وعند البحث يُفتح الكلّ كطيّ الوحدات.
     🆕 b331 · ووحدةٌ دروسُها على فصلين صفّان: في «العام كاملاً» جزءٌ تحت كلّ عنوان، وتحت مرشِّح فصلٍ جزؤه وحده.
     و«بيتُها» جزءُ فصلها (وإلّا أوّلُ أجزائها): فيه أدواتُها وقائمةُ فصلها، ومفتاحُ طيِّ كلِّ جزءٍ `وحدة@فصل`. */
  const unitsHtml = () => {
    const rows = units.map((u, i) => ({ u, i })).concat(showNone ? [{ u: null, i: units.length }] : [])
      .map(x => ({ ...x, v: view(x.u) })).filter(x => x.v)
      .flatMap(x => {
        const { all, vis } = x.v, terms = [1, 2, 0].filter(t => all.some(l => termOf(l) === t));
        if(terms.length < 2) return [{ ...x, g: ugroup(x.u), v: CP.term ? { ...x.v, scope: all.filter(inTerm) } : x.v }];
        const home = terms.includes(termOf(x.u)) ? termOf(x.u) : terms[0];
        const ps = CP.term ? [CP.term] : terms.filter(t => vis.some(l => termOf(l) === t));
        return ps.map((t, k) => ({ ...x, g: CP.term ? ugroup(x.u) : t, v: { all, part: t, parts: terms, home: t === home, first: k === 0,
          vis:   CP.term ? vis : vis.filter(l => termOf(l) === t),
          scope: all.filter(l => CP.term ? inTerm(l) : termOf(l) === t) } }));
      });
    const gs = [1, 2, 0].filter(t => rows.some(x => x.g === t));
    const html = gs.length < 2 ? rows.map(x => block(x.u, x.i, x.v)).join('') : gs.map(t => {
      const rs = rows.filter(x => x.g === t), shut = CP.tclosed.has(t) && !filtering();
      const c = rs.reduce((a, x) => a + x.v.vis.length, 0);
      return `<section class="cp-term${shut ? ' shut' : ''}">
        <h2 class="cp-th"><button type="button" data-tfold="${t}" aria-expanded="${!shut}" aria-controls="cpt-${t}">${icon('chev')}<span>${TERM[t]}</span>
          <span class="cp-tcnt">${lessonsWord(c) || tr('لا دروس', 'No lessons')}</span></button></h2>
        <div class="cp-tbody" id="cpt-${t}"${shut ? ' hidden' : ''}>${rs.map(x => block(x.u, x.i, x.v, 'h3')).join('')}</div>
      </section>`;
    }).join('');
    return (CP.filter !== 'all' ? `<div class="cp-note"><span>${tr('المعروض', 'Showing')}: ${FILTERS[CP.filter]}</span>
        <button type="button" class="btn ghost" data-filter="all">${tr('عرض الكل', 'Show all')}</button></div>` : '')
      + (html || `<div class="cp-empty">${CP.q.trim() ? tr('لا دروس تطابق البحث', 'No lessons match your search') : tr('لا دروس هنا', 'No lessons here')}</div>`);
  };

  /* ── ① ② ③ الرأسُ والانتباهُ والخريطة ── */
  const total = own.length, done = own.filter(full).length;
  const donePct = total ? done / total * 100 : 0, gapPct = total ? 100 - donePct : 0;
  const att = GAPS.map(g => ({ g, n: own.filter(l => g.t(ready(l))).length })).filter(x => x.n);
  const nav1 = (k, label, c, w) => `<button type="button" class="cp-nav${CP.filter === k ? ' on' : ''}${w && c ? ' warn' : ''}"
      data-filter="${k}" aria-pressed="${CP.filter === k}"><span>${label}</span><span class="cp-navn">${n0(c)}</span></button>`;

  const paint = () => {
    app.innerHTML = `
    <div class="crumb" id="bk">${tr('→ عودة للمقرّرات', '← Back to courses')}</div>
    ${errBox(error, tr('دروس المقرَّر', 'Course lessons'))}
    <div class="cp" id="cp">
    <section class="cp-hero" aria-label="${tr('المقرَّر', 'Course')}">
      <div class="cp-hmain">
        ${EN ? '' : `<div class="cp-kick">${kick.map(x => `<span>${esc(x)}</span>`).join('<span>·</span>')}</div>`}
        <h1 class="cp-title" dir="auto">${esc(tags[0] || course.title)}</h1>
        <p class="cp-lede">${EN
          ? `${lessonsWord(lessons.length) || 'No lessons yet'}${units.length ? ` in ${cnt(units.length, [], ['unit', 'units'])}` : ''}, studied by ${
              n ? studentsWord(n) : 'no students yet'}.`
          : `${lessonsWord(lessons.length) || 'لا دروس بعد'}${units.length ? ` في ${unitsGen(units.length)}` : ''}، ويدرسها ${
              n ? studentsWord(n) : 'لا طلاب بعد'}.`}</p>
        ${course.curate ? `<div class="cp-acts">
          ${toolBtn('new', 'plus', tr('درس جديد', 'New lesson'), ' pri')}
          ${toolBtn('nu', 'plus', tr('وحدة جديدة', 'New unit'))}
          <details class="ed-tm">
            <summary class="ed-tb">${icon('settings')}<span>${tr('أدوات المادة', 'Subject tools')}</span>${icon('chev')}</summary>
            <div class="ed-tpop">
              ${toolBtn('nbu', 'link', tr('استعارة وحدة', 'Borrow a unit'))}
              ${toolBtn('cards', 'cards', tr('البطاقات', 'Cards'))}
              ${s.id ? toolBtn('nst', 'strands', tr('فروع المادة', 'Subject strands')) + toolBtn('nob', 'target', tr('أهداف المادة', 'Subject objectives'))
                     + toolBtn('nbk', 'bank', tr('بنوك المادة', 'Question banks')) : ''}
            </div>
          </details>
          <details class="ed-tm">
            <summary class="ed-tb">${icon('import')}<span>${tr('استيراد', 'Import')}</span>${icon('chev')}</summary>
            <div class="ed-tpop">
              ${toolBtn('imq', 'quiz', tr('اختبار', 'Quiz'))}
              ${toolBtn('imc', 'cards', tr('بطاقات', 'Cards'))}
              ${toolBtn('imm', 'mindmap', tr('خريطة الدروس', 'Lesson map'))}
              ${toolBtn('imo', 'target', tr('فهرس الأهداف', 'Objectives index'))}
              ${toolBtn('imt', 'text', tr('نصوص القراءة', 'Reading texts'))}
              ${s.id ? toolBtn('imb', 'bank', tr('بنك أسئلة', 'Question bank')) : ''}
            </div>
          </details>
        </div>` : `<div class="warnbox">${tr('يمكنك إضافة مصادر إلى الدروس القائمة.', 'You can add resources to the existing lessons.')}</div>`}
      </div>
      ${total ? `<div class="cp-ring" role="img" aria-label="${tr(`${AR(done)} مكتملة من ${AR(total)}`, `${done} of ${total} complete`)}">
        <svg viewBox="0 0 120 120"><circle class="trk" cx="60" cy="60" r="50" pathLength="100"/>
          ${gapPct ? `<circle class="gp" cx="60" cy="60" r="50" pathLength="100" stroke-dasharray="${gapPct} 100" stroke-dashoffset="${-donePct}"/>` : ''}
          ${donePct ? `<circle class="dn" cx="60" cy="60" r="50" pathLength="100" stroke-dasharray="${donePct} 100"/>` : ''}</svg>
        <div class="cp-ringl"><b>${n0(done)}</b><span>${tr(`من ${AR(total)}<br>مكتملة`, `of ${total}<br>complete`)}</span></div>
      </div>` : ''}
    </section>

    ${promo ? '<div id="edPromo"></div>' : ''}

    ${att.length ? `<section class="cp-att" aria-label="${tr('ما ينتظر الاستكمال', 'What still needs work')}">
      <div class="cp-atth">${tr('ما ينتظر الاستكمال', 'What still needs work')} <small>· ${lessonsWord(total - done)} ${tr('من', 'of')} ${n0(total)}</small></div>
      <div class="cp-attl">${att.map(({ g, n: c }) => `<button type="button" class="cp-atti${CP.filter === g.k ? ' on' : ''}"
          data-filter="${g.k}" data-toggle aria-pressed="${CP.filter === g.k}">
          <span class="cp-attic">${icon(g.ic)}</span>
          <span class="cp-attt"><b>${lessonsWord(c)}</b><span>${g.label} · ${g.note}</span></span></button>`).join('')}</div>
    </section>` : ''}

    <div class="cp-layout">
      <aside class="cp-side" aria-label="${tr('خريطة المقرَّر', 'Course map')}">
        <label class="cp-search">${icon('search')}<input type="search" id="cpq" value="${escA(CP.q)}"
          placeholder="${tr('بحث في دروس المقرَّر', 'Search course lessons')}" aria-label="${tr('بحث في دروس المقرَّر', 'Search course lessons')}"></label>
        ${units.length ? `<div class="cp-sblock"><div class="cp-stitle">${tr('الوحدات', 'Units')}</div><div class="cp-navs">
          ${units.map((u, i) => `<button type="button" class="cp-nav cp-ulink" data-jump="${u.id}">
            <span class="cp-ultop"><span class="cp-ulname" dir="auto">${esc(u.title)}</span></span>${
            /* 🆕 b331 · ولا رقمَ موضعٍ هنا بعد: هو العدُّ نفسُه الذي خالف الكتاب في رأس الوحدة، والعنوانُ يقول رقمَه */''}
            ${meter(group(u.id))}</button>`).join('')}</div></div>` : ''}
        ${hasTerms ? `<div class="cp-sblock"><div class="cp-stitle">${tr('الفصل الدراسي', 'Term')}</div><div class="cp-navs">
          ${[0, 1, 2].map(t => `<button type="button" class="cp-nav${CP.term === t ? ' on' : ''}" data-tpick="${t}" aria-pressed="${CP.term === t}">
            <span>${t ? TERM[t] : tr('العام كاملاً', 'Whole year')}</span><span class="cp-navn">${
            n0(t ? lessons.filter(l => [t, 0].includes(termOf(l))).length : lessons.length)}</span></button>`).join('')}
        </div></div>` : ''}
        ${total ? `<div class="cp-sblock"><div class="cp-stitle">${tr('عرض الدروس', 'Show lessons')}</div><div class="cp-navs">
          ${nav1('all', tr('الكل', 'All'), lessons.length)}
          ${nav1('gaps', tr('يحتاج استكمالاً', 'Needs work'), total - done, true)}
          ${nav1('draft', tr('مسودّات', 'Drafts'), own.filter(l => !l.published).length)}
          ${nav1('published', tr('منشور', 'Published'), own.filter(l => l.published).length)}
        </div></div>` : ''}
      </aside>
      <div class="cp-units" id="cpUnits">${unitsHtml()}</div>
    </div>
    ${!lessons.length && course.curate ? `<p class="hint">${tr('البداية بوحدة ثمّ درس، أو بدرس مباشرة.', 'Start with a unit and then a lesson, or with a lesson right away.')}</p>` : ''}
    </div>`;
    bind();
  };

  const find = id => lessons.find(x => String(x.id) === String(id));
  const bind = () => {
    const on = (id, fn) => { const el = document.getElementById(id); if(el) el.onclick = fn; };
    on("bk", () => openEditor(s.scale_id ?? 'free', course.level_id));
    on("new", () => editLesson(course, null));
    on("nu", () => newUnit(course));
    on("nbu", () => borrowUnit(course));
    on("cards", () => openCards(course));
    on("nst", () => openStrands(course, s));
    on("nob", () => openObjectives(course, s));
    on("nbk", () => openBanks(course, s));
    on("imq", () => openQuizImport(course));
    on("imm", () => openMapImport(course));
    on("imo", () => openIndexImport(course));
    on("imc", () => openCardsImport(course));
    on("imt", () => openTextsImport(course));
    on("imb", () => openBankImport(course));
    /* لوحةُ شرط الترقية بعد الرسم وبتحميلٍ كسول (b238) */
    const ep = document.getElementById("edPromo");
    if(ep) import('./editor_promotion.js').then(m => m.mountPromotion(course, ep), () => ep.remove());

    /* البحثُ يُعيد رسمَ الوحدات وحدها: إعادةُ الصفحة كلِّها تُسقط التركيزَ من الحقل مع كلّ حرف */
    const q = document.getElementById("cpq");
    if(q) q.oninput = () => { CP.q = q.value; document.getElementById("cpUnits").innerHTML = unitsHtml(); };

    /* 🔑 مستمعٌ واحدٌ للصفحة لا لكلّ زرّ: الوحداتُ تُعاد مع البحث، والمفوَّضُ لا يحتاج ربطاً بعدها */
    document.getElementById("cp").onclick = e => {
      const el = e.target.closest('button, [data-l]');
      if(!el) return;
      const d = el.dataset;
      if(d.filter){
        CP.filter = d.toggle !== undefined && CP.filter === d.filter ? 'all' : d.filter;
        const y = window.scrollY; paint(); window.scrollTo(0, y); return;
      }
      /* 🆕 b329 · الفصل: مرشِّحٌ يُعيد الرسم، وعنوانُه يُطوى في مكانه */
      if(d.tpick !== undefined){
        CP.term = Number(d.tpick) || 0;
        const y = window.scrollY; paint(); window.scrollTo(0, y); return;
      }
      if(d.tfold !== undefined){
        const tf = Number(d.tfold) || 0;
        CP.tclosed.has(tf) ? CP.tclosed.delete(tf) : CP.tclosed.add(tf);
        const shut = CP.tclosed.has(tf);
        el.closest('.cp-term').classList.toggle('shut', shut);
        document.getElementById('cpt-' + tf).hidden = shut;
        el.setAttribute('aria-expanded', String(!shut));
        return;
      }
      if(d.jump){
        /* 🆕 b331 · وأجزاءُ الوحدة المقسومة تُفتح معها (`وحدة@فصل`) */
        [...CP.closed].filter(k => k === String(d.jump) || k.startsWith(d.jump + '@')).forEach(k => CP.closed.delete(k));
        /* ووحدةٌ أخفاها مرشِّحُ الفصل يُعاد لها «العامُ كاملاً»، وعنوانُ فصلها المطويُّ يُفتح */
        if(!document.getElementById('cpu-' + d.jump) && CP.term){ CP.term = 0; paint(); }
        const sec = document.getElementById('cpu-' + d.jump), ts = sec?.closest('.cp-term');
        if(ts?.classList.contains('shut')) ts.querySelector('[data-tfold]').click();
        if(sec){ sec.classList.remove('shut'); sec.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
        return;
      }
      if(d.ufold){
        CP.closed.has(d.ufold) ? CP.closed.delete(d.ufold) : CP.closed.add(d.ufold);
        const sec = el.closest('.cp-unit'), shut = CP.closed.has(d.ufold);
        sec.classList.toggle('shut', shut);
        el.setAttribute('aria-expanded', String(!shut));
        el.title = el.ariaLabel = shut ? tr('فتح الوحدة', 'Expand unit') : tr('طيّ الوحدة', 'Collapse unit');
        return;
      }
      if(d.newin !== undefined)
        return editLesson(course, null, { unit_id: d.newin || null, position: Number(d.pos) || null, term: Number(d.term) || 0 });
      if(d.q) return openQuiz(course, find(d.q));
      if(d.itAdd) return openItems(course, find(d.itAdd), { add: true });
      if(d.it) return openItems(course, find(d.it));
      if(d.edDeck) return openCards(course, d.edDeck);
      /* 🆕 b298 · والدرسُ يُفتح على صفحته (`editor_items.js`) — وفيها تفاصيلُه التي كانت شاشةَ «تحرير الدرس» */
      if(d.l && course.curate){ const l = find(d.l); if(l && !l.borrowed) return openItems(course, l); }
      if(d.edIt) return openItem(d.edIt);
      if(d.pubr) return publishReady(el, d.pubr, Number(d.pt ?? -1));
      if(d.uhome){
        const h = byId(t.courses, d.uhome);
        return h ? openCourse(h) : toast(tr("بيت الوحدة غير متاح لك", "You can’t open this unit’s home course"));
      }
      if(d.unlink) return unlink(el, d.unlink);
      if(d.uren) return rename(d.uren);
      if(d.umv) return move(el, d.umv, d.d);
    };
    /* 🆕 b329 · والقوائمُ مفوَّضةٌ كالنقر: البحثُ يُعيد رسمَ الوحدات (`cpUnits`)، فقائمةٌ رُبطت وحدها كانت تفقد ربطَها بعده */
    document.getElementById("cp").onchange = async e => {
      const el = e.target;
      if(el.dataset.upos){
        el.disabled = true;
        if(await placeUnit(course, el.dataset.upos, el.value || null)) toast(tr("نُقلت الوحدة", "Unit moved"));
        return reopenCourse(course.id);
      }
      if(el.dataset.uterm){
        /* 🆕 b331 · وحدةٌ مقسومة: القائمةُ تنقل معها كلَّ درسٍ ليس له فصلٌ خاصّ، وهذا لا يُرى — فيُسأل عنه بعدده قبل الحفظ */
        const uid = el.dataset.uterm, u = byId(units, uid), to = Number(el.value) || 0;
        const ls = group(uid).filter(l => !l.borrowed), moving = ls.filter(l => l.term_own == null).length;
        const split = ls.some(l => l.term_own != null && termOf(l) !== termOf(u));
        if(split && moving && !confirm(EN
            ? `Move the unit to “${TERM[to]}”? ${lessonsWord(moving)} without a term of ${moving === 1 ? 'its' : 'their'} own will move with it.`
            : `أيُنقل فصل الوحدة إلى «${TERM[to]}»؟ ${moving === 1 ? 'سينتقل معها درس واحد ليس له فصل خاصّ' : moving === 2 ? 'سينتقل معها درسان ليس لهما فصل خاصّ' : `ستنتقل معها ${lessonsWord(moving)} ليس لها فصل خاصّ`}.`)){
          el.value = String(termOf(u) || ''); return;
        }
        el.disabled = true;
        const { data, error } = await api.setUnitTerm(Number(uid), el.value ? Number(el.value) : null);
        if(error || !data?.ok){ el.disabled = false; toast(error?.message || data?.error); return; }
        toast(tr("حُفظ فصل الوحدة", "Unit term saved"));
        await reopenCourse(course.id);
        unitBack(uid, '[data-uterm]');
      }
    };
  };

  /* أيقونةُ المصدر تفتح مصدرَها (b150 · b195 · b228 — التعليلُ في سجلّ تلك النسخ) */
  const openItem = id => {
    const l = lessons.find(x => (x.items || []).some(i => String(i.id) === String(id)));
    const i = l && l.items.find(x => String(x.id) === String(id));
    if(!i) return;
    if(l.borrowed && (i.kind === 'quiz' || !i.url)) return toast(HOME_ONLY);
    if(i.kind === 'quiz') return openQuiz(course, l);
    if(i.kind === 'audio' && !l.borrowed) return openItems(course, l, { open: i.id });
    if(i.url) return window.open(i.kind === 'audio' ? (mediaUrl(i.url) || i.url) : i.url, '_blank', 'noopener');
    openItems(course, l);
  };

  /* 🆕 b296 · «نشر الجاهز»: ما تقبله القاعدة من مسودّات الوحدة، واحداً بعد واحد — والقاعدةُ هي الحَكَم
     الأخير (اختبارٌ غيرُ منشورٍ يُردّ بسببه)، فيُقال ما نُشر وما رُدّ لا «نُشر الكلّ». */
  /* 🆕 b331 · وزرُّ جزءٍ من وحدةٍ مقسومة ينشر جاهزَ جزئه وحده (`pt` فصلُه · ‎-1‎ ⇐ الوحدةُ كلُّها) — العددُ على الزرّ عددُه */
  const publishReady = async (btn, key, pt = -1) => {
    const list = group(key === 'none' ? null : key).filter(l => !l.borrowed && !l.published && canPub(l)
      && (pt < 0 || (CP.term ? inTerm(l) : termOf(l) === pt)));
    if(!list.length || !confirm(EN ? `Publish ${lessonsWord(list.length)} from this unit? Students in the course will see ${list.length === 1 ? 'it' : 'them'}.`
         : `أتُنشر ${lessonsWord(list.length)} من هذه الوحدة؟ ${list.length === 1 ? 'يظهر' : 'تظهر'} لطلاب المقرَّر.`)) return;
    btn.disabled = true;
    let ok = 0, why = '';
    for(const l of list){
      const { data, error } = await api.publishLesson(l.id, true);
      if(!error && data?.ok) ok++; else why = why || error?.message || data?.error || '';
    }
    toast(EN ? (ok === list.length ? `Published ${lessonsWord(ok)}`
                 : `Published ${ok ? lessonsWord(ok) : 'nothing'}, and ${list.length - ok} came back: ${why}`)
        : ok === list.length ? `نُشر ${lessonsWord(ok)}`
        : `نُشر ${ok ? lessonsWord(ok) : 'لا شيء'}، ورُدّ ${AR(list.length - ok)}: ${why}`);
    S.tree = null;
    reopenCourse(course.id);
  };
  const unlink = async (el, uid) => {
    const u = byId(units, uid);
    if(!u || !confirm(tr(`أتُزال «${u.title}» من هذا المقرَّر؟ تبقى في بيتها كما هي.`,
                         `Remove “${u.title}” from this course? It stays as it is in its home course.`))) return;
    el.disabled = true;
    const { data, error } = await api.unlinkUnit({ course: course.id, unit: u.id });
    if(error || !data?.ok){ el.disabled = false; toast(error?.message || data?.error); return; }
    toast(tr("أُزيلت الاستعارة", "Borrowed unit removed"));
    reopenCourse(course.id);
  };
  const rename = async uid => {
    const u = byId(units, uid);
    if(!u || !await renameUnit(course, u)) return;
    await reopenCourse(course.id);
    unitBack(u.id, '[data-uren]');
  };
  /* الصعودُ «بعد السابقة لسابقتها» والنزولُ «بعد التالية» — لغةُ `placeUnit` (b268) */
  const move = async (el, uid, dir) => {
    const i = units.findIndex(u => String(u.id) === uid), up = dir === 'up';
    if(i < 0 || (up ? i === 0 : i === units.length - 1)) return;
    app.querySelectorAll("[data-umv]").forEach(x => x.disabled = true);
    const ok = await placeUnit(course, uid, up ? (units[i - 2]?.id ?? null) : units[i + 1].id);
    await reopenCourse(course.id);
    if(!ok) return;
    toast(tr("نُقلت الوحدة", "Unit moved"));
    unitBack(uid, `[data-d="${dir}"]`);
  };

  paint();
  scrollTop();
}

/* 🆕 b268 · بعد القلم والسهم تعود العينُ إلى الوحدة لا إلى رأس الصفحة: إعادةُ الرسم تُصعِد (`scrollTop`)،
   ومن ينقل وحدةً ثلاث درجاتٍ ينقر السهمَ ثلاثاً — فيجده تحت المؤشّر وفي يد لوحة المفاتيح، وإن بلغت الطرفَ
   فاختفى سهمُها أخذ التركيزَ أخوه. */
function unitBack(uid, sel){
  const h = app.querySelector(`.cp-unit[data-u="${uid}"]`);
  if(!h) return;
  h.scrollIntoView({ block: 'center' });
  (h.querySelector(sel) || h.querySelector('[data-umv]') || h.querySelector('.ed-ui'))?.focus({ preventScroll: true });
}


/* ═══════════ ③ وحدة جديدة ═══════════ */

/* 🆕 b300 · صفحةُ المقرَّر في مادّةٍ إنجليزية من اليسار بالإنجليزية (`openCourse`)، فما يُفتح منها
   فوقها مباشرةً — نافذةُ الاسم ورسالتها — بلغتها؛ والاتجاهُ على #app هو ما رُسم للتوّ */
const enNow = () => app.dir === 'ltr';
const trN = (ar, en) => enNow() ? en : ar;

async function newUnit(course){
  const title = prompt(trN("عنوان الوحدة:", "Unit title:"));
  if(!title) return;
  /* 🆕 b195 · بعد آخر وحدةٍ لا بعددها: المستعارةُ (184) في القائمة بمواضعها، والعددُ قد يساوي موضعاً قائماً */
  const { data, error } = await api.saveUnit({ course: course.id, title,
                            position: Math.max(0, ...(course.units || []).map(u => Number(u.position) || 0)) + 1 });
  if(error){ toast(error.message); return; }
  if(!data.ok){ toast(data.error); return; }
  toast(trN("أُضيفت الوحدة", "Unit added"));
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
  const title = (prompt(trN("عنوان الوحدة:", "Unit title:"), u.title) || '').trim();
  if(!title || title === u.title) return false;
  if((course.units || []).some(x => String(x.id) !== String(u.id) && normAr(x.title) === normAr(title))){
    toast(trN('توجد وحدة بهذا العنوان في المقرَّر', 'The course already has a unit with this title')); return false;
  }
  if((u.shared || []).length && !confirm(enNow()
       ? `The name also changes where this unit appears: ${u.shared.map(x => x.title).join(', ')}. Save it?`
       : `يتغيّر الاسم أيضاً حيث تظهر: ${u.shared.map(x => x.title).join('، ')}. أيُحفَظ؟`)) return false;
  const { data, error } = await api.saveUnit({ id: u.id, course: course.id, title, position: u.position });
  if(error || !data?.ok){ toast(error?.message || data?.error); return false; }
  toast(trN("عُدِّل اسم الوحدة", "Unit renamed"));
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

/* 🆕 b296 · و`preset` لدرسٍ جديدٍ من زرّ «درس جديد في هذه الوحدة»: وحدتُه مختارةٌ وموضعُه آخرُها، والمؤلّفُ يغيّرهما إن شاء */
export async function editLesson(course, lesson, preset = {}){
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
            ${String(lesson?.unit_id ?? preset.unit_id) === String(u.id) ? 'selected' : ''}>${esc(u.title)}</option>`).join("")}
        </select>
        ${/* 🆕 b331 · ومن جزء الفصل الآخر في وحدةٍ مقسومة يُكتب فصلُه على الدرس بعد إنشائه، ويُقال هنا قبله */''}
        ${isNew && preset.term ? `<p class="small">ويكون على ${preset.term === 2 ? 'الفصل الدراسي الثاني' : 'الفصل الدراسي الأول'}،
          كالجزء الذي أُضيف منه — ويُغيَّر من صفحة الدرس.</p>` : ''}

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
                   value="${lesson?.position ?? preset.position ?? (all?.length || 0) + 1}">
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

    /* 🆕 b331 · فصلُ الجزء الذي أُضيف منه (`set_lesson_term` تمحوه إن ساوى الوحدة، فلا يُكتب ما يرثه الدرسُ أصلاً) */
    if(isNew && preset.term && data.id){
      const r = await api.setLessonTerm(data.id, preset.term);
      if(r.error || !r.data?.ok) toast(r.error?.message || r.data?.error);
    }
    toast(isNew ? "أُنشئ الدرس" : "حُفظ");
    S.tree = null;                      // عدّاد الدروس تغيّر
    clearStrands(course.subject_id);    // 🌿 عدّاد دروس الفرع تغيّر
    const t2 = await tree();
    const c2 = byId(t2.courses, course.id) || course;
    /* 🆕 b298 · والدرسُ الجديد يُفتح على صفحته: الخطوةُ التالية مصادرُه واختبارُه، لا قائمةُ المقرَّر */
    data.id ? openItems(c2, { id: data.id, title: ti }) : openCourse(c2);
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

export async function removeLesson(course, lesson){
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
