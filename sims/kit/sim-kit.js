/* ══════════════════════════════════════════════════════════
   بيان — sims/kit/sim-kit.js · محرّك المهمّات المشترك لمحاكيات بيان (نصٌّ كلاسيكيّ لا وحدة ES:
   الإطار معزولٌ sandbox="allow-scripts" فتسقط الوحداتُ في فحص CORS، والنصُّ الكلاسيكيّ يُحمَّل بلا قيد).

   ما يفعله المحرّك وحده، فلا يُكتب في كلّ محاكاة:
     · الرأس ومراحل المهمّات وبطاقة البداية وزرّ الصوت.
     · المهمّة: سؤالٌ ← توقّعٌ بنقرة ← تجربة ← حكمٌ و«لماذا؟» ← التالية. ثم سؤال الختام، ثم التجربة الحرّة.
     · المقابض (منزلقات) وأقفالُها في كلّ مهمّة، وسجلّ المحاولات.
     · الصوت: مقاطع ‹المفتاح›.mp3 بجانب script.js، تُشغَّل بعد نقرة «البدء»، ويُتخطّى المقطع الغائب بصمت.
     · عقد بيان: postMessage({bayanSim:'done'}) مرّةً واحدة بعد التحقّق في سؤال الختام.
   وما تكتبه المحاكاة: المشهد والنموذج و run() (حركةٌ تنتهي بمحاولة) والتحقّق في كلّ مهمّة.

   النصوص تأتي من script.js الصوت (show يُعرض و say يُنطق)، و⟦…⟧ فيها معادلةٌ تُعرض من اليسار إلى اليمين.
   ══════════════════════════════════════════════════════════ */
(function(){
'use strict';
var K = window.BayanSim = {};
var reduced = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
K.reduced = reduced;
K.math = function(s){ return String(s == null ? '' : s).replace(/⟦([^⟧]*)⟧/g, '<span class="ltr">$1</span>'); };
function h(tag, cls, html){ var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
var ICON_ON = '<svg class="on" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/><path d="M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
var ICON_OFF = '<svg class="off" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>';

K.start = function(cfg){
  var clips = (cfg.voice && cfg.voice.clips) || {};
  function T(k){ if (k == null) return ''; if (clips[k]) return K.math(clips[k].show); return K.math(k); }

  /* ── الصوت ───────────────────────────────────────── */
  var V = { on: true, a: new Audio(), q: [], unlocked: false, btn: null };
  V.a.preload = 'auto';
  V.next = function(){
    var k = V.q.shift();
    if (!k){ if (V.btn) V.btn.classList.remove('speaking'); return; }
    if (!clips[k]){ V.next(); return; }
    V.a.src = (cfg.voiceBase || '') + k + '.mp3';
    if (V.btn) V.btn.classList.add('speaking');
    var p; try { p = V.a.play(); } catch (e) { V.next(); return; }
    if (p && p.catch) p.catch(function(){ V.q = []; if (V.btn) V.btn.classList.remove('speaking'); });
  };
  V.a.addEventListener('ended', function(){ V.next(); });
  V.a.addEventListener('error', function(){ V.next(); });
  V.say = function(keys){
    keys = [].concat(keys || []).filter(Boolean);
    try { V.a.pause(); } catch (e) {}
    V.q = keys.slice();
    if (!V.on || !V.unlocked || !keys.length){ V.q = []; if (V.btn) V.btn.classList.remove('speaking'); return; }
    V.next();
  };

  /* ── الهيكل ──────────────────────────────────────── */
  document.body.innerHTML = '';
  var wrap = h('div', 'wrap'); document.body.appendChild(wrap);
  var top = h('header', 'top');
  top.innerHTML = '<h1><span class="logo">' + (cfg.icon || '') + '</span>' + cfg.title + (cfg.sub ? ' <small>' + cfg.sub + '</small>' : '') + '</h1>';
  var steps = h('nav', 'steps'); steps.setAttribute('aria-label', 'مراحل المحاكاة'); top.appendChild(steps);
  var vbtn = h('button', 'iconbtn', ICON_ON + ICON_OFF); vbtn.type = 'button'; vbtn.setAttribute('aria-pressed', 'true');
  vbtn.setAttribute('aria-label', 'الإرشاد الصوتي'); vbtn.title = 'الإرشاد الصوتي'; V.btn = vbtn;
  vbtn.addEventListener('click', function(){ V.on = !V.on; vbtn.setAttribute('aria-pressed', V.on ? 'true' : 'false'); if (!V.on) V.say([]); });
  if (cfg.voice) top.appendChild(vbtn);
  wrap.appendChild(top);
  var grid = h('div', 'grid'); wrap.appendChild(grid);
  var panel = h('aside', 'panel'); grid.appendChild(panel);
  var mbox = h('div', 'card mission'); mbox.setAttribute('aria-live', 'polite'); panel.appendChild(mbox);
  var kbox = h('div', 'card'); kbox.setAttribute('aria-label', 'المقابض'); panel.appendChild(kbox);
  var mainc = h('div', 'mainc'); grid.appendChild(mainc);
  var stage = h('section', 'stage'); stage.setAttribute('aria-label', cfg.stageLabel || 'المشهد'); mainc.appendChild(stage);
  var scene = h('div', 'scene'); stage.appendChild(scene);
  var runbar = h('div', 'runbar'); stage.appendChild(runbar);
  var runBtn = h('button', 'btn primary', cfg.runLabel || 'الانطلاق'); runBtn.type = 'button';
  var resetBtn = h('button', 'btn', cfg.resetLabel || 'إعادة'); resetBtn.type = 'button';
  var runnote = h('span', 'runnote');
  var hud = h('span', 'hud');
  runbar.appendChild(runBtn); if (cfg.reset) runbar.appendChild(resetBtn); runbar.appendChild(runnote); runbar.appendChild(hud);
  var data = h('section', 'data'); data.setAttribute('aria-label', 'القياسات'); mainc.appendChild(data);
  var live = h('div', 'sr'); live.setAttribute('aria-live', 'polite'); document.body.appendChild(live);

  /* ── الحالة ──────────────────────────────────────── */
  var S = {}; Object.keys(cfg.state).forEach(function(k){ S[k] = cfg.state[k]; });
  var M = cfg.missions.slice();
  var STAGES = M.concat([{ key: 'q', chip: (M.length + 1) + ' سؤال الختام' }, { key: 'lab', chip: 'تجربة حرّة' }]);
  var cur = 0, reached = 0, pred = {}, solved = {}, misses = {}, hinted = {}, attempts = [], last = null, running = false;
  var quizDone = false, doneSent = false, qPick = {}, labNote = '';

  var api = { S: S, scene: scene, data: data, hud: hud, runnote: runnote, live: live, reduced: reduced, math: K.math, T: T, say: function(k){ V.say(k); } };
  api.phase = function(){ var m = STAGES[cur]; return { key: m.key, pred: pred[m.key], solved: !!solved[m.key], lab: m.key === 'lab', quiz: m.key === 'q', running: running }; };
  api.attempts = function(){ return attempts; };
  api.last = function(){ return last; };
  api.set = function(k, v){ S[k] = v; last = null; syncKnobs(); if (cfg.change) cfg.change(api); };

  /* ── المقابض ─────────────────────────────────────── */
  var inputs = {};
  (cfg.knobs || []).forEach(function(kn){
    var row = h('div', 'ctrl'); row.id = 'c-' + kn.id;
    row.innerHTML = '<label for="k-' + kn.id + '"><i style="background:' + (kn.color || 'var(--line-strong)') + '"></i>' + kn.label + '</label><output id="o-' + kn.id + '" for="k-' + kn.id + '"></output>' +
      '<input type="range" id="k-' + kn.id + '" min="' + kn.min + '" max="' + kn.max + '" step="' + kn.step + '">' + (kn.sub ? '<div class="sub" id="s-' + kn.id + '"></div>' : '');
    kbox.appendChild(row);
    var inp = row.querySelector('input'); inputs[kn.id] = inp;
    inp.addEventListener('input', function(){ S[kn.id] = +inp.value; last = null; syncKnobs(); if (cfg.change) cfg.change(api); if (STAGES[cur].key === 'lab') labRefresh(); });
  });
  function syncKnobs(){
    (cfg.knobs || []).forEach(function(kn){
      var v = S[kn.id], inp = inputs[kn.id];
      inp.value = v; document.getElementById('o-' + kn.id).textContent = kn.fmt ? kn.fmt(v) : v;
      var sub = kn.sub ? kn.sub(v, S) : ''; if (kn.sub) document.getElementById('s-' + kn.id).textContent = sub;
      inp.setAttribute('aria-valuetext', (kn.say ? kn.say(v) : String(v)) + (sub ? '، ' + sub : ''));
    });
  }
  function setLocks(){
    var m = STAGES[cur], lab = m.key === 'lab', q = m.key === 'q';
    (cfg.knobs || []).forEach(function(kn){
      var free = lab || (m.free && m.free.indexOf(kn.id) >= 0 && pred[m.key] && !solved[m.key]);
      inputs[kn.id].disabled = !free || running;
      document.getElementById('c-' + kn.id).classList.toggle('locked', !lab && !q && !free);
    });
    runBtn.disabled = running || q || !(lab || pred[m.key]);
    resetBtn.disabled = running;
    var inl = mbox.querySelector('[data-run]'); if (inl) inl.disabled = running;
  }

  /* ── الانطلاق ────────────────────────────────────── */
  function run(){
    if (running) return;
    var m = STAGES[cur]; if (m.key === 'q' || !(m.key === 'lab' || pred[m.key])) return;
    running = true; setLocks(); V.say([]);
    Promise.resolve(cfg.run(api)).then(function(r){
      running = false;
      if (r){ attempts.unshift(r); last = r; drawLog(); }
      if (cfg.change) cfg.change(api);
      setLocks(); afterAttempt(r);
    });
  }
  runBtn.addEventListener('click', run);
  resetBtn.addEventListener('click', function(){ if (running) return; last = null; if (cfg.reset) cfg.reset(api); if (cfg.change) cfg.change(api); });

  /* ── سجلّ المحاولات ──────────────────────────────── */
  var logBox = null;
  api.mountLog = function(parent){
    logBox = h('div', 'log');
    logBox.innerHTML = '<h3>سجلّ المحاولات</h3><table hidden><thead><tr>' + cfg.logCols.map(function(c){ return '<th>' + c.h + '</th>'; }).join('') + '</tr></thead><tbody></tbody></table><p class="empty">تظهر هنا كلّ محاولة، لنقارن بينها.</p>';
    parent.appendChild(logBox); drawLog();
  };
  function drawLog(){
    if (!logBox) return;
    var tb = logBox.querySelector('tbody'); tb.textContent = '';
    attempts.slice(0, 5).forEach(function(r){
      var tr = document.createElement('tr');
      cfg.logCols.forEach(function(c){ var td = document.createElement('td'); td.textContent = c.f(r); tr.appendChild(td); });
      tb.appendChild(tr);
    });
    logBox.querySelector('table').hidden = !attempts.length; logBox.querySelector('.empty').hidden = !!attempts.length;
  }

  /* ── المراحل ─────────────────────────────────────── */
  function drawSteps(){
    steps.textContent = '';
    STAGES.forEach(function(m, i){
      var b = h('button', 'chip', m.chip); b.type = 'button';
      if (i === cur) b.setAttribute('aria-current', 'step');
      if (solved[m.key] || (m.key === 'q' && quizDone)) b.classList.add('done');
      b.disabled = running || !(m.key === 'lab' || i <= reached);
      b.addEventListener('click', function(){ go(i); });
      steps.appendChild(b);
    });
  }
  function go(i, quiet){
    if (running) return;
    cur = i; var m = STAGES[i];
    if (m.setup && !solved[m.key]) Object.keys(m.setup).forEach(function(k){ S[k] = m.setup[k]; });
    last = null; syncKnobs(); if (cfg.reset) cfg.reset(api); if (cfg.change) cfg.change(api);
    drawSteps(); drawMission(); setLocks();
    if (!quiet){
      if (m.key === 'q') V.say(cfg.quiz.intro);
      else if (m.key === 'lab'){ labNote = ''; V.say(cfg.lab.intro); labRefresh(true); }
      else if (!solved[m.key]) V.say(pred[m.key] ? m.go : m.ask);
    }
  }
  api.go = go;
  function opt(o, i, onclick, picked, locked){
    var b = h('button', 'opt'); b.type = 'button';
    b.innerHTML = '<span class="mk">' + 'أبجد'.charAt(i) + '</span><span class="tx">' + K.math(o.t) + '</span>';
    b.setAttribute('aria-pressed', picked ? 'true' : 'false'); b.disabled = !!locked;
    b.addEventListener('click', onclick); return b;
  }
  function kicker(i){ var n = M.length; return '<div class="kicker">المهمّة ' + (i + 1) + ' من ' + n + ' <i><b style="width:' + Math.round((i + 1) / n * 100) + '%"></b></i></div>'; }
  function drawMission(){
    var m = STAGES[cur]; mbox.textContent = '';
    if (m.key === 'q') return drawQuiz();
    if (m.key === 'lab') return drawLab();
    mbox.appendChild(h('div', null, kicker(cur) + '<h2>' + m.title + '</h2><p class="ask">' + T(m.ask) + '</p>'));
    var os = h('div', 'opts'); mbox.appendChild(os);
    m.opts.forEach(function(o, i){
      os.appendChild(opt(o, i, function(){ pred[m.key] = o.k; drawMission(); setLocks(); if (cfg.change) cfg.change(api); V.say(m.go); }, pred[m.key] === o.k, !!pred[m.key]));
    });
    if (!pred[m.key]){ mbox.appendChild(h('p', 'runnote', 'التوقّع أوّلاً، ثم التجربة.')); return; }
    if (!solved[m.key]){
      var td = h('div', 'todo', T(m.go)); mbox.appendChild(td);
      if (m.missNote) td.appendChild(h('p', null, m.missNote));
      if (hinted[m.key] && m.hint) mbox.appendChild(h('p', 'hint', '<b>التلميح:</b> ' + T(m.hint)));
      var rb = h('button', 'btn primary', cfg.runLabel || 'الانطلاق'); rb.type = 'button'; rb.setAttribute('data-run', '');
      rb.addEventListener('click', function(){ if (window.innerWidth < 760) scene.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' }); run(); });
      td.appendChild(rb); return;
    }
    var r = solved[m.key], right = pred[m.key] === m.answer;
    mbox.appendChild(h('div', 'verdict', '<div class="k">' + (right ? 'جاءت النتيجة كما توقّعنا' : 'جاءت النتيجة خلاف التوقّع') + '</div>' + m.result(r, api)));
    var keys = whyKeys(m);
    mbox.appendChild(h('div', 'why-box', '<div class="k">لماذا؟</div>' + keys.map(function(k){ return '<p>' + T(k) + '</p>'; }).join('')));
    var f = h('div', 'foot'); mbox.appendChild(f);
    var nx = h('button', 'btn primary', cur < M.length - 1 ? 'المهمّة التالية' : 'سؤال الختام'); nx.type = 'button';
    nx.addEventListener('click', function(){ reached = Math.max(reached, cur + 1); go(cur + 1); });
    f.appendChild(nx);
    reached = Math.max(reached, cur + 1); drawSteps();
  }
  function whyKeys(m){ return [].concat(m.why[pred[m.key]] || [], m.tail || []); }
  function afterAttempt(r){
    var m = STAGES[cur];
    if (m.key === 'lab'){ labRefresh(); return; }
    if (!m.opts || !pred[m.key] || solved[m.key]) return;
    var res = m.check(attempts, api);
    if (res){ solved[m.key] = res; m.missNote = ''; drawMission(); if (cfg.change) cfg.change(api); V.say(whyKeys(m)); return; }
    var miss = m.miss ? m.miss(r, api) : null;
    if (miss){
      misses[m.key] = (misses[m.key] || 0) + 1; m.missNote = miss.html;
      var say = [miss.clip];
      if (m.hint && misses[m.key] >= (m.hintAfter || 2) && !hinted[m.key]){ hinted[m.key] = true; say.push(m.hint); }
      drawMission(); V.say(say); return;
    }
    drawMission();
  }

  /* ── سؤال الختام ─────────────────────────────────── */
  function drawQuiz(){
    var Q = cfg.quiz, need = Q.pick || 1;
    mbox.appendChild(h('div', null, '<div class="kicker">بعد المهمّات</div><h2>سؤال الختام</h2><p>' + T(Q.intro) + '</p><p class="ask">' + K.math(Q.ask) + '</p>'));
    var os = h('div', 'opts'); mbox.appendChild(os);
    Q.opts.forEach(function(o, i){
      var b = opt(o, i, function(){
        if (quizDone) return;
        if (need === 1) qPick = {};
        if (qPick[o.k]) delete qPick[o.k]; else if (Object.keys(qPick).length < need) qPick[o.k] = 1;
        drawMission();
      }, !!qPick[o.k], quizDone);
      if (quizDone){
        b.querySelector('.mk').textContent = o.ok ? '✔' : (qPick[o.k] ? '✗' : 'أبجد'.charAt(i));
        if (o.ok) b.classList.add('ok'); else if (qPick[o.k]) b.classList.add('bad');
        var tail = o.ok ? (qPick[o.k] ? '' : '<span class="why">صحيحة، ولم تُختر.</span>') : (qPick[o.k] ? '<span class="why"><b>لماذا لا تصحّ:</b> ' + K.math(o.why) + '</span>' : '');
        b.querySelector('.tx').innerHTML = K.math(o.t) + tail;
      }
      os.appendChild(b);
    });
    var f = h('div', 'foot'); mbox.appendChild(f);
    if (!quizDone){
      var c = h('button', 'btn primary', 'التحقّق'); c.type = 'button'; c.disabled = Object.keys(qPick).length !== need;
      c.addEventListener('click', function(){
        quizDone = true; reached = STAGES.length - 1; sendDone(); drawSteps(); drawMission();
        V.say(Q.opts.every(function(o){ return !!qPick[o.k] === !!o.ok; }) ? Q.right : Q.wrong);
      });
      f.appendChild(c); f.appendChild(h('span', 'runnote', need === 2 ? 'اختيار عبارتين' : 'اختيار إجابة واحدة'));
      return;
    }
    var right = Q.opts.every(function(o){ return !!qPick[o.k] === !!o.ok; });
    mbox.insertBefore(h('div', 'verdict', T(right ? Q.right : Q.wrong)), f);
    mbox.insertBefore(h('div', 'why-box', '<div class="k">الخلاصة</div><ul class="law">' + Q.summary.map(function(s){ return '<li>' + K.math(s) + '</li>'; }).join('') + '</ul>'), f);
    var lab = h('button', 'btn', 'تجربة حرّة'); lab.type = 'button'; lab.addEventListener('click', function(){ go(STAGES.length - 1); }); f.appendChild(lab);
  }
  function sendDone(){ if (doneSent) return; doneSent = true; try { window.parent.postMessage({ bayanSim: 'done' }, '*'); } catch (e) {} }

  /* ── التجربة الحرّة ──────────────────────────────── */
  function drawLab(){
    var L = cfg.lab;
    mbox.appendChild(h('div', null, '<div class="kicker">كلّ المقابض متاحة</div><h2>تجربة حرّة</h2><p>' + T(L.intro) + '</p><ul class="law">' + L.ideas.map(function(s){ return '<li>' + K.math(s) + '</li>'; }).join('') + '</ul>'));
    mbox.appendChild(h('p', 'hint', ''));
    labRefresh(true);
  }
  function labRefresh(silent){
    if (STAGES[cur].key !== 'lab') return;
    var n = cfg.lab.note ? cfg.lab.note(api) : null, el = mbox.querySelector('.hint');
    if (!el) return;
    el.innerHTML = n ? (n.clip ? T(n.clip) : '') + (n.html || '') : '';
    var key = n && n.clip ? n.clip : '';
    if (key && key !== labNote && !silent) V.say(key);
    labNote = key;
  }

  /* ── بطاقة البداية ───────────────────────────────── */
  function startCard(){
    var sc = h('div', 'startcard'); sc.setAttribute('role', 'dialog'); sc.setAttribute('aria-modal', 'true'); sc.setAttribute('aria-labelledby', 'sc-t');
    sc.innerHTML = '<div class="box">' + (cfg.art ? '<div class="art">' + cfg.art + '</div>' : '') + '<h2 id="sc-t">' + cfg.title + '</h2><p>' + T(cfg.intro) + '</p><div class="row"></div></div>';
    var go1 = h('button', 'btn primary', 'البدء'); go1.type = 'button';
    var row = sc.querySelector('.row'); row.appendChild(go1);
    if (cfg.voice) row.appendChild(h('span', 'runnote', 'بإرشادٍ صوتيّ، وزرّ السمّاعة في الأعلى يوقفه.'));
    go1.addEventListener('click', function(){
      V.unlocked = true; sc.remove();
      V.say([cfg.intro, M[0].ask]);
      var f = mbox.querySelector('.opt'); if (f && document.hasFocus()) f.focus({ preventScroll: true });
    });
    document.body.appendChild(sc); if (document.hasFocus()) go1.focus();
  }

  /* ── الإقلاع ─────────────────────────────────────── */
  if (cfg.mount) cfg.mount(api);
  syncKnobs(); go(0, true); startCard();
  return api;
};
})();
