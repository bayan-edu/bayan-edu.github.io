-- ══════════════════════════════════════════════════════════════════════
--  ٣٨٤ · list_lessons تسأل عن المجموعة مرّةً لا عن كلّ بطاقة، وعن فتح الدرس مرّةً لا مرّتين — والجوابُ كما كان
-- ══════════════════════════════════════════════════════════════════════
--
--  الخطوةُ الرابعة في سعة الذروة (`381` · `382` · `383`). وبعدها صارت دروسُ المادّة أثقلَ ما يطلبه الطالب، وهي التي
--  تكبر مع المحتوى (المكتبة ٨١٥ كتاباً). وقِيس ما فيها بعدّاد النداءات (٢٩ نوفمبر ٢٠٢٦ · طالب · مادّةٌ فيها ٢٢ درساً):
--
--        النداءُ كلُّه                         ٢٠٧ م.ث
--        can_see_deck        ٢٧٨ نداءً        ١٤٠ م.ث   ← نداءٌ لكلّ بطاقة، وفيه can_curate ٩٩ و is_admin ٤٦
--        can_access_lesson    ٤٤ نداءً         ٤١ م.ث   ← مرّتان لكلّ درس: «مقفل» ثمّ «سببُه»
--
--  🔑 **التغييرُ الأوّل — البطاقات:** رؤيةُ البطاقة صفةُ **مجموعتها** لا صفتُها. فتُجمع بطاقاتُ الدرس بمجموعاتها أوّلاً
--     ثمّ تُسأل `can_see_deck` مرّةً لكلّ مجموعةٍ في الدرس، ويُجمع عددُ ما يُرى. ٢٧٨ نداءً ⇐ ٢٢.
--     ⚠️ و`offset 0` ليست زينة: بدونها يُنزل المخطِّطُ الشرطَ تحت التجميع (عمودُه عمودُ التجميع) فيعود السؤالُ لكلّ بطاقة.
--
--  🔑 **التغييرُ الثاني — «مقفل» و«سببُه» من سؤالٍ واحد:** يُبنيان في كائنٍ صغيرٍ من نداءٍ واحدٍ لـ`can_access_lesson`
--     ويُدمج بـ`||`. و`jsonb` يرتّب مفاتيحه بنفسه، فالناتجُ هو هو حرفاً.
--     📌 ولم يوضع النداءُ في `from` (`cross join lateral`): للمخطِّط أن يقدّمه على ضمّ المقرَّرات فيُسأل عن كلّ درسٍ
--        منشورٍ في المنصّة. وفي موضعه هذا يُسأل عمّا يُعرض وحده، كما كان.
--     📌 ولم يُنسخ حكمُ `can_access_lesson` إلى هنا (العضويّةُ «معلومةٌ» من الضمّ، والمستوى والشرطُ السابق): نسختان
--        لحكمٍ واحد تتفارقان. تُنادى هي، مرّةً.
--
--  🔑 **والمتنُ يُكتب كاملاً لا ترقيعاً** (بخلاف `383`): التغييرُ بنيويٌّ لا استبدالُ كلمة، فالنصُّ الصريح أوضحُ لمن
--     يقرأ. ويحرسه `md5` الحيّة — إن عُدّلت بعد القراءة رُفض الملفُّ ولم يُرجِعها إلى الوراء. **وقِيس الفرقُ سطراً
--     سطراً في الجافّة:** خمسةُ أسطرٍ خرجت وما كُتب مكانها دخل، وما عداها بحرفه وتعليقاته.
--
--  ⚠️ **وما لا يصلحه هذا الملفّ، معلومٌ لا غفلة:** `can_see_deck` ما زالت نصفَ م.ث للنداء (دالّةُ `sql` تنادي `can_curate`
--     وهذه `is_admin` — العلّةُ التي عالجها `381` في `my_level_id`)، وتبلغها إحدى عشرةَ دالّةً غيرُ هذه. و`lesson_member`
--     تعيد `courses_of` لكلّ درس. كلٌّ في ملفّه.
--
--  📌 **ولا `grant` هنا عمداً:** `create or replace` يُبقي المنحَ (`authenticated` · `service_role`)، والحارسُ ④ يتحقّق.
-- ══════════════════════════════════════════════════════════════════════


-- ── حارسُ الرقم ───────────────────────────────────────────────────────

do $$
begin
  if exists (select 1 from public.sql_log where n = '384' and title not like 'list_lessons %') then
    raise exception 'الرقم 384 أخذه ملفٌّ آخر — يُعاد ترقيمُ هذا الملفّ قبل تطبيقه';
  end if;
end $$;


-- ── معدَّلة لا منشأة: list_lessons (165 · 184 · 203 وما بينها) ──────────
--
--  أربعةُ حرّاس، وكلٌّ يرفع استثناءً فلا يُكتب شيء (المتنُ كلُّه جملةٌ واحدة):
--    ① صُحّحت من قبل ⇒ يُخبر ويمضي — فالملفُّ يُعاد تشغيله.
--    ② الحيّةُ هي ما قُرئ يومَ الكتابة (md5 متنها مقيسٌ على القاعدة الحيّة · ٢٩ نوفمبر).
--    ③ ناتجُها قبل الاستبدال وبعده واحدٌ حرفاً: بهويّة كلّ مستخدم (أوّلُ خمسين بالمعرّف — وهم اليوم الجميع) في كلّ مادّة.
--       📌 ويُحسب ساعةَ التطبيق وحدها (① يسبقه عند الإعادة). والهويّةُ تُعاد كما كانت قبل الخروج.
--    ④ المنحُ بعد الاستبدال هو المنحُ قبله.

do $do$
declare
  sig      constant regprocedure := 'public.list_lessons(bigint)'::regprocedure;
  v_src    text;
  v_acl    text;
  v_claims text := current_setting('request.jwt.claims', true);
  v_before text := '';
  v_after  text := '';
  r        record;
begin
  select p.prosrc, coalesce(p.proacl::text, '') into v_src, v_acl from pg_proc p where p.oid = sig;

  if position('acc.ok' in v_src) > 0 then                                -- ①
    raise notice 'list_lessons : تسأل مرّةً من قبل — لا يُكتب شيء';
    return;
  end if;

  if md5(v_src) <> '2f76e89d94f90266b9727617c2979266' then               -- ②
    raise exception 'list_lessons : الحيّةُ ليست ما قُرئ (md5 %) — لا يُستبدل على الظنّ', md5(v_src);
  end if;

  for r in select u.uid, s.id as sid
             from (select p.id as uid from public.profiles p order by p.id limit 50) u
            cross join public.subjects s
            order by u.uid, s.id loop
    perform set_config('request.jwt.claims', json_build_object('sub', r.uid, 'role', 'authenticated')::text, true);
    v_before := md5(v_before || r.uid::text || '/' || r.sid || '=' || md5(public.list_lessons(r.sid)::text));
  end loop;

  execute $ddl$
create or replace function public.list_lessons(p_subject bigint)
 returns jsonb
 language plpgsql
 stable security definer
 set search_path to 'public'
as $function$
declare v jsonb;
begin
  select jsonb_agg(x order by (x->>'level_rank')::int,
                              (x->>'unit_pos')::int, (x->>'position')::int) into v from (
    select distinct on (l.id) jsonb_build_object(
      'id', l.id, 'code', l.code, 'title', l.title,
      'unit', coalesce(u.title, l.unit),
      'unit_pos', mem.unit_pos,                                            -- 184 · وللمستعارة موضعُها هنا
      'summary', l.summary, 'position', l.position,
      'level', lv.name, 'level_id', lv.id,
      'level_rank', coalesce(lv.rank, 0),
      'own_level', mc.is_current,
      'course', c.title,
      'pass_mark', l.pass_mark,
      'cover', l.cover,                                     -- 203 · غلافُ الكتاب في مكتبة بيان
      -- 384 · بطاقاتُ الدرس تُجمع بمجموعاتها أوّلاً، فتُسأل can_see_deck مرّةً لكلّ مجموعةٍ لا لكلّ بطاقة: الرؤيةُ صفةُ المجموعة.
      --       و offset 0 تمنع المخطِّطَ من إنزال الشرط تحت التجميع، فيعودَ السؤالُ لكلّ بطاقة.
      'cards', (select coalesce(sum(g.n), 0)::bigint
                  from (select c.deck_id, count(*) as n from card_lessons cl
                          join cards c on c.id = cl.card_id
                         where cl.lesson_id = l.id
                         group by c.deck_id offset 0) g
                 where can_see_deck(g.deck_id)),
      'strand', strand_json(l.strand_id),                                    -- 🆕
      'done', lesson_done(l.id),
      'best', (select max(a.pct) from attempts a
               join items i on i.quiz_id = a.quiz_id
               where i.lesson_id = l.id and i.created_by is null
                 and a.user_id = auth.uid()),
      'items', coalesce((
        select jsonb_agg(jsonb_build_object(
          'id', i.id, 'kind', i.kind, 'title', i.title,
          'description', i.description, 'url', i.url,
          'quiz_id', i.quiz_id, 'is_graded', i.is_graded,
          'required', i.required, 'duration', i.duration_min, 'lang', i.lang,
          'strand', strand_json(coalesce(i.strand_id, l.strand_id)),         -- 🆕
          'status', (select ip.status from item_progress ip
                     where ip.item_id = i.id and ip.user_id = auth.uid())
        ) order by i.position)
        from items i
        where i.lesson_id = l.id and i.created_by is null
          and item_quiz_ready(i.quiz_id)
        ), '[]'::jsonb),
      'extras', coalesce((
        select jsonb_agg(jsonb_build_object(
          'id', i.id, 'kind', i.kind, 'title', i.title,
          'description', i.description, 'url', i.url,
          'quiz_id', i.quiz_id, 'duration', i.duration_min, 'lang', i.lang,
          'strand', strand_json(coalesce(i.strand_id, l.strand_id)),         -- 🆕
          'author', coalesce(p.full_name, '—'),
          'from_my_mentor', is_my_mentor(i.created_by),
          'reviewed', i.reviewed_at is not null,
          'draft', i.visibility = 'private',
          'status', (select ip.status from item_progress ip
                     where ip.item_id = i.id and ip.user_id = auth.uid())
        ) order by (i.created_by = auth.uid()) desc,
                   is_my_mentor(i.created_by) desc,
                   p.full_name, i.position)
        from items i
        left join profiles p on p.id = i.created_by
        where i.lesson_id = l.id
          and i.created_by is not null
          and can_see_item(i.created_by, i.visibility, i.reviewed_at, i.id)
          and item_quiz_ready(i.quiz_id)
        ), '[]'::jsonb)
    -- 384 · «مقفل» و«سببُه» من سؤالٍ واحدٍ لـcan_access_lesson (كان يُسأل مرّتين). و jsonb يرتّب مفاتيحه، فالدمجُ لا يغيّر الناتج.
    ) || (select jsonb_build_object(
      'locked', not acc.ok,
      'reason', case
        when acc.ok then null
        when not can_view_level(l.level_id) then 'يفتح عند وصولك إلى: ' || coalesce(lv.name,'')
        else 'يسبقه: ' || coalesce((select r.title from lessons r where r.id = l.requires_id),'')
      end)
      from (select can_access_lesson(l.id) as ok offset 0) acc
    ) as x
    from lessons l
    join course_lessons() mem on mem.lesson_id = l.id                 -- 184 · في بيته أو مستعاراً
    join my_courses() mc on mc.course_id = mem.course_id
    join courses c     on c.id = mc.course_id
    left join levels lv on lv.id = l.level_id
    left join units  u  on u.id = l.unit_id
    where mc.subject_id = p_subject and l.published and l.archived_at is null
    order by l.id, mem.borrowed, mem.course_id   -- 184 · درسٌ يبلغه من مقرَّرين يُعرض مرّة وبيتُه أولى، و distinct on يمنع الطيَّ فيُبنى مرّةً لا أربعاً (⑨)
  ) t;
  return coalesce(v, '[]'::jsonb);
end $function$
$ddl$;

  for r in select u.uid, s.id as sid
             from (select p.id as uid from public.profiles p order by p.id limit 50) u
            cross join public.subjects s
            order by u.uid, s.id loop
    perform set_config('request.jwt.claims', json_build_object('sub', r.uid, 'role', 'authenticated')::text, true);
    v_after := md5(v_after || r.uid::text || '/' || r.sid || '=' || md5(public.list_lessons(r.sid)::text));
  end loop;
  perform set_config('request.jwt.claims', coalesce(v_claims, ''), true);

  if v_after is distinct from v_before then                              -- ③
    raise exception 'list_lessons : تغيّر ناتجٌ بعد الاستبدال — لا يُكتب شيء (قبل % · بعد %)', v_before, v_after;
  end if;

  if coalesce((select p.proacl::text from pg_proc p where p.oid = sig), '') <> v_acl then   -- ④
    raise exception 'list_lessons : تغيّر المنحُ بعد الاستبدال — لا يُكتب شيء';
  end if;
end $do$;


insert into public.sql_log (n, title, applied_at)
values ('384', 'list_lessons تسأل عن المجموعة مرّةً لا عن كلّ بطاقة، وعن فتح الدرس مرّةً لا مرّتين — والجوابُ كما كان', now())
on conflict (n) do update set applied_at = now();
