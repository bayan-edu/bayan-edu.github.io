-- ══════════════════════════════════════════════════════════
-- 442 · اختبارُ IELTS بلا فحصَي الحدّ اللذين لا يغيّران النتيجة (٢١ ديسمبر ٢٠٢٦)
--
-- لماذا:
--   منذ `441` صار كلُّ مستوًى نطاقاً كاملاً (Band 4 · 4.5–5.5 · 6–7 · 7.5+)، فصار فحصا حدٍّ يحسمان بين نصفَي مستوًى واحد:
--     BC-1 (q11 · P2/P3 = 4.5–5.0 / 5.5)  ⇒ طرفاه كلاهما 17
--     BC-3 (q17 · P4/P5 = 6.0 / 6.5–7.0)  ⇒ طرفاه كلاهما 19
--   فالطالبُ الذي تقع درجتُه في المدى الملتبس يُجيب ستّة أسئلة (ساعتُها ثماني دقائق) ثمّ يُسكَّن حيث كان سيُسكَّن بلا فحص.
--   ⇒ قال المالك: «قصّر الاختبار أولاً» (٢١ ديسمبر).
--
--   🔑 **ما يتغيّر — ثلاثةُ مسارات تحسم بدل أن تُحيل:**
--      12  اللوحة L  12–13  → BC-1   ⇐  ⇒ 17 (Band 4.5–5.5)
--       7  اللوحة M  13–14  → BC-3   ⇐  ⇒ 19 (Band 6–7)
--       6  اللوحة H   9–10  → BC-3   ⇐  ⇒ 19 (Band 6–7)
--      فمدياتُ الدرجات التي تقود إلى فحص حدٍّ خمسةٌ صارت اثنين: BC-2 (5.5 / 6.0 = 17 / 19) وBC-4 (7.0 / 7.5 = 19 / 21)
--      باقيان، فكلٌّ منهما يحسم بين مستويين حقيقيّين.
--
--   🔑 **والمحطّتان لا تُحذفان بل تتقاعدان** (`published = false`): أسئلتُهما الاثنا عشر مؤلَّفة، ومساراتُهما الخارجة باقية،
--      فإن عاد المالكُ عن الدمج عادتا بثلاثة أسطر. وشجرةُ التوجيه في المحرّر تُريهما «غير منشورة» (`js/editor.js`).
--      ولا محاولةَ عليهما (قِيس)، ولا جلسةَ مفتوحةً عندهما (الحارس).
--
--   🔑 **و`tool_readiness` ⑥ لا يعدّ المحطّةَ غيرَ المنشورة ناقصة:** كان يقول «لا يبلغها مسار» عن كلّ محطّة، فتصير الشجرةُ
--      «⚠️ ناقصة» وهي تامّة — والإنذارُ الكاذب يعوّد على تجاهل الصادق. فيُضاف شرطُ النشر إلى ⑥ وحده
--      (النمطُ فيها مرّةً واحدة، قِيس). وما سواه من الفحوص يبقى على المحطّتين، ومساراتُهما الخارجة تامّةٌ بلا فجوة.
--      📌 ولا يقرأ الطالبُ `tool_readiness`: `placement_start` تذكرها في تعليقٍ ولا تناديها، ومناديها `tool_routes` وحدها (المحرّر).
--
--   📌 **ووقتُ التمهيد لا يتغيّر:** `placement_door` تجمع أقصرَ مسار (التوجيه ثمّ لوحة)، ولا فحصَ حدٍّ فيه قبلُ ولا بعد.
--      والذي يقصُر وقتُ من كانت درجتُه في المدى الملتبس: ثماني دقائق وستّة أسئلة.
--
--   🔒 **حارسٌ على الحال المقيسة:** المساراتُ الثلاثة على ما كانت (من · مدى · إلى)، ولا مسارَ غيرُها يقود إلى المحطّتين،
--      وطرفا كلٍّ منهما مستوًى واحد، ولا جلسةَ مفتوحةً عندهما. وأيُّ اختلافٍ ⇒ استثناءٌ ولا يُكتب شيء.
--      وإن وجد التغييرَ قد تمّ أخبر ومضى، فيُعاد تشغيله بلا أثر.
-- ══════════════════════════════════════════════════════════

do $$
declare
  bad text := '';
  v   text;
  n   int;
begin
  -- ① المساراتُ الثلاثة تحسم بدل أن تُحيل
  if exists (select 1 from public.placement_routes where id in (6, 7, 12) and verdict = 'next') then

    if (select string_agg(id || ':' || from_quiz || ':' || min_raw || '-' || max_raw || ':' || verdict || ':'
                          || coalesce(to_quiz::text, '-'), ',' order by id)
          from public.placement_routes where id in (6, 7, 12))
       is distinct from '6:15:9-10:next:17,7:14:13-14:next:17,12:13:12-13:next:11' then
      bad := bad || ' [المساراتُ الثلاثة ليست كما قِيست]';
    end if;
    if (select count(*) from public.placement_routes where to_quiz in (11, 17) and id not in (6, 7, 12)) > 0 then
      bad := bad || ' [مسارٌ آخر يقود إلى المحطّتين]';
    end if;
    if (select string_agg(distinct level_id::text, ',') from public.placement_routes where from_quiz = 11) is distinct from '17'
       or (select string_agg(distinct level_id::text, ',') from public.placement_routes where from_quiz = 17) is distinct from '19' then
      bad := bad || ' [طرفا فحص الحدّ ليسا مستوًى واحداً]';
    end if;
    if exists (select 1 from public.placement_sessions where finished_at is null and current_quiz in (11, 17)) then
      bad := bad || ' [جلسةٌ مفتوحة عند إحدى المحطّتين]';
    end if;
    if bad <> '' then
      raise exception 'الحالُ ليست كما قِيست، فلم يُغيَّر شيء:%', bad;
    end if;

    update public.placement_routes
       set verdict = 'done', to_quiz = null, level_id = 17,
           note = 'P2/P3 — كلاهما Band 4.5–5.5 منذ 441 ⇒ يُسكَّن بلا فحص حدّ (442)'
     where id = 12;
    update public.placement_routes
       set verdict = 'done', to_quiz = null, level_id = 19,
           note = 'P4/P5 — كلاهما Band 6–7 منذ 441 ⇒ يُسكَّن بلا فحص حدّ (442)'
     where id in (6, 7);
    get diagnostics n = row_count;
    if n <> 2 then raise exception 'تغيّر من مسارَي BC-3 % لا ٢', n; end if;
  else
    raise notice 'المساراتُ الثلاثة تحسم من قبل';
  end if;

  -- ② المحطّتان تتقاعدان — وقد خلت من كلّ مسارٍ يقود إليهما
  if exists (select 1 from public.placement_routes where to_quiz in (11, 17)) then
    raise exception 'ما زال مسارٌ يقود إلى المحطّتين، فلا تُحجبان';
  end if;
  update public.quizzes set published = false
   where id in (11, 17) and tool = 'ielts_placement' and station_kind = 'boundary' and published;

  -- ③ `tool_readiness` ⑥: المحطّةُ غيرُ المنشورة متقاعدةٌ لا ناقصة (موضعٌ واحد، قِيس)
  v := pg_get_functiondef('public.tool_readiness(text)'::regprocedure);
  if position('-- 442 ·' in v) > 0 then
    raise notice 'tool_readiness عُدّلت من قبل';
  else
    n := (select count(*) from regexp_matches(v, 'station_kind not in \(''routing'',''productive''\)', 'g'));
    if n <> 1 then
      raise exception 'وُجد نمطُ ⑥ في tool_readiness % مرّة لا ١ — لم يُستبدل شيء', n;
    end if;
    execute regexp_replace(v, 'station_kind not in \(''routing'',''productive''\)',
      'station_kind not in (''routing'',''productive'') and q.published   -- 442 · غيرُ المنشورة متقاعدةٌ لا ناقصة');
  end if;
end $$;

insert into public.sql_log (n, title, applied_at)
values ('442', 'اختبارُ IELTS بلا فحصَي الحدّ اللذين لا يغيّران النتيجة', now())
on conflict (n) do update set applied_at = now();
