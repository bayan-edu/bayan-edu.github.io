-- ══════════════════════════════════════════════════════════════════════
--  ٤٣١ · «تفاصيل الاختبار» تُفتح من جديد: موضعُ السؤال في النموذج من بابٍ ضيّق لا من الجدول المغلق
-- ══════════════════════════════════════════════════════════════════════
--
--  كُشف في ١٣ ديسمبر أثناء تجربة `430` بصلاحيّة الطالب.
--
--  🔴 **العطل منذ `185` (٢٦ أكتوبر):** `quiz_detail` بصلاحيّة القارئ، وزيدت فيها قراءةُ `form_slots` لترتيب إجابات النموذج —
--     و`185` نفسُه أغلق `form_slots` على الطلاب والمعلّمين عمداً (فيه تركيبُ البنوك). ⇒ `42501 permission denied` لكلّ من
--     يفتح تفاصيل اختبار، **ولو لم يكن الاختبارُ نموذجاً**: الصلاحيّةُ تُفحص قبل أن يُقرأ صفّ.
--     ولم يظهر في المحرّر لأنّه `postgres`.
--
--  🔑 **الحكم:** الجدولُ يبقى مغلقاً، ويُفتح منه رقمٌ واحد — موضعُ الخانة في النموذج (`form_position`) — كما فُتح نصُّ الطالب من
--     `dx_codes` بـ`dx_notes` في `95`. ❌ ولم تُجعل `quiz_detail` كلُّها `security definer`: حجبُها عن غير صاحبها تصنعه سياساتُ
--     `attempts` و`answers`، ولو تخطّتها لقرأ الطالبُ إجاباتِ غيره بتمرير معرّفه.
--
--  📐 «منشأة»: `form_position`. «معدَّلة»: `quiz_detail` — استبدالُ موضعٍ واحد في نصّها الحيّ، والباقي بحرفه.
--  📏 وقِيس في ١٣ ديسمبر: لا دالّةَ أخرى بصلاحيّة القارئ تقرأ جدولاً مغلقاً.
-- ══════════════════════════════════════════════════════════════════════


-- ═══════════════════ منشأة — form_position ═══════════════════

create or replace function public.form_position(p_form bigint, p_bank bigint, p_slot text)
returns integer language sql stable security definer set search_path to 'public'
as $fn$
  select position from form_slots where form_id = p_form and bank_id = p_bank and slot_key = p_slot;
$fn$;

comment on function public.form_position(bigint, bigint, text) is
  '431 · موضعُ الخانة في النموذج، و null لما ليس نموذجاً — و form_slots تبقى مغلقة';

revoke all on function public.form_position(bigint, bigint, text) from public, anon;
grant execute on function public.form_position(bigint, bigint, text) to authenticated, service_role;


-- ═══════════════════ معدَّلة — quiz_detail ═══════════════════

do $$
declare
  v   text := pg_get_functiondef('public.quiz_detail(bigint,uuid)'::regprocedure);
  pat text := 'select fs\.position from form_slots fs.*?fs\.slot_key = qu\.variant_key';
  n   int;
begin
  if v ~ 'form_position' then raise notice 'quiz_detail صُحّحت من قبل'; return; end if;
  n := (select count(*) from regexp_matches(v, pat, 'g'));
  if n <> 1 then raise exception 'وُجد الموضعُ % مرّة لا مرّةً واحدة', n; end if;
  execute regexp_replace(v, pat, 'select form_position(p_quiz, qu.quiz_id, qu.variant_key)');
end $$;


-- ═══════════════════ الختم ═══════════════════

insert into public.sql_log (n, title, applied_at)
values ('431', '«تفاصيل الاختبار» تُفتح من جديد: موضعُ السؤال في النموذج من بابٍ ضيّق لا من الجدول المغلق', now())
on conflict (n) do update set applied_at = now();
