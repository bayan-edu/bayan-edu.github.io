/* ══════════════════════════════════════════════════════════
   450 · حذفُ ما يخالف سياسةَ المحتوى في محوره (8 كتب): الكلبُ الأليف (3) · السياسةُ والمذهب (5) — بحكم المالك

   لماذا: فحصُ المكتبة (٢٢ ديسمبر) ثمّ «امض إلى السياسة»، وما لا تحسمه السياسةُ رُفع فحكم المالك: «تجربة حذف الثلاثة» (كتبُ الكلب
   الأليف — السياسة: «dogs only for guarding or farm work, never as indoor pets») و«تجربة حذف الخمسة» (السياسةُ والمذهب محوراً —
   السياسة: «Excluded everywhere: political issues and protest»). المخالفةُ في محور الكتاب لا في عبارةٍ منه، فلا يُصلَح بتبديل.

   ما يُحذف:
     2963 · «قطّتي» — والكلبُ «تومي» كلبُ البيت الأليف محورُ المقارنة
     2965 · «يومٌ بلا ابتسامات» — جروٌ أليفٌ محورُ القصّة، وصداقةُ ولدٍ وبنتٍ بلا قرابة
     2978 · «آلو-مالو-كالو» — كالو كلبُ الأسرة يرافق الطفل في البيت
     3395 · «الأكياس المختومة» — ولاءٌ مذهبيٌّ سياسيّ: الخُمسُ يُبعث سرّاً إلى موسى بن جعفر
     3415 · «السجين البريء في المطبق» — الفرجُ من فتنة خلع المقتدر واقتحام السجن، معروضةً إيجاباً
     3436 · «أحمد بن عيسى عند الفضل بن الربيع» — معارضٌ علويّ يهرب من حبس الخليفة، والهربُ بطولة
     3600 · «حكمة ابن الفرات في حرق صناديق الفتنة» — فتنةٌ وخروجٌ على الدولة وقوائمُ المبايعين
     3632 · «شجاعة الصدق: قطن بن معاوية» — «حركةٌ معارضةٌ ضدّ الخليفة» وخروجٌ مسلّح

   طريقُ الحذف طريقُ `remove_lesson` (منضدة المراجعة · 433): الاختبارُ أوّلاً فيتسلسل إلى أسئلته وخياراته ومفاتيحه، ثمّ الدرسُ فيتسلسل
   إلى موادّه وروابط أهدافه. والحرّاس قبله: كلُّ درسٍ غيرُ منشور ورمزُه l<id> · موادُّه نصٌّ واختبارٌ هما هما · النصُّ على بصمته يومَ
   العرض · الاختبارُ له وحده · لا درسَ يشترطه · لا بطاقات · و`lesson_removal_plan(id)->traces = 0` (لا أثرَ لطالب: AGENTS ④)
   ══════════════════════════════════════════════════════════ */
do $do$
declare
  v_l constant bigint[] := array[2963,2965,2978,3395,3415,3436,3600,3632]::bigint[];
  v_z constant bigint[] := array[3069,3071,3084,3408,3428,3449,3613,3645]::bigint[];
  v_i constant bigint[] := array[5931,5933,5946,6070,6072,6085,6706,6714,6738,6753,6785,6802,7117,7124,7179,7188]::bigint[];
  v_k constant bigint[] := array[]::bigint[];
  v_md5 constant jsonb := '{"5931":"d37beccde5f8fd1bb54945c13fe184e7","5933":"f81eab5cc2c445bcccf9c9d04fa608a3","5946":"2375bacc2c627b784303d8d9a1563eb7","6706":"bc56be2decbee11a3c836429c9ccf9da","6738":"2f6938ca03e47830eb8b74f01e20e163","6785":"58c705593f650322f8b8be7c73c57324","7117":"2d0a126484b8c951d80e67e876540a42","7179":"baba8fee383f7225e0b78854c461b079"}';
  v_bad text; v_q bigint[];
  nl int; ni int; nz int; nq int; nop int; nk int; nlib int;
begin
  if (select count(*) from lessons where id = any(v_l) and code = 'l' || id and not published and archived_at is null) <> 8 then
    raise exception '450: الدروسُ ليست كما عُرضت (غائبٌ أو منشورٌ أو مؤرشف) — لا يُحذف شيء'; end if;
  if (select count(*) from lessons where id = any(v_k)) <> 0 then
    raise exception '450: نسخةٌ باقيةٌ غائبة — لا يُحذف شيء'; end if;
  if (select array_agg(id order by id) from items where lesson_id = any(v_l)) is distinct from v_i then
    raise exception '450: موادُّ الدروس غيرُ ما عُرض — لا يُحذف شيء'; end if;
  select string_agg(i.id::text, ' · ') into v_bad from items i
   where i.lesson_id = any(v_l) and i.kind = 'text' and md5(i.body) is distinct from v_md5->>i.id::text;
  if v_bad is not null or (select count(*) from items where lesson_id = any(v_l) and kind = 'text') <> 8 then
    raise exception '450: نصٌّ تغيّر منذ العرض (%) — لا يُحذف شيء', v_bad; end if;
  if (select array_agg(quiz_id order by quiz_id) from items where lesson_id = any(v_l) and quiz_id is not null) is distinct from v_z
     or exists (select 1 from items where quiz_id = any(v_z) and lesson_id <> all(v_l)) then
    raise exception '450: الاختباراتُ غيرُ ما عُرض أو مشتركة — لا يُحذف شيء'; end if;
  select array_agg(id) into v_q from questions where quiz_id = any(v_z);
  if cardinality(v_q) <> 40 or (select count(*) from options where question_id = any(v_q)) <> 148 then
    raise exception '450: الأعدادُ غيرُ ما عُرض (40 سؤالاً · 148 خياراً) — لا يُحذف شيء'; end if;
  if exists (select 1 from lessons where requires_id = any(v_l))
     or exists (select 1 from card_lessons where lesson_id = any(v_l)) then
    raise exception '450: درسٌ يشترط أحدَها أو لها بطاقات — لا يُحذف شيء'; end if;
  select string_agg(x::text, ' · ') into v_bad from unnest(v_l) x
   where coalesce((lesson_removal_plan(x)->>'traces')::int, 1) <> 0;
  if v_bad is not null then
    raise exception '450: أثرٌ لطالب في (%) — لا يُحذف شيء (AGENTS ④)', v_bad; end if;

  delete from quizzes where id = any(v_z);
  get diagnostics nz = row_count;
  delete from lessons where id = any(v_l);
  get diagnostics nl = row_count;
  set constraints all immediate;

  ni := 16 - (select count(*) from items where id = any(v_i));
  nq := 40 - (select count(*) from questions where id = any(v_q));
  nop := 148 - (select count(*) from options where question_id = any(v_q));
  nk := (select count(*) from lessons where id = any(v_k));
  nlib := (select count(*) from lessons l join subjects s on s.id = l.subject_id where s.code = 'sk_read_ar');
  if nl <> 8 or nz <> 8 or ni <> 16 or nq <> 40 or nop <> 148 or nk <> 0 then
    raise exception '450: ما حُذف غيرُ المتوقَّع (% · % · % · % · % · %) — رُدّ كلُّه', nl, nz, ni, nq, nop, nk; end if;
  raise notice '450 · %: حُذف % درساً و% مادّة و% اختباراً و% سؤالاً و% خياراً، ولم يبقَ منها شيء (%) — والمكتبةُ % كتاباً',
    'كُتبت', nl, ni, nz, nq, nop, nk, nlib;
end
$do$;

insert into public.sql_log (n, title, applied_at)
values ('450', 'حذفُ ما يخالف سياسةَ المحتوى في محوره (8 كتب): الكلبُ الأليف (3) · السياسةُ والمذهب (5) — بحكم المالك', now())
on conflict (n) do update set applied_at = now();
