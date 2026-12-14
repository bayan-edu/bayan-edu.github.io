-- ══════════════════════════════════════════════════════════════════════
--  ٤٣٠ · اختبارُ تحديد المستوى خارجَ أداء الطالب — بصفة الاختبار لا بما يراه القارئ
-- ══════════════════════════════════════════════════════════════════════
--
--  كُشف في ١٣ ديسمبر من لقطةٍ لصفحة الأداء عند المالك: «٣٣ إجابة» والصحيحُ ٣١.
--
--  🔴 **العطل:** `v_attempt_facts` تستثني أدواتِ القياس بـ`left join quizzes q … where q.tool is null`، وهي بصلاحيّة القارئ
--     (`security_invoker`). واختبارُ تحديد المستوى غيرُ منشور، فسياسةُ `quizzes` تحجبه عن الطالب ⇒ الصفُّ المحجوبُ يعود
--     `null` ⇒ و`null is null` صحيح ⇒ **فيدخل ما أُريد إخراجه**. والمعلّمُ والمحرّرُ يريان الصفَّ فيخرج، فلم يظهر العطلُ لهما.
--  📏 **وأثرُه على الطالب** (قِيس بصلاحيّته هو): إتقانٌ عامٌّ ١٥٫٥٪ بدل ٢٣٫٣٪ · و«اختبار 750» و«—» مادّةً بصفرٍ في المئة · وإجابتان
--     زائدتان في الأسبوع. وكذلك `student_dx` و`quiz_detail` فهما من العرض نفسه.
--
--  🔑 **الحكم:** كونُ الاختبار أداةً للقياس **صفةٌ في الاختبار لا في القارئ**، فيُسأل عنها من بابٍ لا تمرّ به السياسة
--     (`is_tool_quiz`) — وهو درسُ 90 و94 و96 نفسُه: ما يُحسب عن الطالب لا يُحسب بعين من يقرأ.
--  ❌ **ولم يُكتب `q.id is not null`** وإن كان أقصر: فهو يُسقط من سجلّ الطالب كلَّ اختبارٍ سُحب نشرُه بعد أن حلّه،
--     فيرى الطالبُ رقماً والمعلّمُ غيرَه.
--
--  📐 «منشأة»: `is_tool_quiz`. «معدَّلة»: `v_attempt_facts` — من نصّها الحيّ (`pg_get_viewdef`، ١٣ ديسمبر)، والفرقُ شرطُها وحده،
--     وسقط معه الربطُ بـ`quizzes` إذ لم يكن يُقرأ منه غيرُه. ولا تتغيّر دالّةٌ ولا عمود.
--  ⚠️ **`with (security_invoker = on)` يُكتب مع كلّ `create or replace view`**: بدونه تعود الصلاحيّةُ إلى المالك فيقرأ كلُّ طالبٍ
--     محاولاتِ غيره.
--  ⚠️ والرقمُ ٤٣٠ لا ٤٢١: جلسةُ «ضبط الكتب» تعدّ دفعاتها على القاعدة نفسها (بلغت ٤١٩).
-- ══════════════════════════════════════════════════════════════════════


-- ═══════════════════ حارس — أالعرضُ الحيُّ هو الذي قُرئ؟ ═══════════════════

do $$
declare v text := pg_get_viewdef('public.v_attempt_facts'::regclass, true);
begin
  if v ~ 'is_tool_quiz' then raise notice 'v_attempt_facts صُحّحت من قبل'; return; end if;
  if md5(v) <> '82dec32d48b1b268ac2f9e5318b5b7f8' then
    raise exception 'v_attempt_facts تغيّرت منذ قُرئت في ١٣ ديسمبر: يُقارن نصُّها قبل الاستبدال';
  end if;
end $$;


-- ═══════════════════ منشأة — is_tool_quiz ═══════════════════

create or replace function public.is_tool_quiz(p_quiz bigint)
returns boolean language sql stable security definer set search_path to 'public'
as $fn$
  select exists (select 1 from quizzes where id = p_quiz and tool is not null);
$fn$;

comment on function public.is_tool_quiz(bigint) is
  '430 · أداةُ قياسٍ (تحديد مستوى) أم اختبارُ تعلّم؟ — تُسأل بلا سياسة، فجوابُها واحدٌ لكلّ قارئ';

revoke all on function public.is_tool_quiz(bigint) from public, anon;
grant execute on function public.is_tool_quiz(bigint) to authenticated, service_role;


-- ═══════════════════ معدَّلة — v_attempt_facts ═══════════════════

create or replace view public.v_attempt_facts with (security_invoker = on) as
with base as (
  select a.id as attempt_id,
         a.user_id,
         a.student_level_id,
         a.submitted_at,
         a.quiz_id,
         a.item_id,
         a.pct as pct_points,
         i.lesson_id,
         l.subject_id,
         coalesce(i.strand_id, l.strand_id) as strand_id
    from attempts a
    left join items   i on i.id = a.item_id
    left join lessons l on l.id = i.lesson_id
   where not is_tool_quiz(a.quiz_id)            -- 430 · وكان: left join quizzes q … where q.tool is null
)
select b.attempt_id,
       b.user_id,
       b.student_level_id,
       b.submitted_at,
       b.quiz_id,
       b.item_id,
       b.pct_points,
       b.lesson_id,
       b.subject_id,
       b.strand_id,
       row_number() over (partition by b.user_id, b.quiz_id order by b.submitted_at, b.attempt_id) as attempt_no,
       b.attempt_id = first_value(b.attempt_id) over (partition by b.user_id, b.quiz_id
                                                      order by b.submitted_at desc, b.attempt_id desc) as is_latest,
       c.answered,
       c.correct,
       case when c.answered > 0 then round(c.correct::numeric / c.answered::numeric * 100::numeric, 1) end as mastery
  from base b
  left join lateral (
    select count(*) filter (where ans.is_correct is not null) as answered,
           count(*) filter (where ans.is_correct)             as correct
      from answers ans
     where ans.attempt_id = b.attempt_id) c on true;


-- ═══════════════════ الختم ═══════════════════

insert into public.sql_log (n, title, applied_at)
values ('430', 'اختبارُ تحديد المستوى خارجَ أداء الطالب — بصفة الاختبار لا بما يراه القارئ', now())
on conflict (n) do update set applied_at = now();
