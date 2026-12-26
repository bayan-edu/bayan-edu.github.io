/* ══════════════════════════════════════════════════════════
   بيان — card_sets.js · «مجموعاتي» (🆕 b349)

   مجموعاتُ الطالب على بطاقاته (`spec-card-tags.md` · 479): يجمع ما يراجعه في مجموعاتٍ يسمّيها بنفسه، ويراجع منها متى شاء.
   والوسمُ عدسةٌ على البطاقة لا صندوقٌ جديد: لا ينقلها ولا يقسم جدولها، وجلسةُ المجموعة جلسةٌ عاديّة بأزرارها الثلاثة (و٢).

   🎨 **الشكلُ باختيار المالك (٢٦ ديسمبر · «١أ، ٢ ب»)** من لوحاتٍ رُسمت فوق الشاشتين الحقيقيّتين:
      ① **في الجلسة زرٌّ يفتح ورقة** (`openSheet`) — لا شرائحَ على كلّ بطاقة: تلك تظهر لمن لا يريد التنظيم وتأخذ سطراً فوق أزرار التقدير.
      ② **في «تذكّرها» قسمٌ واحد بلوحةٍ لكلّ مستودع** (`drawSets`) — لا صفٌّ تحت كلّ رزمة: المجموعةُ للمستودع (و٣)، فالصفُّ كان
         يكرّرها تحت كلّ مادّةٍ منه (English وSTEP · الكيمياء والعلوم المتكاملة).

   🔑 **والمادّةُ المفتوحة مدخلُ كلّ نداء** والقاعدةُ تشتقّ مستودعَها — فلسانُ اللوحة والورقة لسانُ موادّ المستودع (واحدٌ في كلّ مستودع · 479).
   🔑 **والورقةُ `<dialog>` في الطبقة العليا:** تُغلق بـEsc وبالضغط خارجها، وأزرارُ التقدير خلفها لا تُضغط وهي مفتوحة،
      ومفاتيحُ الجلسة (المسافة · ١ ٢ ٣) لا تقع فيها (`cardStage`). والخطأُ يُكتب في الورقة نفسِها: الرسالةُ العائمة (`toast`) تحتها لا تُرى.
   📌 **وأخطاءُ الطالب بـ`hint` ثابت من القاعدة** (tag_name · tag_dup · tag_limit · tag_missing) تُترجم هنا — والرسالةُ العربيّة للسجلّ.
   ⏳ **وصفحةُ المجموعة (إعادةُ التسمية · الحذف · إضافةُ كلمات) هي الواجهة ب** — فلا زرَّ «إدارة» هنا حتى تُبنى: لا يُعرض زرٌّ يعتذر.
   ══════════════════════════════════════════════════════════ */
import * as api from './api.js';
import { esc, escA, AR, N, dirOf } from './ui.js';
import { cardsEn, SETS_IC } from './cards_page.js';

const line = (d, w = 2) => `<svg class="fc-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC = {
  sets: SETS_IC,
  hard: line('<path d="m3 20 6.5-12 4 6.5 2.5-3.5L21 20H3z"/>'),
  plus: line('<path d="M12 5v14M5 12h14"/>', 2.2),
  x:    line('<path d="M18 6 6 18M6 6l12 12"/>', 2.2)
};

/* النصوص (spec §٤·٤ · bayan-language-identity): الأزرارُ أسماءٌ ومصادر، والخطابُ بالكاف والماضي — ولا كلمة «مستودع» للطالب.
   📌 ومثالُ الاسم «ما يختلط عليّ» لا «في المطار»: يصلح لكلّ مادّة، والعلومُ والعربيّةُ لا مطارَ فيهما */
const W = {
  ar: { mine: 'مجموعاتي', mineOn: 'مجموعاتي: البطاقة في مجموعة', hard: 'الأصعب عليك', newSet: 'مجموعة جديدة', name: 'مثل: ما يختلط عليّ',
        create: 'إنشاء', close: 'إغلاق', start: 'بدء', tip: 'تُحفظ الكلمات أسهل حين يجمعها موضوع أو موقف',
        empty: 'تُضاف إليها البطاقات من زرّ «مجموعاتي» في أثناء المراجعة', limit: 'بلغت مجموعاتك عشرين', none: 'لا مجموعات لك هنا بعد',
        count: n => n > 0 ? N(n, 'بطاقة واحدة', 'بطاقتان', 'بطاقات', 'بطاقة') : 'لا بطاقات بعد', num: n => AR(n), quote: t => `«${t}»`,
        skip: 'هذه البطاقة لا تدخل هذه المجموعة', fail: 'تعذّر الحفظ',
        err: { tag_name: 'اسم المجموعة من حرف إلى ثلاثين', tag_dup: 'لك مجموعة بهذا الاسم', tag_limit: 'بلغت مجموعاتك عشرين', tag_missing: 'هذه المجموعة لم تعد موجودة' } },
  en: { mine: 'My sets', mineOn: 'My sets: this card is in a set', hard: 'Hardest for you', newSet: 'New set', name: 'e.g. At the airport',
        create: 'Create', close: 'Close', start: 'Start', tip: 'Words stick better when a topic or a situation ties them together',
        empty: 'Add cards to it with the My sets button while you review', limit: 'You have 20 sets', none: 'No sets here yet',
        count: n => n > 0 ? `${n} ${Number(n) === 1 ? 'card' : 'cards'}` : 'No cards yet', num: n => String(n), quote: t => `“${t}”`,
        skip: 'This card can’t go in this set', fail: 'Not saved',
        err: { tag_name: 'A set name is 1 to 30 characters', tag_dup: 'You already have a set with this name', tag_limit: 'You have 20 sets', tag_missing: 'This set no longer exists' } }
};
export const setWords = en => W[en ? 'en' : 'ar'];
const why = (e, w) => w.err[e?.hint] || e?.message || w.fail;
const MAX = 20;                                                   // حارسُ القاعدة (save_tag · tag_limit) — وهنا لإخفاء الخانة قبل أن يُرفض
const locale = en => en ? 'lang="en" dir="ltr"' : 'lang="ar" dir="rtl"';


/* ═══════════ ① الورقة — من زرّ «مجموعاتي» على وجه الإجابة ═══════════
   o: { host الصفحةُ التي تُلحق بها (فتُزال معها إن غادر), subject, card, en, calm, done(في مجموعةٍ أم لا) }
   📌 مجموعاتُه تُقرأ عند الفتح (`my_tags(subject, card)` · `has`) لا من ذاكرة الجلسة: أعدادُها حيّة، وما أُنشئ في ورقةٍ سابقة حاضر. */
export function openSheet({ host, subject, card, en, calm, done }){
  const w = setWords(en), term = String(card.front || '').replace(/\{\{\s*\}\}/g, '…');
  const dlg = document.createElement('dialog');
  dlg.className = `tg-sheet${calm ? ' calm' : ''}`;
  dlg.setAttribute('aria-labelledby', 'tgT');
  dlg.lang = en ? 'en' : 'ar'; dlg.dir = en ? 'ltr' : 'rtl';
  /* الحشوةُ في ‎.tg-sh-in‎ لا في الحوار: فالضغطةُ على الحوار نفسِه ضغطةٌ على ما خلفه (الغطاء) فتُغلقه */
  dlg.innerHTML = `<div class="tg-sh-in">
    <header class="tg-sh-h"><div class="tg-sh-t"><h2 id="tgT">${w.mine}</h2><p class="tg-of"><bdi dir="${dirOf(term)}">${esc(w.quote(term))}</bdi></p></div>
      <button type="button" class="tg-x" aria-label="${escA(w.close)}" title="${escA(w.close)}">${IC.x}</button></header>
    <ul class="tg-list" aria-label="${escA(w.mine)}" aria-busy="true"></ul>
    <form class="tg-new-f" novalidate><label class="tg-nl" for="tgN">${w.newSet}</label>
      <div class="tg-new"><input id="tgN" type="text" dir="auto" maxlength="30" autocomplete="off" enterkeyhint="done" placeholder="${escA(w.name)}">
        <button class="fc-btn">${w.create}</button></div></form>
    <p class="tg-lim" hidden>${w.limit}</p>
    <p class="tg-err" role="alert"></p>
    <p class="tg-hint">${w.tip}</p></div>`;
  host.append(dlg);
  const $ = s => dlg.querySelector(s), list = $('.tg-list'), form = $('.tg-new-f'), input = $('#tgN'), err = $('.tg-err');
  const say = t => { err.textContent = t || ''; };
  let tags = [];

  /* الإغلاقُ يُتمّ عملَه في ساعته ولا ينتظر حدثَ `close`: فذاك يُرسَل لاحقاً، ولم يصل قطّ في لوحة المتصفّح المخفيّة (قيس ٢٦ ديسمبر)
     فبقيت الورقةُ في الصفحة بعد إغلاقها. وEsc يمرّ بـ`cancel` إلى الطريق نفسه، و`close` احتياطٌ لما سواهما */
  let over = false;
  const close = () => { if(over) return; over = true; if(dlg.open) dlg.close(); dlg.remove(); done?.(tags.some(t => t.has)); };
  dlg.addEventListener('cancel', e => { e.preventDefault(); close(); });
  dlg.addEventListener('close', close);
  dlg.addEventListener('click', e => { if(e.target === dlg) close(); });
  $('.tg-x').onclick = close;
  dlg.showModal();

  const row = t => `<li><label><input type="checkbox" data-t="${escA(t.id)}"${t.has ? ' checked' : ''}>
      <span class="tg-ln"><bdi>${esc(t.name)}</bdi></span><span class="fc-n">${w.num(t.n)}</span></label></li>`;
  const paint = () => {
    list.innerHTML = tags.map(row).join('');
    list.hidden = !tags.length;
    form.hidden = tags.length >= MAX; $('.tg-lim').hidden = tags.length < MAX;
    list.querySelectorAll('[data-t]').forEach(box => box.onchange = () => flip(box));
  };

  /* الوسمُ ساعةَ الضغط بلا زرّ حفظ — ويُردّ المربّعُ إن رُفض */
  async function flip(box){
    const t = tags.find(x => String(x.id) === box.dataset.t), on = box.checked;
    box.disabled = true; say('');
    const { data, error } = await api.tagCards(t.id, [card.id], on).then(r => r, e => ({ error: e }));
    if(!dlg.isConnected) return;
    box.disabled = false;
    /* بطاقةٌ لا يحقّ له درسُها أو من مستودعٍ آخر تسقط صامتةً في القاعدة (`skipped`) — وهنا يُقال ذلك ولا يُعلَّم المربّع */
    const refused = !error && on && data?.skipped > 0 && !data.added && !data.already;
    if(error || refused){ box.checked = !on; return say(error ? why(error, w) : w.skip); }
    if(t.has !== on){ t.has = on; t.n = Math.max(0, (t.n || 0) + (on ? 1 : -1)); }
    box.closest('label').querySelector('.fc-n').textContent = w.num(t.n);
  }

  /* الإنشاءُ ثمّ الوسم: مجموعةٌ تُنشأ من بطاقةٍ مفتوحة تبدأ بها */
  form.onsubmit = async e => {
    e.preventDefault();
    const name = input.value.trim(), btn = form.querySelector('button');
    if(!name){ input.focus(); return say(w.err.tag_name); }
    btn.disabled = true; say('');
    const made = await api.saveTag(null, subject.id, name).then(r => r, e => ({ error: e }));
    if(!dlg.isConnected) return;
    if(made.error){ btn.disabled = false; input.focus(); return say(why(made.error, w)); }
    const t = { id: made.data.id, name: made.data.name, n: made.data.n || 0, has: false };
    const put = await api.tagCards(t.id, [card.id], true).then(r => r, e => ({ error: e }));
    if(!dlg.isConnected) return;
    btn.disabled = false;
    if(put.error) say(why(put.error, w));
    else if(put.data?.added || put.data?.already){ t.has = true; t.n += put.data.added || 0; }
    else say(w.skip);
    tags.push(t); paint(); input.value = '';
    list.querySelector(`[data-t="${CSS.escape(String(t.id))}"]`)?.closest('li').scrollIntoView({ block: 'nearest' });
  };

  api.myTags(subject.id, card.id).then(r => r, e => ({ error: e })).then(({ data, error }) => {
    if(!dlg.isConnected) return;
    list.removeAttribute('aria-busy');
    if(error) return say(why(error, w));
    tags = (data?.[0]?.tags || []).map(t => ({ ...t, has: !!t.has }));
    paint();
    /* بالفأرة يُكتب الاسمُ فوراً حين لا مجموعات — وعلى اللمس لا يُفتح المفتاح على من لم يطلبه */
    if(!tags.length && matchMedia('(hover:hover) and (pointer:fine)').matches) input.focus();
  });
}


/* ═══════════ ② «تذكّرها» — قسمٌ واحد «مجموعاتي» ═══════════
   بعد رزم بطاقات اليوم وقبل «بقية المواد»، ولكلّ مستودعٍ لوحةٌ باسمه وبلسانه. ويغيب القسمُ كلُّه حتى تُنشأ أوّلُ مجموعة
   أو تبلغ «الأصعب عليك» ثلاثاً (`my_tags()` لا تعيد غيرَ ذلك) — فلا فراغَ يُرسم لمن لم يبدأ.
   📌 والجلسةُ تُفتح بأوّل مادّةٍ من موادّ المستودع في قائمته: `tag_session_cards` تشترط مستودعَها لا مادّةً بعينها، ولسانُ موادّه واحد.
   `start(subject, { id, name } | { auto, name })` يأتي من flashcards.js — فلا استيرادَ دائريّ. */
export async function drawSets(page, subjects, start, focusId = null){
  const { data, error } = await api.myTags().then(r => r, e => ({ error: e }));
  if(error || !page.isConnected) return;                          // تعذُّرُه يُسقط القسمَ وحده، والصفحةُ كما كانت
  const order = new Map(subjects.map((s, i) => [String(s.id), i]));
  const banks = (data || []).map(b => ({ ...b, subject: subjects.find(s => (b.subjects || []).includes(s.id)) }))
    .filter(b => b.subject && ((b.tags || []).length || b.auto))
    .sort((a, b) => order.get(String(a.subject.id)) - order.get(String(b.subject.id)));
  if(!banks.length) return;

  /* اسمُ المستودع (English · العلوم · اللغة العربية · واسمُ المادّة لمستودعها) — وإن تعذّر فاسمُ مادّته */
  const titles = await api.bankTitles(banks.map(b => b.bank)).then(r => new Map((r.data || []).map(d => [d.id, d.title])), () => new Map());
  if(!page.isConnected) return;

  page.querySelector('.tg-sec')?.remove();
  const html = `<section class="tg-sec" aria-labelledby="tgSecT"><h2 class="fc-k tg-sec-h" id="tgSecT">${IC.sets}<span>${W.ar.mine}</span></h2>
    <div class="tg-banks">${banks.map(b => bankHTML(b, titles.get(b.bank) || b.subject.name)).join('')}</div></section>`;
  const decks = page.querySelector('#fcBody .fc-decks');
  if(decks) decks.insertAdjacentHTML('afterend', html);
  else page.querySelector('#fcBody').insertAdjacentHTML('afterbegin', html);

  page.querySelectorAll('.tg-bank').forEach(panel => {
    const b = banks.find(x => String(x.bank) === panel.dataset.bank), w = setWords(cardsEn(b.subject));
    panel.querySelector('[data-auto]')?.addEventListener('click', () => start(b.subject, { auto: 'hard', name: w.hard }));
    panel.querySelectorAll('[data-t]').forEach(el => el.onclick = () => {
      const t = b.tags.find(x => String(x.id) === el.dataset.t);
      if(!(t.n > 0)) return flash(el, w.empty);                    // ولا تُفتح جلسةٌ تعود فارغة: والبطاقةُ الصغيرة تقول «لا بطاقات بعد»، فيُقال من أين تُملأ
      start(b.subject, { id: t.id, name: t.name });
    });
    panel.querySelector('[data-new]')?.addEventListener('click', e => newTile(e.currentTarget.closest('li'), b, w, id => drawSets(page, subjects, start, id)));
  });
  /* بعد «إنشاء» يُعاد رسمُ القسم، فيقف التركيزُ على المجموعة الجديدة لا على الصفحة كلّها (قيس ٢٦ ديسمبر: كان يسقط إلى body) */
  if(focusId != null) page.querySelector(`.tg-tile[data-t="${CSS.escape(String(focusId))}"]`)?.focus();
}

function bankHTML(b, title){
  const en = cardsEn(b.subject), w = setWords(en), tags = b.tags || [];
  const tile = (attr, name, n, cls = '', ic = '') => `<li><button type="button" class="tg-tile${cls}" ${attr} aria-label="${escA(`${w.start}: ${name}${en ? ', ' : '، '}${w.count(n)}`)}">${ic}
      <span class="tg-nm"><bdi>${esc(name)}</bdi></span><span class="tg-ct">${w.count(n)}</span></button></li>`;
  return `<div class="tg-bank" data-bank="${escA(b.bank)}" ${locale(en)}><h3 class="tg-bk"><bdi>${esc(title)}</bdi></h3>
    <ul class="tg-tiles">${b.auto ? tile('data-auto', w.hard, b.auto.n, ' auto', `<span class="tg-ic">${IC.hard}</span>`) : ''}${
      tags.map(t => tile(`data-t="${escA(t.id)}"`, t.name, t.n)).join('')}${
      tags.length < MAX ? `<li class="tg-li-new"><button type="button" class="tg-tile new" data-new>${IC.plus}<span>${w.newSet}</span></button></li>` : ''}</ul></div>`;
}

/* «مجموعة جديدة» من «تذكّرها»: الخانةُ مكانَ البطاقة الصغيرة، وEsc يردّها. والمجموعةُ تُملأ من زرّ «مجموعاتي» في الجلسة */
function newTile(li, b, w, redraw){
  const was = li.innerHTML;
  li.classList.add('open');
  li.innerHTML = `<form class="tg-inline" novalidate><div class="tg-new"><input type="text" dir="auto" maxlength="30" autocomplete="off" enterkeyhint="done"
      aria-label="${escA(w.newSet)}" placeholder="${escA(w.name)}"><button class="fc-btn">${w.create}</button></div><p class="tg-err" role="alert"></p></form>`;
  const f = li.querySelector('form'), input = f.querySelector('input'), err = f.querySelector('.tg-err');
  const back = () => { li.classList.remove('open'); li.innerHTML = was; li.querySelector('[data-new]').onclick = () => newTile(li, b, w, redraw); li.querySelector('[data-new]').focus(); };
  input.onkeydown = e => { if(e.key === 'Escape'){ e.preventDefault(); back(); } };
  input.focus();
  f.onsubmit = async e => {
    e.preventDefault();
    const name = input.value.trim(), btn = f.querySelector('button');
    if(!name){ input.focus(); err.textContent = w.err.tag_name; return; }
    btn.disabled = true; err.textContent = '';
    const { data, error } = await api.saveTag(null, b.subject.id, name).then(r => r, e => ({ error: e }));
    if(!li.isConnected) return;
    btn.disabled = false;
    if(error){ err.textContent = why(error, w); return input.focus(); }
    redraw(data?.id);
  };
}

/* سطرٌ قصيرٌ تحت البطاقة الصغيرة نفسِها — لا رسالةٌ عائمة في طرف الشاشة بعيدةٌ عمّا ضُغط. وفوق ما تحتها لا بينهما: فلا تتحرّك اللوحة */
function flash(el, text){
  const li = el.closest('li');
  li.querySelector('.tg-say')?.remove();
  li.insertAdjacentHTML('beforeend', `<p class="tg-say" role="status">${esc(text)}</p>`);
  setTimeout(() => li.querySelector('.tg-say')?.remove(), 3200);
}
