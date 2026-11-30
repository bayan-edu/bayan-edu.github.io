-- ══════════════════════════════════════════════════════════════════════
--  ٣٨١ · my_level_id تُحضَّر مرّةً لا في كلّ نداء — لغتُها plpgsql ومتنُها بحرفه
-- ══════════════════════════════════════════════════════════════════════
--
--  سؤالُ المالك (٢٩ نوفمبر ٢٠٢٦): كيف تبلغ المنصّةُ آلافَ الطلاب وذروةَ الاستعمال المتزامن؟ فقِيست رئيسةُ الطالب
--  (`list_subjects`) بهويّة طالبٍ وبعدّاد النداءات (`track_functions` ⇐ `pg_stat_xact_user_functions`):
--
--        النداءُ كلُّه                    ١٦٨٧ م.ث
--        my_level_id     ٤٦٣٤ نداءً       ١٢١٥ م.ث   ← ٧٢٪ من الوقت، ولجوابها تسعُ قيمٍ لا غير (تسعةُ سلالم)
--        can_view_level  ٤٢٣٧ نداءً        ٢١٠ م.ث
--        my_rank         ٤٢٧٥ نداءً         ٨٤ م.ث
--
--  🔴 **والوقتُ تحضيرٌ يُعاد لا بحث** — قِيسا في جملةٍ واحدة، ألفا نداءٍ لكلّ: المباشرُ ٠٫٠٣ م.ث للنداء،
--     والمتداخلُ عبر `my_rank` ٠٫٢٦. والتعليلُ استدلالٌ لا قياس: دالّةُ `sql` داخل دالّة `sql` يُعاد تحليلُها
--     وتخطيطُها مع كلّ تشغيلٍ لمتن الأولى (PostgreSQL 17)، و`security definer` يمنع دمجَها في الاستعلام.
--     ودالّةُ `plpgsql` تحفظ خطّتَها ما بقي الاتصال. وجافّةُ هذا الملفّ تثبته أو تنفيه — ونتيجتُها في STATE عند تطبيقه.
--
--  🔑 **فالتغييرُ لغةُ الدالّة وحدها.** المتنُ متنُ `126` بحرفه داخل `return (…)`، والتوقيعُ والقيمةُ الافتراضيّة
--     و`stable` و`security definer` و`search_path` كما هي. **ولا يتغيّر جوابٌ واحد** — والملفُّ يبرهنه على نفسه
--     ساعةَ تطبيقه (الحارسُ ③) ولا يكتفي بالقول.
--
--  🔑 **وفي القاع لأنّ الإصلاحَ فيه يعمّ:** تبلغها عبر `can_view_level` اثنتان وعشرون دالّةً وثلاثُ سياسات
--     (`items` · `decks` · `card_game_scores` — عدٌّ بالاسم في `prosrc` و`pg_policies` · ٢٩ نوفمبر).
--     لا تُمسّ واحدةٌ منها، ويخفّ عنها كلِّها.
--
--  ⚠️ **وما لا يصلحه هذا الملفّ، معلومٌ لا غفلة:** `list_subjects` تنادي `my_courses` تسعَ عشرةَ مرّة، و`courses_of`
--     تسأل `can_view_level` عن كلّ مقرَّر، و`list_lessons` تفحص `can_see_deck` لكلّ بطاقة. كلٌّ في ملفّه بعد أن يُقاس
--     أثرُ هذا.
--
--  📌 **ولا `grant` هنا عمداً:** الدالّةُ للمالك و`service_role` وحدهما (قِيس `proacl` · ٢٩ نوفمبر) — مساعدةٌ داخليّة
--     لا تُنادى من المتصفّح، و`create or replace` يُبقي المنحَ والمالك. والحارسُ ④ يرفض الملفَّ إن تغيّر المنح.
-- ══════════════════════════════════════════════════════════════════════


-- ── حارسُ الرقم ───────────────────────────────────────────────────────
--  كُتب هذا الملفُّ مسوّدةً يومَ طُبّق ٣٦٧–٣٨٠، فقد يُؤخذ رقمُه قبل تطبيقه. و`on conflict` في ذيله يكتب فوق
--  سطر غيره بلا شكوى — فالتصادمُ يُرفع هنا صاخباً قبل أن يُمسّ شيء.

do $$
begin
  if exists (select 1 from public.sql_log where n = '381' and title not like 'my_level_id %') then
    raise exception 'الرقم 381 أخذه ملفٌّ آخر — يُعاد ترقيمُ هذا الملفّ قبل تطبيقه';
  end if;
end $$;


-- ── معدَّلة لا منشأة: my_level_id (126) ───────────────────────────────
--
--  أربعةُ حرّاس، وكلٌّ يرفع استثناءً فلا يُكتب شيء (المتنُ كلُّه جملةٌ واحدة):
--    ① صُحّحت من قبل ⇒ يُخبر ويمضي — فالملفُّ يُعاد تشغيله.
--    ② الحيّةُ هي ما قُرئ يومَ الكتابة: لغتُها `sql` ومتنُها متنُ `126` (md5 مقيسٌ على القاعدة الحيّة · ٢٩ نوفمبر).
--    ③ جوابُها قبل الاستبدال وبعده واحد، لكلّ مستخدمٍ في كلّ سلّم — ومعهما «بلا مستخدم» و«بلا سلّم».
--       📌 ويُحسب ساعةَ التطبيق وحدها (① يسبقه عند الإعادة): نداءٌ لكلّ مستخدمٍ في كلّ سلّم، مرّتين.
--    ④ المنحُ بعد الاستبدال هو المنحُ قبله.

do $do$
declare
  sig      constant regprocedure := 'public.my_level_id(bigint,uuid)'::regprocedure;
  q_matrix constant text := $q$
    select md5(string_agg(coalesce(u.id::text, '∅') || ':' || coalesce(s.id::text, '∅') || '='
                          || coalesce(public.my_level_id(s.id, u.id)::text, '∅'),
                          '|' order by u.id nulls first, s.id nulls first))
      from (select id from public.profiles union all select null::uuid)   u
     cross join (select id from public.scales   union all select null::bigint) s $q$;
  v_lang   text;
  v_src    text;
  v_acl    text;
  v_before text;
  v_after  text;
begin
  select l.lanname, p.prosrc, coalesce(p.proacl::text, '')
    into v_lang, v_src, v_acl
    from pg_proc p join pg_language l on l.oid = p.prolang
   where p.oid = sig;

  if v_lang = 'plpgsql' then                                            -- ①
    raise notice 'my_level_id : plpgsql من قبل — لا يُكتب شيء';
    return;
  end if;

  if v_lang <> 'sql' or md5(v_src) <> '225f7db3a224d9443f5f1035d918a65a' then   -- ②
    raise exception 'my_level_id : الحيّةُ ليست ما قُرئ (اللغة % · md5 %) — لا يُستبدل على الظنّ', v_lang, md5(v_src);
  end if;

  execute q_matrix into v_before;

  execute $ddl$
create or replace function public.my_level_id(p_scale bigint, p_user uuid default auth.uid())
 returns bigint
 language plpgsql
 stable security definer
 set search_path to 'public'
as $function$
begin
  -- 381 · المتنُ متنُ 126 بحرفه (الترجيحُ بنوع السلّم، والرجوعُ إلى الآخر عند غياب الأوّل) — واللغةُ وحدها تغيّرت:
  --       plpgsql تحفظ خطّتَها في الاتصال، ودالّةُ sql داخل my_rank كان يُعاد تحضيرُها في كلّ نداء.
  return (
  select case when (select kind from scales where id = p_scale) = 'academic'
    then coalesce(
      (select level_id from profiles       where id      = p_user and scale_id = p_scale),
      (select level_id from student_levels where user_id = p_user and scale_id = p_scale))
    else coalesce(
      (select level_id from student_levels where user_id = p_user and scale_id = p_scale),
      (select level_id from profiles       where id      = p_user and scale_id = p_scale))
  end
  );
end
$function$
$ddl$;

  execute q_matrix into v_after;
  if v_after is distinct from v_before then                             -- ③
    raise exception 'my_level_id : تغيّر جوابٌ بعد الاستبدال (قبل % · بعد %) — لا يُكتب شيء', v_before, v_after;
  end if;

  if coalesce((select p.proacl::text from pg_proc p where p.oid = sig), '') <> v_acl then   -- ④
    raise exception 'my_level_id : تغيّر المنحُ بعد الاستبدال — لا يُكتب شيء';
  end if;
end $do$;


insert into public.sql_log (n, title, applied_at)
values ('381', 'my_level_id تُحضَّر مرّةً لا في كلّ نداء — لغتُها plpgsql ومتنُها بحرفه', now())
on conflict (n) do update set applied_at = now();
