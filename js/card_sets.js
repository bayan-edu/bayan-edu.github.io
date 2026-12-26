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
   🆕 b350 · ④ **صفحةُ المجموعة — للترتيب لا للمراجعة** (`openSetPage` · الواجهة ب · لوحةُ المالك ٣): «بدء» وعددُها، وإعادةُ التسمية،
      و«إضافة كلمات» من صندوقه تحت دروس المادّة، وكلماتُها بزرّ إزالةٍ لكلٍّ (وتراجعٌ عن آخر إزالة)، و«حذف المجموعة» آخرَها بتأكيد.
      ⏳ وما تركته المواصفةُ للبناء حُسم هنا ويُعرض على المالك: **مدخلُها زرّ «⋯» في زاوية كلّ مجموعةٍ في «تذكّرها»** (الضغطةُ المطوّلة
      لا تقع بالفأرة، وزرٌّ ظاهرٌ يُكتشف على اللمس أيضاً) · **و«إدارة مجموعاتي» في الورقة يعود إلى قسم «مجموعاتي»** في «تذكّرها»
      — فهو مكانُ المجموعات كلِّها، وكلُّ تقديرٍ في الجلسة حُفظ ساعةَ ضُغط فلا يضيع بالخروج.
   ══════════════════════════════════════════════════════════ */
import * as api from './api.js';
import { esc, escA, AR, N, dirOf, app, head, toast, scrollTop, skeleton, backText } from './ui.js';
import { cardsEn, cardWords, subHTML, SETS_IC } from './cards_page.js';

const line = (d, w = 2) => `<svg class="fc-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC = {
  sets: SETS_IC,
  hard: line('<path d="m3 20 6.5-12 4 6.5 2.5-3.5L21 20H3z"/>'),
  plus: line('<path d="M12 5v14M5 12h14"/>', 2.2),
  x:    line('<path d="M18 6 6 18M6 6l12 12"/>', 2.2),
  go:   line('<path d="M5 12h14M13 6l6 6-6 6"/>').replace('fc-ic', 'fc-ic lp-flip'),     // إلى الأمام: يساراً في العربيّة
  pen:  line('<path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="m13.5 6.5 4 4"/>'),
  more: line('<circle cx="5" cy="12" r=".8"/><circle cx="12" cy="12" r=".8"/><circle cx="19" cy="12" r=".8"/>', 2.6)
};

/* النصوص (spec §٤·٤ · bayan-language-identity): الأزرارُ أسماءٌ ومصادر، والخطابُ بالكاف والماضي — ولا كلمة «مستودع» للطالب.
   📌 ومثالُ الاسم «ما يختلط عليّ» لا «في المطار»: يصلح لكلّ مادّة، والعلومُ والعربيّةُ لا مطارَ فيهما */
const W = {
  ar: { mine: 'مجموعاتي', mineOn: 'مجموعاتي: البطاقة في مجموعة', hard: 'الأصعب عليك', newSet: 'مجموعة جديدة', name: 'مثل: ما يختلط عليّ',
        create: 'إنشاء', close: 'إغلاق', start: 'بدء', tip: 'تُحفظ الكلمات أسهل حين يجمعها موضوع أو موقف',
        empty: 'تُضاف إليها البطاقات من زرّ «مجموعاتي» في أثناء المراجعة', limit: 'بلغت مجموعاتك عشرين', none: 'لا مجموعات لك هنا بعد',
        count: n => n > 0 ? N(n, 'بطاقة واحدة', 'بطاقتان', 'بطاقات', 'بطاقة') : 'لا بطاقات بعد', num: n => AR(n), quote: t => `«${t}»`,
        skip: 'هذه البطاقة لا تدخل هذه المجموعة', fail: 'تعذّر الحفظ',
        manage: 'إدارة مجموعاتي', manageOne: t => `إدارة «${t}»`, rename: 'إعادة التسمية', add: 'إضافة كلمات', save: 'حفظ', cancel: 'إلغاء',
        del: 'حذف المجموعة', stay: 'تبقى كلماتها في مراجعتك', ask: t => `حذف «${t}»؟`, yes: 'حذف', deleted: t => `حُذفت مجموعة «${t}»`,
        noWords: 'لا كلمات في هذه المجموعة بعد', remove: t => `إزالة «${t}» من المجموعة`, removeT: 'إزالة من المجموعة',
        removed: t => `أُزيلت «${t}» من المجموعة`, undo: 'تراجع',
        inSet: 'في المجموعة', allIn: 'كلّها في المجموعة', addSel: 'إضافة المختار', pick: 'بطاقة واحدة على الأقل',
        added: n => `أُضيفت ${N(n, 'بطاقة واحدة', 'بطاقتان', 'بطاقات', 'بطاقة')}`, noneMine: 'لا بطاقات في مراجعتك من دروس هذه المادة بعد',
        err: { tag_name: 'اسم المجموعة من حرف إلى ثلاثين', tag_dup: 'لك مجموعة بهذا الاسم', tag_limit: 'بلغت مجموعاتك عشرين', tag_missing: 'هذه المجموعة لم تعد موجودة' } },
  en: { mine: 'My sets', mineOn: 'My sets: this card is in a set', hard: 'Hardest for you', newSet: 'New set', name: 'e.g. At the airport',
        create: 'Create', close: 'Close', start: 'Start', tip: 'Words stick better when a topic or a situation ties them together',
        empty: 'Add cards to it with the My sets button while you review', limit: 'You have 20 sets', none: 'No sets here yet',
        count: n => n > 0 ? `${n} ${Number(n) === 1 ? 'card' : 'cards'}` : 'No cards yet', num: n => String(n), quote: t => `“${t}”`,
        skip: 'This card can’t go in this set', fail: 'Not saved',
        manage: 'Manage my sets', manageOne: t => `Manage “${t}”`, rename: 'Rename', add: 'Add words', save: 'Save', cancel: 'Cancel',
        del: 'Delete set', stay: 'Its words stay in your review', ask: t => `Delete “${t}”?`, yes: 'Delete', deleted: t => `Deleted “${t}”.`,
        noWords: 'No words in this set yet', remove: t => `Remove “${t}” from this set`, removeT: 'Remove from this set',
        removed: t => `Removed “${t}” from this set.`, undo: 'Undo',
        inSet: 'In this set', allIn: 'All in this set', addSel: 'Add selected', pick: 'Select at least one card.',
        added: n => `Added ${n} ${Number(n) === 1 ? 'card' : 'cards'}.`, noneMine: 'None of this subject’s lesson cards are in your review yet',
        err: { tag_name: 'A set name is 1 to 30 characters', tag_dup: 'You already have a set with this name', tag_limit: 'You have 20 sets', tag_missing: 'This set no longer exists' } }
};
export const setWords = en => W[en ? 'en' : 'ar'];
const why = (e, w) => w.err[e?.hint] || e?.message || w.fail;
const MAX = 20;                                                   // حارسُ القاعدة (save_tag · tag_limit) — وهنا لإخفاء الخانة قبل أن يُرفض
const locale = en => en ? 'lang="en" dir="ltr"' : 'lang="ar" dir="rtl"';


/* ═══════════ ① الورقة — من زرّ «مجموعاتي» على وجه الإجابة ═══════════
   o: { host الصفحةُ التي تُلحق بها (فتُزال معها إن غادر), subject, card, en, calm, done(في مجموعةٍ أم لا), manage(إلى «تذكّرها») }
   🆕 b350 · و«إدارة مجموعاتي» في ذيلها (spec §٤·٣ ①) يعود إلى قسم «مجموعاتي» ويقف على لوحة هذا المستودع — ويغيب حتى تكون له مجموعة.
      وهو في سطر التلميح نفسِه لا تحته: فالورقةُ لا تطول في نافذةٍ علوُّها ٥٧٤، وتبقى ثلاثُ مجموعاتٍ ظاهرة
   📌 مجموعاتُه تُقرأ عند الفتح (`my_tags(subject, card)` · `has`) لا من ذاكرة الجلسة: أعدادُها حيّة، وما أُنشئ في ورقةٍ سابقة حاضر. */
export function openSheet({ host, subject, card, en, calm, done, manage }){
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
    <div class="tg-sh-f"><p class="tg-hint">${w.tip}</p><button type="button" class="tg-mng" hidden>${w.manage}</button></div></div>`;
  host.append(dlg);
  const $ = s => dlg.querySelector(s), list = $('.tg-list'), form = $('.tg-new-f'), input = $('#tgN'), err = $('.tg-err');
  const say = t => { err.textContent = t || ''; };
  let tags = [], bank = null;

  /* الإغلاقُ يُتمّ عملَه في ساعته ولا ينتظر حدثَ `close`: فذاك يُرسَل لاحقاً، ولم يصل قطّ في لوحة المتصفّح المخفيّة (قيس ٢٦ ديسمبر)
     فبقيت الورقةُ في الصفحة بعد إغلاقها. وEsc يمرّ بـ`cancel` إلى الطريق نفسه، و`close` احتياطٌ لما سواهما */
  let over = false;
  const close = () => { if(over) return; over = true; if(dlg.open) dlg.close(); dlg.remove(); done?.(tags.some(t => t.has)); };
  dlg.addEventListener('cancel', e => { e.preventDefault(); close(); });
  dlg.addEventListener('close', close);
  dlg.addEventListener('click', e => { if(e.target === dlg) close(); });
  $('.tg-x').onclick = close;
  $('.tg-mng').onclick = () => { land = { bank }; close(); manage(); };
  dlg.showModal();

  const row = t => `<li><label><input type="checkbox" data-t="${escA(t.id)}"${t.has ? ' checked' : ''}>
      <span class="tg-ln"><bdi>${esc(t.name)}</bdi></span><span class="fc-n">${w.num(t.n)}</span></label></li>`;
  const paint = () => {
    list.innerHTML = tags.map(row).join('');
    list.hidden = !tags.length;
    form.hidden = tags.length >= MAX; $('.tg-lim').hidden = tags.length < MAX;
    $('.tg-mng').hidden = !tags.length || !manage || bank == null;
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
    bank = data?.[0]?.bank ?? null;
    paint();
    /* بالفأرة يُكتب الاسمُ فوراً حين لا مجموعات — وعلى اللمس لا يُفتح المفتاح على من لم يطلبه */
    if(!tags.length && matchMedia('(hover:hover) and (pointer:fine)').matches) input.focus();
  });
}


/* ═══════════ ② «تذكّرها» — قسمٌ واحد «مجموعاتي» ═══════════
   بعد رزم بطاقات اليوم وقبل «بقية المواد»، ولكلّ مستودعٍ لوحةٌ باسمه وبلسانه. ويغيب القسمُ كلُّه حتى تُنشأ أوّلُ مجموعة
   أو تبلغ «الأصعب عليك» ثلاثاً (`my_tags()` لا تعيد غيرَ ذلك) — فلا فراغَ يُرسم لمن لم يبدأ.
   📌 والجلسةُ تُفتح بأوّل مادّةٍ من موادّ المستودع في قائمته: `tag_session_cards` تشترط مستودعَها لا مادّةً بعينها، ولسانُ موادّه واحد.
   go: { start(subject, { id, name } | { auto, name }), home() } يأتي من flashcards.js — فلا استيرادَ دائريّ.
   🆕 b350 · وفي زاوية كلّ مجموعةٍ سمّاها زرُّ «⋯» إلى صفحتها (④) — والبطاقةُ الصغيرة نفسُها تبقى زرَّ الجلسة (قرار b287).
      و`land`: حيث يقف التركيزُ بعد العودة من صفحة المجموعة أو من «إدارة مجموعاتي» في الورقة — لا في رأس الصفحة. */
let land = null;
export async function drawSets(page, subjects, go, focusId = null){
  const want = land; land = null;                                  // مرّةً واحدة: رسمٌ لاحقٌ لا يقفز إليها ثانيةً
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
    const title = titles.get(b.bank) || b.subject.name;
    panel.querySelector('[data-auto]')?.addEventListener('click', () => go.start(b.subject, { auto: 'hard', name: w.hard }));
    panel.querySelectorAll('[data-t]').forEach(el => el.onclick = () => {
      const t = b.tags.find(x => String(x.id) === el.dataset.t);
      if(!(t.n > 0)) return flash(el, w.empty);                    // ولا تُفتح جلسةٌ تعود فارغة: والبطاقةُ الصغيرة تقول «لا بطاقات بعد»، فيُقال من أين تُملأ
      go.start(b.subject, { id: t.id, name: t.name });
    });
    panel.querySelectorAll('[data-mg]').forEach(el => el.onclick = () => {
      const t = b.tags.find(x => String(x.id) === el.dataset.mg);
      openSetPage(b.subject, { id: t.id, name: t.name, bank: b.bank }, { ...go, title });
    });
    panel.querySelector('[data-new]')?.addEventListener('click', e => newTile(e.currentTarget.closest('li'), b, w, id => drawSets(page, subjects, go, id)));
  });
  /* بعد «إنشاء» يُعاد رسمُ القسم، فيقف التركيزُ على المجموعة الجديدة لا على الصفحة كلّها (قيس ٢٦ ديسمبر: كان يسقط إلى body) */
  if(focusId != null) page.querySelector(`.tg-tile[data-t="${CSS.escape(String(focusId))}"]`)?.focus();
  else if(want){
    const panel = page.querySelector(`.tg-bank[data-bank="${CSS.escape(String(want.bank))}"]`);
    const el = (want.tag != null && panel?.querySelector(`[data-mg="${CSS.escape(String(want.tag))}"]`)) || panel?.querySelector('.tg-bk');
    if(el){ if(el.matches('.tg-bk')) el.tabIndex = -1; el.scrollIntoView({ block: 'center' }); el.focus({ preventScroll: true }); }
  }
}

function bankHTML(b, title){
  const en = cardsEn(b.subject), w = setWords(en), tags = b.tags || [];
  const tile = (attr, name, n, cls = '', ic = '') => `<button type="button" class="tg-tile${cls}" ${attr} aria-label="${escA(`${w.start}: ${name}${en ? ', ' : '، '}${w.count(n)}`)}">${ic}
      <span class="tg-nm"><bdi>${esc(name)}</bdi></span><span class="tg-ct">${w.count(n)}</span></button>`;
  /* «⋯» أخٌ للبطاقة الصغيرة لا ابنٌ لها: زرٌّ في زرٍّ لا يصحّ، ولكلٍّ اسمُه عند قارئ الشاشة */
  const more = t => `<button type="button" class="tg-mg" data-mg="${escA(t.id)}" aria-label="${escA(w.manageOne(t.name))}" title="${escA(w.manageOne(t.name))}">${IC.more}</button>`;
  return `<div class="tg-bank" data-bank="${escA(b.bank)}" ${locale(en)}><h3 class="tg-bk"><bdi>${esc(title)}</bdi></h3>
    <ul class="tg-tiles">${b.auto ? `<li>${tile('data-auto', w.hard, b.auto.n, ' auto', `<span class="tg-ic">${IC.hard}</span>`)}</li>` : ''}${
      tags.map(t => `<li>${tile(`data-t="${escA(t.id)}"`, t.name, t.n, ' mine')}${more(t)}</li>`).join('')}${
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


/* ═══════════ ④ صفحةُ المجموعة — للترتيب لا للمراجعة (🆕 b350 · الواجهة ب) ═══════════
   لوحةُ المالك ٣ (spec §٤·٣ ④): رأسُها اسمُ المجموعة واسمُ مستودعها، ثمّ «بدء» وعددُها و«إعادة التسمية» و«إضافة كلمات»،
   ثمّ كلماتُها بمعانيها وبجانب كلٍّ زرُّ إزالتها من المجموعة وحدها، و«حذف المجموعة» آخرَها وبجانبه «تبقى كلماتها في مراجعتك».
   🎨 **بلا أحمر في الحذف ولا الإزالة:** لا خطأَ هنا يُحكم به — والأزرقُ لـ«بدء» ولزرّ التأكيد وحده («اضغط هنا»).
   📌 **الإزالةُ في ساعتها بلا سؤال، ومعها «تراجع»** عن آخرها: سؤالٌ عن كلّ كلمةٍ يثقل، وإزالةٌ بلا رجعة تُخيف من الترتيب.
      وسطرُها عائمٌ في أسفل القائمة (‎sticky‎) لا فوقها: فوقها كان يدفع الكلماتِ تحت الفأرة ساعةَ الضغط (قيس ٢٦ ديسمبر).
      **والحذفُ وحده يُسأل عنه** — في مكانه لا في نافذة المتصفّح، والتركيزُ على «إلغاء».
   📌 الكلماتُ أحدثُها أوّلاً: ما أُضيف لتوّه يُرى بلا تمرير.
   go: { start, home, title(اسمُ المستودع) } · tag: { id, name, bank } */
export async function openSetPage(subject, tag, go){
  const en = cardsEn(subject), w = setWords(en), lang = en ? 'en' : 'ar';
  let name = tag.name, cards = [];
  const home = () => { land = { bank: tag.bank, tag: tag.id }; go.home(); };
  const front = c => String(c.front || '').replace(/\{\{\s*\}\}/g, '…');

  head('', '');
  app.innerHTML = subHTML(name, go.title || '', skeleton('rows', 3), en);
  let page = app.firstElementChild;
  page.querySelector('#bk').onclick = home;

  const got = await api.tagCardIds(tag.id).then(r => r, e => ({ error: e }));
  if(!page.isConnected) return;
  const ids = (got.data || []).map(x => x.card_id);
  let fail = got.error;
  if(!fail && ids.length){
    const r = await api.cardsById(ids).then(r => r, e => ({ error: e }));
    if(!page.isConnected) return;
    fail = r.error;
    const byId = new Map((r.data || []).map(c => [c.id, c]));
    cards = ids.map(id => byId.get(id)).filter(Boolean);
  }
  if(fail){ toast(why(fail, w), lang); return home(); }

  const row = c => { const f = front(c); return `<li data-c="${escA(c.id)}"><span class="pick-txt"><span class="pick-f" dir="${dirOf(f)}">${esc(f)}</span>${
      c.back ? `<span class="pick-b" dir="${dirOf(c.back)}">${esc(backText(c.back))}</span>` : ''}</span>
      <button type="button" class="tg-rm" aria-label="${escA(w.remove(f))}" title="${escA(w.removeT)}">${IC.x}</button></li>`; };

  app.innerHTML = subHTML(name, go.title || '', `<div class="tg-pg">
    <div class="tg-acts">
      <button type="button" class="fc-btn" id="tgGo">${w.start}${IC.go}</button><span class="tg-pg-n" id="tgCt"></span>
      <span class="tg-acts2"><button type="button" class="fc-quiet" id="tgRn" aria-expanded="false">${IC.pen}<span>${w.rename}</span></button>
      <button type="button" class="fc-quiet" id="tgAdd">${IC.plus}<span>${w.add}</span></button></span></div>
    <form class="tg-inline tg-rn" id="tgRnF" novalidate hidden><div class="tg-new"><input type="text" dir="auto" maxlength="30" autocomplete="off" enterkeyhint="done" aria-label="${escA(w.rename)}">
      <button class="fc-btn">${w.save}</button><button type="button" class="fc-quiet" data-no>${w.cancel}</button></div><p class="tg-err" role="alert"></p></form>
    <ul class="tg-words">${cards.map(row).join('')}</ul>
    <p class="tg-none">${w.noWords}</p>
    <p class="tg-st" role="status"></p>
    <div class="tg-del" id="tgDel"></div></div>`, en);
  page = app.firstElementChild;
  scrollTop();
  const $ = q => page.querySelector(q), ul = $('.tg-words'), st = $('.tg-st');
  $('#bk').onclick = home;

  /* العددُ وما يتبعه: «بدء» يغيب عن مجموعةٍ فارغة (لا جلسةَ تعود فارغة)، والقائمةُ تقول ذلك بنفسها */
  const count = () => {
    const n = cards.length;
    $('#tgCt').textContent = w.count(n); $('#tgCt').hidden = !n;
    $('#tgGo').hidden = !n; $('#tgGo').setAttribute('aria-label', `${w.start}: ${name}${en ? ', ' : '، '}${w.count(n)}`);
    $('.tg-none').hidden = n > 0; ul.hidden = !n;
    ul.setAttribute('aria-label', name);
  };
  const say = (text, undo) => {
    st.innerHTML = text ? `<span>${esc(text)}</span>${undo ? `<button type="button" class="tg-undo">${w.undo}</button>` : ''}` : '';
    if(undo) st.querySelector('.tg-undo').onclick = undo;
  };
  count();

  $('#tgGo').onclick = () => go.start(subject, { id: tag.id, name });
  $('#tgAdd').onclick = () => openSetAdd(subject, { ...tag, name }, go, new Set(cards.map(c => c.id)));

  /* الإزالة: يغيب السطرُ ويقف التركيزُ على جاره (لا يسقط إلى رأس الصفحة)، و«تراجع» يعيده في موضعه */
  ul.onclick = async e => {
    const btn = e.target.closest('.tg-rm'); if(!btn) return;
    const li = btn.closest('li'), id = +li.dataset.c, at = cards.findIndex(c => c.id === id), c = cards[at];
    btn.disabled = true; say('');
    const { error } = await api.tagCards(tag.id, [id], false).then(r => r, e => ({ error: e }));
    if(!page.isConnected) return;
    if(error){ btn.disabled = false; return say(why(error, w)); }
    const near = li.nextElementSibling || li.previousElementSibling;
    cards.splice(at, 1); li.remove(); count();
    (near?.querySelector('.tg-rm') || $('#tgAdd')).focus({ preventScroll: true });
    say(w.removed(front(c)), async () => {
      const u = st.querySelector('.tg-undo'); u.disabled = true;
      const r = await api.tagCards(tag.id, [id], true).then(r => r, e => ({ error: e }));
      if(!page.isConnected) return;
      if(r.error || !(r.data?.added || r.data?.already)){ u.disabled = false; return say(r.error ? why(r.error, w) : w.skip); }
      const k = Math.min(at, cards.length);
      cards.splice(k, 0, c);
      if(ul.children[k]) ul.children[k].insertAdjacentHTML('beforebegin', row(c)); else ul.insertAdjacentHTML('beforeend', row(c));
      count(); say('');
      ul.querySelector(`[data-c="${CSS.escape(String(id))}"] .tg-rm`)?.focus();
    });
  };

  /* إعادةُ التسمية في مكانها تحت الأزرار — وEsc أو «إلغاء» يطويها ويعيد التركيز إلى زرّها */
  const rnF = $('#tgRnF'), rnI = rnF.querySelector('input'), rnE = rnF.querySelector('.tg-err'), rnB = $('#tgRn');
  const fold = () => { rnF.hidden = true; rnE.textContent = ''; rnB.setAttribute('aria-expanded', 'false'); rnB.focus(); };
  rnB.onclick = () => {
    if(!rnF.hidden) return fold();
    rnF.hidden = false; rnB.setAttribute('aria-expanded', 'true');
    rnI.value = name; rnI.focus(); rnI.select();
  };
  rnF.querySelector('[data-no]').onclick = fold;
  rnI.onkeydown = e => { if(e.key === 'Escape'){ e.preventDefault(); fold(); } };
  rnF.onsubmit = async e => {
    e.preventDefault();
    const v = rnI.value.trim(), btn = rnF.querySelector('.fc-btn');
    if(!v){ rnI.focus(); rnE.textContent = w.err.tag_name; return; }
    if(v === name) return fold();
    btn.disabled = true; rnE.textContent = '';
    const { data, error } = await api.saveTag(tag.id, subject.id, v).then(r => r, e => ({ error: e }));
    if(!page.isConnected) return;
    btn.disabled = false;
    if(error){ rnE.textContent = why(error, w); return rnI.focus(); }
    name = data?.name || v;
    $('.fc-t bdi').textContent = name;
    count(); fold();
  };

  /* الحذف: سؤالٌ في مكانه بنصّ المواصفة («حذف «…»؟ تبقى كلماتها في مراجعتك»)، والتركيزُ على «إلغاء» */
  const del = $('#tgDel');
  const idle = (focus = false) => {
    del.innerHTML = `<button type="button" class="fc-quiet" data-del>${w.del}</button><span>${w.stay}</span>`;
    del.querySelector('[data-del]').onclick = ask;
    if(focus) del.querySelector('[data-del]').focus();
  };
  const ask = () => {
    say('');                                                       // «تراجع» عن إزالةٍ لا معنى له والسؤالُ عن المجموعة كلِّها
    del.innerHTML = `<p class="tg-ask"><b><bdi>${esc(w.ask(name))}</bdi></b> ${w.stay}</p>
      <span class="tg-ask-a"><button type="button" class="fc-btn" data-yes>${w.yes}</button><button type="button" class="fc-quiet" data-no>${w.cancel}</button></span>`;
    del.querySelector('[data-no]').onclick = () => idle(true);
    del.querySelector('[data-no]').focus();
    del.querySelector('[data-yes]').onclick = async e => {
      e.currentTarget.disabled = true;
      const { error } = await api.deleteTag(tag.id).then(r => r, e => ({ error: e }));
      if(!page.isConnected) return;
      if(error){ idle(true); return say(why(error, w)); }
      toast(w.deleted(name), lang);
      land = { bank: tag.bank }; go.home();
    };
  };
  idle();
}

/* «إضافة كلمات»: بطاقاتُ صندوقه وحدها تحت دروس المادّة المفتوحة (`subject_cards` · ما عليه `mine`) — كصفحة «إضافة كلمة» (b347)
   بمربّعاتها و«الكلّ» وزرِّها الثابت، وما في المجموعة منها معلَّمٌ معطَّل. والإضافةُ ثمّ العودةُ إلى صفحة المجموعة */
async function openSetAdd(subject, tag, go, have){
  const en = cardsEn(subject), w = setWords(en), T = cardWords(en), lang = en ? 'en' : 'ar';
  const back = () => openSetPage(subject, tag, go);
  head('', '');
  app.innerHTML = subHTML(w.add, tag.name, skeleton('rows', 2), en);
  let page = app.firstElementChild;
  page.querySelector('#bk').onclick = back;

  const { data, error } = await api.subjectCards(subject.id).then(r => r, e => ({ error: e }));
  if(!page.isConnected) return;
  if(error){ toast(why(error, w), lang); return back(); }
  const lessons = (data || []).map(l => ({ ...l, cards: (l.cards || []).filter(c => c.mine) })).filter(l => l.cards.length);
  const open = lessons.some(l => l.cards.some(c => !have.has(c.id)));

  const pick = c => { const f = String(c.front || '').replace(/\{\{\s*\}\}/g, '…'), on = have.has(c.id);
    return `<label class="pick-row"><input type="checkbox" data-c="${escA(c.id)}"${on ? ' checked disabled' : ''}>
      <span class="pick-txt"><span class="pick-f" dir="${dirOf(f)}">${esc(f)}</span>${c.back ? `<span class="pick-b" dir="${dirOf(c.back)}">${esc(backText(c.back))}</span>` : ''}</span>
      ${on ? `<span class="fc-n">${w.inSet}</span>` : ''}</label>`; };
  app.innerHTML = subHTML(w.add, tag.name, lessons.length ? `${lessons.map(l => { const left = l.cards.filter(c => !have.has(c.id)).length; return `
    <details class="fc-les"${left ? ' open' : ''}><summary><span class="fc-les-t"><bdi>${esc(l.title)}</bdi></span>
      <span class="fc-n">${left ? T.count(l.cards.length) : w.allIn}</span></summary>
      ${left ? `<button type="button" class="fc-les-all" data-all="${escA(l.id)}" aria-label="${escA(T.allSay(l.title))}">${T.all}</button>` : ''}
      <div class="fc-pick" data-les="${escA(l.id)}">${l.cards.map(pick).join('')}</div></details>`; }).join('')}
    ${open ? `<div class="fc-stick"><button type="button" class="fc-btn" id="tgPut">${w.addSel}</button></div>` : ''}`
    : `<p class="tg-none">${w.noneMine}</p>`, en);
  page = app.firstElementChild;
  scrollTop();
  page.querySelector('#bk').onclick = back;

  page.querySelectorAll('[data-all]').forEach(b => b.onclick = () => {
    const box = [...page.querySelectorAll(`[data-les="${CSS.escape(b.dataset.all)}"] [data-c]:not(:disabled)`)];
    const on = box.some(i => !i.checked);
    box.forEach(i => { i.checked = on; });
  });
  const put = page.querySelector('#tgPut');
  if(put) put.onclick = async () => {
    const ids = [...new Set([...page.querySelectorAll('[data-c]:checked:not(:disabled)')].map(i => +i.dataset.c))];
    if(!ids.length) return toast(w.pick, lang);
    put.disabled = true;
    const { data, error } = await api.tagCards(tag.id, ids, true).then(r => r, e => ({ error: e }));
    if(!put.isConnected) return;
    put.disabled = false;
    if(error) return toast(why(error, w), lang);
    if(data?.added) toast(w.added(data.added), lang);
    back();
  };
}
