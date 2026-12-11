/* ══════════════════════════════════════════════════════════
   بيان — word_match.js  مطابقةُ كلمات الطالب في «التدرّب بصوتك» (b273)

   🔁 **منقولٌ حرفاً من `supabase/functions/reading-analyze/core.js`** (من `AR_DIAC` إلى آخر `align`): المقارنةُ نفسُها التي
      تحكم القراءةَ الجهريّة — مسافةُ تحريرٍ على الكلمة بالترتيب، فتُعرف الكلمةُ الساقطة والمستبدَلة والزائدة. والدالّةُ الطرفيّة
      لا تُنشر مع الموقع، فالنسخةُ هنا. ⚠️ **غيّرتَها هناك؟ غيّرها هنا** — و`tools/word_match.test.mjs` يفحص أنّ النسختين
      تحكمان حكماً واحداً، فلا تفترقان بصمت.
   ⛔ ولم تُؤخذ مقارنةُ أداة الدروس التفاعليّة (`evaluatePhrase` في `speech-engine-router.js`): تطابق كلَّ كلمةٍ بأقرب كلمةٍ
      في أيّ موضع، فجملةٌ مقلوبةُ الكلمات تنال مئة.
   ➕ وما زاد هنا للإنجليزيّة وحدها (`prep`): المختصراتُ تُفكّ في الطرفين (it's ⇐ it is) والأعدادُ الصغيرة كلماتٍ (2 ⇐ two) —
      فالمحرّكُ يكتب ما سمعه بصيغته، والنصُّ بصيغة مؤلّفه، والمعنى واحد.
   ══════════════════════════════════════════════════════════ */

const AR_DIAC = /[ً-ْٰـ]/g;          // الحركات والتنوين والشدّة والسكون + ألفٌ خنجريّة + تطويل
const PUNCT   = /[.,!?;:"“”«»()\[\]{}…،؛؟\-–—_*\/\\]/g;

/** الكلمةُ للمطابقة: بلا ترقيم ولا حركات، والهمزاتُ ألفاً، والحروفُ صغيرة */
export function base(w, lang){
  let s = String(w || '').replace(PUNCT, '').trim();
  if(lang === 'ar'){
    s = s.replace(AR_DIAC, '')
         .replace(/[أإآٱ]/g, 'ا')
         .replace(/ى/g, 'ي');
  } else {
    s = s.toLowerCase().replace(/[’‘`]/g, "'");
  }
  return s;
}

/** حركةُ آخر الكلمة (للإعراب) — أو '' إن لم تُكتب */
export function ending(w){
  /* تنوينُ الفتح يُكتب قبل الألف الأخيرة («مبكّرًا») — فالألفُ تُنحّى ليُقرأ */
  const s = String(w || '').replace(PUNCT, '').trim().replace(/(ً)[اى]$/, '$1');
  const m = s.match(/([ً-ْ]+)$/);
  if(!m) return '';
  return m[1].replace(/ّ/g, '');      // الشدّة ليست إعراباً
}

/* ═══════════ النصُّ كما يُقرأ لا كما يُكتب ═══════════
   جسمُ النصّ في القاعدة فيه وسومٌ يرسمها القارئ ولا ينطقها الطالب. ولو
   دخلت المقارنةَ لعُدّت كلماتُها «محذوفة» ظلماً — وصورةٌ واحدةٌ بتعليقها
   تُسقط الدقّةَ عشرَ نقاط. ⇒ تُنزع هنا بالقواعد نفسِها التي في `js/book.js`:
   ① سطرُ الصورة والفيديو (FIG · b165 · b170) ② رقمُ الفقرة الذي كتبه المؤلّف
   «(١)» — ينتقل إلى الهامش ③ علاماتُ التنسيق ** __ _ ④ أقواسُ الرياضيات \( \).
   📌 والعنوانُ يبقى: قد يقرؤه الطالب، والزيادةُ في أوّل القراءة تُعدّ زيادةً لا خطأ. */
const FIG = /^\[\s*(صورة|image|فيديو|video)\s*[:：]\s*([^|\]\n]+?)\s*(?:\|\s*([^\]\n]*?))?\s*\]$/i;
const OWN_NUM = /^\s*[(（]\s*[0-9٠-٩]+\s*[)）]\s*/;

export function readable(body){
  return String(body || '').replace(/\r\n?/g, '\n')
    .split('\n').filter(l => !FIG.test(l.trim())).join('\n')
    .split(/\n[ \t]*\n+/).map(p => p.trim().replace(OWN_NUM, '')).filter(Boolean).join('\n\n')
    .replace(/\*\*|__|_/g, '')                 // كما يفعل `plainText` في القارئ: «و_جميل_» عربيّةٌ لا حدَّ قبلها
    .replace(/\\[()[\]]/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .trim();
}

export function words(text, lang){
  return String(text || '').split(/\s+/).map(raw => ({ raw, b: base(raw, lang) })).filter(t => t.b);
}

/* ═══════════ المقارنة: كتابةُ الطالب مقابل نصّ الدرس ═══════════
   مسافةُ تحريرٍ على مستوى الكلمة (Levenshtein) ثمّ تتبُّعٌ عكسيّ.
   ⇒ لكلّ كلمةٍ في النصّ: صحيحة · مُبدَلة · محذوفة، وما زاده الطالب: زيادة.
   ⇒ وما قبل النصّ وما بعده (`before_text` · `after_text`) يُحفظ ولا يُعدّ.
   ⇒ وللحذف والزيادة `next`: الكلمةُ التي تليهما في النصّ — فـ«is» و«a» تتكرّران في كلّ نصّ،
      والمعلّمُ يحتاج أن يعرف **أين** سقطت أو زيدت (b174).
   🔑 والإعرابُ يُقارَن حيث كُتبت حركةُ الآخر في **الطرفين** — نصٌّ غيرُ مشكول
      لا يُحكم منه على إعراب، وهذا يُقال صراحةً (`ending_checked`). */
/* 🔑 كلفةُ الإبدال (٣) أكبرُ من كلفة الحذف أو الزيادة (٢) وأقلُّ من مجموعهما (٤):
      فكلمةٌ واحدةٌ مكانَ أخرى إبدالٌ (learn بدل learning)، أمّا كلمةٌ سقطت وأخرى زيدت
      بعدها فحذفٌ وزيادة — لا إبدالان متتاليان يُخفيان أنّ الطالب قرأ «three» في موضعها.
      وكانت الكلفُ متساويةً (١) فاختارت المحاذاةُ الإبدالَين عند التساوي (قِيس ٢٣ أكتوبر). */
const INDEL = 2, SUB = 3;
export function align(refText, hypText, lang){
  const R = words(refText, lang), H = words(hypText, lang);
  const n = R.length, m = H.length;
  const D = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for(let i = 0; i <= n; i++) D[i][0] = i * INDEL;
  for(let j = 0; j <= m; j++) D[0][j] = j * INDEL;
  const cost = (i, j) => R[i - 1].b === H[j - 1].b ? 0 : SUB;
  for(let i = 1; i <= n; i++){
    for(let j = 1; j <= m; j++){
      D[i][j] = Math.min(D[i - 1][j] + INDEL, D[i][j - 1] + INDEL, D[i - 1][j - 1] + cost(i, j));
    }
  }
  const ops = [];
  let i = n, j = m;
  while(i > 0 || j > 0){
    /* 🔑 بعد آخر كلمةٍ في النصّ: الزيادةُ أولى عند التساوي — فما يخترعه Whisper في صمت
       الختام يبقى «بعد النصّ» ولا يبتلع آخرَ كلمةٍ قالها الطالب (قِيس: «goods» ⇐ «Thanks») */
    if(i === n && j > 0 && D[i][j] === D[i][j - 1] + INDEL){
      ops.push({ op: 'ins', hyp: H[j - 1].raw, at: i, next: null }); j--; continue;
    }
    if(i > 0 && j > 0 && D[i][j] === D[i - 1][j - 1] + cost(i, j)){
      ops.push({ op: R[i - 1].b === H[j - 1].b ? 'ok' : 'sub', ref: R[i - 1].raw, hyp: H[j - 1].raw, at: i - 1 });
      i--; j--;
    } else if(i > 0 && D[i][j] === D[i - 1][j] + INDEL){
      ops.push({ op: 'del', ref: R[i - 1].raw, at: i - 1, next: i < n ? R[i].raw : null }); i--;
    } else {
      ops.push({ op: 'ins', hyp: H[j - 1].raw, at: i, next: i < n ? R[i].raw : null }); j--;
    }
  }
  ops.reverse();

  let endingChecked = 0;
  const endings = [];
  if(lang === 'ar'){
    for(const o of ops){
      if(o.op !== 'ok') continue;
      const er = ending(o.ref), eh = ending(o.hyp);
      if(er && eh){
        endingChecked++;
        if(er !== eh) endings.push({ ref: o.ref, hyp: o.hyp, at: o.at });
      }
    }
  }

  /* ما قبل أوّل كلمةٍ وما بعد آخرها ليس من القراءة: عنوانٌ قرأه الطالب، أو ما ملأ به
     Whisper الصمت. يُحفظ ويُعرض **ولا يُعدّ خطأً** — والزيادةُ داخل النصّ وحدها زيادة. */
  const edge = o => o.op === 'ins' && (o.at === 0 || o.at === n);
  const before_text = ops.filter(o => o.op === 'ins' && o.at === 0).map(o => o.hyp);
  const after_text  = n ? ops.filter(o => o.op === 'ins' && o.at === n).map(o => o.hyp) : [];
  const inner = ops.filter(o => !edge(o));
  const count = k => inner.filter(o => o.op === k).length;
  const ok = count('ok');
  return {
    ref_words: n, heard_words: m,
    correct: ok, substituted: count('sub'), omitted: count('del'), inserted: count('ins'),
    accuracy: n ? Math.round((ok / n) * 1000) / 10 : 0,
    ending_checked: endingChecked, ending_mismatch: endings,
    before_text, after_text,
    issues: inner.filter(o => o.op !== 'ok')
  };
}

/* ═══════════ للإنجليزيّة: الصيغةُ لا تُعدّ خطأً ═══════════ */
const CONTRACT = { "it's": 'it is', "that's": 'that is', "what's": 'what is', "where's": 'where is', "who's": 'who is',
  "there's": 'there is', "here's": 'here is', "he's": 'he is', "she's": 'she is', "let's": 'let us',
  "isn't": 'is not', "aren't": 'are not', "wasn't": 'was not', "weren't": 'were not', "don't": 'do not', "doesn't": 'does not',
  "didn't": 'did not', "can't": 'can not', "cannot": 'can not', "couldn't": 'could not', "won't": 'will not',
  "wouldn't": 'would not', "shouldn't": 'should not', "haven't": 'have not', "hasn't": 'has not', "hadn't": 'had not',
  "i'm": 'i am', "you're": 'you are', "we're": 'we are', "they're": 'they are',
  "i've": 'i have', "you've": 'you have', "we've": 'we have', "they've": 'they have',
  "i'll": 'i will', "you'll": 'you will', "we'll": 'we will', "they'll": 'they will', "he'll": 'he will', "she'll": 'she will',
  "i'd": 'i would', "you'd": 'you would', "we'd": 'we would', "they'd": 'they would' };
const NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve',
  'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];

/** النصُّ الإنجليزيّ للمقارنة: المختصراتُ مفكوكة، والأعدادُ ٠–٢٠ كلمات، والواصلةُ مسافة، والفاصلةُ العليا ساقطة
    (o'clock = oclock)، ووسومُ المحرّك ([BLANK_AUDIO] · (music)) ساقطة */
export function prep(text){
  return String(text || '')
    .replace(/\[[^\]]*\]|\([^)]*\)/g, ' ')
    .replace(/[’‘`]/g, "'")
    .replace(/[A-Za-z]+'[A-Za-z]+/g, w => CONTRACT[w.toLowerCase()] || w)
    .replace(/'/g, '')
    .replace(/[-–—]/g, ' ')
    .replace(/\b\d+\b/g, d => NUM[+d] || d)
    .replace(/\s+/g, ' ').trim();
}

/* قربُ كلمتين بالحروف (٠–١) — لفكّ التساوي وحده */
function near(a, b){
  a = base(a, 'en'); b = base(b, 'en');
  const m = a.length, n = b.length;
  if(!m || !n) return 0;
  let p = Array.from({ length: n + 1 }, (_, j) => j);
  for(let i = 1; i <= m; i++){
    const c = [i];
    for(let j = 1; j <= n; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    p = c;
  }
  return 1 - p[n] / Math.max(m, n);
}

/** سطرٌ ومسموعُه ⇒ { n, heardN, words: [{ w, st, heard? }], heard }
    كلُّ كلمةٍ من السطر **كما كُتبت** بحالها: 'ok' قيلت · 'sub' قيل غيرُها (`heard`) · 'del' لم تُسمع · 'skip' علامةٌ لا تُنطق.
    والمقارنةُ على الكلمة بعد `prep`: «It's» قطعتان (it · is)، فإن سقطت إحداهما فالكلمةُ مسموعةٌ غيرَ تامّة ('sub').
    ⚖️ **وعند تساوي الكلفة** تختار `align` الحذفَ قبل الإبدال: «pass the salt please» ⇐ «pass the sold» تُقرأ salt ساقطة
       وplease مسموعةً «sold». فكلُّ حذفٍ يجاور إبدالاً يُبادَل به إن كانت الكلمةُ المسموعة أقربَ بحروفها إلى المحذوفة.
    والزيادةُ لا تُعرض: مقصدُ الطالب أن يعرف ما وصل من السطر، وما قبله وما بعده لا يُعدّ (حكمُ `align`) */
export function matchLine(ref, heard){
  const toks = String(ref || '').split(/\s+/).filter(Boolean);
  const own = [], R = [];
  toks.forEach((t, i) => words(prep(t), 'en').forEach(p => { own.push(i); R.push(p.raw); }));
  const a = align(R.join(' '), prep(heard), 'en');
  const st = R.map(() => 'ok'), hd = R.map(() => null);
  for(const o of a.issues){
    if(o.op === 'sub'){ st[o.at] = 'sub'; hd[o.at] = o.hyp; }
    else if(o.op === 'del') st[o.at] = 'del';
  }
  for(let j = 0; j + 1 < R.length; j++){
    const pair = st[j] + st[j + 1];
    if(pair !== 'delsub' && pair !== 'subdel') continue;
    const s = st[j] === 'sub' ? j : j + 1, d = s === j ? j + 1 : j;
    if(near(hd[s], R[d]) > near(hd[s], R[s])){ st[d] = 'sub'; hd[d] = hd[s]; st[s] = 'del'; hd[s] = null; }
    j++;
  }
  const out = toks.map(w => ({ w, st: 'skip', parts: [] }));
  own.forEach((i, j) => out[i].parts.push(j));
  for(const o of out){
    if(!o.parts.length) continue;
    const ss = o.parts.map(j => st[j]);
    o.st = ss.every(x => x === 'ok') ? 'ok' : ss.every(x => x === 'del') ? 'del' : 'sub';
    const h = o.parts.map(j => st[j] === 'ok' ? R[j] : hd[j]).filter(Boolean).join(' ');
    if(o.st === 'sub') o.heard = h;
  }
  const said = out.filter(o => o.st !== 'skip');
  return { n: said.length, heardN: said.filter(o => o.st === 'ok').length, heard: String(heard || '').trim(),
    words: out.map(({ w, st, heard }) => heard != null ? { w, st, heard } : { w, st }) };
}
