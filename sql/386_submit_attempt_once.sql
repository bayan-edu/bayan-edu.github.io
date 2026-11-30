-- ══════════════════════════════════════════════════════════════════════
--  ٣٨٦ · submit_attempt_once — التسليمُ بمفتاح: المكرَّرُ يُردّ عليه بنتيجة الأوّل ولا يُسجَّل مرّتين
-- ══════════════════════════════════════════════════════════════════════
--
--  الخطوةُ الثانية من «تسليمٌ لا يضيع» (تصميمٌ أقرّه المالك · ٢٩ نوفمبر ٢٠٢٦ — وهو في STATE · والأولى `385`).
--
--  🔴 **ما تعالجه:** إعادةُ الإرسال عند العطل لا تؤمَن اليوم — `submit_attempt` تُدرج محاولةً في كلّ نداء، فتسليمٌ
--     وصل وضاع ردُّه ثمّ أُعيد يُسجَّل مرّتين. والمرّتان تُقفزان الطالبَ صيغتين من أسئلته (بذرةُ `get_quiz` فيها
--     عددُ محاولاته)، وتُدخلان في تحليل المعلّم محاولةً لم تقع.
--
--  🔑 **فالتغييرُ إضافةٌ خالصة:** المتصفّحُ يولّد مفتاحاً عند بدء الاختبار ويرسله مع التسليم إلى `submit_attempt_once`.
--     أوّلُ نداءٍ بالمفتاح يسلّم كما كان ويحفظ رقمَ المحاولة عنده. وكلُّ نداءٍ بعده بالمفتاح نفسِه يردّ نتيجةَ تلك
--     المحاولة (`attempt_review` · `385`) ومعها `duplicate: true` — **ولا يُكتب شيء.**
--     📌 ولا تُمسّ `submit_attempt` ولا جدولُ `attempts`: الواجهةُ القديمة المخزَّنة عند الطلاب تناديها كما كانت،
--        و`placement_submit` كذلك. وسابقةُ الغلاف في المنصّة `placement_submit` نفسُها.
--
--  🔑 **وقراراتٌ لا تُقرأ من الشيفرة:**
--     ① **جدولٌ للمفاتيح لا عمودٌ في `attempts`:** العمودُ يقتضي وسيطاً جديداً في `submit_attempt` — أي حذفَ توقيعها
--        وإنشاءَ غيره، والواجهةُ القديمة تنادي القديم.
--     ② **المفتاحُ لصاحبه:** المفتاحُ الأساسيّ (المستخدم · المفتاح)، فقيمةٌ واحدةٌ عند مستخدمَين مفتاحان.
--     ③ **والمفتاحُ لاختباره:** مفتاحٌ سبق لاختبارٍ ثمّ جاء مع غيره يُرفض — ردُّ نتيجة اختبارٍ آخر كذبٌ على الشاشة.
--     ④ **والمكرَّرُ يُردّ بنتيجة الأوّل ولو اختلفت إجاباتُه:** المفتاحُ هو المحاولة، لا ما أُرسل معه ثانيةً.
--     ⑤ **تسليمٌ رُفض لا يحرق مفتاحَه:** الرفضُ ينقض إدراجَ المفتاح معه، فيُعاد به.
--     ⑥ **والتزامن:** نداءان بالمفتاح نفسِه في لحظة — الثاني ينتظر الأوّلَ عند `on conflict`، ثمّ يردّ نتيجتَه إن ثبت،
--        أو يسلّم هو إن نُقض. يُجرَّب بعد التطبيق باتصالين (قبله الجدولُ غيرُ مرئيٍّ للاتصال الثاني).
--     ⑦ **ولا تنظيفَ للمفاتيح الآن:** ~١٣٠ بايتاً للمحاولة بفهرسيها (والمحاولةُ نفسُها ~٤ ك.ب). وحذفُ القديم منها
--        قرارٌ يُعرض يومَ يكبر الجدول.
--
--  📌 **والمنح:** الجدولُ بلا منحٍ ولا سياسة (لا يبلغه إلا الدالّة)، والدالّةُ لـ`authenticated` و`service_role`.
-- ══════════════════════════════════════════════════════════════════════


-- ── حارسُ الرقم، وحارسُ السابق ────────────────────────────────────────

do $$
begin
  if exists (select 1 from public.sql_log where n = '386' and title not like 'submit_attempt_once %') then
    raise exception 'الرقم 386 أخذه ملفٌّ آخر — يُعاد ترقيمُ هذا الملفّ قبل تطبيقه';
  end if;
  if to_regprocedure('public.attempt_review(bigint)') is null then
    raise exception 'يلزم 385 أوّلاً: attempt_review غيرُ موجودة';
  end if;
end $$;


-- ── منشأة: attempt_keys ───────────────────────────────────────────────

create table if not exists public.attempt_keys (
  user_id    uuid   not null references public.profiles(id) on delete cascade,
  client_key uuid   not null,
  attempt_id bigint references public.attempts(id) on delete cascade,   -- يُملأ في معاملة التسليم نفسِها
  created_at timestamptz not null default now(),
  primary key (user_id, client_key)
);
-- حذفُ محاولةٍ يحذف مفتاحَها (cascade) — وبلا فهرسٍ يمسح الجدولَ كلَّه لكلّ محاولةٍ تُحذف
create index if not exists attempt_keys_attempt on public.attempt_keys (attempt_id);

-- الجدولُ الجديد في Supabase يولد بمنحٍ كاملٍ لـanon وauthenticated ⇒ يُسحب (كما في 224)
revoke all on public.attempt_keys from anon, authenticated;
alter table public.attempt_keys enable row level security;   -- بلا سياسة ⇒ لا يبلغه إلا الدالّة


-- ── منشأة: submit_attempt_once ────────────────────────────────────────

create or replace function public.submit_attempt_once(p_key uuid, p_quiz bigint, p_answers jsonb, p_duration integer, p_auto boolean default false)
 returns jsonb
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare
  v_uid     uuid := auth.uid();
  v_new     int;
  v_attempt bigint;
  v_quiz    bigint;
  v_res     jsonb;
begin
  if v_uid is null then raise exception 'يجب تسجيل الدخول'; end if;
  if p_key is null then raise exception 'التسليم بلا مفتاح'; end if;

  -- ⑥ نداءٌ ثانٍ بالمفتاح نفسِه ينتظر هنا حتى يثبت الأوّلُ أو يُنقض
  insert into attempt_keys (user_id, client_key) values (v_uid, p_key)
  on conflict (user_id, client_key) do nothing;
  get diagnostics v_new = row_count;

  if v_new = 0 then
    select k.attempt_id, a.quiz_id into v_attempt, v_quiz
      from attempt_keys k left join attempts a on a.id = k.attempt_id
     where k.user_id = v_uid and k.client_key = p_key;
    if v_attempt is null then
      raise exception 'مفتاح التسليم بلا محاولة';            -- لا يقع: المفتاحُ ومحاولتُه يُكتبان في معاملةٍ واحدة
    end if;
    if v_quiz is distinct from p_quiz then
      raise exception 'مفتاح التسليم مستعمل لاختبار آخر';   -- ③
    end if;
    return attempt_review(v_attempt) || jsonb_build_object('duplicate', true);   -- ④
  end if;

  -- ⑤ إن رفضت submit_attempt نُقض إدراجُ المفتاح معها
  v_res := submit_attempt(p_quiz, p_answers, p_duration, p_auto);
  update attempt_keys set attempt_id = (v_res ->> 'attempt_id')::bigint
   where user_id = v_uid and client_key = p_key;
  return v_res;
end
$function$;

revoke all on function public.submit_attempt_once(uuid, bigint, jsonb, integer, boolean) from public, anon;
grant execute on function public.submit_attempt_once(uuid, bigint, jsonb, integer, boolean) to authenticated, service_role;


-- ── حارسُ الختام: المنحُ كما قُصد، وإلّا فلا يُكتب شيء ─────────────────

do $$
begin
  if not (select c.relrowsecurity from pg_class c where c.oid = 'public.attempt_keys'::regclass) then
    raise exception 'attempt_keys : RLS غيرُ مفعَّلة';
  end if;
  if has_table_privilege('authenticated', 'public.attempt_keys', 'select, insert, update, delete')
     or has_table_privilege('anon', 'public.attempt_keys', 'select, insert, update, delete') then
    raise exception 'attempt_keys : ممنوحٌ للمتصفّح وهو داخليّ';
  end if;
  if not has_function_privilege('authenticated', 'public.submit_attempt_once(uuid,bigint,jsonb,integer,boolean)', 'execute')
     or has_function_privilege('anon', 'public.submit_attempt_once(uuid,bigint,jsonb,integer,boolean)', 'execute') then
    raise exception 'submit_attempt_once : المنحُ ليس كما قُصد (authenticated نعم · anon لا)';
  end if;
end $$;


insert into public.sql_log (n, title, applied_at)
values ('386', 'submit_attempt_once — التسليمُ بمفتاح: المكرَّرُ يُردّ عليه بنتيجة الأوّل ولا يُسجَّل مرّتين', now())
on conflict (n) do update set applied_at = now();
