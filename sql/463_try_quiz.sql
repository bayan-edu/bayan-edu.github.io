-- ══════════════════════════════════════════════════════════
-- 463 · تجربةُ الاختبار كاملةً لمن يحرّره: أسئلتُه ونتيجتُه كما يراهما الطالب، ولا يُسجَّل شيء (٢٣ ديسمبر ٢٠٢٦)
--
-- لماذا:
--   المعلّمُ يكتب السؤالَ ثمّ يدخل بحساب طالبٍ ليرى الدرجةَ والتغذيةَ الراجعة، فالمعاينةُ لا تعرضهما. فيصير السؤالُ
--   «مُجاباً عنه» ولا يُصلَح إلا بحذفه بإجاباته (`459`). والطالبُ لا يفتح إلا المنشور، فيُنشر الاختبارُ قبل فحصه.
--   وقرارُ المالك (٢٣ ديسمبر · `STATE.md` ٠·د): المعاينةُ تجربةُ طالبٍ كاملة «بشرط عدم تسجيلها كنتائج في القاعدة».
--
--   🔑 **ولا مصحّحَ ثانياً:** `try_attempt` تنادي `submit_attempt` بعينها داخل كتلةٍ ثمّ تنقضها، والمتغيّرُ يبقى بعد
--      النقض والصفوفُ لا تبقى. فما يراه المعلّمُ هو ما سيراه الطالب، اليومَ وبعد كلّ تعديلٍ على التصحيح.
--   🔑 **و`try_quiz` كذلك:** صيغُ الخانات تتبع في `get_quiz` عددَ محاولات صاحبها، ولا محاولةَ تبقى للتجربة ⇒ تُدرَج
--      `p_turn` محاولةً فارغةً، وتُقرأ الأسئلة، ثمّ يُنقض الإدراج. فـ«إعادة الاختبار» تعرض صيغاً أخرى كما عند الطالب.
--   ⚠️ والنقضُ برمزٍ خاصّ (`BT463`) لا بـ`when others`: خطأٌ حقيقيٌّ من الدالّتين يصل إلى الشاشة ولا يُبتلع.
--   📌 وعدّادُ معرّفات `attempts` و`answers` يقفز بكلّ تجربة، فالنقضُ لا يردّ العدّادات. ولا يُبنى على اتّصالها شيء.
--
--   🔴 **والحارسُ `can_edit_quiz` لا `is_teacher`:** النتيجةُ تحمل الصوابَ والشرح، ولا تترك التجربةُ أثراً، و`register_teacher`
--      تمنح دور المعلّم فوراً لأيّ حساب (`120`) ⇒ من سجّل نفسَه معلّماً كان سيقرأ إجاباتِ المنصّة كلَّها. ومن يحرّر الاختبارَ
--      يرى مفاتيحَه في المحرّر (`quiz_for_edit` بالحارس نفسِه)، فلا ينكشف له جديد.
--
--   ⛔ **ولا يشمل:** أدواتِ تحديد المستوى (لا يرى الطالبُ فيها نتيجة، وأسئلتُها تسلّمها الجلسة) · والبنكُ يُصحَّح منه سؤالٌ بعينه
--      ولا يُفتح تجربةً كاملة (لا يفتحه طالب) · والشفهيُّ بلا تسجيل.
--
--   **منشأة:** `try_quiz(bigint, integer)` · `try_attempt(bigint, jsonb, integer, boolean)`. **ولا معدَّلة.**
-- ══════════════════════════════════════════════════════════


-- ═══════════ ① try_quiz — أسئلةُ التجربة ═══════════

create or replace function public.try_quiz(p_quiz bigint, p_turn integer default 0)
 returns jsonb
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare v_tool text; v_role text; v jsonb;
begin
  if not can_edit_quiz(p_quiz) then raise exception 'تجربة الاختبار متاحة لمن يحرّره'; end if;

  select tool, role into v_tool, v_role from quizzes where id = p_quiz;
  if v_tool is not null then raise exception 'لا تجربة كاملة لاختبارات تحديد المستوى'; end if;
  if v_role = 'bank' then raise exception 'لا تجربة كاملة للبنك، فالطالب لا يفتحه كاملاً'; end if;

  begin
    insert into attempts (user_id, quiz_id)
    select auth.uid(), p_quiz from generate_series(1, mod(greatest(coalesce(p_turn, 0), 0), 40));
    v := get_quiz(p_quiz);
    raise exception using errcode = 'BT463';
  exception when sqlstate 'BT463' then null;          -- نُقض الإدراجُ وبقيت `v`
  end;

  return v;
end $function$;


-- ═══════════ ② try_attempt — نتيجتُها ═══════════
-- وتكفيها إجابةٌ واحدة: المعاينةُ ترسل سؤالاً بعينه فتعود تغذيتُه الراجعة وحدها

create or replace function public.try_attempt(p_quiz bigint, p_answers jsonb, p_duration integer default 0, p_auto boolean default false)
 returns jsonb
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare v_tool text; v_res jsonb; v_lines jsonb;
begin
  if not can_edit_quiz(p_quiz) then raise exception 'تجربة الاختبار متاحة لمن يحرّره'; end if;

  select tool into v_tool from quizzes where id = p_quiz;
  if v_tool is not null then raise exception 'لا تجربة كاملة لاختبارات تحديد المستوى'; end if;

  begin
    v_res   := submit_attempt(p_quiz, p_answers, p_duration, p_auto);
    v_lines := attempt_lines((v_res ->> 'attempt_id')::bigint);      -- نصُّ الاستماع يُقرأ من المحاولة، فقبل نقضها
    raise exception using errcode = 'BT463';
  exception when sqlstate 'BT463' then null;          -- نُقضت المحاولةُ وإجاباتُها ونجومُها، وبقيت النتيجة
  end;

  -- ورقمُ المحاولة يُحذف: لا صفَّ له بعد النقض، فلا تُسأل عنه القاعدة
  return (v_res - 'attempt_id') || jsonb_build_object('trial', true, 'lines', v_lines);
end $function$;


-- ═══════════ ③ الصلاحيات ═══════════

revoke execute on function public.try_quiz(bigint, integer)                       from public, anon;
revoke execute on function public.try_attempt(bigint, jsonb, integer, boolean)    from public, anon;
grant  execute on function public.try_quiz(bigint, integer)                       to authenticated;
grant  execute on function public.try_attempt(bigint, jsonb, integer, boolean)    to authenticated;


-- ═══════════ ④ السجلّ ═══════════

insert into public.sql_log (n, title, applied_at)
values ('463', 'تجربةُ الاختبار كاملةً لمن يحرّره: أسئلتُه ونتيجتُه كما يراهما الطالب، ولا يُسجَّل شيء', now())
on conflict (n) do update set applied_at = now();
