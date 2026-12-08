/* ══════════════════════════════════════════════════════════
   402 · حذفُ الدروس الثمانية التي عليها ملاحظات كاملةً: نصوصُها واختباراتُها وأسئلتُها (زمزم · يونس · سليمان) — بحكم المالك

   لماذا: حكمُ المالك (ع٩ · ٨ ديسمبر) بعد عرض الدفعة 401: «احذف الدروس والنصوص والأسئلة بالكامل للدروس التي بها ملاحظات».
   والدروسُ التي بها ملاحظاتٌ هي ثمانيةُ `401` (فحصُ ما بقي بعد 400 · STATE): زمزمُ على خلاف البخاري 3364 (2800 · 2807) ·
   يونسُ «سليماً» على خلاف ﴿وَهُوَ سَقِيمٞ﴾ و«لِتُظِلَّهُ» علّةً بلا نصّ (2804 · 2809 · 3130) · نثرٌ يكاد يطابق ص 36 (2801) ·
   ونصفُ النمل 19 سرداً بزيادة وأخطاءٌ لفظيّة (2760 · 2942). ⇒ فـ`401` (تصحيحُها بالحذف داخلها) ملغاةٌ بهذه.
   وليس منها 2730 ولا 2739 (اقتباسٌ جائزٌ بلا ملاحظة).

   AGENTS ④ «السؤالُ المُجاب عنه لا يُحذف بل يتقاعد» ⇐ لا يُحذف شيءٌ إن وُجد لطالبٍ أثر: إجابة · محاولة · تقدّم · نجمة · تسجيل ·
   مراجعة · بلاغ — وفي الأرشيف أيضاً. (يومَ الفحص: صفرٌ في كلّها، والدروسُ الثمانية غيرُ منشورة.)

   ما يُحذف (بالتتابع من قيودها): ٧ اختبارات ⇐ أسئلتُها ٣٥ وخياراتُها ١٠٦ ومفاتيحُها ٣٥ ونصوصُها المشتركة ٧ (فارغة) وموادُّها ٧ ·
   ثمّ ٨ دروس ⇐ موادُّ النصّ ٨ وروابطُ الأهداف ٣٩ (لا يبقى هدفٌ بلا درس). والمقرّراتُ الأربعة يبقى فيها ١٦–٦١ درساً.
   ولا تُعاد أرقامُ مواضع الدروس الباقية (`position`): الترتيبُ يبقى، والفجوةُ لا تضرّ.
   وحارسُ الخانات (`questions_slot_guard`) مؤجَّلٌ إلى الإقرار ⇐ يُستعجل بـ`set constraints all immediate` قبل الختام ليُحاكَم هنا.
   ══════════════════════════════════════════════════════════ */
do $do$
declare
  v_l constant bigint[] := array[2760,2800,2801,2804,2807,2809,2942,3130]::bigint[];
  v_z constant bigint[] := array[2741,2821,2823,2829,2835,2839,3048]::bigint[];
  v_i constant bigint[] := array[5399,5428,5620,5621,5624,5627,5629,5690,5692,5698,5704,5708,5910,6049,6287]::bigint[];
  v_md5 constant jsonb := '{"5399":"d9d84da9392de3c6c88b327acf16c7dd","5620":"d1746c568c451845443fb679a4caf575","5621":"96c14e87178a2d51d67ee85f149a4d24","5624":"e41c32b4bc68d33fbd076a1d03b17c9e","5627":"11fcc26789bfc9c62f08a2bd02114a0e","5629":"0edb1392c1b64df4d33ea8830d90a593","5910":"a20a9879f383d9bf818c35ec74d5e299","6287":"aac5ca31ac5fcf0453d7547fbc41525a"}';
  v_q bigint[]; v_bad text;
  nl int; ni int; nz int; nq int; nop int; nk int; np int; nlo int;
begin
  /* ① الدروسُ هي هي: ثمانيةٌ موجودة، رمزُها lNNNN، غيرُ منشورة */
  if (select count(*) from lessons where id = any(v_l) and code = 'l' || id and not published) <> cardinality(v_l) then
    raise exception 'الدروسُ ليست كما عُرضت (غائبٌ أو منشورٌ أو رمزٌ آخر) — لا يُحذف شيء'; end if;
  /* ② موادُّها هي هي: خمسَ عشرةَ لا غير، والنصوصُ على بصمتها يومَ العرض */
  if (select array_agg(id order by id) from items where lesson_id = any(v_l)) is distinct from v_i then
    raise exception 'موادُّ الدروس غيرُ ما عُرض — لا يُحذف شيء'; end if;
  select string_agg(i.id::text, ' · ') into v_bad from items i
   where i.id = any(v_i) and i.kind = 'text' and md5(i.body) is distinct from v_md5->>i.id::text;
  if v_bad is not null or (select count(*) from items where id = any(v_i) and kind = 'text') <> 8 then
    raise exception 'نصٌّ تغيّر منذ العرض (%) — لا يُحذف شيء', v_bad; end if;
  /* ③ الاختباراتُ لها وحدها */
  if (select array_agg(distinct quiz_id order by quiz_id) from items where lesson_id = any(v_l) and quiz_id is not null) is distinct from v_z then
    raise exception 'اختباراتُ الدروس غيرُ ما عُرض — لا يُحذف شيء'; end if;
  if exists (select 1 from items where quiz_id = any(v_z) and lesson_id <> all(v_l)) then
    raise exception 'اختبارٌ منها مربوطٌ بدرسٍ آخر — لا يُحذف شيء'; end if;
  select array_agg(id order by id) into v_q from questions where quiz_id = any(v_z);
  if cardinality(v_q) <> 35 or (select count(*) from options where question_id = any(v_q)) <> 106
     or (select count(*) from question_keys where question_id = any(v_q)) <> 35
     or (select count(*) from passages where quiz_id = any(v_z)) <> 7
     or exists (select 1 from passages where quiz_id = any(v_z) and body is not null)
     or (select count(*) from lesson_objectives where lesson_id = any(v_l)) <> 39 then
    raise exception 'الأعدادُ غيرُ ما عُرض (٣٥ سؤالاً · ١٠٦ خيارات · ٣٥ مفتاحاً · ٧ نصوص فارغة · ٣٩ ربطاً) — لا يُحذف شيء'; end if;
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
  if nz <> 7 or nl <> 8
     or exists (select 1 from lessons where id = any(v_l)) or exists (select 1 from items where id = any(v_i) or lesson_id = any(v_l))
     or exists (select 1 from quizzes where id = any(v_z)) or exists (select 1 from questions where id = any(v_q))
     or exists (select 1 from options where question_id = any(v_q)) or exists (select 1 from question_keys where question_id = any(v_q))
     or exists (select 1 from passages where quiz_id = any(v_z)) or exists (select 1 from lesson_objectives where lesson_id = any(v_l)) then
    raise exception 'بقي بعد الحذف شيء — لا يُحذف شيء'; end if;
  raise notice '402 · حُذف % دروس و% موادّ و% اختبارات و% سؤالاً و% خياراً و% مفتاحاً و% نصّاً مشتركاً و% ربطاً بالأهداف',
    nl, ni, nz, nq, nop, nk, np, nlo;
end $do$;

insert into public.sql_log (n, title, applied_at)
values ('402', 'حذفُ الدروس الثمانية التي عليها ملاحظات كاملةً: نصوصُها واختباراتُها وأسئلتُها (زمزم · يونس · سليمان) — بحكم المالك', now())
on conflict (n) do update set applied_at = now();
