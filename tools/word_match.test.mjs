// قياسُ word_match.js (b273 · مطابقةُ الكلمات في «التدرّب بصوتك») ومعه speech_engine.js.
// ① المقارنةُ هي مقارنةُ القراءة الجهريّة بحرفها (reading-analyze/core.js) — فلا تفترق نسختان بصمت.
// ② حكمُ السطر كلمةً كلمة: الترتيب · المختصرات · الأعداد · التساوي بين الحذف والإبدال.
// ③ وعدُ الخصوصيّة: لا رفعَ ولا تخزينَ في الوحدتين.
// node tools/word_match.test.mjs
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const W = await import(pathToFileURL(join(ROOT, 'js/word_match.js')));

let bad = 0, n = 0;
const ok = (name, cond, extra = '') => { n++; if(!cond) bad++; console.log(cond ? '✅' : '❌', name, cond ? '' : extra); };
const show = r => r.words.map(w => w.st === 'ok' ? w.w : w.st === 'sub' ? `[${w.w}→${w.heard}]` : w.st === 'del' ? `-${w.w}-` : `(${w.w})`).join(' ');

/* ① النسختان واحدة: من `const AR_DIAC` إلى آخر `align` */
const cut = s => { s = s.replace(/\r\n/g, '\n'); const a = s.indexOf('const AR_DIAC'), b = s.indexOf('/** خلاصةُ المقارنة'); return a < 0 || b < 0 ? null : s.slice(a, b).trimEnd(); };
const core = cut(readFileSync(join(ROOT, 'supabase/functions/reading-analyze/core.js'), 'utf8'));
const mine = readFileSync(join(ROOT, 'js/word_match.js'), 'utf8').replace(/\r\n/g, '\n');
ok('المقارنةُ منقولةٌ حرفاً من core.js', !!core && mine.includes(core), 'غيّرتَ align في أحد الموضعين؟ انقلها إلى الآخر');

/* ② حكمُ السطر */
const t = (name, ref, heard, want, cnt) => { const r = W.matchLine(ref, heard); ok(name, show(r) === want && (!cnt || `${r.heardN}/${r.n}` === cnt), `${show(r)} · ${r.heardN}/${r.n}`); };
t('كلُّه مسموع', 'Good morning, Sara.', 'good morning sara', 'Good morning, Sara.', '3/3');
t('الإبدالُ يقع على أقرب الكلمتين حروفاً', "Could you pass the salt, please?", 'could you pass the sold',
  'Could you pass the [salt,→sold] -please?-', '4/6');
t('المختصرُ والعددُ بصيغتين يُعدّان واحداً', "It's 2 o'clock.", 'it is two oclock', "It's 2 o'clock.", '3/3');
t('والمختصرُ في المسموع كذلك', 'I am not ready.', "I'm not ready", 'I am not ready.', '4/4');
t('كلمةُ القاعدة تُرى: designed ⇐ design', 'I have designed a new poster.', 'I have design a new poster',
  'I have [designed→design] a new poster.', '5/6');
t('الترتيبُ يُحسب: الجملةُ المقلوبة لا تنال كلَّ شيء', 'Where are you going?', 'going where are you', 'Where are you -going?-', '3/4');
t('الواصلةُ مسافة، والشرطةُ لا تُنطق', 'A well-known place — here.', 'a well known place here', 'A well-known place (—) here.', '4/4');
t('وسومُ المحرّك ساقطة', 'Thank you.', '[BLANK_AUDIO] thank you (music)', 'Thank you.', '2/2');
t('لا شيء مسموع ⇒ كلُّه ساقط', 'Hello there.', '', '-Hello- -there.-', '0/2');
t('وما زاده بعد السطر لا يُعدّ', 'See you.', 'see you tomorrow thank you for watching', 'See you.', '2/2');

/* ③ لا رفعَ ولا تخزين */
const se = readFileSync(join(ROOT, 'js/speech_engine.js'), 'utf8');
for(const [f, s] of [['word_match.js', mine], ['speech_engine.js', se]])
  ok(`${f} لا يستورد api.js ولا يخزّن`, !/from '\.\/api\.js'|localStorage|indexedDB|sessionStorage|fetch\(/.test(s));
ok('وFROM يذكر إصدارَ الأداة المنقول', /export const FROM = 'speech-engine-router\.js \d+\.\d+\.\d+'/.test(se));
/* والإصدارُ المنقولُ هو إصدارُ الأداة اليوم — إن وُجدت نسختُها على هذا الجهاز */
try {
  const src = readFileSync(join(ROOT, '..', 'interactive-lessons/.agents/skills/lab-module-skill/assets/speech-engine/speech-engine-router.js'), 'utf8');
  const v = src.match(/@version (\S+)/)?.[1];
  ok(`وإصدارُ الأداة (${v}) هو المنقول`, se.includes(`speech-engine-router.js ${v}'`), 'تغيّرت الأداة: قارن المحرّكات وانقل ما يلزم ثمّ ارفع FROM');
} catch(e){ console.log('ℹ️ نسخةُ الأداة غيرُ موجودةٍ هنا — تُخطّى المقارنة'); }

console.log(`\n${bad ? '❌' : '✅'} ${n - bad} / ${n}`);
process.exit(bad ? 1 : 0);
