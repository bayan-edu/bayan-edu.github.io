-- ══════════════════════════════════════════════════════════
-- 462 · لا أحدَ معلّمُ نفسه: `teaches()` تردّ صاحبَها، والكتابةُ المباشرة تُسحب عن الفصول وعن موادّ المعلّم (٢٣ ديسمبر ٢٠٢٦)
--
-- لماذا:
--   `teaches(طالب)` هي مفتاحُ المعلّم إلى طالبه: بها يقرأ محاولاته ويكتب درجةَ المقاليّ والتعليق. وكان للطالب أن يصير
--   في نظرها معلّمَ نفسه، من بابين:
--     ① `classes` و`enrollments`: السياسةُ `p_classes_write` لا تسأل عن الدور، و`p_enroll_join` لا تسأل عن رمز الانضمام
--        ⇒ ينشئ فصلاً هو معلّمُه ويسجّل نفسَه فيه.
--     ② `teacher_subjects`: السياسةُ `p_tsubj_write` لا تسأل عن الدور ⇒ يكتب نفسَه معلّماً يستقبل في مادّة، ثمّ
--        `choose_mentor(المادّة, نفسه)` تقبله، فهي لا تسأل عن الدور ولا تمنع اختيار النفس.
--
--   🔎 قِيس على الحيّة بتجربةٍ جافّة (٢٣ ديسمبر): من كلا البابين صارت `teaches(نفسه)` صحيحة، وكتب الطالبُ تعليقَ المعلّم في
--      محاولاته السبع. وبهذا الملفّ يُرفض البابان، والصلاتُ الـ١٧ القائمة تقرأ وتصحّح كما كانت. **ولا أثرَ لاستغلالٍ في
--      البيانات:** الجدولان فارغان، ولا معلّمَ لنفسه في `mentorships`، ولا طالبَ في `teacher_subjects`.
--
--   🔑 **والحارسُ في `teaches()` نفسِها، لا في دورِ من ينشئ:** `register_teacher` تمنح الدور فوراً لأيّ حساب (قرارٌ منذ
--      ‏`120`)، فاشتراطُ «معلّم» خطوةٌ يقطعها الطالبُ في نداءٍ واحد. وكلُّ سياسةِ قراءةٍ تستعمل `teaches` تسمح لصاحب
--      الصفّ قبلها (`user_id = auth.uid() or …`)، فلا يضيع على أحدٍ شيءٌ من بياناته. **والمشرفُ كما كان.**
--   🔑 **والكتابةُ بالدوالّ وحدها:** موادُّ المعلّم تكتبها أربعُ دوالّ (`register_teacher` · `set_my_subjects` ·
--      ‏`set_subject_capacity` · `admin_set_teacher_subjects`)، كلُّها `security definer` وتسأل عن الدور أو تمنحه، ولا
--      كتابةَ مباشرةً في الواجهة. والفصولُ بلا شاشةٍ ولا دالّة ⇒ تُغلق حتى تُبنى.
--
--   🔎 **وعطلٌ وُجد في الطريق:** سياستا القراءة على `classes` و`enrollments` تستعلم كلٌّ منهما عن الأخرى ⇒ كلُّ قراءةٍ
--      بدور `authenticated` ترفع `42P17 infinite recursion`. فتُقطع الحلقةُ من جهة `classes`: يقرؤها معلّمُها والمشرف.
--      ⚠️ **والطالبُ المسجَّل لا يقرأ صفَّ فصله**، ففيه `join_code`. ومن بنى شاشةَ الفصول أعطاه الاسمَ بدالّة.
--
--   ⛔ **ولا يشمل:** شخصاً بحسابين، سجّل أحدَهما معلّماً ثمّ اختاره من الآخر — علاجُه مراجعةُ تسجيل المعلّمين، وهو قرارٌ
--      مستقلّ. ولا دالّةَ انضمامٍ بالرمز: قراراتُ المجموعة معلَّقة (`spec-reading-motivation.md` §٥).
--
--   **معدَّلة:** `teaches(uuid)` (في لقطة `00_schema.sql`) · `choose_mentor(bigint, uuid)` (أصلُها `124`) · السياسة `p_classes_read` ·
--   صلاحياتُ الجداول الثلاثة. **تسقط:** `p_classes_write` · `p_enroll_join` · `p_tsubj_write`. **ولا منشأة.**
-- ══════════════════════════════════════════════════════════


-- ═══════════ ① teaches — معدَّلة ═══════════

create or replace function public.teaches(p_student uuid)
 returns boolean
 language sql
 stable security definer
 set search_path to 'public'
as $function$
  select is_admin() or (
    p_student is distinct from auth.uid()      -- لا أحدَ معلّمُ نفسه، من أيّ طريقٍ جاء الصفّ (462)
    and (
      exists (
        select 1 from mentorships m
        where m.student_id = p_student
          and m.teacher_id = auth.uid()
          and m.active
      ) or exists (
        select 1 from enrollments e
        join classes c on c.id = e.class_id
        where e.student_id = p_student and c.teacher_id = auth.uid()
      )
    )
  );
$function$;


-- ═══════════ ② choose_mentor — معدَّلة في موضعٍ واحد ═══════════
-- `teaches_subject` تقرأ `mentorships` وحدها، فالحارسُ هنا يحميها كما يحمي `teaches`

do $$
declare
  v text := pg_get_functiondef('public.choose_mentor(bigint,uuid)'::regprocedure);
  a text := $a$if auth.uid() is null then raise exception 'يجب تسجيل الدخول'; end if;$a$;
  n int;
begin
  if position('if p_teacher = auth.uid() then' in v) > 0 then
    raise notice 'choose_mentor: الحارسُ موجودٌ من قبل';
    return;
  end if;
  n := (length(v) - length(replace(v, a, ''))) / length(a);
  if n <> 1 then
    raise exception 'choose_mentor: وُجد الموضعُ % مرّة لا مرّةً واحدة', n;
  end if;
  execute replace(v, a, a || $b$

  -- لا أحدَ معلّمُ نفسه (462)
  if p_teacher = auth.uid() then
    return jsonb_build_object('ok', false,
      'error', 'هذا حسابك، ويمكنك اختيار معلم آخر');
  end if;$b$);
end $$;


-- ═══════════ ③ الفصول: قراءةٌ بلا كتابة ═══════════

revoke all on public.classes, public.enrollments from anon, authenticated;
grant select on public.classes, public.enrollments to authenticated;

drop policy if exists p_classes_write on public.classes;
drop policy if exists p_enroll_join   on public.enrollments;

-- بلا سؤالٍ عن `enrollments` ⇒ تنقطع الحلقة، و`p_enroll_read` تبقى كما هي
drop policy if exists p_classes_read on public.classes;
create policy p_classes_read on public.classes for select
  using (teacher_id = auth.uid() or is_admin());


-- ═══════════ ④ موادُّ المعلّم: الكتابةُ بالدوالّ وحدها ═══════════
-- القراءةُ لا تُمسّ: `p_tsubj_read` ومنحُ `select` كما كانا

revoke insert, update, delete, truncate, references, trigger
  on public.teacher_subjects from anon, authenticated;

drop policy if exists p_tsubj_write on public.teacher_subjects;


-- ═══════════ ⑤ ما صار إليه ═══════════
-- يُقرأ من القاعدة لا من الأسطر أعلاه: منحٌ من طريقٍ آخر أو سياسةٌ باسمٍ آخر تُبقي البابَ والملفُّ يبدو ناجحاً

do $$
declare v_open text; v_pol text;
begin
  select string_agg(r || ' ' || p || ' ' || t, ' · ') into v_open
    from unnest(array['anon','authenticated']) r,
         unnest(array['INSERT','UPDATE','DELETE','TRUNCATE']) p,
         unnest(array['public.classes','public.enrollments','public.teacher_subjects']) t
   where has_table_privilege(r, t, p);
  select string_agg(tablename || '.' || policyname, ' · ') into v_pol
    from pg_policies
   where schemaname = 'public' and cmd <> 'SELECT'
     and tablename in ('classes','enrollments','teacher_subjects','mentorships');
  if v_open is not null or v_pol is not null then
    raise exception 'بابُ كتابةٍ باقٍ — منح: % · سياسة: %', v_open, v_pol;
  end if;
end $$;


-- ═══════════ ⑥ السجلّ ═══════════

insert into public.sql_log (n, title, applied_at)
values ('462', 'لا أحدَ معلّمُ نفسه: teaches() تردّ صاحبَها، والكتابةُ المباشرة تُسحب عن الفصول وعن موادّ المعلّم', now())
on conflict (n) do update set applied_at = now();
