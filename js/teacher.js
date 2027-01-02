/* ══════════════════════════════════════════════════════════
   بيان — teacher.js
   لوحة المعلم: التصحيح المقالي والشفهي · القراءات الجهرية (ومعها التحليلُ الآليّ) · رسائل الطلاب · اختيار الموادّ

   ⚠️ عزل بيانات المعلمين مضمون في RLS عبر teaches()،
      لا في هذه الواجهة. لا تعتمد على تصفية الواجهة أماناً.

   🎨 الهيئةُ `.tx` (آخرُ screens.css): أرضٌ هادئة وبطاقاتٌ بيضاء كصفحتَي الطالب `.hm` و`.pm`.
      الأزرقُ لما يُضغط وحده · الكهرمانيُّ لما يستعجل (صوتٌ يُحذف خلال يوم · طالبٌ موقوف) · والباقي محايد.
      ولا أخضرَ ولا أحمرَ هنا: ليس في عمل المعلّم حكمٌ على إجابة.
   ══════════════════════════════════════════════════════════ */
import * as api from './api.js';
import { messageNav, wireMessages } from './contact.js';
import { S } from './state.js';
import { app, head, toast, esc, escA, fmt, AR, mmss, bubble, errBox, nav, BUILD, icon,
         refreshCounts, scrollTop, scrollBottom, N, plainErr } from './ui.js';
import { paragraphs, issueRows, noteDraft, mergeNote } from './reading_ai.js';

/* ═══════════ أدواتُ الهيئة ═══════════ */

/* سهمُ «افتح» — يشير يساراً: وجهةُ القراءة في صفحةٍ عربية */
const CHEV = `<svg class="tx-chev" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="M15 18l-6-6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const loading = (t = 'جار التحميل…') => `<div class="tx"><p class="tx-wait" role="status">${t}</p></div>`;
const back  = t => `<button class="tx-back" type="button" id="bk">→ ${t}</button>`;
const day   = d => new Date(d).toLocaleDateString('ar-EG');
/* رقمٌ عشريٌّ للعين: أرقامٌ هنديّة وفاصلةٌ عربيّة (٤٫٥) */
const arNum = v => AR(String(v)).replace('.', '٫');
/* وما يكتبه المعلّم يُقرأ بأيّ أرقامٍ كتبها: «٤٫٥» و«4.5» و«4,5» سواء — وإلّا صار Number('٤٫٥') ‎NaN‎ فحُفظ فراغاً بصمت */
const toNum = s => {
  const t = String(s ?? '').trim()
    .replace(/[٠-٩]/g, d => d.charCodeAt(0) - 0x660).replace(/[۰-۹]/g, d => d.charCodeAt(0) - 0x6F0)
    .replace(/[٫,،]/g, '.');
  return t === '' ? null : Number(t);
};
/* سطرُ الإفادة تحت الزرّ: حاضرٌ دائماً فارغاً، فيُعلن قارئُ الشاشة ما يُكتب فيه (`aria-live` لا يسمع عنصراً وُلد للتوّ) */
const SAY = id => `<p class="tx-say" id="${id}" role="status" aria-live="polite"></p>`;
const say = (id, msg, tone = '') => { const el = document.getElementById(id);
  if(el){ el.className = 'tx-say' + (tone ? ' ' + tone : ''); el.textContent = plainErr(msg || ''); } };

/* ═══════════ ① التصحيح ═══════════ */

/* 🔁 الوصفُ يقول ما تعرضه الشاشةُ كلُّه: كان «الإجابات المقالية…» وحدها، والشاشةُ فيها اختبارُ المستوى والقراءاتُ الجهريّة معها */
const DESK_SUB = 'ما ينتظرك من الطلاب: اختبار المستوى، والإجابات المقالية والشفهية، والقراءات الجهرية';   // 🔁 b325 · والشفهية (435)

export async function loadTeacher(){
  nav('grade'); head("لوحة المعلم — "+S.prof.full_name, DESK_SUB);
  app.innerHTML = loading();
  /* 🆕 b169 · والقراءاتُ الجهريّة معها بنداءٍ موازٍ — وفشلُها لا يحجب التصحيح
     🆕 b246 · واختبارُ المستوى كذلك (213): جلساتٌ تنتظر المعلّم، وفشلُها لا يحجب شيئاً */
  const [{ data, error }, rc, rd, pl] = await Promise.all([
    api.attemptsToGrade(S.user.id),
    api.recentAttempts(S.user.id).then(r => r, e => ({ error: e })),
    api.teacherReadings().then(r => r, e => ({ error: e })),
    api.placementAlerts().then(r => r, e => ({ error: e }))
  ]);

  /* 🔴 b393 · المنتظِرُ ما فيه سؤالٌ يقدّره المعلّم وحده، فيطابق الشارة. وما صُحّح آليّاً ليس عملاً ينتظر:
     يُطوى آخرَ القسم بلا عدد، ويبقى بابَ الملاحظة عليه (قِيس: الملاحظاتُ الثلاثُ المكتوبةُ كلُّها على اختباراتٍ آليّة).
     ⚠️ ولا يُطوى شيءٌ إن تعذّر جلبُ المنتظِر: ما لا يُعرف حالُه لا يُقال عنه «صُحّح آليّاً». */
  const wait = data || [], rest = rc?.data || [], waitIds = new Set(wait.map(a => a.id));
  const done = rest.filter(a => a.graded_at);
  const auto = error ? [] : rest.filter(a => !a.graded_at && !waitIds.has(a.id));
  /* الصفُّ زرٌّ لا ‎div‎ يُنقر: كان المقاليُّ لا يُفتح بلوحة المفاتيح */
  const card = (a,d)=>`<button type="button" class="tx-row tx-go${d?' is-done':''}" data-a="${a.id}">
      <span class="tx-rb"><span class="tx-nm">${esc(a.profiles?.full_name||'')}</span>
        <span class="tx-meta"><bdi>${esc(a.quizzes?.title||'')}</bdi> · ${AR(a.score)}/${AR(a.total)} (${AR(a.pct)}٪) · ${day(a.submitted_at)}</span></span>
      ${CHEV}</button>`;

  const plList = Array.isArray(pl?.data) ? pl.data : [];
  const rdList = Array.isArray(rd?.data) ? rd.data : [];
  const rdWait = rdList.filter(r => !r.noted && !r.deleted).length;
  /* شريطُ العدّ: ثلاثةُ أرقامٍ في النظرة الأولى، والرقمُ زرٌّ إلى قسمه حين يكون له قسم.
     وما تعذّر جلبُه لا رقمَ له — «٠» هناك خبرٌ كاذب. */
  const stat = (label, n, to) => n == null ? ''
    : n > 0 && to ? `<button type="button" class="tx-stat tx-go" data-to="${to}"><span class="tx-sl">${label}</span><span class="tx-sn">${AR(n)}</span></button>`
    : `<div class="tx-stat"><span class="tx-sl">${label}</span><span class="tx-sn">${AR(n)}</span></div>`;

  app.innerHTML = `<div class="tx tx-desk">
    ${errBox(error,'قائمة التصحيح')}${errBox(rc?.error,'المحاولات السابقة')}
    <div class="tx-stats">
      ${stat('اختبار المستوى', pl?.error ? null : plList.length, 'txPl')}
      ${stat('بانتظار التصحيح', error ? null : wait.length, 'txEs')}
      ${stat('قراءات تنتظر الاستماع', rd?.error ? null : rdWait, 'txRd')}
    </div>
    ${placementHtml(pl)}
    <section class="tx-sec" id="txEs" aria-labelledby="txEsH">
      <h2 class="tx-h" id="txEsH">بانتظار التصحيح${error ? '' : ` (${AR(wait.length)})`}</h2>
      ${wait.length?`<div class="tx-list">${wait.map(a=>card(a,false)).join("")}</div>`:error?'':'<p class="tx-empty">لا توجد محاولات معلّقة 🎉</p>'}
      ${done.length?`<h3 class="tx-h3">مُصحَّحة</h3><div class="tx-list">${done.slice(0,20).map(a=>card(a,true)).join("")}</div>`:''}
      ${auto.length?`<details class="tx-auto"><summary>اختبارات صُحّحت آلياً</summary>
        <p class="tx-hint">لا تحتاج درجة منك، ولك أن تكتب ملاحظة للطالب.</p>
        <div class="tx-list">${auto.map(a=>card(a,true)).join("")}</div></details>`:''}
    </section>
    ${readingsHtml(rd)}
    <p class="tx-foot">استُلم ${N(new Set([...wait, ...rest].map(a => a.id)).size,'صف','صفان','صفوف','صفاً')} من قاعدة البيانات · نسخة الواجهة <bdi>${BUILD}</bdi></p></div>`;

  app.querySelectorAll("[data-a]").forEach(el=>el.onclick=()=>openGrade(+el.dataset.a));
  app.querySelectorAll("[data-r]").forEach(el=>el.onclick=()=>openReading(+el.dataset.r));
  app.querySelectorAll("[data-pl]").forEach(b => b.onclick = () => placementAct(b));
  /* والقفزةُ إلى القسم تحمل التركيزَ معها: من يتنقّل بلوحة المفاتيح يبدأ من عنوانه */
  app.querySelectorAll("[data-to]").forEach(b => b.onclick = () => {
    const h = document.getElementById(b.dataset.to)?.querySelector('h2');
    if(!h) return;
    h.tabIndex = -1; h.scrollIntoView({ block:'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    h.focus({ preventScroll:true });
  });
}

/* ═══════════ ①أ اختبارُ المستوى — جلساتٌ تنتظر المعلّم (b246 · sql/213) ═══════════
   🔑 **في شاشة التصحيح لا في قسمٍ جديد** — بحجّة القراءات الجهريّة نفسِها (b169): عملُ طالبٍ ينتظر المعلّم.
      والجرسُ يدلّ عليها (`placement` في `my_counts` · سطرُه في `BELL`)، **وأوّلَ الشاشة**: الموقوفُ طالبٌ لا يتقدّم حتى يُستأنف.
   🔑 **يسكت البندُ بفعل المعلّم وحده** — الاستئنافُ للموقوفة (التمهيدُ من جديد)، و«إخفاء التنبيه» لمن انتهى عند R1 دون نجاحٍ
      في نصّ. لا علامةَ «قُرئت» تُطفئه بالمرور (قرارُ المالك: الجرس لا الرسائل).
   📌 والنصُّ محايد: لا جنسَ الطالب في البند — الفعلُ للاختبار (`توقّف`) أو مصدرٌ (`دون نجاح`).
   🎨 والموقوفُ بحدٍّ كهرمانيّ في طرفه: طالبٌ لا يتقدّم حتى يُستأنف — «انتبه» لا حكم. */
function placementHtml(pl){
  if(pl?.error) return errBox(pl.error, 'اختبار المستوى');
  const list = Array.isArray(pl?.data) ? pl.data : [];
  if(!list.length) return '';
  const row = a => {
    const paused = a.stage === 'paused';
    return `<div class="tx-row${paused ? ' is-och' : ''}">
      <div class="tx-rb">
        <div class="tx-nm">${esc(a.name || '')}</div>
        <div class="tx-meta">${paused ? 'توقّف عند التمهيد بعد محاولتين' : 'المستوى المبدئي <bdi>R1</bdi>، دون نجاح في أيّ نص'}
          · ${day(a.at)}</div>
      </div>
      <button type="button" class="tx-btn ${paused ? 'primary' : 'quiet'}" data-pl="${a.session}" data-act="${paused ? 'resume' : 'seen'}">${
        paused ? 'استئناف' : 'إخفاء التنبيه'}</button>
    </div>`;
  };
  return `<section class="tx-sec" id="txPl" aria-labelledby="txPlH">
    <h2 class="tx-h" id="txPlH">اختبار المستوى — بانتظارك (${AR(list.length)})</h2>
    ${list.some(a => a.stage === 'paused') ? '<p class="tx-hint">الاستئناف يفتح التمهيد من جديد.</p>' : ''}
    <div class="tx-list">${list.map(row).join('')}</div></section>`;
}

async function placementAct(b){
  b.disabled = true;
  const sid = +b.dataset.pl, resume = b.dataset.act === 'resume';
  const { data, error } = await (resume ? api.placementResume(sid) : api.placementSeen(sid));
  if(error || !data?.ok){ b.disabled = false; toast(error?.message || data?.error || 'تعذّر الحفظ'); return; }
  toast(resume ? 'فُتح الاختبار من جديد' : 'أُخفي التنبيه');
  refreshCounts();                 // الجرسُ ينقص بفعل المعلّم
  loadTeacher();
}

/* ═══════════ ①ب القراءات الجهرية (b169 · sql/175) ═══════════
   الطالبُ قرأ نصَّ الدرس بصوته (b164)، والمعلّمُ هنا يسمع ويكتب ملاحظته.
   🔑 **في شاشة التصحيح لا في قسمٍ جديد:** عملُ طالبٍ ينتظر المعلّم — كالمقاليّ.
      فلا رابطَ جديدَ ولا بندَ في القائمة، والمعلّمُ يجدها حيث يبحث عمّا ينتظره.
   🔑 **والوقتُ يحكم:** الصوتُ يُحذف بعد خمسة أيام (`173`)، والملاحظةُ تبقى.
      فالقائمةُ تقول كم بقي لكلّ قراءة — وما حُذف صوتُه يبقى في القائمة بلا مشغّل.
   📐 والملاحظةُ نصٌّ وحده — كودُ التشخيص للنطق ينتظر قراراً تربويّاً (رأس `175`). */
const READ_KEEP_DAYS = 5;            // حدُّ الكنّاس في `173` — غيّرتَه هناك؟ غيّره هنا

function readingsHtml(rd){
  if(rd?.error) return errBox(rd.error, 'القراءات الجهرية');
  const list = Array.isArray(rd?.data) ? rd.data : [];
  if(!list.length) return '';
  const wait = list.filter(r => !r.noted && !r.deleted);
  /* <bdi>: عنوانُ نصٍّ إنجليزيّ في سطرٍ عربيّ يقلب ترتيبَ الفواصل حوله (قِيس) — فيُعزل
     🎨 وسطرُ الوقت وسمٌ في طرف الصفّ: كهرمانيٌّ لما يُحذف صوتُه خلال يوم، ومحايدٌ لما سواه. وما انتهى أهدأ */
  const card = r => {
    const quiet = r.noted || r.deleted, hot = !quiet && leftUrgent(r.at);
    return `<button type="button" class="tx-row tx-go${quiet ? ' is-done' : ''}${hot ? ' is-och' : ''}" data-r="${r.id}">
      <span class="tx-rb"><span class="tx-nm">${esc(r.student || '')}</span>
        <span class="tx-meta"><bdi>${esc(r.text || '')}</bdi> · <bdi>${esc(r.subject || '')}</bdi> · ${day(r.at)}</span></span>
      <span class="tx-end"><span class="tx-tag${hot ? ' och' : ''}">${r.noted ? 'كُتبت ملاحظتك' : r.deleted ? 'حُذف الصوت' : leftLabel(r.at)}</span>${CHEV}</span>
    </button>`;
  };
  return `<section class="tx-sec" id="txRd" aria-labelledby="txRdH">
    <h2 class="tx-h" id="txRdH">القراءات الجهرية — ${wait.length ? 'تنتظر الاستماع (' + AR(wait.length) + ')' : 'لا شيء ينتظر'}</h2>
    <div class="tx-list">${list.map(card).join('')}</div></section>`;
}

/* كم يوماً بقي قبل حذف الصوت — بالساعات لا بالتقويم: الكنّاسُ يقيس العمرَ هكذا */
const leftDays   = at => READ_KEEP_DAYS - (Date.now() - new Date(at).getTime()) / 864e5;
const leftUrgent = at => leftDays(at) <= 1;
function leftLabel(at){
  const left = leftDays(at);
  if(left <= 1) return 'يُحذف الصوت خلال يوم';
  return 'يُحذف الصوت بعد ' + N(Math.floor(left), 'يوم', 'يومين', 'أيام', 'يوماً');
}

/* ── مشغّلُ الصوت ──
   🔑 **عنصرُ ‎<audio>‎ الحقيقيّ هو المحرّك**، والأزرارُ فوقه: التشغيلُ والموضعُ والسرعة.
   ⚠️ وتسجيلُ ‎webm‎ (‎MediaRecorder‎ · recorder.js) يصل بلا مدّة: ‎duration‎ لانهائيّةٌ حتى يُسمع إلى آخره.
      فالمؤشّرُ معطّلٌ حتى تُعرف المدّة، والزمنُ المنقضي يُكتب في الحالين — وهو ما كان يفعله المشغّلُ الأصليّ في Chrome. */
const PLAY  = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>';
const PAUSE = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor"/></svg>';
const RATES = [1, 1.25, 1.5];

/* 🆕 b325 · و`k` لاحقةُ المعرّفات: في المحاولة الواحدة قد يكون أكثرُ من سؤالٍ شفهيّ، ولكلٍّ مشغّلُه.
   والقراءةُ الجهريّة بلا لاحقة كما كانت. */
const playerHtml = (src, k = '') => `<div class="tx-player" id="txP${k}">
    <audio id="txA${k}" preload="metadata" src="${escA(src)}"></audio>
    <button class="tx-play" type="button" id="txPlay${k}" aria-label="تشغيل التسجيل">${PLAY}</button>
    <div class="tx-pt">
      <input class="tx-seek" type="range" id="txSeek${k}" min="0" max="0" step="0.1" value="0" aria-label="موضع الصوت" disabled>
      <div class="tx-times"><span id="txNow${k}">${AR('0:00')}</span><span id="txDur${k}">—</span></div>
    </div>
    <button class="tx-rate" type="button" id="txRate${k}" aria-label="سرعة التشغيل ١×">١×</button>
  </div>`;

function bindPlayer(k = ''){
  const au = document.getElementById('txA' + k);
  if(!au) return;
  const box = document.getElementById('txP' + k), btn = document.getElementById('txPlay' + k), seek = document.getElementById('txSeek' + k),
        now = document.getElementById('txNow' + k), dur = document.getElementById('txDur' + k), rate = document.getElementById('txRate' + k);
  let ri = 0, held = false;
  const setDur = () => {
    if(!Number.isFinite(au.duration) || au.duration <= 0) return;
    seek.max = au.duration; seek.disabled = false; dur.textContent = AR(mmss(Math.round(au.duration)));
  };
  au.addEventListener('loadedmetadata', setDur);
  au.addEventListener('durationchange', setDur);
  au.addEventListener('timeupdate', () => {
    now.textContent = AR(mmss(Math.floor(au.currentTime)));
    if(!held) seek.value = au.currentTime;
  });
  au.addEventListener('play',  () => { btn.innerHTML = PAUSE; btn.setAttribute('aria-label', 'إيقاف مؤقت'); box.classList.add('is-on');
    /* 🆕 b325 · صوتٌ واحدٌ في كلّ لحظة: تشغيلُ إجابةٍ شفهيّة يوقف أختَها في المحاولة نفسِها */
    document.querySelectorAll('.tx-player audio').forEach(x => { if(x !== au) x.pause(); }); });
  au.addEventListener('pause', () => { btn.innerHTML = PLAY;  btn.setAttribute('aria-label', 'تشغيل التسجيل'); box.classList.remove('is-on'); });
  au.addEventListener('ended', setDur);
  au.addEventListener('error', () => { box.outerHTML = '<p class="tx-gone" role="status">تعذّر تحميل الصوت</p>'; });
  btn.onclick = () => { if(au.paused) au.play().catch(() => {}); else au.pause(); };
  /* السحبُ لا يقفز بالمؤشّر تحت الإصبع: الموضعُ يُكتب من المؤشّر، والمؤشّرُ لا يُكتب من الموضع حتى يُرفع */
  seek.addEventListener('pointerdown', () => { held = true; });
  seek.addEventListener('pointerup',   () => { held = false; });
  seek.oninput = () => { au.currentTime = Number(seek.value); };
  rate.onclick = () => {
    ri = (ri + 1) % RATES.length; au.playbackRate = RATES[ri];
    const t = arNum(RATES[ri]) + '×';
    rate.textContent = t; rate.setAttribute('aria-label', 'سرعة التشغيل ' + t);
  };
}

export async function openReading(id){
  app.innerHTML = loading('جار الفتح…');
  const { data: r, error } = await api.teacherReading(id);
  if(error || !r){
    app.innerHTML = `<div class="tx">${back('قائمة التصحيح')}`
      + errBox(error || { message: 'لم تُوجد القراءة' }, 'فتح القراءة') + '</div>';
    document.getElementById("bk").onclick = loadTeacher; return;
  }
  /* الرابطُ الموقَّع بعد التحقّق — ولا يُطلب لصوتٍ حُذف */
  let src = null, urlErr = null;
  if(r.path){
    const { data: u, error: e2 } = await api.recordingUrl(r.path);
    src = u?.signedUrl || null; urlErr = e2;
  }

  head("القراءة الجهرية", r.student);
  /* 🔴 b174 · كان التقسيمُ خاماً فظهر سطرُ `[image: …]` حرفيّاً فوق النصّ — `paragraphs` تنزعه */
  const paras = paragraphs(r.body);
  const hot = src && leftUrgent(r.at);
  /* 📐 منضدةٌ بعمودين على الشاشة العريضة: ما يُسمع ويُقرأ يميناً، وما يُكتب يساراً ثابتاً معه — فالمعلّمُ يسمع ويكتب بلا تمرير.
        وتحت ٩٠٠ عمودٌ واحد بالترتيب نفسِه (`@container tx`) */
  app.innerHTML = `<div class="tx tx-wide">
    ${back('قائمة التصحيح')}
    <p class="tx-ctx"><bdi>${esc(r.text || '')}</bdi> · <bdi>${esc(r.subject || '')}</bdi> · ${new Date(r.at).toLocaleString('ar-EG')}</p>
    <div class="tx-bench">
      <div class="tx-main">
        <div class="tx-card tx-pad">
          ${src ? `${playerHtml(src)}<p class="tx-left${hot ? ' och' : ''}">${leftLabel(r.at)}</p>`
                : `<p class="tx-gone">${r.deleted ? 'حُذف الصوت بعد خمسة أيام، وتبقى ملاحظتك عند الطالب.'
                                                  : esc(plainErr('تعذّر تحميل الصوت' + (urlErr ? ' — ' + urlErr.message : '')))}</p>`}
        </div>
        <section class="tx-card tx-pad" aria-labelledby="txTxtH">
          <h2 class="tx-h3" id="txTxtH">النص الذي قرأه</h2>
          <div class="tx-read" dir="auto" tabindex="0" aria-labelledby="txTxtH">${
            paras.map(p => `<p>${esc(p)}</p>`).join('')}</div>
        </section>
      </div>
      <aside class="tx-side">
        <div id="rai"></div>
        <form class="tx-card tx-pad tx-form" id="txNote" novalidate>
          <label class="tx-lb" for="fb">ملاحظتك للطالب</label>
          <textarea class="tx-in" id="fb" rows="6" maxlength="1000" placeholder="ما أحسنه في القراءة، وما يحتاج تدريباً…">${esc(r.note || '')}</textarea>
          <div class="tx-under">
            <span>${r.noted_at ? `آخر حفظ: ${new Date(r.noted_at).toLocaleString('ar-EG')}` : ''}</span>
            <span id="txCnt" aria-hidden="true"></span>
          </div>
          <button class="tx-btn primary tx-full" type="submit" id="sv">حفظ وإرسال</button>
          ${SAY('txSay')}
        </form>
      </aside>
    </div></div>`;

  document.getElementById("bk").onclick = loadTeacher;
  const fbEl = document.getElementById("fb"), cnt = document.getElementById("txCnt");
  const count = () => { cnt.textContent = AR(fbEl.value.length) + ' / ' + AR(1000); };
  fbEl.addEventListener('input', count); count();
  document.getElementById("txNote").onsubmit = async e => {
    e.preventDefault();
    const fb = (fbEl.value || "").trim();
    if(!fb){ say('txSay', "ملاحظتك أولاً", 'och'); fbEl.focus(); return; }
    const b = document.getElementById("sv"); b.disabled = true; say('txSay', '');
    const { data, error: e3 } = await api.reviewReading(id, fb);
    if(e3 || !data?.ok){ b.disabled = false; say('txSay', e3?.message || data?.error || "تعذّر الحفظ", 'och'); return; }
    toast("أُرسلت الملاحظة");
    loadTeacher();
  };
  bindPlayer();
  scrollTop();
  mountAnalysis(id);
}

/* ═══════════ ①ج التحليلُ الآليّ — مسودةٌ لا يراها الطالب (b174 · sql/177) ═══════════
   Whisper يكتب ما سمعه، والمقارنةُ بنصّ الدرس بشيفرة (`reading-analyze`)، والمعلّمُ هنا
   يرى النتيجة بجوار الصوت **مسودةً لملاحظته** — يُدرجها فيُقِرّ أو يُعدّل، والطالبُ لا يرى
   إلّا ما أرسله المعلّم. فتُقاس الدقّةُ على أصوات الطلّاب قبل أن يقرأ أحدُهم حكماً آليّاً.
   🔑 **يُطلب حين يفتح المعلّمُ القراءة** لا حين يرفعها الطالب: لا يُحلَّل صوتٌ لن يسمعه أحد.
   🔑 **والمفتاحُ للمادّة** (`subjects.reading_ai`) مطفأٌ حتى تُسمّي الخصوصيةُ Cloudflare وتُحسم
      موافقةُ وليّ الأمر — ومطفأً لا لوحةَ ولا طلب. وما حُلّل قبلُ يُعرض (المفتاحُ يحكم الطلبَ لا العرض).
   📐 **واللوحةُ إضافةٌ لا شرط:** خطؤها صمت، والملاحظةُ تُكتب وتُرسَل بدونها كما كانت.
   ⏱️ والنتيجةُ تُقرأ كلَّ ٣ ثوانٍ حتى ٩٠ ثانية — ويقف الانتظارُ إن غادر المعلّمُ الشاشة.
   🎨 **واللوحةُ محايدة:** مُعينٌ لا حكم. فلا أخضرَ ولا أحمرَ ولا برقوقيّ — وكانت بلون التشخيص، وليست تشخيصاً.
      وأنواعُ المواضع بخطّها لا بلونها: الإبدالُ تسطيرٌ كهرمانيٌّ متقطّع · الحذفُ شطب · الزيادةُ تسطير. */
const KIND = { sub: 'إبدال', del: 'حذف', ins: 'زيادة' };
const POLL_MS = 3000, POLL_MAX = 30;

function mountAnalysis(id){
  const box = document.getElementById('rai');
  if(!box) return;
  let tries = 0, asked = false;
  const here = () => document.body.contains(box);

  const ask = async () => {
    asked = true;
    const { data: q, error } = await api.requestReadingAnalysis(id);
    if(!here()) return;
    if(error || !q || (q.status !== 'pending' && q.status !== 'ready')){ box.innerHTML = ''; return; }
    tries = 0; step();
  };

  const step = async () => {
    if(!here()) return;
    const { data: a, error } = await api.readingAnalysis(id);
    if(!here()) return;
    const st = error ? null : a?.status;
    if(st === 'ready'){ paintAnalysis(box, a); return; }
    if(st === 'none' && !asked){ ask(); return; }
    if(st === 'pending' || st === 'none'){
      if(++tries > POLL_MAX){
        box.innerHTML = raiNote('لم يكتمل التحليل بعد، ويظهر حين تُفتح القراءة مرة أخرى.');
        box.dataset.st = '';
        return;
      }
      /* اللوحةُ لا تُعاد كلَّ ثلاث ثوانٍ: إعادتُها تُعيد إعلانها لقارئ الشاشة في كلّ دورة */
      if(box.dataset.st !== 'wait'){ box.innerHTML = raiNote('جار التحليل الآلي…', '', true); box.dataset.st = 'wait'; }
      setTimeout(step, POLL_MS);
      return;
    }
    box.dataset.st = '';
    if(st === 'failed' && a.retry){
      box.innerHTML = raiNote('تعذّر التحليل الآلي.', '<button class="tx-btn quiet" type="button" id="rai-retry">إعادة المحاولة</button>');
      box.querySelector('#rai-retry').onclick = e => { e.currentTarget.disabled = true; asked = false; ask(); };
      return;
    }
    box.innerHTML = '';             // off · gone · failed بلا إعادة · لا صلاحية
  };
  step();
}

const raiHead = `<div class="tx-ai-h"><h2 class="tx-h3">التحليل الآلي</h2><span class="tx-tag">مسودة لا يراها الطالب</span></div>`;
const raiNote = (msg, extra = '', busy = false) => `<section class="tx-ai" aria-label="التحليل الآلي"${busy ? ' aria-busy="true"' : ''}>
    ${raiHead}
    ${busy ? '<div class="tx-sk" aria-hidden="true"><i></i><i></i><i></i></div>' : ''}
    <p class="tx-ai-note" role="status">${msg}</p>${extra ? `<div class="tx-ai-foot">${extra}</div>` : ''}
  </section>`;

/* الأرقامُ هنديّةٌ والفاصلةُ العشريّةُ عربيّة (٩٤٫٢٪) */
const pct = v => arNum(v) + '٪';

function paintAnalysis(box, a){
  box.dataset.st = '';
  const rows = issueRows(a.issues);
  const sum = [
    a.accuracy != null ? 'الدقة ' + pct(a.accuracy) : '',
    a.wpm != null ? N(a.wpm, 'كلمة', 'كلمتان', 'كلمات', 'كلمة') + ' في الدقيقة' : '',
    a.long_pauses == null ? '' : a.long_pauses
      ? N(a.long_pauses, 'وقفة طويلة', 'وقفتان طويلتان', 'وقفات طويلة', 'وقفة طويلة') : 'بلا وقفات طويلة'
  ].filter(Boolean);
  const at = r => r.next ? ` قبل <bdi>${esc(r.next)}</bdi>` : '';
  /* ‎mark/del/ins‎ لا ‎span‎: قارئُ الشاشة يقول «محذوف» و«مُدرَج» كما تقوله العينُ من الخطّ */
  const li = r => `<li><span class="tx-fk">${KIND[r.kind]}</span><span class="tx-fx">${
      r.kind === 'sub' ? `<mark class="tx-sub"><bdi>${esc(r.heard)}</bdi></mark> بدل <bdi>${esc(r.expected)}</bdi>`
    : r.kind === 'del' ? `<del><bdi>${esc(r.expected)}</bdi></del>${at(r)}`
    :                    `<ins><bdi>${esc(r.heard)}</bdi></ins>${at(r)}`}</span></li>`;

  box.innerHTML = `<section class="tx-ai" aria-label="التحليل الآلي">
      ${raiHead}
      ${sum.length ? `<p class="tx-ai-sum">${sum.join(' · ')}</p>` : ''}
      ${rows.length
        ? `<ul class="tx-ai-list">${rows.map(li).join('')}</ul>${a.more ? `<p class="tx-ai-note">ومواضع أخرى عددها ${AR(a.more)}</p>` : ''}`
        : '<p class="tx-ai-note">لم تسقط كلمة ولم تتبدل.</p>'}
      <div class="tx-ai-foot">
        <button class="tx-btn soft" type="button" id="rai-use">إدراج في الملاحظة</button>
        <p class="tx-ai-note">يلتقط الكلمات لا الأصوات، والحكم الأخير لأذنك.${a.lang === 'ar' ? ' والإعراب لا يقيسه.' : ''}</p>
      </div>
    </section>`;

  box.querySelector('#rai-use').onclick = e => {
    const fb = document.getElementById('fb');
    if(!fb) return;
    fb.value = mergeNote(fb.value, noteDraft(a));
    fb.dispatchEvent(new Event('input'));       // عدّادُ الأحرف يتبع ما أُدرج
    fb.focus();
    fb.setSelectionRange?.(fb.value.length, fb.value.length);
    e.currentTarget.disabled = true;            // نقرةٌ ثانيةٌ تُكرّر المسودةَ في الملاحظة
    toast('أُدرجت المسودة في الملاحظة');
  };
}

/* إجابةُ الطالب فقراتٍ كما كتبها — والفارغةُ تقول ذلك بدل صندوقٍ خالٍ */
const answerHtml = t => {
  const ps = String(t || '').split(/\n+/).map(s => s.trim()).filter(Boolean);
  return ps.length ? ps.map(p => `<p>${esc(p)}</p>`).join('') : '<p class="tx-none">— لم تُكتب —</p>';
};

// تشترك الجولة في رسم منضدة التصحيح وقراءة الرقم فقط. لا معرّف محاولة ولا إرسال فيها.
export { toNum as readGrade };
export function gradeBench({a, essays, kinds, voiceHtml, preview = false, auto = false}){
  return `
    <div class="tx-bench">
      <div class="tx-main">
        ${auto ? '<p class="tx-card tx-pad">صُحّح هذا الاختبار آلياً، وليس فيه سؤال ينتظر درجتك.</p>' : ''}
        ${essays.map((e, i)=>`
          <article class="tx-card tx-pad tx-q">
            <div class="tx-qb" dir="auto">${fmt(e.questions.body)}</div>${/* 🔁 b325 · dir=auto: سؤالٌ إنجليزيّ كانت نقطتُه تنقلب إلى أوّله */''}
            ${e.questions.kind === 'speaking' ? `<div class="tx-ans">${voiceHtml(e, i)}</div>`
              : `<div class="tx-ans" dir="auto">${answerHtml(e.essay_text)}</div>`}
          </article>`).join("")}
      </div>
      <aside class="tx-side tx-stick">
        <form class="tx-card tx-pad tx-form" id="txGrade" novalidate>
          ${auto ? '' : `<label class="tx-lb" for="es">درجة الأسئلة ${kinds}</label>
          <input class="tx-in tx-score" type="text" id="es" inputmode="decimal" autocomplete="off"
                 value="${a.essay_score==null ? '' : arNum(a.essay_score)}" placeholder="مثال: ٤٫٥">`}
          <label class="tx-lb" for="fb">ملاحظاتك للطالب</label>
          <textarea class="tx-in" id="fb" rows="8" placeholder="التشخيص والخطة العلاجية…">${esc(a.teacher_comment||'')}</textarea>
          <button class="tx-btn primary tx-full" type="submit" id="sv">${preview ? 'معاينة الملاحظة' : 'حفظ وإرسال'}</button>
          ${SAY('txSay')}
        </form>
      </aside>
    </div>`;
}

export async function openGrade(id){
  app.innerHTML = loading('جار الفتح…');
  const { data:a,   error:e1 } = await api.attempt(id);
  const { data:ans, error:e2 } = await api.attemptAnswers(id);
  if(e1 || !a){ app.innerHTML = `<div class="tx">${back('قائمة التصحيح')}`
    + errBox(e1 || {message:'لم تُوجد المحاولة'}, 'فتح المحاولة') + '</div>';
    document.getElementById("bk").onclick = loadTeacher; return; }

  /* 🆕 b325 · والشفهيُّ مع المقاليّ (435): كلاهما يقدّره المعلّمُ بدرجةٍ واحدة (`essay_score`)، وبترتيب الأسئلة.
     وجوابُ الشفهيّ معرّفُ تسجيله (`meta.rec`) ⇒ يُجلب صفُّه (المسارُ وتاريخُه) ثمّ رابطٌ موقَّعٌ لكلّ حيّ. */
  const essays = (ans||[]).filter(x=>x.questions?.kind==='essay' || x.questions?.kind==='speaking')
    .sort((x,y)=>x.questions.position-y.questions.position);
  const hasE = essays.some(x => x.questions.kind === 'essay'), hasS = essays.some(x => x.questions.kind === 'speaking');
  /* 🆕 b393 · اختبارٌ بلا مقاليٍّ ولا شفهيّ: ملاحظةٌ بلا خانة درجة. وتعذّرُ جلب الإجابات ليس منه — لا يُقال «آليّ» عمّا لم يُقرأ */
  const auto = !e2 && !essays.length;
  const kinds = hasE && hasS ? 'المقالية والشفهية' : hasS ? 'الشفهية' : 'المقالية';

  const recIds = essays.map(x => x.questions.kind === 'speaking' ? Number(x.meta?.rec) : NaN).filter(Number.isFinite);
  const { data: recs, error: e3 } = recIds.length ? await api.recordingsByIds(recIds) : { data: [] };
  const recOf = new Map((recs || []).map(r => [r.id, r]));
  const urlOf = new Map();
  await Promise.all((recs || []).filter(r => !r.deleted_at).map(async r => {
    const { data: u } = await api.recordingUrl(r.path).catch(() => ({}));
    if(u?.signedUrl) urlOf.set(r.id, u.signedUrl);
  }));

  /* إجابةُ السؤال الشفهيّ: مشغّلُ القراءة الجهريّة نفسُه وما بقي قبل حذف الصوت (`leftLabel`) — كهرمانيٌّ في يومه الأخير.
     ⚠️ وثلاثُ حالٍ بلا مشغّل تُقال بأسمائها: لم يُعتمد تسجيل · حذفه الكنّاسُ بعد أيامه · صفٌّ أو رابطٌ تعذّر.
     📐 وتُكتب بـ`tx-none` لا `tx-gone`: هي داخل مربّع الإجابة، و`tx-gone` مربّعٌ ثانٍ فيه (رُئي على الهاتف).
     والصفُّ الغائب ليس «حُذف»: الكنّاسُ يكتب `deleted_at` ولا يمحو الصفّ — فغيابُه حجبٌ أو خطأ، لا مرورُ أيام. */
  const voiceHtml = (e, i) => {
    const r = recOf.get(Number(e.meta?.rec));
    if(!e.meta?.rec) return '<p class="tx-none">— لم يُسجَّل —</p>';
    if(!r) return '<p class="tx-none">تعذّر تحميل الصوت</p>';
    if(r.deleted_at) return '<p class="tx-none">حُذف الصوت بعد خمسة أيام من تسجيله.</p>';
    const src = urlOf.get(r.id);
    if(!src) return '<p class="tx-none">تعذّر تحميل الصوت</p>';
    return `${playerHtml(src, '-' + i)}<p class="tx-left${leftUrgent(r.created_at) ? ' och' : ''}">${leftLabel(r.created_at)}</p>`;
  };

  head(auto ? 'ملاحظة على اختبار' : "تصحيح " + (hasE && hasS ? 'مقالي وشفهي' : hasS ? 'شفهي' : 'مقالي'), a.profiles?.full_name);
  /* 📐 المنضدةُ نفسُها: الإجاباتُ تُقرأ يميناً، والدرجةُ والملاحظةُ يساراً ثابتتين معها */
  app.innerHTML = `<div class="tx tx-wide">
    ${back('قائمة التصحيح')}
    <p class="tx-ctx"><bdi>${esc(a.quizzes?.title||'')}</bdi> · ${new Date(a.submitted_at).toLocaleString('ar-EG')}
      <span class="tx-tag">اختيار من متعدد: ${AR(a.score)}/${AR(a.total)} (${AR(a.pct)}٪)</span></p>
    ${errBox(e2,'الإجابات ' + kinds)}${errBox(e3,'تسجيلات الإجابات')}
    ${gradeBench({a, essays, kinds, voiceHtml, auto})}</div>`;

  document.getElementById("bk").onclick = loadTeacher;
  document.getElementById("txGrade").onsubmit = async ev=>{
    ev.preventDefault();
    const esEl = document.getElementById("es"), fbEl = document.getElementById("fb");
    const es = esEl ? toNum(esEl.value) : a.essay_score;
    const fb = (fbEl.value||"").trim();
    if(es != null && !Number.isFinite(es)){ say('txSay', 'الدرجة رقم، مثل ٤٫٥', 'och'); esEl.focus(); return; }
    if(!fb){ say('txSay', "ملاحظاتك أولاً", 'och'); fbEl.focus(); return; }
    const b = document.getElementById("sv"); b.disabled = true; say('txSay', '');
    const { error } = await api.saveGrade(id, es, fb, S.user.id);
    /* 🔁 والفشلُ يبقى في الشاشة: كان يعود إلى القائمة فيضيع ما كُتب */
    if(error){ b.disabled = false; say('txSay', "تعذّر الحفظ", 'och'); return; }
    toast("أُرسلت الملاحظات");
    refreshCounts();               // نقص المنتظِر ⇒ ينقص الجرس
    loadTeacher();
  };
  essays.forEach((e, i) => { if(e.questions.kind === 'speaking') bindPlayer('-' + i); });   // 🆕 b325
  scrollTop();
}

/* ═══════════ ② رسائل الطلاب ═══════════ */

export async function loadInbox({fromBell=false}={}){
  nav('inbox'); head('الرسائل');
  app.innerHTML = `<div class="bc-hub">
    ${messageNav('inbox')}
    <div class="tx tx-narrow">${loading()}</div></div>`;
  wireMessages();
  const list = app.querySelector('.tx-narrow');
  const { data, error } = await api.teacherInbox();
  if(!list.isConnected) return;

  const map = {};
  (data||[]).forEach(m=>{
    if(!map[m.student_id]) map[m.student_id] = { id:m.student_id,
      name:m.student?.full_name||'طالب', last:m.body, at:m.created_at, unread:0 };
    if(m.sender_role==='student' && !m.read_by_teacher) map[m.student_id].unread++;
  });
  const thr = Object.values(map).sort((a,b)=>b.unread-a.unread);
  if(fromBell && thr[0]?.unread && !thr[1]?.unread) return openThread(thr[0].id);

  /* 🎨 «جديد» كهرمانيّ: ما ينتظر ردّاً «انتبه» — لا أزرقَ (ليس اختياراً) ولا أخضر */
  list.innerHTML = `
    ${errBox(error,'رسائل الطلاب')}
    ${thr.length?`<div class="bc-entries">${thr.map(t=>`
      <button type="button" class="bc-entry" data-i="${escA(t.id)}">
        <span class="bc-avatar">${icon('chat')}</span>
        <span class="bc-preview"><strong dir="auto">${esc(t.name)}</strong>
          <small dir="auto">${esc(t.last)}</small></span>
        <span class="bc-meta"><small>${day(t.at)}</small>
          ${t.unread?`<span class="bdg soft">${AR(t.unread)}</span>`:''}</span>
        ${icon('back')}
      </button>`).join("")}</div>`:error?'':'<p class="tx-empty">لا توجد رسائل جديدة من الطلاب</p>'}`;

  app.querySelectorAll("[data-i]").forEach(el=>el.onclick=()=>openThread(el.dataset.i));
}

export async function openThread(sid){
  app.innerHTML = loading('جار الفتح…');
  const screen = app.firstElementChild;
  const { data, error } = await api.studentThread(sid);
  if(!screen.isConnected) return;

  head("محادثة", data?.[0]?.profiles?.full_name || '');
  /* 🎨 فقاعةُ المعلّم محايدةٌ أغمقُ درجة، وفقاعةُ الطالب بيضاء — والأزرقُ للزرّ وحده (`.tx .msg` في screens.css) */
  app.innerHTML = `<div class="tx tx-narrow">
    ${back('رسائل الطلاب')}
    ${errBox(error,'المحادثة')}
    <div class="tx-card tx-talk">
      <div class="tx-msgs">${(data||[]).map(m=>bubble(m,m.sender_role==='teacher')).join("")}</div>
      <form class="tx-compose" id="txReply" novalidate>
        <label class="tx-lb" for="rt">ردّك</label>
        <textarea class="tx-in" id="rt" rows="3" placeholder="ردُّك العلميّ…"></textarea>
        ${SAY('txSay')}
        <div class="tx-acts"><button class="tx-btn primary" type="submit" id="sr">إرسال الرد</button></div>
      </form>
    </div></div>`;
  document.getElementById("bk").onclick = loadInbox;
  document.getElementById("txReply").onsubmit = async ev=>{
    ev.preventDefault();
    const rt = document.getElementById("rt");
    const t = (rt.value||"").trim();
    if(!t){ say('txSay', "ردُّك أولاً", 'och'); rt.focus(); return; }
    const b = document.getElementById("sr"); b.disabled = true;
    const { error } = await api.sendMessage({
      studentId:sid, senderId:S.user.id, senderRole:'teacher', body:t });
    if(!b.isConnected) return;
    if(error){ b.disabled = false; say('txSay', "تعذّر الإرسال", 'och'); return; }   // ويبقى ما كُتب في الحقل
    toast("أُرسل الرد"); openThread(sid);
  };
  if(error || !data?.length) return;
  await api.teacherReadsThread(sid);
  refreshCounts();          // قُرئت رسائلُ هذا الطالب ⇒ ينقص الجرس
  if(document.getElementById("txReply")) scrollBottom();
}

/* ═══════════ ③ موادّ المعلم ═══════════ */

/* 🆕 b88 · السعة — تحكّمٌ ذاتيّ فوق `set_subject_capacity` (SQL 116).
   ⚠️ ولا تظهر إلا لمادّةٍ مختارةٍ **في القاعدة** لا في الشاشة: الحقل
      يُحدِّث صفَّ `teacher_subjects`، والصفَّ يُنشئه زرُّ «حفظ». فمادّةٌ
      نُقرت الآن لا صفَّ لها، ولا يُعرض حقلٌ لا يحفظ ما يُكتب فيه.
   🔒 و«أستقبل طلاباً» (`accepting`) خارجها عمداً: `list_mentors` تكتبه
      للطالب «اكتمل النصاب» — وهو خبرٌ كاذب لمعلّمٍ أغلق بابه وعنده
      متّسع. القرارُ مؤجَّلٌ في STATE ⑨، ولا يُفتح مفتاحٌ يُنتج كذبة.
   🎨 والحقلُ نصٌّ بأرقامٍ هنديّة لا ‎type=number‎ (ذاك يكتب ٢٠ بأرقامٍ لاتينيّة)، والحدّان في ‎min/max‎ كما كانا. */
const capBox = x => !x.chosen ? '' : `
      <label class="tx-cap" for="cap${x.id}">السعة
        <input class="tx-in tx-capin" type="text" inputmode="numeric" autocomplete="off" id="cap${x.id}"
               aria-label="سعة ${escA(x.name)} بعدد الطلاب" min="1" max="500"
               value="${AR(x.capacity ?? '')}" data-cap="${x.id}">
      </label>
      <span class="tx-capst" role="status" aria-live="polite"></span>`;

const MAX_SUBJECTS = 3;              // نصُّ الحدّ في التنبيه أعلاه، والحارسُ الحقّ في `set_my_subjects`

export async function loadMySubjects(){
  nav('mySubjects');
  /* 🔓 b139 · وسقط الوصف — **قرارُ صاحب المنصّة: حشوٌ وثقيلُ الصياغة.**
     وهو واحدٌ من ثلاثةٍ سقطت معاً، ومِعيارُها واحد: **وصفٌ يقول ما يقوله
     العنوانُ فوقه أو ما تراه العينُ تحته يُرفع، ووصفٌ يقول ما لا يُعرف
     من مكانٍ آخر يبقى** (كـ«الأضعف أوّلاً — الترتيب توجيه» في الأداء،
     و«اختبارات قائمة بذاتها — لا تتبع درساً ولا مقرَّراً» في أدوات القياس).
     📌 و«الموادّ التي فيها متابعتك للطلاب» شرحٌ لـ«موادّي» — ومصدران
        متتابعان يسمّيهما §٣ ركاكة. والمعلّمُ يعرف ما موادُّه.
     ⚠️ والفارغُ يُخفى ولا يُفرَّغ: `head()` تُسقط `.sub` حين تغيب. */
  head("موادّي", "");
  app.innerHTML = loading();

  const { data, error } = await api.listTeachableSubjects();
  if(error){ app.innerHTML = `<div class="tx">${errBox(error, 'التحميل')}</div>`; return; }
  const subs = data || [];
  const picked = new Set(subs.filter(x=>x.chosen).map(x=>x.id));
  const countText = () => `المختارة: ${AR(picked.size)} من ${AR(MAX_SUBJECTS)}`;

  /* b351 · تبقى كلّ مادة في مكانها حتى الحفظ. المحفوظة وحدها لها سعة،
     وفصلُها يتيح عرض مادتين في صفّ الهاتف من غير ضغط الحقل أو نقل الزرّ عند النقر.
     واسم العائلة مفتاح داخلي مثل science، وعدد الطلاب يظهر حيث للمعلم مادة أو طلاب. */
  const group = (items, title, cls) => !items.length ? '' : `
    <section class="tx-subgroup">
      <h2 class="tx-h">${title}</h2>
      <div class="tx-subs ${cls}">
      ${items.map(x=>`
      <div class="tx-subj${x.chosen?' is-on':''}">
        <button type="button" class="tx-pick" data-i="${x.id}" aria-pressed="${!!x.chosen}">
          <svg class="tx-check" width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
            <path d="m5 10 3.2 3.2L15 6.5" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          <span class="tx-rb"><span class="tx-nm"><bdi>${esc(x.name)}</bdi></span>
            ${/* 🆕 b88 · «السعة ٤٠» خرجت من هذا السطر: لمادّةٍ غير مختارة
                  لا صفَّ لها أصلاً، فالأربعون افتراضٌ في الدالّة لا رقمٌ
                  محفوظ — ورقمان لشيءٍ واحد يتفارقان. والسعةُ الآن في
                  حقلها، وهو موضعها الوحيد. */''}
            ${x.chosen || x.students > 0 ? `<span class="tx-meta">${x.students > 0
              ? N(x.students,'طالب','طالبان','طلاب','طالباً') : 'لا طلاب بعد'}</span>` : ''}
          </span>
        </button>
        ${capBox(x)}
      </div>`).join("")}
      </div>
    </section>`;

  /* 🎨 القاعدةُ في صدر الصفحة سطرٌ هادئ لا صندوقُ تحذير: معلومةٌ تُقرأ مرّة، لا خطرٌ ينتظر.
     والعدّادُ بجوار الحفظ كهرمانيٌّ حين يتجاوز الحدّ — «انتبه» قبل أن يردّ الحارسُ الحفظ */
  app.innerHTML = `<div class="tx">
    <p class="tx-lead">يمكنك اختيار ${AR(MAX_SUBJECTS)} مواد على الأكثر. تُحسب المادة مرة واحدة مهما تعددت الصفوف.
      يظهر اسمك للطلاب في قائمة معلمي كل مادة تختارها.</p>
    ${group(subs.filter(x=>x.chosen), 'المواد المحفوظة', 'tx-saved')}
    ${group(subs.filter(x=>!x.chosen), picked.size ? 'مواد أخرى' : 'المواد المتاحة', 'tx-available')}
    ${!subs.length?'<p class="tx-empty">لا توجد مواد بعد</p>':`
    <div class="tx-acts tx-savebar">
      <span class="tx-tag${picked.size > MAX_SUBJECTS ? ' och' : ''}" id="txCount" aria-live="polite">${countText()}</span>
      <button class="tx-btn primary" type="button" id="save">حفظ الاختيار</button>
      ${SAY('txSay')}
    </div>`}</div>`;

  if(!subs.length){ scrollTop(); return; }
  const cnt = document.getElementById('txCount');
  app.querySelectorAll(".tx-pick").forEach(el=>el.onclick=()=>{
    const id = Number(el.dataset.i);
    if(picked.has(id)) picked.delete(id); else picked.add(id);
    const on = picked.has(id), card = el.closest('.tx-subj');
    card.classList.toggle('is-on', on);
    el.setAttribute('aria-pressed', String(on));
    cnt.textContent = countText();
    cnt.classList.toggle('och', picked.size > MAX_SUBJECTS);
    say('txSay', '');
    /* 🆕 b88 · مادّةٌ رُفع اختيارُها سيحذف «حفظ» صفَّها — فضبطُ سعتها
       بعد ذلك كتابةٌ على ما سيُمحى. يُعطَّل الحقل ولا يُخفى: الاختفاء
       يُقرأ عطلاً، والتعطيلُ يُقرأ نتيجةً لما فعله المعلّم للتوّ. */
    card.querySelectorAll('input[data-cap]').forEach(i=>{ i.disabled = !on; });
  });
  /* الحقلُ خارج زرّ الاختيار — فالكتابةُ فيه لا تُلغي اختيارَ المادّة تحت إصبع المعلّم (كان يُمنع بإيقاف النقرة) */

  app.querySelectorAll("input[data-cap]").forEach(inp=>{
    inp.onchange = async ()=>{
      /* الحدّان يُقرآن من الحقل نفسه لا من رقمين مكتوبين هنا.
         والقاعدة تقصّ ثانيةً على كلّ حال (116) — فهذه راحةٌ لا حراسة. */
      const lo = Number(inp.min), hi = Number(inp.max);
      const v  = Math.min(hi, Math.max(lo, Math.round(toNum(inp.value) || lo)));
      inp.value = AR(v);
      const st = inp.closest('.tx-subj').querySelector('.tx-capst');
      const { data, error } = await api.setSubjectCapacity(Number(inp.dataset.cap), v, null);
      if(error){ st.textContent = plainErr(error); return; }
      /* 🔑 و116 تُرجع «هل مسّ التحديثُ صفّاً» — فالصمت لا يُصدَّق */
      if(!data){ st.textContent = "لم تُحفظ — ويُحفظ اختيار موادّك أولاً"; return; }
      st.textContent = `السعة الآن ${AR(v)}`;
    };
  });

  document.getElementById("save").onclick = async e=>{
    const b = e.currentTarget; b.disabled = true;
    const { data:r, error } = await api.setMySubjects([...picked]);
    if(error){ b.disabled = false; say('txSay', error.message, 'och'); return; }
    if(!r.ok){ b.disabled = false; say('txSay', r.error, 'och'); return; }
    toast("حُفظت موادّك"); loadMySubjects();
  };
  scrollTop();
}
