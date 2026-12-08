/* ══════════════════════════════════════════════════════════
   الأقوالُ القصيرةُ بلفظ القرآن في كتب «مكتبة بيان» (ع٩ · ٨ ديسمبر) — قراءةٌ وحدها، لا تكتب في القاعدة.

   لماذا: طلبُ المالك «نعم، افحص المكتبة كلها» على ثغرةٍ ظهرت في فحص القائل (3120 · 3125): فحصُ `396`
   (`proseVerses` في `arabic_library_audit.mjs`) لا يلتقط ما دون أربع كلمات (`c.length < 4`)، ففاته قولُ مؤمن يس
   «يَا لَيْتَ قَوْمِي يَعْلَمُونَ» (3120 ¶15) وهو ثلاث. وحكمُ `396`: القولُ على لسان قائلٍ بلفظٍ يُسمع قرآناً ⇐ نصُّ المصحف
   بين قوسين، أو يُصاغ بغير لفظه · والعبارةُ القصيرةُ في السرد تبقى.

   ما يُقاس: في النثر خارج ﴿ ﴾ والإحالات، كلُّ كلمتين أو ثلاثٍ متتاليةٍ في جملةٍ فيها قولٌ قبلها (فعلُ قولٍ أو دعاءٍ أو نداء،
   أو نقطتان، أو «يا» في أوّلها، أو علامةُ تنصيص) — هيكلُها هيكلُ كلماتٍ متتاليةٍ في آية (`T.quoteSkeleton` · «يا» النداءِ
   موصولةٌ بما بعدها كما في المصحف). ولكلّ موضع: الآياتُ التي فيها اللفظ وعددُها (الأقلُّ أخصّ)، وهل سورتُها من سور الكتاب
   (إحالاتُه وسطرُ مصدره ⇐ قولُ صاحب القصّة بلفظه)، وهل قائلُه منسوبٌ إلى الله.
   والحكمُ بعدها للمراجع بالعين: ما يُسمع قرآناً ⇐ يُقوَّس أو يُصاغ · وما هو كلامُ الناس المعتاد («لَا تَخَفْ» · «بِسْمِ اللَّهِ») ⇐ يبقى.

   ولا يُعاد هنا ما بلغ أربع كلماتٍ فأكثر: ذاك فحصُ `396` (`arabic-library-prose-verses.csv`) — ويُعدّ ما لم يكن فيه للعلم.

   التشغيل:  node tools/arabic_library_short_speech.mjs [--books=.tts-compare/audit/arabic-books-399.json]
   يقرأ:    الكتب (مصفوفةُ `arabic_library_audit.mjs`) · `audit/library-summaries.json` · `.tts-compare/quran/r2/quran-uthmani.txt`
            (للمطابقة) · `.tts-compare/quran/kfgqpc/quran-hafs-kfgqpc.txt` (نصُّ المجمع للعرض، كلمةً بكلمة كالأوّل).
   يكتب:    `arabic-library-short-speech.csv` (يُرفع: مقاطعُ قصيرة كأخواته) · `.tts-compare/short-speech.md` (للمراجعة · لا يُرفع).
   ══════════════════════════════════════════════════════════ */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const T = await import(pathToFileURL(join(ROOT, 'supabase/functions/tts/core.js')));
const A = await import(pathToFileURL(join(ROOT, 'tools/arabic_library_audit.mjs')));
const { plain, parseCite, quotes } = A;

const md5 = b => createHash('md5').update(b).digest('hex');
const bare = w => plain(w).replace(/[^\p{L}]/gu, '');

/* القولُ قبل الموضع في جملته: فعلُ قولٍ أو دعاءٍ أو نداء (ويُقبل الواو والفاء قبله) */
const SAY = /^[وف]?(?:قال|قالت|قالوا|قالا|قلن|قل|قولي|قولوا|يقول|تقول|يقولون|يقولان|اقول|نقول|سيقول|نادي|ناداه|ناداها|ناداهم|ينادي|دعا|دعت|دعوا|يدعو|تدعو|ادعو|صاح|صرخ|هتف|همس|اجاب|اجابه|اجابت|اجابوا|رد|ردت|ردوا|سال|سالت|سالوا|يسال|خاطب|خاطبه|خاطبهم|تمتم|ردد|ناجي|تضرع|ابتهل|استغاث|استغفر|سبح|كبر|حمد|اعلن|صاحوا|قائلا|قائله|قائلين|متسائلا|مرددا|داعيا|منادیا|مناديا|ساله|سالهم|قالها)$/;
const GOD = /^(?:الله|تعالي|سبحانه|ربنا|ربه|ربي|ربك)$/;
const SAY_GOD_VERB = /^[وف]?(?:قال|يقول|قول|قوله|اخبر|اخبرنا|حكي|ذكر)$/;

/* كلمتان واحدة أو بينهما حرفٌ واحد (والكلمةُ ثلاثةُ أحرفٍ فأكثر) */
function near(a, b){
  if(a === b) return true;
  if(Math.min(a.length, b.length) < 3 || Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0, d = 0;
  while(i < a.length && j < b.length){
    if(a[i] === b[j]){ i++; j++; continue; }
    if(++d > 1) return false;
    if(a.length > b.length) i++; else if(b.length > a.length) j++; else { i++; j++; }
  }
  return d + (a.length - i) + (b.length - j) <= 1;
}

/* المصحف: هيكلُ كلّ كلمة، والكلمتان والثلاث ⇒ مواضعُها */
function mushaf(){
  const r2 = readFileSync(join(ROOT, '.tts-compare/quran/r2/quran-uthmani.txt'));
  const kf = readFileSync(join(ROOT, '.tts-compare/quran/kfgqpc/quran-hafs-kfgqpc.txt'));
  const index = T.quranIndex(r2.toString('utf8'), []);
  const kfIndex = T.quranIndex(kf.toString('utf8'), []);
  const sk = new Map(), grams = new Map();
  for(const [key, raw] of index.verses){
    const s = raw.map(T.quoteSkeleton);
    sk.set(key, s);
    for(let j = 0; j + 2 <= s.length; j++){
      if(!s[j] || !s[j + 1]) continue;
      const g = s[j] + '|' + s[j + 1];
      let l = grams.get(g);
      if(!l) grams.set(g, l = []);
      l.push([key, j]);
    }
  }
  return { r2md5: md5(r2), kfmd5: md5(kf), verses: index.verses, kf: kfIndex.verses, sk, grams };
}

/* مواضعُ تسلسلٍ من الهياكل في المصحف ⇒ [[key, j]] */
function where(M, seq){
  const out = [];
  for(const [key, j] of M.grams.get(seq[0] + '|' + seq[1]) ?? []){
    const s = M.sk.get(key);
    if(seq.every((x, t) => s[j + t] === x)) out.push([key, j]);
  }
  return out;
}

/* الفقرةُ ⇒ جملٌ من كلمات (و«يا» النداءِ موصولةٌ بما بعدها) — الآياتُ المقوَّسة والإحالاتُ حدُّ جملة */
function sentences(para){
  const text = para.replace(/﴿[^﴾]*﴾/g, ' ¶ ').replace(/\[[^\]\n]*\]/g, ' ¶ ');
  const toks = [];
  for(const w of text.split(/\s+/).filter(Boolean)){
    if(w === '¶'){ if(toks.length) toks.at(-1).end = true; continue; }
    const t = { w, k: T.quoteSkeleton(w), b: bare(w), end: /[.!؟?؛…]["»”]?$/.test(w), colon: /[:：]["»”]?$/.test(w), open: /^[«"“]/.test(w) };
    const p = toks.at(-1);
    if(p && p.b === 'يا' && !p.end && !p.colon && t.k){ p.w += ' ' + w; p.k += t.k; p.b += t.b; p.end = t.end; p.colon = t.colon; }
    else toks.push(t);
  }
  const out = [];
  let cur = [];
  for(const t of toks){ cur.push(t); if(t.end){ out.push(cur); cur = []; } }
  if(cur.length) out.push(cur);
  return out;
}

/* سورُ الكتاب: ما يحيل إليه نصُّه وسطرُ مصدره */
function surahsOf(body, summary){
  const s = new Set();
  for(const q of quotes(body)) for(const r of [parseCite(q.cite)].flat()) if(r?.s) s.add(r.s);
  for(const m of String(body ?? '').matchAll(/\[([^\]\n]{1,40})\]/g)) { const r = parseCite('[' + m[1] + ']'); if(r?.s) s.add(r.s); }
  for(const part of String(summary ?? '').split(/[،,؛]/)){
    const m = part.match(/سورة\s+([^\s(:0-9٠-٩]+(?:\s+[^\s(:0-9٠-٩]+)?)\s*[(:]?\s*([0-9٠-٩]+)?/);
    if(m){ const r = parseCite(`[${m[1]}: ${m[2] ?? 1}]`); if(r?.s) s.add(r.s); }
  }
  return s;
}

export function scan(M, books, summaries){
  const rows = [];
  for(const b of books){
    if(!b.body) continue;
    const sur = surahsOf(b.body, summaries.get(b.id));
    b.body.split(/\n\n/).forEach((para, pi) => {
      for(const S of sentences(para)){
        /* أين يبدأ القول في الجملة: بعد النقطتين أو علامة التنصيص إن وُجدتا — وما قبلهما إطارُه («قَالَ اللَّهُ تَعَالَى:»
           · «دَعَا زَكَرِيَّا رَبَّهُ:») لا قولُه · وبلا نقطتين: بعد فعل القول وحده (قال · يقول …)، لا بعد «دعا» و«نادى» وأخواتهما
           («دَعَا هُودٌ قَوْمَهُ إِلَى عِبَادَةِ اللَّهِ» سردٌ) · وجملةٌ أوّلُها «يا» النداء قولٌ */
        let say = -1, god = false;
        const verb = S.findIndex(t => SAY.test(t.b));
        const mark = S.findIndex((t, i) => i >= Math.max(0, verb) && (t.colon || t.open));
        if(mark >= 0) say = S[mark].open && !S[mark].colon ? mark : mark + 1;
        else if(verb >= 0 && /^[وف]?(?:قال|قالت|قالوا|قالا|قلن|يقول|تقول|يقولون|يقولان|قائلا|قائله|قائلين)$/.test(S[verb].b)) say = verb + 1;
        else if(S[0] && /^يا/.test(S[0].b) && S[0].b.length > 2) say = 0;
        if(say < 0) continue;
        if(verb >= 0) god = SAY_GOD_VERB.test(S[verb].b) && S.slice(verb + 1, verb + 3).some(x => GOD.test(x.b));
        const k = S.map(t => t.k);
        let i = say;
        while(i + 1 < S.length){
          if(!k[i] || !k[i + 1]){ i++; continue; }
          /* أطولُ تسلسلٍ من i في آية */
          let L = 1, at = [];
          for(let n = 2; i + n <= S.length && k[i + n - 1]; n++){
            const w = where(M, k.slice(i, i + n));
            if(!w.length) break;
            L = n; at = w;
          }
          if(L < 2){ i++; continue; }
          /* ويمتدّ بعد ذلك على فرق حرفٍ واحد في كلمةٍ من ثلاثة أحرف («أَتَوَكَّأُ» ⇐ «أَتَوَكَّؤُاْ») — وهو ما يفوت فحصَ `396`:
             بذرتُه ثلاثُ كلماتٍ متطابقة، فما تغيّرت كلمتُه الثالثة لم يُبذر */
          let fuzzy = 0;
          {
            const [key0, j0] = at[0], s0 = M.sk.get(key0);
            let n = L;
            while(i + n < S.length && j0 + n < s0.length && k[i + n] && near(k[i + n], s0[j0 + n])){ n++; fuzzy++; }
            if(fuzzy){ L = n; at = [at[0]]; }
          }
          if(L <= 3 || fuzzy){
            const keys = [...new Set(at.map(([key]) => key))];
            const inStory = keys.filter(key => sur.has(+key.split(':')[0]));
            const [key, j] = (inStory.length ? at.filter(([x]) => inStory.includes(x)) : at)[0];
            rows.push({
              id: b.id, level: b.level, title: b.title, p: pi + 1, words: L,
              text: S.slice(i, i + L).map(t => t.w).join(' '),
              before: S.slice(Math.max(0, i - 6), i).map(t => t.w).join(' '),
              after: S.slice(i + L, i + L + 4).map(t => t.w).join(' '),
              verses: keys.length, story: inStory.length > 0, god, fuzzy,
              key, mushaf: M.kf.get(key).slice(j, j + L).join(' '),
              keys: keys.slice(0, 6).join(' · ') + (keys.length > 6 ? ` · و${keys.length - 6}` : ''),
            });
          }
          i += L;
        }
      }
    });
  }
  return rows;
}

async function main(){
  const arg = process.argv.find(a => a.startsWith('--books='));
  const booksFile = arg ? arg.slice(8) : join(ROOT, '.tts-compare/audit/arabic-books-399.json');
  if(!existsSync(booksFile)){ console.error(`❌ لا ملفَّ كتب: ${booksFile}`); process.exit(1); }
  const raw = readFileSync(booksFile), books = JSON.parse(raw);
  const summaries = new Map(JSON.parse(readFileSync(join(ROOT, '.tts-compare/audit/library-summaries.json'), 'utf8')).map(r => [r.id, r.summary]));
  const M = mushaf();
  console.log(`📚 الكتب ${books.length} · md5 ${md5(raw)}\n📖 المصحف ${M.verses.size} آية · r2 ${M.r2md5} · المجمع ${M.kfmd5}`);
  const rows = scan(M, books, summaries);
  const esc = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const head = ['id', 'المستوى', 'العنوان', 'الفقرة', 'كلمات', 'اللفظ في الكتاب', 'ما قبله', 'ما بعده', 'آياتٌ فيها اللفظ', 'من سور الكتاب', 'منسوبٌ إلى الله', 'بفرق حرف', 'الموضع', 'نصُّ المجمع', 'مواضعُ أخرى'];
  const csv = [head.join(','), ...rows.map(r => [r.id, r.level, r.title, r.p, r.words, r.text, r.before, r.after, r.verses, r.story ? 'نعم' : '', r.god ? 'نعم' : '', r.fuzzy || '', r.key, r.mushaf, r.keys].map(esc).join(','))];
  writeFileSync(join(ROOT, 'arabic-library-short-speech.csv'), '﻿' + csv.join('\n') + '\n');
  const md = ['# الأقوالُ القصيرةُ بلفظ القرآن — للمراجعة', '', `${rows.length} موضعاً في ${new Set(rows.map(r => r.id)).size} كتاباً`, ''];
  for(const r of [...rows].sort((x, y) => (y.story - x.story) || (x.verses - y.verses) || (x.id - y.id))){
    md.push(`- **${r.id} ¶${r.p}** ${r.story ? '📖' : ''}${r.god ? '🕋' : ''}${r.fuzzy ? '〰️' : ''} (${r.verses} آية · ${r.key}) … ${r.before} 【${r.text}】 ${r.after} … ⇐ ﴿${r.mushaf}﴾`);
  }
  writeFileSync(join(ROOT, '.tts-compare/short-speech.md'), md.join('\n') + '\n');
  console.log(`🔎 ${rows.length} موضعاً في ${new Set(rows.map(r => r.id)).size} كتاباً · من سور الكتاب ${rows.filter(r => r.story).length} · منسوبٌ إلى الله ${rows.filter(r => r.god).length}`);
  const dist = {}; for(const r of rows){ const b = r.verses === 1 ? '1' : r.verses <= 3 ? '2–3' : r.verses <= 10 ? '4–10' : '>10'; dist[b] = (dist[b] ?? 0) + 1; }
  console.log('📊 آياتٌ فيها اللفظ:', dist);
}

if(process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
