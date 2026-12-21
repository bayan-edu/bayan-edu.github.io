-- ══════════════════════════════════════════════════════════
-- 445 · روابطُ الاختبارات: اسمُ رابطٍ على المادّة — bayanclass.com/ielts · /step · /qudurat (٢١ ديسمبر ٢٠٢٦)
--
-- لماذا:
--   الخطوةُ ٣·٤ من `spec-exam-path.md`، بقول المالك «نعم، ابدأ»: رابطٌ يُنشر (رسالةٌ · إعلان) فيفتح التسجيلَ والاختبارُ مختار،
--   ومن له حسابٌ يصل به إلى باب الاختبار.
--
--   🔑 **والاسمُ من القاعدة لا من الشيفرة** — بحكم ق٩ («قائمةُ الاختبارات من القاعدة، علامةٌ على المادّة»):
--      رموزُ الموادّ لا تصلح عنواناً (`sk_ielts` · `STP1` · `sa_qudurat`) واسمُ القدرات عربيّ، وكتابةُ أرقام الموادّ في الواجهة
--      تُعيد القائمةَ إلى الشيفرة. ⇒ عمودٌ `slug` على المادّة تُرجعه `signup_subjects` (المفتوحةُ لـ`anon`: زائرُ الرابط بلا جلسة)،
--      **واختبارٌ جديدٌ يُعطى رابطَه من هنا بلا سطرٍ في الواجهة.**
--   📌 **والرابطُ للمادّة المعلَّمة وحدها** (`exam`): الواجهةُ لا تقرأ اسماً على غيرها، فاسمٌ يبقى على مادّةٍ نُزعت علامتُها لا يفتح شيئاً.
--   ⚠️ **ولا يزاحم عنواناً قائماً:** الواجهةُ تقرأ عناوينَ أقسامها أوّلاً (/subjects · /profile …) فلا يغلبها اسمٌ هنا —
--      وشكلُه محروس (حروفٌ لاتينيّةٌ صغيرة وأرقامٌ وشرطة، يبدأ بحرف) وفريد.
--
--   🔎 قِيس على الحيّة (٢١ ديسمبر): لا عمودَ في `subjects` يصلح اسماً، و`signup_subjects` تُرجع `id · name · exam` (444) والموضعُ مرّةً واحدة.
--   📌 ولا تُنسخ الدالّة: يُدرج في نصّها الحيّ بموضعٍ مقيس، وإن وجد الإدراجَ أخبر ومضى. والملفُّ يُعاد تشغيله بلا أثر.
-- ══════════════════════════════════════════════════════════


-- ═══════════ ① العمود وحارساه ═══════════

alter table public.subjects add column if not exists slug text;
comment on column public.subjects.slug is
  '🆕 445 · اسمُ رابط الاختبار (bayanclass.com/<slug>) — يُقرأ للمادّة المعلَّمة (exam) وحدها';

alter table public.subjects drop constraint if exists subjects_slug_form;
alter table public.subjects add constraint subjects_slug_form check (slug ~ '^[a-z][a-z0-9-]{1,30}$');

create unique index if not exists subjects_slug_key on public.subjects (slug) where slug is not null;


-- ═══════════ ② الأسماءُ الثلاثة — بالرقم والرمز والعلامة معاً، وما كُتب لا يُكتب فوقه ═══════════

update public.subjects s set slug = v.slug
  from (values (8::bigint, 'sk_ielts', 'ielts'), (56, 'STP1', 'step'), (47, 'sa_qudurat', 'qudurat')) v(id, code, slug)
 where s.id = v.id and s.code = v.code and s.exam and s.slug is null;


-- ═══════════ ③ `signup_subjects` تُرجعه — إدراجٌ في النصّ الحيّ ═══════════

do $$
declare v text; n int;
  c1  text := E'''exam'', s.exam)';
  c1n text := E'''exam'', s.exam, ''slug'', s.slug)';
  m1  text := '-- 🆕 444 · قائمةُ «الاختبار» في التسجيل (ق٩)';
  m1n text := '-- 🆕 444 · قائمةُ «الاختبار» في التسجيل (ق٩) · 🆕 445 · واسمُ رابطه';
begin
  v := pg_get_functiondef('public.signup_subjects()'::regprocedure);
  if position(E'''slug'', s.slug' in v) > 0 then
    raise notice 'signup_subjects تُرجع اسمَ الرابط من قبل'; return;
  end if;
  n := (length(v) - length(replace(v, c1, ''))) / length(c1);
  if n <> 1 then raise exception 'signup_subjects: موضعُ العلامة وُجد % مرّة لا ١ — لم يُغيَّر شيء', n; end if;
  n := (length(v) - length(replace(v, m1, ''))) / length(m1);
  if n <> 1 then raise exception 'signup_subjects: تعليقُ 444 وُجد % مرّة لا ١ — لم يُغيَّر شيء', n; end if;
  execute replace(replace(v, c1, c1n), m1, m1n);
end $$;


insert into public.sql_log (n, title, applied_at)
values ('445', 'روابطُ الاختبارات: اسمُ رابطٍ على المادّة — bayanclass.com/ielts · /step · /qudurat', now())
on conflict (n) do update set applied_at = now();
