-- ══════════════════════════════════════════════════════════
-- 288 · مكتبة بيان · R13: تعديلُ كتب الملاحظات في الدفعة 275 بجملٍ وكلمات
--
-- لماذا:
--   ① **إذنُ المالك (٢٨ نوفمبر):** تعديلُ كتب ملاحظات الدفعة `275` بعد أن شغّلها بنفسه، على ما عُرض عليه («أعدّل الكتب الثمانية بعده»)،
--   وبحكمه في `content-policy.md` §8: يُعدَّل الجملةُ والكلمة فقط. وهي تتمّةُ `282`–`285` بالطريقة نفسها (`EDIT_BRIEF.md`).
--   ② وفيها تعديلان يتبعان حكمين سابقين للمالك: صورُ الموسيقى في 2367 تصير أصواتاً كما في `280` (2445)، و«Earth Day» في 1541 تصير «spring» كما حذفتها مراجعةُ C3 من 1736.
--   ③ يُكتب في نصّ الكتاب وحده (`278`).
--   تُعدَّل 6 كتاباً: 24 تعديلاً في نصوصها و14 في أسئلتها. لكلّ تعديلٍ سببُه، ولكلّ رقمٍ مصحَّح مصدرُه:
--   · 1541 «The Vortex» — خطأ علمي: المحيط المتجمد الشمالي فيه جليد بحري لا أنهار جليدية؛ ومناسبة «Earth Day» تُستبدل بفصل؛ وتصحيح «Mrs. Matthew’s» والمسافة الزائدة والنقاط الخمس. والمشتّت الذي يذكر الأنهار الجليدية يُستبدل.
--        مصدر: https://nsidc.org/learn/parts-cryosphere/sea-ice/quick-facts-about-sea-ice
--   · 1887 «Food Chains» — الحوت الأزرق يأكل الكريل وليس مفترساً في قمة السلسلة، والحيتان القاتلة تصطاده وتصطاد القرش الأبيض أيضاً، فحُذف الحوت وصُحّحت جملة «لا يصطادها شيء»؛ وحُذفت الإحالات إلى صور غير موجودة، وعُدّل السؤال المبني على صورة الذئب والغزال والبلوطة.
--        مصدر: https://www.britannica.com/topic/apex-predator ; https://news.flinders.edu.au/blog/2022/02/01/first-records-of-orcas-hunting-largest-animals-on-earth/ ; https://www.fisheries.noaa.gov/species/blue-whale
--   · 1895 «Removing Dams to Help Fish and People» — سطر الجهة الراعية (NFWF) في آخر النص حشوٌ يُحذف؛ ولا شيء غيره.
--   · 1916 «What Is Robonaut?» — خبرٌ من 2011 يُقرأ كأنه اليوم؛ وقد عاد R2 إلى الأرض في مايو 2018 ولم يُختبر خارج المحطة. حُذفت جملة «currently aboard» ووُضعت الجمل المؤرّخة في الماضي، وعُدّل خياران وتعليلان تبعاً لذلك.
--        مصدر: https://www.space.com/40524-robonaut-returns-earth-after-seven-years.html ; https://ntrs.nasa.gov/api/citations/20190025367/downloads/20190025367.pdf
--        مصدر: https://www.airandspace.si.edu/air-and-space-quarterly/issue-14/nasa-robonaut
--        مصدر: https://www.space.com/40524-robonaut-returns-earth-after-seven-years.html
--        مصدر: https://www.space.com/robonaut-2-r2-humanoid-smithsonian-display
--   · 1946 «How Mountains Form» — كليمنجارو بركانٌ خامد لا منطفئ (قمّته Kibo خامدة)، فصُحّحت الكلمة والخيار والتعليل؛ وحُذفت الإحالة إلى صورة إفرست مع إبقاء المعلومة، وعُدّل تعليل السؤال. جمل أعمار الجبال صارت في القاعدة «very old / much younger» وهي صحيحة.
--        مصدر: https://volcano.si.edu/volcano.cfm?vn=222150 ; https://www.livescience.com/23421-kilimanjaro.html
--   · 2367 «Walking in the Wild» — جملة تسمّي قبائل بعينها (Mizos, Riangs, Chakmas) ثم تنسب إليها دخول المحمية للصيد، فحُذفت الأسماء والحاشية وصار الفاعل «people»؛ وصُحّحت «anti- poaching»؛ واستُبدل تشبيه الصباح بالأوركسترا و«medley» (موسيقى). كلام الحارس الحقيقي لم يُمسّ.
--   **حرّاس:** لا يُعدَّل كتابٌ فيه سؤالُ ضغطٍ أو حكم؛ وكلُّ عبارةٍ تُستبدل توجد مرّةً واحدة بالضبط؛ وفي آخر المعاملة كلُّ اقتباسٍ «…»
--   في شروح أسئلتها وكلُّ سطرِ ترتيبٍ في نصّ كتابه بعد التعديل، ولا نسخةَ قديمة في اختبارها — وإلّا لا يُكتب شيء.
--   **قابلٌ لإعادة التشغيل:** ما عُدّل يُعرف ويُترك.
-- ══════════════════════════════════════════════════════════

do $$
declare
  r record; v_body text; k int; v_done int := 0; v_skip int := 0; v_bad text;
  v_ids constant bigint[] := array[1541, 1887, 1895, 1916, 1946, 2367];
begin
  if exists (select 1 from items i join questions x on x.quiz_id = i.quiz_id and x.retired_at is null
              where i.lesson_id = any(v_ids) and x.kind in ('sentence','judge')) then
    raise exception 'في أحد الكتب سؤالُ ضغطٍ أو حكم — تعديلُ نصّه يُفسد مفاتيحه، لا يُكتب شيء';
  end if;

  -- ① نصوصُ الكتب
  for r in select * from (values
      (2281::bigint, 1541::bigint, '“Brriiiiiiiiiing ,”', '“Brriiiiiiiiiing,”'),
      (2281::bigint, 1541::bigint, 'until..... “Jamal!”', 'until... “Jamal!”'),
      (2281::bigint, 1541::bigint, 'causing the glaciers in the Arctic Ocean to melt', 'causing the sea ice in the Arctic Ocean to melt'),
      (2281::bigint, 1541::bigint, 'Mrs. Matthew’s door', 'Mrs. Matthews’ door'),
      (2281::bigint, 1541::bigint, 'passed out at school last Earth Day', 'passed out at school last spring'),
      (3030::bigint, 1887::bigint, 'Spiders make egg sacs like the one in this image.', 'Spiders make egg sacs.'),
      (3030::bigint, 1887::bigint, ' Look at the image of the wolf, the deer, and the acorn. This is a very simple way to think of the food chain.', ''),
      (3030::bigint, 1887::bigint, 'But this image only represents', 'But this only represents'),
      (3030::bigint, 1887::bigint, 'lions, blue whales, or great white sharks. These animals are too big to be hunted by anything else.', 'lions, or great white sharks. Few other animals hunt them.'),
      (3038::bigint, 1895::bigint, ' ----- These conservation efforts are supported by the National Fish and Wildlife Foundation (NFWF), which specializes in bringing together individuals, government agencies, nonprofit organizations, and corporations to restore our nation’s fish, wildlife, plants, and habitats for current and future generations.', ''),
      (3059::bigint, 1916::bigint, ' A Robonaut is currently aboard the International Space Station.', ''),
      (3059::bigint, 1916::bigint, 'The newest model is called Robonaut 2, or R2.', 'The second model is called Robonaut 2, or R2.'),
      (3059::bigint, 1916::bigint, 'First, R2 will stay in the Destiny laboratory. NASA sent equipment with R2 to see how well it works. That first stage of the test will make sure that R2 works as well in space as on Earth.', 'First, R2 stayed in the Destiny laboratory. NASA sent equipment with R2 to see how well it worked. That first stage of the test was to make sure that R2 worked as well in space as on Earth.'),
      (3059::bigint, 1916::bigint, 'NASA is not the only group benefiting from R2. NASA''s partner, General Motors, will benefit as well.', 'NASA was not the only group to benefit from R2. NASA''s partner, General Motors, benefited as well.'),
      (3059::bigint, 1916::bigint, 'GM plans to use the technology to make cars safer. GM also hopes to use', 'GM planned to use the technology to make cars safer. GM also hoped to use'),
      (3059::bigint, 1916::bigint, 'NASA is still deciding what the future holds for Robonaut. If the test inside the space station goes well, Robonaut could someday be tested outside the space station.', 'NASA was still deciding what the future held for Robonaut. If the test inside the space station went well, Robonaut could someday be tested outside the space station.'),
      (3059::bigint, 1916::bigint, 'Robonaut''s designers even have ideas', 'Robonaut''s designers even had ideas'),
      (3059::bigint, 1916::bigint, 'If testing goes well, who knows where Robonaut - or a better robot based on Robonaut - could end up?', 'Who knows where a better robot based on Robonaut could end up?'),
      (3132::bigint, 1946::bigint, 'is an extinct (/ek*stinkt/) volcano.', 'is a dormant (/dor*munt/) volcano.'),
      (3132::bigint, 1946::bigint, 'Look at the picture of Mount Everest. You’ll notice that there is snow on top of the mountain.', 'There is snow on top of Mount Everest.'),
      (4239::bigint, 2367::bigint, 'anti- poaching', 'anti-poaching'),
      (4239::bigint, 2367::bigint, ' Mizos, Riangs and Chakmas* live around Dampa. Sometimes, they enter the reserve for wood, or to fish or hunt animals, even though these activities are not allowed. *Mizos, Riangs and Chakmas are tribes native to the Northeast India.', ' Sometimes, people enter the reserve for wood, or to fish or hunt animals, even though these activities are not allowed.'),
      (4239::bigint, 2367::bigint, 'Morning dawns like an orchestra in perfect harmony, with all', 'Morning dawns with all'),
      (4239::bigint, 2367::bigint, 'In this lively medley, a forest guard', 'Among all these sounds, a forest guard')
    ) t(item, lesson, old, new)
  loop
    continue when r.item = 0;
    select body into v_body from items where id = r.item;
    if v_body is null or not exists (select 1 from items where id = r.item and lesson_id = r.lesson and kind = 'text') then
      raise exception 'الجزء % ليس نصّاً من الكتاب % — لا يُكتب شيء', r.item, r.lesson;
    end if;
    k := (length(v_body) - length(replace(v_body, r.old, ''))) / length(r.old);
    if k = 0 and (r.new = '' or strpos(v_body, r.new) > 0) then v_skip := v_skip + 1; continue; end if;
    if k <> 1 then raise exception 'الجزء %: «%» وُجدت % مرّة لا مرّة — لا يُكتب شيء', r.item, left(r.old, 60), k; end if;
    update items set body = replace(body, r.old, r.new) where id = r.item;
    v_done := v_done + 1;
  end loop;

  -- ② الأسئلة
  if not exists (select 1 from questions x join items i on i.quiz_id = x.quiz_id where x.id = 18202 and i.lesson_id = 1541) then
    raise exception 'السؤال 18202 ليس من الكتاب 1541 — لا يُكتب شيء'; end if;
  update options set body = 'In winter, more snow falls on New York.' where question_id = 18202 and body = 'In winter, the glaciers grow big again.';
  get diagnostics k = row_count;
  if k = 0 and not exists (select 1 from options where question_id = 18202 and body = 'In winter, more snow falls on New York.') then
    raise exception 'خيارُ السؤال 18202 ليس ما قيس — لا يُكتب شيء'; end if;
  if not exists (select 1 from questions x join items i on i.quiz_id = x.quiz_id where x.id = 20287 and i.lesson_id = 1887) then
    raise exception 'السؤال 20287 ليس من الكتاب 1887 — لا يُكتب شيء'; end if;
  select body into v_body from questions where id = 20287;
  k := (length(v_body) - length(replace(v_body, 'The picture of the wolf, the deer, and the acorn shows a food chain. What does it leave out of a real food chain?', ''))) / length('The picture of the wolf, the deer, and the acorn shows a food chain. What does it leave out of a real food chain?');
  if k = 1 then update questions set body = replace(body, 'The picture of the wolf, the deer, and the acorn shows a food chain. What does it leave out of a real food chain?', '"Smaller animals are eaten by slightly larger animals." This is only a small part of a real food chain. What does it leave out?') where id = 20287;
  elsif not (k = 0 and strpos(v_body, '"Smaller animals are eaten by slightly larger animals." This is only a small part of a real food chain. What does it leave out?') > 0) then
    raise exception 'نصُّ stem في السؤال 20287 ليس ما قيس (%) — لا يُكتب شيء', k; end if;
  if not exists (select 1 from questions x join items i on i.quiz_id = x.quiz_id where x.id = 20287 and i.lesson_id = 1887) then
    raise exception 'السؤال 20287 ليس من الكتاب 1887 — لا يُكتب شيء'; end if;
  update options set body = 'Small animals that get eaten.' where question_id = 20287 and body = 'Small animals, like the deer.';
  get diagnostics k = row_count;
  if k = 0 and not exists (select 1 from options where question_id = 20287 and body = 'Small animals that get eaten.') then
    raise exception 'خيارُ السؤال 20287 ليس ما قيس — لا يُكتب شيء'; end if;
  if not exists (select 1 from questions x join items i on i.quiz_id = x.quiz_id where x.id = 20287 and i.lesson_id = 1887) then
    raise exception 'السؤال 20287 ليس من الكتاب 1887 — لا يُكتب شيء'; end if;
  update options set body = 'Larger animals that hunt them.' where question_id = 20287 and body = 'Big animals that hunt, like the wolf.';
  get diagnostics k = row_count;
  if k = 0 and not exists (select 1 from options where question_id = 20287 and body = 'Larger animals that hunt them.') then
    raise exception 'خيارُ السؤال 20287 ليس ما قيس — لا يُكتب شيء'; end if;
  if not exists (select 1 from questions x join items i on i.quiz_id = x.quiz_id where x.id = 20287 and i.lesson_id = 1887) then
    raise exception 'السؤال 20287 ليس من الكتاب 1887 — لا يُكتب شيء'; end if;
  select explanation into v_body from question_keys where question_id = 20287;
  k := (length(v_body) - length(replace(v_body, 'But this image only represents', ''))) / length('But this image only represents');
  if k = 1 then update question_keys set explanation = replace(explanation, 'But this image only represents', 'But this only represents') where question_id = 20287;
  elsif not (k = 0 and strpos(v_body, 'But this only represents') > 0) then
    raise exception 'نصُّ why في السؤال 20287 ليس ما قيس (%) — لا يُكتب شيء', k; end if;
  if not exists (select 1 from questions x join items i on i.quiz_id = x.quiz_id where x.id = 20460 and i.lesson_id = 1916) then
    raise exception 'السؤال 20460 ليس من الكتاب 1916 — لا يُكتب شيء'; end if;
  update options set body = 'GM planned to use the technology for safer cars.' where question_id = 20460 and body = 'GM plans to use the technology for safer cars.';
  get diagnostics k = row_count;
  if k = 0 and not exists (select 1 from options where question_id = 20460 and body = 'GM planned to use the technology for safer cars.') then
    raise exception 'خيارُ السؤال 20460 ليس ما قيس — لا يُكتب شيء'; end if;
  if not exists (select 1 from questions x join items i on i.quiz_id = x.quiz_id where x.id = 20460 and i.lesson_id = 1916) then
    raise exception 'السؤال 20460 ليس من الكتاب 1916 — لا يُكتب شيء'; end if;
  select explanation into v_body from question_keys where question_id = 20460;
  k := (length(v_body) - length(replace(v_body, '«NASA is not the only group benefiting from R2.»', ''))) / length('«NASA is not the only group benefiting from R2.»');
  if k = 1 then update question_keys set explanation = replace(explanation, '«NASA is not the only group benefiting from R2.»', '«NASA was not the only group to benefit from R2.»') where question_id = 20460;
  elsif not (k = 0 and strpos(v_body, '«NASA was not the only group to benefit from R2.»') > 0) then
    raise exception 'نصُّ why في السؤال 20460 ليس ما قيس (%) — لا يُكتب شيء', k; end if;
  if not exists (select 1 from questions x join items i on i.quiz_id = x.quiz_id where x.id = 20460 and i.lesson_id = 1916) then
    raise exception 'السؤال 20460 ليس من الكتاب 1916 — لا يُكتب شيء'; end if;
  select body into v_body from questions where id = 20460;
  k := (length(v_body) - length(replace(v_body, 'NASA is not the only group to get something from R2.', ''))) / length('NASA is not the only group to get something from R2.');
  if k = 1 then update questions set body = replace(body, 'NASA is not the only group to get something from R2.', 'NASA was not the only group to get something from R2.') where id = 20460;
  elsif not (k = 0 and strpos(v_body, 'NASA was not the only group to get something from R2.') > 0) then
    raise exception 'نصُّ stem في السؤال 20460 ليس ما قيس (%) — لا يُكتب شيء', k; end if;
  if not exists (select 1 from questions x join items i on i.quiz_id = x.quiz_id where x.id = 20460 and i.lesson_id = 1916) then
    raise exception 'السؤال 20460 ليس من الكتاب 1916 — لا يُكتب شيء'; end if;
  select explanation into v_body from question_keys where question_id = 20460;
  k := (length(v_body) - length(replace(v_body, '«GM plans to use the technology to make cars safer.»', ''))) / length('«GM plans to use the technology to make cars safer.»');
  if k = 1 then update question_keys set explanation = replace(explanation, '«GM plans to use the technology to make cars safer.»', '«GM planned to use the technology to make cars safer.»') where question_id = 20460;
  elsif not (k = 0 and strpos(v_body, '«GM planned to use the technology to make cars safer.»') > 0) then
    raise exception 'نصُّ why في السؤال 20460 ليس ما قيس (%) — لا يُكتب شيء', k; end if;
  if not exists (select 1 from questions x join items i on i.quiz_id = x.quiz_id where x.id = 20461 and i.lesson_id = 1916) then
    raise exception 'السؤال 20461 ليس من الكتاب 1916 — لا يُكتب شيء'; end if;
  update options set body = 'Yes. NASA was still deciding the robot''s future.' where question_id = 20461 and body = 'Yes. NASA is still deciding the robot''s future.';
  get diagnostics k = row_count;
  if k = 0 and not exists (select 1 from options where question_id = 20461 and body = 'Yes. NASA was still deciding the robot''s future.') then
    raise exception 'خيارُ السؤال 20461 ليس ما قيس — لا يُكتب شيء'; end if;
  if not exists (select 1 from questions x join items i on i.quiz_id = x.quiz_id where x.id = 20461 and i.lesson_id = 1916) then
    raise exception 'السؤال 20461 ليس من الكتاب 1916 — لا يُكتب شيء'; end if;
  select explanation into v_body from question_keys where question_id = 20461;
  k := (length(v_body) - length(replace(v_body, '«NASA is still deciding what the future holds for Robonaut.»', ''))) / length('«NASA is still deciding what the future holds for Robonaut.»');
  if k = 1 then update question_keys set explanation = replace(explanation, '«NASA is still deciding what the future holds for Robonaut.»', '«NASA was still deciding what the future held for Robonaut.»') where question_id = 20461;
  elsif not (k = 0 and strpos(v_body, '«NASA was still deciding what the future held for Robonaut.»') > 0) then
    raise exception 'نصُّ why في السؤال 20461 ليس ما قيس (%) — لا يُكتب شيء', k; end if;
  if not exists (select 1 from questions x join items i on i.quiz_id = x.quiz_id where x.id = 20627 and i.lesson_id = 1946) then
    raise exception 'السؤال 20627 ليس من الكتاب 1946 — لا يُكتب شيء'; end if;
  update options set body = 'It is a dormant volcano, and snow stays on its top all year.' where question_id = 20627 and body = 'It is an extinct volcano, and snow stays on its top all year.';
  get diagnostics k = row_count;
  if k = 0 and not exists (select 1 from options where question_id = 20627 and body = 'It is a dormant volcano, and snow stays on its top all year.') then
    raise exception 'خيارُ السؤال 20627 ليس ما قيس — لا يُكتب شيء'; end if;
  if not exists (select 1 from questions x join items i on i.quiz_id = x.quiz_id where x.id = 20627 and i.lesson_id = 1946) then
    raise exception 'السؤال 20627 ليس من الكتاب 1946 — لا يُكتب شيء'; end if;
  select explanation into v_body from question_keys where question_id = 20627;
  k := (length(v_body) - length(replace(v_body, 'وهو «an extinct volcano»', ''))) / length('وهو «an extinct volcano»');
  if k = 1 then update question_keys set explanation = replace(explanation, 'وهو «an extinct volcano»', 'وهو «a dormant (/dor*munt/) volcano»') where question_id = 20627;
  elsif not (k = 0 and strpos(v_body, 'وهو «a dormant (/dor*munt/) volcano»') > 0) then
    raise exception 'نصُّ why في السؤال 20627 ليس ما قيس (%) — لا يُكتب شيء', k; end if;
  if not exists (select 1 from questions x join items i on i.quiz_id = x.quiz_id where x.id = 20629 and i.lesson_id = 1946) then
    raise exception 'السؤال 20629 ليس من الكتاب 1946 — لا يُكتب شيء'; end if;
  select explanation into v_body from question_keys where question_id = 20629;
  k := (length(v_body) - length(replace(v_body, 'الصورة مثالٌ للشرح: «Look at the picture of Mount Everest. You’ll notice that there is snow on top of the mountain.»', ''))) / length('الصورة مثالٌ للشرح: «Look at the picture of Mount Everest. You’ll notice that there is snow on top of the mountain.»');
  if k = 1 then update question_keys set explanation = replace(explanation, 'الصورة مثالٌ للشرح: «Look at the picture of Mount Everest. You’ll notice that there is snow on top of the mountain.»', 'المثال للشرح: «There is snow on top of Mount Everest.»') where question_id = 20629;
  elsif not (k = 0 and strpos(v_body, 'المثال للشرح: «There is snow on top of Mount Everest.»') > 0) then
    raise exception 'نصُّ why في السؤال 20629 ليس ما قيس (%) — لا يُكتب شيء', k; end if;

  -- ③ حارسُ آخر المعاملة
  select string_agg(x, ' · ') into v_bad from (
    select qt.lesson_id || ' س' || qt.qid || ': «' || left(qt.txt, 50) || '»' x from (
      select i.lesson_id, x.id qid, m[1] txt,
             lower(regexp_replace(translate(library_book_text(i.quiz_id), '’‘“”—–', $t$''""--$t$), '\s+', ' ', 'g')) nb
        from items i join questions x on x.quiz_id = i.quiz_id and x.retired_at is null
        join question_keys kk on kk.question_id = x.id
        cross join lateral regexp_matches(coalesce(kk.explanation, ''), '«([^»]+)»', 'g') m
       where i.lesson_id = any(v_ids)) qt
     where qt.txt ~ '[A-Za-z]' and exists (select 1 from regexp_split_to_table(lower(regexp_replace(translate(qt.txt, '’‘“”—–', $t$''""--$t$), '\s+', ' ', 'g')), '\s*(…|\.\.\.)\s*') f
                  where length(btrim(f, $t$ .,!?"'$t$)) > 3 and strpos(qt.nb, btrim(f, $t$ .,!?"'$t$)) = 0)
    union all
    select i.lesson_id || ' ترتيب ' || x.id || ': ' || left(o.body, 50)
      from items i join questions x on x.quiz_id = i.quiz_id and x.retired_at is null and x.kind = 'ordering'
      join options o on o.question_id = x.id
     where i.lesson_id = any(v_ids) and strpos(library_book_text(i.quiz_id), o.body) = 0
    union all
    select 'نسخةٌ قديمة في اختبار ' || i.lesson_id from passages p join items i on i.quiz_id = p.quiz_id
     where i.lesson_id = any(v_ids) and p.body is not null
  ) g;
  if v_bad is not null then raise exception 'لا يُكتب شيء: %', v_bad; end if;
  perform set_config('lib288.done', v_done || ' text edits, ' || v_skip || ' already done', true);
end $$;

insert into public.sql_log (n, title, applied_at)
values ('288', 'مكتبة بيان · R13: تعديلُ كتب الملاحظات في الدفعة 275 بجملٍ وكلمات', now())
on conflict (n) do update set applied_at = now();
