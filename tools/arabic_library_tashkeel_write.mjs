/* ══════════════════════════════════════════════════════════
   مولِّدُ دفعة الكتابة لضبط نصوص المكتبة العربيّة (البند ① وتصحيحُ الحروف · ع١٠)

   node tools/arabic_library_tashkeel_write.mjs --n=405 --final=<final.json> [--quotes=<quotes.json>] [--edits=<edits.json>] [--why=<file>] --mode=report|dry|real --title="…"

   final.json  ما يكتبه الفاحص (tools/arabic_library_tashkeel_check.mjs --final): [{ id, md5_old, md5_new, body }]
   quotes.json ما يقتبسه الشرحُ أو السؤالُ بين «» ممّا تغيّرت حروفه: [{ q, f: 'b'|'e', key, now }]
               (key = أوّلُ ثمانية من md5 المقتبَس كما في القاعدة · now = ما يحلّ محلّ حروفه، وما حوله من ترقيمٍ يبقى)
   edits.json  حقلٌ يذكر ما تغيّر خارج «» — سؤالٌ أو خيارٌ أو شرح — يُبدَّل كلُّه على بصمته: [{ t: 'q'|'o'|'k', id, md5_old, now }]
               (q = questions.body بمعرّف السؤال · o = options.body بمعرّف الخيار · k = question_keys.explanation بمعرّف السؤال)
   titles.json عنوانٌ تغيّر بتغيّر ما تحته (اسمُ بطلٍ مثلاً) — يُبدَّل كلُّه على بصمته: [{ w: 'lesson'|'item'|'quiz', id, md5_old, now }]
               (lesson = lessons.title · item = items.title لمادّةٍ من مواد الكتاب · quiz = quizzes.title لاختبارٍ من اختباراته)
   why         ملفٌّ فيه سطورُ «لماذا» لرأس الدفعة (وإلّا فحكمُ ٤٠٥)
   --patch=<old.json>  [{ id, body }] النصوصُ القديمة بحروفها (بصمتُها = md5_old): لا يُرسَل النصُّ كلُّه بل ما تغيّر منه
               مواضعَ (موضعٌ بالحرف · طولُ ما يُزال · ما يُوضع) — يُبنى النصُّ في القاعدة من نصّه القائم، وبصمتُه بعدُ هي الشاهد
   --verses=<verses.json>  [{ a: 'سورة:آية', from, to }] آياتٌ يُسمح بإدخالها في موضعٍ (--patch) أو حقل (419 · ١٣ ديسمبر):
               تبنيها الأداةُ من ملفّ المجمع (.tts-compare/quran/kfgqpc · بصمتُه تُطابَق) من الكلمة from إلى to (العدُّ من 1)
               فلا تُكتب آيةٌ باليد · وما فيه ﴿…﴾ يُرسَل base64 (نصُّ المصحف ليس على NFC فقد تبدّله القناة)، وكلُّ ﴿…﴾ فيه
               آيةٌ من هذه بحرفها، وما سواها NFC · وما يُزال من النصّ القديم لا يمسّ ما بين ﴿ ﴾ أبداً

   في SQL — وكلُّه في معاملةٍ واحدة:
     ① لكلّ كتاب: مادّةُ نصٍّ واحدة · بصمتُه قبلُ = ما قيس · يُكتب النصُّ · بصمتُه بعدُ = بصمةُ الفاحص
        (النصُّ يُرسَل بحروفه بين $b$…$b$ — وهو NFC لا مصحفَ فيه، فلا تبدّله القناة، والبصمةُ شاهد)
     ② المقتبساتُ المذكورة تُبدَّل بموضعها (بالبصمة لا بالنصّ) — وبصمةُ الحمولة كلِّها شاهدٌ أنّها وصلت كما أُرسلت
     ②ب الحقولُ المذكورة: سؤالٌ حيٌّ على هذه الكتب · بصمتُه قبلُ = ما قيس · وبصمةُ الحمولة كلِّها شاهد
     ③ حارسُ «»: كلُّ مقتبَسٍ في سؤالٍ حيٍّ على هذه الكتب كان في الكتاب قبلُ ⇐ هو في الكتاب بعدُ (كـsegGuard)
   report: يرفع ③ قائمةً بما انكسر (ليُكتب له quotes.json) · dry: يرفع استثناءً في آخره · real: يكتب ويسجّل في sql_log
   ══════════════════════════════════════════════════════════ */
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = k => process.argv.find(a => a.startsWith(`--${k}=`))?.slice(k.length + 3);
const md5 = s => createHash('md5').update(s, 'utf8').digest('hex');
const N = arg('n'), MODE = arg('mode') ?? 'report', TITLE = arg('title') ?? '';
const books = JSON.parse(readFileSync(arg('final'), 'utf8'));
const quotes = arg('quotes') ? JSON.parse(readFileSync(arg('quotes'), 'utf8')) : [];
const edits = arg('edits') ? JSON.parse(readFileSync(arg('edits'), 'utf8')) : [];
const titles = arg('titles') ? JSON.parse(readFileSync(arg('titles'), 'utf8')) : [];
const OLD = arg('patch') ? new Map(JSON.parse(readFileSync(arg('patch'), 'utf8')).map(b => [b.id, b.body])) : null;
const WHY = arg('why') ? readFileSync(arg('why'), 'utf8').trimEnd() : `   لماذا: حكمُ المالك (ع١٠ · ٩ ديسمبر): «افضل ضبط التشكيل مباشرة، بعض الكتب تحتاج تشكيل كامل، وبعضها جزئي وبعضها تصحيح».
   والقاعدةُ spec-arabic-library.md §٢-ب. ضبطٌ تامّ بالإعراب، وتصحيحُ ما أفسده المسحُ والطباعةُ من حروف — كلُّ تغييرٍ في
   الحروف مذكورٌ بسببه في .tts-compare/tashkeel-\${N}/ (التقرير) ومرّ على فاحص الأداة tools/arabic_library_tashkeel_check.mjs
   ثمّ على مراجعٍ مستقلّ.`;
if(!N || !['report', 'dry', 'real'].includes(MODE)) throw new Error('--n و--mode=report|dry|real');

/* --verses: الآياتُ المسموحُ إدخالُها تُبنى من ملفّ المجمع · ولا يُرسَل ﴿…﴾ إلّا آيةً منها، وما فيه ﴿ ﴾ يُرسَل base64 */
const VERSES = new Set();
if(arg('verses')){
  const KF = join(dirname(fileURLToPath(import.meta.url)), '..', '.tts-compare', 'quran', 'kfgqpc', 'quran-hafs-kfgqpc.txt');
  const kf = readFileSync(KF, 'utf8');
  if(md5(kf) !== 'be16fef47c29045f8e39663238c34501') throw new Error('ملفُّ المجمع ليس على بصمته');
  const K = new Map(kf.split('\n').filter(Boolean).map(l => { const [su, ay, t] = l.split('|'); return [`${su}:${ay}`, t]; }));
  for(const v of JSON.parse(readFileSync(arg('verses'), 'utf8'))){
    const w = K.get(v.a)?.split(' ');
    if(!w || !Number.isInteger(v.from) || !Number.isInteger(v.to) || v.from < 1 || v.from > v.to || v.to > w.length) throw new Error(`آية: ${JSON.stringify(v)}`);
    VERSES.add('﴿' + w.slice(v.from - 1, v.to).join(' ') + '﴾');
  }
}
const quranOK = x => { const rest = x.replace(/﴿[^﴿﴾]*﴾/g, q => VERSES.has(q) ? '' : '\u0000');
  return !rest.includes('\u0000') && !/[﴿﴾]/.test(rest) && rest === rest.normalize('NFC'); };
const lit = (x, tag) => /[﴿﴾]/.test(x) ? `convert_from(decode('${Buffer.from(x, 'utf8').toString('base64')}', 'base64'), 'UTF8')` : `$${tag}$${x}$${tag}$`;

for(const b of books){
  if(md5(b.body) !== b.md5_new) throw new Error(`${b.id}: البصمة`);
  /* بالمواضع لا يُرسَل النصُّ كلُّه: يُفحص كلُّ ما يُرسَل منه (أدناه) */
  if(!OLD && (b.body !== b.body.normalize('NFC') || /﴿|\$b\$/.test(b.body))) throw new Error(`${b.id}: ليس NFC أو فيه مصحفٌ أو $b$ — يحتاج base64 أو --patch`);
}
for(const q of quotes) if(q.now !== q.now.normalize('NFC') || /\$q\$/.test(q.now)) throw new Error(`مقتبَسٌ ليس NFC: ${q.key}`);
for(const e of edits){
  if(!['q', 'o', 'k'].includes(e.t) || !/^[0-9a-f]{32}$/.test(e.md5_old) || !Number.isInteger(e.id)) throw new Error(`حقل: ${JSON.stringify(e).slice(0, 80)}`);
  if(/\$e\$/.test(e.now) || (/[﴿﴾]/.test(e.now) ? !quranOK(e.now) : e.now !== e.now.normalize('NFC'))) throw new Error(`حقلٌ ليس NFC أو فيه ما ليس آيةً مبرهَنة (--verses): ${e.t} ${e.id}`);
}
for(const e of titles){
  if(!['lesson', 'item', 'quiz'].includes(e.w) || !/^[0-9a-f]{32}$/.test(e.md5_old) || !Number.isInteger(e.id)) throw new Error(`عنوان: ${JSON.stringify(e).slice(0, 80)}`);
  if(!e.now || e.now !== e.now.normalize('NFC') || /\$t\$/.test(e.now)) throw new Error(`عنوانٌ ليس NFC: ${e.w} ${e.id}`);
}

/* --patch: فرقُ النصّين قطعاً — كلماتٌ وفواصل، أطولُ تتابعٍ مشترك، وما بينها موضعٌ يُبدَّل (والقطعُ المتقاربة تُضمّ) */
function ops(a, b){
  const A = a.split(/(\s+)/), B = b.split(/(\s+)/), n = A.length, m = B.length;
  const L = Array.from({ length: n + 1 }, () => new Int32Array(m + 1));
  for(let i = n - 1; i >= 0; i--) for(let j = m - 1; j >= 0; j--) L[i][j] = A[i] === B[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const out = []; let i = 0, j = 0, pa = 0, cur = null;
  const len = x => Array.from(x).length;
  while(i < n || j < m){
    if(i < n && j < m && A[i] === B[j]){ if(cur){ out.push(cur); cur = null; } pa += len(A[i]); i++; j++; continue; }
    if(!cur) cur = { p: pa, n: 0, s: '' };
    if(j < m && (i === n || L[i][j + 1] >= L[i + 1][j])){ cur.s += B[j]; j++; }
    else { cur.n += len(A[i]); pa += len(A[i]); i++; }
  }
  if(cur) out.push(cur);
  /* ضمُّ القطع المتقاربة: ما بينهما من النصّ القديم يدخل فيهما */
  const ca = Array.from(a), merged = [];
  for(const o of out){
    const last = merged[merged.length - 1];
    const gap = last ? ca.slice(last.p + last.n, o.p).join('') : '';
    if(last && o.p - (last.p + last.n) <= 12 && !/[﴿﴾]/.test(gap)){ last.s += gap + o.s; last.n = o.p + o.n - last.p; }
    else merged.push({ ...o });
  }
  return merged;
}
const applyOps = (a, os) => { const c = Array.from(a); for(const o of [...os].sort((x, y) => y.p - x.p)) c.splice(o.p, o.n, ...Array.from(o.s)); return c.join(''); };
if(OLD) for(const b of books){
  const a = OLD.get(b.id);
  if(a === undefined || md5(a) !== b.md5_old) throw new Error(`${b.id}: النصُّ القديم ليس على بصمته`);
  b.ops = ops(a, b.body);
  if(md5(applyOps(a, b.ops)) !== b.md5_new) throw new Error(`${b.id}: المواضعُ لا تبني النصَّ الجديد`);
  /* ما يُرسَل NFC لا مصحفَ فيه إلّا آيةً مبرهَنة (--verses) — وما يُزال لا مصحفَ فيه أبداً (ما بين ﴿ ﴾ يبقى بحروفه من القاعدة) */
  for(const o of b.ops){
    if(/\$p\$/.test(o.s) || (/[﴿﴾]/.test(o.s) ? !quranOK(o.s) : o.s !== o.s.normalize('NFC'))) throw new Error(`${b.id}: قطعةٌ ليست NFC أو فيها مصحفٌ لم يُبرهَن أو $p$`);
    if(/[﴿﴾]/.test(Array.from(a).slice(o.p, o.p + o.n).join(''))) throw new Error(`${b.id}: موضعٌ يمسّ ما بين ﴿ ﴾`);
  }
}

/* G في SQL: كـsegGuard — بلا ضبط، والألفاتُ ألف، والمقصورةُ ياء، وما ليس حرفاً مسافة */
const G = x => `trim(regexp_replace(regexp_replace(regexp_replace(regexp_replace(normalize(${x}, NFC), '[\\u064B-\\u065F\\u0670\\u0640\\u06D6-\\u06ED]', '', 'g'), '[\\u0671\\u0623\\u0625\\u0622]', U&'\\0627', 'g'), U&'\\0649', U&'\\064A', 'g'), '[^\\u0621-\\u064A]+', ' ', 'g'))`;
const ids = books.map(b => b.id).join(',');

const sql = `/* ══════════════════════════════════════════════════════════
   ${N} · ${TITLE}
${MODE === 'real' ? '' : `
   ⚠️ ${MODE === 'report' ? 'قراءةٌ' : 'تجربةٌ جافّة'}: ترفع استثناءً في آخرها فلا يُكتب شيء — ليست ملفَّ الكتابة.
`}
${WHY.replace(/\$\{N\}/g, N)}
   ${books.length} كتاباً · و${quotes.length} مقتبَساً في الأسئلة يتبع الكتاب${edits.length ? ` · و${edits.length} حقلاً يُبدَّل كلُّه على بصمته` : ''}.

   🔒 لكلّ كتاب: مادّةُ نصٍّ واحدة · بصمتُه قبلُ = ما قيس · بصمتُه بعدُ = بصمةُ الأداة · وإلّا لا يُكتب شيء.
   🔒 وكلُّ مقتبَسٍ بين «» في سؤالٍ حيٍّ على هذه الكتب كان في الكتاب قبلُ ⇐ هو فيه بعدُ.
   ══════════════════════════════════════════════════════════ */
do $do$
declare
  r record; op record; nt text; m text; fq text; k int; nb int := 0; nq int := 0; ne int := 0; nti int := 0; bad text := ''; nbad int := 0; pre int := 0;
begin
  create temp table _old on commit drop as
    select i.lesson_id, i.body from items i where i.kind = 'text' and i.lesson_id in (${ids});

${OLD ? `  /* المواضع: (كتاب · موضعٌ بالحرف من الصفر · طولُ ما يُزال · ما يُوضع) — تُطبَّق من الآخر إلى الأوّل */
  create temp table _ops on commit drop as select * from (values
${books.flatMap(b => b.ops.map(o => `    (${b.id}, ${o.p}, ${o.n}, ${lit(o.s, 'p')})`)).join(',\n')}
  ) v(l, p, n, s);
` : ''}  for r in select * from (values
${books.map(b => OLD ? `    (${b.id}, '${b.md5_old}', '${b.md5_new}', null::text)` : `    (${b.id}, '${b.md5_old}', '${b.md5_new}', $b$${b.body}$b$)`).join(',\n')}
  ) v(l, o, n, t) loop
    select count(*) into k from items where lesson_id = r.l and kind = 'text';
    if k <> 1 then raise exception 'الكتاب %: موادُّ نصّه % لا واحدة — لا يُكتب شيء', r.l, k; end if;
    select md5(body) into m from items where lesson_id = r.l and kind = 'text' for update;
    if m is distinct from r.o then
      raise exception 'الكتاب %: نصُّه تغيّر منذ القياس — لا يُكتب شيء', r.l; end if;
${OLD ? `    select body into nt from items where lesson_id = r.l and kind = 'text';
    for op in select * from _ops where l = r.l order by p desc loop
      nt := overlay(nt placing op.s from op.p + 1 for op.n);
    end loop;
` : `    nt := r.t;
`}    if md5(nt) is distinct from r.n then raise exception 'الكتاب %: وصل النصُّ غيرَ ما أُرسل (القناة؟) — لا يُكتب شيء', r.l; end if;
    update items set body = nt where lesson_id = r.l and kind = 'text';
    nb := nb + 1;
  end loop;
  if nb <> ${books.length} then raise exception 'كُتب % كتاباً لا ${books.length} — لا يُكتب شيء', nb; end if;
${quotes.length ? `
  /* المقتبسات: يُبدَّل ما بين «» حروفاً، ويبقى ما حولها من ترقيم */
  create temp table _qv on commit drop as select * from (values
${quotes.map((q, i) => `    (${i + 1}, ${q.q}, '${q.f}', '${q.key}', $q$${q.now}$q$)`).join(',\n')}
  ) v(i, q, f, key, now);
  select md5(string_agg(now, '|' order by i)) into m from _qv;
  if m is distinct from '${md5(quotes.map(q => q.now).join('|'))}' then
    raise exception 'المقتبسات: وصلت غيرَ ما أُرسل (القناة؟) — لا يُكتب شيء'; end if;
  for r in select * from _qv order by i loop
    select x into m from (
      select (regexp_matches(case r.f when 'b' then q.body else kk.explanation end, '«([^»]+)»', 'g'))[1] as x
      from questions q left join question_keys kk on kk.question_id = q.id where q.id = r.q and q.retired_at is null) s
    where left(md5(x), 8) = r.key limit 1;
    if m is null then raise exception 'السؤال % (%): المقتبَس % لا يوجد — لا يُكتب شيء', r.q, r.f, r.key; end if;
    m := '«' || m || '»';
    if r.f = 'b' then
      update questions set body = replace(body, m, '«' || substring(m from '^«([^\\u0621-\\u064A\\u064B-\\u0652]*)') || r.now || substring(m from '([^\\u0621-\\u064A\\u064B-\\u0652]*)»$') || '»') where id = r.q;
    else
      update question_keys set explanation = replace(explanation, m, '«' || substring(m from '^«([^\\u0621-\\u064A\\u064B-\\u0652]*)') || r.now || substring(m from '([^\\u0621-\\u064A\\u064B-\\u0652]*)»$') || '»') where question_id = r.q;
    end if;
    nq := nq + 1;
  end loop;
  if nq <> ${quotes.length} then raise exception 'بُدّل % مقتبَساً لا ${quotes.length} — لا يُكتب شيء', nq; end if;
` : ''}${edits.length ? `
  /* الحقول: سؤالٌ حيٌّ على هذه الكتب، والحقلُ كلُّه على بصمته */
  create temp table _ev on commit drop as select * from (values
${edits.map((e, i) => `    (${i + 1}, '${e.t}', ${e.id}, '${e.md5_old}', ${lit(e.now, 'e')})`).join(',\n')}
  ) v(i, t, id, o, now);
  select md5(string_agg(now, '|' order by i)) into m from _ev;
  if m is distinct from '${md5(edits.map(e => e.now).join('|'))}' then
    raise exception 'الحقول: وصلت غيرَ ما أُرسل (القناة؟) — لا يُكتب شيء'; end if;
  create temp table _qs on commit drop as
    select q.id from questions q join items iq on iq.quiz_id = q.quiz_id and iq.kind = 'quiz' and iq.lesson_id in (${ids}) where q.retired_at is null;
  for r in select * from _ev order by i loop
    m := case r.t
      when 'q' then (select md5(body) from questions where id = r.id and id in (select id from _qs))
      when 'o' then (select md5(body) from options where id = r.id and question_id in (select id from _qs))
      else (select md5(explanation) from question_keys where question_id = r.id and question_id in (select id from _qs)) end;
    if m is distinct from r.o then raise exception 'الحقل % %: ليس على بصمته أو ليس من أسئلة هذه الكتب — لا يُكتب شيء', r.t, r.id; end if;
    if r.t = 'q' then update questions set body = r.now where id = r.id;
    elsif r.t = 'o' then update options set body = r.now where id = r.id;
    else update question_keys set explanation = r.now where question_id = r.id; end if;
    ne := ne + 1;
  end loop;
  if ne <> ${edits.length} then raise exception 'بُدّل % حقلاً لا ${edits.length} — لا يُكتب شيء', ne; end if;
` : ''}
${titles.length ? `  /* العناوين: عنوانُ الدرس أو مادّته أو اختباره — من كتب هذه الدفعة، والعنوانُ كلُّه على بصمته */
  create temp table _tv on commit drop as select * from (values
${titles.map((e, i) => `    (${i + 1}, '${e.w}', ${e.id}, '${e.md5_old}', $t$${e.now}$t$)`).join(',\n')}
  ) v(i, w, id, o, now);
  select md5(string_agg(now, '|' order by i)) into m from _tv;
  if m is distinct from '${md5(titles.map(e => e.now).join('|'))}' then
    raise exception 'العناوين: وصلت غيرَ ما أُرسل (القناة؟) — لا يُكتب شيء'; end if;
  for r in select * from _tv order by i loop
    m := case r.w
      when 'lesson' then (select md5(title) from lessons where id = r.id and id in (${ids}))
      when 'item' then (select md5(title) from items where id = r.id and lesson_id in (${ids}))
      else (select md5(title) from quizzes where id = r.id and id in (select quiz_id from items where kind = 'quiz' and lesson_id in (${ids}))) end;
    if m is distinct from r.o then raise exception 'العنوان % %: ليس على بصمته أو ليس من كتب هذه الدفعة — لا يُكتب شيء', r.w, r.id; end if;
    if r.w = 'lesson' then update lessons set title = r.now where id = r.id;
    elsif r.w = 'item' then update items set title = r.now where id = r.id;
    else update quizzes set title = r.now where id = r.id; end if;
    nti := nti + 1;
  end loop;
  if nti <> ${titles.length} then raise exception 'بُدّل % عنواناً لا ${titles.length} — لا يُكتب شيء', nti; end if;

` : ''}  /* حارسُ «» */
  for r in
    select q.id, f.f, f.x, ${G('o.body')} as go, ${G('t.body')} as gn
    from questions q
    join items iq on iq.quiz_id = q.quiz_id and iq.kind = 'quiz' and iq.lesson_id in (${ids})
    join _old o on o.lesson_id = iq.lesson_id
    join items t on t.lesson_id = iq.lesson_id and t.kind = 'text'
    left join question_keys kk on kk.question_id = q.id
    cross join lateral (values ('b', q.body), ('e', kk.explanation)) f(f, x)
    where q.retired_at is null and f.x is not null
  loop
    for fq in select mm[1] from regexp_matches(r.x, '«([^»]+)»', 'g') mm loop
      for m in select unnest(string_to_array(fq, '…')) loop
        if length(${G('m')}) <= 3 then continue; end if;
        if position(' ' || ${G('m')} || ' ' in ' ' || r.go || ' ') = 0 then pre := pre + 1; continue; end if;
        if position(' ' || ${G('m')} || ' ' in ' ' || r.gn || ' ') = 0 then
          nbad := nbad + 1;
          bad := bad || E'\\n' || r.id || '|' || r.f || '|' || left(md5(fq), 8) || '|' || ${G('m')};
        end if;
      end loop;
    end loop;
  end loop;
  if nbad > 0 then raise exception '${N} · % مقتبَساً انكسر (سؤال|حقل|بصمة|حروف) — لا يُكتب شيء:%', nbad, bad; end if;

  ${MODE === 'real'
    ? `raise notice '${N} · % كتاباً على بصمة الأداة · و% مقتبَساً تبع الكتاب · و% حقلاً${titles.length ? ' · و% عنواناً' : ''} · وحارسُ «» مرّ (وقبلُ لم يكن في الكتاب: %)', nb, nq, ne, ${titles.length ? 'nti, ' : ''}pre;`
    : `raise exception '${N} · ${MODE === 'report' ? 'قراءة' : 'تجربةٌ جافّة'} — لم يُكتب شيء: % كتاباً على بصمة الأداة · و% مقتبَساً تبع الكتاب · و% حقلاً${titles.length ? ' · و% عنواناً' : ''} · وحارسُ «» مرّ (وقبلُ لم يكن في الكتاب: %)', nb, nq, ne, ${titles.length ? 'nti, ' : ''}pre;`}
end $do$;
${MODE === 'real' ? `
insert into public.sql_log (n, title, applied_at)
values ('${N}', '${TITLE.replace(/'/g, "''")}', now())
on conflict (n) do update set applied_at = now();
` : ''}`;

const out = MODE === 'real' ? `sql/${N}_${arg('name') ?? 'arabic_library_tashkeel'}.sql` : `.tts-compare/${N}_${arg('name') ?? 'arabic_library_tashkeel'}.${MODE}.sql`;
writeFileSync(out, sql);
console.log(`🗄️ ${out} · ${sql.length} حرفاً · md5 ${md5(sql)}`);
