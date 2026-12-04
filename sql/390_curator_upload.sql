-- ══════════════════════════════════════════════════════════════════════
--  ٣٩٠ · المشرفُ يرفع ولا يمحو — حارسُ الرفع يُفتح للتنسيق، والتعديلُ والحذفُ في المخزن القديم للمدير
-- ══════════════════════════════════════════════════════════════════════
--
--  طلبُ المالك (٤ ديسمبر ٢٠٢٦): «هل يمكن منح صلاحية رفع ملفات الصوت والوسائط للمشرفين في بيان» — ثمّ لمّا عُرض عليه
--  أنّ الحارس يحرس المحوَ أيضاً في مخزنٍ قديم: «نعم، امضِ على «يرفع ولا يحذف»».
--  والمشرفُ مَن له صفٌّ في `curators` — بابُ «التنسيق» في لوحة الإدارة.
--
--  📏 قِيس على الحيّة قبل الكتابة (٤ ديسمبر):
--     · `can_upload_media()` جسمُها `select is_admin();` — بهويّة المستدعي، ومنحُها لـ`authenticated` لا `anon` (169).
--     · مشرفان غيرُ مديرَين، كلاهما معلّم. وزرُّ الرفع (`attachUpload` · js/upload.js) لا يسأل عن الدور: يظهر لهما
--       ثمّ يردّهما `r2-sign` بـ«الرفعُ للمؤلّفين المأذونين وحدهم». ⇒ يعمل بعد الفتح **بلا رفع واجهةٍ ولا نشر دالّة.**
--     · ولا دالّةَ في القاعدة تناديها ولا سياسةَ خارج `storage.objects`: يناديها `r2-sign` وستُّ سياساتٍ هناك.
--
--  🔑 لماذا تعودُ أربعٌ من السياسات الستّ إلى `is_admin()`:
--     الحارسُ حارسُ بيتين. في R2 (وإليه كلُّ رفعٍ من الواجهة منذ b161) لا يُعطي إلا الإضافة: `If-None-Match: *` يمنع
--     الطمس، ولا توقيعَ لحذف. أمّا مخزنا Supabase القديمان (`audio` · `img`) فله فيهما ثلاثُ سياساتٍ لكلّ مخزن: إضافةٌ
--     وتعديلٌ وحذف — وفي `audio` خمسةُ ملفّات. ففتحُ الحارس وحده كان يمنح المشرفَ محوَ ما رفعه غيرُه واستبدالَه،
--     ولم يُطلب ذلك.
--     ⇒ الإضافةُ (`audio_write` · `img_write`) تبقى على الحارس، والتعديلُ والحذفُ (`*_update` · `*_delete`) إلى
--       `is_admin()` — وهو ما كانت تعنيه قبلُ حرفاً، فلا يتغيّر للمدير شيء.
--       وبـ`alter policy` لا `drop`: الاسمُ والأمرُ والأدوارُ باقية، ولا لحظةَ بلا سياسة.
--
--  🔑 ولماذا تصير `security definer`:
--     الجسمُ يقرأ الآن `curators`. وبهويّة المستدعي يتّكئ على منح الجدول وسياسته (`p_curators_read`)، فلو تغيّر أحدُهما
--     يوماً سقط الحارسُ صامتاً — وهو عطلُ 169 بعينه. والدالّةُ لا تقرأ إلا صفَّ المستدعي (`auth.uid()`) ولا تردّ غيرَ
--     نعم أو لا عن نفسه، كأختها `can_curate`.
--
--  📌 وما لا يمسّه:
--     · توليدُ الصوت واعتمادُه وصوتُ البطاقة — حارسُها `can_generate_voice()` (378)، للمدير وحده.
--     · ربطُ الملفّ بالمحتوى — بحرّاس الحفظ (`can_curate(المادّة)` …). والحارسُ لا يسأل عن المادّة: فما يرفعه مشرفٌ
--       لا يبلغ طالباً حتى يُربط في مادّةٍ يملكها.
--     · الحدودُ: ١٠ م.ب للصوت و٢ للصورة (`r2-sign` · js/media.js) · ولا سقفَ لعدد الملفّات، والكلفةُ تخزينُ R2 وحده —
--       لا خدمةٌ مدفوعةٌ لكلّ نداءٍ كما في الصوت المولَّد.
--
--  ⚙️ قابلٌ لإعادة التشغيل: `create or replace` و`alter policy` يكتبان الحالَ نفسَه في كلّ مرّة.
-- ══════════════════════════════════════════════════════════════════════


-- ── معدَّلة لا منشأة: can_upload_media (أصلُها قبل 154 · منحُها 169) ──
--  قُرئت الحيّةُ قبلها (٤ ديسمبر): `select is_admin();` وتحته «يوم يُفتح التأليف: select is_admin() or is_teacher();».
--  والفتحُ اليومَ للتنسيق لا للمعلّمين كافّة.

create or replace function public.can_upload_media()
 returns boolean
 language sql
 stable security definer
 set search_path to 'public'
as $function$
  select is_admin()
      or exists (select 1 from curators where user_id = auth.uid());
  -- 390: المشرفُ (أيُّ صفٍّ له في curators) يرفع. ويوم يُفتح للمؤلّفين كافّة: `or is_teacher()` —
  --      والمحوُ في المخزن القديم لا يتّسع معه: سياساتُ التعديل والحذف تسأل `is_admin()` لا هذه.
$function$;

revoke all on function public.can_upload_media() from public, anon;
grant execute on function public.can_upload_media() to authenticated, service_role;


-- ── معدَّلة لا منشأة: أربعُ سياساتٍ على storage.objects (`audio_*` قبل 154 · `img_*` من 160) ──
--  قُرئت الحيّةُ قبلها: `(bucket_id = '…') AND can_upload_media()` في using وwith check · لـ`authenticated` · متساهلة.
--  والإضافةُ (`audio_write` · `img_write`) لا تُمسّ.

alter policy audio_update on storage.objects
  using      (bucket_id = 'audio' and public.is_admin())
  with check (bucket_id = 'audio' and public.is_admin());

alter policy audio_delete on storage.objects
  using      (bucket_id = 'audio' and public.is_admin());

alter policy img_update on storage.objects
  using      (bucket_id = 'img' and public.is_admin())
  with check (bucket_id = 'img' and public.is_admin());

alter policy img_delete on storage.objects
  using      (bucket_id = 'img' and public.is_admin());


insert into public.sql_log (n, title, applied_at)
values ('390', 'المشرفُ يرفع ولا يمحو — حارسُ الرفع للتنسيق، والتعديلُ والحذفُ في المخزن القديم للمدير', now())
on conflict (n) do update set applied_at = now();


-- ── للقياس بعد التطبيق — استعلامٌ واحد (AGENTS §٢) ──
select json_build_object(
  'الحارس_يقرأ_التنسيق', pg_get_functiondef('public.can_upload_media()'::regprocedure) like '%curators%',
  'تعريف_المالك',        (select prosecdef from pg_proc where oid = 'public.can_upload_media()'::regprocedure),
  'المسجَّل',            has_function_privilege('authenticated', 'public.can_upload_media()', 'execute'),
  'الزائر_يجب_false',    has_function_privilege('anon',          'public.can_upload_media()', 'execute'),
  'السياسات',            (select json_object_agg(policyname, coalesce(qual, with_check) order by policyname)
                            from pg_policies
                           where schemaname = 'storage' and tablename = 'objects'
                             and policyname ~ '^(audio|img)_(write|update|delete)$')
) as "390";
