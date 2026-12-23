-- ══════════════════════════════════════════════════════════
-- 459 · إبطالُ سؤالٍ أُجيب عنه: يُحذف بإجاباته، وتُعاد النسبةُ على الباقي، وتُحفظ السابقةُ في المحاولة (٢٣ ديسمبر ٢٠٢٦)
--
-- لماذا:
--   سؤالٌ ظهر خطؤه بعد أن أجاب عنه الطلاب، ولا يُراد له بديل. ولا طريقَ إليه اليوم: `retire_question` تُولد له وريثاً
--   دائماً، و`delete_question` ترفض المُجابَ عنه.
--   وقرارُ المالك (٢٢ ديسمبر · `STATE.md` ٠·د): يُحذف السؤالُ بإجاباته، وتُعاد نسبةُ الطالب على الأسئلة الباقية صعدت أو
--   نزلت، وتُحفظ نسبتُه السابقة في محاولته.
--
--   🔎 قِيس على الحيّة قبل أيّ سطر (٢٣ ديسمبر):
--     • المحاولاتُ الثماني عشرةَ كلُّها: `score` مجموعُ `meta.pts`، و`total` مجموعُ نقاط أسئلتها المحسوبة، و`pct` منهما.
--       ⇒ الطرحُ يعطي ما كانت `submit_attempt` ستحسبه لو لم يكن السؤالُ في الاختبار.
--     • و`meta.pts` لا تُكتب إلّا للموضوعيّ (212) ⇒ المقاليُّ والشفهيُّ خارج النسبة أصلاً: تُحذف إجاباتُهما ولا تتغيّر.
--     • وكلُّ ما يقرأ النجاح (`lesson_done_at` · `library_state` · `best_pct`) يقرأ `pct` ساعةَ السؤال ⇒ لا شيءَ يُحدَّث بعدها.
--
--   🔑 **معاينةٌ ثمّ تنفيذ، في دالّةٍ واحدة:** `void_question(p_id)` تعرض الأثر ولا تكتب شيئاً، و`p_apply := true` تنفّذه بعدد
--      الإجابات الذي عُرض (`p_expect`). فإن أجاب طالبٌ بينهما رُفض — فلا يُحذف ما لم يره صاحبُ القرار.
--   🔑 **وما لا يصحّ حسابُه بعده يُرفض:** آخرُ سؤالٍ حيٍّ في الاختبار · ومحاولةٌ لا يبقى فيها سؤالٌ محسوب (نسبتُها تصير صفراً
--      فتبدو رسوباً) · ومحاولةٌ لا تساوي درجتُها مجموعَ أسئلتها (فلا يُطرح من رقمٍ مجهول).
--   🔑 **ويُبطَل المتقاعدُ كالحيّ:** إجاباتُه ما زالت في نسب أصحابها. والمعاينةُ تذكر أسلافَ السؤال المُجابَ عنهم ولا تمسّهم.
--   🔒 **والاسمُ لمن يعلّم صاحبَه** (`teaches`): قيّمُ المادّة يُبطل، ولا يرى من أسماء الطلاب إلّا طلابَه.
--
--   ⛔ **ولا يشمل أسئلةَ البنوك ولا أدواتِ تحديد المستوى:** النموذجُ يسحب من خانة البنك (`questions_slot_guard` يمنع خلوَّها)،
--      والأداةُ قضت بمستوى الطالب ساعةَ التسليم فلا يغيّره حسابٌ بعدها. خطوةٌ لاحقة.
--   ⚠️ **ومن نزلت نسبتُه تحت درجة النجاح يُقفل ما بعد درسه** — والمعاينةُ تذكره ودرسَه وما يُقفل. والنجمةُ لا تُسحب.
--
--   **منشأة:** العمود `attempts.regrades` · الدالّة `void_question`. **ولا معدَّلة.**
-- ══════════════════════════════════════════════════════════


-- ═══════════ ① الصيغةُ التي يُعاد بها الحساب ═══════════
-- `void_question` تعيد حسابَ `submit_attempt` بصيغتها ونقاطها. فإن تغيّرت هناك لم يُكتب هذا الملفُّ على الظنّ.

do $$
declare v text := pg_get_functiondef('public.submit_attempt(bigint,jsonb,integer,boolean)'::regprocedure);
begin
  if position('round(v_score / v_total * 100)::int' in v) = 0
     or position('jsonb_build_object(''pts'',' in v) = 0 then
    raise exception 'submit_attempt لا تحسب كما قِيس — لم يُغيَّر شيء';
  end if;
end $$;


-- ═══════════ ② ما كانت عليه المحاولة ═══════════

alter table public.attempts add column if not exists regrades jsonb not null default '[]'::jsonb;
comment on column public.attempts.regrades is
  '459 · درجةُ المحاولة قبل كلّ إبطال، والأقدمُ أوّلاً: {q السؤالُ المحذوف · at · score · total · pct}. تكتبه void_question.';


-- ═══════════ ③ الإبطال ═══════════

create or replace function public.void_question(
  p_id     bigint,
  p_apply  boolean default false,
  p_expect integer default null)
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  v_quiz bigint; v_kind text; v_points numeric; v_prev bigint; v_retired timestamptz; v_role text; v_tool text;
  v_counted boolean;                                     -- أداخلٌ في النسبة؟
  v_n int; v_users int; v_right int; v_part int; v_left int;
  v_up int; v_down int; v_same int; v_rose int;
  v_fx jsonb; v_bad jsonb; v_older jsonb; v_fell jsonb; v_graded jsonb; v_out jsonb;
  v_picks jsonb := '[]'::jsonb;
begin
  -- في التنفيذ يُقفل السؤالُ أوّلاً: إجابةٌ تصل الآن تنتظر، فلا يتغيّر العددُ بين عدِّه وحذفه
  if p_apply then
    perform 1 from questions where id = p_id for update;
  end if;

  select q.quiz_id, q.kind, coalesce(q.points, 1), q.supersedes_id, q.retired_at, z.role, z.tool
    into v_quiz, v_kind, v_points, v_prev, v_retired, v_role, v_tool
    from questions q join quizzes z on z.id = q.quiz_id
   where q.id = p_id;
  if v_quiz is null then
    return jsonb_build_object('ok', false, 'error', 'السؤال غير موجود');
  end if;
  if not can_edit_quiz(v_quiz) then
    return jsonb_build_object('ok', false, 'error', 'لا تملك تحرير هذا الاختبار');
  end if;
  if v_role is distinct from 'quiz' or v_tool is not null then
    return jsonb_build_object('ok', false, 'error', 'الإبطال لا يشمل بعد أسئلة البنوك ولا اختبارات تحديد المستوى');
  end if;
  v_counted := v_kind not in ('essay', 'speaking');

  -- أسلافُه المُجابُ عنهم: إجاباتُهم في نسب أصحابها وقد يحملون الخطأ نفسَه — يُذكرون ولا يُمسّون
  with recursive up as (
    select q.id, q.supersedes_id, q.body, 1 as d from questions q where q.id = v_prev
    union all
    select q.id, q.supersedes_id, q.body, up.d + 1
      from up join questions q on q.id = up.supersedes_id where up.d < 50)
  select coalesce(jsonb_agg(jsonb_build_object('id', up.id, 'body', up.body, 'answers', c.n) order by up.d), '[]'::jsonb)
    into v_older
    from up cross join lateral (select count(*) as n from answers x where x.question_id = up.id) c
   where c.n > 0;

  select count(*), count(distinct t.user_id),
         count(*) filter (where x.is_correct),
         count(*) filter (where x.is_correct is not true and (x.meta->>'pts')::numeric > 0)
    into v_n, v_users, v_right, v_part
    from answers x join attempts t on t.id = x.attempt_id
   where x.question_id = p_id;
  if v_n = 0 then
    return jsonb_build_object('ok', false, 'error', 'لم يُجب عن هذا السؤال أحد، فالحذف العادي يكفي', 'older', v_older);
  end if;

  if p_apply then
    if p_expect is distinct from v_n then
      return jsonb_build_object('ok', false, 'stale', true, 'answers', v_n,
        'error', 'تغيّر عدد الإجابات بعد المعاينة، فتلزم معاينة جديدة');
    end if;
    -- والمحاولاتُ بترتيبها: إبطالان معاً على محاولةٍ واحدة يتعاقبان ولا يتشابكان
    perform 1 from attempts t
      where t.id in (select x.attempt_id from answers x where x.question_id = p_id)
      order by t.id for update;
  end if;

  select count(*) into v_left from questions
   where quiz_id = v_quiz and retired_at is null and id <> p_id;
  if v_retired is null and v_left = 0 then
    return jsonb_build_object('ok', false, 'error', 'هذا آخر سؤال في الاختبار، فلا يُبطل قبل إضافة غيره');
  end if;

  -- الأثرُ على كلّ محاولة: `pts` ما ناله فيها، و`cut` ما يُطرح من مجموعها (صفرٌ للمقاليّ والشفهيّ)
  select jsonb_agg(to_jsonb(f)) into v_fx
    from (select t.id, t.user_id, t.quiz_id, t.score, t.total, t.pct, t.essay_score, h.cut,
                 t.score - h.pts as score2, t.total - h.cut as total2,
                 case when t.total - h.cut > 0
                      then round((t.score - h.pts) / (t.total - h.cut) * 100)::int else 0 end as pct2
            from attempts t
            join (select x.attempt_id,
                         coalesce(sum((x.meta->>'pts')::numeric), 0)      as pts,
                         v_points * count(*) filter (where x.meta ? 'pts') as cut
                    from answers x where x.question_id = p_id group by x.attempt_id) h on h.attempt_id = t.id) f;

  if v_counted then
    select jsonb_agg(f.id order by f.id) into v_bad
      from jsonb_to_recordset(v_fx) as f(id bigint, score numeric, total numeric)
      cross join lateral (
        select coalesce(sum((x.meta->>'pts')::numeric), 0) as s, coalesce(sum(coalesce(q.points, 1)), 0) as m
          from answers x join questions q on q.id = x.question_id
         where x.attempt_id = f.id and x.meta ? 'pts') c
     where c.s <> f.score or c.m <> f.total;
    if v_bad is not null then
      return jsonb_build_object('ok', false, 'attempts', v_bad,
        'error', 'درجة بعض المحاولات لا تساوي مجموع أسئلتها، فتلزم مراجعتها قبل الإبطال');
    end if;

    select jsonb_agg(f.id order by f.id) into v_bad
      from jsonb_to_recordset(v_fx) as f(id bigint, cut numeric, total2 numeric)
     where f.cut > 0 and f.total2 <= 0;
    if v_bad is not null then
      return jsonb_build_object('ok', false, 'attempts', v_bad,
        'error', 'بعض المحاولات ليس فيها سؤال محسوب غيره، فإبطاله يجعل نسبتها صفراً');
    end if;
  end if;

  select count(*) filter (where f.pct2 > f.pct), count(*) filter (where f.pct2 < f.pct), count(*) filter (where f.pct2 = f.pct)
    into v_up, v_down, v_same
    from jsonb_to_recordset(v_fx) as f(pct int, pct2 int);

  -- من عبر درجةَ النجاح نزولاً أو صعوداً: بأفضل محاولاته كلِّها على الاختبار كما تقرؤه `lesson_done_at`،
  -- وما يُقفل بعده إن كان درسُه مكتملاً
  select coalesce(jsonb_agg(to_jsonb(w) - 'down' order by w.lesson, w.name) filter (where w.down), '[]'::jsonb),
         count(*) filter (where not w.down)
    into v_fell, v_rose
    from (select b.best1 < l.pass_mark as down,
                 case when teaches(b.user_id) then p.full_name end as name,
                 l.title as lesson, l.pass_mark as mark, b.best0 as "from", b.best1 as "to",
                 case when lesson_done(l.id, b.user_id) then (
                   select jsonb_agg(n.title order by n.position, n.id) from lessons n
                    where n.requires_id = l.id and n.published and n.archived_at is null) end as closes
            from (select t.user_id, t.quiz_id, max(t.pct) as best0, max(coalesce(f.pct2, t.pct)) as best1
                    from attempts t
                    left join jsonb_to_recordset(v_fx) as f(id bigint, pct2 int) on f.id = t.id
                   where (t.user_id, t.quiz_id) in (select g.user_id, g.quiz_id
                                                      from jsonb_to_recordset(v_fx) as g(user_id uuid, quiz_id bigint))
                   group by t.user_id, t.quiz_id) b
            join lateral (select distinct i.lesson_id from items i where i.quiz_id = b.quiz_id and i.is_graded) i on true
            join lessons  l on l.id = i.lesson_id
            join profiles p on p.id = b.user_id
           where (b.best0 >= l.pass_mark) <> (b.best1 >= l.pass_mark)) w;

  -- المقاليُّ والشفهيّ: درجةُ المعلّم على المحاولة كلِّها، وقد يكون فيها نصيبٌ لهذا السؤال — تُعرض ليراجعها
  select coalesce(jsonb_agg(jsonb_build_object('attempt', f.id, 'essay_score', f.essay_score,
                    'name', case when teaches(f.user_id) then p.full_name end) order by f.id), '[]'::jsonb)
    into v_graded
    from jsonb_to_recordset(v_fx) as f(id bigint, user_id uuid, essay_score numeric)
    join profiles p on p.id = f.user_id
   where not v_counted and f.essay_score is not null;

  -- ما اختاره الطلاب، أو ما كتبوه في الفراغ. و`t` الفارغةُ من تركه بلا إجابة
  if v_kind in ('mcq', 'msq', 'sentence') then
    select coalesce(jsonb_agg(jsonb_build_object('id', w.id, 't', w.t, 'n', w.n, 'key', w.key) order by w.ord), '[]'::jsonb)
      into v_picks
      from (select o.id, o.position as ord, coalesce(nullif(o.body, ''), o.label) as t,
                   (select count(*) from answers x
                     where x.question_id = p_id
                       and (x.option_id = o.id or x.meta->'picked' @> to_jsonb(o.id))) as n,
                   o.id is not distinct from k.correct_id
                     or o.id = any (coalesce(k.correct_ids, '{}'::bigint[])) as key
              from options o left join question_keys k on k.question_id = p_id
             where o.question_id = p_id
            union all
            select null, 2147483647, null, count(*), false from answers x
             where x.question_id = p_id and x.option_id is null
               and coalesce(jsonb_array_length(x.meta->'picked'), 0) = 0
            having count(*) > 0) w;
  elsif v_kind = 'gap' then
    select jsonb_agg(jsonb_build_object('t', w.t, 'n', w.n, 'key', w.key) order by w.n desc, w.t) into v_picks
      from (select case when btrim(replace(coalesce(x.essay_text, ''), '|', '')) <> '' then x.essay_text end as t,
                   coalesce(x.is_correct, false) as key, count(*) as n
              from answers x where x.question_id = p_id
             group by 1, 2 order by n desc, 1 limit 8) w;
  end if;

  v_out := jsonb_build_object(
    'ok', true, 'applied', false, 'id', p_id, 'quiz', v_quiz, 'kind', v_kind,
    'retired', v_retired is not null, 'counted', v_counted, 'left', v_left,
    'answers', v_n, 'students', v_users, 'right', v_right, 'part', v_part, 'picks', v_picks,
    'up', v_up, 'down', v_down, 'same', v_same, 'fell', v_fell, 'rose', v_rose,
    'graded', v_graded, 'older', v_older);

  if p_apply is not true then return v_out; end if;

  -- ↓ التنفيذ: القيمُ السابقة أوّلاً، ثمّ الدرجةُ الجديدة، ثمّ الحذف
  update attempts t
     set regrades = t.regrades || jsonb_build_array(jsonb_build_object(
                      'q', p_id, 'at', now(), 'score', t.score, 'total', t.total, 'pct', t.pct)),
         score = f.score2, total = f.total2, pct = f.pct2
    from jsonb_to_recordset(v_fx) as f(id bigint, cut numeric, score2 numeric, total2 numeric, pct2 int)
   where t.id = f.id and f.cut > 0;

  delete from answers       where question_id = p_id;
  delete from question_keys where question_id = p_id;
  delete from options       where question_id = p_id;
  delete from questions     where id = p_id;             -- ويتبعه بالشلال: البلاغاتُ وطابورُ المراجعة وتسجيلاتُ الشفهيّ

  update quizzes set question_count = (select count(*) from questions
                                        where quiz_id = v_quiz and retired_at is null)
   where id = v_quiz;

  return v_out || jsonb_build_object('applied', true);
end $function$;

revoke execute on function public.void_question(bigint, boolean, integer) from public, anon;
grant  execute on function public.void_question(bigint, boolean, integer) to authenticated;


-- ═══════════ ④ السجلّ ═══════════

insert into public.sql_log (n, title, applied_at)
values ('459', 'إبطالُ سؤالٍ أُجيب عنه: يُحذف بإجاباته، وتُعاد النسبةُ على الباقي، وتُحفظ السابقةُ في المحاولة', now())
on conflict (n) do update set applied_at = now();
