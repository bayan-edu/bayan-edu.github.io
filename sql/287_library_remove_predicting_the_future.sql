-- ══════════════════════════════════════════════════════════
-- 287 · حذفُ كتاب «Predicting the Future» (2394) من مكتبة بيان نهائياً (٢٨ نوفمبر ٢٠٢٦)
--
-- لماذا:
--   ① **حكمُ المالك (٢٨ نوفمبر):** «احذف 2394» — بعد أن عُرض عليه مع كتب الدفعة 275 وقيمتها العلمية.
--      موضوعُه تنبّؤاتٌ صار بعضُها قديماً («as soon as 2030» · «over the next 20 years»)، ورقمٌ مشكوكٌ فيه
--      («30 parking spaces for every resident» في هيوستن)، وأقوالٌ منسوبة إلى شخصٍ حقيقيّ. فالتنبّؤُ هو موضوعُ الكتاب،
--      وتصحيحُه إعادةُ كتابةٍ لفكرته — وقاعدتُه في `content-policy.md` §8: ما يحتاج ذلك يُحذف ولا يُعدَّل. مستورد، R13، غير منشور.
--   ② **ما يُحذف:** الدرسُ وبنودُه واختبارُه وأسئلتُه وخياراتُها ومفاتيحُها ومقطعُه وروابطُه بالبطاقات،
--      ومعه كلُّ بطاقةٍ لا كتابَ لها غيره ولم يراجعها طالب ولا يشير إليها سؤال (طلبُ المالك في `233`).
--   ③ **ومع الحذف، تتمّةُ `275`:** شغّله المالكُ بنفسه من محرّر Supabase (٢٨ نوفمبر) بعد أن أوقف نظامُ أمانٍ آليّ إرسالَه من هنا،
--      فتحوّلت أسئلةُ كتبه التسعة. فيُمحى من سجلّه وصفُ «لم يُطبَّق»، وتُفرَّغ نسخةُ الاختبار القديمة الباقية في 1946
--      (لا سؤالَ ضغطٍ ولا حكمٍ فيه الآن، واقتباساتُ أسئلته في نصّ كتابه).
--   ④ **حرّاسٌ قبل الحذف** كحرّاس `228`–`286`: أيُّ حارسٍ يسقط ⇐ لا يُحذف شيء. **قابلٌ لإعادة التشغيل.**
-- ══════════════════════════════════════════════════════════

do $$
declare
  v_ids   constant bigint[] := array[2394];
  v_left  int; v_quiz bigint[]; v_cards bigint[]; v_bad text;
  v_q int; v_l int; v_c int := 0;
begin
  select count(*) into v_left from lessons where id = any(v_ids);
  if v_left = 0 then raise notice 'حُذف الكتاب من قبل'; return; end if;
  if (select count(*) from lessons where (id, title) in ((2394, 'Predicting the Future'))) <> 1 then
    raise exception 'عنوانُ الدرس ليس ما قيس — لا يُحذف شيء';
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
    select 'ليس في المكتبة أو منشور' x from lessons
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
    union all select 'سؤالٌ خارجه يخلف سؤالاً منه' from questions
     where supersedes_id in (select id from questions where quiz_id = any(v_quiz)) and not quiz_id = any(v_quiz) having count(*) > 0
  ) g;
  if v_bad is not null then raise exception 'لا يُحذف شيء: %', v_bad; end if;

  delete from quizzes where id = any(v_quiz);
  get diagnostics v_q = row_count;
  delete from lessons where id = any(v_ids);
  get diagnostics v_l = row_count;
  if v_q <> 1 or v_l <> 1 then raise exception 'حُذف % اختباراً و% درساً لا ١ و١ — لا يُحذف شيء', v_q, v_l; end if;
  if v_cards is not null then
    delete from cards where id = any(v_cards);
    get diagnostics v_c = row_count;
  end if;
  perform set_config('c3.removed', v_l || ' book · ' || v_c || ' cards', true);
end $$;

update passages p set body = library_book_text(p.quiz_id)
 where p.body is not null
   and p.quiz_id in (select quiz_id from items where lesson_id = 1946 and quiz_id is not null)
   and not exists (select 1 from questions q where q.quiz_id = p.quiz_id and q.retired_at is null and q.kind in ('sentence','judge'));

update public.sql_log set note = null where n = '275' and applied_at is not null;

insert into public.sql_log (n, title, applied_at)
values ('287', 'حذفُ كتاب «Predicting the Future» (2394) من مكتبة بيان نهائياً', now())
on conflict (n) do update set applied_at = now();
