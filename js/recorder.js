/* ══════════════════════════════════════════════════════════
   بيان — recorder.js · القراءة الجهرية  (b164 · sql/174)

   يقرأ الطالبُ نصَّ الدرس بصوته وهو يقلّب الكتاب، ثمّ يسمع قراءته
   ويرسلها. وهو أوّلُ ما يُسجَّل في المنصّة (قرارُ المالك · ٢١ أكتوبر).
   🆕 b324 · وثانيه: إجابةُ السؤال الشفهيّ في الاختبار (`mountAnswer` · sql/435) — بالأدوات نفسِها.

   🎯 لماذا تُسمَع القراءةُ قبل إرسالها؟ — لأنّ أوّلَ مقوِّمٍ للنطق هو
      صاحبُه: من يسمع نفسَه يلتقط ما لا يلتقطه وهو يقرأ. فالمراجعةُ
      خطوةُ تعلّمٍ لا شكليّةُ واجهة، و«إعادة التسجيل» دعوةٌ إليها.

   🔒 ما وعدت به صفحةُ الخصوصية (§٢) يُنفَّذ هنا بحرفه:
      ① **لا يُطلب الميكروفون إلا بضغطة «بدء التسجيل»** — لا عند فتح
         الكتاب ولا عند فتح اللوحة. ② ويُغلَق المسارُ لحظةَ الإيقاف
         (`track.stop()`) فيختفي مؤشّرُ الميكروفون من المتصفّح.
      ③ والمسارُ في المخزن تُصدره القاعدة (`start_reading`) لا هذا الملفّ.

   📐 الوحدةُ لا تعرف المنصّة: النصوصُ (`t`) والنداءاتُ (`api`) تُمرَّر
      إليها من الجسر في student.js — فالعربيّةُ بـ`G()` هناك، وهنا لا
      نصَّ معروضاً واحداً. وما تحتها نقيٌّ يُقاس في node.
   ══════════════════════════════════════════════════════════ */

/* الأنواعُ التي يقبلها المخزن (sql/171) — بترتيب التفضيل:
   webm (كروم وإيدج) · ogg (فايرفوكس) · mp4 (سفاري) */
export const ACCEPT = ['audio/webm', 'audio/ogg', 'audio/mp4'];
const TRY = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus', 'audio/ogg', 'audio/mp4'];
const BITRATE = 48000;      // كلامٌ لا موسيقى: ٤٨ ك.ب/ث تكفي، وخمسُ دقائق ≈ ١٫٨ م.ب
const MIN_SEC = 2;          // أقصرُ من ثانيتين ⇒ ضغطةٌ خاطئة لا قراءة
const UPLOAD_WINDOW = 14 * 60e3;   // المسارُ يُقبل رفعُه ١٥ دقيقة (sql/171) — وهامشُ دقيقة

/* ═══════════ أدواتٌ نقيّة ═══════════ */

/** النوعُ بلا معاملاته: 'audio/webm;codecs=opus' ⇒ 'audio/webm' */
export const baseMime = m => String(m || '').split(';')[0].trim().toLowerCase();

/** أوّلُ نوعٍ يدعمه المتصفّح من TRY، أو null. `isSupported` يُمرَّر للقياس. */
export function pickMime(isSupported){
  for(const m of TRY){
    try { if(isSupported(m)) return m; } catch(e){}
  }
  return null;
}

/** أيُسجِّل هذا المتصفّح أصلاً؟ — يُسأل قبل أن يظهر الزرّ */
export function canRecord(w = globalThis){
  return !!(w?.navigator?.mediaDevices?.getUserMedia && w?.MediaRecorder
            && pickMime(m => w.MediaRecorder.isTypeSupported(m)));
}

/** ٧٥ ثانية ⇒ «1:15» — والأرقامُ تُمرَّر (هنديّةٌ في العربيّة) */
export const clock = (sec, num = String) => {
  const s = Math.max(0, Math.floor(sec));
  return num(Math.floor(s / 60)) + ':' + num(String(s % 60).padStart(2, '0'));
};

/** كم يوماً مضى على التاريخ — بالتقويم لا بالساعات («أمس» يبدأ بعد منتصف الليل) */
export function daysAgo(iso, now = new Date()){
  const d = new Date(iso);
  if(isNaN(d)) return null;
  const a = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  const b = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.max(0, Math.round((b - a) / 864e5));
}

/** سببُ فشل getUserMedia ⇒ مفتاحُ رسالة */
export function micError(e){
  const n = e?.name || '';
  if(n === 'NotAllowedError' || n === 'SecurityError') return 'denied';
  if(n === 'NotFoundError' || n === 'OverconstrainedError') return 'nomic';
  return 'micfail';
}

/* ═══════════ الواجهة ═══════════ */

const svg = d => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor"
  stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICO = {
  mic:  svg('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/>'),
  stop: svg('<rect x="6.5" y="6.5" width="11" height="11" rx="2"/>'),
};
/* 🆕 b235 · أيقونةُ الميكروفون لشريط «التدرّب بصوتك» (`lines_player.js`) — من هنا لا نسخةً ثالثة */
export const MIC_ICON = ICO.mic;

const esc = s => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * يركّب القراءةَ الجهريّة: زرٌّ في شريط الكتاب، ولوحةٌ تحته.
 * @param {HTMLElement} slot  موضعُ الزرّ (ctl.slot في book.js)
 * @param {HTMLElement} sheet موضعُ اللوحة (تحت الكتاب)
 * @param {object} o
 *   itemId · t (النصوص) · num (الأرقام) · dir · privacyUrl
 *   info  — ما أعادته my_reading: { recent:[{at,deleted}], max_seconds }
 *   api   — { start(itemId, mime) ⇒ {data,error} · upload(path, blob, mime) ⇒ {error} }
 *   busy(on) — يُنادى عند بدء التسجيل وانتهائه (يُسكت صوتَ الكتاب)
 */
export function mountReading(slot, sheet, o){
  const t = o.t, num = o.num || String;
  const maxSec = Math.min(Number(o.info?.max_seconds) || 300, 600);

  let state = 'idle';          // idle · open · asking · rec · review · sending · sent · error
  let stream = null, rec = null, chunks = [], mime = null;
  let t0 = 0, timer = 0, secs = 0;
  let blob = null, url = null;
  let pending = null;          // { path, at } — مسارٌ صدر ولم يكتمل رفعُه
  let errKey = null, errText = '';
  let recent = Array.isArray(o.info?.recent) ? o.info.recent.slice() : [];

  /* ── الزرّ ── */
  slot.innerHTML = `<button type="button" class="bk-btn sm pill ra-btn" aria-pressed="false"
      aria-label="${esc(t.name)}">${ICO.mic}<span class="bk-lbl">${esc(t.name)}</span></button>`;
  const btn = slot.querySelector('button');
  /* 🆕 b169 · نقطةٌ على الزرّ حين يكون للمعلّم ملاحظة — وإلّا بقيت في لوحةٍ لا تُفتح.
     وتسقط عند أوّل فتح: رآها. */
  if(recent.some(x => x?.note)) btn.classList.add('has-note');
  btn.onclick = () => {
    btn.classList.remove('has-note');
    if(state === 'rec') return stop();
    if(state === 'idle' || state === 'sent'){ state = 'open'; draw(); reveal(); }
    else reveal();
  };

  /* ── اللوحة ── */
  sheet.classList.add('ra');
  sheet.dir = o.dir || 'rtl';
  sheet.addEventListener('click', e => {
    const a = e.target.closest('[data-ra]')?.dataset.ra;
    if(!a) return;
    if(a === 'start') start();
    else if(a === 'stop') stop();
    else if(a === 'send') send();
    else if(a === 'again'){ discard(); start(); }
    else if(a === 'close'){ discard(); state = 'idle'; draw(); }
  });

  function reveal(){ try { sheet.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch(e){} }

  const lastLine = () => {
    const r = recent[0];
    if(!r) return '';
    const d = daysAgo(r.at);
    return d == null ? '' : `<p class="ra-last">${esc(t.last(d))}</p>`;
  };

  /* 🆕 b169 · ملاحظةُ المعلّم على أحدث قراءةٍ كُتب عليها (sql/175) — تبقى بعد
     حذف الصوت، وهي «الأثرُ» الذي وعدت به الخصوصية. وتُقرأ قبل القراءة التالية:
     فيها ما يُنتبه إليه، وهذا موضعُها. */
  const noteLine = () => {
    const r = recent.find(x => x?.note);
    return r ? `<div class="ra-tnote"><b>${esc(t.teacherNote)}</b><p dir="auto">${esc(r.note)}</p></div>` : '';
  };

  function draw(){
    btn.setAttribute('aria-pressed', state === 'rec' ? 'true' : 'false');
    btn.classList.toggle('rec', state === 'rec');
    btn.innerHTML = state === 'rec'
      ? `${ICO.stop}<span class="bk-lbl ra-clock" dir="ltr">${clock(secs, num)}</span>`
      : `${ICO.mic}<span class="bk-lbl">${esc(t.name)}</span>`;
    btn.setAttribute('aria-label', state === 'rec' ? t.stop : t.name);

    if(state === 'idle'){ sheet.hidden = true; sheet.innerHTML = ''; return; }
    sheet.hidden = false;
    const head = `<div class="ra-head"><b>${esc(t.name)}</b>
        <button type="button" class="ra-x" data-ra="close" aria-label="${esc(t.close)}">×</button></div>`;
    let body = '';
    if(state === 'open' || state === 'asking'){
      body = `<p>${esc(t.intro)}</p>
        <p class="ra-note">${esc(t.privacy)}
          <a href="${esc(o.privacyUrl || '/privacy.html')}" target="_blank" rel="noopener">${esc(t.privacyLink)}</a></p>
        ${noteLine()}
        ${lastLine()}
        <div class="ra-btns"><button type="button" class="btn primary" data-ra="start"
          ${state === 'asking' ? 'disabled' : ''}>${state === 'asking' ? '…' : esc(t.start)}</button></div>`;
    }
    else if(state === 'rec'){
      body = `<p class="ra-live"><span class="ra-dot" aria-hidden="true"></span>${esc(t.recording)}
          <span class="ra-clock" dir="ltr">${clock(secs, num)}</span></p>
        <p class="ra-note">${esc(t.turnPages)}</p>
        <div class="ra-btns"><button type="button" class="btn primary" data-ra="stop">${esc(t.stop)}</button></div>`;
    }
    else if(state === 'review' || state === 'sending'){
      body = `<p>${esc(t.review)}</p>
        <audio class="ra-audio" controls preload="metadata" src="${url}"></audio>
        <div class="ra-btns">
          <button type="button" class="btn primary" data-ra="send" ${state === 'sending' ? 'disabled' : ''}>${
            state === 'sending' ? '…' : esc(pending ? t.retry : t.send)}</button>
          <button type="button" class="btn ghost" data-ra="again" ${state === 'sending' ? 'disabled' : ''}>${esc(t.again)}</button>
        </div>`;
    }
    else if(state === 'sent'){
      body = `<p class="ra-done">${esc(t.sent)}</p>
        <div class="ra-btns"><button type="button" class="btn ghost" data-ra="close">${esc(t.close)}</button></div>`;
    }
    else if(state === 'error'){
      body = `<p class="ra-err">${esc(errKey ? t[errKey] : errText)}</p>
        <div class="ra-btns"><button type="button" class="btn ghost" data-ra="close">${esc(t.close)}</button></div>`;
    }
    sheet.innerHTML = `<div class="ra-in" aria-live="polite">${head}${body}</div>`;
  }

  /* ── التسجيل ── */
  async function start(){
    discard();
    state = 'asking'; draw();
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    } catch(e){
      stream = null; errKey = micError(e); state = 'error'; draw(); return;
    }
    if(!slot.isConnected){ release(); return; }      // غادر الكتابَ وهو ينتظر الإذن

    const want = pickMime(m => MediaRecorder.isTypeSupported(m));
    try { rec = new MediaRecorder(stream, { mimeType: want, audioBitsPerSecond: BITRATE }); }
    catch(e){ rec = new MediaRecorder(stream); }
    mime = baseMime(rec.mimeType || want);
    chunks = [];
    rec.ondataavailable = e => { if(e.data?.size) chunks.push(e.data); };
    rec.onstop = finish;
    rec.start(1000);
    t0 = performance.now(); secs = 0;
    o.busy?.(true);
    state = 'rec'; draw();
    timer = setInterval(tick, 250);
  }

  function tick(){
    if(!slot.isConnected){ cancel(); return; }       // غادر الكتابَ وهو يسجّل ⇒ لا يبقى الميكروفون
    const s = (performance.now() - t0) / 1000;
    if(Math.floor(s) !== Math.floor(secs)){
      secs = s;
      const c = clock(secs, num);
      btn.querySelector('.ra-clock')?.replaceChildren(c);
      sheet.querySelector('.ra-clock')?.replaceChildren(c);
    }
    secs = s;
    if(secs >= maxSec) stop(true);
  }

  function stop(hitMax){
    if(state !== 'rec' || !rec) return;
    clearInterval(timer); timer = 0;
    secs = (performance.now() - t0) / 1000;
    if(hitMax) o.toast?.(t.max);
    try { rec.stop(); } catch(e){ finish(); }
  }

  function finish(){
    release();
    o.busy?.(false);
    if(!slot.isConnected) return;
    if(secs < MIN_SEC || !chunks.length){ errKey = 'short'; state = 'error'; draw(); return; }
    blob = new Blob(chunks, { type: mime });
    chunks = [];
    url = URL.createObjectURL(blob);
    pending = null;
    state = 'review'; draw(); reveal();
  }

  /** يُغلق الميكروفون — فيختفي مؤشّرُه من المتصفّح فوراً */
  function release(){
    stream?.getTracks().forEach(tr => { try { tr.stop(); } catch(e){} });
    stream = null;
  }

  function cancel(){
    clearInterval(timer); timer = 0;
    if(rec){ rec.onstop = null; try { rec.stop(); } catch(e){} }
    rec = null; chunks = [];
    release();
    o.busy?.(false);
  }

  function discard(){
    if(url){ URL.revokeObjectURL(url); url = null; }
    blob = null; pending = null; errKey = null; errText = '';
  }

  /* ── الإرسال: مسارٌ من القاعدة ثمّ رفعٌ إليه ── */
  async function send(){
    if(!blob || state === 'sending') return;
    if(!ACCEPT.includes(mime)){ errText = t.badType; errKey = null; state = 'error'; draw(); return; }
    state = 'sending'; draw();

    /* مسارٌ صدر ولم يُرفع إليه (فشلٌ سابق) يُعاد استعمالُه ما دام في نافذته —
       فإعادةُ المحاولة لا تأكل من حدّ اليوم (٥). */
    if(!pending || Date.now() - pending.at > UPLOAD_WINDOW){
      const { data, error } = await o.api.start(o.itemId, mime);
      if(error || !data?.ok){ return failed(data?.error || error?.message || ''); }
      if(blob.size > (data.max_bytes || Infinity)){ return failed(t.tooBig); }
      pending = { path: data.path, at: Date.now() };
    }
    const { error: e2 } = await o.api.upload(pending.path, blob, mime);
    if(e2) return failed(e2.message || '');

    recent.unshift({ at: new Date().toISOString(), deleted: false });
    discard();
    state = 'sent'; draw();
  }

  function failed(msg){
    o.toast?.(t.fail + (msg ? ' — ' + msg : ''));
    state = 'review'; draw();
  }

  draw();
  return { get state(){ return state; }, stop: cancel };
}

/**
 * 🆕 b324 · السؤالُ الشفهيّ (sql/435): يجيب الطالبُ بصوته **داخل بطاقة السؤال**.
 *
 * 🔑 **والمسلكُ مسلكُ القراءة الجهريّة بعينه:** يُسمَع التسجيلُ قبل اعتماده، **ولا يُرفع إلا ما اعتمده
 *    صاحبُه** — فالمحاولاتُ التي أعادها لا تغادر جهازه، ولا يسمعها معلّمُه. والمسارُ من القاعدة
 *    (`start_recording`) يُطلب عند الاعتماد لا عند البدء: كلُّ طلبٍ يأكل من حدّ اليوم (خمسةٌ للسؤال).
 * 🔑 **والإجابةُ هي ما اعتُمد** (`o.onChange`) — تسجيلٌ سُمع ولم يُعتمد لا يُرسل مع الاختبار،
 *    وتنبيهُ الفراغ يقول ذلك. وتسجيلٌ جديد لا يمحو المعتمَد حتى يُعتمد هو: «إبقاء السابق» يردّه.
 * 🔒 وما وعدت به الخصوصيّة هنا كما هناك: الميكروفون بضغطة، ويُغلق لحظةَ الإيقاف. **وسؤالٌ غاب عن
 *    النظر** (بطاقةٌ أُخفيت بالتنقّل) يوقف تسجيلَه — فلا يبقى الميكروفون يعمل وصاحبُه في سؤالٍ آخر.
 *
 * @param {HTMLElement} host موضعُ المسجِّل (`.spk` في البطاقة · render_q.js)
 * @param {object} o
 *   qid · t (النصوص) · num (الأرقام) · maxSec · privacyUrl · toast
 *   saved — { id, path } تسجيلٌ اعتُمد من قبل (مسودّةٌ تُستأنف) · أو null
 *   api   — { start(qid, mime) ⇒ {data,error} · upload(path, blob, mime) ⇒ {error} · url(path) ⇒ {data,error} }
 *           وغيابُه معاينةُ المؤلّف: يُسجَّل ويُسمع ولا يُرفع شيء.
 *   onStart() — بدأ التسجيل (زمنُ السؤال) · onChange({ id, path }) — اعتُمد تسجيل
 */
export function mountAnswer(host, o){
  const t = o.t, num = o.num || String, live = !!o.api;
  const maxSec = Math.min(Number(o.maxSec) || 180, 600);

  let state = o.saved?.id ? 'kept' : 'idle';   // idle · asking · rec · review · sending · kept
  let stream = null, rec = null, chunks = [], mime = null;
  let t0 = 0, timer = 0, secs = 0;
  let blob = null, url = null;                  // المحاولةُ الجارية — على الجهاز وحده
  let pending = null;                           // { id, path, at } — مسارٌ صدر ولم يكتمل رفعُه
  let kept = o.saved?.id ? { id: o.saved.id, path: o.saved.path || '' } : null;
  let keptUrl = null, keptAsked = false;        // صوتُ المعتمَد: من المحاولة نفسِها، أو رابطٌ موقَّع لمسودّةٍ استُؤنفت
  let msg = '';                                  // سطرُ خطأ فوق الحال — يزول مع أوّل فعل

  let touched = false;                           // لمسه صاحبُه — فالتركيزُ يتبع أزرارَه (`draw`)
  host.classList.add('spk');
  host.addEventListener('click', e => {
    const a = e.target.closest('[data-spk]')?.dataset.spk;
    if(!a) return;
    touched = true;
    if(a === 'start') start();
    else if(a === 'stop') stop();
    else if(a === 'keep') send();
    else if(a === 'again'){ drop(); start(); }
    else if(a === 'old'){ drop(); msg = ''; state = 'kept'; draw(); }
  });

  const say = s => esc(s);
  const btn = (act, cls, label, off) =>
    `<button type="button" class="${cls}" data-spk="${act}"${off ? ' disabled' : ''}>${label}</button>`;

  function draw(){
    const err = msg ? `<p class="spk-err" role="alert">${say(msg)}</p>` : '';
    let body = '';
    if(state === 'idle' || state === 'asking'){
      body = canRecord()
        ? `<div class="spk-go">${btn('start', 'spk-mic', `${ICO.mic}<span>${state === 'asking' ? '…' : say(t.start)}</span>`, state === 'asking')}</div>
           <p class="spk-note">${say(t.privacy)}
             <a href="${esc(o.privacyUrl || '/privacy.html')}" target="_blank" rel="noopener">${say(t.privacyLink)}</a></p>`
        : `<p class="spk-err">${say(t.noRec)}</p>`;
    }
    else if(state === 'rec'){
      body = `<div class="spk-live"><span class="spk-dot" aria-hidden="true"></span><b>${say(t.recording)}</b>
          <span class="spk-clock" dir="ltr">${clock(secs, num)}</span></div>
        <div class="spk-go">${btn('stop', 'spk-mic on', `${ICO.stop}<span>${say(t.stop)}</span>`)}</div>`;
    }
    else if(state === 'review' || state === 'sending'){
      const busy = state === 'sending';
      body = `<p class="spk-say">${say(live ? t.review : t.preview)}</p>
        <audio class="spk-audio" controls preload="metadata" src="${url}"></audio>
        <div class="spk-btns">${live ? btn('keep', 'qz-btn', busy ? '…' : say(pending ? t.retry : t.keep), busy) : ''}
          ${btn('again', 'qz-quiet', say(t.again), busy)}${kept ? btn('old', 'qz-quiet', say(t.old), busy) : ''}</div>`;
    }
    else if(state === 'kept'){
      if(!keptUrl && !keptAsked && kept?.path && live){ keptAsked = true; fetchKept(); }
      body = `<p class="spk-ok"><span aria-hidden="true">✔</span> ${say(t.kept)}</p>
        ${keptUrl ? `<audio class="spk-audio" controls preload="metadata" src="${keptUrl}"></audio>` : ''}
        <div class="spk-btns">${btn('again', 'qz-quiet', say(t.again))}</div>`;
    }
    /* ♿ الزرُّ المضغوط يُهدم مع الرسم — فالتركيزُ ينتقل إلى أوّل زرٍّ قائم، ما دام في المسجِّل أو ضاع منه
       (زرٌّ عُطّل فسقط التركيزُ إلى الصفحة). ورسمٌ متأخّر والطالبُ في موضعٍ آخر لا يسحبه إليه. */
    const had = touched && (host.contains(document.activeElement) || document.activeElement === document.body);
    host.innerHTML = `<div class="spk-in" aria-live="polite">${err}${body}</div>`;
    if(had) host.querySelector('button:not([disabled])')?.focus({ preventScroll: true });
  }

  async function fetchKept(){
    const { data } = await o.api.url(kept.path).catch(() => ({}));
    if(data?.signedUrl && state === 'kept' && !keptUrl){ keptUrl = data.signedUrl; draw(); }
  }

  /* ── التسجيل ── */
  async function start(){
    if(state === 'rec' || state === 'asking' || state === 'sending') return;
    drop(); msg = '';
    state = 'asking'; draw();
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    } catch(e){
      stream = null; return fail(t[micError(e)]);
    }
    if(!host.isConnected){ release(); return; }      // غادر الصفحةَ وهو ينتظر الإذن

    const want = pickMime(m => MediaRecorder.isTypeSupported(m));
    try { rec = new MediaRecorder(stream, { mimeType: want, audioBitsPerSecond: BITRATE }); }
    catch(e){ rec = new MediaRecorder(stream); }
    mime = baseMime(rec.mimeType || want);
    chunks = [];
    rec.ondataavailable = e => { if(e.data?.size) chunks.push(e.data); };
    rec.onstop = finish;
    rec.start(1000);
    t0 = performance.now(); secs = 0;
    o.onStart?.();
    state = 'rec'; draw();
    timer = setInterval(tick, 250);
  }

  function tick(){
    if(!host.isConnected){ cancel(); return; }        // صفحةٌ أخرى رُسمت ⇒ لا يبقى الميكروفون
    if(host.closest('[hidden]')){ stop(); return; }   // سؤالٌ آخر في النظر ⇒ يتوقّف، والمحاولةُ تنتظره
    const s = (performance.now() - t0) / 1000;
    if(Math.floor(s) !== Math.floor(secs)) host.querySelector('.spk-clock')?.replaceChildren(clock(s, num));
    secs = s;
    if(secs >= maxSec) stop(true);
  }

  function stop(hitMax){
    if(state !== 'rec' || !rec) return;
    clearInterval(timer); timer = 0;
    secs = (performance.now() - t0) / 1000;
    if(hitMax) o.toast?.(t.max);
    try { rec.stop(); } catch(e){ finish(); }
  }

  function finish(){
    release(); rec = null;
    if(!host.isConnected) return;
    if(secs < MIN_SEC || !chunks.length){ chunks = []; return fail(t.short); }
    blob = new Blob(chunks, { type: mime });
    chunks = [];
    url = URL.createObjectURL(blob);
    pending = null;
    state = 'review'; draw();
  }

  function release(){
    stream?.getTracks().forEach(tr => { try { tr.stop(); } catch(e){} });
    stream = null;
  }

  function cancel(){
    clearInterval(timer); timer = 0;
    if(rec){ rec.onstop = null; try { rec.stop(); } catch(e){} }
    rec = null; chunks = [];
    release();
  }

  /** تُسقَط المحاولةُ الجارية — والمعتمَدُ وصوتُه باقيان */
  function drop(){
    if(url && url !== keptUrl) URL.revokeObjectURL(url);
    url = null; blob = null; pending = null;
  }

  /** خطأٌ يُقال فوق ما كان: المعتمَدُ إن وُجد، وإلّا زرُّ البدء */
  function fail(text){
    msg = text || '';
    state = kept ? 'kept' : 'idle'; draw();
  }

  /* ── الاعتماد: مسارٌ من القاعدة ثمّ رفعٌ إليه ── */
  async function send(){
    if(!blob || state !== 'review' || !live) return;
    if(!ACCEPT.includes(mime)){ msg = t.badType; draw(); return; }
    msg = ''; state = 'sending'; draw();

    /* مسارٌ صدر ولم يُرفع إليه يُعاد استعمالُه ما دام في نافذته — فإعادةُ المحاولة لا تأكل من حدّ اليوم */
    if(!pending || Date.now() - pending.at > UPLOAD_WINDOW){
      const { data, error } = await o.api.start(o.qid, mime).catch(e => ({ error: e }));
      if(error) console.warn('[بيان · start_recording]', error.message || error);
      if(error || !data?.ok) return sendFailed(data?.error || '');
      if(blob.size > (data.max_bytes || Infinity)) return sendFailed(t.tooBig);
      pending = { id: data.id, path: data.path, at: Date.now() };
    }
    /* ونصُّ المخزن إنجليزيٌّ تقنيّ («Failed to fetch» …) لا يُفيد الطالب — فيُقال له الاتصال، ويبقى النصُّ للطرف.
       ورسائلُ القاعدة أعلاه عربيّةٌ مكتوبةٌ له («بلغت حدّ التسجيل…») فتُقال بحرفها. */
    const { error: e2 } = await o.api.upload(pending.path, blob, mime).catch(e => ({ error: e }));
    if(e2){ console.warn('[بيان · رفع التسجيل]', e2.message || e2); return sendFailed(''); }

    if(keptUrl && keptUrl !== url && keptUrl.startsWith('blob:')) URL.revokeObjectURL(keptUrl);
    kept = { id: pending.id, path: pending.path };
    keptUrl = url; keptAsked = true;
    url = null; blob = null; pending = null;
    state = 'kept'; draw();
    o.onChange?.(kept);
  }

  function sendFailed(why){
    msg = why ? t.fail + ' — ' + why : t.fail + '. ' + t.net;
    state = 'review'; draw();
  }

  draw();
  return { get state(){ return state; }, stop: cancel };
}
