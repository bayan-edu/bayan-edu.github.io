-- ══════════════════════════════════════════════════════════
-- 439 · بابُ اختبار تحديد المستوى: يُعرَف قبل أن يبدأ، ويُتخطّى، والمستوى يختاره المتعلّم (٢٠ ديسمبر ٢٠٢٦)
--
-- لماذا:
--   طلب المالك شاشةً قبل الاختبار تعرّف به ووقتِه وهدفه وتنصح به **ولا تُلزم**: يتخطّاه المتعلّم ويختار مستواه،
--   ونتيجةُ من أدّاه توصيةٌ لا إلزام. والتصميمُ وقراراتُه العشرة في `spec-exam-path.md` (§١ · §٢)، وهذا خطوتُه ١·١.
--
--   🔴 **ولا تُفتح `set_my_level` للطالب:** المنادي فيها يختار المصدرَ بنفسه (`p_source`)، فلو فُتحت لكتب
--      طالبٌ `test` أو `promotion` لما اختاره. ⇒ `choose_my_level` بابٌ ضيّق: المصدرُ `self` ثابتٌ فيها، ثمّ تنادي
--      `set_my_level` فيبقى حارسُ الطبقة العمريّة واحداً لا نسختين.
--
--   🔑 **والبابُ يُقرأ قبل الجلسة:** `placement_start` تُنشئ الجلسةَ عند أوّل نداء، والواجهةُ كانت تناديها قبل التمهيد
--      (`startPlacement` · b313) ⇒ من تخطّى تبقى له جلسةٌ مفتوحة. فـ`placement_door` تُخبر بلا أن تكتب:
--      أفي المادّة جلسةٌ تُستأنف؟ كم يطول الاختبار؟ أيُعرض التخطّي؟ ما مستواه، وما أوصى به آخرُ اختبار؟
--
--   🔑 **والوقتُ من دالّةٍ واحدة:** ساعةُ القسم تحسبها `budget()` في `js/quiz.js` من الأسئلة والنصوص، ولا تقرأ
--      `quizzes.minutes` (قِيس: العمودُ ١٢ و١٨ ⇐ ٣٠ دقيقة، والساعةُ ٣٣ و٣٢ ⇐ ٦٥). فلا يُكتب هنا جدولُ كلفةٍ ثانٍ ينحرف
--      عن الأوّل؛ بل **هيكلُ** محطّات أقصرِ مسار (`placement_skeleton`)، والواجهةُ تجمع `budget()` عليه.
--      ⚠️ والهيكلُ يتبع `get_quiz` في قاعدتيها البسيطتين (غيرُ المتقاعد · سؤالٌ لكلّ `variant_key`)، **ولا يتبع النماذجَ**
--      (`fx.form_id`): لا محطّةَ تسكينٍ تستعملها اليوم (قِيس). فإن استعملتها محطّةٌ يوماً قصُر التقدير.
--
--   🔑 **وحارسُ الصعود (ق٥) دالّةٌ واحدة يقرؤها البابُ ويحرس بها الاختيار** (`level_raise_open`): الصعودُ حرٌّ ما لم يكن
--      للمتعلّم في المادّة محاولةٌ — خارجَ أدوات القياس — **بعد آخر اختبارٍ أنهاه** (أو قطّ إن لم يختبر).
--      🔒 والعبرةُ بآخر اختبارٍ لا بآخر تغيير: لو كانت بـ`set_at` لفتح النزولُ بابَ الصعود من جديد.
--      📌 و«الدراسة» المحاولاتُ وحدها — يكفي لـIELTS، ويُعاد النظرُ فيه مع المكتبة (المرحلة ٢).
--
--   🔑 **والتخطّي حيث يُقرَّر لا حيث يُستطاع:** `subjects.level_choice` يُفتح لـIELTS وحدها. والمكتبةُ تنتظر خياراتٍ واسعةً
--      بفقراتٍ يحكم عليها القارئ (عائقُ محتوى · المرحلة ٢) — فقائمةٌ بأربعةٍ وعشرين مستوًى ليست ما أُقرّ.
--
--   📌 **وتصحيحٌ صغير رُئي في النقاش:** عنوانُ مقرَّر STEP يبدأ بعلامتي تنوينٍ زائدتين (`ٍٍSTEP Preparation`).
--
-- قُرئت الحيّاتُ قبله (٢٠ ديسمبر): `set_my_level` · `placement_start` · `placement_submit` · `list_subjects` · `get_quiz`
--   (قاعدةُ الأسئلة المعروضة) · قيودُ `student_levels` · أعمدةُ `subjects` و`placement_sessions` و`attempts` و`questions` و`passages`.
--   ولا دالّةَ قائمةً تُستبدل هنا: كلُّ ما في الملفّ منشأ، إلّا عمودٌ يُضاف وسطرُ بيانات.
-- ══════════════════════════════════════════════════════════


-- ═══════════ ① منشأ: العمود ═══════════

alter table public.subjects add column if not exists level_choice boolean not null default false;
comment on column public.subjects.level_choice is
  '439 · يُعرض «تخطّي الاختبار» واختيارُ المستوى قبل اختبار تحديد المستوى (spec-exam-path.md · ق١). IELTS وحدها اليوم';

update public.subjects set level_choice = true
 where code = 'sk_ielts' and not level_choice;


-- ═══════════ ② منشأة: هيكلُ المحطّة — ما تحتاجه budget() ولا شيء غيره ═══════════

create or replace function public.placement_skeleton(p_quiz bigint)
 returns jsonb
 language sql
 stable security definer
 set search_path to 'public'
as $function$
  -- 🔒 لا متنَ ولا خياراتٍ ولا رابطَ وسيط: النوعُ والنصُّ المرجوعُ إليه، ووسيطٌ «موجود»، وعددُ البنود صفوفاً صمّاء.
  --    وشكلُه شكلُ `get_quiz` في الحقول التي تقرؤها `budget()` (`kind` · `passage_id` · `audio` · `video` · `options`).
  with served as (
    select q.id, q.kind, q.passage_id, q.audio_url, q.video_url, q.position
      from questions q
     where q.quiz_id = p_quiz and q.retired_at is null and q.variant_key is null
    union all
    select v.id, v.kind, v.passage_id, v.audio_url, v.video_url, v.position
      from (select distinct on (variant_key) id, kind, passage_id, audio_url, video_url, position
              from questions
             where quiz_id = p_quiz and retired_at is null and variant_key is not null
             order by variant_key, position, id) v
  )
  select jsonb_build_object(
    'questions', coalesce((select jsonb_agg(jsonb_build_object(
                   'kind',       s.kind,
                   'passage_id', s.passage_id,
                   'audio',      coalesce(s.audio_url, '') <> '',
                   'video',      coalesce(s.video_url, '') <> '',
                   'options',    (select coalesce(jsonb_agg(0), '[]'::jsonb) from options o where o.question_id = s.id))
                   order by s.position, s.id) from served s), '[]'::jsonb),
    'passages',  coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'kind', p.kind) order by p.position, p.id)
                             from passages p where p.quiz_id = p_quiz), '[]'::jsonb));
$function$;


-- ═══════════ ③ منشأة: حارسُ الصعود (ق٥) — يقرؤه البابُ ويحرس به الاختيار ═══════════

create or replace function public.level_raise_open(p_subject bigint, p_uid uuid)
 returns boolean
 language sql
 stable security definer
 set search_path to 'public'
as $function$
  select not exists (
    select 1
      from attempts a
      join quizzes q on q.id = a.quiz_id
     where a.user_id = p_uid
       and q.subject_id = p_subject
       and q.tool is null                       -- محطّاتُ التسكين وبنوكُه ليست دراسة
       and a.submitted_at >= coalesce((
             select max(ps.finished_at)
               from placement_sessions ps
               join subjects s on s.tool = ps.tool
              where s.id = p_subject and ps.user_id = p_uid
                and ps.finished_at is not null and ps.level_id is not null), '-infinity'::timestamptz));
$function$;


-- ═══════════ ④ منشأة: البابُ — يُقرأ قبل الجلسة ولا يكتب ═══════════

create or replace function public.placement_door(p_subject bigint)
 returns jsonb
 language plpgsql
 stable security definer
 set search_path to 'public'
as $function$
declare
  v_uid  uuid := auth.uid();
  s      record;
  v_path bigint[];
  v_my   jsonb;
  v_rec  jsonb;
begin
  if v_uid is null then
    return jsonb_build_object('ok', false, 'error', 'يجب تسجيل الدخول');
  end if;

  select id, tool, scale_id, placement, level_choice into s
    from subjects where id = p_subject and active;
  if s.id is null or s.placement <> 'test' then
    return jsonb_build_object('ok', false, 'error', 'لا اختبار تحديد مستوى لهذه المادة');
  end if;

  -- أقصرُ مسارٍ في جدول التوجيه، من محطّة المدخل التي تختارها `placement_start` نفسُها.
  -- 🔒 ولا تُعاد محطّةٌ في المسار الواحد (التوجيهُ الخاطئ يعيد اللوحاتِ بعضَها إلى بعض).
  -- والتعادلُ يُحسم بالأكثر أسئلةً: تقديرٌ يُخطئ إلى الأطول خيرٌ من وعدٍ يقصر.
  -- والأداةُ التكيّفيّة (213) لا مسارَ لها في الجدول ⇒ `stations` فارغة، والتمهيدُ يقول وقتَ القسم كما كان.
  if s.tool is not null
     and not exists (select 1 from quizzes where tool = s.tool and station_kind = 'adaptive') then
    with recursive walk(at, path, done) as (
      select q.id, array[q.id], false
        from quizzes q
       where q.tool = s.tool and q.station_kind = 'routing' and q.published
      union all
      select coalesce(r.to_quiz, w.at),
             case when r.verdict = 'next' then w.path || r.to_quiz else w.path end,
             r.verdict = 'done'
        from walk w
        join placement_routes r on r.from_quiz = w.at
       where not w.done
         and (r.verdict = 'done' or not r.to_quiz = any (w.path))
    )
    select w.path into v_path
      from walk w
     where w.done
     order by cardinality(w.path),
              (select count(*) from questions z where z.quiz_id = any (w.path) and z.retired_at is null) desc
     limit 1;
  end if;

  select jsonb_build_object('id', l.id, 'rank', l.rank, 'name', l.name, 'source', sl.source) into v_my
    from student_levels sl join levels l on l.id = sl.level_id
   where sl.user_id = v_uid and sl.scale_id = s.scale_id;

  select jsonb_build_object('id', l.id, 'rank', l.rank, 'name', l.name) into v_rec
    from placement_sessions ps join levels l on l.id = ps.level_id
   where ps.user_id = v_uid and ps.tool = s.tool
     and ps.finished_at is not null and ps.level_id is not null
   order by ps.finished_at desc
   limit 1;

  return jsonb_build_object(
    'ok',          true,
    'subject',     s.id,
    'tool',        s.tool,
    'open',        s.tool is not null and exists (
                     select 1 from placement_sessions
                      where user_id = v_uid and tool = s.tool and finished_at is null),
    'stations',    case when v_path is null then null
                        else (select jsonb_agg(placement_skeleton(u.x) order by u.o)
                                from unnest(v_path) with ordinality u(x, o)) end,
    'choice',      s.level_choice,
    'levels',      case when s.level_choice
                        then coalesce((select jsonb_agg(jsonb_build_object('id', l.id, 'rank', l.rank, 'name', l.name)
                                                        order by l.rank)
                                         from levels l where l.scale_id = s.scale_id), '[]'::jsonb)
                        else '[]'::jsonb end,
    'my',          v_my,
    'recommended', v_rec,
    'can_raise',   v_my is null or level_raise_open(s.id, v_uid));
end $function$;


-- ═══════════ ⑤ منشأة: الاختيار — المصدرُ `self` ثابتٌ فيها ═══════════

create or replace function public.choose_my_level(p_subject bigint, p_level bigint)
 returns jsonb
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare
  v_uid      uuid := auth.uid();
  s          record;
  v_new      int;
  v_cur_lvl  bigint;
  v_cur_rank int;
begin
  if v_uid is null then
    return jsonb_build_object('ok', false, 'error', 'يجب تسجيل الدخول');
  end if;

  select id, scale_id, placement, level_choice into s
    from subjects where id = p_subject and active;
  if s.id is null or s.placement <> 'test' or not s.level_choice then
    return jsonb_build_object('ok', false, 'error', 'اختيار المستوى غير متاح في هذه المادة');
  end if;

  select rank into v_new from levels where id = p_level and scale_id = s.scale_id;
  if v_new is null then
    return jsonb_build_object('ok', false, 'error', 'هذا المستوى ليس من مستويات هذه المادة');
  end if;

  select sl.level_id, l.rank into v_cur_lvl, v_cur_rank
    from student_levels sl join levels l on l.id = sl.level_id
   where sl.user_id = v_uid and sl.scale_id = s.scale_id;

  -- 📌 المستوى نفسُه لا يُكتب: من أوصى له الاختبارُ بنطاقٍ ثمّ اختاره بيده يبقى مصدرُه `test`
  if v_cur_lvl = p_level then
    return jsonb_build_object('ok', true, 'level', (select name from levels where id = p_level), 'same', true);
  end if;

  -- ق٥ · الصعودُ بعد البداية بالترقية أو بإعادة الاختبار، والنزولُ حرٌّ دائماً
  if v_cur_rank is not null and v_new > v_cur_rank and not level_raise_open(s.id, v_uid) then
    return jsonb_build_object('ok', false, 'need', 'test',
      'error', 'الانتقال إلى مستوى أعلى يكون بالترقية أو بإعادة الاختبار');
  end if;

  -- وحارسُ الطبقة العمريّة واحدٌ في `set_my_level` — لا يُنسخ هنا
  return set_my_level(s.scale_id, p_level, 'self');
end $function$;


-- ═══════════ ⑥ بيانات: عنوانُ مقرَّر STEP ═══════════

update public.courses
   set title = regexp_replace(title, '^[\u064B-\u0652]+', '')
 where subject_id = (select id from public.subjects where code = 'STP1')
   and title ~ '^[\u064B-\u0652]';


-- ═══════════ ⑦ المنح — الواجهةُ تنادي اثنتين، والداخليّتان لا تُناديان إلا من جوفهما ═══════════

revoke execute on function public.placement_skeleton(bigint)     from public, anon, authenticated;
revoke execute on function public.level_raise_open(bigint, uuid) from public, anon, authenticated;

revoke execute on function public.placement_door(bigint)          from public, anon;
revoke execute on function public.choose_my_level(bigint, bigint) from public, anon;

grant execute on function public.placement_door(bigint)          to authenticated;
grant execute on function public.choose_my_level(bigint, bigint) to authenticated;


insert into public.sql_log (n, title, applied_at)
values ('439', 'بابُ اختبار تحديد المستوى: يُعرَف قبل أن يبدأ، ويُتخطّى، والمستوى يختاره المتعلّم', now())
on conflict (n) do update set applied_at = now();
