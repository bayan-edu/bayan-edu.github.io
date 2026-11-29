-- ══════════════════════════════════════════════════════════
-- 324 · مكتبة بيان: تفريغُ النسخ القديمة في اختبارات R15 بعد تحويل أسئلتها (٢٩ نوفمبر ٢٠٢٦)
--
-- لماذا:
--   ① **على خطّة `278` التي أقرّها المالك:** الكتبُ التي بقيت نسخةُ نصّها القديمة في اختبارها تُفرَّغ حين تُحوَّل أسئلةُ مستواها،
--      فيصير الكتابُ نسختَها الوحيدة. وقد حُوِّلت أسئلةُ R15 في `311`–`323` (كتبها الوكلاءُ على نصّ الكتاب نفسه، `library_book_text`).
--   ② **ما يُفرَّغ:** كلُّ مقطعِ اختبارٍ في R15 بقي فيه نصّ، ولا سؤالَ ضغطٍ ولا حكمٍ في اختباره — 27 قيست قبل الكتابة.
--      والكتابان اللذان تركهما الوكلاءُ (1996 · 2640، فيهما أسئلةٌ قديمة) لا يُمسّان.
--   ③ **وشرحُ سؤال الترتيب 23108 (2340):** خياراتُه على النصّ المعدَّل («Long ago, two tectonic plates…»)، وشرحُه بقي يقتبس
--      الجملةَ قبل تعديلها في C3 («About 65 million years ago, …»)؛ فيُصحَّح الاقتباسُ ليطابق الكتاب.
--   ④ **فُحص قبلُ وفي آخر المعاملة:** كلُّ اقتباسٍ «…» في شروح أسئلة هذه الكتب وكلُّ سطرِ ترتيبٍ موجودٌ في نصّ كتابه.
--   ⑤ **كيف:** يُكتب نصُّ الكتاب في المقطع فيعرضه على حارس `278`، فيُفرَّغ لأنّه يطابقه.
--   ⑥ **حرّاس:** يُفرَّغ 27 بالضبط، ولا يبقى منها مقطعٌ بنصّ، ولا اقتباسٌ غائب — وإلّا لا يُكتب شيء. **قابلٌ لإعادة التشغيل.**
-- ══════════════════════════════════════════════════════════

do $$
declare v_n int; v_left int; v_bad text; k int;
begin
  -- ① شرحُ 23108
  update question_keys
     set explanation = replace(explanation, '«About 65 million years ago, two tectonic plates', '«Long ago, two tectonic plates')
   where question_id = 23108 and strpos(explanation, '«About 65 million years ago, two tectonic plates') > 0;
  get diagnostics k = row_count;
  if k = 0 and not exists (select 1 from question_keys where question_id = 23108 and strpos(explanation, '«Long ago, two tectonic plates') > 0) then
    raise exception 'شرحُ 23108 ليس ما قيس — لا يُكتب شيء';
  end if;

  -- ② تفريغُ النسخ
  update passages p set body = library_book_text(p.quiz_id)
   where p.body is not null
     and p.quiz_id in (select i.quiz_id from items i join lessons l on l.id = i.lesson_id join levels v on v.id = l.level_id
                        where l.subject_id = 7 and v.code = 'R15' and i.quiz_id is not null)
     and not exists (select 1 from questions q where q.quiz_id = p.quiz_id and q.retired_at is null and q.kind in ('sentence','judge'));
  get diagnostics v_n = row_count;

  select count(*) into v_left from passages p
   where p.body is not null
     and p.quiz_id in (select i.quiz_id from items i join lessons l on l.id = i.lesson_id join levels v on v.id = l.level_id
                        where l.subject_id = 7 and v.code = 'R15' and i.quiz_id is not null)
     and not exists (select 1 from questions q where q.quiz_id = p.quiz_id and q.retired_at is null and q.kind in ('sentence','judge'));
  if v_left <> 0 then raise exception 'بقي % مقطعاً بنصّ — لا يُكتب شيء', v_left; end if;
  if v_n not in (0, 27) then raise exception 'فُرِّغ % مقطعاً لا 27 — لا يُكتب شيء', v_n; end if;

  -- ③ حارسُ الاقتباس والترتيب في كتب R15 المحوَّلة
  select string_agg(x, ' · ') into v_bad from (
    select qt.lesson_id || ' س' || qt.qid || ': «' || left(qt.txt, 50) || '»' x from (
      select i.lesson_id, x.id qid, m[1] txt,
             lower(regexp_replace(translate(library_book_text(i.quiz_id), '’‘“”—–', $t$''""--$t$), '\s+', ' ', 'g')) nb
        from items i join lessons l on l.id = i.lesson_id join levels v on v.id = l.level_id
        join questions x on x.quiz_id = i.quiz_id and x.retired_at is null
        join question_keys kk on kk.question_id = x.id
        cross join lateral regexp_matches(coalesce(kk.explanation, ''), '«([^»]+)»', 'g') m
       where l.subject_id = 7 and v.code = 'R15'
         and not exists (select 1 from questions q2 where q2.quiz_id = i.quiz_id and q2.retired_at is null and q2.kind in ('sentence','judge'))) qt
     where qt.txt ~ '[A-Za-z]' and exists (select 1 from regexp_split_to_table(lower(regexp_replace(translate(qt.txt, '’‘“”—–', $t$''""--$t$), '\s+', ' ', 'g')), '\s*(…|\.\.\.)\s*') f
                  where length(btrim(f, $t$ .,!?"'-$t$)) > 3 and btrim(f, $t$ .,!?"'$t$) !~ '(^-|-$)' and strpos(qt.nb, btrim(f, $t$ .,!?"'-$t$)) = 0)
    union all
    select i.lesson_id || ' ترتيب ' || x.id || ': ' || left(o.body, 50)
      from items i join lessons l on l.id = i.lesson_id join levels v on v.id = l.level_id
      join questions x on x.quiz_id = i.quiz_id and x.retired_at is null and x.kind = 'ordering'
      join options o on o.question_id = x.id
     where l.subject_id = 7 and v.code = 'R15' and strpos(library_book_text(i.quiz_id), o.body) = 0
  ) g;
  if v_bad is not null then raise exception 'لا يُكتب شيء: %', v_bad; end if;
  perform set_config('lib324.done', v_n || ' emptied, 23108 why ' || k, true);
end $$;

insert into public.sql_log (n, title, applied_at)
values ('324', 'مكتبة بيان: تفريغُ النسخ القديمة في اختبارات R15 بعد تحويل أسئلتها', now())
on conflict (n) do update set applied_at = now();
