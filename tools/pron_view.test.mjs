// قياسُ حكم الكلمة (`verdict` في js/pron_engine.js) ورسمِ خطّ التنغيم (js/pitch_view.js) — b276
// ① الكلمةُ ثلاثةُ أحكام: سليمة · صوتٌ فيها يحتاج عملاً · غير واضحة، والكلمةُ خارج المعجم لا يُحكم عليها
// ② المدى يتّسع لصوتٍ واسع ولا يضيق عن ستّ نغمات · ③ القفزةُ تقطع الخطّ · ④ خطُّ الطالب يُنقل إلى زمن الأصل كلمةً كلمة
// node tools/pron_view.test.mjs
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const PE = await import(pathToFileURL(join(ROOT, 'js/pron_engine.js')));
const PV = await import(pathToFileURL(join(ROOT, 'js/pitch_view.js')));
const PI = await import(pathToFileURL(join(ROOT, 'js/audio_pitch.js')));

let bad = 0, n = 0;
const ok = (name, cond, extra = '') => { n++; if(!cond) bad++; console.log(cond ? '✅' : '❌', name, cond ? '' : extra); };

/* ① الحكم — أصواتٌ مصنوعة: gop لوغاريتمُ الدرجة الخامّ/١٠٠، وscore درجةُ طبقة التقييم، وheard ما سُمع */
const ph = (id, raw, score, heard = id, n = 5) => ({ id, heard, raw, score, gop: Math.log(raw / 100), a: 0, b: n });
const word = (w, phs) => ({ w, score: phs.length ? 90 : null, t0: 0, t1: 0.3, phones: phs });
{
  const j = { words: [
    word('pass', [ph('P', 95, 92), ph('AE', 90, 88), ph('S', 93, 90)]),
    word('salt', [ph('S', 90, 85), ph('AO', 40, 50), ph('L', 88, 84), ph('T', 92, 90)]),
    word('pass', [ph('K', 2, 30, 'K'), ph('AE', 3, 20, 'AH'), ph('S', 4, 25, 'T')].map((p, i) => ({ ...p, id: ['P', 'AE', 'S'][i] }))),
    word('qwzx', [])] };
  const v = PE.verdict(j);
  ok('النطقُ السليم أخضر', v[0].st === 'ok', v[0].st);
  ok('وصوتٌ ضعيفٌ في كلمةٍ سُمعت: أحمرُ أفتح', v[1].st === 'sound', v[1].st);
  ok('وكلمةٌ قيل غيرُها (cut بدل pass): أحمر', v[2].st === 'word', v[2].st);
  ok('والكلمةُ خارج المعجم لا يُحكم عليها', v[3].st === 'skip', v[3].st);
  ok('والزمنُ يبقى مع الحكم', v[0].t0 === 0 && v[0].t1 === 0.3);
  /* صوتٌ واحدٌ سُمع غيرَه في كلمةٍ من أربعة لا يكفي للأحمر: يحتاج ثلثيها */
  const one = PE.verdict({ words: [word('salt', [ph('S', 3, 30, 'Z'), ph('AO', 3, 40), ph('L', 3, 50), ph('T', 3, 60)])] });
  ok('وصوتٌ واحدٌ مسموعٌ غيرَه من أربعة: لا أحمر', one[0].st === 'sound', one[0].st);
}

/* خطٌّ مصنوع: نقطةٌ كلَّ ١٠ م.ث بنغماتٍ من دالّة — og و me بشكل `PI.contour` */
const curve = (ms, f) => {
  const points = [];
  for(let t = 0; t <= ms; t += PI.PITCH.hopMs) points.push({ t, st: f(t) });
  return { points, span: [0, ms], ms };
};

/* ② المدى */
{
  ok('صوتٌ رتيبٌ لا يُكبَّر: المدى ستّ', PV.rangeOf([curve(1000, () => 1)]) === 6);
  ok('وصوتٌ واسعٌ يتّسع له', PV.rangeOf([curve(1000, t => -8.2 + t / 1000 * 2)]) === 9, PV.rangeOf([curve(1000, t => -8.2 + t / 1000 * 2)]));
  ok('ولا يتجاوز عشراً', PV.rangeOf([curve(1000, () => -15)]) === 10);
}

/* ③ القفزة: نغمتان ثمّ قفزةٌ إلى ستّ ⇒ قطعتان */
{
  const c = curve(600, t => t < 300 ? -2 : 4);
  const one = PI.geometry(c, { w: 600, h: 150, pad: 10, padY: 18, range: 8 });
  const two = PI.geometry(c, { w: 600, h: 150, pad: 10, padY: 18, range: 8, jumpSt: 4 });
  const segs = d => (d.match(/M/g) || []).length;
  ok('بلا حدٍّ: خطٌّ واحدٌ بجرف', segs(one.d) === 1, one.d.slice(0, 60));
  ok('وبحدِّ أربع نغمات: خطّان', segs(two.d) === 2, two.d.slice(0, 60));
}

/* ④ النقل كلمةً كلمة: الطالبُ أبطأُ بالضعف، فكلمتُه الثانية تقع تحت الثانية في الأصل */
{
  const og = curve(1000, t => 0), me = curve(2000, t => t > 1000 && t < 1800 ? 3 : 0);
  const wO = [{ w: 'a', t0: 0.1, t1: 0.5 }, { w: 'b', t0: 0.5, t1: 0.9 }];
  const wM = [{ w: 'a', t0: 0.2, t1: 1.0 }, { w: 'b', t0: 1.0, t1: 1.8 }];
  const fr = PV.frame(og, me, { og: wO, me: wM });
  ok('النافذةُ من أوّل كلمةٍ إلى آخرها في الأصل', fr.og.span[0] === 100 && fr.og.span[1] === 900, fr.og.span);
  const hi = fr.me.points.filter(p => p.st === 3).map(p => p.t);
  ok('وارتفاعُ الطالب في كلمته الثانية يقع في الثانية من الأصل', Math.min(...hi) >= 500 && Math.max(...hi) <= 900, `${Math.min(...hi)}–${Math.max(...hi)}`);
  const d = PV.draw(fr, { W: 600 });
  ok('وتُكتب الكلمتان تحت الرسم بالترتيب', d.labels.map(l => l.w).join() === 'a,b' && d.labels[0].x < d.labels[1].x);
  ok('ولكلّ كلمةٍ قطعةٌ في قناع الخطّين (b278)', (d.curves.match(/<rect/g) || []).length === 2 && /mask="url\(#pcm\d+\)"/.test(d.curves));
  const r = PV.draw(fr, { W: 600, rtl: true });
  ok('وفي العربيّة يُقرأ من اليمين', r.labels[0].x > r.labels[1].x);
  const s = PV.draw(PV.frame(og, me, { og: [{ ...wO[0], s: 'A' }, wO[1]], me: wM }), { W: 600 });
  ok('والكلمةُ تُكتب كما في السطر', s.labels[0].w === 'A');
}

/* وبلا كلمات: الرسمُ على الزمن كما كان */
{
  const og = curve(1000, () => 0), me = curve(1200, () => 1);
  const fr = PV.frame(og, me, null);
  ok('بلا نموذج: لا كلماتٍ ولا أعمدة', !fr.words && !PV.draw(fr, { W: 600 }).labels.length);
}

console.log(`\n${n - bad}/${n}`);
process.exit(bad ? 1 : 0);
