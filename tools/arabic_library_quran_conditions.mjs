/* ══════════════════════════════════════════════════════════
   شروطُ الاستشهاد بالآية — الفحصُ الشامل (ع٩ · قرارُ المالك ٦ ديسمبر):
   «الالتزام التام بشروط أهل العلم في الاستشهاد بالآية كاف، وأقترح فحص جميع الاستشهادات القرآنية بناء على هذه الشروط»
   ثمّ «نعم ابدأ الفحص».

   الشروطُ الأربعة، وما يقيسه هذا الملفّ من كلٍّ منها (والحكمُ الأخير قراءةٌ بالعين — لا يكتب شيئاً):
     ① الابتداء: أوّلُ الآية، أو بعد علامة وقفٍ في المصحف (ۖ ۗ ۚ ۘ ۛ) — وما سواه يُقرأ: أيستقلّ أوّلُه بالمعنى؟
     ② الوقف:    آخرُ الآية، أو على علامة وقفٍ (ۖ ۗ ۚ ۘ ۛ) — و«ۙ» (لا تقف) ❌ — وما سواه يُقرأ: أتمّ الكلامُ عنده؟
     ③ المعنى:   ما حُذف بعد الوقف أو قبل الابتداء — يُعرض بنصّه ليُرى أفيه استثناءٌ أو شرطٌ أو نفيٌ يقلب المعنى.
     ④ القائل:   إطارُ القول قبل الآية في النثر يُعرض بجانبها، وسطرُ النثر بعدها.
   العلاماتُ من نصّ مجمع الملك فهد نفسه (حروفُ الكلمة الأخيرة). والمواضعُ من مطابِق المراجعة (verseCheck) كما في 393.

   يقرأ ما في `.tts-compare` (الكتبُ بعد 391–393 · المصحف) ويكتب:
     `arabic-library-quran-conditions.csv` — المقتبَسُ وموضعُه وحكمُ ① ② والمحذوفُ قبله وبعده (كلماتُ مصحف · يُرفع)
     `.tts-compare/quran-conditions.md` — ومع كلٍّ إطارُ القول والسطرُ بعده (نثرُ الكتب · لا يُرفع)
   ══════════════════════════════════════════════════════════ */

import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const T = await import(pathToFileURL(join(ROOT, 'supabase/functions/tts/core.js')));
const A = await import(pathToFileURL(join(ROOT, 'tools/arabic_library_audit.mjs')));
const Q = await import(pathToFileURL(join(ROOT, 'tools/arabic_library_quran_replace.mjs')));

/* علاماتُ الوقف في مصحف المدينة: آخرُ حرفٍ في الكلمة */
export const WAQF = { 'ۖ': 'صلى', 'ۗ': 'قلى', 'ۚ': 'ج', 'ۘ': 'م', 'ۛ': '∴', 'ۙ': 'لا' };
export const mark = w => { const c = [...(w || '')].reverse().find(ch => !/[ً-ْٰۡ-ۭ]/.test(ch)); return WAQF[c] || ''; };

/* ① ② بالعلامات: ✅ ثابت · ❌ ممنوع · 🔎 يُقرأ */
export function judge(words, from, to){
  const n = words.length;
  const start = from === 0 ? ['✅', 'أوّلُ الآية']
    : ['صلى', 'قلى', 'ج', 'م'].includes(mark(words[from - 1])) ? ['✅', `بعد «${mark(words[from - 1])}»`]
    : mark(words[from - 1]) === '∴' ? ['🔎', 'بعد «∴» (معانقة)']
    : mark(words[from - 1]) === 'لا' ? ['❌', 'بعد «لا»'] : ['🔎', 'من وسط الكلام'];
  const end = to === n - 1 ? ['✅', 'آخرُ الآية']
    : ['صلى', 'قلى', 'ج', 'م'].includes(mark(words[to])) ? ['✅', `على «${mark(words[to])}»`]
    : mark(words[to]) === '∴' ? ['🔎', 'على «∴» (معانقة)']
    : mark(words[to]) === 'لا' ? ['❌', 'على «لا»'] : ['🔎', 'في وسط الكلام'];
  return { start, end, before: words.slice(Math.max(0, from - 4), from).join(' '), after: words.slice(to + 1, to + 7).join(' ') + (to + 7 < n ? ' …' : '') };
}

const csv = rows => '﻿' + rows.map(r => r.map(v => { const s = String(v ?? ''); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; }).join(',')).join('\n') + '\n';

async function main(){
  const A9 = join(ROOT, '.tts-compare', 'audit');
  const books = JSON.parse(readFileSync(join(A9, 'arabic-books.json'), 'utf8'));
  const cur = new Map(books.map(b => [b.id, b.body]));
  for(const f of ['quran-replace-dryrun.json', 'quran-reviewed-dryrun.json', 'quran-join-dryrun.json'])
    for(const r of JSON.parse(readFileSync(join(A9, f), 'utf8'))) cur.set(r.lesson, r.body);
  const index = T.quranIndex(readFileSync(join(ROOT, '.tts-compare', 'quran', 'r2', 'quran-uthmani.txt'), 'utf8'), []);
  const K = Q.kfgqpcVerses(readFileSync(join(ROOT, '.tts-compare', 'quran', 'kfgqpc', 'quran-hafs-kfgqpc.txt'), 'utf8'));

  const rows = [['id', 'المستوى', 'العنوان', 'رقمُه في النصّ', 'الموضع', 'من', 'إلى', 'كلماتُ الآية', '① الابتداء', '② الوقف', 'ما قبله في الآية', 'ما بعده في الآية', 'المقتبَس']];
  const md = ['# شروطُ الاستشهاد — الفحصُ الشامل', ''];
  const tally = { start: {}, end: {} };
  let total = 0;
  for(const b of books){
    const body = cur.get(b.id);
    if(!body || !body.includes('﴿')) continue;
    A.quotes(body).forEach((q, i) => {
      const v = A.verseCheck(index, q.inner, q.cite);
      const r0 = v.ranges[0], r1 = v.ranges.at(-1);
      if(!r0){ md.push(`- ⚠️ ${b.id} #${i + 1} لا موضع`); return; }
      total++;
      const w0 = K.get(`${r0.s}:${r0.a}`), w1 = K.get(`${r1.s}:${r1.a}`);
      const j0 = judge(w0, r0.from, r0.to), j1 = judge(w1, r1.from, r1.to);
      const start = j0.start, end = j1.end;
      tally.start[start[0]] = (tally.start[start[0]] || 0) + 1; tally.end[end[0]] = (tally.end[end[0]] || 0) + 1;
      const ref = v.ranges.map(r => `${r.s}:${r.a}[${r.from}-${r.to}]`).join(' + ');
      rows.push([b.id, b.level, b.title, i + 1, ref, r0.from, r1.to, `${w0.length}${r1 !== r0 ? '+' + w1.length : ''}`,
                 start.join(' '), end.join(' '), r0.from ? j0.before : '', j1.after, q.inner]);
      /* السياق: إطارُ القول (من أوّل السطر إلى «﴿») أو السطرُ قبله، والسطرُ بعده */
      const ls = body.lastIndexOf('\n', q.at - 1) + 1, le = body.indexOf('\n', q.at + q.text.length);
      const lineEnd = le < 0 ? body.length : le;
      let frame = body.slice(ls, q.at).trim();
      const prevLines = body.slice(0, ls).trimEnd().split('\n').filter(s => s.trim());
      if(!frame) frame = '↑ ' + (prevLines.at(-1) || '').trim();
      else if(frame.split(/\s+/).length <= 4) frame = `<sub>↑ ${(prevLines.at(-1) || '').trim()}</sub> ⟵ ${frame}`;
      const tail = body.slice(q.at + q.text.length, lineEnd).trim();
      const next = body.slice(lineEnd).split('\n').map(s => s.trim()).find(Boolean) || '';
      md.push(`### ${b.id} · ${b.level} · #${i + 1} · ${ref}  ${start[0]}${end[0]}`, '',
              `- ① ${start[1]}${r0.from ? ` — قبله: «${j0.before}»` : ''}`,
              `- ② ${end[1]}${j1.after ? ` — بعده: «${j1.after}»` : ''}`,
              `- الإطار: ${frame}`, `- الآية: ﴿${q.inner}﴾ ${tail}`, `- بعدها: ${next}`, '');
    });
  }
  writeFileSync(join(ROOT, 'arabic-library-quran-conditions.csv'), csv(rows));
  md.splice(2, 0, `${total} مقتبَساً · ① ${JSON.stringify(tally.start)} · ② ${JSON.stringify(tally.end)}`, '');
  writeFileSync(join(ROOT, '.tts-compare', 'quran-conditions.md'), md.join('\n') + '\n');
  console.log(`📖 ${total} مقتبَساً · ① الابتداء ${JSON.stringify(tally.start)} · ② الوقف ${JSON.stringify(tally.end)}`);
}

if(process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
