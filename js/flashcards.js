/* ══════════════════════════════════════════════════════════
   بيان — flashcards.js  ④  تذكّرها

   المسار: رزمُ المواد ← الجلسة ← «طريقتك في تذكّرها» عند الإخفاق ← النهاية
   والإضافة: كتابةً أو اختياراً من بطاقات المادّة تحت دروسها (b347 · ٥ج).

   🔑 والبطاقة نفسها — الوجهان والقلبُ والرزمةُ تحتها — في cards_page.js
      (`cardStage`)، ومنها ترسم معاينةُ المعلّم في editor_cards.js: مصدرٌ
      واحد للشكل بين المحرّر والطالب (ثابت ⑨)، وما يفترق بينهما هنا هو
      الأثر: نداءاتٌ حقيقية إلى review_card لا عرضٌ بلا حفظ.

   ⚠️ الدوال المصدَّرة بـfunction لا const — لأجل الاستيراد الدائري.
   ══════════════════════════════════════════════════════════ */
import * as api from './api.js';
import { openMatchGame, eligible } from './card_game_match.js';
import { openSummit, gameOf, gameReady, GAME_NAME } from './card_game_summit.js';
import { app, head, toast, esc, AR, errBox, nav, scrollTop, contentDir, skeleton, N } from './ui.js';
import { homeShell, homeHTML, homeLine, ringHTML, runHTML, doneHTML, subHTML, addHTML, cardStage, cardWords, cardsEn, calmNow, setCalm } from './cards_page.js';
import { subjectArt, notReady } from './student.js';
import { openSheet, drawSets, setWords } from './card_sets.js';


/* ═══════════ ① «تذكّرها» — رزمةٌ لكلّ مادّة ═══════════ */

/* بطاقاتُ «كلمة × معنى» لكلّ مادّة، تُعرف مرّةً وتُنسى بعد ما يغيّرها (جلسة · إضافة · لعبة) */
const pools = new Map();

/* 🆕 b320 · أيُّ لعبة؟ — موادُّ الإنجليزيّة لها The Summit (card_game_summit.js) بقرار المالك ١٩ ديسمبر، وغيرُها «كلمة × معنى»
   حتى تُصنع نسختُها العربيّة. ومادّةٌ إنجليزيّة لا تبلغ بطاقاتُها أربعَ كلماتٍ في جملها **تعود إلى «كلمة × معنى»** —
   فلا يختفي زرٌّ كان يعمل أمس لأنّ اللعبة الجديدة أضيقُ شرطاً.
   🆕 b330 · **وبقيّةُ الموادّ لها «القمّة»** — النسخةُ العربيّة (`games/qimma`)، بالقاعدة نفسها: ما لا يبلغ أربعاً يعود إلى «كلمة × معنى». */
function playable(s, cards){
  return gameReady(s, cards) || (cards || []).length >= 4;
}
function playGame(s, cards, onExit){
  if(gameReady(s, cards)) openSummit({ subject: s, cards, onExit });
  else openMatchGame({ subject: s, cards, onExit });
}

export async function loadFlashcards(){
  nav('cards');
  /* 🔓 b139 · وسقط الوصف — **قرارُ صاحب المنصّة: حشوٌ وثقيلُ الصياغة.**
     وهو واحدٌ من ثلاثةٍ سقطت معاً، ومِعيارُها واحد: **وصفٌ يقول ما يقوله
     العنوانُ فوقه أو ما تراه العينُ تحته يُرفع، ووصفٌ يقول ما لا يُعرف
     من مكانٍ آخر يبقى** (كـ«الأضعف أوّلاً — الترتيب توجيه» في الأداء،
     و«اختبارات قائمة بذاتها — لا تتبع درساً ولا مقرَّراً» في أدوات القياس).
     📌 وهذه حكمةٌ لا خبر — **وسجعٌ** («اليوم… غداً») يمنعه §٣ من
        `bayan-language-identity` في نصّ الطالب. والعنوانُ «تذكّرها»
        يقول الغرضَ كلَّه.
     🆕 b287 · ويُنادى `head()` لعنوان التبويب: رأسُ الصفحة يُرسم فيها (‎.wrap:has(.lp)‎ · screens.css) */
  head("تذكّرها", "");
  app.innerHTML = homeShell(skeleton('rows'));
  const page = app.firstElementChild, put = html => { page.querySelector('#fcBody').innerHTML = html; };
  page.querySelector('#fcCalm').onchange = e => setCalm(e.target.checked);

  /* 🆕 b306 · وما يعود في الأيام السبعة وما رُوجع اليوم (sql/432) — تعذُّرُه يُسقط الحلقةَ والأعمدةَ وحدها، والصفحةُ كما كانت */
  const [subj, counts, cast] = await Promise.all([api.listSubjects(), api.dueCounts(),
    api.cardsForecast().then(r => r.data || null, () => null)]);
  if(!page.isConnected) return;                       // غادر قبل الوصول
  if(subj.error) return put(errBox(subj.error, 'تذكّرها'));

  const dueMap = new Map((counts.data || []).map(x => [x.subject_id, x.due]));
  /* 🆕 b313 · وما لم يجهز لا يُعرض — إلّا أن تكون له بطاقاتٌ مستحقّة: البطاقةُ حُفظت فلها موعد، ولا تُحجب لأنّ دروسَ مادّتها لم تكتمل */
  const subjects = (subj.data || []).filter(s => !notReady(s) || dueMap.get(s.id) > 0)
    .map(s => ({ id: s.id, code: s.code, name: s.name, due: dueMap.get(s.id) || 0, art: subjectArt(s) }));
  // لا نعرض «لا توجد بطاقات» حين يتعذّر عدّها، ولا نحجب إضافة الكلمات في تلك الحالة.
  if(!subjects.length) return put(counts.error ? errBox(counts.error, 'بطاقات اليوم') : '<div class="status">لا مواد بعد</div>');

  put(homeHTML(subjects, new Map((cast?.subjects || []).map(x => [x.subject_id, x]))));
  page.querySelector('#fcK').textContent = counts.error ? 'تعذّر تحميل بطاقات اليوم' : homeLine(subjects);
  /* 🆕 b347 · ٥ج · والمستحقُّ في الحلقة **مميَّزٌ عبر الموادّ** (`cards_forecast.due_now` · 472): بطاقةٌ مشتركة تُستحقّ في مادّتين
     تُعدّ في كلٍّ منهما على بطاقتها (`due_counts`)، ومرّةً واحدة في مجموع اليوم (§٢·٤). ونسخةٌ لا تعرفه تجمع كما كانت */
  const dueAll = Number.isFinite(cast?.due_now) ? cast.due_now : subjects.reduce((a, s) => a + (s.due || 0), 0), doneToday = cast?.today || 0;
  if(!counts.error && cast && dueAll + doneToday > 0){ const r = page.querySelector('#fcRing'); r.innerHTML = ringHTML(doneToday, dueAll); r.hidden = false; }

  /* 🔑 b287 · والبدءُ ضغطةٌ واحدة: شاشةُ «مركز المادة» كانت تعيد اسمَها وعددَها ثمّ تطلب ضغطةً ثانية، فسقطت وبقي ما فيها على الرزمة نفسِها */
  page.querySelectorAll('[data-s]').forEach(el => {
    const s = subjects.find(x => String(x.id) === el.dataset.s);
    const go = el.querySelector('[data-start]');
    if(go) go.onclick = () => openSession(s);
    el.querySelector('[data-add]').onclick = () => openAdd(s);
  });
  scrollTop();
  /* 🆕 b349 · «مجموعاتي» — قسمٌ واحدٌ بعد رزم اليوم، ولا ينتظره شيء: يصل بعد الرزم ويغيب لمن لا مجموعةَ له (card_sets.js) */
  drawSets(page, subjects, { start: openSetSession, home: loadFlashcards });

  /* 🔑 مدخلُ اللعبة **دائم** لا محبوسٌ في مسار الجلسة: تقديمُ الجلسة عليها
     ترتيبٌ، وحبسُها فيها حرمانٌ لمن أراد التكرار. والزرّ تحت الرزمة لا فوقها
     — فالأولوية بالموضع لا بالقفل («منعُ الراغب» مرفوضٌ في هذا المشروع).
     ويُخفى حتى تُعرف الأهليّة، فلا يُعرض زرٌّ يعتذر عند الضغط.
     📌 ومادّةً بعد مادّةٍ لا معاً: ما له بطاقاتُ اليوم أوّلاً، ومن غادر الشاشةَ وقف السؤال. */
  for(const s of [...subjects].sort((a, b) => b.due - a.due)){
    if(!pools.has(s.id)){
      /* 🆕 b320 · The Summit اثنتا عشرة جملة: فيُطلب لها ضعفُها، ليبقى للّعبة ما تختار منه بعد إسقاط ما لا جملةَ فيه تحمل كلمتَه */
      const { data, error } = await api.practiceCards(s.id, gameOf(s) ? 24 : undefined).then(r => r, e => ({ error: e }));
      if(error) continue;
      pools.set(s.id, eligible(data || []));
    }
    if(!page.isConnected) return;
    if(!playable(s, pools.get(s.id))) continue;
    const b = page.querySelector(`[data-s="${s.id}"] [data-play]`);
    if(gameReady(s, pools.get(s.id))){
      const name = GAME_NAME[gameOf(s)];
      b.querySelector('span').textContent = name;
      b.setAttribute('aria-label', `${name}: ${s.name}`);
    }
    b.hidden = false;
    b.onclick = () => { const cards = pools.get(s.id); pools.delete(s.id); playGame(s, cards, loadFlashcards); };
  }
}


/* ═══════════ ② الجلسة ═══════════ */

/* جلسةٌ واحدة بمصدرين: الطابور المستحقّ (due_cards)، أو قائمةٌ
   جاهزة يُمرّرها الدرس. والمنطق بينهما واحد — القلبُ والتقدير
   و«طريقتك» والنهاية. ⇒ لا نسختان تتباعدان (ثابت ⑨).

   opts = { fetch, back, label }
     fetch : دالّةٌ تُرجع { cards } — بديلٌ عن due_cards
     back  : ما يُنادى عند الخروج والانتهاء — بديلٌ عن «تذكّرها»
     label : عنوانُ الدرس في رأس الجلسة — بديلٌ عن اسم المادّة */
export function openSession(subject, opts = {}){
  const en = cardsEn(subject), T = cardWords(en), calm = calmNow();
  const goBack = opts.back || loadFlashcards;
  const fetchCards = opts.fetch || (() => api.dueCards(subject.id)
                                          .then(r => r.error ? Promise.reject(r.error)
                                                             : (r.data?.cards || [])));

  /* الترويسةُ تُمسح، والاتّجاهُ يُكتب في الحالين: من «تذكّرها» يصل عربيّاً ومن درسٍ إنجليزيّ يساراً، ولا `nav()` هنا تردّه */
  head('', '');
  contentDir(en);
  app.innerHTML = runHTML({ en, calm, title: opts.label || subject.name });
  scrollTop();
  const page = app.firstElementChild, host = page.querySelector('#fcStage'), left = page.querySelector('#fcLeft');

  let queue = [], seen = [], counts = { 1:0, 2:0, 3:0 }, firstTimers = 0, busy = false;
  /* كلُّ تقديرٍ محفوظٌ ساعتَه، فلا يُسأل من لم يقدّر شيئاً بعد */
  page.querySelector('#bk').onclick = () => {
    if((counts[1] || counts[2] || counts[3]) && !confirm(T.quit)) return;
    goBack();
  };

  /* 🆕 b261 · نجمةُ الكلمات (224 ⑦ · `spec-reading-motivation.md` §٧): صورةُ النجوم عند فتح الجلسة، وأخرى في ختامها — وما زاد بينهما
     يطير (`wordStars` · star_fx.js). ولا يُسأل هنا أهي مكتبة: `my_stars` تقول: مادّةٌ بلا نجومٍ
     ترجع بلا قاعدة (`rule`) فلا يُرسم شيء. وتعذُّرُ الصورة الأولى ⇒ لا لحظة (لا تطير نجومٌ قديمة كأنّها جديدة). */
  const starsBefore = api.myStars(subject.id).then(r => r.data?.rule ? r.data : null, () => null);
  starsBefore.then(b => b && import('./star_fx.js').then(m => { m.loadCss(); m.preloadStarSounds(); }, () => {}));

  /* 🆕 b349 · «مجموعاتي» (card_sets.js · اختيارُ المالك «١أ»): مستودعُ المادّة يُسأل مع البطاقات — فمادّةٌ بلا مستودعٍ أو نداءٌ متعذّر
     ⇒ لا زرّ، ولا يُعرض زرٌّ يعتذر عند الضغط. و`tagged` ما في مجموعةٍ من بطاقات الجلسة: يتلوّن به الزرّ. */
  const bankAsk = api.myTags(subject.id).then(r => r.data?.[0] || null, () => null);
  const tagged = new Set(), SW = setWords(en);
  const sets = {
    label: SW.mine, labelOn: SW.mineOn,
    on: c => tagged.has(c.id),
    open: (c, btn) => openSheet({ host: page, subject, card: c, en, calm, manage: loadFlashcards, done: any => {
      if(any) tagged.add(c.id); else tagged.delete(c.id);
      stage?.paintSets(); if(btn.isConnected) btn.focus({ preventScroll: true }); } })
  };

  let stage = null;
  Promise.all([Promise.resolve().then(fetchCards), bankAsk]).then(([list, bank]) => {
    if(!page.isConnected) return;                     // غادر قبل الوصول — فلا تُرسم الجلسةُ فوق شاشةٍ أخرى
    queue = list || [];
    if(!queue.length){ toast(T.nothing, false); goBack(); return; }
    seen = queue.slice();          // queue تُستهلك بالـshift — واللعبة تحتاج الجولة كاملة
    firstTimers = queue.filter(c => (c.reps || 0) === 0).length;
    stage = cardStage(host, { en, calm, onRate: rate, keys: true, sets: bank ? sets : null });
    intervals(seen);
    /* ومن لا مجموعةَ له في المستودع لا يُسأل عن روابطه */
    if(bank?.tags?.length) api.cardTagLinks(seen.map(c => c.id)).then(r => r.data || [], () => [])
      .then(rows => { rows.forEach(x => tagged.add(x.card_id)); stage.paintSets(); });
    next();
  }).catch(e => { if(page.isConnected) host.innerHTML = errBox(e, 'الجلسة'); });

  /* 🆕 b306 · ما يقوله كلُّ زرِّ تقديرٍ قبل الضغط (`c._iv`) — يصل بعد البطاقات ولا تنتظره: بطاقةٌ كُشفت قبله تُعرض أزرارُها بلا مدّة */
  function intervals(list){
    api.cardIntervals(list.map(c => c.id)).then(r => r.data || {}, () => ({}))
      .then(m => list.forEach(c => { if(m[c.id]) c._iv = m[c.id]; }));
  }
  /* وشريطُ التقدّم بما أُنجز من البطاقات لا من التقديرات: المنسيّةُ تعود فلا تُحسب حتى تُعرف */
  const prog = page.querySelector('#fcProg'), soon = new Map();

  function next(how){
    if(prog && seen.length) prog.style.inlineSize = `${100 * (1 - new Set(queue.map(c => c.id)).size / seen.length)}%`;
    if(!queue.length) return finish();
    left.textContent = T.left(queue.length);
    stage.show(queue[0], queue.length, how);
  }

  async function rate(g, btn){
    if(busy) return;                    // نقرتان سريعتان لا تُقدّران مرّتين
    busy = true;
    stage.hold(btn);
    const c = queue[0];                 // 🔴 لا shift قبل أن تنجح الكتابة

    /* 🔴 واستثناءٌ مرميّ (دالّةٌ غير معرَّفة · انقطاعُ شبكة) يتخطّى فرع
       error تماماً. وكان يقع بعد shift — فتتقدّم الحالة بلا حفظ:
       الوجه الأول يبقى للبطاقة القديمة والمعنى يصير للتالية.
       عطلٌ صامتٌ لا يظهر في الطرفية لأن الوعد يُرفَض بلا مُلتقِط. */
    const res = await Promise.resolve().then(() => api.reviewCard(c.id, g)).catch(error => ({ error }));
    if(!page.isConnected) return;
    if(res?.error){ busy = false; stage.hold(null); toast(`${T.unsaved}: ${res.error.message || res.error}`, false); return; }

    queue.shift();                      // الآن فقط — بعد أن ثبتت الكتابة
    counts[g] = (counts[g] || 0) + 1;
    const sec = Number(res?.data?.due_in_sec);
    if(g > 1 && sec > 0) soon.set(c.id, sec); else soon.delete(c.id);
    pools.delete(subject.id);

    if(g === 1){
      queue.push(c);          // 🔑 لا تخرج قبل أن تصحّ — تعود إلى الذيل
      delete c._iv; intervals([c]);       // حالُها تغيّرت، فمُدَدُ أزرارها في عَودها غيرُ ما كانت
      /* «طريقتك في تذكّرها» — بعد الإخفاق وحده، وفي موضع أزرار التقدير: الجوابُ أمامه وهو يكتب ما يذكّره به */
      const note = await stage.miss(c.my_note);
      if(!page.isConnected) return;
      if(note && note !== c.my_note){
        c.my_note = note;                 // يظهر في عَودها داخل الجلسة نفسها
        api.saveMyNote(c.id, note).then(r => r, error => ({ error })).then(({ error }) => error && toast(error.message || String(error), false));
      }
    }
    busy = false;
    next(g === 1 ? 'under' : 'away');
  }

  function finish(){
    const total = seen.length, play = playable(subject, eligible(seen));
    page.querySelector('.fc-bar').remove();          // زرُّ الختام هو العودة — ولا عودتان في شاشة
    /* 🔑 الدعوة إلى اللعبة **بعد** الجلسة لا بدلها: المطابقة تعرّفٌ لا استرجاع،
       وتُنتج شعوراً بالإتقان أقوى مما تُنتجه البطاقة. فلو سبقت،
       لاستُبدل الأنفع بالأمتع. وتظهر بشرط البيانات لا بشرط المادة.
       📌 والعددُ عددُ البطاقات لا التقديرات: ما نُسي ثمّ عُرف بطاقةٌ واحدة */
    /* أقربُ عودةٍ من بين ما عُرف، وما دون نصف يومٍ لا يُقال: «بعد ١٠ دقائق» في ختام جلسةٍ لا تُعاد الآن خبرٌ بلا نفع */
    const near = Math.min(...[...soon.values()].filter(x => x >= 43200));
    host.innerHTML = doneHTML({ en, n: total, play, lesson: !!opts.back, counts, soon: Number.isFinite(near) ? near : 0,
      line: counts[1] > 0 ? 'miss' : firstTimers === total ? 'first' : counts[2] >= counts[3] ? 'hard' : 'easy', game: gameReady(subject, seen) ? GAME_NAME[gameOf(subject)] : '' });
    const out = host.querySelector('#back');
    out.onclick = () => goBack();
    out.focus({ preventScroll: true });
    if(play) host.querySelector('#play').onclick = () => { contentDir(false); playGame(subject, seen, goBack); };   // العنوان واللغة يُشتقّان من البطاقات

    /* 🆕 b261 · نجمةُ الكلمات — بعد الرسم، فالختامُ لا ينتظرها؛ وما لم يكتمل من كتبٍ اليوم لا يُرسم له شيء */
    (async () => {
      const before = await starsBefore;
      if(!before) return;
      const [{ data: after }, fx] = await Promise.all([
        api.myStars(subject.id).then(r => r, () => ({})), import('./star_fx.js').catch(() => null)]);
      const box = host.querySelector('#njWords');
      if(fx && box?.isConnected && after) fx.wordStars(box, { before, after, en });
    })();
  }
}


/* ═══════════ ③ الإضافة — كتابةً أو اختياراً ═══════════
   🆕 b347 · ٥ج · القائمةُ بطاقاتُ المادّة تحت دروسها (`subject_cards` · 472) لا مجموعاتُها (`subject_decks` ثمّ `browse_deck`):
   المجموعاتُ تفرغ بعد نقل البطاقات إلى المستودع، و`browse_deck` على المستودع لمشرفيه وحدهم (ق١٣). وصفحةٌ واحدة بلا خطوةٍ ثانية. */

function openAdd(subject){
  const en = cardsEn(subject), lang = en ? 'en' : 'ar';
  head('', '');
  app.innerHTML = subHTML(cardWords(en).add, subject.name, skeleton('rows', 2), en);
  const page = app.firstElementChild;
  page.querySelector('#bk').onclick = loadFlashcards;

  api.subjectCards(subject.id).then(r => r, error => ({ error })).then(({ data, error }) => {
    if(!page.isConnected) return;
    /* والكتابةُ تبقى ولو تعذّرت القائمة: لا شأنَ لإضافة كلمةٍ بها */
    app.innerHTML = addHTML(subject, (data || []).filter(l => (l.cards || []).length));
    if(error) toast(error.message || String(error), lang);
    document.getElementById('bk').onclick = loadFlashcards;
    document.getElementById('fcAdd').onsubmit = e => { e.preventDefault(); addByWriting(subject); };

    /* «الكلّ»: يحدّد ما لم يُحدَّد من الدرس، فإن كان محدَّداً كلُّه أزاله */
    app.querySelectorAll('[data-all]').forEach(b => b.onclick = () => {
      const box = [...app.querySelectorAll(`[data-les="${CSS.escape(b.dataset.all)}"] [data-c]:not(:disabled)`)];
      const on = box.some(i => !i.checked);
      box.forEach(i => { i.checked = on; });
    });

    const sub = document.getElementById('sub');
    if(sub) sub.onclick = async () => {
      /* والبطاقةُ في درسين تظهر مرّةً (`subject_cards`)، و`Set` احتياطٌ لا يكلّف */
      const ids = [...new Set([...app.querySelectorAll('[data-c]:checked:not(:disabled)')].map(i => +i.dataset.c))];
      if(!ids.length) return toast(en ? 'Select at least one card.' : 'بطاقة واحدة على الأقل', lang);

      sub.disabled = true;
      const { data, error } = await api.subscribeCards(ids).then(r => r, e => ({ error: e }));
      if(!sub.isConnected) return;
      sub.disabled = false;
      if(error) return toast(error.message, lang);
      if(en) toast(`Added ${cardWords(en).count(data.added)}.` + (data.already ? ` You already had ${data.already}.` : ''), lang);
      else toast(`أُضيفت ${AR(data.added)}` + (data.already ? `، وكانت ${AR(data.already)} عندك` : ''));
      pools.delete(subject.id);
      loadFlashcards();
    };
    scrollTop();
  });
}

async function addByWriting(subject){
  const en = cardsEn(subject), lang = en ? 'en' : 'ar';
  const fr = document.getElementById('fr'), bk = document.getElementById('bk2'), sv = document.getElementById('sv'), out = document.getElementById('out');
  const front = fr.value.trim(), back = bk.value.trim() || null;
  if(!front){ fr.focus(); return toast(en ? 'Enter a word or term first.' : 'الكلمة أولاً', lang); }

  sv.disabled = true;                   // نقرتان سريعتان لا تضيفان مرّتين
  const { data, error } = await api.addMyCard({ subject: subject.id, front, back }).then(r => r, e => ({ error: e }));
  if(!sv.isConnected) return;
  sv.disabled = false;
  if(error) return toast(error.message, lang);

  pools.delete(subject.id);
  const days = Number(data.due_in_days) || 0;
  if(en){
    const deck = `<bdi>${esc(data.deck)}</bdi>`;
    out.innerHTML = data.action === 'already'
      ? (days > 0 ? `You already have this card. It’s due ${days === 1 ? 'tomorrow' : `in ${days} days`}.` : 'This card is already in today’s review.')
      : data.action === 'attached' ? `Added to your review from ${deck}.` : `Added to ${deck}.`;
  }else out.innerHTML = data.action === 'already'
    ? (days > 0 ? `✔ هذه عندك منذ فترة، وتعود بعد ${N(days, 'يوم', 'يومين', 'أيام', 'يوماً')}` : '✔ هذه عندك منذ فترة، وهي في بطاقات اليوم')
    : data.action === 'attached'
    ? `✔ موجودة في «<bdi>${esc(data.deck)}</bdi>»، وأُضيفت إلى مراجعتك`
    : `✔ أُضيفت إلى «<bdi>${esc(data.deck)}</bdi>»`;

  fr.value = ''; bk.value = '';
  fr.focus();
}


/* ═══════════ ⑤ بطاقات درسٍ بعينه ═══════════
   تُنادى من student.js حين يضغط الطالب مصدرَ البطاقات في الدرس.

   🔑 والاشتراك **ضمنيّ لا زرٌّ منفصل**: فتحُها هو أخذُها. وزرُّ «أضِف»
      كان يعامل البطاقات فعلاً يقع مرّةً، وهي **مصدرٌ ثابت** يُعاد إليه
      كالصوت والاختبار.

   🔑 والجلسة **هذه البطاقات وحدها** لا طابور المادة: فأوّل لقاءٍ يقع
      في سياق درسه — والسياق جزءٌ من الترميز. ثمّ تدخل الطابور العامّ
      فتعود متباعدةً بعد أيام.
*/
/* 🆕 b148 · الوسيطُ الثاني صار **الدرسَ** لا المجموعة. والعلّةُ في `165`:
   بطاقاتُ درسٍ واحد قد تتوزّع على مجموعاتٍ عدّة (`card_lessons`)، فلا
   مجموعةَ واحدة تُمثّله — و`lesson_cards` تجمعها بحارسَيها. */
export function openLessonDeck(subject, lesson, back){
  openSession(subject, {
    label: lesson.title,
    back,
    fetch: async () => {
      const { data, error } = await api.lessonCards(lesson.id);
      if(error) throw error;
      const cards = data || [];

      /* ما ليس في صندوقه يُضمّ الآن — فتبدأ جدولتُه من هذه اللحظة.
         والفشل لا يمنع المراجعة: القراءة تعمل بلا اشتراك، وتُعاد
         المحاولة في الفتح التالي. */
      const fresh = cards.filter(c => !c.mine).map(c => c.id);
      if(fresh.length){
        try{ await api.subscribeCards(fresh); }catch(e){}
      }

      /* 🔓 b148 · وسقط نداءُ `deck_cards` الثاني: `browse_deck` كانت لا
         تُرجع `note` فتُكمَّل منه — و`lesson_cards` تحملها في ردّها الأوّل
         (ومعها `front_image` الّتي لم تكن تبلغ هذا المسار منذ `160`). */
      return cards.map(c => ({
        ...c,
        reps:  c.mine ? 1 : 0,          // ما كان عنده ليس أوّل لقاء
        entry: 'lesson',
        my_note: null
      }));
    }
  });
}


/* ═══════════ ⑥ جلسةُ مجموعة — «مجموعاتي» (🆕 b349) ═══════════
   الجلسةُ العاديّة كما هي (و٢ · spec-card-tags.md §٤·٣ ③): الأزرارُ الثلاثة ومُدَدُها، والمنسيّةُ تعود إلى الذيل، و«طريقتك في تذكّرها»،
   والختامُ ولعبتُه — ولا شيءَ جديدٌ إلّا مصدرُ البطاقات. **وكلُّ تقديرٍ يُسجَّل بـ`review_card`** فالجدولُ واحد.
   والعنوانُ اسمُ المجموعة، والعودةُ إلى «تذكّرها» (بلا `back`: فالختامُ يقول «عودة» لا «عودة إلى الدرس»).
   tag: { id, name } مجموعةٌ سمّاها · أو { auto: 'hard', name } «الأصعب عليك» */
export function openSetSession(subject, tag){
  openSession(subject, {
    label: tag.name,
    fetch: async () => {
      const { data, error } = await api.tagSessionCards(tag.id ?? null, subject.id, tag.auto ?? null);
      if(error) throw error;
      return data?.cards || [];
    }
  });
}
