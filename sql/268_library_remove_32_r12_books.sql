-- ══════════════════════════════════════════════════════════
-- 268 · حذفُ اثنين وثلاثين كتاباً من مكتبة بيان نهائياً — ظهرت عللُها عند تحويل أسئلة المستوى الثاني عشر (٢٨ نوفمبر ٢٠٢٦)
--
-- لماذا:
--   ① **حكمُ المالك (٢٨ نوفمبر):** «احذف جميع الكتب التي ذكرتها بها ملاحظات ومضمون قد يعترض عليه» — بعد أن عُرضت عليه
--      بعللها في تقرير R12. والكلُّ مستورد، في R12، غير منشور:
--      · ثمانيةٌ تركها الوكلاءُ ولم تُمسّ: 1262 · 1263 (كتابةُ متعلّمين) · 1995 (جملٌ مقطوعة، «الشمس تحجب القمر» في الخسوف) ·
--        2003 (كلامٌ مخترَع على لسان إديسون، صعقُ كلبين) · 1830 · 2643 · 2683 (مفاتيحُ إجاباتٍ وتمارين داخل النصّ) ·
--        2097 (حكاياتٌ مقطوعة وتمارين).
--      · أربعةٌ بمعلوماتٍ علميّة أو صحّية خاطئة: 2501 «Live Pharmacy» (نصائحُ علاجٍ للأطفال بلا سند) · 1818 (الطفيليّات تسبّب الإيدز) ·
--        1959 (التغصّنات ترسل الرسالة) · 1882 (أطولُ أنفٍ «8.8 inches»، الدماغ أنشطُ في النوم).
--      · ستّةٌ بمضمونٍ قد يُعترض عليه: 2051 (لحمُ خنزير، إغراقُ سفينةٍ بطولةً، قتالٌ دامٍ) · 1438 (سخريةٌ من الدعاء) ·
--        1985 · 2679 (نكاتٌ عن الفضلات، سرقةٌ يُضحك منها) · 2370 (أهلُ قريةٍ يخرجون للقتل بالسكاكين) · 2494 (معتقدُ لعنة).
--      · أربعةَ عشرَ بأخطاءٍ أخفّ في المعلومات أو التواريخ: 1009 · 961 · 2548 · 2555 · 2536 · 1858 · 1804 · 2650 · 2674 ·
--        1735 · 911 · 1261 · 1244 · 2551.
--      وقاعدةُ المالك: كلُّ نصٍّ يحمل معلومةً صحيحة.
--   ② وقاعدتُه المسجَّلة في `content-policy.md` §٨: كتابٌ يحتاج إعادةَ كتابةٍ يُحذف ولا يُعدَّل.
--   ③ **ما يُحذف:** الدروسُ وبنودُها واختباراتُها وأسئلتُها وخياراتُها ومفاتيحُها ومقاطعُها وروابطُها بالبطاقات (ومنها ما حُوِّل
--      في `262`–`267`)، ومعها كلُّ بطاقةٍ لا كتابَ لها غيرها ولم يراجعها طالب ولا يشير إليها سؤال (طلبُ المالك في `233`).
--   ④ **حرّاسٌ قبل الحذف** كحرّاس `228`–`261`: أيُّ حارسٍ يسقط ⇐ لا يُحذف شيء.
--   ⑤ **قابلٌ لإعادة التشغيل:** ما حُذف لا يوجد، فالإعادةُ تُخبر وتمضي.
-- ══════════════════════════════════════════════════════════

do $$
declare
  v_ids   constant bigint[] := array[1262, 1263, 1995, 2003, 1830, 2643, 2683, 2097, 2501, 1818, 1959, 1882, 2051, 1438, 1985, 2679,
                                     2370, 2494, 1009, 961, 2548, 2555, 2536, 1858, 1804, 2650, 2674, 1735, 911, 1261, 1244, 2551];
  v_left  int;
  v_quiz  bigint[];
  v_cards bigint[];
  v_bad   text;
  v_q int; v_l int; v_c int := 0;
begin
  select count(*) into v_left from lessons where id = any(v_ids);
  if v_left = 0 then
    raise notice 'حُذفت الكتب الاثنان والثلاثون من قبل'; return;
  end if;
  if v_left <> 32 then
    raise exception 'بقي % كتاباً من اثنين وثلاثين — حذفٌ جزئيٌّ سابق؟ لا يُحذف شيء', v_left;
  end if;
  if (select count(*) from lessons where (id, title) in (
        (911, 'Objects in Space'), (961, 'Sara Seager: Planet Discoverer'), (1009, 'Who Was Alan Shepard?'), (1244, 'Space Rules'),
        (1261, 'My City Rocks!'), (1262, 'A World Without ELECTRICITY !!'), (1263, 'A Day In Space'), (1438, 'The Time-Travelling River'),
        (1735, 'What Is a Comet?'), (1804, 'Trouble in the Amazon'), (1818, 'Parasites: Kings of the World'),
        (1830, 'Sorted!: Reduce, Reuse, Recycle'), (1858, 'Save the World'), (1882, 'The One and Only Human Body'),
        (1959, 'The Nervous System'), (1985, 'My Appa and his Sounds'), (1995, 'Pupun and Friends: The solar eclipse'),
        (2003, 'Nine Views on Thomas Alva Edison'), (2051, 'Literature: 20,000 Leagues Under the Sea'),
        (2097, 'Reading: Aesop''s Fables'), (2370, 'The Elephant Bird (Shorter Version)'), (2494, 'Lungdai and the Hornbill'),
        (2501, 'Live Pharmacy'), (2536, 'The Maldhok in the Desert'), (2548, 'Telephones - Bell to Cell'),
        (2551, 'Excerpts from "Meet the Ologist-Melanie Stiassny"'), (2555, 'The White Desert'), (2643, 'Dum Dum-a-Dum Biryani!'),
        (2650, 'Bonda and Devi'), (2674, 'Something''s Stuck Around the Duck'), (2679, 'The Sparrow Who Flooded a Village'),
        (2683, 'Happy Maths : Shapes and Data'))) <> 32 then
    raise exception 'عنوانُ درسٍ من الاثنين والثلاثين ليس ما قيس — لا يُحذف شيء';
  end if;

  select array_agg(distinct i.quiz_id) into v_quiz
    from items i where i.lesson_id = any(v_ids) and i.quiz_id is not null;

  -- البطاقاتُ التي لا كتابَ لها غير هذه، ولم يراجعها طالب، ولا يشير إليها سؤال
  select array_agg(distinct cl.card_id) into v_cards
    from card_lessons cl
   where cl.lesson_id = any(v_ids)
     and not exists (select 1 from card_lessons c2 where c2.card_id = cl.card_id and not c2.lesson_id = any(v_ids))
     and not exists (select 1 from card_reviews r where r.card_id = cl.card_id)
     and not exists (select 1 from card_review_log g where g.card_id = cl.card_id)
     and not exists (select 1 from questions q where q.card_id = cl.card_id);

  select string_agg(x, ' · ') into v_bad from (
    select 'ليس في المكتبة أو منشور: ' || string_agg(id::text, ',') x from lessons
     where id = any(v_ids) and (subject_id <> 7 or published) having count(*) > 0
    union all select 'اختبارٌ يشاركه كتابٌ آخر' from items i
     where i.quiz_id = any(v_quiz) and not i.lesson_id = any(v_ids) having count(*) > 0
    union all select 'إجاباتٌ مسجَّلة' from answers a join questions q on q.id = a.question_id
     where q.quiz_id = any(v_quiz) having count(*) > 0
    union all select 'محاولاتٌ مسجَّلة' from attempts a
     where a.quiz_id = any(v_quiz) or a.item_id in (select id from items where lesson_id = any(v_ids)) having count(*) > 0
    union all select 'درسٌ يتطلّبه' from lessons where requires_id = any(v_ids) having count(*) > 0
    union all select 'اختبارٌ يتطلّبه' from quizzes where requires_id = any(v_quiz) having count(*) > 0
    union all select 'مسارُ تسكين' from placement_routes where to_quiz = any(v_quiz) having count(*) > 0
    union all select 'خانةُ نموذج' from form_slots where bank_id = any(v_quiz) having count(*) > 0
    union all select 'سؤالٌ خارجها يخلف سؤالاً منها' from questions
     where supersedes_id in (select id from questions where quiz_id = any(v_quiz)) and not quiz_id = any(v_quiz) having count(*) > 0
  ) g;
  if v_bad is not null then
    raise exception 'لا يُحذف شيء: %', v_bad;
  end if;

  -- الاختباراتُ أولاً: تتسلسل إلى الأسئلة والخيارات والمفاتيح والمقاطع وبنود الاختبار
  delete from quizzes where id = any(v_quiz);
  get diagnostics v_q = row_count;
  -- ثمّ الدروس: تتسلسل إلى النصوص وروابط الأهداف والبطاقات
  delete from lessons where id = any(v_ids);
  get diagnostics v_l = row_count;
  if v_q <> 32 or v_l <> 32 then
    raise exception 'حُذف % اختباراً و% درساً لا ٣٢ و٣٢ — لا يُحذف شيء', v_q, v_l;
  end if;
  -- ثمّ البطاقاتُ التي صارت بلا كتاب
  if v_cards is not null then
    delete from cards where id = any(v_cards);
    get diagnostics v_c = row_count;
  end if;
  perform set_config('c3.removed', v_l || ' books · ' || v_c || ' cards', true);
end $$;

insert into public.sql_log (n, title, applied_at)
values ('268', 'حذفُ اثنين وثلاثين كتاباً من مكتبة بيان نهائياً — ظهرت عللُها عند تحويل أسئلة المستوى الثاني عشر', now())
on conflict (n) do update set applied_at = now();
