-- ══════════════════════════════════════════════════════════════════════
--  ٣٨٥ · attempt_review — نتيجةُ المحاولة دالّةٌ مستقلّة، و submit_attempt تناديها — والردُّ كما كان
-- ══════════════════════════════════════════════════════════════════════
--
--  الخطوةُ الأولى من «تسليمٌ لا يضيع» (تصميمٌ أقرّه المالك · ٢٩ نوفمبر ٢٠٢٦ — وهو في STATE). وقِيس قبله أنّ التسليم
--  خفيف (٩–١٦ م.ث)، فالخطرُ ليس الحِمل بل العطل: `finish()` ترسل مرّةً بلا إعادة، والإجاباتُ لا تُحفظ، والتسليمُ
--  بلا مفتاحٍ يمنع التكرار.
--
--  🔴 **وما يعالجه هذا الملفّ من ذلك:** نتيجةُ المحاولة — درجتُها وتشخيصُها سؤالاً سؤالاً — **لا توجد إلا في ردّ
--     `submit_attempt`**. فمحاولةٌ سُجّلت وانقطع ردُّها لا يرى صاحبُها تشخيصَها أبداً، ولا دالّةَ تعيده. وإعادةُ
--     الإرسال الآمنة (الخطوةُ الثانية) تحتاج أن تردّ على التسليم المكرَّر بنتيجة الأوّل.
--
--  🔑 **فالتغيير:** ذيلُ `submit_attempt` الذي يبني الردَّ يُنقل **بحرفه** إلى `attempt_review(محاولة)`، وتناديها
--     `submit_attempt` في موضعه. الردُّ هو هو — وبه قُورنت الدالّتان في الجافّة ردّاً بردّ.
--     📌 والأسماءُ في `attempt_review` أسماءُ `submit_attempt` عمداً — ومنها `p_quiz` وهو هناك وسيطٌ وهنا متغيّر —
--        ليبقى المتنُ المنقول كما كان ويُبرهَن ذلك بالمقارنة لا بالقول (الحارسُ ③).
--
--  🔑 **وقراراتٌ لا تُقرأ من الشيفرة:**
--     ① **لصاحب المحاولة وحده.** تقرأ `auth.uid()` وتردّ غيرَه — ولو ناداها معلّم. عرضُ المحاولة للمعلّم له مسلكُه.
--     ② **داخليّةٌ الآن: بلا منحٍ لـ`authenticated`.** تناديها `submit_attempt` (وغداً غلافُ التسليم) بهويّة المالك.
--        وفتحُها للطالب «ليرى نتيجةَ محاولةٍ سابقة» قرارٌ يُعرض يومَ يُطلب — و`reveal = 'never'` محفوظٌ فيها أصلاً.
--     ③ **`stable` وتراها `submit_attempt` بما كتبته للتوّ** (الإجابات والدرجة): جملةُ `return` في دالّةٍ متقلّبة
--        تأخذ لقطةً جديدة. قِيس في الجافّة لا افتُرض.
--     ④ **`lesson_done` و«يفتح ما بعده» يُحسبان ساعةَ النداء.** فمن أعادها بعد حينٍ رأى حالَ درسه الآن لا يومَ سلّم.
--
--  ⚠️ **والمطابقةُ السلوكيّة لا تُعاد ساعةَ التطبيق:** لا محاولاتٍ في القاعدة تُقارَن، والتسليمُ كتابةٌ لا تُجرَّب على
--     الحيّة. فحرّاسُ الملفّ بنيويّة (البصمات والمنح)، والسلوكُ بُرهن في الجافّة: كلُّ الأنواع التسعة، بهويّة طالبٍ
--     ومعلّم، إجاباتٍ صائبةً وخاطئة، وكلُّ تسليمٍ يُنقض بعد قراءة ردّه فلا تنجرّ حالٌ من اختبارٍ إلى آخر.
-- ══════════════════════════════════════════════════════════════════════


-- ── حارسُ الرقم ───────────────────────────────────────────────────────

do $$
begin
  if exists (select 1 from public.sql_log where n = '385' and title not like 'attempt_review %') then
    raise exception 'الرقم 385 أخذه ملفٌّ آخر — يُعاد ترقيمُ هذا الملفّ قبل تطبيقه';
  end if;
end $$;


-- ── منشأة: attempt_review ─────────────────────────────────────────────

create or replace function public.attempt_review(p_attempt bigint)
 returns jsonb
 language plpgsql
 stable security definer
 set search_path to 'public'
as $function$
declare
  v_attempt bigint; p_quiz bigint; v_score numeric; v_total numeric; v_pct int;
  v_lesson bigint; v_reveal text; v_res jsonb;
begin
  -- لصاحبها وحده (①)
  select a.id, a.quiz_id, a.score, a.total, a.pct
    into v_attempt, p_quiz, v_score, v_total, v_pct
    from attempts a
   where a.id = p_attempt and a.user_id = auth.uid();
  if not found then raise exception 'هذه المحاولة غير متاحة لك'; end if;

  -- كما تشتقّهما submit_attempt: أوّلُ بندٍ للاختبار درسُه، و reveal من الاختبار
  select i.lesson_id into v_lesson
    from items i where i.quiz_id = p_quiz
   order by i.id limit 1;
  select reveal into v_reveal from quizzes where id = p_quiz;

  -- ↓ متنُ submit_attempt بحرفه (385 · الحارسُ ③ يقارنه)
  if v_reveal = 'never' then
    return jsonb_build_object('attempt_id', v_attempt, 'reveal', 'never');
  end if;

  select jsonb_build_object(
    'attempt_id', v_attempt, 'score', v_score, 'total', v_total, 'pct', v_pct,
    'review', coalesce((
      select jsonb_agg(jsonb_build_object(
        'q', q.id, 'kind', q.kind, 'body', q.body,
        'chosen', ans.option_id, 'correct', qk.correct_id,
        /* 114 · وفي «إكمال من قائمة» الترتيب **رقمُ الفراغ** لا موضعُ
           بندٍ في options — فلا options له، والفراغ هو البند. */
        'given',  case when q.kind = 'matching' then (
                         select jsonb_agg(coalesce((
                                  select b->>'t'
                                    from jsonb_array_elements(coalesce(qk.bank,'[]'::jsonb)) b
                                   where b->>'k' = ans.meta -> 'given' ->> o.item_key), '')
                                order by o.position)
                           from options o
                          where o.question_id = q.id and o.item_key is not null)
                       when q.kind = 'cloze' then (
                         select jsonb_agg(coalesce((
                                  select b->>'t'
                                    from jsonb_array_elements(coalesce(qk.bank,'[]'::jsonb)) b
                                   where b->>'k' = ans.meta -> 'given' ->> i::text), '')
                                order by i)
                           from generate_series(1, gap_count(q.body)) i)
                       else ans.meta -> 'given' end,
        'accept', case when q.kind = 'ordering' then (select jsonb_agg(o.id order by o.position) from options o where o.question_id = q.id)   -- 210 · الترتيبُ الصحيح
                       when q.kind = 'judge' then qk.accept when q.kind = 'gap' then qk.accept -> 'slots'
                       when q.kind = 'matching' then (
                         select jsonb_agg(coalesce((
                                  select b->>'t'
                                    from jsonb_array_elements(coalesce(qk.bank,'[]'::jsonb)) b
                                   where b->>'k' = qk.accept -> 'pairs' ->> o.item_key), '—')
                                order by o.position)
                           from options o
                          where o.question_id = q.id and o.item_key is not null)
                       when q.kind = 'cloze' then (
                         select jsonb_agg(coalesce((
                                  select b->>'t'
                                    from jsonb_array_elements(coalesce(qk.bank,'[]'::jsonb)) b
                                   where b->>'k' = qk.accept -> 'pairs' ->> i::text), '—')
                                order by i)
                           from generate_series(1, gap_count(q.body)) i) end,
        'is_correct', ans.is_correct,
        'note', d.student_note,
        'explanation', qk.explanation, 'model', qk.model_answer,
        'essay', case when q.kind in ('gap','matching','cloze','ordering') then null
                      else ans.essay_text end,
        'correct_ids', qk.correct_ids,
        'judgments', case when q.kind = 'msq' then coalesce((
            select jsonb_agg(jsonb_build_object(
                     'o',       o.id,
                     'key',     o.id = any (qk.correct_ids),
                     'picked',  coalesce(ans.meta -> 'picked', '[]'::jsonb)
                                  @> to_jsonb(o.id),
                     'note',    case when coalesce(ans.meta -> 'picked', '[]'::jsonb)
                                              @> to_jsonb(o.id)
                                      and not (o.id = any (qk.correct_ids))
                                     then d2.student_note end)
                   order by o.position)
              from options o
              left join dx_codes d2 on d2.code = qk.dx_map ->> o.id::text
             where o.question_id = q.id), '[]'::jsonb) end,
        'remedial', (select jsonb_build_object('title', it.title, 'kind', it.kind, 'url', it.url)
                     from objectives ob join items it on it.id = ob.remedial_item_id
                     where ob.id = q.objective_id)
      ) order by coalesce((select fs.position from form_slots fs where fs.form_id = p_quiz
                             and fs.bank_id = q.quiz_id and fs.slot_key = q.variant_key), q.position),
                 q.position)
      from answers ans
      join questions q on q.id = ans.question_id
      left join question_keys qk on qk.question_id = q.id
      left join dx_codes d on d.code = ans.dx_code
      where ans.attempt_id = v_attempt), '[]'::jsonb),
    'lesson_done', case when v_lesson is null then false else lesson_done(v_lesson) end,
    'unlocked', coalesce((
      select jsonb_agg(u.title) from lessons u
      where u.requires_id = v_lesson and lesson_done(v_lesson)), '[]'::jsonb)
  ) into v_res;

  return v_res;
end
$function$;

-- داخليّةٌ الآن (②): Supabase يمنح الجديدَ للجميع افتراضاً، فيُسحب صراحةً.
revoke all on function public.attempt_review(bigint) from public, anon, authenticated;
grant execute on function public.attempt_review(bigint) to service_role;


-- ── معدَّلة لا منشأة: submit_attempt ───────────────────────────────────
--
--  تُقرأ الحيّةُ ويُبدَّل ذيلُها بسطر، ولا يُنسَخ متنُها (ستّةَ عشرَ ألف حرف): النسخُ يجمّد بقيّتها على يومه.
--  أربعةُ حرّاس، وكلٌّ يرفع استثناءً فلا يُكتب شيء:
--    ① رُقّعت من قبل ⇒ يُخبر ويمضي — فالملفُّ يُعاد تشغيله.
--    ② الحيّةُ هي ما قُرئ يومَ الكتابة (md5 متنها)، وحدّا الذيل مرّةٌ واحدةٌ لكلٍّ، والذيلُ بـmd5 المقيس (٢٩ نوفمبر).
--    ③ الذيلُ المُزال موجودٌ بألفاظه في `attempt_review` (المسافاتُ تُطوى قبل المقارنة) — فما نُقل هو ما أُزيل.
--    ④ منحُ `submit_attempt` كما كان، و`attempt_review` ليست ممنوحةً لـ`authenticated` ولا `anon`.

do $do$
declare
  sig      constant regprocedure := 'public.submit_attempt(bigint,jsonb,integer,boolean)'::regprocedure;
  rev      constant regprocedure := 'public.attempt_review(bigint)'::regprocedure;
  a_start  constant text := $a$  if v_reveal = 'never' then$a$;
  a_end    constant text := $a$  return v_res;$a$;
  rep      constant text := $a$  return attempt_review(v_attempt);   -- 385 · الردُّ يُبنى في دالّته: تناديها هذه، ويناديها من يعيد نتيجةَ محاولةٍ سُجّلت$a$;
  v        text;
  v_src    text;
  v_acl    text;
  v_block  text;
  p0       int;
  p1       int;
  n        int;
begin
  v := pg_get_functiondef(sig);                                          -- الحيّة لا اللقطة
  select p.prosrc, coalesce(p.proacl::text, '') into v_src, v_acl from pg_proc p where p.oid = sig;

  if position('attempt_review(v_attempt)' in v) > 0 then                 -- ①
    raise notice 'submit_attempt : تنادي attempt_review من قبل — لا يُكتب شيء';
    return;
  end if;

  if md5(v_src) <> 'cc2809c7e1f19283a07aa68ba78f4e1d' then               -- ②
    raise exception 'submit_attempt : الحيّةُ ليست ما قُرئ (md5 %) — لا يُستبدل على الظنّ', md5(v_src);
  end if;
  n := (length(v) - length(replace(v, a_start, ''))) / length(a_start);
  if n <> 1 then raise exception 'submit_attempt : أوّلُ الذيل وُجد % مرّة لا مرّةً واحدة', n; end if;
  n := (length(v) - length(replace(v, a_end, ''))) / length(a_end);
  if n <> 1 then raise exception 'submit_attempt : آخرُ الذيل وُجد % مرّة لا مرّةً واحدة', n; end if;
  p0 := position(a_start in v);
  p1 := position(a_end in v) + length(a_end);
  if p0 >= p1 then raise exception 'submit_attempt : حدّا الذيل في غير ترتيبهما'; end if;
  v_block := substr(v, p0, p1 - p0);
  if md5(v_block) <> 'd0506479ee4aaa76c8352bc25679b507' then
    raise exception 'submit_attempt : الذيلُ ليس ما قُرئ (md5 %) — لا يُستبدل على الظنّ', md5(v_block);
  end if;

  if position(regexp_replace(v_block, '\s+', ' ', 'g')                   -- ③
              in regexp_replace((select p.prosrc from pg_proc p where p.oid = rev), '\s+', ' ', 'g')) = 0 then
    raise exception 'attempt_review : متنُها ليس الذيلَ المُزال من submit_attempt — لا يُكتب شيء';
  end if;

  execute left(v, p0 - 1) || rep || substr(v, p1);

  if coalesce((select p.proacl::text from pg_proc p where p.oid = sig), '') <> v_acl then   -- ④
    raise exception 'submit_attempt : تغيّر المنحُ بعد الترقيع — لا يُكتب شيء';
  end if;
  if has_function_privilege('authenticated', rev, 'execute') or has_function_privilege('anon', rev, 'execute') then
    raise exception 'attempt_review : ممنوحةٌ للمتصفّح وهي داخليّة — لا يُكتب شيء';
  end if;
end $do$;


insert into public.sql_log (n, title, applied_at)
values ('385', 'attempt_review — نتيجةُ المحاولة دالّةٌ مستقلّة، و submit_attempt تناديها — والردُّ كما كان', now())
on conflict (n) do update set applied_at = now();
