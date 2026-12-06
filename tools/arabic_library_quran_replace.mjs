/* ══════════════════════════════════════════════════════════
   بيان — arabic_library_quran_replace.mjs · الآياتُ في «مكتبة بيان» العربيّة بنصّ مجمع الملك فهد — تجربةٌ جافّة
   **يقرأ ولا يكتب في القاعدة:** يُخرج ما سيُكتب لو أُذن، ويبرهن عليه — والكتابةُ خطوةٌ أخرى بإذنٍ آخر.

   🔑 قرارُ المالك (ع٩ · الخيار أ · ٥ ديسمبر): ما بين ﴿ ﴾ نصُّ المجمع حرفاً بحرف، ويرسمه قارئُ الكتب بخطّ المجمع (b269).
      قِيس قبله: كلماتُ المجمع وكلماتُ نسخة المنصّة في R2 (التي يتلو منها الصوت) واحدةٌ في ٦٢٣٦ آية — وهيكلُ المطابقة في
      `core.js` (`quoteSkeleton`) واحدٌ في ٧٧٤٣٣ كلمة بلا استثناء ⇒ الآيةُ بنصّ المجمع تُعرف وتُتلى كما تُعرف اليوم.

   التشغيل:
      node tools/arabic_library_quran_replace.mjs [--books=…] [--live=…] [--sql=sql/NNN_….sql]
      node tools/arabic_library_quran_replace.test.mjs   (١٧ بنداً · بلا قاعدةٍ ولا شبكة)
   المدخلات (في `.tts-compare/` — لا تُرفع):
      ① الكتب — اللقطةُ نفسُها التي يقرؤها `arabic_library_audit.mjs` (`audit/arabic-books.json`)
      ② نصُّ المنصّة في R2 (`quran/r2/quran-uthmani.txt`) — به تُعرف الآية وموضعُها كما يعرفها الصوت
      ③ نصُّ المجمع (`quran/kfgqpc/quran-hafs-kfgqpc.txt` · مصدرُه وبصماتُه في `SOURCE.md` هناك)
      ④ بصماتُ القاعدة الحيّة (`audit/live-items.tsv`: درس · مادّة · طول · md5) — بهذا الاستعلام (قراءةٌ وحدها):
           select l.id, i.id, char_length(i.body), md5(i.body) from lessons l join subjects s on s.id = l.subject_id
             join items i on i.lesson_id = l.id and i.kind = 'text'
            where s.code = 'sk_read_ar' and i.body like '%﴿%' order by l.id, i.position;
   المخرجات:
      · `arabic-library-quran-replace.csv` في الجذر — آيةً آية: الحكمُ والموضعُ والنصّان
      · `.tts-compare/audit/quran-replace-dryrun.json` — النصوصُ الجديدة كاملةً ببصمتَيها (لا تُرفع: نصوصُ كتب)

   الحكمُ لكلّ آيةٍ بين القوسين:
      يُستبدل  — عُرفت ١٠٠٪ (`verseCheck` · الحروفُ متتاليةً حروفُ المصحف) **وحروفُ المقتبَس كلُّه = حروفُ كلماتِ المجمع من أوّلها
                 إلى آخرها** (`wholeWords`). ⚠️ والشرطُ الثاني ليس في الأوّل: مقتبَسٌ سقطت «و» أوّلِه يُعرف ١٠٠٪ وموضعُه يبدأ
                 بالكلمة التي فيها الواو — فاستبدالُه يُدخل حرفاً لم يكتبه المؤلّف. وما رسمُه يخالف رسمَ المصحف وحروفُه هي هي
                 («يَا بُنَيَّ» ⇐ «يَٰبُنَيَّ») يُستبدل: الرسمُ رسمُ المصحف بقرار المالك.
      يُراجَع  — ما سوى ذلك: يبقى بحرفه، ويُعرض على العين.
   والآيةُ تُكتب بلا رقم: «۝» تردّه دالّةُ الصوت والقاعدة (`voice_clips_no_ayah` · 189 ④) لأنّ الآيةَ المرقّمة طريقُها غيرُ
   طريق المقتبَس — فالاستبدالُ يبدّل ما بين القوسين وحده، والإحالةُ بعدهما باقية.

   🔴 البراهين — أيُّها يفشل يُنهي الأداةَ برمزٍ غير الصفر:
      ① ما خارج القوسين لم يتغيّر حرفاً في أيّ نصّ
      ② كلُّ آيةٍ استُبدلت = كلماتُ المجمع بحرفها، ويعرفها الصوتُ ١٠٠٪ حيث يعرف نصَّها اليوم، وتعرفها المراجعةُ في الموضع المُحال إليه
      ③ ما يُراجَع بقي بحرفه
      ④ لا «۝» دخل نصّاً
      ⑤ بصمةُ كلّ نصٍّ في اللقطة = بصمتُه في القاعدة الحيّة — وإلّا فاللقطةُ قديمةٌ ويُعاد تصديرُها
      ⑥ ما يفعله ملفُّ SQL (`overlay` بالحروف من الآخر) = النصُّ الجديد بحرفه
   و`--sql=sql/NNN_….sql` يكتب ملفَّ الكتابة (رقمُه من `sql_log` لا من وثيقة) — حين تمرّ البراهينُ كلُّها وحدها.
   ══════════════════════════════════════════════════════════ */

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const T = await import(pathToFileURL(join(ROOT, 'supabase/functions/tts/core.js')));
const A = await import(pathToFileURL(join(ROOT, 'tools/arabic_library_audit.mjs')));

/* نصُّ المجمع: «سورة|آية|نصّ» ⇒ Map('s:a' ⇒ كلمات) */
export function kfgqpcVerses(text){
  const K = new Map();
  for(const line of String(text ?? '').split(/\r?\n/)){
    const m = line.match(/^\s*(\d+)\|(\d+)\|(.+)$/);
    if(m) K.set(`${+m[1]}:${+m[2]}`, m[3].trim().split(/ +/));
  }
  return K;
}

/* كلماتُ المجمع لمواضع `findQuote` ({ s, a, from, to }) — والممتدّةُ على آيتين تُوصل بمسافة، بلا رقم */
export const kfWords = (K, ranges) => ranges.flatMap(r => (K.get(`${r.s}:${r.a}`) || []).slice(r.from, r.to + 1));

/* حروفُ المقتبَس كلُّه = حروفُ الكلمات كلِّها؟ (هيكلُ المطابقة — بلا حركاتٍ ولا ألفاتِ الرسم) */
const skel = s => String(s ?? '').split(/\s+/).map(T.quoteSkeleton).join('');
export const wholeWords = (inner, words) => words.length > 0 && skel(inner) === skel(words.join(' '));

/* نصٌّ واحد ⇒ { body: الجديد، rows: [{ n, inner, where, verdict, cite, decision, why, kf }] } — لا يمسّ إلا ما بين القوسين */
export function planBody(index, K, body){
  const qs = A.quotes(body), rows = [];
  let out = String(body ?? '');
  qs.forEach((q, i) => {
    const v = A.verseCheck(index, q.inner, q.cite);
    const words = v.verdict === 'ليست في المصحف' || v.verdict === 'تشبه آيةً ولا تطابقها' ? [] : kfWords(K, v.ranges);
    const kf = words.join(' ');
    let decision = 'يُراجَع', why = '';
    if(v.score !== 1) why = v.verdict === 'ليست في المصحف' ? 'ليست في المصحف' : `تطابقُ الحروف ${Math.round(v.score * 100)}٪`;
    else if(!wholeWords(q.inner, words)) why = 'حدودُ الكلمات تخالف: المقتبَسُ يبدأ أو ينتهي في وسط كلمة';
    else decision = q.inner === kf ? 'مطابقٌ لنصّ المجمع' : 'يُستبدل';
    rows.push({ n: i + 1, at: q.at, len: q.text.length, inner: q.inner, where: v.where, verdict: v.verdict, cite: q.cite,
                citeVerdict: v.cite, decision, why, kf: words.length ? kf : '', ranges: v.ranges,
                /* لـSQL: الموضعُ والطولُ بالحروف (`overlay` في Postgres) لا بوحدات UTF-16 */
                cp: { at: [...body.slice(0, q.at)].length, len: [...q.text].length } });
  });
  /* من الآخر إلى الأوّل: المواضعُ قبلها لا تتحرّك */
  for(const r of [...rows].reverse()) if(r.decision === 'يُستبدل') out = out.slice(0, r.at) + '﴿' + r.kf + '﴾' + out.slice(r.at + r.len);
  return { body: out, rows };
}

/* ما خارج القوسين (البرهان ①) */
export const outside = body => String(body ?? '').split(/﴿[^﴾]*﴾/g);

const md5 = s => createHash('md5').update(s, 'utf8').digest('hex');

/* ما يفعله ملفُّ SQL بنصٍّ واحد — محاكاةُ `overlay` بالحروف من الآخر إلى الأوّل (البرهانُ ⑥) */
export function applyEdits(body, edits){
  const cs = [...String(body ?? '')];
  for(const e of [...edits].sort((a, b) => b.at - a.at)) cs.splice(e.at, e.len, ...e.text);
  return cs.join('');
}

/* JSON بحروفٍ لاتينيّة وحدها — والآياتُ فيه بـbase64 (`b`) — فلا يمسّه توحيدُ يونيكود (NFC) في أيّ قناةٍ يمرّ بها الملفّ.
   🔴 قِيس (٥ ديسمبر · أوّلُ تشغيلٍ لـ391): القناةُ إلى القاعدة وحّدت النصَّ فقلبت «مِّن» المجمع (شدّةٌ ثمّ كسرة) إلى كسرةٍ ثمّ شدّة،
   وتجمع «ا» و«ٓ» في «آ» — فخالفت بصمةُ الناتج ما قِيس، وردّ الحارسُ الكتابةَ كلَّها. ونصُّ المجمع يُحفظ بترتيبه حرفاً بحرف */
export const asciiJson = v => JSON.stringify(v).replace(/[\u0080-\uffff]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));

/* ملفُّ الكتابة: نصٌّ لا يُكتب إلا إن كانت بصمتُه بصمتَه يومَ التجربة، ولا يُحفظ إلا إن كانت بصمةُ الناتج ما قِيس ·
   والمكتوبُ من قبل يُتجاوز ⇒ يُعاد تشغيله · وفيه نصوصُ الآيات وحدها، لا نثرُ الكتب */
export function sqlFile(plan, { n, title, date, why }){
  const data = plan.map(p => ({ item: p.item, lesson: p.lesson, md5_old: p.md5_old, md5_new: p.md5_new,
                                edits: p.edits.map(e => ({ at: e.at, len: e.len, b: Buffer.from(e.text, 'utf8').toString('base64') })) }));
  const json = '[\n' + data.map(d => '  ' + asciiJson(d)).join(',\n') + '\n]';
  if(json.includes('$kf$')) throw new Error('علامةُ الاقتباس $kf$ في النصّ');
  const quotes = plan.reduce((k, p) => k + p.edits.length, 0);
  return `/* ══════════════════════════════════════════════════════════
   ${n} · ${title}

${why ?? `   لماذا: قرارُ المالك (ع٩ · ٥ ديسمبر): «التشكيل للنص القرآني كما في مصحف "المدينة المنورة" بالرسم العثماني» ثمّ
   «نعم، اعتمد الخيار (أ)» — ما بين ﴿ ﴾ نصُّ مجمع الملك فهد حرفاً بحرف، ويرسمه قارئُ الكتب بخطّ المجمع (b269).
   وكانت الآياتُ في الكتب بنسخ مؤلّفيها: ضبطٌ تعليميّ («قَاْلَ») ورسمٌ إملائيّ («يَا قَوْمِ»).

   ما يُكتب: ${quotes} مقتبَساً في ${plan.length} نصّاً من «مكتبة بيان» العربيّة — ما بين القوسين وحده، والإحالةُ وما خارج القوسين بحرفه.
   وما لم يُعرف ١٠٠٪ أو خالفت حدودُ كلماته كلماتِ المصحف لم يُمسّ: يُراجَع بالعين.
   ولّدته: tools/arabic_library_quran_replace.mjs --sql (التجربةُ الجافّة وبراهينُها الستّة · ${date})
   وإذنُ المالك: «نعم، اكتب الاستبدال في القاعدة ثم أصلح الإطار».
`}
   🔒 حارسان لكلّ نصّ: بصمتُه (md5) = بصمتُه يومَ التجربة، وإلّا رُفع استثناءٌ فلا يُكتب شيء — وبصمةُ الناتج = ما قِيس.
   ♻️ يُعاد تشغيلُه: نصٌّ بصمتُه بصمةُ الناتج يُتجاوز.
   🔤 والآياتُ في JSON بـbase64 (بايتاتُ UTF-8): توحيدُ يونيكود (NFC) في قناةٍ يمرّ بها الملفّ يقلب ترتيبَ الشدّة والكسرة في نصّ المجمع
      ويجمع «ا ٓ» في «آ» — فيُحفظ النصُّ بترتيبه حرفاً بحرف (ردّ الحارسُ أوّلَ تشغيلٍ بهذا السبب، ولم يُكتب شيء).
   أثرُه، مقيساً قبله: لا مقطعَ صوتيّاً يبطل (voice_clips صفر) · لا quran_refs · ومشغّلاتُ items لا تختم اللقطةَ للنصّ
   (library_stamp_touch) · وlibrary_items_sync يعرض مقاطعَ الاختبار على حارسها فلا يتغيّر منها شيء.
   ══════════════════════════════════════════════════════════ */

do $do$
declare r record; e record; b text; done int := 0; skip int := 0;
begin
  for r in select * from jsonb_to_recordset($kf$${json}$kf$::jsonb)
             as x(item bigint, lesson bigint, md5_old text, md5_new text, edits jsonb)
  loop
    select i.body into b from items i where i.id = r.item and i.lesson_id = r.lesson and i.kind = 'text' for update;
    if not found then raise exception 'المادّة % (الدرس %) لا توجد', r.item, r.lesson; end if;
    if md5(b) = r.md5_new then skip := skip + 1; continue; end if;
    if md5(b) is distinct from r.md5_old then
      raise exception 'المادّة % (الدرس %): نصُّها تغيّر منذ التجربة الجافّة — لا يُكتب شيء', r.item, r.lesson;
    end if;
    for e in select (x->>'at')::int as at, (x->>'len')::int as len, convert_from(decode(x->>'b', 'base64'), 'UTF8') as t
               from jsonb_array_elements(r.edits) x order by (x->>'at')::int desc
    loop
      b := overlay(b placing e.t from e.at + 1 for e.len);
    end loop;
    if md5(b) <> r.md5_new then
      raise exception 'المادّة % (الدرس %): الناتجُ غيرُ ما قِيس — لا يُكتب شيء', r.item, r.lesson;
    end if;
    update items set body = b where id = r.item;
    done := done + 1;
  end loop;
  raise notice 'كُتب % نصّاً · وكان مكتوباً من قبل %', done, skip;
end $do$;

insert into public.sql_log (n, title, applied_at)
values ('${n}', '${title.replace(/'/g, "''")}', now())
on conflict (n) do update set applied_at = now();
`;
}
const csv = rows => '﻿' + rows.map(r => r.map(v => {
  const s = String(v ?? '');
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}).join(',')).join('\n') + '\n';

/* كم كلمةً تغيّر ضبطُها؟ (للعرض: الحروفُ هي هي في ما يُستبدل) */
const changedWords = (a, b) => {
  const x = a.split(/\s+/), y = b.split(/\s+/);
  return x.length === y.length ? x.filter((w, i) => w !== y[i]).length : `${x.length} ⇐ ${y.length} كلمة`;
};

async function main(){
  const arg = k => process.argv.find(a => a.startsWith(`--${k}=`))?.slice(k.length + 3);
  const booksFile = arg('books') || join(ROOT, '.tts-compare', 'audit', 'arabic-books.json');
  const liveFile = arg('live') || join(ROOT, '.tts-compare', 'audit', 'live-items.tsv');
  const r2File = join(ROOT, '.tts-compare', 'quran', 'r2', 'quran-uthmani.txt');
  const kfFile = join(ROOT, '.tts-compare', 'quran', 'kfgqpc', 'quran-hafs-kfgqpc.txt');
  for(const f of [booksFile, liveFile, r2File, kfFile])
    if(!existsSync(f)){ console.error(`❌ لا ملفّ: ${f} — انظر رأسَ هذا الملفّ`); process.exit(1); }

  const booksRaw = readFileSync(booksFile), books = JSON.parse(booksRaw);
  const r2Raw = readFileSync(r2File), kfRaw = readFileSync(kfFile);
  const index = T.quranIndex(r2Raw.toString('utf8'), []);
  const K = kfgqpcVerses(kfRaw.toString('utf8'));
  const live = new Map(readFileSync(liveFile, 'utf8').trim().split('\n').map(l => {
    const [lesson, item, len, sum] = l.trim().split(/\s+/);
    return [+lesson, { item: +item, len: +len, md5: sum }];
  }));
  console.log(`📚 الكتب ${books.length} · md5 ${md5(booksRaw)}`);
  console.log(`📖 R2 ${index.verses.size} آية · md5 ${md5(r2Raw)} · المجمع ${K.size} آية · md5 ${md5(kfRaw)}`);
  console.log(`🗄️  القاعدةُ الحيّة: ${live.size} نصّاً فيه «﴿» (${liveFile.replace(ROOT + '/', '')})`);

  const fails = [], fail = m => { fails.push(m); console.log('❌', m); };
  const out = [['id', 'item', 'المستوى', 'العنوان', 'م', 'الحكم', 'السبب', 'موضعُه في المصحف', 'الإحالة في الكتاب', 'حكمُ الإحالة',
                'كلماتٌ تغيّر ضبطُها', 'النصُّ في الكتاب اليوم', 'نصُّ المجمع (يُكتب)']];
  const plan = [], tally = { quotes: 0, items: 0, replace: 0, same: 0, review: 0, words: 0, repeated: 0 };

  for(const b of books.filter(x => x.body && x.body.includes('﴿'))){
    const L = live.get(b.id);
    if(!L){ fail(`⑤ ${b.id} فيه «﴿» في اللقطة ولا يُعرف في القاعدة الحيّة`); continue; }
    if(md5(b.body) !== L.md5 || [...b.body].length !== L.len) fail(`⑤ ${b.id} نصُّه في اللقطة غيرُ نصّه في القاعدة — أعِد التصدير`);
    const { body, rows } = planBody(index, K, b.body);

    /* ① ما خارج القوسين */
    const o1 = outside(b.body), o2 = outside(body);
    if(o1.length !== o2.length || o1.some((s, i) => s !== o2[i])) fail(`① ${b.id} تغيّر ما خارج القوسين`);
    /* ②–④ آيةً آية */
    const after = A.quotes(body);
    if(after.length !== rows.length) fail(`② ${b.id} عددُ الآيات تغيّر (${rows.length} ⇐ ${after.length})`);
    rows.forEach((r, i) => {
      tally.quotes++;
      const now = after[i]?.inner;
      if(r.decision === 'يُستبدل'){
        tally.replace++; tally.words += typeof changedWords(r.inner, r.kf) === 'number' ? changedWords(r.inner, r.kf) : 0;
        if(now !== r.kf) fail(`② ${b.id}/${r.n} ما كُتب ليس نصَّ المجمع بحرفه`);
        /* موضعان يُبرهَن عليهما: ما يراه الصوتُ (`findQuote` على المصحف كلّه — والعبارةُ المكرّرة في سورتين تقع على أولاهما،
           نصّاً قديماً وجديداً) وما تراه المراجعة (`verseCheck` بالإحالة: الموضعُ المُحال إليه — ومنه أُخذت كلماتُ المجمع) */
        const tts0 = T.findQuote(index, r.inner), tts1 = T.findQuote(index, now), cited = A.verseCheck(index, now, r.cite);
        const key = h => JSON.stringify(h.ranges);
        if(tts1.score !== 1 || key(tts1) !== key(tts0)) fail(`② ${b.id}/${r.n} الصوتُ يعرف نصَّ المجمع ${Math.round(tts1.score * 100)}٪ أو في غير موضعه اليوم`);
        if(cited.score !== 1 || key(cited) !== JSON.stringify(r.ranges)) fail(`② ${b.id}/${r.n} المراجعةُ تعرف نصَّ المجمع في غير الموضع المُحال إليه`);
        if(key(tts0) !== JSON.stringify(r.ranges)) tally.repeated++;
      } else {
        if(r.decision === 'مطابقٌ لنصّ المجمع') tally.same++; else tally.review++;
        if(now !== r.inner) fail(`③ ${b.id}/${r.n} تغيّر وحكمُه «${r.decision}»`);
      }
      out.push([b.id, L.item, b.level, b.title, r.n, r.decision, r.why, r.where, r.cite, r.citeVerdict,
                r.decision === 'يُستبدل' ? changedWords(r.inner, r.kf) : '', r.inner, r.decision === 'يُستبدل' ? r.kf : '']);
    });
    if(body.includes('۝') && !b.body.includes('۝')) fail(`④ ${b.id} دخله «۝»`);
    if(body !== b.body){
      tally.items++;
      const rep = rows.filter(r => r.decision === 'يُستبدل');
      const edits = rep.map(r => ({ at: r.cp.at, len: r.cp.len, text: '﴿' + r.kf + '﴾' }));
      /* ⑥ ما سيفعله ملفُّ SQL بالحروف = النصُّ الجديد */
      if(applyEdits(b.body, edits) !== body) fail(`⑥ ${b.id} محاكاةُ SQL لا تعطي النصَّ الجديد`);
      plan.push({ lesson: b.id, item: L.item, level: b.level, title: b.title, md5_old: L.md5, md5_new: md5(body),
                  replaced: rep.map(r => r.n), edits, body });
    }
  }

  writeFileSync(join(ROOT, 'arabic-library-quran-replace.csv'), csv(out));
  const sqlOut = arg('sql');
  if(sqlOut && !fails.length){
    writeFileSync(join(ROOT, sqlOut), sqlFile(plan, { n: arg('n') || sqlOut.match(/(\d+)_/)?.[1],
      title: 'الآياتُ في «مكتبة بيان» العربيّة بنصّ مجمع الملك فهد — ما بين القوسين وحده، وكلُّ نصٍّ ببصمته',
      date: new Date().toISOString().slice(0, 10) }));
    console.log(`🗄️  ${sqlOut} — لا يُشغَّل إلا بإذن المالك`);
  }
  writeFileSync(join(ROOT, '.tts-compare', 'audit', 'quran-replace-dryrun.json'), JSON.stringify(plan, null, 1));
  console.log(`\n🔁 الآياتُ بين القوسين ${tally.quotes}: يُستبدل ${tally.replace} (في ${tally.items} نصّاً · ${tally.words} كلمةً يتغيّر ضبطُها) · `
    + `مطابقٌ لنصّ المجمع ${tally.same} · يُراجَع ${tally.review}`);
  console.log(`   منها ${tally.repeated} عبارةً مكرّرةً في المصحف: كلماتُها من الموضع المُحال إليه، والصوتُ يعرفها حيث يعرفها اليوم`);
  console.log(`📝 arabic-library-quran-replace.csv · .tts-compare/audit/quran-replace-dryrun.json (لا يُرفع)`);
  console.log(fails.length ? `\n❌ ${fails.length} برهاناً فشل — لا يُكتب شيء` : `\n✅ البراهينُ الستّة: ما خارج القوسين لم يتغيّر · كلُّ مستبدَلٍ نصُّ المجمع ويُعرف ١٠٠٪ في موضعه · ما يُراجَع بحرفه · لا «۝» · اللقطةُ = القاعدةُ الحيّة · ومحاكاةُ SQL = النصُّ الجديد`);
  if(fails.length) process.exit(1);
}

if(process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
