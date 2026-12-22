/* ══════════════════════════════════════════════════════════
   447 · قصصُ الأنبياء المكرّرة في الطبقة نفسها (17 كتاباً): تبقى نسخةٌ لكلّ طبقة (M1 · M2) — بحكم المالك

   لماذا: حكمُ المالك (٢٢ ديسمبر) على قصص الأنبياء المكرّرة (المجموعة ج من فحص 446): «نسخة لكلّ طبقة» — فالطالبُ يتدرّج في
   طبقته من مستوىً إلى مستوى، فلا يقرأ القصّةَ نفسها مرّتين. يبقى في M1 ما كان فيها كما هو، ويبقى في M2 أسلمُ النسخ (بلا ملاحظاتٍ
   في الفحص، أو مُصلَحةٌ في 419)، وما كان مشهداً آخر من القصّة يبقى (2814 ملكةُ سبأ · 3128 يوسفُ في بيت العزيز · 2765 الحديد).

   ما يُحذف (الدرسُ ⇐ يبقى):
     2805 ⇐ يبقى 2819 · بشارةُ زكريّا بيحيى
     2813 ⇐ يبقى 2767 · نوحٌ وابنُه عند الطوفان
     2817 ⇐ يبقى 2802 · موسى والنارُ والنداء
     2818 ⇐ يبقى 2775 · ضيفُ إبراهيم والبشارةُ بإسحاق
     2824 ⇐ يبقى 2772 · رؤيا يوسف — بالعنوان نفسه
     2825 ⇐ يبقى 2802 · موسى والنداءُ من الشجرة
     2826 ⇐ يبقى 2816 · سليمانُ والهدهد ونبأُ سبأ
     2944 ⇐ يبقى 2774 · نوحٌ وبناءُ السفينة — وعنوانُه على تفصيلٍ لا يثبت («على اليابسة»)
     2945 ⇐ يبقى 2806 · هودٌ وعاد
     3118 ⇐ يبقى 2773 · صالحٌ والناقة — النسخةُ الثالثة في M2، وفيها خروجُها من الصخرة وشربُ لبنها (لا يثبت)
     3119 ⇐ يبقى 2819 · بشارةُ زكريّا بيحيى
     3123 ⇐ يبقى 2773 · صالحٌ والناقة — والفصيلُ في العنوان إسرائيليّات
     3124 ⇐ يبقى 3121 · شعيبٌ وأهلُ مدين
     3126 ⇐ يبقى 2773 · صالحٌ والناقة — وفيه «قدار بن سالف» بلا عزو
     3127 ⇐ يبقى 3121 · شعيبٌ وأصحابُ الأيكة والكيل
     3129 ⇐ يبقى 2775 · ضيفُ إبراهيم
     3131 ⇐ يبقى 2773 · صالحٌ والناقة — النسخةُ السادسة

   طريقُ الحذف طريقُ `remove_lesson` (منضدة المراجعة · 433): الاختبارُ أوّلاً فيتسلسل إلى أسئلته وخياراته ومفاتيحه، ثمّ الدرسُ فيتسلسل
   إلى موادّه وروابط أهدافه. والحرّاس قبله: كلُّ درسٍ غيرُ منشور ورمزُه l<id> · موادُّه نصٌّ واختبارٌ هما هما · النصُّ على بصمته يومَ
   العرض · الاختبارُ له وحده · لا درسَ يشترطه · لا بطاقات · و`lesson_removal_plan(id)->traces = 0` (لا أثرَ لطالب: AGENTS ④)
   · والباقيةُ كلُّها قائمة (لا يُحذف نصٌّ بلا بديل).
   ══════════════════════════════════════════════════════════ */
do $do$
declare
  v_l constant bigint[] := array[2805,2813,2817,2818,2824,2825,2826,2944,2945,3118,3119,3123,3124,3126,3127,3129,3131]::bigint[];
  v_z constant bigint[] := array[2831,2891,2895,2896,2902,2903,2904,3050,3051,3367,3368,3371,3372,3374,3375,3377,3378]::bigint[];
  v_i constant bigint[] := array[5625,5633,5637,5638,5644,5645,5646,5700,5760,5764,5765,5771,5772,5773,5912,5913,6051,6052,6275,6276,6280,6281,6283,6284,6286,6288,6649,6650,6653,6654,6656,6657,6659,6660]::bigint[];
  v_k constant bigint[] := array[2767,2772,2773,2774,2775,2802,2806,2816,2819,3121]::bigint[];
  v_md5 constant jsonb := '{"6275":"56527f95ffe16a1199b6c8054900f37a","6280":"59e9eefd17ab8f716d94233abee75c7e","6283":"f8d0cd7310231aca2ff321ad1176ee4a","6288":"16316a968ac4878a311be437b311d3ce","5625":"d7b8a111fa97b22e99e39e6141c0cdec","6276":"b42c510f8683a5e58b06cc9af5b5cb0c","5912":"55967f8c6694d64945e098f1c1f0b7c1","5633":"f2f9a48f437550def7adc2fa1d7cc701","5913":"a6a08f13fd191c44263e3399492ed257","5637":"718834488ec7e38980b0ec16ed68e62b","5645":"a950bcc6c0d0f853eb21171656cca6ad","5638":"a76450460ad0ede518221ead06dd2d6a","6286":"a30f50de77cb482a1bcb4d54b82166b9","5646":"53f640c38a4164da9506e46ece5903af","5644":"da19dac28e170ed0b6d49218601415c8","6281":"1b042afb632492d54fcc602e67653947","6284":"ad275402b85b86dabb1d0a1382fbaa84"}';
  v_bad text; v_q bigint[];
  nl int; ni int; nz int; nq int; nop int; nk int; nlib int;
begin
  if (select count(*) from lessons where id = any(v_l) and code = 'l' || id and not published and archived_at is null) <> 17 then
    raise exception '447: الدروسُ ليست كما عُرضت (غائبٌ أو منشورٌ أو مؤرشف) — لا يُحذف شيء'; end if;
  if (select count(*) from lessons where id = any(v_k)) <> 10 then
    raise exception '447: نسخةٌ باقيةٌ غائبة — لا يُحذف شيء'; end if;
  if (select array_agg(id order by id) from items where lesson_id = any(v_l)) is distinct from v_i then
    raise exception '447: موادُّ الدروس غيرُ ما عُرض — لا يُحذف شيء'; end if;
  select string_agg(i.id::text, ' · ') into v_bad from items i
   where i.lesson_id = any(v_l) and i.kind = 'text' and md5(i.body) is distinct from v_md5->>i.id::text;
  if v_bad is not null or (select count(*) from items where lesson_id = any(v_l) and kind = 'text') <> 17 then
    raise exception '447: نصٌّ تغيّر منذ العرض (%) — لا يُحذف شيء', v_bad; end if;
  if (select array_agg(quiz_id order by quiz_id) from items where lesson_id = any(v_l) and quiz_id is not null) is distinct from v_z
     or exists (select 1 from items where quiz_id = any(v_z) and lesson_id <> all(v_l)) then
    raise exception '447: الاختباراتُ غيرُ ما عُرض أو مشتركة — لا يُحذف شيء'; end if;
  select array_agg(id) into v_q from questions where quiz_id = any(v_z);
  if cardinality(v_q) <> 85 or (select count(*) from options where question_id = any(v_q)) <> 265 then
    raise exception '447: الأعدادُ غيرُ ما عُرض (85 سؤالاً · 265 خياراً) — لا يُحذف شيء'; end if;
  if exists (select 1 from lessons where requires_id = any(v_l))
     or exists (select 1 from card_lessons where lesson_id = any(v_l)) then
    raise exception '447: درسٌ يشترط أحدَها أو لها بطاقات — لا يُحذف شيء'; end if;
  select string_agg(x::text, ' · ') into v_bad from unnest(v_l) x
   where coalesce((lesson_removal_plan(x)->>'traces')::int, 1) <> 0;
  if v_bad is not null then
    raise exception '447: أثرٌ لطالب في (%) — لا يُحذف شيء (AGENTS ④)', v_bad; end if;

  delete from quizzes where id = any(v_z);
  get diagnostics nz = row_count;
  delete from lessons where id = any(v_l);
  get diagnostics nl = row_count;
  set constraints all immediate;

  ni := 34 - (select count(*) from items where id = any(v_i));
  nq := 85 - (select count(*) from questions where id = any(v_q));
  nop := 265 - (select count(*) from options where question_id = any(v_q));
  nk := (select count(*) from lessons where id = any(v_k));
  nlib := (select count(*) from lessons l join subjects s on s.id = l.subject_id where s.code = 'sk_read_ar');
  if nl <> 17 or nz <> 17 or ni <> 34 or nq <> 85 or nop <> 265 or nk <> 10 then
    raise exception '447: ما حُذف غيرُ المتوقَّع (% · % · % · % · % · %) — رُدّ كلُّه', nl, nz, ni, nq, nop, nk; end if;
  raise notice '447 · %: حُذف % درساً و% مادّة و% اختباراً و% سؤالاً و% خياراً، ولم يبقَ منها شيء — والباقيةُ % كلُّها قائمة — والمكتبةُ % كتاباً',
    'كُتبت', nl, ni, nz, nq, nop, nk, nlib;
end
$do$;

insert into public.sql_log (n, title, applied_at)
values ('447', 'قصصُ الأنبياء المكرّرة في الطبقة نفسها (17 كتاباً): تبقى نسخةٌ لكلّ طبقة (M1 · M2) — بحكم المالك', now())
on conflict (n) do update set applied_at = now();
