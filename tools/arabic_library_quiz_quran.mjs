/* ══════════════════════════════════════════════════════════
   القرآنُ في أسئلة المكتبة — الفحصُ الشامل (ع٩ · طلبُ المالك ٧ ديسمبر: «افحص الأسئلة أولا»)
   بعد أن صُحّح القرآنُ في نثر الكتب (`396`)، تُفحص اختباراتُ الكتب كلُّها بالشروط نفسها. قراءةٌ وحدها — لا يكتب في القاعدة شيئاً.

   ما يُقاس في كلّ حقل (المتن · الخيار · الشرح):
     (أ) ما بين ﴿ ﴾: كلماتُ مجمع الملك فهد بحرفها (`verseCheck` ثمّ مقارنةٌ تامّة بكلمات المجمع من موضعها) · وإحالتُه إن تلته ·
         وابتداؤه ووقفه بعلامات المصحف (`judge`: ✅ · 🔎 يُقرأ · ❌ ممنوع).
     (ب) لفظُ قرآنٍ بلا قوسين في صياغة السؤال نفسه (ما بين «» يُنزع — هو نصُّ الكتاب، فُحص في الكتب):
         · أربعُ كلماتٍ فأكثر بلفظها أو بتصرّف (`proseVerses` — كما فُحصت الكتب)
         · وثلاثُ كلماتٍ متتالية بلفظها لم يلتقطها الأوّل (الخياراتُ قصيرة: «إِنِّي عَبْدُ اللَّهِ»)
     (ج) ما يقتبسه الشرحُ بين «» موجودٌ في الكتاب بحرفه (`segGuard`) — فنزعُه في (ب) لا يُخفي شيئاً.

   يقرأ: `.tts-compare/audit/arabic-books.json` (الكتبُ الحيّة) · `.tts-compare/audit/quiz-library-all.json` (حقولُ الأسئلة الحيّة
         وبصمةُ كلٍّ) · المصحف (`r2` للتعرّف · `kfgqpc` للحرف).
   ويكتب: `arabic-library-quiz-quran.csv` (صفٌّ لكلّ موضع: العبارةُ وموضعُها في المصحف وحكمُها · يُرفع)
          `.tts-compare/quiz-quran.md` (ومع كلٍّ الحقلُ كلُّه والسؤال · لا يُرفع)
   ══════════════════════════════════════════════════════════ */

import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const T = await import(pathToFileURL(join(ROOT, 'supabase/functions/tts/core.js')));
const A = await import(pathToFileURL(join(ROOT, 'tools/arabic_library_audit.mjs')));
const Q = await import(pathToFileURL(join(ROOT, 'tools/arabic_library_quran_replace.mjs')));
const C = await import(pathToFileURL(join(ROOT, 'tools/arabic_library_quran_conditions.mjs')));
const F9 = await import(pathToFileURL(join(ROOT, 'tools/arabic_library_quran_conditions_fix.mjs')));
const md5 = s => createHash('md5').update(s, 'utf8').digest('hex');

/* ثلاثُ كلماتٍ متتالية بلفظها في آيةٍ واحدة (بهيكل `quoteSkeleton`) ⇒ أطولُ ما امتدّ منها */
function trigramRuns(index, n = 3, cap = 60){
  const V = [], map = new Map();
  for(const [key, raw] of index.verses){
    const sk = raw.map(T.quoteSkeleton), vi = V.push({ key, raw, sk }) - 1;
    for(let i = 0; i + n <= sk.length; i++){
      if(sk.slice(i, i + n).some(x => !x)) continue;
      const g = sk.slice(i, i + n).join('|');
      if(!map.has(g)) map.set(g, []);
      map.get(g).push([vi, i]);
    }
  }
  return text => {
    const out = [];
    for(const part of String(text ?? '').split(/\n+/)){
      const raw = part.split(/\s+/).filter(Boolean), sk = raw.map(T.quoteSkeleton);
      for(let i = 0; i + n <= sk.length; i++){
        if(sk.slice(i, i + n).some(x => !x)) continue;
        const hits = map.get(sk.slice(i, i + n).join('|')) || [];
        if(!hits.length || hits.length > cap) continue;
        let best = null;
        for(const [vi, j] of hits){
          let k = n; while(i + k < sk.length && j + k < V[vi].sk.length && sk[i + k] && sk[i + k] === V[vi].sk[j + k]) k++;
          if(!best || k > best.k) best = { vi, j, k };
        }
        const v = V[best.vi];
        out.push({ text: raw.slice(i, i + best.k).join(' '), where: v.key, from: best.j + 1, to: best.j + best.k, of: v.sk.length,
                   words: best.k, mushaf: v.raw.slice(best.j, best.j + best.k).join(' ') });
        i += best.k - 1;
      }
    }
    return out;
  };
}

async function main(){
  const A9 = join(ROOT, '.tts-compare', 'audit');
  const booksRaw = readFileSync(join(A9, 'arabic-books.json')), quizRaw = readFileSync(join(A9, 'quiz-library-all.json'));
  const books = new Map(JSON.parse(booksRaw).map(b => [b.id, b]));
  const rows = JSON.parse(quizRaw);
  const r2 = readFileSync(join(ROOT, '.tts-compare', 'quran', 'r2', 'quran-uthmani.txt'), 'utf8');
  const kf = readFileSync(join(ROOT, '.tts-compare', 'quran', 'kfgqpc', 'quran-hafs-kfgqpc.txt'), 'utf8');
  const index = T.quranIndex(r2, []), K = Q.kfgqpcVerses(kf), vg = A.verseGrams(index), tri = trigramRuns(index);
  console.log(`📚 الكتب ${books.size} · md5 ${md5(booksRaw)}`);
  console.log(`❓ الحقول ${rows.length} · الأسئلة ${new Set(rows.map(r => r.q)).size} · الكتب ${new Set(rows.map(r => r.l)).size} · md5 ${md5(quizRaw)}`);
  console.log(`📖 المصحف ${index.verses.size} آية · المجمع ${K.size} آية`);

  let badMd5 = 0;
  for(const r of rows) if(md5(r.x) !== r.m) badMd5++;
  if(badMd5){ console.error(`❌ ${badMd5} حقلاً بصمتُه غيرُ ما صُدّر`); process.exit(1); }

  const stem = new Map(rows.filter(r => r.f === 'stem').map(r => [r.q, r.x]));
  const out = [], md = [], tally = { quotes: 0, exact: 0, notExact: 0, cite: 0, judgeBad: 0, judgeRead: 0, pv: 0, tri: 0, seg: 0 };
  const where = r => `${r.l} · س${r.q} · ${r.f === 'stem' ? 'المتن' : r.f === 'ex' ? 'الشرح' : `الخيار ${r.p}${r.ok ? ' ✓' : ''}`}`;
  const title = l => books.get(l)?.title ?? '';
  const push = (r, row, note = '') => {
    out.push([r.l, books.get(r.l)?.level ?? '', title(r.l), r.q, r.k, r.f, r.f === 'opt' ? r.p : '', r.ok ? 'صحيح' : '', ...row]);
    md.push(`- **${where(r)}** — ${row[0]} · ${row[2]}${note ? ` · ${note}` : ''}`, `  - الحقل: ${r.x}`, ...(r.f !== 'stem' ? [`  - السؤال: ${stem.get(r.q) ?? ''}`] : []));
  };

  /* كلماتُ المجمع بحرفها: كلُّ موضعٍ في المصحف تقع فيه العبارةُ كلمةً كلمة (وقد تعبر آيتين متتاليتين) ⇒ [[{ s, a, from, to }, …], …]
     — فالعبارةُ المكرّرة («يَٰقَوۡمِ ٱعۡبُدُواْ ٱللَّهَ مَا لَكُم مِّنۡ إِلَٰهٍ غَيۡرُهُۥ…» في الأعراف وهود) تختلف علامةُ وقفها بموضعها،
     والبحثُ بالهيكل وحده يقع على أوّلها (قِيس: ثمانيةُ إنذاراتٍ كاذبة) */
  const ALL = [], first = new Map();
  for(const [key, words] of K){
    const [s, a] = key.split(':').map(Number);
    words.forEach((w, i) => { if(!first.has(w)) first.set(w, []); first.get(w).push(ALL.length); ALL.push({ w, s, a, i }); });
  }
  const kfFind = inner => {
    const ws = inner.split(/\s+/).filter(Boolean), hits = [];
    for(const p of first.get(ws[0]) || []){
      if(!ws.every((w, k) => ALL[p + k]?.w === w)) continue;
      const rs = [];
      for(let k = 0; k < ws.length; k++){
        const x = ALL[p + k], r = rs.at(-1);
        if(r && r.s === x.s && r.a === x.a) r.to = x.i; else rs.push({ s: x.s, a: x.a, from: x.i, to: x.i });
      }
      hits.push(rs);
    }
    return hits;
  };
  const judgeOf = rs => ({ start: C.judge(K.get(`${rs[0].s}:${rs[0].a}`), rs[0].from, rs[0].from).start,
                           end: C.judge(K.get(`${rs.at(-1).s}:${rs.at(-1).a}`), rs.at(-1).to, rs.at(-1).to).end });
  const label = rs => rs.map(r => `${r.s}:${r.a}`).join(' + ');
  /* موضعُ الآية بلا إحالة: حيث أحالها كتابُ الدرس (العبارةُ نفسُها أو ما يحويها بين قوسين بعدهما إحالة) */
  const bookCites = new Map();
  for(const [id, b] of books) bookCites.set(id, A.quotes(b.body ?? '').filter(q => q.cite));

  for(const r of rows){
    /* (أ) ما بين القوسين */
    for(const q of A.quotes(r.x)){
      tally.quotes++;
      const hits = kfFind(q.inner);
      const want = q.cite ? A.parseCite(q.cite)
        : (() => { const b = (bookCites.get(r.l) || []).find(x => x.inner.includes(q.inner)); return b ? A.parseCite(b.cite) : null; })();
      const inCite = want?.s ? hits.filter(rs => rs.every(x => x.s === want.s && x.a >= want.from && x.a <= want.to)) : [];
      const pick = inCite.length ? inCite : hits;
      const js = pick.map(judgeOf), sig = new Set(js.map(j => `${j.start[0]}${j.end[0]}`));
      const j = js[0] ?? null, exact = hits.length > 0;
      const citeOk = !q.cite || inCite.length > 0;
      if(exact) tally.exact++; else tally.notExact++;
      if(!citeOk) tally.cite++;
      if(j && (j.start[0] === '❌' || j.end[0] === '❌')) tally.judgeBad++;
      else if(j && (j.start[0] === '🔎' || j.end[0] === '🔎')) tally.judgeRead++;
      const v = exact ? null : A.verseCheck(index, q.inner, q.cite);
      const problem = !exact ? `ليست كلماتِ المجمع بحرفها (${v.verdict})`
        : !citeOk ? 'الإحالةُ لا تطابق موضعَها' : j && (j.start[0] === '❌' || j.end[0] === '❌') ? 'ابتداءٌ أو وقفٌ ممنوع'
        : sig.size > 1 ? `موضعُها يلتبس: ${pick.map(label).join(' · ')}` : '';
      if(problem || (j && (j.start[0] !== '✅' || j.end[0] !== '✅')))
        push(r, ['بين القوسين', q.inner, exact ? label(pick[0]) : v.where || '', q.cite || (want ? '(من الكتاب)' : ''), problem || '—',
                 j ? `① ${j.start.join(' ')} · ② ${j.end.join(' ')}` : '', '', exact ? '' : v.mushaf]);
    }
    /* (ب) بلا قوسين — صياغةُ السؤال نفسه (ما بين «» نصُّ الكتاب) */
    const own = r.x.replace(/«[^»]*»/g, '\n');
    const pv = A.proseVerses(vg, own), taken = new Set();
    for(const h of pv){
      tally.pv++;
      push(r, ['بلا قوسين', h.text, `${h.where} (${h.from}–${h.to} من ${h.of})`, '', h.advice,
               h.exact ? 'بلفظه' : `بتصرّف: ${[...h.added.map(x => '+' + x), ...h.dropped.map(x => '−' + x), ...h.changed].join(' · ')}`, h.ctx, h.mushaf]);
      for(const w of h.text.split(/\s+/)) taken.add(T.quoteSkeleton(w));
    }
    const stripped = own.replace(/﴿[^﴾]*﴾/g, '\n').replace(/\[[^\]\n]*\]/g, '\n');
    for(const h of tri(stripped)){
      if(h.text.split(/\s+/).every(w => taken.has(T.quoteSkeleton(w)))) continue;
      tally.tri++;
      push(r, ['بلا قوسين (ثلاثٌ فأكثر)', h.text, `${h.where} (${h.from}–${h.to} من ${h.of})`, '', '', 'بلفظه', '', h.mushaf]);
    }
    /* (ج) ما يقتبسه الشرحُ من الكتاب */
    if(r.f === 'ex') for(const bad of F9.segGuard(r.x, books.get(r.l)?.body ?? '')){
      tally.seg++;
      push(r, ['اقتباسُ الشرح', bad, '', '', 'ليس في الكتاب بحرفه', '', '', '']);
    }
  }

  const head = ['id', 'المستوى', 'العنوان', 'السؤال', 'نوعُه', 'الحقل', 'الخيار', 'صحيح', 'الموضع', 'العبارة', 'في المصحف', 'الإحالة',
                'الحكم', 'الابتداء والوقف · أو اللفظ', 'السياق', 'كلماتُ المجمع · أو المصحف'];
  const esc = v => { const s = String(v ?? ''); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  writeFileSync(join(ROOT, 'arabic-library-quiz-quran.csv'), '﻿' + [head, ...out].map(r => r.map(esc).join(',')).join('\n') + '\n');
  writeFileSync(join(ROOT, '.tts-compare', 'quiz-quran.md'), ['# القرآنُ في أسئلة المكتبة — مواضعُ تُقرأ', '', ...md, ''].join('\n'));

  console.log(`\n(أ) بين القوسين: ${tally.quotes} · كلماتُ المجمع بحرفها ${tally.exact} · غيرُها ${tally.notExact} · إحالةٌ تخالف ${tally.cite}`);
  console.log(`    ابتداءٌ أو وقفٌ ❌ ${tally.judgeBad} · 🔎 يُقرأ ${tally.judgeRead}`);
  console.log(`(ب) بلا قوسين: أربعٌ فأكثر ${tally.pv} · وثلاثٌ بلفظها ${tally.tri}`);
  console.log(`(ج) اقتباسُ الشرح ليس في الكتاب: ${tally.seg}`);
  console.log(`\n✅ arabic-library-quiz-quran.csv (${out.length} صفّاً) · .tts-compare/quiz-quran.md`);
}

if(process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
