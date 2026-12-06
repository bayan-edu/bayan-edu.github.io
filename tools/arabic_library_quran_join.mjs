/* ══════════════════════════════════════════════════════════
   شروطُ الاستشهاد بالآية — الخطوةُ الأولى (ع٩ · قرارُ المالك ٦ ديسمبر):
   «الالتزام التام بشروط أهل العلم في الاستشهاد بالآية كاف … ونعم ابدأ بالخطوة الاولى».

   الشروط: ① يبدأ من موضعٍ يصحّ الابتداءُ به ② وينتهي عند موضعٍ يحسن الوقفُ عليه ③ ولا يتغيّر المعنى
   ④ والقائلُ المذكورُ في النثر صحيح. والخطوةُ الأولى ما خالفها يقيناً:
     • الآيةُ المقسومة (١٦): نصفان متتاليان من آيةٍ واحدة، لكلٍّ إحالتُه، وقد يفصلهما «قَالَ لَهُمْ:» — فيُسمع
       الكلامُ الواحدُ قولين ⇐ مقتبَسٌ واحدٌ بإحالةٍ واحدة، ويسقط ما بينهما.
     • الابتداءُ بحرفٍ مدغَم (٧): «لَّآ إِلَٰهَ» شدّتُها من «أَن» قبلها، ولا يُبتدأ بها ⇐ من موضعٍ يُبتدأ به.
     • النسبةُ (٣ مواضع في كتابين): «قَالَ لَهُ: ﴿وَءَاتَيۡنَٰهُ ٱلۡحُكۡمَ صَبِيّٗا﴾» خبرٌ عن يحيى لا خطابٌ له ·
       «نَادَاهَا رَبُّهَا» و«قَالَ اللَّهُ لَهَا» والآيةُ «فَنَادَىٰهَا مِن تَحۡتِهَآ» (المنادي جبريلُ أو عيسى عند المفسّرين).

   القراراتُ مكتوبةٌ هنا صراحةً لا تُستنبط: الآيةُ بموضعها في المصحف (سورة:آية · من … إلى، من الصفر)، وما تغيّر في
   النثر بنصّه قبل وبعد. **وما بين القوسين يُبنى من نصّ المجمع لا يُكتب باليد** — فلا يمسّه توحيدُ يونيكود.
   البراهين: كلُّ مقتبَسٍ مقرَّرٍ كلماتُ المجمع بحرفها، والمراجعةُ والصوتُ يعرفانه ١٠٠٪ في موضعه، والإحالةُ تطابق ·
   ما لم يُقرَّر من مقتبَساتٍ بحرفه وترتيبه · ما لم يُمسّ من فقراتٍ بحرفه وترتيبه · لا آيةَ مقسومةً ولا ابتداءَ بمدغَمٍ
   في النصوص المعدَّلة · لا «۝» · النصُّ = القاعدةُ الحيّة (بصمةً وطولاً) · محاكاةُ SQL = النصُّ الجديد.

   يقرأ ما في `.tts-compare` (النصوصُ بعد `391` و`392` · بصماتُ القاعدة `live-items-join.tsv` · المصحف) ويكتب:
   `arabic-library-quran-join.csv` (الآياتُ قبل وبعد) · `.tts-compare/quran-join-before-after.md` (الفقراتُ كاملةً، للمالك ·
   لا يُرفع) · و`--sql=sql/NNN_….sql` حين تمرّ البراهينُ كلُّها وحدها.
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

const YUNUS = 'ابتداؤها «لَّآ» بحرفٍ مدغَم (شدّتُه من «أَن» قبله) ⇐ من «فَنَادَىٰ»، والإطارُ يذكر قائلَ الآية';
/* quotes: رقمُ المقتبَس بين مقتبَسات النصّ (من ١) — واثنان ⇐ ضمٌّ · frame: إطارُ القول قبل الأوّل (was ⇐ now) · prose: عبارةٌ في النثر */
export const DECISIONS = [
  { lesson: 2741, quotes: [1], s: 21, a: 87, from: 10, to: 18, frame: { was: 'قَاْلَ: ', now: 'قَاْلَ اْللَّهُ تَعَاْلَىْ عَنْ يُوْنُسَ: ' }, why: YUNUS },
  { lesson: 2746, quotes: [1, 2], s: 21, a: 87, from: 10, to: 22, why: 'آيةٌ واحدةٌ في إطارين · وابتداؤها «لَّآ» بحرفٍ مدغَم ⇐ من «فَنَادَىٰ» (وقبلها «قَاْلَ اْللَّـهُ تَعَاْلَىْ:»)' },
  { lesson: 2751, quotes: [1], s: 21, a: 87, from: 10, to: 18, frame: { was: 'قَاْلَ: ', now: 'قَاْلَ اللَّهُ تَعَاْلَىْ عَنْ يُوْنُسَ: ' }, why: YUNUS },
  { lesson: 2769, prose: { was: 'نَاْدَاْهَاْ رَبُّهَاْ اْلْرَّحِيْمُ', now: 'نَاْدَاْهَاْ مُنَاْدٍ مِنْ تَحْتِهَاْ' },
    why: 'النسبة: الآيةُ «فَنَادَىٰهَا مِن تَحۡتِهَآ» — والمنادي عند المفسّرين جبريلُ أو عيسى، لا كلامُ الله لها مباشرة' },
  { lesson: 2769, quotes: [1, 2], s: 19, a: 25, from: 0, to: 7, frame: { was: 'قَاْلَ اْللَّهُ لَهَاْ: ', now: 'قَاْلَ لَهَاْ: ' },
    why: 'آيةٌ واحدةٌ قولين («قَاْلَ لَهَاْ: ﴿تُسَٰقِطۡ…﴾» جوابُ الأمر في جملته) · والنسبةُ كما في الآية' },
  { lesson: 2769, quotes: [3], s: 19, a: 26, from: 0, to: 3, frame: { was: 'قَاْلَ اْللَّهُ لَهَاْ: ', now: 'قَاْلَ لَهَاْ: ' }, why: 'النسبةُ كما في الآية (المنادي نفسُه)' },
  { lesson: 2775, quotes: [1, 2], s: 51, a: 26, from: 0, to: 5, why: 'آيةٌ واحدةٌ في إطارين' },
  { lesson: 2803, quotes: [2, 3], s: 5, a: 114, from: 4, to: 17, why: 'دعاءٌ واحدٌ قولين («قَاْلَ:» ثمّ «قَاْلَ:»)' },
  { lesson: 2804, quotes: [1], s: 21, a: 87, from: 10, to: 22, frame: { was: 'قَاْلَ: ', now: 'قَاْلَ اْللَّهُ تَعَاْلَىْ عَنْ يُوْنُسَ: ' }, why: YUNUS },
  { lesson: 2808, quotes: [1, 2], s: 21, a: 69, from: 0, to: 6, why: 'آيةٌ واحدةٌ في إطارين — و«عَلَىٰٓ إِبۡرَٰهِيمَ» وحدها لا يُبتدأ بها' },
  { lesson: 2809, quotes: [1], s: 21, a: 87, from: 10, to: 22, frame: { was: 'دَعَاْ يُوْنُسُ رَبَّهُ: ', now: 'قَاْلَ اْللَّهُ تَعَاْلَىْ عَنْ يُوْنُسَ: ' }, why: YUNUS },
  { lesson: 2814, quotes: [2, 3], s: 27, a: 44, from: 18, to: 27, why: 'دعاءٌ واحدٌ قولين («قَاْلَتِ…:» ثمّ «قَاْلَتْ:»)' },
  { lesson: 2815, quotes: [1, 2], s: 19, a: 12, from: 0, to: 6, frame: { was: 'قَاْلَ اْللَّهُ تَعَاْلَىْ لَهُ: ', now: 'قَاْلَ اْللَّهُ تَعَاْلَىْ: ' },
    why: 'آيةٌ واحدةٌ قولين · والنسبة: «قَاْلَ لَهُ: ﴿وَءَاتَيۡنَٰهُ ٱلۡحُكۡمَ صَبِيّٗا﴾» خبرٌ من الله عن يحيى لا خطابٌ له' },
  { lesson: 2824, quotes: [1, 2], s: 12, a: 4, from: 5, to: 14, why: 'رؤيا واحدةٌ قولين («قَاْلَ يُوْسُفُ:» ثمّ «وَقَاْلَ:»)' },
  { lesson: 2825, quotes: [1, 2], s: 20, a: 12, from: 0, to: 8, why: 'آيةٌ واحدةٌ في إطارين' },
  { lesson: 2825, quotes: [4, 5], s: 20, a: 14, from: 0, to: 10, why: 'آيةٌ واحدةٌ في إطارين' },
  { lesson: 3121, quotes: [3, 4], s: 11, a: 88, from: 21, to: 32, why: 'كلامٌ واحدٌ قولين («قَالَ:» ثمّ «قَالَ لَهُمْ:»)' },
  { lesson: 3122, quotes: [1, 2], s: 11, a: 81, from: 2, to: 12, why: 'كلامُ الملائكة الواحد قولين' },
  { lesson: 3122, quotes: [3], s: 54, a: 34, from: 0, to: 8, why: 'ابتداؤها «نَّجَّيۡنَٰهُم» بحرفٍ مدغَم ⇐ الآيةُ كاملة (وما قبلها «إِلَّآ» لا يُبتدأ به)' },
  { lesson: 3123, quotes: [1, 2], s: 11, a: 64, from: 1, to: 16, why: 'كلامٌ واحدٌ قولين («قَالَ لَهُمْ:» مرّتين)' },
  { lesson: 3124, quotes: [1, 2], s: 11, a: 85, from: 0, to: 13, why: 'آيةٌ واحدةٌ قولين («قَالَ لَهُمْ:» مرّتين)' },
  { lesson: 3126, quotes: [2], s: 26, a: 155, from: 1, to: 8, frame: { was: 'قَالَ اللَّهُ: ', now: 'قَالَ لَهُمْ صَالِحٌ: ' },
    why: 'ابتداؤها «لَّهَا» بحرفٍ مدغَم ⇐ من «هَٰذِهِۦ» · والقائلُ في الآية صالحٌ عليه السلام' },
  { lesson: 3130, quotes: [1, 2], s: 21, a: 87, from: 10, to: 22, why: 'آيةٌ واحدةٌ في إطارين' },
  { lesson: 3131, quotes: [1, 2], s: 7, a: 73, from: 18, to: 30, why: 'آيةٌ واحدةٌ في إطارين' },
];

/* موضعُ عبارةٍ في النصّ بلا اعتبارٍ لترتيب الحركات (NFC): النصوصُ الحيّةُ فيها ما ليس على NFC، والمكتوبُ هنا يوحَّد */
export function findLoose(body, was){
  const w = was.normalize('NFC'), hits = [];
  for(let i = 0; i < body.length; i++){
    if(body[i].normalize('NFC') !== w[0]) continue;
    for(let n = Math.max(1, was.length - 6); n <= was.length + 6; n++)
      if(body.slice(i, i + n).normalize('NFC') === w){ hits.push({ at: i, len: n }); break; }
  }
  return hits;
}

/* آيتان متتاليتان في نصٍّ واحدٍ تكمل الثانيةُ الأولى كلمةً بكلمة، ولا يفصلهما إلا إحالةٌ وإطارُ قول */
export function splits(index, body){
  const qs = A.quotes(body).map(q => ({ q, r: A.verseCheck(index, q.inner, q.cite).ranges }));
  const out = [];
  for(let i = 1; i < qs.length; i++){
    const p = qs[i - 1], c = qs[i], pr = p.r.at(-1), r = c.r[0];
    const between = body.slice(p.q.at + p.q.text.length, c.q.at);
    if(pr && r && pr.s === r.s && pr.a === r.a && r.from === pr.to + 1 && /^[^﴿﴾]{0,80}$/.test(between) && between.includes('\n')) out.push(i + 1);
  }
  return out;
}
/* ابتداءٌ بحرفٍ مدغَم: الحرفُ الأوّلُ مشدَّدٌ والمقتبَسُ من وسط الآية */
export const assimilatedStart = (inner, from) => from > 0 && /^[ء-ي][ً-ِْ]*ّ/.test(inner);

const csv = rows => '﻿' + rows.map(r => r.map(v => {
  const s = String(v ?? '');
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}).join(',')).join('\n') + '\n';
const lineEnd = (body, i) => { const e = body.indexOf('\n', i); return e < 0 ? body.length : e; };
const cp = (body, i) => [...body.slice(0, i)].length;
/* السطورُ التي يمسّها التعديل، ومعها سطرٌ غيرُ فارغٍ قبلها وبعدها للسياق: [السطر، أهو سياق] */
function context(s, a, z){
  const L = s.split('\n'), out = [];
  let off = 0, first = -1, last = -1;
  L.forEach((l, i) => { const e = off + l.length; if(e >= a && off < Math.max(z, a + 1)){ if(first < 0) first = i; last = i; } off = e + 1; });
  let p = first - 1; while(p >= 0 && !L[p].trim()) p--;
  let n = last + 1; while(n < L.length && !L[n].trim()) n++;
  if(p >= 0) out.push([L[p], true], ['', true]);
  for(let i = first; i <= last; i++) out.push([L[i], false]);
  if(n < L.length) out.push(['', true], [L[n], true]);
  return out;
}

async function main(){
  const arg = k => process.argv.find(x => x.startsWith(`--${k}=`))?.slice(k.length + 3);
  const F = {
    books: join(ROOT, '.tts-compare', 'audit', 'arabic-books.json'),
    d391: join(ROOT, '.tts-compare', 'audit', 'quran-replace-dryrun.json'),
    d392: join(ROOT, '.tts-compare', 'audit', 'quran-reviewed-dryrun.json'),
    live: arg('live') || join(ROOT, '.tts-compare', 'audit', 'live-items-join.tsv'),
    r2: join(ROOT, '.tts-compare', 'quran', 'r2', 'quran-uthmani.txt'),
    kf: join(ROOT, '.tts-compare', 'quran', 'kfgqpc', 'quran-hafs-kfgqpc.txt'),
  };
  for(const [k, f] of Object.entries(F)) if(!existsSync(f) && k !== 'live'){ console.error(`❌ لا ملفّ: ${f}`); process.exit(1); }
  const books = JSON.parse(readFileSync(F.books, 'utf8'));
  const cur = new Map(books.map(b => [b.id, b.body]));
  for(const f of [F.d391, F.d392]) for(const r of JSON.parse(readFileSync(f, 'utf8'))) cur.set(r.lesson, r.body);
  const index = T.quranIndex(readFileSync(F.r2, 'utf8'), []);
  const K = Q.kfgqpcVerses(readFileSync(F.kf, 'utf8'));
  const live = existsSync(F.live) ? new Map(readFileSync(F.live, 'utf8').trim().split('\n').map(l => {
    const [lesson, item, len, sum] = l.trim().split(/\s+/);
    return [+lesson, { item: +item, len: +len, md5: sum }];
  })) : null;
  if(!live) console.log(`⚠️  لا بصماتٍ حيّة (${F.live}) — تجربةٌ بلا ملفّ SQL`);

  const fails = [], fail = m => { fails.push(m); console.log('❌', m); };
  const rows = [['id', 'item', 'المستوى', 'العنوان', 'النوع', 'السبب', 'الآيةُ في الكتاب اليوم', 'إطارُ القول اليوم', 'إطارُ القول بعد', 'نصُّ المجمع (يُكتب)', 'الإحالة']];
  const md = ['# شروطُ الاستشهاد — الخطوةُ الأولى: قبل وبعد', '', 'الفقراتُ التي تتغيّر وحدها، بنصّها. وما عداها في كلّ كتابٍ بحرفه.', ''];
  const plan = [];
  const byLesson = new Map();
  for(const d of DECISIONS) byLesson.set(d.lesson, [...(byLesson.get(d.lesson) || []), d]);

  for(const [lesson, ds] of byLesson){
    const b = books.find(x => x.id === lesson), body = cur.get(lesson);
    const L = live?.get(lesson);
    if(live && (!L || md5(body) !== L.md5 || [...body].length !== L.len)) fail(`⑤ ${lesson} النصُّ هنا غيرُ نصّه في القاعدة الحيّة`);
    const qs = A.quotes(body), edits = [], decided = new Set(), wantQ = [];
    for(const d of ds){
      if(d.prose){
        const h = findLoose(body, d.prose.was);
        if(h.length !== 1){ fail(`${lesson} «${d.prose.was}» في النثر ${h.length} مرّة`); continue; }
        edits.push({ at: h[0].at, end: h[0].at + h[0].len, text: d.prose.now, d, kind: 'نثر', before: body.slice(h[0].at, h[0].at + h[0].len) });
        continue;
      }
      const q1 = qs[d.quotes[0] - 1], q2 = qs[d.quotes.at(-1) - 1];
      if(!q1 || !q2){ fail(`${lesson} المقتبَس ${d.quotes} لا يوجد`); continue; }
      d.quotes.forEach(n => decided.add(n));
      const words = (K.get(`${d.s}:${d.a}`) || []).slice(d.from, d.to + 1), kf = words.join(' ');
      if(words.length !== d.to - d.from + 1){ fail(`${lesson} كلماتُ المصحف ${d.s}:${d.a} لا توجد`); continue; }
      if(d.quotes.length === 2){
        const between = body.slice(q1.at + q1.text.length, q2.at);
        if(!/^[^﴿﴾]{0,80}$/.test(between) || !between.includes('\n')) fail(`${lesson} ما بين المقتبَسين ${d.quotes} ليس إحالةً وإطارَ قول: ${JSON.stringify(between)}`);
        const r1 = A.verseCheck(index, q1.inner, q1.cite).ranges.at(-1), r2 = A.verseCheck(index, q2.inner, q2.cite).ranges[0];
        if(!(r1.s === r2.s && r1.a === r2.a && r2.from === r1.to + 1)) fail(`${lesson} المقتبَسان ${d.quotes} ليسا نصفَي آيةٍ واحدة`);
      }
      const ps = body.lastIndexOf('\n', q1.at - 1) + 1;
      let at = q1.at;
      if(d.frame){
        if(body.slice(ps, q1.at).normalize('NFC') !== d.frame.was.normalize('NFC')) fail(`${lesson} إطارُ القول ليس «${d.frame.was}» بل «${body.slice(ps, q1.at)}»`);
        at = ps;
      }
      const end = lineEnd(body, q2.at + q2.text.length);
      const tail = body.slice(q2.at + q2.text.length, end);
      const text = (d.frame ? d.frame.now : '') + '﴿' + kf + '﴾' + tail;
      edits.push({ at, end, text, d, kind: d.quotes.length === 2 ? 'ضمّ' : d.frame ? 'ابتداء/نسبة' : 'ابتداء', before: body.slice(at, end) });
      wantQ.push({ d, kf, cite: q2.cite });
      rows.push([lesson, L?.item ?? '', b.level, b.title, d.quotes.length === 2 ? 'ضمّ' : 'ابتداء', d.why,
                 d.quotes.map(n => qs[n - 1].inner).join(' ⟂ '), body.slice(ps, q1.at).trim(), d.frame ? d.frame.now.trim() : body.slice(ps, q1.at).trim(), kf, q2.cite]);
    }
    for(const d of ds.filter(x => x.prose)) rows.push([lesson, L?.item ?? '', b.level, b.title, 'نثر', d.why, '', d.prose.was, d.prose.now, '', '']);

    edits.sort((x, y) => x.at - y.at);
    for(let i = 1; i < edits.length; i++) if(edits[i].at < edits[i - 1].end) fail(`${lesson} تعديلان يتداخلان`);
    let next = body;
    for(const e of [...edits].reverse()) next = next.slice(0, e.at) + e.text + next.slice(e.end);

    /* المقتبَساتُ المقرَّرة: كلماتُ المجمع، ويعرفها الصوتُ والمراجعة ١٠٠٪ في موضعها، والإحالةُ تطابق */
    const qa = A.quotes(next);
    for(const w of wantQ){
      const now = qa.find(q => q.inner === w.kf && q.cite === w.cite);
      if(!now){ fail(`${lesson} ${w.d.s}:${w.d.a} لم يُكتب بكلمات المجمع`); continue; }
      const v = A.verseCheck(index, now.inner, now.cite), tts = T.findQuote(index, now.inner);
      if(v.score !== 1 || JSON.stringify(v.ranges) !== JSON.stringify([{ s: w.d.s, a: w.d.a, from: w.d.from, to: w.d.to }]))
        fail(`${lesson} ${w.d.s}:${w.d.a} المراجعةُ تعرفه ${Math.round(v.score * 100)}٪ ${JSON.stringify(v.ranges)}`);
      if(v.cite !== 'مطابقة') fail(`${lesson} الإحالة «${now.cite}» ${v.cite}`);
      if(tts.score !== 1) fail(`${lesson} ${w.d.s}:${w.d.a} الصوتُ يعرفه ${Math.round(tts.score * 100)}٪`);
    }
    /* ما لم يُقرَّر من مقتبَسات: بحرفه وترتيبه */
    const keep0 = qs.filter((q, i) => !decided.has(i + 1)).map(q => q.inner + '|' + q.cite);
    const keep1 = qa.filter(q => !wantQ.some(w => w.kf === q.inner && w.cite === q.cite)).map(q => q.inner + '|' + q.cite);
    if(JSON.stringify(keep0) !== JSON.stringify(keep1)) fail(`${lesson} تغيّر مقتبَسٌ لم يُقرَّر`);
    /* ما لم يُمسّ من فقرات: بحرفه وترتيبه — والفقراتُ تنقص بعدد الضمّ وحده */
    const paras = s => s.split(/\n[ \t]*\n+/);
    const touched0 = new Set(), P0 = paras(body);
    let off = 0;
    P0.forEach((p, i) => { const a = body.indexOf(p, off), z = a + p.length; off = z; if(edits.some(e => e.at < z && e.end > a)) touched0.add(i); });
    const untouched0 = P0.filter((p, i) => !touched0.has(i));
    const P1 = paras(next), untouched1 = P1.filter(p => untouched0.includes(p));
    if(JSON.stringify(untouched0) !== JSON.stringify(untouched1)) fail(`${lesson} تغيّرت فقرةٌ لم تُقرَّر`);
    const joins = ds.filter(d => d.quotes?.length === 2).length;
    if(P1.length !== P0.length - joins) fail(`${lesson} الفقراتُ ${P0.length} ⇐ ${P1.length} (والضمُّ ${joins})`);
    /* لا آيةَ مقسومة، ولا ابتداءَ بمدغَم، ولا «۝» */
    if(splits(index, next).length) fail(`${lesson} بقيت آيةٌ مقسومة (${splits(index, next)})`);
    for(const q of qa){ const r = A.verseCheck(index, q.inner, q.cite).ranges[0]; if(r && assimilatedStart(q.inner, r.from)) fail(`${lesson} «${q.inner.split(' ')[0]}» ابتداءٌ بمدغَم`); }
    if(next.includes('۝') && !body.includes('۝')) fail(`${lesson} دخله «۝»`);

    /* ⑥ بالحروف كما يفعل `overlay` */
    const sqlEdits = edits.map(e => ({ at: cp(body, e.at), len: [...body.slice(e.at, e.end)].length, text: e.text }));
    if(Q.applyEdits(body, sqlEdits) !== next) fail(`⑥ ${lesson} محاكاةُ SQL لا تعطي النصَّ الجديد`);
    plan.push({ lesson, item: L?.item, md5_old: md5(body), md5_new: md5(next), edits: sqlEdits, body: next });

    md.push(`## ${lesson} · ${b.level} · ${b.title}`, '');
    let acc = 0;
    for(const e of edits){
      const at1 = e.at + acc, end1 = at1 + e.text.length;
      acc += e.text.length - (e.end - e.at);
      const show = (s, a, z) => context(s, a, z).map(([l, ctx]) => l.trim() ? (ctx ? `> <sub>… ${l.trim()}</sub>` : `> **${l.trim()}**`) : '>');
      md.push(`**${e.kind}** — ${e.d.why}`, '', 'قبل:', '', ...show(body, e.at, e.end), '', 'بعد:', '', ...show(next, at1, end1), '');
    }
  }

  writeFileSync(join(ROOT, 'arabic-library-quran-join.csv'), csv(rows));
  writeFileSync(join(ROOT, '.tts-compare', 'quran-join-before-after.md'), md.join('\n') + '\n');
  writeFileSync(join(ROOT, '.tts-compare', 'audit', 'quran-join-dryrun.json'), JSON.stringify(plan, null, 1));
  const k = t => DECISIONS.filter(t).length;
  console.log(`📖 ${DECISIONS.length} قراراً في ${plan.length} نصّاً · ضمّ ${k(d => d.quotes?.length === 2)} · ابتداء ${k(d => d.quotes?.length === 1)} · نثر ${k(d => d.prose)}`);
  const sqlOut = arg('sql');
  if(sqlOut && !fails.length && live){
    const day = new Date().toISOString().slice(0, 10);
    writeFileSync(join(ROOT, sqlOut), Q.sqlFile(plan, { n: sqlOut.match(/(\d+)_/)?.[1], date: day,
      title: 'شروطُ الاستشهاد بالآية — الخطوةُ الأولى: الآيةُ المقسومة تُضمّ، ولا ابتداءَ بمدغَم، والقائلُ كما في الآية',
      why: `   لماذا: قرارُ المالك (ع٩ · ٦ ديسمبر): «الالتزام التام بشروط أهل العلم في الاستشهاد بالآية كاف … ونعم ابدأ بالخطوة الاولى».
   ما يُكتب: ١٦ آيةً مقسومةً تُضمّ مقتبَساً واحداً بإحالةٍ واحدة · ٧ تبدأ بحرفٍ مدغَمٍ تُبتدأ من موضعٍ يُبتدأ به ·
   والقائلُ كما في الآية (2815 يحيى · 2769 مريم · 3126 صالح). وهذه المرّةَ يتغيّر النثرُ حول الآية: إطارُ القول وما بين النصفين.
   ولّدته: tools/arabic_library_quran_join.mjs --sql (القراراتُ مكتوبةٌ فيه صراحةً · قبل وبعد عُرض على المالك · ${day})
` }));
    console.log(`🗄️  ${sqlOut} — لا يُشغَّل إلا بإذن المالك`);
  }
  console.log(fails.length ? `\n❌ ${fails.length} برهاناً فشل — لا يُكتب شيء`
    : `\n✅ البراهين: المقرَّرُ كلماتُ المجمع ويعرفه الصوتُ والمراجعةُ ١٠٠٪ والإحالةُ تطابق · ما لم يُقرَّر بحرفه · الفقراتُ الأخرى بحرفها · لا مقسومةَ ولا مدغَمَ ولا «۝»${live ? ' · النصُّ = القاعدةُ الحيّة' : ''} · محاكاةُ SQL = الجديد`);
  if(fails.length) process.exit(1);
}

if(process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
