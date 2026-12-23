-- ══════════════════════════════════════════════════════════
-- 461 · المعلّمُ يكتب في محاولة طالبه أعمدةَ التصحيح وحدها، لا نسبتَها (٢٣ ديسمبر ٢٠٢٦)
--
-- لماذا:
--   السياسةُ `p_attempts_grade` تقول أيَّ صفٍّ يعدّله المعلّم (`teaches`)، ولا تقول أيَّ عمود. وكان `authenticated` يملك
--   `UPDATE` على الجدول كلّه، فيبلغ المعلّمُ من واجهة البيانات ما لا تعرضه شاشةُ التصحيح.
--
--   🔎 قِيس على الحيّة قبل أيّ سطر (تجربةٌ جافّة · ٢٣ ديسمبر):
--     • معلّمٌ كتب `pct` و`score` و`regrades` وتاريخَ التسليم في محاولة طالبه، ونقلها إلى طالبٍ آخر من طلابه ⇒ قُبلت كلُّها.
--       و`pct` يفتح الدروس (`lesson_done_at`) ويمنح النجوم (الزنادُ `star_attempt`).
--     • وطالبٌ أنشأ فصلاً هو معلّمُه وسجّل نفسَه فيه، فصارت `teaches(نفسه)` صحيحة ⇒ رفع نسبتَه بنفسه.
--     • والكتابةُ المباشرة الوحيدة في الواجهة `saveGrade` (`js/api.js`): الأعمدةُ الخمسة أدناه لا غير.
--     • والدوالُّ التي تعدّل الجدول ثلاث (`submit_attempt` · `void_question` · `mark_feedback_read`)، وكلُّها
--       `security definer` ومالكُها `postgres` ⇒ لا تمرّ بمنح المستدعي.
--
--   🔑 **والعلاجُ في المنح لا في السياسة:** المنحُ يقول أيَّ عمود، والسياسةُ تقول أيَّ صفّ — كما في `profiles`.
--   ⚠️ **وعمودٌ جديد في `attempts` لا يكتبه المتصفّحُ حتى يُمنح هنا صريحاً** — فمن زاد حقلاً في `saveGrade` زاده في المنح.
--
--   ⛔ **ولا يشمل:** مدى `essay_score` (لا يدخل في النسبة) · واسمَ المصحّح `graded_by` (لا تقرؤه شاشة) · وبابَ «الطالبُ
--      معلّمُ نفسه» من `classes`: يبقى له منه أن يكتب لنفسه تعليقاً ودرجةَ مقاليّ — وله ملفُّه.
--   🔎 و`answers` لا تحتاج مثلَه: لا سياسةَ كتابةٍ فيها، فتعديلُ المعلّم وحذفُه يصيبان صفرَ صفوف وإضافتُه تُرفض.
--
--   **معدَّلة:** صلاحيةُ `UPDATE` على `public.attempts`. **ولا منشأة.** والسياستان والقراءةُ كما كانتا.
-- ══════════════════════════════════════════════════════════


-- ═══════════ ① المنح ═══════════
-- سحبُ صلاحية الجدول يسحب معها ما مُنح على أعمدته ⇒ السطران معاً يُعادان بلا أثرٍ زائد

revoke update on public.attempts from anon, authenticated;

grant update (essay_score, teacher_comment, graded_at, graded_by, read_by_student)
  on public.attempts to authenticated;


-- ═══════════ ② ما صار إليه ═══════════
-- يُقرأ من القاعدة لا من السطرين أعلاه: منحٌ من طريقٍ آخر (`public` أو دورٌ يُورَث) يُبقي الفتحةَ والملفُّ يبدو ناجحاً

do $$
declare v_auth text; v_anon text;
begin
  select string_agg(a.attname, ' ' order by a.attname) filter (where has_column_privilege('authenticated', a.attrelid, a.attnum, 'UPDATE')),
         string_agg(a.attname, ' ' order by a.attname) filter (where has_column_privilege('anon',          a.attrelid, a.attnum, 'UPDATE'))
    into v_auth, v_anon
    from pg_attribute a
   where a.attrelid = 'public.attempts'::regclass and a.attnum > 0 and not a.attisdropped;
  if v_auth is distinct from 'essay_score graded_at graded_by read_by_student teacher_comment' or v_anon is not null then
    raise exception 'أعمدةُ التعديل ليست الخمسة وحدها — authenticated: % · anon: %', v_auth, v_anon;
  end if;
end $$;


-- ═══════════ ③ السجلّ ═══════════

insert into public.sql_log (n, title, applied_at)
values ('461', 'المعلّمُ يكتب في محاولة طالبه أعمدةَ التصحيح وحدها، لا نسبتَها', now())
on conflict (n) do update set applied_at = now();
