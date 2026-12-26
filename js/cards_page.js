/* ══════════════════════════════════════════════════════════
   بيان — cards_page.js · رسمُ «تذكّرها» (🆕 b287)

   قرارُ المالك (١٣ ديسمبر) بعد رؤية النموذج: «التصميم جيد»، ثمّ «نعم، ابدأ بالبطاقات». وهي ثالثةُ الأخوات في الطين نفسِه
   (`lesson_page.js` · b281 · `lessons_page.js` · b285): الأرضيّةُ والهالاتُ وزرُّ الرجوع منها (`.lp`)، وما يخصّ البطاقات تحت `.fc`.

   🔑 **الرزمةُ هي الزرّ:** في «تذكّرها» رزمةٌ مروحيّةٌ لكلّ مادّةٍ فيها بطاقاتُ اليوم، وضغطةٌ عليها تبدأ — فسقطت الشاشةُ الوسطى التي كانت
      تعيد اسمَ المادّة وعددَها ثمّ تطلب ضغطةً ثانية. وسُمكُها من عدد بطاقاتها.
   🔑 **والبطاقةُ واحدةٌ للطالب ولمعاينة المؤلّف** (`cardStage` · ثابت ⑨): flashcards.js يسجّل التقدير، وeditor_cards.js يعرض ولا يسجّل.
      ومعاينةٌ تختلف عن الشاشة تُطمئن على غير ما سيقع.
   🔑 **والجوابُ طويلٌ في الواقع لا كلمة:** قِيست بطاقاتُ المنصّة ١٣ ديسمبر — وسيطُ ظهر الإنجليزيّة ١٨٩ حرفاً وأطولُه ٣١٧، والعربيّةِ ١٨٧ و٣٤١.
      ⇒ مقاسُ الخطّ من طول النصّ (`sizeOf`)، والبطاقةُ لا تعلو على الشاشة، ونصُّها وحدَه يُمرَّر — فأزرارُ التقدير ظاهرةٌ أبداً.
   🔑 **والتقديرُ بلا أخضرَ ولا أحمر:** «لم أتذكّرها» إخبارٌ عن النفس لا حكمٌ على إجابة، ولو لبست الحُمرةَ لعاقبنا الصادقَ ودفعنا المتردّدَ إلى
      «بسهولة» — فتفسد الجدولةُ المبنيّةُ على صدقه (b137).
   🔑 **وفي موادّ الإنجليزيّة بالإنجليزيّة يساراً** (`cardsEn`)، و«تذكّرها» نفسُها عربيّةٌ كشاشات المنصّة.

   ⚠️ **وهذا الملفُّ يرسم ولا يفعل:** لا نداءَ قاعدةٍ هنا — الربطُ في flashcards.js. والعقدُ بينهما: `data-s` المادّة · `data-start` البدء ·
      `data-add` الإضافة · `data-play` اللعبة · `data-deck` المجموعة · `data-c` بطاقتُها · والمعرّفاتُ `bk` · `fcK` · `fcBody` · `fcCalm` · `fcLeft` · `fcStage`.
   ══════════════════════════════════════════════════════════ */
import { esc, escA, AR, N, dirOf, backText, backMeta, pickExample, sayable, sayGroup, bindSay, cardImg, enSubject } from './ui.js';
import { BACK } from './lesson_page.js';
import { marks, digits } from './stress.js';
import { syl } from './word_track.js';
import { mediaUrl } from './media.js';

const L_ = {
  ar: { back: 'عودة', backLesson: 'عودة إلى الدرس', title: 'تذكّرها', today: 'بطاقات اليوم', none: 'لا توجد بطاقات للمراجعة اليوم', rest: 'بقية المواد', empty: 'لا مواد بعد',
        count: n => N(n, 'بطاقة واحدة', 'بطاقتان', 'بطاقات', 'بطاقة'), start: 'بدء', add: 'إضافة كلمة', play: 'كلمة × معنى', calm: 'تقليل الحركة',
        word: 'الكلمة أو المصطلح', meaning: 'معناها', ifNew: '(إن كانت جديدة)', save: 'إضافة', sets: 'أو من بطاقات', added: 'عندك', selected: 'إضافة المختار', all: 'الكلّ', allSay: t => `تحديد بطاقات «${t}» كلّها`, allMine: 'عندك كلّها',
        left: n => n === 1 ? 'البطاقة الأخيرة' : n === 2 ? 'بقيت بطاقتان' : `بقيت ${AR(n)}`,
        faceQ: 'السؤال', faceA: 'الإجابة', gap: 'ما الكلمة الناقصة؟', hint: 'ما يحضرك…', hintGap: 'الكلمة…', show: 'رؤية الإجابة', toQ: 'العودة للسؤال', dx: 'من إجابة سابقة', why: 'سبب المراجعة',
        mine: 'كتبت', right: 'الصواب', way: 'طريقتك في تذكّرها', wayHint: 'كلمة أو صورة تذكّرك بها', ex: 'مثال', judge: 'كيف كان تذكّرها؟',
        g1: 'لم أتذكّرها', g2: 'بصعوبة', g3: 'بسهولة', next: 'التالية', quit: 'إنهاء الجلسة الآن؟', nothing: 'لا بطاقات', unsaved: 'تعذّر حفظ المراجعة',
        end: { miss: 'ما نسيته اليوم يعود غداً ليثبت', first: 'بداية جيدة. والعودة غداً تُري الفرق', hard: 'أصعب ما راجعته سيكون الأكثر ثباتاً', easy: 'حفظتها كلها. لن تعود قريباً' },
        did: n => `راجعت ${N(n, 'بطاقة واحدة', 'بطاقتين', 'بطاقات', 'بطاقة')}`,
        due: 'للمراجعة', week: 'ما يعود في الأيام السبعة القادمة', back_in: 'تعود', soon: 'أقرب بطاقة تعود', again: 'تعود بعد قليل',
        ring: (d, t) => `راجعت اليوم ${AR(d)} من ${AR(t)}`, of: t => `من ${AR(t)}` },
  en: { back: 'Back', backLesson: 'Back to the lesson', add: 'Add a word', play: 'Word × meaning',
        count: n => `${n} ${Number(n) === 1 ? 'card' : 'cards'}`, start: 'Start',
        word: 'Word or term', meaning: 'Meaning', ifNew: '(for a new word)', save: 'Add', sets: 'Or choose from', added: 'Already added', selected: 'Add selected cards', all: 'All', allSay: t => `Select all the cards of “${t}”`, allMine: 'All added',
        left: n => n === 1 ? 'Last card' : `${n} left`,
        faceQ: 'Question', faceA: 'Answer', gap: 'Which word is missing?', hint: 'What do you remember?', hintGap: 'The word…', show: 'Show answer', toQ: 'Back to the question', dx: 'From an earlier answer', why: 'Why this card is here',
        mine: 'You wrote', right: 'Answer', way: 'Your way to remember it', wayHint: 'A word or a picture that helps you', ex: 'Example', judge: 'How well did you remember it?',
        g1: 'I forgot', g2: 'It was hard', g3: 'It was easy', next: 'Next', quit: 'End this session now?', nothing: 'No cards', unsaved: 'Your review was not saved',
        end: { miss: 'What you forgot today comes back tomorrow', first: 'A good start. Come back tomorrow and see the difference', hard: 'The hardest cards will stay with you the longest', easy: 'You know them all. They won’t be back soon' },
        did: n => `You reviewed ${n === 1 ? 'one card' : `${n} cards`}`,
        due: 'to review', week: 'Coming back in the next seven days', back_in: 'Back', soon: 'The next card comes back', again: 'Back in a moment',
        ring: (d, t) => `Reviewed today: ${d} of ${t}`, of: t => `of ${t}` }
};
export const cardWords = en => L_[en ? 'en' : 'ar'];

/* 🆕 b306 · المدّةُ بالكلام لا بالثواني: «غداً» · «بعد ٣ أيام» · «بعد ١٠ دقائق» — ما يقوله زرُّ التقدير قبل الضغط (sql/432 `card_intervals`)
   وما يقوله الختامُ عن أقرب عودة. والعددُ ومعدودُه بـN() (bayan-language-identity §١١) */
export function when(sec, en){
  const m = Math.round(sec / 60), h = Math.round(sec / 3600), d = Math.round(sec / 86400), mo = Math.round(sec / 2592000);
  if(en) return m < 60 ? `in ${Math.max(1, m)} min` : h < 24 ? `in ${h} h` : d === 1 ? 'tomorrow' : d < 30 ? `in ${d} days` : `in ${mo} ${mo === 1 ? 'month' : 'months'}`;
  if(m < 60) return `بعد ${N(Math.max(1, m), 'دقيقة', 'دقيقتين', 'دقائق', 'دقيقة')}`;
  if(h < 24) return `بعد ${N(h, 'ساعة', 'ساعتين', 'ساعات', 'ساعة')}`;
  if(d === 1) return 'غداً';
  if(d < 30) return `بعد ${N(d, 'يوم', 'يومين', 'أيام', 'يوماً')}`;
  return `بعد ${N(mo, 'شهر', 'شهرين', 'أشهر', 'شهراً')}`;
}

/* لسانُ الجلسة لسانُ مادّتها: موادُّ الإنجليزيّة (`enSubject` · ui.js) ومعها المكتبةُ الإنجليزيّة — واجهتُها إنجليزيّةٌ منذ b260 (`libEn` · library.js)،
   ولا تُستورد من هناك: ملفُّ المكتبة كلُّه لا يُحمَّل لأجل رمزٍ واحد */
export const cardsEn = subj => enSubject(subj) || subj?.code === 'sk_read';

/* «تقليل الحركة»: إعدادُ النظام قيمةٌ ابتدائية، والاختيارُ اليدويّ يعلوه ويُحفظ (b63) — ومفتاحُه في رأس «تذكّرها» لا فوق كلّ بطاقة.
   و`localStorage` يرمي في التصفّح الخاصّ: فلولا `try` لسقطت الجلسةُ كلُّها لأجل قراءةٍ فاشلة */
export function calmNow(){
  let v = null;
  try{ v = localStorage.getItem('bf-calm'); }catch(e){}
  return v === null ? matchMedia('(prefers-reduced-motion: reduce)').matches : v === '1';
}
export function setCalm(on){ try{ localStorage.setItem('bf-calm', on ? '1' : '0'); }catch(e){} }

const line = (d, w = 2.2) => `<svg class="fc-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC = {
  calendar: line('<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4m8-4v4M3 10h18m-12 5 2 2 4-4"/>', 1.8),
  plus: line('<path d="M12 5v14M5 12h14"/>'),
  go:   line('<path d="M5 12h14M13 6l6 6-6 6"/>').replace('fc-ic', 'fc-ic lp-flip'),          // إلى الأمام: يساراً في العربيّة ويميناً في الإنجليزيّة
  turn: line('<path d="M17 1l4 4-4 4"/><path d="M3 11V9a4 4 0 014-4h14"/><path d="M7 23l-4-4 4-4"/><path d="M21 13v2a4 4 0 01-4 4H3"/>'),
  undo: line('<path d="M3 12a9 9 0 103-6.7L3 8"/><path d="M3 3v5h5"/>'),
  half: line('<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 010 17z" fill="currentColor"/>'),
  // b328 · تكتمل دائرة «بصعوبة» عند سهولة التذكّر، فالنجمة قد توحي بمكافأة على اختيار الزرّ.
  full: line('<circle cx="12" cy="12" r="8.5" fill="currentColor"/>'),
  // 🆕 b349 · «مجموعاتي»: طبقاتٌ متراكبة — مجموعاتٌ من البطاقات (card_sets.js يستورده)
  sets: line('<path d="M12 3 2.5 8 12 13l9.5-5L12 3z"/><path d="m2.5 12.5 9.5 5 9.5-5"/><path d="m2.5 17 9.5 5 9.5-5"/>', 2)
};
export const SETS_IC = IC.sets;
const SKY = '<div class="lp-sky" aria-hidden="true"><i data-kind="quiz"></i><i data-kind="deck"></i><i data-kind="video"></i></div>';

/* ═══════════ «تذكّرها» ═══════════ */

/* الهيكلُ قبل الوصول: رأسُ الصفحة في موضعه، فلا يقفز شيءٌ حين تصل المواد */
export const homeShell = inner => `<div class="lp fc">${SKY}
  <header class="fc-head">
    <div class="fc-head-t"><h1 class="fc-t">${L_.ar.title}</h1><p class="fc-k" role="status">${IC.calendar}<span id="fcK"></span></p></div>
    <span class="fc-ring" id="fcRing" hidden></span>
    <label class="fc-calm"><input type="checkbox" role="switch" id="fcCalm"${calmNow() ? ' checked' : ''}><i aria-hidden="true"></i><span>${L_.ar.calm}</span></label>
  </header>
  <div id="fcBody">${inner}</div></div>`;

/* 🆕 b306 · حلقةُ اليوم في رأس الصفحة: ما راجعه اليوم ممّا كان له اليوم (`cards_forecast.today` + المستحقّ الآن). لونُها كحليُّ الهويّة لا
   أزرقُ التفاعل ولا أخضرُ الحكم: تقدّمٌ لا ضغطةٌ ولا «أصبتَ» (bayan-visual-identity ①). ولا تُرسم حين لا شيءَ لليوم أصلاً */
export function ringHTML(done, due){
  const T = L_.ar, all = done + due, p = all ? done / all : 0, r = 22, c = 2 * Math.PI * r;
  return `<svg viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="${r}" class="fc-ring-bg"/><circle cx="26" cy="26" r="${r}" class="fc-ring-on"
      stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${(c * (1 - p)).toFixed(1)}" transform="rotate(-90 26 26)"/></svg>
    <span class="fc-ring-n"><b>${AR(done)}</b><small>${T.of(all)}</small></span><span class="lp-sr">${T.ring(done, all)}</span>`;
}

/* 🆕 b330 · واسمُ اللعبة يأتي من card_game_summit.js (`GAME_NAME`): The Summit علمٌ لا يُترجَم، و«القمّة» لبقيّة الموادّ */

const quiet = (attr, text, say, ic = '') => `<button type="button" class="fc-quiet" ${attr} aria-label="${escA(say)}">${ic}<span>${text}</span></button>`;

/* s: { id, code, name, due, art صورةُ المادّة أو '' }
   b340 · المستحقّ أوّلاً بصرف النظر عن اللغة. وبقيّة المواد قائمتان بلا عنوانين بطلب المالك.
   الاتجاه للصفّ بأكمله حتى يبقى الاسم بجوار صورته، واللغة من رمز المادّة كما في الجلسة.
   📌 و«كلمة × معنى» مخفيّةٌ حتى تُعرف أهليّتُها (flashcards.js): لا يُعرض زرٌّ يعتذر عند الضغط */
export function homeHTML(subjects, cast = new Map()){
  const T = L_.ar, due = subjects.filter(s => s.due > 0), rest = subjects.filter(s => !(s.due > 0));
  /* 🆕 b320 · وفي موادّ الإنجليزيّة قد تكون اللعبةُ The Summit — واسمُها يُكتب حين تُعرف أهليّتُها (`playLabel` · flashcards.js) */
  const acts = (s, w) => `<div class="fc-acts">${quiet('data-add', w.add, `${w.add}: ${s.name}`, IC.plus)}${
    quiet('data-play hidden', w.play, `${w.play}: ${s.name}`)}</div>`;
  const art = (s, n) => s.art ? `<img class="fc-art" src="${escA(s.art)}" alt="" width="${n}" height="${n}" loading="lazy" decoding="async">`
    : `<span class="fc-art fc-initial" aria-hidden="true">${esc(([...s.name.trim().replace(/^ال(?=\S{2})/, '')][0] || '').toUpperCase())}</span>`;
  /* 🆕 b306 · ما يعود في الأيام السبعة: عمودٌ لكلّ يوم، والغدُ بفيروزيّ الهويّة لأنّه أقربُها. يُرسم حين يعود شيءٌ فقط — سبعةُ أصفارٍ رسمٌ بلا خبر */
  const week = (s, en) => { const d = cast.get(s.id)?.days; if(!d || !d.some(x => x > 0)) return '';
    const top = Math.max(...d), label = (i, x) => en
      ? `${i ? `In ${i + 1} days` : 'Tomorrow'}: ${x}`
      : `${i ? `بعد ${N(i + 1, 'يوم', 'يومين', 'أيام', 'يوماً')}` : 'غداً'}: ${AR(x)}`;
    return `<div class="fc-week"><span class="fc-week-k">${cardWords(en).week}</span><ol class="fc-bars">${d.map((x, i) =>
      `<li${i === 0 ? ' class="next"' : ''} title="${escA(label(i, x))}"><i style="--v:${x ? Math.max(.12, x / top) : 0}"></i><span class="lp-sr">${esc(label(i, x))}</span></li>`).join('')}</ol></div>`; };
  const later = (s, en) => { const t = cast.get(s.id)?.next_due; if(!t) return '';
    const sec = (new Date(t) - Date.now()) / 1000; return sec > 0 ? `<span class="fc-later">${cardWords(en).back_in} ${when(sec, en)}</span>` : ''; };
  /* البطاقةُ كلُّها زرُّ البدء: الرقمُ الكبيرُ ما ينتظره اليوم، وتحته ما يعود في الأسبوع، ثمّ «إضافة كلمة» و«كلمة × معنى» في ذيلها */
  const locale = en => en ? 'lang="en" dir="ltr"' : 'lang="ar" dir="rtl"';
  const deck = s => {
    const en = cardsEn(s), w = cardWords(en);
    return `<li class="fc-deck" data-s="${escA(s.id)}" ${locale(en)}>
      <button type="button" class="fc-go" data-start aria-label="${escA(`${w.start}: ${s.name}${en ? ', ' : '، '}${w.count(s.due)}`)}">
        <span class="fc-top"><span class="fc-row">${art(s, 36)}<span class="fc-name"><bdi>${esc(s.name)}</bdi></span></span>
          <span class="fc-due"><b>${en ? Number(s.due) : AR(s.due)}</b><span>${w.due}</span><span class="fc-btn">${w.start}${IC.go}</span></span></span>
      </button>${week(s, en)}${acts(s, w)}
    </li>`;
  };
  const boxes = en => {
    const list = rest.filter(s => cardsEn(s) === en);
    return list.length ? `<ul class="fc-boxes" ${locale(en)}>${list.map(s =>
      `<li class="fc-box" data-s="${escA(s.id)}">${art(s, 40)}
       <span class="fc-bn"><bdi>${esc(s.name)}</bdi>${later(s, en)}</span>${acts(s, cardWords(en))}</li>`).join('')}</ul>` : '';
  };
  return `${due.length ? `<ul class="fc-decks" data-n="${due.length}">${due.map(deck).join('')}</ul>` : ''}
    ${rest.length ? `${due.length ? `<h2 class="fc-k fc-rest">${T.rest}</h2>` : ''}<div class="fc-groups">${boxes(false)}${boxes(true)}</div>` : ''}`;
}
export const homeLine = subjects => !subjects.length ? '' : subjects.some(s => s.due > 0) ? L_.ar.today : L_.ar.none;

/* ═══════════ الجلسة ═══════════ */

/* o: { en, title المادّةُ أو الدرس, calm, left الطرفُ الآخرُ من الشريط (فارغٌ حتى تصل البطاقات) } */
export const runHTML = o => { const T = cardWords(o.en); return `<div class="lp fc fc-run${o.calm ? ' calm' : ''}">${SKY}
  <header class="fc-bar"><button type="button" class="lp-back" id="bk">${BACK}<span>${esc(o.back || T.back)}</span></button>
    <h1 class="fc-pill"><bdi>${esc(o.title)}</bdi></h1><span class="fc-left" id="fcLeft" role="status">${esc(o.left || '')}</span>
    <span class="fc-track" aria-hidden="true"><i id="fcProg"></i></span></header>
  <div class="fc-stage" id="fcStage"><div class="fc-wait" aria-hidden="true"></div></div>
</div>`; };

/* ── مقاسُ النصّ من طوله ──
   والتشكيلُ لا يُحسب: «التَّشْبِيهُ البَلِيغُ» سبعةَ عشرَ حرفاً يشغلها نصُّها لا ثلاثون. و`w` أطولُ كلمةٍ فيه — عليها يُقاس السقفُ في CSS، فلا
   تخرج «internationalization» عن بطاقةٍ عرضُها عرضُ هاتف */
export function sizeOf(text, steps){
  const t = String(text || '').replace(/[ً-ٰٟـ]/g, '').trim();
  const at = steps.findIndex(n => t.length <= n);
  return { z: at < 0 ? steps.length + 1 : at + 1, w: Math.max(1, ...t.split(/\s+/).map(x => x.length)) };
}
const langOf = (c, t) => dirOf(t) === 'ltr' ? (c.lang && c.lang !== 'ar' ? c.lang : 'en') : 'ar';
const GAP = /\{\{\s*\}\}/g;

/* 🆕 b304 · **النبرُ على وجه البطاقة الإنجليزيّة** — سأل المالك ١٤ ديسمبر: «هل يمكنك استخدام الادوات التي نستخدمها في مصادر التسجيل
   الصوتي للعرض البصري of stress». فهي أدواتُ «التدرّب بصوتك» بعينها: المعجمُ وحده (`PE.loadDict` · نحو ١ م.ب مضغوطاً، يُحفظ في
   المتصفّح فيجده التسجيلُ الصوتيّ أيضاً) و`marks` من `stress.js` — المقطعُ المنبورُ غليظٌ بخطٍّ تحته والمقاطعُ بينها نقطة («pi·GEON»
   كما في ‎.al-st‎ و‎.al-sy‎). والكلمةُ تظهر فوراً، والعلاماتُ حين يصل المعجم (`wantStress` ثمّ `paintStress` في `cardStage`).
   📌 وعلى الكلمة وحدها (‎.fc-q‎ و‎.fc-term‎) لا على التعريف والمثال: جملٌ كاملةٌ بعلاماتٍ في كلّ كلمةٍ زحامٌ لا تعليم.
   📌 والكلمةُ ذاتُ المقطع الواحد لا تُعلَّم في بطاقةٍ من كلمةٍ واحدة: خطٌّ تحت الكلمة كلِّها لا يقول شيئاً؛ وفي الجملة يقول أين تُضغط.
   ⚠️ و`stressEntry` لا `entry`: ما يتبدّل نبرُه بمعناه (REcord · reCORD) لا يُعلَّم — فلا يُعلَّم خطأً (b284). */
let SE = null, sxAsk = null;
const isEn = c => /^en/.test(langOf(c, c.front || ''));
const wantStress = () => sxAsk ??= import('./pron_engine.js').then(m => m.loadDict().then(ok => { if(ok) SE = m.stressEntry; else sxAsk = null; return ok; }))
  .catch(e => { sxAsk = null; console.warn('[stress]', e); return false; });
function stressed(text, gapHTML){
  /* ما بين قوسين — «(adj)» — لا يُنطق (`sayable` تحذفه)، فلا يُعلَّم ولا يُضاء، ولا يجعل الكلمةَ الواحدة جملة */
  const BR = /[([][^)\]]*[)\]]/g;
  const parts = String(text || '').split(GAP), one = !/\s/.test(String(text || '').replace(BR, ' ').trim()) && parts.length === 1;
  return parts.map(part => {
    const re = /[A-Za-z]+(?:['’][A-Za-z]+)*/g, br = [...part.matchAll(BR)].map(x => [x.index, x.index + x[0].length]);
    let out = '', i = 0, m;
    while((m = re.exec(part))){
      out += esc(part.slice(i, m.index));
      const mk = SE ? marks(m[0], digits(SE(m[0]))) : null;
      out += br.some(([a, b]) => m.index >= a && m.index < b) ? esc(m[0])
        : mk && !(one && mk.length === 1)
        ? mk.map(x => `<span class="fc-sl${x.on ? ' fc-st' : ''}">${esc(x.s)}</span>`).join('')
        : `<span class="fc-w" data-n="${syl(m[0], SE)}">${esc(m[0])}</span>`;
      i = m.index + m[0].length;
    }
    return out + esc(part.slice(i));
  }).join(gapHTML);
}
/* 🆕 b304 · **والمقاطعُ تُضاء مع النطق** — سأل المالك: «can the stressed syllable be distinguished by colour as well and can a highlight
   used on each syllable as it is pronounced?» ثمّ «اضف التلوين والاضاءة للمعاينة اولا».
   ① **لا لونَ للنبر**: ألوانُ بيان الخمسة لكلٍّ منها معنى، والنبرُ ليس أحدَها. جُرّب في المعاينة تخفيتُ غير المنبور بـ‎--text-muted‎،
      فاختار المالك غيره: «اعتقد فكرة وضع نقاط فوق المقطع المشدد افضل مع اضاءة المقطع اثناء النطق» ⇒ نقطةٌ فوق ‎.fc-st‎ (screens.css).
      ثمّ طلب «تجارب المواقع العالمية … النقطة الحالية ليست جيدة» ⇒ **دوائرُ النبر** كما في British Council وكتب تعليم النطق: دائرةٌ فوق كلّ
      مقطع، كبيرةٌ ممتلئة فوق المنبور وصغيرةٌ باهتة فوق غيره — فتُغني عن «·» بين المقاطع، والجاريةُ مع النطق تمتلئ (screens.css ‎.fc-sl::before‎).
   ② **والإضاءةُ مع الملفّ الصوتيّ وحده** (🆕 b305) — المالك بعد نشر b304: «الاضاءة غير متسقة مع النطق الغيها مع النطق الالى واضبطها فقط
      مع الكلمات التي لها ملف صوتي بحيث يتماشى النطق مع الاضاءة». كانت في b304 تقسم زمنَ النطق على المقاطع بأوزانٍ، وأصواتُ المتصفّح لا تُخبر
      بزمن المقطع ولا تثبت عليه من سماعٍ لسماع — فسقطت معها. والملفُّ يُقرأ صوتُه نفسُه (`beats` · `cuts`): علوُّه كلَّ ١٠ م.ث، وحدودُ المقاطع
      قيعانُه بين قممها، ويُتبع بموضعه الحقيقيّ (`currentTime`). ملفٌّ لا يُقرأ (CORS · فكٌّ يفشل) أو لا يُقسم ⇒ لا إضاءة، لا تقدير.
   📌 ولونُ المنطوق الآن **أصفرُ القلم** خارجَ عائلات المعنى بقرار المالك: «اجعل الاضاءة بلون مميز واضح وجذاب بغض النظر عن الوان المنصة»
      (screens.css ‎--say-hi‎).
   ⚠️ ولا يمسّ الصوتَ شيءٌ هنا — بقرار المالك «لا تغير شىء في اعدادات الصوت»: الزرُّ يُطلق حدثاً (`said` في `bindSay`) والإضاءةُ تتبعه. */
const qText = c => isEn(c) ? stressed(c.front, '<span class="fc-gap">______</span>') : esc(c.front).replace(GAP, '<span class="fc-gap">______</span>');
const termText = c => isEn(c) ? stressed(c.front, '______') : esc(c.front).replace(GAP, '______');

/* 🆕 b302 · الصورةُ بجوار النصّ لا تحته — طلبُ المالك ١٤ ديسمبر: «اعتقد من الافضل ان تكون الصورة مجاورة للنص وليست اسفل منه، ستوفر مساحة
   ويبدو الشكل افضل». فالنصُّ عمودٌ والصورةُ عمودٌ في طرفه (`.fc-duo`)، وبطاقةٌ بلا صورةٍ تبقى كما كانت بلا غلاف.
   📌 والصورةُ في آخر السطر لا أوّله: يُقرأ النصُّ أوّلاً في الاتّجاهين — يسارَه في العربيّة ويمينَه في الإنجليزيّة. */
const duo = (text, img) => img ? `<div class="fc-duo"><div class="fc-duo-t">${text}</div>${img}</div>` : text;

function frontHTML(c, T){
  const gap = c.front?.search(GAP) >= 0, s = sizeOf(c.front, [18, 36, 72]), say = sayable(c);
  return `${c.entry === 'dx' ? `<span class="fc-chip">${T.dx}</span>` : ''}
    <div class="fc-mid"><div class="fc-mid-in">
      ${gap ? `<p class="fc-ask">${T.gap}</p>` : ''}
      ${duo(`<div class="fc-say" dir="${dirOf(c.front)}"><h2 class="fc-q" lang="${escA(langOf(c, c.front))}" data-z="${s.z}" style="--w:${s.w}">${qText(c)}</h2>${say?.side === 'front' ? sayGroup(c) : ''}</div>`, cardImg(c.front_image, c.front, T === L_.en))}
    </div></div>
    <form class="fc-dock"><textarea rows="1" dir="auto" autocomplete="off" enterkeyhint="go" aria-label="${escA(gap ? T.hintGap : T.hint)}" placeholder="${escA(gap ? T.hintGap : T.hint)}"></textarea>
      <button class="fc-btn">${T.show}</button></form>`;
}

/* الجواب: سطران حين يختلف الخطّان (`backText`: الترجمةُ ثمّ التعريف) ولكلٍّ اتّجاهُه، فالترجمةُ أكبرُهما. والملحقُ المعجميُّ (`backMeta`) تحتهما خافتاً */
function answerHTML(c){
  const [main, meta] = backMeta(c.back), rows = backText(main).split('\n').filter(x => x.trim()), say = sayable(c);
  const btn = say?.side === 'back' ? sayGroup(c) : '', ltr = rows.findIndex(x => dirOf(x) === 'ltr');
  return rows.map((x, i) => { const z = rows.length > 1 && i === 0 && x.length <= 60 ? 2 : sizeOf(x, [28, 90]).z;
    return `<div class="fc-say" dir="${dirOf(x)}"><p class="fc-a" lang="${escA(langOf(c, x))}" data-z="${z}">${esc(x)}</p>${i === Math.max(ltr, 0) ? btn : ''}</div>`; }).join('')
    + (meta ? `<p class="fc-meta" dir="${dirOf(meta)}">${esc(meta)}</p>` : '');
}

/* 🆕 b349 · زرُّ «مجموعاتي» بجوار «العودة للسؤال» (spec-card-tags.md §٤·٣ ① · اختيارُ المالك «١أ»): يفتح الورقة (card_sets.js)،
   **ويتلوّن حين تكون البطاقةُ في مجموعة بلا عدد** — رقمٌ «١» في دائرةٍ صغيرة قُرئ خطّاً في النموذج. وللجلسة وحدها: معاينةُ المحرّر بلا `sets` */
const setsBtn = (c, s) => { const on = !!s.on(c);
  return `<button type="button" class="fc-quiet tg-open${on ? ' on' : ''}" aria-haspopup="dialog" title="${escA(s.label)}" aria-label="${escA(on ? s.labelOn : s.label)}">${IC.sets}<span>${s.label}</span></button>`; };

/* 📌 والكلمةُ نفسُها باقيةٌ في رأس الإجابة ومعها صوتُها — فقد حاول قبل أن يكشف، وسؤالُ «كيف كان تذكّرها» يُجاب والاثنان أمامه */
function backHTML(c, draft, T, sets){
  const say = sayable(c), long = String(c.back || '').length > 200 || draft.length > 160;          // متجاوران ما اتّسع لهما العرض، وإلّا فواحدٌ تحت الآخر
  const part = (label, body, cls = '') => `<div class="fc-part ${cls}"><b>${label}</b>${body}</div>`;
  return `<header class="fc-h"><p class="fc-term" data-z="${sizeOf(c.front, [24, 60]).z}" dir="${dirOf(c.front)}" lang="${escA(langOf(c, c.front))}">${termText(c)}</p>${say?.side === 'front' ? sayGroup(c) : ''}
      ${sets ? setsBtn(c, sets) : ''}<button type="button" class="fc-quiet fc-turn" title="${escA(T.toQ)}" aria-label="${escA(T.toQ)}">${IC.turn}<span>${T.toQ}</span></button></header>
    <div class="fc-body" tabindex="-1"><div class="fc-body-in">
      ${duo(`${c.entry === 'dx' && c.dx_note ? part(T.why, `<p dir="auto">${esc(c.dx_note)}</p>`) : ''}
      ${draft ? `<div class="fc-cmp${long ? ' long' : ''}">${part(T.mine, `<p dir="auto">${esc(draft)}</p>`)}${part(T.right, answerHTML(c), 'ok')}</div>` : `<div class="fc-ans${sizeOf(c.back, [28]).z === 1 ? ' one' : ''}">${answerHTML(c)}</div>`}
      ${!draft && c.my_note ? part(T.way, `<p dir="auto">${esc(c.my_note)}</p>`, 'way') : ''}
      ${c._ex ? `<p class="fc-ex" dir="${dirOf(c._ex)}"><span class="lp-sr">${T.ex}: </span>${esc(c._ex)}</p>` : ''}`, cardImg(c.image, c.front, T === L_.en))}
    </div></div>
    <div class="fc-judge" role="group" aria-label="${T.judge}">
      ${[[1, IC.undo, T.g1], [2, IC.half, T.g2], [3, IC.full, T.g3]].map(([g, ic, t]) => {
        const iv = g === 1 ? T.again : c._iv?.[g] > 0 ? when(c._iv[g], T === L_.en) : '';
        return `<button type="button" data-g="${g}"><span class="fc-g">${ic}<span>${t}</span></span>${iv ? `<small class="fc-iv">${iv}</small>` : ''}<kbd class="fc-key" aria-hidden="true">${g}</kbd></button>`; }).join('')}</div>
    <form class="fc-miss" hidden><label for="fcWay">${T.way}</label>
      <div class="fc-dock"><textarea id="fcWay" rows="1" dir="auto" autocomplete="off" enterkeyhint="next" placeholder="${escA(T.wayHint)}"></textarea><button class="fc-btn">${T.next}</button></div></form>`;
}

/* ── البطاقةُ على رزمتها ──
   `show(c, left, how)` تعرض بطاقةً و`left` ما بقي معها، و`how` كيف تخرج التي قبلها: 'away' عُرفت فتطير · 'under' نُسيت فتنزل تحت الرزمة وتعود.
   `miss(note)` تعرض «طريقتك في تذكّرها» مكانَ أزرار التقدير وتعِد بما كُتب. و`hold(زرّ)` تُبقي المضغوطَ مضغوطاً حتى تُحفظ المراجعة.
   📌 والمُهَلُ بساعةٍ لا بـ`transitionend`: ذاك يغيب في تبويبٍ مخفيّ أو حركةٍ مُطفأة فتتجمّد الجلسةُ بصمت (b63) */
export function cardStage(host, { en, calm, onRate, keys = false, sets = null }){
  const T = cardWords(en);
  /* 🆕 b302 · بطاقةٌ واحدةٌ مسطّحة — سقطت «الرزمةُ» تحتها (‎.fc-slabs‎ تنقص بما بقي): قال المالك «تصميم البطاقة نفسه ثلاثي الابعاد مع ظل
     للبطاقات السفلية يعطي مظهرا غير احترافي». وما بقي يقوله العدّادُ في الشريط (‎#fcLeft‎) نصّاً. */
  host.innerHTML = `<div class="fc-pile">
    <div class="fc-fly"><div class="fc-card"><section class="fc-face fc-front" aria-label="${T.faceQ}"></section><section class="fc-face fc-back" aria-label="${T.faceA}"></section></div></div></div>`;
  const $ = s => host.querySelector(s), pile = $('.fc-pile'), fly = $('.fc-fly'), card = $('.fc-card'), front = $('.fc-front'), back = $('.fc-back');
  const mouse = matchMedia('(hover:hover) and (pointer:fine)').matches;                   // ولا يُفتح مفتاحُ الهاتف على من لم يطلبه
  let c = null;

  /* Enter تُرسل كما يُرسل الزرّ، وShift+Enter سطرٌ جديد */
  const form = (f, go) => { f.onsubmit = e => { e.preventDefault(); go(f.querySelector('textarea').value.trim()); };
    f.querySelector('textarea').onkeydown = e => { if(e.key === 'Enter' && !e.shiftKey && !e.isComposing){ e.preventDefault(); f.requestSubmit(); } }; };
  /* أسماءُ أزرار النطق تصل عربيّةً من `sayGroup` — وفي الواجهة الإنجليزيّة بلسانها */
  const voices = root => { const s = sayable(c); if(s) bindSay(root, c, s);
    if(s?.side === 'front' && c.audio){ beats(mediaUrl(c.audio));                          // يُقرأ الملفُّ قبل أن يُضغط زرُّه
      root.querySelectorAll('[data-say]').forEach(b => b.addEventListener('said', e => glow(root, e.detail))); }
    if(en) root.querySelectorAll('[data-say]').forEach(b => { b.title = { 'en-gb': 'British accent', 'en-us': 'American accent' }[b.dataset.say] || 'Listen'; b.setAttribute('aria-label', b.title); }); };

  function reveal(draft){
    if(card.classList.contains('flipped')) return;
    back.innerHTML = backHTML(c, draft, T, sets);
    voices(back); shape(back);
    back.querySelectorAll('[data-g]').forEach(b => b.onclick = () => onRate(Number(b.dataset.g), b));
    back.querySelector('.fc-turn').onclick = turn;
    const tg = back.querySelector('.tg-open'); if(tg) tg.onclick = () => sets.open(c, tg);
    /* 🆕 b303 · واللمسُ على وجه الإجابة يعيدها إلى السؤال، كما يكشفها اللمسُ على وجه السؤال — سأل المالك «وكان الضغط على البطاقة نفسها
       يقلبها بدون حاجة لزر، هل يوجد ما يمنع هذا الاعداد؟». وكانت كذلك قبل b287 (`toggle` في flashcards.js). ⚠️ إلّا ما فيه زرٌّ أو كتابة،
       ونصٌّ يُظلَّل ليُنسخ، ومتى غاب زرُّ العودة (`hold` · `miss`): الحفظُ قائمٌ فلا رجوعَ في وسطه. والزرُّ باقٍ لمن يقلبها بلوحة المفاتيح. */
    back.onclick = e => {
      if(e.target.closest('button, a, textarea, input, form, .fc-judge') || String(getSelection?.() || '').trim()) return;
      if(!back.querySelector('.fc-turn')?.hidden) turn();
    };
    watch(back.querySelector('.fc-body'));
    back.inert = false; front.inert = true;
    card.classList.add('flipped');
    back.querySelector('.fc-body').focus({ preventScroll: true });
  }

  /* 🆕 b302 · والعودةُ إلى وجه السؤال بعد قلبه — سأل المالك «لماذا لا يمكن الان العودة الى وجه البطاقة بعد قلبها؟». وكانت في البطاقة
     القديمة («العودة للسؤال») وسقطت مع b287 حين بقيت الكلمةُ في رأس الإجابة. فتعود زرّاً في ذلك الرأس، وما كتبه في الحقل باقٍ فيه،
     وقلبُها ثانيةً يُعيد بناء الإجابة بما كتب. 📌 ويغيب الزرُّ متى بدأ التقدير (`hold` · `miss`): الحفظُ قائمٌ أو حقلُ «طريقتك» ينتظر جوابه،
     ورجوعٌ في وسطهما يترك الجلسةَ معلّقة. */
  /* 🆕 b304 · إضاءةُ المقاطع مع النطق (التعليلُ عند `qText`). نداءٌ جديدٌ يُطفئ ما قبله، ووجهٌ يُعاد رسمُه يُنهيه.
     🆕 b305 · مع الملفّ الصوتيّ وحده، ومواضعُ المقاطع من صوته (`beats` · `cuts` أسفل الملفّ) */
  let tick = 0;
  function glow(root, audio){
    const my = ++tick, box = root.querySelector('.fc-q, .fc-term');
    if(!(audio instanceof HTMLMediaElement) || !box) return;                               // النطقُ الآليّ بلا إضاءة — بقرار المالك
    const us = [...box.querySelectorAll('.fc-sl, .fc-w')];
    if(!us.length) return;
    /* كلُّ مقطعٍ خانة، والكلمةُ خارج المعجم (‎.fc-w‎) خاناتُ مقاطعها كلّها */
    const slot = us.flatMap((u, k) => Array(u.classList.contains('fc-w') ? Math.max(1, +u.dataset.n || 1) : 1).fill(k));
    const t = performance.now(), url = audio.src;
    let b, ct = -1, at = 0, go = false;
    beats(url).then(db => { b = db && cuts(db, slot.length); if(!b && my === tick) tick++; });
    const off = () => box.querySelectorAll('.spk').forEach(x => x.classList.remove('spk'));
    /* ⚠️ مؤقِّتٌ لا ‎requestAnimationFrame‎: هذا يتوقّف في نافذةٍ محجوبة (قِيس في b304) */
    const next = () => setTimeout(frame, 16);
    const frame = () => {
      if(my !== tick || !box.isConnected) return off();
      if(audio.ended || audio.dataset.gone || audio.error || (audio.paused && audio.currentTime > 0)) return off();
      if(performance.now() - t > 15000) return off();
      if(b){
        /* ⚠️ ‎currentTime‎ يتقدّم دفعاتٍ لا باطّراد — تأخّر الضوءُ بسببه ‎~60‎ م.ث عن الصوت (قِيس على Pigeon) ⇒ يُكمَل بساعة الصفحة منذ آخر تقدّم */
        /* ولا يُكمَل قبل أن يتقدّم أوّلَ مرّة: الملفُّ يُحمَّل والساعةُ واقفةٌ على ٠ فسبق الضوءُ الصوتَ كلَّه (قِيس) */
        const now = performance.now(); if(audio.currentTime !== ct){ if(ct >= 0) go = true; ct = audio.currentTime; at = now; }
        const s = audio.paused || !go ? ct : ct + Math.min(.12, (now - at) / 1000);
        let j = -1; for(let k = 0; k < slot.length; k++) if(s >= b[k] && s < b[k + 1]) j = k;
        const on = j < 0 ? -1 : slot[j];
        us.forEach((u, k) => u.classList.toggle('spk', k === on));
      }
      next();
    };
    next();
  }

  function turn(){
    if(!card.classList.contains('flipped')) return;
    card.classList.remove('flipped'); back.inert = true; front.inert = false;
    const t = front.querySelector('.fc-dock textarea');
    (mouse ? t : front.querySelector('.fc-dock button')).focus({ preventScroll: true });
  }

  async function show(next, left, how){
    if(how && !calm){ fly.dataset.out = how; await new Promise(r => setTimeout(r, 190)); if(!host.isConnected) return; }
    c = next; c._ex = pickExample(c.note);                                                 // ثابتٌ ما دامت البطاقةُ معروضة
    pile.classList.add('still');                                                           // الوجهُ الجديدُ يُكتب والبطاقةُ غائبة — فلا تُرى وهي تنقلب عائدة
    card.classList.remove('flipped'); delete fly.dataset.out; fly.classList.remove('in');
    front.innerHTML = frontHTML(c, T); back.innerHTML = ''; front.inert = false; back.inert = true;
    if(isEn(c) && !SE){ const was = c; wantStress().then(ok => { if(ok && c === was && host.isConnected) paintStress(); }); }
    void pile.offsetWidth; pile.classList.remove('still');
    if(!calm) fly.classList.add('in');
    voices(front); shape(front); watch(front.querySelector('.fc-mid'));
    const f = front.querySelector('.fc-dock');
    form(f, reveal);
    /* واللمسُ على البطاقة يكشفها كما اعتادوه، إلّا ما فيه زرٌّ أو كتابة */
    front.onclick = e => { if(!e.target.closest('button, .fc-dock')) reveal(f.querySelector('textarea').value.trim()); };
    if(mouse) f.querySelector('textarea').focus({ preventScroll: true });
  }

  /* 🆕 b304 · العلاماتُ حين يصل المعجم — النصُّ وحده يُعاد، فلا يُمسّ ما كُتب في الحقل ولا الصوتُ ولا القلب */
  const paintStress = () => {
    const q = front.querySelector('.fc-q'), t = back.querySelector('.fc-term');
    if(q) q.innerHTML = qText(c);
    if(t) t.innerHTML = termText(c);
  };
  /* 🆕 b302 · الصورةُ العرضيّة تُعرف من مقاسها بعد وصولها، فتأخذ في ‎.fc-duo‎ عرضاً أكبر (CSS) */
  const shape = root => root.querySelectorAll('.fc-duo .bf-img').forEach(img => {
    const set = () => img.naturalWidth && img.closest('.fc-duo').classList.toggle('wide', img.naturalWidth >= img.naturalHeight * 1.3);
    img.complete ? set() : img.addEventListener('load', set, { once: true });
  });
  /* 🆕 b302 · ميلٌ خفيفٌ مع المؤشّر — ثلاثُ درجاتٍ على الأكثر، للفأرة وحدها وخارج «حركة أقل» */
  if(mouse && !calm){
    const M = 3;
    pile.addEventListener('pointermove', e => { const r = pile.getBoundingClientRect();
      fly.style.setProperty('--ry', `${(((e.clientX - r.left) / r.width) - .5) * 2 * M}deg`);
      fly.style.setProperty('--rx', `${(.5 - ((e.clientY - r.top) / r.height)) * 2 * M}deg`); });
    pile.addEventListener('pointerleave', () => { fly.style.removeProperty('--rx'); fly.style.removeProperty('--ry'); });
  }

  /* ما بقي تحت الحافّة يُذيب آخرَ سطرٍ ظاهر (‎.more‎): فلا يُظنّ الجوابُ منتهياً حيث انقطع — والصورةُ تصل بعد الرسم فيُعاد السؤال */
  const more = e => e.classList.toggle('more', e.scrollHeight - e.clientHeight - e.scrollTop > 6);
  const watch = e => { e.onscroll = () => more(e); new ResizeObserver(() => more(e)).observe(e.firstElementChild); more(e); };

  const hold = b => { const j = back.querySelector('.fc-judge'); if(!j) return; j.inert = !!b; back.querySelector('.fc-turn').hidden = !!b;
    const tg = back.querySelector('.tg-open'); if(tg) tg.hidden = !!b;                      // والحفظُ قائم: لا ورقةَ تُفتح على بطاقةٍ تغادر
    j.querySelectorAll('[data-g]').forEach(x => x.classList.toggle('on', x === b)); };
  /* 🆕 b349 · لونُ زرّ «مجموعاتي» بعد ما يتغيّر: روابطُ الجلسة تصل بعد البطاقات، والورقةُ تُغلق على وسمٍ جديد */
  const paintSets = () => { const b = back.querySelector('.tg-open'); if(!b || !c || !sets) return;
    const on = !!sets.on(c); b.classList.toggle('on', on); b.setAttribute('aria-label', on ? sets.labelOn : sets.label); };
  const miss = note => new Promise(done => {
    const f = back.querySelector('.fc-miss'), t = f.querySelector('textarea');
    back.querySelector('.fc-judge').hidden = true; back.querySelector('.fc-turn').hidden = true; f.hidden = false; t.value = note || '';
    back.querySelector('.fc-part.way')?.remove();                                          // صار في الحقل — فلا يُقال مرّتين
    form(f, done);
    if(mouse) t.focus({ preventScroll: true }); else f.querySelector('button').focus({ preventScroll: true });
  });
  /* 🆕 b306 · لوحةُ المفاتيح (للجلسة وحدها: `keys` — ومعاينةُ المحرّر بلا مفاتيح، صفحتُها تُكتب فيها): المسافةُ تقلب، و١ ٢ ٣ تقدّر.
     بـ`code` لا بـ`key`: فالأرقامُ الهنديّة في لوحةٍ عربيّة هي المفاتيحُ نفسُها. ولا شيءَ والمؤشّرُ في حقلٍ يُكتب فيه */
  if(keys){
    const G = { Digit1: 1, Digit2: 2, Digit3: 3, Numpad1: 1, Numpad2: 2, Numpad3: 3 };
    const key = e => {
      if(!host.isConnected) return document.removeEventListener('keydown', key);
      /* 🆕 b349 · ولا شيءَ والورقةُ مفتوحة (`dialog`): «١» على مربّعٍ فيها كانت تقدّر البطاقةَ خلفها */
      if(!c || e.altKey || e.ctrlKey || e.metaKey || e.target.closest?.('textarea, input, select, [contenteditable], dialog')) return;
      const up = card.classList.contains('flipped');
      if(e.code === 'Space' && !e.target.closest?.('button')){
        e.preventDefault();
        if(!up) reveal(front.querySelector('.fc-dock textarea')?.value.trim() || '');
        else if(!back.querySelector('.fc-turn')?.hidden) turn();
        return;
      }
      const g = G[e.code], j = up && back.querySelector('.fc-judge');
      if(g && j && !j.hidden && !j.inert){ e.preventDefault(); j.querySelector(`[data-g="${g}"]`)?.click(); }
    };
    document.addEventListener('keydown', key);
  }
  return { show, hold, miss, paintSets };
}

/* ═══════════ الختام ═══════════ */
/* o: { en, line من `end` أعلاه, n, play, lesson } — و`njWords` تملؤه نجمةُ الكلمات إن كسبها (star_fx.js) */
/* 🆕 b306 · بلا شارة — المالك ١٥ ديسمبر: «احذف هذه العلامة». فالرأسُ جملةُ الختام وعددُ ما رُوجع، ثمّ ثلاثُ خاناتٍ بأسماء أزرار
   التقدير نفسِها، ثمّ أقربُ عودةٍ من نتيجة الحفظ لا من تقدير (`soon` بالثواني، وتغيب حين لا تُعرف). والخاناتُ بحبرٍ واحدٍ محايد:
   «بسهولة» ليست «أصبتَ» ولا «لم أتذكّرها» خطأً يُحكم به — تقديرُ الطالب لنفسه لا حكمُ المنصّة */
export const doneHTML = o => { const T = cardWords(o.en), k = o.counts || {};
  return `<section class="fc-done">
    <h1 class="fc-done-t">${T.end[o.line]}</h1><p class="fc-done-n">${T.did(o.n)}</p>
    <ul class="fc-tiles">${[[3, T.g3], [2, T.g2], [1, T.g1]].map(([g, t]) =>
      `<li><b>${o.en ? (k[g] || 0) : AR(k[g] || 0)}</b><span>${t}</span></li>`).join('')}</ul>
    ${o.soon > 0 ? `<p class="fc-soon">${T.soon} <b>${when(o.soon, o.en)}</b></p>` : ''}
    <div class="nj-box" id="njWords" hidden></div>
    <div class="fc-done-a"><button type="button" class="fc-btn" id="back">${o.lesson ? T.backLesson : T.back}</button>${
      o.play ? `<button type="button" class="fc-quiet" id="play"><span>${o.game || T.play}</span></button>` : ''}</div>
  </section>`; };

/* ═══════════ إضافةُ كلمة ═══════════ */
export const subHTML = (title, name, inner, en) => `<div class="lp fc fc-sub" lang="${en ? 'en' : 'ar'}" dir="${en ? 'ltr' : 'rtl'}">${SKY}
  <header class="fc-bar"><button type="button" class="lp-back" id="bk">${BACK}<span>${cardWords(en).back}</span></button>
    <h1 class="fc-t"><bdi>${esc(title)}</bdi></h1>${name ? `<span class="lp-subj"><bdi>${esc(name)}</bdi></span>` : ''}</header>${inner}</div>`;

/* 📌 و`bdi` حول اسم المادّة في الجملة لا `dir`: اسمٌ أجنبيٌّ في جوف جملةٍ عربيّة ينتهي بمحايدٍ فتُرحَّل علامتُه عنه (b172)
   🆕 b347 · ٥ج (spec-card-banks.md · الشكل (ج) باعتماد المالك ٢٥ ديسمبر): **بطاقاتُ المادّة تحت عناوين دروسها** لا مجموعاتُها —
   فالمجموعاتُ تفرغ بعد النقل إلى المستودع، والمستودعُ للمؤلّف لا للطالب (ق١٣). صفحةٌ واحدة: درسٌ ⇐ بطاقاتُه بمربّعات اختيار
   وزرُّ «الكلّ»، وزرُّ «إضافة المختار» ثابتٌ في أسفلها. `lessons` من `subject_cards` (472): [{ id, title, cards:[{ id, front, back, mine }] }].
   📌 ودرسٌ كلُّ بطاقاته عندك مطويٌّ (`details` بلا `open`): لا يسدّ الطريقَ إلى ما لم يُضَف، ويُفتح لمن أراده. */
const pickRow = (c, en) => `<label class="pick-row"><input type="checkbox" data-c="${escA(c.id)}"${c.mine ? ' checked disabled' : ''}>
      <span class="pick-txt"><span class="pick-f" dir="${dirOf(c.front)}">${esc(c.front)}</span><span class="pick-b" dir="${dirOf(c.back)}">${esc(backText(c.back))}</span></span>
      ${c.mine ? `<span class="fc-n">${cardWords(en).added}</span>` : ''}</label>`;

export function addHTML(subject, lessons){
  const en = cardsEn(subject), T = cardWords(en);
  const open = lessons.some(l => l.cards.some(c => !c.mine));
  return subHTML(T.add, subject.name, `
  <form class="fc-form" id="fcAdd"><label for="fr">${T.word}</label><input type="text" id="fr" dir="auto" autocomplete="off">
    <label for="bk2">${T.meaning} <span>${T.ifNew}</span></label><textarea id="bk2" dir="auto" rows="2"></textarea>
    <div class="fc-form-a"><button class="fc-btn" id="sv">${T.save}</button><p id="out" role="status"></p></div></form>
  ${lessons.length ? `<h2 class="fc-k fc-rest">${T.sets} <bdi>${esc(subject.name)}</bdi></h2>
    ${lessons.map(l => { const left = l.cards.filter(c => !c.mine).length; return `
    <details class="fc-les"${left ? ' open' : ''}><summary><span class="fc-les-t"><bdi>${esc(l.title)}</bdi></span>
      <span class="fc-n">${left ? T.count(l.cards.length) : T.allMine}</span></summary>
      ${left ? `<button type="button" class="fc-les-all" data-all="${escA(l.id)}" aria-label="${escA(T.allSay(l.title))}">${T.all}</button>` : ''}
      <div class="fc-pick" data-les="${escA(l.id)}">${l.cards.map(c => pickRow(c, en)).join('')}</div></details>`; }).join('')}
    ${open ? `<div class="fc-stick"><button type="button" class="fc-btn" id="sub">${T.selected}</button></div>` : ''}` : ''}`, en);
}

/* 🆕 b305 · **أين يقع كلُّ مقطعٍ في الملفّ الصوتيّ** — ليتماشى الضوءُ مع الصوت (طلبُ المالك، التعليلُ عند `qText`).
   `beats`: يُجلب الملفُّ ويُفكّ (‎OfflineAudioContext‎ · لا يُسمع ولا يحتاج إيماءة) ⇒ علوُّه بالديسيبل كلَّ ١٠ م.ث، مرّةً لكلّ ملفّ.
   📏 ‎media.bayanclass.com‎ يسمح بقراءته (CORS) — قِيس على Pigeon · nocturnal · appalling. وما فشل يعود null فلا إضاءة. */
const BEAT = new Map();
function beats(url){
  if(!url) return Promise.resolve(null);
  if(!BEAT.has(url)) BEAT.set(url, (async () => {
    try{
      const buf = await (await fetch(url)).arrayBuffer();
      const ab = await new OfflineAudioContext(1, 1, 44100).decodeAudioData(buf);
      const d = ab.getChannelData(0), hop = Math.round(ab.sampleRate / 100), db = [];
      for(let i = 0; i + hop <= d.length; i += hop){ let e = 0; for(let k = i; k < i + hop; k++) e += d[k] * d[k]; db.push(10 * Math.log10(e / hop + 1e-12)); }
      return db;
    }catch(err){ return null; }
  })());
  return BEAT.get(url);
}
/* `cuts`: علوُّ الملفّ وعددُ المقاطع ⇒ [بدءُ الكلام، حدُّ ١، …، نهايتُه] بالثواني، أو null.
   ① الكلامُ ما علا عن (أعلى قمّةٍ − ٣٥ dB) — فيسقط الصمتُ قبله وبعده.
   ② الحدودُ قيعانٌ بين قمّتين يعلوهما القاعُ ٦ dB على الأقلّ.
   ③ وما بين قاعين ولم يعلُ ٥٠ م.ث ليس مقطعاً: انفجارُ ‎k‎ قبل إغلاق ‎t‎ في noc‑tur‑nal (قِيس) — يسقط أضعفُ قاعيه.
   ④ قيعانٌ أكثر من الحاجة ⇒ تسقط أضعفُها. وأقلّ ⇒ تُقسم أطولُ قطعةٍ عند أخفض نقطةٍ في ثلثها الأوسط (‎l‎ و‎n‎ بين حرفي علّة لا قاعَ لهما).
   📏 Pigeon ‎.07|.21|.51‎ · nocturnal ‎.07|.40|.77|.96‎ · appalling ‎.06|.18|.52|.85‎ — وتُسمع كذلك. */
function cuts(db, n){
  const F = db.length; if(!F || n < 1) return null;
  const s = db.map((_, i) => (db[Math.max(0, i - 1)] + db[i] + db[Math.min(F - 1, i + 1)]) / 3);
  const peak = Math.max(...s); if(peak < -60) return null;
  const a = s.findIndex(x => x > peak - 35); let z = F - 1; while(z > a && s[z] <= peak - 35) z--;
  if(a < 0 || z - a < 6) return null;
  const loud = (i, j) => { let k = 0; for(let t = i; t < j; t++) if(s[t] > peak - 20) k++; return k; };
  let v = [];
  for(let i = a + 3; i < z - 2; i++){
    if(!(s[i] < s[i - 1] && s[i] <= s[i + 1])) continue;
    const L = Math.max(...s.slice(Math.max(a, i - 15), i + 1)), R = Math.max(...s.slice(i, Math.min(z + 1, i + 16)));
    const p = Math.min(L, R) - s[i]; if(p >= 6) v.push({ i, p });
  }
  for(let again = true; again && v.length;){
    again = false;
    const e = [a, ...v.map(x => x.i), z + 1];
    for(let k = 0; k < e.length - 1; k++) if(loud(e[k], e[k + 1]) < 5){
      const L = v[k - 1], R = v[k], drop = !L ? R : !R ? L : (L.p < R.p ? L : R);
      if(drop){ v = v.filter(x => x !== drop); again = true; break; }
    }
  }
  while(v.length > n - 1){ const w = v.reduce((m, x) => x.p < m.p ? x : m); v = v.filter(x => x !== w); }
  const b = [a, ...v.map(x => x.i), z + 1];
  while(b.length - 1 < n){
    let k = 0; for(let j = 1; j < b.length - 1; j++) if(b[j + 1] - b[j] > b[k + 1] - b[k]) k = j;
    const lo = b[k] + Math.round((b[k + 1] - b[k]) * .3), hi = b[k] + Math.round((b[k + 1] - b[k]) * .7);
    let m = lo; for(let t = lo; t <= hi; t++) if(s[t] < s[m]) m = t;
    if(m <= b[k] || m >= b[k + 1]) return null;
    b.splice(k + 1, 0, m);
  }
  return b.map(x => x / 100);
}
