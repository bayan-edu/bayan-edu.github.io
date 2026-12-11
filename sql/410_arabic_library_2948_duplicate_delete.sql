/* ══════════════════════════════════════════════════════════
   410 · حذفُ الدرس 2948 «ألوانُ الطبيعة» (AR5·M2) كاملاً: لا علمَ فيه، ومكرَّرٌ بترجمةٍ ثانية في 3038 — بحكم المالك

   لماذا: حكمُ المالك (١١ ديسمبر): «احذفه مباشرة» — بعد أن عُرض عليه أنّ الكتاب 2948 «ألوانُ الطبيعة» (AR5·M2) لا علمَ فيه
   (النحلةُ تشرب الشاي والجندبُ يقرأ الجريدة — ولا حقيقةَ واحدةً عن الطبيعة)، وقيمتُه اللغويّةُ قليلة (ألوانٌ وتأنيثُها)، وأنّه مكرَّر:
   3038 «ألوانُ الطبيعة الساحرة» (AR6·M1) ترجمةٌ ثانيةٌ للكتاب نفسه سطراً بسطر — فيبقى هو وحده. وفي 2948 فوق ذلك جروٌ يلعب
   (معلَّقٌ في السياسة) · «وردةٌ ترقص» · «يختبئ ببيتٍ» · «بعينيَ السوداء».

   AGENTS ④ «السؤالُ المُجاب عنه لا يُحذف بل يتقاعد» ⇐ لا يُحذف شيءٌ إن وُجد لطالبٍ أثر: إجابة · محاولة · تقدّم · نجمة · تسجيل ·
   مراجعة · بلاغ — وفي الأرشيف أيضاً. (يومَ الفحص: صفرٌ في كلّها، والدرسُ غيرُ منشور.)

   ما يُحذف (بالتتابع من قيودها): اختبارُه 3054 ⇐ أسئلتُه ٥ وخياراتُها ١٦ ومفاتيحُها ٥ ونصُّه المشترك (فارغ) ومادّتُه 6055 ·
   ثمّ الدرس ⇐ مادّةُ نصّه 5916 وروابطُ الأهداف ٥ (ولكلّ هدفٍ منها درسٌ غيرُه — لا يبقى هدفٌ بلا درس). والمقرّرُ 503 (AR5·M2) ٦١ ⇐ ٦٠.
   ولا تُعاد أرقامُ مواضع الدروس الباقية (`position`): الترتيبُ يبقى، والفجوةُ لا تضرّ.
   وحارسُ الخانات (`questions_slot_guard`) مؤجَّلٌ إلى الإقرار ⇐ يُستعجل بـ`set constraints all immediate` قبل الختام ليُحاكَم هنا.
   ══════════════════════════════════════════════════════════ */
do $do$
declare
  v_l constant bigint[] := array[2948]::bigint[];
  v_z constant bigint[] := array[3054]::bigint[];
  v_i constant bigint[] := array[5916,6055]::bigint[];
  v_md5 constant jsonb := '{"5916":"8ebde0fd2d241a082685ac79d57ac1e2"}';
  v_q bigint[]; v_bad text;
  nl int; ni int; nz int; nq int; nop int; nk int; np int; nlo int;
begin
  /* ① الدرسُ هو هو: موجود، رمزُه l2948، غيرُ منشور */
  if (select count(*) from lessons where id = any(v_l) and code = 'l' || id and not published) <> cardinality(v_l) then
    raise exception 'الدروسُ ليست كما عُرضت (غائبٌ أو منشورٌ أو رمزٌ آخر) — لا يُحذف شيء'; end if;
  /* ② موادُّه هي هي: نصٌّ واختبار، والنصُّ على بصمته يومَ العرض */
  if (select array_agg(id order by id) from items where lesson_id = any(v_l)) is distinct from v_i then
    raise exception 'موادُّ الدروس غيرُ ما عُرض — لا يُحذف شيء'; end if;
  select string_agg(i.id::text, ' · ') into v_bad from items i
   where i.id = any(v_i) and i.kind = 'text' and md5(i.body) is distinct from v_md5->>i.id::text;
  if v_bad is not null or (select count(*) from items where id = any(v_i) and kind = 'text') <> 1 then
    raise exception 'نصٌّ تغيّر منذ العرض (%) — لا يُحذف شيء', v_bad; end if;
  /* ③ الاختبارُ له وحده */
  if (select array_agg(distinct quiz_id order by quiz_id) from items where lesson_id = any(v_l) and quiz_id is not null) is distinct from v_z then
    raise exception 'اختباراتُ الدروس غيرُ ما عُرض — لا يُحذف شيء'; end if;
  if exists (select 1 from items where quiz_id = any(v_z) and lesson_id <> all(v_l)) then
    raise exception 'اختبارٌ منها مربوطٌ بدرسٍ آخر — لا يُحذف شيء'; end if;
  select array_agg(id order by id) into v_q from questions where quiz_id = any(v_z);
  if cardinality(v_q) <> 5 or (select count(*) from options where question_id = any(v_q)) <> 16
     or (select count(*) from question_keys where question_id = any(v_q)) <> 5
     or (select count(*) from passages where quiz_id = any(v_z)) <> 1
     or exists (select 1 from passages where quiz_id = any(v_z) and body is not null)
     or (select count(*) from lesson_objectives where lesson_id = any(v_l)) <> 5
     or exists (select 1 from lesson_objectives lo where lo.lesson_id = any(v_l)
                and not exists (select 1 from lesson_objectives x where x.objective_id = lo.objective_id and x.lesson_id <> all(v_l))) then
    raise exception 'الأعدادُ غيرُ ما عُرض (٥ أسئلة · ١٦ خياراً · ٥ مفاتيح · نصٌّ مشتركٌ فارغ · ٥ روابط لكلٍّ منها درسٌ غيرُه) — لا يُحذف شيء'; end if;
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
  if nz <> 1 or nl <> 1
     or exists (select 1 from lessons where id = any(v_l)) or exists (select 1 from items where id = any(v_i) or lesson_id = any(v_l))
     or exists (select 1 from quizzes where id = any(v_z)) or exists (select 1 from questions where id = any(v_q))
     or exists (select 1 from options where question_id = any(v_q)) or exists (select 1 from question_keys where question_id = any(v_q))
     or exists (select 1 from passages where quiz_id = any(v_z)) or exists (select 1 from lesson_objectives where lesson_id = any(v_l)) then
    raise exception 'بقي بعد الحذف شيء — لا يُحذف شيء'; end if;
  raise notice '410 · حُذف % درس و% مادّة و% اختبار و% أسئلة و% خياراً و% مفاتيح و% نصٌّ مشترك و% روابط بالأهداف — والمقرّر 503 فيه % درساً',
    nl, ni, nz, nq, nop, nk, np, nlo, (select count(*) from lessons where course_id = 503);
end $do$;

insert into public.sql_log (n, title, applied_at)
values ('410', 'حذفُ الدرس 2948 «ألوانُ الطبيعة» (AR5·M2) كاملاً: لا علمَ فيه، ومكرَّرٌ بترجمةٍ ثانية في 3038 — بحكم المالك', now())
on conflict (n) do update set applied_at = now();
