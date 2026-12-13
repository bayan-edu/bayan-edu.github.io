/* ══════════════════════════════════════════════════════════
   419 · ما نُسب إلى الأنبياء ومَن في قصصهم ولم يرد (٩ كتب) — لفظُ القرآن، أو الصحيحُ بمصدره، أو حذف — والأسئلةُ تتبع (١٢ حقلاً) — بحكم المالك

   لماذا: حكمُ المالك في الأقوال المنسوبة إلى الأنبياء (395): «الوجه أ، نعم يستبدل بلفظ القرآن الكريم وما صح في السنة الشريفة»
   — كلُّ ما نُسب إلى نبيٍّ ولم يرد يُستبدل بلفظ القرآن أو بما صحّ في السنّة أو يُحذف — وع١٢: «لا بد من ذكر المصدر بشكل واضح
   واستبعاد أي شبهة أو ما لا يثبت بشكل قاطع». ثمّ «نعم نفذ المهمة بشكل مؤتمت حتى تنتهي وخذ القرار المناسب والاصح» على
   «فحص المكتبة كلّها عن أقوالٍ نُسبت إلى الأنبياء ولم ترد، يبدأ من 2774» (المرجأ في 418).
   الفحص على القاعدة الحيّة بعد 418 (٢٤٢ كتاباً · بصماتُها = القاعدة): كلُّ قولٍ مباشرٍ خارج ﴿ ﴾ في الكتب الدينيّة، وكلُّ
   فعلِ قولٍ غيرِ مباشر (دعا · سأل · طلب · حذّر · أوصى …) ومضمونُه — والحكمُ بالعين، والسببُ لكلّ موضعٍ في
   .tts-compare/prophet-419/edits-419.md:
     2774 قولُ نوحٍ «إنّ الله سينصرنا دائماً» ⇐ جوابُه في الموقف نفسه بلفظ القرآن (هود ٣٨ — آيةٌ تبنيها الأداةُ من المجمع)
     2944 قولٌ مختلَقٌ على لسان قوم نوح ⇐ يُحذف · 3127 قولُ قوم شعيب بغير لفظهم ⇐ حكايةٌ بالمعنى، و«أمام كلّ الناس» زيادةٌ
     في أمره ⇐ تُحذف · 2819 غايةُ دعاء زكريّا ⇐ «يرث النبوّة» (مريم ٦) · 2806 طلبُ هود ⇐ ﴿فَٱذۡكُرُوٓاْ ءَالَآءَ ٱللَّهِ﴾
     2817 «لأنّه كان صادقاً مخلصاً» علّةً للنبوّة — شبهة ⇐ «اصطفاه برسالته» (الأعراف ١٤٤) · 3135 رجوعُ الرجل إلى الناس
     وإخبارُهم لم يرد ⇐ ﴿وَلِنَجۡعَلَكَ ءَايَةٗ لِّلنَّاسِۖ﴾ معنىً · والثابتُ يُذكر مصدرُه: 2764 (البخاريّ) · 2932 (مسلم).
   والأسئلةُ تتبع الكتاب (قرار 278): 28974 جوابُه الآية · 29298 · 29624 بُني من جديد (كان «لماذا اصطفاه؟» وجوابُه الشبهة)
   · 29633 · 29634 — وكلُّ مقتبَسٍ بين «» فيها من الكتاب الجديد بحروفه.
   9 كتاباً · و0 مقتبَساً في الأسئلة يتبع الكتاب · و12 حقلاً يُبدَّل كلُّه على بصمته.

   🔒 لكلّ كتاب: مادّةُ نصٍّ واحدة · بصمتُه قبلُ = ما قيس · بصمتُه بعدُ = بصمةُ الأداة · وإلّا لا يُكتب شيء.
   🔒 وكلُّ مقتبَسٍ بين «» في سؤالٍ حيٍّ على هذه الكتب كان في الكتاب قبلُ ⇐ هو فيه بعدُ.
   ══════════════════════════════════════════════════════════ */
do $do$
declare
  r record; op record; nt text; m text; fq text; k int; nb int := 0; nq int := 0; ne int := 0; nti int := 0; bad text := ''; nbad int := 0; pre int := 0;
begin
  create temp table _old on commit drop as
    select i.lesson_id, i.body from items i where i.kind = 'text' and i.lesson_id in (2764,2774,2806,2817,2819,2932,2944,3127,3135);

  /* المواضع: (كتاب · موضعٌ بالحرف من الصفر · طولُ ما يُزال · ما يُوضع) — تُطبَّق من الآخر إلى الأوّل */
  create temp table _ops on commit drop as select * from (values
    (2764, 275, 11, $p$الْوَكِيلُ (رَوَاهُ الْبُخَارِيُّ).$p$),
    (2774, 501, 43, convert_from(decode('2YbZj9mI2K3ZjDog77S/2KXZkNmGINiq2Y7Ys9uh2K7Zjtix2Y/ZiNin2ZIg2YXZkNmG2ZHZjtinINmB2Y7YpdmQ2YbZkdmO2Kcg2YbZjtiz26HYrtmO2LHZjyDZhdmQ2YbZg9mP2YXboSDZg9mO2YXZjtinINiq2Y7Ys9uh2K7Zjtix2Y/ZiNmG2Y7vtL4gW9mH2Y/ZiNiv2Y06IDM4XS4=', 'base64'), 'UTF8')),
    (2806, 395, 30, $p$يَذْكُرُوا نِعَمَ اللَّهِ عَلَيْهِمْ.$p$),
    (2817, 404, 61, $p$وَاصْطَفَاهُ بِرِسَالَتِهِ.$p$),
    (2819, 128, 32, $p$يَرِثُ النُّبُوَّةَ.$p$),
    (2932, 508, 13, $p$وَأُحَاذِرُ» (رَوَاهُ مُسْلِمٌ).$p$),
    (2944, 354, 86, $p$$p$),
    (3127, 576, 38, $p$الْمُسْتَقِيمِ.$p$),
    (3127, 708, 67, $p$بِاسْتِكْبَارٍ إِنَّهُمْ يَفْعَلُونَ بِأَمْوَالِهِمْ كُلَّ مَا يُرِيدُونَ.$p$),
    (3135, 1381, 162, $p$وَجَعَلَهُ اللَّهُ آيَةً لِلنَّاسِ تَدُلُّ عَلَى قُدْرَتِهِ عَلَى الْبَعْثِ.

$p$)
  ) v(l, p, n, s);
  for r in select * from (values
    (2764, '206afb8385d8f306f0ca4e76e26dda53', '055aad1d726dbc93b2ea1a81d496536a', null::text),
    (2774, '7e465d1ae9cec6d9391b245220cbedbc', 'c52688da3b6e9ef00385dd19f2001220', null::text),
    (2806, '351d007c83d6410a0e7db71785d97ee5', '527e2ed8dc0ab3d6e017f99b17643aef', null::text),
    (2817, 'bf561157b48a49c0f7c9dac7d2a4537f', '718834488ec7e38980b0ec16ed68e62b', null::text),
    (2819, '67bd027cf64ad8c298ca0ae9259b11e7', '6f0c3e00f23dfab8fe7be38a5f633cf0', null::text),
    (2932, '80122f9d1ff3bb254a433fa9a78573fe', '2894da272d417703e45883946f76c272', null::text),
    (2944, 'cbe9ea730038f723d15f63b5744c5bf7', '55967f8c6694d64945e098f1c1f0b7c1', null::text),
    (3127, 'ce3dfed7f1fa24ce5d440f1b6d866d23', 'ad275402b85b86dabb1d0a1382fbaa84', null::text),
    (3135, '8e44f8af9132965c4e3d77b7d451f042', '23c2a31012b04299fee067df3e464d39', null::text)
  ) v(l, o, n, t) loop
    select count(*) into k from items where lesson_id = r.l and kind = 'text';
    if k <> 1 then raise exception 'الكتاب %: موادُّ نصّه % لا واحدة — لا يُكتب شيء', r.l, k; end if;
    select md5(body) into m from items where lesson_id = r.l and kind = 'text' for update;
    if m is distinct from r.o then
      raise exception 'الكتاب %: نصُّه تغيّر منذ القياس — لا يُكتب شيء', r.l; end if;
    select body into nt from items where lesson_id = r.l and kind = 'text';
    for op in select * from _ops where l = r.l order by p desc loop
      nt := overlay(nt placing op.s from op.p + 1 for op.n);
    end loop;
    if md5(nt) is distinct from r.n then raise exception 'الكتاب %: وصل النصُّ غيرَ ما أُرسل (القناة؟) — لا يُكتب شيء', r.l; end if;
    update items set body = nt where lesson_id = r.l and kind = 'text';
    nb := nb + 1;
  end loop;
  if nb <> 9 then raise exception 'كُتب % كتاباً لا 9 — لا يُكتب شيء', nb; end if;

  /* الحقول: سؤالٌ حيٌّ على هذه الكتب، والحقلُ كلُّه على بصمته */
  create temp table _ev on commit drop as select * from (values
    (1, 'o', 1597537, '57fd5a3e36da03c3580380f886b69383', convert_from(decode('77S/2KXZkNmGINiq2Y7Ys9uh2K7Zjtix2Y/ZiNin2ZIg2YXZkNmG2ZHZjtinINmB2Y7YpdmQ2YbZkdmO2Kcg2YbZjtiz26HYrtmO2LHZjyDZhdmQ2YbZg9mP2YXboSDZg9mO2YXZjtinINiq2Y7Ys9uh2K7Zjtix2Y/ZiNmG2Y7vtL4=', 'base64'), 'UTF8')),
    (2, 'k', 28974, '862e23a8558bc8c79fe54767c22c90e0', convert_from(decode('2KfZhNmG2Y7Zkdi12Y/ZkSDZitmO2LDZktmD2Y/YsdmPINix2Y7Yr9mO2ZHZh9mPINio2ZDZhNmO2YHZkti42ZAg2KfZhNmC2Y/YsdmS2KLZhtmQINin2YTZg9mO2LHZkNmK2YXZkDogwqvZgtmO2KfZhNmOINmE2Y7Zh9mP2YXZkiDZhtmP2YjYrdmMOiDvtL/YpdmQ2YYg2KrZjtiz26HYrtmO2LHZj9mI2KfZkiDZhdmQ2YbZkdmO2Kcg2YHZjtil2ZDZhtmR2Y7YpyDZhtmO2LPbodiu2Y7YsdmPINmF2ZDZhtmD2Y/ZhduhINmD2Y7ZhdmO2Kcg2KrZjtiz26HYrtmO2LHZj9mI2YbZju+0viBb2YfZj9mI2K/ZjTogMzhdLsK7Lg==', 'base64'), 'UTF8')),
    (3, 'o', 1598523, '307b8d395720795110b28e7528d1c42f', $e$أَنْ يَذْكُرُوا نِعَمَ اللَّهِ عَلَيْهِمْ$e$),
    (4, 'k', 29298, '8146e0d49c4204e3866f500757f50321', $e$النَّصُّ يَذْكُرُ طَلَبَهُ بَعْدَ دَعْوَتِهِمْ إِلَى عِبَادَةِ اللَّهِ: «طَلَبَ هُودٌ مِنْ قَوْمِهِ أَنْ يَذْكُرُوا نِعَمَ اللَّهِ عَلَيْهِمْ.».$e$),
    (5, 'q', 29624, 'db0c89a39ef018418afcad308d04a70d', $e$بِمَاذَا أَكْرَمَ اللَّهُ تَعَالَى مُوسَى عِنْدَ الشَّجَرَةِ المُبَارَكَةِ كَمَا وَرَدَ فِي النَّصِّ؟$e$),
    (6, 'o', 1599518, 'a094c4e80f93c8961581ec6ebdfc54c1', $e$أَعْطَاهُ قُصُورًا وَجُنُودًا كَثِيرَةً$e$),
    (7, 'o', 1599519, 'c2d75a7d9061a9ffd5ce5d0c8118d080', $e$جَعَلَهُ أَغْنَى النَّاسِ فِي أَرْضِهِ$e$),
    (8, 'o', 1599520, 'd53afe9beb2525ddbef7ddf5835bb5a2', $e$كَلَّمَهُ وَاصْطَفَاهُ بِرِسَالَتِهِ$e$),
    (9, 'k', 29624, '5c2cfbcf9274c7b574ac31d20a54110b', $e$النَّصُّ يَذْكُرُ ذَلِكَ صَرَاحَةً: «نَادَاهُ رَبُّ الْعَالَمِينَ عِنْدَ الشَّجَرَةِ الْمُبَارَكَةِ.» ثُمَّ: «كَلَّمَهُ اللَّهُ وَاصْطَفَاهُ بِرِسَالَتِهِ.».$e$),
    (10, 'k', 29633, 'bce2a8ab08c12405736845486ce128a1', $e$يَبْدَأُ النَّصُّ بِقَوْلِهِ: «سَأَلَ رَبَّهُ أَنْ يَرْزُقَهُ وَلَدًا صَالِحًا يَرِثُ النُّبُوَّةَ.»، ثُمَّ: «فَقَامَ يُصَلِّي فِي الْمِحْرَابِ خَاشِعًا لِرَبِّ الْعَالَمِينَ.» وَ«جَاءَتْهُ الْمَلَائِكَةُ الْكِرَامُ بِبِشَارَةٍ كَبِيرَةٍ.»، وَأَخِيرًا: «وَسَبَّحَ اللَّهَ بُكْرَةً وَعَشِيًّا عَلَى فَضْلِهِ.».$e$),
    (11, 'o', 1599549, 'd100ff0966a5656e8f07db2946271aaa', $e$لِكَيْ يَرِثَ النُّبُوَّةَ مِنْ بَعْدِهِ$e$),
    (12, 'k', 29634, '7ccd60de8163e89c1c0972cf36efc505', $e$النَّصُّ يُبَيِّنُ غَايَتَهُ: «سَأَلَ رَبَّهُ أَنْ يَرْزُقَهُ وَلَدًا صَالِحًا يَرِثُ النُّبُوَّةَ.».$e$)
  ) v(i, t, id, o, now);
  select md5(string_agg(now, '|' order by i)) into m from _ev;
  if m is distinct from '592983e4f2815e817d6c9898fb9abc68' then
    raise exception 'الحقول: وصلت غيرَ ما أُرسل (القناة؟) — لا يُكتب شيء'; end if;
  create temp table _qs on commit drop as
    select q.id from questions q join items iq on iq.quiz_id = q.quiz_id and iq.kind = 'quiz' and iq.lesson_id in (2764,2774,2806,2817,2819,2932,2944,3127,3135) where q.retired_at is null;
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
  if ne <> 12 then raise exception 'بُدّل % حقلاً لا 12 — لا يُكتب شيء', ne; end if;

  /* حارسُ «» */
  for r in
    select q.id, f.f, f.x, trim(regexp_replace(regexp_replace(regexp_replace(regexp_replace(normalize(o.body, NFC), '[\u064B-\u065F\u0670\u0640\u06D6-\u06ED]', '', 'g'), '[\u0671\u0623\u0625\u0622]', U&'\0627', 'g'), U&'\0649', U&'\064A', 'g'), '[^\u0621-\u064A]+', ' ', 'g')) as go, trim(regexp_replace(regexp_replace(regexp_replace(regexp_replace(normalize(t.body, NFC), '[\u064B-\u065F\u0670\u0640\u06D6-\u06ED]', '', 'g'), '[\u0671\u0623\u0625\u0622]', U&'\0627', 'g'), U&'\0649', U&'\064A', 'g'), '[^\u0621-\u064A]+', ' ', 'g')) as gn
    from questions q
    join items iq on iq.quiz_id = q.quiz_id and iq.kind = 'quiz' and iq.lesson_id in (2764,2774,2806,2817,2819,2932,2944,3127,3135)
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
  if nbad > 0 then raise exception '419 · % مقتبَساً انكسر (سؤال|حقل|بصمة|حروف) — لا يُكتب شيء:%', nbad, bad; end if;

  raise notice '419 · % كتاباً على بصمة الأداة · و% مقتبَساً تبع الكتاب · و% حقلاً · وحارسُ «» مرّ (وقبلُ لم يكن في الكتاب: %)', nb, nq, ne, pre;
end $do$;

insert into public.sql_log (n, title, applied_at)
values ('419', 'ما نُسب إلى الأنبياء ومَن في قصصهم ولم يرد (٩ كتب) — لفظُ القرآن، أو الصحيحُ بمصدره، أو حذف — والأسئلةُ تتبع (١٢ حقلاً) — بحكم المالك', now())
on conflict (n) do update set applied_at = now();
