// قياسُ audio_parts.js (🆕 b274 · مختبر الصوتيّات) — السطرُ الطويلُ أجزاءً للتدرّب، لا جزءَ فوق نافذة الرسم.
// بإشاراتٍ مصنوعة معروفةِ النتيجة، وبكلامٍ مُحاكًى من نصّ السطر الأوّل في حوار الدرس العاشر (٢١٫٤ ثانية في الأصل):
// مقاطعُ مجهورةٌ بين كلماتها فُرَجٌ قصيرة، ووقفةٌ بعد الفاصلة وأطولُ منها بعد الجملة — كما يقرأ صوتُ الحوار.
//   node tools/audio_parts.test.mjs
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const A = await import(pathToFileURL(join(ROOT, 'js/audio_parts.js')));
const PI = await import(pathToFileURL(join(ROOT, 'js/audio_pitch.js')));

let bad = 0, n = 0;
const ok = (name, cond, extra = '') => { n++; if(!cond) bad++; console.log(cond ? '✅' : '❌', name, cond ? '' : extra); };
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const R = 8000;                                   // معدّلُ الفكّ في lines_practice.js (`PITCH_RATE`)

let seed = 7;
const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648 - 0.5;
/* قطعٌ [مجهور؟، م.ث] ⇒ عيّنات: المجهورُ نغمةٌ بتوافقيّات، والصمتُ ضجيجُ غرفةٍ خافت */
function signal(parts){
  const out = []; let ph = 0;
  for(const [v, ms] of parts){
    const m = Math.round(R * ms / 1000);
    for(let i = 0; i < m; i++){
      if(!v){ out.push(0.002 * rnd()); continue; }
      ph += 2 * Math.PI * 140 / R;
      const env = Math.min(1, i / 80, (m - i) / 80);
      out.push(env * 0.25 * (Math.sin(ph) + 0.5 * Math.sin(2 * ph) + 0.25 * Math.sin(3 * ph)));
    }
  }
  return Float32Array.from(out);
}
/* نصٌّ ⇒ كلامٌ مُحاكًى بإيقاع ~١٥ حرفاً في الثانية: كلُّ كلمةٍ مجهورة، وبين الكلمتين ٤٠ م.ث، وبعد الفاصلة ٢٨٠، وبعد الجملة ٥٢٠.
   ⇒ { data, cuts: مواضعُ أواخر الجمل بالمللي ثانية } */
function speak(text, cps = 15){
  const words = text.split(/\s+/).filter(Boolean), parts = [], ends = [];
  let t = 0;
  words.forEach((w, i) => {
    const ms = Math.max(120, w.replace(/[^\p{L}\p{N}]/gu, '').length / cps * 1000);
    parts.push([1, ms]); t += ms;
    if(i === words.length - 1) return;
    const gap = /[.!?]["”]?$/.test(w) && !/^(Dr|Mr|Mrs)\.$/.test(w) ? 520 : /[,;:—]$/.test(w) ? 280 : 40;
    if(gap === 520) ends.push(t + gap / 2);
    parts.push([0, gap]); t += gap;
  });
  return { data: signal(parts), ms: t, ends };
}

/* ⓪ الحدُّ حدُّ الرسم نفسُه */
ok('حدُّ الجزء = نافذةُ الرسم (PI.PITCH.tailMs)', A.PARTS.maxMs === PI.PITCH.tailMs);

/* ① الوقفات */
const s1 = signal([[0, 300], [1, 1000], [0, 400], [1, 800], [0, 60], [1, 700], [0, 300]]);
const p1 = A.pauses(s1, R);
ok('وقفةٌ واحدة: صمتُ الأوّل والآخر ليس وقفة، وفرجةُ ٦٠ م.ث أقصرُ من وقفة', p1.length === 1, JSON.stringify(p1));
ok('وموضعُها في وسطها (١٥٠٠ م.ث) وطولُها ٤٠٠', p1.length === 1 && Math.abs(p1[0].at - 1500) <= 20 && Math.abs(p1[0].len - 400) <= 40, JSON.stringify(p1));
ok('صمتٌ كلُّه ⇒ لا وقفات', A.pauses(signal([[0, 2000]]), R).length === 0);
ok('بلا صوت ⇒ لا وقفات', eq(A.pauses(new Float32Array(0), R), []) && eq(A.pauses(null, R), []));

/* ② التقسيم */
ok('سطرٌ لا يزيد على الحدّ جزءٌ واحد', eq(A.split(5800, [{ at: 2000, len: 500 }]), [[0, 5800]]));
const sp2 = A.split(11500, [{ at: 3000, len: 150 }, { at: 5800, len: 600 }, { at: 9000, len: 150 }]);
ok('١١٫٥ ثانية بوقفةٍ طويلةٍ في وسطها ⇒ جزءان عندها لا عند القصيرتين', eq(sp2, [[0, 5800], [5800, 11500]]), JSON.stringify(sp2));
const sp3 = A.split(15000, []);
ok('١٥ ثانية بلا وقفة ⇒ قطعٌ مكرهٌ بالتساوي، ولا جزءَ فوق الحدّ', sp3.length === 3 && sp3.every(([a, b]) => b - a <= 6000), JSON.stringify(sp3));
const sp4 = A.split(9000, [{ at: 600, len: 800 }, { at: 4500, len: 200 }]);
ok('ولا يُقطع عند وقفةٍ تترك جزءاً من كلمةٍ أو كلمتين (٦٠٠ م.ث)', eq(sp4, [[0, 4500], [4500, 9000]]), JSON.stringify(sp4));
ok('الأجزاءُ متّصلة تغطّي السطر', [sp2, sp3, sp4].every(s => s[0][0] === 0 && s.every((p, i) => i === 0 || p[0] === s[i - 1][1])));

/* ③ النصّ على الأجزاء */
const L1 = 'Welcome to our programme. Today, we are honoured to have with us Dr. Mona Hassan, an archaeologist who recently led a team to restore parts of the historic Philae complex. Welcome, Dr. Mona. Your work on Philae has drawn great interest. Can you tell us why preserving our heritage is so important?';
const tp = A.textPauses(L1, 21360);
ok('«Dr.» ليست آخرَ جملة', !tp.some(p => p.len === 400 && Math.abs(p.at - L1.indexOf('Mona Hassan') / L1.length * 21360) < 50), JSON.stringify(tp));
ok('وفي السطر أربعةُ أواخرِ جمل', tp.filter(p => p.len === 400).length === 4, JSON.stringify(tp));
const tx = A.textParts('One two three. Four five six.', [[0, 3000], [3000, 6000]]);
ok('قطعٌ في وسط النصّ يُلصق بآخر الجملة', eq(tx, ['One two three.', 'Four five six.']), JSON.stringify(tx));
const tx2 = A.textParts('alpha beta gamma delta epsilon zeta', [[0, 2000], [2000, 4000], [4000, 6000]]);
ok('وبلا علامات ⇒ بين كلمتين، ولا جزءَ فارغ', tx2.length === 3 && tx2.every(Boolean) && tx2.join(' ') === 'alpha beta gamma delta epsilon zeta', JSON.stringify(tx2));
ok('جزءٌ واحد ⇒ النصُّ كلُّه', eq(A.textParts(' a b ', [[0, 100]]), ['a b']));
const v = A.voicedFrom([{ at: 1000, len: 400 }]);
ok('الكلامُ المجهور يطرح الوقفة', v(500) === 500 && v(1000) === 800 && v(2000) === 1600);

/* ④ السطرُ الأوّل من حوار الدرس العاشر، مُحاكًى */
const sp = speak(L1.replace(/^"|"$/g, ''));
const span = { start: 0, end: Math.round(sp.ms) };
const pl = A.plan(span, { data: sp.data, rate: R }, L1);
console.log(`   السطرُ المحاكى ${(sp.ms / 1000).toFixed(1)} ث ⇒ ${pl.length} أجزاء:`);
pl.forEach((p, j) => console.log(`   ${j + 1}. ${((p.end - p.start) / 1000).toFixed(1)} ث · ${p.text}`));
ok('السطرُ المحاكى أطولُ من الحدّ', sp.ms > 6000);
ok('ولا جزءَ فوق ستّ ثوانٍ', pl.every(p => p.end - p.start <= 6000));
ok('ولا جزءَ دون ثانيةٍ ومئتين', pl.every(p => p.end - p.start >= 1200));
ok('وكلُّ قطعٍ في وقفة آخرِ جملة أو فاصلة (لا بين كلمتين)', pl.slice(1).every(p => A.pauses(sp.data, R).some(q => Math.abs(q.at - p.start) <= 30 && q.len >= 200)),
  JSON.stringify(pl.map(p => p.start)));
ok('وكلُّ جزءٍ يبدأ بكلمةٍ وينتهي بآخر كلمة', pl.every(p => p.text && !/^\s|\s$/.test(p.text)) && pl.map(p => p.text).join(' ') === L1.trim());
ok('وأكثرُ القطع عند أواخر الجمل', pl.slice(1).filter(p => sp.ends.some(e => Math.abs(e - p.start) <= 30)).length >= Math.ceil((pl.length - 1) / 2),
  JSON.stringify({ cuts: pl.slice(1).map(p => p.start), ends: sp.ends.map(Math.round) }));
ok('وكلُّ نصِّ جزءٍ يطابق زمنه: آخرُه علامةُ وقف', pl.every(p => /[.,?!]["”]?$/.test(p.text)), JSON.stringify(pl.map(p => p.text)));

/* ⑤ بلا أصلٍ مقروء */
const pt = A.plan(span, null, L1);
ok('بلا أصل وبالنصّ ⇒ أجزاءٌ عند علامات النصّ، لا فوق الحدّ', pt.length >= 4 && pt.every(p => p.end - p.start <= 6000), JSON.stringify(pt));
const pn = A.plan({ start: 1000, end: 21000 }, null, null);
ok('بلا أصل ولا نصّ ⇒ قطعٌ متساوٍ، والزمنُ في الملفّ', pn.length === 4 && pn[0].start === 1000 && pn[3].end === 21000 && pn.every(p => p.text === null), JSON.stringify(pn));
ok('سطرٌ قصير أو بلا آخر ⇒ لا أجزاء', A.plan({ start: 0, end: 5000 }) === null && A.plan({ start: 0, end: null }) === null && A.plan(null) === null);

/* ⑥ السرعة: ملفٌّ من دقيقة بثمانية آلاف عيّنة */
const big = speak((L1 + ' ').repeat(3));
const t0 = performance.now();
A.pauses(big.data, R);
const dt = performance.now() - t0;
ok(`وقفاتُ ${(big.ms / 1000).toFixed(0)} ثانية في ${dt.toFixed(1)} م.ث (أقلّ من ٥٠)`, dt < 50);

console.log(`\n${n - bad}/${n}`);
process.exit(bad ? 1 : 0);
