/* ══════════════════════════════════════════════════════════
   الآياتُ الثماني عشرة التي تُركت للمراجعة بالعين (ع٩) — بنصّ مجمع الملك فهد، بقرار المالك
   «نعم اكتبها من المصحف مباشرة» (٦ ديسمبر).

   لماذا تُركت في `391`: الأداةُ الأولى (`arabic_library_quran_replace.mjs`) لا تستبدل إلا ما طابقت حروفُه حروفَ
   المصحف بلا حركات — وهي تكتب في عشرات النصوص دفعةً، والمقتبَسُ الذي لا يطابق قد تكون سقطت منه كلمة.
   ثمّ قُرئت كلمةً كلمة فانقسمت:
     • رسمٌ وحده (١٥): الكلماتُ كلماتُ المصحف بترتيبها وحدودها، والفرقُ في الرسم العثمانيّ («ٱلصَّلَوٰةَ» · «رَءَا» ·
       «أَقۡصَا» · «إِبۡرَٰهِـۧمُ») — يعدّه مقياسُ الحروف خلافاً وليس خلافاً.
     • تصحيحٌ (٣): لفظُ الكتاب غيرُ لفظ الآية — كلمةٌ أُبدلت أو سقطت. وكلٌّ منها مكتوبٌ سببُه في `DECISIONS`.

   القراراتُ مكتوبةٌ هنا صراحةً، كلٌّ بموضعه في الكتاب وكلماتِه من المصحف — لا تُستنبط آليّاً.
   والبراهين: ① ما خارج القوسين بحرفه ② ما بين القوسين كلماتُ المجمع بحرفها، ويعرفه الصوتُ ١٠٠٪ وتصدّقه الإحالة
   ③ لا يتغيّر مقتبَسٌ غيرُه ④ لا «۝» ⑤ النصُّ هنا = القاعدةُ الحيّة (بصمةً وطولاً) ⑥ محاكاةُ SQL = النصُّ الجديد ·
   وفي «الرسم» وحده: مطابِقُ المراجعة يقع على الكلمات نفسِها، وعددُ الكلمات هو هو.

   يقرأ: `.tts-compare/audit/arabic-books.json` و`quran-replace-dryrun.json` (النصوصُ بعد `391`) و`live-items-392.tsv`
   (بصماتُ القاعدة الحيّة) ونصَّي المصحف — كلُّها في `.tts-compare` لا تُرفع.
   ويكتب: `arabic-library-quran-reviewed.csv` · و`--sql=sql/NNN_….sql` حين تمرّ البراهينُ كلُّها وحدها.
   ══════════════════════════════════════════════════════════ */

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const T = await import(pathToFileURL(join(ROOT, 'supabase/functions/tts/core.js')));
const A = await import(pathToFileURL(join(ROOT, 'tools/arabic_library_audit.mjs')));
const Q = await import(pathToFileURL(join(ROOT, 'tools/arabic_library_quran_replace.mjs')));
const md5 = s => createHash('md5').update(s, 'utf8').digest('hex');

/* المقتبَسُ: الدرس · ورقمُه بين مقتبَسات النصّ (من ١) ⇐ كلماتُ المصحف: سورة:آية · من … إلى (من الصفر، شاملاً) */
export const DECISIONS = [
  { lesson: 2740, n: 1, s: 3,  a: 38,  from: 5, to: 11, kind: 'تصحيح', why: 'سقط من دعاء زكريّا «مِن لَّدُنكَ» من وسطه و«طَيِّبَةً» من آخره' },
  { lesson: 2745, n: 1, s: 11, a: 41,  from: 3, to: 5,  kind: 'رسم', why: '«مَجۡر۪ىٰهَا» بالإمالة — موضعُها الوحيد في رواية حفص' },
  { lesson: 2756, n: 1, s: 2,  a: 127, from: 0, to: 6,  kind: 'رسم', why: '«إِبۡرَٰهِـۧمُ» بلا ياءٍ في سورة البقرة' },
  { lesson: 2771, n: 1, s: 12, a: 21,  from: 6, to: 10, kind: 'رسم', why: '«مَثۡوَىٰهُ»' },
  { lesson: 2772, n: 2, s: 12, a: 5,   from: 2, to: 6,  kind: 'رسم', why: '«رُءۡيَاكَ»' },
  { lesson: 2810, n: 1, s: 37, a: 105, from: 0, to: 2,  kind: 'رسم', why: '«ٱلرُّءۡيَآ»' },
  { lesson: 2812, n: 1, s: 7,  a: 166, from: 6, to: 10, kind: 'رسم', why: '«خَٰسِـِٔينَ»' },
  { lesson: 2817, n: 1, s: 20, a: 10,  from: 0, to: 8,  kind: 'رسم', why: '«رَءَا»' },
  { lesson: 2823, n: 2, s: 19, a: 30,  from: 1, to: 7,  kind: 'رسم', why: '«ءَاتَىٰنِيَ»' },
  { lesson: 2824, n: 3, s: 12, a: 5,   from: 1, to: 6,  kind: 'رسم', why: '«يَٰبُنَيَّ» · «رُءۡيَاكَ»' },
  { lesson: 2825, n: 5, s: 20, a: 14,  from: 8, to: 10, kind: 'رسم', why: '«ٱلصَّلَوٰةَ»' },
  { lesson: 2946, n: 2, s: 12, a: 19,  from: 6, to: 9,  kind: 'تصحيح', why: '«قَالُوا» ⇐ «قَالَ»: القائلُ في الآية واحد (وارِدُهم)، والنثرُ قبلها «أَخْرَجَهُ الرَّجُلُ وَصَاحَ»' },
  { lesson: 3120, n: 1, s: 36, a: 20,  from: 0, to: 9,  kind: 'رسم', why: '«أَقۡصَا»' },
  { lesson: 3121, n: 1, s: 11, a: 85,  from: 1, to: 4,  kind: 'تصحيح', why: '«ٱلۡكَيۡلَ» ⇐ «ٱلۡمِكۡيَالَ»: لفظُ الكتاب آيةُ الأنعام ١٥٢، والمُحالُ إليه (هود ٨٥) قولُ شعيب' },
  { lesson: 3122, n: 2, s: 11, a: 81,  from: 8, to: 12, kind: 'رسم', why: '«ٱلَّيۡلِ» بلامٍ واحدة · «مِّنَ»' },
  { lesson: 3125, n: 1, s: 36, a: 20,  from: 0, to: 9,  kind: 'رسم', why: '«أَقۡصَا»' },
  { lesson: 3133, n: 2, s: 28, a: 77,  from: 0, to: 5,  kind: 'رسم', why: '«ءَاتَىٰكَ»' },
  { lesson: 3135, n: 1, s: 2,  a: 259, from: 9, to: 15, kind: 'رسم', why: '«يُحۡيِۦ»' },
];

/* كلماتُ المقتبَس كما يعدّها المصحف: «يا» النداء كلمةٌ واحدةٌ مع ما بعدها («يَٰبُنَيَّ») */
export const mushafWordCount = inner => {
  let k = 0, ya = false;
  for(const w of String(inner).split(/\s+/).filter(Boolean)){
    if(ya){ ya = false; continue; }
    k++;
    if(A.plain(w).replace(/[^\p{L}]/gu, '') === 'يا') ya = true;
  }
  return k;
};

const csv = rows => '﻿' + rows.map(r => r.map(v => {
  const s = String(v ?? '');
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}).join(',')).join('\n') + '\n';

async function main(){
  const arg = k => process.argv.find(x => x.startsWith(`--${k}=`))?.slice(k.length + 3);
  const F = {
    books: join(ROOT, '.tts-compare', 'audit', 'arabic-books.json'),
    dry: join(ROOT, '.tts-compare', 'audit', 'quran-replace-dryrun.json'),
    live: arg('live') || join(ROOT, '.tts-compare', 'audit', 'live-items-392.tsv'),
    r2: join(ROOT, '.tts-compare', 'quran', 'r2', 'quran-uthmani.txt'),
    kf: join(ROOT, '.tts-compare', 'quran', 'kfgqpc', 'quran-hafs-kfgqpc.txt'),
  };
  for(const f of Object.values(F)) if(!existsSync(f)){ console.error(`❌ لا ملفّ: ${f}`); process.exit(1); }
  const books = JSON.parse(readFileSync(F.books, 'utf8'));
  const after391 = new Map(JSON.parse(readFileSync(F.dry, 'utf8')).map(r => [r.lesson, r.body]));
  const index = T.quranIndex(readFileSync(F.r2, 'utf8'), []);
  const K = Q.kfgqpcVerses(readFileSync(F.kf, 'utf8'));
  const live = new Map(readFileSync(F.live, 'utf8').trim().split('\n').map(l => {
    const [lesson, item, len, sum] = l.trim().split(/\s+/);
    return [+lesson, { item: +item, len: +len, md5: sum }];
  }));

  const fails = [], fail = m => { fails.push(m); console.log('❌', m); };
  const out = [['id', 'item', 'المستوى', 'العنوان', 'م', 'النوع', 'السبب', 'الإحالة', 'موضعُه في المصحف', 'النصُّ في الكتاب اليوم', 'نصُّ المجمع (يُكتب)']];
  const plan = [];
  const byLesson = new Map();
  for(const d of DECISIONS) byLesson.set(d.lesson, [...(byLesson.get(d.lesson) || []), d]);

  for(const [lesson, ds] of byLesson){
    const b = books.find(x => x.id === lesson);
    const L = live.get(lesson);
    const body = after391.get(lesson) ?? b?.body;
    if(!b || !L || !body){ fail(`${lesson} لا يُعرف`); continue; }
    if(md5(body) !== L.md5 || [...body].length !== L.len) fail(`⑤ ${lesson} النصُّ هنا غيرُ نصّه في القاعدة الحيّة`);
    const qs = A.quotes(body), edits = [];
    for(const d of ds){
      const q = qs[d.n - 1], words = (K.get(`${d.s}:${d.a}`) || []).slice(d.from, d.to + 1), kf = words.join(' ');
      if(!q || words.length !== d.to - d.from + 1){ fail(`${lesson}/${d.n} المقتبَسُ أو كلماتُ المصحف لا توجد`); continue; }
      if(d.kind === 'رسم'){
        const v0 = A.verseCheck(index, q.inner, q.cite);
        const want = JSON.stringify([{ s: d.s, a: d.a, from: d.from, to: d.to }]);
        if(JSON.stringify(v0.ranges) !== want) fail(`${lesson}/${d.n} «رسم» ومطابِقُ المراجعة يقع على غير هذه الكلمات (${JSON.stringify(v0.ranges)})`);
        if(mushafWordCount(q.inner) !== words.length) fail(`${lesson}/${d.n} «رسم» وعددُ الكلمات تغيّر (${mushafWordCount(q.inner)} ⇐ ${words.length})`);
      }
      edits.push({ d, q, kf, at: [...body.slice(0, q.at)].length, len: [...q.text].length, text: '﴿' + kf + '﴾' });
    }
    const next = Q.applyEdits(body, edits);
    /* ① ③ ④ */
    const o1 = Q.outside(body), o2 = Q.outside(next);
    if(o1.length !== o2.length || o1.some((s, i) => s !== o2[i])) fail(`① ${lesson} تغيّر ما خارج القوسين`);
    const qa = A.quotes(next);
    if(qa.length !== qs.length) fail(`③ ${lesson} عددُ المقتبَسات تغيّر`);
    qs.forEach((q, i) => { if(!ds.some(d => d.n === i + 1) && qa[i]?.inner !== q.inner) fail(`③ ${lesson}/${i + 1} تغيّر ولم يُقرَّر`); });
    if(next.includes('۝') && !body.includes('۝')) fail(`④ ${lesson} دخله «۝»`);
    /* ② */
    for(const e of edits){
      const now = qa[e.d.n - 1];
      if(now?.inner !== e.kf) fail(`② ${lesson}/${e.d.n} ما كُتب ليس كلماتِ المجمع بحرفها`);
      const v = A.verseCheck(index, now.inner, now.cite), tts = T.findQuote(index, now.inner);
      if(v.score !== 1 || JSON.stringify(v.ranges) !== JSON.stringify([{ s: e.d.s, a: e.d.a, from: e.d.from, to: e.d.to }]))
        fail(`② ${lesson}/${e.d.n} المراجعةُ لا تعرفه ١٠٠٪ في موضعه (${Math.round(v.score * 100)}٪ ${JSON.stringify(v.ranges)})`);
      if(v.cite !== 'مطابقة') fail(`② ${lesson}/${e.d.n} الإحالة «${now.cite}» لا تطابق (${v.cite})`);
      if(tts.score !== 1) fail(`② ${lesson}/${e.d.n} الصوتُ يعرفه ${Math.round(tts.score * 100)}٪`);
      out.push([lesson, L.item, b.level, b.title, e.d.n, e.d.kind, e.d.why, now.cite, `${e.d.s}:${e.d.a}`, e.q.inner, e.kf]);
    }
    /* ⑥ */
    const sim = Q.applyEdits(body, edits.map(e => ({ at: e.at, len: e.len, text: e.text })));
    if(sim !== next) fail(`⑥ ${lesson} محاكاةُ SQL لا تعطي النصَّ الجديد`);
    plan.push({ lesson, item: L.item, md5_old: L.md5, md5_new: md5(next), edits: edits.map(e => ({ at: e.at, len: e.len, text: e.text })), body: next });
  }

  writeFileSync(join(ROOT, 'arabic-library-quran-reviewed.csv'), csv(out));
  const kinds = DECISIONS.reduce((m, d) => (m[d.kind] = (m[d.kind] || 0) + 1, m), {});
  console.log(`📖 ${DECISIONS.length} مقتبَساً في ${plan.length} نصّاً · ${Object.entries(kinds).map(([k, v]) => `${k} ${v}`).join(' · ')}`);
  const sqlOut = arg('sql');
  if(sqlOut && !fails.length){
    const n = sqlOut.match(/(\d+)_/)?.[1];
    writeFileSync(join(ROOT, sqlOut), Q.sqlFile(plan, { n, date: new Date().toISOString().slice(0, 10),
      title: 'الآياتُ الثماني عشرة التي رُوجعت بالعين بنصّ مجمع الملك فهد — رسمٌ ١٥ وتصحيحٌ ٣، وكلُّ نصٍّ ببصمته',
      why: `   لماذا: قرارُ المالك (ع٩ · ٦ ديسمبر): «نعم اكتبها من المصحف مباشرة» — الثماني عشرة التي تركها \`391\` للمراجعة بالعين.
   قُرئت كلمةً كلمة: ${kinds['رسم']} الفرقُ فيها رسمٌ عثمانيٌّ وحده (الكلماتُ كلماتُ المصحف بترتيبها وحدودها)،
   و${kinds['تصحيح']} لفظُها غيرُ لفظ الآية فتُصحَّح: 2740 (سقط «مِن لَّدُنكَ» و«طَيِّبَةً») · 2946 («قَالُوا» ⇐ «قَالَ») ·
   3121 («ٱلۡكَيۡلَ» ⇐ «ٱلۡمِكۡيَالَ» — هود ٨٥ قولُ شعيب). ما بين القوسين وحده، والإحالةُ وما خارجهما بحرفه.
   ولّدته: tools/arabic_library_quran_reviewed.mjs --sql (القراراتُ مكتوبةٌ فيه صراحةً · براهينُه · ${new Date().toISOString().slice(0, 10)})
` }));
    console.log(`🗄️  ${sqlOut} — لا يُشغَّل إلا بإذن المالك`);
  }
  writeFileSync(join(ROOT, '.tts-compare', 'audit', 'quran-reviewed-dryrun.json'), JSON.stringify(plan, null, 1));
  console.log(fails.length ? `\n❌ ${fails.length} برهاناً فشل — لا يُكتب شيء`
    : `\n✅ البراهين: ما خارج القوسين بحرفه · كلماتُ المجمع بحرفها ويعرفها الصوتُ والإحالة ١٠٠٪ · لا يتغيّر غيرُها · لا «۝» · النصُّ = القاعدةُ الحيّة · محاكاةُ SQL = الجديد`);
  if(fails.length) process.exit(1);
}

if(process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
