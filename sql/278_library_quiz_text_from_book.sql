-- ══════════════════════════════════════════════════════════
-- 278 · مكتبة بيان: نصُّ الاختبار هو نصُّ الكتاب نفسه — نسخةٌ واحدة لا اثنتان (٢٨ نوفمبر ٢٠٢٦)
--
-- لماذا:
--   ① **طلبُ المالك (٢٨ نوفمبر):** «في اختبارات المكتبة فقط أن يكون المرجع حصراً هو الكتاب بدون نسخة أخرى» — لهدفين:
--      ألّا يفترق النصّان، وأن تُوفَّر مساحةُ القاعدة مع زيادة الكتب. وقد افترقا فعلاً: في 152 كتاباً حمل نصُّ الكتاب
--      تعديلاتِ مراجعة C3 (التطوّر، الغناء، أسماء الآلهة…) وبقي مقطعُ الاختبار على صيغته القديمة.
--   ② **ما لا يتغيّر:** لكلّ كتابٍ في المكتبة اختبارٌ واحد ومقطعٌ واحد (قيس: 837 من 837، ولا اختبارَ مشترك). يبقى صفُّ المقطع
--      لأنّ الأسئلة تُربط به (`passage_id`) وتقرؤه الدوالّ بهيئته، ويُفرَّغ نصُّه وحده. فلا تتغيّر شاشةُ الاختبار ولا المحرّر:
--      كلاهما يأخذ النصّ من الدوالّ.
--   ③ **منشأة:** `library_book_text(quiz)` — نصُّ الكتاب كما يعرضه القارئ: أجزاؤه (`items.kind = 'text'`) بترتيبها، بينها سطرٌ
--      فارغ. وهو الجمعُ نفسه الذي طابق المقطعَ حرفاً بحرف في 685 كتاباً. **بلا `grant` عمداً، ومسحوبٌ من العموم:** تُستدعى
--      من داخل دوالّ `security definer` فقط، ولو فُتحت لقرأ أيُّ مستخدمٍ كتاباً لم يُنشر برقم اختباره.
--   ④ **معدَّلة في موضع القراءة وحده** (بنمط `163`: يُقرأ الحيّ، ويُعدّ النمط، ويُستبدل؛ وعددٌ مخالف ⇐ لا يُكتب شيء):
--      `get_quiz` (1) · `quiz_for_edit` (1) · `practice_snapshot_quiz` (1) · `library_trim_question` (1) · `save_question` (2) ·
--      `quiz_readiness` (8). كلُّ قراءةٍ لنصّ المقطع تصير `coalesce(النصّ, library_book_text(الاختبار))`: المقطعُ الفارغ يأخذ
--      نصَّ كتابه، وما سواه (اختباراتُ المواد الأخرى، والكتبُ التي لم تُطابَق بعد) كما كان.
--   ⑤ **حارسان منشآن:**
--      `library_passage_guard` على `passages` — نصٌّ يُكتب في مقطعِ اختبارٍ من المكتبة ويساوي نصَّ كتابه يُفرَّغ ولا يُخزَّن؛
--        ونصٌّ يخالفه في مقطعٍ فُرِّغ من قبل يُرفض برسالة: يُحرَّر في الكتاب. فلا تعود النسخةُ الثانية بصمت، ولا يضيع تحريرٌ بصمت.
--      `library_items_sync` على `items` — إذا أُضيف نصُّ كتابٍ أو تغيّر أو رُبط به اختبار، يُعرض مقطعُه على الحارس الأوّل،
--        فيُفرَّغ إن طابق. بهذا تُفرَّغ مقاطعُ الكتب التي تُستورد لاحقاً، أيّاً كان ترتيبُ إنشاء صفوفها.
--   ⑥ **المرحلة الأولى فقط:** تُفرَّغ مقاطعُ الكتب الـ685 التي يطابق مقطعُها نصَّ كتابها. والـ152 المختلفة تبقى كما هي:
--      120 منها فيها أسئلةُ ضغطٍ وحكمٍ مبنيّةٌ على أرقام جمل المقطع القديم، فتُطابَق حين تُحوَّل أسئلةُ مستواها؛ والـ32 الباقية
--      بعد فحص ما تقتبسه أسئلتُها من جملٍ لم تعد في الكتاب. والحارسُ لا يمسّها ما بقي نصُّها مخالفاً.
--   ⑦ **حارسٌ في آخر المعاملة:** ما يقرؤه الطالبُ من كلّ مقطعٍ في المكتبة بعد الملفّ هو ما كان يقرؤه قبله، حرفاً بحرف
--      (بصمةٌ واحدة قبلُ وبعدُ لكلّ المقاطع الـ837) — وإلّا لا يُكتب شيء.
--   ⑧ **قابلٌ لإعادة التشغيل:** الدالّةُ المعدَّلة من قبل تُعرف بـ`library_book_text(` فيها فتُترك، والمقطعُ المفرَّغ لا يُفرَّغ ثانية.
-- ══════════════════════════════════════════════════════════

-- ═══════════ منشأة ① نصُّ الكتاب ═══════════
create or replace function public.library_book_text(p_quiz bigint)
returns text
language sql
stable
set search_path = public
as $fn$
  select string_agg(t.body, E'\n\n' order by t.position, t.id)
    from items qi
    join lessons l on l.id = qi.lesson_id and l.subject_id = 7
    join items t on t.lesson_id = qi.lesson_id and t.kind = 'text' and t.body is not null
   where qi.quiz_id = p_quiz
$fn$;
revoke execute on function public.library_book_text(bigint) from public, anon, authenticated;

-- حارسُ البصمة: ما يُقرأ من كلّ مقطعٍ في المكتبة قبل التعديل
select set_config('lib278.before',
  (select md5(string_agg(p.id || ':' || coalesce(p.body, public.library_book_text(p.quiz_id), ''), '|' order by p.id))
     from passages p
    where exists (select 1 from items i join lessons l on l.id = i.lesson_id where i.quiz_id = p.quiz_id and l.subject_id = 7)),
  true);

-- ═══════════ معدَّلة ② ست دوالّ تقرأ نصَّ المقطع ═══════════
do $$
declare r record; v text; n int;
begin
  for r in select * from (values
      ('public.get_quiz(bigint)',
         $p$'body', pg\.body,$p$, $r$'body', coalesce(pg.body, library_book_text(pg.quiz_id)),$r$, 1),
      ('public.quiz_for_edit(bigint)',
         $p$'body', pg\.body,$p$, $r$'body', coalesce(pg.body, library_book_text(pg.quiz_id)),$r$, 1),
      ('public.practice_snapshot_quiz(bigint)',
         $p$'body', g\.body,$p$,  $r$'body', coalesce(g.body, library_book_text(g.quiz_id)),$r$, 1),
      ('public.library_trim_question(bigint)',
         $p$pg\.body as pbody$p$, $r$coalesce(pg.body, library_book_text(pg.quiz_id)) as pbody$r$, 1),
      ('public.save_question(bigint,bigint,text,text,integer,jsonb,text,text,bigint,bigint,integer,text,text,text,text,text,text,jsonb,jsonb,jsonb)',
         $p$select pg\.body into v_pbody$p$, $r$select coalesce(pg.body, library_book_text(pg.quiz_id)) into v_pbody$r$, 2),
      ('public.quiz_readiness(bigint)',
         $p$\mpg\.body\M$p$, $r$coalesce(pg.body, library_book_text(pg.quiz_id))$r$, 8)
    ) t(sig, pat, rep, expect)
  loop
    v := pg_get_functiondef(r.sig::regprocedure);              -- الحيّة لا اللقطة
    if v ~ 'library_book_text\(' then
      raise notice '% عُدّلت من قبل', r.sig; continue;
    end if;
    n := (select count(*) from regexp_matches(v, r.pat, 'g'));
    if n <> r.expect then
      raise exception '%: وُجد النمط % مرّة لا % — لا يُستبدل على الظنّ', r.sig, n, r.expect;
    end if;
    execute regexp_replace(v, r.pat, r.rep, 'g');
    if (select count(*) from regexp_matches(pg_get_functiondef(r.sig::regprocedure), 'library_book_text\(', 'g')) <> r.expect then
      raise exception '%: لم يُستبدل النمطُ % مرّة', r.sig, r.expect;
    end if;
  end loop;
end $$;

-- ═══════════ منشأة ③ الحارسان ═══════════
create or replace function public.library_passage_guard()
returns trigger
language plpgsql
security definer
set search_path = public
as $fn$
declare v_book text;
begin
  if new.body is null then return new; end if;
  if not exists (select 1 from items i join lessons l on l.id = i.lesson_id
                  where i.quiz_id = new.quiz_id and l.subject_id = 7) then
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
end $fn$;
revoke execute on function public.library_passage_guard() from public, anon, authenticated;

drop trigger if exists library_passage_guard on public.passages;
create trigger library_passage_guard
  before insert or update of body on public.passages
  for each row execute function public.library_passage_guard();

create or replace function public.library_items_sync()
returns trigger
language plpgsql
security definer
set search_path = public
as $fn$
begin
  if not exists (select 1 from lessons l where l.id = new.lesson_id and l.subject_id = 7) then
    return null;
  end if;
  -- يُعرض المقطعُ على الحارس: يُفرَّغ إن طابق نصَّ الكتاب، ويبقى إن خالفه
  update passages p set body = p.body
   where p.body is not null
     and p.quiz_id in (select i.quiz_id from items i where i.lesson_id = new.lesson_id and i.quiz_id is not null);
  return null;
end $fn$;
revoke execute on function public.library_items_sync() from public, anon, authenticated;

drop trigger if exists library_items_sync on public.items;
create trigger library_items_sync
  after insert or update of body, quiz_id, lesson_id on public.items
  for each row execute function public.library_items_sync();

-- ═══════════ ④ المرحلة الأولى: تفريغُ المقاطع المطابقة ═══════════
do $$
declare v_eq int; v_done int; v_after text;
begin
  select count(*) into v_eq from passages p
   where p.body is not null
     and exists (select 1 from items i join lessons l on l.id = i.lesson_id where i.quiz_id = p.quiz_id and l.subject_id = 7)
     and btrim(p.body) = btrim(library_book_text(p.quiz_id));

  update passages p set body = null
   where p.body is not null
     and exists (select 1 from items i join lessons l on l.id = i.lesson_id where i.quiz_id = p.quiz_id and l.subject_id = 7)
     and btrim(p.body) = btrim(library_book_text(p.quiz_id));
  get diagnostics v_done = row_count;

  if v_done <> v_eq then
    raise exception 'فُرِّغ % مقطعاً لا % — لا يُكتب شيء', v_done, v_eq;
  end if;
  if v_eq not in (0, 685) then                    -- 685 قيس قبل الكتابة؛ و0 عند إعادة التشغيل
    raise exception 'المقاطعُ المطابقة % لا 685 كما قيس — لا يُكتب شيء', v_eq;
  end if;

  select md5(string_agg(p.id || ':' || coalesce(p.body, library_book_text(p.quiz_id), ''), '|' order by p.id)) into v_after
    from passages p
   where exists (select 1 from items i join lessons l on l.id = i.lesson_id where i.quiz_id = p.quiz_id and l.subject_id = 7);
  if v_after is distinct from current_setting('lib278.before', true) then
    raise exception 'ما يُقرأ من مقاطع المكتبة تغيّر بعد التفريغ — لا يُكتب شيء';
  end if;

  perform set_config('lib278.done', v_done || ' passages emptied', true);
end $$;

insert into public.sql_log (n, title, applied_at)
values ('278', 'مكتبة بيان: نصُّ الاختبار هو نصُّ الكتاب نفسه — نسخةٌ واحدة لا اثنتان', now())
on conflict (n) do update set applied_at = now();
