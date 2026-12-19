/* ══════════════════════════════════════════════════════════
   بيان — card_game_summit.js  ·  The Summit: تسلّقٌ برهان الثقة

   🆕 b320 · **بديلُ «كلمة × معنى» في موادّ الإنجليزيّة وحدها** — قرارُ المالك
      (١٩ ديسمبر): «دمجها في المنصة لاستخدامها بدلا من كلمة*معنى الحالية
      لمواد عائلة اللغة الانجليزية فقط، حتى يتم عمل نسخة عربية لباقي المواد.
      مع تطبيق قاعدة كلمة*معنى بخصوص سحب مثال مختلف في كل محاولة».

   🔑 **اللعبةُ صفحةٌ مستقلّة** (`games/summit/index.html`) بُنيت مع Gemini جولةً
      بعد جولة: مشهدٌ مرسوم، ونورو الرسميّ من compa بحركة دخوله، وأصواتُ compa
      CC0 بارتفاعٍ مُعادَل، وثلاثٌ وخمسون جملةً بصوتٍ مسجَّل. ⇒ تُفتح في إطارٍ
      يملأ الشاشة من الأصل نفسه، ولا تُعاد كتابتُها وحدةً هنا.
      والبطاقاتُ تصلها بـ`sessionStorage` قبل فتح الإطار (المفتاح
      `bayan-summit-input`)، والخروجُ رسالةٌ منها (`bayan-summit-exit`).

   🔑 **قاعدةُ «كلمة × معنى» في المثال** (`pickExample` · ui.js): مثالٌ آخر في كلّ
      لقاء. وهنا تُرسَل الأمثلةُ الصالحة كلُّها، واللعبةُ تختار في كلّ تسلّق
      مثالاً غيرَ الذي عرضته البطاقةُ آخرَ مرّة (`LAST_EX_KEY` في الصفحة)،
      ولا يتكرّر مثالٌ داخل تسلّقٍ واحد إن تكرّرت البطاقة.

   📌 **والمثالُ الصالح هنا أضيقُ منه في المطابقة:** الجملةُ يجب أن تحمل
      الكلمةَ نفسها ليصير موضعُها فراغاً — وإلّا لم يبقَ سؤال. وحقلُ المثال
      في موادّ الإنجليزيّة يحمل معه «Confused with…» و«Proverb:» (قِيس ١٩
      ديسمبر)، وهذه شروحٌ لا أمثلة ⇒ تُسقَط.

   ثوابتُها — كأختها card_game_match.js:
   ① تمرينٌ لا مقياس: لا review_card ولا تشخيص ولا جدولة.
   ② ⛔ لا عدّ تنازليّ.
   ══════════════════════════════════════════════════════════ */
import { examples, dirOf, backMeta, enSubject, BUILD } from './ui.js';

const MIN_DECK = 4;
const INPUT_KEY = 'bayan-summit-input';

/* موادُّ هذه اللعبة: موادُّ الإنجليزيّة (`enSubject` · ui.js). والمكتبةُ (`sk_read`) ليست منها. */
export const summitSubject = subj => enSubject(subj);

/* الكلمةُ بلا نوعها: «ruin (v)» ⇒ «ruin» */
const termOf = front => String(front || '').replace(/\s*[([][^)\]]*[)\]]\s*/g, ' ').replace(/\s+/g, ' ').trim();

/* التعريفُ الإنجليزيّ من الظهر: «يُدَمِّر · to spoil …» ⇒ «to spoil …» — واللعبةُ إنجليزيّةٌ كلُّها */
function defOf(back){
  const [body] = backMeta(back);
  const parts = String(body || '').split(/\s*·\s*/).map(s => s.trim()).filter(Boolean);
  const en = parts.filter(p => dirOf(p) === 'ltr');
  return (en.length ? en.join(' · ') : parts.join(' · ')).slice(0, 160);
}

/* صيغُ الكلمة في الجملة: attribute ⇒ attributes · create ⇒ creating · carry ⇒ carried · stop ⇒ stopped */
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function wordRx(w){
  const lw = w.toLowerCase();
  if(lw.length <= 2) return esc(lw);
  if(/[^aeiou]y$/.test(lw)) return esc(lw.slice(0, -1)) + '(?:y|ies|ied|ier|iest|ying)';
  if(/e$/.test(lw))        return esc(lw.slice(0, -1)) + '(?:e|es|ed|er|ers|est|ing|ely)';
  const dbl = /[^aeiou][aeiou][bdgklmnprt]$/.test(lw) ? '|' + esc(lw.slice(-1)) + '(?:ed|ing|er)' : '';
  return esc(lw) + '(?:s|es|ed|ing|er|ers|est|ly' + dbl + ')?';
}
function phraseRx(term){
  const ws = term.split(/\s+/).filter(Boolean);
  if(!ws.length) return null;
  return new RegExp('(^|[^A-Za-z])(' + ws.map(wordRx).join('[\\s-]+') + ')(?![A-Za-z])', 'i');
}

const NOT_EXAMPLE = /^(?:confused with|proverb|saying|idiom|quote|note|tip|collocations?|synonyms?|antonyms?|syn|ant|opposite|word family|usage|grammar|pronunciation|remember)\b/i;

/* جملةٌ صالحة ⇒ { text: '… {gap} …', form: 'الصيغة كما وردت' } */
function gapped(example, rx){
  const t = String(example || '').trim();
  if(t.length > 260 || NOT_EXAMPLE.test(t) || dirOf(t) !== 'ltr') return null;
  if(t.includes('{gap}')) return null;
  const m = t.match(rx);
  if(!m) return null;
  const at = m.index + m[1].length, form = m[2];
  const text = t.slice(0, at) + '{gap}' + t.slice(at + form.length);
  /* 🆕 b321 · الحدُّ كلمتان حول الفراغ لا طولٌ بالحروف: «rivers in flood» مثالُ STEP بحرفه (١٥ حرفاً) فأسقطه حدُّ الـ١٨ القديم،
     فنقصت STEP عن أربع كلمات وعادت إلى «كلمة × معنى» (قِيس ١٩ ديسمبر). والعبرةُ أن يبقى حول الفراغ سياقٌ يُستدلّ به */
  if(text.replace('{gap}', ' ').split(/\s+/).filter(w => /[A-Za-z]/.test(w)).length < 2) return null;
  return { text, form };
}

/* البطاقاتُ ⇒ رزمةُ اللعبة. بطاقةٌ بلا جملةٍ تحمل كلمتَها لا تدخل، والكلمةُ المكرَّرة تدخل مرّةً بأمثلتها مجموعة */
export function summitDeck(cards){
  const by = new Map();
  for(const c of cards || []){
    if(/\{\{\s*\}\}/.test(c.front || '')) continue;
    const word = termOf(c.front);
    if(!word || dirOf(word) !== 'ltr' || word.length > 40) continue;
    const rx = phraseRx(word);
    if(!rx) continue;
    const sentences = examples(c.note).map(x => gapped(x, rx)).filter(Boolean);
    if(!sentences.length) continue;
    const k = word.toLowerCase();
    const had = by.get(k);
    if(had){ for(const x of sentences) if(!had.sentences.some(y => y.text === x.text)) had.sentences.push(x); continue; }
    /* 🆕 b321 · «Pigeon» بحرفٍ كبير بين خياراتٍ صغيرة يكشف نفسَه — فإن وردت في جملها صغيرةً كُتبت صغيرة (وأسماءُ الأعلام تبقى: لا ترد صغيرة) */
    const shown = /^[A-Z][a-z]/.test(word) && sentences.some(x => /^[a-z]/.test(x.form)) ? word[0].toLowerCase() + word.slice(1) : word;
    by.set(k, { id: c.id, word: shown, def: defOf(c.back), sentences });
  }
  return [...by.values()];
}

export const summitReady = cards => summitDeck(cards).length >= MIN_DECK;

/* ═══════════ الإطار ═══════════ */

export function openSummit({ subject, cards, onExit }){
  const deck = summitDeck(cards);
  try{
    sessionStorage.setItem(INPUT_KEY, JSON.stringify({ subject: subject?.id ?? null, deck }));
  }catch(e){ /* تصفّحٌ خاصٌّ يمنع التخزين ⇒ تفتح اللعبةُ رزمتَها المدمجة، وهذا أهونُ من شاشةٍ فارغة */ }

  const back = document.activeElement;
  const wrap = document.createElement('div');
  wrap.className = 'summit-wrap';
  wrap.setAttribute('role', 'dialog');
  wrap.setAttribute('aria-modal', 'true');
  wrap.setAttribute('aria-label', 'The Summit');
  wrap.innerHTML = `<iframe class="summit-f" title="The Summit" allow="autoplay"
    src="/games/summit/index.html?v=${encodeURIComponent(BUILD)}"></iframe>`;
  document.body.appendChild(wrap);
  document.documentElement.classList.add('summit-open');
  const frame = wrap.querySelector('iframe');
  frame.addEventListener('load', () => { try{ frame.contentWindow.focus(); }catch(e){} }, { once: true });

  const close = () => {
    window.removeEventListener('message', onMsg);
    document.removeEventListener('keydown', onKey);
    document.documentElement.classList.remove('summit-open');
    wrap.remove();
    try{ sessionStorage.removeItem(INPUT_KEY); }catch(e){}
    if(back && back.isConnected) back.focus?.({ preventScroll: true });
    onExit?.();
  };
  const onMsg = e => {
    if(e.origin !== location.origin || e.source !== frame.contentWindow) return;
    if(e.data?.type === 'bayan-summit-exit') close();
  };
  /* Escape من الصفحة الأمّ وحدها — فداخل الإطار مفاتيحُه للّعبة */
  const onKey = e => { if(e.key === 'Escape') close(); };
  window.addEventListener('message', onMsg);
  document.addEventListener('keydown', onKey);
}
