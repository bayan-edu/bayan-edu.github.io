// قياسُ js/pron_variants.js (b284) — النطقُ الآخرُ الصحيح، ومعه اختيارُه في js/pron_score.js (`judge`) وعدلُ الحكم (`fair`)
// ① الجدولُ برموزٍ صحيحة · ② البريطانيّةُ بالقاعدة · ③ الإملاءُ البريطانيّ · ④ «our» بنطقيها سليمة، والكلمةُ الأخرى لا تُقبل
// ⑤ والكلمةُ التي لم تسلم عند الأصل لا يُلام عليها الطالب
// node tools/pron_variants.test.mjs
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const imp = f => import(pathToFileURL(join(ROOT, f)));
const X = await imp('js/pron_variants.js'), P = await imp('js/pron_score.js'), PE = await imp('js/pron_engine.js');
let bad = 0, n = 0;
const ok = (name, cond, extra = '') => { n++; if(!cond) bad++; console.log(cond ? '✅' : '❌', name, cond ? '' : extra); };

/* ① */
const VOW = /^(AA|AE|AH|AO|AW|AY|EH|ER|EY|IH|IY|OW|OY|UH|UW)$/;
const wrong = Object.entries(X.ALT).flatMap(([w, xs]) => xs.flatMap(s => s.split(' ').filter(p => {
  const id = p.replace(/\d$/, '');
  return !P.ARPA.includes(id) || VOW.test(id) !== /[012]$/.test(p);                // حرفُ العلّة برقم نبره، والصامتُ بلا رقم
}).map(p => `${w}:${p}`)));
ok('كلُّ رمزٍ في الجدول من أصوات النموذج، وللعلّة وحدها رقم', !wrong.length, wrong.join(' '));
ok('ولا نطقَ فارغ', Object.values(X.ALT).every(xs => xs.length && xs.every(Boolean)));

/* ② */
for(const [w, us, uk] of [['park', 'P AA1 R K', 'P AA1 K'], ['new', 'N UW1', 'N Y UW1'], ['water', 'W AO1 T ER0', 'W AO1 T AH0'], ['hot', 'HH AA1 T', 'HH AO1 T'],
  ['class', 'K L AE1 S', 'K L AA1 S'], ['monday', 'M AH1 N D IY0', 'M AH1 N D EY0'], ['very', 'V EH1 R IY0', null], ['cat', 'K AE1 T', null], ['red', 'R EH1 D', null]])
  ok(`بريطانيّة ${w}`, X.british(w, us) === uk, X.british(w, us));
ok('والبدائلُ بلا تكرارٍ ولا نطقِ المعجم نفسِه', JSON.stringify(X.alternatives('our', 'AW1 ER0')) === JSON.stringify(['AA1 R', 'AW1 R', 'AA1', 'AW1 AH0']), X.alternatives('our', 'AW1 ER0').join('|'));
ok('وكلمةٌ باسم خاصّةٍ في الكائن لا تكسره', Array.isArray(X.alternatives('constructor', 'K AH0 N')) && X.oneStress('constructor', 'K AH0 N'));

/* ③ */
for(const [w, us] of [['honoured', 'honored'], ['realise', 'realize'], ['civilisations', 'civilizations'], ['analyse', 'analyze'], ['travelling', 'traveling'],
  ['centre', 'center'], ['behaviour', 'behavior'], ['practise', 'practice']]) ok(`إملاء ${w}`, X.american(w).includes(us), X.american(w).join());
ok('وموضعُ النبر المتبدّل يُعرف: record لا · welcome نعم', !X.oneStress('record', 'R AH0 K AO1 R D') && X.oneStress('welcome', 'W EH1 L K AH0 M') && X.oneStress('our', 'AW1 ER0'));

/* ④ إطاراتٌ مصنوعة: «our» قيلت AA R، والمعجمُ AW ER */
const VOC = ['[SIL]', ...P.ARPA], ID = Object.fromEntries(VOC.map((p, i) => [p, i])), V = VOC.length;
const say = spec => {
  const rows = spec.flatMap(([ph, c]) => Array.from({ length: c }, () => { const r = new Float32Array(V).fill(.1 / (V - 1)); r[ID[ph]] = .9; return r; }));
  const logits = new Float32Array(rows.length * V);
  rows.forEach((r, t) => r.forEach((p, v) => { logits[t * V + v] = Math.log(p); }));
  return [logits, rows.length];
};
const D = { our: 'AW1 ER0', book: 'B UH1 K' }, MODEL = { vocab: ID, sil: '[SIL]', minFrames: 3 };
const run = (spec, alts) => { const [l, T] = say(spec); return P.judge(l, T, V, 'our book', D, { ...MODEL, alts }, .01); };
const tail = [['B', 6], ['UH', 8], ['K', 6], ['[SIL]', 8]];
const was = run([['[SIL]', 8], ['AA', 10], ['R', 8], ...tail]), now = run([['[SIL]', 8], ['AA', 10], ['R', 8], ...tail], X.alternatives);
ok('كانت تسقط', was.words[0].score < 30, was.words[0].score);
ok('والآن سليمةٌ بنطقها الآخر', now.words[0].score > 90 && now.words[0].pr === 'AA1 R', `${now.words[0].score} ${now.words[0].pr}`);
ok('وجارتُها كما هي', now.words[1].score > 90 && now.words[1].pr === 'B UH1 K', `${now.words[1].score} ${now.words[1].pr}`);
const dict = run([['[SIL]', 8], ['AW', 10], ['ER', 8], ...tail], X.alternatives);
ok('ونطقُ المعجم يبقى حين يسلم', dict.words[0].pr === 'AW1 ER0' && dict.words[0].score > 90, dict.words[0].pr);
const other = run([['[SIL]', 8], ['S', 8], ['IY', 10], ...tail], X.alternatives);
ok('وكلمةٌ أخرى («see») لا تُقبل بأيّ نطق', other.words[0].score < 40, other.words[0].score);

/* ⑤ */
const f = PE.fair([{ st: 'word' }, { st: 'sound' }, { st: 'word' }, { st: 'ok' }, { st: 'sound' }], [{ st: 'word' }, { st: 'sound' }, { st: 'sound' }, { st: 'word' }, { st: 'ok' }]);
ok('ما لم يسلم عند الأصل لا يُحكم عليه، وما عداه يبقى', f.map(x => x.st).join() === 'skip,skip,word,ok,sound', f.map(x => x.st).join());
ok('وبلا أصلٍ يبقى الحكم', PE.fair([{ st: 'word' }], null)[0].st === 'word');

console.log(`\n${bad ? '❌' : '✅'} ${n - bad} / ${n}`);
process.exit(bad ? 1 : 0);
