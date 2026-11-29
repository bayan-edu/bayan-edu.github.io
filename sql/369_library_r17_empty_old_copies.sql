-- ══════════════════════════════════════════════════════════
-- 369 · مكتبة بيان: تفريغُ النسخ القديمة في اختبارات R17 بعد تحويل أسئلتها (٢٩ نوفمبر ٢٠٢٦)
--
-- لماذا:
--   ① **على خطّة `278` التي أقرّها المالك:** الكتبُ التي بقيت نسخةُ نصّها القديمة في اختبارها تُفرَّغ حين تُحوَّل أسئلةُ مستواها،
--      فيصير الكتابُ نسختَها الوحيدة. وقد حُوِّلت أسئلةُ R17 في `358`–`368` (كتبها الوكلاءُ على نصّ الكتاب نفسه).
--   ② **ما يُفرَّغ:** كلُّ مقطعِ اختبارٍ في R17 بقي فيه نصّ، ولا سؤالَ ضغطٍ ولا حكمٍ في اختباره — 20 قيست قبل الكتابة.
--      والكتابان اللذان تركهما الوكلاءُ (1848 · 2658، فيهما أسئلةٌ قديمة) لا يُمسّان.
--   ③ **فُحص قبلُ:** كلُّ سطرِ ترتيبٍ وكلُّ اقتباسٍ «…» في شروح أسئلة هذه الكتب موجودٌ في نصّ كتابه.
--   ④ **كيف:** يُكتب نصُّ الكتاب في المقطع فيعرضه على حارس `278`، فيُفرَّغ لأنّه يطابقه.
--   ⑤ **حارس:** يُفرَّغ 20 بالضبط، ولا يبقى منها مقطعٌ بنصّ — وإلّا لا يُكتب شيء. **قابلٌ لإعادة التشغيل.**
-- ══════════════════════════════════════════════════════════

do $$
declare v_n int; v_left int;
begin
  update passages p set body = library_book_text(p.quiz_id)
   where p.body is not null
     and p.quiz_id in (select i.quiz_id from items i join lessons l on l.id = i.lesson_id join levels v on v.id = l.level_id
                        where l.subject_id = 7 and v.code = 'R17' and i.quiz_id is not null)
     and not exists (select 1 from questions q where q.quiz_id = p.quiz_id and q.retired_at is null and q.kind in ('sentence','judge'));
  get diagnostics v_n = row_count;

  select count(*) into v_left from passages p
   where p.body is not null
     and p.quiz_id in (select i.quiz_id from items i join lessons l on l.id = i.lesson_id join levels v on v.id = l.level_id
                        where l.subject_id = 7 and v.code = 'R17' and i.quiz_id is not null)
     and not exists (select 1 from questions q where q.quiz_id = p.quiz_id and q.retired_at is null and q.kind in ('sentence','judge'));
  if v_left <> 0 then raise exception 'بقي % مقطعاً بنصّ — لا يُكتب شيء', v_left; end if;
  if v_n not in (0, 20) then raise exception 'فُرِّغ % مقطعاً لا 20 — لا يُكتب شيء', v_n; end if;
  perform set_config('lib369.done', v_n || ' emptied', true);
end $$;

insert into public.sql_log (n, title, applied_at)
values ('369', 'مكتبة بيان: تفريغُ النسخ القديمة في اختبارات R17 بعد تحويل أسئلتها', now())
on conflict (n) do update set applied_at = now();
