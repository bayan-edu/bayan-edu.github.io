// قياسُ sentence_units.js (🆕 b278) — جملُ المقطع للتدرّب: الحدودُ من النصّ والزمنُ من وقفات الأصل.
//   node tools/sentence_units.test.mjs
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const U = await import(pathToFileURL(join(ROOT, 'js/sentence_units.js')));
const PI = await import(pathToFileURL(join(ROOT, 'js/audio_pitch.js')));

let bad = 0, n = 0;
const ok = (name, cond, extra = '') => { n++; if(!cond) bad++; console.log(cond ? '✅' : '❌', name, cond ? '' : extra); };
const R = 8000;
let seed = 11;
const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648 - 0.5;
function signal(parts){
  const out = []; let ph = 0;
  for(const [v, ms] of parts){
    const m = Math.round(R * ms / 1000);
    for(let i = 0; i < m; i++){
      if(!v){ out.push(0.002 * rnd()); continue; }
      ph += 2 * Math.PI * 140 / R;
      const env = Math.min(1, i / 80, (m - i) / 80);
      out.push(env * 0.25 * (Math.sin(ph) + 0.5 * Math.sin(2 * ph)));
    }
  }
  return Float32Array.from(out);
}
/* نصٌّ ⇒ كلامٌ مُحاكًى · gap(w, i) فرجةُ ما بعد الكلمة ⇒ { pcm, ms, at: موضعُ وسط كلّ فرجةٍ بعد كلمة } */
function speak(text, gap, cps = 15){
  const ws = text.split(/\s+/).filter(Boolean), parts = [], at = [];
  let t = 0;
  ws.forEach((w, i) => {
    const ms = Math.max(120, w.replace(/[^\p{L}\p{N}]/gu, '').length / cps * 1000);
    parts.push([1, ms]); t += ms;
    if(i === ws.length - 1) return;
    const g = gap(w, i);
    at.push(t + g / 2);
    parts.push([0, g]); t += g;
  });
  return { pcm: { data: signal(parts), rate: R }, ms: t, at, ws };
}
const natural = w => /[.!?]$/.test(w) && !/^(Dr|Mr)\.$/.test(w) ? 520 : /[,]$/.test(w) ? 280 : 40;

ok('حدُّ الوحدة = نافذةُ الرسم', U.UNITS.maxMs === PI.PITCH.tailMs);

/* ① الحدود */
const c = U.cutsOf('Hi Dr. Mona, how are you? Fine.');
ok('«Dr.» ليست آخرَ جملة', c.find(x => x.pos === 7)?.kind === 'word', JSON.stringify(c));
ok('الفاصلةُ فاصلة، والسؤالُ آخرُ جملة', c.find(x => x.pos === 13)?.kind === 'clause' && c.find(x => x.pos === 26)?.kind === 'end', JSON.stringify(c));
ok('وعلامةُ الاستفهام العربيّة آخرُ جملة', U.cutsOf('كيف حالك؟ بخير.')[1]?.kind === 'end');

/* ② الحالةُ التي شكاها المالك: القارئ يقف وسط الجملة أطولَ من وقفته بين الجملتين */
const T2 = 'Could you send me the full report by Friday morning please? I need it for the meeting with the board next week.';
const s2 = speak(T2, (w, i) => w === 'report' ? 700 : /\?$/.test(w) ? 250 : 40);
const u2 = U.lineUnits({ start: 1000, end: 1000 + s2.ms }, T2, null, {});
const u2p = U.lineUnits({ start: 0, end: s2.ms }, T2, s2.pcm);
ok('الجملتان وحدتان بنصّهما كاملاً — لا قطعَ عند وقفة «report» الطويلة', u2p.length === 2 && /please\?$/.test(u2p[0].text) && /^I need/.test(u2p[1].text), JSON.stringify(u2p.map(x => x.text)));
const qi = s2.ws.findIndex(w => /\?$/.test(w));
ok('والقطعُ في صمت ما بعد «please?» (±٨٠ م.ث)', Math.abs(u2p[0].end - s2.at[qi]) <= 80, `${u2p[0].end} vs ${s2.at[qi]}`);
ok('والوحداتُ متّصلةٌ تغطّي السطر', u2p[0].start === 0 && u2p[1].start === u2p[0].end && u2p[1].end === s2.ms);
ok('وبلا أصلٍ مقروء ⇒ الجملتان أيضاً (وقفاتٌ مقدّرةٌ من النصّ)', u2.length === 2 && u2[0].start === 1000 && /please\?$/.test(u2[0].text), JSON.stringify(u2));

/* ③ جملةٌ طويلة ⇒ عند فاصلتها لا في وسط عبارة */
const T3 = 'Today, we are honoured to have with us Dr. Mona Hassan, an archaeologist who recently led a team to restore parts of the historic Philae complex.';
const s3 = speak(T3, natural);
const u3 = U.lineUnits({ start: 0, end: s3.ms }, T3, s3.pcm);
ok('الجملةُ الطويلة (' + (s3.ms / 1000).toFixed(1) + ' ث) تُقسم عند فواصلها', u3.length >= 2 && u3.slice(0, -1).every(x => /,$/.test(x.text)), JSON.stringify(u3.map(x => x.text)));
ok('ولا تبدأ وحدةٌ بـ«Dr.» مقطوعة عن اسمها', !u3.some(x => /^Mona/.test(x.text) || /Dr\.$/.test(x.text)));

/* ④ القصيرُ يُضمّ */
const T4 = 'Yes. I can do that for you tomorrow morning at nine.';
const s4 = speak(T4, natural);
const u4 = U.lineUnits({ start: 0, end: s4.ms }, T4, s4.pcm);
ok('«Yes.» وحدها لا تكون وحدة: تُضمّ إلى ما بعدها', u4.length === 1 && u4[0].text === T4, JSON.stringify(u4.map(x => x.text)));

/* ⑤ الحوارُ العاشر كاملاً */
const L1 = 'Welcome to our programme. Today, we are honoured to have with us Dr. Mona Hassan, an archaeologist who recently led a team to restore parts of the historic Philae complex. Welcome, Dr. Mona. Your work on Philae has drawn great interest. Can you tell us why preserving our heritage is so important?';
const s5 = speak(L1, natural);
const u5 = U.lineUnits({ start: 0, end: s5.ms }, L1, s5.pcm);
ok('كلُّ وحدةٍ تنتهي بآخر جملةٍ أو فاصلة', u5.every(x => /[.?,]$/.test(x.text)), JSON.stringify(u5.map(x => x.text)));
ok('والنصُّ كلُّه محفوظٌ بترتيبه', u5.map(x => x.text).join(' ') === L1);
ok('ولا وحدةَ فوق الحدّ إلا جملةٌ بلا فاصلة', u5.every(x => x.end - x.start <= 6000 || !/,/.test(x.text.slice(0, -1))), JSON.stringify(u5.map(x => [x.text, x.end - x.start])));

/* ⑥ بلا نصّ ⇒ الوقفات */
const u6 = U.lineUnits({ start: 0, end: s5.ms }, null, s5.pcm);
ok('بلا نصّ ⇒ أجزاءٌ من الوقفات ولا نصَّ فيها', u6.length >= 4 && u6.every(x => x.text == null && x.end - x.start <= 6000), JSON.stringify(u6));
ok('وسطرٌ قصيرٌ بلا نصّ ⇒ وحدةٌ واحدة', U.lineUnits({ start: 0, end: 3000 }, null).length === 1);

/* ⑦ plan */
const lines = [{ start: 0, end: s2.ms, text: T2 }, { start: s2.ms, end: s2.ms + 2500, text: 'Sure, no problem.' }, { start: null, text: 'x' }];
const pl = U.plan(lines, k => ({ start: lines[k].start, end: lines[k].end }), null);
ok('plan: السطرُ ذو الجملتين وحده في الخريطة', pl.size === 1 && pl.get(0)?.length === 2, JSON.stringify([...pl]));

console.log(`\n${n - bad}/${n}`);
process.exit(bad ? 1 : 0);
