-- ══════════════════════════════════════════════════════════
-- 440 · أسماءُ نطاقات IELTS بالإنجليزيّة (٢١ ديسمبر ٢٠٢٦)
--
-- لماذا:
--   مادّةُ IELTS إنجليزيّةُ الواجهة (`enSubject`): رأسُ دروسها «Your level: …» ونتيجةُ اختبارها «We recommend starting
--   at: …». والأسماءُ عربيّةٌ في القاعدة، فكان السطرُ الإنجليزيّ يحمل «نطاق 5.5 — متوسط» (رُئي في تجربة b332).
--   فطلب المالك قبل نشر b332: «غيّر أسماء النطاقات إلى الإنجليزية أولاً».
--
--   🔑 **أوصافُ IELTS الرسميّة لا ترجمةُ العربيّة** (قرارُ المالك: «طابقها مع الأوصاف الرسمية»): المسوّدةُ الأولى ترجمت
--      «جيد» Good للنطاق 6.0، والرسميُّ أنّ 6 «Competent user» و7 «Good user» — فكان الاسمُ يرفع الطالبَ نطاقاً.
--      والأوصافُ الرسميّة للنطاقات الكاملة وحدها (4 Limited · 5 Modest · 6 Competent · 7 Good · 8 Very good · 9 Expert user)،
--      ولا وصفَ لنصف النطاق ⇒ **5.5 و6.5 يحملان وصفَ ما بلغاه** (Modest · Competent)، لا وصفاً مخترَعاً بين اثنين؛
--      والرقمُ قبله يفرّق بينهما. و«7.0+» يجمع 7–9، فوصفُه وصفُ أدناه: Good user. وحروفُها كما تكتبها IELTS (`user` صغيرة).
--
--   🔒 **لا شيءَ يقرأ الاسم:** قِيس على القاعدة الحيّة — لا دالّةَ فيها «نطاق ‹رقم›»، ولا مقارنةَ على `levels.name`،
--      و`student_levels` و`placement_sessions` تحفظان `level_id` لا الاسم. والواجهةُ لا تحمل اسماً حرفيّاً (`grep`).
--      ⇒ الرمزُ `code` (`b40` … `b70`) والرتبةُ والحدودُ باقية، والاسمُ وحده يتغيّر.
--
--   🔑 **والحارسُ على الاسم القائم:** كلُّ صفٍّ يجب أن يحمل الاسمَ العربيّ القديم أو الإنجليزيَّ الجديد؛ وغيرُهما يعني أنّ
--      أحداً سمّاه بعد هذا الملفّ ⇒ استثناءٌ ولا يُكتب شيء. فالملفُّ يُعاد تشغيله بلا أثر، ولا يمحو تسميةً لاحقة.
-- ══════════════════════════════════════════════════════════

do $$
declare
  r record; bad text := '';
begin
  for r in
    select v.id, v.code, v.ar, v.en, l.name, l.scale_id, l.code as live_code
      from (values
        (16::bigint, 'b40', 'نطاق 4.0 — أساسي',          'Band 4.0 — Limited user'),
        (17::bigint, 'b50', 'نطاق 5.0 — متوسط أدنى',     'Band 5.0 — Modest user'),
        (18::bigint, 'b55', 'نطاق 5.5 — متوسط',          'Band 5.5 — Modest user'),
        (19::bigint, 'b60', 'نطاق 6.0 — جيد',            'Band 6.0 — Competent user'),
        (20::bigint, 'b65', 'نطاق 6.5 — جيد جداً',       'Band 6.5 — Competent user'),
        (21::bigint, 'b70', 'نطاق 7.0 فأعلى — متقدّم',   'Band 7.0+ — Good user')
      ) v(id, code, ar, en)
      left join public.levels l on l.id = v.id
  loop
    if r.scale_id is distinct from 7 or r.live_code is distinct from r.code
       or r.name not in (r.ar, r.en) then
      bad := bad || format(' [%s %s: %s]', r.id, r.code, coalesce(r.name, 'مفقود'));
    end if;
  end loop;
  if bad <> '' then
    raise exception 'نطاقٌ ليس على حاله المقيس، فلم يُغيَّر شيء:%', bad;
  end if;

  update public.levels l set name = v.en
    from (values
      (16::bigint, 'Band 4.0 — Limited user'),
      (17::bigint, 'Band 5.0 — Modest user'),
      (18::bigint, 'Band 5.5 — Modest user'),
      (19::bigint, 'Band 6.0 — Competent user'),
      (20::bigint, 'Band 6.5 — Competent user'),
      (21::bigint, 'Band 7.0+ — Good user')
    ) v(id, en)
   where l.id = v.id and l.scale_id = 7 and l.name is distinct from v.en;
end $$;

insert into public.sql_log (n, title, applied_at)
values ('440', 'أسماءُ نطاقات IELTS بالإنجليزيّة', now())
on conflict (n) do update set applied_at = now();
