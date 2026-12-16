/* ══════════════════════════════════════════════════════════
   بيان — admin.js
   لوحة الإدارة: الأعضاء وصلاحياتهم · سجلّ التدقيق · المستجدات

   🔑 **ولماذا وُجدت:** المدير كان بلا شاشةِ إدارةٍ واحدة — وجهاتُه
      الخمس في `DEST` كلُّها وجهاتُ معلّم، وشاشةُ الطلبات تقاعدت في
      `b90`. **فالسلطةُ قائمةٌ ولا مقعدَ لها.**

   🔒 **والحراسة في القاعدة لا هنا.** كلُّ دالّة في `152` تفتح بـ
      `is_admin()`، ومنحُها لـ`authenticated` وحدها. والفحصُ في أوّل
      `loadConsole` **مجاملةٌ للعين لا حاجز**: يُتخطّى بفتح الطرفية،
      ولا يُعتمد عليه أمناً أبداً.

   📐 **وطبقاتُ الصلاحية أربعٌ تُعرض معاً** — وهذا جوهرُ الشاشة:
        ① الدور   profiles.role                ② التنسيق curators
        ③ المادّة teacher_subjects             ④ التحقّق author_verified_at
      و`can_author` تُحسب **في القاعدة** وتُقرأ هنا جاهزة. ولم تُحسب في
      JS عمداً: نسخةٌ ثانيةٌ من القانون تنحرف عن أصلها بلا أن يُنبّه أحد.

   🔴 **والسطرُ الذي من أجله بُنيت:** معلّمان بلا مادّةٍ معلنة لا يملكان
      التأليف، **والشاشةُ القديمة تقول لهما «لا تملك التأليف في هذه
      المادة» فيُقرأ منعاً مقصوداً لا قفلاً** (`115`). فهنا يُقال **أيُّ
      طبقةٍ سقطت بعينها**، ويُفتح البابُ من فوق حين يسهو صاحبُه.
   ══════════════════════════════════════════════════════════ */
import * as api from './api.js';
import { S } from './state.js';
import { app, head, nav, esc, escA, AR, N, NW, G, errBox, BUILD,
         refreshCounts } from './ui.js';
import { paintContent, resetContent, banner, sayBanners, SEP, axTabs } from './admin_content.js';

/* ── حالة الشاشة — تبقى بين الرسمات فلا يفقد الناظر موضعه ── */
let tab    = 'people';
let query  = '';
let roleF  = '';
let subs   = null;      // قائمة المواد — تُجلب مرّةً في عمر الصفحة
let users  = [];        // آخرُ قائمةٍ رُسمت — لوحةُ الأفعال تقرأ صاحبَها منها
let ov     = null;      // آخرُ أعدادٍ قُرئت — منها المقامُ في «٥ من ٤٤٠»
let pick   = null;      // لوحةُ الحساب المفتوحة وما اختير فيها قبل التأكيد:
                        //  { id, a:'role'|'curator'|'subs', role, scope:{sid,on,w}, draft:Set }
let fb     = null;      // { id, name, kind:'done'|'refusal', text } — ردُّ آخر فعل، تحت بطاقته
let logF   = '';        // تصفيةُ السجلّ بالنوع — '' للكلّ
let pulse  = null;      // آخرُ فحوصٍ قُرئت — منها شارةُ اللسان في كلّ الألسنة
let tabFocus = false;   // اللسانُ المختار يُستعاد إليه التركيزُ بعد إعادة رسم الإطار
let refocus = null;     // محدِّدُ ما تعود إليه العينُ بعد إعادة الرسم — الرسمُ يستبدل العنصرَ الذي كان فيه التركيز

/* ══════════ أسماء الأدوار ══════════

   🔑 **الصيغةُ تتبع صاحبَها لا كاتبَ الشيفرة.** `admin_users` تحمل
      `gram_gender` لكلّ حساب، فتُقرأ منها — وهو عينُ ما تفعله
      `roleWord` في `ui.js` منذ `123`.

   🔑 **والخانة الرابعة ليست مذكَّراً.** تسعةَ عشرَ حساباً قائماً لم
      يُسأل عن صيغته، فلو رُدَّ «معلّم» لخاطبهم بصيغةٍ لم يختاروها —
      وهو بعينه ما بُني العمودُ كلُّه لمنعه. و`roleWord` تردّ **فراغاً**
      لأنّ الدرجَ يعرض تحته الصفَّ، والفراغُ هنا لا يصلح: المدير يسأل
      عن الدور وهو سؤالُه الأوّل. ⇒ **ظرفٌ محايدٌ لا يتبع الجنس**،
      وهو في العربية أخفُّ من «معلّم/ة» وأصدقُ من المذكَّر. */
const ROLE_W = {
  student:         g => G(g, 'طالب', 'طالبة', 'في الدراسة'),
  teacher:         g => G(g, 'معلّم', 'معلّمة', 'في التعليم'),
  admin:           g => G(g, 'مدير',  'مديرة',  'في الإدارة'),
  pending_teacher: _ => 'طلب قيد المراجعة'
};
const roleWord = u => (ROLE_W[u.role] || (() => u.role))(u.gram);

/* أسماء الأدوار في أزرار التغيير — **أزرارٌ فمحايدةٌ دائماً** (§٤):
   لا تخاطب أحداً، بل تسمّي الحالَ المقصود. */
const ROLE_TARGET = [
  ['student',         'الدراسة'],
  ['teacher',         'التعليم'],
  ['admin',           'الإدارة'],
  ['pending_teacher', 'قيد المراجعة']
];

/* 🆕 لونُ وسم الدور: محايدٌ قويّ — الدورُ حالٌ لا حكم. والطلبُ وحده كهرمانيّ: «في الطريق» */
const ROLE_TONE = r => r === 'pending_teacher' ? 'is-warn' : 'is-strong';

/* 🆕 b313 · «اللوحة» — لكلّ بطاقةٍ دورُها في `data-role` (لا `data-r`: ذاك للأزرار) (شريطُ طرفها وقرصُها ولونُ وسمها · css/lawha.css)،
   وصورةٌ رمزيّةٌ بالحرف الأوّل من الاسم. 🔑 ألوانُ الأدوار زينةُ الهوية لا عائلاتُ معنى: الكحليُّ للمعلّم
   والفيروزيُّ للطالب والذهبيُّ للمدير — **والطلبُ وحده ترابيٌّ** لأنّه ينتظر (حكمُ المالك).
   📌 ويُتخطّى «ال» و«عبد» في أوّل الاسم: «عبدالله» و«عبد الرحمن» يصيران كلُّهم «ع» فلا تتمايز الأقراص.
   و`aria-hidden`: الاسمُ مكتوبٌ بجانبه، والحرفُ وحده لا يقول لقارئ الشاشة شيئاً. */
const ROLE_KEY = r => ({ student:'student', teacher:'teacher', admin:'admin', pending_teacher:'pending' })[r] || '';
const initial = n => { const x = String(n || '').trim(); return (x.replace(/^(ال|عبد\s?)/, '').charAt(0) || x.charAt(0) || '؟'); };

/* 🔴 واسمُ الدور في السجلّ لا يُكتب مفتاحَ قاعدة. كان يعرض
   `student ← teacher` — **مفاتيحَ إنجليزيةً في وجه قارئ عربيّ**،
   وصيدُها فحصُ متصفّحٍ لا قراءةُ شيفرة. والمحايدُ هو المقصود هنا:
   السجلُّ يحكي فعلاً وقع، ولا يخاطب صاحبَه. */
const ROLE_AR = Object.fromEntries(ROLE_TARGET);
const roleAr  = k => ROLE_AR[k] || k || '—';

/* ── الخطأ الذي يستحقّ ترجمةً: الملفّ 152 لم يُطبَّق كاملاً ──
   🔴 و«الخطأ الصاخب يُصلَح والصامت يُصدَّق»: رسالةُ PostgREST
      إنجليزيةٌ تقول «Could not find the function» — يقرؤها المدير
      فيحسبها عطلاً في حسابه. ⇒ تُسمّى بسببها. */
const MISSING = /PGRST202|could not find the function|does not exist/i;
const errOf = (e, where) => {
  if(!e) return '';
  if(MISSING.test(`${e.code || ''} ${e.message || ''}`))
    return `<div class="warnbox"><b>هذا الفعل ينتظر تطبيق <code>sql/152</code></b>
      دوال التغيير الأربع لم تُنشأ في القاعدة بعد، والقراءة تعمل.
      ويُكمله تشغيل الملفّ مرّة في محرّر Supabase.</div>`;
  return errBox(e, where);
};

/* ══════════ ① الإطار ══════════
   🆕 (الهيئة الهادئة · `.ax`) **ألسنةٌ أزرارٌ حقيقيّةٌ لا `div`** — كانت لا تُبلَغ بلوحة
   المفاتيح أصلاً. والسهمان ينقلان بينها (`axTabs`)، واللسانُ المختار وحده في ترتيب Tab. */

const TABS = [['people','الأعضاء'], ['content','إدارة المحتوى'], ['audit','السجلّ'], ['pulse','المستجدات']];

export async function loadConsole(which){
  if(which) tab = which;
  nav('console');
  /* 🆕 b120 · بلا وصفٍ تحت العنوان — والألسنةُ الأربعة تقوله أوجزَ منه.
     و`head(t)` تُخفي السطرَ ولا تُفرّغه، فلا يحجز حشوَه. */
  head('لوحة الإدارة');

  /* مجاملةٌ للعين لا حاجز — الحارسُ في القاعدة (رأس الملفّ) */
  if(S.roleInfo?.role !== 'admin'){
    app.innerHTML = `<div class="status">هذه الشاشة للإدارة.</div>`;
    return;
  }

  app.innerHTML = `<div class="ax"><div class="ax-in">
    <div class="ax-tabs" id="adTabs" role="tablist" aria-label="أقسام لوحة الإدارة">
      ${TABS.map(([k, w]) => `<button type="button" role="tab" class="ax-tab" id="axt-${k}"
          data-t="${k}" aria-controls="adBody" aria-selected="${tab === k}"
          tabindex="${tab === k ? 0 : -1}">${w}${k === 'pulse'
          ? ' <span class="ax-badge" id="axPulseN" hidden></span>' : ''}</button>`).join('')}
    </div>
    <div id="adBody" class="ax-body" role="tabpanel" aria-labelledby="axt-${tab}">
      <div class="status">جار التحميل…</div></div>
  </div></div>`;

  if(tabFocus){ document.getElementById('axt-' + tab)?.focus(); tabFocus = false; }
  axTabs(app.querySelector('#adTabs'), k => {
    pick = null; fb = null; tabFocus = true;
    /* الشجرةُ تُنسى عند المغادرة — فالعائدُ يراها كما هي لا كما كانت */
    if(tab === 'content' && k !== 'content') resetContent();
    loadConsole(k);
  });

  /* 🆕 شارةُ «المستجدات» تُرى من كلّ لسان: ما يحتاج نظراً لا ينتظر أن يُفتح لسانُه.
     ونداءٌ واحدٌ في عمر الصفحة (قارئٌ لا يكتب)، ولسانُ المستجدات يجدّدها كلّما رُسم.
     وفشلُه صامتٌ هنا عمداً: اللسانُ نفسُه يُظهر الخطأ حين يُفتح. */
  if(pulse) setPulseBadge();
  else if(tab !== 'pulse')
    api.adminHealth().then(({ data }) => { if(data){ pulse = data; setPulseBadge(); } }, () => {});

  if(tab === 'people')  return paintPeople();
  /* 🆕 b121 · إدارةُ المحتوى (155) — الهيكلُ فوق الدرس. ووحدةٌ خاصّةٌ بها
     لأنّ فيها ستّةَ كيانات، و`admin.js` لا تحتمل نموذجاً سادساً. */
  if(tab === 'content') return paintContent(body());
  if(tab === 'audit')   return paintAudit();
  return paintPulse();
}

const body = () => document.getElementById('adBody');

/* ══════════ ② الناس ══════════ */

const ROLE_F = [['', 'كل الأدوار'], ...ROLE_TARGET];

async function paintPeople(){
  /* المواد تُجلب مرّةً — تُستعمل في نطاق التنسيق وفي موادّ المعلّم */
  if(!subs){
    const { data } = await api.listTeachableSubjects();
    subs = (data || []).map(s => ({ id:s.id, name:s.name, level:s.level }));
  }

  const [{ data:o, error:eo }, { data:us, error:eu }] =
    await Promise.all([api.adminOverview(), api.adminUsers(query, roleF)]);

  users = us || [];
  ov    = o || null;
  renderPeople(errOf(eo,'أعداد المنصّة') + errOf(eu,'قائمة الحسابات'));
}

/* الرسمُ من آخر قراءة بلا نداءٍ جديد — والرفضُ يُرسم به: لم يتغيّر في القاعدة شيء */
function renderPeople(errs = ''){
  const b = body();
  if(!b) return;
  const list = users;
  /* بطاقةُ الردّ إن خرج صاحبُها من القائمة (نُقل خارج التصفية) تُعرض فوقها باسمه */
  const lost = fb && !list.some(u => u.id === fb.id);

  b.innerHTML = `
    ${errs}
    ${ov ? tiles(ov) : ''}
    <div class="ax-bar">
      <div class="ax-search">
        <svg class="ax-ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>
        <input type="search" id="adQ" class="ax-input" value="${escA(query)}" enterkeyhint="search"
               placeholder="اسم أو بريد" aria-label="بحث في الحسابات — بالاسم أو البريد" autocomplete="off">
        <button type="button" class="ax-x" id="adQx" aria-label="مسح البحث" ${query ? '' : 'hidden'}>
          <svg class="ax-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button>
      </div>
      <div class="ax-pills" role="group" aria-label="تصفية بالدور">
        ${ROLE_F.map(([r, w]) => `<button type="button" class="ax-pill" data-r="${r}"
           aria-pressed="${roleF === r}">${w}</button>`).join('')}
      </div>
    </div>
    ${lost ? banner(fb, fb.name) : ''}
    <div class="ax-stack">
      ${list.length ? list.map(card).join('')
                    : '<div class="ax-empty">لا حساب يطابق هذا البحث.</div>'}
    </div>
    <p class="ax-foot">${countLine(list.length)}${SEP}نسخة الواجهة <bdi>${esc(BUILD)}</bdi></p>`;

  wirePeople();
  sayBanners(b);
  if(pick) drawPick();
  /* بعد فعلٍ يُعاد الرسمُ كلُّه — فتعود العينُ إلى ما كانت عليه لا إلى أوّل الصفحة */
  if(refocus){ b.querySelector(refocus)?.focus(); refocus = null; }
}

/* 🔴 **الخلاصةُ تُحسب ولا تُكتب.** والمقامُ مجموعُ الأدوار الأربعة من `admin_overview`
   (كلُّ صفٍّ في `profiles`)، فلا يقول «من ٤٤٠» رقماً لم يُعَدّ. وبلا تصفيةٍ العددُ وحده. */
function countLine(n){
  const filtered = query || roleF;
  const all = ov ? ['students','teachers','admins','pending']
                     .reduce((t, k) => t + Number(ov[k] || 0), 0) : null;
  if(!filtered || all == null) return N(n,'حساب','حسابان','حسابات','حساباً');
  return `${AR(n)} من ${AR(all)} ${NW(all,'حساب','حسابان','حسابات','حساباً')}`;
}

function tiles(o){
  /* «طلبات» وحدها كهرمانيّة حين لا تكون صفراً: هي ما ينتظر فعلاً من المدير */
  const t = (n, label, warn) => `<div class="ax-kpi ${warn && Number(n) ? 'is-warn' : ''}">
    <div class="ax-kn">${AR(n ?? 0)}</div><div class="ax-kl">${label}</div></div>`;
  return `<div class="ax-kpis">
    ${t(o.students,'في الدراسة')}${t(o.teachers,'في التعليم')}
    ${t(o.curators,'تنسيق')}${t(o.requests,'طلبات', true)}
    ${t(o.quizzes,'اختبار منشور')}${t(o.questions,'سؤال حيّ')}</div>`;
}

/* ── بطاقة الحساب: الطبقاتُ الأربع ثمّ خلاصتُها الصادقة ── */
function card(u){
  const mine = u.id === S.user?.id;
  const cur  = u.curator || [], sj = u.subjects || [];
  const teach = u.role === 'teacher' || u.role === 'admin';
  const openA = pick?.id === u.id ? pick.a : null;

  /* 🔑 والسببُ يُسمّى ولا يُترك للظنّ — أيُّ طبقةٍ سقطت بعينها.
       والترتيب ترتيبُ العلاج: التحقّقُ أوّلاً ثمّ المادّة.
     🔑 **ولا يُسأل عن التأليف إلا من يُنتظر منه.** رأيتُ في أوّل رسمةٍ
        «التأليف يبدأ من دور التعليم» تحت بطاقةِ طالبة — جوابٌ عن سؤالٍ
        لا يُسأل، **وضجيجٌ يُعلّم العينَ تخطّي ما تحته.** فالطالبُ تُقرأ
        منه صفُّه ومحاولاتُه، والمعلّمُ تُقرأ منه طبقاتُه. */
  const why = (!teach || u.can_author) ? ''
    : !u.verified ? 'ينتظر التحقّق من البريد — ويُمنح من المصادِق لا من هنا (120).'
    : !sj.length  ? 'لا مادّة معلنة — وهي الطبقة الناقصة وحدها.'
    :               '';

  /* 🎨 الألوان: التنسيقُ محايدٌ قويّ، والموادُّ محايدة، وما ينقص كهرمانيّ («انتبه»).
     ولا أخضرَ لـ«التحقّق ✔» ولا «يؤلّف ✔»: الأخضرُ «أصبتَ» وحدها (رأس base.css). */
  const chips = [
    ...cur.map(c => `<span class="ax-chip is-strong">تنسيق${SEP}<bdi>${esc(c.name)}</bdi></span>`),
    ...(sj.length ? sj.map(s => `<span class="ax-chip"><bdi>${esc(s.name)}</bdi></span>`)
       : u.role === 'teacher' ? ['<span class="ax-chip is-warn">بلا مادّة</span>'] : []),
    /* المادّةُ والتحقّقُ طبقتا المعلّم وحده — والمديرُ يؤلّف بـis_admin،
       فشارةُ «بلا مادّة» عليه تقول نقصاً لا وجود له. */
    u.role === 'teacher' ? (u.verified ? '<span class="ax-chip">التحقّق ✔</span>'
                                       : '<span class="ax-chip is-warn">بلا تحقّق</span>') : '',
    teach ? (u.can_author ? '<span class="ax-chip">يؤلّف ✔</span>'
                          : '<span class="ax-chip is-warn">لا يؤلّف ✗</span>') : '',
    u.attempts ? `<span class="ax-chip">${N(u.attempts,'محاولة','محاولتان','محاولات','محاولة')}</span>` : ''
  ].filter(Boolean);

  const btn = (a, w) => `<button type="button" class="ax-btn is-sm" data-a="${a}" data-u="${u.id}"
      aria-expanded="${openA === a}" aria-controls="pick-${u.id}">${w}</button>`;

  return `<article class="ax-card ${openA ? 'is-open' : ''}" data-u="${u.id}" data-role="${ROLE_KEY(u.role)}">
    <div class="ax-cb">
      <div class="ax-ch">
        <div class="ax-id">
          <span class="lw-av" aria-hidden="true">${esc(initial(u.name))}</span>
          <div class="ax-tr">
            <span class="ax-nm"><bdi>${esc(u.name || '—')}</bdi></span>
            <span class="ax-chip ${ROLE_TONE(u.role)}">${esc(roleWord(u))}</span>
            ${/* «حسابك» محايدٌ بحدٍّ متقطّع لا أزرق: الأزرقُ «اضغط هنا» وحدها، وهذا وسمٌ لا يُضغط */''}
            ${mine ? '<span class="ax-chip is-you">حسابك</span>' : ''}
          </div>
          <div class="ax-meta"><bdi dir="ltr">${esc(u.email || '—')}</bdi>${
            u.klass ? SEP + `<bdi>${esc(u.klass)}</bdi>` : ''}${
            u.school ? SEP + `<bdi>${esc(u.school)}</bdi>` : ''}</div>
        </div>
        <div class="ax-acts">
          ${btn('role','الدور')}${btn('curator','التنسيق')}${teach ? btn('subs','الموادّ') : ''}
        </div>
      </div>
      ${chips.length ? `<div class="ax-chips">${chips.join('')}</div>` : ''}
      ${why ? `<div class="ax-why"><svg class="ax-ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8v4.5M12 16h.01"/></svg><span>${esc(why)}</span></div>` : ''}
      ${fb?.id === u.id ? banner(fb) : ''}
    </div>
    <div class="ax-panel" id="pick-${u.id}" ${openA ? '' : 'hidden'}></div>
  </article>`;
}

function wirePeople(){
  const b = body();
  const qi = document.getElementById('adQ'), qx = document.getElementById('adQx');
  const search = v => { query = v.trim(); pick = null; fb = null; refocus = '#adQ'; paintPeople(); };
  if(qi){
    /* ⚠️ على Enter و`change` لا `input`: نداءُ قاعدةٍ مع كلّ حرفٍ يُثقل بلا فائدة */
    qi.onkeydown = e => { if(e.key === 'Enter'){ e.preventDefault(); search(qi.value); } };
    qi.onchange  = () => { if(qi.value.trim() !== query) search(qi.value); };
    qi.oninput   = () => { if(qx) qx.hidden = !qi.value; };
  }
  if(qx) qx.onclick = () => { qi.value = ''; search(''); };

  b.querySelectorAll('.ax-pill[data-r]').forEach(p => p.onclick = () => {
    roleF = p.dataset.r; pick = null; fb = null;
    refocus = `.ax-pill[data-r="${roleF}"]`; paintPeople();
  });

  b.querySelectorAll('.ax-btn[data-a]').forEach(x => x.onclick = () => {
    const id = x.dataset.u, a = x.dataset.a;
    /* نقرةٌ ثانيةٌ على الزرّ نفسه تطوي — ولا لوحتان مفتوحتان */
    const same = pick?.id === id && pick.a === a;
    closePick();
    if(same) return;
    const u = userOf(id);
    pick = { id, a, role:'', scope:null, draft:new Set((u.subjects || []).map(s => s.id)) };
    if(fb && fb.id !== id) fb = null;
    drawPick();
  });

  b.querySelectorAll('[data-fb-x]').forEach(x => x.onclick = () => {
    refocus = `.ax-btn[data-u="${CSS.escape(fb.id)}"]`; fb = null; renderPeople();
  });
}

function userOf(id){ return users.find(x => x.id === id) || {}; }

/* يطوي اللوحةَ المفتوحة في مكانها — بلا رسمٍ للقائمة كلِّها */
function closePick(){
  if(!pick) return;
  const host = document.getElementById('pick-' + pick.id);
  if(host){ host.hidden = true; host.innerHTML = ''; }
  const c = host?.closest('.ax-card');
  c?.classList.remove('is-open');
  c?.querySelectorAll('.ax-btn[data-a]').forEach(x => x.setAttribute('aria-expanded', 'false'));
  pick = null;
}

/* 🆕 **التأكيدُ في مكانه لا نافذةُ المتصفّح** (`confirm`/`prompt` سقطا): السؤالُ يُقرأ تحت
   البطاقة التي يمسّها، والسببُ حقلٌ يُرى قبل الفعل لا بعده. */
function confirmBox(id, q, extra, okWord = 'تأكيد'){
  return `<div class="ax-confirm" role="group" aria-labelledby="cq-${id}">
    <p class="ax-cq" id="cq-${id}">${q}</p>
    ${extra ? `<p class="ax-cx">${extra}</p>` : ''}
    ${noteField(id)}
    <div class="ax-row">
      <button type="button" class="ax-btn is-primary" data-ok>${okWord}</button>
      <button type="button" class="ax-btn is-quiet" data-no>إلغاء</button>
    </div>
  </div>`;
}

const noteField = id => `<div class="ax-f">
    <label class="ax-lbl" for="note-${id}">سبب التغيير — يُحفظ في السجلّ</label>
    <input type="text" id="note-${id}" class="ax-input" placeholder="اختياريّ" autocomplete="off">
  </div>`;

function pickHtml(){
  const { id, a } = pick;
  const u = userOf(id), nm = `<bdi>${esc(u.name || '—')}</bdi>`;

  if(a === 'role'){
    const w = (ROLE_TARGET.find(x => x[0] === pick.role) || [])[1];
    /* خفضٌ يسحب التنسيق: يُقال قبل التأكيد بأسمائه، لا بعده وحده */
    const drop = (pick.role === 'student' || pick.role === 'pending_teacher') && (u.curator || []).length
      ? `ويُسحب معه التنسيق: ${(u.curator).map(c => `<bdi>${esc(c.name)}</bdi>`).join(SEP)}` : '';
    return `<div class="ax-pt" id="pt-${id}">الدور المقصود</div>
      <div class="ax-opts" role="group" aria-labelledby="pt-${id}">${ROLE_TARGET
        .filter(([r]) => r !== u.role)
        .map(([r, w]) => `<button type="button" class="ax-opt" data-r="${r}"
           aria-pressed="${pick.role === r}">${w}</button>`).join('')}</div>
      <p class="ax-pn">وخفض دون التعليم يسحب التنسيق معه — ويُعلَن ولا يُخفى.</p>
      ${pick.role ? confirmBox(id, `نقل ${nm} إلى ${w}؟`, drop) : ''}`;
  }

  if(a === 'curator'){
    const on = new Set((u.curator || []).map(c => c.subject_id ?? 0));
    const sc = pick.scope;
    const opt = (sid, w) => {
      const k = sid ?? 0, isOn = on.has(k);
      return `<button type="button" class="ax-opt ${sc && (sc.sid ?? 0) === k ? 'is-pending' : ''}"
         data-s="${sid ?? ''}" aria-pressed="${isOn}"><span class="ax-dot" aria-hidden="true"></span><bdi>${esc(w)}</bdi></button>`;
    };
    return `<div class="ax-pt" id="pt-${id}">نطاق التنسيق</div>
      <div class="ax-opts" role="group" aria-labelledby="pt-${id}">
        ${opt(null, 'كل المواد')}${subs.map(s => opt(s.id, s.name)).join('')}
      </div>
      <p class="ax-pn">التنسيق يُنشئ الدروس وينشرها. والنقرة تمنح وتسحب.</p>
      ${sc ? confirmBox(id, sc.on ? `سحب تنسيق «<bdi>${esc(sc.w)}</bdi>» من ${nm}؟`
                                  : `منح تنسيق «<bdi>${esc(sc.w)}</bdi>» لـ${nm}؟`) : ''}`;
  }

  return `<div class="ax-pt" id="pt-${id}">موادّ التعليم</div>
    <div class="ax-opts" role="group" aria-labelledby="pt-${id}">${subs.map(s => `<button type="button"
       class="ax-opt" data-s="${s.id}" aria-pressed="${pick.draft.has(s.id)}"><span class="ax-dot" aria-hidden="true"></span><bdi>${esc(s.name)}</bdi></button>`).join('')}</div>
    <p class="ax-pn">السعة والقبول يبقيان لما بقي. والمادّة تفتح التأليف فيها وحدها.</p>
    <div class="ax-confirm is-plain">
      ${noteField(id)}
      <div class="ax-row">
        <button type="button" class="ax-btn is-primary" data-ok id="sjSave">حفظ</button>
        <button type="button" class="ax-btn is-quiet" data-no>إلغاء</button>
      </div>
    </div>`;
}

/* يرسم اللوحةَ من حالها ويوصلها — ويُعاد عند كلّ اختيارٍ فيها، والقائمةُ حولها ثابتة */
function drawPick(focusSel){
  const host = document.getElementById('pick-' + pick?.id);
  if(!host){ pick = null; return; }
  const c = host.closest('.ax-card');
  c.classList.add('is-open');
  c.querySelectorAll('.ax-btn[data-a]').forEach(x =>
    x.setAttribute('aria-expanded', String(x.dataset.a === pick.a)));
  host.hidden = false;
  host.innerHTML = pickHtml();
  wirePick(host);
  const f = focusSel && host.querySelector(focusSel);
  if(f) f.focus();
}

function wirePick(host){
  const { id, a } = pick;
  const note = () => host.querySelector(`#note-${CSS.escape(id)}`)?.value.trim() || null;
  /* Enter في حقل السبب يؤكّد، وEsc يلغي — فلا تُطلب الفأرة لجملةٍ كُتبت بلوحة المفاتيح */
  const ni = host.querySelector('.ax-input');
  if(ni) ni.onkeydown = e => {
    if(e.key === 'Enter'){ e.preventDefault(); host.querySelector('[data-ok]')?.click(); }
    if(e.key === 'Escape'){ e.preventDefault(); host.querySelector('[data-no]')?.click(); }
  };
  const busy = () => host.querySelectorAll('button').forEach(x => x.disabled = true);

  if(a === 'role'){
    host.querySelectorAll('.ax-opt').forEach(x => x.onclick = () => {
      pick.role = pick.role === x.dataset.r ? '' : x.dataset.r;
      drawPick(pick.role ? '.ax-input' : `.ax-opt[data-r="${x.dataset.r}"]`);
    });
    const no = host.querySelector('[data-no]');
    if(no) no.onclick = () => { const r = pick.role; pick.role = ''; drawPick(`.ax-opt[data-r="${r}"]`); };
    const ok = host.querySelector('[data-ok]');
    if(ok) ok.onclick = async () => {
      const r = pick.role, n = note(); busy();
      const { data:res, error } = await api.adminSetRole(id, r, n);
      done(res, error, 'تغيير الدور', res?.curator_dropped?.length
        ? `وسُحب التنسيق: ${res.curator_dropped.join(' · ')}` : '', id);
    };
  }

  if(a === 'curator'){
    host.querySelectorAll('.ax-opt').forEach(x => x.onclick = () => {
      const sid = x.dataset.s === '' ? null : Number(x.dataset.s);
      const same = pick.scope && (pick.scope.sid ?? 0) === (sid ?? 0);
      pick.scope = same ? null : { sid, on: x.getAttribute('aria-pressed') === 'true',
                                   w: x.textContent.trim() };
      drawPick(pick.scope ? '.ax-input' : `.ax-opt[data-s="${x.dataset.s}"]`);
    });
    const no = host.querySelector('[data-no]');
    if(no) no.onclick = () => { const s = pick.scope?.sid; pick.scope = null; drawPick(`.ax-opt[data-s="${s ?? ''}"]`); };
    const ok = host.querySelector('[data-ok]');
    if(ok) ok.onclick = async () => {
      const { sid, on } = pick.scope, n = note(); busy();
      const { data:res, error } = await api.adminSetCurator(id, sid, !on, n);
      done(res, error, 'صلاحية التنسيق', '', id);
    };
  }

  if(a === 'subs'){
    host.querySelectorAll('.ax-opt').forEach(x => x.onclick = () => {
      const sid = Number(x.dataset.s);
      pick.draft.has(sid) ? pick.draft.delete(sid) : pick.draft.add(sid);
      x.setAttribute('aria-pressed', String(pick.draft.has(sid)));
    });
    host.querySelector('[data-no]').onclick = () => {
      closePick();
      document.querySelector(`.ax-btn[data-a="subs"][data-u="${CSS.escape(id)}"]`)?.focus();
    };
    host.querySelector('#sjSave').onclick = async () => {
      const ids = [...pick.draft], n = note(); busy();
      const { data:res, error } = await api.adminSetTeacherSubjects(id, ids, n);
      done(res, error, 'موادّ المعلّم',
        res?.changed === false ? 'ولا جديد — القائمة كما كانت.' : '', id);
    };
  }
}

/* 📐 والكاتبةُ تُقرأ قراءتين: `error` من الناقل، و`data.ok` من الدالّة.
   فرسالةُ الحارس تأتي في `data` لا في `error` — ومن قرأ واحدةً
   أرى المستخدمَ نجاحاً وهو رفض.
   🆕 **والردُّ شريطٌ تحت البطاقة لا نخبٌ يطير** (`aria-live`): «تمّ» محايدٌ، والرفضُ
      كهرمانيّ بنصّ الحارس — آخرُ مديرٍ يُقرأ سببُه حيث نُقر، ويبقى حتى يُغلق. */
function done(res, error, where, extra, id){
  const name = userOf(id).name || '';
  refocus = `.ax-btn[data-a="${pick?.a}"][data-u="${CSS.escape(id)}"]`;
  if(error){
    pick = null; renderPeople(errOf(error, where));
    return;
  }
  if(res && res.ok === false){
    fb = { id, name, kind:'refusal', text: res.error || 'تعذّر الفعل' };
    pick = null; renderPeople();
    return;
  }
  fb = { id, name, kind:'done', text: ['تمّ', extra].filter(Boolean).join(' — ') };
  pick = null;
  refreshCounts();
  paintPeople();
}

/* ══════════ ③ السجلّ ══════════ */

const ACT = { role:'الدور', curator:'التنسيق', subjects:'الموادّ', request:'طلب' };
let audit = [];

async function paintAudit(){
  const { data, error } = await api.adminAudit(80);
  audit = data || [];
  renderAudit(errOf(error,'سجلّ التدقيق'));
}

function renderAudit(errs = ''){
  const b = body();
  if(!b) return;
  /* 🆕 التصفيةُ بالنوع في الصفحة لا في القاعدة: الأسطرُ الثمانون مقروءةٌ أصلاً.
     وزرُّ نوعٍ لا سطرَ له لا يُرسم — «طلب» نوعٌ تقبله القاعدة ولا تكتبه دالّةٌ اليوم. */
  const kinds = Object.keys(ACT).filter(k => audit.some(r => r.action === k));
  if(logF && !kinds.includes(logF)) logF = '';
  const rows = logF ? audit.filter(r => r.action === logF) : audit;

  b.innerHTML = `
    ${errs}
    ${kinds.length > 1 ? `<div class="ax-bar"><div class="ax-pills" role="group" aria-label="تصفية السجلّ بالنوع">
      ${[['', 'الكل'], ...kinds.map(k => [k, ACT[k]])].map(([k, w]) =>
        `<button type="button" class="ax-pill" data-k="${k}" aria-pressed="${logF === k}">${w}</button>`).join('')}
    </div></div>` : ''}
    ${rows.length ? `<div class="ax-log">${rows.map(logRow).join('')}</div>`
      : `<div class="ax-empty">لا سطر بعد — ولم يُغيَّر شيء منذ بُني السجلّ.</div>`}
    <p class="ax-foot">${logF
      ? `${AR(rows.length)} من ${AR(audit.length)} ${NW(audit.length,'سطر','سطران','أسطر','سطراً')}`
      : N(rows.length,'سطر','سطران','أسطر','سطراً')}</p>`;

  b.querySelectorAll('.ax-pill[data-k]').forEach(p => p.onclick = () => {
    logF = p.dataset.k; renderAudit();
    b.querySelector(`.ax-pill[data-k="${logF}"]`)?.focus();
  });
}

const WHEN = { year:'numeric', month:'numeric', day:'numeric', hour:'numeric', minute:'2-digit' };

function logRow(r){
  const b = r.before_state || {}, a = r.after_state || {};
  const list = x => (x || []).map(v => `<bdi>${esc(v)}</bdi>`).join(SEP);
  let what = '';
  if(r.action === 'role')
    what = `${esc(roleAr(b.role))} ← ${esc(roleAr(a.role))}`
         + (b.curator?.length ? `${SEP}وسُحب التنسيق: ${list(b.curator)}` : '');
  else if(r.action === 'curator')
    what = a.granted ? `مُنح${SEP}<bdi>${esc(a.granted)}</bdi>` : `سُحب${SEP}<bdi>${esc(b.revoked || '—')}</bdi>`;
  else if(r.action === 'subjects')
    what = `${list(b.subjects) || 'بلا مادّة'} ← ${list(a.subjects) || 'بلا مادّة'}`;

  return `<div class="ax-lr">
    <div class="ax-lt">
      <div class="ax-lm">
        <span class="ax-chip is-strong">${esc(ACT[r.action] || r.action)}</span>
        <span class="ax-who"><bdi>${esc(r.target_name || '—')}</bdi></span>
        ${what ? `<span class="ax-chg">${what}</span>` : ''}
      </div>
      <span class="ax-by"><bdi>${esc(r.actor_name || '—')}</bdi>${SEP}<time datetime="${escA(r.at)}">${
        esc(new Date(r.at).toLocaleString('ar-EG', WHEN))}</time></span>
    </div>
    ${r.note ? `<p class="ax-quote"><bdi>${esc(r.note)}</bdi></p>` : ''}
  </div>`;
}

/* ══════════ ④ المستجدات ══════════
   🎨 **ثلاثُ حالاتٍ بلا أخضرَ ولا أحمر** — والحكمُ من القاعدة (`status`) لا من هنا:
        ok   ⇐ سليم         محايدٌ خافت: لا يطلب عيناً
        warn ⇐ يحتاج نظراً  حدٌّ كهرمانيّ: «انتبه»
        bad  ⇐ عاجل         كهرمانيٌّ مصمت: «انتبه الآن» — والحالُ مكتوبةٌ بجانب اللون، فلا يُحمل عليه وحده
   والأخضرُ والأحمر حكمٌ على إجابةٍ وحدها (رأس base.css). */

const H = { bad:['is-urgent','عاجل', 0], warn:['is-look','يحتاج نظراً', 1], ok:['is-fine','سليم', 2] };
const hOf = s => H[s] || H.warn;

async function paintPulse(){
  const { data, error } = await api.adminHealth();
  /* القاعدةُ ترتّبها بالخطورة؛ والفرزُ هنا ثابتٌ يحفظ ترتيبَها داخل كلّ حال */
  const rows = (data || []).map((r, i) => [r, i])
    .sort((x, y) => hOf(x[0].status)[2] - hOf(y[0].status)[2] || x[1] - y[1]).map(x => x[0]);
  if(!error) { pulse = rows; setPulseBadge(); }

  /* 🔴 **الخلاصةُ تُعَدّ من الصفوف** — كان النموذجُ يكتب «٤ من ٧» وفي عيّنته خمسة */
  const need = rows.filter(r => r.status !== 'ok').length;
  const b = body();
  b.innerHTML = `
    ${errOf(error,'المستجدات')}
    ${rows.length ? `<div class="ax-stack">${rows.map(hRow).join('')}</div>`
      : '<div class="ax-empty">لا فحص — ولعلّ الملفّ <bdi dir="ltr">152</bdi> لم يُطبَّق.</div>'}
    ${rows.length ? `<p class="ax-foot">${need
      ? `${AR(need)} من ${AR(rows.length)} ${NW(rows.length,'فحص','فحصين','فحوص','فحصاً')} ${need === 1 ? 'يحتاج' : 'تحتاج'} نظراً`
      : 'الفحوص كلها سليمة'}</p>` : ''}`;

  /* 🆕 «الطلبات» تفتح الأعضاءَ مصفّاةً بمن ينتظر — وكان الزرُّ مرسوماً بلا فعل.
     والطلبُ يُنشئ الحسابَ على `pending_teacher` (`request_teacher`)، فالتصفيةُ نفسُها هي القائمة */
  b.querySelectorAll('[data-go="requests"]').forEach(x => x.onclick = () => {
    query = ''; roleF = 'pending_teacher'; pick = null; fb = null;
    refocus = '.ax-pill[data-r="pending_teacher"]';
    loadConsole('people');
  });
}

function setPulseBadge(){
  const el = document.getElementById('axPulseN');
  if(!el || !pulse) return;
  const n = pulse.filter(r => r.status !== 'ok').length;
  const urgent = pulse.some(r => r.status === 'bad');
  el.hidden = !n;
  el.classList.toggle('is-urgent', urgent);
  el.innerHTML = n ? `<span aria-hidden="true">${AR(n)}</span><span class="ax-sr">: ${
    N(n,'فحص','فحصان','فحوص','فحصاً')} ${n === 1 ? 'يحتاج' : n === 2 ? 'يحتاجان' : 'تحتاج'} نظراً</span>` : '';
}

function hRow(r){
  const [cls, word] = hOf(r.status);
  /* الأسماءُ تُعزل واحداً واحداً: أسماءُ جداولَ ودوالَّ لاتينيةٌ بين فواصلَ عربية */
  const names = r.detail ? String(r.detail).split(' · ').map(v => `<bdi>${esc(v)}</bdi>`).join(SEP) : '';
  return `<article class="ax-hc ${cls}">
    <div class="ax-hn">${AR(r.n)}</div>
    <div class="ax-hb">
      <div class="ax-hh"><span class="ax-hl">${esc(r.label)}</span>
        <span class="ax-chip ${cls === 'is-urgent' ? 'is-solid' : cls === 'is-look' ? 'is-warn' : ''}">${word}</span></div>
      ${r.why ? `<p class="ax-hw">${esc(r.why)}</p>` : ''}
      ${names ? `<p class="ax-hd">${names}</p>` : ''}
    </div>
    ${r.key === 'requests_pending' && r.n
      ? `<div class="ax-ha"><button type="button" class="ax-btn" data-go="requests">الطلبات</button></div>` : ''}
  </article>`;
}
