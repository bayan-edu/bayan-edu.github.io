/* ══════════════════════════════════════════════════════════
   بيان — library_desk.js · منضدةُ مراجعة المكتبة  (b309 · 433)

   لماذا شاشةٌ واحدة: مراجعةُ كتابٍ كانت تفتح ثلاث صفحاتٍ منفصلة — النصَّ
   في محرّر المصادر، والأسئلةَ في محرّر الاختبار، والرفَّ في المعاينة — وفي
   المكتبة ١٤٧١ كتاباً. فالمنضدةُ تضعها جنباً إلى جنب: القائمةُ · النصّ ·
   الأسئلة بمفاتيحها وتشخيصها، والحكمُ بضغطة.

   🔑 قراراتُ المالك (١٥ ديسمبر) التي بُنيت عليها:
      ① ثلاثةُ ألواحٍ وخريطةٌ للمكتبة كلِّها (المقترح A).
      ② **الاعتمادُ غيرُ النشر:** يُعتمد الكتابُ ولا يراه طالبٌ حتى يُنشر،
         والنشرُ من الخريطة أو من آخر القائمة لما اعتُمد وحده.
      ③ **والاعتمادُ يسقط بأيّ تغيير:** بصمةُ الكتاب (`library_book_print`)
         تُحفظ معه، فإن تغيّر النصُّ أو سؤالٌ أو مفتاحٌ صار «تغيّر بعد
         الاعتماد». والحكمُ هنا من القاعدة لا من الواجهة.
      ④ **التعديلُ داخل المنضدة:** الفقرةُ في موضعها، والسؤالُ في بطاقته،
         والعنوانُ في رأسه. وما كان بنيةً (إضافةُ بندٍ أو حذفُه أو ترتيبُه)
         يبقى لمحرّر الاختبار — تعديلُ النصّ لا يمسّ مفاتيحَ لا يراها.
      ⑤ **والحذفُ مع أسئلته داخلها برسالة تأكيد:** «إلغاء» هو المركَّز،
         ولا مفتاحَ للحذف. وما فيه أثرُ طلابٍ يُؤرشَف ولا يُحذف.
      ⑥ المراجعون المديرُ ومنسّقُ المكتبة (`can_curate`) — والحارسُ في
         القاعدة، فلا يُعاد هنا.

   🎨 الألوان (bayan-visual-identity): الاعتمادُ **حالٌ لا حكمٌ على إجابة**،
      فلا يلبس أخضرَ `ok` — نقطتُه بفيروزيّ الهوية. و«للتعديل» و«تغيّر»
      بـ`warn`. و`ok` لا يظهر إلا على الخيار الصحيح في المفتاح، وهو حكمٌ
      على إجابة. والحذفُ وحده `danger`.

   ⌨️ المفاتيح بـ`e.code` لا `e.key`: لوحةٌ عربيّة تكتب «ش» حيث A، والمراجعُ
      يكتب بالعربيّة طوالَ يومه.
   ══════════════════════════════════════════════════════════ */
import * as api from './api.js';
import { S } from './state.js';
import { app, head, nav, setWide, toast, esc, escA, AR, N, errBox } from './ui.js';

/* ── النمط يُحمَّل عند الفتح وحده — كما library.css ── */
const CSS_HREF = new URL('../css/library_desk.css', import.meta.url).href;
let cssReady = null;
function loadCss(){
  if(cssReady) return cssReady;
  if(document.querySelector('[data-rv-css]')) return (cssReady = Promise.resolve());
  cssReady = new Promise(done => {
    const l = document.createElement('link');
    l.rel = 'stylesheet'; l.href = CSS_HREF; l.dataset.rvCss = '1';
    l.onload = done; l.onerror = done;
    document.head.append(l);
  });
  return cssReady;
}

/* ── الحال ── */
let D = null;                    // library_desk: الكتب والأهداف والتشخيص
let B = null;                    // library_desk_book: الكتابُ المفتوح
let V = null;                    // ما يُرى
let seq = 0;                     // آخرُ طلبِ كتاب — الأقدمُ لا يكتب فوق الأحدث
const cache = new Map();         // id ⇐ كتاب، ويُمحى بكلّ تعديل

/* 🔑 الأنماطُ التي مفاتيحُها في accept — نسخةُ KEYED في editor_quiz.js بحرفها،
   والحفظُ هنا يمرّ بالحمولة نفسِها، فلا يسقط مفتاحٌ لم يُعرض. */
const KEYED = new Set(['gap','matching','cloze','judge']);
const KIND  = { mcq:'اختيار من متعدد', msq:'اختيار متعدّد الإجابات', sentence:'اختيار الجملة',
                judge:'حكم ودليله', ordering:'الترتيب', matching:'المزاوجة', gap:'إكمال الناقص',
                cloze:'إكمال النص', essay:'إجابة مكتوبة' };

/* الحال من صفّ الكتاب — أربعٌ لا خامسةَ لها */
const stOf = b => b.status === 'approved' ? (b.stale ? 'stale' : 'ok')
                : b.status === 'needs_edit' ? 'edit' : 'wait';
const ST = { wait:'بانتظار المراجعة', ok:'معتمد', edit:'للتعديل', stale:'تغيّر بعد الاعتماد' };
const FILTERS = [['all','الكل'], ['wait','بانتظار'], ['ok','معتمد'], ['edit','للتعديل'], ['stale','تغيّر']];

const iso  = s => '⁨' + s + '⁩';     // لاتينيٌّ بين «» في جملةٍ عربيّة
const when = at => at ? new Date(at).toLocaleString('ar-EG',
                  { day:'numeric', month:'long', hour:'numeric', minute:'2-digit' }) : '';
const words = s => (String(s || '').match(/\S+/g) || []).length;
const dirOf = s => {
  const t = String(s || ''), ar = (t.match(/[؀-ۿ]/g) || []).length,
        la = (t.match(/[A-Za-z]/g) || []).length;
  return ar > la ? 'rtl' : 'ltr';
};
const kbd = k => `<kbd>${k}</kbd>`;

/* 🆕 b312 · **لا عنوانَ كبيرَ فوق المنضدة** (طلبُ المالك ١٥ ديسمبر: «توسيع مساحة العمل»): كان يأخذ ٦٢ نقطةً من نافذةٍ
   طولُها ٥٧٤ قبل أن يبدأ شيء. فاسمُ الشاشة في شريط أدواتها (`rv-h1`) وفي التبويب، كما في Gmail وOutlook.
   و`head('')` تُخفي العنوانَ وتُرجع التبويبَ إلى اسم الموقع، فيُكتب التبويبُ بعدها. */
function deskTitle(){
  head('', '');
  document.title = 'مراجعة المكتبة — بيان';
}

/* ══════════ الدخول ══════════
   o = { subject, libs:[{id,name}], rank, tier, back, map } */
export async function openLibraryDesk(o = {}){
  nav('editor'); setWide(true);
  deskTitle();
  V = { subject: o.subject, libs: o.libs || [], rank: o.rank ?? null, tier: o.tier ?? null,
        back: o.back || null, mode: o.map ? 'map' : 'desk', filter: 'all', q: '',
        id: null, sel: null, blind: false, open: new Set(), pick: {}, edit: null, noting: false,
        listOff: !!uiSaved().listOff, focus: false, fsMine: false };
  cache.clear();
  app.innerHTML = `<div class="rv rv-wait"><div class="status">جار التحميل…</div></div>`;
  bindKeys();
  await loadCss();
  await loadDesk();
}

async function loadDesk(){
  const { data, error } = await api.libraryDesk(V.subject);
  if(error || !data?.ok){
    app.innerHTML = `<div class="rv">${backBar()}${errBox(error || { message: data?.error || 'تعذّر التحميل' }, 'مراجعة المكتبة')}</div>`;
    wireBack();
    return;
  }
  D = data;
  D.obj = new Map((D.objectives || []).map(x => [x.id, x]));
  D.dxm = new Map((D.dx || []).map(x => [x.code, x]));
  deskTitle();
  const ranks = [...new Set(D.books.map(b => b.rank))].sort((a, b) => a - b);
  if(V.rank == null || !ranks.includes(V.rank)) V.rank = ranks[0] ?? null;
  const tiers = tiersOf(V.rank);
  if(!tiers.includes(V.tier)) V.tier = tiers[0] ?? null;
  render();
  if(V.mode === 'desk'){
    const first = V.id && byId(V.id) ? V.id : scope()[0]?.id;
    if(first) pick(first, true);
  }
}

/* ── ما في الخانة ── */
const byId   = id => D.books.find(b => b.id === id);
const tiersOf = rank => [...new Set(D.books.filter(b => b.rank === rank).map(b => b.tier))]
                          .sort((a, b) => String(a).localeCompare(String(b)));
const levelOf = rank => D.books.find(b => b.rank === rank)?.level || AR(rank);

/* الخانةُ أو نتائجُ البحث — والبحثُ في المكتبة كلِّها: هو الطريقُ إلى كتابٍ لا يُعرف مستواه */
function inScope(){
  const q = V.q.trim().toLowerCase();
  if(q){
    const n = /^\d+$/.test(q) ? +q : null;
    return D.books.filter(b => b.id === n || String(b.title).toLowerCase().includes(q)
                              || String(b.level).toLowerCase() === q);
  }
  return D.books.filter(b => b.rank === V.rank && (V.tier == null || b.tier === V.tier));
}
const scope = () => V.filter === 'all' ? inScope() : inScope().filter(b => stOf(b) === V.filter);

/* ══════════ الرسم ══════════ */
function backBar(){
  return V.back ? `<button type="button" class="rv-back" id="rvBack">→ التأليف</button>` : '';
}
function wireBack(){
  const b = document.getElementById('rvBack');
  if(b) b.onclick = () => leave(V.back);
}

function render(){
  app.innerHTML = `<div class="rv" id="rv">
    <div class="rv-top" id="rvTop"></div>
    ${V.mode === 'map' ? `<div class="rv-map" id="rvMap"></div>` : `
    <div class="rv-body${folded() ? ' list-off' : ''}">
      <aside class="rv-list" id="rvList" aria-label="الكتب"></aside>
      ${splitHtml('rvList', 'عرض قائمة الكتب')}
      <div class="rv-text" id="rvText" role="region" aria-label="النص"></div>
      ${splitHtml('rvQs', 'عرض الأسئلة')}
      <section class="rv-qs" id="rvQs" aria-label="الأسئلة"></section>
    </div>`}
  </div>`;
  fit();
  wireSplits();
  renderTop();
  if(V.mode === 'map') renderMap();
  else { renderList(); renderText(); renderQs(); }
}

/* 🆕 b311 · **عرضُ الأعمدة بيد المراجع** (طلبُ المالك ١٥ ديسمبر): مقبضٌ بين كلّ لوحين يُسحب، ونقرتان تعيدانه،
   والسهمان على لوحة المفاتيح يحرّكانه. ويُحفظ العرضُ على الجهاز وحده (`localStorage`): شاشةُ البيت غيرُ شاشة المدرسة.
   والنصُّ في الوسط يأخذ ما بقي ولا يضيق عن ٣٦٠، فالقائمةُ والأسئلةُ تُقصَّان لأجله إن ضاقت النافذة. */
const COLS_KEY = 'bayan.rv.cols', TEXT_MIN = 360;
const COLS = { rvList: { v: '--rv-wl', min: 180, max: 480, def: 250 }, rvQs: { v: '--rv-wq', min: 320, max: 820, def: 360 } };
const colsSaved = () => { try { return JSON.parse(localStorage.getItem(COLS_KEY)) || {}; } catch { return {}; } };
const colsWrite = o => { try { localStorage.setItem(COLS_KEY, JSON.stringify(o)); } catch {} };
const splitHtml = (id, label) => `<div class="rv-split" data-pane="${id}" role="separator" aria-orientation="vertical"
  aria-controls="${id}" aria-label="${label}" tabindex="0" title="يُسحب لتغيير العرض، ونقرتان تعيدانه"></div>`;

/* الحدُّ الأعلى يُحسب من النافذة الآن: ما يبقى بعد اللوح الآخر والمقبضين وأدنى النصّ */
function colMax(id){
  const body = document.querySelector('.rv-body'), other = document.getElementById(id === 'rvList' ? 'rvQs' : 'rvList');
  if(!body || !other) return COLS[id].max;
  return Math.max(COLS[id].min, Math.min(COLS[id].max, Math.round(body.clientWidth - other.getBoundingClientRect().width - 24 - TEXT_MIN)));
}
/* `floor`: حدٌّ أعلى لا يُنزل تحته — عرضُ اللوح عند بدء السحب، فنافذةٌ لا تتّسع لا تقفز باللوح أوّلَ ما يُلمس */
function setCol(id, w, floor = 0){
  const body = document.querySelector('.rv-body');
  if(!body) return;
  const max = Math.max(colMax(id), floor), v = Math.round(Math.max(COLS[id].min, Math.min(max, w)));
  body.style.setProperty(COLS[id].v, v + 'px');
  const h = body.querySelector(`.rv-split[data-pane="${id}"]`);
  if(h){ h.setAttribute('aria-valuemin', COLS[id].min); h.setAttribute('aria-valuemax', max); h.setAttribute('aria-valuenow', v); }
}
function keepCol(id){
  const w = document.getElementById(id)?.getBoundingClientRect().width;
  if(w) colsWrite({ ...colsSaved(), [id]: Math.round(w) });
}
function resetCol(id){
  document.querySelector('.rv-body')?.style.removeProperty(COLS[id].v);
  const o = colsSaved(); delete o[id]; colsWrite(o);
  ariaCol(id);
}
function ariaCol(id){
  const h = document.querySelector(`.rv-split[data-pane="${id}"]`), w = document.getElementById(id)?.getBoundingClientRect().width;
  if(!h || !w) return;
  h.setAttribute('aria-valuemin', COLS[id].min); h.setAttribute('aria-valuemax', Math.max(colMax(id), Math.round(w))); h.setAttribute('aria-valuenow', Math.round(w));
}
/* المحفوظُ يُعاد على النافذة الحاضرة بحدودها، ولا يُكتب: تصغيرُ النافذة لا يمحو ما اختاره المراجع.
   ولا يُقصّ تحت العرض الأصليّ: ما لا تتّسع له النافذةُ أصلاً لا يصير أضيقَ ممّا لو لم يُحفظ شيء */
function applyCols(){
  const o = colsSaved();
  for(const id in COLS){ if(o[id]) setCol(id, o[id], COLS[id].def); else ariaCol(id); }
}
let splitsOn = false;
function wireSplits(){
  const body = document.querySelector('.rv-body');
  if(!body) return;
  applyCols();
  if(!splitsOn){ splitsOn = true; addEventListener('resize', () => {
    const body = document.querySelector('#rv .rv-body');
    if(!body) return;
    if(folded() !== V.foldNow){ body.classList.toggle('list-off', folded()); renderList(); }
    applyCols(); }); }
  body.querySelectorAll('.rv-split').forEach(h => {
    const id = h.dataset.pane, pane = document.getElementById(id);
    /* اتّجاهُ النموّ من موضع اللوح لا من اتّجاه الصفحة: لوحٌ يمين المقبض يكبر كلّما ذهب المؤشّر يساراً */
    const sign = () => { const p = pane.getBoundingClientRect(), r = h.getBoundingClientRect();
                         return p.left + p.width / 2 < r.left + r.width / 2 ? 1 : -1; };
    h.onpointerdown = e => {
      if(e.button !== 0) return;
      e.preventDefault();
      const sg = sign(), x0 = e.clientX, w0 = pane.getBoundingClientRect().width;
      h.setPointerCapture(e.pointerId);
      document.body.classList.add('rv-dragging');
      h.onpointermove = ev => setCol(id, w0 + sg * (ev.clientX - x0), w0);
      h.onpointerup = h.onpointercancel = () => {
        h.onpointermove = h.onpointerup = h.onpointercancel = null;
        document.body.classList.remove('rv-dragging');
        if(Math.abs(pane.getBoundingClientRect().width - w0) >= 1) keepCol(id);
      };
    };
    h.ondblclick = () => resetCol(id);
    h.onkeydown = e => {
      const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if(d){ e.preventDefault(); const w = pane.getBoundingClientRect().width;
             setCol(id, w + sign() * d * (e.shiftKey ? 64 : 16), w); keepCol(id); }
      else if(e.key === 'Enter' || e.key === 'Home'){ e.preventDefault(); resetCol(id); }
    };
  });
}

/* 🆕 b312 · **طيُّ قائمة الكتب** (B، أو زرُّها في الشريط): تصير شريطاً نحيلاً من نقاط الحال — لكلّ كتابٍ نقطتُه،
   والعنوانُ عند الوقوف عليها — فيأخذ النصُّ والأسئلةُ عرضَها، كقائمة المجلّدات في Outlook. والتنقّلُ بـJ وK باقٍ.
   ويُحفظ على الجهاز (`bayan.rv.ui`). ودون ١٠٠٠ لا طيّ: الألواحُ متراصّةٌ عموداً، والشريطُ النحيل هناك لا معنى له. */
const UI_KEY = 'bayan.rv.ui';
const uiSaved = () => { try { return JSON.parse(localStorage.getItem(UI_KEY)) || {}; } catch { return {}; } };
const uiWrite = o => { try { localStorage.setItem(UI_KEY, JSON.stringify({ ...uiSaved(), ...o })); } catch {} };
const folded = () => !!V?.listOff && V.mode === 'desk' && matchMedia('(min-width:1001px)').matches;
const ICO_LIST = `<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><rect x="2.5" y="3.5" width="15" height="13" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12.5 3.5v13" stroke="currentColor" stroke-width="1.6"/></svg>`;

function renderRail(el){
  const list = scope().slice(0, 300);
  el.innerHTML = `
    <button type="button" class="rv-unfold" id="rvUnfold" aria-label="إظهار قائمة الكتب" title="إظهار قائمة الكتب (B)">${CHEV.end}</button>
    <div class="rv-rail" role="listbox" aria-label="الكتب">${list.map(b => `
      <button type="button" class="rv-rb${b.id === V.id ? ' cur' : ''}" data-id="${b.id}" role="option" aria-selected="${b.id === V.id}"
        title="${escA(b.title)} — ${ST[stOf(b)]}"><span class="rv-dot s-${stOf(b)}" aria-hidden="true"></span></button>`).join('')}</div>`;
  document.getElementById('rvUnfold').onclick = toggleList;
  el.querySelectorAll('.rv-rb').forEach(b => b.onclick = () => pick(+b.dataset.id));
  el.querySelector('.rv-rb.cur')?.scrollIntoView({ block: 'nearest' });
}
function toggleList(){
  if(V.mode !== 'desk') return;
  V.listOff = !V.listOff; uiWrite({ listOff: V.listOff });
  document.querySelector('.rv-body')?.classList.toggle('list-off', folded());
  const t = document.getElementById('rvFoldT');
  if(t){ const lab = V.listOff ? 'إظهار قائمة الكتب' : 'طيّ قائمة الكتب';
         t.setAttribute('aria-pressed', V.listOff); t.setAttribute('aria-label', lab); t.title = lab + ' (B)'; }
  renderList();
  applyCols();
}

/* 🆕 b312 · **وضعُ التركيز** (Z، أو زرُّه): يُخفي شريطَ المنصّة ويطلب ملءَ الشاشة، والمفتاحُ نفسُه يعيدهما —
   كوضع Zen في VS Code. ولا يُحفظ: ملءُ الشاشة لا يُطلب إلا بفعلٍ من المراجع، فلا يُستعاد عند الفتح.
   🔑 ومن خرج من ملء الشاشة بـEsc خرج من التركيز كلِّه، فلا يبقى شريطُ المنصّة مخفيّاً في نافذةٍ عادية.
   ⚠️ والإخفاءُ مشروطٌ بوجود المنضدة (`:has(.rv)` في الأنماط): مَن غادرها من غير بابها لا يفقد شريطَ المنصّة. */
let fsOn = false;
function setFocus(on){
  V.focus = on;
  document.body.classList.toggle('rv-focus', on);
  const de = document.documentElement;
  if(on && !document.fullscreenElement && de.requestFullscreen) de.requestFullscreen().then(() => { V.fsMine = true; }).catch(() => {});
  if(!on && document.fullscreenElement && V.fsMine){ V.fsMine = false; document.exitFullscreen?.().catch(() => {}); }
  document.getElementById('rvFocus')?.setAttribute('aria-pressed', on);
  if(!fsOn){ fsOn = true;
    document.addEventListener('fullscreenchange', () => {
      if(!document.getElementById('rv') || !V) return;
      if(!document.fullscreenElement && V.fsMine){ V.fsMine = false; if(V.focus) setFocus(false); }
      fit(); applyCols();
    }); }
  fit(); applyCols();                                   // الآن لا في الإطار التالي: لوحٌ في تبويبٍ مخفيّ لا إطارَ له
}

/* الارتفاعُ ما بقي من النافذة — والألواحُ تُمرَّر كلٌّ وحده */
function fit(){
  const el = document.getElementById('rv');
  if(!el) return;
  window.scrollTo(0, 0);
  el.style.setProperty('--rv-top', Math.round(el.getBoundingClientRect().top) + 'px');
}

/* 🆕 b311 · الصفرُ العربيّ «٠» نقطةٌ في العين، فإن جاور الفاصلَ «·» قُرئ فاصلاً ثانياً («المعتمد · من ١»).
   فلا يُكتب صفرٌ بجوار «·»: «بلا أسئلة» في وصف الكتاب، ولا عددَ في زرّ تصفيةٍ فارغ، والفاصلةُ في سطر التقدّم. */
const qsN = n => n ? N(n, 'سؤال', 'سؤالان', 'أسئلة', 'سؤالاً') : 'بلا أسئلة';

/* 🆕 b311 · سهما المستوى رسمٌ لا حرف: «‹ ›» محرفان يقلبهما اتّجاهُ النصّ العربيّ، فأشارا كلاهما إلى الداخل.
   والمنصّةُ من اليمين إلى اليسار: السابقُ في اليمين يشير يميناً، والتالي في اليسار يشير يساراً — إلى الخارج. */
const chev = d => `<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const CHEV = { start: chev('M6 3.5 10.5 8 6 12.5'), end: chev('M10 3.5 5.5 8 10 12.5') };

function counts(list){
  const c = { all: list.length, wait: 0, ok: 0, edit: 0, stale: 0 };
  list.forEach(b => c[stOf(b)]++);
  return c;
}

function renderTop(){
  const el = document.getElementById('rvTop');
  if(!el) return;
  const c = counts(inScope());
  const pct = c.all ? Math.round(100 * c.ok / c.all) : 0;
  const where = V.q.trim() ? 'نتائج البحث' : `${levelOf(V.rank)}${V.tier ? ' · ' + V.tier : ''}`;
  el.innerHTML = `
    ${backBar()}
    ${V.mode === 'desk' ? `<button type="button" class="rv-ico" id="rvFoldT" aria-pressed="${!!V.listOff}"
      aria-label="${V.listOff ? 'إظهار قائمة الكتب' : 'طيّ قائمة الكتب'}" title="${V.listOff ? 'إظهار قائمة الكتب' : 'طيّ قائمة الكتب'} (B)">${ICO_LIST}</button>` : ''}
    <h1 class="rv-h1">مراجعة المكتبة</h1>
    ${V.libs.length > 1 ? `<div class="rv-libs" role="group" aria-label="المكتبة">${V.libs.map(l =>
      `<button type="button" data-lib="${l.id}" aria-pressed="${l.id === V.subject}" dir="auto">${esc(l.name)}</button>`).join('')}</div>` : ''}
    <div class="rv-prog" title="${escA(where)}">
      <span class="rv-pbar" aria-hidden="true"><i style="width:${pct}%"></i></span>
      <span><b dir="ltr">${esc(where)}</b>، المعتمد ${AR(c.ok)} من ${AR(c.all)}${
        c.edit ? `، للتعديل ${AR(c.edit)}` : ''}${c.stale ? `، تغيّر ${AR(c.stale)}` : ''}</span>
    </div>
    <label class="rv-search">
      <span class="sr-only">بحث في المكتبة</span>
      <input type="search" id="rvQ" value="${escA(V.q)}" placeholder="عنوان أو رقم أو مستوى" autocomplete="off">
      <span class="rv-k">${kbd('/')}</span>
    </label>
    <button type="button" class="rv-mode" id="rvMode" aria-pressed="${V.mode === 'map'}">${
      V.mode === 'map' ? 'المنضدة' : 'خريطة المكتبة'} ${kbd('M')}</button>
    <button type="button" class="rv-mode" id="rvFocus" aria-pressed="${!!V.focus}"
      title="يُخفي شريطَ المنصّة ويملأ الشاشة، والمفتاحُ نفسُه يعيدهما">تركيز ${kbd('Z')}</button>`;
  wireBack();
  const ft = document.getElementById('rvFoldT');
  if(ft) ft.onclick = toggleList;
  document.getElementById('rvFocus').onclick = () => setFocus(!V.focus);
  el.querySelectorAll('[data-lib]').forEach(b => b.onclick = async () => {
    const id = +b.dataset.lib;
    if(id === V.subject || !await leaveEdit()) return;
    V.subject = id; V.rank = null; V.tier = null; V.id = null; V.q = ''; V.filter = 'all';
    cache.clear(); B = null;
    loadDesk();
  });
  const q = document.getElementById('rvQ');
  q.oninput = () => { V.q = q.value; renderList(); renderTop2(); };
  q.onkeydown = e => {
    if(e.key === 'Escape'){ q.value = ''; V.q = ''; renderList(); renderTop2(); q.blur(); }
    if(e.key === 'Enter'){ const b = scope()[0]; if(b){ q.blur(); goBook(b.id); } }
  };
  document.getElementById('rvMode').onclick = () => toggleMap();
}
/* شريطُ التقدّم وحده — لا يُعاد الرأسُ كلُّه والمؤشّرُ في خانة البحث */
function renderTop2(){
  const el = document.getElementById('rvTop'), q = document.getElementById('rvQ');
  if(!el || !q) return;
  const pos = q.selectionStart;
  renderTop();
  const q2 = document.getElementById('rvQ');
  q2.focus(); try { q2.setSelectionRange(pos, pos); } catch(e){}
}

async function toggleMap(){
  if(!await leaveEdit()) return;
  V.mode = V.mode === 'map' ? 'desk' : 'map';
  render();
  if(V.mode === 'desk'){
    const id = V.id && scope().some(b => b.id === V.id) ? V.id : scope()[0]?.id;
    if(id) pick(id, true);
  }
}

/* ── لوح القائمة ── */
function renderList(){
  const el = document.getElementById('rvList');
  if(!el) return;
  V.foldNow = folded();
  if(V.foldNow){ renderRail(el); return; }
  const all = inScope(), c = counts(all), list = scope(), searching = !!V.q.trim();
  const ranks = [...new Set(D.books.map(b => b.rank))].sort((a, b) => a - b);
  const ri = ranks.indexOf(V.rank), tiers = tiersOf(V.rank);
  const shown = list.slice(0, 300);
  const toPub = all.filter(b => stOf(b) === 'ok' && !b.published);
  const courses = [...new Set(toPub.map(b => b.course))];

  el.innerHTML = `
    ${searching ? `<div class="rv-scope"><span class="rv-found">${N(all.length, 'كتاب واحد', 'كتابان', 'كتب', 'كتاباً')}</span></div>` : `
    <div class="rv-scope">
      <div class="rv-lv" role="group" aria-label="المستوى">
        <button type="button" class="rv-step" data-step="-1" ${ri <= 0 ? 'disabled' : ''} aria-label="المستوى السابق" title="المستوى السابق">${CHEV.start}</button>
        <select id="rvLv" aria-label="المستوى">${ranks.map(r =>
          `<option value="${r}" ${r === V.rank ? 'selected' : ''}>${esc(levelOf(r))}</option>`).join('')}</select>
        <button type="button" class="rv-step" data-step="1" ${ri >= ranks.length - 1 ? 'disabled' : ''} aria-label="المستوى التالي" title="المستوى التالي">${CHEV.end}</button>
      </div>
      ${tiers.length > 1 ? `<select id="rvTier" aria-label="الطبقة">${tiers.map(t =>
        `<option value="${escA(t)}" ${t === V.tier ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>` : ''}
    </div>`}
    <div class="rv-filters" role="group" aria-label="التصفية">${FILTERS.map(([k, t]) =>
      `<button type="button" data-f="${k}" aria-pressed="${V.filter === k}" ${k !== 'all' && !c[k] && V.filter !== k ? 'disabled' : ''}>${t}${c[k] ? ` <span>${AR(c[k])}</span>` : ''}</button>`).join('')}</div>
    <div class="rv-books" role="listbox" aria-label="الكتب">${shown.map(b => `
      <button type="button" class="rv-book${b.id === V.id ? ' cur' : ''}" data-id="${b.id}" role="option" aria-selected="${b.id === V.id}"
        ${b.status === 'needs_edit' && b.note ? `title="${escA(b.note)}"` : ''}>
        <span class="rv-dot s-${stOf(b)}" role="img" aria-label="${ST[stOf(b)]}"></span>
        <span class="rv-bt" dir="auto">${esc(b.title)}</span>
        <span class="rv-bm">${searching ? `<span dir="ltr">${esc(b.level)}${b.tier ? ' · ' + esc(b.tier) : ''}</span> · ` : ''}${
          N(b.words, 'كلمة', 'كلمتان', 'كلمات', 'كلمة')} · ${qsN(b.questions)}${
          b.published ? '' : ' · <span class="rv-draft">مسودة</span>'}</span>
      </button>`).join('') || `<div class="status">${searching ? 'لا كتاب بهذا' : 'لا كتب هنا'}</div>`}
      ${list.length > shown.length ? `<div class="rv-more">${AR(shown.length)} من ${AR(list.length)} — والبحثُ يضيّق</div>` : ''}
    </div>
    ${!searching && toPub.length ? `<div class="rv-pubrow">
      <button type="button" class="rv-pub" id="rvPub">نشر المعتمد · ${AR(toPub.length)}</button></div>` : ''}`;

  el.querySelectorAll('.rv-step').forEach(b => b.onclick = () => setRank(ranks[ri + +b.dataset.step]));
  const lv = document.getElementById('rvLv');
  if(lv) lv.onchange = () => setRank(+lv.value);
  const tr = document.getElementById('rvTier');
  if(tr) tr.onchange = () => setTier(tr.value);
  el.querySelectorAll('[data-f]').forEach(b => b.onclick = () => {
    V.filter = b.dataset.f; renderList();
  });
  el.querySelectorAll('.rv-book').forEach(b => b.onclick = () => goBook(+b.dataset.id));
  const pb = document.getElementById('rvPub');
  if(pb) pb.onclick = () => publish(courses, toPub.length, `${levelOf(V.rank)}${V.tier ? ' · ' + V.tier : ''}`);
  el.querySelector('.rv-book.cur')?.scrollIntoView({ block: 'nearest' });
}

async function setRank(r){
  if(r == null || !await leaveEdit()) return;
  V.rank = r;
  const tiers = tiersOf(r);
  if(!tiers.includes(V.tier)) V.tier = tiers[0] ?? null;
  V.filter = 'all';
  renderTop(); renderList();
  const first = scope()[0]?.id;
  if(first) pick(first, true);
}
async function setTier(t){
  if(!await leaveEdit()) return;
  V.tier = t; V.filter = 'all';
  renderTop(); renderList();
  const first = scope()[0]?.id;
  if(first) pick(first, true);
}

/* ══════════ الكتاب ══════════ */
async function goBook(id){
  if(id === V.id || !await leaveEdit()) return;
  pick(id);
}

async function pick(id, quiet){
  V.id = id; V.sel = null; V.open = new Set(); V.pick = {}; V.edit = null; V.noting = false;
  renderList();
  const my = ++seq;
  let bk = cache.get(id);
  if(!bk){
    if(!quiet || !B){ paintWait(); }
    const { data, error } = await api.libraryDeskBook(id);
    if(my !== seq) return;
    if(error || !data?.ok){
      const t = document.getElementById('rvText');
      if(t) t.innerHTML = errBox(error || { message: data?.error || 'تعذّر فتح الكتاب' }, 'فتح الكتاب');
      document.getElementById('rvQs').innerHTML = '';
      return;
    }
    bk = data; cache.set(id, bk);
  }
  B = bk;
  syncRow();
  V.sel = firstQ()?.id ?? null;
  renderText(); renderQs(); renderTop2b();
  prefetch(id);
}
/* الرأسُ يتبع حالَ الكتاب، والمؤشّرُ ليس في البحث هنا */
function renderTop2b(){
  const q = document.getElementById('rvQ');
  if(q && document.activeElement === q) renderTop2(); else renderTop();
}

function paintWait(){
  const t = document.getElementById('rvText'), q = document.getElementById('rvQs');
  if(t) t.innerHTML = '<div class="status">جار فتح الكتاب…</div>';
  if(q) q.innerHTML = '';
}

/* الكتابُ التالي في القائمة يُجلب في الخلفيّة — ٤٥ ملّيثانيةً تُوفَّر عند «اعتماد والتالي» */
function prefetch(id){
  const nx = neighbour(id, 1);
  if(!nx || cache.has(nx)) return;
  api.libraryDeskBook(nx).then(({ data }) => { if(data?.ok && !cache.has(nx)) cache.set(nx, data); });
}

function neighbour(id, step){
  const list = scope(), i = list.findIndex(b => b.id === id);
  if(i < 0) return list[0]?.id ?? null;
  return list[i + step]?.id ?? null;
}

/* صفُّ القائمة من الكتاب المفتوح — والحالُ من القاعدة، لا ممّا ظننّا */
function syncRow(){
  const b = byId(B.id);
  if(!b) return;
  const r = B.review;
  b.status = r?.status ?? null; b.note = r?.note ?? null; b.at = r?.at ?? null;
  b.stale = r ? !!r.stale : null;
  b.title = B.title; b.published = !!B.published;
  b.words = (B.texts || []).reduce((n, t) => n + words(t.body), 0);
  b.questions = allQs().length;
}

const allQs = () => (B?.quizzes || []).flatMap(z => (z.questions || []).map(q => ({ ...q, _quiz: z.id })));
const firstQ = () => allQs()[0] || null;
const findQ = id => allQs().find(q => q.id === id);

/* ── لوح النص ── */
function renderText(){
  const el = document.getElementById('rvText');
  if(!el || !B) return;
  const b = byId(B.id) || {};
  const hist = (B.texts || []).reduce((n, t) => n + (t.history?.length || 0), 0);
  const sel = findQ(V.sel);
  const quotes = sel ? quotesOf(sel.explanation) : [];
  const diverge = (B.quizzes || []).some(z => (z.passages || []).some(p =>
                    p.body && p.body.trim() && !(B.texts || []).some(t => norm(t.body) === norm(p.body))));
  const editingTitle = V.edit?.type === 'title';

  el.innerHTML = `
    <div class="rv-thead">
      ${editingTitle ? `
      <div class="rv-titled">
        <input id="rvTitle" value="${escA(B.title)}" dir="auto" aria-label="عنوان الكتاب">
        <button type="button" class="rv-btn primary" id="rvTitleOk">حفظ</button>
        <button type="button" class="rv-btn" id="rvTitleNo">تراجع</button>
      </div>` : `
      <div class="rv-trow">
        <h2 class="rv-title" title="${escA(B.title)}"><span class="rv-tt" dir="auto">${esc(B.title)}</span>
          <button type="button" class="rv-pen" id="rvRename" aria-label="تعديل العنوان" title="تعديل العنوان">✎</button></h2>
        ${hist ? `<button type="button" class="rv-link" id="rvHist">السجلّ · ${AR(hist)}</button>` : ''}
        <button type="button" class="rv-link danger" id="rvDel">حذف الكتاب</button>
      </div>`}
      <div class="rv-meta">${/* 🆕 b312 · سطرٌ هادئٌ واحد بدل خمس بطاقاتٍ تلتفّ صفّين (كرأس المسألة في GitHub)،
          والتنبيهُ وحده بطاقةٌ في آخره لا يُقصّ */''}
        <span class="rv-mt"><span dir="ltr">#${B.id}</span> · <span dir="ltr">${esc(B.level || b.level || '')}${B.tier ? ' · ' + esc(B.tier) : ''}</span>
          · ${N(b.words, 'كلمة', 'كلمتان', 'كلمات', 'كلمة')} · ${qsN(b.questions)} · ${B.published ? 'منشور' : 'مسودة'}${
          B.cards ? ' · ' + N(B.cards, 'بطاقة', 'بطاقتان', 'بطاقات', 'بطاقة') : ''}</span>
        ${diverge ? `<span class="chip warn" title="الطالب يقرأ نصّ الكتاب، وفي الاختبار نسخةٌ أخرى منه">نصّ الاختبار يختلف</span>` : ''}
      </div>
    </div>
    ${(B.texts || []).map(t => textHtml(t, quotes)).join('') || '<div class="status">لا نصّ لهذا الكتاب</div>'}`;

  const rn = document.getElementById('rvRename');
  if(rn) rn.onclick = () => openEdit({ type: 'title' });
  if(editingTitle) wireTitle();
  el.querySelectorAll('.rv-pe').forEach(b => b.onclick = e => {
    e.stopPropagation();
    openEdit({ type: 'p', t: +b.dataset.t, i: +b.dataset.i });
  });
  el.querySelectorAll('.rv-p').forEach(p => p.ondblclick = () =>
    openEdit({ type: 'p', t: +p.dataset.t, i: +p.dataset.i }));
  if(V.edit?.type === 'p') wirePara();
  const h = document.getElementById('rvHist');
  if(h) h.onclick = () => history();
  const dl = document.getElementById('rvDel');
  if(dl) dl.onclick = () => removeBook();
  if(V.edit?.type !== 'p') el.querySelector('mark.rv-ev')?.scrollIntoView({ block: 'nearest' });   // والفقرةُ المحرَّرة أولى بالنظر من الدليل
}

const norm = s => String(s || '').replace(/\s+/g, ' ').trim();

/* 🔑 الفقرةُ بفواصلها: `split` بقوسٍ يُبقي الفاصلَ في المصفوفة، فيُعاد النصُّ كما كان
   حرفاً بحرف إلا الفقرةَ المعدَّلة — سطرٌ فارغٌ زائدٌ أو ناقص لا يتسلّل. والفاصلُ
   نفسُه فاصلُ `textBlocks` في book.js، فالفقرةُ هنا فقرةُ القارئ هناك. */
const SPLIT = /(\n[ \t]*\n+)/;
const partsOf = body => String(body || '').split(SPLIT);

function textHtml(t, quotes){
  const dir = dirOf(t.body), parts = partsOf(t.body);
  const ed = V.edit?.type === 'p' && V.edit.t === t.id ? V.edit.i : -1;
  let n = 0;
  const paras = parts.map((raw, i) => {
    if(i % 2) return '';
    if(!raw.trim() && i !== ed) return '';
    n++;
    if(i === ed) return `
      <div class="rv-pedit">
        <textarea id="rvPara" dir="${dir}" rows="${Math.min(14, Math.max(3, Math.ceil(raw.length / 70)))}">${esc(raw)}</textarea>
        <div class="rv-row">
          <button type="button" class="rv-btn primary" id="rvParaOk">حفظ ${kbd('Ctrl+Enter')}</button>
          <button type="button" class="rv-btn" id="rvParaNo">تراجع ${kbd('Esc')}</button>
          <span class="rv-hint">فقرةٌ فارغة تُحذف</span>
        </div>
      </div>`;
    return `<p class="rv-p" data-t="${t.id}" data-i="${i}"><span class="rv-pn" aria-hidden="true">${AR(n)}</span>${
      marked(raw, quotes)}<button type="button" class="rv-pe" data-t="${t.id}" data-i="${i}" aria-label="تعديل الفقرة ${AR(n)}">✎</button></p>`;
  }).join('');
  const multi = (B.texts || []).length > 1;
  return `<article class="rv-doc" dir="${dir}" lang="${dir === 'rtl' ? 'ar' : 'en'}">
    ${multi && t.title ? `<h3 class="rv-dt" dir="auto">${esc(t.title)}</h3>` : ''}${paras}</article>`;
}

/* ── الدليل: ما بين «» في الشرح يُعلَّم في النص ──
   الشروحُ تقتبس جملةَ الدليل بحرفها، وقد تُقصّ بـ«…» — فالمقصوصُ بادئتُه. */
function quotesOf(exp){
  const out = [];
  for(const m of String(exp || '').matchAll(/«([^»]{6,})»/g))
    for(const part of m[1].split(/…|\.\.\./)){                        // «Ten … pens in this box» قطعتان، و«… has a hat» واحدة
      const s = part.replace(/[\s.,!?؟،:;]+$/, '').trim();             // «Now we can start.» والنصّ «Now we can start,»
      if(s.length >= 6) out.push(s);
    }
  return out;
}
/* 🔑 والمطابقةُ بلا حركات: الشرحُ العربيّ يقتبس الجملةَ بتشكيلٍ غيرِ تشكيل النصّ («اْللَّهُ» · «آدََمَ»)،
   والعلاماتُ المستقيمة والمعقوفة سواء. `fold` تُسقطها وتحفظ موضعَ كلّ حرفٍ باقٍ في الأصل،
   فيُعلَّم الأصلُ بحركاته. وما لم يُطابق بعدها لا يُعلَّم — والفراغُ هنا خبر: الشرحُ يقتبس نصّاً غيرَ هذا. */
const MARKS = /[ؐ-ًؚ-ٰٟۖ-ۭـ]/;
function fold(s){
  let out = ''; const at = [];
  for(let i = 0; i < s.length; i++){
    const c = s[i];
    if(MARKS.test(c)) continue;
    if(/\s/.test(c)){ if(out.endsWith(' ')) continue; out += ' '; at.push(i); continue; }   // والاقتباسُ يعبر الفقرة بمسافة
    out += c === '“' || c === '”' ? '"' : c === '‘' || c === '’' ? "'" : c;
    at.push(i);
  }
  return { s: out, at };
}
/* اقتباسُ الشرح الذي لا يوجد في نصّ الكتاب كلّه: تنبيهٌ للمراجع لا حكم — فقد يكون نفياً مقصوداً («لا تأتي «I got his leg»»)،
   وقد يكون الشرحُ كُتب على نسخةٍ أخرى من النصّ. وقِيس ١٥ ديسمبر: الإنجليزيّةُ والعربيّةُ في STATE (b309). */
function strayQuotes(q){
  const Q = quotesOf(q.explanation);
  if(!Q.length) return 0;
  const all = (B.texts || []).map(t => fold(t.body || '').s).join('\n');
  return Q.filter(x => { const f = fold(x).s; return f.length >= 6 && !all.includes(f); }).length;
}
function marked(raw, quotes){
  const R = [], F = fold(raw);
  for(const q0 of quotes){
    const q = fold(q0).s;
    if(q.length < 6) continue;
    let from = 0, i;
    while((i = F.s.indexOf(q, from)) >= 0){
      let e = F.at[i + q.length - 1] + 1;
      while(e < raw.length && MARKS.test(raw[e])) e++;      // وحركاتُ الحرف الأخير معه
      R.push([F.at[i], e]);
      from = i + q.length;
    }
  }
  if(!R.length) return esc(raw);
  R.sort((a, b) => a[0] - b[0]);
  const M = [R[0]];
  for(const r of R.slice(1)){ const l = M[M.length - 1]; if(r[0] <= l[1]) l[1] = Math.max(l[1], r[1]); else M.push(r); }
  let out = '', i = 0;
  for(const [a, b] of M){ out += esc(raw.slice(i, a)) + `<mark class="rv-ev">${esc(raw.slice(a, b))}</mark>`; i = b; }
  return out + esc(raw.slice(i));
}

/* ── لوح الأسئلة ── */
function renderQs(){
  const el = document.getElementById('rvQs');
  if(!el || !B) return;
  const qs = allQs();
  el.innerHTML = `
    <div class="rv-qhead">
      <h2>الأسئلة${qs.length ? ` <span class="rv-n">${AR(qs.length)}</span>` : ''}</h2>
      <button type="button" class="rv-blind" id="rvBlind" aria-pressed="${V.blind}"
        title="تُخفى المفاتيح، ويُجاب عن السؤال قبل رؤية مفتاحه">تجربة الحلّ ${kbd('T')}</button>
    </div>
    <ol class="rv-qlist">${qs.map((q, i) => qHtml(q, i)).join('') || '<li class="status">لا أسئلة</li>'}</ol>
    <div class="rv-act" id="rvAct"></div>`;
  document.getElementById('rvBlind').onclick = () => { V.blind = !V.blind; V.open = new Set(); V.pick = {}; renderQs(); };
  el.querySelectorAll('.rv-q').forEach(c => c.onclick = e => {
    if(e.target.closest('button,input,select,textarea,a')) return;
    const id = +c.dataset.q;
    if(V.sel === id) return;
    V.sel = id;
    el.querySelectorAll('.rv-q').forEach(x => x.classList.toggle('sel', +x.dataset.q === id));
    renderText();
  });
  el.querySelectorAll('[data-qe]').forEach(b => b.onclick = () => openEdit({ type: 'q', id: +b.dataset.qe }));
  el.querySelectorAll('[data-try]').forEach(b => b.onclick = () => {
    const q = +b.dataset.q;
    V.pick[q] = b.dataset.try; V.open.add(q); V.sel = q;
    renderQs(); renderText();
  });
  if(V.edit?.type === 'q') wireQ();
  renderAct();
}

function dxChip(code){
  if(!code) return '';
  const d = D.dxm.get(code);
  return `<span class="rv-dx" title="${escA(d?.family || '')}"><b dir="ltr">${esc(code)}</b>${d ? ' · ' + esc(d.name) : ''}</span>`;
}

function qHtml(q, i){
  if(V.edit?.type === 'q' && V.edit.id === q.id) return qForm(q, i);
  const o = D.obj.get(q.objective_id);
  const hide = V.blind && !V.open.has(q.id);
  return `<li class="rv-q${q.id === V.sel ? ' sel' : ''}${hide ? ' blind' : ''}" data-q="${q.id}">
    <div class="rv-qtop">
      <span class="rv-qn">${AR(i + 1)}</span>
      ${o ? `<span class="rv-obj" dir="ltr" title="${escA(o.name)}">${esc(o.code)}</span>
             <span class="rv-objn" dir="auto">${esc(o.name)}</span>` : '<span class="chip warn">بلا هدف</span>'}
      ${q.kind !== 'mcq' ? `<span class="chip">${esc(KIND[q.kind] || q.kind)}</span>` : ''}
      ${strayQuotes(q) ? `<span class="chip warn" title="في الشرح اقتباسٌ لا يوجد في نصّ الكتاب: قد يكون نفياً مقصوداً، أو كُتب الشرح على نسخةٍ أخرى من النص">اقتباس ليس في النص</span>` : ''}
      ${q.answered ? `<span class="chip" title="أجاب عنه طلاب">${N(q.answered, 'إجابة', 'إجابتان', 'إجابات', 'إجابة')}</span>` : ''}
      <button type="button" class="rv-pen" data-qe="${q.id}" aria-label="تعديل السؤال ${AR(i + 1)}" title="تعديل السؤال">✎</button>
    </div>
    <div class="rv-stem" dir="auto">${esc(q.body)}</div>
    ${optsHtml(q, hide)}
    ${hide ? '' : q.explanation ? `<div class="rv-exp" dir="auto">${esc(q.explanation)}</div>` : '<div class="rv-exp none">بلا شرح</div>'}
  </li>`;
}

/* المفتاحُ بحسب النمط — والصحيحُ وحده يلبس `ok`: هو حكمٌ على إجابة */
function optsHtml(q, hide){
  const O = q.options || [];
  const picked = V.pick[q.id];
  const tryBtn = (o, body) => hide
    ? `<button type="button" class="rv-o try" data-try="${escA(String(o.id))}" data-q="${q.id}"><span dir="auto">${body}</span></button>`
    : null;
  const res = o => picked == null ? '' : String(o.id) === picked ? (o.correct ? ' picked-ok' : ' picked-no') : '';

  if(q.kind === 'ordering'){
    return `<ol class="rv-opts ord">${O.map((o, i) =>
      `<li class="rv-o"><span class="rv-mark">${hide ? '·' : AR(i + 1)}</span><span dir="auto">${esc(o.body)}</span></li>`).join('')}</ol>
      ${hide ? '<div class="rv-note">الترتيبُ الصحيح يظهر بإيقاف «تجربة الحلّ»</div>' : ''}`;
  }
  if(q.kind === 'matching'){
    const bank = new Map((q.bank || []).map(x => [String(x.k), x.t]));
    const pairs = q.accept?.pairs || {};
    return `<ul class="rv-opts match">${O.map(o =>
      `<li class="rv-o"><span dir="auto" class="rv-mk">${esc(o.body)}</span><span class="rv-arrow">←</span><span dir="auto">${
        hide ? '…' : esc(bank.get(String(pairs[o.k])) ?? '—')}</span></li>`).join('')}</ul>`;
  }
  if(q.kind === 'judge'){
    const map = q.accept?.map || {};
    const J = O.filter(o => /^J/.test(o.k || ''));
    return `<ul class="rv-opts">${J.map(o => {
      const ok = !!map[o.k];
      if(hide) return `<li>${tryBtn({ ...o, id: o.k }, esc(o.body))}</li>`;
      const pk = picked == null ? '' : picked === o.k ? (ok ? ' picked-ok' : ' picked-no') : '';
      return `<li class="rv-o${ok ? ' ok' : ''}${pk}"><span class="rv-mark">${ok ? '✔' : ''}</span><span dir="auto">${esc(o.body)}</span>${
        ok ? `<span class="rv-ev-n">دليله ${N(map[o.k].length, 'جملة', 'جملتان', 'جمل', 'جملة')}</span>` : dxChip(o.dx)}</li>`;
    }).join('')}</ul>`;
  }
  /* mcq · msq · sentence وما سواها: الصحيحُ ✔ والمشتّتُ بتشخيصه */
  return `<ul class="rv-opts">${O.map(o => {
    if(hide) return `<li>${tryBtn(o, esc(o.body || o.label || ''))}</li>`;
    return `<li class="rv-o${o.correct ? ' ok' : ''}${res(o)}"><span class="rv-mark">${o.correct ? '✔' : ''}</span><span dir="auto">${
      esc(o.body || o.label || '')}</span>${o.correct ? '' : dxChip(o.dx)}</li>`;
  }).join('')}</ul>`;
}

/* ── شريط الحكم ── */
function renderAct(){
  const el = document.getElementById('rvAct');
  if(!el || !B) return;
  const b = byId(B.id) || {}, st = stOf(b), r = B.review;
  if(V.noting){
    el.innerHTML = `
      <textarea id="rvNote" rows="2" dir="auto" aria-label="ما الذي يحتاج إلى تعديل؟" placeholder="ما الذي يحتاج إلى تعديل؟">${esc(st === 'edit' ? b.note || '' : '')}</textarea>
      <div class="rv-row">
        <button type="button" class="rv-btn warn" id="rvNoteOk">حفظ الملاحظة والتالي ${kbd('Ctrl+Enter')}</button>
        <button type="button" class="rv-btn" id="rvNoteNo">تراجع ${kbd('Esc')}</button>
      </div>`;
    const t = document.getElementById('rvNote');
    t.focus();
    t.onkeydown = e => {
      if(e.key === 'Enter' && (e.ctrlKey || e.metaKey)){ e.preventDefault(); saveNote(); }
      if(e.key === 'Escape'){ e.preventDefault(); e.stopPropagation(); V.noting = false; renderAct(); }
    };
    document.getElementById('rvNoteOk').onclick = saveNote;
    document.getElementById('rvNoteNo').onclick = () => { V.noting = false; renderAct(); };
    return;
  }
  const line = st === 'ok'    ? `معتمد · ${esc(when(r?.at))}${r?.by ? ' · ' + esc(r.by) : ''}`
             : st === 'stale' ? `اعتُمد ثمّ تغيّر، فيُراجع كما هو الآن`
             : st === 'edit'  ? `للتعديل: <span dir="auto">${esc(b.note || '')}</span>`
             :                  'لم يُراجَع بعد';
  el.innerHTML = `
    <div class="rv-state s-${st}"><span class="rv-dot s-${st}" aria-hidden="true"></span><span>${line}</span>
      ${b.status ? `<button type="button" class="rv-link" id="rvClear">مسح المراجعة</button>` : ''}</div>
    <div class="rv-row">
      <button type="button" class="rv-btn primary" id="rvOk">اعتماد والتالي ${kbd('A')}</button>
      <button type="button" class="rv-btn" id="rvEdit">للتعديل ${kbd('F')}</button>
      <button type="button" class="rv-btn" id="rvNext">التالي ${kbd('J')}</button>
    </div>`;
  document.getElementById('rvOk').onclick = approve;
  document.getElementById('rvEdit').onclick = () => noteBox();
  document.getElementById('rvNext').onclick = () => step(1);
  const c = document.getElementById('rvClear');
  if(c) c.onclick = clearReview;
}

/* ══════════ الحكم ══════════ */
async function review(status, note){
  const { data, error } = await api.libraryReviewSet(B.id, status, note ?? null, B.print);
  if(error){ toast(error.message); return false; }
  if(!data?.ok){
    toast(data?.error || 'تعذّر الحفظ');
    if(data?.stale){ cache.delete(B.id); const id = B.id; V.id = null; await pick(id); }
    return false;
  }
  B.review = status ? { status, note: note ?? null, at: new Date().toISOString(),
                        by: S.prof?.full_name || null, stale: false } : null;
  if(data.print) B.print = data.print;
  cache.set(B.id, B);
  syncRow();
  return true;
}

async function approve(){
  if(!B || V.edit){ if(V.edit) toast('التعديل المفتوح لم يُحفظ'); return; }
  const nx = neighbour(B.id, 1);
  if(!await review('approved')) return;
  toast('اعتُمد الكتاب');
  advance(nx);
}

function noteBox(){
  if(!B) return;
  if(V.edit){ toast('التعديل المفتوح لم يُحفظ'); return; }
  V.noting = true; renderAct();
}

async function saveNote(){
  const t = document.getElementById('rvNote'), note = t?.value.trim();
  if(!note){ toast('الملاحظة فارغة'); t?.focus(); return; }
  const nx = neighbour(B.id, 1);
  if(!await review('needs_edit', note)) return;
  V.noting = false;
  toast('حُفظت الملاحظة');
  advance(nx);
}

async function clearReview(){
  if(!await review(null)) return;
  toast('مُسحت المراجعة');
  renderList(); renderTop(); renderAct();
}

/* بعد الحكم: إلى التالي إن وُجد، وإلا بقي الكتابُ وتحدّثت القائمة */
function advance(nx){
  renderTop2b();
  if(nx && byId(nx)) pick(nx);
  else { renderList(); renderAct(); toast('آخرُ كتابٍ في القائمة'); }
}

async function step(dir){
  if(!B || !await leaveEdit()) return;
  const nx = neighbour(B.id, dir);
  if(nx) pick(nx); else toast(dir > 0 ? 'آخرُ كتابٍ في القائمة' : 'أوّلُ كتابٍ في القائمة');
}

/* ══════════ التعديل ══════════ */
async function openEdit(e){
  if(V.edit && !await leaveEdit()) return;
  V.edit = e; V.noting = false;
  if(e.type === 'q'){ V.sel = e.id; renderQs(); renderText(); }
  else renderText();
}

/* التعديلُ المفتوح يُسأل عنه قبل أن يُترك — نعم تُغلقه بلا حفظ */
async function leaveEdit(){
  if(!V?.edit) return true;
  if(dirty()){
    const ok = await ask({ title: 'تعديلٌ لم يُحفظ', lines: ['يُترك ويضيع ما كُتب فيه؟'],
                           ok: 'ترك التعديل', cancel: 'رجوع إليه' });
    if(!ok) return false;
  }
  const t = V.edit.type;
  V.edit = null;
  if(t === 'q') renderQs(); else renderText();
  return true;
}

function dirty(){
  const e = V.edit;
  if(!e) return false;
  if(e.type === 'title') return (document.getElementById('rvTitle')?.value ?? B.title) !== B.title;
  if(e.type === 'p'){
    const t = (B.texts || []).find(x => x.id === e.t), raw = partsOf(t?.body)[e.i] ?? '';
    return (document.getElementById('rvPara')?.value ?? raw) !== raw;
  }
  if(e.type === 'q') return !!document.getElementById('rvQf')?.dataset.dirty;
  return false;
}

/* ── العنوان ── */
function wireTitle(){
  const i = document.getElementById('rvTitle');
  i.focus(); i.select();
  const done = async () => {
    const v = i.value.trim();
    if(!v){ toast('العنوان فارغ'); return; }
    if(v === B.title){ V.edit = null; renderText(); return; }
    stillApproved();
    const { data, error } = await api.libraryRenameBook(B.id, v);
    if(error){ toast(error.message); return; }
    if(!data?.ok){ toast(data?.error || 'تعذّر الحفظ'); return; }
    V.edit = null;
    toast('حُفظ العنوان');
    await reload();
  };
  i.onkeydown = e => {
    if(e.key === 'Enter'){ e.preventDefault(); done(); }
    if(e.key === 'Escape'){ e.preventDefault(); e.stopPropagation(); V.edit = null; renderText(); }
  };
  document.getElementById('rvTitleOk').onclick = done;
  document.getElementById('rvTitleNo').onclick = () => { V.edit = null; renderText(); };
}

/* ما يُقال بعد تعديلٍ على كتابٍ معتمد — والسقوطُ تقوله القاعدة بعد إعادة الجلب */
let wasOk = false;
function stillApproved(){ wasOk = stOf(byId(B.id) || {}) === 'ok'; }

async function reload(){
  const id = B.id;
  cache.delete(id);
  const { data, error } = await api.libraryDeskBook(id);
  if(error || !data?.ok){ toast(error?.message || data?.error || 'تعذّر التحديث'); return; }
  if(V.id !== id) return;
  B = data; cache.set(id, B);
  syncRow();
  if(V.sel && !findQ(V.sel)) V.sel = firstQ()?.id ?? null;
  renderText(); renderQs(); renderList(); renderTop2b();
  if(wasOk && stOf(byId(id) || {}) === 'stale') toast('حُفظ — وسقط الاعتماد، فيُراجع الكتاب من جديد');
  wasOk = false;
}

/* ── الفقرة ── */
function wirePara(){
  const ta = document.getElementById('rvPara');
  if(!ta) return;
  ta.focus({ preventScroll: true });
  ta.closest('.rv-pedit')?.scrollIntoView({ block: 'center' });   // لا تحت الرأس اللاصق — فالتركيزُ وحده يُظهر طرفَه الأسفل
  const save = async () => {
    const t = (B.texts || []).find(x => x.id === V.edit.t);
    if(!t) return;
    const parts = partsOf(t.body), i = V.edit.i, v = ta.value.replace(/\s+$/, '');
    if(v === parts[i]){ V.edit = null; renderText(); return; }
    if(v.trim()) parts[i] = v;
    else {                                     // فقرةٌ فارغة تُحذف بفاصلها
      parts.splice(i, 1);
      if(i < parts.length) parts.splice(i, 1); else if(i > 0) parts.splice(i - 1, 1);
    }
    const body = parts.join('');
    if(!body.trim()){ toast('لا يُحفظ نصٌّ فارغ'); return; }
    stillApproved();
    const { data, error } = await api.librarySaveText(t.id, body);
    if(error){ toast(error.message); return; }
    if(!data?.ok){ toast(data?.error || 'تعذّر الحفظ'); return; }
    V.edit = null;
    toast(data.changed === false ? 'لم يتغيّر شيء' : 'حُفظ النص');
    await reload();
  };
  ta.onkeydown = e => {
    if(e.key === 'Enter' && (e.ctrlKey || e.metaKey)){ e.preventDefault(); save(); }
    if(e.key === 'Escape'){ e.preventDefault(); e.stopPropagation(); leaveEdit(); }
  };
  document.getElementById('rvParaOk').onclick = save;
  document.getElementById('rvParaNo').onclick = () => leaveEdit();
}

/* ── السؤال ──
   النصُّ والبنودُ والصحيحُ والتشخيصُ والهدفُ والشرح — وما سواها (إضافةُ بندٍ أو حذفُه
   أو ترتيبُه، ومفاتيحُ الحكم ودليلُه) يمرّ كما جاء، فلا يُفقد ما لا يُرى هنا. */
function dxSelect(name, cur){
  const fam = new Map();
  (D.dx || []).forEach(d => { if(!fam.has(d.family)) fam.set(d.family, []); fam.get(d.family).push(d); });
  return `<select name="${name}" aria-label="التشخيص"><option value="">بلا تشخيص</option>${[...fam].map(([f, L]) =>
    `<optgroup label="${escA(f)}">${L.map(d => `<option value="${d.code}" ${d.code === cur ? 'selected' : ''}>${esc(d.code)} · ${esc(d.name)}</option>`).join('')}</optgroup>`).join('')}</select>`;
}

function qForm(q, i){
  const locked = q.answered > 0;
  const O = q.options || [];
  const bank = new Map((q.bank || []).map(x => [String(x.k), x.t]));
  const pairs = q.accept?.pairs || {};
  const one = q.kind === 'mcq', many = q.kind === 'msq' || q.kind === 'sentence';
  const row = (o, j) => {
    if(q.kind === 'judge' && !/^J/.test(o.k || '')) return '';
    const judgeOk = q.kind === 'judge' && !!q.accept?.map?.[o.k];
    return `<div class="rv-fo" data-j="${j}">
      ${one ? `<input type="radio" name="rvC" value="${j}" ${o.correct ? 'checked' : ''} aria-label="الصحيح">`
       : many ? `<input type="checkbox" name="rvC${j}" ${o.correct ? 'checked' : ''} aria-label="صحيح">`
       : q.kind === 'ordering' ? `<span class="rv-mark">${AR(j + 1)}</span>`
       : q.kind === 'judge' ? `<span class="rv-mark">${judgeOk ? '✔' : ''}</span>` : '<span class="rv-mark"></span>'}
      <textarea name="ob${j}" rows="1" dir="auto" aria-label="البند ${AR(j + 1)}">${esc(o.body || '')}</textarea>
      ${q.kind === 'matching' ? `<div class="rv-bk"><span class="rv-arrow">←</span><input name="bk${j}" dir="auto" value="${escA(bank.get(String(pairs[o.k])) ?? '')}" aria-label="مقابله"></div>` : ''}
      ${one || (q.kind === 'judge' && !judgeOk) ? dxSelect('dx' + j, o.dx) : ''}
    </div>`;
  };
  return `<li class="rv-q editing" data-q="${q.id}">
    <form id="rvQf" class="rv-qf" data-q="${q.id}">
      <div class="rv-qtop"><span class="rv-qn">${AR(i + 1)}</span><b>تعديل السؤال</b>
        ${q.kind !== 'mcq' ? `<span class="chip">${esc(KIND[q.kind] || q.kind)}</span>` : ''}</div>
      ${locked ? `<div class="rv-lock">أجاب عنه ${N(q.answered, 'طالب', 'طالبان', 'طلاب', 'طالباً')}، فلا يُعدَّل هو بل إصدارٌ جديد منه:
        يتقاعد الحاليّ وتبقى إجاباته، وتحلّ محلّه نسخةٌ قابلة للتعديل.
        <div class="rv-row"><button type="button" class="rv-btn primary" id="rvQv">إصدار جديد</button>
        <button type="button" class="rv-btn" id="rvQno">تراجع</button></div></div>` : `
      <label class="rv-fl">نصّ السؤال<textarea name="body" rows="2" dir="auto">${esc(q.body || '')}</textarea></label>
      <div class="rv-fl">البنود${one ? ' — والدائرةُ للصحيح' : many ? ' — والمربّعُ للصحيح' : ''}</div>
      <div class="rv-fos">${O.map(row).join('')}</div>
      <label class="rv-fl">الهدف<select name="obj" dir="${D.subject?.lang === 'ar' ? 'rtl' : 'ltr'}">
        <option value="">بلا هدف</option>
        ${(D.objectives || []).map(o => `<option value="${o.id}" ${o.id === q.objective_id ? 'selected' : ''}>${esc(o.code)} — ${esc(o.name)}</option>`).join('')}
      </select></label>
      <label class="rv-fl">الشرح<textarea name="exp" rows="3" dir="auto">${esc(q.explanation || '')}</textarea></label>
      <div class="rv-note">إضافةُ البنود وحذفُها${q.kind === 'judge' ? ' ومفاتيحُ الحكم ودليله' : q.kind === 'ordering' ? ' وترتيبُها' : q.kind === 'matching' ? ' والمطابقة' : ''} من محرّر الاختبار.</div>
      <div class="rv-row">
        <button type="submit" class="rv-btn primary">حفظ السؤال ${kbd('Ctrl+Enter')}</button>
        <button type="button" class="rv-btn" id="rvQno">تراجع ${kbd('Esc')}</button>
      </div>`}
    </form>
  </li>`;
}

function wireQ(){
  const f = document.getElementById('rvQf');
  if(!f) return;
  const q = findQ(+f.dataset.q);
  if(!q){ V.edit = null; return; }
  f.scrollIntoView({ block: 'nearest' });
  f.oninput = f.onchange = () => { f.dataset.dirty = '1'; };
  const no = document.getElementById('rvQno');
  if(no) no.onclick = () => leaveEdit();
  f.onkeydown = e => {
    if(e.key === 'Enter' && (e.ctrlKey || e.metaKey)){ e.preventDefault(); f.requestSubmit(); }
    if(e.key === 'Escape'){ e.preventDefault(); e.stopPropagation(); leaveEdit(); }
  };
  const nv = document.getElementById('rvQv');
  if(nv){ nv.onclick = () => newVersion(q); return; }
  f.querySelector('[name=body]')?.focus();
  f.onsubmit = async e => {
    e.preventDefault();
    const fd = new FormData(f);
    const body = String(fd.get('body') || '').trim();
    if(!body){ toast('نصّ السؤال فارغ'); return; }
    const one = q.kind === 'mcq', many = q.kind === 'msq' || q.kind === 'sentence';
    const cv = fd.get('rvC'), cIdx = one && cv != null ? +cv : -1;
    const options = (q.options || []).map((o, j) => {
      const has = f.querySelector(`[data-j="${j}"]`);
      const ob = has ? String(fd.get('ob' + j) ?? o.body ?? '') : o.body;
      const correct = one ? j === cIdx : many ? !!fd.get('rvC' + j) : !!o.correct;
      let dx = fd.has('dx' + j) ? (String(fd.get('dx' + j)) || null) : o.dx;
      if(correct) dx = null;                          // الصحيحُ لا تشخيصَ له
      return { k: o.k, label: o.label, body: ob, correct, dx };
    });
    if(one && !options.some(o => o.correct)){ toast('لا خيار صحيح'); return; }
    if(options.some((o, j) => f.querySelector(`[data-j="${j}"]`) && !String(o.body || '').trim())){ toast('في البنود بندٌ فارغ'); return; }
    let bank = q.bank;
    if(q.kind === 'matching' && Array.isArray(q.bank)){
      const pairs = q.accept?.pairs || {};
      const nt = new Map();
      (q.options || []).forEach((o, j) => { if(fd.has('bk' + j)) nt.set(String(pairs[o.k]), String(fd.get('bk' + j))); });
      bank = q.bank.map(x => nt.has(String(x.k)) ? { ...x, t: nt.get(String(x.k)) } : x);
    }
    const obj = fd.get('obj');
    stillApproved();
    const { data, error } = await api.saveQuestion({
      id: q.id, quiz: q._quiz, kind: q.kind, body, position: q.position, options,
      explanation: String(fd.get('exp') || '').trim() || null, model: q.model,
      passage: q.passage_id, objective: obj ? +obj : null, section: q.section,
      points: q.points, lang: q.lang, difficulty: q.difficulty,
      image: q.image, video: q.video, audio: q.audio,
      accept: KEYED.has(q.kind) ? q.accept : null,
      wrong:  KEYED.has(q.kind) ? q.wrong  : null,
      bank:   KEYED.has(q.kind) ? bank     : null });
    if(error){ toast(error.message); return; }
    if(!data?.ok){ toast(data?.error || 'تعذّر الحفظ'); return; }
    V.edit = null;
    toast('حُفظ السؤال');
    await reload();
  };
}

async function newVersion(q){
  const { data, error } = await api.retireQuestion(q.id);
  if(error){ toast(error.message); return; }
  if(!data?.ok){ toast(data?.error || 'تعذّر الإصدار'); return; }
  toast(`أُنشئ الإصدار، ${N(data.answers_kept, 'إجابة محفوظة', 'إجابتان محفوظتان', 'إجابات محفوظة', 'إجابة محفوظة')}`);
  stillApproved();
  V.edit = null;
  await reload();
  if(data.id && findQ(data.id)){ V.edit = { type: 'q', id: data.id }; V.sel = data.id; renderQs(); }
}

/* ══════════ السجلّ ══════════
   كلُّ حفظٍ للنصّ من المنضدة أو المحرّر يحفظ ما قبله (`library_text_keep`)،
   فالاسترجاعُ حفظٌ جديد — يحفظ هو أيضاً ما قبله، فلا يضيع شيء بالرجوع. */
async function history(){
  const rows = (B.texts || []).flatMap(t => (t.history || []).map(h => ({ ...h, item: t.id, tt: t.title })));
  if(!rows.length) return;
  const multi = (B.texts || []).length > 1;
  const id = await choose({
    title: 'سجلّ النص',
    lines: ['النسخُ التي سبقت النصَّ الحاليّ، والأحدثُ أوّلاً.'],
    items: rows.map(h => ({ id: h.id, html: `<b>${esc(when(h.at))}</b> · ${h.by ? esc(h.by) + ' · ' : ''}${
      N(h.chars, 'حرف', 'حرفان', 'أحرف', 'حرفاً')}${multi && h.tt ? ` · <span dir="auto">${esc(h.tt)}</span>` : ''}` })) });
  if(!id) return;
  const { data, error } = await api.libraryTextVersion(id);
  if(error || !data?.ok){ toast(error?.message || data?.error || 'تعذّر فتح النسخة'); return; }
  const ok = await ask({ title: `نسخة ${when(data.at)}`, pre: data.body, dir: dirOf(data.body),
                         ok: 'استرجاع هذه النسخة', cancel: 'رجوع' });
  if(!ok) return;
  stillApproved();
  const r = await api.librarySaveText(data.item_id, data.body);
  if(r.error){ toast(r.error.message); return; }
  if(!r.data?.ok){ toast(r.data?.error || 'تعذّر الاسترجاع'); return; }
  toast('استُرجعت النسخة');
  await reload();
}

/* ══════════ الحذف ══════════
   النداءُ الأوّل يعرض ما يُزال، والثاني ينفّذ — ونصُّ الرسالة نصُّ `removalText`
   في editor.js بتصرّف: الكتابُ بأسئلته وبطاقاته الخاصّة. */
async function removeBook(){
  if(!B || !await leaveEdit()) return;
  const { data: d, error } = await api.libraryRemoveBook(B.id, false);
  if(error){ toast(error.message); return; }
  if(!d?.confirm){ toast(d?.error || 'تعذّرت الإزالة'); return; }
  const L = [];
  if(d.mode === 'delete'){
    L.push(`سيُحذف «${iso(d.title)}» نهائياً، ولا يُسترجع.`);
    const parts = [
      d.questions ? N(d.questions, 'سؤال واحد', 'سؤالان', 'أسئلة', 'سؤالاً') : '',
      d.quizzes   ? N(d.quizzes, 'اختبار', 'اختباران', 'اختبارات', 'اختباراً') : '',
      d.items     ? N(d.items, 'مصدر واحد', 'مصدران', 'مصادر', 'مصدراً') : '',
      d.cards_own ? N(d.cards_own, 'بطاقة واحدة', 'بطاقتان', 'بطاقات', 'بطاقة') : ''
    ].filter(Boolean);
    if(parts.length) L.push(`يُحذف معه: ${parts.join(' · ')}.`);
    if(d.published) L.push('الكتاب منشور ويراه الطلاب الآن.');
    if(d.cards_orphaned) L.push(`تبقى ${N(d.cards_orphaned, 'بطاقة واحدة', 'بطاقتان', 'بطاقات', 'بطاقة')} يشاركه فيها غيره.`);
  } else {
    L.push(`في «${iso(d.title)}» أثر طلاب، فلن يُحذف بل يُؤرشَف.`);
    L.push('يُرفع من المكتبة فلا يراه الطلاب، ويبقى ما سجّلوه محفوظاً، ويمكن استرجاعه.');
  }
  const dep = d.dependents || [];
  if(dep.length === 1) L.push(`«${iso(dep[0])}» يشترطه، ` + (d.next ? `وسيصير شرطه «${iso(d.next)}».` : 'وسيصير بلا شرط.'));
  else if(dep.length) L.push(`يشترطه ${N(dep.length, 'كتاب', 'كتابان', 'كتب', 'كتاباً')}، ` + (d.next ? `وسينتقل الشرط إلى «${iso(d.next)}».` : 'وسيسقط الشرط.'));
  if(d.borrowers) L.push('الوحدة مستعارة في مقرَّر آخر، وسيختفي الكتاب منه أيضاً.');

  const ok = await ask({ title: d.mode === 'delete' ? `حذف «${iso(d.title)}» نهائياً؟` : `أرشفة «${iso(d.title)}»؟`,
                         lines: L, ok: d.mode === 'delete' ? 'حذف نهائي' : 'أرشفة', cancel: 'إلغاء', danger: true });
  if(!ok) return;
  const r = await api.libraryRemoveBook(B.id, true);
  if(r.error){ toast(r.error.message); return; }
  if(!r.data?.ok){ toast(r.data?.error || 'تعذّرت الإزالة'); return; }
  toast(r.data.mode === 'delete' ? 'حُذف الكتاب'
      : d.mode === 'delete' ? 'ظهر فيه أثر طلاب، فأُرشف ولم يُحذف' : 'أُرشف الكتاب');
  S.tree = null;                                   // عدّادُ الدروس في التأليف تغيّر
  const gone = B.id, nx = neighbour(gone, 1) ?? neighbour(gone, -1);
  cache.delete(gone);
  D.books = D.books.filter(b => b.id !== gone);
  B = null; V.id = null;
  renderTop(); renderList();
  if(nx) pick(nx);
  else { document.getElementById('rvText').innerHTML = '<div class="status">لا كتب هنا</div>'; document.getElementById('rvQs').innerHTML = ''; }
}

/* ══════════ الخريطة والنشر ══════════
   المستوياتُ صفوفاً والطبقاتُ أعمدة، والخانةُ مقرَّرٌ واحد: نسبةُ ما اعتُمد فيه
   وما نُشر — ومنها يُنشر المعتمدُ وحده. */
function renderMap(){
  const el = document.getElementById('rvMap');
  if(!el) return;
  const ranks = [...new Set(D.books.map(b => b.rank))].sort((a, b) => a - b);
  const tiers = [...new Set(D.books.map(b => b.tier))].sort((a, b) => String(a).localeCompare(String(b)));
  const all = counts(D.books);
  const cell = (r, t) => {
    const L = D.books.filter(b => b.rank === r && b.tier === t);
    if(!L.length) return `<div class="rv-cell none" aria-hidden="true"></div>`;
    const c = counts(L), pub = L.filter(b => b.published).length;
    const ready = L.filter(b => stOf(b) === 'ok' && !b.published);
    const seg = ['ok', 'edit', 'stale', 'wait'].map(k => c[k] ? `<i class="s-${k}" style="flex:${c[k]}"></i>` : '').join('');
    return `<div class="rv-cell">
      <button type="button" class="rv-go" data-r="${r}" data-t="${escA(t)}"
        aria-label="${escA(`${levelOf(r)} ${t || ''}: المعتمد ${c.ok} من ${c.all}`)}">
        <span class="rv-cn">${AR(c.ok)} / ${AR(c.all)}</span>
        <span class="rv-seg" aria-hidden="true">${seg}</span>
        <span class="rv-cm">منشور ${AR(pub)}${c.edit ? ` · للتعديل ${AR(c.edit)}` : ''}</span>
      </button>
      ${ready.length ? `<button type="button" class="rv-pub sm" data-pub="${[...new Set(ready.map(b => b.course))].join(',')}"
          data-n="${ready.length}" data-w="${escA(`${levelOf(r)}${t ? ' · ' + t : ''}`)}">نشر ${AR(ready.length)}</button>` : ''}
    </div>`;
  };
  el.innerHTML = `
    <div class="rv-mhead">
      <div class="rv-legend">${['ok', 'edit', 'stale', 'wait'].map(k =>
        `<span><span class="rv-dot s-${k}" aria-hidden="true"></span>${ST[k]} <b>${AR(all[k])}</b></span>`).join('')}</div>
      <div class="rv-mtot">المكتبة كلّها: المعتمد ${AR(all.ok)} من ${AR(all.all)}</div>
    </div>
    <div class="rv-grid" style="--cols:${tiers.length}">
      <div class="rv-gh"></div>${tiers.map(t => `<div class="rv-gh" dir="ltr">${esc(t || '—')}</div>`).join('')}
      ${ranks.map(r => `<div class="rv-gr" dir="ltr">${esc(levelOf(r))}</div>${tiers.map(t => cell(r, t)).join('')}`).join('')}
    </div>`;
  el.querySelectorAll('.rv-go').forEach(b => b.onclick = () => {
    V.rank = +b.dataset.r; V.tier = b.dataset.t || null; V.filter = 'all'; V.q = '';
    toggleMap();
  });
  el.querySelectorAll('[data-pub]').forEach(b => b.onclick = () =>
    publish(b.dataset.pub.split(',').map(Number), +b.dataset.n, b.dataset.w));
}

async function publish(courses, n, where){
  const ok = await ask({ title: `نشر ${N(n, 'كتاب معتمد', 'كتابين معتمدين', 'كتب معتمدة', 'كتاباً معتمداً')} في ${iso(where)}؟`,
    lines: [n === 1 ? 'يراه الطلاب في رفوفهم بعد النشر، ويُنشر معه اختباره.'
          : n === 2 ? 'يراهما الطلاب في رفوفهم بعد النشر، ويُنشر معهما اختباراهما.'
          : 'يراها الطلاب في رفوفهم بعد النشر، ويُنشر مع كلٍّ منها اختباره.',
            'وما تغيّر بعد اعتماده يُتخطّى ولا يُنشر.'], ok: 'نشر', cancel: 'إلغاء' });
  if(!ok) return;
  let done = 0, stale = 0; const failed = [];
  for(const c of courses){
    const { data, error } = await api.libraryPublishApproved(c);
    if(error){ toast(error.message); break; }
    if(!data?.ok){ toast(data?.error || 'تعذّر النشر'); break; }
    done += data.published || 0; stale += data.stale || 0; failed.push(...(data.failed || []));
  }
  S.tree = null;
  toast(`نُشر ${N(done, 'كتاب واحد', 'كتابان', 'كتب', 'كتاباً')}` +
        (stale ? ` · وبقي ${N(stale, 'كتاب', 'كتابان', 'كتب', 'كتاباً')} تغيّر بعد اعتماده` : ''));
  if(failed.length) await ask({ title: 'لم يُنشر بعضها', lines: failed.map(f => `«${iso(f.title)}»: ${f.error}`), ok: 'حسناً', alone: true });
  cache.clear();
  await loadDesk();                                // ويُعاد فتحُ الكتاب نفسِه فيه
}

/* ══════════ الحوار ══════════
   `<dialog>` لا `confirm()`: يُكتب بخطّ المنصّة واتجاهها، ويُركَّز فيه «إلغاء» لا الحذف
   (قرارُ المالك) — وEsc يُلغي، والتركيزُ محبوسٌ فيه ما دام مفتوحاً. */
function ask({ title, lines = [], pre = null, dir = 'rtl', ok = 'متابعة', cancel = 'إلغاء', danger = false, alone = false }){
  return new Promise(done => {
    const d = document.createElement('dialog');
    d.className = 'rv-dlg';
    d.innerHTML = `<form method="dialog">
      <h3 dir="auto">${esc(title)}</h3>
      ${lines.map(l => `<p>${esc(l)}</p>`).join('')}
      ${pre != null ? `<div class="rv-pre" dir="${dir}">${esc(pre)}</div>` : ''}
      <div class="rv-row end">
        ${alone ? '' : `<button value="no" class="rv-btn" autofocus>${esc(cancel)}</button>`}
        <button value="yes" class="rv-btn ${danger ? 'danger' : 'primary'}" ${alone ? 'autofocus' : ''}>${esc(ok)}</button>
      </div></form>`;
    document.body.append(d);
    d.addEventListener('close', () => { done(d.returnValue === 'yes'); d.remove(); });
    d.showModal();
  });
}
function choose({ title, lines = [], items }){
  return new Promise(done => {
    const d = document.createElement('dialog');
    d.className = 'rv-dlg';
    d.innerHTML = `<form method="dialog">
      <h3>${esc(title)}</h3>${lines.map(l => `<p>${esc(l)}</p>`).join('')}
      <div class="rv-choices">${items.map(x => `<button value="${x.id}" class="rv-choice">${x.html}</button>`).join('')}</div>
      <div class="rv-row end"><button value="" class="rv-btn" autofocus>رجوع</button></div></form>`;
    document.body.append(d);
    d.addEventListener('close', () => { done(d.returnValue ? +d.returnValue : null); d.remove(); });
    d.showModal();
  });
}

/* ══════════ لوحة المفاتيح ══════════
   في طور الالتقاط على المستند: يسبق «/» البحثَ العامّ (`bindSlash` في ui.js)
   ما دامت المنضدةُ مرسومة — وإلّا لا يمسّ شيئاً. */
let keysOn = false;
function bindKeys(){
  if(keysOn) return; keysOn = true;
  document.addEventListener('keydown', e => {
    if(!document.getElementById('rv') || !V) return;
    if(e.ctrlKey || e.metaKey || e.altKey) return;
    if(document.querySelector('dialog[open]')) return;
    const t = e.target;
    if(t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    const k = e.code;
    const act = {
      Slash:  () => document.getElementById('rvQ')?.focus(),
      KeyM:   () => toggleMap(),
      KeyB:   () => V.mode === 'desk' && toggleList(),
      KeyZ:   () => setFocus(!V.focus),
      KeyA:   () => V.mode === 'desk' && approve(),
      KeyF:   () => V.mode === 'desk' && noteBox(),
      KeyJ:   () => V.mode === 'desk' && step(1),
      KeyK:   () => V.mode === 'desk' && step(-1),
      KeyT:   () => { if(V.mode === 'desk' && B){ V.blind = !V.blind; V.open = new Set(); V.pick = {}; renderQs(); } },
      KeyE:   () => { if(V.mode === 'desk' && B?.texts?.[0]){
                        const i = partsOf(B.texts[0].body).findIndex((p, j) => !(j % 2) && p.trim());
                        if(i >= 0) openEdit({ type: 'p', t: B.texts[0].id, i }); } }
    }[k] || (e.key === '/' ? () => document.getElementById('rvQ')?.focus() : null);
    if(!act) return;
    e.preventDefault(); e.stopPropagation();
    act();
  }, true);
}

/* الخروجُ من المنضدة يمرّ بالتعديل المفتوح أوّلاً */
async function leave(go){
  if(!await leaveEdit()) return;
  if(V.focus) setFocus(false);
  go?.();
}
