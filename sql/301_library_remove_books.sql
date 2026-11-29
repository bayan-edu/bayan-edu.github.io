-- ══════════════════════════════════════════════════════════
-- 301 · حذفُ ستّة كتبٍ من مكتبة بيان نهائياً — المستوى الرابع عشر
--
-- لماذا:
--   ① **حكمُ المالك (٢٨ نوفمبر):** «نعم، امضِ» — على ما عُرض عليه في تقرير R14. والستّةُ مستوردة، في R14، غير منشورة:
--      2455 «The Astronomical Mystery Solvers» · 2644 «THE CANNY SCIENTIST» · 2633 «Let's learn about calamities» — كتابةُ متعلّمين لم تُصحَّح
--      (وفي 2633 علمٌ خاطئ ونصٌّ مقطوع).
--      1246 «ROCKET LIFTING» — حوارٌ مخترَع على لسان عالِمَين حقيقيّين (كلام · فيكرام سارابهاي)، وصاروخٌ «وضع حمولته في المدار» ولم يكن.
--      2655 «The ABCs of Healthy Me!» — الكتابُ كلُّه تخويفٌ من «المواد الكيميائية السامّة» بدعاوى مبالغٍ فيها، منها ما يصرف عن واقي الشمس.
--      1250 «Diving» — ترجمةٌ رديئة (جملةٌ إندونيسيّة لم تُترجم، «fish chickens»)، ومعلومتان خاطئتان، وبقايا الكتاب المطبوع.
--   ② وقاعدتُه في `content-policy.md` §8: ما يحتاج إعادةَ مشهدٍ أو فكرةٍ يُحذف ولا يُعدَّل.
--   **ما يُحذف:** الدروسُ وبنودُها واختباراتُها وأسئلتُها وخياراتُها ومفاتيحُها ومقاطعُها وروابطُها بالبطاقات، ومعها كلُّ بطاقةٍ
--   لا كتابَ لها غيرها ولم يراجعها طالب ولا يشير إليها سؤال (طلبُ المالك في `233`).
--   **حرّاسٌ قبل الحذف** كحرّاس `228`–`287`: أيُّ حارسٍ يسقط ⇐ لا يُحذف شيء. **قابلٌ لإعادة التشغيل.**
-- ══════════════════════════════════════════════════════════

do $$
declare
  v_ids   constant bigint[] := array[1246, 1250, 2455, 2633, 2644, 2655];
  v_left  int; v_quiz bigint[]; v_cards bigint[]; v_bad text;
  v_q int; v_l int; v_c int := 0;
begin
  select count(*) into v_left from lessons where id = any(v_ids);
  if v_left = 0 then raise notice 'حُذفت الكتب من قبل'; return; end if;
  if v_left <> 6 then raise exception 'بقي % كتاباً من 6 — لا يُحذف شيء', v_left; end if;
  if (select count(*) from lessons where (id, title) in (
        (1246, 'ROCKET LIFTING'),
        (1250, 'Diving'),
        (2455, 'The Astronomical Mystery Solvers'),
        (2633, 'Let''s learn about calamities'),
        (2644, 'THE CANNY SCIENTIST'),
        (2655, 'The ABCs of Healthy Me!'))) <> 6 then
    raise exception 'عنوانُ درسٍ ليس ما قيس — لا يُحذف شيء';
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
  if v_q <> 6 or v_l <> 6 then raise exception 'حُذف % اختباراً و% درساً لا 6 و6 — لا يُحذف شيء', v_q, v_l; end if;
  if v_cards is not null then
    delete from cards where id = any(v_cards);
    get diagnostics v_c = row_count;
  end if;
  perform set_config('c3.removed', v_l || ' books · ' || v_c || ' cards', true);
end $$;

insert into public.sql_log (n, title, applied_at)
values ('301', 'حذفُ ستّة كتبٍ من مكتبة بيان نهائياً — المستوى الرابع عشر', now())
on conflict (n) do update set applied_at = now();
