import { tokens, coreWords, syl, estimate, refine, at, stressHTML, perToken } from '../js/word_track.js';
let pass = 0, fail = 0;
const eq = (a, b, m) => { const ok = JSON.stringify(a) === JSON.stringify(b); ok ? pass++ : (fail++, console.log('✗', m, JSON.stringify(a), '≠', JSON.stringify(b))); };
const D = { welcome: 'W EH1 L K AH0 M', to: 'T UW1', our: 'AW1 ER0', programme: 'P R OW1 G R AE2 M', report: 'R IH0 P AO1 R T', the: 'DH AH0' };
const entry = w => D[String(w).toLowerCase()] || null;
eq(tokens('  Welcome to  our programme. '), ['Welcome', 'to', 'our', 'programme.'], 'tokens');
eq(coreWords('well-known'), ['well', 'known'], 'core split');
eq(coreWords("don't"), ["don't"], 'core apostrophe');
eq(coreWords('—'), [], 'core dash');
eq(syl('welcome', entry), 2, 'syl dict');
eq(syl('beautiful', null), 3, 'syl guess');
eq(syl('make', null), 1, 'syl silent e');
const t = tokens('Welcome to our programme.');
const e = estimate(t, 1000, 3000, entry);
eq(e.length, 4, 'est n');
eq(e[0].a > 1000 && e[3].b <= 3000, true, 'est bounds');
eq(e.every((x, i) => i === 0 || x.a >= e[i - 1].b - 1e-9), true, 'est monotone');
eq(e[3].b - e[3].a > e[1].b - e[1].a, true, 'programme longer than to');
eq(estimate([], 0, 1000), [], 'est empty');
eq(estimate(['a'], 1000, 1000), [null], 'est zero span');
// pause after comma moves the next word later
const c1 = estimate(['one,', 'two'], 0, 1000), c2 = estimate(['one', 'two'], 0, 1000);
eq(c1[1].a > c2[1].a, true, 'comma pause');
// refine
const og = [{ t0: .1, t1: .5 }, { t0: .5, t1: .6 }, { t0: .6, t1: .8 }, { t0: .8, t1: 1.4 }];
const r = refine(t, e, og, 1000);
eq(r[0], { a: 1100, b: 1500 }, 'refine first');
eq(r[3], { a: 1800, b: 2400 }, 'refine last');
eq(refine(t, e, og.slice(1), 1000), e, 'refine count mismatch');
eq(refine(['well-known', 'fact'], [{a:0,b:1},{a:1,b:2}], [{t0:0,t1:.1},{t0:.1,t1:.3},{t0:.3,t1:.5}], 0)[0], { a: 0, b: 300 }, 'refine multiword token');
// at
eq(at(r, 1300), 0, 'at first');
eq(at(r, 2000), 3, 'at last');
eq(at(r, 5000), -1, 'at outside');
// stress
eq(stressHTML('Welcome', entry), '<b class="al-st">Wel</b>come', 'stress welcome');
eq(stressHTML('report,', entry), 're<b class="al-st">port</b>,', 'stress punct');
eq(stressHTML('to', entry), 'to', 'mono no mark');
eq(stressHTML('the', entry), 'the', 'function no mark');
eq(stressHTML('zzq', entry), 'zzq', 'oov');
eq(stressHTML('<x>', entry), '&lt;x&gt;', 'escape');
eq(stressHTML('Welcome', null), 'Welcome', 'no dict');
// perToken
eq(perToken(['well-known', 'fact'], [{ st: 'ok' }, { st: 'word' }, { st: 'sound' }]).map(x => x.st), ['word', 'sound'], 'worst per token');
eq(perToken(['a', 'b'], [{ st: 'ok' }]), null, 'perToken mismatch');
console.log(`${pass}/${pass + fail}`);
if(fail) process.exit(1);
