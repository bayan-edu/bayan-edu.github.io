-- ══════════════════════════════════════════════════════════
-- 380 · حذفُ اختبارين فارغين بلا درس — ١٩ «Routing» و٣٥ «1 - 4 البلاغة: الحقيقةُ والمجازُ» (٢٩ نوفمبر ٢٠٢٦)
--
-- لماذا:
--   ① **ظهرا عند التحقّق من أوّل حذفٍ بـ`remove_lesson`** (379): عُدَّ ما بقي من اختباراتٍ بلا درس
--      ليُعرف هل خلّف الحذفُ يتيماً — فلم يخلّف، وظهر هذان قديمين من قبله.
--   ② **ولا يبلغهما أحدٌ من الواجهة** (قيس): محرّرُ الاختبار يُفتح من درسٍ أو من أدوات القياس
--      (`list_tools` · ما له `tool`) أو من بنوك المادّة (`subject_banks` · بنكٌ ونموذج) — واختبارٌ
--      دورُه `quiz` بلا درسٍ ولا أداة لا تعرضه شاشة. و`admin_overview` تعدّ المنشور وحده.
--      فلا زرَّ يحذفهما، و`delete_quiz` زرُّها في أدوات القياس وحدها.
--   ③ **ومن أين يأتي مثلُهما:** `delete_item` تحذف بندَ الاختبار من الدرس وتُبقي الاختبار.
--      وعلاجُ المنبع قرارٌ يُعرض، لا يُدسّ في ملفِّ حذف.
--   ④ **إذنُ المالك (٢٩ نوفمبر):** «نعم احذفهما».
--   ⑤ **ما يُحذف** (قيس قبل الكتابة): اختباران · صفرُ سؤال · صفرُ مقطع · صفرُ بند · صفرُ محاولة.
--      والدرسُ ٢٣ الذي يحمل عنوانَ ٣٥ قائمٌ باختباريه (٢٧ · ٣٨) ولا يُمسّ.
--   ⑥ **حرّاسٌ قبل الحذف:** غيرُ منشور · بلا أداة · دورُه `quiz` · لا سؤالَ ولا مقطعَ ولا بندَ ولا
--      محاولة · ولا مسارَ تسكين ولا خانةَ نموذج · ولا يتطلّبه اختبار. **وأيُّ حارسٍ يسقط ⇐ لا يُحذف شيء.**
--   ⑦ **قابلٌ لإعادة التشغيل:** ما حُذف لا يوجد، فالإعادةُ تُخبر وتمضي.
-- ══════════════════════════════════════════════════════════

do $$
declare
  v_ids constant bigint[] := array[19, 35];
  v_left int; v_bad text; v_n int;
begin
  select count(*) into v_left from quizzes where id = any(v_ids);
  if v_left = 0 then
    raise notice 'حُذف الاختباران من قبل'; return;
  end if;

  select string_agg(x, ' · ') into v_bad from (
    select 'منشور أو له أداة أو ليس اختبارَ درس: ' || string_agg(id::text, ',') x from quizzes
     where id = any(v_ids) and (published or tool is not null or role is distinct from 'quiz') having count(*) > 0
    union all select 'فيه أسئلة'        from questions        where quiz_id = any(v_ids) having count(*) > 0
    union all select 'فيه مقاطع'        from passages         where quiz_id = any(v_ids) having count(*) > 0
    union all select 'مربوطٌ بدرس'      from items            where quiz_id = any(v_ids) having count(*) > 0
    union all select 'محاولاتٌ مسجَّلة'  from attempts         where quiz_id = any(v_ids) having count(*) > 0
    union all select 'مسارُ تسكين'      from placement_routes where from_quiz = any(v_ids) or to_quiz = any(v_ids) having count(*) > 0
    union all select 'خانةُ نموذج'      from form_slots       where form_id = any(v_ids) or bank_id = any(v_ids) having count(*) > 0
    union all select 'اختبارٌ يتطلّبه'   from quizzes          where requires_id = any(v_ids) having count(*) > 0
  ) g;
  if v_bad is not null then
    raise exception 'لا يُحذف شيء: %', v_bad;
  end if;

  delete from quizzes where id = any(v_ids);
  get diagnostics v_n = row_count;
  if v_n <> v_left then
    raise exception 'حُذف % لا % — لا يُحذف شيء', v_n, v_left;
  end if;
end $$;

insert into public.sql_log (n, title, applied_at)
values ('380', 'حذفُ اختبارين فارغين بلا درس — ١٩ «Routing» و٣٥ «1 - 4 البلاغة: الحقيقةُ والمجازُ»', now())
on conflict (n) do update set applied_at = now();
