-- ══════════════════════════════════════════════════════════════════════
--  ٣٨٩ · نداءُ الحال لا يمسح البطاقات: مستوياتُ سلّم المكتبة بدل مستويات المجموعات المربوطة
-- ══════════════════════════════════════════════════════════════════════
--
--  قِيس بعد رفع `b267` (٣٠ نوفمبر ٢٠٢٦ · STATE.md §٠·د): `library_state` أوّلَ نداءٍ في الاتّصال ١٠٠٥ م.ث في القاعدة
--  ومن متصفّح المالك ٣٠٧٦ م.ث، ثمّ ٣٠ دافئاً. **وأكثرُ البرودة جزءٌ واحد** (`dl` · مستوياتُ الكلمات التي يراها الطالب):
--  يمسح `card_lessons` للمكتبة ويضمّ `cards` (٣٠ م.ب) ليعرف مستوى مجموعة كلّ بطاقة — **٧٦٨ م.ث بذاكرةٍ باردة و١٣ دافئة**.
--  والمنصّةُ قليلةُ الحركة اليوم، فالبرودةُ غالبة. والطلب: «نعم، اكتبه».
--
--  🔑 **وما يحتاجه الجمعُ سؤالٌ أصغر:** اللقطةُ تحمل لكلّ كتابٍ كلماتِه مجموعةً بمستوى مجموعتها (`deck_cards`)، والعميلُ
--     يجمع منها ما في `decks` — فالسؤالُ «أيُّ مستوًى أراه؟» لا «أيُّ مستوًى فيه كلمات؟». ⇒ **مستوياتُ سلّم المكتبة**
--     (٢٤ على الأكثر) و٠ لما بلا مستوى، يُسأل عنها `can_view_level` نفسُها كما كانت. فلا مسحَ للبطاقات أصلاً.
--
--  ⚠️ **وافتراضٌ واحدٌ يحرسه الملفّ:** مجموعاتُ كلمات المكتبة على سلّمها. مجموعةٌ مستواها من سلّمٍ آخر كانت تُسأل عنها
--     وصارت لا تُرى، فتنقص كلماتُها من العدّ. **قِيس: صفرٌ من ٤٣١٤ رابطاً** — والحارسُ ③ يرفض الملفَّ إن وُجدت.
--     والصفُّ نفسُه يتغيّر شكلاً: `decks` تُعدّد مستوياتِ السلّم المرئيّةَ لا مستوياتِ المجموعات وحدها — والحارسُ ⑤ يقيس
--     أنّ ما يجمعه العميلُ لم يتغيّر: التقاطعُ مع مستويات المجموعات الفعليّة واحدٌ قبلُ وبعد لكلّ مستخدم.
--
--  📌 **تعديلٌ في موضعٍ واحدٍ لا متنٌ منسوخ** (قاعدةُ الدوالّ الطويلة): الحيّةُ تُقرأ ساعةَ التطبيق، والكتلةُ تُعدّ قبل استبدالها.
-- ══════════════════════════════════════════════════════════════════════


-- ── حارسُ الرقم ───────────────────────────────────────────────────────
do $$
begin
  if exists (select 1 from public.sql_log where n = '389' and title not like 'نداءُ الحال لا يمسح البطاقات%') then
    raise exception 'الرقم 389 أخذه ملفٌّ آخر — يُعاد ترقيمُ هذا الملفّ قبل تطبيقه';
  end if;
end $$;


-- ── معدَّلةٌ لا منشأة: library_state (388) ─────────────────────────────
--
--    ① صُحّحت من قبل ⇒ يُخبر ويمضي.
--    ② الحيّةُ هي ما قُرئ: md5 المتن مقيسٌ على القاعدة الحيّة (٣٠ نوفمبر).
--    ③ الافتراض: لا مجموعةَ كلماتٍ مربوطةٌ بكتاب مكتبةٍ مستواها من سلّمٍ غير سلّمها.
--    ④ الكتلةُ القديمة مرّةٌ واحدةٌ بالضبط.
--    ⑤ لكلّ مستخدمٍ في كلّ مكتبة: ما يراه من مستويات المجموعات الفعليّة قبلُ = بعد.
--    ⑥ المنحُ بعد الاستبدال هو المنحُ قبله.

do $do$
declare
  sig     constant regprocedure := 'public.library_state(bigint)'::regprocedure;
  old_dl  constant text := $o$  dl as (
    select distinct coalesce(d.level_id, 0) as lv
      from card_lessons cl
      join lessons l on l.id = cl.lesson_id and l.subject_id = p_subject
      join cards c   on c.id = cl.card_id
      join decks d   on d.id = c.deck_id
     where d.owner_id is null
  ),$o$;
  new_dl  constant text := $n$  -- 389 · مستوياتُ سلّم المكتبة لا مستوياتُ المجموعات المربوطة: تلك كانت تمسح `card_lessons` وتضمّ `cards` (٣٠ م.ب)
  --       في كلّ نداء — ٧٦٨ م.ث بذاكرةٍ باردة. والجمعُ يسأل «أيُّ مستوًى أراه؟» وكلماتُ كلّ مستوًى في اللقطة (`deck_cards`).
  dl as (
    select 0::bigint as lv
    union all
    select lv.id from levels lv join subjects s on s.id = p_subject and lv.scale_id = s.scale_id
  ),$n$;
  v_src    text;
  v_def    text;
  v_acl    text;
  v_n      int;
  v_claims text := current_setting('request.jwt.claims', true);
  r        record;
  v_before jsonb := '{}'::jsonb;
  v_after  jsonb;
  v_dl     jsonb;
  v_bad    text;
begin
  select prosrc, coalesce(proacl::text, '') into v_src, v_acl from pg_proc where oid = sig;

  if v_src like '%389 · مستوياتُ سلّم المكتبة%' then                                                       -- ①
    raise notice 'library_state : صُحّحت من قبل — لا يُكتب شيء';
    return;
  end if;
  if md5(v_src) <> 'aa0b3a33c81b26bf6bd93b50f3066af6' then                                              -- ②
    raise exception 'library_state : الحيّةُ ليست ما قُرئ (md5 %) — لا يُستبدل على الظنّ', md5(v_src);
  end if;

  select string_agg(s.id || ':' || lv.id, ', ') into v_bad                                               -- ③
    from card_lessons cl
    join lessons l  on l.id = cl.lesson_id
    join subjects s on s.id = l.subject_id and s.family = 'reading'
    join cards c    on c.id = cl.card_id
    join decks d    on d.id = c.deck_id and d.owner_id is null
    join levels lv  on lv.id = d.level_id
   where lv.scale_id is distinct from s.scale_id;
  if v_bad is not null then
    raise exception 'مجموعاتُ كلماتٍ للمكتبة من سلّمٍ آخر (مادّة:مستوى %) — تنقص من العدّ، فلا يُستبدل', v_bad;
  end if;

  v_n := (length(v_src) - length(replace(v_src, old_dl, ''))) / length(old_dl);                          -- ④
  if v_n <> 1 then
    raise exception 'library_state : الكتلةُ القديمة % مرّة لا مرّة — لا يُستبدل على الظنّ', v_n;
  end if;

  -- ⑤ قبل: لكلّ مستخدمٍ في كلّ مكتبة، `decks` مقصورةً على مستويات المجموعات الفعليّة (و٠)
  for r in select p.id as uid, s.id as sid from profiles p cross join subjects s where s.family = 'reading' loop
    perform set_config('request.jwt.claims', json_build_object('sub', r.uid, 'role', 'authenticated')::text, true);
    v_before := v_before || jsonb_build_object(r.uid || '/' || r.sid, coalesce(public.library_state(r.sid)->'decks', 'null'::jsonb));
  end loop;

  v_def := pg_get_functiondef(sig);
  execute replace(v_def, old_dl, new_dl);

  -- ⑤ بعد: التقاطعُ مع مستويات المجموعات الفعليّة واحد
  for r in select p.id as uid, s.id as sid from profiles p cross join subjects s where s.family = 'reading' loop
    perform set_config('request.jwt.claims', json_build_object('sub', r.uid, 'role', 'authenticated')::text, true);
    v_after := coalesce(public.library_state(r.sid)->'decks', 'null'::jsonb);
    -- مستوياتُ المجموعات المربوطة فعلاً كما كانت الكتلةُ القديمة تحسبها (٠ إن وُجدت مجموعةٌ بلا مستوى، لا دائماً):
    -- مكتبةٌ بلا كلماتٍ لا يُقرأ فيها شيءٌ من `decks` (قِيس في الجافّة الأولى: ٥٥ ردّها الحارسُ حين أُقحم ٠ دائماً)
    select coalesce(jsonb_agg(z.lv order by z.lv), '[]'::jsonb) into v_dl
      from (select distinct coalesce(d.level_id, 0) as lv from card_lessons cl
              join lessons l on l.id = cl.lesson_id and l.subject_id = r.sid
              join cards c   on c.id = cl.card_id
              join decks d   on d.id = c.deck_id and d.owner_id is null) z;
    if (select coalesce(jsonb_agg(x order by x::bigint), '[]'::jsonb) from jsonb_array_elements(v_before->(r.uid || '/' || r.sid)) x where v_dl @> jsonb_build_array(x))
       is distinct from
       (select coalesce(jsonb_agg(x order by x::bigint), '[]'::jsonb) from jsonb_array_elements(v_after) x where v_dl @> jsonb_build_array(x)) then
      raise exception 'library_state : تغيّر ما يراه % من مستويات الكلمات في المادّة % — لا يُكتب شيء', r.uid, r.sid;
    end if;
  end loop;
  perform set_config('request.jwt.claims', coalesce(v_claims, ''), true);

  if coalesce((select proacl::text from pg_proc where oid = sig), '') <> v_acl then                        -- ⑥
    raise exception 'library_state : تغيّر المنحُ بعد الاستبدال — لا يُكتب شيء';
  end if;
  if (select prosrc from pg_proc where oid = sig) like '%join cards c   on c.id = cl.card_id%' then
    raise exception 'library_state : بقي مسحُ البطاقات — لا يُكتب شيء';
  end if;
end $do$;


insert into public.sql_log (n, title, applied_at)
values ('389', 'نداءُ الحال لا يمسح البطاقات: مستوياتُ سلّم المكتبة بدل مستويات المجموعات المربوطة', now())
on conflict (n) do update set applied_at = now();
