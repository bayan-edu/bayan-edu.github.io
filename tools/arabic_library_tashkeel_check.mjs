/* ══════════════════════════════════════════════════════════
   فاحصُ التشكيل المقترَح لنصوص المكتبة العربيّة (ع١٠ · §٢-ب)

   node tools/arabic_library_tashkeel_check.mjs <proposed.json> [--snapshot=…] [--out=<report.md>] [--final=<final.json>]

   proposed.json: [{ id, body, changes: [{ was, now, why }] }]
     body     نصُّ الكتاب كاملاً بعد الضبط
     changes  كلُّ تغييرٍ في الحروف أو المسافات (لا في العلامات) — كلمةً كلمة، بسببه

   يرفض الكتابَ إن:
     · مُسّ ما بين ﴿ ﴾ أو تغيّرت إحالةٌ […] أو عددُ الأسطر
     · تغيّر حرفٌ أو مسافةٌ في كلمةٍ لم تُذكر في changes (أو ذُكرت ولم تقع)
     · بقي حرفٌ عارٍ (①) أو سكونُ مدٍّ (②) أو علامةٌ على الشمسيّة (③) أو على الوصل (④) أو تطويلٌ في كلمة (⑤)
     · حملَ حرفٌ حركتين، أو سكوناً مع شدّة، أو تنويناً في غير آخر الكلمة، أو سكوناً أوّلَها
   ويكتب للمراجعة: ما تغيّر من الحروف بسببه · وما تبدّل رسمُه وحده (همزةُ الألف · التاءُ المربوطة والهاء · الياءُ والمقصورة)
   — يُقبل بلا ذكرٍ ويُعرض كلُّه · وما تبدّل من علاماتٍ كانت قبلُ (لا ما أُضيف على حرفٍ عارٍ).
   و--final: النصُّ النهائيّ لكلّ كتاب — ما خارج ﴿ ﴾ بصيغة NFC (الحركةُ قبل الشدّة)، وما بينهما بحروفه.
   ══════════════════════════════════════════════════════════ */
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import * as A from './arabic_library_audit.mjs';

const md5 = s => createHash('md5').update(s, 'utf8').digest('hex');
const arg = k => process.argv.find(a => a.startsWith(`--${k}=`))?.slice(k.length + 3);
const VOWEL = /[ً-ِْ]/g, SHADDA = 'ّ', SUKUN = 'ْ', TANWEEN = /[ً-ٍ]/;
const QURAN = /﴿[^﴾]*﴾/g, CITE = /\[[^\]\n]*\]/g;

/* ما خارج ﴿ ﴾ يُوحَّد NFC، وما بينهما يبقى بحروفه */
export const finalize = body => body.split(/(﴿[^﴾]*﴾)/).map((s, i) => i % 2 ? s : s.normalize('NFC')).join('');

/* الكلمةُ بلا علامة ولا تطويل — وهمزاتُ الألف تُقرأ ألفاً لتُعرف وحدها */
const bare = w => A.plain(w);
/* الحروفُ بلا علامة — وهمزاتُ الألف والتاءُ المربوطة والمقصورة على رسمها (يُعرض تبدّلُها «رسماً») */
const letters_ = w => String(w).normalize('NFC').replace(/[\u064B-\u065F\u0670\u0640]/g, '');
const tokens = line => line.replace(QURAN, ' ﴿﴾ ').replace(CITE, ' [] ').split(/\s+/).filter(Boolean);

/* فرقُ كلماتِ سطرين حروفاً: أطولُ تتابعٍ مشترك، وما خرج منه كتلٌ { was, now } */
function wordDiff(a, b){
  const pa = a.map(bare), pb = b.map(bare), n = a.length, m = b.length;
  const L = Array.from({ length: n + 1 }, () => new Int32Array(m + 1));
  for(let i = n - 1; i >= 0; i--) for(let j = m - 1; j >= 0; j--)
    L[i][j] = pa[i] === pb[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const out = []; let i = 0, j = 0, wa = [], wb = [];
  const flush = () => { if(wa.length || wb.length) out.push({ was: wa.join(' '), now: wb.join(' ') }); wa = []; wb = []; };
  while(i < n || j < m){
    if(i < n && j < m && pa[i] === pb[j]){ flush(); i++; j++; }
    else if(j < m && (i === n || L[i][j + 1] >= L[i + 1][j])) wb.push(b[j++]);
    else wa.push(a[i++]);
  }
  flush();
  return out;
}

/* علاماتُ الحرف سليمة؟ */
function markFaults(w){
  const g = A.graphemes(w), f = [];
  const last = g.length - 1, tail = 'اى'.includes(g[last]?.ch) ? last - 1 : last;
  g.forEach((x, i) => {
    const v = (x.marks.match(VOWEL) ?? []);
    if(v.length > 1) f.push(`حركتان على «${x.ch}»`);
    if(x.marks.includes(SUKUN) && x.marks.includes(SHADDA)) f.push(`سكونٌ وشدّة على «${x.ch}»`);
    if(TANWEEN.test(x.marks) && i < tail && !(g[last]?.ch === 'ء' && i === last - 1)) f.push(`تنوينٌ في غير الآخر على «${x.ch}»`);
    if((x.ch === 'ا' && i > 0 && x.marks && !/^ً$/.test(x.marks)) || (x.ch === 'ى' && x.marks)) f.push(`علامةٌ على «${x.ch}»`);
  });
  /* «بْنُ» بين علمين (سقطت ألفُه وبقي سكونُه) · واسمُ الصوت يمدّ حرفَه («سْبِلَاااااشْ») — ليسا خطأً */
  if(g[0]?.marks.includes(SUKUN) && !/^بن/.test(bare(w)) && !/(.)\1\1/.test(bare(w))) f.push('سكونٌ أوّلَ الكلمة');
  const art = A.articleLam(g);
  if(art && art.alif >= 0 && ['', SUKUN].includes(g[art.lam].marks) && g.some(x => TANWEEN.test(x.marks)) && !/^[وفبك]?الت/.test(bare(w))) f.push('تنوينٌ مع «ال»');
  return f;
}

/* علاماتٌ تبدّلت على حرفٍ كان معلَّماً (لا ما أُضيف على عارٍ) */
function markChanges(a, b){
  const ga = A.graphemes(a), gb = A.graphemes(b);
  if(ga.length !== gb.length) return false;
  return ga.some((x, i) => x.marks && x.marks.normalize('NFC') !== gb[i].marks.normalize('NFC'));
}

export function check(old, prop){
  const faults = [], letters = [], marks = [], seats = [], body = finalize(prop.body ?? '');
  if((old.body.match(QURAN) ?? []).join('\u0001') !== (body.match(QURAN) ?? []).join('\u0001')) faults.push('مُسّ ما بين ﴿ ﴾');
  if((old.body.match(CITE) ?? []).join('|') !== (body.match(CITE) ?? []).join('|')) faults.push('تغيّرت إحالة […]');
  const la = old.body.split('\n'), lb = body.split('\n');
  if(la.length !== lb.length) faults.push(`الأسطر ${la.length} ⇐ ${lb.length}`);
  const listed = (prop.changes ?? []).map(c => ({ ...c, key: bare(c.was).replace(/\s+/g, ' ').trim() + '⇐' + bare(c.now).replace(/\s+/g, ' ').trim(), hit: 0 }));
  for(let k = 0; k < Math.min(la.length, lb.length); k++){
    const ta = tokens(la[k]), tb = tokens(lb[k]);
    for(const d of wordDiff(ta, tb)){
      const key = bare(d.was) + '⇐' + bare(d.now), c = listed.find(c => c.key === key);
      if(c){ c.hit++; letters.push({ ...d, why: c.why }); }
      else faults.push(`حروفٌ تغيّرت ولم تُذكر: «${d.was}» ⇐ «${d.now}»`);
    }
    if(ta.length === tb.length) ta.forEach((w, i) => {
      if(bare(w) !== bare(tb[i])) return;
      if(letters_(w) !== letters_(tb[i])) seats.push({ was: w, now: tb[i] });
      else if(markChanges(w, tb[i])) marks.push({ was: w, now: tb[i] });
    });
  }
  for(const c of listed) if(!c.hit) faults.push(`ذُكر ولم يقع: «${c.was}» ⇐ «${c.now}»`);
  const t = A.tashkeel(body);
  if(t.bare) faults.push(`① حروفٌ عارية ${t.bare}: ${t.bareWords.join(' · ')}`);
  if(t.madd || t.shamsi || t.wasl) faults.push(`② ${t.madd} · ③ ${t.shamsi} · ④ ${t.wasl}`);
  for(const k of A.prose(body).match(/\S*ـ\S*/g) ?? [])
    if((k.match(/[ء-يٱً-ْٰـ]+/g) ?? []).filter(w => w.includes('ـ')).some(w => w.replace(/[ً-ْٰـ]/g, '').length > 1)) faults.push(`⑤ تطويلٌ في «${k}»`);
  for(const w of A.prose(body).split(/\s+/)) for(const f of markFaults(w)) faults.push(`${f} في «${w}»`);
  return { id: old.id, ok: !faults.length, faults, letters, marks, seats, body, md5_old: md5(old.body), md5_new: md5(body) };
}

if(import.meta.url === `file://${process.argv[1]}`){
  const snap = JSON.parse(readFileSync(arg('snapshot') ?? '.tts-compare/audit/arabic-books-405.json', 'utf8'));
  const prop = JSON.parse(readFileSync(process.argv[2], 'utf8'));
  const res = prop.map(p => {
    const old = snap.find(b => b.id === p.id);
    return old ? check(old, p) : { id: p.id, ok: false, faults: ['ليس في اللقطة'], letters: [], marks: [] };
  });
  for(const r of res) console.log(`${r.ok ? '✅' : '✗'} ${r.id}${r.ok ? '' : '\n   ' + r.faults.slice(0, 12).join('\n   ') + (r.faults.length > 12 ? `\n   … و${r.faults.length - 12}` : '')}` +
                                   (r.letters.length ? `\n   ✎ حروف: ${r.letters.length}` : '') + (r.marks.length ? `\n   ✎ علاماتٌ تبدّلت: ${r.marks.length}` : '') + (r.seats?.length ? `\n   ✎ رسمٌ تبدّل: ${r.seats.length}` : ''));
  console.log(`\n${res.filter(r => r.ok).length} من ${res.length} سليمة`);
  if(arg('out')) writeFileSync(arg('out'), res.map(r => [`## ${r.id} ${r.ok ? '✅' : '✗'}`,
    ...r.faults.map(f => `- ✗ ${f}`),
    ...r.letters.map(l => `- ✎ «${l.was}» ⇐ «${l.now}» — ${l.why}`),
    ...(r.seats ?? []).map(m => `- ✎ رسم «${m.was}» ⇐ «${m.now}»`),
    ...r.marks.map(m => `- ◐ «${m.was}» ⇐ «${m.now}»`)].join('\n')).join('\n\n') + '\n');
  if(arg('final')) writeFileSync(arg('final'), JSON.stringify(res.filter(r => r.ok).map(({ id, body, md5_old, md5_new, letters, marks, seats }) => ({ id, md5_old, md5_new, body, letters, seats, marks })), null, 1));
  process.exitCode = res.every(r => r.ok) ? 0 : 1;
}
