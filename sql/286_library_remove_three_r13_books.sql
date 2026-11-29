-- ══════════════════════════════════════════════════════════
-- 286 · حذفُ ثلاثة كتبٍ من مكتبة بيان نهائياً — لا يُصلحها تعديلُ جملة (٢٨ نوفمبر ٢٠٢٦)
--
-- لماذا:
--   ① **حكمُ المالك (٢٨ نوفمبر):** «نعم، احذفها» — بعد أن عُرضت عليه بعللها في مراجعة كتب ملاحظات R13 (`282`–`285`).
--      وقاعدتُه في `content-policy.md` §8: ما يحتاج إعادةَ مشهدٍ أو فكرةٍ يُحذف ولا يُعدَّل. والثلاثةُ مستوردة، في R13، غير منشورة:
--      2552 «Field Trip» — عالمُ فلكٍ حقيقيّ يُعطى حواراً مخترَعاً في نصف القصّة الثاني، والحوارُ هو القصّة.
--      2580 «Plants that Heal» — نصائحُ علاجٍ للأطفال بلا سند هي موضوعُ الكتاب، كأخيه «Live Pharmacy» المحذوف في `268`.
--      2574 «Jadav and the Tree-Place» — رجلٌ حقيقيٌّ حيّ تُروى على لسانه أقوالٌ وأحداثٌ مخترَعة في القصّة كلّها.
--   ② **ما يُحذف:** الدروسُ وبنودُها واختباراتُها وأسئلتُها وخياراتُها ومفاتيحُها ومقاطعُها وروابطُها بالبطاقات،
--      ومعها كلُّ بطاقةٍ لا كتابَ لها غيرها ولم يراجعها طالب ولا يشير إليها سؤال (طلبُ المالك في `233`).
--   ③ **حرّاسٌ قبل الحذف** كحرّاس `228`–`277`: أيُّ حارسٍ يسقط ⇐ لا يُحذف شيء. **قابلٌ لإعادة التشغيل.**
-- ══════════════════════════════════════════════════════════

do $$
declare
  v_ids   constant bigint[] := array[2552, 2574, 2580];
  v_left  int; v_quiz bigint[]; v_cards bigint[]; v_bad text;
  v_q int; v_l int; v_c int := 0;
begin
  select count(*) into v_left from lessons where id = any(v_ids);
  if v_left = 0 then raise notice 'حُذفت الكتب الثلاثة من قبل'; return; end if;
  if v_left <> 3 then raise exception 'بقي % كتاباً من ثلاثة — لا يُحذف شيء', v_left; end if;
  if (select count(*) from lessons where (id, title) in (
        (2552, 'Field Trip'), (2574, 'Jadav and the Tree-Place'), (2580, 'Plants that Heal'))) <> 3 then
    raise exception 'عنوانُ درسٍ من الثلاثة ليس ما قيس — لا يُحذف شيء';
  end if;

  select array_agg(distinct i.quiz_id) into v_quiz from items i where i.lesson_id = any(v_ids) and i.quiz_id is not null;

  select array_agg(distinct cl.card_id) into v_cards
    from card_lessons cl
   where cl.lesson_id = any(v_ids)
     and not exists (select 1 from card_lessons c2 where c2.card_id = cl.card_id and not c2.lesson_id = any(v_ids))
     and not exists (select 1 from card_reviews r where r.card_id = cl.card_id)
     and not exists (select 1 from card_review_log g where g.card_id = cl.card_id)
     and not exists (select 1 from questions q where q.card_id = cl.card_id);

  select string_agg(x, ' · ') into v_bad from (
    select 'ليس في المكتبة أو منشور: ' || string_agg(id::text, ',') x from lessons
     where id = any(v_ids) and (subject_id <> 7 or published) having count(*) > 0
    union all select 'اختبارٌ يشاركه كتابٌ آخر' from items i
     where i.quiz_id = any(v_quiz) and not i.lesson_id = any(v_ids) having count(*) > 0
    union all select 'إجاباتٌ مسجَّلة' from answers a join questions q on q.id = a.question_id
     where q.quiz_id = any(v_quiz) having count(*) > 0
    union all select 'محاولاتٌ مسجَّلة' from attempts a
     where a.quiz_id = any(v_quiz) or a.item_id in (select id from items where lesson_id = any(v_ids)) having count(*) > 0
    union all select 'درسٌ يتطلّبه' from lessons where requires_id = any(v_ids) having count(*) > 0
    union all select 'اختبارٌ يتطلّبه' from quizzes where requires_id = any(v_quiz) having count(*) > 0
    union all select 'مسارُ تسكين' from placement_routes where to_quiz = any(v_quiz) having count(*) > 0
    union all select 'خانةُ نموذج' from form_slots where bank_id = any(v_quiz) having count(*) > 0
    union all select 'سؤالٌ خارجها يخلف سؤالاً منها' from questions
     where supersedes_id in (select id from questions where quiz_id = any(v_quiz)) and not quiz_id = any(v_quiz) having count(*) > 0
  ) g;
  if v_bad is not null then raise exception 'لا يُحذف شيء: %', v_bad; end if;

  delete from quizzes where id = any(v_quiz);
  get diagnostics v_q = row_count;
  delete from lessons where id = any(v_ids);
  get diagnostics v_l = row_count;
  if v_q <> 3 or v_l <> 3 then raise exception 'حُذف % اختباراً و% درساً لا ٣ و٣ — لا يُحذف شيء', v_q, v_l; end if;
  if v_cards is not null then
    delete from cards where id = any(v_cards);
    get diagnostics v_c = row_count;
  end if;
  perform set_config('c3.removed', v_l || ' books · ' || v_c || ' cards', true);
end $$;

insert into public.sql_log (n, title, applied_at)
values ('286', 'حذفُ ثلاثة كتبٍ من مكتبة بيان نهائياً — لا يُصلحها تعديلُ جملة', now())
on conflict (n) do update set applied_at = now();
