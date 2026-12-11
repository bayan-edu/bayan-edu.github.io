/* ══════════════════════════════════════════════════════════
   412 · أصواتُ الحيوان بأسمائها بحكم المالك: الضفدعةُ تَنِقّ (2988) والعصفورُ يغرّد (2951) — وغناءُ الأمّ يبقى (2793)

   لماذا: حكمُ المالك (١١ ديسمبر) في الغناء — والسياسةُ الثقافيّة (§٩) تمنع «الموسيقى» ولا تذكر الغناء ⇐ سُئل فحكم:
   «سمِّ أصوات الحيوان بأسمائها، كنقيق الضفدعة وتغريد الطيور، وأبقِ غناء الأم لطفلها» (2793 يبقى).
   2988 «اليعسوب والضفدع»: غِناءٌ ⇐ نَقِيق · تُغنّي ⇐ تَنِقّ — في النصّ وسؤالٍ وشرحين وأربعة خيارات · وفي الجمل نفسِها خطآن:
   «بُرْكة» (طائر) ⇐ «بِرْكة» (ماء — وفي آخر الكتاب «الْبِرْكَةِ») · و«تَعْرِفْ ماذا تفعل» ⇐ «لَمْ تَعْرِفْ» (سقطت «لم»).
   2951 «من هو صديقنا؟»: «لا نمانع غِنائَه» ⇐ «تَغْرِيدَه» (والعصفورُ صاحبُه) · وخيارٌ خاطئ «يتعلّم الغناء» ⇐ «التغريد».
   (و2973 خيارٌ واحدٌ بلا نصّ ⇐ في 412b.) والنصّان يُرسَلان NFC كلَّهما — وفي 2988 علاماتٌ كانت شدّةً قبل فتحة، فتُرتَّب.
   2 كتاباً · و0 مقتبَساً في الأسئلة يتبع الكتاب · و8 حقلاً يُبدَّل كلُّه على بصمته.

   🔒 لكلّ كتاب: مادّةُ نصٍّ واحدة · بصمتُه قبلُ = ما قيس · بصمتُه بعدُ = بصمةُ الأداة · وإلّا لا يُكتب شيء.
   🔒 وكلُّ مقتبَسٍ بين «» في سؤالٍ حيٍّ على هذه الكتب كان في الكتاب قبلُ ⇐ هو فيه بعدُ.
   ══════════════════════════════════════════════════════════ */
do $do$
declare
  r record; m text; fq text; k int; nb int := 0; nq int := 0; ne int := 0; bad text := ''; nbad int := 0; pre int := 0;
begin
  create temp table _old on commit drop as
    select i.lesson_id, i.body from items i where i.kind = 'text' and i.lesson_id in (2951,2988);

  for r in select * from (values
    (2951, '6b5082d0c58d603fdc5a3f98761834d9', '40d20fc985db5f4a6725bbb80d224faf', $b$هَل بإمكانِكم أَنْ تُخَمِنوا مَنْ هو صَدِيقُنا المُقَرَب؟

هو لا يُشبِهُنا عَلى الاطلاق.

صَدِيقُنا المُقَرَبُ هو عُصفور!

أنا وَحيدُ القَرن.

أنا مُغطى بالبراغيث.

عُصْفور يأكُلُ البَرَاغيث كُلَها.

أنا التِمساح.

أنا لا أَستَطيعُ تَنظيفَ أَسناني.

عُصفور يُحافظ على أَسناني كُلِها نَظيفةً.

أنا الزَرَافَة.

لا أَستَطيعُ حَكَّ رَأسي.

عُصفور يُمكِنهُ الوصولُ إلى المَكانِ الصَحيحِ.

أنا الحِمارُ الوحشيّ.

أنا لا أَستَطيعُ رؤيَةَ الأشياءِ البَعيدَةِ.

عُصفور يَملِكُ عُيوناً عَظيّمَةً،

لِذا عِندَما يَبدأ بِالمُراقَبَةِ أَكونُ بأمانٍ.

قد يكون عُصفور مُختَلِفاً عنّا، لكن لَيسَ هُنالكَ مُشكِلةٌ في ذَلِكَ...

نحنُ لا نُمانعُ تَغْرِيدَهُ حَتّى!

هَل سَتَكونُ صَدِيقي؟$b$),
    (2988, '140b9127ac991bd2f4ac3c0515aba81f', 'c14b5271f91aa1fdf19f06b2ff744ce5', $b$كَانَتْ يَعْسُوبَةٌ تَطِيرُ فَوْقَ الزُّهُورِ.

فَاجَأَهَا المَطَرُ.

أَصْبَحَتْ أَجْنِحَتُهَا ثَقِيلَةً، ثَقِيلَةً جِدًّا.

لَمْ تَعْرِفْ مَاذَا تَفْعَلُ، فَتَوَقَّفَتْ. اخْتَارَتْ وَرَقَةً جَمِيلَةً وَاسْتَنَدَتْ إِلَيْهَا.

سَرْعَانَ مَا تَوَقَّفَ المَطَرُ عَنِ الهُطُولِ. وَظَهَرَتِ الشَّمْسُ مُشْرِقَةً.

وَأَثْنَاءَ طَيَرَانِهَا، وَجَدَتْ نَفْسَهَا أَمَامَ شَجَرَةٍ جَمِيلَةٍ جِدًّا. وَبِجَانِبِ الشَّجَرَةِ كَانَ هُنَاكَ بِرْكَةٌ يَأْتِي مِنْهَا نَقِيقٌ عَذْبٌ.

اتَّجَهَتِ اليَعْسُوبَةُ نَحْوَ البِرْكَةِ. وَهُنَاكَ، وَبِدَهْشَةٍ كَبِيرَةٍ، اكْتَشَفَتْ أَنَّ الَّتِي كَانَتْ تَنِقُّ هِيَ ضِفْدَعَةٌ كَبِيرَةٌ.

كَانَ نَقِيقُ الضِّفْدَعَةِ يَجْذِبُ يَعَاسِيبَ أُخْرَى.

كَانَتِ اليَعْسُوبَةُ حَائِرَةً. لِمَاذَا كَانَتِ الضِّفْدَعَةُ، وَهِيَ عَدُوٌّ لَهَا، تَنِقُّ لِليَعَاسِيبِ؟

وَهَكَذَا رَوَتِ الضِّفْدَعَةُ قِصَّتَهَا لِليَعْسُوبَةِ. عِنْدَمَا كَانَتْ شَرْغُوفًا، كَانَتِ الضِّفْدَعَاتُ الأُخْرَيَاتُ يَسْخَرْنَ مِنْهَا بِسَبَبِ صَوْتِهَا، وَوَحْدَهَا يَعْسُوبَةٌ وَاحِدَةٌ أَصْبَحَتْ صَدِيقَتَهَا. وَمُنْذُ ذَلِكَ الحِينِ، وَهِيَ تَنِقُّ لَهُنَّ فَقَطْ.

عِنْدَهَا، قَرَّرَتِ اليَعْسُوبَةُ أَنْ تَبْقَى لِبَعْضِ الْوَقْتِ بِجَانِبِ الْبِرْكَةِ، وَأَنْ تَسْتَمِعَ إِلَى نَقِيقِ الضِّفْدَعَةِ الْجَمِيلِ.$b$)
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
  if nb <> 2 then raise exception 'كُتب % كتاباً لا 2 — لا يُكتب شيء', nb; end if;

  /* الحقول: سؤالٌ حيٌّ على هذه الكتب، والحقلُ كلُّه على بصمته */
  create temp table _ev on commit drop as select * from (values
    (1, 'q', 30647, 'e592065f4c9ef51304126ce355a3bdf5', $e$لِمَاذَا أَصْبَحَتِ الضِّفْدَعَةُ الكَبِيرَةُ تَنِقُّ لِلْيَعَاسِيبِ فَقَطْ؟$e$),
    (2, 'k', 30647, '3de23c8d028f5a32aba077ef8d368502', $e$وَضَّحَتِ الضِّفْدَعَةُ السَّبَبَ: «وَوَحْدَهَا يَعْسُوبَةٌ وَاحِدَةٌ أَصْبَحَتْ صَدِيقَتَهَا. وَمُنْذُ ذَلِكَ الحِينِ، وَهِيَ تَنِقُّ لَهُنَّ فَقَطْ.»$e$),
    (3, 'k', 30648, '22565af6a65a9a0abf897c8e554e828f', $e$فِي البِدَايَةِ كَانَتْ حَائِرَةً لِأَنَّ الضِّفْدَعَةَ عَدُوٌّ لَهَا، وَفِي النِّهَايَةِ: «عِنْدَهَا، قَرَّرَتِ اليَعْسُوبَةُ أَنْ تَبْقَى لِبَعْضِ الْوَقْتِ بِجَانِبِ الْبِرْكَةِ، وَأَنْ تَسْتَمِعَ إِلَى نَقِيقِ الضِّفْدَعَةِ الْجَمِيلِ.»$e$),
    (4, 'o', 1602738, '2671fadc027b76564fb94344596568db', $e$بِسَبَبِ صَوْتِهَا الَّذِي كَانَتْ تَنِقُّ بِهِ.$e$),
    (5, 'o', 1602742, 'b2d12be3a461c6d61aeccb7cd6fdd20a', $e$لِأَنَّ الطُّيُورَ وَالأَسْمَاكَ مَنَعَتْهَا مِنَ النَّقِيقِ فَوْقَ الشَّجَرَةِ.$e$),
    (6, 'o', 1602745, 'b459de785d45ddc1dd0ca3265629428f', $e$زَالَتْ حَيْرَتُهَا وَخَوْفُهَا، وَقَرَّرَتِ البَقَاءَ قُرْبَ البِرْكَةِ لِلِاسْتِمَاعِ إِلَى نَقِيقِهَا الجَمِيلِ.$e$),
    (7, 'o', 1602747, 'be49295f3d205bcfca27515e8947f85d', $e$صَنِيعٌ خَاطِئٌ؛ لِأَنَّهُ جَعَلَ الضِّفْدَعَةَ تَتَوَقَّفُ عَنِ النَّقِيقِ بِجَانِبِ الشَّجَرَةِ.$e$),
    (8, 'o', 1602157, 'ef0679c2ae11ae2c3dddb345291ddfa0', $e$يَتَعَلَّمُ التَّغْرِيدَ بِصَوْتٍ جَمِيلٍ مِثْلَ الطُّيُورِ الصَّغِيرَةِ.$e$)
  ) v(i, t, id, o, now);
  select md5(string_agg(now, '|' order by i)) into m from _ev;
  if m is distinct from 'fff42cfd921c4e8f41e499d2ddeca1b9' then
    raise exception 'الحقول: وصلت غيرَ ما أُرسل (القناة؟) — لا يُكتب شيء'; end if;
  create temp table _qs on commit drop as
    select q.id from questions q join items iq on iq.quiz_id = q.quiz_id and iq.kind = 'quiz' and iq.lesson_id in (2951,2988) where q.retired_at is null;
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
  if ne <> 8 then raise exception 'بُدّل % حقلاً لا 8 — لا يُكتب شيء', ne; end if;

  /* حارسُ «» */
  for r in
    select q.id, f.f, f.x, trim(regexp_replace(regexp_replace(regexp_replace(regexp_replace(normalize(o.body, NFC), '[\u064B-\u065F\u0670\u0640\u06D6-\u06ED]', '', 'g'), '[\u0671\u0623\u0625\u0622]', U&'\0627', 'g'), U&'\0649', U&'\064A', 'g'), '[^\u0621-\u064A]+', ' ', 'g')) as go, trim(regexp_replace(regexp_replace(regexp_replace(regexp_replace(normalize(t.body, NFC), '[\u064B-\u065F\u0670\u0640\u06D6-\u06ED]', '', 'g'), '[\u0671\u0623\u0625\u0622]', U&'\0627', 'g'), U&'\0649', U&'\064A', 'g'), '[^\u0621-\u064A]+', ' ', 'g')) as gn
    from questions q
    join items iq on iq.quiz_id = q.quiz_id and iq.kind = 'quiz' and iq.lesson_id in (2951,2988)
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
  if nbad > 0 then raise exception '412 · % مقتبَساً انكسر (سؤال|حقل|بصمة|حروف) — لا يُكتب شيء:%', nbad, bad; end if;

  raise notice '412 · % كتاباً على بصمة الأداة · و% مقتبَساً تبع الكتاب · و% حقلاً · وحارسُ «» مرّ (وقبلُ لم يكن في الكتاب: %)', nb, nq, ne, pre;
end $do$;

insert into public.sql_log (n, title, applied_at)
values ('412', 'أصواتُ الحيوان بأسمائها بحكم المالك: الضفدعةُ تَنِقّ (2988) والعصفورُ يغرّد (2951) — وغناءُ الأمّ يبقى (2793)', now())
on conflict (n) do update set applied_at = now();
