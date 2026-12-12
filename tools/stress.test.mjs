import { digits, syllables, label, cues, misplaced, judgeWords, groups, marks } from '../js/stress.js';
let pass = 0, fail = 0;
const eq = (a, b, m) => { const ok = JSON.stringify(a) === JSON.stringify(b); ok ? pass++ : (fail++, console.log('✗', m, JSON.stringify(a), '≠', JSON.stringify(b))); };
eq(digits('R IH0 P AO1 R T'), [0, 1], 'digits');
eq(syllables('report', 2), ['re', 'port'], 'report');
eq(syllables('computer', 3), ['com', 'pu', 'ter'], 'computer');
eq(syllables('father', 2), ['fa', 'ther'], 'father');
eq(syllables('make', 1), ['make'], 'make');
eq(syllables('table', 2), ['ta', 'ble'], 'table');
eq(syllables('little', 2), ['lit', 'tle'], 'little');
eq(syllables('happy', 2), ['hap', 'py'], 'happy');
eq(syllables('xyz', 3), null, 'mismatch');
// 🆕 b284 · ما كان لا يُقسم («Say enjoy, not .») وما كان يُقسم خطأً («SCIEN-ce» · «crea-TE»)
for(const [w, n, x] of [['enjoy', 2, 'en-joy'], ['today', 2, 'to-day'], ['Monday', 2, 'Mon-day'], ['idea', 3, 'i-de-a'], ['science', 2, 'sci-ence'],
  ['create', 2, 'cre-ate'], ['society', 4, 'so-ci-e-ty'], ['going', 2, 'go-ing'], ['museum', 3, 'mu-se-um'], ['experience', 4, 'ex-pe-ri-ence'],
  ['language', 2, 'lan-guage'], ['country', 2, 'coun-try'], ['government', 3, 'go-vern-ment'], ['birthday', 2, 'birth-day'], ['nation', 2, 'na-tion'],
  ['wanted', 2, 'wan-ted'], ['question', 2, 'ques-tion'], ['programme', 2, 'prog-ramme'], ['player', 2, 'pla-yer']]) eq(syllables(w, n)?.join('-'), x, w);
eq(label('report', [0, 1]), 're-PORT', 'label report');
eq(label('Send', [1]), 'SEND', 'label send');
eq(label('the', [0]), 'the', 'label the');
eq(label('Could', [1]), 'Could', 'label could');
eq(label('happy', [1, 0]), 'HAP-py', 'label happy');
eq(label('zzq', []), 'zzq', 'oov');
// cues: second vowel longer, louder, higher
const vs = [{ a: 0, b: .06 }, { a: .2, b: .38 }];
const en = (a) => a < .1 ? -30 : -18, pi = (a) => a < .1 ? 0 : 3;
const cu = cues(vs, en, pi);
eq(cu.map(c => c.slice(1)), [[-30, 0], [-18, 3]], 'cues');
eq(cu[1][0] > cu[0][0], true, 'longer');
// 🆕 b284 · أدلّةٌ بوزنٍ واحد منسوبةٌ إلى الأصل
const A = [[-2, -20, 2], [-2.6, -24, -1]], B = [[-2.6, -24, -1], [-2, -20, 2]];     // A نبرُه أوّلُه · B ثانيه
eq(misplaced(0, A, A), -1, 'in place');
eq(misplaced(0, A, B), 1, 'moved');
eq(misplaced(1, B, A), 0, 'moved back');
eq(misplaced(0, A, [[-2, -20, 0], [-2, -19.5, .3]]), -1, 'level: no ring');
eq(misplaced(0, A, [[-2, -20, 0], [-2.2, -14, 0]]), -1, 'louder alone is not enough');
eq(misplaced(0, A, [[-2.8, -20, 0], [-1.9, -19, null]]), 1, 'whispered vowel: length decides');
eq(misplaced(0, [[-2, -20, 0], [-1.5, -20, -2]], [[-2, -20, 0], [-1.5, -20, -2]]), -1, 'long by nature, as in the original');
eq(misplaced(1, [[-2, 0, 0], [-1.6, 0, 1], [-2.4, 0, -1]], [[-2.9, 0, 0], [-2.6, 0, 0], [-1.6, 0, 1]]), 2, 'three syllables: the strongest');
eq(misplaced(-1, A, B), -1, 'no stress');
eq(misplaced(0, null, B), -1, 'no original');
// judgeWords
const dict = w => ({ report: 'R IH0 P AO1 R T', the: 'DH AH0' })[w];
const me = { frameSec: .02, ws: [{ w: 'the', ph: [{ ph: 'DH', a: 0, b: 2 }, { ph: 'AH', a: 2, b: 4 }] },
  { w: 'report', ph: [{ ph: 'R', a: 5, b: 6 }, { ph: 'IH', a: 6, b: 14 }, { ph: 'P', a: 14, b: 16 }, { ph: 'AO', a: 16, b: 18 }, { ph: 'R', a: 18, b: 19 }] }],
  energy: (a) => a < .3 ? -15 : -30, pitch: (a) => a < .3 ? 4 : 0 };
const og = { ...me, ws: [me.ws[0], { w: 'report', ph: [{ ph: 'IH', a: 6, b: 8 }, { ph: 'AO', a: 16, b: 26 }] }], energy: (a) => a < .3 ? -30 : -15, pitch: (a) => a < .3 ? 0 : 4 };
const r = judgeWords('the report', dict, me, og);
eq(r.map(x => x.label), ['the', 're-PORT'], 'labels');
eq(r[1].st, 'off', 'verdict off');
eq(r[1].said, 'RE-port', 'said');
eq(r[0].st, null, 'func word no verdict');
// 🆕 b284 · كلمةٌ لا تُقسم: النبرُ في غير موضعه، و`said` null — فلا تُكتب نصيحةٌ ناقصة
{
  const R = { something: 'S AH1 M TH IH0 NG' }, dd = w => R[w];
  const mk = (e0, e1) => ({ frameSec: .02, ws: [{ w: 'something', ph: [{ ph: 'AH', a: 0, b: 5 }, { ph: 'IH', a: 10, b: 15 }] }], energy: a => a < .1 ? e0 : e1, pitch: a => a < .1 ? e0 : e1 });
  const x = judgeWords('something', dd, mk(0, 9), mk(9, 0))[0];
  eq([x.st, x.said], ['off', null], 'unsplittable: off without text');
}
// والموضعُ ممّا قاله الأصل: «record» الاسمُ نبرُه أوّلُه ولو حمل المعجمُ الفعلَ وحده
{
  const V2 = [{ ph: 'EH', a: 0, b: 8 }, { ph: 'ER', a: 12, b: 16 }], one = a => a < .1 ? 9 : 0;
  const x = judgeWords('record', () => 'R AH0 K AO1 R D', { frameSec: .02, ws: [{ w: 'record', ph: V2 }], energy: one, pitch: one },
    { frameSec: .02, ws: [{ w: 'record', pr: 'R EH1 K ER0 D', ph: V2 }], energy: one, pitch: one })[0];
  eq([x.label, x.st], ['RE-cord', 'ok'], 'stress from the original');
}
const D = w => ({ could: 'K UH1 D', you: 'Y UW1', send: 'S EH1 N D', the: 'DH AH0', report: 'R IH0 P AO1 R T' })[w];
const g = groups([{ w: 'could', s: 'Could', t0: 0, t1: .2 }, { w: 'you', t0: .2, t1: .3 }, { w: 'send', t0: .3, t1: .6 },
  { w: 'the', t0: .6, t1: .7 }, { w: 'report', t0: .7, t1: 1.2 }], D);
eq(g.map(x => x.label), ['Could you', 'SEND', 'the', 're-PORT'], 'groups like the owner’s picture');
eq([g[0].t0, g[0].t1], [0, .3], 'group span');
eq(marks('report', [0, 1]), [{ s: 're', on: false }, { s: 'port', on: true }], 'marks');
eq(marks('the', [0]), null, 'marks func');
console.log(`${pass}/${pass + fail}`); process.exit(fail ? 1 : 0);
