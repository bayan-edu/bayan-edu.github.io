// قياسُ tools/pron-lab/pron_score.js (مختبرُ النطق · نموذجٌ تجريبيّ لا يُنشر) بإطاراتٍ مصنوعةٍ معروفة النتيجة:
// ① النطقُ من المعجم بلا نبر، والكلمةُ الغائبة تُذكر · ② المحاذاةُ تجد حدودَ كلّ صوتٍ مهما طال الصمتُ أو قصر
// ③ الصوتُ المنطوقُ غيرَه ينخفض وحده، ويُعرف ما سُمع بدلاً منه · ④ CTC: الفراغُ اختياريّ إلا بين متماثلين · ⑤ نقلُ الخطّ كلمةً كلمة
// node tools/pron_score.test.mjs
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const P = await import(pathToFileURL(join(ROOT, 'tools/pron-lab/pron_score.js')));

let bad = 0, n = 0;
const ok = (name, cond, extra = '') => { n++; if(!cond) bad++; console.log(cond ? '✅' : '❌', name, cond ? '' : extra); };

/* مفرداتُ نموذجٍ مصنوع: [SIL] ثمّ الأصوات */
const VOC = ['[SIL]', ...P.ARPA, '<pad>'];
const ID = Object.fromEntries(VOC.map((p, i) => [p, i]));
const V = VOC.length;

/* إطاراتٌ من وصف: [['SIL', 20], ['P', 8, 0.9], …] — الاحتمالُ الأعلى للصوت المذكور والباقي يتقاسم ما بقي.
   والثالثُ اختياريّ: [صوت، عدد، احتمال، صوتٌ ثانٍ يأخذ ما بقي كلَّه] */
function frames(spec){
  const rows = [];
  for(const [ph, cnt, pr = 0.9, alt] of spec){
    for(let i = 0; i < cnt; i++){
      const r = new Float32Array(V).fill(alt ? 1e-4 : (1 - pr) / (V - 1));
      r[ID[ph === 'SIL' ? '[SIL]' : ph]] = pr;
      if(alt) r[ID[alt]] = 1 - pr;
      rows.push(r);
    }
  }
  const T = rows.length, logits = new Float32Array(T * V);
  rows.forEach((r, t) => r.forEach((p, v) => { logits[t * V + v] = Math.log(p); }));
  return { logits, T };
}

const DICT = { park: 'P AA1 R K', the: 'DH AH0', car: 'K AA1 R', very: 'V EH1 R IY0', book: 'B UH1 K', keeper: 'K IY1 P ER0' };
const MODEL = { vocab: ID, sil: '[SIL]' };

/* ① */
{
  const r = P.pronounce('Park the CAR, please!', DICT);
  ok('النطقُ من المعجم بلا نبر', r.words[0].ph.join(' ') === 'P AA R K' && r.words[2].ph.join(' ') === 'K AA R');
  ok('الكلمةُ الغائبةُ تُذكر ولا تُخمَّن', r.oov.join() === 'please' && r.words[3].ph.length === 0);
  ok('الفاصلةُ العليا داخل الكلمة باقية', P.tokens("It’s John's car").join('|') === "it's|john's|car");
}

/* ② نطقٌ سليم بصمتٍ في أوّله ووسطه وآخره */
{
  const { logits, T } = frames([['SIL', 15], ['P', 6], ['AA', 10], ['R', 5], ['K', 6], ['SIL', 30], ['K', 7], ['AA', 12], ['R', 8], ['SIL', 20]]);
  const j = P.judge(logits, T, V, 'park car', DICT, MODEL, 0.01);
  const p = j.phones;
  ok('المحاذاةُ تامّة', j.ok, JSON.stringify(j));
  ok('حدودُ الصوت الأوّل بعد الصمت', p[0].a === 15 && p[0].b === 21, `${p[0].a}-${p[0].b}`);
  ok('الكلمةُ الثانية تبدأ بعد الصمت الأوسط', Math.abs(j.words[1].t0 - 0.72) < 1e-9 && Math.abs(j.words[1].t1 - 0.99) < 1e-9, `${j.words[1].t0}-${j.words[1].t1}`);
  ok('النطقُ السليم درجاتُه عالية', p.every(x => x.score >= 95), p.map(x => x.score).join());
}

/* ③ P نُطقت B: ينخفض الصوتُ وحده، وما سُمع B — وهو أشهرُ ما يقع فيه المتعلّمُ العربيّ */
{
  const { logits, T } = frames([['SIL', 10], ['B', 6, 0.8, 'P'], ['AA', 10], ['R', 5], ['K', 6], ['SIL', 10]]);
  const j = P.judge(logits, T, V, 'park', DICT, MODEL, 0.01);
  const [p0, ...rest] = j.phones;
  ok('الصوتُ المبدَلُ ينخفض', p0.score < 40, p0.score);
  ok('وما سُمع بدلاً منه B', p0.heardPh === 'B', p0.heardPh);
  ok('والباقي لا يتأثّر', rest.every(x => x.score >= 95), rest.map(x => x.score).join());
  ok('والكلمةُ تحمل أضعفَ أصواتها', j.words[0].weak.length === 1 && j.words[0].weak[0].ph === 'P');
}

/* ③ب V نُطقت F (very ⇐ fery) */
{
  const { logits, T } = frames([['SIL', 5], ['F', 6, 0.7, 'V'], ['EH', 8], ['R', 5], ['IY', 9], ['SIL', 5]]);
  const j = P.judge(logits, T, V, 'very', DICT, MODEL, 0.01);
  ok('V ⇐ F تُكشف', j.phones[0].heardPh === 'F' && j.phones[0].score < 50, `${j.phones[0].heardPh} ${j.phones[0].score}`);
}

/* ③ج صوتٌ محذوف: الطالبُ لم ينطق R في park — يأخذ أقلَّ ما يمكن وتنخفض درجتُه */
{
  const { logits, T } = frames([['SIL', 10], ['P', 6], ['AA', 14], ['K', 6], ['SIL', 10]]);
  const j = P.judge(logits, T, V, 'park', DICT, { ...MODEL, minFrames: 2 }, 0.01);
  const r = j.phones[2];
  ok('المحذوفُ يُحاذى بإطارين لا أكثر', r.b - r.a === 2, `${r.a}-${r.b}`);
  ok('ودرجتُه منخفضة', r.score < 20, r.score);
}

/* ③د إطاراتٌ أقلُّ من الأصوات ⇒ لا محاذاة ولا حكمٌ مخترَع */
{
  const { logits, T } = frames([['P', 2]]);
  const j = P.judge(logits, T, V, 'park car', DICT, MODEL, 0.01);
  ok('التسجيلُ الأقصرُ من الجملة لا يُحكم عليه', !j.ok && j.phones.length === 0);
}

/* ④ CTC: الفراغُ يملأ ما بين الشوكات، وبين K K (bookkeeper) إلزاميّ */
{
  const C = { vocab: ID, blank: '<pad>' };
  const blank = n => ['<pad>', n];
  const { logits, T } = frames([blank(5), ['B', 1], blank(3), ['UH', 2], blank(2), ['K', 1], blank(3), ['K', 1], blank(2), ['IY', 2], blank(2), ['P', 1], blank(2), ['ER', 2], blank(6)]);
  const j = P.judge(logits, T, V, 'book keeper', DICT, C, 0.02);
  ok('CTC: المحاذاةُ تامّة', j.ok);
  const ks = j.phones.filter(p => p.ph === 'K');
  ok('CTC: الكافان منفصلتان على شوكتيهما', ks.length === 2 && ks[0].a === 13 && ks[1].a === 17, ks.map(k => `${k.a}-${k.b}`).join());
  ok('CTC: الدرجاتُ عالية', j.phones.every(p => p.score >= 95), j.phones.map(p => p.score).join());
}

/* ⑤ نقلُ الخطّ: الطالبُ أبطأ مرّتين في الكلمة الأولى */
{
  const mine = [{ t0: 0.2, t1: 1.0 }, { t0: 1.2, t1: 1.6 }];
  const ref = [{ t0: 0.1, t1: 0.5 }, { t0: 0.6, t1: 1.0 }];
  const out = P.warp([{ t: 200, st: 1 }, { t: 600, st: 2 }, { t: 1000, st: 3 }, { t: 1100, st: 0 }, { t: 1400, st: 4 }, { t: 1700, st: 5 }], mine, ref);
  ok('بدايةُ الكلمة على بدايتها', out[0].t === 100);
  ok('ووسطُها على وسطها', Math.abs(out[1].t - 300) < 1e-9, out[1].t);
  ok('والفجوةُ بين الكلمتين على فجوتهما', Math.abs(out[3].t - 550) < 1e-9, out[3].t);
  ok('والكلمةُ الثانية على زمنها', Math.abs(out[4].t - 800) < 1e-9, out[4].t);
  ok('وما بعد الأخيرة يمتدّ بزمنه', Math.abs(out[5].t - 1100) < 1e-9, out[5].t);
  ok('والقيمُ لا تتغيّر', out.map(p => p.st).join() === '1,2,3,0,4,5');
}

/* ⑥ طبقةُ التقييم: طبقةٌ مصنوعة تُخرج ٢ + احتمالَ الصوت المطلوب (لوغاريتمياً) ⇒ السليمُ قريبٌ من ٢، وP المنطوقةُ B تحت الحدّ */
{
  const { logits, T } = frames([['SIL', 10], ['B', 6, 0.8, 'P'], ['AA', 10], ['R', 5], ['K', 6], ['SIL', 10]]);
  const F = 2 * V + 8, W1 = Array.from({ length: F }, (_, j) => [j === V ? -1 : 0]);
  const scorer = { mu: new Array(F).fill(0), sd: new Array(F).fill(1), W1, b1: [0], W2: [-1], b2: 2, weakBelow: 1.5 };
  const j = P.judge(logits, T, V, 'park', DICT, { ...MODEL, scorer }, 0.01);
  ok('الخصائصُ ٢V+٨ لكلّ صوت', P.featuresOf(P.logSoftmax(logits, T, V), V, j.phones)[0].length === F);
  ok('الحكمُ يستعمل الطبقة', j.learned === true && j.phones.every(p => typeof p.pred === 'number'));
  ok('P المنطوقةُ B وحدها «راجِعها»', j.words[0].weak.map(p => p.ph).join() === 'P', j.words[0].weak.map(p => `${p.ph}:${p.score}`).join());
  ok('والسليمُ فوق ٩٠', j.phones.slice(1).every(p => p.score > 90), j.phones.map(p => p.score).join());
  const bad = P.judge(logits, T, V, 'park', DICT, { ...MODEL, scorer: { ...scorer, mu: [0] } }, 0.01);
  ok('طبقةٌ لا تطابق المفردات تُترك وتبقى الدرجةُ الخام', !bad.learned);
}

/* ⑦ كلمةٌ مستبدَلة: قال «the cut» والمطلوب «the park». طبقةٌ تحكم على كلّ صوتٍ بأنّه سليم (٢)
   ⇒ أصواتُ park التي سُمع غيرها تهبط إلى درجتها الخامّ، و the تبقى كما هي، والنطقُ الصحيح لا يتغيّر */
{
  const F = 2 * V + 8, always2 = { mu: new Array(F).fill(0), sd: new Array(F).fill(1), W1: Array.from({ length: F }, () => [0]), b1: [0], W2: [0], b2: 2, weakBelow: 1.5 };
  const say = ph => frames([['SIL', 20], ['DH', 8, 0.9], ['AH', 8, 0.9], ...ph, ['SIL', 20]]);
  const cut = say([['K', 8, 0.9], ['AH', 12, 0.9], ['T', 8, 0.9]]);
  const j = P.judge(cut.logits, cut.T, V, 'the park', DICT, { ...MODEL, minFrames: 3, scorer: always2 }, 0.01);
  ok('cut بدل park: الكلمةُ «راجِعها»', j.words[1].weak.length >= 2 && j.words[1].score < 60, `${j.words[1].score} ${j.words[1].weak.map(p => p.ph)}`);
  ok('و the لم تتأثّر', j.words[0].score === 100 && !j.words[0].weak.length, `${j.words[0].score}`);
  const good = say([['P', 8, 0.9], ['AA', 12, 0.9], ['R', 8, 0.9], ['K', 8, 0.9]]);
  const g = P.judge(good.logits, good.T, V, 'the park', DICT, { ...MODEL, minFrames: 3, scorer: always2 }, 0.01);
  ok('والنطقُ الصحيح لا يُعلَّم', g.phones.every(p => !p.replaced && p.score === 100), g.phones.map(p => p.score).join());
}

console.log(`\n${n - bad}/${n}`);
process.exit(bad ? 1 : 0);
