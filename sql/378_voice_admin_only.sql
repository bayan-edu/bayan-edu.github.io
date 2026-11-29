-- ══════════════════════════════════════════════════════════════════════
--  ٣٧٨ · الصوتُ المولَّد للإدارة وحدها الآن — قيدٌ واحدٌ في حرّاسه الثلاثة
-- ══════════════════════════════════════════════════════════════════════
--
--  طلبُ المالك (٢٩ نوفمبر ٢٠٢٦): «هل يمكنك تحديد صلاحية توليد الصوت حالياً بالمدير فقط؟» — بعد أن تبيّن له أنّ المنسّق
--  والمعلّمَ المحقَّق صاحبَ المادّة يولّدان الصوت بحساب Google الذي تدفع عنه المنصّة (`tts` · `GOOGLE_SA_JSON`)، ولا سقفَ
--  لكلّ مستخدمٍ غيرُ حصّة الدقيقة عند Google.
--
--  🔑 **والقيدُ في القاعدة لا في الدالّة الطرفيّة** (AGENTS §٠: «الصلاحيةُ صلاحيةُ القاعدة، لا مسطرةٌ تُكتب في الدالّة»):
--     `tts` تسأل أحدَ الحرّاس الثلاثة بهويّة المستدعي قبل الأسرار وقبل أيّ كلفة — `voice_problem` للنصوص ·
--     `card_voice_problem` للبطاقات · `dialogue_problem` للحوار. فسطرٌ واحدٌ في رأس كلٍّ منها يردّ غيرَ المدير قبل Google،
--     **بلا نشر دالّةٍ ولا رفع واجهة.**
--
--  ⚠️ **والقيدُ أوسعُ من التوليد بثلاثة، وهو معلومٌ لا غفلة:** الحرّاسُ الثلاثة تحرس كذلك ما بعد التوليد وما قبله —
--        · `approve_voice`                          اعتمادُ صوت الجملة وسحبُه
--        · `set_card_voices`                        كتابةُ صوت البطاقة (وهو اعتمادُها)
--        · `dialogue_draft` · `save_dialogue_draft` مسوّدةُ الحوار في المختبر
--     (و`save_voice` و`save_track_lines` لا تُبلغان إلا من `tts` نفسِها.)
--     فغيرُ المدير لا يعتمد صوتاً ولا يفتح مسوّدةَ حوارٍ ما دام القيد. **وقِيس قبل الكتابة (٢٩ نوفمبر):** مقاطعُ `voice_clips`
--     كلُّها (٣٢٢) من تأليف المدير، ومسوّدتا `audio_drafts` له، ولا منسّقَ ولا معلّمَ ولّد شيئاً قطّ — **فلا يُقطع اليومَ
--     عملٌ قائم.** والفصلُ الدقيق (توليدٌ للمدير واعتمادٌ للمؤلّف) يقتضي سؤالاً رابعاً في `tts` ونشرَها، وهو قرارٌ يُعرض
--     يوم يُحتاج.
--
--  🔓 **وفتحُه سطرٌ واحد:** جسمُ `can_generate_voice()` أدناه — كما في `can_upload_media()`. والحرّاسُ الثلاثة لا تُمسّ
--     عند الفتح: تسأل الدالّةَ نفسَها.
--
--  📌 ولا يمسّ ما يسمعه الطالب: الملفّاتُ المعتمدة ثابتةٌ في R2، وقراءتُها لا تمرّ بهذه الحرّاس.
-- ══════════════════════════════════════════════════════════════════════


-- ── منشأة ─────────────────────────────────────────────────────────────

create or replace function public.can_generate_voice()
 returns boolean
 language sql
 stable
 set search_path to 'public'
as $function$
  select is_admin();
  -- يوم يُفتح لمن يؤلّف: يصير الجسمُ `select true` — فالحرّاسُ بعده تسأل `can_author` و`can_curate` كما كانت قبل 378.
$function$;

revoke all on function public.can_generate_voice() from public, anon;
grant execute on function public.can_generate_voice() to authenticated, service_role;


-- ── معدَّلة لا منشأة: voice_problem (189 · 190) · card_voice_problem (195) · dialogue_problem (199) ──
--
--  تُقرأ الحيّةُ ويُزاد فيها سطرٌ واحدٌ بعد سطر الدخول، ولا تُنسَخ متونُها هنا: فالنسخُ يجمّد بقيّتها على ما كانت يومَه.
--  وسطرُ الدخول مرّةٌ واحدةٌ في كلٍّ منها (قِيس على القاعدة الحيّة · ٢٩ نوفمبر) — وعددٌ مخالفٌ يرفع استثناءً فلا يُكتب شيء.
--  و`coalesce` لا `not (…)` وحده: «not null» لا يدخل `if` فيمرّ (عطلُ 189 الذي كشفته جافّتُه).

do $$
declare
  f      text;
  v      text;
  n      int;
  anchor constant text := $a$if auth.uid() is null then return 'يلزم تسجيل الدخول'; end if;$a$;
  gate   constant text := $g$  if not coalesce(can_generate_voice(), false) then return 'توليد الصوت واعتماده للإدارة وحدها الآن'; end if;$g$;
begin
  foreach f in array array['voice_problem(bigint)', 'card_voice_problem(bigint)', 'dialogue_problem(bigint)'] loop
    v := pg_get_functiondef(('public.' || f)::regprocedure);            -- الحيّة لا اللقطة
    if position('can_generate_voice' in v) > 0 then
      raise notice '% : القيدُ قائمٌ من قبل', f;
      continue;
    end if;
    n := (length(v) - length(replace(v, anchor, ''))) / length(anchor);
    if n <> 1 then
      raise exception '% : سطرُ الدخول وُجد % مرّة لا مرّةً واحدة — لا يُستبدل على الظنّ', f, n;
    end if;
    execute replace(v, anchor, anchor || E'\n' || gate);
  end loop;
end $$;


insert into public.sql_log (n, title, applied_at)
values ('378', 'الصوتُ المولَّد للإدارة وحدها الآن — قيدٌ واحدٌ في حرّاسه الثلاثة', now())
on conflict (n) do update set applied_at = now();
