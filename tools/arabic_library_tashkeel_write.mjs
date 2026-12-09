/* ══════════════════════════════════════════════════════════
   مولِّدُ دفعة الكتابة لضبط نصوص المكتبة العربيّة (البند ① وتصحيحُ الحروف · ع١٠)

   node tools/arabic_library_tashkeel_write.mjs --n=405 --final=<final.json> [--quotes=<quotes.json>] --mode=report|dry|real --title="…"

   final.json  ما يكتبه الفاحص (tools/arabic_library_tashkeel_check.mjs --final): [{ id, md5_old, md5_new, body }]
   quotes.json ما يقتبسه الشرحُ أو السؤالُ بين «» ممّا تغيّرت حروفه: [{ q, f: 'b'|'e', key, now }]
               (key = أوّلُ ثمانية من md5 المقتبَس كما في القاعدة · now = ما يحلّ محلّ حروفه، وما حوله من ترقيمٍ يبقى)

   في SQL — وكلُّه في معاملةٍ واحدة:
     ① لكلّ كتاب: مادّةُ نصٍّ واحدة · بصمتُه قبلُ = ما قيس · يُكتب النصُّ · بصمتُه بعدُ = بصمةُ الفاحص
        (النصُّ يُرسَل بحروفه بين $b$…$b$ — وهو NFC لا مصحفَ فيه، فلا تبدّله القناة، والبصمةُ شاهد)
     ② المقتبساتُ المذكورة تُبدَّل بموضعها (بالبصمة لا بالنصّ) — وبصمةُ الحمولة كلِّها شاهدٌ أنّها وصلت كما أُرسلت
     ③ حارسُ «»: كلُّ مقتبَسٍ في سؤالٍ حيٍّ على هذه الكتب كان في الكتاب قبلُ ⇐ هو في الكتاب بعدُ (كـsegGuard)
   report: يرفع ③ قائمةً بما انكسر (ليُكتب له quotes.json) · dry: يرفع استثناءً في آخره · real: يكتب ويسجّل في sql_log
   ══════════════════════════════════════════════════════════ */
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const arg = k => process.argv.find(a => a.startsWith(`--${k}=`))?.slice(k.length + 3);
const md5 = s => createHash('md5').update(s, 'utf8').digest('hex');
const N = arg('n'), MODE = arg('mode') ?? 'report', TITLE = arg('title') ?? '';
const books = JSON.parse(readFileSync(arg('final'), 'utf8'));
const quotes = arg('quotes') ? JSON.parse(readFileSync(arg('quotes'), 'utf8')) : [];
if(!N || !['report', 'dry', 'real'].includes(MODE)) throw new Error('--n و--mode=report|dry|real');

for(const b of books){
  if(md5(b.body) !== b.md5_new) throw new Error(`${b.id}: البصمة`);
  if(b.body !== b.body.normalize('NFC') || /﴿|\$b\$/.test(b.body)) throw new Error(`${b.id}: ليس NFC أو فيه مصحفٌ أو $b$ — يحتاج base64`);
}
for(const q of quotes) if(q.now !== q.now.normalize('NFC') || /\$q\$/.test(q.now)) throw new Error(`مقتبَسٌ ليس NFC: ${q.key}`);

/* G في SQL: كـsegGuard — بلا ضبط، والألفاتُ ألف، والمقصورةُ ياء، وما ليس حرفاً مسافة */
const G = x => `trim(regexp_replace(regexp_replace(regexp_replace(regexp_replace(normalize(${x}, NFC), '[\\u064B-\\u065F\\u0670\\u0640\\u06D6-\\u06ED]', '', 'g'), '[\\u0671\\u0623\\u0625\\u0622]', U&'\\0627', 'g'), U&'\\0649', U&'\\064A', 'g'), '[^\\u0621-\\u064A]+', ' ', 'g'))`;
const ids = books.map(b => b.id).join(',');

const sql = `/* ══════════════════════════════════════════════════════════
   ${N} · ${TITLE}
${MODE === 'real' ? '' : `
   ⚠️ ${MODE === 'report' ? 'قراءةٌ' : 'تجربةٌ جافّة'}: ترفع استثناءً في آخرها فلا يُكتب شيء — ليست ملفَّ الكتابة.
`}
   لماذا: حكمُ المالك (ع١٠ · ٩ ديسمبر): «افضل ضبط التشكيل مباشرة، بعض الكتب تحتاج تشكيل كامل، وبعضها جزئي وبعضها تصحيح».
   والقاعدةُ spec-arabic-library.md §٢-ب. ضبطٌ تامّ بالإعراب، وتصحيحُ ما أفسده المسحُ والطباعةُ من حروف — كلُّ تغييرٍ في
   الحروف مذكورٌ بسببه في .tts-compare/tashkeel-${N}/ (التقرير) ومرّ على فاحص الأداة tools/arabic_library_tashkeel_check.mjs
   ثمّ على مراجعٍ مستقلّ. ${books.length} كتاباً · و${quotes.length} مقتبَساً في الأسئلة يتبع الكتاب.

   🔒 لكلّ كتاب: مادّةُ نصٍّ واحدة · بصمتُه قبلُ = ما قيس · بصمتُه بعدُ = بصمةُ الأداة · وإلّا لا يُكتب شيء.
   🔒 وكلُّ مقتبَسٍ بين «» في سؤالٍ حيٍّ على هذه الكتب كان في الكتاب قبلُ ⇐ هو فيه بعدُ.
   ══════════════════════════════════════════════════════════ */
do $do$
declare
  r record; m text; fq text; k int; nb int := 0; nq int := 0; bad text := ''; nbad int := 0; pre int := 0;
begin
  create temp table _old on commit drop as
    select i.lesson_id, i.body from items i where i.kind = 'text' and i.lesson_id in (${ids});

  for r in select * from (values
${books.map(b => `    (${b.id}, '${b.md5_old}', '${b.md5_new}', $b$${b.body}$b$)`).join(',\n')}
  ) v(l, o, n, t) loop
    select count(*) into k from items where lesson_id = r.l and kind = 'text';
    if k <> 1 then raise exception 'الكتاب %: موادُّ نصّه % لا واحدة — لا يُكتب شيء', r.l, k; end if;
    select md5(body) into m from items where lesson_id = r.l and kind = 'text' for update;
    if m is distinct from r.o then
      raise exception 'الكتاب %: نصُّه تغيّر منذ القياس — لا يُكتب شيء', r.l; end if;
    if md5(r.t) is distinct from r.n then raise exception 'الكتاب %: وصل النصُّ غيرَ ما أُرسل (القناة؟) — لا يُكتب شيء', r.l; end if;
    update items set body = r.t where lesson_id = r.l and kind = 'text';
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
` : ''}
  /* حارسُ «» */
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
    ? `raise notice '${N} · % كتاباً على بصمة الأداة · و% مقتبَساً تبع الكتاب · وحارسُ «» مرّ (وقبلُ لم يكن في الكتاب: %)', nb, nq, pre;`
    : `raise exception '${N} · ${MODE === 'report' ? 'قراءة' : 'تجربةٌ جافّة'} — لم يُكتب شيء: % كتاباً على بصمة الأداة · و% مقتبَساً تبع الكتاب · وحارسُ «» مرّ (وقبلُ لم يكن في الكتاب: %)', nb, nq, pre;`}
end $do$;
${MODE === 'real' ? `
insert into public.sql_log (n, title, applied_at)
values ('${N}', '${TITLE.replace(/'/g, "''")}', now())
on conflict (n) do update set applied_at = now();
` : ''}`;

const out = MODE === 'real' ? `sql/${N}_${arg('name') ?? 'arabic_library_tashkeel'}.sql` : `.tts-compare/${N}_${arg('name') ?? 'arabic_library_tashkeel'}.${MODE}.sql`;
writeFileSync(out, sql);
console.log(`🗄️ ${out} · ${sql.length} حرفاً · md5 ${md5(sql)}`);
