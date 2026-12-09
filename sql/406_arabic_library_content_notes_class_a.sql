/* ══════════════════════════════════════════════════════════
   406 · تصحيحُ ملاحظات المحتوى في ثمانية كتبٍ من الصنف أ (المطابقة · ما أفسدته الترجمةُ الآليّة والمسح) — وما يذكرها في الأسئلة يتبعها — بحكم المالك

   لماذا: حكمُ المالك (٩ ديسمبر) على ملاحظات المحتوى في كتب الصنف أ: «أصلحها جميعا الا ما يخالف سياسة الثقافة».
   ثمانيةُ كتب: 2863 المطابقة (أذناها صفراوان · يداها زرقاوان · ساقاها ورديّتان) · 2864 «الخشب» · 3032 الترقيم
   (و«الذَّهَاااااابَ» تبقى صيحةً) · 3033 «أداةُ حديقته قصيرةٌ جدّاً» و«جلس على» · 3034 «مَنْ؟» مكان «منظّمة الصحّة
   العالميّة» وأخواتُها · 3035 ترقيمُ الألوان ١–٧ · 3040 «حُلوة» · 3041 ما سقط من نداء بيلي. ولا يخالف شيءٌ منها السياسة.
   كلُّ تغييرٍ بسببه في .tts-compare/tashkeel-406/ (edits-406.md) ومرّ على فاحص الأداة tools/arabic_library_tashkeel_check.mjs.
   وما يذكر النصَّ القديم في الأسئلة يتبعه: مقتبساتٌ بين «» بموضعها، وحقولٌ تُبدَّل كلُّها على بصمتها.
   8 كتاباً · و7 مقتبَساً في الأسئلة يتبع الكتاب · و5 حقلاً يُبدَّل كلُّه على بصمته.

   🔒 لكلّ كتاب: مادّةُ نصٍّ واحدة · بصمتُه قبلُ = ما قيس · بصمتُه بعدُ = بصمةُ الأداة · وإلّا لا يُكتب شيء.
   🔒 وكلُّ مقتبَسٍ بين «» في سؤالٍ حيٍّ على هذه الكتب كان في الكتاب قبلُ ⇐ هو فيه بعدُ.
   ══════════════════════════════════════════════════════════ */
do $do$
declare
  r record; m text; fq text; k int; nb int := 0; nq int := 0; ne int := 0; bad text := ''; nbad int := 0; pre int := 0;
begin
  create temp table _old on commit drop as
    select i.lesson_id, i.body from items i where i.kind = 'text' and i.lesson_id in (2863,2864,3032,3033,3034,3035,3040,3041);

  for r in select * from (values
    (2863, '4a9369296e579c148adc4a23147a71d8', 'd8d67589aa43acc1866a915be3c61d0d', $b$دُبَّةٌ تُحِبُّ الْأَلْوَانَ.

الْآنَ، أُذُنَاهَا صَفْرَاوَانِ.

الْآنَ، بَطْنُهَا بُنِّيٌّ.

الْآنَ، فَمُهَا أَحْمَرُ.

الْآنَ، يَدَاهَا زَرْقَاوَانِ.

الْآنَ، ظَهْرُهَا أَخْضَرُ.

الْآنَ، سَاقَاهَا وَرْدِيَّتَانِ.

الْآنَ، الدُّبَّةُ مُلَوَّنَةٌ.

أُوهْ لَا! أَيْنَ ذَهَبَتْ كُلُّ أَلْوَانِهَا؟$b$),
    (2864, 'a38bcb73e151da04e95c8a93cdedc1e6', 'b3e41bb1ac3fbddd5e870f5e1a8e2413', $b$الْأَسَدُ يَجْرِي.

الْبَقَرَةُ تَمْشِي.

الْبَطُّ يَنْزِلُ فِي الْمَاءِ.

ثَعْلَبُ الْمَاءِ يَعُودُ إِلَى

الْأَرْضِ.

الْفِيلُ يَسْحَبُ قِطْعَةً مِنَ

الْخَشَبِ.

الْحِصَانُ يَسْحَبُ عَرَبَةً.

الثُّعْبَانُ يَزْحَفُ عَلَى الْأَرْضِ.

الطُّيُورُ تُحَلِّقُ فِي السَّمَاءِ.$b$),
    (3032, 'f1819124788303a437c2c82a27dd20cd', 'dc4bc5668ba9343cb3bea11b4b4caa9b', $b$"أُوهْ، لَا!"

"لُولُو! حَانَ الْوَقْتُ لِلذَّهَابِ"، تُنَادِي الْأُمُّ.

أَيْنَ لُولُو؟

هَلْ هِيَ تَحْتَ الْأَرِيكَةِ؟

هَلْ هِيَ تَحْتَ السِّتَارَةِ؟

أَيْنَ لُولُو؟

هَلْ هِيَ بِجَانِبِ الْمَوْقِدِ؟

هَلْ هِيَ فِي الْخِزَانَةِ؟

"لُولُو حَانَ وَقْتُ الذَّهَابِ. أَيْنَ أَنْتِ؟"

تُنَادِي الْأُمُّ

"هَا أَنْتِ ذِي!"

-لَا أُرِيدُ الذَّهَاااااابَ!

- لَا بُدَّ مِنَ الذَّهَابِ، تَقُولُ الْأُمُّ.

-وَلَكِنِّي حَقًّا أُحِبُّ هَذَا الْكِتَابَ!

-أَنَا أُحِبُّ هَذَا الْكِتَابَ!

-وَهَذَا الْكِتَابَ

-وَهَذَا الْكِتَابَ

-وَهَذَا الْكِتَابَ

-رَأَيْتِ؟ سَتُعِيدِينَ كُتُبًا وَتَسْتَعِيرِينَ الْمَزِيدَ.

-مَرْحَى!"

أَيْنَ لُولُو الْآنَ؟$b$),
    (3033, '48876bbe74e6c3a691c50f2fab9b7c7e', 'b15d329dccf05fe6e37138d6fcc92e77', $b$فَأْسُهُ قَصِيرَةٌ جِدًّا

أَدَاةُ حَدِيقَتِهِ قَصِيرَةٌ جِدًّا

إِطَارُ بَابِهِ مُنْخَفِضٌ جِدًّا

سَرِيرُهُ كَانَ قَصِيرًا جِدًّا

دَرَّاجَتُهُ كَانَتْ أَيْضًا قَصِيرَةً

هَذَا الرَّجُلُ كَانَ طَوِيلًا جِدًّا!

صَنَعَ فَأْسًا بِمِقْبَضٍ طَوِيلٍ جِدًّا

لَقَدْ صَنَعَ إِطَارَ بَابٍ طَوِيلٍ جِدًّا

صَنَعَ سَرِيرًا طَوِيلًا جِدًّا

اشْتَرَى دَرَّاجَةً عَالِيَةً جِدًّا.

جَلَسَ عَلَى كُرْسِيٍّ عَالٍ جِدًّا.

أَكَلَ بِشَوْكَةٍ طَوِيلَةٍ جِدًّا.

غَادَرَ مَنْزِلَهُ وَعَاشَ فِي غَابَةٍ كَبِيرَةٍ

عَاشَ بِسَعَادَةٍ هُنَاكَ$b$),
    (3034, '5f5988c62659b81bf7752cdafef5e246', '2fdc7e31437b4a9c1fecdc5d9217c812', $b$عِنْدِي أَصْدِقَاءُ كَثِيرُونَ.

بَعْضُ أَصْدِقَائِي أَكْبَرُ مِنِّي وَ ...

الْبَعْضُ أَصْغَرُ مِنِّي.

لَدَيَّ أَصْدِقَاءُ كِبَارٌ فِي السِّنِّ مِثْلُ جَدِّي.

وَبَعْضُ الْأَصْدِقَاءِ صِغَارٌ جِدًّا.

لَدَيَّ صَدِيقٌ بِذَيْلٍ.

وَبَعْضُ الْأَصْدِقَاءِ لَيْسَ لَدَيْهِمْ أَرْجُلٌ.

يُمْكِنُ لِبَعْضِ أَصْدِقَائِي الطَّيَرَانُ، وَيُمْكِنُ لِبَعْضِ الْأَصْدِقَاءِ

السِّبَاحَةُ.

أَتَعْرِفُونَ؟ الْكُتُبُ هِيَ أَيْضًا أَصْدِقَائِي!

لَكِنْ مَنْ هُوَ صَدِيقِي الْمُفَضَّلُ؟

مَنْ؟ مَنْ؟ مَنْ؟

إِنَّهَا أُمِّي!$b$),
    (3035, '4caa6533dfd65f50226a51477ea6789c', '8a6a821a2682f9fc40f0f8e5ed1939cb', $b$مَا هِيَ سَبْعَةُ أَلْوَانِ قَوْسِ قُزَحَ؟

١. أَحْمَرُ / حَمْرَاءُ

هُوَ يَرْتَدِي قَمِيصًا أَحْمَرَ.

٢. بُرْتُقَالِيٌّ / بُرْتُقَالِيَّةٌ

مَا هُوَ بُرْتُقَالِيٌّ فِي هَذِهِ الصُّورَةِ؟

٣. أَصْفَرُ / صَفْرَاءُ

مَا هُوَ الْأَصْفَرُ فِي هَذِهِ الصُّورَةِ؟

٤. أَخْضَرُ / خَضْرَاءُ

مَا هُوَ أَخْضَرُ فِي هَذِهِ الصُّورَةِ؟

٥. أَزْرَقُ / زَرْقَاءُ

مَا هُوَ أَزْرَقُ فِي هَذِهِ الصُّورَةِ؟

٦. اللَّوْنُ النِّيلِيُّ

مَا هُوَ النِّيلِيُّ فِي هَذِهِ الصُّورَةِ؟

٧. بَنَفْسَجِيٌّ / بَنَفْسَجِيَّةٌ

الْبَنَفْسَجُ هُوَ أَفْضَلُ لَوْنٍ!

أَيَّ لَوْنٍ تُحِبُّ؟

مَا هِيَ سَبْعَةُ أَلْوَانِ قَوْسِ قُزَحَ؟$b$),
    (3040, '992b5e2607c63b71a4b6f99d7aba6d80', '4289a8d3a649dd4f18ff107403429f26', $b$لِمَاذَا مِيَاهُ الْبَحْرِ مَالِحَةٌ؟

مَذَاقُهَا مَالِحٌ لِأَنَّ هُنَالِكَ مِلْحًا فِي الْبَحْرِ.

لِمَاذَا الشُّوكُولَا حُلْوَةٌ؟

مَذَاقُهَا حُلْوٌ لِأَنَّهَا تَحْتَوِي عَلَى السُّكَّرِ.

لِمَاذَا اللَّيْمُونُ حَامِضٌ؟

الْحِمْضُ دَاخِلَ اللَّيْمُونِ يَجْعَلُهُ حَامِضًا.

هَلْ يُوجَدُ مِلْحٌ فِي الدُّمُوعِ؟

نَعَمْ، الدُّمُوعُ تَحْتَوِي عَلَى الْمِلْحِ.

هَلْ هُنَالِكَ سُكَّرٌ فِي الْمَانْغُو؟

نَعَمْ، هُنَالِكَ سُكَّرٌ بِحَبَّاتِ الْمَانْغُو النَّاضِجَةِ.

هَلْ هُنَالِكَ حِمْضٌ فِي اللَّبَنِ الرَّائِبِ؟

نَعَمْ، هُنَالِكَ بَعْضُ الْحِمْضِ فِي اللَّبَنِ الرَّائِبِ.$b$),
    (3041, 'a2ea53fa3c206af058dc1a236ea81c23', '967734b0ac0ddf3ce3faaf6d0dcd5a19', $b$بِيلِي هُوَ سَيَّارَةُ إِطْفَاءٍ.

"نَارٌ! نَارٌ!"

صَاحَ رَجُلُ الْإِطْفَاءِ.

"يَا لَلْهَوْلِ! هَيَّا بِنَا!" قَالَ الْآخَرُ.

لَكِنَّ بِيلِي يُحِبُّ أَنْ يَبْقَى

نَظِيفًا وَلَامِعًا.

"لَا أُرِيدُ أَنْ أَتَّسِخَ"

قَالَ بِيلِي

"بِيلِي، الْحَيَوَانَاتُ تَحْتَاجُكَ!"



قَالَ رِجَالُ الْإِطْفَاءِ.

"بِيلِي، النَّبَاتَاتُ



تَحْتَاجُكَ!"

"بِيلِي، النَّاسُ

يَحْتَاجُونَكَ!"

"رَجَاءً يَا بِيلِي، كُلُّنَا نَحْتَاجُكَ!"



"هَلْ أَنَا بِتِلْكَ الْأَهَمِّيَّةِ؟"

سَأَلَ بِيلِي.



"نَعَمْ، أَنْتَ كَذَلِكَ! هَيَّا بِنَا إِذَنْ!"

"شُكْرًا لَكَ يَا بِيلِي!"



صَاحَ الْجَمِيعُ.$b$)
  ) v(l, o, n, t) loop
    select count(*) into k from items where lesson_id = r.l and kind = 'text';
    if k <> 1 then raise exception 'الكتاب %: موادُّ نصّه % لا واحدة — لا يُكتب شيء', r.l, k; end if;
    select md5(body) into m from items where lesson_id = r.l and kind = 'text' for update;
    if m is distinct from r.o then
      raise exception 'الكتاب %: نصُّه تغيّر منذ القياس — لا يُكتب شيء', r.l; end if;
    if md5(r.t) is distinct from r.n then raise exception 'الكتاب %: وصل النصُّ غيرَ ما أُرسل (القناة؟) — لا يُكتب شيء', r.l; end if;
    update items set body = r.t where lesson_id = r.l and kind = 'text';
    nb := nb + 1;
  end loop;
  if nb <> 8 then raise exception 'كُتب % كتاباً لا 8 — لا يُكتب شيء', nb; end if;

  /* المقتبسات: يُبدَّل ما بين «» حروفاً، ويبقى ما حولها من ترقيم */
  create temp table _qv on commit drop as select * from (values
    (1, 29990, 'e', 'b1f1f119', $q$الآن، أذناها صفراوان$q$),
    (2, 29993, 'e', 'b1f1f119', $q$الآن، أذناها صفراوان$q$),
    (3, 30899, 'e', '7231fb98', $q$إطار بابه منخفض جدا$q$),
    (4, 30903, 'e', '37b02fa9', $q$لدي أصدقاء كبار في السن مثل جدي$q$),
    (5, 30954, 'e', '89d01600', $q$لماذا الشوكولا حلوة$q$),
    (6, 30958, 'e', '87e08195', $q$شكرا لك يا بيلي$q$),
    (7, 30960, 'e', '87e08195', $q$شكرا لك يا بيلي$q$)
  ) v(i, q, f, key, now);
  select md5(string_agg(now, '|' order by i)) into m from _qv;
  if m is distinct from 'b1ea94a1f96ada76c1bfefbbff199786' then
    raise exception 'المقتبسات: وصلت غيرَ ما أُرسل (القناة؟) — لا يُكتب شيء'; end if;
  for r in select * from _qv order by i loop
    select x into m from (
      select (regexp_matches(case r.f when 'b' then q.body else kk.explanation end, '«([^»]+)»', 'g'))[1] as x
      from questions q left join question_keys kk on kk.question_id = q.id where q.id = r.q and q.retired_at is null) s
    where left(md5(x), 8) = r.key limit 1;
    if m is null then raise exception 'السؤال % (%): المقتبَس % لا يوجد — لا يُكتب شيء', r.q, r.f, r.key; end if;
    m := '«' || m || '»';
    if r.f = 'b' then
      update questions set body = replace(body, m, '«' || substring(m from '^«([^\u0621-\u064A\u064B-\u0652]*)') || r.now || substring(m from '([^\u0621-\u064A\u064B-\u0652]*)»$') || '»') where id = r.q;
    else
      update question_keys set explanation = replace(explanation, m, '«' || substring(m from '^«([^\u0621-\u064A\u064B-\u0652]*)') || r.now || substring(m from '([^\u0621-\u064A\u064B-\u0652]*)»$') || '»') where question_id = r.q;
    end if;
    nq := nq + 1;
  end loop;
  if nq <> 7 then raise exception 'بُدّل % مقتبَساً لا 7 — لا يُكتب شيء', nq; end if;

  /* الحقول: سؤالٌ حيٌّ على هذه الكتب، والحقلُ كلُّه على بصمته */
  create temp table _ev on commit drop as select * from (values
    (1, 'q', 30903, '95d6141e0b06b7205bba99e292bc8fa5', $e$مَنْ ذَكَرَ المُتَحَدِّثُ مِثَالًا عَلَى أَصْدِقَائِهِ الكِبَارِ فِي السِّنِّ؟$e$),
    (2, 'o', 1603566, 'cda5e62eeecc9ed4eae11a787d517184', $e$اشْتَرَى دَرَّاجَةً عَالِيَةً وَجَلَسَ عَلَى كُرْسِيٍّ عَالٍ جِدّاً$e$),
    (3, 'o', 1603574, '541d11e766ace39f683e2859f59e7eb3', $e$أُمُّهُ الحَبِيبَةُ$e$),
    (4, 'k', 30898, '5e3d55e3dbb34e2c7bbcdb8307fd86e4', $e$ورد في النصّ «جلس على كرسي عال جدا.» ثم «أكل بشوكة طويلة جدا.».$e$),
    (5, 'k', 30904, '96575a69196b855d436dfd981d7edd71', $e$سأل المتحدّث «لكن من هو صديقي المفضل؟» ثم أجاب في السطر الأخير «إنها أمي!».$e$)
  ) v(i, t, id, o, now);
  select md5(string_agg(now, '|' order by i)) into m from _ev;
  if m is distinct from 'b496d3fc7f1ab1d18e14b5a8a246ff39' then
    raise exception 'الحقول: وصلت غيرَ ما أُرسل (القناة؟) — لا يُكتب شيء'; end if;
  create temp table _qs on commit drop as
    select q.id from questions q join items iq on iq.quiz_id = q.quiz_id and iq.kind = 'quiz' and iq.lesson_id in (2863,2864,3032,3033,3034,3035,3040,3041) where q.retired_at is null;
  for r in select * from _ev order by i loop
    m := case r.t
      when 'q' then (select md5(body) from questions where id = r.id and id in (select id from _qs))
      when 'o' then (select md5(body) from options where id = r.id and question_id in (select id from _qs))
      else (select md5(explanation) from question_keys where question_id = r.id and question_id in (select id from _qs)) end;
    if m is distinct from r.o then raise exception 'الحقل % %: ليس على بصمته أو ليس من أسئلة هذه الكتب — لا يُكتب شيء', r.t, r.id; end if;
    if r.t = 'q' then update questions set body = r.now where id = r.id;
    elsif r.t = 'o' then update options set body = r.now where id = r.id;
    else update question_keys set explanation = r.now where question_id = r.id; end if;
    ne := ne + 1;
  end loop;
  if ne <> 5 then raise exception 'بُدّل % حقلاً لا 5 — لا يُكتب شيء', ne; end if;

  /* حارسُ «» */
  for r in
    select q.id, f.f, f.x, trim(regexp_replace(regexp_replace(regexp_replace(regexp_replace(normalize(o.body, NFC), '[\u064B-\u065F\u0670\u0640\u06D6-\u06ED]', '', 'g'), '[\u0671\u0623\u0625\u0622]', U&'\0627', 'g'), U&'\0649', U&'\064A', 'g'), '[^\u0621-\u064A]+', ' ', 'g')) as go, trim(regexp_replace(regexp_replace(regexp_replace(regexp_replace(normalize(t.body, NFC), '[\u064B-\u065F\u0670\u0640\u06D6-\u06ED]', '', 'g'), '[\u0671\u0623\u0625\u0622]', U&'\0627', 'g'), U&'\0649', U&'\064A', 'g'), '[^\u0621-\u064A]+', ' ', 'g')) as gn
    from questions q
    join items iq on iq.quiz_id = q.quiz_id and iq.kind = 'quiz' and iq.lesson_id in (2863,2864,3032,3033,3034,3035,3040,3041)
    join _old o on o.lesson_id = iq.lesson_id
    join items t on t.lesson_id = iq.lesson_id and t.kind = 'text'
    left join question_keys kk on kk.question_id = q.id
    cross join lateral (values ('b', q.body), ('e', kk.explanation)) f(f, x)
    where q.retired_at is null and f.x is not null
  loop
    for fq in select mm[1] from regexp_matches(r.x, '«([^»]+)»', 'g') mm loop
      for m in select unnest(string_to_array(fq, '…')) loop
        if length(trim(regexp_replace(regexp_replace(regexp_replace(regexp_replace(normalize(m, NFC), '[\u064B-\u065F\u0670\u0640\u06D6-\u06ED]', '', 'g'), '[\u0671\u0623\u0625\u0622]', U&'\0627', 'g'), U&'\0649', U&'\064A', 'g'), '[^\u0621-\u064A]+', ' ', 'g'))) <= 3 then continue; end if;
        if position(' ' || trim(regexp_replace(regexp_replace(regexp_replace(regexp_replace(normalize(m, NFC), '[\u064B-\u065F\u0670\u0640\u06D6-\u06ED]', '', 'g'), '[\u0671\u0623\u0625\u0622]', U&'\0627', 'g'), U&'\0649', U&'\064A', 'g'), '[^\u0621-\u064A]+', ' ', 'g')) || ' ' in ' ' || r.go || ' ') = 0 then pre := pre + 1; continue; end if;
        if position(' ' || trim(regexp_replace(regexp_replace(regexp_replace(regexp_replace(normalize(m, NFC), '[\u064B-\u065F\u0670\u0640\u06D6-\u06ED]', '', 'g'), '[\u0671\u0623\u0625\u0622]', U&'\0627', 'g'), U&'\0649', U&'\064A', 'g'), '[^\u0621-\u064A]+', ' ', 'g')) || ' ' in ' ' || r.gn || ' ') = 0 then
          nbad := nbad + 1;
          bad := bad || E'\n' || r.id || '|' || r.f || '|' || left(md5(fq), 8) || '|' || trim(regexp_replace(regexp_replace(regexp_replace(regexp_replace(normalize(m, NFC), '[\u064B-\u065F\u0670\u0640\u06D6-\u06ED]', '', 'g'), '[\u0671\u0623\u0625\u0622]', U&'\0627', 'g'), U&'\0649', U&'\064A', 'g'), '[^\u0621-\u064A]+', ' ', 'g'));
        end if;
      end loop;
    end loop;
  end loop;
  if nbad > 0 then raise exception '406 · % مقتبَساً انكسر (سؤال|حقل|بصمة|حروف) — لا يُكتب شيء:%', nbad, bad; end if;

  raise notice '406 · % كتاباً على بصمة الأداة · و% مقتبَساً تبع الكتاب · و% حقلاً · وحارسُ «» مرّ (وقبلُ لم يكن في الكتاب: %)', nb, nq, ne, pre;
end $do$;

insert into public.sql_log (n, title, applied_at)
values ('406', 'تصحيحُ ملاحظات المحتوى في ثمانية كتبٍ من الصنف أ (المطابقة · ما أفسدته الترجمةُ الآليّة والمسح) — وما يذكرها في الأسئلة يتبعها — بحكم المالك', now())
on conflict (n) do update set applied_at = now();
