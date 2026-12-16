/* ══════════════════════════════════════════════════════════
   بيان — card_game_tower.js  ·  البرج: تسلّقٌ برهان الثقة

   🔑 **فكرتان في لعبة واحدة:**
      ① رهان الثقة (Kahoot Confidence): قبل أن يُحكم على الإجابة يعلن
         الطالب ثقته فيها — يقين أو ظنّ أو تخمين. وبيان تسجّل الثقة قبل
         التصحيح أصلاً (answers.confidence)، فهنا تصير قلبَ اللعبة لا
         حقلاً خفيّاً. والتعلّم الذي تحمله: **التخمين الصادق لا يكلّف،
         واليقين الكاذب أغلى ما في اللعبة** — وهو قانون بيان نفسه:
         التخمين أسوأ من الفراغ لأنه يكذب على التشخيص.
      ② التسلّق الذي لا يسامح (Gimkit · Don't Look Down): كل إجابة
         صحيحة ترفع، والخطأ مع اليقين يُسقط إلى آخر تثبيت. والتثبيت
         محدود، فالطالب **يقرّر متى يحمي ارتفاعه ومتى يجازف** — وهذا
         القرار هو ما يشدّ ابن السادسة عشرة، لا القلوب ولا الأعداء.

   ┌──────── الرهان ────────────────────────────┐
   │ يقين  ⇐ صحيح +٣ · خطأ: سقوط إلى آخر تثبيت │
   │ ظنّ   ⇐ صحيح +٢ · خطأ −٢ (لا تحت التثبيت)  │
   │ تخمين ⇐ صحيح +١ · خطأ بلا خسارة            │
   └────────────────────────────────────────────┘

   ونورو هنا ليس مرشداً يتكلّم: هو **الضوء الذي يتسلّق**. يرتفع مع
   الطالب ويسقط معه، وأثرُه الباهت في البرج هو أفضلُ ارتفاعٍ سابق —
   فالطالب يسابق نفسه بالأمس لا زميله.

   ثوابتُها — كأختها card_game_match.js:
   ① تمرينٌ لا مقياس: لا review_card ولا تشخيص ولا جدولة.
   ② ⛔ لا عدّ تنازليّ: الرهان يعاقب اليقين الكاذب، والعدّاد يعاقب التفكير.
   ③ ألوان الهويّة (كحليّ · فيروزيّ · ذهبيّ) زينةٌ فقط: البرج ونورو والتثبيت.
      والأزرق للاختيار وحده، والأخضر والأحمر للحكم وحده.

   🟡 نموذجٌ أوّل: أفضلُ ارتفاع يُحفظ في المتصفّح (localStorage) لا في
      القاعدة، ولا لوحة متصدّرين بعد.
   ══════════════════════════════════════════════════════════ */
import { app, esc, AR, scrollTop, dirOf, pickExample, N, toast } from './ui.js';
import { eligible, localeOf, slotted, sfx, SPEAKER, bindMute, isMuted, shuffle } from './card_game_match.js';

const FLOORS = 12;     // اثنتا عشرة جملة في التسلّق الواحد
const PINS   = 2;      // تثبيتان فقط — فالتثبيت قرار لا عادة
const TOP    = FLOORS * 3;

const BET = {
  sure:  { up: 3, down: 'pin' },
  think: { up: 2, down: 2 },
  guess: { up: 1, down: 0 }
};


/* ═══════════ اللغتان ═══════════ */

const L = {
  ar: {
    dir: 'rtl',
    title: s => 'البرج: ' + s,
    sound: 'الصوت',
    need:  'تحتاج أربع بطاقات لها أمثلة',
    floor: (i, n) => `الجملة ${AR(i)} من ${AR(n)}`,
    height: 'الارتفاع',
    pin:   'تثبيت',
    pinLeft: n => AR(n),
    pinSay: n => n === 0 ? 'تثبيت، لم يبق منه شيء' : n === 1 ? 'تثبيت، بقي واحد' : `تثبيت، بقي ${AR(n)}`,
    pinned: h => `ارتفاعك مثبّت عند ${AR(h)}`,
    pickFirst: 'الكلمة أولاً، ثم ثقتك فيها',
    trust: 'ثقتك',
    bets: {
      sure:  { t: 'يقين',  d: 'ثلاث درجات، والخطأ يُسقط إلى آخر تثبيت' },
      think: { t: 'ظنّ',   d: 'درجتان، والخطأ يكلّف درجتين' },
      guess: { t: 'تخمين', d: 'درجة، والخطأ بلا خسارة' }
    },
    up:    n => `صعدت ${N(n, 'درجة', 'درجتين', 'درجات', 'درجة')}`,
    fellPin: 'سقطت إلى آخر تثبيت',
    fellFloor: 'سقطت إلى القاع',
    lost:  n => `نزلت ${N(n, 'درجة', 'درجتين', 'درجات', 'درجة')}`,
    held:  'التثبيت حمى ارتفاعك',
    free:  'التخمين الصادق لم يكلّفك شيئاً',
    right: w => `الكلمة: ${w}`,
    next:  'متابعة',
    final: 'الارتفاع النهائي',
    peak:  n => `أعلى ما بلغت ${AR(n)}`,
    beat:  n => n ? `تجاوزت أفضل ارتفاع سابق لك (${AR(n)})` : 'أول تسلّق لك هنا',
    prev:  n => `أفضل ارتفاع لك ${AR(n)}`,
    calib: 'ثقتك وإجاباتك',
    of:    (k, n) => `${AR(k)} من ${AR(n)} صحيحة`,
    over:  n => `يقين في غير موضعه: ${N(n, 'مرة', 'مرتان', 'مرات', 'مرة')}`,
    under: 'خمّنت فأصبت كثيراً: معرفتك أكبر من ثقتك',
    sharp: 'ثقتك تطابق معرفتك',
    confused: 'التبس عليك',
    again: 'مرة أخرى',
    out:   'عودة',
    sep:   '، ',
    num:   AR
  },
  en: {
    dir: 'ltr',
    title: s => 'The Climb: ' + s,
    sound: 'Sound',
    need:  'You need four cards with examples',
    floor: (i, n) => `Sentence ${i} of ${n}`,
    height: 'Height',
    pin:   'Anchor',
    pinLeft: n => String(n),
    pinSay: n => `Anchor, ${n} left`,
    pinned: h => `Anchored at ${h}`,
    pickFirst: 'Pick the word first, then your confidence',
    trust: 'Your confidence',
    bets: {
      sure:  { t: 'Sure',  d: '+3 · a miss drops you to your last anchor' },
      think: { t: 'Think', d: '+2 · a miss costs 2' },
      guess: { t: 'Guess', d: '+1 · a miss costs nothing' }
    },
    up:    n => `Up ${n}`,
    fellPin: 'Dropped to your last anchor',
    fellFloor: 'Dropped to the ground',
    lost:  n => `Down ${n}`,
    held:  'Your anchor held',
    free:  'An honest guess cost you nothing',
    right: w => `The word: ${w}`,
    next:  'Continue',
    final: 'Final height',
    peak:  n => `Highest point ${n}`,
    beat:  n => n ? `New personal best (was ${n})` : 'Your first climb here',
    prev:  n => `Your best ${n}`,
    calib: 'Confidence vs. answers',
    of:    (k, n) => `${k} of ${n} right`,
    over:  n => `Sure but wrong: ${n}`,
    under: 'Many lucky guesses: you know more than you think',
    sharp: 'Your confidence matches what you know',
    confused: 'You mixed these up',
    again: 'Climb again',
    out:   'Back',
    sep:   ' · ',
    num:   n => String(n)
  }
};


/* ═══════════ نورو: ضوءٌ بورقتين ═══════════
   ورقةٌ فيروزيّة وورقةٌ ذهبيّة تلتقيان في رأس سهمٍ يشير إلى الأعلى —
   شكلُه في Guide Spark، بلا وجهٍ ولا عينين. وهو زينةٌ من ألوان الهويّة */
const NORO = `<svg class="tw-noro" viewBox="0 0 48 48" aria-hidden="true">
  <circle class="tw-glow" cx="24" cy="26" r="20"/>
  <path class="tw-leaf-t" d="M24 6C15 14 13 26 22 40c1-11 2-22 2-34z"/>
  <path class="tw-leaf-g" d="M24 6c9 8 11 20 2 34-1-11-2-22-2-34z"/>
</svg>`;


/* ═══════════ اللعبة ═══════════ */

export function openTowerGame({ subject, cards, title, onExit }){
  const pool = eligible(cards);
  const t = L[localeOf(pool.length ? pool : (cards || []))];
  if(pool.length < 4){ toast(t.need, false); onExit?.(); return; }

  /* اثنتا عشرة جملة: كل بطاقة مرة قبل أن تتكرّر، والمثال يتبدّل */
  const seq = [];
  while(seq.length < FLOORS) seq.push(...shuffle(pool.slice()));
  seq.length = FLOORS;

  const key = 'tw-best-' + subject.id;
  const prevBest = (() => { try { return +localStorage.getItem(key) || 0; } catch(e){ return 0; } })();

  const G = { i: 0, h: 0, peak: 0, pinAt: 0, pins: PINS, pick: null, lock: false,
              log: [], confused: [] };
  const el = id => document.getElementById(id);

  shell();
  floor();

  function shell(){
    app.innerHTML = `
      <div class="mg-wrap tw" dir="${t.dir}">
        <header class="mg-head">
          <h2 class="mg-title">${esc(title || t.title(subject.name || ''))}</h2>
          <button class="mg-mute" id="twMute" aria-label="${t.sound}" aria-pressed="${!isMuted()}"
            >${SPEAKER(!isMuted())}</button>
        </header>

        <div class="tw-stage">
          <div class="tw-tower" id="twTower" aria-hidden="true">
            <div class="tw-rail"></div>
            ${Array.from({length: FLOORS - 1}, (_, k) => `<i class="tw-tick" style="--y:${((k + 1) / FLOORS).toFixed(4)}"></i>`).join('')}
            <span class="tw-top">${t.num(TOP)}</span>
            <div class="tw-fill" id="twFill"></div>
            ${prevBest ? `<div class="tw-ghost" style="--y:${pct(prevBest)}"><span>${t.num(prevBest)}</span></div>` : ''}
            <div class="tw-pins" id="twPins"></div>
            <div class="tw-me" id="twMe">${NORO}</div>
          </div>

          <div class="tw-play">
            <div class="tw-hud">
              <div class="tw-h"><span class="tw-h-k">${t.height}</span><b id="twH">${t.num(0)}</b></div>
              <div class="tw-step" id="twStep"></div>
              <button class="tw-pin" id="twPin" type="button">
                <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M10 2v11M5 13h10M7 17h6"/></svg>
                <span>${t.pin}</span><small id="twPinN"></small></button>
            </div>

            <div class="tw-q" id="twQ"></div>
            <div class="tw-opts" id="twOpts"></div>

            <div class="tw-bet" id="twBet">
              <div class="tw-bet-k" id="twBetK">${t.pickFirst}</div>
              <div class="tw-bets">
                ${Object.keys(BET).map(k => `
                  <button class="tw-b" data-bet="${k}" type="button" disabled>
                    <b>${t.bets[k].t}</b><small>${t.bets[k].d}</small></button>`).join('')}
              </div>
            </div>

            <div class="tw-say" id="twSay" aria-live="polite"></div>
          </div>
        </div>
      </div>`;

    bindMute(el('twMute'));
    el('twPin').onclick = pin;
    el('twBet').querySelectorAll('[data-bet]').forEach(b => b.onclick = () => bet(b.dataset.bet));
  }

  function pct(h){ return (Math.min(h, TOP) / TOP).toFixed(4); }

  function paintTower(){
    el('twFill').style.setProperty('--y', pct(G.h));
    el('twMe').style.setProperty('--y', pct(G.h));
    el('twH').textContent = t.num(G.h);
    el('twPins').innerHTML = G.pinAt > 0
      ? `<i class="tw-pinmark" style="--y:${pct(G.pinAt)}"></i>` : '';
    const pb = el('twPin');
    pb.disabled = G.lock || G.pins === 0 || G.h === 0 || G.h === G.pinAt;
    el('twPinN').textContent = t.pinLeft(G.pins);
    pb.setAttribute('aria-label', t.pinSay(G.pins));
  }

  function floor(){
    const c = seq[G.i];
    const ex = pickExample(c.note);
    G.card = c; G.pick = null; G.lock = false;

    const others = shuffle(pool.filter(x => x.id !== c.id)).slice(0, 3);
    const opts = shuffle([c, ...others]);

    el('twStep').textContent = t.floor(G.i + 1, FLOORS);
    el('twQ').innerHTML = `<span class="mg-ex" dir="${dirOf(ex)}">${slotted(ex, c.front)}</span>`;
    el('twOpts').innerHTML = opts.map(o =>
      `<button class="mg-term" type="button" data-o="${o.id}" dir="${dirOf(o.front)}">${esc(o.front)}</button>`).join('');
    el('twOpts').querySelectorAll('[data-o]').forEach(b => b.onclick = () => choose(b));

    el('twBetK').textContent = t.pickFirst;
    el('twBet').classList.remove('ready');
    el('twBet').querySelectorAll('[data-bet]').forEach(b => { b.disabled = true; b.classList.remove('on'); });
    el('twSay').innerHTML = '';
    el('twQ').className = 'tw-q';
    paintTower(); scrollTop();
  }

  /* الاختيار أزرقُ التفاعل — ويُبدَّل بلا عقوبة قبل الرهان */
  function choose(b){
    if(G.lock) return;
    sfx.pick();
    el('twOpts').querySelectorAll('.on').forEach(x => x.classList.remove('on'));
    b.classList.add('on'); G.pick = b;
    el('twBetK').textContent = t.trust;
    el('twBet').classList.add('ready');
    el('twBet').querySelectorAll('[data-bet]').forEach(x => x.disabled = false);
  }

  function pin(){
    if(G.lock || G.pins === 0 || G.h === 0 || G.h === G.pinAt) return;
    G.pinAt = G.h; G.pins--;
    sfx.pick();
    el('twSay').innerHTML = `<span class="tw-note">${esc(t.pinned(G.h))}</span>`;
    paintTower();
  }

  function bet(kind){
    if(G.lock || !G.pick) return;
    G.lock = true;
    const b = BET[kind], ok = G.pick.dataset.o === String(G.card.id);
    el('twBet').querySelectorAll('[data-bet]').forEach(x => {
      x.disabled = true; x.classList.toggle('on', x.dataset.bet === kind); });

    const slot = el('twQ').querySelector('.mg-slot');
    if(slot){ slot.textContent = G.card.front; slot.className = 'mg-slot filled'; }

    G.log.push({ kind, ok });
    let line;
    if(ok){
      G.h += b.up; G.peak = Math.max(G.peak, G.h);
      G.pick.classList.remove('on'); G.pick.classList.add('right');
      el('twQ').classList.add('right');
      sfx.seal(b.up);
      line = `<span class="tw-up">${esc(t.up(b.up))}</span>`;
    } else {
      G.confused.push([G.pick.textContent, G.card.front].sort().join(' ↔ '));
      G.pick.classList.remove('on'); G.pick.classList.add('bad');
      el('twOpts').querySelector(`[data-o="${G.card.id}"]`)?.classList.add('right');
      el('twQ').classList.add('miss');
      const from = G.h;
      if(b.down === 'pin') G.h = G.pinAt;
      else G.h = Math.max(G.pinAt, G.h - b.down);
      const drop = from - G.h;
      sfx[drop >= 4 ? 'over' : 'miss']();
      if(drop > 0) el('twMe').classList.add('fall');

      line = kind === 'guess' ? t.free
        : b.down === 'pin' ? (G.pinAt > 0 ? t.fellPin : t.fellFloor)
        : drop === 0 ? t.held : t.lost(drop);
      line = `<span class="${kind === 'guess' || drop === 0 ? 'tw-note' : 'tw-down'}">${esc(line)}</span>`;
    }

    paintTower();
    setTimeout(() => el('twMe')?.classList.remove('fall'), 700);

    const last = G.i + 1 >= FLOORS;
    if(ok){
      el('twSay').innerHTML = line;
      setTimeout(() => last ? finish() : (G.i++, floor()), 1100);
    } else {
      el('twSay').innerHTML = `${line}<button class="btn primary tw-next" id="twNext" type="button">${esc(t.next)}</button>`;
      el('twNext').onclick = () => last ? finish() : (G.i++, floor());
      el('twNext').focus({ preventScroll: true });
    }
  }

  function finish(){
    const best = Math.max(prevBest, G.h);
    try { localStorage.setItem(key, String(best)); } catch(e){}
    const beat = G.h > prevBest;
    if(beat) sfx.win();

    /* المعايرة: لكل رهانٍ استُعمل، كم أصاب منه */
    const rows = Object.keys(BET).map(k => {
      const all = G.log.filter(x => x.kind === k), hit = all.filter(x => x.ok).length;
      return all.length ? `<div class="tw-cal"><b>${t.bets[k].t}</b><span>${t.of(hit, all.length)}</span>
        <i class="tw-cal-bar"><i style="--v:${(hit / all.length).toFixed(2)}"></i></i></div>` : '';
    }).join('');
    const sureMiss  = G.log.filter(x => x.kind === 'sure'  && !x.ok).length;
    const guessHit  = G.log.filter(x => x.kind === 'guess' &&  x.ok).length;
    const guessAll  = G.log.filter(x => x.kind === 'guess').length;
    const reading = sureMiss > 0 ? t.over(sureMiss)
      : guessHit >= 2 && guessHit / guessAll >= .5 ? t.under : t.sharp;
    const conf = [...new Set(G.confused)].slice(0, 3);

    app.innerHTML = `
      <div class="mg-wrap tw" dir="${t.dir}">
        <div class="mg-end${beat ? ' win' : ''} tw-end">
          ${NORO}
          <div class="tw-end-k">${t.final}</div>
          <div class="tw-end-n">${t.num(G.h)}</div>
          <div class="mg-line">${esc(t.peak(G.peak))}</div>
          <div class="mg-next">${esc(beat ? t.beat(prevBest) : t.prev(best))}</div>
        </div>

        <section class="mg-sec">
          <h3 class="mg-sec-t">${esc(t.calib)}</h3>
          ${rows}
          <div class="tw-read">${esc(reading)}</div>
        </section>

        ${conf.length ? `
          <section class="mg-sec">
            <h3 class="mg-sec-t">${esc(t.confused)}</h3>
            ${conf.map(p => `<div class="mg-conf">${esc(p)}</div>`).join('')}
          </section>` : ''}

        <div class="mg-acts">
          <button class="btn primary" id="again">${esc(t.again)}</button>
          <button class="btn" id="out">${esc(t.out)}</button>
        </div>
      </div>`;

    el('again').onclick = () => openTowerGame({ subject, cards, title, onExit });
    el('out').onclick   = () => onExit?.();
    scrollTop();
  }
}
