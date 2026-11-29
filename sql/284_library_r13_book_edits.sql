-- ══════════════════════════════════════════════════════════
-- 284 · مكتبة بيان · R13: تعديلُ كتب الملاحظات بجملٍ وكلمات (٣ من ٤)
--
-- لماذا:
--   ① **إذنُ المالك (٢٨ نوفمبر):** «نعم، امضِ» — في كتب ملاحظات R13: تُفحص قيمتُها العلمية، ويُعدَّل منها ما يكفيه تعديلُ جملةٍ أو كلمة،
--   ويُعرض عليه ما يحتاج حذفاً. وهذا على حكمه في `content-policy.md` §8: يُعدَّل الجملةُ والكلمةُ وجنسُ الشخصيّة فقط، وتجربةُ `279`–`280`.
--   ② كتبها وكلاءُ مراجعةٍ على دليلٍ واحد (`EDIT_BRIEF.md`): كلُّ رقمٍ مصحَّح من مصدرٍ بحثوا عنه، ولا كلامَ يُزاد على لسان أحد،
--   وكلُّ سؤالٍ يقوم على جملةٍ تغيّرت عُدّل معها. وتحقّق كلُّ وكيلٍ بنصٍّ برمجيّ من أنّ العبارات توجد مرّةً واحدة وأنّ الاقتباسات باقية.
--   ③ يُكتب في نصّ الكتاب وحده (`278`).
--   تُعدَّل 10 كتاباً: 32 تعديلاً في نصوصها و28 في أسئلتها. لكلّ تعديلٍ سببُه، ولكلّ رقمٍ مصحَّح مصدرُه:
--   · 1978 «What Is Antarctica?» — أرقام قديمة أو خاطئة: أعلى حرارة صارت 18.3 م (2020) وأدنى حرارة الرسمية −89.2 م، ومتوسط الشتاء −34.4 لا يثبت فحُذف؛ والستة الأشهر من النهار والليل لا تصح إلا عند القطب؛ وعدد النيازك صار أكثر من بقية العالم؛ وقمر ICESat انتهى فصار بصيغة الماضي.
--        مصدر: https://wmo.int/asu-map?map=Temp_020
--        مصدر: https://wmo.int/news/media-centre/wmo-verifies-one-temperature-record-antarctic-continent-and-rejects-another
--        مصدر: https://www.nesdis.noaa.gov/news/nighttime-begins-the-south-pole-no-sunrise-the-next-six-months
--        مصدر: https://earth.gsfc.nasa.gov/cryo/missions/icesat
--        مصدر: https://uwaterloo.ca/wat-on-earth/news/antarctic-search-meteorites
--   · 1243 «Ajay of Agumbe and the Signal Snake» — بقايا قائمة نقطية وجملة BPM («heartbeats» خطأ: النبضات نبضات الجهاز) فحُذفت، وعنوان «Meet Ajay Giri» ملتصق بالنص فحُذف، وعدد الأفاعي صار أكثر من 4,000، ووظيفة أجاي لا يُعرف أنها حالية فصارت «has worked as».
--        مصدر: https://www.reptile-database.com/db-info/SpeciesStat.html
--        مصدر: https://theinterviewportal.com/2019/07/27/king-cobra-conservationist-interview/
--   · 1746 «Recycling & Conservation: Recycling -- How It Works» — نسبة تدوير العلب في أمريكا 43% (2023) لا «أكثر من النصف» فصُحّحت، وجملة «People are not the only ones» تجعل الشركات غير ناس فصيغت، وجملة المصباح أربع ساعات أرقامها متضاربة بين المصادر فحُذفت.
--        مصدر: https://aluminum.org/news/amid-recycling-rate-decline-aluminum-beverage-can-remains-most-recycled-drinks-package
--   · 927 «A Final Journey» — ارتفاع هابل اليوم نحو 300 ميل ودورته 95 دقيقة بحسب ناسا فصُحّحا مع خيارات الأسئلة، و«in the end of 2021» صارت «at the end». كلام كين كاربنتر باقٍ كما هو.
--        مصدر: https://science.nasa.gov/mission/hubble/overview/about-hubble/hubble-by-the-numbers/
--        مصدر: https://science.nasa.gov/mission/hubble/overview/about-hubble/hubble-by-the-numbers/
--   · 2405 «What Is Earth?» — حرارة اللب الداخلي نحو 5,200 م (9,392 ف) لا 12,000 ف فصُحّحت.
--        مصدر: https://education.nationalgeographic.org/resource/core/
--   · 956 «Loopy Loops» — «فجوات تصل آلاف الأميال بين كل حلقتين» غير صحيح (الحلقات C وB متصلة، وفجوات الأقمار داخل الحلقة A) فصارت «gaps in Saturn’s rings»، وقطر زحل 74,897 ميلاً بحسب ناسا، وأصلحت «Cassini ’s» و«Boom !» وزمن «had discovered». كلام جف كوزي باقٍ كما هو.
--        مصدر: https://science.nasa.gov/saturn/facts/
--   · 1782 «Different Types of Galaxies» — النسب خاطئة: جعل الإهليلجية الأكثر شيوعاً (60%) واللولبية 20%، والمرصود أن اللولبية أكثر، وNASA تقول إن الإهليلجية أقل شيوعاً منها. صُحّحت جملتا الشيوع وحُذفت النسب التي لا مصدر لها (ومنها «الأكبر» ونسبة غير المنتظمة).
--        مصدر: https://www.nationalgeographic.com/science/article/galaxies
--        مصدر: https://science.nasa.gov/universe/galaxies/types/
--   · 1859 «The Atacama Desert» — رقم الحرارة 104℉ (40°م) مبالغ فيه لأتاكاما (المتوسط الصيفي نحو 18–19°م)، فحُذفت جملة الأرقام وبقي وصف التقلّب. و«arctic front» خطأ في نصف الكرة الجنوبي فصار «cold front»، وأمطار 2012 لم تثبت فبقيت 2015.
--        مصدر: https://www.britannica.com/place/Atacama-Desert
--        مصدر: https://science.nasa.gov/earth/earth-observatory/rare-snow-in-atacama-desert-chile-51312/
--        مصدر: https://www.nationalgeographic.com/science/article/151103-atacama-desert-flower-bloom-el-nino
--   · 1853 «Now Hear This!» — الخاتمة تمدح إخفاء الأطفال الهاتف عن المعلمين بنغمة لا يسمعها الكبار («some smart kids have found a way to turn the tables on adults») وهي مؤرّخة («Many kids are now using»). هي فقرة ختامية لا موضوع الكتاب (موضوعه التردد والسمع)، فحُذفت جملها، وانتهى النص عند «but kids can!»، وأعيد سؤالان كانا عليها.
--   · 907 «How They Cloned A Sheep» — لا تمسّه قاعدة في السياسة: الاستنساخ ليس نشوء نوع من نوع (حكم G3) ولا شيئاً مستثنى، والنص خطوات علمية صحيحة. أُصلحت مسافة ناقصة «4.The».
--   **تُعرض على المالك للحذف، ولا تُمسّ هنا:** 2580 «Plants that Heal» · 2574 «Jadav and the Tree-Place»
--   **حرّاس:** لا يُعدَّل كتابٌ فيه سؤالُ ضغطٍ أو حكم؛ وكلُّ عبارةٍ تُستبدل توجد مرّةً واحدة بالضبط؛ وفي آخر المعاملة كلُّ اقتباسٍ «…»
--   في شروح أسئلتها وكلُّ سطرِ ترتيبٍ في نصّ كتابه بعد التعديل، ولا نسخةَ قديمة في اختبارها — وإلّا لا يُكتب شيء.
--   **قابلٌ لإعادة التشغيل:** ما عُدّل يُعرف ويُترك.
-- ══════════════════════════════════════════════════════════

do $$
declare
  r record; v_body text; k int; v_done int := 0; v_skip int := 0; v_bad text;
  v_ids constant bigint[] := array[1978, 1243, 1746, 927, 2405, 956, 1782, 1859, 1853, 907];
begin
  if exists (select 1 from items i join questions x on x.quiz_id = i.quiz_id and x.retired_at is null
              where i.lesson_id = any(v_ids) and x.kind in ('sentence','judge')) then
    raise exception 'في أحد الكتب سؤالُ ضغطٍ أو حكم — تعديلُ نصّه يُفسد مفاتيحه، لا يُكتب شيء';
  end if;

  -- ① نصوصُ الكتب
  for r in select * from (values
      (3164::bigint, 1978::bigint, ' The average temperature in Antarctica in the winter is minus 34.4 Celcius (minus 30 degrees Fahrenheit).', ''),
      (3164::bigint, 1978::bigint, 'minus 89.4 C (minus 129 F)', 'minus 89.2 C (minus 128.6 F)'),
      (3164::bigint, 1978::bigint, 'was 15 C (59 F)', 'was 18.3 C (64.9 F)'),
      (3164::bigint, 1978::bigint, 'Antarctica has six months of daylight in its summer and six months of darkness in its winter.', 'At the South Pole, there are six months of daylight in summer and six months of darkness in winter.'),
      (3164::bigint, 1978::bigint, 'One tool that NASA uses is', 'One tool that NASA has used is'),
      (3164::bigint, 1978::bigint, 'Using ICESat, NASA can measure', 'Using ICESat, NASA could measure'),
      (3164::bigint, 1978::bigint, 'ICESat also helps NASA understand', 'ICESat also helped NASA understand'),
      (3164::bigint, 1978::bigint, 'The number of meteorites found in Antarctica is equal to the number of meteorites found in the rest of the world combined.', 'More meteorites have been found in Antarctica than in the rest of the world combined.'),
      (1647::bigint, 1243::bigint, ' · The snake’s BPM (heartbeats per minute) from which we can calculate its body temperature. · ·', ''),
      (1647::bigint, 1243::bigint, 'Of the 3,000 species of snakes', 'Of the more than 4,000 species of snakes'),
      (1647::bigint, 1243::bigint, 'Meet Ajay Giri Ajay grew up', 'Ajay grew up'),
      (1647::bigint, 1243::bigint, 'Ajay is Field Director of the', 'Ajay has worked as Field Director of the'),
      (2729::bigint, 1746::bigint, 'People are not the only ones who recycle.', 'Homes are not the only places where people recycle.'),
      (2729::bigint, 1746::bigint, 'More than half of all aluminum soda cans in the United States get recycled.', 'In the United States, more than 4 out of every 10 aluminum cans get recycled.'),
      (2729::bigint, 1746::bigint, ' The amount of energy saved by one single 12-ounce soda could light a bulb for almost 4 hours!', ''),
      (1332::bigint, 927::bigint, 'a full orbit every 97 minutes', 'a full orbit every 95 minutes'),
      (1332::bigint, 927::bigint, 'It is in orbit 350 miles above Earth.', 'It is in orbit about 300 miles above Earth.'),
      (1332::bigint, 927::bigint, 'launched in the end of 2021', 'launched at the end of 2021'),
      (4277::bigint, 2405::bigint, 'about 12,000 degrees Fahrenheit', 'about 9,400 degrees Fahrenheit'),
      (1383::bigint, 956::bigint, 'By 2008, Cassini discovered', 'By 2008, Cassini had discovered'),
      (1383::bigint, 956::bigint, 'There are huge gaps of up to thousands of miles between each of Saturn’s rings.', 'There are gaps in Saturn’s rings.'),
      (1383::bigint, 956::bigint, 'Cassini ’s', 'Cassini’s'),
      (1383::bigint, 956::bigint, 'is 74,975 miles', 'is about 74,897 miles'),
      (1383::bigint, 956::bigint, 'Boom !', 'Boom!'),
      (2811::bigint, 1782::bigint, 'About 20% of all galaxies are spirals.', 'Most of the galaxies scientists have observed are spirals.'),
      (2811::bigint, 1782::bigint, 'Elliptical galaxies are the largest and most common galaxies observed. They make up about 60% of all galaxies.', 'Elliptical galaxies are less common than spiral galaxies.'),
      (2811::bigint, 1782::bigint, ' About 20% of all galaxies are irregular galaxies.', ''),
      (2951::bigint, 1859::bigint, ' During the day, it can be over 104℉… but it can fall down to 40℉ at night!', ''),
      (2951::bigint, 1859::bigint, 'an arctic front', 'a cold front'),
      (2951::bigint, 1859::bigint, 'heavy rainfall in 2012 and 2015 brought', 'heavy rainfall in 2015 brought'),
      (2945::bigint, 1853::bigint, E' Howard Stapleton''s invention may have won him a prize, but some smart kids have found a way to turn the tables on adults. Many kids are now using a similar high-pitched buzz as a cell phone ring tone, known as the "Mosquito tone" or "Teen Buzz."\n\nIf the phone rings when it shouldn''t—like in the middle of science class—only kids can hear it. Teachers and parents are deaf to the Mosquito tone. Now you know the secret of the Mosquito tone. But beware: that''s the kind of fact you just might miss if you''re talking on the phone during science class!', ''),
      (1286::bigint, 907::bigint, '4.The egg', '4. The egg')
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
  if not exists (select 1 from questions x join items i on i.quiz_id = x.quiz_id where x.id = 20817 and i.lesson_id = 1978) then
    raise exception 'السؤال 20817 ليس من الكتاب 1978 — لا يُكتب شيء'; end if;
  update options set body = 'Minus 89.2 C.' where question_id = 20817 and body = 'Minus 89.4 C.';
  get diagnostics k = row_count;
  if k = 0 and not exists (select 1 from options where question_id = 20817 and body = 'Minus 89.2 C.') then
    raise exception 'خيارُ السؤال 20817 ليس ما قيس — لا يُكتب شيء'; end if;
  if not exists (select 1 from questions x join items i on i.quiz_id = x.quiz_id where x.id = 20817 and i.lesson_id = 1978) then
    raise exception 'السؤال 20817 ليس من الكتاب 1978 — لا يُكتب شيء'; end if;
  update options set body = 'Minus 128.6 C.' where question_id = 20817 and body = 'Minus 129 C.';
  get diagnostics k = row_count;
  if k = 0 and not exists (select 1 from options where question_id = 20817 and body = 'Minus 128.6 C.') then
    raise exception 'خيارُ السؤال 20817 ليس ما قيس — لا يُكتب شيء'; end if;
  if not exists (select 1 from questions x join items i on i.quiz_id = x.quiz_id where x.id = 20817 and i.lesson_id = 1978) then
    raise exception 'السؤال 20817 ليس من الكتاب 1978 — لا يُكتب شيء'; end if;
  update options set body = 'Minus 18.3 C.' where question_id = 20817 and body = 'Minus 34.4 C.';
  get diagnostics k = row_count;
  if k = 0 and not exists (select 1 from options where question_id = 20817 and body = 'Minus 18.3 C.') then
    raise exception 'خيارُ السؤال 20817 ليس ما قيس — لا يُكتب شيء'; end if;
  if not exists (select 1 from questions x join items i on i.quiz_id = x.quiz_id where x.id = 20817 and i.lesson_id = 1978) then
    raise exception 'السؤال 20817 ليس من الكتاب 1978 — لا يُكتب شيء'; end if;
  select explanation into v_body from question_keys where question_id = 20817;
  k := (length(v_body) - length(replace(v_body, '(المتوسط والأدنى والأعلى)', ''))) / length('(المتوسط والأدنى والأعلى)');
  if k = 1 then update question_keys set explanation = replace(explanation, '(المتوسط والأدنى والأعلى)', '(الأدنى والأعلى)') where question_id = 20817;
  elsif not (k = 0 and strpos(v_body, '(الأدنى والأعلى)') > 0) then
    raise exception 'نصُّ why في السؤال 20817 ليس ما قيس (%) — لا يُكتب شيء', k; end if;
  if not exists (select 1 from questions x join items i on i.quiz_id = x.quiz_id where x.id = 20817 and i.lesson_id = 1978) then
    raise exception 'السؤال 20817 ليس من الكتاب 1978 — لا يُكتب شيء'; end if;
  select explanation into v_body from question_keys where question_id = 20817;
  k := (length(v_body) - length(replace(v_body, 'minus 89.4 C (minus 129 F)', ''))) / length('minus 89.4 C (minus 129 F)');
  if k = 1 then update question_keys set explanation = replace(explanation, 'minus 89.4 C (minus 129 F)', 'minus 89.2 C (minus 128.6 F)') where question_id = 20817;
  elsif not (k = 0 and strpos(v_body, 'minus 89.2 C (minus 128.6 F)') > 0) then
    raise exception 'نصُّ why في السؤال 20817 ليس ما قيس (%) — لا يُكتب شيء', k; end if;
  if not exists (select 1 from questions x join items i on i.quiz_id = x.quiz_id where x.id = 20819 and i.lesson_id = 1978) then
    raise exception 'السؤال 20819 ليس من الكتاب 1978 — لا يُكتب شيء'; end if;
  select body into v_body from questions where id = 20819;
  k := (length(v_body) - length(replace(v_body, 'Why does Antarctica have six months of darkness?', ''))) / length('Why does Antarctica have six months of darkness?');
  if k = 1 then update questions set body = replace(body, 'Why does Antarctica have six months of darkness?', 'Why is Antarctica dark in winter?') where id = 20819;
  elsif not (k = 0 and strpos(v_body, 'Why is Antarctica dark in winter?') > 0) then
    raise exception 'نصُّ stem في السؤال 20819 ليس ما قيس (%) — لا يُكتب شيء', k; end if;
  if not exists (select 1 from questions x join items i on i.quiz_id = x.quiz_id where x.id = 17598 and i.lesson_id = 1243) then
    raise exception 'السؤال 17598 ليس من الكتاب 1243 — لا يُكتب شيء'; end if;
  select body into v_body from questions where id = 17598;
  k := (length(v_body) - length(replace(v_body, 'Of the 3,000 kinds of snakes', ''))) / length('Of the 3,000 kinds of snakes');
  if k = 1 then update questions set body = replace(body, 'Of the 3,000 kinds of snakes', 'Of the more than 4,000 kinds of snakes') where id = 17598;
  elsif not (k = 0 and strpos(v_body, 'Of the more than 4,000 kinds of snakes') > 0) then
    raise exception 'نصُّ stem في السؤال 17598 ليس ما قيس (%) — لا يُكتب شيء', k; end if;
  if not exists (select 1 from questions x join items i on i.quiz_id = x.quiz_id where x.id = 17598 and i.lesson_id = 1243) then
    raise exception 'السؤال 17598 ليس من الكتاب 1243 — لا يُكتب شيء'; end if;
  select explanation into v_body from question_keys where question_id = 17598;
  k := (length(v_body) - length(replace(v_body, '«Of the 3,000 species', ''))) / length('«Of the 3,000 species');
  if k = 1 then update question_keys set explanation = replace(explanation, '«Of the 3,000 species', '«Of the more than 4,000 species') where question_id = 17598;
  elsif not (k = 0 and strpos(v_body, '«Of the more than 4,000 species') > 0) then
    raise exception 'نصُّ why في السؤال 17598 ليس ما قيس (%) — لا يُكتب شيء', k; end if;
  if not exists (select 1 from questions x join items i on i.quiz_id = x.quiz_id where x.id = 19451 and i.lesson_id = 1746) then
    raise exception 'السؤال 19451 ليس من الكتاب 1746 — لا يُكتب شيء'; end if;
  update options set body = 'It gives them paper for new boxes.' where question_id = 19451 and body = 'It gives them light for four hours.';
  get diagnostics k = row_count;
  if k = 0 and not exists (select 1 from options where question_id = 19451 and body = 'It gives them paper for new boxes.') then
    raise exception 'خيارُ السؤال 19451 ليس ما قيس — لا يُكتب شيء'; end if;
  if not exists (select 1 from questions x join items i on i.quiz_id = x.quiz_id where x.id = 15497 and i.lesson_id = 927) then
    raise exception 'السؤال 15497 ليس من الكتاب 927 — لا يُكتب شيء'; end if;
  update options set body = '30 miles.' where question_id = 15497 and body = '35 miles.';
  get diagnostics k = row_count;
  if k = 0 and not exists (select 1 from options where question_id = 15497 and body = '30 miles.') then
    raise exception 'خيارُ السؤال 15497 ليس ما قيس — لا يُكتب شيء'; end if;
  if not exists (select 1 from questions x join items i on i.quiz_id = x.quiz_id where x.id = 15497 and i.lesson_id = 927) then
    raise exception 'السؤال 15497 ليس من الكتاب 927 — لا يُكتب شيء'; end if;
  update options set body = 'About 300 miles.' where question_id = 15497 and body = '350 miles.';
  get diagnostics k = row_count;
  if k = 0 and not exists (select 1 from options where question_id = 15497 and body = 'About 300 miles.') then
    raise exception 'خيارُ السؤال 15497 ليس ما قيس — لا يُكتب شيء'; end if;
  if not exists (select 1 from questions x join items i on i.quiz_id = x.quiz_id where x.id = 15497 and i.lesson_id = 927) then
    raise exception 'السؤال 15497 ليس من الكتاب 927 — لا يُكتب شيء'; end if;
  update options set body = '95 miles.' where question_id = 15497 and body = '97 miles.';
  get diagnostics k = row_count;
  if k = 0 and not exists (select 1 from options where question_id = 15497 and body = '95 miles.') then
    raise exception 'خيارُ السؤال 15497 ليس ما قيس — لا يُكتب شيء'; end if;
  if not exists (select 1 from questions x join items i on i.quiz_id = x.quiz_id where x.id = 15497 and i.lesson_id = 927) then
    raise exception 'السؤال 15497 ليس من الكتاب 927 — لا يُكتب شيء'; end if;
  select explanation into v_body from question_keys where question_id = 15497;
  k := (length(v_body) - length(replace(v_body, '«It is in orbit 350 miles above Earth.»', ''))) / length('«It is in orbit 350 miles above Earth.»');
  if k = 1 then update question_keys set explanation = replace(explanation, '«It is in orbit 350 miles above Earth.»', '«It is in orbit about 300 miles above Earth.»') where question_id = 15497;
  elsif not (k = 0 and strpos(v_body, '«It is in orbit about 300 miles above Earth.»') > 0) then
    raise exception 'نصُّ why في السؤال 15497 ليس ما قيس (%) — لا يُكتب شيء', k; end if;
  if not exists (select 1 from questions x join items i on i.quiz_id = x.quiz_id where x.id = 15498 and i.lesson_id = 927) then
    raise exception 'السؤال 15498 ليس من الكتاب 927 — لا يُكتب شيء'; end if;
  update options set body = 'Hubble makes a full orbit every 95 minutes.' where question_id = 15498 and body = 'Hubble makes a full orbit every 97 minutes.';
  get diagnostics k = row_count;
  if k = 0 and not exists (select 1 from options where question_id = 15498 and body = 'Hubble makes a full orbit every 95 minutes.') then
    raise exception 'خيارُ السؤال 15498 ليس ما قيس — لا يُكتب شيء'; end if;
  if not exists (select 1 from questions x join items i on i.quiz_id = x.quiz_id where x.id = 15500 and i.lesson_id = 927) then
    raise exception 'السؤال 15500 ليس من الكتاب 927 — لا يُكتب شيء'; end if;
  update options set body = 'It goes around Earth every 95 minutes.' where question_id = 15500 and body = 'It goes around Earth every 97 minutes.';
  get diagnostics k = row_count;
  if k = 0 and not exists (select 1 from options where question_id = 15500 and body = 'It goes around Earth every 95 minutes.') then
    raise exception 'خيارُ السؤال 15500 ليس ما قيس — لا يُكتب شيء'; end if;
  if not exists (select 1 from questions x join items i on i.quiz_id = x.quiz_id where x.id = 15678 and i.lesson_id = 956) then
    raise exception 'السؤال 15678 ليس من الكتاب 956 — لا يُكتب شيء'; end if;
  update options set body = 'Small moons in the gaps in the rings.' where question_id = 15678 and body = 'Small moons in the gaps between the rings.';
  get diagnostics k = row_count;
  if k = 0 and not exists (select 1 from options where question_id = 15678 and body = 'Small moons in the gaps in the rings.') then
    raise exception 'خيارُ السؤال 15678 ليس ما قيس — لا يُكتب شيء'; end if;
  if not exists (select 1 from questions x join items i on i.quiz_id = x.quiz_id where x.id = 15681 and i.lesson_id = 956) then
    raise exception 'السؤال 15681 ليس من الكتاب 956 — لا يُكتب شيء'; end if;
  update options set body = 'Yes. Cassini found no gaps in any of the rings.' where question_id = 15681 and body = 'Yes. Cassini found no gaps between any of the rings.';
  get diagnostics k = row_count;
  if k = 0 and not exists (select 1 from options where question_id = 15681 and body = 'Yes. Cassini found no gaps in any of the rings.') then
    raise exception 'خيارُ السؤال 15681 ليس ما قيس — لا يُكتب شيء'; end if;
  if not exists (select 1 from questions x join items i on i.quiz_id = x.quiz_id where x.id = 20100 and i.lesson_id = 1859) then
    raise exception 'السؤال 20100 ليس من الكتاب 1859 — لا يُكتب شيء'; end if;
  select explanation into v_body from question_keys where question_id = 20100;
  k := (length(v_body) - length(replace(v_body, '«heavy rainfall in 2012 and 2015 brought some flooding to the area»', ''))) / length('«heavy rainfall in 2012 and 2015 brought some flooding to the area»');
  if k = 1 then update question_keys set explanation = replace(explanation, '«heavy rainfall in 2012 and 2015 brought some flooding to the area»', '«heavy rainfall in 2015 brought some flooding to the area»') where question_id = 20100;
  elsif not (k = 0 and strpos(v_body, '«heavy rainfall in 2015 brought some flooding to the area»') > 0) then
    raise exception 'نصُّ why في السؤال 20100 ليس ما قيس (%) — لا يُكتب شيء', k; end if;
  if not exists (select 1 from questions x join items i on i.quiz_id = x.quiz_id where x.id = 20065 and i.lesson_id = 1853) then
    raise exception 'السؤال 20065 ليس من الكتاب 1853 — لا يُكتب شيء'; end if;
  select body into v_body from questions where id = 20065;
  k := (length(v_body) - length(replace(v_body, 'The text ends with a joke about talking on the phone in science class. Is it a good way to end?', ''))) / length('The text ends with a joke about talking on the phone in science class. Is it a good way to end?');
  if k = 1 then update questions set body = replace(body, 'The text ends with a joke about talking on the phone in science class. Is it a good way to end?', 'The text ends, "Hardly anyone older than 30 is able to hear frequencies that high, but kids can!" Is it a good way to end?') where id = 20065;
  elsif not (k = 0 and strpos(v_body, 'The text ends, "Hardly anyone older than 30 is able to hear frequencies that high, but kids can!" Is it a good way to end?') > 0) then
    raise exception 'نصُّ stem في السؤال 20065 ليس ما قيس (%) — لا يُكتب شيء', k; end if;
  if not exists (select 1 from questions x join items i on i.quiz_id = x.quiz_id where x.id = 20065 and i.lesson_id = 1853) then
    raise exception 'السؤال 20065 ليس من الكتاب 1853 — لا يُكتب شيء'; end if;
  update options set body = 'Yes. It goes back to the start: kids can hear the Mosquito, but adults cannot.' where question_id = 20065 and body = 'Yes. It goes back to phones in science class from the part before.';
  get diagnostics k = row_count;
  if k = 0 and not exists (select 1 from options where question_id = 20065 and body = 'Yes. It goes back to the start: kids can hear the Mosquito, but adults cannot.') then
    raise exception 'خيارُ السؤال 20065 ليس ما قيس — لا يُكتب شيء'; end if;
  if not exists (select 1 from questions x join items i on i.quiz_id = x.quiz_id where x.id = 20065 and i.lesson_id = 1853) then
    raise exception 'السؤال 20065 ليس من الكتاب 1853 — لا يُكتب شيء'; end if;
  update options set body = 'No. The text never tells about kids before the end.' where question_id = 20065 and body = 'No. The text never tells about phones before the end.';
  get diagnostics k = row_count;
  if k = 0 and not exists (select 1 from options where question_id = 20065 and body = 'No. The text never tells about kids before the end.') then
    raise exception 'خيارُ السؤال 20065 ليس ما قيس — لا يُكتب شيء'; end if;
  if not exists (select 1 from questions x join items i on i.quiz_id = x.quiz_id where x.id = 20065 and i.lesson_id = 1853) then
    raise exception 'السؤال 20065 ليس من الكتاب 1853 — لا يُكتب شيء'; end if;
  select explanation into v_body from question_keys where question_id = 20065;
  k := (length(v_body) - length(replace(v_body, 'الخاتمة تعود إلى ما قبلها: «If the phone rings when it shouldn''t—like in the middle of science class—only kids can hear it.»', ''))) / length('الخاتمة تعود إلى ما قبلها: «If the phone rings when it shouldn''t—like in the middle of science class—only kids can hear it.»');
  if k = 1 then update question_keys set explanation = replace(explanation, 'الخاتمة تعود إلى ما قبلها: «If the phone rings when it shouldn''t—like in the middle of science class—only kids can hear it.»', 'الخاتمة تعود إلى أول النص: «Kids can hear the annoying sound, but adults cannot.»') where question_id = 20065;
  elsif not (k = 0 and strpos(v_body, 'الخاتمة تعود إلى أول النص: «Kids can hear the annoying sound, but adults cannot.»') > 0) then
    raise exception 'نصُّ why في السؤال 20065 ليس ما قيس (%) — لا يُكتب شيء', k; end if;
  if not exists (select 1 from questions x join items i on i.quiz_id = x.quiz_id where x.id = 20066 and i.lesson_id = 1853) then
    raise exception 'السؤال 20066 ليس من الكتاب 1853 — لا يُكتب شيء'; end if;
  select body into v_body from questions where id = 20066;
  k := (length(v_body) - length(replace(v_body, 'Did Howard Stapleton''s invention turn out the way he hoped?', ''))) / length('Did Howard Stapleton''s invention turn out the way he hoped?');
  if k = 1 then update questions set body = replace(body, 'Did Howard Stapleton''s invention turn out the way he hoped?', 'What makes a sound high-pitched?') where id = 20066;
  elsif not (k = 0 and strpos(v_body, 'What makes a sound high-pitched?') > 0) then
    raise exception 'نصُّ stem في السؤال 20066 ليس ما قيس (%) — لا يُكتب شيء', k; end if;
  if not exists (select 1 from questions x join items i on i.quiz_id = x.quiz_id where x.id = 20066 and i.lesson_id = 1853) then
    raise exception 'السؤال 20066 ليس من الكتاب 1853 — لا يُكتب شيء'; end if;
  update options set body = 'It travels in many waves per second.' where question_id = 20066 and body = 'Partly; it won a prize, but kids now use the sound against adults.';
  get diagnostics k = row_count;
  if k = 0 and not exists (select 1 from options where question_id = 20066 and body = 'It travels in many waves per second.') then
    raise exception 'خيارُ السؤال 20066 ليس ما قيس — لا يُكتب شيء'; end if;
  if not exists (select 1 from questions x join items i on i.quiz_id = x.quiz_id where x.id = 20066 and i.lesson_id = 1853) then
    raise exception 'السؤال 20066 ليس من الكتاب 1853 — لا يُكتب شيء'; end if;
  update options set body = 'It travels in few waves per second.' where question_id = 20066 and body = 'Adults could hear the tone better than kids could.';
  get diagnostics k = row_count;
  if k = 0 and not exists (select 1 from options where question_id = 20066 and body = 'It travels in few waves per second.') then
    raise exception 'خيارُ السؤال 20066 ليس ما قيس — لا يُكتب شيء'; end if;
  if not exists (select 1 from questions x join items i on i.quiz_id = x.quiz_id where x.id = 20066 and i.lesson_id = 1853) then
    raise exception 'السؤال 20066 ليس من الكتاب 1853 — لا يُكتب شيء'; end if;
  update options set body = 'It comes from a big object.' where question_id = 20066 and body = 'No one ever used his invention in any shop.';
  get diagnostics k = row_count;
  if k = 0 and not exists (select 1 from options where question_id = 20066 and body = 'It comes from a big object.') then
    raise exception 'خيارُ السؤال 20066 ليس ما قيس — لا يُكتب شيء'; end if;
  if not exists (select 1 from questions x join items i on i.quiz_id = x.quiz_id where x.id = 20066 and i.lesson_id = 1853) then
    raise exception 'السؤال 20066 ليس من الكتاب 1853 — لا يُكتب شيء'; end if;
  update options set body = 'It does not make the air move.' where question_id = 20066 and body = 'Kids could not hear the sound at all.';
  get diagnostics k = row_count;
  if k = 0 and not exists (select 1 from options where question_id = 20066 and body = 'It does not make the air move.') then
    raise exception 'خيارُ السؤال 20066 ليس ما قيس — لا يُكتب شيء'; end if;
  if not exists (select 1 from questions x join items i on i.quiz_id = x.quiz_id where x.id = 20066 and i.lesson_id = 1853) then
    raise exception 'السؤال 20066 ليس من الكتاب 1853 — لا يُكتب شيء'; end if;
  select explanation into v_body from question_keys where question_id = 20066;
  k := (length(v_body) - length(replace(v_body, 'فاز بجائزة إيغ نوبل، لكن الأطفال صاروا يستعملون الصوت نغمة هاتف لا يسمعها الكبار.', ''))) / length('فاز بجائزة إيغ نوبل، لكن الأطفال صاروا يستعملون الصوت نغمة هاتف لا يسمعها الكبار.');
  if k = 1 then update question_keys set explanation = replace(explanation, 'فاز بجائزة إيغ نوبل، لكن الأطفال صاروا يستعملون الصوت نغمة هاتف لا يسمعها الكبار.', 'النص يربط الحدّة بعدد الموجات: «High-frequency noises travel in many waves per second.» ثم «Those noises sound high-pitched—like the shrill Mosquito.»') where question_id = 20066;
  elsif not (k = 0 and strpos(v_body, 'النص يربط الحدّة بعدد الموجات: «High-frequency noises travel in many waves per second.» ثم «Those noises sound high-pitched—like the shrill Mosquito.»') > 0) then
    raise exception 'نصُّ why في السؤال 20066 ليس ما قيس (%) — لا يُكتب شيء', k; end if;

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
  perform set_config('lib284.done', v_done || ' text edits, ' || v_skip || ' already done', true);
end $$;

insert into public.sql_log (n, title, applied_at)
values ('284', 'مكتبة بيان · R13: تعديلُ كتب الملاحظات بجملٍ وكلمات (٣ من ٤)', now())
on conflict (n) do update set applied_at = now();
