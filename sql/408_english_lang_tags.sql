-- ══════════════════════════════════════════════════════════════════════
--  ٤٠٨ · وسمُ اللغة في موادّ الإنجليزيّة: ما وُسم ar ومتنُه إنجليزيّ يُوسم en — بحكم المالك
-- ══════════════════════════════════════════════════════════════════════
--
--  لماذا: حكمُ المالك (٩ ديسمبر ٢٠٢٦) مع واجهة الإنجليزيّة (b271): «وصحّح الموسوم ar وهو إنجليزي». قيس على القاعدة الحيّة
--  (تدقيقٌ للقراءة وحدها، ثمّ محقّقٌ حاول كسرَ القواعد فلم يكسر إلا الخامسة فصُحّحت): في English (3) وSTEP (56) وIELTS (8)
--  أسئلةٌ ونصوصٌ ومصادرُ اختبارٍ متونُها إنجليزيّة ووسمُها ar — لأنّ الوسمَ يُملأ ar حيث لم يُرسَل (`import_quiz` · `save_*`
--  بـ`p_lang default 'ar'` · `api.js` بـ`?? 'ar'`). وEnglish Lab (51) بلا محتوى بعد.
--
--  🔑 **ولا يرى الطالبُ فرقاً اليوم إلا في الصوت:** اتّجاهُ الورقة من متنها لا من وسمها (`render_q.js`)، والتصحيحُ والتحليلاتُ لا
--     تقرؤه. لكنّ وسمَ نصّ الاستماع يُنسخ إلى `audio_scripts.lang` يومَ تُكتب سطورُه (`save_passage_lines` ⇐ `write_track_lines`)،
--     و`ar` هناك يقلب سطورَ النصّ يميناً (`lines_player.js`) — فتصحيحُ 3901 و28 و30 الآن يسبق سطورَهما.
--
--  📏 **المعيار حروفٌ تُعدّ لا ظنّ:** متنٌ لاتينيُّ حروفه ٨٠٪ فأكثر ⇒ إنجليزيّ. وسؤالُ الترجمة («Choose the correct English
--     translation: «جملةٌ عربيّة»») يُحكم بتعليمته بعد إسقاط ما بين علامات التنصيص — فالمقتبسُ مادّةُ الترجمة لا لغةُ الورقة.
--     ① أسئلةٌ لم يُجَب عنها، متنُها إنجليزيّ ............ 1081
--     ② أسئلةُ ترجمةٍ لم يُجَب عنها، تعليمتُها إنجليزيّة ...... 30
--     ③ نصوصٌ عنوانُها ومتنُها إنجليزيّ ...................... 37   (34 نصّاً في English · صوت STEP 3901 · صوتا IELTS 28 و30)
--     ④ مصادرُ اختبارٍ كلُّ سؤالٍ ar في اختبارها إنجليزيّ ........ 104  (English 99 · STEP 5)
--     والعنوانُ «الاختبار التشخيصي» على المصدر يبقى: لفظُ المنصّة، والمالكُ أبقاه عربيّاً كالتشخيص.
--
--  ⛔ **وما لا يمسّه هذا الملفّ:**
--     · **السؤالُ المُجاب عنه** (٤٩: English 19 · STEP 30) — «لا يُعدَّل» (AGENTS.md §٤). والوسمُ لا يراه طالب، لكنّ الحكمَ للمالك.
--     · IELTS 529 و531 عربيّان حقّاً (بقايا تجربة)، والنصّ 27 («22»/«سس»)، والصوتان 26 و29 بلا عنوان ولا سؤال — حذفٌ بإذنٍ لا وسم.
--       ومصدرا IELTS 5 و6 ينتظرانهما: في اختباريهما السؤالان العربيّان.
--     · فيديوهان في STEP (5287 · 6380) لا يُعرف لسانُ شرحهما من القاعدة · ومصدرُ 6383 اختبارُه فارغ.
--     · مكتبةُ بيان (7) — الوسمُ نفسُه هناك، ولم يُطلب. وقلبُ مصادرها يرفع `library_stamps` فتُبنى رفوفُها كلُّها.
--     · **والعلّةُ التي ولّدته أُصلحت في `409`** (لغةُ المادّة في القاعدة) قبله — وحكمُ المالك (١٠ ديسمبر): «أصلح العلّة أولاً ثم
--       طبّقهما معاً»، فيُطبَّق `409` ثمّ هذا في معاملةٍ واحدة.
--
--  🔒 **بالشرط لا بقائمةٍ مجمَّدة،** وبالأعداد المقيسة حارساً: الطلابُ يجيبون كلَّ يوم، فإن تغيّر عددٌ بين القياس والتطبيق رفض الملفّ
--     ولم يكتب شيئاً (يُقاس ثانيةً ويُعرض). وإعادةُ التشغيل بعد التطبيق تجد الأعدادَ أصفاراً فتُخبر وتمضي.
--  🔒 ولا محفّزَ يعمل على `lang` إلا `library_stamp_upd` على `items`، ولا يكتب إلا لموادّ القراءة (7 · 55) — ويُفحص أنّه لم يكتب.
-- ══════════════════════════════════════════════════════════════════════


-- ── حارسُ الرقم ───────────────────────────────────────────────────────
do $$
begin
  if exists (select 1 from public.sql_log where n = '408' and title not like 'وسمُ اللغة في موادّ الإنجليزيّة%') then
    raise exception 'الرقم 408 أخذه ملفٌّ آخر — يُعاد ترقيمُ هذا الملفّ قبل تطبيقه';
  end if;
end $$;


-- ── التصحيح ───────────────────────────────────────────────────────────
do $do$
declare
  subj constant int[] := array[3, 56, 51, 8];
  want_q constant int := 1111;  want_p constant int := 37;  want_i constant int := 104;
  nq int; nq1 int; nq2 int; np int; ni int; uq int; up int; ui int; st0 text; st1 text;
begin
  /* حروفُ النصّ: لاتينيّةٌ وعربيّة (U+0600–U+06FF) */
  create temp table _t408 on commit drop as
    select q.id, z.subject_id,
           length(regexp_replace(q.body, '[^A-Za-z]', '', 'g'))                          as lat,
           length(regexp_replace(q.body, '[^؀-ۿ]', '', 'g'))                   as ara,
           length(regexp_replace(s.stem, '[^A-Za-z]', '', 'g'))                          as slat,
           length(regexp_replace(s.stem, '[^A-Za-z؀-ۿ]', '', 'g'))             as stot,
           exists (select 1 from public.answers a where a.question_id = q.id)            as answered
      from public.questions q
      join public.quizzes z on z.id = q.quiz_id
     cross join lateral (select regexp_replace(q.body, '"[^"]*"|“[^”]*”|«[^»]*»', '', 'g') as stem) s
     where z.subject_id = any(subj) and q.lang = 'ar';

  /* ① و② — والمحتوى وحده (`en_body`): بلا شرط الإجابة، فبه يُحكم على مصادر الاختبار في ④ */
  alter table _t408 add column r1 boolean, add column r2 boolean;
  update _t408 set r1 = lat > 0 and lat >= 0.8 * (lat + ara),
                   r2 = lat < 0.8 * (lat + ara) and ara < 0.8 * (lat + ara) and slat > 0 and slat >= 0.8 * stot;

  select count(*) filter (where r1 and not answered), count(*) filter (where r2 and not answered)
    into nq1, nq2 from _t408;
  nq := nq1 + nq2;

  create temp table _p408 on commit drop as
    select pg.id
      from public.passages pg
      join public.quizzes z on z.id = pg.quiz_id
     cross join lateral (select coalesce(pg.title, '') || ' ' || coalesce(pg.body, '') as t) x
     where z.subject_id = any(subj) and pg.lang = 'ar'
       and length(regexp_replace(x.t, '[^A-Za-z]', '', 'g')) > 0
       and length(regexp_replace(x.t, '[^A-Za-z]', '', 'g'))
           >= 0.8 * length(regexp_replace(x.t, '[^A-Za-z؀-ۿ]', '', 'g'));
  select count(*) into np from _p408;

  /* ④ مصدرُ اختبارٍ في اختباره أسئلة، ولا سؤالَ ar فيه متنُه غيرُ إنجليزيّ (العربيّان 529 و531 يُمسكان 5 و6) */
  create temp table _i408 on commit drop as
    select it.id
      from public.items it
      join public.lessons l on l.id = it.lesson_id
     where l.subject_id = any(subj) and it.lang = 'ar' and it.kind = 'quiz'
       and exists (select 1 from public.questions q where q.quiz_id = it.quiz_id)
       and not exists (select 1 from public.questions q join _t408 t on t.id = q.id
                        where q.quiz_id = it.quiz_id and not (t.r1 or t.r2));
  select count(*) into ni from _i408;

  perform set_config('dr.out', format('قبل: أسئلة %s (① %s · ② %s) · نصوص %s · مصادر %s', nq, nq1, nq2, np, ni), true);

  if nq = 0 and np = 0 and ni = 0 then
    raise notice '408 · طُبّق من قبل — لا شيء يُكتب';
    return;
  end if;
  if (nq, np, ni) is distinct from (want_q, want_p, want_i) then
    raise exception '408 · تغيّرت الأعداد منذ القياس: أسئلة % (قِيس %) · نصوص % (%) · مصادر % (%) — لا يُكتب شيء، ويُقاس ثانيةً',
      nq, want_q, np, want_p, ni, want_i;
  end if;

  select string_agg(subject_id || ':' || version, ',' order by subject_id) into st0 from public.library_stamps;

  update public.questions q set lang = 'en'
    from _t408 t where t.id = q.id and (t.r1 or t.r2) and not t.answered;
  get diagnostics uq = row_count;
  update public.passages pg set lang = 'en' from _p408 p where p.id = pg.id;
  get diagnostics up = row_count;
  update public.items it set lang = 'en' from _i408 i where i.id = it.id;
  get diagnostics ui = row_count;

  select string_agg(subject_id || ':' || version, ',' order by subject_id) into st1 from public.library_stamps;

  if (uq, up, ui) is distinct from (want_q, want_p, want_i) then
    raise exception '408 · كُتب غيرُ المقيس: أسئلة % · نصوص % · مصادر % — لا يُكتب شيء', uq, up, ui;
  end if;
  if st0 is distinct from st1 then
    raise exception '408 · تحرّكت library_stamps (% ⇐ %) — لا يُكتب شيء', st1, st0;
  end if;
  /* وما بقي ar في النطاق: المُجابُ عنه، والعربيُّ حقّاً — لا سؤالَ إنجليزيٌّ لم يُجَب عنه */
  if exists (select 1 from public.questions q join _t408 t on t.id = q.id
              where q.lang = 'ar' and (t.r1 or t.r2) and not t.answered) then
    raise exception '408 · بقي سؤالٌ إنجليزيٌّ موسومٌ ar — لا يُكتب شيء';
  end if;

  perform set_config('dr.out', current_setting('dr.out') || format(' ⇐ كُتب: أسئلة %s · نصوص %s · مصادر %s · library_stamps كما هي',
    uq, up, ui), true);
  raise notice '408 · %', current_setting('dr.out');
end $do$;


insert into public.sql_log (n, title, applied_at)
values ('408', 'وسمُ اللغة في موادّ الإنجليزيّة: ما وُسم ar ومتنُه إنجليزيّ يُوسم en — بحكم المالك', now())
on conflict (n) do update set applied_at = now();
