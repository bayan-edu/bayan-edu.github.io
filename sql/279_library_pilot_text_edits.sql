-- ══════════════════════════════════════════════════════════
-- 279 · مكتبة بيان: تجربةُ تعديل خمسة كتبٍ بجملٍ وكلمات — بدل حذفها (٢٨ نوفمبر ٢٠٢٦)
--
-- لماذا:
--   ① **سؤالُ المالك (٢٨ نوفمبر):** «هل يمكن التعديل على كتب الملاحظات إذا كان بها معلومات مفيدة؟» ثمّ «طبقها» بعد أن رأى
--      التعديلات قبلُ وبعدُ. وحكمُه المسجَّل في `content-policy.md` §8 (٢٦ نوفمبر): **يُعدَّل الجملةُ والكلمةُ وجنسُ الشخصيّة فقط**،
--      وما يحتاج إعادةَ مشهدٍ أو فكرةٍ يُحذف. فهذه خمسةُ كتبٍ من R13 بملاحظاتٍ من أنواعٍ مختلفة، تجربةً قبل التعميم.
--   ② **كلُّ رقمٍ من مصدر** (لا من الحفظ):
--      1803 «The Sun Heats Up» — سطحُ الشمس نحو 10,000°F (ناسا) لا 7,000؛ والبقعُ نحو 6,000°F (ناسا) لا 5,000؛
--           وذروةُ نشاط الشمس أعلنتها ناسا في أكتوبر 2024، أمّا 2009–2010 فكانا أدنى نشاطها.
--      1734 «The Volcano That Keeps Erupting» — ثورانُ كيلاويا الطويل دام 35 عاماً، 1983–2018 (هيئة المسح الجيولوجي الأمريكية)،
--           لا «has been erupting since 1983». ويتبعه سطرٌ في سؤال الترتيب 19380 ومفتاحُ سؤال العنوان 19382 وشرحاهما.
--      1860 «The Hawaiian Petrel» — يُحذف سطرُ الجهة الممولة من آخر النصّ؛ ليس من الكتاب.
--      1748 «Scientific Instruments» — تُحذف جملةُ «These lenses spread light rays apart…»: تناقض التي قبلها، فالعدسةُ المحدّبة تجمع الضوء.
--      1288 «Superstars of Science» — غودال توفّيت في ١ أكتوبر ٢٠٢٥ وهوكينغ في ٢٠١٨: أفعالُهما تصير ماضياً، و«Just ask Stephen Hawking»
--           تصير خبراً عنه، والثقوبُ السوداء «objects in space» لا «at the centers of galaxies». لا يُزاد على لسان أحدٍ قول.
--   ③ **يُكتب في نصّ الكتاب وحده** (`items.body`): منذ `278` هو النسخةُ الوحيدة. ونسخةُ 1803 القديمة في اختباره تُعرض على الحارس
--      بعد التعديل فيُفرَّغ (لا أسئلةَ ضغطٍ ولا حكمٍ فيه، وكلُّ اقتباسات أسئلته في نصّ الكتاب).
--   ④ **حرّاس:** كلُّ عبارةٍ تُستبدل يجب أن توجد بعددها المقيس بالضبط، وإلّا لا يُكتب شيء. وفي آخر المعاملة: كلُّ اقتباسٍ «…» في
--      شروح أسئلة الكتب الخمسة، وكلُّ سطرٍ في أسئلة ترتيبها، موجودٌ في نصّ كتابه بعد التعديل — وإلّا لا يُكتب شيء.
--   ⑤ **قابلٌ لإعادة التشغيل:** العبارةُ المستبدلة لا توجد ثانية، والجديدةُ موجودة ⇒ يُخبر ويمضي.
-- ══════════════════════════════════════════════════════════

do $$
declare
  r record; v_body text; n int; v_done int := 0; v_skip int := 0; v_bad text; v_q bigint;
begin
  for r in select * from (values
      -- 1803 · The Sun Heats Up
      (2832::bigint, 'the sun was extra active in 2009 and 2010.', 'the sun was extra active in 2024.'),
      (2832, 'The temperature at the surface is about 7,000 degrees Fahrenheit.', 'The temperature at the surface is about 10,000 degrees Fahrenheit.'),
      (2832, 'very hot—about 5,000 degrees Fahrenheit.', 'very hot—about 6,000 degrees Fahrenheit.'),
      -- 1734 · The Volcano That Keeps Erupting
      (2717, 'A volcano on the island of Hawaii has been erupting since 1983.', 'A volcano on the island of Hawaii erupted for 35 years, from 1983 to 2018.'),
      -- 1860 · The Hawaiian Petrel
      (2952, ' ----- These conservation efforts are supported by the National Fish and Wildlife Foundation (NFWF), which specializes in bringing together individuals, government agencies, nonprofit organizations, and corporations to restore our nation’s fish, wildlife, plants, and habitats for current and future generations.', ''),
      -- 1748 · Scientific Instruments
      (2731, ' These lenses spread light rays apart as they bend them.', ''),
      -- 1288 · Superstars of Science
      (1692, 'And nobody knows that better than Jane Goodall.', 'And nobody knew that better than Jane Goodall.'),
      (1692, 'She works to save them and their habitat.', 'She worked to save them and their habitat.'),
      (1692, 'for themselves," Goodall says.', 'for themselves," Goodall said.'),
      (1692, 'Just ask Stephen Hawking. He is a cosmologist,', 'Stephen Hawking studied them. He was a cosmologist,'),
      (1692, 'but Hawking has come up with big answers.', 'but Hawking came up with big answers.'),
      (1692, 'Hawking is a professor at the University of Cambridge', 'Hawking was a professor at the University of Cambridge'),
      (1692, 'Hawking has also made many discoveries about black holes, objects at the centers of galaxies with gravity',
             'Hawking also made many discoveries about black holes, objects in space with gravity'),
      (1692, 'Hawking suffers from a disease that affects his muscles. He is almost fully paralyzed and must use a wheelchair. But his disability has not kept him',
             'Hawking had a disease that affected his muscles. He was almost fully paralyzed and used a wheelchair. But his disability did not keep him')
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

  -- سؤالا كيلاويا: سطرُ الترتيب ومفتاحُ العنوان وشرحاهما
  update options set body = 'A volcano on the island of Hawaii erupted for 35 years, from 1983 to 2018.'
   where question_id = 19380 and body = 'A volcano on the island of Hawaii has been erupting since 1983.';
  update question_keys set explanation = replace(explanation, '«A volcano on the island of Hawaii has been erupting since 1983.»',
                                                              '«A volcano on the island of Hawaii erupted for 35 years, from 1983 to 2018.»')
   where question_id = 19380;
  update options set body = 'Kilauea erupted for 35 years, from 1983 to 2018.'
   where question_id = 19382 and body = 'Kilauea in Hawaii has been erupting since 1983.';
  update question_keys set explanation = 'الكتاب يبدأ بأن بركاناً في هاواي «erupted for 35 years, from 1983 to 2018» واسمه كيلاويا.'
   where question_id = 19382 and explanation like '%has been erupting since 1983%';

  -- نسخةُ 1803 القديمة في اختباره: تُعرض على الحارس فيُفرَّغ
  select quiz_id into v_q from items where lesson_id = 1803 and quiz_id is not null;
  update passages set body = library_book_text(v_q) where quiz_id = v_q and body is not null;

  -- حارسُ آخر المعاملة: الاقتباساتُ وأسطرُ الترتيب في نصّ كتابها
  select string_agg(x, ' · ') into v_bad from (
    select qi.lesson_id || ' س' || q.id || ': «' || left(m[1], 50) || '»' x
      from items qi join questions q on q.quiz_id = qi.quiz_id and q.retired_at is null
      join question_keys k on k.question_id = q.id
      cross join lateral regexp_matches(coalesce(k.explanation, ''), '«([^»]+)»', 'g') m
     where qi.lesson_id in (1803, 1734, 1860, 1748, 1288)
       and strpos(library_book_text(qi.quiz_id), m[1]) = 0
    union all
    select qi.lesson_id || ' ترتيب ' || q.id || ': ' || left(o.body, 50)
      from items qi join questions q on q.quiz_id = qi.quiz_id and q.retired_at is null and q.kind = 'ordering'
      join options o on o.question_id = q.id
     where qi.lesson_id in (1803, 1734, 1860, 1748, 1288)
       and strpos(library_book_text(qi.quiz_id), o.body) = 0
    union all
    select '1803: نسخةُ الاختبار لم تُفرَّغ' where exists (select 1 from passages where quiz_id = v_q and body is not null)
    union all
    select 'كيلاويا: ' || q.id || ' لم يُعدَّل' from questions q
     where q.id in (19380, 19382)
       and exists (select 1 from options o where o.question_id = q.id and o.body like '%has been erupting since 1983%')
  ) g;
  if v_bad is not null then
    raise exception 'لا يُكتب شيء: %', v_bad;
  end if;
  perform set_config('lib279.done', v_done || ' edits, ' || v_skip || ' already done', true);
end $$;

insert into public.sql_log (n, title, applied_at)
values ('279', 'مكتبة بيان: تجربةُ تعديل خمسة كتبٍ بجملٍ وكلمات — بدل حذفها', now())
on conflict (n) do update set applied_at = now();
