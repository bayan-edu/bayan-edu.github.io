-- ══════════════════════════════════════════════════════════
-- 433 · منضدةُ مراجعة المكتبة — الاعتمادُ وبصمتُه، وسجلُّ نصّ الكتاب، والتعديلُ والحذفُ من شاشةٍ واحدة (١٥ ديسمبر ٢٠٢٦)
--
-- لماذا:
--   ① **المراجعةُ اليوم خمسُ صفحاتٍ لكلّ كتاب** (التأليف ← المستوى ← الطبقة ← الدرس ← النصّ ثمّ الاختبار)،
--      وفي المكتبتين يوم الكتابة ١٤٧١ كتاباً و٨٢٠٥ أسئلة، والمنشورُ منها ثمانيةُ كتب R1 وحدها.
--      وطلبُ المالك (١٥ ديسمبر): شاشةٌ واحدة يتصفّح فيها المشرفُ النصوصَ بأسئلتها في كلّ المستويات والطبقات
--      ويعتمدها، **ويعدّل فيها مباشرةً** («أهمُّ ما تؤدّي إليه المراجعة»)، **ويحذف الكتابَ بأسئلته بعد رسالة تأكيد**.
--      والتصوّرُ المعتمَد: المنضدةُ ذاتُ الأعمدة الثلاثة (الخيار أ) وخريطةُ المكتبة.
--   ② **الاعتمادُ غيرُ النشر** (قرارُ المالك): يُسجَّل الحكمُ وحده، ثمّ يُنشر معتمَدُ الخانة دفعةً واحدة.
--      **والاعتمادُ يحمل بصمةَ الكتاب** (`library_book_print`): أيُّ تغييرٍ بعده في العنوان أو النصّ أو سؤالٍ
--      أو خيارٍ أو مفتاحٍ أو شرحٍ أو كودٍ أو هدف يغيّر البصمة، فيُقرأ الاعتمادُ «تغيّر بعد اعتماده» —
--      من أيّ بابٍ جاء التغيير: المنضدة · شاشة التأليف · أو ملفُّ هجرة. وبصمةٌ تُحسب ساعةَ القراءة لا محفّزٌ
--      على خمسة جداول: المحفّزُ ينسى الجدولَ السادس يوم يُضاف، والبصمةُ تُقرأ من المتن نفسِه.
--      **والاعتمادُ يُرفض إن تغيّر الكتابُ بعد أن فتحه المراجع** — يُرسل البصمةَ التي رآها، فإن خالفت الحاضرةَ
--      رُدّ: لا يُعتمد ما لم يُرَ.
--   ③ **وصلاحيّتُها للمدير ومنسّق المادّة** (`can_curate`) — «مشرفُ المكتبة» هو منسّقُ مادّة المكتبة، تمنحه
--      شاشةُ الإدارة («التنسيق») ولا دورَ جديد. وهو الحارسُ نفسُه في `publish_lesson` و`remove_lesson`.
--   ④ **نصُّ الكتاب لا تاريخَ له اليوم:** النصُّ المشترك يُحفظ ما كان في `passage_history` (AGENTS §٤)،
--      أمّا نصوصُ المكتبة فتسكن `items.body` (منذ `278`) ويضيع قديمُها بكلّ حفظ. ومنضدةٌ سريعةُ التعديل تجعل
--      الضياعَ قريباً ⇒ `library_text_history` يحفظ ما كان قبل كلّ حفظٍ **من الواجهة** (`auth.uid()` حاضر).
--      🔑 **وما تُجريه ملفّاتُ الهجرة لا يُسجَّل هنا:** سجلُّها ملفُّها في `sql/`، وجلساتُ ضبط الكتب تعدّل مئاتِ
--         النصوص دفعةً — فتكرارُها هنا تضخيمٌ لقاعدةٍ سقفُها ٥٠٠ م.ب بلا معلومةٍ جديدة.
--   ⑤ **والتعديلُ يمرّ بما يحرس المحتوى اليوم:** الأسئلةُ بـ`save_question` (حدودُ اقتباس المكتبة · والمُجابُ عنه
--      يتقاعد بـ`retire_question` ولا يُعدَّل)، والكتابُ يُقرأ بـ`quiz_for_edit` نفسِها — فشكلُ السؤال في المنضدة
--      شكلُه في المحرّر، ولا نسخةَ ثانيةَ للقراءة تفترق عنه.
--      ⚠️ **إلّا النصّ:** `save_item` تعيد كتابةَ عشرة حقول في كلّ حفظ (الوصف · الرابط · المدّة · الفرع …)،
--         فحفظُ فقرةٍ بها يُلزم الواجهةَ بإعادة إرسالها كلِّها، وحقلٌ يُنسى يُمحى صامتاً. ⇒ `library_save_text`
--         ضيّقةٌ لا تمسّ إلا `body`، و`library_rename_book` للعنوان في مواضعه الثلاثة (الدرس · مادّةُ النصّ ·
--         الاختبار — كما فعل `413b` بيده).
--   ⑥ **والحذفُ هو `remove_lesson` (379) بعينها** — تأكيدُها بخطوتين، وأرشفتُها لما فيه أثرُ طالب، ونقلُ الشرط.
--      **ويُزاد عليها ما يخصّ المكتبة:** بطاقاتُ الكلمات. `remove_lesson` تتركها بلا درس (`cards_orphaned`)، وحذوفُ
--      المكتبة بحكم المالك (`370` وأخواته) حذفت معها بطاقاتِ الكتاب التي لا يستعملها غيرُه. ⇒ `library_remove_book`
--      تحذف بعد الحذف البطاقاتِ التي **لا درسَ آخرَ لها ولا مراجعةَ ولا سجلَّ مراجعة ولا سؤالَ مبنيّاً عليها ولا فرع**،
--      وتعدّها قبله في رسالة التأكيد. وفي الأرشفة تبقى البطاقات: الكتابُ يُسترجع بها.
--
-- منشأة: library_reviews · library_text_history · library_text_keep (محفّز) · library_lesson_subject ·
--        library_book_print · library_desk · library_desk_book · library_review_set · library_save_text ·
--        library_text_version · library_rename_book · library_publish_approved · library_remove_book
-- معدَّلة: لا شيء
-- ══════════════════════════════════════════════════════════


-- ══════════════════════════════════════════════════════════
-- ① الجدولان — مغلقان على القراءة المباشرة: لا يُبلغان إلا من الدوالّ أدناه
-- ══════════════════════════════════════════════════════════

create table if not exists public.library_reviews (
  lesson_id   bigint primary key references public.lessons(id) on delete cascade,
  status      text not null,
  note        text,
  print       text not null,                  -- بصمةُ الكتاب ساعةَ الحكم (②)
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz not null default now()
);
alter table public.library_reviews drop constraint if exists library_reviews_status_ck;
alter table public.library_reviews add constraint library_reviews_status_ck
  check (status in ('approved', 'needs_edit'));
-- «للتعديل» بلا سببٍ لا يدلّ أحداً على شيء
alter table public.library_reviews drop constraint if exists library_reviews_note_ck;
alter table public.library_reviews add constraint library_reviews_note_ck
  check (status <> 'needs_edit' or coalesce(btrim(note), '') <> '');
comment on table public.library_reviews is
  'حكمُ المراجع على كتاب المكتبة (433): معتمد أو للتعديل، وبصمةُ الكتاب ساعةَ الحكم. لا صفَّ ⇐ بانتظار المراجعة';

create table if not exists public.library_text_history (
  id          bigint generated always as identity primary key,
  item_id     bigint not null references public.items(id) on delete cascade,
  title       text,
  body        text,
  replaced_at timestamptz not null default now(),
  replaced_by uuid references public.profiles(id) on delete set null
);
create index if not exists library_text_history_item_idx
  on public.library_text_history (item_id, replaced_at desc);
comment on table public.library_text_history is
  'ما كان عليه نصُّ كتاب المكتبة قبل كلّ حفظٍ من الواجهة (433 ④). ما تُجريه ملفّاتُ الهجرة سجلُّه ملفُّها';

alter table public.library_reviews      enable row level security;
alter table public.library_text_history enable row level security;
revoke all on public.library_reviews      from public, anon, authenticated;
revoke all on public.library_text_history from public, anon, authenticated;


-- ══════════════════════════════════════════════════════════
-- ② المحفّز — يحفظ ما كان قبل الحفظ، ومن الواجهة وحدها
-- ══════════════════════════════════════════════════════════
create or replace function public.library_text_keep()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $function$
begin
  if auth.uid() is null then return new; end if;            -- ④ ملفُّ الهجرة سجلُّ نفسِه
  if exists (select 1 from lessons l
               left join courses c on c.id = l.course_id
               join subjects s on s.id = coalesce(c.subject_id, l.subject_id)
              where l.id = old.lesson_id and s.family = 'reading') then
    insert into library_text_history (item_id, title, body, replaced_by)
    values (old.id, old.title, old.body, auth.uid());
  end if;
  return new;
end $function$;

drop trigger if exists library_text_keep on public.items;
create trigger library_text_keep
  after update of body on public.items
  for each row
  when (old.kind = 'text' and old.body is distinct from new.body)
  execute function public.library_text_keep();


-- ══════════════════════════════════════════════════════════
-- ③ library_lesson_subject — مادّةُ الكتاب إن كان كتابَ مكتبةٍ غيرَ مؤرشف، وإلّا null (داخليّة: بلا منح)
-- ══════════════════════════════════════════════════════════
create or replace function public.library_lesson_subject(p_lesson bigint)
returns bigint
language sql
stable security definer
set search_path to 'public'
as $function$
  select s.id
    from lessons l
    left join courses c on c.id = l.course_id
    join subjects s on s.id = coalesce(c.subject_id, l.subject_id)
   where l.id = p_lesson and l.archived_at is null and s.family = 'reading'
$function$;


-- ══════════════════════════════════════════════════════════
-- ④ library_book_print — بصمةُ الكتاب: ما يحكم عليه المراجع، لا ما يحيط به (داخليّة: بلا منح)
--    العنوانُ · النصوص · وكلُّ سؤالٍ قائم بخياراته ومفتاحه وشرحه وأكواده وهدفه.
--    ولا يدخلها النشرُ ولا الغلافُ ولا البطاقات: تغيّرُها لا يمسّ ما اعتُمد.
-- ══════════════════════════════════════════════════════════
create or replace function public.library_book_print(p_lesson bigint)
returns text
language sql
stable security definer
set search_path to 'public'
as $function$
  select md5(
    coalesce((select l.title from lessons l where l.id = p_lesson), '')
    || '¦' ||
    coalesce((select string_agg(i.id || ':' || coalesce(i.title, '') || ':' || coalesce(i.body, ''),
                                '¦' order by i.position, i.id)
                from items i where i.lesson_id = p_lesson and i.kind = 'text'), '')
    || '¦' ||
    coalesce((select string_agg(
                 x.id || ':' || x.position || ':' || x.kind || ':' || coalesce(x.body, '')
                 || ':' || coalesce(x.objective_id::text, '') || ':' || coalesce(x.passage_id::text, '')
                 || ':' || coalesce(k.correct_id::text, '') || ':' || coalesce(k.correct_ids::text, '')
                 || ':' || coalesce(k.explanation, '') || ':' || coalesce(k.model_answer, '')
                 || ':' || coalesce(k.dx_map::text, '') || ':' || coalesce(k.wrong_map::text, '')
                 || ':' || coalesce(k.accept::text, '') || ':' || coalesce(k.bank::text, '')
                 || ':' || coalesce((select string_agg(o.id || '=' || coalesce(o.label, '') || '=' || coalesce(o.body, '')
                                                       || '=' || coalesce(o.item_key, ''), '|' order by o.position, o.id)
                                       from options o where o.question_id = x.id), ''),
                 '¦' order by x.quiz_id, x.position, x.id)
                from items i
                join questions x on x.quiz_id = i.quiz_id and x.retired_at is null
                left join question_keys k on k.question_id = x.id
               where i.lesson_id = p_lesson and i.kind = 'quiz'), ''))
$function$;


-- ══════════════════════════════════════════════════════════
-- ⑤ library_desk — كتبُ المكتبة كلُّها خفيفةً: القائمةُ والخريطةُ منها، ومعها فهرسُ الأهداف والأكواد
--    (يُجلب مرّةً للجلسة). والكلماتُ عدٌّ للمقاطع بين الفراغات (`\S+`).
--    والبصمةُ تُحسب للمعتمَد وحده: «تغيّر بعد اعتماده» لا معنى له لكتابٍ لم يُعتمد.
-- ══════════════════════════════════════════════════════════
create or replace function public.library_desk(p_subject bigint)
returns jsonb
language plpgsql
stable security definer
set search_path to 'public'
as $function$
declare v_books jsonb;
begin
  if not exists (select 1 from subjects s where s.id = p_subject and s.family = 'reading') then
    return jsonb_build_object('ok', false, 'error', 'ليست مادّةَ مكتبة');
  end if;
  if not can_curate(p_subject) then
    return jsonb_build_object('ok', false, 'error', 'مراجعة المكتبة للمدير ومنسّقها');
  end if;

  with b as materialized (
    select l.id, l.title, l.course_id, l.position, l.published, c.tier, lv.code as lvl, lv.rank
      from lessons l
      left join courses c on c.id = l.course_id
      left join levels lv on lv.id = c.level_id
     where coalesce(c.subject_id, l.subject_id) = p_subject and l.archived_at is null),
  w as (
    select i.lesson_id, sum(regexp_count(coalesce(i.body, ''), '\S+'))::int as words
      from items i join b on b.id = i.lesson_id
     where i.kind = 'text' group by i.lesson_id),
  q as (
    select i.lesson_id, count(x.id)::int as n
      from items i join b on b.id = i.lesson_id
      join questions x on x.quiz_id = i.quiz_id and x.retired_at is null
     where i.kind = 'quiz' group by i.lesson_id)
  select coalesce(jsonb_agg(jsonb_build_object(
           'id', b.id, 'title', b.title, 'course', b.course_id,
           'level', b.lvl, 'rank', b.rank, 'tier', b.tier,
           'published', b.published,
           'words', coalesce(w.words, 0), 'questions', coalesce(q.n, 0),
           'status', r.status, 'note', r.note, 'at', r.reviewed_at,
           'stale', case when r.status = 'approved'
                         then r.print is distinct from library_book_print(b.id) end)
         order by b.rank nulls last, b.tier, b.position, b.id), '[]'::jsonb)
    into v_books
    from b
    left join w on w.lesson_id = b.id
    left join q on q.lesson_id = b.id
    left join library_reviews r on r.lesson_id = b.id;

  return jsonb_build_object(
    'ok', true,
    'subject', (select jsonb_build_object('id', s.id, 'code', s.code, 'name', s.name, 'lang', s.content_lang)
                  from subjects s where s.id = p_subject),
    'books', v_books,
    'objectives', coalesce((select jsonb_agg(jsonb_build_object('id', o.id, 'code', o.code, 'name', o.name)
                                             order by o.code)
                              from objectives o where o.subject_id = p_subject and o.code is not null), '[]'::jsonb),
    'dx', coalesce((select jsonb_agg(jsonb_build_object('code', d.code, 'name', d.name, 'family', d.family)
                                     order by d.family, d.code)
                      from dx_codes d), '[]'::jsonb));
end $function$;


-- ══════════════════════════════════════════════════════════
-- ⑥ library_desk_book — كتابٌ واحدٌ بكلّ ما يُراجَع فيه، بنداءٍ واحد
--    والاختبارُ بـ`quiz_for_edit` نفسِها (⑤ في الرأس): حارسُها حارسُ المحرّر، وشكلُها ما يحفظه `save_question`.
--    وسجلُّ كلّ نصٍّ عشرةُ أسطرٍ بلا متونها — المتنُ يُطلب حين يُختار (`library_text_version`).
-- ══════════════════════════════════════════════════════════
create or replace function public.library_desk_book(p_lesson bigint)
returns jsonb
language plpgsql
stable security definer
set search_path to 'public'
as $function$
declare v_subject bigint; v jsonb;
begin
  v_subject := library_lesson_subject(p_lesson);
  if v_subject is null then
    return jsonb_build_object('ok', false, 'error', 'الكتاب غير موجود');
  end if;
  if not can_curate(v_subject) then
    return jsonb_build_object('ok', false, 'error', 'مراجعة المكتبة للمدير ومنسّقها');
  end if;

  select jsonb_build_object(
    'ok', true,
    'id', l.id, 'title', l.title, 'subject_id', v_subject, 'course', l.course_id,
    'level', lv.code, 'tier', c.tier, 'published', l.published, 'cover', l.cover,
    'texts', coalesce((select jsonb_agg(jsonb_build_object(
        'id', i.id, 'title', i.title, 'body', i.body, 'lang', i.lang, 'position', i.position,
        'history', coalesce((select jsonb_agg(jsonb_build_object(
                       'id', h.id, 'at', h.replaced_at, 'by', p.full_name, 'chars', length(h.body))
                       order by h.replaced_at desc)
                     from (select * from library_text_history hh
                            where hh.item_id = i.id order by hh.replaced_at desc limit 10) h
                     left join profiles p on p.id = h.replaced_by), '[]'::jsonb))
        order by i.position, i.id)
      from items i where i.lesson_id = l.id and i.kind = 'text'), '[]'::jsonb),
    'quizzes', coalesce((select jsonb_agg(quiz_for_edit(i.quiz_id)
                                          || jsonb_build_object('item_id', i.id, 'graded', i.is_graded)
                                          order by i.position, i.id)
      from items i where i.lesson_id = l.id and i.kind = 'quiz' and i.quiz_id is not null), '[]'::jsonb),
    'cards', (select count(*) from card_lessons cl where cl.lesson_id = l.id),
    'review', (select jsonb_build_object('status', r.status, 'note', r.note, 'at', r.reviewed_at,
                                         'by', p.full_name,
                                         'stale', r.status = 'approved'
                                                  and r.print is distinct from library_book_print(l.id))
                 from library_reviews r left join profiles p on p.id = r.reviewed_by
                where r.lesson_id = l.id),
    'print', library_book_print(l.id))
    into v
    from lessons l
    left join courses c on c.id = l.course_id
    left join levels lv on lv.id = c.level_id
   where l.id = p_lesson;

  return v;
end $function$;


-- ══════════════════════════════════════════════════════════
-- ⑦ library_review_set — الحكم: «approved» · «needs_edit» (بسبب) · أو null فيعود الكتابُ بانتظار المراجعة
--    والاعتمادُ يُرسل البصمةَ التي رآها المراجع (② في الرأس).
-- ══════════════════════════════════════════════════════════
create or replace function public.library_review_set(p_lesson bigint, p_status text,
                                                     p_note text default null, p_print text default null)
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $function$
declare v_subject bigint; v_print text;
begin
  v_subject := library_lesson_subject(p_lesson);
  if v_subject is null then
    return jsonb_build_object('ok', false, 'error', 'الكتاب غير موجود');
  end if;
  if not can_curate(v_subject) then
    return jsonb_build_object('ok', false, 'error', 'مراجعة المكتبة للمدير ومنسّقها');
  end if;

  if p_status is null then
    delete from library_reviews where lesson_id = p_lesson;
    return jsonb_build_object('ok', true, 'status', null);
  end if;
  if p_status not in ('approved', 'needs_edit') then
    return jsonb_build_object('ok', false, 'error', 'حكمٌ غير معروف: ' || p_status);
  end if;
  if p_status = 'needs_edit' and coalesce(btrim(p_note), '') = '' then
    return jsonb_build_object('ok', false, 'error', 'اكتب ما يحتاج إلى تعديل');
  end if;

  -- القفلُ قبل البصمة: حفظٌ يجري في اللحظة نفسِها ينتظر، فلا يُعتمد نصٌّ يتبدّل تحت القلم
  perform 1 from lessons where id = p_lesson for update;
  v_print := library_book_print(p_lesson);
  if p_status = 'approved' and p_print is distinct from v_print then
    return jsonb_build_object('ok', false, 'stale', true, 'print', v_print,
      'error', 'تغيّر الكتاب منذ فتحته — راجعه كما هو الآن ثمّ اعتمده');
  end if;

  insert into library_reviews (lesson_id, status, note, print, reviewed_by, reviewed_at)
  values (p_lesson, p_status, nullif(btrim(p_note), ''), v_print, auth.uid(), now())
  on conflict (lesson_id) do update
     set status = excluded.status, note = excluded.note, print = excluded.print,
         reviewed_by = excluded.reviewed_by, reviewed_at = excluded.reviewed_at;

  return jsonb_build_object('ok', true, 'status', p_status, 'print', v_print);
end $function$;


-- ══════════════════════════════════════════════════════════
-- ⑧ library_save_text — نصُّ الكتاب وحده (⑤ في الرأس). والمحفّزُ يحفظ ما كان، و`library_items_sync`
--    يُفرغ نسخةَ المقطع إن بقيت، وختمُ الرفوف يتحرّك بمحفّزه — فلا شيءَ من ذلك هنا.
-- ══════════════════════════════════════════════════════════
create or replace function public.library_save_text(p_item bigint, p_body text)
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $function$
declare v_lesson bigint; v_subject bigint; v_old text;
begin
  select i.lesson_id, i.body into v_lesson, v_old
    from items i where i.id = p_item and i.kind = 'text' and i.created_by is null;
  v_subject := library_lesson_subject(v_lesson);
  if v_subject is null then
    return jsonb_build_object('ok', false, 'error', 'النصّ غير موجود');
  end if;
  if not can_curate(v_subject) then
    return jsonb_build_object('ok', false, 'error', 'تعديل كتب المكتبة للمدير ومنسّقها');
  end if;
  if coalesce(btrim(p_body), '') = '' then
    return jsonb_build_object('ok', false, 'error', 'النصّ لا يكون فارغاً — والكتابُ يُحذف من زرّ الحذف');
  end if;

  if p_body is distinct from v_old then
    update items set body = p_body where id = p_item;
  end if;
  return jsonb_build_object('ok', true, 'changed', p_body is distinct from v_old,
                            'print', library_book_print(v_lesson));
end $function$;


-- ══════════════════════════════════════════════════════════
-- ⑨ library_text_version — متنُ نسخةٍ سابقة من السجلّ، تُعرض ثمّ تُسترجع بـ`library_save_text`
--    (والاسترجاعُ حفظٌ كغيره: يُحفظ ما قبله، فلا يضيع شيءٌ بالرجوع أيضاً)
-- ══════════════════════════════════════════════════════════
create or replace function public.library_text_version(p_id bigint)
returns jsonb
language plpgsql
stable security definer
set search_path to 'public'
as $function$
declare h record; v_subject bigint;
begin
  select hh.id, hh.item_id, hh.title, hh.body, hh.replaced_at, i.lesson_id
    into h
    from library_text_history hh join items i on i.id = hh.item_id
   where hh.id = p_id;
  v_subject := library_lesson_subject(h.lesson_id);
  if v_subject is null or not can_curate(v_subject) then
    return jsonb_build_object('ok', false, 'error', 'النسخة غير موجودة');
  end if;
  return jsonb_build_object('ok', true, 'id', h.id, 'item_id', h.item_id,
                            'title', h.title, 'body', h.body, 'at', h.replaced_at);
end $function$;


-- ══════════════════════════════════════════════════════════
-- ⑩ library_rename_book — العنوانُ في مواضعه الثلاثة: الدرس، ومادّةُ النصّ والاختبار **إن حملت العنوانَ نفسَه**.
--    ما سُمّي باسمٍ آخر قصداً (نصٌّ بعنوان فصلٍ مثلاً) لا يُمسّ.
-- ══════════════════════════════════════════════════════════
create or replace function public.library_rename_book(p_lesson bigint, p_title text)
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $function$
declare v_subject bigint; v_old text; v_new text := btrim(coalesce(p_title, ''));
        n_items int := 0; n_quiz int := 0;
begin
  v_subject := library_lesson_subject(p_lesson);
  if v_subject is null then
    return jsonb_build_object('ok', false, 'error', 'الكتاب غير موجود');
  end if;
  if not can_curate(v_subject) then
    return jsonb_build_object('ok', false, 'error', 'تعديل كتب المكتبة للمدير ومنسّقها');
  end if;
  if v_new = '' then
    return jsonb_build_object('ok', false, 'error', 'عنوان الكتاب مطلوب');
  end if;

  select title into v_old from lessons where id = p_lesson for update;
  if v_old = v_new then
    return jsonb_build_object('ok', true, 'changed', false);
  end if;

  update lessons set title = v_new where id = p_lesson;
  update items set title = v_new
   where lesson_id = p_lesson and kind in ('text', 'quiz') and title = v_old;
  get diagnostics n_items = row_count;
  update quizzes set title = v_new
   where title = v_old
     and id in (select quiz_id from items where lesson_id = p_lesson and quiz_id is not null);
  get diagnostics n_quiz = row_count;

  return jsonb_build_object('ok', true, 'changed', true, 'items', n_items, 'quizzes', n_quiz,
                            'print', library_book_print(p_lesson));
end $function$;


-- ══════════════════════════════════════════════════════════
-- ⑪ library_publish_approved — ينشر معتمَدَ الخانة (مقرَّراً) دفعةً واحدة: الاختبارُ ثمّ الكتاب
--    بـ`publish_quiz` و`publish_lesson` نفسَيهما، فحرّاسُهما (جاهزيّةُ الاختبار · الفرع) يحكمان هنا كما هناك،
--    وما يردّانه يُعدّ بسببه ولا يوقف الباقي. وما تغيّر بعد اعتماده لا يُنشر.
-- ══════════════════════════════════════════════════════════
create or replace function public.library_publish_approved(p_course bigint)
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $function$
declare v_subject bigint; bk record; qz record; r jsonb; v_err text;
        n_done int := 0; v_failed jsonb := '[]'::jsonb; n_stale int := 0;
begin
  select c.subject_id into v_subject
    from courses c join subjects s on s.id = c.subject_id and s.family = 'reading'
   where c.id = p_course;
  if v_subject is null then
    return jsonb_build_object('ok', false, 'error', 'ليست خانةً من المكتبة');
  end if;
  if not can_curate(v_subject) then
    return jsonb_build_object('ok', false, 'error', 'نشر المكتبة للمدير ومنسّقها');
  end if;

  for bk in
    select l.id, l.title, r2.print
      from lessons l join library_reviews r2 on r2.lesson_id = l.id and r2.status = 'approved'
     where l.course_id = p_course and l.archived_at is null and not l.published
     order by l.position, l.id
  loop
    if bk.print is distinct from library_book_print(bk.id) then
      n_stale := n_stale + 1;
      continue;
    end if;
    v_err := null;
    for qz in
      select i.quiz_id from items i join quizzes z on z.id = i.quiz_id
       where i.lesson_id = bk.id and i.is_graded and not z.published
    loop
      r := publish_quiz(qz.quiz_id, true);
      if not coalesce((r->>'ok')::boolean, false) then
        v_err := coalesce(r->>'error', 'تعذّر نشر الاختبار');
        exit;
      end if;
    end loop;
    if v_err is null then
      r := publish_lesson(bk.id, true);
      if not coalesce((r->>'ok')::boolean, false) then
        v_err := coalesce(r->>'error', 'تعذّر نشر الكتاب');
      end if;
    end if;
    if v_err is null then
      n_done := n_done + 1;
    else
      v_failed := v_failed || jsonb_build_object('id', bk.id, 'title', bk.title, 'error', v_err);
    end if;
  end loop;

  return jsonb_build_object('ok', true, 'published', n_done, 'stale', n_stale, 'failed', v_failed);
end $function$;


-- ══════════════════════════════════════════════════════════
-- ⑫ library_remove_book — `remove_lesson` وبطاقاتُ الكتاب التي لا يستعملها غيرُه (⑥ في الرأس)
--    بلا تأكيد ⇐ ما سيقع (والبطاقاتُ معدودةٌ فيه) · وبالتأكيد ⇐ يقع، ثمّ تُحذف البطاقاتُ إن حُذف الكتاب.
--    والبطاقاتُ تُعدّ قبل الحذف (روابطُها تتسلسل معه)، ويُعاد شرطُ «لا يستعملها غيرُه» ساعةَ حذفها.
-- ══════════════════════════════════════════════════════════
create or replace function public.library_remove_book(p_lesson bigint, p_confirm boolean default false)
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $function$
declare v_subject bigint; v_cards bigint[]; r jsonb; n_cards int := 0;
begin
  v_subject := library_lesson_subject(p_lesson);
  if v_subject is null then
    return jsonb_build_object('ok', false, 'error', 'الكتاب غير موجود');
  end if;
  if not can_curate(v_subject) then
    return jsonb_build_object('ok', false, 'error', 'حذف كتب المكتبة للمدير ومنسّقها');
  end if;

  if p_confirm then
    perform 1 from card_lessons where lesson_id = p_lesson for update;
  end if;
  v_cards := array(
    select cl.card_id from card_lessons cl
     where cl.lesson_id = p_lesson
       and not exists (select 1 from card_lessons x  where x.card_id = cl.card_id and x.lesson_id <> p_lesson)
       and not exists (select 1 from card_reviews rv where rv.card_id = cl.card_id)
       and not exists (select 1 from card_review_log g where g.card_id = cl.card_id)
       and not exists (select 1 from questions qq where qq.card_id = cl.card_id)
       and not exists (select 1 from card_strands cs where cs.card_id = cl.card_id));

  r := remove_lesson(p_lesson, p_confirm);

  if p_confirm and coalesce((r->>'ok')::boolean, false) and r->>'mode' = 'delete'
     and cardinality(v_cards) > 0 then
    delete from cards c
     where c.id = any(v_cards)
       and not exists (select 1 from card_lessons x where x.card_id = c.id)
       and not exists (select 1 from card_reviews rv where rv.card_id = c.id)
       and not exists (select 1 from card_review_log g where g.card_id = c.id)
       and not exists (select 1 from questions qq where qq.card_id = c.id)
       and not exists (select 1 from card_strands cs where cs.card_id = c.id);
    get diagnostics n_cards = row_count;
  end if;

  return r || jsonb_build_object('cards_own', cardinality(v_cards), 'cards_deleted', n_cards);
end $function$;


-- ══════════════════════════════════════════════════════════
-- ⑬ المنح — الواجهةُ تنادي ثمانياً، والداخليّةُ الثلاث لا تُنادى إلا من جوفها
-- ══════════════════════════════════════════════════════════
revoke execute on function public.library_lesson_subject(bigint) from public, anon, authenticated;
revoke execute on function public.library_book_print(bigint)     from public, anon, authenticated;
revoke execute on function public.library_text_keep()            from public, anon, authenticated;

revoke execute on function public.library_desk(bigint)                         from public, anon;
revoke execute on function public.library_desk_book(bigint)                    from public, anon;
revoke execute on function public.library_review_set(bigint, text, text, text) from public, anon;
revoke execute on function public.library_save_text(bigint, text)             from public, anon;
revoke execute on function public.library_text_version(bigint)                 from public, anon;
revoke execute on function public.library_rename_book(bigint, text)            from public, anon;
revoke execute on function public.library_publish_approved(bigint)             from public, anon;
revoke execute on function public.library_remove_book(bigint, boolean)         from public, anon;

grant execute on function public.library_desk(bigint)                         to authenticated;
grant execute on function public.library_desk_book(bigint)                    to authenticated;
grant execute on function public.library_review_set(bigint, text, text, text) to authenticated;
grant execute on function public.library_save_text(bigint, text)             to authenticated;
grant execute on function public.library_text_version(bigint)                 to authenticated;
grant execute on function public.library_rename_book(bigint, text)            to authenticated;
grant execute on function public.library_publish_approved(bigint)             to authenticated;
grant execute on function public.library_remove_book(bigint, boolean)         to authenticated;


insert into public.sql_log (n, title, applied_at)
values ('433', 'منضدةُ مراجعة المكتبة — الاعتمادُ وبصمتُه، وسجلُّ نصّ الكتاب، والتعديلُ والحذفُ من شاشةٍ واحدة', now())
on conflict (n) do update set applied_at = now();
