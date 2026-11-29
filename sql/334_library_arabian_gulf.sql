-- ══════════════════════════════════════════════════════════
-- 334 · مكتبة بيان: «Persian Gulf» تصير «Arabian Gulf» في كتب المكتبة وأسئلتها (٢٩ نوفمبر ٢٠٢٦)
--
-- لماذا:
--   ① **حكمُ المالك (٢٩ نوفمبر):** «persian gulf should be modified» — بعد أن عُرض عليه أنّ 1045 (برج البحرين) يسمّيه بذلك.
--      وهو اسمٌ لا تستعمله مدارسُ الخليج، والاسمُ الذي تستعمله «Arabian Gulf»؛ فيُطبَّق على كلّ موضعٍ في المكتبة، لا على 1045 وحده.
--   ② **ما يتغيّر (قيس قبل الكتابة):** نصوصُ أربعة كتب — 1045 (R15، موضعان) · 813 · 1313 (R17) · 2345 (R18) — وجذعُ السؤال 16206،
--      وأربعةُ خيارات (أسئلةُ ضغطٍ في 813 و1313 و2345 خياراتُها جملُ النصّ نفسها، فتتغيّر معه حرفاً بحرف فتبقى مفاتيحُها صحيحة)،
--      وشرحُ السؤال 23135. ولا نسخةَ قديمة ولا بطاقةَ فيها الاسم.
--   ③ **حرّاس:** عددُ الصفوف المتغيّرة في كلّ جدولٍ ما قيس؛ ولا يبقى «Persian Gulf» في المكتبة؛ وكلُّ خيارِ ضغطٍ أو ترتيبٍ فيه «Gulf»
--      وكلُّ اقتباسٍ «…» فيه «Gulf» في شروحها موجودٌ في نصّ كتابه بعد التغيير — وإلّا لا يُكتب شيء. **قابلٌ لإعادة التشغيل.**
-- ══════════════════════════════════════════════════════════

do $$
declare
  v_ids constant bigint[] := array[813, 1045, 1313, 2345];
  a int; b int; c int; d int; v_left int; v_bad text;
begin
  update items i set body = replace(body, 'Persian Gulf', 'Arabian Gulf')
   where i.lesson_id = any(v_ids) and i.kind = 'text' and strpos(i.body, 'Persian Gulf') > 0;
  get diagnostics a = row_count;
  update questions q set body = replace(body, 'Persian Gulf', 'Arabian Gulf')
   where q.quiz_id in (select quiz_id from items where lesson_id = any(v_ids) and quiz_id is not null) and strpos(q.body, 'Persian Gulf') > 0;
  get diagnostics b = row_count;
  update options o set body = replace(body, 'Persian Gulf', 'Arabian Gulf')
   where o.question_id in (select q.id from questions q join items i on i.quiz_id = q.quiz_id where i.lesson_id = any(v_ids))
     and strpos(o.body, 'Persian Gulf') > 0;
  get diagnostics c = row_count;
  update question_keys k set explanation = replace(explanation, 'Persian Gulf', 'Arabian Gulf')
   where k.question_id in (select q.id from questions q join items i on i.quiz_id = q.quiz_id where i.lesson_id = any(v_ids))
     and strpos(k.explanation, 'Persian Gulf') > 0;
  get diagnostics d = row_count;

  if not ((a, b, c, d) in ((4, 1, 4, 1), (0, 0, 0, 0))) then
    raise exception 'تغيّر % نصّاً و% جذعاً و% خياراً و% شرحاً لا 4 و1 و4 و1 — لا يُكتب شيء', a, b, c, d;
  end if;

  select count(*) into v_left from (
    select 1 from items i join lessons l on l.id = i.lesson_id where l.subject_id = 7 and strpos(i.body, 'Persian Gulf') > 0
    union all select 1 from questions q join items i on i.quiz_id = q.quiz_id join lessons l on l.id = i.lesson_id
     where l.subject_id = 7 and strpos(q.body, 'Persian Gulf') > 0
    union all select 1 from options o join questions q on q.id = o.question_id join items i on i.quiz_id = q.quiz_id join lessons l on l.id = i.lesson_id
     where l.subject_id = 7 and strpos(o.body, 'Persian Gulf') > 0
    union all select 1 from question_keys k join questions q on q.id = k.question_id join items i on i.quiz_id = q.quiz_id join lessons l on l.id = i.lesson_id
     where l.subject_id = 7 and strpos(k.explanation, 'Persian Gulf') > 0
    union all select 1 from passages p join items i on i.quiz_id = p.quiz_id join lessons l on l.id = i.lesson_id
     where l.subject_id = 7 and strpos(p.body, 'Persian Gulf') > 0) z;
  if v_left <> 0 then raise exception 'بقي «Persian Gulf» في % موضعاً — لا يُكتب شيء', v_left; end if;

  select string_agg(x, ' · ') into v_bad from (
    select i.lesson_id || ' خيار ' || q.id x
      from items i join questions q on q.quiz_id = i.quiz_id and q.retired_at is null and q.kind in ('sentence','ordering')
      join options o on o.question_id = q.id
     where i.lesson_id = any(v_ids) and o.body ~ 'Gulf' and strpos(library_book_text(i.quiz_id), o.body) = 0
    union all
    select i.lesson_id || ' شرح ' || q.id
      from items i join questions q on q.quiz_id = i.quiz_id and q.retired_at is null
      join question_keys k on k.question_id = q.id
      cross join lateral regexp_matches(coalesce(k.explanation, ''), '«([^»]+)»', 'g') m
     where i.lesson_id = any(v_ids) and m[1] ~ 'Gulf' and strpos(library_book_text(i.quiz_id), m[1]) = 0
  ) g;
  if v_bad is not null then raise exception 'لا يُكتب شيء: %', v_bad; end if;
  perform set_config('lib334.done', a || ' texts · ' || b || ' stems · ' || c || ' options · ' || d || ' whys', true);
end $$;

insert into public.sql_log (n, title, applied_at)
values ('334', 'مكتبة بيان: «Persian Gulf» تصير «Arabian Gulf» في كتب المكتبة وأسئلتها', now())
on conflict (n) do update set applied_at = now();
