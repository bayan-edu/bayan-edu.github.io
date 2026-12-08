/* ══════════════════════════════════════════════════════════
   عناوينُ «مكتبة بيان» (ع٩ · ٧ ديسمبر) — طلبُ المالك: «نعم افحصها وراعي مقام الأنبياء في التسمية».
   قراءةٌ وحدها: لا يكتب في القاعدة شيئاً.

   العنوانُ في القاعدة ثلاثُ نسخ: `lessons.title` · `items.title` (مادّةُ النصّ) · `quizzes.title`، ومعه `lessons.summary`
   (سطرُ المصدر: «سورة … (…)»). ويفحص هنا أربعة:
     ① العنوانُ وما تحته: نبيٌّ في العنوان لا يُذكر في النصّ ⇐ ❌ · وكلماتُ العنوان التي لا أثرَ لها في النصّ (نسبةٌ دون النصف ⇐ 🔎).
     ② سطرُ المصدر وما يحيل إليه النصّ: سورُ الإحالات في النصّ [السورة: الآية] لا تلتقي بسور سطر المصدر ⇐ ❌.
     ③ مقامُ الأنبياء في التسمية: كلُّ نبيٍّ يُسمّى في العنوان يتبعه «عَلَيْهِ السَّلَامُ» (أو «عَلَيْهِمَا/عَلَيْهِمُ» بعد اسمين
        فأكثر، و«ﷺ» لنبيّنا) ⇐ وإلّا 🔎 · ومن سُمّي «عَلَيْهِ السَّلَامُ» ولم تثبت نبوّتُه ⇐ ❌ (العُزَير: «ما أدري أعُزَيرٌ نبيٌّ هو
        أم لا» — أبو داود 4674).
     ④ لفظُ القرآن في العنوان: ثلاثُ كلماتٍ فأكثر متّصلةٌ بلفظ آية ⇐ تُعرض (اقتباسٌ قصيرٌ جائز، أو قولُ قائلٍ بلفظ آية).

   يقرأ: `.tts-compare/audit/arabic-books.json` (الكتبُ الحيّة) · `audit/library-summaries.json` (سطرُ المصدر) · المصحف.
   ويكتب: `arabic-library-titles.csv` (العناوينُ وما وُجد · يُرفع) · `.tts-compare/titles.md` (ومعه أوّلُ النصّ · لا يُرفع).
   ══════════════════════════════════════════════════════════ */
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const T = await import(pathToFileURL(join(ROOT, 'supabase/functions/tts/core.js')));
const A9 = join(ROOT, '.tts-compare/audit');

/* الأنبياءُ الخمسةُ والعشرون بهيكل الحروف (بلا حركات · أ إ آ ٱ = ا · ى = ي) */
export const PROPHETS = ['ادم', 'ادريس', 'نوح', 'هود', 'صالح', 'ابراهيم', 'لوط', 'اسماعيل', 'اسحاق', 'يعقوب', 'يوسف', 'ايوب',
  'شعيب', 'موسي', 'هارون', 'ذوالكفل', 'داود', 'سليمان', 'الياس', 'اليسع', 'يونس', 'زكريا', 'يحيي', 'عيسي', 'محمد'];
/* من يُذكر بالسلام ولم تثبت نبوّتُه، أو تُختلَف فيها */
export const NOT_ESTABLISHED = { 'العزير': 'لم تثبت نبوّتُه: «ما أدري أعُزَيرٌ نبيٌّ هو أم لا» (أبو داود 4674)، والقرآنُ لم يسمِّ صاحبَ القرية (البقرة 259)',
  'عزير': 'لم تثبت نبوّتُه (أبو داود 4674)', 'لقمان': 'حكيمٌ لا نبيٌّ عند الجمهور', 'الخضر': 'مختلَفٌ في نبوّته', 'ذوالقرنين': 'ملكٌ صالحٌ لا نبيٌّ عند الجمهور' };

const sk = w => T.skeleton(w);
const tokens = s => String(s).normalize('NFC').split(/[\s:،؛.!؟()«»\-–—]+/).map(sk).filter(Boolean);
const nameOf = t => {                     // «وَإِسْمَاعِيلُ» · «لِعُثْمَانَ» · «نُوحاً»
  for(const x of [t, t.replace(/^[وفبلك]/, ''), t.replace(/ا$/, ''), t.replace(/^[وفبلك]/, '').replace(/ا$/, '')])
    if(PROPHETS.includes(x)) return x;
  return null;
};
const STOP = new Set(['عليه', 'عليها', 'عليهما', 'عليهم', 'السلام', 'في', 'من', 'الي', 'علي', 'عن', 'مع', 'بين', 'كل', 'التي', 'الذي', 'الذين', 'ما', 'لا', 'يا', 'هل', 'او', 'ام']);
const stem = t => t.replace(/^[وفبلك]?ال/, '').replace(/^[وف]/, '').replace(/[هة]$/, '').replace(/ا$/, '');
const surahKey = s => sk(s).replace(/^ال/, '').replace(/ة$/, 'ه');

export function honor(title){
  /* التسليمُ يعمّ ما قبله من الأسماء: «عَلَيْهِ» الاسمَ الأقرب · «عَلَيْهِمَا» الاسمين الأقربين · «عَلَيْهِمْ» ما قبله كلَّه —
     «إِبْرَاهِيمُ وَإِسْمَاعِيلُ عَلَيْهِمَا السَّلَامُ» · «زَكَرِيَّا وَبِشَارَةُ يَحْيَى عَلَيْهِمَا السَّلَامُ» */
  const tk = tokens(title), out = [], names = [];
  for(let i = 0; i < tk.length; i++){
    const n = tk[i] === 'ذو' && tk[i + 1] === 'الكفل' ? 'ذوالكفل' : nameOf(tk[i]);
    if(!n) continue;
    if(tk[i - 1] === 'بن' || tk[i + 1] === 'بن' || /^(ابي|ابو|ابا|ام)$/.test(tk[i - 1] ?? '')) { out.push({ n, ok: true, why: 'اسمُ رجلٍ («بن» · «أبو»)' }); continue; }
    const prev = tk.slice(Math.max(0, i - 2), i).join(' ');
    names.push({ n, at: i, ok: n === 'محمد' && /ﷺ/.test(title), prev });
  }
  for(let h = 0; h < tk.length; h++){
    const k = { 'عليه': 1, 'عليهما': 2, 'عليهم': Infinity }[tk[h]];
    if(!k || tk[h + 1] !== 'السلام') continue;
    const open = names.filter(x => x.at < h && !x.ok).reverse();
    open.slice(0, k).forEach(x => { x.ok = true; });
  }
  for(const x of names)
    out.push({ n: x.n, ok: x.ok, why: x.ok ? '' : x.prev === 'نبي الله' ? 'نبيُّ الله بلا «عليه السلام»' : 'بلا «عليه السلام»' });
  const seen = new Set();
  for(const [w, why] of Object.entries(NOT_ESTABLISHED)){
    const k = tk.findIndex(t => t === w || stem(t) === stem(w));
    if(k >= 0 && seen.has(k)) continue; if(k >= 0) seen.add(k);
    if(k >= 0 && tk[k + 1]?.startsWith('علي') && tk[k + 2] === 'السلام') out.push({ n: w, ok: false, why: `«عليه السلام» ومن سُمّي ${why}`, bad: true });
  }
  return out;
}

export function quranRuns(title, V){
  const w0 = String(title).normalize('NFC').split(/\s+/).filter(Boolean), w = [];
  for(let i = 0; i < w0.length; i++) w.push(T.quoteSkeleton(w0[i]) === 'ي' && w0[i + 1] ? w0[i] + ' ' + w0[++i] : w0[i]);   // «يَا لَيْتَ» = «يَٰلَيۡتَ»
  const q = w.map(x => T.quoteSkeleton(x.replace(' ', ''))), hits = [];
  for(let i = 0; i + 3 <= q.length; i++) for(const v of V) for(let j = 0; j + 3 <= v.sk.length; j++)
    if(q[i] && q[i] === v.sk[j] && q[i + 1] === v.sk[j + 1] && q[i + 2] === v.sk[j + 2]){
      let n = 3; while(q[i + n] && q[i + n] === v.sk[j + n]) n++;
      hits.push({ at: i, n, k: v.k, words: w.slice(i, i + n).join(' ') });
    }
  const best = new Map();
  for(const h of hits) if(!best.has(h.words) || best.get(h.words).n < h.n) best.set(h.words, h);
  return [...best.values()];
}

export async function main(){
  const books = JSON.parse(readFileSync(join(A9, 'arabic-books.json'), 'utf8')).sort((a, b) => a.id - b.id);
  const summ = new Map(JSON.parse(readFileSync(join(A9, 'library-summaries.json'), 'utf8')).map(r => [r.id, r.summary]));
  const index = T.quranIndex(readFileSync(join(ROOT, '.tts-compare/quran/r2/quran-uthmani.txt'), 'utf8'), []);
  const V = [...index.verses].map(([k, raw]) => ({ k, sk: raw.map(T.quoteSkeleton) }));

  const rows = [], md = ['# عناوينُ المكتبة — الفحص (قراءةٌ وحدها)', ''];
  for(const b of books){
    const body = b.body ?? '', bsk = ' ' + tokens(body).join(' ') + ' ', flags = [];
    /* ① */
    const tk = tokens(b.title);
    const named = honor(b.title);
    if(!body) flags.push('ℹ️ لا نصَّ تحت العنوان (لا مادّةَ نصٍّ في القاعدة) — لا يُفحص ① ولا ②');
    for(const x of named) if(body && !x.why?.startsWith('اسمُ') && !bsk.includes(x.n)) flags.push(`❌① «${x.n}» في العنوان ولا يُذكر في النصّ`);
    const content = tk.filter(t => !STOP.has(t) && stem(t).length >= 3 && !nameOf(t));
    const found = content.filter(t => bsk.includes(stem(t)));
    if(body && content.length >= 2 && found.length / content.length < 0.5)
      flags.push(`🔎① كلماتُ العنوان في النصّ ${found.length}/${content.length} (لا أثرَ لـ: ${content.filter(t => !found.includes(t)).join('، ')})`);
    /* ② */
    const s = summ.get(b.id) ?? '';
    const sSur = new Set([...s.matchAll(/سورة\s+([^\s(:،0-9]+(?:\s[^\s(:،0-9]+)?)/g)].map(m => surahKey(m[1].replace(/\s*$/, ''))));
    const bSur = new Set([...body.matchAll(/\[([^\]:]+):\s*[\d٠-٩]/g)].map(m => surahKey(m[1])));
    if(sSur.size && bSur.size && ![...bSur].some(x => sSur.has(x)))
      flags.push(`❌② سطرُ المصدر «${s}» والنصُّ يحيل إلى: ${[...bSur].join('، ')}`);
    /* ③ */
    for(const x of named) if(!x.ok) flags.push(`${x.bad ? '❌' : '🔎'}③ «${x.n}»: ${x.why}`);
    /* ④ */
    for(const h of quranRuns(b.title, V)) flags.push(`🔎④ «${h.words}» (${h.n} كلمات · ${h.k})`);

    rows.push({ id: b.id, level: b.level, title: b.title, summary: s, flags });
    if(flags.length){
      md.push(`## ${b.id} · ${b.level} · ${b.title}`, '', `- المصدر: ${s || '—'}`, ...flags.map(f => `- ${f}`),
              `- أوّلُ النصّ: ${body.split('\n\n').slice(0, 2).join(' ⏎ ').slice(0, 220)}`, '');
    }
  }
  const esc = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
  writeFileSync(join(ROOT, 'arabic-library-titles.csv'), '﻿' + ['id,level,title,summary,flags',
    ...rows.filter(r => r.flags.length).map(r => [r.id, r.level, r.title, r.summary, r.flags.join(' | ')].map(esc).join(','))].join('\n') + '\n');
  writeFileSync(join(ROOT, '.tts-compare/titles.md'), md.join('\n') + '\n');
  const n = k => rows.filter(r => r.flags.some(f => f.startsWith(k))).length;
  console.log(`📚 ${rows.length} عنواناً · فيها ما يُعرض ${rows.filter(r => r.flags.length).length}`);
  console.log(`   ℹ️ بلا نصّ ${n('ℹ️')} · ❌① ${n('❌①')} · 🔎① ${n('🔎①')} · ❌② ${n('❌②')} · 🔎③ ${n('🔎③')} · ❌③ ${n('❌③')} · 🔎④ ${n('🔎④')}`);
}

if(process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
