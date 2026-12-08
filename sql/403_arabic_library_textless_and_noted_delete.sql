/* ══════════════════════════════════════════════════════════
   403 · حذفُ الدروس الخمسة والعشرين التي بلا نصّ، والدروس الثلاثة التي عليها ملاحظاتٌ غيرُ التشكيل (3120 · 2862 · 2729) كاملةً — بحكم المالك

   لماذا: حكمُ المالك (ع٩ · ٨ ديسمبر) بعد عرض ما بقي من ملاحظات بعد `402`: «احذف جميع الدروس التي بلا نص، احذف جميع الدروس
   ونصوصها واسئلتها التي بها ملاحظات ما عدا ملاحظات التشكيل يتم علاجها».
   ⇒ (أ) بلا نصّ: ٢٥ درساً في AR6·M2 (3136–3160) — عناوينُ وروابطُ أهدافٍ لا مادّةَ تحتها.
     (ب) عليها ملاحظاتٌ غيرُ التشكيل: 3120 «حَبِيبٌ النَّجَّارُ» و«أَنْطَاكِيَةَ» من روايات التفسير والقرآنُ لم يسمِّهما (نظيرُ «العزير» · ع١٢) ·
         2862 «أحبُّ أن أقرأ» نصٌّ تالف («أحتٌ» · «لمكن» · «أقرأءيمكنني» · «!يسفنل») · 2729 نسخُ عنوانه الثلاث مختلفةٌ لفظاً.
   وليس منها (ملاحظتُها تشكيلٌ ⇐ تُعالَج): 2730 «آدََمُ» بفتحتين · ومقطعا اختبار 2979 · 2988 (حروفُهما حروفُ الكتاب والفرقُ حركاتٌ ومسافات).

   AGENTS ④ «السؤالُ المُجاب عنه لا يُحذف بل يتقاعد» ⇐ لا يُحذف شيءٌ إن وُجد لطالبٍ أثر: إجابة · محاولة · تقدّم · نجمة · تسجيل ·
   مراجعة · بلاغ — وفي الأرشيف أيضاً. (يومَ الفحص: صفرٌ في كلّها، والدروسُ الثمانيةُ والعشرون غيرُ منشورة — بل المكتبةُ كلُّها.)

   ما يُحذف (بالتتابع من قيودها): اختباران (2698 · 2962) ⇐ أسئلتُهما ١٠ وخياراتُها ٣٠ ومفاتيحُها ١٠ ونصّاهما المشتركان (فارغان) ومادّتاهما ·
   ثمّ ٢٨ درساً ⇐ موادُّ النصّ ٣ وروابطُ الأهداف ١٣٩. ويبقى هدفٌ واحدٌ بلا درس: 2072 `P4.AR.ALTERNATIVE` (ربطُه بـ3149 وحده ·
   لا سؤالَ عليه) — الهدفُ من فهرس المادّة فلا يُحذف. والمقرّراتُ: 469 (AR6·M2) ٤٨ ⇐ ٢٢ · 506 (AR5·M1) ٤ ⇐ ٣ · 529 (AR2·M1) ٢٠ ⇐ ١٩.
   ولا تُعاد أرقامُ مواضع الدروس الباقية (`position`): الترتيبُ يبقى، والفجوةُ لا تضرّ.
   وحارسُ الخانات (`questions_slot_guard`) مؤجَّلٌ إلى الإقرار ⇐ يُستعجل بـ`set constraints all immediate` قبل الختام ليُحاكَم هنا.
   ══════════════════════════════════════════════════════════ */
do $do$
declare
  v_l constant bigint[] := array[2729,2862,3120,3136,3137,3138,3139,3140,3141,3142,3143,3144,3145,3146,3147,3148,3149,3150,3151,3152,3153,3154,3155,3156,3157,3158,3159,3160]::bigint[];
  v_z constant bigint[] := array[2698,2962]::bigint[];
  v_i constant bigint[] := array[5331,5351,5835,5839,6277]::bigint[];
  v_md5 constant jsonb := '{"5331":"f9042de606cb42c6cf8d96ec8d23fc43","5835":"85be3d0a05b3e0b4410e6fb021b73ab0","6277":"999101db7a8b97604bae2ffd2046ea9c"}';
  v_q bigint[]; v_bad text;
  nl int; ni int; nz int; nq int; nop int; nk int; np int; nlo int;
begin
  /* ① الدروسُ هي هي: ثمانيةٌ وعشرون موجودة، رمزُها lNNNN، غيرُ منشورة */
  if (select count(*) from lessons where id = any(v_l) and code = 'l' || id and not published) <> cardinality(v_l) then
    raise exception 'الدروسُ ليست كما عُرضت (غائبٌ أو منشورٌ أو رمزٌ آخر) — لا يُحذف شيء'; end if;
  /* ② موادُّها هي هي: خمسٌ لا غير (والخمسةُ والعشرون بلا مادّة)، والنصوصُ على بصمتها يومَ العرض */
  if (select array_agg(id order by id) from items where lesson_id = any(v_l)) is distinct from v_i then
    raise exception 'موادُّ الدروس غيرُ ما عُرض — لا يُحذف شيء'; end if;
  select string_agg(i.id::text, ' · ') into v_bad from items i
   where i.id = any(v_i) and i.kind = 'text' and md5(i.body) is distinct from v_md5->>i.id::text;
  if v_bad is not null or (select count(*) from items where id = any(v_i) and kind = 'text') <> 3 then
    raise exception 'نصٌّ تغيّر منذ العرض (%) — لا يُحذف شيء', v_bad; end if;
  /* ③ الاختباراتُ لها وحدها */
  if (select array_agg(distinct quiz_id order by quiz_id) from items where lesson_id = any(v_l) and quiz_id is not null) is distinct from v_z then
    raise exception 'اختباراتُ الدروس غيرُ ما عُرض — لا يُحذف شيء'; end if;
  if exists (select 1 from items where quiz_id = any(v_z) and lesson_id <> all(v_l)) then
    raise exception 'اختبارٌ منها مربوطٌ بدرسٍ آخر — لا يُحذف شيء'; end if;
  select array_agg(id order by id) into v_q from questions where quiz_id = any(v_z);
  if cardinality(v_q) <> 10 or (select count(*) from options where question_id = any(v_q)) <> 30
     or (select count(*) from question_keys where question_id = any(v_q)) <> 10
     or (select count(*) from passages where quiz_id = any(v_z)) <> 2
     or exists (select 1 from passages where quiz_id = any(v_z) and body is not null)
     or (select count(*) from lesson_objectives where lesson_id = any(v_l)) <> 139 then
    raise exception 'الأعدادُ غيرُ ما عُرض (١٠ أسئلة · ٣٠ خياراً · ١٠ مفاتيح · نصّان مشتركان فارغان · ١٣٩ ربطاً) — لا يُحذف شيء'; end if;
  /* ④ لا أثرَ لطالب (AGENTS ④) — ولا في الأرشيف */
  select string_agg(t, ' · ') into v_bad from (
    select 'إجابات' t where exists (select 1 from answers where question_id = any(v_q))
    union all select 'إجاباتٌ في الأرشيف' where exists (select 1 from answers_archive_2026_10 where question_id = any(v_q))
    union all select 'محاولات' where exists (select 1 from attempts where quiz_id = any(v_z) or item_id = any(v_i))
    union all select 'محاولاتٌ في الأرشيف' where exists (select 1 from attempts_archive_2026_10 where quiz_id = any(v_z) or item_id = any(v_i))
    union all select 'تقدّم' where exists (select 1 from item_progress where item_id = any(v_i))
    union all select 'نجوم' where exists (select 1 from star_log where lesson_id = any(v_l))
    union all select 'أخطاءُ نجوم' where exists (select 1 from star_faults where lesson_id = any(v_l))
    union all select 'تسجيلات' where exists (select 1 from recordings where item_id = any(v_i) or question_id = any(v_q))
    union all select 'مقاطعُ صوت' where exists (select 1 from voice_clips where item_id = any(v_i))
    union all select 'مراجعة' where exists (select 1 from review_queue where question_id = any(v_q))
    union all select 'بلاغات' where exists (select 1 from question_reports where question_id = any(v_q))
    union all select 'بطاقات' where exists (select 1 from card_lessons where lesson_id = any(v_l))
    union all select 'مجموعاتُ بطاقات' where exists (select 1 from decks where lesson_id = any(v_l))
    union all select 'مسوّداتُ صوت' where exists (select 1 from audio_drafts where lesson_id = any(v_l))) s;
  if v_bad is not null then raise exception 'لطالبٍ أو لعملٍ أثرٌ فيها (%) — لا يُحذف شيء، والسؤالُ المُجاب يتقاعد', v_bad; end if;
  /* ⑤ لا يتعلّق بها شيءٌ من خارجها */
  select string_agg(t, ' · ') into v_bad from (
    select 'درسٌ يشترطها' t where exists (select 1 from lessons where requires_id = any(v_l) and id <> all(v_l))
    union all select 'اختبارٌ يشترطها' where exists (select 1 from quizzes where requires_id = any(v_z) and id <> all(v_z))
    union all select 'نموذجٌ يسحب منها' where exists (select 1 from form_slots where form_id = any(v_z) or bank_id = any(v_z))
    union all select 'مسارُ تحديد مستوى' where exists (select 1 from placement_routes where from_quiz = any(v_z) or to_quiz = any(v_z))
    union all select 'جلسةُ تحديد مستوى' where exists (select 1 from placement_sessions where current_quiz = any(v_z))
    union all select 'هدفٌ علاجُه فيها' where exists (select 1 from objectives where remedial_item_id = any(v_i))
    union all select 'سؤالٌ وريثٌ لها' where exists (select 1 from questions where supersedes_id = any(v_q) and quiz_id <> all(v_z))) s;
  if v_bad is not null then raise exception 'يتعلّق بها ما هو خارجها (%) — لا يُحذف شيء', v_bad; end if;

  /* ⑥ الحذف: الاختباراتُ (فأسئلتُها وخياراتُها ومفاتيحُها ونصوصُها المشتركة وموادُّها) ثمّ الدروسُ (فنصوصُها وروابطُ أهدافها) */
  nq := cardinality(v_q);
  select count(*) into nop from options where question_id = any(v_q);
  select count(*) into nk from question_keys where question_id = any(v_q);
  select count(*) into np from passages where quiz_id = any(v_z);
  select count(*) into nlo from lesson_objectives where lesson_id = any(v_l);
  ni := cardinality(v_i);
  delete from quizzes where id = any(v_z);
  get diagnostics nz = row_count;
  delete from lessons where id = any(v_l);
  get diagnostics nl = row_count;
  execute 'set constraints all immediate';          -- الحارسُ المؤجَّل يُحاكَم هنا لا عند الإقرار

  /* ⑦ لم يبقَ منها شيء */
  if nz <> 2 or nl <> 28
     or exists (select 1 from lessons where id = any(v_l)) or exists (select 1 from items where id = any(v_i) or lesson_id = any(v_l))
     or exists (select 1 from quizzes where id = any(v_z)) or exists (select 1 from questions where id = any(v_q))
     or exists (select 1 from options where question_id = any(v_q)) or exists (select 1 from question_keys where question_id = any(v_q))
     or exists (select 1 from passages where quiz_id = any(v_z)) or exists (select 1 from lesson_objectives where lesson_id = any(v_l)) then
    raise exception 'بقي بعد الحذف شيء — لا يُحذف شيء'; end if;
  raise notice '403 · حُذف % دروس و% موادّ و% اختبارات و% سؤالاً و% خياراً و% مفتاحاً و% نصّاً مشتركاً و% ربطاً بالأهداف',
    nl, ni, nz, nq, nop, nk, np, nlo;
end $do$;

insert into public.sql_log (n, title, applied_at)
values ('403', 'حذفُ الدروس الخمسة والعشرين التي بلا نصّ، والدروس الثلاثة التي عليها ملاحظاتٌ غيرُ التشكيل (3120 · 2862 · 2729) كاملةً — بحكم المالك', now())
on conflict (n) do update set applied_at = now();
