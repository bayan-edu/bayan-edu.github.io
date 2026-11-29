-- ══════════════════════════════════════════════════════════
-- 379 · إزالةُ الدرس — زرٌّ واحد يختار مسلكه: حذفٌ نهائيٌّ لما لم يمسّه طالب، وأرشفةٌ لما مسّه (٢٩ نوفمبر ٢٠٢٦)
--
-- لماذا:
--   ① **لا مسارَ اليوم لحذف درس.** `delete_quiz` ترفض ما رُبط بدرس، و`delete_item` تحذف مصدراً
--      واحداً، ولا `delete_lesson`. فدرسٌ قديمٌ أو خاطئٌ يبقى، أو يُحذف بهجرةٍ تُكتب له (`228`).
--      وقيس يوم الكتابة: ١٣٩٧ درساً · ٥٩ منشوراً · ولم يمسّ طالبٌ إلا آحاداً منها.
--   ② **والأرشفةُ نصفُ مبنيّة:** `lessons.archived_at` تقرؤه ٢٤ دالّةً وسياستان، ولا دالّةَ تكتبه
--      (قيس: صفرُ درسٍ مؤرشف). فهذا الملفّ يكتب نصفَها الغائب ولا يخترع عموداً.
--   ③ **قرارُ المالك (٢٩ نوفمبر):** زرٌّ واحد «إزالة الدرس»، والدالّةُ تختار:
--      - **لا أثرَ لطالب ⇐ حذفٌ نهائيّ** للدرس ومصادره واختباراته التي لا يشاركه فيها أحد.
--      - **فيه أثر ⇐ أرشفة** — «ما رآه الطالب يُحفظ». يُلغى نشره ويُختم `archived_at`، ويُرجَع عنه
--        بـ`restore_lesson`.
--      - **ودرسٌ يشترطه غيرُه ⇐ يُنقل الشرطُ تلقائياً** إلى ما كان المُزال يشترطه («انقل الشرط تلقائياً»).
--   ④ **«الأثر» يُعدّ بأوسع معانيه:** تقدّمٌ في مصدر · محاولة · إجابة · تسجيل · نجمة · سؤالٌ في
--      طابور المراجعة · بلاغٌ عن سؤال. **ومحاولةُ المعلّم أثرٌ أيضاً** — فالخطأُ إلى الأرشفة يُرجَع عنه،
--      والخطأُ إلى الحذف لا.
--   ⑤ **والاختبارُ يبقى إن كان لغير الدرس فيه حقّ:** يشاركه درسٌ آخر · محطّةُ أداة · طرفُ مسارِ تسكين ·
--      بنكٌ يسحب منه نموذج · اختبارٌ يتطلّبه آخر. يُحذف بندُه من الدرس ويبقى هو، ويُعدّ في `kept`.
--   ⑥ **والمفتاحُ يُخلى عند الأرشفة:** `lessons_author_key_uq` فريدٌ على (المقرَّر، المفتاح) **بلا شرط
--      الأرشفة**، ودوالُّ الاستيراد تطابق بين غير المؤرشف. فمؤرشفٌ يحتفظ بمفتاحه يُسقط استيرادَ بديله
--      بقيد التفرّد. ⇒ يُلحَق بالمفتاح `~رقم_الدرس`، ويُنزَع عند الاسترجاع إن بقي المفتاحُ حرّاً.
--   ⑦ **والسباقُ يُقفل:** عند التأكيد تُقفل صفوفُ الدرس ومصادره واختباراته قبل عدّ الأثر. فمحاولةٌ
--      تبدأ في تلك اللحظة تنتظر ثمّ تُردّ، ولا تُمحى بالتتابع صامتةً (`attempts → quizzes` تتابعٌ).
--   ⑧ **وما لا تبلغه الدالّة يُعدّ ولا يُحذف:** بطاقاتٌ تبقى بلا درس (`cards_orphaned`) · هدفٌ يفقد
--      مصدرَه العلاجيّ (`remedial`) · وملفّاتُ R2 خارج القاعدة أصلاً.
--
-- منشأة: lesson_removal_plan · remove_lesson · restore_lesson        معدَّلة: لا شيء
-- ══════════════════════════════════════════════════════════


-- ══════════════════════════════════════════════════════════
-- ① lesson_removal_plan — ما الذي يُزال، وهل فيه أثر؟ (داخليّة: بلا منح)
--    تُنادى من جوف `remove_lesson` وحدها. ومصدرٌ واحدٌ للعدّ: ما يراه المعلّم في التأكيد
--    هو عينُ ما يُبنى عليه الحذف.
-- ══════════════════════════════════════════════════════════
create or replace function public.lesson_removal_plan(p_lesson bigint)
returns jsonb
language plpgsql
stable security definer
set search_path to 'public'
as $function$
declare v_items bigint[]; v_all bigint[]; v_own bigint[]; v_qs bigint[];
        v_traces int; v_req bigint; v_unit bigint;
begin
  select requires_id, unit_id into v_req, v_unit from lessons where id = p_lesson;

  select coalesce(array_agg(id), '{}') into v_items
    from items where lesson_id = p_lesson;
  select coalesce(array_agg(distinct quiz_id), '{}') into v_all
    from items where lesson_id = p_lesson and quiz_id is not null;

  -- ⑤ اختبارٌ للدرس وحده: لا يشاركه أحد ولا يتّكئ عليه شيء
  select coalesce(array_agg(z.id), '{}') into v_own
    from quizzes z
   where z.id = any(v_all)
     and z.tool is null
     and z.role is distinct from 'bank'
     and not exists (select 1 from items i
                      where i.quiz_id = z.id and i.lesson_id is distinct from p_lesson)
     and not exists (select 1 from placement_routes r
                      where r.to_quiz = z.id or r.from_quiz = z.id)
     and not exists (select 1 from form_slots fs where fs.bank_id = z.id)
     and not exists (select 1 from quizzes o where o.requires_id = z.id and o.id <> z.id);

  select coalesce(array_agg(id), '{}') into v_qs
    from questions where quiz_id = any(v_own);

  -- ④ الأثر
  v_traces :=
      (select count(*) from item_progress    where item_id = any(v_items))
    + (select count(*) from attempts         where item_id = any(v_items) or quiz_id = any(v_own))
    + (select count(*) from answers          where question_id = any(v_qs))
    + (select count(*) from recordings       where item_id = any(v_items) or question_id = any(v_qs))
    + (select count(*) from star_log         where lesson_id = p_lesson)
    + (select count(*) from review_queue     where question_id = any(v_qs))
    + (select count(*) from question_reports where question_id = any(v_qs));

  return jsonb_build_object(
    'traces',    v_traces,
    'own',       to_jsonb(v_own),
    'items',     coalesce(array_length(v_items, 1), 0),
    'quizzes',   coalesce(array_length(v_own, 1), 0),
    'kept',      coalesce(array_length(v_all, 1), 0) - coalesce(array_length(v_own, 1), 0),
    'questions', coalesce(array_length(v_qs, 1), 0),
    'cards_orphaned', (select count(*) from card_lessons cl
                        where cl.lesson_id = p_lesson
                          and not exists (select 1 from card_lessons o
                                           where o.card_id = cl.card_id and o.lesson_id <> p_lesson)),
    'remedial',  (select count(*) from objectives o where o.remedial_item_id = any(v_items)),
    'borrowers', (select count(*) from unit_links ul where ul.unit_id = v_unit),
    'dependents', coalesce((select jsonb_agg(d.title order by d.position)
                              from lessons d where d.requires_id = p_lesson), '[]'::jsonb),
    'next',      (select n.title from lessons n where n.id = v_req));
end $function$;

revoke all on function public.lesson_removal_plan(bigint) from public, anon, authenticated;


-- ══════════════════════════════════════════════════════════
-- ② remove_lesson — النداءُ الأوّل يعرض، والثاني (p_confirm) يُزيل
--    والمسلكُ يُحسم عند التأكيد لا عند العرض: أثرٌ ظهر بينهما يقلب الحذفَ أرشفة.
-- ══════════════════════════════════════════════════════════
create or replace function public.remove_lesson(p_lesson bigint, p_confirm boolean default false)
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $function$
declare r record; v_plan jsonb; v_own bigint[]; v_mode text; v_dep int := 0;
begin
  select l.id, l.title, l.published, l.archived_at, l.requires_id,
         coalesce(c.subject_id, l.subject_id) as subject_id
    into r
    from lessons l left join courses c on c.id = l.course_id
   where l.id = p_lesson;
  if r.id is null then
    return jsonb_build_object('ok', false, 'error', 'الدرس غير موجود');
  end if;
  if not can_curate(r.subject_id) then
    return jsonb_build_object('ok', false, 'error', 'إزالة الدروس لفريق الإشراف');
  end if;

  -- ⑦ القفلُ قبل العدّ: ما بعده لا يسبقه
  if p_confirm then
    perform 1 from lessons where id = p_lesson for update;
    perform 1 from items   where lesson_id = p_lesson for update;
    perform 1 from quizzes
      where id in (select quiz_id from items where lesson_id = p_lesson and quiz_id is not null)
      for update;
  end if;

  v_plan := lesson_removal_plan(p_lesson);
  v_mode := case when (v_plan->>'traces')::int > 0 then 'archive' else 'delete' end;

  if v_mode = 'archive' and r.archived_at is not null then
    return jsonb_build_object('ok', false,
      'error', 'الدرس مؤرشف، وأثر الطلاب فيه يمنع حذفه');
  end if;

  if not p_confirm then
    return jsonb_build_object('ok', false, 'confirm', true, 'mode', v_mode,
                              'title', r.title, 'published', r.published)
           || (v_plan - 'own');
  end if;

  -- ③ الشرطُ يُنقل إلى ما كان المُزال يشترطه. وحارسُ الوحدات المستعارة (`lessons_link_guard`)
  --    قد يردّ النقل: فيُردّ الفعلُ كلُّه برسالةٍ تدلّ على العلاج، ولا يُسقَط الشرطُ صامتاً.
  begin
    update lessons d
       set requires_id = case when r.requires_id = d.id then null else r.requires_id end
     where d.requires_id = p_lesson;
    get diagnostics v_dep = row_count;
  exception when check_violation then
    return jsonb_build_object('ok', false,
      'error', 'يتطلّبه درس في وحدة مستعارة — يُفكّ شرطه أولاً');
  end;

  if v_mode = 'delete' then
    v_own := array(select jsonb_array_elements_text(v_plan->'own')::bigint);
    -- الاختباراتُ أولاً: تتسلسل إلى الأسئلة والخيارات والمفاتيح والمقاطع وبند الاختبار
    delete from quizzes where id = any(v_own);
    -- ثمّ الدرس: يتسلسل إلى مصادره وروابط أهدافه وبطاقاته
    delete from lessons where id = p_lesson;
  else
    -- ⑥ والمفتاحُ يُخلى لبديلٍ يُستورد به
    update lessons
       set published = false, archived_at = now(),
           author_key = case when author_key is null then null
                             else author_key || '~' || id end
     where id = p_lesson;
  end if;

  return jsonb_build_object('ok', true, 'mode', v_mode, 'title', r.title, 'relinked', v_dep)
         || (v_plan - 'own');
end $function$;

revoke all on function public.remove_lesson(bigint, boolean) from public, anon;
grant execute on function public.remove_lesson(bigint, boolean) to authenticated;


-- ══════════════════════════════════════════════════════════
-- ③ restore_lesson — الرجوعُ عن الأرشفة. يعود الدرسُ غيرَ منشور: النشرُ قرارٌ ثانٍ له حرّاسُه.
--    وما نُقل من شروطٍ عند الأرشفة لا يُعاد: يُضبط باليد إن أُريد.
-- ══════════════════════════════════════════════════════════
create or replace function public.restore_lesson(p_lesson bigint)
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $function$
declare r record; v_key text; v_dup text;
begin
  select l.id, l.title, l.course_id, l.archived_at, l.author_key,
         coalesce(c.subject_id, l.subject_id) as subject_id
    into r
    from lessons l left join courses c on c.id = l.course_id
   where l.id = p_lesson;
  if r.id is null then
    return jsonb_build_object('ok', false, 'error', 'الدرس غير موجود');
  end if;
  if not can_curate(r.subject_id) then
    return jsonb_build_object('ok', false, 'error', 'استرجاع الدروس لفريق الإشراف');
  end if;
  if r.archived_at is null then
    return jsonb_build_object('ok', false, 'error', 'الدرس غير مؤرشف');
  end if;

  -- العنوانُ فريدٌ بين الحيّ في المقرَّر (حارسُ `save_lesson` نفسُه)
  select l.title into v_dup from lessons l
   where l.course_id = r.course_id and l.archived_at is null
     and l.id <> p_lesson and norm_ar(l.title) = norm_ar(r.title)
   limit 1;
  if v_dup is not null then
    return jsonb_build_object('ok', false,
      'error', 'يوجد درس بهذا العنوان في المقرَّر: ' || v_dup);
  end if;

  v_key := case when r.author_key is null then null
                when right(r.author_key, length('~' || r.id)) = '~' || r.id
                  then left(r.author_key, length(r.author_key) - length('~' || r.id))
                else r.author_key end;
  if v_key is not null
     and exists (select 1 from lessons l
                  where l.course_id = r.course_id and l.author_key = v_key and l.id <> p_lesson) then
    return jsonb_build_object('ok', false,
      'error', 'مفتاح الدرس يحمله درس آخر في المقرَّر');
  end if;

  update lessons set archived_at = null, author_key = v_key where id = p_lesson;
  return jsonb_build_object('ok', true, 'title', r.title);
end $function$;

revoke all on function public.restore_lesson(bigint) from public, anon;
grant execute on function public.restore_lesson(bigint) to authenticated;


insert into public.sql_log (n, title, applied_at)
values ('379', 'إزالةُ الدرس — زرٌّ واحد يختار مسلكه: حذفٌ نهائيٌّ لما لم يمسّه طالب، وأرشفةٌ لما مسّه', now())
on conflict (n) do update set applied_at = now();
