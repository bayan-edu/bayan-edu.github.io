/* ══════════════════════════════════════════════════════════
   القائلُ قبل الآية في كتب «مكتبة بيان» (ع٩ · ٨ ديسمبر · الشرطُ ④) — قراءةٌ وحدها، لا تكتب في القاعدة.

   لماذا: فحصُ القائل في 3120 · 3125 (طلبُ المالك «نعم، افحص القائل في 3120 و3125») وجد الخطأ في وجهيه، ولم يُلتقط
   في مراجعة الشروط (`arabic_library_quran_conditions.mjs` يعرض الإطارَ ولا يحكم):
     أ) «قَالَ اللَّهُ:» قبل آيةٍ هي قولُ غيره بلا «قال» فيها (3120 ¶10 · يس 21 تتمّةُ قول الرجل) ⇐ يُقرأ الأمرُ خطاباً من الله.
     ب) «قَالَ [فلان]:» قبل آيةٍ أوّلُها حكايةُ الله («قِيلَ … قَالَ …» · 3125 ¶14) ⇐ صار فلانٌ يحكي نفسَه بضمير الغائب.
   فيُعرض كلُّ مقتبَسٍ بين ﴿ ﴾ وإطارُه، ويُعلَّم ما يشبه أحدَ الوجهين — والحكمُ بالعين.

   التشغيل:  node tools/arabic_library_speaker.mjs [--books=.tts-compare/audit/arabic-books-399.json]
   يكتب:    `.tts-compare/speaker.md` (الإطارُ نثرُ الكتب · لا يُرفع) — ويطبع العدّ.
   ══════════════════════════════════════════════════════════ */
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const T = await import(pathToFileURL(join(ROOT, 'supabase/functions/tts/core.js')));
const A = await import(pathToFileURL(join(ROOT, 'tools/arabic_library_audit.mjs')));
const bare = w => A.plain(w).replace(/[^\p{L}]/gu, '');

const GOD = /(?:^|\s)[وف]?(?:قال|يقول|قول|قوله)\s+(?:الله|تعالي|سبحانه|ربنا|الحق|ربه)|في\s+كتابه|انزل\s+الله|اخبر(?:نا)?\s+الله|حكي\s+الله|(?:^|\s)[وف]?قال\s+تعالي/;
const SAYW = /^[وف]?(?:قال|قالت|قالوا|قالا|سال|سالها|ساله|سالهم|دعا|نادي|اجاب|اجابت|رد|ردت|يقول|تقول|يقولون|قائلا)$/;
const NARR = /^[وف]?(?:قال|قالت|قالوا|قالا|قيل|نادي|ناديه|ناديها|ناديهم|يقول|يقولون|اذ|واذ|فلما|ولما|لما)$/;
const SPEECH_V = /^[وف]?(?:قال|قالت|قالوا|قالا|قلنا|قيل|نادي|ناديه|ناديهم|يقول|يقولون|تقول)$/;

const r2 = T.quranIndex(readFileSync(join(ROOT, '.tts-compare/quran/r2/quran-uthmani.txt'), 'utf8'), []).verses;
const sk = new Map([...r2].map(([k, w]) => [k, w.map(T.quoteSkeleton)]));
const keys = [...r2.keys()], at = new Map(keys.map((k, i) => [k, i]));

/* المقتبَس ⇒ [key, j] أوّلُ موضعٍ تتطابق فيه كلماتُه الأولى (حتى ستّ) */
function locate(inner){
  const q = inner.split(/\s+/).filter(Boolean).map(T.quoteSkeleton).filter(Boolean).slice(0, 6);
  for(const [key, s] of sk) for(let j = 0; j + q.length <= s.length; j++) if(q.every((x, t) => s[j + t] === x)) return [key, j];
  const q3 = q.slice(0, 3);
  for(const [key, s] of sk) for(let j = 0; j + q3.length <= s.length; j++) if(q3.every((x, t) => s[j + t] === x)) return [key, j];
  return null;
}

const arg = process.argv.find(a => a.startsWith('--books='));
const books = JSON.parse(readFileSync(arg ? arg.slice(8) : join(ROOT, '.tts-compare/audit/arabic-books-399.json'), 'utf8'));
const out = { a: [], b: [], all: 0, god: 0, person: 0, none: 0, lost: [] };
const md = ['# القائلُ قبل الآية — للمراجعة', ''];
for(const b of books){
  if(!b.body) continue;
  b.body.split(/\n\n/).forEach((para, pi) => {
    for(const q of A.quotes(para)){
      out.all++;
      const frameW = para.slice(0, q.at).replace(/﴿[^﴾]*﴾/g, ' ').replace(/\[[^\]\n]*\]/g, ' ').split(/\s+/).filter(Boolean).slice(-9);
      const frame = frameW.join(' '), fp = frameW.map(bare).join(' ');
      const who = GOD.test(fp) ? 'god' : frameW.some(w => SAYW.test(bare(w))) ? 'person' : 'none';
      out[who]++;
      const loc = locate(q.inner);
      if(!loc){ out.lost.push(`${b.id} ¶${pi + 1}`); continue; }
      const [key, j] = loc, words = r2.get(key);
      const first = bare(words[j]);
      /* ما قبل المقتبَس في المصحف: بقيّةُ آيته وآيتان قبلها */
      const prev = [...(at.get(key) >= 2 ? r2.get(keys[at.get(key) - 2]) : []), ...(at.get(key) >= 1 ? r2.get(keys[at.get(key) - 1]) : []), ...words.slice(0, j)];
      const lastSay = prev.map(bare).map((w, i) => SPEECH_V.test(w) ? i : -1).filter(i => i >= 0).at(-1);
      const tail = lastSay >= 0 ? prev.slice(lastSay).join(' ') : '';
      const row = `- **${b.id} ¶${pi + 1}** [${key}:${j + 1}] … ${frame} ﴿${q.inner.split(/\s+/).slice(0, 8).join(' ')}${q.inner.split(/\s+/).length > 8 ? ' …' : ''}﴾` + (tail ? `  ⟵ قبله في المصحف: «${tail.split(' ').slice(0, 10).join(' ')}»` : '');
      (out[who + 'Rows'] ??= []).push(row);
      if(who === 'person' && NARR.test(first)) out.b.push(row);
      else if(who === 'god' && !NARR.test(first) && tail && !words.slice(j).some(w => SPEECH_V.test(bare(w)))) out.a.push(row);
    }
  });
}
md.push(`## أ) «قال الله» قبل آيةٍ قبلها في المصحف فعلُ قولٍ ولا «قال» فيها — ${out.a.length}`, '', ...out.a, '',
        `## ب) «قال فلان» قبل آيةٍ أوّلُها حكاية («قيل» · «قال» …) — ${out.b.length}`, '', ...out.b, '',
        `## ج) كلُّ ما أُسند إلى قائلٍ غير الله — ${out.person} (يُقرأ: أهو قولُه في المصحف؟)`, '', ...(out.personRows ?? []), '',
        `## د) بلا فعل قولٍ قبله — ${out.none}`, '', ...(out.noneRows ?? []), '');
writeFileSync(join(ROOT, '.tts-compare/speaker.md'), md.join('\n') + '\n');
console.log(`﴿﴾ ${out.all} · إطارُها: الله ${out.god} · قائلٌ غيرُه ${out.person} · بلا فعل قول ${out.none} · لم يُحدَّد موضعُه ${out.lost.length} ${out.lost.join(' ')}`);
console.log(`أ) ${out.a.length} · ب) ${out.b.length} ⇐ .tts-compare/speaker.md`);
