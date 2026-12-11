/* ══════════════════════════════════════════════════════════
   411 · ما يخالف السياسة الثقافيّة في 3038 «ألوانُ الطبيعة الساحرة»: لا رقص (الوردة) ولا موسيقى (خيارٌ في 30945) — والجروُ يبقى بحكم المالك

   لماذا: السياسةُ الثقافيّة (graded-reading-author §٩ · v0.3) — لا رقصَ ولا موسيقى. والكتابُ 3038 «ألوانُ الطبيعة الساحرة»
   بقي وحده بعد حذف 2948 (ترجمتِه الأخرى · 410) ⇐ يُصلَح فيه ما يخالفها: «وردةٌ بنفسجيّةٌ تَرقصُ مع يرقةٍ» ⇐ «تَحمِلُ يرقةً»،
   والخيارُ الصحيح في السؤال 30945 «أرى عصفوراً… يَعزفُ على النّاي» ⇐ «يَرتدي نظّارةً» (على أسلوب النصّ: قبّعةٌ وجوارب).
   والجروُ يبقى بحكم المالك (١١ ديسمبر): «ابقيه لا مشكلة» — لا بيتَ في القصّة ولا اقتناء.
   1 كتاباً · و0 مقتبَساً في الأسئلة يتبع الكتاب · و1 حقلاً يُبدَّل كلُّه على بصمته.

   🔒 لكلّ كتاب: مادّةُ نصٍّ واحدة · بصمتُه قبلُ = ما قيس · بصمتُه بعدُ = بصمةُ الأداة · وإلّا لا يُكتب شيء.
   🔒 وكلُّ مقتبَسٍ بين «» في سؤالٍ حيٍّ على هذه الكتب كان في الكتاب قبلُ ⇐ هو فيه بعدُ.
   ══════════════════════════════════════════════════════════ */
do $do$
declare
  r record; m text; fq text; k int; nb int := 0; nq int := 0; ne int := 0; bad text := ''; nbad int := 0; pre int := 0;
begin
  create temp table _old on commit drop as
    select i.lesson_id, i.body from items i where i.kind = 'text' and i.lesson_id in (3038);

  for r in select * from (values
    (3038, '7c4cd20949da1945116bedc1169b9724', '014d03cb5b0912122b60a3c14eeaabea', $b$أَرَى فَرَاشَةً زَرْقَاءَ، تُرَفْرِفُ قَائِلَةً: إِلَى اللِّقَاءِ.

أَرَى نَحْلَةً صَفْرَاءَ، تَرْتَشِفُ كُوبًا مِنَ الشَّايِ.

أَرَى سَمَكَةً حَمْرَاءَ فِي طَبَقٍ.

أَرَى ضِفْدِعًا أَخْضَرَ، يَلْعَبُ مَعَ جَرْوٍ.

أَرَى بَطَّةً بُرْتُقَالِيَّةً تَتَمَنَّى لِي حَظًّا سَعِيدًا.

أَرَى وَرْدَةً بَنَفْسَجِيَّةً تَحْمِلُ يَرَقَةً.

أَرَى قِطَّةً رَمَادِيَّةً وَسَوْدَاءَ تَرْتَدِي قُبَّعَةً بُرْتُقَالِيَّةً.

أَرَى فَأْرَةً رَمَادِيَّةً وَبُنِّيَّةً تَجْلِسُ بِتَخَفٍّ فِي بَيْتٍ وَرْدِيٍّ.

أَرَى ثَعْلَبًا أَحْمَرَ وَأَسْوَدَ اللَّوْنِ يَرْتَدِي جَوَارِبَ بَنَفْسَجِيَّةً.

أَرَى جَرَادًا أَخْضَرَ يَقْرَأُ صَحِيفَةً بِالْأَبْيَضِ وَالْأَسْوَدِ.

أَرَى مِعْزَةً سَوْدَاءَ وَبَنَفْسَجِيَّةً تُبْحِرُ فِي قَارِبٍ أَحْمَرَ.

أَرَى تِمْسَاحًا أَخْضَرَ وَبُنِّيًّا يُعْطِينِي ابْتِسَامَةً كَبِيرَةً.

أَرَى أَفْعَى وَرْدِيَّةً وَزَرْقَاءَ تَأْكُلُ قِطْعَةً مِنَ الْكَعْكِ.

أَرَى دَجَاجَةً صَفْرَاءَ وَحَمْرَاءَ تَكْتُبُ بِالْقَلَمِ.

أَرَى نَمِرًا أَسْوَدَ وَبُرْتُقَالِيًّا وَاقِفًا فِي الْمَاءِ.

أُشَاهِدُ بِعَيْنَيَّ السَّوْدَاوَيْنِ كُلَّ الْأَلْوَانِ الْجَمِيلَةِ كَأَنَّهَا تَطِيرُ.$b$)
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
  if nb <> 1 then raise exception 'كُتب % كتاباً لا 1 — لا يُكتب شيء', nb; end if;

  /* الحقول: سؤالٌ حيٌّ على هذه الكتب، والحقلُ كلُّه على بصمته */
  create temp table _ev on commit drop as select * from (values
    (1, 'o', 1603724, '6121f12c43309cd9ab52d053ea63db2a', $e$أَرَى عُصْفُوراً أَزْرَقَ وَأَصْفَرَ يَرْتَدِي نَظَّارَةً$e$)
  ) v(i, t, id, o, now);
  select md5(string_agg(now, '|' order by i)) into m from _ev;
  if m is distinct from '8ed53e9c3d4e847e3df3e9dbc058968b' then
    raise exception 'الحقول: وصلت غيرَ ما أُرسل (القناة؟) — لا يُكتب شيء'; end if;
  create temp table _qs on commit drop as
    select q.id from questions q join items iq on iq.quiz_id = q.quiz_id and iq.kind = 'quiz' and iq.lesson_id in (3038) where q.retired_at is null;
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
  if ne <> 1 then raise exception 'بُدّل % حقلاً لا 1 — لا يُكتب شيء', ne; end if;

  /* حارسُ «» */
  for r in
    select q.id, f.f, f.x, trim(regexp_replace(regexp_replace(regexp_replace(regexp_replace(normalize(o.body, NFC), '[\u064B-\u065F\u0670\u0640\u06D6-\u06ED]', '', 'g'), '[\u0671\u0623\u0625\u0622]', U&'\0627', 'g'), U&'\0649', U&'\064A', 'g'), '[^\u0621-\u064A]+', ' ', 'g')) as go, trim(regexp_replace(regexp_replace(regexp_replace(regexp_replace(normalize(t.body, NFC), '[\u064B-\u065F\u0670\u0640\u06D6-\u06ED]', '', 'g'), '[\u0671\u0623\u0625\u0622]', U&'\0627', 'g'), U&'\0649', U&'\064A', 'g'), '[^\u0621-\u064A]+', ' ', 'g')) as gn
    from questions q
    join items iq on iq.quiz_id = q.quiz_id and iq.kind = 'quiz' and iq.lesson_id in (3038)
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
  if nbad > 0 then raise exception '411 · % مقتبَساً انكسر (سؤال|حقل|بصمة|حروف) — لا يُكتب شيء:%', nbad, bad; end if;

  raise notice '411 · % كتاباً على بصمة الأداة · و% مقتبَساً تبع الكتاب · و% حقلاً · وحارسُ «» مرّ (وقبلُ لم يكن في الكتاب: %)', nb, nq, ne, pre;
end $do$;

insert into public.sql_log (n, title, applied_at)
values ('411', 'ما يخالف السياسة الثقافيّة في 3038 «ألوانُ الطبيعة الساحرة»: لا رقص (الوردة) ولا موسيقى (خيارٌ في 30945) — والجروُ يبقى بحكم المالك', now())
on conflict (n) do update set applied_at = now();
