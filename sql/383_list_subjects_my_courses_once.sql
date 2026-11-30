-- ══════════════════════════════════════════════════════════════════════
--  ٣٨٣ · list_subjects تحسب مقرَّرات الطالب مرّةً في النداء لا في سبعة مواضع — والجوابُ كما كان
-- ══════════════════════════════════════════════════════════════════════
--
--  الخطوةُ الثالثة في سعة الذروة (`381` · `382`). وبعدهما رئيسةُ الطالب ١٧٤ م.ث، وقِيس ما فيها (٢٩ نوفمبر ٢٠٢٦):
--  `my_courses()` مكتوبةٌ في سبعة مواضع من `list_subjects` وتُشغَّل تسعَ عشرةَ مرّة (وللمعلّم ثمانيَ عشرة)، وكلُّ
--  تشغيلٍ يعيد `courses_of` على المقرَّرات كلِّها — ٧٧ م.ث من ١٧٤. وجوابُها واحدٌ في النداء كلِّه: الدالّةُ `stable`
--  والجملةُ واحدة.
--
--  🔑 **فالتغييرُ سطرٌ يُزاد وسبعةُ مواضع تقرأ منه:** `with mc as materialized (select * from my_courses())` أوّلَ
--     الجملة، و`my_courses() m` تصير `mc m` حيث وردت. الاسمُ المستعار `m` باقٍ، فما بعده لا يُمسّ.
--
--  🔑 **وتُرقَّع الحيّةُ ولا يُنسَخ متنُها:** الدالّةُ مئةُ سطرٍ عُدّلت في `124` و`183` و`193` وغيرِها، ونسخُها هنا
--     يجمّدها على ما كانت يومَ النسخ. فتُقرأ ساعةَ التطبيق، ويُعدّ الموضعُ قبل استبداله — وعددٌ مخالفٌ يرفع استثناءً.
--
--  📌 **والترتيبُ كما كان:** `mc` تحفظ صفوفَ `my_courses()` بترتيبها، و`limit 1` الذي يلتقط «مقرَّرَه» (ثغرةُ
--     الترتيب المذكورةُ في `382`) يقرأ منها. والحارسُ ③ يقارن الناتجَ كلَّه حرفاً، وفيه ذاك العنوان.
--
--  📌 **ولم تُمسّ `course_lessons()`** (ثلاثةُ مواضع): دالّةُ `sql` بلا `security definer` تُدمج في الاستعلام،
--     وقِيست ١ م.ث. ولا `lesson_done` لكلّ درس: بحثٌ بالفهرس.
--
--  📌 **ولا `grant` هنا عمداً:** `create or replace` يُبقي المنحَ (`authenticated` · `service_role`)، والحارسُ ④ يتحقّق.
-- ══════════════════════════════════════════════════════════════════════


-- ── حارسُ الرقم ───────────────────────────────────────────────────────

do $$
begin
  if exists (select 1 from public.sql_log where n = '383' and title not like 'list_subjects %') then
    raise exception 'الرقم 383 أخذه ملفٌّ آخر — يُعاد ترقيمُ هذا الملفّ قبل تطبيقه';
  end if;
end $$;


-- ── معدَّلة لا منشأة: list_subjects (124 · 183 · 193) ──────────────────
--
--  أربعةُ حرّاس، وكلٌّ يرفع استثناءً فلا يُكتب شيء (المتنُ كلُّه جملةٌ واحدة):
--    ① رُقّعت من قبل ⇒ يُخبر ويمضي — فالملفُّ يُعاد تشغيله.
--    ② المواضعُ كما قِيست على الحيّة (٢٩ نوفمبر): `my_courses() m` سبعُ مرّات ولا نداءَ لها بصيغةٍ أخرى،
--       ورأسُ الجملة مرّةٌ واحدة، والاسمُ `mc` غيرُ مستعمل.
--    ③ ناتجُها قبل الترقيع وبعده واحدٌ حرفاً، بهويّة كلّ مستخدم (أوّلُ خمسين بالمعرّف — وهم اليوم الجميع).
--       📌 ويُحسب ساعةَ التطبيق وحدها (① يسبقه عند الإعادة). والهويّةُ تُعاد كما كانت قبل الخروج.
--    ④ المنحُ بعد الترقيع هو المنحُ قبله.

do $do$
declare
  sig      constant regprocedure := 'public.list_subjects()'::regprocedure;
  call_old constant text := 'my_courses() m';
  call_new constant text := 'mc m';
  anchor   constant text := 'select jsonb_agg(x order by';
  cte      constant text := 'with mc as materialized (select * from my_courses())   -- 383 · مقرَّراتُه مرّةً في النداء، وكانت تُحسب في سبعة مواضع';
  v        text;
  v_new    text;
  v_acl    text;
  v_claims text := current_setting('request.jwt.claims', true);
  v_before text := '';
  v_after  text := '';
  n        int;
  r        record;
begin
  v := pg_get_functiondef(sig);                                          -- الحيّة لا اللقطة
  select coalesce(p.proacl::text, '') into v_acl from pg_proc p where p.oid = sig;

  if position('mc as materialized' in v) > 0 then                        -- ①
    raise notice 'list_subjects : تحسبها مرّةً من قبل — لا يُكتب شيء';
    return;
  end if;

  n := (length(v) - length(replace(v, call_old, ''))) / length(call_old);            -- ②
  if n <> 7 then
    raise exception 'list_subjects : «%» وُجدت % مرّة لا سبعاً — لا يُستبدل على الظنّ', call_old, n;
  end if;
  n := (length(v) - length(replace(v, 'my_courses()', ''))) / length('my_courses()');
  if n <> 7 then
    raise exception 'list_subjects : نداءٌ لـmy_courses() بصيغةٍ أخرى (% في المجموع) — لا يُستبدل على الظنّ', n;
  end if;
  n := (length(v) - length(replace(v, anchor, ''))) / length(anchor);
  if n <> 1 then
    raise exception 'list_subjects : رأسُ الجملة وُجد % مرّة لا مرّةً واحدة — لا يُستبدل على الظنّ', n;
  end if;
  if v ~ '\mmc\M' then
    raise exception 'list_subjects : الاسمُ mc مستعملٌ في المتن — لا يُستبدل على الظنّ';
  end if;

  v_new := replace(replace(v, call_old, call_new), anchor, cte || E'\n  ' || anchor);

  for r in select p.id as uid from public.profiles p order by p.id limit 50 loop
    perform set_config('request.jwt.claims', json_build_object('sub', r.uid, 'role', 'authenticated')::text, true);
    v_before := v_before || r.uid::text || '=' || md5(public.list_subjects()::text) || '|';
  end loop;

  execute v_new;

  for r in select p.id as uid from public.profiles p order by p.id limit 50 loop
    perform set_config('request.jwt.claims', json_build_object('sub', r.uid, 'role', 'authenticated')::text, true);
    v_after := v_after || r.uid::text || '=' || md5(public.list_subjects()::text) || '|';
  end loop;
  perform set_config('request.jwt.claims', coalesce(v_claims, ''), true);

  if v_after is distinct from v_before then                              -- ③
    raise exception 'list_subjects : تغيّر ناتجٌ بعد الترقيع — لا يُكتب شيء (قبل % · بعد %)', md5(v_before), md5(v_after);
  end if;

  if coalesce((select p.proacl::text from pg_proc p where p.oid = sig), '') <> v_acl then   -- ④
    raise exception 'list_subjects : تغيّر المنحُ بعد الترقيع — لا يُكتب شيء';
  end if;
end $do$;


insert into public.sql_log (n, title, applied_at)
values ('383', 'list_subjects تحسب مقرَّرات الطالب مرّةً في النداء لا في سبعة مواضع — والجوابُ كما كان', now())
on conflict (n) do update set applied_at = now();
