-- ══════════════════════════════════════════════════════════
-- 444 · «اختباراتي»: علامةُ الاختبار وقائمةُ المتعلّم، و«أستعد لاختبار» منهجاً، وSTEP والقدرات لمن اختارهما (٢١ ديسمبر ٢٠٢٦)
--
-- لماذا:
--   الخطوةُ ٣·١ من `spec-exam-path.md`، بقول المالك «نعم، اكتبه». وقراراتُه فيها:
--     ق٨ «STEP والقدرات: بابان لمحتوًى واحد» — الصفُّ السعوديُّ كما اليوم، و«اختباراتي» لأيّ متعلّم.
--     ق٩ «قائمةُ الاختبارات من القاعدة (علامةٌ على المادّة)، لا من الشيفرة».
--     ق١١ التسجيلُ ببطاقتين: «أدرس منهجاً مدرسياً» · «أستعد لاختبار» — **ويُلغى «جامعي» و«أخرى» الآن**.
--
--   🔎 قِيس على الحيّة قبل أيّ سطر (٢١ ديسمبر):
--     • **الظهورُ والوصولُ من دالّةٍ واحدة: `courses_of`**، ويقرؤها تسع (`list_subjects` · `list_lessons` · `lesson_member` ·
--       `lesson_progress` · `required_quizzes` · `my_course_in` · `library_state` · `library_shelf_build` · `my_courses`).
--       ⇒ شرطٌ واحدٌ فيها يفتح الدروسَ واختباراتِها والتقدّمَ معاً، فلا تنفتح شاشةٌ وتبقى أخرى مغلقة.
--     • **STEP** (`56` · `open`) مقرَّرُها `565` بمدى صفوف ١٠–١٢ ⇒ يحجبها شرطُ مدى الصفوف عن غير الثانويّ السعوديّ.
--       **والقدرات** (`47` · `profile` على المنهج `4`) يحجبها شرطُ المنهج، ومقرَّراها بشعبتين.
--     • **والموادُّ لا تُقرأ قبل الجلسة** (`p_subjects_read`) ⇒ قائمةُ التسجيل من `signup_subjects` المفتوحةِ لـ`anon`، وتحمل العلامة.
--     • **و«جامعي» (`5`) و«أخرى» (`6`) بلا طالبٍ ولا صفٍّ ولا مادّةٍ ولا شيءٍ يشير إليهما** — ولا دالّةَ تذكرهما ولا الواجهة.
--
--   🔑 **مادّةٌ في «اختباراتي» تتخطّى شرطَين اثنين وحدهما: المنهجَ ومدى الصفوف.** والشعبةُ باقية (القدراتُ تُسأل شعبتَها، ق١٠)،
--      والمسارُ والطبقةُ والمستوى والاختياريُّ كما هي. **وبشرط العلامة نفسها** (`s.exam`): مادّةٌ تُنزع علامتُها يُغلق بابُها الثاني.
--   🔑 **و«أستعد لاختبار» منهجٌ بلا صفوف** — لأنّ المنصّة لا تُدخل أحداً بلا منهج (`boot` في `auth.js` تعيده إلى شاشة الصفّ)،
--      و`set_my_grade` تقبل منهجاً بلا صفوف كما قبلت «جامعي» (قِيس). والواجهةُ تفرز: ما له صفوفٌ مدرسيّ، وما سواه فئةُ الاختبار.
--   🔑 **مفتاحان في `list_subjects` لا مجموعة:** كانت الخطّةُ مجموعةً أولى `0_exams`، **فقِيس أنّ `group_key` يحكم في الواجهة
--      أيَّ الدروس تُعدّ وتُعرض** (`1_grade` · `student.js` · `profile.js`) — فنقلُ القدرات منه يغيّر عدَّ دروسها. ⇒ `exam` و`my_exam`،
--      والرئيسةُ (`b335`) ترفعها بهما.
--   🔒 **القائمةُ تُكتب من `set_my_exams` وحدها:** الجدولُ يُقرأ ولا يُكتب مباشرةً، والدالّةُ تقبل الطالبَ وحده والموادَّ المعلَّمة وحدها.
--
--   ⚠️ **وترتيبُ النشر:** بعد هذا الملفّ وقبل `b334` تعرض شاشةُ التسجيل الحاليّة «أستعد لاختبار» منهجاً في القائمة بلا حقل «الاختبار»
--      (فمن اختاره رأى موادَّ المهارات ولم تُحفظ له قائمة). ⇒ يُطبَّق قُبيل نشر `b334`، لا قبله بأيّام.
--   ⛔ **وفيه حذف:** صفّا «جامعي» و«أخرى» من `scales` — بإذنٍ صريحٍ ساعةَ التطبيق (ق١١). ويُحرس: يُرفض إن صار لهما ما يشير إليهما
--      (خمسةُ جداولَ تشير إلى المناهج بـ`on delete cascade` — فالحذفُ بلا حارسٍ يمحو ما تحته بصمت).
--
--   📌 **ولا تُنسخ دالّةٌ في الملفّ:** يُدرج في نصوصها الحيّة بمواضعَ مقيسة (كلٌّ مرّةً واحدة)، وإن وجد العلامةَ أخبر ومضى.
-- ══════════════════════════════════════════════════════════


-- ═══════════ ① العلامة (ق٩) ═══════════

alter table public.subjects add column if not exists exam boolean not null default false;
comment on column public.subjects.exam is
  '444 · مادّةُ اختبارٍ يستعدّ له المتعلّم (spec-exam-path.md ق٩): تبني قائمةَ «الاختبار» في التسجيل، ومن وضعها في «اختباراتي» رآها أيّاً كان منهجُه';

do $$
begin
  if (select count(*) from public.subjects
       where (id, code) in ((8, 'sk_ielts'), (47, 'sa_qudurat'), (56, 'STP1'))) <> 3 then
    raise exception 'IELTS أو القدرات أو STEP ليست بمعرّفها ورمزها المقيسين — لم يُغيَّر شيء';
  end if;
  update public.subjects set exam = true where id in (8, 47, 56) and not exam;
end $$;


-- ═══════════ ② «اختباراتي» ═══════════

create table if not exists public.student_exams (
  user_id    uuid        not null references public.profiles(id) on delete cascade,
  subject_id bigint      not null references public.subjects(id) on delete cascade,
  added_at   timestamptz not null default now(),
  primary key (user_id, subject_id)
);
comment on table public.student_exams is
  '444 · «اختباراتي»: الموادُّ التي يستعدّ المتعلّم لاختبارها (spec-exam-path.md ق٨). تُكتب من set_my_exams وحدها';

alter table public.student_exams enable row level security;
revoke all on public.student_exams from public, anon, authenticated;
grant select on public.student_exams to authenticated;
drop policy if exists p_sexams_read on public.student_exams;
create policy p_sexams_read on public.student_exams
  for select using (user_id = auth.uid() or teaches(user_id));   -- كـ student_streams: الطالبُ نفسُه ومن يدرّسه


create or replace function public.set_my_exams(p_subjects bigint[])
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
-- 🆕 444 · تستبدل قائمةَ «اختباراتي» كلَّها بما أُرسل — من التسجيل (تُختم عند أوّل دخول) ومن الملفّ.
--    🔒 للطالب وحده، وللموادّ المعلَّمة النشطة وحدها؛ ومصفوفةٌ فارغةٌ تُفرغ القائمة.
declare v jsonb;
begin
  if auth.uid() is null then
    return jsonb_build_object('ok', false, 'error', 'يلزم تسجيل الدخول');
  end if;
  if not exists (select 1 from profiles where id = auth.uid() and role = 'student') then
    return jsonb_build_object('ok', false, 'error', 'قائمة الاختبارات للطلاب');
  end if;

  p_subjects := coalesce(p_subjects, '{}');
  if exists (select 1 from unnest(p_subjects) x
              where not exists (select 1 from subjects s where s.id = x and s.active and s.exam)) then
    return jsonb_build_object('ok', false, 'error', 'هذه المادة ليست من الاختبارات المتاحة');
  end if;

  delete from student_exams where user_id = auth.uid() and subject_id <> all (p_subjects);
  insert into student_exams (user_id, subject_id)
  select distinct auth.uid(), x from unnest(p_subjects) x
  on conflict do nothing;

  select coalesce(jsonb_agg(jsonb_build_object('id', s.id, 'name', s.name) order by s.sort_order, s.name), '[]'::jsonb)
    into v
    from student_exams e join subjects s on s.id = e.subject_id
   where e.user_id = auth.uid();
  return jsonb_build_object('ok', true, 'exams', v);
end $$;

revoke execute on function public.set_my_exams(bigint[]) from public, anon;
grant  execute on function public.set_my_exams(bigint[]) to authenticated;


-- ═══════════ ③ المناهج (ق١١) ═══════════

insert into public.scales (code, name, kind, sort_order)
values ('exam', 'أستعد لاختبار', 'academic', 3)
on conflict (code) do nothing;

do $$
begin
  -- ⛔ حذفٌ بإذن المالك (ق١١) — ويُرفض إن صار لهما ما يشير إليهما: خمسةٌ من الثمانية تحذف ما تحتها معهما (cascade)
  if exists (select 1 from public.profiles       where scale_id in (5, 6))
  or exists (select 1 from public.levels         where scale_id in (5, 6))
  or exists (select 1 from public.subjects       where scale_id in (5, 6))
  or exists (select 1 from public.classes        where scale_id in (5, 6))
  or exists (select 1 from public.objectives     where scale_id in (5, 6))
  or exists (select 1 from public.paths          where scale_id in (5, 6))
  or exists (select 1 from public.scale_tiers    where scale_id in (5, 6))
  or exists (select 1 from public.student_levels where scale_id in (5, 6)) then
    raise exception 'صار لمنهجَي «جامعي» و«أخرى» ما يشير إليهما — لم يُحذفا ولم يُغيَّر شيء';
  end if;
  delete from public.scales where (id, code) in ((5, 'univ'), (6, 'other'));
end $$;


-- ═══════════ ④ الدوالّ — إدراجٌ في النصّ الحيّ ═══════════

do $$
declare
  v text; n int;
  -- courses_of · الموضعان
  a1  text := E'       or s.scale_id = (select scale_id from profiles where id = p_user))\n';
  a1n text := E'       or s.scale_id = (select scale_id from profiles where id = p_user)\n'
              || E'       -- 🆕 444 · مادّةُ اختبارٍ في «اختباراتي» لا يُشترط فيها المنهج (ق٨: بابان لمحتوًى واحد)\n'
              || E'       or (s.exam and exists (select 1 from student_exams e where e.user_id = p_user and e.subject_id = s.id)))\n';
  a2  text := E'    and (c.min_rank is null or (\n';
  a2n text := E'    and (c.min_rank is null\n'
              || E'         -- 🆕 444 · ولا مدى الصفوف: STEP للثانويّ السعوديّ بصفّه، ولغيره بقائمته · والشعبةُ وما بعدها كما هي\n'
              || E'         or (s.exam and exists (select 1 from student_exams e where e.user_id = p_user and e.subject_id = c.subject_id))\n'
              || E'         or (\n';
  -- list_subjects · الموضعان
  b1  text := E'        or exists (select 1 from mc m where m.subject_id = s.id)\n';
  b1n text := E'        -- 🆕 444 · مادّةٌ في «اختباراتي» تظهر أيّاً كان منهجُه — والقدراتُ قبل شعبتها لتُسأل (ق١٠)\n'
              || E'        or (s.exam and exists (select 1 from student_exams e where e.user_id = auth.uid() and e.subject_id = s.id))\n'
              || b1;
  b2  text := E'      ''needs_stream'', ns.needs_stream,\n';
  b2n text := b2 ||
              E'      -- 🆕 444 · أهي مادّةُ اختبار؟ وأهي في «اختباراتي»؟ — مفتاحان لا مجموعة: `group_key` يحكم في الواجهة أيَّ الدروس تُعدّ\n'
              || E'      --    (`1_grade` · student.js)، فلا تُنقل منه مادّةٌ لأنّها اختبار. والرئيسةُ ترفعها بهما (b335)\n'
              || E'      ''exam'', s.exam,\n'
              || E'      ''my_exam'', s.exam and exists (select 1 from student_exams e where e.user_id = auth.uid() and e.subject_id = s.id),\n';
  -- signup_subjects · الموضع
  c1  text := E'jsonb_build_object(''id'', s.id, ''name'', s.name)';
  c1n text := E'jsonb_build_object(''id'', s.id, ''name'', s.name, ''exam'', s.exam)   -- 🆕 444 · قائمةُ «الاختبار» في التسجيل (ق٩)';
begin
  -- courses_of
  v := pg_get_functiondef('public.courses_of(uuid,bigint)'::regprocedure);
  if position('-- 🆕 444 ·' in v) > 0 then
    raise notice 'courses_of تعرف «اختباراتي» من قبل';
  else
    n := (length(v) - length(replace(v, a1, ''))) / length(a1);
    if n <> 1 then raise exception 'courses_of: موضعُ المنهج وُجد % مرّة لا ١ — لم يُغيَّر شيء', n; end if;
    n := (length(v) - length(replace(v, a2, ''))) / length(a2);
    if n <> 1 then raise exception 'courses_of: موضعُ مدى الصفوف وُجد % مرّة لا ١ — لم يُغيَّر شيء', n; end if;
    execute replace(replace(v, a1, a1n), a2, a2n);
  end if;

  -- list_subjects
  v := pg_get_functiondef('public.list_subjects()'::regprocedure);
  if position('-- 🆕 444 ·' in v) > 0 then
    raise notice 'list_subjects تعرف «اختباراتي» من قبل';
  else
    n := (length(v) - length(replace(v, b1, ''))) / length(b1);
    if n <> 1 then raise exception 'list_subjects: موضعُ الظهور وُجد % مرّة لا ١ — لم يُغيَّر شيء', n; end if;
    n := (length(v) - length(replace(v, b2, ''))) / length(b2);
    if n <> 1 then raise exception 'list_subjects: موضعُ المفتاحين وُجد % مرّة لا ١ — لم يُغيَّر شيء', n; end if;
    execute replace(replace(v, b1, b1n), b2, b2n);
  end if;

  -- signup_subjects
  v := pg_get_functiondef('public.signup_subjects()'::regprocedure);
  if position('-- 🆕 444 ·' in v) > 0 then
    raise notice 'signup_subjects تحمل العلامة من قبل';
  else
    n := (length(v) - length(replace(v, c1, ''))) / length(c1);
    if n <> 1 then raise exception 'signup_subjects: موضعُ العلامة وُجد % مرّة لا ١ — لم يُغيَّر شيء', n; end if;
    execute replace(v, c1, c1n);
  end if;
end $$;


insert into public.sql_log (n, title, applied_at)
values ('444', '«اختباراتي»: علامةُ الاختبار وقائمةُ المتعلّم، و«أستعد لاختبار» منهجاً، وSTEP والقدرات لمن اختارهما', now())
on conflict (n) do update set applied_at = now();
