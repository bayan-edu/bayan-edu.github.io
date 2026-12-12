// قياسُ js/melody_view.js (b284) — الجملةُ بحكمها ولحنُها تحتها: ما يُحسب قبل أن يُرسم
// ① القطع: العلاماتُ لأصحابها، والملتصقُ ملتصق، والعددُ بلا حكم · ② ارتفاعٌ لكلّ مقطع · ③ النقطةُ والحلقة · ④ نصيحةٌ واحدةٌ بترتيبها
// ⑤ والمنحنى لا يعلو فوق نقاطه ولا ينزل تحتها · ⑥ وبلا منحنًى أو بلا حكمٍ تبقى الجملةُ كاملة
// node tools/melody_view.test.mjs
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const M = await import(pathToFileURL(join(ROOT, 'js/melody_view.js')));
let bad = 0, n = 0;
const ok = (name, cond, extra = '') => { n++; if(!cond) bad++; console.log(cond ? '✅' : '❌', name, cond ? '' : extra); };
const eq = (name, a, b) => ok(name, JSON.stringify(a) === JSON.stringify(b), `${JSON.stringify(a)} ≠ ${JSON.stringify(b)}`);

/* ① */
const show = t => M.pieces(t).map(p => `${p.glue ? '+' : ''}${p.pre}[${p.t}]${p.post}${p.n < 0 ? '·' : p.n}`).join(' ');
eq('العلاماتُ قبل الكلمة وبعدها', show('Well, (yes) — you can!'), '[Well],0 ([yes]) —1 [you]2 [can]!3');
eq('والملتصقتان كلمتان بلا مسافة', show('A well-known place.'), '[A]0 [well]-1 +[known]2 [place].3');
eq('والعددُ قطعةٌ بلا كلمة', show('In 1972, it was saved.'), '[In]0 [1972,]· [it]1 [was]2 [saved].3');
eq('والمختصرُ كلمة', show("It's o’clock"), "[It's]0 [o’clock]1");
eq('وتنصيصٌ فُتح ولم يُغلق يسقط', show('"Where are you?'), '[Where]0 [are]1 [you]?2');
eq('والمتوازنُ يبقى', show('He said “no”.'), '[He]0 [said]1 “[no]”.2');
eq('ونصٌّ فارغ', M.pieces('  '), []);

/* ② جملةٌ مصنوعة: كلُّ حرف علّةٍ ١٠٠ مث بنغمته */
const D = { welcome: 'W EH1 L K AH0 M', to: 'T UW1', our: 'AW1 ER0', park: 'P AA1 R K', every: 'EH1 V R IY0' };
const entry = w => D[w] || null, VOW = /[012]$/;
function voice(list, end = 'fall'){                         // [[كلمة, [نغمة لكلّ حرف علّة]], …] ⇒ { ws, fs, c }
  let f = 0; const ws = [], points = [];
  for(const [w, st] of list){
    let v = 0; const ph = [];
    for(const p of D[w].split(' ')){
      const id = p.replace(/\d$/, '');
      if(VOW.test(p) && v < st.length){
        const a = f, b = f + 10, x = st[v++];
        ph.push({ ph: id, a, b });
        for(let i = 0; i < 10; i++) points.push({ t: (a + i) * 10, st: Array.isArray(x) ? x[0] + (x[1] - x[0]) * i / 9 : x });
        f = b;
      } else if(!VOW.test(p)){ ph.push({ ph: id, a: f, b: f + 5 }); f += 5; }
    }
    ws.push({ w, st: 'ok', ph, pr: D[w] });
  }
  return { ws, fs: .01, c: { points, span: [0, f * 10], end } };
}
const T = 'Welcome to our park.';
const og = voice([['welcome', [4, 0]], ['to', [-1]], ['our', [1, 1]], ['park', [[0, -5]]]]);
const me = voice([['welcome', [0, 4]], ['to', [-1]], ['our', [1, 1]], ['park', [[0, -5]]]]);
const good = ['ok', 'ok', 'ok', 'ok'].map(st => ({ st }));
const r = M.build({ text: T, heard: good, og, me, entry });
const flat = x => x.words.flatMap(w => w.syl);
eq('المقاطعُ بحروفها', r.words.map(w => w.syl.map(s => s.t).join('-')), ['Wel-come', 'to', 'our', 'park']);
eq('ولكلّ مقطعٍ ارتفاعُه — الأصل', flat(r).slice(0, 4).map(s => s.og[0]), [4, 0, -1, 1]);
eq('والطالب', flat(r).slice(0, 4).map(s => s.me[0]), [0, 4, -1, 1]);
ok('وآخرُ الجملة بدايةٌ ونهاية', flat(r).at(-1).og.length === 2 && flat(r).at(-1).og[1] < flat(r).at(-1).og[0], JSON.stringify(flat(r).at(-1).og));
ok('والعلاماتُ محفوظة', r.words.at(-1).post === '.');

/* ③ */
eq('النقطةُ فوق المقطع المنبور وكلمةِ المعنى، لا فوق كلمات الربط', r.words.map(w => w.syl.map(s => +s.on).join('')), ['10', '0', '0', '1']);
const sx = [{ w: 'Welcome', st: 'off', label: 'WEL-come', said: 'wel-COME' }, { w: 'to', st: null }, { w: 'our', st: null }, { w: 'park', st: null }];
const off = M.build({ text: T, heard: good, og, me, entry, stress: sx });
eq('والحلقةُ فوق ما ضغط عليه الطالب', off.words[0].syl.map(s => +s.you), [0, 1]);
eq('ولا حلقةَ بلا خطأ', flat(r).filter(s => s.you).length, 0);

/* ④ */
const W = (...st) => st.map((v, i) => ({ t: 'w' + i, v }));
const H = (w, e, s) => { const h = M.hintOf(w, e, s); return h && [h.k, h.w, h.s].filter(x => x != null).join(':'); };
const same = { og: 'fall', me: 'fall' };
eq('آخرُ الجملة أوّلاً', H(W('word', 'ok'), { og: 'rise', me: 'fall' }, sx), 'up:w1');
eq('ويهبط', H(W('ok', 'ok'), { og: 'fall', me: 'rise' }), 'down:w1');
eq('وأصلٌ مستوٍ لا نصيحةَ فيه', H(W('ok', 'ok'), { og: 'level', me: 'rise' }), 'clear');
eq('ثمّ الكلمةُ غيرُ الواضحة', H(W('sound', 'word'), same, sx), 'again:w1');
eq('ثمّ النبرُ بمقطعه', H(W('sound', 'ok'), same, sx), 'stress:Welcome:wel');
eq('ثمّ الصوت', H(W('ok', 'sound'), same), 'sound:w1');
eq('وإلّا ثناء', H(W('ok', 'ok'), same), 'good');
eq('وبلا أصلٍ ثناءٌ على الكلمات وحدها', H(W('ok', 'ok'), { og: null, me: 'fall' }), 'clear');
eq('ولا ثناءَ على ما لم يُفحص', H(W('skip', 'skip'), same), null);
eq('ونبرٌ بلا مقطعٍ معلوم لا يُنصح به («not .»)', H(W('ok', 'ok'), same, [{ w: 'enjoy', st: 'off', label: 'enjoy', said: null }]), 'good');

/* ⑤ */
const pts = [[0, 40], [30, 10], [50, 12], [90, 50], [140, 20]], d = M.mono(pts);
const num = d.match(/-?\d+(\.\d+)?/g).map(Number), ys = num.filter((_, i) => i % 2);
ok('المنحنى بين أدنى نقاطه وأعلاها', Math.min(...ys) >= 10 && Math.max(...ys) <= 50, `${Math.min(...ys)}…${Math.max(...ys)}`);
ok('ويمرّ بكلّ نقطة', pts.every(([x, y]) => d.includes(`${x} ${y}`)));
eq('ونقطةٌ واحدةٌ لا خطَّ لها', M.mono([[1, 2]]), '');

/* ⑥ */
const bare = M.build({ text: T });
ok('بلا حكمٍ ولا صوت: الجملةُ كاملةٌ بلا ألوانٍ ولا نصيحة', bare.words.length === 4 && bare.words.every(w => !w.v) && !bare.has.me && !bare.has.og && !bare.hint);
const solo = M.build({ text: T, heard: good, me, entry });
ok('وبلا أصل: خطُّ الطالب وحده', solo.has.me && !solo.has.og && solo.hint.k === 'clear');
const part = M.build({ text: T, heard: good.slice(1), me, entry });
ok('وأحكامٌ لا توافق الكلمات لا تُلصق بها', part.words.every(w => !w.v) && !part.hint);
const num72 = M.build({ text: 'In 1972 our park', heard: [{ st: 'ok' }, { st: 'ok' }, { st: 'word' }], entry });
eq('والعددُ لا يأخذ حكمَ جاره', num72.words.map(w => w.v), ['ok', 'none', 'ok', 'word']);
const mute = voice([['welcome', [4, 0]], ['to', []], ['our', [1, 1]], ['park', [[0, -5]]]]);
const gap = M.build({ text: T, heard: good, og: mute, me, entry });
ok('وكلمةٌ بلا نغمةٍ بين جارتيها', flat(gap)[2].og[0] === .5, JSON.stringify(flat(gap)[2].og));
const wild = M.build({ text: T, heard: good, me, entry, og: voice([['welcome', [30, 0]], ['to', [-1]], ['our', [1, 1]], ['park', [[0, -5]]]]) });
ok('وقفزةُ القياس تُردّ إلى حدّ', flat(wild)[0].og[0] === M.VIEW.cap);

/* ⑦ آخرُ الجملة من مقطعها الأخير وحده — ms نقاطُ المنحنى داخل الكلمة الأخيرة [زمن، نغمة] */
const tail = pts => M.endOf({ fs: .02, ws: [{ w: 'park', ph: [{ ph: 'P', a: 0, b: 2 }, { ph: 'AA', a: 2, b: 12 }, { ph: 'K', a: 12, b: 15 }] }, { w: 'every', ph: [{ ph: 'EH', a: 20, b: 26 }, { ph: 'V', a: 26, b: 28 }, { ph: 'IY', a: 28, b: 40 }] }], c: { span: 1, points: pts.map(([t, st]) => ({ t, st })) } });
const ramp = (a, b, from, to, n = 12) => Array.from({ length: n }, (_, i) => [from + (to - from) * i / (n - 1), a + (b - a) * i / (n - 1)]);
eq('هبوطٌ في المقطع الأخير', tail([...ramp(0, 0, 400, 520), ...ramp(1, -5, 560, 800)]), 'fall');
eq('وصعودٌ فيه', tail([...ramp(0, 0, 400, 520), ...ramp(-1, 5, 560, 800)]), 'rise');
eq('وهبوطٌ كلُّه في آخره لا يُقلب صعوداً', tail([...ramp(0, 0, 400, 520), ...ramp(2, 2, 560, 700, 8), ...ramp(0, -8, 710, 800, 5)]), 'fall');
eq('ومستوٍ نزل عمّا قبله هبوط', tail([...ramp(3, 3, 400, 520), ...ramp(-1, -1, 560, 800)]), 'fall');
eq('ومستوٍ كجاره مستوٍ', tail([...ramp(0, 0, 400, 520), ...ramp(.3, .3, 560, 800)]), 'level');
eq('ومقطعٌ أخيرٌ بلا نغمةٍ يُسكت عنه، وما قبله ليس الآخر', tail(ramp(-2, 6, 400, 520)), null);
eq('وبلا منحنًى لا حكم', M.endOf({ fs: .02, ws: [], c: null }), null);

/* ⑧ كلمةٌ غيرُ واضحة يُقال فيها ذلك وحده: لا حلقةَ نبرٍ فوقها */
const ringed = st => flat(M.build({ text: 'Welcome to our park.', heard: [{ st }, { st: 'ok' }, { st: 'ok' }, { st: 'ok' }], entry, stress: [{ st: 'off', said: 'wel-COME', label: 'WEL-come' }, {}, {}, {}] })).filter(x => x.you).length;
eq('حلقةٌ فوق الواضحة، ولا حلقةَ فوق غير الواضحة', [ringed('ok'), ringed('word')], [1, 0]);

console.log(`\n${bad ? '❌' : '✅'} ${n - bad} / ${n}`);
process.exit(bad ? 1 : 0);
