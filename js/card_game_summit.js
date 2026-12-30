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

/* 🆕 b330 · **«القمّة» — النسخةُ العربيّة لبقيّة الموادّ** (`games/qimma/index.html`) — قرارُ المالك (٢٠ ديسمبر): «المثال ثم المعنى».
   كلُّ مادّةٍ غيرِ إنجليزيّة لها «القمّة»، والمكتبةُ الإنجليزيّة (`sk_read`) لا لعبةَ جملٍ لها: بطاقاتُها إنجليزيّة ولا تُدرَّس هنا.
   والعقدُ مع الصفحة واحد (`INPUT_KEY` و`bayan-summit-exit`)، فالإطارُ واحدٌ والصفحةُ صفحتان. */
export const qimmaSubject = subj => !!subj && !enSubject(subj) && subj.code !== 'sk_read';
export const gameOf = subj => summitSubject(subj) ? 'summit' : qimmaSubject(subj) ? 'qimma' : null;
export const GAME_NAME = { summit: 'The Summit', qimma: 'القمّة' };
const GAME_SRC  = { summit: '/games/summit/index.html', qimma: '/games/qimma/index.html' };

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


/* ═══════════ 🆕 b330 · رزمةُ «القمّة»: المثالُ ثمّ المعنى ═══════════

   🔑 **والقياسُ هو الذي فرض «ثمّ المعنى»:** في عيّنةٍ من ١٢٠ بطاقةً عربيّة (٢٠ ديسمبر) ١٧ فقط في أمثلتها جملةٌ تحمل المصطلح
      — لغتي ١٠ من ٢٤، والكيمياء صفرٌ من ٢٦ — لأنّ حقلَ المثال في الموادّ العلميّة شروحٌ معنونة («الفارق عن أقرب ملتبس:»
      «تطبيق مباشر:») لا جملٌ. ⇒ جملةٌ تحمل المصطلح أوّلاً، فإن لم تكن **فالمعنى نفسُه سؤال**: «____: تفاعلٌ يضمّ…»، ويُخفى
      المصطلحُ إن ورد في معناه — وإلّا كشف جوابَه.

   🔤 **ومطابقةُ العربيّة أوسعُ من حروفها:** حركاتٌ وتطويل، وألفٌ بصورها، وياءٌ وألفٌ مقصورة، وتاءٌ مربوطةٌ تصير «تـ» مع الضمير،
      وسوابقُ تلتصق (و ف ب ك ل، وال) ولواحقُ (ها هم ات ين ون ان). ⇒ يُبنى لكلّ كلمةٍ نمطٌ على النصّ **بحركاته** ليقع الفراغُ
      على الكلمة كما كُتبت، و`form` هي ما وقع عليه بحرفه. */
const AR_DIA = '[\\u064B-\\u0652\\u0670\\u0640]*';
const AR_LETTER = '[\\u0621-\\u064A]';
const stripAr = t => String(t || '').replace(/[\u064B-\u0652\u0670\u0640]/g, '');
function arChar(ch, last){
  if('اأإآٱ'.includes(ch)) return '[اأإآٱ]';
  if('يى'.includes(ch))    return '[يى]';
  if(last && 'ةه'.includes(ch)) return '[ةهت]';
  if('ةه'.includes(ch))    return '[ةه]';
  return ch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
function arWordRx(w){
  let core = stripAr(w);
  core = core.replace(/^(?:وال|فال|بال|كال|لل|ال)/, '');
  if(core.length < 2) return null;
  const body = [...core].map((ch, i, a) => arChar(ch, i === a.length - 1) + AR_DIA).join('');
  return '(?:[وف]' + AR_DIA + ')?(?:[بكل]' + AR_DIA + ')?(?:ا' + AR_DIA + 'ل' + AR_DIA + ')?' + body +
         '(?:ها|هما|هم|هن|ه|ك|ي|ات|ين|ون|ان|تان|تين|ية|يات)?' + AR_DIA;
}
function arPhraseRx(term){
  const parts = term.split(/\s+/).filter(Boolean).map(arWordRx);
  if(!parts.length || parts.some(x => !x)) return null;
  return new RegExp('(^|[^\\u0621-\\u064A\\u064B-\\u0652])(' + parts.join('\\s+') + ')(?!' + AR_LETTER + ')');
}
/* شرحٌ لا مثال: عنوانٌ قصيرٌ ثمّ نقطتان («الفارق عن أقرب ملتبس: …»)، أو سطرٌ يفتتحه فعلُ الشرح نفسه
   («يفترق عن…» «تختلف عن…» «تجسيد محسوس…» «محذور شائع…») ولو طال عنوانه. والمعنونُ بالسياق
   («قوله تعالى في…:» «قول الشاعر…:») يبقى: هو تعريفُ الشاهد لا شرحُه. */
const AR_LABEL = /^[^:：]{2,32}[:：]|^(?:و?ال)?(?:فارق|فرق|يفترق|تفترق|يختلف|تختلف|تجسيد|تطبيق|أثر|محذور|شاهده|عبرة|تنبيه|دلالة|مأزق)/;

function arGapped(example, rx){
  const t = String(example || '').trim();
  if(!t || t.length > 260 || AR_LABEL.test(t) || dirOf(t) !== 'rtl') return null;
  if(t.includes('{gap}')) return null;
  const m = t.match(rx);
  if(!m) return null;
  const at = m.index + m[1].length, form = m[2];
  /* وإن تكرّر المصطلحُ في الجملة سُتر ما بعد الفراغ بـ«…» — وإلّا قرأ الطالبُ الجوابَ بجواره */
  const rest = t.slice(at + form.length).replace(new RegExp(rx.source, 'g'), (all, pre) => pre + '…');
  const text = t.slice(0, at) + '{gap}' + rest;
  if(text.replace('{gap}', ' ').split(/\s+/).filter(w => /[\u0621-\u064A]/.test(w)).length < 2) return null;
  return { text, form };
}

/* المعنى سؤالاً: الشطرُ العربيّ من الظهر بلا ملحقه، والمصطلحُ إن ورد فيه يُستر بـ«…» */
function arMeaning(back, rx){
  const [body] = backMeta(back);
  const parts = String(body || '').split(/\s*·\s*|\n/).map(x => x.trim()).filter(Boolean);
  let m = parts.filter(p => dirOf(p) === 'rtl').join('، ') || parts.join('، ');
  if(!m) return '';
  if(rx) m = m.replace(new RegExp(rx.source, 'g'), (all, pre) => pre + '…');
  return m.length > 220 ? '' : m;
}

export function qimmaDeck(cards){
  const by = new Map();
  for(const c of cards || []){
    if(/\{\{\s*\}\}/.test(c.front || '')) continue;
    const word = termOf(c.front);
    if(!word || dirOf(word) !== 'rtl' || word.length > 60) continue;
    const rx = arPhraseRx(word);
    let sentences = rx ? examples(c.note).map(x => arGapped(x, rx)).filter(Boolean) : [];
    const def = arMeaning(c.back, rx);
    if(!sentences.length && def) sentences = [{ text: '{gap}: ' + def, form: word }];
    if(!sentences.length) continue;
    const k = stripAr(word);
    const had = by.get(k);
    if(had){ for(const x of sentences) if(!had.sentences.some(y => y.text === x.text)) had.sentences.push(x); continue; }
    by.set(k, { id: c.id, word, def: def || '', sentences });
  }
  return [...by.values()];
}

export const deckFor  = (subj, cards) => gameOf(subj) === 'qimma' ? qimmaDeck(cards) : summitDeck(cards);
export const gameReady = (subj, cards) => !!gameOf(subj) && deckFor(subj, cards).length >= MIN_DECK;

/* ═══════════ الإطار ═══════════ */

export function openSummit({ subject, cards, onExit, trial = false }){
  const game = gameOf(subject) || 'summit';
  const deck = deckFor(subject, cards);
  try{
    sessionStorage.setItem(INPUT_KEY, JSON.stringify({ subject: subject?.id ?? null, deck, trial }));
  }catch(e){
    // الزائر تعلّم كلمات محدّدة للتوّ. فتح الرزمة المدمجة له يختبره في غيرها.
    if(trial) return false;
    /* تصفّحٌ خاصٌّ يمنع التخزين ⇒ تفتح اللعبةُ رزمتَها المدمجة، وهذا أهونُ من شاشةٍ فارغة */
  }

  const back = document.activeElement;
  const wrap = document.createElement('div');
  wrap.className = 'summit-wrap';
  wrap.setAttribute('role', 'dialog');
  wrap.setAttribute('aria-modal', 'true');
  wrap.setAttribute('aria-label', GAME_NAME[game]);
  wrap.innerHTML = `<iframe class="summit-f" title="${GAME_NAME[game]}" allow="autoplay"
    src="${GAME_SRC[game]}?v=${encodeURIComponent(BUILD)}"></iframe>`;
  document.body.appendChild(wrap);
  document.documentElement.classList.add('summit-open');
  const frame = wrap.querySelector('iframe');
  frame.addEventListener('load', () => { try{ frame.contentWindow.focus(); }catch(e){} }, { once: true });

  const close = result => {
    window.removeEventListener('message', onMsg);
    document.removeEventListener('keydown', onKey);
    document.documentElement.classList.remove('summit-open');
    wrap.remove();
    try{ sessionStorage.removeItem(INPUT_KEY); }catch(e){}
    if(back && back.isConnected) back.focus?.({ preventScroll: true });
    onExit?.(result);
  };
  const onMsg = e => {
    if(e.origin !== location.origin || e.source !== frame.contentWindow) return;
    if(e.data?.type === 'bayan-summit-exit') close(trial ? e.data.correct : undefined);
  };
  /* Escape من الصفحة الأمّ وحدها — فداخل الإطار مفاتيحُه للّعبة */
  const onKey = e => { if(e.key === 'Escape') close(); };
  window.addEventListener('message', onMsg);
  document.addEventListener('keydown', onKey);
}
