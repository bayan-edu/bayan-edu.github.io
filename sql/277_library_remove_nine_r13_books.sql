-- ══════════════════════════════════════════════════════════
-- 277 · حذفُ تسعة كتبٍ من مكتبة بيان نهائياً — تركها الوكلاءُ عند تحويل أسئلة المستوى الثالث عشر (٢٨ نوفمبر ٢٠٢٦)
--
-- لماذا:
--   ① **حكمُ المالك (٢٨ نوفمبر):** «احذف التسعة المتروكين» — بعد أن عُرضت عليه بعللها في تقرير R13. والتسعةُ مستوردة،
--      في R13، غير منشورة، ولم تُمسّ أسئلتُها في `269`–`276`:
--      1245 · 1249 · 1253 · 1837 — كتابةُ متعلّمين لم تُصحَّح (وفي 1249 خرافةٌ تُقدَّم حقيقة).
--      1363 «Literature: The Dream and Other Stories» — مسحٌ مكسور، وشروحُ معجمٍ ورؤوسُ صفحاتٍ داخل الجمل.
--      2115 «Reading: The Little Prince» — مسحٌ سقطت منه أسطرٌ في نحو ثلاثين موضعاً، ويبدو نسخةً حرفيّةً من ترجمةٍ حديثة.
--      2489 «The Tale of the Toilet» — تعليماتُ لعبةٍ لوحيّة من الكتاب المطبوع، ونكاتٌ عن الفضلات.
--      1805 «Venus Crosses the Sun» — مقتطفٌ مقطوع: جوابٌ بلا سؤال، وقائمةٌ موعودة لا تأتي.
--      2004 «The Latest Buzz» — جدولُ كافيين مفكَّكٌ داخل الفقرة الأولى، وعلاماتٌ تجاريّة.
--   ② وقاعدتُه المسجَّلة في `content-policy.md` §٨: كتابٌ يحتاج إعادةَ كتابةٍ يُحذف ولا يُعدَّل.
--   ③ **ما يُحذف:** الدروسُ وبنودُها واختباراتُها وأسئلتُها وخياراتُها ومفاتيحُها ومقاطعُها وروابطُها بالبطاقات،
--      ومعها كلُّ بطاقةٍ لا كتابَ لها غيرها ولم يراجعها طالب ولا يشير إليها سؤال (طلبُ المالك في `233`).
--   ④ **حرّاسٌ قبل الحذف** كحرّاس `228`–`268`: أيُّ حارسٍ يسقط ⇐ لا يُحذف شيء.
--   ⑤ **قابلٌ لإعادة التشغيل:** ما حُذف لا يوجد، فالإعادةُ تُخبر وتمضي.
--   ⑥ **وسطرٌ لـ`275`:** كُتب ولم يُطبَّق — أوقفه نظامُ أمانٍ آليّ في منتصف إرساله، ولم يُكتب منه شيء. يُسجَّل ثقباً موصوفاً
--      حتى يُحكم فيه، فلا يُحجز رقمُه مرّتين ولا يُبحث عنه.
-- ══════════════════════════════════════════════════════════

do $$
declare
  v_ids   constant bigint[] := array[1245, 1249, 1253, 1363, 1805, 1837, 2004, 2115, 2489];
  v_left  int;
  v_quiz  bigint[];
  v_cards bigint[];
  v_bad   text;
  v_q int; v_l int; v_c int := 0;
begin
  select count(*) into v_left from lessons where id = any(v_ids);
  if v_left = 0 then
    raise notice 'حُذفت الكتب التسعة من قبل'; return;
  end if;
  if v_left <> 9 then
    raise exception 'بقي % كتاباً من تسعة — حذفٌ جزئيٌّ سابق؟ لا يُحذف شيء', v_left;
  end if;
  if (select count(*) from lessons where (id, title) in (
        (1245, 'The Mango Tree'), (1249, 'Dragonfly in Details'), (1253, 'The Dream Journey'),
        (1363, 'Literature: The Dream and Other Stories'), (1805, 'Venus Crosses the Sun'),
        (1837, 'The Brave Penguin Blink and the Warming World'), (2004, 'The Latest Buzz'),
        (2115, 'Reading: The Little Prince'), (2489, 'The Tale of the Toilet'))) <> 9 then
    raise exception 'عنوانُ درسٍ من التسعة ليس ما قيس — لا يُحذف شيء';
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
  if v_q <> 9 or v_l <> 9 then
    raise exception 'حُذف % اختباراً و% درساً لا ٩ و٩ — لا يُحذف شيء', v_q, v_l;
  end if;
  -- ثمّ البطاقاتُ التي صارت بلا كتاب
  if v_cards is not null then
    delete from cards where id = any(v_cards);
    get diagnostics v_c = row_count;
  end if;
  perform set_config('c3.removed', v_l || ' books · ' || v_c || ' cards', true);
end $$;

insert into public.sql_log (n, title, applied_at, note)
values ('275', 'مكتبة بيان · المستوى الثالث عشر (الدفعة السابعة): أسئلةُ الضغط والحكم تصير اختياراً من متعدّد', null,
        'لم يُطبَّق (٢٨ نوفمبر ٢٠٢٦): أوقفه نظامُ أمانٍ آليّ في منتصف إرساله، ولم يُكتب منه شيء. ينتظر حكمَ المالك في كتبه التسعة.')
on conflict (n) do nothing;

insert into public.sql_log (n, title, applied_at)
values ('277', 'حذفُ تسعة كتبٍ من مكتبة بيان نهائياً — تركها الوكلاءُ عند تحويل أسئلة المستوى الثالث عشر', now())
on conflict (n) do update set applied_at = now();
