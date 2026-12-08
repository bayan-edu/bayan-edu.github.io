/* ══════════════════════════════════════════════════════════
   399 · الأقوالُ القصيرةُ بلفظ القرآن والقائلُ قبل الآية: ما قيل بلفظ آيةٍ يُنقل بنصّ المصحف، والإطارُ يسمّي قائلَها ومخاطَبَها، والأسئلةُ تتبع الكتاب

   لماذا: طلبُ المالك (ع٩ · ٨ ديسمبر): «نعم، افحص المكتبة كلها» ثمّ «نعم، أعدّ الدفعة 399 تجربةً جافّة».
   فحصُ 396 كان لا يرى قولاً أقصرَ من أربع كلمات ولا ما تغيّر رسمُ كلمةٍ من أوّله، وفحصُ القائل قبل كلّ آيةٍ لم يُجرَ قبلُ.
   ما يُكتب: 5 كتبٍ من «مكتبة بيان» العربيّة — القولُ على لسان أحدٍ بلفظ آيةٍ يُنقل بنصّ المصحف بين قوسين
   بإحالته · وإطارُ القول يسمّي قائلَ الآية ومخاطَبَها كما في المصحف · وكلمةٌ أُلصقت بلفظ آيةٍ في السرد تُحذف ·
   و5 حقولٍ في السؤالين 28627 و28780 تتبع الكتاب (قرار 278): ما يقتبسه الشرحُ في الكتاب بحرفه، وخياراتٌ بلسان الغائب.
   ولّدته: tools/arabic_library_short_speech_fix.mjs --sql (القراراتُ فيه صراحةً · قبل وبعد عُرض على المالك · 2026-12-08)

   1 أجزاءٍ ثمّ حارسٌ عامّ: كلُّ جزءٍ كتبٌ مع أسئلتها في معاملةٍ واحدة — فلا يُرى كتابٌ معدَّلٌ وأسئلتُه قديمة.
   تُرسل الأجزاءُ واحداً واحداً لحجمها، ويُشغَّل الملفُّ كلُّه مرّةً واحدةً إن شئت (فيكون معاملةً واحدة).
   🔒 حرّاس: كلُّ نصٍّ وحقلٍ بصمتُه بصمتُه يومَ التجربة، وبصمةُ الناتج ما قِيس · لا سؤالَ ضغطٍ أو حكمٍ في هذه الكتب ·
      لا إجابةَ على سؤالٍ يُعدَّل · وفي آخر كلّ جزءٍ وفي الحارس العامّ: كلُّ ما يقتبسه شرحٌ بين «» في الكتاب، وكلُّ آيةٍ في
      سؤالٍ نصُّ المجمع (بصمتُها من المسموح)، ولا نسخةَ قديمةً في مقطع — وإلّا لا يُكتب شيءٌ من ذلك الجزء.
   ♻️ يُعاد تشغيلُه: ما بصمتُه بصمةُ الناتج يُتجاوز.
   🔤 النصوصُ بـbase64: توحيدُ يونيكود في قناةٍ يمرّ بها الملفّ يقلب ترتيبَ الحركات في نصّ المجمع.
   ══════════════════════════════════════════════════════════ */

-- ── الجزء 1 من 1: الكتب 2732 · 2755 · 2820 · 3120 · 3125 ──
do $do$
declare
  r record; e record; b text; nb int := 0; sb int := 0; nq int := 0; sq int := 0; v_bad text;
  v_ids constant bigint[] := array[2732,2755,2820,3120,3125];
  v_qids constant bigint[] := array[28627,28780]::bigint[];
  v_ok constant text[] := array['b5bf4f518d3346dc9ff6a45b643327fa','c0a5de4c2549bf76b9721a4b72c6f794','864993ce4f564cddcdbbc13044914f75'];
begin
  if exists (select 1 from items i join questions x on x.quiz_id = i.quiz_id and x.retired_at is null
              where i.lesson_id = any(v_ids) and x.kind in ('sentence','judge')) then
    raise exception 'في أحد الكتب سؤالُ ضغطٍ أو حكم — لا يُكتب شيء'; end if;
  if exists (select 1 from answers a where a.question_id = any(v_qids)) then
    raise exception 'على سؤالٍ يُعدَّل إجاباتٌ — لا يُكتب شيء'; end if;
  if (select count(*) from questions x where x.id = any(v_qids) and x.retired_at is null) <> cardinality(v_qids) then
    raise exception 'سؤالٌ يُعدَّل لا يوجد أو متقاعد — لا يُكتب شيء'; end if;

  for r in select * from jsonb_to_recordset($kf$[
  {"item":5334,"lesson":2732,"md5_old":"6277d79a72a0e4e81e1c02df05595794","md5_new":"17a4e4cc136e9756505a076fa237b3b5","edits":[{"at":115,"len":36,"b":"77S/2YfZkNmK2Y4g2LnZjti12Y7Yp9mK2Y4g2KPZjtiq2Y7ZiNmO2YPZkdmO2KTZj9in2ZIg2LnZjtmE2Y7Zituh2YfZjtinINmI2Y7Yo9mO2YfZj9i02ZHZjyDYqNmQ2YfZjtinINi52Y7ZhNmO2YnZsCDYutmO2YbZjtmF2ZDZiiDZiNmO2YTZkNmK2Y4g2YHZkNmK2YfZjtinINmF2Y7ZgNmU2Y7Yp9ix2ZDYqNmPINij2Y/Yrtuh2LHZjtmJ2bDvtL4gW9i32bDZh9mwOiAxOF0="}]},
  {"item":5394,"lesson":2755,"md5_old":"79cb6c1056020b02fe06942796e105aa","md5_new":"803d921654bd01a13c995b9072e83908","edits":[{"at":341,"len":24,"b":"77S/2YrZjtmw2YXZjtix26HZitmO2YXZjyDYo9mO2YbZkdmO2YnZsCDZhNmO2YPZkCDZh9mO2bDYsNmO2Kfblu+0viBb2KLZhCDYudmF2LHYp9mGOiAzN10u"}]},
  {"item":5640,"lesson":2820,"md5_old":"61930ef514065ed804e117003b6075a3","md5_new":"af3e0aa507ef2fcb7f4dc9257c8720d9","edits":[{"at":259,"len":4,"b":"2KfZktmE2YTZjtmR2YDZh9mPINiq2Y7YudmO2KfZktmE2Y7ZidmS"}]},
  {"item":6277,"lesson":3120,"md5_old":"5357a19765a1c096a507530638bb3690","md5_new":"999101db7a8b97604bae2ffd2046ea9c","edits":[{"at":851,"len":13,"b":"2YjZjtmC2Y7Yp9mE2Y4g2YTZjtmH2Y/ZhdmS"},{"at":1329,"len":31,"b":"OiDvtL/ZitmO2bDZhNmO2Yrbodiq2Y4g2YLZjtmI26HZhdmQ2Yog2YrZjti526HZhNmO2YXZj9mI2YbZju+0viBb2YrYszogMjZd"},{"at":1515,"len":11,"b":""}]},
  {"item":6282,"lesson":3125,"md5_old":"5cdded735b9c29651007daab019cd7da","md5_new":"18cebd9b79b24c1de3763e7da55d92d6","edits":[{"at":1137,"len":32,"b":""}]}
]$kf$::jsonb)
             as x(item bigint, lesson bigint, md5_old text, md5_new text, edits jsonb)
  loop
    select i.body into b from items i where i.id = r.item and i.lesson_id = r.lesson and i.kind = 'text' for update;
    if not found then raise exception 'المادّة % (الدرس %) لا توجد', r.item, r.lesson; end if;
    if md5(b) = r.md5_new then sb := sb + 1; continue; end if;
    if md5(b) is distinct from r.md5_old then
      raise exception 'المادّة % (الدرس %): نصُّها تغيّر منذ التجربة — لا يُكتب شيء', r.item, r.lesson; end if;
    for e in select (x->>'at')::int as at, (x->>'len')::int as len, convert_from(decode(x->>'b', 'base64'), 'UTF8') as t
               from jsonb_array_elements(r.edits) x order by (x->>'at')::int desc
    loop
      b := overlay(b placing e.t from e.at + 1 for e.len);
    end loop;
    if md5(b) <> r.md5_new then raise exception 'المادّة % (الدرس %): الناتجُ غيرُ ما قِيس — لا يُكتب شيء', r.item, r.lesson; end if;
    update items set body = b where id = r.item;
    nb := nb + 1;
  end loop;

  for r in select * from jsonb_to_recordset($kf$[
  {"q":28627,"lesson":2732,"f":"opt","oid":1596484,"md5_old":"511ad4c3b9c0fab024e6945eed729124","md5_new":"87e6787c330a3c04534fc059866e6f63","at":0,"len":25,"b":"2KXZkNmG2Y7ZkdmH2Y7YpyDYs9mO2YHZkNmK2YbZjtiq2Y/Zh9mPINin2YTZjtmR2KrZkNmKINmK"},
  {"q":28627,"lesson":2732,"f":"opt","oid":1596485,"md5_old":"f4e0b9e36806aa67629f0232edf42f4d","md5_new":"358a20cba7e6731bbcb90f8028d90642","at":0,"len":14,"b":"2KXZkNmG2Y7ZkdmH2Y7YpyDYudmO2LXZjtin2YfZjyDZig=="},
  {"q":28627,"lesson":2732,"f":"opt","oid":1596486,"md5_old":"114fc9a456382eaf21f5e5314a027f3b","md5_new":"8047207442146ba8c99f19917314691d","at":0,"len":15,"b":"2KXZkNmG2Y7ZkdmH2Y7YpyDYtNmO2KzZjtix2Y7YqdmMINmK"},
  {"q":28627,"lesson":2732,"f":"ex","oid":null,"md5_old":"cea429a17cb4010b8c0a1b04674e0884","md5_new":"e45d7bce58aef51157b4e5cad28fa3b6","at":57,"len":37,"b":"77S/2YfZkNmK2Y4g2LnZjti12Y7Yp9mK2Y4g2KPZjtiq2Y7ZiNmO2YPZkdmO2KTZj9in2ZIg2LnZjtmE2Y7Zituh2YfZjtinINmI2Y7Yo9mO2YfZj9i02ZHZjyDYqNmQ2YfZjtinINi52Y7ZhNmO2YnZsCDYutmO2YbZjtmF2ZDZiiDZiNmO2YTZkNmK2Y4g2YHZkNmK2YfZjtinINmF2Y7ZgNmU2Y7Yp9ix2ZDYqNmPINij2Y/Yrtuh2LHZjtmJ2bDvtL4="},
  {"q":28780,"lesson":2755,"f":"ex","oid":null,"md5_old":"02a38f4f83bffcdcc6ff33ceb1206c2e","md5_new":"482c15525b18bd9fb178ebb9efd5a8a9","at":132,"len":24,"b":"77S/2YrZjtmw2YXZjtix26HZitmO2YXZjyDYo9mO2YbZkdmO2YnZsCDZhNmO2YPZkCDZh9mO2bDYsNmO2Kfblu+0vg=="}
]$kf$::jsonb)
             as x(q bigint, lesson bigint, f text, oid bigint, md5_old text, md5_new text, at int, len int, b text)
  loop
    if not exists (select 1 from items i join questions x on x.quiz_id = i.quiz_id where i.lesson_id = r.lesson and x.id = r.q) then
      raise exception 'السؤال % ليس من الكتاب % — لا يُكتب شيء', r.q, r.lesson; end if;
    if r.f = 'stem' then select x.body into b from questions x where x.id = r.q for update;
    elsif r.f = 'opt' then select o.body into b from options o where o.id = r.oid and o.question_id = r.q for update;
    elsif r.f = 'ex' then select k.explanation into b from question_keys k where k.question_id = r.q for update;
    else raise exception 'حقلٌ لا يُعرف: %', r.f; end if;
    if not found then raise exception 'السؤال % (%) لا يوجد', r.q, r.f; end if;
    if md5(b) = r.md5_new then sq := sq + 1; continue; end if;
    if md5(b) is distinct from r.md5_old then
      raise exception 'السؤال % (% %): نصُّه تغيّر منذ التجربة — لا يُكتب شيء', r.q, r.f, r.oid; end if;
    b := overlay(b placing convert_from(decode(r.b, 'base64'), 'UTF8') from r.at + 1 for r.len);
    if md5(b) <> r.md5_new then raise exception 'السؤال % (%): الناتجُ غيرُ ما قِيس — لا يُكتب شيء', r.q, r.f; end if;
    if r.f = 'stem' then update questions set body = b where id = r.q;
    elsif r.f = 'opt' then update options set body = b where id = r.oid;
    else update question_keys set explanation = b where question_id = r.q; end if;
    nq := nq + 1;
  end loop;

  select string_agg(x, ' · ') into v_bad from (
    select qt.lesson_id || ' س' || qt.qid || ': «' || left(qt.f, 50) || '»' x from (
      select i.lesson_id, x.id qid, f.f,
             ' ' || btrim(regexp_replace(translate(regexp_replace(normalize(library_book_text(i.quiz_id), NFC), '[\u064B-\u065F\u0670\u0640\u06D6-\u06ED]', '', 'g'), 'ٱأإآى', 'ااااي'), '[^ء-ي]+', ' ', 'g')) || ' ' nb,
             btrim(regexp_replace(translate(regexp_replace(normalize(f.f, NFC), '[\u064B-\u065F\u0670\u0640\u06D6-\u06ED]', '', 'g'), 'ٱأإآى', 'ااااي'), '[^ء-ي]+', ' ', 'g')) p
        from items i join questions x on x.quiz_id = i.quiz_id and x.retired_at is null
        join question_keys kk on kk.question_id = x.id
        cross join lateral regexp_matches(coalesce(kk.explanation, ''), '«([^»]+)»', 'g') m
        cross join lateral regexp_split_to_table(m[1], '…') f(f)
       where i.lesson_id = any(v_ids)) qt
     where length(qt.p) > 3 and strpos(qt.nb, ' ' || qt.p || ' ') = 0
    union all
    select i.lesson_id || ' س' || x.id || ' آيةٌ ليست بنصّ المجمع: ﴿' || left(m[1], 40) || '﴾'
      from items i join questions x on x.quiz_id = i.quiz_id and x.retired_at is null
      cross join lateral (select x.body t union all select o.body from options o where o.question_id = x.id
                          union all select k.explanation from question_keys k where k.question_id = x.id) f
      cross join lateral regexp_matches(coalesce(f.t, ''), '﴿([^﴾]*)﴾', 'g') m
     where i.lesson_id = any(v_ids) and md5(m[1]) <> all(v_ok)
    union all
    select 'نسخةٌ قديمة في اختبار ' || i.lesson_id from passages p join items i on i.quiz_id = p.quiz_id
     where i.lesson_id = any(v_ids) and p.body is not null
  ) g;
  if v_bad is not null then raise exception 'لا يُكتب شيء: %', v_bad; end if;
  raise notice '399 · الجزء 1: كُتب % كتاباً (ومن قبل %) · و% حقلاً في الأسئلة (ومن قبل %)', nb, sb, nq, sq;
end $do$;

-- ── الحارسُ العامّ: الكتبُ كلُّها بعد الأجزاء ──
do $do$
declare v_bad text;
  v_ids constant bigint[] := array[2732,2755,2820,3120,3125];
  v_ok constant text[] := array['b5bf4f518d3346dc9ff6a45b643327fa','c0a5de4c2549bf76b9721a4b72c6f794','864993ce4f564cddcdbbc13044914f75'];
begin
  select string_agg(x, ' · ') into v_bad from (
    select qt.lesson_id || ' س' || qt.qid || ': «' || left(qt.f, 50) || '»' x from (
      select i.lesson_id, x.id qid, f.f,
             ' ' || btrim(regexp_replace(translate(regexp_replace(normalize(library_book_text(i.quiz_id), NFC), '[\u064B-\u065F\u0670\u0640\u06D6-\u06ED]', '', 'g'), 'ٱأإآى', 'ااااي'), '[^ء-ي]+', ' ', 'g')) || ' ' nb,
             btrim(regexp_replace(translate(regexp_replace(normalize(f.f, NFC), '[\u064B-\u065F\u0670\u0640\u06D6-\u06ED]', '', 'g'), 'ٱأإآى', 'ااااي'), '[^ء-ي]+', ' ', 'g')) p
        from items i join questions x on x.quiz_id = i.quiz_id and x.retired_at is null
        join question_keys kk on kk.question_id = x.id
        cross join lateral regexp_matches(coalesce(kk.explanation, ''), '«([^»]+)»', 'g') m
        cross join lateral regexp_split_to_table(m[1], '…') f(f)
       where i.lesson_id = any(v_ids)) qt
     where length(qt.p) > 3 and strpos(qt.nb, ' ' || qt.p || ' ') = 0
    union all
    select i.lesson_id || ' س' || x.id || ' آيةٌ ليست بنصّ المجمع: ﴿' || left(m[1], 40) || '﴾'
      from items i join questions x on x.quiz_id = i.quiz_id and x.retired_at is null
      cross join lateral (select x.body t union all select o.body from options o where o.question_id = x.id
                          union all select k.explanation from question_keys k where k.question_id = x.id) f
      cross join lateral regexp_matches(coalesce(f.t, ''), '﴿([^﴾]*)﴾', 'g') m
     where i.lesson_id = any(v_ids) and md5(m[1]) <> all(v_ok)
    union all
    select 'نسخةٌ قديمة في اختبار ' || i.lesson_id from passages p join items i on i.quiz_id = p.quiz_id
     where i.lesson_id = any(v_ids) and p.body is not null
  ) g;
  if v_bad is not null then raise exception 'لا يُكتب شيء: %', v_bad; end if;
  raise notice '399 · الحارسُ العامّ مرّ على % كتاباً', cardinality(v_ids);
end $do$;

insert into public.sql_log (n, title, applied_at)
values ('399', 'الأقوالُ القصيرةُ بلفظ القرآن والقائلُ قبل الآية: ما قيل بلفظ آيةٍ يُنقل بنصّ المصحف، والإطارُ يسمّي قائلَها ومخاطَبَها، والأسئلةُ تتبع الكتاب', now())
on conflict (n) do update set applied_at = now();
