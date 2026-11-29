-- ══════════════════════════════════════════════════════════
-- 280 · مكتبة بيان: تعديلُ أربعة كتبٍ أثارت أسئلتُها الريبة — بجملٍ وكلمات (٢٨ نوفمبر ٢٠٢٦)
--
-- لماذا:
--   ① وجد فحصُ الاقتباسات (بعد `279`) أسئلةً تقوم على محتوى حذفته مراجعةُ C3 بحكم المالك. فقال المالك: «الأسئلة تثير الريبة في
--      موضوعات تلك الكتب، راجع الكتب وتأكد أنها غير مخالفة»، ثمّ «هل فيها قيمة علمية؟»، ثمّ «عدلها». فقُرئت نصوصُها كاملة:
--      ثلاثةٌ سليمة (1736 · 1753 · 2340)، وأربعةٌ فيها بقايا تُزال بجملةٍ أو كلمة — على حكمه في `content-policy.md` §8
--      (يُعدَّل الجملةُ والكلمةُ وجنسُ الشخصيّة فقط):
--      1997 «Whoopee... Hyperloop!» — «like Aladdin» (بقيّةُ البساط السحريّ، §5.9) تُحذف؛ و«Rahul’s sister Anuradha» تقضي وقتَ فراغها
--           مع فيشنو وليست من أهله (§5.3) فتصير «Rahul’s brother Anand» (حكمُ G5b)؛ ويُحذف سطرُ تمرين («How far in 40 minutes?…»)
--           وتُصلَح «Delhi to. Washington». ويُستبدل في السؤال 20920 مشتّتُ «A magic carpet» (§2: المشتّتُ يخضع للسياسة كالنصّ)،
--           ويُعاد شرحُ 20923 الذي كان يقتبس البساط السحريّ.
--      2292 «The Plant Whisperer» — «for millions of years have learnt» تصير «some plants learn»؛ والسؤال 23287 كان مفتاحُه وشرحُه
--           من جملة التطوّر المحذوفة («shaped over many many years by … evolution»)، فيُعاد على جملة النصّ القائمة.
--      2445 «Wildlife in a City Pond» — صورُ الموسيقى بإعجاب (orchestra · conductor · symphony ×5 · singing) تصير أصواتاً ونداءات (§5.8).
--           وحملةُ الأطفال لإنقاذ البركة تبقى: حكمُ المالك «عدلها» بعد أن سُئل عنها، فهي شأنٌ بيئيٌّ اجتماعيّ (§3).
--      2571 «Your Skin Unmasked» — تُحذف جملُ الوشم وثقب الجسد، وجملةُ «before a pageant»، وجملةُ الخطب أمام المشرّعين (§1 · §3).
--   ② وسؤالُ الترتيب 19392 في 1736 فقد سطرَه الأوّل حين حُذفت «Earth Day is in April.»، فبقي بسطرين: يُزاد سطرٌ من النصّ نفسه.
--   ③ **يُكتب في نصّ الكتاب وحده** (`278`). ثمّ تُعرض نسخُ الاختبار القديمة لـ1997 و2292 و1736 على الحارس فتُفرَّغ: لا أسئلةَ ضغطٍ ولا
--      حكمٍ فيها. أمّا 2445 و2571 (R15) ففيهما أسئلةُ ضغطٍ وحكمٍ مبنيّةٌ على نسخة الاختبار، فتبقى نسختاهما حتى يُحوَّل مستواهما.
--   ④ **حرّاس:** كلُّ عبارةٍ بعددها المقيس بالضبط، وإلّا لا يُكتب شيء. وفي آخر المعاملة لـ1997 و2292 و1736: كلُّ اقتباسٍ «…»
--      وكلُّ سطرِ ترتيبٍ في نصّ كتابه، ولا «Anuradha» ولا «magic» في كتابٍ أو سؤال، والنسخُ القديمة فُرِّغت — وإلّا لا يُكتب شيء.
--   ⑤ **قابلٌ لإعادة التشغيل:** ما عُدّل يُعرف ويُترك.
-- ══════════════════════════════════════════════════════════

do $$
declare
  r record; v_body text; n int; v_done int := 0; v_skip int := 0; v_bad text;
begin
  for r in select * from (values
      -- 1997 · Whoopee... Hyperloop!
      (3244::bigint, 'in no time like Aladdin.’', 'in no time.’'),
      (3244, E'How far in 40 minutes? 4 km 40 km 60 km 600 km\n\n', ''),
      (3244, 'fly from Delhi to. Washington', 'fly from Delhi to Washington'),
      (3244, 'asked Rahul’s sister Anuradha, joining them.', 'asked Rahul’s brother Anand, joining them.'),
      (3244, 'told Rahul and Anuradha about', 'told Rahul and Anand about'),
      (3244, 'Anuradha was full of questions.', 'Anand was full of questions.'),
      (3244, '“Really?” asked Anuradha.', '“Really?” asked Anand.'),
      -- 2292 · The Plant Whisperer
      (4076, 'Her research also explained that plants that have grown around “strangers” for millions of years have learnt to extend help to them,',
             'Her research also explained that some plants learn to help “strangers”,'),
      -- 2445 · Wildlife in a City Pond
      (4446, 'life burst out like an orchestra, waiting for the conductor to give the signal!', 'life burst out all at once, as if it had been waiting for a signal!'),
      (4446, 'Insect and bird calls in the day created a different monsoon symphony than that of the night.', 'Insect and bird calls in the day made different monsoon sounds from those of the night.'),
      (4446, 'croaking and singing away to attract their mates!', 'croaking and calling away to attract their mates!'),
      (4446, 'I soon learnt to appreciate this symphony with its own rhythms.', 'I soon learnt to enjoy these calls and their patterns.'),
      (4446, 'The night-time symphony had occasional guest appearances', 'The night-time calls had occasional guest appearances'),
      (4446, 'with its multiple symphonies.', 'with its many sounds.'),
      -- 2571 · Your Skin Unmasked
      (4747, ' Body piercings and tattoos are at a high risk for bacterial infections.', ''),
      (4747, 'That is why piercing and tattooing need to be done under super-sanitary conditions. The body parts that get pierced or tattooed also need to be kept clean during the healing period. ', ''),
      (4747, ' “I wanted to look tan before a pageant,” she says.', ''),
      (4747, 'She has even given speeches to lawmakers in her state about creating laws that would limit teens’ use of tanning beds. ', '')
    ) t(item, old, new)
  loop
    select body into v_body from items where id = r.item;
    n := (length(v_body) - length(replace(v_body, r.old, ''))) / length(r.old);
    if n = 0 and (r.new = '' or strpos(v_body, r.new) > 0) then
      v_skip := v_skip + 1; continue;                               -- عُدّل من قبل
    end if;
    if n <> 1 then
      raise exception 'البند %: العبارةُ «%» وُجدت % مرّة لا مرّة واحدة — لا يُكتب شيء', r.item, left(r.old, 60), n;
    end if;
    update items set body = replace(body, r.old, r.new) where id = r.item;
    v_done := v_done + 1;
  end loop;

  -- 1997 · مشتّتُ البساط السحريّ وشرحُ سؤال الخاتمة
  update options set body = 'A new kind of bus for long trips.'
   where question_id = 20920 and body = 'A magic carpet from an old story.';
  update question_keys set explanation = 'الخاتمة توافق القصة: فيشنو حالم «Little Vishnu was a dreamer.» والخاتمة تقول «But the world has seen great inventions because of people’s dreams and imagination.»'
   where question_id = 20923 and explanation like '%magic carpet%';

  -- 2292 · سؤالُ الغرباء على جملة النصّ القائمة
  update options set body = 'They grew up with strangers.'
   where question_id = 23287 and body = 'They grew with strangers for many years.';
  update question_keys set explanation = 'السبب في الجملة نفسها: «She found that plants which grew with strangers learnt to help those strangers.»'
   where question_id = 23287 and explanation like '%evolution%';

  -- 1736 · سؤالُ الترتيب يستعيد سطرَه الأوّل من النصّ نفسه
  if not exists (select 1 from options where question_id = 19392 and position = 1) then
    insert into options (question_id, position, body)
    values (19392, 1, 'Scarlet macaws make their nests in the holes of rain forest trees.');
  end if;
  update question_keys set explanation = 'جاء أولاً «Scarlet macaws make their nests in the holes of rain forest trees.»، ثم «Polar bears live in the Arctic.»'
   where question_id = 19392 and explanation like '%Earth Day%';

  -- النسخُ القديمة لـ1997 و2292 و1736: تُعرض على الحارس فتُفرَّغ
  update passages p set body = library_book_text(p.quiz_id)
   where p.body is not null
     and p.quiz_id in (select quiz_id from items where lesson_id in (1997, 2292, 1736) and quiz_id is not null);

  -- حارسُ آخر المعاملة
  select string_agg(x, ' · ') into v_bad from (
    select qi.lesson_id || ' س' || q.id || ': «' || left(m[1], 50) || '»' x
      from items qi join questions q on q.quiz_id = qi.quiz_id and q.retired_at is null
      join question_keys k on k.question_id = q.id
      cross join lateral regexp_matches(coalesce(k.explanation, ''), '«([^»]+)»', 'g') m
     where qi.lesson_id in (1997, 2292, 1736)
       and strpos(library_book_text(qi.quiz_id), m[1]) = 0
    union all
    select qi.lesson_id || ' ترتيب ' || q.id || ': ' || left(o.body, 50)
      from items qi join questions q on q.quiz_id = qi.quiz_id and q.retired_at is null and q.kind = 'ordering'
      join options o on o.question_id = q.id
     where qi.lesson_id in (1997, 2292, 1736)
       and strpos(library_book_text(qi.quiz_id), o.body) = 0
    union all
    select '19392: أسطرُه ' || count(*) || ' لا 3' from options where question_id = 19392 having count(*) <> 3
    union all
    select 'بقي «' || w || '» في ' || where_ from (
      select 'Anuradha' w, 'نصّ 1997' where_ from items where id = 3244 and body ~ 'Anuradha'
      union all select 'Aladdin', 'نصّ 1997' from items where id = 3244 and body ~ 'Aladdin'
      union all select 'magic', 'سؤال ' || q.id from questions q join items qi on qi.quiz_id = q.quiz_id and qi.lesson_id = 1997
        where q.body ~* 'magic' or exists (select 1 from options o where o.question_id = q.id and o.body ~* 'magic')
           or exists (select 1 from question_keys k where k.question_id = q.id and k.explanation ~* 'magic')
      union all select 'symphon', 'نصّ 2445' from items where id = 4446 and body ~* 'symphon|orchestra'
      union all select 'tattoo/pageant/lawmakers', 'نصّ 2571' from items where id = 4747 and body ~* 'tattoo|pageant|lawmaker'
    ) z
    union all
    select 'نسخةُ ' || i.lesson_id || ' لم تُفرَّغ' from passages p join items i on i.quiz_id = p.quiz_id
     where i.lesson_id in (1997, 2292, 1736) and p.body is not null
  ) g;
  if v_bad is not null then
    raise exception 'لا يُكتب شيء: %', v_bad;
  end if;
  perform set_config('lib280.done', v_done || ' edits, ' || v_skip || ' already done', true);
end $$;

insert into public.sql_log (n, title, applied_at)
values ('280', 'مكتبة بيان: تعديلُ أربعة كتبٍ أثارت أسئلتُها الريبة — بجملٍ وكلمات', now())
on conflict (n) do update set applied_at = now();
