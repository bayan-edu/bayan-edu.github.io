-- ══════════════════════════════════════════════════════════
-- 325 · حذفُ أربعة كتبٍ من مكتبة بيان نهائياً — المستوى الخامس عشر
--
-- لماذا:
--   ① **حكمُ المالك (٢٩ نوفمبر):** «احذفها» — على ما عُرض عليه في تقرير R15. والأربعةُ مستوردة، في R15، غير منشورة:
--      1996 «AN ALIEN SHIP LANDS IN SCHOOL DURING MATHS PERIOD» — كتابةُ متعلّمين لم تُصحَّح، وبقايا مسح («travel to space. rd»).
--      2640 «What if something never fell back on to any planet?» — معادلاتٌ فقدت أُسسها، ونتائجُ خاطئة (المشتري «18.91 km/s» وهي نحو 59.5)،
--      ودعوى أن لا غلافَ جوّياً للمرّيخ وأورانوس ونبتون.
--      701 «First Life» — موضوعُه كلُّه نشأةُ الحياة من الكيمياء، وهو داخلٌ في حكم التطوّر.
--      1525 «Life Story: Sarah "Madam C.J." Breedlove Walker» — زواجٌ في الرابعة عشرة وإساءةٌ وطلاقٌ وإعدامٌ بلا محاكمة واقتباساتٌ عنصريّة، وتسلسلٌ زمنيٌّ خاطئ.
--   ② وقاعدتُه في `content-policy.md` §8: ما يحتاج إعادةَ مشهدٍ أو فكرةٍ يُحذف ولا يُعدَّل.
--   **ما يُحذف:** الدروسُ وبنودُها واختباراتُها وأسئلتُها وخياراتُها ومفاتيحُها ومقاطعُها وروابطُها بالبطاقات، ومعها كلُّ بطاقةٍ
--   لا كتابَ لها غيرها ولم يراجعها طالب ولا يشير إليها سؤال (طلبُ المالك في `233`).
--   **حرّاسٌ قبل الحذف** كحرّاس `228`–`287`: أيُّ حارسٍ يسقط ⇐ لا يُحذف شيء. **قابلٌ لإعادة التشغيل.**
-- ══════════════════════════════════════════════════════════

do $$
declare
  v_ids   constant bigint[] := array[701, 1525, 1996, 2640];
  v_left  int; v_quiz bigint[]; v_cards bigint[]; v_bad text;
  v_q int; v_l int; v_c int := 0;
begin
  select count(*) into v_left from lessons where id = any(v_ids);
  if v_left = 0 then raise notice 'حُذفت الكتب من قبل'; return; end if;
  if v_left <> 4 then raise exception 'بقي % كتاباً من 4 — لا يُحذف شيء', v_left; end if;
  if (select count(*) from lessons where (id, title) in (
        (701, 'First Life'),
        (1525, 'Life Story: Sarah "Madam C.J." Breedlove Walker'),
        (1996, 'AN ALIEN SHIP LANDS IN SCHOOL DURING MATHS PERIOD'),
        (2640, 'What if something never fell back on to any planet?'))) <> 4 then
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
  if v_q <> 4 or v_l <> 4 then raise exception 'حُذف % اختباراً و% درساً لا 4 و4 — لا يُحذف شيء', v_q, v_l; end if;
  if v_cards is not null then
    delete from cards where id = any(v_cards);
    get diagnostics v_c = row_count;
  end if;
  perform set_config('c3.removed', v_l || ' books · ' || v_c || ' cards', true);
end $$;

insert into public.sql_log (n, title, applied_at)
values ('325', 'حذفُ أربعة كتبٍ من مكتبة بيان نهائياً — المستوى الخامس عشر', now())
on conflict (n) do update set applied_at = now();
