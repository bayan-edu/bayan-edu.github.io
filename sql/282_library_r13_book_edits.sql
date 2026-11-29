-- ══════════════════════════════════════════════════════════
-- 282 · مكتبة بيان · R13: تعديلُ كتب الملاحظات بجملٍ وكلمات (١ من ٤)
--
-- لماذا:
--   ① **إذنُ المالك (٢٨ نوفمبر):** «نعم، امضِ» — في كتب ملاحظات R13: تُفحص قيمتُها العلمية، ويُعدَّل منها ما يكفيه تعديلُ جملةٍ أو كلمة،
--   ويُعرض عليه ما يحتاج حذفاً. وهذا على حكمه في `content-policy.md` §8: يُعدَّل الجملةُ والكلمةُ وجنسُ الشخصيّة فقط، وتجربةُ `279`–`280`.
--   ② كتبها وكلاءُ مراجعةٍ على دليلٍ واحد (`EDIT_BRIEF.md`): كلُّ رقمٍ مصحَّح من مصدرٍ بحثوا عنه، ولا كلامَ يُزاد على لسان أحد،
--   وكلُّ سؤالٍ يقوم على جملةٍ تغيّرت عُدّل معها. وتحقّق كلُّ وكيلٍ بنصٍّ برمجيّ من أنّ العبارات توجد مرّةً واحدة وأنّ الاقتباسات باقية.
--   ③ يُكتب في نصّ الكتاب وحده (`278`).
--   تُعدَّل 11 كتاباً: 61 تعديلاً في نصوصها و26 في أسئلتها. لكلّ تعديلٍ سببُه، ولكلّ رقمٍ مصحَّح مصدرُه:
--   · 1740 «Earth Science - Volcanoes» — النص يجعل لابة هاواي من تباعد الصفائح وهي من بقعة ساخنة، ويقول إن كيلاويا على «ما كان جزيرة صغيرة» وهي على أكبر جزر هاواي، ويبالغ في احتراق الرموش «فوراً»، وفيه زلّة «lava rivers… it». حذفنا سبب الصفائح، وصحّحنا الجزيرة، وخفّفنا المبالغة، وأصلحنا الزلّة مع سؤالين.
--        مصدر: https://pubs.usgs.gov/gip/dynamic/hotspots.html
--        مصدر: https://pubs.usgs.gov/gip/dynamic/Hawaiian.html
--   · 1688 «Invasive Species» — النص يعدّ الأفاعي بين المفترسات التي جلبها الناس إلى هاواي، ولا أفاعي مستوطنة هناك؛ المفترسات الدخيلة الكبرى الجرذان والقطط والنمس. استبدلنا «rats» بـ«snakes» في النص وفي ثلاثة أسئلة.
--        مصدر: https://www.usgs.gov/news/volcano-watch-small-mammal-predators-invade-hawaii
--   · 1893 «Lights Out!» — مدّة أمان طعام الثلاجة عند CDC أربع ساعات لا ساعتان، وجملة «في مبرّد بالثلج داخل الثلاجة» مضطربة، وفي النطق المكتوب لكلمة hypothermia شرطة ناقصة. صحّحنا الرقم ومُشتِّتاً يحمل الرقم القديم، وحذفنا «in the fridge»، وأصلحنا النطق. اسم البرنامج «The Voice» ليس في النص الحالي.
--        مصدر: https://www.cdc.gov/food-safety/foods/keep-food-safe-after-emergency.html
--        مصدر: https://www.cdc.gov/food-safety/foods/keep-food-safe-after-emergency.html
--   · 1269 «Cool Prize» — النص يقول إن «قطع الهيدروجين والأكسجين» تتجمّد وهي جزيئات الماء، ويعمّم أن كل ندفة سداسية، ويسمّي بخار الماء «steam»، وفيه أخبار مؤرّخة (recently، خطط «هذا الشتاء» وسيبيريا، عدد الصور حتى الآن) وسطور ترويج تشير إلى صور لا يعرضها الكتاب. صحّحنا الحقيقة وحذفنا التعميم والمؤرّخ والحشو.
--        مصدر: https://www.metoffice.gov.uk/learning/snow/snowflake
--   · 1341 «Wings in the Dark» — فيه فقرة عن دراكولا مصّاص الدماء الذي يتحوّل خفّاشاً، وتعبير «bats in her belfry» (برج أجراس الكنيسة)، وأخبار مؤرّخة (currently، Today… still، This autumn)، وأرقام كهف براكن غير صحيحة (250 طناً، 20–50 مليوناً) ومقارنة الأفيال خاطئة الحساب، وموطن خفّاش الفاكهة المصري. صحّحنا الأرقام من TNC وحذفنا المقارنة ودراكولا والتعبير، ونقلنا المؤرّخ إلى الماضي.
--        مصدر: https://www.nature.org/en-us/about-us/where-we-work/united-states/texas/stories-in-texas/protecting-bracken-bat-cave/
--        مصدر: https://animaldiversity.org/accounts/Rousettus_egyptiacus/
--   · 2508 «The Penny Experiment» — يصف الملح بأنه «قاعدة متعادلة» وهو ليس قاعدة، ويؤرّخ زلزال سقوط كرات الجيرالدا بـ1365 والأشهر 1356، ويجعل تمثال بيتهوفن «نحاسياً» وهو برونزي (وذكر مؤلّف موسيقي لا يحتاجه النص)، ويسمّي الجيرالدا «برج أجراس» الكاتدرائية، وفيه مسافات قبل الترقيم. صحّحنا كلّ ذلك بكلمة.
--        مصدر: https://www.nycgovparks.org/parks/M010/monuments/1634
--        مصدر: https://visitasevilla.es/en/?p=1322
--        مصدر: https://visitasevilla.es/en/?p=1322
--   · 1811 «Capturing the Memories» — النص نسب إلى كاميرا Brownie (1900) نظامَ إعادة الكاميرا كلّها إلى المصنع ليُعاد تحميلها، وهو نظام كاميرا Kodak الأولى (1888)؛ فصُحِّح إلى إرسال الفيلم وحده للتحميض والطبع. وحُذفت علامات الاقتطاع «. . .» والجملةُ المؤرَّخة عن كاميرا الفيديو، وعُدّلت أسئلة ثلاثة على النص الجديد.
--        مصدر: https://si.edu/object/original-kodak-camera-serial-no-2443:nmah_760247 ; https://en.wikipedia.org/wiki/Brownie_(camera)
--   · 1750 «Skin: The Great Protector» — مبالغة «all the nerves» (أعصاب الجسم ليست كلّها في الجلد)، و«mainly made of blood vessels and nerve endings» عن الأدمة (مادّتها الأساسية الكولاجين)، وشَرطةٌ مكان النقطتين، وفاصلة ناقصة. تصحيح كلمات، وتعديل مشتّتٍ واحد يكرّر الخطأ.
--        مصدر: https://my.clevelandclinic.org/health/body/22357-dermis
--        مصدر: https://www.ncbi.nlm.nih.gov/books/NBK535346/
--   · 915 «Earth's Atmosphere: The Troposphere» — طبقات الغلاف الجوي الرئيسة خمس لا ست (NOAA)؛ صُحّح العدد في النص وفي مشتّتين، وأُصلحت المسافات الزائدة حول «Tropos» والنقطة.
--        مصدر: https://www.nesdis.noaa.gov/news/peeling-back-the-layers-of-the-atmosphere
--   · 914 «Earth's Atmosphere: The Thermosphere» — الطبقات الرئيسة خمس لا ست، والحرارة القصوى نحو 2000°م (قرابة 3600°ف) لا 4500°ف؛ صُحّح الرقمان وأُصلحت المسافات حول «Thermo» والفاصلة، وعُدّل سؤال الترتيب على الجملة الجديدة.
--        مصدر: https://www.nesdis.noaa.gov/news/peeling-back-the-layers-of-the-atmosphere
--        مصدر: https://scied.ucar.edu/learning-zone/atmosphere/thermosphere
--   · 1951 «Navigation in the Age of Exploration» — عُقد حبل القياس كانت متباعدة نحو 42–48 قدماً لا خمسة أقدام، والساعة الرملية كانت نحو نصف دقيقة لا ساعة؛ حُذفت جملة الأقدام الخمسة و«hourglass» صارت «sandglass». وصُحّح «in this day» إلى «in those days»، والجملة المرتخية عن جذب القطب صارت: المغناطيس يصطفّ مع المجال.
--        مصدر: https://ncei.noaa.gov/sites/default/files/2022-03/geomagnetism.pdf
--        مصدر: https://en.wikipedia.org/wiki/Chip_log
--        مصدر: https://en.wikipedia.org/wiki/Chip_log
--   **تُعرض على المالك للحذف، ولا تُمسّ هنا:** 2552 «Field Trip»
--   **حرّاس:** لا يُعدَّل كتابٌ فيه سؤالُ ضغطٍ أو حكم؛ وكلُّ عبارةٍ تُستبدل توجد مرّةً واحدة بالضبط؛ وفي آخر المعاملة كلُّ اقتباسٍ «…»
--   في شروح أسئلتها وكلُّ سطرِ ترتيبٍ في نصّ كتابه بعد التعديل، ولا نسخةَ قديمة في اختبارها — وإلّا لا يُكتب شيء.
--   **قابلٌ لإعادة التشغيل:** ما عُدّل يُعرف ويُترك.
-- ══════════════════════════════════════════════════════════

do $$
declare
  r record; v_body text; k int; v_done int := 0; v_skip int := 0; v_bad text;
  v_ids constant bigint[] := array[1740, 1688, 1893, 1269, 1341, 2508, 1811, 1750, 915, 914, 1951];
begin
  if exists (select 1 from items i join questions x on x.quiz_id = i.quiz_id and x.retired_at is null
              where i.lesson_id = any(v_ids) and x.kind in ('sentence','judge')) then
    raise exception 'في أحد الكتب سؤالُ ضغطٍ أو حكم — تعديلُ نصّه يُفسد مفاتيحه، لا يُكتب شيء';
  end if;

  -- ① نصوصُ الكتب
  for r in select * from (values
      (2723::bigint, 1740::bigint, 'When plates in the earth spread apart, molten lava comes up from the planet’s inner layers.', 'Molten lava comes up from the planet’s inner layers.'),
      (2723::bigint, 1740::bigint, 'your eyelashes and eyebrows will instantly burn off.', 'your eyelashes and eyebrows can burn.'),
      (2723::bigint, 1740::bigint, 'Kilauea is a special volcano because it is on what used to be a small island.', 'Kilauea is on the Island of Hawaii, the largest of the Hawaiian Islands.'),
      (2723::bigint, 1740::bigint, 'As lava rivers run into the ocean, it cools,', 'As lava runs into the ocean, it cools,'),
      (2623::bigint, 1688::bigint, 'Others, like cats and snakes,', 'Others, like cats and rats,'),
      (3036::bigint, 1893::bigint, 'If the power is out for less than two hours,', 'If the power is out for less than four hours,'),
      (3036::bigint, 1893::bigint, 'in a cooler with ice in the fridge during a blackout.', 'in a cooler with ice during a blackout.'),
      (3036::bigint, 1893::bigint, '(hiy-poh-THERmee-uh)', '(hiy-poh-THER-mee-uh)'),
      (1673::bigint, 1269::bigint, 'looking for —beautiful', 'looking for—beautiful'),
      (1673::bigint, 1269::bigint, 'The scientist recently traveled to Stockholm', 'The scientist traveled to Stockholm'),
      (1673::bigint, 1269::bigint, 'water vapor, or steam, in clouds', 'water vapor in clouds'),
      (1673::bigint, 1269::bigint, 'Frozen pieces of hydrogen and oxygen stick together to form hexagons.', 'Frozen water molecules stick together to form hexagons.'),
      (1673::bigint, 1269::bigint, ' Every snowflake is a hexagon.', ''),
      (1673::bigint, 1269::bigint, ' Since developing his interest in snowflakes, Libbrecht has taken about 10,000 images. This winter he plans to hunker down in the lab to study what he’s gathered so far.', ''),
      (1673::bigint, 1269::bigint, 'The scientist’s snowy, outdoor adventures are far from over, though. Libbrecht hopes to one day photograph ice crystals in Siberia. The northern Asian region is one of the coldest places on the planet. ', ''),
      (1673::bigint, 1269::bigint, ' Watch for some of these types of snowflakes the next time you walk through a winter wonderland. Scientist Kenneth Libbrecht has a (snow) ball when flurries start to fall! Read to learn more about the scientist’s snowy work.', ''),
      (1745::bigint, 1341::bigint, ' Some say she has bats in her belfry.', ''),
      (1745::bigint, 1341::bigint, 'In fact, she currently has about 20 bats', 'In fact, she once had about 20 bats'),
      (1745::bigint, 1341::bigint, 'Today, the bat-which she named Poppy-still lives with her.', 'The bat, which she named Poppy, stayed on with her.'),
      (1745::bigint, 1341::bigint, 'because the bat is used to living with people', 'because the bat was used to living with people'),
      (1745::bigint, 1341::bigint, ' This autumn she is speaking at a school in Connecticut.', ''),
      (1745::bigint, 1341::bigint, 'Many people associate bats with Dracula, the evil vampire who transforms himself into a bat before sucking the blood from unsuspecting victims.', 'Many people think that bats are evil.'),
      (1745::bigint, 1341::bigint, 'Weekly Reader .', 'Weekly Reader.'),
      (1745::bigint, 1341::bigint, 'eat insects-including', 'eat insects—including'),
      (1745::bigint, 1341::bigint, 'the 20 million to 50 million bats that live in Bracken Cave near San Antonio eat 250 tons of insects a night.', 'the more than 15 million bats that live in Bracken Cave near San Antonio eat over 140 tons of insects a night.'),
      (1745::bigint, 1341::bigint, ' Griswold said that''s equal to all those bats eating the weight of about 12 Asian elephants!', ''),
      (1745::bigint, 1341::bigint, 'Bat houses sprung up', 'Bat houses sprang up'),
      (1745::bigint, 1341::bigint, 'Egyptian fruit bats live mainly in Asia, and Africa.', 'Egyptian fruit bats live mainly in Africa and the Middle East.'),
      (4582::bigint, 2508::bigint, 'Bitter Oranges , because', 'bitter oranges, because'),
      (4582::bigint, 2508::bigint, 'a green copper statue of the composer Beethoven in Central Park', 'a green statue in Central Park'),
      (4582::bigint, 2508::bigint, 'two kinds of copper , Paola', 'two kinds of copper, Paola'),
      (4582::bigint, 2508::bigint, 'kind of copper is green .', 'kind of copper is green.'),
      (4582::bigint, 2508::bigint, 'they use euros .', 'they use euros.'),
      (4582::bigint, 2508::bigint, 'a process called oxidation .', 'a process called oxidation.'),
      (4582::bigint, 2508::bigint, 'It is called verdigris .', 'It is called verdigris.'),
      (4582::bigint, 2508::bigint, 'green is verde .”', 'green is verde.”'),
      (4582::bigint, 2508::bigint, 'the Giralda , a very old bell tower in Seville.', 'the Giralda, a very old tower in Seville.'),
      (4582::bigint, 2508::bigint, 'it used to have a copper sphere on the top.', 'it used to have four bronze spheres on the top.'),
      (4582::bigint, 2508::bigint, 'that the sphere fell off during an earthquake in the year 1365.', 'that the spheres fell off during an earthquake in the year 1356.'),
      (4582::bigint, 2508::bigint, 'whether that sphere would also be green today if it hadn’t fallen off', 'whether those spheres would also be green today if they hadn’t fallen off'),
      (4582::bigint, 2508::bigint, 'known as redox , or', 'known as redox, or'),
      (4582::bigint, 2508::bigint, 'When combined with salt (a neutral base), it', 'When combined with salt, it'),
      (2840::bigint, 1811::bigint, 'Capturing experiences and moments on film has become', 'Capturing experiences and moments in pictures has become'),
      (2840::bigint, 1811::bigint, 'a smaller, more portable version. . . . At just $1', 'a smaller, more portable version. At just $1'),
      (2840::bigint, 1811::bigint, 'Customers would buy a camera already loaded with film. After taking their pictures, they sent both the camera and the film back to the Eastman factory, where the film was developed. The factory reloaded the camera, and returned it along with the printed photos.', 'After taking their pictures, customers could send the film to Kodak, where the film was developed and the photos were printed.'),
      (2840::bigint, 1811::bigint, 'where they''d been. . . . Imagine', 'where they''d been. Imagine'),
      (2840::bigint, 1811::bigint, ' Nowadays many people take not only a regular camera but also a video camera on vacation.', ''),
      (2733::bigint, 1750::bigint, 'inside your body-skin.', 'inside your body: skin.'),
      (2733::bigint, 1750::bigint, 'And it contains all the nerves that allow you to feel things.', 'And it contains nerves that allow you to feel things.'),
      (2733::bigint, 1750::bigint, 'The dermis is mainly made of blood vessels and nerve endings.', 'The dermis contains blood vessels and nerve endings.'),
      (2733::bigint, 1750::bigint, 'the subcutaneous tissue protects', 'the subcutaneous tissue, protects'),
      (1310::bigint, 915::bigint, 'There are six layers in Earth''s atmosphere.', 'There are five main layers in Earth''s atmosphere.'),
      (1310::bigint, 915::bigint, '“ Tropos ” means change .', '“Tropos” means change.'),
      (1309::bigint, 914::bigint, 'There are six layers in Earth''s atmosphere.', 'There are five main layers in Earth''s atmosphere.'),
      (1309::bigint, 914::bigint, '“ Thermo ” means heat , and the temperature in this layer can reach up to 4,500 degrees Fahrenheit.', '“Thermo” means heat, and the temperature in this layer can reach about 3,600 degrees Fahrenheit.'),
      (3137::bigint, 1951::bigint, ' Magnets are attracted to the magnetic field of the North Pole.', ' The magnet in a compass lines up with this field, so it points north.'),
      (3137::bigint, 1951::bigint, 'Sailors in this day used two gadgets.', 'Sailors in those days used two gadgets.'),
      (3137::bigint, 1951::bigint, ' There might be a knot every five feet.', ''),
      (3137::bigint, 1951::bigint, 'turn over an hourglass.', 'turn over a small sandglass.'),
      (3137::bigint, 1951::bigint, 'before the hourglass ran out.', 'before the sandglass ran out.'),
      (3137::bigint, 1951::bigint, 'before the hourglass emptied out.', 'before the sandglass emptied out.')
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
  if not exists (select 1 from questions x join items i on i.quiz_id = x.quiz_id where x.id = 19415 and i.lesson_id = 1740) then
    raise exception 'السؤال 19415 ليس من الكتاب 1740 — لا يُكتب شيء'; end if;
  select body into v_body from questions where id = 19415;
  k := (length(v_body) - length(replace(v_body, 'your eyebrows can burn off', ''))) / length('your eyebrows can burn off');
  if k = 1 then update questions set body = replace(body, 'your eyebrows can burn off', 'your eyebrows can burn') where id = 19415;
  elsif not (k = 0 and strpos(v_body, 'your eyebrows can burn') > 0) then
    raise exception 'نصُّ stem في السؤال 19415 ليس ما قيس (%) — لا يُكتب شيء', k; end if;
  if not exists (select 1 from questions x join items i on i.quiz_id = x.quiz_id where x.id = 19415 and i.lesson_id = 1740) then
    raise exception 'السؤال 19415 ليس من الكتاب 1740 — لا يُكتب شيء'; end if;
  select explanation into v_body from question_keys where question_id = 19415;
  k := (length(v_body) - length(replace(v_body, 'your eyelashes and eyebrows will instantly burn off.»', ''))) / length('your eyelashes and eyebrows will instantly burn off.»');
  if k = 1 then update question_keys set explanation = replace(explanation, 'your eyelashes and eyebrows will instantly burn off.»', 'your eyelashes and eyebrows can burn.»') where question_id = 19415;
  elsif not (k = 0 and strpos(v_body, 'your eyelashes and eyebrows can burn.»') > 0) then
    raise exception 'نصُّ why في السؤال 19415 ليس ما قيس (%) — لا يُكتب شيء', k; end if;
  if not exists (select 1 from questions x join items i on i.quiz_id = x.quiz_id where x.id = 19417 and i.lesson_id = 1740) then
    raise exception 'السؤال 19417 ليس من الكتاب 1740 — لا يُكتب شيء'; end if;
  select explanation into v_body from question_keys where question_id = 19417;
  k := (length(v_body) - length(replace(v_body, '«As lava rivers run into the ocean,', ''))) / length('«As lava rivers run into the ocean,');
  if k = 1 then update question_keys set explanation = replace(explanation, '«As lava rivers run into the ocean,', '«As lava runs into the ocean,') where question_id = 19417;
  elsif not (k = 0 and strpos(v_body, '«As lava runs into the ocean,') > 0) then
    raise exception 'نصُّ why في السؤال 19417 ليس ما قيس (%) — لا يُكتب شيء', k; end if;
  if not exists (select 1 from questions x join items i on i.quiz_id = x.quiz_id where x.id = 19108 and i.lesson_id = 1688) then
    raise exception 'السؤال 19108 ليس من الكتاب 1688 — لا يُكتب شيء'; end if;
  update options set body = 'Rats.' where question_id = 19108 and body = 'Snakes.';
  get diagnostics k = row_count;
  if k = 0 and not exists (select 1 from options where question_id = 19108 and body = 'Rats.') then
    raise exception 'خيارُ السؤال 19108 ليس ما قيس — لا يُكتب شيء'; end if;
  if not exists (select 1 from questions x join items i on i.quiz_id = x.quiz_id where x.id = 19109 and i.lesson_id = 1688) then
    raise exception 'السؤال 19109 ليس من الكتاب 1688 — لا يُكتب شيء'; end if;
  select body into v_body from questions where id = 19109;
  k := (length(v_body) - length(replace(v_body, 'cats and snakes', ''))) / length('cats and snakes');
  if k = 1 then update questions set body = replace(body, 'cats and snakes', 'cats and rats') where id = 19109;
  elsif not (k = 0 and strpos(v_body, 'cats and rats') > 0) then
    raise exception 'نصُّ stem في السؤال 19109 ليس ما قيس (%) — لا يُكتب شيء', k; end if;
  if not exists (select 1 from questions x join items i on i.quiz_id = x.quiz_id where x.id = 19109 and i.lesson_id = 1688) then
    raise exception 'السؤال 19109 ليس من الكتاب 1688 — لا يُكتب شيء'; end if;
  update options set body = 'The cats and rats gave the birds diseases.' where question_id = 19109 and body = 'The cats and snakes gave the birds diseases.';
  get diagnostics k = row_count;
  if k = 0 and not exists (select 1 from options where question_id = 19109 and body = 'The cats and rats gave the birds diseases.') then
    raise exception 'خيارُ السؤال 19109 ليس ما قيس — لا يُكتب شيء'; end if;
  if not exists (select 1 from questions x join items i on i.quiz_id = x.quiz_id where x.id = 19109 and i.lesson_id = 1688) then
    raise exception 'السؤال 19109 ليس من الكتاب 1688 — لا يُكتب شيء'; end if;
  update options set body = 'People hunted the cats and rats in Hawaii.' where question_id = 19109 and body = 'People hunted the cats and snakes in Hawaii.';
  get diagnostics k = row_count;
  if k = 0 and not exists (select 1 from options where question_id = 19109 and body = 'People hunted the cats and rats in Hawaii.') then
    raise exception 'خيارُ السؤال 19109 ليس ما قيس — لا يُكتب شيء'; end if;
  if not exists (select 1 from questions x join items i on i.quiz_id = x.quiz_id where x.id = 19109 and i.lesson_id = 1688) then
    raise exception 'السؤال 19109 ليس من الكتاب 1688 — لا يُكتب شيء'; end if;
  update options set body = 'The birds ate the food of the cats and rats.' where question_id = 19109 and body = 'The birds ate the food of the cats and snakes.';
  get diagnostics k = row_count;
  if k = 0 and not exists (select 1 from options where question_id = 19109 and body = 'The birds ate the food of the cats and rats.') then
    raise exception 'خيارُ السؤال 19109 ليس ما قيس — لا يُكتب شيء'; end if;
  if not exists (select 1 from questions x join items i on i.quiz_id = x.quiz_id where x.id = 19111 and i.lesson_id = 1688) then
    raise exception 'السؤال 19111 ليس من الكتاب 1688 — لا يُكتب شيء'; end if;
  update options set body = 'Cats and rats are good for the native birds of Hawaii.' where question_id = 19111 and body = 'Cats and snakes are good for the native birds of Hawaii.';
  get diagnostics k = row_count;
  if k = 0 and not exists (select 1 from options where question_id = 19111 and body = 'Cats and rats are good for the native birds of Hawaii.') then
    raise exception 'خيارُ السؤال 19111 ليس ما قيس — لا يُكتب شيء'; end if;
  if not exists (select 1 from questions x join items i on i.quiz_id = x.quiz_id where x.id = 20320 and i.lesson_id = 1893) then
    raise exception 'السؤال 20320 ليس من الكتاب 1893 — لا يُكتب شيء'; end if;
  update options set body = 'Up to four hours.' where question_id = 20320 and body = 'Less than two hours.';
  get diagnostics k = row_count;
  if k = 0 and not exists (select 1 from options where question_id = 20320 and body = 'Up to four hours.') then
    raise exception 'خيارُ السؤال 20320 ليس ما قيس — لا يُكتب شيء'; end if;
  if not exists (select 1 from questions x join items i on i.quiz_id = x.quiz_id where x.id = 16974 and i.lesson_id = 1341) then
    raise exception 'السؤال 16974 ليس من الكتاب 1341 — لا يُكتب شيء'; end if;
  update options set body = 'The Bracken Cave bats eat over 140 tons of insects a night.' where question_id = 16974 and body = 'The Bracken Cave bats eat 250 tons of insects a night.';
  get diagnostics k = row_count;
  if k = 0 and not exists (select 1 from options where question_id = 16974 and body = 'The Bracken Cave bats eat over 140 tons of insects a night.') then
    raise exception 'خيارُ السؤال 16974 ليس ما قيس — لا يُكتب شيء'; end if;
  if not exists (select 1 from questions x join items i on i.quiz_id = x.quiz_id where x.id = 16974 and i.lesson_id = 1341) then
    raise exception 'السؤال 16974 ليس من الكتاب 1341 — لا يُكتب شيء'; end if;
  select explanation into v_body from question_keys where question_id = 16974;
  k := (length(v_body) - length(replace(v_body, '«the 20 million to 50 million bats that live in Bracken Cave near San Antonio eat 250 tons of insects a night»', ''))) / length('«the 20 million to 50 million bats that live in Bracken Cave near San Antonio eat 250 tons of insects a night»');
  if k = 1 then update question_keys set explanation = replace(explanation, '«the 20 million to 50 million bats that live in Bracken Cave near San Antonio eat 250 tons of insects a night»', '«the more than 15 million bats that live in Bracken Cave near San Antonio eat over 140 tons of insects a night»') where question_id = 16974;
  elsif not (k = 0 and strpos(v_body, '«the more than 15 million bats that live in Bracken Cave near San Antonio eat over 140 tons of insects a night»') > 0) then
    raise exception 'نصُّ why في السؤال 16974 ليس ما قيس (%) — لا يُكتب شيء', k; end if;
  if not exists (select 1 from questions x join items i on i.quiz_id = x.quiz_id where x.id = 16976 and i.lesson_id = 1341) then
    raise exception 'السؤال 16976 ليس من الكتاب 1341 — لا يُكتب شيء'; end if;
  update options set body = 'She studies bat caves and writes books about them.' where question_id = 16976 and body = 'She studies bat caves and writes books about Dracula.';
  get diagnostics k = row_count;
  if k = 0 and not exists (select 1 from options where question_id = 16976 and body = 'She studies bat caves and writes books about them.') then
    raise exception 'خيارُ السؤال 16976 ليس ما قيس — لا يُكتب شيء'; end if;
  if not exists (select 1 from questions x join items i on i.quiz_id = x.quiz_id where x.id = 19835 and i.lesson_id = 1811) then
    raise exception 'السؤال 19835 ليس من الكتاب 1811 — لا يُكتب شيء'; end if;
  update options set body = 'They sent the film to Kodak.' where question_id = 19835 and body = 'They sent the camera and the film back to the factory.';
  get diagnostics k = row_count;
  if k = 0 and not exists (select 1 from options where question_id = 19835 and body = 'They sent the film to Kodak.') then
    raise exception 'خيارُ السؤال 19835 ليس ما قيس — لا يُكتب شيء'; end if;
  if not exists (select 1 from questions x join items i on i.quiz_id = x.quiz_id where x.id = 19835 and i.lesson_id = 1811) then
    raise exception 'السؤال 19835 ليس من الكتاب 1811 — لا يُكتب شيء'; end if;
  update options set body = 'They gave the camera back to the shop.' where question_id = 19835 and body = 'They put new film into the camera at home.';
  get diagnostics k = row_count;
  if k = 0 and not exists (select 1 from options where question_id = 19835 and body = 'They gave the camera back to the shop.') then
    raise exception 'خيارُ السؤال 19835 ليس ما قيس — لا يُكتب شيء'; end if;
  if not exists (select 1 from questions x join items i on i.quiz_id = x.quiz_id where x.id = 19835 and i.lesson_id = 1811) then
    raise exception 'السؤال 19835 ليس من الكتاب 1811 — لا يُكتب شيء'; end if;
  update options set body = 'They painted pictures of the trip.' where question_id = 19835 and body = 'They took the film out and kept the camera.';
  get diagnostics k = row_count;
  if k = 0 and not exists (select 1 from options where question_id = 19835 and body = 'They painted pictures of the trip.') then
    raise exception 'خيارُ السؤال 19835 ليس ما قيس — لا يُكتب شيء'; end if;
  if not exists (select 1 from questions x join items i on i.quiz_id = x.quiz_id where x.id = 19835 and i.lesson_id = 1811) then
    raise exception 'السؤال 19835 ليس من الكتاب 1811 — لا يُكتب شيء'; end if;
  select explanation into v_body from question_keys where question_id = 19835;
  k := (length(v_body) - length(replace(v_body, '«After taking their pictures, they sent both the camera and the film back to the Eastman factory»', ''))) / length('«After taking their pictures, they sent both the camera and the film back to the Eastman factory»');
  if k = 1 then update question_keys set explanation = replace(explanation, '«After taking their pictures, they sent both the camera and the film back to the Eastman factory»', '«After taking their pictures, customers could send the film to Kodak»') where question_id = 19835;
  elsif not (k = 0 and strpos(v_body, '«After taking their pictures, customers could send the film to Kodak»') > 0) then
    raise exception 'نصُّ why في السؤال 19835 ليس ما قيس (%) — لا يُكتب شيء', k; end if;
  if not exists (select 1 from questions x join items i on i.quiz_id = x.quiz_id where x.id = 19836 and i.lesson_id = 1811) then
    raise exception 'السؤال 19836 ليس من الكتاب 1811 — لا يُكتب شيء'; end if;
  update options set body = 'People sent their film to Kodak.' where question_id = 19836 and body = 'People sent their cameras back to the Eastman factory.';
  get diagnostics k = row_count;
  if k = 0 and not exists (select 1 from options where question_id = 19836 and body = 'People sent their film to Kodak.') then
    raise exception 'خيارُ السؤال 19836 ليس ما قيس — لا يُكتب شيء'; end if;
  if not exists (select 1 from questions x join items i on i.quiz_id = x.quiz_id where x.id = 19837 and i.lesson_id = 1811) then
    raise exception 'السؤال 19837 ليس من الكتاب 1811 — لا يُكتب شيء'; end if;
  update options set body = 'Kodak did all the other work on the film and the photos.' where question_id = 19837 and body = 'The factory did all the other work on the film and the camera.';
  get diagnostics k = row_count;
  if k = 0 and not exists (select 1 from options where question_id = 19837 and body = 'Kodak did all the other work on the film and the photos.') then
    raise exception 'خيارُ السؤال 19837 ليس ما قيس — لا يُكتب شيء'; end if;
  if not exists (select 1 from questions x join items i on i.quiz_id = x.quiz_id where x.id = 19837 and i.lesson_id = 1811) then
    raise exception 'السؤال 19837 ليس من الكتاب 1811 — لا يُكتب شيء'; end if;
  select explanation into v_body from question_keys where question_id = 19837;
  k := (length(v_body) - length(replace(v_body, 'المصنع يتولّى ما بعد الضغط: «where the film was developed. The factory reloaded the camera, and returned it along with the printed photos.»', ''))) / length('المصنع يتولّى ما بعد الضغط: «where the film was developed. The factory reloaded the camera, and returned it along with the printed photos.»');
  if k = 1 then update question_keys set explanation = replace(explanation, 'المصنع يتولّى ما بعد الضغط: «where the film was developed. The factory reloaded the camera, and returned it along with the printed photos.»', 'الشركة تتولّى ما بعد الضغط: «where the film was developed and the photos were printed.»') where question_id = 19837;
  elsif not (k = 0 and strpos(v_body, 'الشركة تتولّى ما بعد الضغط: «where the film was developed and the photos were printed.»') > 0) then
    raise exception 'نصُّ why في السؤال 19837 ليس ما قيس (%) — لا يُكتب شيء', k; end if;
  if not exists (select 1 from questions x join items i on i.quiz_id = x.quiz_id where x.id = 19477 and i.lesson_id = 1750) then
    raise exception 'السؤال 19477 ليس من الكتاب 1750 — لا يُكتب شيء'; end if;
  update options set body = 'The dermis contains blood vessels and nerve endings.' where question_id = 19477 and body = 'The dermis is made of blood vessels and nerve endings.';
  get diagnostics k = row_count;
  if k = 0 and not exists (select 1 from options where question_id = 19477 and body = 'The dermis contains blood vessels and nerve endings.') then
    raise exception 'خيارُ السؤال 19477 ليس ما قيس — لا يُكتب شيء'; end if;
  if not exists (select 1 from questions x join items i on i.quiz_id = x.quiz_id where x.id = 15431 and i.lesson_id = 915) then
    raise exception 'السؤال 15431 ليس من الكتاب 915 — لا يُكتب شيء'; end if;
  update options set body = 'Gases from the other four layers.' where question_id = 15431 and body = 'Gases from the other five layers.';
  get diagnostics k = row_count;
  if k = 0 and not exists (select 1 from options where question_id = 15431 and body = 'Gases from the other four layers.') then
    raise exception 'خيارُ السؤال 15431 ليس ما قيس — لا يُكتب شيء'; end if;
  if not exists (select 1 from questions x join items i on i.quiz_id = x.quiz_id where x.id = 15435 and i.lesson_id = 915) then
    raise exception 'السؤال 15435 ليس من الكتاب 915 — لا يُكتب شيء'; end if;
  update options set body = 'No. It is only one of the five layers of gas.' where question_id = 15435 and body = 'No. It is only one of the six layers of gas.';
  get diagnostics k = row_count;
  if k = 0 and not exists (select 1 from options where question_id = 15435 and body = 'No. It is only one of the five layers of gas.') then
    raise exception 'خيارُ السؤال 15435 ليس ما قيس — لا يُكتب شيء'; end if;
  if not exists (select 1 from questions x join items i on i.quiz_id = x.quiz_id where x.id = 15427 and i.lesson_id = 914) then
    raise exception 'السؤال 15427 ليس من الكتاب 914 — لا يُكتب شيء'; end if;
  update options set body = 'There are five main layers in Earth''s atmosphere.' where question_id = 15427 and body = 'There are six layers in Earth''s atmosphere.';
  get diagnostics k = row_count;
  if k = 0 and not exists (select 1 from options where question_id = 15427 and body = 'There are five main layers in Earth''s atmosphere.') then
    raise exception 'خيارُ السؤال 15427 ليس ما قيس — لا يُكتب شيء'; end if;
  if not exists (select 1 from questions x join items i on i.quiz_id = x.quiz_id where x.id = 15427 and i.lesson_id = 914) then
    raise exception 'السؤال 15427 ليس من الكتاب 914 — لا يُكتب شيء'; end if;
  select explanation into v_body from question_keys where question_id = 15427;
  k := (length(v_body) - length(replace(v_body, '«There are six layers in Earth''s atmosphere.»', ''))) / length('«There are six layers in Earth''s atmosphere.»');
  if k = 1 then update question_keys set explanation = replace(explanation, '«There are six layers in Earth''s atmosphere.»', '«There are five main layers in Earth''s atmosphere.»') where question_id = 15427;
  elsif not (k = 0 and strpos(v_body, '«There are five main layers in Earth''s atmosphere.»') > 0) then
    raise exception 'نصُّ why في السؤال 15427 ليس ما قيس (%) — لا يُكتب شيء', k; end if;
  if not exists (select 1 from questions x join items i on i.quiz_id = x.quiz_id where x.id = 20658 and i.lesson_id = 1951) then
    raise exception 'السؤال 20658 ليس من الكتاب 1951 — لا يُكتب شيء'; end if;
  update options set body = 'Sailors found their speed with a rope and a sandglass.' where question_id = 20658 and body = 'Sailors found their speed with a rope and an hourglass.';
  get diagnostics k = row_count;
  if k = 0 and not exists (select 1 from options where question_id = 20658 and body = 'Sailors found their speed with a rope and a sandglass.') then
    raise exception 'خيارُ السؤال 20658 ليس ما قيس — لا يُكتب شيء'; end if;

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
  perform set_config('lib282.done', v_done || ' text edits, ' || v_skip || ' already done', true);
end $$;

insert into public.sql_log (n, title, applied_at)
values ('282', 'مكتبة بيان · R13: تعديلُ كتب الملاحظات بجملٍ وكلمات (١ من ٤)', now())
on conflict (n) do update set applied_at = now();
