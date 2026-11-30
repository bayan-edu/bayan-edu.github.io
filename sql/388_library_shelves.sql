-- ══════════════════════════════════════════════════════════════════════
--  ٣٨٨ · لقطةُ الرفوف: مؤشّرُها وختمُها وبنّاؤها في القاعدة، ونداءُ الحال — ولا يناديها شيءٌ بعد
-- ══════════════════════════════════════════════════════════════════════
--
--  الخطوةُ ① من spec-library-snapshot.md §٨ (أقرّ المالكُ المبدأ، وحكم أن تُبنى اللقطةُ في R2 مباشرة · ٣٠ نوفمبر ٢٠٢٦).
--  والطلب: «كيف تصل المكتبةُ أكبرَ عددٍ مع تضاعف الكتب، دون أن تأكل حصّةَ المنصّة من المعالجة والسعة؟»
--
--  📏 **القياسُ الذي بُني عليه:** `list_lessons` تبني كلَّ كتابٍ لكلّ طالبٍ في كلّ فتح — ٦٠ كتاباً ٥٥ ك.ب و٣٧٦ م.ث —
--     وأكثرُ ما تحسبه واحدٌ لكلّ من في المقرَّر. ومقرَّرُ المكتبة مستوًى واحدٌ في طبقةٍ واحدة (٤٠ مقرَّراً فيها كتب · أكبرُها ٦٩).
--
--  🔑 **فما في هذا الملفّ:**
--     ① `library_shelf_text(مقرَّر)` — البنّاء: كتبُ المقرَّر المنشورةُ بشكل `list_lessons` **بلا حالِ طالب**، نصّاً ثابتاً للمحتوى
--        الواحد (`jsonb::text`). وعددُ الكلمات مجموعاً بمستوى المجموعة (`deck_cards`) لأنّه يختلف بين الطلاب (§١ في الوثيقة).
--     ② `library_shelves` — المؤشّر: مفتاحُ ملفّ R2 الحاليّ لكلّ مقرَّر، والرقمُ الذي بُني عليه.
--     ③ `library_stamps` ومُطلِقاتُها — الختم: رقمٌ لكلّ مكتبةٍ يزيد مع كلّ تغييرٍ يمسّ ما في اللقطة.
--     ④ `library_shelf_build(مقرَّر)` — يبني الباطلةَ ويكتب المؤشّرَ ويردّ النصَّ وبصمتَه (تُوقَّع بها في `r2-sign` · الخطوة ②).
--     ⑤ `library_state(مكتبة)` — نداءُ الحال: مقرَّراتي ومفاتيحُها، وما مسستُه من الكتب، ومستوياتُ الكلمات التي أراها.
--
--  ⏳ **ولا يناديها شيءٌ بعد** — الواجهةُ في الخطوة ③، و`r2-sign` في ②. فلا يتغيّر ما يراه أحد، وأثرُ الملفّ اليوم
--     تسعةَ عشرَ مُطلِقاً يزيد أحدُها رقماً حين يُمسّ محتوى المكتبة.
--
--  🔑 **قراراتٌ لا تُقرأ من الشيفرة:**
--     ① **الختمُ رقمٌ لا وقت.** مؤلّفٌ يعدّل في معاملةٍ لم تُختم وقارئٌ يبني في اللحظة نفسِها فيقرأ القديم: بالوقت تبدو اللقطةُ أحدثَ
--        من التعديل وهي قبله — قِدَمٌ صامت. وبالرقم تبطل حين يُختم التعديل.
--     ② **والرقمُ يُقرأ قبل البناء لا بعده** (④): كلُّ جملةٍ في `plpgsql` تأخذ لقطتَها، فتعديلٌ يُختم بين القراءتين يجعل البيانات
--        أحدثَ من الرقم — فتُعدّ اللقطةُ باطلةً وتُبنى ثانيةً (حذرٌ لا ضرر). والعكسُ (رقمٌ أحدث من البيانات) قِدَمٌ صامت، فلا يُسمح به.
--     ③ **مُطلِقاتٌ على مستوى الجملة بجداول الانتقال:** استيرادُ ٥٨٥ كتاباً يختم مرّةً لا ٥٨٥، وتعديلٌ في مادّةٍ أخرى لا يمسّ المكتبة.
--        **وتختم ما تقرؤه اللقطةُ وحده:** تعديلُ نصّ الكتاب (`items.body`) لا يختم — ليس في اللقطة. وما يُحذف بالتتابع (`cascade`)
--        يختمه مُطلِقُ الجدول الذي يُحذف منه (`items` · `card_lessons`).
--     ④ **والمؤشّرُ يُكتب ساعةَ البناء لا بعد الرفع:** المفتاحُ مشتقٌّ من المحتوى، فإن لم يتمّ الرفعُ وجد القارئُ التالي `404` فبنى
--        المفتاحَ نفسَه ورفعه — يُصلح نفسَه بلا ثقةٍ بمتصفّح.
--     ⑤ **بنّاءٌ واحدٌ للمقرَّر في اللحظة** (`pg_try_advisory_xact_lock`): بعد ختمٍ يصل القرّاءُ معاً، فيبني أوّلُهم والباقون يُقال لهم
--        «تُبنى الآن» فيرجعون إلى `list_lessons` لهذا الفتح وحده. **وإعادةُ بناءِ صالحةٍ قيل إنّها غائبةٌ في R2 مرّةً في الدقيقة.**
--     ⑥ **`locked` نسخةٌ من سطر السبب في `list_lessons`** — ولا تُنادى إلا لما عليه `gate` (شرطٌ سابق أو مستوًى يخالف مقرَّره:
--        صفرٌ اليوم). وهي النسخةُ الثانية لسطرٍ واحد: من غيّر أحدَهما غيّر الآخر، والجافّةُ الحاكمةُ تقارنهما.
--     ⑦ **والجداولُ لا تُقرأ إلا بالدوالّ:** RLS مفعَّلٌ بلا سياسة، والمنحُ مسحوبٌ من `anon` و`authenticated`.
--
--  ⚠️ **وما لا يصلحه، معلومٌ لا غفلة:** لا فهرسَ على `items(quiz_id)` — `library_state` تضمّ محاولاتِ الطالب إلى البنود به،
--     و`items` ألفا صفٍّ اليوم فلا يُحَسّ. يُقاس في الجافّة ويُضاف إن ثقل.
-- ══════════════════════════════════════════════════════════════════════


-- ── حارسُ الرقم ───────────────────────────────────────────────────────
do $$
begin
  if exists (select 1 from public.sql_log where n = '388' and title not like 'لقطةُ الرفوف%') then
    raise exception 'الرقم 388 أخذه ملفٌّ آخر — يُعاد ترقيمُ هذا الملفّ قبل تطبيقه';
  end if;
end $$;


-- ══ منشأ: الجدولان ═════════════════════════════════════════════════════

create table if not exists public.library_stamps (
  subject_id bigint primary key references public.subjects(id) on delete cascade,
  version    bigint not null default 1                 -- مكتبةٌ بلا سطرٍ رقمُها ١ (`coalesce` في القارئَين)
);

create table if not exists public.library_shelves (
  course_id  bigint primary key references public.courses(id) on delete cascade,
  subject_id bigint not null references public.subjects(id) on delete cascade,
  key        text   not null check (key ~ '^r2:lib/c[0-9]{1,7}-[0-9a-f]{6}\.json$'),   -- مسطرةُ r2-sign: مجلّد/نطاق≤٨-ستّ.لاحقة
  version    bigint not null,                          -- رقمُ الختم الذي بُنيت عليه
  books      int    not null,
  built_at   timestamptz not null default now()
);

alter table public.library_stamps  enable row level security;          -- ⑦ بلا سياسة: الدوالُّ وحدها
alter table public.library_shelves enable row level security;
revoke all on table public.library_stamps, public.library_shelves from anon, authenticated;

insert into public.library_stamps (subject_id)
select id from public.subjects where family = 'reading'
on conflict (subject_id) do nothing;


-- ══ منشأ: البنّاء ══════════════════════════════════════════════════════
--  شكلُ الكتاب شكلُ `list_lessons` بحرفه منزوعاً منه ما يخصّ الطالب (own_level · cards · done · best · status · extras ·
--  locked · reason)، ومعه `deck_cards` و`gate` و`borrowed` (للجمع وحده). والترتيبُ ترتيبُها، والمعرّفُ رابعاً ليثبت النصّ.
--  ⚠️ والنسختان (هذه و`list_lessons`) يقارنهما الحارسُ الحاكمُ في الجافّة — لا هذا التعليق.

create or replace function public.library_shelf_text(p_course bigint)
 returns text
 language sql
 stable security definer
 set search_path to 'public'
as $function$
  select jsonb_build_object(
           'v', 1, 'course', c.id,
           'lessons', coalesce((
             select jsonb_agg(b.x order by (b.x->>'level_rank')::int, (b.x->>'unit_pos')::int,
                                           (b.x->>'position')::int, (b.x->>'id')::bigint)
               from (
                 select distinct on (l.id) jsonb_build_object(
                   'id', l.id, 'code', l.code, 'title', l.title,
                   'unit', coalesce(u.title, l.unit),
                   'unit_pos', mem.unit_pos,
                   'summary', l.summary, 'position', l.position,
                   'level', lv.name, 'level_id', lv.id,
                   'level_rank', coalesce(lv.rank, 0),
                   'course', c.title,
                   'pass_mark', l.pass_mark,
                   'cover', l.cover,
                   -- الكلماتُ مجموعةً بمستوى مجموعتها (٠ لما بلا مستوى) — والطالبُ يرى منها ما في `decks` من `library_state`.
                   -- ومجموعاتُ الأفراد (owner_id) خارجها: تخصّ صاحبَها، وصفرٌ منها مربوطٌ بكتابٍ اليوم.
                   'deck_cards', (select coalesce(jsonb_agg(jsonb_build_array(g.lv, g.n) order by g.lv), '[]'::jsonb)
                                    from (select coalesce(d.level_id, 0) as lv, count(*) as n
                                            from card_lessons cl
                                            join cards cd on cd.id = cl.card_id
                                            join decks d  on d.id  = cd.deck_id
                                           where cl.lesson_id = l.id and d.owner_id is null
                                           group by 1) g),
                   'strand', strand_json(l.strand_id),
                   'items', coalesce((
                     select jsonb_agg(jsonb_build_object(
                       'id', i.id, 'kind', i.kind, 'title', i.title,
                       'description', i.description, 'url', i.url,
                       'quiz_id', i.quiz_id, 'is_graded', i.is_graded,
                       'required', i.required, 'duration', i.duration_min, 'lang', i.lang,
                       'strand', strand_json(coalesce(i.strand_id, l.strand_id))
                     ) order by i.position, i.id)
                     from items i
                     where i.lesson_id = l.id and i.created_by is null
                       and item_quiz_ready(i.quiz_id)
                     ), '[]'::jsonb),
                   'gate', (l.requires_id is not null or l.level_id is distinct from c.level_id),
                   'borrowed', mem.borrowed
                 ) as x
                   from course_lessons() mem
                   join lessons l      on l.id  = mem.lesson_id
                   left join levels lv on lv.id = l.level_id
                   left join units  u  on u.id  = l.unit_id
                  where mem.course_id = c.id and l.published and l.archived_at is null
                  order by l.id, mem.borrowed
               ) b
           ), '[]'::jsonb)
         )::text
    from courses c
    join subjects s on s.id = c.subject_id and s.family = 'reading'
   where c.id = p_course
$function$;

revoke execute on function public.library_shelf_text(bigint) from public, anon, authenticated;


-- ══ منشأ: الختمُ ومُطلِقاتُه ══════════════════════════════════════════════

create or replace function public.library_stamp_bump(p_subjects bigint[])
 returns void
 language sql
 security definer
 set search_path to 'public'
as $function$
  -- مكتبةٌ بلا سطرٍ تولد برقم ٢: كانت ١ ضمناً (`coalesce`)، فالتغييرُ يبطل ما بُني قبله.
  insert into library_stamps as t (subject_id, version)
  select s.id, 2 from subjects s
   where s.id = any(p_subjects) and s.family = 'reading'
  on conflict (subject_id) do update set version = t.version + 1;
$function$;

revoke execute on function public.library_stamp_bump(bigint[]) from public, anon, authenticated;

--  مُطلِقٌ واحدٌ لأحد عشر جدولاً: لكلّ جدولٍ ما يقرؤه البنّاءُ منه، وما سواه لا يختم.
--  و`n` جدولُ الانتقال الجديد و`o` القديم — والجملُ التي لا يبلغها الحدثُ لا تُخطَّط (plpgsql تخطّط ساعةَ التنفيذ).
create or replace function public.library_stamp_touch()
 returns trigger
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare v bigint[];
begin
  case tg_table_name

  when 'lessons' then                                    -- كلُّ عمودٍ تقريباً في اللقطة
    if tg_op = 'INSERT' then select array_agg(distinct subject_id) into v from n;
    elsif tg_op = 'DELETE' then select array_agg(distinct subject_id) into v from o;
    else select array_agg(distinct z.s) into v from (
           select n.subject_id as s from n join o on o.id = n.id where n is distinct from o
           union all
           select o.subject_id      from n join o on o.id = n.id where n is distinct from o) z;
    end if;

  when 'items' then                                      -- النصُّ (`body`) ليس في اللقطة
    if tg_op = 'INSERT' then
      select array_agg(distinct l.subject_id) into v from n join lessons l on l.id = n.lesson_id;
    elsif tg_op = 'DELETE' then
      select array_agg(distinct l.subject_id) into v from o join lessons l on l.id = o.lesson_id;
    else
      select array_agg(distinct l.subject_id) into v
        from n join o on o.id = n.id
        join lessons l on l.id in (n.lesson_id, o.lesson_id)
       where (n.lesson_id, n.kind, n.title, n.description, n.url, n.quiz_id, n.is_graded, n.required,
              n.duration_min, n.lang, n.strand_id, n.position, n.created_by)
             is distinct from
             (o.lesson_id, o.kind, o.title, o.description, o.url, o.quiz_id, o.is_graded, o.required,
              o.duration_min, o.lang, o.strand_id, o.position, o.created_by);
    end if;

  when 'quizzes' then                                    -- النشرُ وحده (`item_quiz_ready`) · والحذفُ يختمه `items` بالتتابع
    select array_agg(distinct l.subject_id) into v
      from n join o on o.id = n.id
      join items i   on i.quiz_id = n.id
      join lessons l on l.id = i.lesson_id
     where n.published is distinct from o.published;

  when 'strands' then                                    -- `strand_json`: المعرّفُ والرمزُ والاسم
    select array_agg(distinct z.s) into v from (
      select n.subject_id as s from n join o on o.id = n.id
       where (n.code, n.name, n.subject_id) is distinct from (o.code, o.name, o.subject_id)
      union all
      select o.subject_id      from n join o on o.id = n.id
       where (n.code, n.name, n.subject_id) is distinct from (o.code, o.name, o.subject_id)) z;

  when 'units' then                                      -- عنوانُ الوحدة وموضعُها
    select array_agg(distinct c.subject_id) into v
      from n join o on o.id = n.id
      join courses c on c.id in (n.course_id, o.course_id)
     where (n.title, n.position, n.course_id) is distinct from (o.title, o.position, o.course_id);

  when 'unit_links' then                                 -- الاستعارةُ تُدخل كتباً في مقرَّر
    if tg_op = 'INSERT' then
      select array_agg(distinct c.subject_id) into v from n join courses c on c.id = n.course_id;
    elsif tg_op = 'DELETE' then
      select array_agg(distinct c.subject_id) into v from o join courses c on c.id = o.course_id;
    else
      select array_agg(distinct c.subject_id) into v
        from (select course_id from n union select course_id from o) x join courses c on c.id = x.course_id;
    end if;

  when 'courses' then                                    -- العنوانُ في الكتاب · والمستوى في `gate`
    select array_agg(distinct z.s) into v from (
      select n.subject_id as s from n join o on o.id = n.id
       where (n.title, n.level_id, n.tier, n.active, n.subject_id) is distinct from (o.title, o.level_id, o.tier, o.active, o.subject_id)
      union all
      select o.subject_id      from n join o on o.id = n.id
       where (n.title, n.level_id, n.tier, n.active, n.subject_id) is distinct from (o.title, o.level_id, o.tier, o.active, o.subject_id)) z;

  when 'levels' then                                     -- اسمُ المستوى ورتبتُه — لكلّ مكتبةٍ على سلّمه
    select array_agg(distinct s.id) into v
      from n join o on o.id = n.id
      join subjects s on s.scale_id in (n.scale_id, o.scale_id)
     where (n.name, n.rank, n.scale_id) is distinct from (o.name, o.rank, o.scale_id);

  when 'card_lessons' then                               -- عددُ الكلمات
    if tg_op = 'INSERT' then
      select array_agg(distinct l.subject_id) into v from n join lessons l on l.id = n.lesson_id;
    elsif tg_op = 'DELETE' then
      select array_agg(distinct l.subject_id) into v from o join lessons l on l.id = o.lesson_id;
    else
      select array_agg(distinct l.subject_id) into v
        from (select lesson_id from n union select lesson_id from o) x join lessons l on l.id = x.lesson_id;
    end if;

  when 'cards' then                                      -- نقلُ البطاقة بين المجموعات · والحذفُ يختمه `card_lessons`
    select array_agg(distinct l.subject_id) into v
      from n join o on o.id = n.id
      join card_lessons cl on cl.card_id = n.id
      join lessons l       on l.id = cl.lesson_id
     where n.deck_id is distinct from o.deck_id;

  when 'decks' then                                      -- مستوى المجموعة ومالكُها
    select array_agg(distinct l.subject_id) into v
      from n join o on o.id = n.id
      join cards c         on c.deck_id = n.id
      join card_lessons cl on cl.card_id = c.id
      join lessons l       on l.id = cl.lesson_id
     where (n.level_id, n.owner_id) is distinct from (o.level_id, o.owner_id);

  end case;

  if v is not null then perform library_stamp_bump(v); end if;
  return null;
end
$function$;

revoke execute on function public.library_stamp_touch() from public, anon, authenticated;

-- تسعةَ عشرَ مُطلِقاً: الإدراجُ والحذفُ حيث يُدخلان في اللقطة أو يُخرجان منها، والتعديلُ في الأحد عشر.
drop trigger if exists library_stamp_ins on public.lessons;
create trigger library_stamp_ins after insert on public.lessons       referencing new table as n            for each statement execute function public.library_stamp_touch();
drop trigger if exists library_stamp_upd on public.lessons;
create trigger library_stamp_upd after update on public.lessons       referencing old table as o new table as n for each statement execute function public.library_stamp_touch();
drop trigger if exists library_stamp_del on public.lessons;
create trigger library_stamp_del after delete on public.lessons       referencing old table as o            for each statement execute function public.library_stamp_touch();

drop trigger if exists library_stamp_ins on public.items;
create trigger library_stamp_ins after insert on public.items         referencing new table as n            for each statement execute function public.library_stamp_touch();
drop trigger if exists library_stamp_upd on public.items;
create trigger library_stamp_upd after update on public.items         referencing old table as o new table as n for each statement execute function public.library_stamp_touch();
drop trigger if exists library_stamp_del on public.items;
create trigger library_stamp_del after delete on public.items         referencing old table as o            for each statement execute function public.library_stamp_touch();

drop trigger if exists library_stamp_upd on public.quizzes;
create trigger library_stamp_upd after update on public.quizzes       referencing old table as o new table as n for each statement execute function public.library_stamp_touch();

drop trigger if exists library_stamp_upd on public.strands;
create trigger library_stamp_upd after update on public.strands       referencing old table as o new table as n for each statement execute function public.library_stamp_touch();

drop trigger if exists library_stamp_upd on public.units;
create trigger library_stamp_upd after update on public.units         referencing old table as o new table as n for each statement execute function public.library_stamp_touch();

drop trigger if exists library_stamp_ins on public.unit_links;
create trigger library_stamp_ins after insert on public.unit_links    referencing new table as n            for each statement execute function public.library_stamp_touch();
drop trigger if exists library_stamp_upd on public.unit_links;
create trigger library_stamp_upd after update on public.unit_links    referencing old table as o new table as n for each statement execute function public.library_stamp_touch();
drop trigger if exists library_stamp_del on public.unit_links;
create trigger library_stamp_del after delete on public.unit_links    referencing old table as o            for each statement execute function public.library_stamp_touch();

drop trigger if exists library_stamp_upd on public.courses;
create trigger library_stamp_upd after update on public.courses       referencing old table as o new table as n for each statement execute function public.library_stamp_touch();

drop trigger if exists library_stamp_upd on public.levels;
create trigger library_stamp_upd after update on public.levels        referencing old table as o new table as n for each statement execute function public.library_stamp_touch();

drop trigger if exists library_stamp_ins on public.card_lessons;
create trigger library_stamp_ins after insert on public.card_lessons  referencing new table as n            for each statement execute function public.library_stamp_touch();
drop trigger if exists library_stamp_upd on public.card_lessons;
create trigger library_stamp_upd after update on public.card_lessons  referencing old table as o new table as n for each statement execute function public.library_stamp_touch();
drop trigger if exists library_stamp_del on public.card_lessons;
create trigger library_stamp_del after delete on public.card_lessons  referencing old table as o            for each statement execute function public.library_stamp_touch();

drop trigger if exists library_stamp_upd on public.cards;
create trigger library_stamp_upd after update on public.cards         referencing old table as o new table as n for each statement execute function public.library_stamp_touch();

drop trigger if exists library_stamp_upd on public.decks;
create trigger library_stamp_upd after update on public.decks         referencing old table as o new table as n for each statement execute function public.library_stamp_touch();


-- ══ منشأ: البناء — يناديه `r2-sign` بهويّة القارئ (الخطوة ②) ═══════════════════

create or replace function public.library_shelf_build(p_course bigint, p_missing boolean default false)
 returns jsonb
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare
  v_uid     uuid := auth.uid();
  v_subject bigint;
  v_ver     bigint;
  r         library_shelves%rowtype;
  t         text;
  m         text;
  k         text;
begin
  if v_uid is null then
    return jsonb_build_object('ok', false, 'error', 'يلزم تسجيل الدخول');
  end if;

  select c.subject_id into v_subject
    from courses c join subjects s on s.id = c.subject_id and s.family = 'reading'
   where c.id = p_course;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'ليس مقرَّراً في مكتبة');
  end if;

  -- الحارس: مقرَّرٌ من مقرَّرات السائل (والمعلّمُ والمديرُ يبلغان كلَّها) — بنداء المقرَّر الواحد لا بالمقرَّرات كلِّها
  if not exists (select 1 from courses_of(v_uid, p_course)) then
    return jsonb_build_object('ok', false, 'error', 'هذا المقرَّر ليس لك');
  end if;

  v_ver := coalesce((select version from library_stamps where subject_id = v_subject), 1);   -- ② قبل البناء

  select * into r from library_shelves where course_id = p_course;
  if found and r.version = v_ver then
    if not p_missing then
      return jsonb_build_object('ok', true, 'key', r.key, 'fresh', true);
    end if;
    if r.built_at > now() - interval '1 minute' then                                          -- ⑤ الحدّ
      return jsonb_build_object('ok', true, 'key', r.key, 'fresh', true, 'wait', true);
    end if;
  end if;

  if not pg_try_advisory_xact_lock(hashtext('library_shelf'), p_course::int) then           -- ⑤ بنّاءٌ واحد
    return jsonb_build_object('ok', false, 'busy', true, 'error', 'تُبنى الآن');
  end if;

  t := library_shelf_text(p_course);
  m := md5(t);
  k := 'r2:lib/c' || p_course || '-' || left(m, 6) || '.json';

  insert into library_shelves as s (course_id, subject_id, key, version, books, built_at)
  values (p_course, v_subject, k, v_ver, jsonb_array_length((t::jsonb)->'lessons'), now())
  on conflict (course_id) do update
     set subject_id = excluded.subject_id, key = excluded.key, version = excluded.version,
         books = excluded.books, built_at = excluded.built_at
   where s.version <= excluded.version;                -- بناءٌ أقدمُ لا يكتب فوق أحدث

  return jsonb_build_object('ok', true, 'key', k, 'fresh', false,
                            'text', t, 'md5', m, 'md5_b64', encode(decode(m, 'hex'), 'base64'),
                            'size', octet_length(t));
end
$function$;

revoke execute on function public.library_shelf_build(bigint, boolean) from public, anon;
grant  execute on function public.library_shelf_build(bigint, boolean) to authenticated;


-- ══ منشأ: نداءُ الحال ═══════════════════════════════════════════════════
--  ما يخصّ الطالبَ وحده — والعميلُ يجمعه إلى اللقطات في شكل `list_lessons` (الخطوة ③). ولا حكمَ في العميل:
--  `done` من `lesson_done` · `best` سطرُ `list_lessons` بعينه · `decks` من `can_view_level` · `locked` من `can_access_lesson`.

create or replace function public.library_state(p_subject bigint)
 returns jsonb
 language plpgsql
 stable security definer
 set search_path to 'public'
as $function$
declare
  v_uid uuid := auth.uid();
  v_ver bigint;
  v     jsonb;
begin
  if v_uid is null then
    return jsonb_build_object('ok', false, 'error', 'يلزم تسجيل الدخول');
  end if;
  if not exists (select 1 from subjects where id = p_subject and family = 'reading' and active) then
    return jsonb_build_object('ok', false, 'error', 'ليست مكتبة');
  end if;

  v_ver := coalesce((select version from library_stamps where subject_id = p_subject), 1);

  with my as materialized (
    select m.course_id, m.level_id, m.is_current from my_courses() m where m.subject_id = p_subject
  ),
  cnt as (
    select mem.course_id, count(distinct l.id) as n
      from course_lessons() mem
      join my on my.course_id = mem.course_id
      join lessons l on l.id = mem.lesson_id and l.published and l.archived_at is null
     group by mem.course_id
  ),
  touched as (
    select i.lesson_id
      from attempts a
      join items i   on i.quiz_id = a.quiz_id and i.created_by is null
      join lessons l on l.id = i.lesson_id and l.subject_id = p_subject
     where a.user_id = v_uid
    union
    select i.lesson_id
      from item_progress ip
      join items i   on i.id = ip.item_id and i.created_by is null
      join lessons l on l.id = i.lesson_id and l.subject_id = p_subject
     where ip.user_id = v_uid
  ),
  dl as (
    select distinct coalesce(d.level_id, 0) as lv
      from card_lessons cl
      join lessons l on l.id = cl.lesson_id and l.subject_id = p_subject
      join cards c   on c.id = cl.card_id
      join decks d   on d.id = c.deck_id
     where d.owner_id is null
  ),
  -- ⑥ الكتبُ ذاتُ الشرط أوّلاً، ثمّ `can_access_lesson` لها وحدها. و`materialized` لازمة — قِيس في الجافّة: بلا حاجزٍ أنزل
  --    المخطِّطُ الفحصَ إلى مسح الدروس (يمسّ `l` وحده) فنُودي لكلّ كتابٍ منشور: ٩٤٠ نداءً و٦٣٠ م.ث، والصوابُ صفر.
  gate as materialized (
    select l.id, l.level_id, l.requires_id
      from course_lessons() mem
      join my        on my.course_id = mem.course_id
      join courses c on c.id = mem.course_id
      join lessons l on l.id = mem.lesson_id and l.published and l.archived_at is null
     where l.requires_id is not null or l.level_id is distinct from c.level_id
  )
  select jsonb_build_object(
    'ok', true,
    'courses', coalesce((
      select jsonb_agg(jsonb_build_object(
               'id', my.course_id, 'level_id', my.level_id, 'own', my.is_current,
               'books', coalesce(cnt.n, 0),
               'key', case when s.version = v_ver then s.key end)
             order by coalesce(lv.rank, 0), my.course_id)
        from my
        left join cnt             on cnt.course_id = my.course_id
        left join library_shelves s on s.course_id = my.course_id
        left join levels lv       on lv.id = my.level_id), '[]'::jsonb),
    'read', coalesce((
      select jsonb_object_agg(t.lesson_id::text, jsonb_build_object(
               'done', lesson_done(t.lesson_id, v_uid),
               'best', (select max(a.pct) from attempts a
                          join items i on i.quiz_id = a.quiz_id
                         where i.lesson_id = t.lesson_id and i.created_by is null
                           and a.user_id = v_uid),
               'items', coalesce((select jsonb_object_agg(ip.item_id::text, ip.status)
                                    from item_progress ip join items i on i.id = ip.item_id
                                   where i.lesson_id = t.lesson_id and i.created_by is null
                                     and ip.user_id = v_uid), '{}'::jsonb)))
        from touched t), '{}'::jsonb),
    'decks', coalesce((
      select jsonb_agg(dl.lv order by dl.lv) from dl
       where dl.lv = 0 or can_view_level(dl.lv, v_uid)), '[]'::jsonb),
    -- ⑥ نسخةُ سطر السبب في `list_lessons` — لما عليه `gate` وحده
    'locked', coalesce((
      select jsonb_object_agg(g.id::text,
               case when not can_view_level(g.level_id, v_uid) then 'يفتح عند وصولك إلى: ' || coalesce(lv.name,'')
                    else 'يسبقه: ' || coalesce((select r.title from lessons r where r.id = g.requires_id),'') end)
        from gate g
        left join levels lv on lv.id = g.level_id
       where not can_access_lesson(g.id, v_uid)), '{}'::jsonb)
  ) into v;

  return v;
end
$function$;

revoke execute on function public.library_state(bigint) from public, anon;
grant  execute on function public.library_state(bigint) to authenticated;


-- ══ الحرّاس — كلٌّ يرفع استثناءً فلا يُكتب شيء ══════════════════════════════

do $do$
declare
  v_course bigint;
  a text; b text;
begin
  -- ① المُطلِقاتُ التسعةَ عشر على جداولها
  if (select count(*) from pg_trigger
       where not tgisinternal and tgname in ('library_stamp_ins','library_stamp_upd','library_stamp_del')
         and tgfoid = 'public.library_stamp_touch()'::regprocedure) <> 19 then
    raise exception 'المُطلِقاتُ ليست تسعةَ عشر — لا يُكتب شيء';
  end if;

  -- ② المنح: الحالُ والبناءُ للمستخدم المسجَّل وحده · والداخليّاتُ لا للمستخدم ولا للزائر
  if not has_function_privilege('authenticated', 'public.library_state(bigint)', 'execute')
     or not has_function_privilege('authenticated', 'public.library_shelf_build(bigint,boolean)', 'execute')
     or has_function_privilege('anon', 'public.library_state(bigint)', 'execute')
     or has_function_privilege('anon', 'public.library_shelf_build(bigint,boolean)', 'execute')
     or has_function_privilege('authenticated', 'public.library_shelf_text(bigint)', 'execute')
     or has_function_privilege('authenticated', 'public.library_stamp_bump(bigint[])', 'execute')
     or has_function_privilege('authenticated', 'public.library_stamp_touch()', 'execute')
     or has_table_privilege('authenticated', 'public.library_shelves', 'select')
     or has_table_privilege('anon', 'public.library_stamps', 'select') then
    raise exception 'المنحُ على غير ما كُتب — لا يُكتب شيء';
  end if;

  -- ③ لكلّ مكتبةٍ ختم
  if exists (select 1 from subjects s where s.family = 'reading'
              and not exists (select 1 from library_stamps t where t.subject_id = s.id)) then
    raise exception 'مكتبةٌ بلا ختم — لا يُكتب شيء';
  end if;

  -- ④ البنّاءُ ثابت: النصُّ نفسُه في ندائين لمقرَّرٍ فيه كتابٌ منشور
  select l.course_id into v_course
    from lessons l join subjects s on s.id = l.subject_id and s.family = 'reading'
   where l.published and l.archived_at is null and l.course_id is not null
   order by l.id limit 1;
  if v_course is not null then
    a := public.library_shelf_text(v_course);
    b := public.library_shelf_text(v_course);
    if a is null or a is distinct from b or jsonb_array_length((a::jsonb)->'lessons') = 0 then
      raise exception 'البنّاءُ لا يردّ نصّاً ثابتاً للمقرَّر % — لا يُكتب شيء', v_course;
    end if;
  end if;
end $do$;


insert into public.sql_log (n, title, applied_at)
values ('388', 'لقطةُ الرفوف: مؤشّرُها وختمُها وبنّاؤها في القاعدة، ونداءُ الحال — ولا يناديها شيءٌ بعد', now())
on conflict (n) do update set applied_at = now();
