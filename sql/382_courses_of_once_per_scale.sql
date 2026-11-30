-- ══════════════════════════════════════════════════════════════════════
--  ٣٨٢ · courses_of تسأل عن كلّ سلّمٍ مرّةً لا عن كلّ مقرَّر — والجوابُ كما كان
-- ══════════════════════════════════════════════════════════════════════
--
--  الخطوةُ الثانية في سعة الذروة (الأولى `381`). وبعد `381` بقيت رئيسةُ الطالب (`list_subjects`) ٥٤٠–٧٠٠ م.ث،
--  وقِيس ما فيها بعدّاد النداءات (٢٩ نوفمبر ٢٠٢٦ · بهويّة طالب):
--
--        can_view_level  ٤٢٣٧ نداءً   ٢٠٦ م.ث        my_level_id  ٤٦٣٤ نداءً   ٢٣٩ م.ث
--        my_rank         ٤٢٧٥ نداءً    ٨٨ م.ث        courses_of     ١٩ نداءً    ٤٩ م.ث
--
--  🔴 **والعلّة:** `courses_of` تسأل عن كلّ مقرَّرٍ من المئتين والاثنين والثلاثين «أيرى الطالبُ مستواه؟ ما طبقتُه؟ ما
--     مستواه في سلّم المادّة؟» — وجوابُ الثلاثة لا يتبع المقرَّرَ بل **سلّمَه**، والسلالمُ تسعة.
--
--  🔑 **فالتغييرُ ثلاثةُ مواضعَ لا غير:** جدولٌ صغيرٌ `sc` يُحسب أوّلَ النداء — سطرٌ لكلّ سلّم، فيه `my_level_id`
--     و`my_rank` و`my_tier` **بأنفسها** (القارئُ الواحد للمستوى · `126` — تُنادى ولا تُكرَّر) — ثمّ تقرأ منه المواضعُ
--     الثلاثة التي كانت تنادي: `my_level_id` في «مقرَّرُه الحاضر»، و`can_view_level` و`my_tier` في الشرط.
--     وما عداها — الشروطُ وترتيبُها وتعليقاتُها وجملةُ `from` — **بحرفه**.
--
--  🔑 **ومعنى `can_view_level` منقولٌ كما هو:** المعلّمُ والمدير يمرّان قبله (أوّلُ الشرط)، والمستوى الفارغُ قبله —
--     فيبقى منها: رتبةُ الطالب في **سلّم المستوى نفسِه** (لا سلّم المادّة: ستّةُ مقرَّراتٍ يختلفان فيها اليوم)،
--     و«‏-1‏» لمن لا مستوى له ⇒ لا يرى، وإلّا `رتبةُ المستوى <= رتبتُه`.
--
--  🔑 **و`sc` لا يُحسب لمن لا يحتاجه:** فارغٌ للمعلّم والمدير (كانا يمرّان بلا نداءٍ واحد، ويبقيان)، ولمقرَّرٍ بعينه
--     (`p_course` · `lesson_member` تناديها لكلّ درس) سلّمُ مادّته وسلّمُ مستواه وحدهما.
--     📌 ويعتمد على ثلاثة قيودٍ قائمة (قِيست): `levels.scale_id` إلزاميٌّ ومفتاحُه `scales` · `subjects.scale_id`
--        مفتاحُه `scales` · `courses.level_id` مفتاحُه `levels`. وسلّمٌ يغيب عن `sc` يحجب ولا يفتح.
--
--  🔑 **واللغةُ `plpgsql` بالقياس لا بالذوق** — الصيغتان جُرّبتا في جافّةٍ واحدة على الحيّة، وأجوبتُهما واحدة:
--        الرئيسة            قبل ٦٦٢–٦٩٧ م.ث   ·  `sql` ٢٢٠   ·  `plpgsql` ١٨٥
--        دروسُ مادّة (٢٢)    قبل ٢٥٧         ·  `sql` ٢٨٣–٢٨٨ (أسوأ: تُحضَّر مع كلّ نداءٍ من `lesson_member`)  ·  `plpgsql` ٢٠٤–٢١٩
--     ⚠️ ولذلك `#variable_conflict use_column`: أعمدةُ الناتج (`level_id` · `subject_id` …) متغيّراتٌ في `plpgsql`،
--        واسمٌ يلتبس بها يرفع خطأً ساعةَ النداء لا ساعةَ الإنشاء.
--
--  📌 **ولم يُضَف `order by` عمداً:** الترتيبُ اليوم ترتيبُ الخطّة (للمعلّم ليس تصاعديّاً)، و`list_subjects` تلتقط
--     «أوّلَ» مقرَّرٍ بـ`limit 1` — فتثبيتُه يغيّر ما يُعرض، وذاك قرارٌ لا يُدسّ في ملفّ أداء. والحارسُ ③ يقارن
--     التسلسلَ لا المجموعةَ وحدها.
--
--  ⚠️ **وما لا يصلحه هذا الملفّ، معلومٌ لا غفلة:** `list_subjects` تنادي `my_courses` تسعَ عشرةَ مرّة، و`list_lessons`
--     تفحص `can_see_deck` لكلّ بطاقة. كلٌّ في ملفّه.
--
--  📌 **ولا `grant` هنا عمداً:** الدالّةُ للمالك و`service_role` وحدهما (قِيس `proacl`)، و`create or replace` يُبقيه.
-- ══════════════════════════════════════════════════════════════════════


-- ── حارسُ الرقم ───────────────────────────────────────────────────────
--  كُتب مسوّدةً والأرقامُ تُحجز في اليوم نفسه، و`on conflict` في ذيله يكتب فوق سطر غيره بلا شكوى.

do $$
begin
  if exists (select 1 from public.sql_log where n = '382' and title not like 'courses_of %') then
    raise exception 'الرقم 382 أخذه ملفٌّ آخر — يُعاد ترقيمُ هذا الملفّ قبل تطبيقه';
  end if;
end $$;


-- ── معدَّلة لا منشأة: courses_of (183 · 184 · 193 · 201) ───────────────
--
--  أربعةُ حرّاس، وكلٌّ يرفع استثناءً فلا يُكتب شيء (المتنُ كلُّه جملةٌ واحدة):
--    ① صُحّحت من قبل ⇒ يُخبر ويمضي — فالملفُّ يُعاد تشغيله.
--    ② الحيّةُ هي ما قُرئ يومَ الكتابة: لغتُها `sql` ومتنُها بـmd5 المقيس على القاعدة الحيّة (٢٩ نوفمبر).
--    ③ جوابُها قبل الاستبدال وبعده واحدٌ **بتسلسله**: النداءُ الكامل لكلّ مستخدم (ومعهم «بلا مستخدم»)، ونداءُ
--       المقرَّر الواحد لكلّ مقرَّرٍ (ومعها رقمٌ لا مقرَّرَ له) لأوّل عشرين مستخدماً.
--       📌 ويُحسب ساعةَ التطبيق وحدها (① يسبقه عند الإعادة).
--    ④ المنحُ بعد الاستبدال هو المنحُ قبله.

do $do$
declare
  sig      constant regprocedure := 'public.courses_of(uuid,bigint)'::regprocedure;
  q_row    constant text := $q$t.course_id || '/' || t.subject_id || '/' || coalesce(t.level_id::text, '∅') || '/' || coalesce(t.is_current::text, '∅')$q$;
  q_full   constant text := $q$
    select md5(string_agg(coalesce(u.id::text, '∅') || '>' || coalesce((
             select string_agg($q$ || q_row || $q$, ',' order by t.ord)
               from public.courses_of(u.id) with ordinality as t(course_id, subject_id, level_id, is_current, ord)), '∅'),
           '|' order by u.id nulls first))
      from (select id from public.profiles union all select null::uuid) u $q$;
  q_single constant text := $q$
    select md5(string_agg(u.id::text || '>' || k.id || '=' || coalesce((
             select string_agg($q$ || q_row || $q$, ',' order by t.ord)
               from public.courses_of(u.id, k.id) with ordinality as t(course_id, subject_id, level_id, is_current, ord)), '∅'),
           '|' order by u.id, k.id))
      from (select id from public.profiles order by id limit 20) u
     cross join (select id from public.courses union all select -1::bigint) k $q$;
  v_lang   text;
  v_src    text;
  v_acl    text;
  v_full0  text;  v_one0 text;
  v_full1  text;  v_one1 text;
begin
  select l.lanname, p.prosrc, coalesce(p.proacl::text, '')
    into v_lang, v_src, v_acl
    from pg_proc p join pg_language l on l.oid = p.prolang
   where p.oid = sig;

  if v_lang = 'plpgsql' and position('sc as materialized' in v_src) > 0 then        -- ①
    raise notice 'courses_of : بسلالمها من قبل — لا يُكتب شيء';
    return;
  end if;

  if v_lang <> 'sql' or md5(v_src) <> '060be0efed649aff408fba75fdf84bb4' then      -- ②
    raise exception 'courses_of : الحيّةُ ليست ما قُرئ (اللغة % · md5 %) — لا يُستبدل على الظنّ', v_lang, md5(v_src);
  end if;

  execute q_full   into v_full0;
  execute q_single into v_one0;

  execute $ddl$
create or replace function public.courses_of(p_user uuid, p_course bigint default null::bigint)
 returns table(course_id bigint, subject_id bigint, level_id bigint, is_current boolean)
 language plpgsql
 stable security definer
 set search_path to 'public'
as $function$
#variable_conflict use_column
begin
  return query
  -- 382 · جوابُ كلّ سلّمٍ مرّةً أوّلَ النداء — بالقرّاء أنفسِهم (126)، لا بنسخةٍ من حكمهم. وفارغٌ للمعلّم والمدير
  --       (يمرّان قبل أن يُسأل)، ولمقرَّرٍ بعينه سلّمُ مادّته وسلّمُ مستواه وحدهما.
  with sc as materialized (
    select x.id                      as scale_id,
           my_level_id(x.id, p_user) as level_id,
           my_rank(x.id, p_user)     as rank,
           my_tier(x.id, p_user)     as tier
      from scales x
     where not exists (select 1 from profiles where id = p_user and role in ('teacher','admin'))
       and (p_course is null
            or x.id in (select s.scale_id  from courses c join subjects s on s.id = c.subject_id where c.id = p_course
                        union all
                        select lv.scale_id from courses c join levels lv  on lv.id = c.level_id  where c.id = p_course))
  )
  select c.id, c.subject_id, c.level_id,
         (exists (select 1 from profiles where id = p_user and role in ('teacher','admin'))
          or c.level_id is null or c.level_id = (select sc.level_id from sc where sc.scale_id = s.scale_id)   -- 382 · كان my_level_id(s.scale_id, p_user)
          or s.placement = 'open')   -- 201 · المادّةُ المفتوحة مستوياتُها كلُّها حاضرة: يختار الطالبُ مستواه (English Lab · ق٤)
  from courses c join subjects s on s.id = c.subject_id
  where c.active and s.active
    and (p_course is null or c.id = p_course)   -- 184 · مقرَّرٌ بعينه: شرطُه له وحده لا للمقرَّرات كلِّها
    and (exists (select 1 from profiles where id = p_user and role in ('teacher','admin')) or (
      (s.placement <> 'profile'
       or s.scale_id is null
       or s.scale_id = (select scale_id from profiles where id = p_user))
    -- 382 · كان can_view_level(c.level_id, p_user): رتبتُه في سلّم المستوى نفسِه، و«-1» لمن لا مستوى له ⇒ لا يرى
    and (c.level_id is null or s.placement = 'open'
         or (select case when coalesce(sc.rank, -1) < 0 then false else lv.rank <= sc.rank end
               from levels lv left join sc on sc.scale_id = lv.scale_id
              where lv.id = c.level_id))
    and (c.tier is null or c.tier = (select sc.tier from sc where sc.scale_id = s.scale_id))   -- 201 · والمستوى فيها عنوانٌ لا باب · 382 · كان my_tier(s.scale_id, p_user)
    -- 193 · مدى الصفوف: رتبةُ صفّ الطالب في منهجه الدراسيّ بين حدّي المقرَّر — بـmy_rank، القارئِ الواحد للمستوى (126).
    --       ومن لا صفَّ دراسيّاً له (جامعيّ · أخرى · لم يحدّد صفّه) لا يراه
    and (c.min_rank is null or (
          select my_rank(pr.scale_id, p_user) from profiles pr
            join scales sx on sx.id = pr.scale_id and sx.kind = 'academic'
           where pr.id = p_user) between c.min_rank and c.max_rank)
    and (c.path_id is null
         or c.path_id = (select path_id from profiles where id = p_user))
    -- 183 · الشُّعبة: فارغةٌ لكلّ الشُّعب، وإلّا فشُعبةُ الطالب في مادّة المقرَّر — ومن لم يختر لا يراه
    and (c.stream_id is null
         or c.stream_id = (select ss.stream_id from student_streams ss
                            where ss.user_id = p_user and ss.subject_id = c.subject_id))
    and (c.elective_group is null
      or exists (select 1 from student_courses x
                  where x.user_id = p_user and x.course_id = c.id)
      or not exists (select 1 from student_courses x
                     join courses c2 on c2.id = x.course_id
                     where x.user_id = p_user
                       and c2.level_id is not distinct from c.level_id
                       and c2.path_id is not distinct from c.path_id
                       and c2.elective_group = c.elective_group))));
end
$function$
$ddl$;

  execute q_full   into v_full1;
  execute q_single into v_one1;
  if v_full1 is distinct from v_full0 or v_one1 is distinct from v_one0 then        -- ③
    raise exception 'courses_of : تغيّر جوابٌ بعد الاستبدال (الكامل % ⇐ % · المقرَّرُ الواحد % ⇐ %) — لا يُكتب شيء',
      v_full0, v_full1, v_one0, v_one1;
  end if;

  if coalesce((select p.proacl::text from pg_proc p where p.oid = sig), '') <> v_acl then   -- ④
    raise exception 'courses_of : تغيّر المنحُ بعد الاستبدال — لا يُكتب شيء';
  end if;
end $do$;


insert into public.sql_log (n, title, applied_at)
values ('382', 'courses_of تسأل عن كلّ سلّمٍ مرّةً لا عن كلّ مقرَّر — والجوابُ كما كان', now())
on conflict (n) do update set applied_at = now();
