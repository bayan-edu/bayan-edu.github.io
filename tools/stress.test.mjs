import { digits, syllables, label, prominence, compare, judgeWords, groups, marks } from '../js/stress.js';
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
eq(label('report', [0, 1]), 're-PORT', 'label report');
eq(label('Send', [1]), 'SEND', 'label send');
eq(label('the', [0]), 'the', 'label the');
eq(label('Could', [1]), 'Could', 'label could');
eq(label('happy', [1, 0]), 'HAP-py', 'label happy');
eq(label('zzq', []), 'zzq', 'oov');
// prominence: second vowel longer, louder, higher
const vs = [{ a: 0, b: .06 }, { a: .2, b: .38 }];
const en = (a) => a < .1 ? -30 : -18, pi = (a) => a < .1 ? 0 : 3;
const p = prominence(vs, en, pi);
eq(p.at, 1, 'prominence at');
eq(p.margin > 1, true, 'margin');
eq(compare(1, { at: 1 }, { at: 1, margin: 2 }), 'ok', 'ok');
eq(compare(1, { at: 1 }, { at: 0, margin: 2 }), 'off', 'off');
eq(compare(1, { at: 0 }, { at: 0, margin: 2 }), null, 'og disagrees ⇒ no verdict');
eq(compare(1, { at: 1 }, { at: 0, margin: .1 }), null, 'small margin');
eq(compare(-1, null, { at: 0, margin: 2 }), null, 'no stress');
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
const D = w => ({ could: 'K UH1 D', you: 'Y UW1', send: 'S EH1 N D', the: 'DH AH0', report: 'R IH0 P AO1 R T' })[w];
const g = groups([{ w: 'could', s: 'Could', t0: 0, t1: .2 }, { w: 'you', t0: .2, t1: .3 }, { w: 'send', t0: .3, t1: .6 },
  { w: 'the', t0: .6, t1: .7 }, { w: 'report', t0: .7, t1: 1.2 }], D);
eq(g.map(x => x.label), ['Could you', 'SEND', 'the', 're-PORT'], 'groups like the owner’s picture');
eq([g[0].t0, g[0].t1], [0, .3], 'group span');
eq(marks('report', [0, 1]), [{ s: 're', on: false }, { s: 'port', on: true }], 'marks');
eq(marks('the', [0]), null, 'marks func');
console.log(`${pass}/${pass + fail}`); process.exit(fail ? 1 : 0);
