-- ══════════════════════════════════════════════════════════
-- 436 · الفصلُ الدراسيّ على الوحدة، والدرسُ يخالفها إن انقسمت — أساسُ فلترة الفصلين (٢٠ ديسمبر ٢٠٢٦)
--
-- لماذا:
--   سأل المالك: «كيف يمكن بناء فلترة جديدة لمحتوى المواد الدراسية بناءً على الفصل الدراسي الأول والثاني»،
--   فقُرئت القاعدة: مادّةٌ ← مقرَّرٌ ← وحداتٌ ← دروس، ولا شيءَ في أيٍّ منها يقول الفصل. وعقدُ التأليف
--   يكتب `"term"` في رأس الخريطة منذ أوّله، و`import_lesson_map` لا يقرؤه ⇒ المعلومةُ تصل ثمّ تضيع.
--   ثمّ قال المالك («جيد، لكن…»): **بعضُ الوحدات تنقسم بين الفصلين — القصّةُ: دروسٌ منها في الأول
--   ودروسٌ في الثاني.** ⇒ هذا الملفّ.
--
--   🔑 **الوحدةُ تحمل الفصل، والدرسُ يحمل الاستثناء** — ثابتُ الفروع نفسُه: يُوسَم أصغرُ ما لا ينقسم،
--      وما لم يُوسم يرث. فما دامت الوحدةُ لا تنقسم كفى وسمُها، فإن انقسمت صار الدرسُ أصغرَ ما لا ينقسم.
--        فصلُ الدرس الفعليّ = `coalesce(lessons.term, units.term)` — وnull ⇐ **طوال العام** (يظهر في الفصلين).
--      ① `units.term` — الأصل، وكلُّ دروس الوحدة ترثه.
--      ② `lessons.term` — فارغٌ إلّا لدرسٍ يخالف وحدتَه. **ولا يُكتب على درسٍ فصلُ وحدته نفسُه:**
--         الدالّتان والاستيرادُ يحفظونه فارغاً حينئذ، فيبقى صادقاً سؤالُ المحرّر «أيُّ دروسها تخالفها؟»،
--         ويتبع الدرسُ وحدتَه إن تغيّر فصلُها.
--      📌 ولا «طوال العام» على الدرس: الدرسُ يُدرَّس في فصلٍ، وما يمتدّ على السنة وحدةٌ لا درس.
--
--   🔑 **وتقسيمُ الوحدة وحدتين رُفض:** عنوانُها منقولٌ من الكتاب حرفاً، والقصّةُ كتابٌ واحد · وتحت «الكلّ»
--      يراها الطالبُ صينيّتين · و`save_unit` تمنع العنوانَ المكرَّر في المقرَّر ⇒ عنوانان مصطنعان.
--   🔑 **ومقرَّرٌ لكلّ فصلٍ رُفض قبله:** يكرّر المقرَّرات، ويقسم تقدّمَ الطالب ومعلّمَه بين اثنين، ويُربك
--      «المقرَّرَ الحاليّ» والشُّعب.
--
--   ⚠️ **والفلترةُ عرضٌ لا حجب:** لا حارسَ هنا يمسّ `can_access_lesson` ولا `my_courses` — درسُ الفصل
--      الأول يبقى مفتوحاً في الثاني للمراجعة. والقيدُ `in (1, 2)`: نظامٌ بثلاثة فصولٍ يوسّعه سطراً.
--
--   ⚠️ **والوحدةُ المستعارة (`unit_links` · 184) تحمل فصلَها حيث استُعيرت** — الفصلُ صفةُ الوحدة لا
--      موضعِها. والاستعارةُ اليوم في «القدرات» وحدها (٩ وحداتٍ من «علمي» في «نظري»)، ولا فصولَ فيها.
--
-- كيف تُكتب الفصول:
--   ① `set_unit_term(وحدة, 1|2|null)` · ② `set_lesson_term(درس, 1|2|null)` — null للدرس ⇐ «مثل وحدته».
--      دالّتان جديدتان لا معاملٌ في `save_unit`/`save_lesson`: تلك تُنادى من مواضعَ شتّى في `editor.js`،
--      ونداءٌ لا يمرّر الفصل كان سيمحوه بصمت — فخُّ الموضع نفسُه (b268: «الموضعُ يُمرَّر كما هو»).
--      وحارسُهما `can_curate` — حارسُ `save_unit` و`save_lesson` بعينه.
--   ③ **الاستيراد** (`import_lesson_map`): `term` في رأس الملفّ للملفّ كلِّه، و`term` في سطر الدرس لدرسه.
--      • يُكتب الفصلُ على دروس الملفّ وحدها — **ولا يتغيّر فصلُ درسٍ ليس في الملفّ أبداً.**
--      • وحدةٌ كلُّ دروسها الحيّة في الملفّ وعلى فصلٍ واحد ⇒ يُكتب فصلُها عليها وتعود دروسُها ترثه
--        (ومنها كلُّ وحدةٍ جديدة) — وغيرُها «بالدرس». فخريطةُ الفصل الثاني تضيف إلى «القصة» القائمة
--        دروساً تحمل الفصلَ الثاني، وتبقى «القصة» ودروسُها الأولى على الفصل الأول بلا يدٍ من المؤلّف.
--      • وتقرير الجافّة يقول ذلك قبل التطبيق: `الفصل الدراسي` و`فصول الوحدات` (لكلّ وحدةٍ فصلُها أو «بالدرس»).
--      • ورأسٌ لا يسمّي فصلاً واحداً لا يُرَدّ بل يُقال في التحذيرات — فهكذا خرائطُ قائمةٌ اليوم في
--        `bayan-content` (قِيس ٢٠ ديسمبر): «الفصلان الدراسيان الأول والثاني» (فيزياء الثاني وتاريخُه) ·
--        «العام الدراسي كاملاً…» (كيمياء الثاني) · «المقرّر كاملاً — لا فصول في هذه المادّة» (`27`).
--        أمّا سطرُ درسٍ يسمّي ما لا يُعرف فيُرَدّ الملفُّ به: الدرسُ لا يكون إلّا في فصل.
--
--   ⏳ **والعائقُ بعد هذا الملفّ محتوًى لا تقنية:** الوحداتُ القائمة (١٠٩ في الموادّ الأكاديميّة) كلُّها
--      بلا فصل، فلا يرى طالبٌ فلترةً حتى تُوسَم. وخرائطُ الصفّ الأول أُرسلت «للفصل الدراسي الأول»، لكنّ
--      خرائطَ فيزياء الصفّ الثاني وتاريخِه وكيميائه للعام كلِّه — فدروسُ الفصل الثاني فيها قائمةٌ اليوم،
--      وتُفرز من الكتاب.
--
-- المنشأة:   map_term_of (داخليّة) · set_unit_term · set_lesson_term — وعمودان وقيدان.
-- المعدَّلة لا المنشأة (بالمرساة — المهارة §٣ · «تعديلُ دالّةٍ طويلة»):
--   list_lessons     — `term`: الفعليّ، تقرؤه شاشةُ الطالب.
--   author_lessons   — `term` (الفعليّ) و`term_own` (ما كُتب على الدرس نفسِه): لشارةِ الدرس المخالف في المحرّر.
--   author_tree      — `term` لكلّ وحدة، أصيلةً ومستعارة: لاختيار الفصل في رأس الوحدة.
--   import_lesson_map — قراءةُ `term` وكتابتُه كما في ③.
-- وما لم يُمسّ عمداً:
--   save_unit · save_lesson — كما سبق · content_tree وشاشاتُ الأداء والتحليلات — تصفيتُها بالفصل خطوةٌ لاحقة
--   إن طُلبت · المكتبة — مستوياتٌ لا فصول · ومحفّزُ `library_stamp_touch`: يقارن من الوحدة عنوانَها وموضعَها
--   ومقرَّرَها وحدها، وعلى الدرس يختم موادَّ عائلة القراءة وحدها (`library_stamp_bump`) — فلا يُبطل فصلٌ رفاً.
--
-- كلُّ دالّةٍ معدَّلة تُقرأ حيّةً وتُبدَّل فيها نصوصٌ حرفيّةٌ (`replace` لا regex) بعددٍ قِيس على القاعدة
-- الحيّة يوم كُتب الملفّ (٢٠ ديسمبر: كلُّ مرساةٍ مرّةً واحدة). البديلُ الموجود ⇒ «طُبّق من قبل» ويمضي
-- (الملفّ يُعاد)، والعددُ المخالف ⇒ استثناءٌ فلا يُكتب شيء. والمنحُ باقٍ: `create or replace` لا يمسّه.
-- ══════════════════════════════════════════════════════════


-- ══ ① البنية ══════════════════════════════════════════════

alter table public.units   add column if not exists term smallint;
alter table public.lessons add column if not exists term smallint;

alter table public.units   drop constraint if exists units_term_chk;
alter table public.units   add  constraint units_term_chk   check (term in (1, 2));
alter table public.lessons drop constraint if exists lessons_term_chk;
alter table public.lessons add  constraint lessons_term_chk check (term in (1, 2));

comment on column public.units.term is
  '436 · الفصل الدراسي (1 · 2)، وترثه دروس الوحدة. null ⇐ طوال العام';
comment on column public.lessons.term is
  '436 · فصلُ الدرس إن خالف وحدتَه وحدَه — null ⇐ يرث وحدتَه. الفعليّ coalesce(lessons.term, units.term)';


-- ══ ② المنشأة ═════════════════════════════════════════════

/* الفصلُ من نصٍّ يكتبه مؤلّف: 1 · 2 · null (لا شيء) · 0 (نصٌّ لا يسمّي فصلاً واحداً).
   يقبل الرقمَ، و«الفصل [الدراسي] الأول/الثاني» و«الترم …» بحركاتها وهمزاتها (`norm_ar`)، و«Term 1/2» و«First/Second term».
   و0 لا null: «الفصلان الدراسيان الأول والثاني» قولٌ صريح بأنّه ليس فصلاً واحداً، لا صمت — والمنادي يقرّر ما يُفعل به. */
create or replace function public.map_term_of(p text)
returns smallint
language sql
immutable
set search_path to 'public'
as $$
  select case
           when raw is null then null
           when raw in ('1', '2') then raw::smallint
           when one and not two then 1
           when two and not one then 2
           else 0
         end::smallint
    from (select raw,
                 ar ~ '(الفصل( الدراسي)?|الترم) الاول'   or raw ~* '\mterm\s*1\M|\mfirst\s+term\M'  as one,
                 ar ~ '(الفصل( الدراسي)?|الترم) الثاني' or raw ~* '\mterm\s*2\M|\msecond\s+term\M' as two
            from (select nullif(trim(coalesce(p, '')), '') as raw, norm_ar(p) as ar) x) y
$$;

/* فصلُ الوحدة — null ⇐ طوال العام. ودروسُها التي كُتب عليها الفصلُ نفسُه تعود ترثه.
   ويُرجع `split`: كم درساً حيّاً فيها يخالفها — فيعرف المحرّرُ أنّها «مقسومة». */
create or replace function public.set_unit_term(p_unit bigint, p_term integer default null)
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $$
declare v_subject bigint; v_n int;
begin
  if auth.uid() is null then
    return jsonb_build_object('ok', false, 'error', 'يلزم تسجيل الدخول');
  end if;

  select c.subject_id into v_subject
    from units u join courses c on c.id = u.course_id
   where u.id = p_unit;
  if v_subject is null then
    return jsonb_build_object('ok', false, 'error', 'الوحدة غير موجودة');
  end if;
  if not can_curate(v_subject) then
    return jsonb_build_object('ok', false, 'error', 'تحديد فصل الوحدة لفريق الإشراف');
  end if;
  if p_term is not null and p_term not in (1, 2) then
    return jsonb_build_object('ok', false,
      'error', 'الفصل الدراسي الأول أو الثاني، أو بلا فصلٍ لطوال العام');
  end if;

  update units set term = p_term where id = p_unit and term is distinct from p_term;

  -- لا يبقى على الدرس إلّا ما يخالف وحدتَه (رأسُ الملفّ ②)
  update lessons set term = null where unit_id = p_unit and term = p_term;
  get diagnostics v_n = row_count;

  return jsonb_build_object('ok', true, 'id', p_unit, 'term', p_term, 'unified', v_n,
    'split', (select count(*) from lessons l
               where l.unit_id = p_unit and l.archived_at is null and l.term is not null));
end
$$;

/* فصلُ الدرس — null ⇐ «مثل وحدته». وفصلُ وحدته نفسُه يُحفظ null أيضاً (رأسُ الملفّ ②).
   ويُرجع الفعليَّ (`term`) وما كُتب على الدرس (`term_own`) وفصلَ وحدته (`unit_term`). */
create or replace function public.set_lesson_term(p_lesson bigint, p_term integer default null)
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $$
declare v_subject bigint; v_unit_term smallint; v_found boolean; v_own smallint;
begin
  if auth.uid() is null then
    return jsonb_build_object('ok', false, 'error', 'يلزم تسجيل الدخول');
  end if;

  select coalesce(c.subject_id, l.subject_id), u.term, true
    into v_subject, v_unit_term, v_found
    from lessons l
    left join courses c on c.id = l.course_id
    left join units u   on u.id = l.unit_id
   where l.id = p_lesson;
  if not coalesce(v_found, false) then
    return jsonb_build_object('ok', false, 'error', 'الدرس غير موجود');
  end if;
  if v_subject is null or not can_curate(v_subject) then
    return jsonb_build_object('ok', false, 'error', 'تحديد فصل الدرس لفريق الإشراف');
  end if;
  if p_term is not null and p_term not in (1, 2) then
    return jsonb_build_object('ok', false,
      'error', 'الفصل الدراسي الأول أو الثاني، أو بلا فصلٍ ليتبع وحدته');
  end if;

  v_own := case when p_term is not distinct from v_unit_term then null else p_term end;
  update lessons set term = v_own where id = p_lesson and term is distinct from v_own;

  return jsonb_build_object('ok', true, 'id', p_lesson,
    'term', coalesce(v_own, v_unit_term), 'term_own', v_own, 'unit_term', v_unit_term);
end
$$;

revoke execute on function public.map_term_of(text)                from public, anon, authenticated;
revoke execute on function public.set_unit_term(bigint, integer)   from public, anon;
revoke execute on function public.set_lesson_term(bigint, integer) from public, anon;
grant  execute on function public.set_unit_term(bigint, integer)   to authenticated;
grant  execute on function public.set_lesson_term(bigint, integer) to authenticated;


-- ══ ③ المعدَّلة لا المنشأة — بالمرساة ═════════════════════

do $patch$
declare
  p record; v_fn text; v text; v0 text; sig regprocedure; n int; done int := 0; skipped int := 0;
begin
  for v_fn in select distinct t.fn from (values
      ('list_lessons'), ('author_lessons'), ('author_tree'), ('import_lesson_map')) t(fn)
  loop
    select pr.oid::regprocedure into strict sig from pg_proc pr
      join pg_namespace ns on ns.oid = pr.pronamespace
     where ns.nspname = 'public' and pr.proname = v_fn;
    v := pg_get_functiondef(sig);  v0 := v;

    for p in select * from (values

      /* ── list_lessons: الفصلُ الفعليّ — تقرؤه شاشةُ الطالب ── */
      ('list_lessons', 1,
       $o$'unit', coalesce(u.title, l.unit),$o$,
       $n$'unit', coalesce(u.title, l.unit),
      'term', coalesce(l.term, u.term),                                    -- 436 · فصلُ الدرس، وإلّا فصلُ وحدته، وإلّا طوال العام (null)$n$),

      /* ── author_lessons: الفعليّ، وما كُتب على الدرس نفسِه ── */
      ('author_lessons', 1,
       $o$'unit_id', l.unit_id, 'unit', u.title, 'borrowed', mem.borrowed,$o$,
       $n$'term', coalesce(l.term, u.term), 'term_own', l.term,   -- 436 · term_own غيرُ null ⇐ درسٌ يخالف وحدتَه
      'unit_id', l.unit_id, 'unit', u.title, 'borrowed', mem.borrowed,$n$),

      /* ── author_tree: فصلُ كلّ وحدة، أصيلةً ومستعارة ── */
      ('author_tree', 1,
       $o$'id', u.id, 'title', u.title, 'position', u.position)$o$,
       $n$'id', u.id, 'title', u.title, 'position', u.position, 'term', u.term)   -- 436$n$),
      ('author_tree', 1,
       $o$'id', bu.id, 'title', bu.title, 'position', ul.position, 'borrowed', true,$o$,
       $n$'id', bu.id, 'title', bu.title, 'position', ul.position, 'borrowed', true, 'term', bu.term,   -- 436$n$),

      /* ── import_lesson_map ① متغيّراتُ الفصل ── */
      ('import_lesson_map', 1,
       $o$v_sid bigint; v_pid bigint; v_has_strands boolean;$o$,
       $n$v_sid bigint; v_pid bigint; v_has_strands boolean;
  v_term smallint; v_term_raw text; v_terms jsonb := '[]'::jsonb;   -- 436$n$),

      /* ── import_lesson_map ② فصلُ السطر ── */
      ('import_lesson_map', 1,
       $o$nullif(trim(e.value->>'existing_id'), '') as ex_raw$o$,
       $n$nullif(trim(e.value->>'existing_id'), '') as ex_raw,
         nullif(trim(e.value->>'term'), '')        as term_raw   -- 436 · فصلُ الدرس إن خالف فصلَ الملفّ$n$),

      /* ── import_lesson_map ③ قراءةُ الفصل قبل الحكم على الأخطاء ── */
      ('import_lesson_map', 1,
       $o$  if array_length(v_err, 1) > 0 then$o$,
       $n$  -- 🆕 436 · الفصلُ الدراسيّ: `term` في رأس الملفّ للملفّ كلِّه، و`term` في سطر الدرس لدرسه.
  --   ورأسٌ لا يسمّي فصلاً واحداً («الفصلان…» · «العام الدراسي كاملاً» — خرائطُ قائمةٌ كذلك) لا يُرَدّ بل يُقال،
  --   ولا يتغيّر عندها فصلُ درسٍ لا يحمل سطرُه فصلاً. أمّا سطرٌ يسمّي ما لا يُعرف فيُرَدّ: الدرسُ لا يكون إلّا في فصل.
  v_term_raw := nullif(trim(p_payload->>'term'), '');
  v_term := map_term_of(v_term_raw);
  if v_term = 0 then
    v_warn := v_warn || ('الملفّ لا يسمّي فصلاً دراسيّاً واحداً («' || v_term_raw
                         || '») — فلا يتغيّر فصلُ درسٍ إلّا ما حمل سطرُه فصلاً');
    v_term := null;
  end if;

  alter table _map add column term_n smallint;
  update _map set term_n = map_term_of(term_raw) where true;
  select array_agg('سطر ' || seq || ': الفصل الدراسيّ «' || term_raw
                   || '» لا يُعرف — يُكتب «الفصل الدراسي الأول» أو «الفصل الدراسي الثاني»')
    into v_tmp from _map where term_n = 0;
  v_err := v_err || coalesce(v_tmp, '{}');
  update _map set term_n = coalesce(term_n, v_term) where true;

  if array_length(v_err, 1) > 0 then$n$),

      /* ── import_lesson_map ④ فصولُ الوحدات في التقرير — بقاعدة التطبيق نفسِها (⑥) ── */
      ('import_lesson_map', 1,
       $o$  -- 🆕 ④ خطّةُ الفروع$o$,
       $n$  -- 🆕 436 · فصولُ الوحدات بعد الاستيراد، تُحسب قبله بقاعدة التطبيق (أسفل الحلقة):
  --   وحدةٌ كلُّ دروسها الحيّة في الملفّ وعلى فصلٍ واحد ⇒ فصلُها · وغيرُها ⇒ «بالدرس».
  --   ووحدةُ الدرس بعد الاستيراد: ما في سطره، وإلّا وحدتُه اليوم — ودروسُ المقرَّر الأخرى في وحداتها.
  with cur as (
    select m.unit, m.term_n,
           coalesce(m.ex, (select l2.id from lessons l2
                            where l2.course_id = p_course and l2.author_key = m.k)) as lid
      from _map m),
  fut as (
    select coalesce(c.unit, u.title) as ut, c.term_n, true as in_map
      from cur c
      left join lessons l on l.id = c.lid
      left join units u   on u.id = l.unit_id
    union all
    select u.title, null::smallint, false
      from lessons l join units u on u.id = l.unit_id
     where l.course_id = p_course and l.archived_at is null
       and not exists (select 1 from cur c where c.lid = l.id))
  select coalesce(jsonb_agg(jsonb_build_object('الوحدة', z.ut, 'الفصل', z.f) order by z.ut), '[]'::jsonb)
    into v_terms
    from (select ut,
                 case when bool_and(in_map) and bool_and(term_n is not null) and count(distinct term_n) = 1
                      then to_jsonb(min(term_n)) else to_jsonb('بالدرس'::text) end as f
            from fut where ut is not null
           group by ut
          having bool_or(in_map and term_n is not null)) z;

  -- 🆕 ④ خطّةُ الفروع$n$),

      /* ── import_lesson_map ⑤ الفصلُ وفصولُ الوحدات في التقرير ── */
      ('import_lesson_map', 1,
       $o$'المادة', v_subject,$o$,
       $n$'المادة', v_subject, 'الفصل الدراسي', v_term, 'فصول الوحدات', v_terms,   -- 436$n$),

      /* ── import_lesson_map ⑥ فصلُ كلّ درسٍ في الملفّ ── */
      ('import_lesson_map', 1,
       $o$update lessons set author_key = r.k where id = (v_res->>'id')::bigint;$o$,
       $n$update lessons set author_key = r.k where id = (v_res->>'id')::bigint;

      -- 🆕 436 · فصلُ الدرس من الملفّ: يُكتب عليه ما خالف وحدتَه، ويرثها ما وافقها. وسطرٌ بلا فصلٍ لا يُمَسّ.
      if r.term_n is not null then
        update lessons l
           set term = case when r.term_n is not distinct from (select u.term from units u where u.id = l.unit_id)
                           then null else r.term_n end
         where l.id = (v_res->>'id')::bigint;
      end if;$n$),

      /* ── import_lesson_map ⑦ الوحدةُ التي كلُّ دروسها في الملفّ وعلى فصلٍ واحد تأخذه ── */
      ('import_lesson_map', 1,
       $o$  insert into import_log (kind, course_id, subject_id, payload, result, dry_run, by_user)$o$,
       $n$  -- 🆕 436 · وحدةٌ كلُّ دروسها الحيّة في الملفّ (بمفاتيحها، وقد كُتبت في الحلقة) وعلى فصلٍ واحد ⇒
  --   يُكتب فصلُها عليها، ثمّ تعود دروسُ الملفّ الموافقةُ لها ترثه. ولا يُمَسّ درسٌ ليس في الملفّ:
  --   وحدةٌ فيها مثلُه لا تُرقّى، وإنّما يُكتب الفصلُ على دروس الملفّ فيها (⑥).
  if not p_dry_run then
    with s as (
      select l.unit_id, min(m.term_n) as term_n
        from lessons l
        left join _map m on m.k = l.author_key
       where l.archived_at is null
         and l.unit_id in (select l2.unit_id from lessons l2 join _map m2 on m2.k = l2.author_key
                            where l2.course_id = p_course and m2.term_n is not null)
       group by l.unit_id
      having bool_and(m.term_n is not null) and count(distinct m.term_n) = 1)
    update units u set term = s.term_n from s
     where u.id = s.unit_id and u.term is distinct from s.term_n;

    update lessons l set term = null
      from units u
     where u.id = l.unit_id and l.course_id = p_course
       and l.term = u.term
       and l.author_key in (select m.k from _map m);
  end if;

  insert into import_log (kind, course_id, subject_id, payload, result, dry_run, by_user)$n$)

    ) t(f, expect, old_t, new_t) where t.f = v_fn
    loop
      if position(p.new_t in v) > 0 then
        skipped := skipped + 1;                         -- طُبّق من قبل
        continue;
      end if;
      n := (length(v) - length(replace(v, p.old_t, ''))) / length(p.old_t);
      if n <> p.expect then
        raise exception '436 · في % وُجد النصّ % مرّة لا % — لا يُستبدل على الظنّ: %', v_fn, n, p.expect, left(p.old_t, 80);
      end if;
      v := replace(v, p.old_t, p.new_t);
      done := done + 1;
    end loop;

    if v <> v0 then execute v; end if;
  end loop;

  raise notice '436 · بُدِّل % نصّاً، و% طُبّق من قبل', done, skipped;
  if done + skipped <> 11 then
    raise exception '436 · المتوقَّع ١١ تبديلاً، والمحسوب %', done + skipped;
  end if;
end $patch$;

insert into public.sql_log (n, title, applied_at)
values ('436', 'الفصلُ الدراسيّ على الوحدة، والدرسُ يخالفها إن انقسمت — أساسُ فلترة الفصلين', now())
on conflict (n) do update set applied_at = now();
