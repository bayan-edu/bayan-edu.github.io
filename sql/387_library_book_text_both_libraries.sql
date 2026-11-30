-- ══════════════════════════════════════════════════════════════════════
--  ٣٨٧ · «الكتابُ هو النسخةُ الوحيدة» للمكتبتين لا للسابعة وحدها — نوعُ المادّة لا رقمُها
-- ══════════════════════════════════════════════════════════════════════
--
--  وُجد أثناء تصميم لقطة الرفوف (٣٠ نوفمبر ٢٠٢٦ · spec-library-snapshot.md §٧)، وطلبُ المالك: «اصلح دالة نص الكتاب اولا».
--
--  جعل `278` نصَّ الكتاب نصَّ اختباره: المقطعُ فارغٌ ويُقرأ من الكتاب (`library_book_text`)، والحارسُ يفرّغ مقطعاً يطابق
--  الكتاب ويردّ تحريرَ ما فُرّغ (`library_passage_guard`)، والمُطلِقُ يعرض المقاطعَ على الحارس كلّما تغيّر الكتاب
--  (`library_items_sync`). **والثلاثُ مكتوبٌ فيها `l.subject_id = 7` نصّاً** — كُتبت والمكتبةُ العربيّة (٥٥ · `219`)
--  بلا كتاب، فلم يظهر.
--
--  🔴 **وأثرُه يومَ يصلها أوّلُ كتاب:** مقطعٌ فارغٌ في اختبارٍ عربيّ يُقرأ فارغاً (الطالبُ يرى أسئلةً بلا نصّ، و`quiz_readiness`
--     تعدّه عائقاً) · ومقطعٌ يطابق كتابه لا يُفرَّغ فيبقى نسختين تفترقان مع أوّل تصحيحٍ في الكتاب — **وهو الداءُ الذي جاء `278`
--     يزيله.** والمكتبتان «بالبنية نفسِها» بقرار المالك (`219` · spec-arabic-library.md §٠).
--
--  🔑 **فالشرطُ نوعُ المادّة (`subjects.family = 'reading'`) لا رقمُها** — كحارس حدّ الإنجاز `library_pass_floor` (`225`)
--     بعينه. والثلاثُ معاً لا الأولى وحدها: هي آليّةٌ واحدة، وإصلاحُ القراءة دون الحارس يترك العربيّةَ بنسختين.
--
--  📏 **ولا يتغيّر اليوم شيء:** المكتبةُ العربيّة بلا درسٍ واحد (قِيس · ٣٠ نوفمبر)، والإنجليزيّةُ مكتبةٌ بالشرطين.
--     والحارسُ ③ يبرهن ذلك ساعةَ التطبيق: جوابُ `library_book_text` لكلّ اختبارٍ قبل الاستبدال هو جوابُها بعده.
--
--  📌 **ولا `grant` هنا عمداً:** الثلاثُ للمالك و`service_role` وحدهما (قِيس `proacl`) — تناديها دوالُّ `security definer`
--     ومُطلِقان، لا المتصفّح. و`create or replace` يُبقي المنحَ والمالك، والحارسُ ④ يرفض الملفَّ إن تغيّر منحٌ أو صفة.
-- ══════════════════════════════════════════════════════════════════════


-- ── حارسُ الرقم ───────────────────────────────────────────────────────
do $$
begin
  if exists (select 1 from public.sql_log where n = '387' and title not like '«الكتابُ هو النسخةُ الوحيدة»%') then
    raise exception 'الرقم 387 أخذه ملفٌّ آخر — يُعاد ترقيمُ هذا الملفّ قبل تطبيقه';
  end if;
end $$;


-- ── معدَّلةٌ لا منشأة: library_book_text · library_passage_guard · library_items_sync (278) ──
--
--  لكلّ دالّةٍ حرّاسُها، وكلُّها في جملةٍ واحدة فلا يُكتب شيءٌ إن رفض أحدُها:
--    ① صُحّحت من قبل (فيها شرطُ النوع ولا رقمَ فيها) ⇒ تُترك ويُخبَر — فالملفُّ يُعاد تشغيله.
--    ② الحيّةُ هي ما قُرئ يومَ الكتابة: md5 المتن مقيسٌ على القاعدة الحيّة (٣٠ نوفمبر).
--    ③ `library_book_text` وحدها تُنادى: جوابُها لكلّ اختبارٍ قبل الاستبدال وبعده واحد.
--       والحارسُ والمُطلِقُ لا يُناديان، فجافّةُ الملفّ تجرّبهما بكتابٍ مصنوعٍ في كلّ مكتبةٍ وفي مادّةٍ غيرهما.
--    ④ المنحُ واللغةُ والتقلّبُ و`security definer` و`search_path` بعد الاستبدال هي ما كانت قبله.
--    ⑤ ولا يبقى في الثلاث `subject_id = 7`.

do $do$
declare
  q_answers constant text := $q$
    select md5(string_agg(q.id || '=' || coalesce(public.library_book_text(q.id), '∅'), '|' order by q.id))
      from public.quizzes q $q$;
  q_attrs constant text := $q$
    select string_agg(p.proname || ':' || l.lanname || ':' || p.provolatile::text || ':' || p.prosecdef::text || ':'
                      || coalesce(p.proconfig::text, '') || ':' || coalesce(p.proacl::text, ''), '|' order by p.proname)
      from pg_proc p join pg_language l on l.oid = p.prolang
     where p.oid in ('public.library_book_text(bigint)'::regprocedure,
                     'public.library_passage_guard()'::regprocedure,
                     'public.library_items_sync()'::regprocedure) $q$;
  v_src    text;
  v_before text;
  v_after  text;
  v_attrs  text;
  v_done   int := 0;
begin
  execute q_attrs   into v_attrs;
  execute q_answers into v_before;

  -- ── library_book_text ──
  select prosrc into v_src from pg_proc where oid = 'public.library_book_text(bigint)'::regprocedure;
  if v_src like '%s.family = ''reading''%' and v_src not like '%subject_id = 7%' then                       -- ①
    raise notice 'library_book_text : صُحّحت من قبل — لا يُكتب شيء';
  elsif md5(v_src) <> '02bfe45c605decbc896c4ed1d1e1c690' then                                                -- ②
    raise exception 'library_book_text : الحيّةُ ليست ما قُرئ (md5 %) — لا يُستبدل على الظنّ', md5(v_src);
  else
    execute $ddl$
create or replace function public.library_book_text(p_quiz bigint)
 returns text
 language sql
 stable
 set search_path to 'public'
as $function$
  -- 387 · المكتبتان لا السابعةُ وحدها: نوعُ المادّة كحارس library_pass_floor (225)
  select string_agg(t.body, E'\n\n' order by t.position, t.id)
    from items qi
    join lessons  l on l.id = qi.lesson_id
    join subjects s on s.id = l.subject_id and s.family = 'reading'
    join items t on t.lesson_id = qi.lesson_id and t.kind = 'text' and t.body is not null
   where qi.quiz_id = p_quiz
$function$
$ddl$;
    v_done := v_done + 1;
  end if;

  -- ── library_passage_guard ──
  select prosrc into v_src from pg_proc where oid = 'public.library_passage_guard()'::regprocedure;
  if v_src like '%s.family = ''reading''%' and v_src not like '%subject_id = 7%' then                       -- ①
    raise notice 'library_passage_guard : صُحّحت من قبل — لا يُكتب شيء';
  elsif md5(v_src) <> 'bd059c0d1b1825013faa20b1afb4e6d3' then                                                -- ②
    raise exception 'library_passage_guard : الحيّةُ ليست ما قُرئ (md5 %) — لا يُستبدل على الظنّ', md5(v_src);
  else
    execute $ddl$
create or replace function public.library_passage_guard()
 returns trigger
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare v_book text;
begin
  if new.body is null then return new; end if;
  -- 387 · المكتبتان لا السابعةُ وحدها: نوعُ المادّة كحارس library_pass_floor (225)
  if not exists (select 1 from items i
                   join lessons  l on l.id = i.lesson_id
                   join subjects s on s.id = l.subject_id
                  where i.quiz_id = new.quiz_id and s.family = 'reading') then
    return new;                                   -- ليس من المكتبة، أو لم يُربط بكتابه بعد
  end if;
  v_book := library_book_text(new.quiz_id);
  if v_book is not null and btrim(new.body) = btrim(v_book) then
    new.body := null;                             -- الكتابُ هو النسخةُ الوحيدة
  elsif tg_op = 'UPDATE' and old.body is null then
    raise exception 'نصُّ اختبار المكتبة هو نصُّ الكتاب نفسه — يُحرَّر في الكتاب لا في الاختبار'
      using errcode = 'check_violation';
  end if;
  return new;
end $function$
$ddl$;
    v_done := v_done + 1;
  end if;

  -- ── library_items_sync ──
  select prosrc into v_src from pg_proc where oid = 'public.library_items_sync()'::regprocedure;
  if v_src like '%s.family = ''reading''%' and v_src not like '%subject_id = 7%' then                       -- ①
    raise notice 'library_items_sync : صُحّحت من قبل — لا يُكتب شيء';
  elsif md5(v_src) <> '38370c18f02571fd506049e7cc159b1a' then                                                -- ②
    raise exception 'library_items_sync : الحيّةُ ليست ما قُرئ (md5 %) — لا يُستبدل على الظنّ', md5(v_src);
  else
    execute $ddl$
create or replace function public.library_items_sync()
 returns trigger
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
begin
  -- 387 · المكتبتان لا السابعةُ وحدها: نوعُ المادّة كحارس library_pass_floor (225)
  if not exists (select 1 from lessons l join subjects s on s.id = l.subject_id
                  where l.id = new.lesson_id and s.family = 'reading') then
    return null;
  end if;
  -- يُعرض المقطعُ على الحارس: يُفرَّغ إن طابق نصَّ الكتاب، ويبقى إن خالفه
  update passages p set body = p.body
   where p.body is not null
     and p.quiz_id in (select i.quiz_id from items i where i.lesson_id = new.lesson_id and i.quiz_id is not null);
  return null;
end $function$
$ddl$;
    v_done := v_done + 1;
  end if;

  if v_done = 0 then return; end if;

  execute q_answers into v_after;
  if v_after is distinct from v_before then                                                                 -- ③
    raise exception 'library_book_text : تغيّر جوابٌ بعد الاستبدال (قبل % · بعد %) — لا يُكتب شيء', v_before, v_after;
  end if;

  execute q_attrs into v_after;
  if v_after is distinct from v_attrs then                                                                  -- ④
    raise exception 'تغيّر منحٌ أو صفةٌ بعد الاستبدال (قبل % · بعد %) — لا يُكتب شيء', v_attrs, v_after;
  end if;

  if exists (select 1 from pg_proc                                                                          -- ⑤
              where oid in ('public.library_book_text(bigint)'::regprocedure,
                            'public.library_passage_guard()'::regprocedure,
                            'public.library_items_sync()'::regprocedure)
                and prosrc like '%subject_id = 7%') then
    raise exception 'بقي «subject_id = 7» في إحدى الثلاث — لا يُكتب شيء';
  end if;
end $do$;


insert into public.sql_log (n, title, applied_at)
values ('387', '«الكتابُ هو النسخةُ الوحيدة» للمكتبتين لا للسابعة وحدها — نوعُ المادّة لا رقمُها', now())
on conflict (n) do update set applied_at = now();
