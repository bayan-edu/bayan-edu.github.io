/* ══════════════════════════════════════════════════════════
   بيان — api.js
   الطبقة الوحيدة التي تلمس Supabase.

   🔒 القاعدة، وهي قابلة للفحص آلياً:
      db خاصّ بهذا الملف — لا يُصدَّر. أي وحدة تريد بيانات
      تنادي دالة من هنا. للتحقق:
         grep -rn "\bdb\." js/ --exclude=api.js
      لا مخرجات = الطبقة سليمة.

   📐 العقد: كل دالة تُعيد استجابة Supabase كما هي — { data, error }
      (وللعدّ: { count }). معالجة الخطأ تبقى في الواجهة.

   ℹ️ هذا الملف ورقة في شجرة الاستيراد: لا يستورد أي وحدة من
      وحدات التطبيق، فلا تنطبق عليه قاعدة «function لا const».

   ⚠️ تضمين profiles يحتاج تلميحاً دائماً — أربعة جداول لها مفتاحان إليه:
        attempts          user_id · graded_by
        messages          student_id · sender_id
        mentorships       student_id · teacher_id     ← لم يُضمَّن بعد
        teacher_requests  user_id · reviewed_by       ← لم يُضمَّن بعد
      كل ما عدا profiles مفتاح واحد ⇒ التضمين المباشر آمن.
      أعد فحص الغموض بعد أي تعديل على المخطط (الاستعلام في CLAUDE.md).

   🔑 المفتاح العام مكشوف عمداً — الحماية في RLS.
      service_role key لا يُكتب هنا ولا في أي ملف — أبداً.
   ══════════════════════════════════════════════════════════ */
/* 🆕 b283 · المكتبةُ من المنصّة نفسِها (vendor/supabase-js) لا من jsDelivr:
   في ١٢ ديسمبر لم تجد شبكةُ المالك عنوانَ cdn.jsdelivr.net (NXDOMAIN)
   فسقطت المنصّةُ كلُّها على «التحميل يطول». النسخةُ مثبّتةٌ على 2.120.0،
   وهي ما كان jsDelivr يقدّمه يومها (x-client-info في سجلّ Supabase). */
import { createClient } from '/vendor/supabase-js/supabase.js';

const SUPABASE_URL  = "https://tjzrfevymfpktfuormhs.supabase.co";
const SUPABASE_ANON = "sb_publishable_8kuaa_38VYwyiMnwOik5cg_BvylvgYL";

const db = createClient(SUPABASE_URL, SUPABASE_ANON);


/* ═══════════ ① الجلسة ═══════════ */

export const currentUser    = ()                => db.auth.getUser();
export const signIn         = (email, password) => db.auth.signInWithPassword({ email, password });
export const signOutSession = ()                => db.auth.signOut();
export const sendResetLink  = email             => db.auth.resetPasswordForEmail(email);

/* 🆕 b103 · تغييرُ كلمة المرور من الملفّ — **يقع فوراً ولا ينتظر بريداً**،
   بخلاف `sendResetLink` التي تُرسل رابطاً لمن نسيها وهو خارج الجلسة.
   ⚠️ **والبريدُ لا يُغيَّر من هنا عمداً:** `updateUser({email})` تُرسل
      تأكيداً إلى العنوان الجديد ولا يقع التغييرُ حتى يُضغط — فشاشةٌ
      تقول «حُفظ» تكذب، ومسارُ العودة من الرابط غيرُ مبنيّ. **وعدٌ لا
      يُنجَز خيرٌ من وعدٍ يُنقَض.** */
export const updatePassword = password => db.auth.updateUser({ password });

/* 🆕 b91 · الدخول بحساب Google — نداءٌ واحد، وسوبابيس يتولّى OAuth كلَّه.
   ويبقى العهد: «Supabase مباشرة، لا خادمَ وسيط».
   ⚠️ و`redirectTo` يُبنى من الصفحة الحاضرة **بلا hash ولا استعلام** —
      وعنوانُ العودة يجب أن يكون مسموحاً في لوحة Supabase، وإلا رُدّ
      المستخدمُ إلى الموقع الافتراضيّ لا إلى حيث انطلق. */
export const signInWithGoogle = () => db.auth.signInWithOAuth({
  provider: 'google',
  options: { redirectTo: location.origin + location.pathname } });

/* ختمُ الموافقة على سياسة الخصوصية (121) */
export const acceptPolicy = version => db.rpc('accept_policy', { p_version: version });
export const onAuthChange   = cb                => db.auth.onAuthStateChange(cb);

// scale/level يُحملان في البيانات الوصفية لا في profiles:
// بين التسجيل وتأكيد البريد لا توجد جلسة، والبيانات الوصفية تعبر الفجوة.
/* 🆕 b91 · و`policy_version` تعبر الفجوة كأختيها: حين يكون «تأكيد
   البريد» مفعَّلاً لا توجد جلسةٌ لحظةَ التسجيل، فلا يُختَم شيء —
   والنيّةُ تُحفَظ في البيانات الوصفية ويختمها `boot` عند أوّل دخول.
   **وإلا ضاعت موافقةٌ وقعت فعلاً.** */
/* 🆕 123 · و`gram_gender` تعبر الفجوة كأخواتها — ولم يُمَسّ المحفِّز
   `handle_new_user` لأجلها: هو الذي يعبره كلُّ تسجيل، وخطأٌ فيه يُغلق
   البابَ على الجميع. **ومسلكٌ قائمٌ مُجرَّب آثرُ من محفِّزٍ يُستبدل.**
   ⚠️ والختمُ في `sealGram` أدناه — فما لا يُختَم يبقى `null`، وهو
      المعنى الصحيح: «لم يُسأل بعد» لا «مذكّر». */
/* 🆕 b240 · و`birth_date` تعبر الفجوة كأخواتها (207 · ق٦) — والمحفِّزُ لم يُمسّ لها كما لم يُمسّ للصيغة.
   ⚠️ **ولا تبقى هناك:** `sealBirth` تختمها عند أوّل دخولٍ ثمّ تمحوها من بيانات الحساب — فالتاريخُ لا يسكن موضعين،
      ولا يسافر في رمز الجلسة. */
/* 🆕 b334 · و«اختباراتي» تعبر الفجوة كأخواتها (444 · ق١١): من نقر «أستعد لاختبار» يحمل حسابُه معرّفاتِ اختباراته،
   و`sealExams` تختمها عند أوّل دخولٍ ثمّ تمحوها. 🔴 **ولا تعبر في الرابط:** رابطُ التفعيل يعود إلى جذر الموقع (قِيس ٢١ ديسمبر). */
// رابط ثابت فقط. لا نقبل وجهة إعادة توجيه من نص يختاره الزائر.
const contactReturn = () => location.pathname === '/contact' ? {emailRedirectTo:location.origin+'/contact'} : {};
export const signUp = (email, password, fullName, klass, scaleId, levelId, policyVersion, gramGender, birthDate, exams) =>
  db.auth.signUp({ email, password,
    options:{ ...contactReturn(), data:{ full_name: fullName, klass,
                     scale_id: scaleId, level_id: levelId,
                     policy_version: policyVersion,
                     gram_gender: gramGender || null,
                     birth_date: birthDate || null,
                     exams: exams?.length ? exams : null } } });

/* 🆕 b90 · تسجيلُ المعلّم يقف هنا عند الاسم: بقيّةُ حقوله تحتاج قائمةَ
   المواد، و`p_subjects_read` تشترط `auth.uid() is not null` ⇒ لا تُقرأ
   قبل الجلسة. فتُؤجَّل إلى شاشة التفاصيل.
   🔑 و`wants_teacher` تعبر الفجوة: من أنشأ حسابه ثمّ ترك الشاشة يعود
      إليها عند أوّل دخول — **ولولا العلامة لَبقي طالباً بلا بابٍ يعود
      منه**، إذ سقط رابط «انضم كمعلم». */
export const signUpTeacher = (email, password, fullName, policyVersion, gramGender) =>
  db.auth.signUp({ email, password,
    options:{ ...contactReturn(), data:{ full_name: fullName, wants_teacher: true,
                     policy_version: policyVersion,
                     gram_gender: gramGender || null } } });


/* ═══════════ ② الملف الشخصي والمناهج ═══════════ */

export const myProfile = uid => db.from('profiles').select('*').eq('id', uid).single();
export const myRole    = ()  => db.rpc('my_role');

// دالة لا UPDATE: تتحقّق أن الصف ينتمي للمنهج، وتُعيد {ok,error}
/* 🆕 b173 · والمسارُ ثالثُها — والدالّةُ تقبله منذ زمن (`p_path`) والواجهةُ
   لم ترسله قطّ. ⚠️ **وغيابُه ليس «بلا تغيير»:** `set_my_grade` تكتب
   `path_id` في كلّ نداء، فحفظُ الصفّ بلا مسارٍ **يمحو المسارَ المحفوظ**.
   ⇒ من غيّر الصفَّ وحده يمرّر مسارَه القائم إن بقي صالحاً (profile.js). */
export const setMyGrade = (scaleId, levelId, pathId) =>
  db.rpc('set_my_grade', { p_scale: scaleId, p_level: levelId, p_path: pathId ?? null });

/* 🆕 b103 · الاسم — `update` مباشر ومنحٌ عموديّ يحرسه (٥٠). ولا دالّةَ
   له: لا حكمَ يُحرس، بخلاف الصفّ الذي يُتحقَّق انتماؤه للسلّم.
   ⚠️ و`.select()` ليست زينة — بها يُعرف **عددُ ما تغيّر**، وRLS تحجب
      بصفر صفوفٍ **بلا خطأ** (درسُ ١٠٦). */
export const setMyName = (uid, name) =>
  db.from('profiles').update({ full_name: name }).eq('id', uid).select('id');

/* 🆕 b103 · حقولُ المعلّم الثلاثة — **كتابةٌ واحدة لا ثلاث.** ثلاثةُ
   نداءاتٍ متتابعة تُنتج نجاحاً جزئياً عند انقطاعٍ في الوسط: يُحفظ
   الاسمُ وتسقط النبذة، **ولا يعرف صاحبُها أيُّهما وقع.**
   ⚠️ و`register_teacher` تفحص هذه الحقول عند التسجيل، وهذه تحرّرها
      بعده — والحارسُ هناك **منحٌ عموديّ** هنا (٥٠)، لا دالّةَ ثانية. */
export const setMyTeacherInfo = (uid, o) =>
  db.from('profiles').update({
    school:    o.school ?? null,
    bio:       o.bio    ?? null,
    years_exp: o.years  ?? null
  }).eq('id', uid).select('id');

/* 🆕 123 · صيغةُ المخاطبة — `update` مباشر لا دالّة، ومنحٌ عموديّ
   يحرسه (على غرار ٥٠). والقيدُ في القاعدة هو كلُّ التحقّق المطلوب،
   فلا حكمَ تحرسه دالّة — **ودالّةٌ بلا حكمٍ طبقةٌ تُصان بلا مقابل.**
   ⚠️ وهذه **الكاتبُ الوحيد** للعمود: يعبرها مسلكُ Google ومسلكُ
      «يُسأل مرّةً» وختمُ البيانات الوصفية جميعاً. ونسختان تتفارقان.
   📌 والمعرّفُ يُمرَّر ولا يُقرأ من `S`: هذه الوحدةُ لا تعرف الحالةَ
      المشتركة (كما `myProfile(uid)` فوقها) — ووحدةٌ تقرأ حالةً تصير
      مرتبطةً بترتيب التحميل. */
export const setMyGram = (uid, g) =>
  db.from('profiles').update({ gram_gender: g }).eq('id', uid).select('gram_gender');

/* 🆕 125 · اختياراتُ العلامة — `update` مباشر ومنحٌ عموديّ يحرسه.
   🔑 **والفراغُ يُرسَل صراحةً `null` ولا يُحذف من الحمولة:** «أرجِعه
      إلى المشتقّ» فعلٌ له معنًى، ولو أُسقط المفتاحُ من الكائن لبقيت
      القيمةُ القديمة في القاعدة — **فيرى صاحبُها اختياراً ألغاه.**
   ⚠️ و`avatar_motif` يُرسَل مع `avatar_kind` دائماً: القاعدة ترفض
      نوعَ «زخرفة» بلا زخرفة، وإرسالُ أحدهما وحده يُسقط الحفظ كلَّه. */
export const setMyAvatar = (uid, o) =>
  db.from('profiles').update({
    avatar_kind:   o.avatar_kind   ?? null,
    avatar_motif:  o.avatar_motif  ?? null,
    avatar_frame:  o.avatar_frame  ?? null,
    avatar_color:  o.avatar_color  ?? null,
    avatar_shape:  o.avatar_shape  ?? null,
    avatar_letter: o.avatar_letter ?? null
  }).eq('id', uid).select('avatar_frame');

/* ختمُ ما عبر في البيانات الوصفية — يُنادى من boot.
   🔑 **ولا يكتب إلا على فراغ:** من غيّر صيغتَه من قائمة الحساب تبقى
      البياناتُ الوصفية تحمل الأولى إلى الأبد، فلو كُتبت في كلّ دخولٍ
      **لرُدَّ تصحيحُه عليه في كلّ مرّة** — وهو عطلٌ صامت: يُصحّح
      فيُقبَل، ثمّ يعود غداً كما كان. */
export const sealGram = async (uid, profile, meta) => {
  const g = meta?.gram_gender;
  if(profile?.gram_gender || (g !== 'm' && g !== 'f')) return null;
  const { data, error } = await setMyGram(uid, g);
  if(!error && data?.length) profile.gram_gender = g;
  return error;
};

/* 🆕 b240 · تاريخُ الميلاد (207 · ق٦) — جدولٌ لا يقرؤه غيرُ صاحبه، فدالّتان لا `select`.
   ⇒ { ok, birth_date: 'YYYY-MM-DD' | null } · والكتابةُ ⇒ { ok, birth_date } أو { ok: false, error } بنصّ الحارس */
export const myBirthdate    = ()                     => db.rpc('my_birthdate');
export const setMyBirthdate = (date, ifEmpty = false) => db.rpc('set_my_birthdate', { p_date: date, p_if_empty: ifEmpty });

/* ختمُه من البيانات الوصفية — بحكم `sealGram`: **لا يكتب إلا على فراغ** (`p_if_empty`)، فمن صحّحه من ملفّه لا يُردّ
   عليه تصحيحُه. 🔑 **ثمّ يُمحى من بيانات الحساب** — إلّا إن لم يصل النداءُ أصلاً، فيبقى ليُختم في الدخول التالي.
   وتاريخٌ يردّه الحارس (غيرُ معقول · حسابُ غيرِ طالب) يُمحى كذلك: ما لا يصلح اليومَ لا يصلح غداً. */
export const sealBirth = async meta => {
  const d = meta?.birth_date;
  if(!d) return null;
  const { error } = await setMyBirthdate(d, true);
  if(error) return error;
  await db.auth.updateUser({ data: { birth_date: null } }).catch(() => null);
  return null;
};

/* 🆕 b334 · «اختباراتي» (444) — الكاتبُ الوحيد `set_my_exams`: تستبدل القائمةَ كلَّها، وللطالب وحده وللموادّ المعلَّمة وحدها.
   ⇒ { ok, exams: [{ id, name }] } أو { ok: false, error } */
export const setMyExams = ids => db.rpc('set_my_exams', { p_subjects: ids });

/* وختمُها من البيانات الوصفية بحكم `sealBirth`: تُختم ثمّ تُمحى — **فمن غيّر قائمتَه بعدُ لا تُردّ عليه في الدخول التالي**.
   وما ردّته الدالّة (مادّةٌ لم تعد اختباراً · حسابُ غيرِ طالب) يُمحى كذلك، وعطلُ الاتصال يُبقيها لتُختم في الدخول التالي.
   ⇒ القائمةُ إن خُتمت الآن، وإلّا `null` — و`boot` تبني عليها الوصولَ (ق١٠) */
export const sealExams = async meta => {
  const ids = Array.isArray(meta?.exams) ? meta.exams.map(Number).filter(Boolean) : [];
  if(!ids.length) return null;
  const { data, error } = await setMyExams(ids);
  if(error) return null;
  await db.auth.updateUser({ data: { exams: null } }).catch(() => null);
  return data?.ok ? data.exams || [] : null;
};

/* 🆕 b173 · والمساراتُ معها — يقرؤها «ملفّي» وبطاقةُ «مسارك» في الرئيسة.
   ⚠️ `p_paths_read` تشترط الجلسة، فالبوّابةُ (قبل الدخول) تتسلّم `paths: []`
      **بلا خطأ** — ولا تقرؤها أصلاً. فلا يُبنى على ما جلبته البوّابة حكمُ
      «لا مسارَ لهذا الصفّ» (ولهذا لا تقرأ الرئيسةُ `S.scales`). */
export const academicScales = () =>
  db.from('scales')
    .select('id,name,country,sort_order,levels(id,name,rank),paths(id,name,from_rank,sort_order,active)')
    .eq('kind','academic').order('sort_order');

/* 🆕 b93 · موادّ التسجيل — دالّةٌ لا قراءةُ جدول (122).
   🔴 وكانت قراءةً مباشرة فسقطت: `p_subjects_read` تشترط
      `auth.uid() is not null`، فلا تُقرأ القائمةُ قبل الجلسة —
      وانقسم نموذجُ المعلّم خطوتين لأجل ذلك.
   🔑 ولم تُرخَ السياسة: الجدولُ فيه `owner_id` و`placement` و`tool`.
      فالدالّةُ تُعيد **الاسمَ والمعرّفَ فقط** — الحقُّ بقدره.
   ⚠️ ولا تُخلَط بـ list_teachable_subjects: تلك تشترط is_teacher()،
      والمسجِّلُ هنا لم يصر معلّماً بعد. */
export const signupSubjects = () => db.rpc('signup_subjects');


/* ═══════════ ②-ب تسجيل المعلّم وشهادة التأليف (120) ═══════════ */

export const registerTeacher = o => db.rpc('register_teacher', {
  p_full_name: o.fullName, p_school: o.school, p_subject: o.subject,
  p_years: o.years, p_note: o.note, p_phone: o.phone });

/* 🔒 الشهادةُ تُكتب في القاعدة بعد قراءة طريقةِ الجلسة من المصادِق —
   والواجهةُ تطلبها ولا تمنحها. */
export const markAuthorVerified = () => db.rpc('mark_author_verified');
export const authClaimsPresent  = () => db.rpc('auth_claims_present');

/* رمزُ بريدٍ مستقلٌّ عن تأكيد التسجيل العامّ — ولا يُنشئ حساباً */
export const sendEmailOtp = email =>
  db.auth.signInWithOtp({ email, options:{ shouldCreateUser:false } });
export const verifyEmailOtp = (email, token) =>
  db.auth.verifyOtp({ email, token, type:'email' });


/* ═══════════ ③ المواد والدروس والمصادر ═══════════ */

export const listSubjects = ()  => db.rpc('list_subjects');
export const listLessons  = sid => db.rpc('list_lessons', { p_subject: sid });
/* 🆕 b252 · معاينةُ المكتبة للمعلّم والمؤلّف (220): رفوفُ مستوًى وطبقةٍ كما يراها طالبُها، ومعها المسودّاتُ لمن يؤلّف.
   والفارغان (`null`) ⇐ أوّلُ مستوًى وطبقةٍ فيهما كتب — والقاعدةُ تختار، والردُّ يقول ما اختارت (`level` · `tier`). */
export const libraryPreview = (sid, level = null, tier = null) =>
  db.rpc('library_preview', { p_subject: sid, p_level: level, p_tier: tier });

/* 🆕 b267 · لقطةُ الرفوف (388 · spec-library-snapshot.md) — للطالب في المكتبة، والجمعُ في library.js (`shelfLessons`).
   `library_state`: ما يخصّه وحده (مقرَّراتُه ومفاتيحُ لقطاتها · ما مسّه من الكتب · مستوياتُ الكلمات · الأقفال).
   و`shelfSign`: لقطةٌ باطلةٌ أو غائبة ⇐ `r2-sign` تبنيها بهويّته وتوقّع رفعَها ببصمة القاعدة —
   فتردّ `{ key, text, url, headers }`، أو `{ key, fresh: true[, wait] }` إن كانت صالحة.
   والعقدُ عقدُ `uploadR2`: `{ error }` برسالة الدالّة العربيّة ورمزِها حين يُعرف. */
export const libraryState = sid => db.rpc('library_state', { p_subject: sid });
export async function shelfSign(course, missing = false){
  const { data, error } = await db.functions.invoke('r2-sign', { body: missing ? { shelf: course, missing: true } : { shelf: course } });
  if(error){
    let message = error.message, status = error.context?.status;
    try { const j = await error.context?.json?.(); if(j?.error) message = j.error; } catch(e){}
    return { data: null, error: { message, status } };
  }
  return { data, error: null };
}

/* 🆕 b194 · شُعبةُ الطالب في مادّة (183) — دالّةٌ لا `update` كالصفّ: تتحقّق أنّ الشُّعبةَ
   من المادّة، وتكتب أو تُبدّل سطراً واحداً، وتُعيد {ok, name} أو {ok:false, error}. */
export const setMyStream = (subjectId, streamId) =>
  db.rpc('set_my_stream', { p_subject: subjectId, p_stream: streamId });

export const markItemOpened    = id => db.rpc('track_item', { p_item: id, p_status: 'opened' });
/* 🆕 b237 · وزمنُ القراءة معه (ثوانٍ صحيحة) — `track_item` تقبله منذ زمنٍ وتجمعه (`seconds_spent += …`) والواجهةُ لم تكن
   ترسله، فكان يبلغ `onEnd` في book.js ثمّ يضيع. وهو «بياناتُ كلّ قارئٍ على كلّ نصّ» التي يطلبها ميثاقُ مشروع القراءة.
   والوسيطُ اختياريّ: ما سوى الكتاب (صوتٌ · رابط · محاكاة) يُتمّ بلا زمن، فيُرسل صفراً كما كان. */
export const markItemCompleted = (id, seconds) => db.rpc('track_item', {
  p_item: id, p_status: 'completed', p_seconds: Math.max(0, Math.round(Number(seconds) || 0)) });

/* 🆕 b152 · نصُّ المصدر — للكتاب المقلَّب (book.js).
   `list_lessons` لا تحمل `body` عمداً: النصوصُ طويلة، والقائمةُ تُجلب
   في كلّ فتحٍ للمادة. ⇒ يُطلب النصُّ وحده حين يُفتح.
   🔑 **ولا دالّةَ جديدة ولا ملفّ SQL:** `p_items_read` تحرس الصفَّ بحارس
      الدرس نفسِه (`can_access_lesson` + `can_see_item`)، و`body` ممنوحٌ
      لـ`authenticated` بالعمود. قِيس بطالبٍ حيٍّ (`set_config` في
      `from`): ثمانيةَ عشرَ صفّاً تُقرأ، كلُّها من دروسٍ مفتوحةٍ له. */
export const itemText = id =>
  db.from('items').select('title, description, body, lang, quran_refs').eq('id', id).maybeSingle();
/* 🆕 b198 · و`quran_refs` (188): سورةُ كلّ كتلةٍ قرآنيّة — بها تُتلى الآية. والعمودُ يُقرأ بمنح الجدول نفسِه
   (قِيس: `has_column_privilege` لـ`authenticated`)، والسياسةُ تحرس الصفّ كما كانت. */

/* 🆕 b203 · صوتُ النصّ المولَّد (189 · الدالّة الطرفيّة `tts` · الخطوة ٦ من ستّ).
   🔑 القراءةُ بسياسة `p_voice_clips_read`: من يقرأ النصَّ يرى المعتمدَ من جمله، ومؤلّفو المادّة يرون كلَّها.
   ⇒ `itemVoices` للوحة في المحرّر (كلُّ ما يراه المؤلّف) · و`approvedVoices` للكتاب: **المعتمدُ وحده صراحةً** ولو
   قرأه مؤلّف — فمعاينةُ المعلّم تُسمِع ما يسمعه الطالب لا أكثر (خطّةُ الخطوة ٦ · أقرّها المالك). والجملةُ بحرفها:
   بها يعرف الكتابُ صوتَ جملته (189 ①). */
export const itemVoices = id =>
  db.from('voice_clips').select('sha, sentence, audio, spoken, ms, voice, approved_at').eq('item_id', id);
/* 🆕 b207 · ومعه طولُه: الجملةُ أجزاءً تُقلَب صفحتُها المقسومة بمجموع أطوالها (`proseSeq` · media.js) */
export const approvedVoices = id =>
  db.from('voice_clips').select('sentence, audio, ms').eq('item_id', id).not('approved_at', 'is', null);
/* التوليدُ دفعةً من خمس جملٍ على الأكثر: { item, sentences: [{ text, kind, voice?, spoken? }], context }
   ⇒ { data: { results: [{ sha, state: 'ok'|'held'|'error', … }] }, error } — والردُّ بالعربيّة في جسمه يُقرأ كما هو
   (كـ`uploadR2`). والحارسُ في الدالّة (`voice_problem` بهويّة المستدعي) لا هنا. */
async function invokeTts(body){
  const { data, error } = await db.functions.invoke('tts', { body });
  if(!error) return { data, error: null };
  let message = error.message, status = error.context?.status;
  try { const j = await error.context?.json?.(); if(j?.error) message = j.error; } catch(e){}
  return { data: null, error: { message, status } };
}
export const generateVoices = (item, sentences, context = '') => invokeTts({ item, sentences, context });
/* 🆕 b216 · وصوتُ وجه البطاقة من الدالّة نفسِها: { deck, sentences: [{ text, voice?, spoken? }], context: معناها } — الردُّ نفسُه بلا صفٍّ في
   القاعدة: مفتاحُ الصوت يعود إلى نموذج البطاقة، وحفظُها هو الاعتماد. والحارسُ `card_voice_problem` في الدالّة (`195`). */
export const generateCardVoices = (deck, sentences, context = '') => invokeTts({ deck, sentences, context });
/* 🆕 b217 · وأصواتُ المجموعة دفعةً تُكتب بها (`196`): [{ card, front, audio }] ⇒ { ok, written, ids } — في البطاقة التي لا صوت لها
   ووجهُها هو الذي وُلّد له وحدها. */
export const setCardVoices = (deck, rows) => db.rpc('set_card_voices', { p_deck: deck, p_rows: rows });
/* والاعتمادُ وإلغاؤه لجملٍ ببصماتها (189 ⑤): ⇒ { ok, count, missing } — وإعادةُ التوليد تُسقطه في القاعدة */
export const approveVoices = (id, shas, ok = true) => db.rpc('approve_voice', { p_item: id, p_shas: shas, p_ok: ok });

/* 🆕 b218 · سطورُ المقطع الصوتيّ (197 · مختبر الصوتيّات ١): النصُّ بمفتاح ملفّه لا بموضعه، واللوحةُ ومشغّلُ الطالب نداءٌ
   واحد بالمصدر (198 ②): البنيةُ لمن يقرأ المقطع، والنصُّ بخيار المعلّم وللمعلّمين دائماً — والقراءةُ المباشرة مغلقة، فلا يصل
   نصٌّ لم يُؤذن به ⇒ { data: { ok, script, lang, reveal, text, lines: [{ n, speaker, start_ms, end_ms, text? }] }, error }.
   و`lang` يعطي صفَّ السطور اتّجاهَه: الإنجليزيُّ يُقرأ من اليسار — القائلُ ثمّ كلامُه — كما يجري شريطُ المشغّل. */
export const itemLines = item => db.rpc('item_lines', { p_item: item });
/* [{ speaker, text, start_ms, end_ms }] بترتيبها — تُستبدل كلُّها، والفراغُ يمحو النصّ (197 ③) ⇒ { ok, lines } أو { ok: false, error } */
export const saveItemLines = (item, lines) => db.rpc('save_item_lines', { p_item: item, p_lines: lines });
/* 🆕 b234 · سؤالُ الفكرة العامة للمقطع (202): يوجّه الاستماعَ الأوّل. 🆕 b277 · و`answered` هل سلّم (420 ②).
   ⇒ { data: { ok, gist: { q, choices[4], key, why[4] } | null, lang, answered }, error } */
export const itemGist = item => db.rpc('item_gist', { p_item: item });
/* null أو سؤالٌ فارغ يمحوه ⇒ { ok, gist } أو { ok: false, error } — والحارسُ حارسُ السطور (`audio_lines_problem`) */
/* 🆕 b277 · «أجاب» علامةٌ لا جواب (420 ②): متى سلّم لا ما اختار — وبها يُفتح نصُّ المقطع وتدرّبُه على كلّ جهاز.
   ⇒ { data: { ok, answered } | { ok: false, error }, error } */
export const answerGist = item => db.rpc('answer_gist', { p_item: item });
export const saveItemGist = (item, gist) => db.rpc('save_item_gist', { p_item: item, p_gist: gist });
/* كشفُ النصّ للطالب — never · after · open (198 ③، والأوّلُ الافتراض) ⇒ { ok, reveal } أو { ok: false, error } */
export const setAudioReveal = (item, reveal) => db.rpc('set_audio_reveal', { p_item: item, p_reveal: reveal });

/* 🆕 b219 · الحوارُ المولَّد (199 · مختبر الصوتيّات ٢): السطورُ تُولَّد في الدالّة tts بأصوات قائليها إلى مجلّد الدرس، ثمّ تُوصل
   ملفّاً واحداً يُكتب نصُّه بوصفته — والحارسُ `dialogue_problem(lesson)` في الدالّة قبل أيّ كلفة.
   ⇒ { data: { results: [{ key, state: 'ok'|'error', clip?, ms?, voice?, error? }] }, error } */
export const dialogueVoices = (lesson, scene, lines) => invokeTts({ dialogue: lesson, scene, lines });
/* ⇒ { data: { track, ms, lines: [{ speaker, text, start_ms, end_ms }] }, error } */
export const assembleDialogue = (lesson, lines, draft) => invokeTts({ dialogue: lesson, assemble: { lines, draft } });
/* مسوّدةُ الحوار لكلّ مؤلّفٍ في كلّ درس (199 ②)، ووصفةُ الحوار الذي في المصدر (199 ③) */
export const dialogueDraft     = lesson          => db.rpc('dialogue_draft',      { p_lesson: lesson });
export const saveDialogueDraft = (lesson, draft) => db.rpc('save_dialogue_draft', { p_lesson: lesson, p_draft: draft });
export const trackDraft        = item            => db.rpc('track_draft',         { p_item: item });

/* 🆕 b220 · نصُّ الاستماع في الاختبار (200 · مختبر الصوتيّات ٣): سطورُ النصّ الصوتيّ لمحرّر الاختبار وحده — بنصّها ووصفة الحوار
   ⇒ { data: { ok, script, lang, reveal, text, draft, lines }, error } · والكتابةُ كأختها في المصدر (الفحصُ واحد: `write_track_lines`) */
export const passageLines     = passage          => db.rpc('passage_lines',      { p_passage: passage });
export const savePassageLines = (passage, lines) => db.rpc('save_passage_lines', { p_passage: passage, p_lines: lines });
/* خيارُ الاختبار: never · after (200 ①، والأوّلُ الافتراض) ⇒ { ok, transcript } أو { ok: false, error } */
export const setQuizTranscript = (quiz, mode) => db.rpc('set_quiz_transcript', { p_quiz: quiz, p_mode: mode });
/* بعد التسليم: نصوصُ ما قُدّم في المحاولة إن أذن الخيار ⇒ { data: { ok, transcript, passages: [{ id, title, media, lang, lines }] } } */
export const attemptLines = attempt => db.rpc('attempt_lines', { p_attempt: attempt });
/* أين يُستعمل الملفّ أيضاً (200 ④) ⇒ { ok, reveal, items: [{ id, lesson, published }], passages: [{ id, quiz, transcript }] } */
export const trackUses = key => db.rpc('track_uses', { p_track: key });

/* 🆕 b164 · القراءة الجهرية (sql/174) — أيُطلب في هذا النصّ؟ ومعه قراءاتي السابقة.
   والشرطُ في القاعدة وحدها (`reading_aloud_subject`): يقرؤه `my_reading` ليظهر
   الزرّ، و`start_reading` ليُصدر المسار — فلا زرٌّ يُردّ طلبُه. */
export const myReading    = id => db.rpc('my_reading', { p_item: id });
export const startReading = (id, mime) => db.rpc('start_reading', { p_item: id, p_mime: mime });
/* 🆕 b324 · وإجابةُ السؤال الشفهيّ (435): مسارُها من `start_recording` — وحارسُها هناك: سؤالٌ شفهيّ متاحٌ للطالب،
   وخمسةُ تسجيلاتٍ للسؤال في اليوم. ومعرّفُ التسجيل يُرسل مع الإجابة (`rec`)، وتتحقّق `submit_attempt` أنّه رُفع. */
export const startRecording = (qid, mime) => db.rpc('start_recording', { p_question: qid, p_mime: mime });
/* الرفعُ إلى مخزن Supabase الخاصّ لا إلى R2: صوتُ الطالب يبقى خلف RLS ويُحذف
   خلال أسبوع (قرارُ «ما يسكن أين»). والمسارُ صدر من `start_reading`، وحارسُ
   المخزن (`recording_upload_ok`) لا يقبل غيرَه. upsert:false كسائر الرفع. */
export const uploadRecording = (path, blob, mime) =>
  db.storage.from('recordings').upload(path, blob, { contentType: mime, upsert: false });


/* ═══════════ ④ الإرشاد ═══════════ */

export const listMentors = sid => db.rpc('list_mentors', { p_subject: sid });
export const myMentor    = sid => db.rpc('my_mentor',    { p_subject: sid });

// teacherId = null → المتابعة الذاتية
export const chooseMentor = (sid, teacherId) =>
  db.rpc('choose_mentor', { p_subject: sid, p_teacher: teacherId });


/* ═══════════ ⑤ الاختبار ═══════════ */
/* 🔒 لا يصل المتصفح مفتاح إجابة واحد — التصحيح كله في submit_attempt */

export const getQuiz = qid => db.rpc('get_quiz', { p_quiz: qid });

/* 🆕 b265 · التسليمُ بمفتاح (386) — وحلّ محلّ `submitAttempt` لا بجوارها: مسلكان للتسليم يتفارقان.
   المتصفّحُ يولّد المفتاحَ عند بدء الاختبار (quiz.js · `newKey`)، والقاعدةُ تردّ على المفتاح المكرَّر بنتيجة
   تسليمه الأوّل ولا تسجّل ثانيةً — **فبه وحده تؤمَن إعادةُ الإرسال** عند انقطاعٍ لا يُعرف أوصل قبله التسليمُ أم لا.
   ⚠️ و`signal` لمهلة النداء الواحد: نداءٌ علِق في شبكةٍ متقطّعة لا ينتهي وحده، فلا تبدأ الإعادةُ أبداً.
   📌 و`submit_attempt` باقيةٌ في القاعدة: يناديها مسلكُ التسكين (`placement_submit`) ونسخةُ الواجهة المخزَّنة عند من لم يحدّث. */
export const submitAttemptOnce = (key, quizId, answers, durationSec, auto, signal) => {
  const q = db.rpc('submit_attempt_once', {
    p_key: key, p_quiz: quizId, p_answers: answers, p_duration: durationSec, p_auto: auto });
  return signal ? q.abortSignal(signal) : q;
};

/* 🆕 b343 · تجربةُ الاختبار لمن يحرّره (463): الأسئلةُ والنتيجةُ كما يراهما الطالب، والقاعدةُ تنقض ما كُتب فلا يُسجَّل شيء.
   و`turn` ترتيبُ الإعادة: كلُّ واحدةٍ بصيغها كما تتبدّل للطالب بين محاولاته. */
export const tryQuiz = (quizId, turn) => db.rpc('try_quiz', { p_quiz: quizId, p_turn: turn });
export const tryAttempt = (quizId, answers, durationSec, auto, signal) => {
  const q = db.rpc('try_attempt', { p_quiz: quizId, p_answers: answers, p_duration: durationSec, p_auto: auto });
  return signal ? q.abortSignal(signal) : q;
};


/* ═══════════ ⑥ الملاحظات والتصحيح ═══════════ */

/* 🔔 «ما الجديد عندي؟» — جوابٌ واحد بحسب الدور (106):
      الطالب         feedback · messages · due · bell
      المعلّم/المدير  grading · messages · requests · bell
   و bell رقمُ الجرس، يُقرَّر في القاعدة لا هنا — والمستحقّ خارجه عمداً.
   ⚠️ حلّت محلّ unreadFeedbackCount: عدٌّ في موضعين يختلف يوماً (ثابت ⑨). */
// أثناء انتقال الخادم، لا تحجب نسخة أقدم من القاعدة جرس الطالب والمعلّم.
export async function myCounts(){
  const r = await db.rpc('contact_counts');
  return r.error?.code === 'PGRST202' ? db.rpc('my_counts') : r;
}
export const contactSend = (topic, body) => db.rpc('contact_send',{p_topic:topic,p_body:body});
export const contactLetters = (filter,skip) => db.rpc('contact_letters',{p_filter:filter,p_skip:skip});
export const contactOpen = id => db.rpc('contact_open',{p_id:id});
export const contactReply = (id,body) => db.rpc('contact_reply',{p_id:id,p_body:body});

export const myFeedback = uid =>
  db.from('attempts')
    .select('id,submitted_at,pct,score,total,essay_score,teacher_comment,read_by_student,quizzes(title)')
    .eq('user_id', uid).not('teacher_comment','is',null)
    .order('submitted_at', { ascending:false });

/* «قُرئت» تعني «عُرضت»: تُمرَّر معرّفاتُ ما رسمته الشاشة، ولا «علِّم الكلّ».
   🔴 كانت update مباشرة، وسياسة UPDATE على attempts للمعلّم وحده (STATE ⑦)
      ⇒ صفر صفوف بلا خطأ، فبقي الرقم أبداً. الآن دالّةٌ تُرجع عددَ ما تغيّر
      (106) — فيُرى الفشل. */
export const markFeedbackRead = ids => db.rpc('mark_feedback_read', { p_ids: ids });

// المعلم لا يرى إلا طلابه — العزل في RLS عبر teaches()، لا في هذا الاستعلام
/* 🔴 b393 · كانت تُرجع كلَّ محاولة، والشاشةُ تعدّ ما لا ملاحظةَ عليه «بانتظار التصحيح»: قِيس ٢١ في القائمة و٥ في الشارة،
      والفرقُ اختباراتٌ صُحّحت آليّاً. فالشرطُ الآن شرطُ `my_counts.grading` نفسُه (435): بلا `graded_at` · لغيري · وفيها مقاليٌّ أو شفهيّ.
   ⚠️ غيّرتَه هناك؟ غيّره هنا — وإلّا عاد الرقمان يختلفان. */
const GRADE_COLS = 'id,submitted_at,score,total,pct,essay_score,teacher_comment,graded_at,profiles!attempts_user_id_fkey(full_name,klass),quizzes(title)';
export const attemptsToGrade = uid =>
  db.from('attempts')
    .select(GRADE_COLS + ',answers!inner(questions!inner(kind))')
    .in('answers.questions.kind', ['essay','speaking'])
    .is('graded_at', null).neq('user_id', uid)
    .order('submitted_at', { ascending:false }).limit(200);

/* وآخرُ المحاولات كلِّها: منها المصحَّحُ، وما صُحّح آليّاً ويبقى بابُ الملاحظة عليه مفتوحاً */
export const recentAttempts = uid =>
  db.from('attempts').select(GRADE_COLS).neq('user_id', uid)
    .order('submitted_at', { ascending:false }).limit(200);

export const attempt = id =>
  db.from('attempts').select('*,profiles!attempts_user_id_fkey(full_name),quizzes(title)').eq('id', id).single();

/* 🆕 b325 · و`meta` معها: إجابةُ السؤال الشفهيّ معرّفُ تسجيلها (`meta.rec` · 435) — ويقرؤها المعلّمُ بسياسة `answers` نفسِها */
export const attemptAnswers = id =>
  db.from('answers').select('essay_text,meta,questions(body,kind,position)').eq('attempt_id', id);

/* 🆕 b325 · تسجيلاتُ الإجابات الشفهيّة بمعرّفاتها — `recordings_read` تعطي المعلّمَ ما لطلاب مادّته وحدها.
   و`deleted_at` لما مرّ عليه الكنّاس: الصفُّ باقٍ والملفُّ زال، فالشاشةُ تقول ذلك بدل مشغّلٍ معطّل. */
export const recordingsByIds = ids =>
  db.from('recordings').select('id,path,created_at,deleted_at').in('id', ids);

export const saveGrade = (id, essayScore, comment, graderId) =>
  db.from('attempts').update({
    essay_score: essayScore,
    teacher_comment: comment,
    graded_at: new Date().toISOString(),
    graded_by: graderId,
    read_by_student: false
  }).eq('id', id);

/* 🆕 b169 · القراءات الجهريّة عند المعلّم (sql/175) — قراءاتُ طلّابه في موادّه.
   والحارسُ `teaches_subject` في القاعدة: من لا يعلّم الطالبَ في مادّتها لا يرى
   القراءةَ ولا يكتب عليها — والمشرفُ بصفته ليس منهم (الخصوصية §٥). */
export const teacherReadings = ()         => db.rpc('teacher_readings');
export const teacherReading  = id         => db.rpc('teacher_reading', { p_id: id });
export const reviewReading   = (id, note) => db.rpc('review_reading', { p_id: id, p_note: note });
/* رابطٌ موقَّعٌ لساعة: المخزنُ خاصّ لا رابطَ عامَّ فيه، وحارسُه (`can_hear_recording`)
   يقرّر من يُعطى الرابط — فطلبُ غير المعلّم يُردّ من المخزن نفسه. */
export const recordingUrl = path => db.storage.from('recordings').createSignedUrl(path, 3600);

/* 🆕 b174 · التحليلُ الآليّ في شاشة المعلّم (sql/177) — مسودةٌ لملاحظته، لا يراها الطالب.
   الحارسُ `teaches_subject` كالقراءة نفسِها، والطلبُ لا يمضي إلّا ومفتاحُ المادّة مشتعل
   (`subjects.reading_ai`) — مرّةً لكلّ قراءة، والنتيجةُ تُقرأ بعده حين تكتمل. */
export const readingAnalysis        = id => db.rpc('teacher_reading_analysis', { p_recording: id });
export const requestReadingAnalysis = id => db.rpc('request_reading_analysis', { p_recording: id });


/* ═══════════ ⑦ الرسائل ═══════════ */
/* 🔴 أسماء المفاتيح الأجنبية أدناه هشّة: تغييرها في SQL يكسر الرسائل
      بلا خطأ ظاهر. جمعها في موضع واحد هو أهمّ ما تشتريه هذه الطبقة.
      نفس القاعدة تنطبق على attempts أعلاه: لها مفتاحان إلى profiles
      (user_id · graded_by) فيلزم التلميح الصريح في كل تضمين. */

export const studentThread = sid =>
  db.from('messages')
    .select('*, profiles!messages_sender_id_fkey(full_name)')
    .eq('student_id', sid).order('created_at');

export const teacherInbox = () =>
  db.from('messages')
    .select('*, student:profiles!messages_student_id_fkey(full_name)')
    .order('created_at', { ascending:false }).limit(500);

export const sendMessage = ({ studentId, senderId, senderRole, body }) =>
  db.from('messages').insert({
    student_id: studentId, sender_id: senderId, sender_role: senderRole, body,
    ...(senderRole === 'teacher' ? { read_by_teacher:true } : { read_by_student:true })
  });

// الطالب يقرأ رسائل معلمه
export const studentReadsThread = sid =>
  db.from('messages').update({ read_by_student:true })
    .eq('student_id', sid).eq('sender_role','teacher').eq('read_by_student', false);

// المعلم يقرأ رسائل طالبه
export const teacherReadsThread = sid =>
  db.from('messages').update({ read_by_teacher:true })
    .eq('student_id', sid).eq('sender_role','student').eq('read_by_teacher', false);


/* ═══════════ ⑧ موادّ المعلم ═══════════ */

export const listTeachableSubjects = ()  => db.rpc('list_teachable_subjects');
export const setMySubjects         = ids => db.rpc('set_my_subjects', { p_ids: ids });

/* 🆕 b88 · السعة والاستقبال — تُرجع منذ 116 هل مسّ التحديثُ صفّاً.
   فمادّةٌ نُقرت ولم تُحفظ بعدُ لا صفَّ لها ⇒ false لا «نعم» صامتة. */
export const setSubjectCapacity = (id, cap, accepting) =>
  db.rpc('set_subject_capacity',
         { p_subject: id, p_cap: cap, p_accepting: accepting });


/* ═══════════ ⑨ جلسات التدرّب (117 · 118 · 119) ═══════════
   🔒 الأوّلان وحدهما مفتوحان لـ anon في القاعدة كلِّها. والأخيران
      للمعلّم. والنداءُ هنا واحدٌ في الحالين — والحارسُ في الدالّة. */

export const openPractice   = tok => db.rpc('open_practice_session', { p_token: tok });
export const answerPractice = (tok, name, ref, ans) =>
  db.rpc('submit_practice_answer',
         { p_token: tok, p_name: name, p_ref: String(ref), p_answer: ans });

export const createPractice = (kind, source, days) =>
  db.rpc('create_practice_session',
         { p_kind: kind, p_source: source, p_days: days });
export const myPractice = () => db.rpc('my_practice_sessions');


/* ═══════════ ⑨ التأليف ═══════════ */

// شجرة كاملة في نداء واحد: مناهج · صفوف · مسارات · مواد · مقرّرات
// + أنماط العناصر وأكواد التشخيص. تُحمَّل مرة وتُخزَّن في S.tree
export const authorTree   = ()  => db.rpc('author_tree');
export const authorLessons = cid => db.rpc('author_lessons', { p_course: cid });

// أهدافُ درسِ الاختبار — قائمةُ ما يصلح وسمُ سؤالٍ به (139).
// ولا موضعَها author_tree: تلك تُحمَّل مرّةً للجلسة، وهذه تتبع اختباراً بعينه.
export const objectivesForQuiz = qid => db.rpc('objectives_for_quiz', { p_quiz: qid });

export const listTools = () => db.rpc('list_tools');
export const toolRoutes  = t => db.rpc('tool_routes', { p_tool: t });
export const saveRoute   = o => db.rpc('save_route', {
  p_id: o.id ?? null, p_from: o.from ?? null,
  p_min: o.min, p_max: o.max, p_verdict: o.verdict,
  p_to: o.to ?? null, p_level: o.level ?? null, p_note: o.note ?? null });
export const deleteRoute = id => db.rpc('delete_route', { p_id: id });
export const placementStart  = t => db.rpc('placement_start', { p_tool: t });
export const placementSubmit = (sid, ans, sec) =>
  db.rpc('placement_submit', { p_session: sid, p_answers: ans, p_duration: sec });
/* 🆕 b332 · بابُ التسكين قبل الجلسة، واختيارُ المستوى (439 · spec-exam-path.md).
   `placement_door` تقرأ ولا تكتب: لا تُنشئ جلسةً لمن تخطّى. و`choose_my_level` مصدرُها `self` ثابتٌ في القاعدة —
   و`set_my_level` تبقى مغلقةً عن الطالب، فالمنادي فيها يختار المصدر. */
export const placementDoor = s => db.rpc('placement_door', { p_subject: s });
export const chooseMyLevel = (s, l) => db.rpc('choose_my_level', { p_subject: s, p_level: l });
/* 🆕 b246 · جلساتٌ تنتظر المعلّم (213 · قرارُ المالك: الجرس) — الموقوفةُ تُستأنف، ومن انتهى عند R1 يُطّلع عليه.
   والحارسُ في القاعدة (`placement_watches`): معلّمُ الطالب في مادّة الأداة، والمديرُ لمن لا معلّمَ له. */
export const placementAlerts = () => db.rpc('placement_alerts');
export const placementResume = sid => db.rpc('placement_resume', { p_session: sid });
export const placementSeen   = sid => db.rpc('placement_seen',   { p_session: sid });
export const deleteQuiz = (id, confirm=false) =>
  db.rpc('delete_quiz', { p_quiz: id, p_confirm: confirm });
export const saveLesson = o => db.rpc('save_lesson', {
  p_id:        o.id       ?? null,
  p_course:    o.course,
  p_title:     o.title,
  p_unit_id:   o.unitId   ?? null,
  p_summary:   o.summary  ?? null,
  p_position:  o.position ?? 0,
  p_requires:  o.requires ?? null,
  p_pass_mark: o.passMark ?? 65,
  p_published: o.published ?? false,
  p_strand:    o.strand ?? null });

// محرّر الأسئلة — نقيض get_quiz: يُعيد المفاتيح والتشخيص للمؤلّف
export const quizForEdit      = id => db.rpc('quiz_for_edit',      { p_quiz: id });
export const duplicateQuestion = id => db.rpc('duplicate_question', { p_id: id });
export const retireQuestion    = id => db.rpc('retire_question',    { p_id: id });
export const deleteQuestion    = id => db.rpc('delete_question',    { p_id: id });
/* 🆕 b342 · إبطالُ سؤالٍ أُجيب عنه (459): بلا `apply` معاينةٌ لا تكتب شيئاً، ومعها يلزم عددُ الإجابات الذي عُرض
   ⇒ { ok, applied, answers, up, down, same, fell, picks, … } أو { ok: false, error, stale? }
   و`quiz_for_edit` لا تُرجع المتقاعد، وإجاباتُه ما زالت في النسب — فيُقرأ من الجدول (`p_questions_read` للمعلّم). */
export const voidQuestion = (id, apply = false, expect = null) =>
  db.rpc('void_question', { p_id: id, p_apply: apply, p_expect: expect });
export const retiredQuestions = quiz =>
  db.from('questions').select('id,kind,body').eq('quiz_id', quiz).not('retired_at', 'is', null).order('position');
export const quizReadiness     = id => db.rpc('quiz_readiness',     { p_quiz: id });
export const publishQuiz = (id, on = true) =>
  db.rpc('publish_quiz', { p_quiz: id, p_publish: on });
export const publishLesson = (id, on = true) =>
  db.rpc('publish_lesson', { p_lesson: id, p_publish: on });
/* 🆕 b264 · إزالةُ الدرس (379): النداءُ الأوّل يعرض المسلك وما يُزال، والثاني (`confirm`) يُنفّذ —
   حذفٌ نهائيٌّ لما لم يمسّه طالب، وأرشفةٌ لما مسّه. و`restoreLesson` رجوعٌ عن الأرشفة،
   ⚠️ ولا شاشةَ تناديها بعد: قائمةُ «المؤرشفة» مؤجَّلةٌ بقرار المالك (٢٩ نوفمبر). */
export const removeLesson = (id, confirm = false) =>
  db.rpc('remove_lesson', { p_lesson: id, p_confirm: confirm });
export const restoreLesson = id => db.rpc('restore_lesson', { p_lesson: id });

export const saveQuiz = o => db.rpc('save_quiz', {
  p_id: o.id ?? null, p_course: o.course ?? null, p_title: o.title,
  p_minutes: o.minutes ?? 25, p_unit: o.unit ?? null,
  p_code: o.code ?? null, p_official: o.official ?? true,
  p_subject: o.subject ?? null, p_tool: o.tool ?? null,
  p_station: o.station ?? null,
     p_kind: o.stationKind ?? null,
  // ⚠️ null في plays معنًى («بلا حدّ») لا «لم يُرسل» ⇒ تُرسل دائماً
  p_plays: o.plays ?? null, p_reveal: o.reveal ?? null,
  p_pass_mark: o.passMark ?? null, p_shuffle: o.shuffle ?? null });

// p_options: [{label, body, correct, dx}] — المعرّفات تُبنى في القاعدة
/* 🔑 عقدُ استيراد الاختبار (147 · 148) — دالّةٌ واحدة تُنشئ الاختبارَ
   وبندَه ونصوصَه وأسئلتَه بحرّاس المحرّر نفسِها، ذرّيّةً. و`dry` تُجري
   المسارَ كلَّه ثمّ تُنقضه ⇒ ما قالت «يمرّ» مرّ عند الاعتماد. */
export const importQuiz = (course, payload, dry = true) =>
  db.rpc('import_quiz', { p_course: course, p_payload: payload, p_dry_run: dry });

/* 🆕 عقدُ استيراد البطاقات (159) — والفرقُ عن أخيه فرقان:
   · لكلّ بطاقةٍ **دروسُها وفروعُها**، لا واحدٌ للدفعة كما في شاشة اللصق.
   · والوسمُ **يُضاف ولا يُستبدل** — فما وسمه المعلّمُ بيده لا يُمحى
     أثراً جانبيّاً لاستيراد. */
export const importCards = (course, payload, dry = true) =>
  db.rpc('import_cards', { p_course: course, p_payload: payload, p_dry_run: dry });

/* 📖 b191 · عقدُ «نصوص القراءة» (180) — الدرسُ بمفتاحه والنصُّ بعنوانه في درسه:
   القائمُ يُحدَّث والجديدُ قبل اختبار الدرس، ولا يُحذف شيء. والحارسُ `can_curate`. */
export const importTexts = (course, payload, dry = true) =>
  db.rpc('import_texts', { p_course: course, p_payload: payload, p_dry_run: dry });

/* 🆕 b208 · عقدُ «بنك الأسئلة» (192) — أسئلةُ ملفّ الاختبار حرفاً، والرأسُ `bank` عنوانُ البنك في المادّة:
   القائمُ تُضاف إليه الدفعة والغائبُ يُنشأ، والهدفُ إلزاميّ (به فرعُ السؤال). والحارسُ `can_curate`. */
export const importBank = (course, payload, dry = true) =>
  db.rpc('import_bank', { p_course: course, p_payload: payload, p_dry_run: dry });

/* 🗺️ عقدُ استيراد خريطة الدروس (131) — وفرقُه عن أخويه فرقان:
   · **يُنشئ ويُحدّث ولا يحذف.** درسٌ في القاعدة ليس في الخريطة يُعرض
     في «خارج الخريطة» ويبقى كما هو — والحذفُ لا يقع من هنا أبداً.
   · و`p_allow_retitle` مطفأةٌ افتراضاً: عنوانُ درسٍ قائمٍ لا يُمسّ إلا
     بإذنٍ صريحٍ من المشرف، فما حرّره بيده لا يُمحى أثراً جانبيّاً. */
export const importLessonMap = (course, payload, dry = true, allowRetitle = false) =>
  db.rpc('import_lesson_map', { p_course: course, p_payload: payload,
    p_dry_run: dry, p_allow_retitle: allowRetitle });

/* 🎯 b177 · عقدُ استيراد فهرس الأهداف (138 · 142) — المرحلةُ ② بعد الخريطة.
   وفرقُه عن أخيه فرقان يغيّران الشاشة:
   · **الهدفُ يسكن المادةَ لا المقرَّر** ⇒ كودٌ قائمٌ باسمٍ مخالف يمسّ كلَّ
     صفوف المادة، فلا يُعاد تسميتُه إلا بـ`p_allow_rename`.
   · **والتوزيعُ استبدالٌ كامل** (`set_lesson_objectives` تحذف ثمّ تكتب) ⇒
     درسٌ له أهدافٌ تخالف الواردة لا تُستبدل إلا بـ`p_allow_replace`.
   🔴 والإذنان مطفآن افتراضاً، **وغيابُهما يردُّ الدفعةَ لا يُحذّر** — بخلاف
   إذن العنوان في الخريطة. */
export const importObjectives = (course, payload, dry = true,
                                 allowRename = false, allowReplace = false) =>
  db.rpc('import_objectives', { p_course: course, p_payload: payload,
    p_dry_run: dry, p_allow_rename: allowRename, p_allow_replace: allowReplace });

export const saveQuestion = o => db.rpc('save_question', {
  p_id:          o.id      ?? null,
  p_quiz:        o.quiz,
  p_kind:        o.kind    ?? 'mcq',
  p_body:        o.body,
  p_position:    o.position ?? 0,
  p_options:     o.options ?? [],
  p_explanation: o.explanation ?? null,
  p_model:       o.model   ?? null,
  p_passage:     o.passage ?? null,
  p_objective:   o.objective ?? null,
  p_points:      o.points  ?? 1,
  p_lang:        o.lang    ?? null,   /* 🆕 b271 · لا «ar» هنا: الغائبُ يأخذ لغةَ مادّته في القاعدة (409)، والتعديلُ يُبقي المخزون */
  p_difficulty:  o.difficulty ?? null,
  p_image:       o.image   ?? null,
  p_video:       o.video   ?? null,
  p_audio:       o.audio   ?? null,
  p_section:     o.section ?? null,
  p_accept:      o.accept  ?? null,
  p_wrong:       o.wrong   ?? null,
  p_bank:        o.bank    ?? null });

export const savePassage = o => db.rpc('save_passage', {
  p_id: o.id ?? null, p_quiz: o.quiz, p_title: o.title ?? null,
  p_body: o.body ?? null, p_media: o.media ?? null,
  p_kind: o.kind ?? 'text',
  p_lang: o.lang ?? null, p_position: o.position ?? 0 });   // 🆕 b271 · والغائبُ لغةُ المادّة (409)

export const deletePassage = id => db.rpc('delete_passage', { p_id: id });

/* 🆕 b247 · نطاقُ النصّ في بنك اختبار المستوى (214 · ق١٧) — بابُه وحده كالمجموعة، لا معاملٌ في `save_passage` (رأسُ 214 ⑤) */
export const setPassageBand = (id, band) => db.rpc('set_passage_band', { p_id: id, p_band: band });

// النصّ والقسم حاويتان تعلوان مجموعة — تُربطان بمدى لا بسؤال
export const attachPassage = (pid, ids) =>
  db.rpc('attach_passage', { p_passage: pid, p_ids: ids });
export const setSection = (sec, ids) =>
  db.rpc('set_section', { p_section: sec, p_ids: ids });

// والخانة ثالثتهما — لكنها مجموعة لا مدى: النسخ لا تتجاور بالضرورة
export const setVariant   = ids => db.rpc('set_variant',   { p_ids: ids });
export const clearVariant = ids => db.rpc('clear_variant', { p_ids: ids });

// مصادر الدرس — دالة قراءة خاصة بالتأليف (p_items_read تحجب المدير)
export const lessonItems  = lid => db.rpc('lesson_items',  { p_lesson: lid });
export const deleteItem   = id  => db.rpc('delete_item',   { p_id: id });
export const reorderItems = (lid, ids) =>
  db.rpc('reorder_items', { p_lesson: lid, p_ids: ids });
// وأسئلة الاختبار مثلها — والقائمة كاملة، فالناتج ١..ن بلا فجوة
export const reorderQuestions = (qid, ids) =>
  db.rpc('reorder_questions', { p_quiz: qid, p_ids: ids });

export const saveItem = o => db.rpc('save_item', {
  p_id: o.id ?? null, p_lesson: o.lesson, p_kind: o.kind,
  p_title: o.title, p_description: o.description ?? null,
  p_url: o.url ?? null, p_body: o.body ?? null, p_quiz: o.quiz ?? null,
  p_position: o.position ?? 0, p_duration: o.duration ?? null,
  p_lang: o.lang ?? null, p_official: o.official ?? false,   // 🆕 b271 · والغائبُ لغةُ المادّة (409)
  p_is_graded: o.isGraded ?? false, p_required: o.required ?? false,
  p_visibility: o.visibility ?? 'private' });
/* 🆕 b199 · وسورُ الآيات في النصّ (188): دالّتُها بعد `save_item` لا وسيطٌ فيها، وحارسُها حارسُها.
   refs: [{ surah, from, to }] بترتيب الكتل · و null أو [] تمسحها */
export const saveItemQuran = (id, refs) => db.rpc('save_item_quran', { p_id: id, p_refs: refs });

export const saveUnit = o => db.rpc('save_unit', {
  p_id: o.id ?? null, p_course: o.course,
  p_title: o.title, p_position: o.position ?? 0 });

/* 🆕 b329 · الفصلُ الدراسيّ (436): على الوحدة، وعلى الدرس إن خالف وحدتَه. دالّتان لا معاملٌ في `saveUnit`/`saveLesson` —
   تُنادَيان من مواضعَ شتّى، ونداءٌ لا يمرّر الفصلَ كان سيمحوه. والقيمة 1 · 2 · null (للوحدة «في الفصلين»، وللدرس «مثل الوحدة»). */
export const setUnitTerm   = (id, term) => db.rpc('set_unit_term',   { p_unit: id,   p_term: term ?? null });
export const setLessonTerm = (id, term) => db.rpc('set_lesson_term', { p_lesson: id, p_term: term ?? null });

/* 🆕 b195 · الوحدةُ العابرة (184): يستعيرها مقرَّرٌ آخر بسطرٍ لا بنسخة، وتُحرَّر في بيتها وحده.
   والاستعارةُ القائمة يُنقل موضعُها بالنداء نفسه — `link_unit` تحدّث السطرَ ولا تكرّره،
   وبلا موضعٍ تضعها بعد آخر وحدة. */
export const linkUnit = o => db.rpc('link_unit', {
  p_course: o.course, p_unit: o.unit, p_position: o.position ?? null });
export const unlinkUnit = o => db.rpc('unlink_unit', { p_course: o.course, p_unit: o.unit });

/* 🆕 b196 · البنكُ والنموذج (185): البنكُ للمادّة لا لمقرَّر ويُحرَّر بمحرّر الاختبار نفسه،
   والنموذجُ اختبارٌ في درسٍ سطورُه خاناتٌ من البنوك. والسطورُ دفعةً واحدة بترتيبها
   [{bank, slot, section}] — والقاعدةُ تردّ ما يُفقد النموذجَ المنشورَ جاهزيّتَه كلَّه. */
export const subjectBanks = sid => db.rpc('subject_banks', { p_subject: sid });
export const bankSlots    = bid => db.rpc('bank_slots',    { p_bank: bid });
export const createBank   = o => db.rpc('create_bank', { p_subject: o.subject, p_title: o.title });
export const createForm   = o => db.rpc('create_form', {
  p_subject: o.subject, p_title: o.title, p_minutes: o.minutes ?? 25 });
export const saveFormSlots = (form, rows) =>
  db.rpc('save_form_slots', { p_form: form, p_rows: rows });
export const setPassageGroup = (ids, group) =>
  db.rpc('set_passage_group', { p_ids: ids, p_group: group ?? null });

/* cards — البطاقات: المجموعة تتبع (مادة · صفّ) لا مقرَّراً */
export const subjectDecks = sid => db.rpc('subject_decks', { p_subject: sid });
/* 🆕 165 · بطاقاتُ درسٍ بعينه — من `card_lessons` لا من مجموعةٍ بـ`lesson_id`
   (ذاك العمودُ فارغٌ ولم يُملأ قطّ). وتحمل `note` و`front_image` فسقط
   نداءُ `deck_cards` الثاني الذي كان يُكمّلهما. */
export const lessonCards  = lid => db.rpc('lesson_cards',  { p_lesson: lid });

/* 🆕 b257 · نجومُ المكتبة (224): المجموعُ والكتبُ والكلماتُ المقروءة ونجومُ كلّ كتاب `{ lessons: { id: { read, quiz, cards } } }`.
   والقاعدةُ تكتبها لحظةَ الواقعة — فما يُقرأ بعد التسليم يحمل نجومَه. */
export const myStars = subjectId => db.rpc('my_stars', { p_subject: subjectId });

/* 🆕 b238 · شرطُ الترقية بالنصاب (205) — لكلّ مادّةٍ تدرّجُها بالمستوى (المكتبةُ وIELTS).
   للمصمّم: الشرطُ وكتبُ المقرَّر في رفوفها وتنبيهاتُ الحارس، وكتابتُه (`p_note` سببُ التعديل في السجلّ — به تُقارَن النتائج).
   وللطالب: ما أنجز وما بقي، والمنارة — والحكمُ في القاعدة (`promote_level` تعيد الحساب قبل أن تكتب). */
export const coursePromotion   = cid => db.rpc('course_promotion', { p_course: cid });
export const savePromotionRule = (cid, total, mins, note) => db.rpc('save_promotion_rule', {
  p_course: cid, p_total: total ?? null, p_mins: mins || [], p_note: note || null });
export const levelProgress     = sid => db.rpc('level_progress', { p_subject: sid });
export const promoteLevel      = sid => db.rpc('promote_level',  { p_subject: sid });
export const deckCards    = did => db.rpc('deck_cards',    { p_deck: did });
/* 🆕 b346 · مستودعُ البطاقات ٥ب (471 · `spec-card-banks.md` §٢·٥):
   · `bankCards` بطاقاتُ مادّة المقرَّر بنطاقٍ (course · subject · bank · none · والغائبُ يختاره الخادم) ⇒
     { bank: { id, title, subjects }, write_deck, scope, counts: { course, subject, bank, none }, cards } — وصفُّ البطاقة شكلُ `deck_cards`
     ومعه `deck_id` و`sense`، ودرسُها يحمل `subject_id` و`subject`.
   · `classifyCards` تصنيفُ اللصق قبل حفظه، لا يكتب شيئاً ⇒ [{ rn, front, status: new|same|other|repeat|invalid, matches }].
   · `cardImpact` أين تظهر البطاقة ومن يراجعها ⇒ { subjects: [{ id, name, lessons }], lessons, learners, questions }. */
export const bankCards     = (sid, course, scope = null) =>
  db.rpc('bank_cards', { p_subject: sid, p_course: course ?? null, p_scope: scope });
export const classifyCards = (sid, rows) => db.rpc('classify_cards', { p_subject: sid, p_rows: rows });
export const cardImpact    = id => db.rpc('card_impact', { p_card: id });
export const deleteCard   = id  => db.rpc('delete_card',   { p_id: id });
export const deleteDeck   = id  => db.rpc('delete_deck',   { p_id: id });
export const saveCards    = (did, rows) =>
  db.rpc('save_cards', { p_deck: did, p_rows: rows });
export const saveCard = o => db.rpc('save_card', {
  p_id: o.id ?? null, p_deck: o.deck ?? null,
  p_front: o.front, p_back: o.back,
  p_note: o.note ?? null, p_audio: o.audio ?? null,
  p_image: o.image ?? null, p_lang: o.lang ?? null,   // 🆕 b271 · والغائبُ: لغةُ المادّة إنشاءً، والمخزونُ تعديلاً (409)
  /* 🆕 b135 · صورةُ الوجه (عمودُ `160`، ومعاملُها في `save_card`).
     🔑 والتُّساعيّةُ تستقبل نداءَ الثمانية بقيمةٍ افتراضية — فلا نافذةَ
        عطلٍ بين رفع هذه النسخة ورفع تلك. */
  p_front_image: o.front_image ?? null });
/* 🔑 ولا p_lesson هنا (sql/157): الدرسُ صار على البطاقة، والدالّةُ
   تصيح إن أُرسل — ومعاملٌ يُقبل ولا يُكتب أخطرُ من معاملٍ يُرفض. */
export const saveDeck = o => db.rpc('save_deck', {
  p_id: o.id ?? null, p_title: o.title,
  p_subject: o.subject ?? null, p_level: o.level ?? null,
  p_position: o.position ?? 0 });

/* ── بُعدا البطاقة (157) — الدرسُ أين تظهر، والفرعُ ما نوعُها ──
   دالّتان لكلّ بُعد: استبدالٌ كاملٌ لبطاقةٍ واحدة (تحرير)، ووضعٌ
   أو رفعٌ لدفعةٍ على درسٍ واحد (لصق). */
export const setCardLessons  = (id, ids) =>
  db.rpc('set_card_lessons',  { p_card: id, p_lessons: ids });
export const setCardStrands  = (id, ids) =>
  db.rpc('set_card_strands',  { p_card: id, p_strands: ids });
export const linkCardsLesson = (ids, lesson, on = true) =>
  db.rpc('link_cards_lesson', { p_cards: ids, p_lesson: lesson, p_on: on });
export const linkCardsStrand = (ids, strand, on = true) =>
  db.rpc('link_cards_strand', { p_cards: ids, p_strand: strand, p_on: on });
/* ── السؤالُ يُحيل إلى بطاقته (158) ──
   وبها يعمل مدخلُ التشخيص في `due_cards` المبنيُّ منذ الملفّ `100`.
   ثلاثُ دوالَّ لا واحدة، وكلٌّ تُنادى في وقتٍ مختلف:
     · `quizCardLinks`   مرّةً مع فتح المحرّر — فيعرف كلُّ زرٍّ حالَه.
     · `questionCards`   عند الطلب — قائمةُ مصطلحات درس هذا الاختبار.
     · `linkQuestionCard` بطاقةٌ تُربط، وفارغٌ **يفكّ الربط**.
   ⚠️ ولا تُفتح `saveQuestion` لأجل هذا الحقل: عشرون معاملاً، وفتحُها
      لإضافة واحدٍ مخاطرةٌ تفوق نفعَها (158 · ثابت ①). */
export const quizCardLinks  = qid => db.rpc('quiz_card_links', { p_quiz: qid });
export const questionCards  = qid => db.rpc('question_cards', { p_question: qid });
export const linkQuestionCard = (qid, card = null) =>
  db.rpc('link_question_card', { p_question: qid, p_card: card });

export const saveMyNote     = (id, note) => db.rpc('save_my_note', { p_card: id, p_note: note });
export const dueCards       = (sid, limit, fresh) =>
  db.rpc('due_cards', { p_subject: sid, p_limit: limit ?? 30, p_new: fresh ?? 6 });
export const dueCounts      = () => db.rpc('due_counts');
/* 🆕 b306 · ما يعرضه كلُّ زرِّ تقديرٍ قبل الضغط، وما يعود في الأيام السبعة (sql/432) — قراءةٌ لا كتابة،
   وغيابُها (خطأٌ أو دالّةٌ لم تُطبَّق) لا يوقف شيئاً: الواجهةُ تُسقط الرقمَ وحده */
export const cardIntervals  = ids => db.rpc('card_intervals', { p_cards: ids });
export const cardsForecast  = () => db.rpc('cards_forecast');

/* ── البحث العامّ (107 · 108) ──
   p_limit سقفٌ **لكلّ نوع** لا للمجموع: أربعةُ أنواع ⇒ حتى ٣٢ نتيجة.
   وثمانيةٌ تكفي المجموعةَ الواحدة في لوحةٍ تُقرأ بلمحة ولا تُتصفَّح. */
export const searchAll = (q, n = 8) =>
  db.rpc('search_all', { p_q: q, p_limit: n });
export const addMyCard      = o => db.rpc('add_my_card', {
  p_subject: o.subject, p_front: o.front, p_level: o.level ?? null, p_back: o.back ?? null });
export const subscribeCards = ids => db.rpc('subscribe_cards', { p_card_ids: ids });
export const browseDeck     = id  => db.rpc('browse_deck',     { p_deck: id });
/* 🆕 b347 · ٥ج · بطاقاتُ المادّة للطالب تحت دروسها المفتوحة (472) — بديلُ `subjectDecks` + `browseDeck` في «إضافة كلمة» */
export const subjectCards   = sid => db.rpc('subject_cards',   { p_subject: sid });
export const reviewCard = (id, rating) => db.rpc('review_card', { p_card: id, p_rating: rating });
/* 🆕 b349 · «مجموعاتي» (479 · `spec-card-tags.md`): مجموعاتُ الطالب على بطاقاته، والمجموعةُ للمستودع لا للمادّة (و٣) —
   فالمادّةُ المفتوحة مدخلُ كلّ دالّة والقاعدةُ تشتقّ مستودعَها. وأخطاءُ الطالب تصل بـ`hint` ثابت (tag_name · tag_dup · tag_limit ·
   tag_missing) تترجمه card_sets.js إلى لسان المادّة.
     · `myTags()` بلا مادّة: كلُّ مستودعٍ له فيه مجموعةٌ أو «الأصعب عليك» ⇒ [{ bank, subjects, tags:[{id,name,n}], auto:{key,n}|null }]
     · `myTags(sid, card)`: مستودعُ المادّة وحده، و`has` لكلّ مجموعة إن مُرّرت بطاقة (ورقةُ الجلسة)
     · `tagSessionCards` بحمولة `due_cards` نفسِها ⇒ { cards, count } — فيرسمها openSession بلا فرق
     · `cardTagLinks` قراءةٌ مباشرة بـRLS (الطالبُ يرى روابطَه وحده): أيُّ بطاقات الجلسة في مجموعة — فيتلوّن زرُّها
     · `bankTitles` أسماءُ المستودعات (English · العلوم …) — `decks` مقروءةٌ للطالب بـ`can_see_deck` */
export const myTags          = (sid = null, card = null) => db.rpc('my_tags', { p_subject: sid, p_card: card });
export const saveTag         = (id, sid, name) => db.rpc('save_tag', { p_id: id ?? null, p_subject: sid ?? null, p_name: name });
export const deleteTag       = id => db.rpc('delete_tag', { p_id: id });
export const tagCards        = (tag, ids, on = true) => db.rpc('tag_cards', { p_tag: tag, p_cards: ids, p_on: on });
export const tagSessionCards = (tag, sid, auto = null) => db.rpc('tag_session_cards', { p_tag: tag ?? null, p_subject: sid, p_auto: auto });
export const cardTagLinks    = ids => db.from('card_tag_cards').select('card_id, tag_id').in('card_id', ids);
export const bankTitles      = ids => db.from('decks').select('id, title').in('id', ids);
/* 🆕 b350 · صفحةُ المجموعة (④): روابطُها بـRLS الطالب (أحدثُها أوّلاً) ثمّ نصُّ بطاقاتها بـRLS البطاقات (`can_see_card`) —
   فلا دالّةَ جديدة في القاعدة. والبطاقةُ التي لم يعد يحقّ له رؤيتُها تغيب من القائمة كما تغيب من دروسه */
export const tagCardIds      = tag => db.from('card_tag_cards').select('card_id').eq('tag_id', tag).order('added_at', { ascending: false });
export const cardsById       = ids => db.from('cards').select('id, front, back').in('id', ids);
export const saveGameScore = (sid, pairs, mistakes, seconds) =>
  db.rpc('save_game_score', { p_subject: sid, p_pairs: pairs,
                              p_mistakes: mistakes, p_seconds: seconds });
export const gameBoard = (sid, pairs) => db.rpc('game_board', { p_subject: sid, p_pairs: pairs });
export const practiceCards = (sid, limit) =>
  db.rpc('practice_cards', { p_subject: sid, p_limit: limit ?? 12 });

/* ═══════════ ⑪ الفروع ═══════════ */
export const listStrands  = sid => db.rpc('list_strands',  { p_subject: sid });
export const deleteStrand = id  => db.rpc('delete_strand', { p_id: id });
export const saveStrand = o => db.rpc('save_strand', {
  p_id:      o.id      ?? null,
  p_subject: o.subject ?? null,
  p_parent:  o.parent  ?? null,
  p_code:    o.code,
  p_name:    o.name,
  p_sort:    o.sort ?? 0 });
/* 🆕 b250 · عنوانُ الرفّ في المكتبة (218) — بابٌ مستقلٌّ لا وسيطٌ في `save_strand` (التعليلُ في رأس الملفّ ③).
   والفارغُ يمسحه: «لا لافتة». ⇒ {ok, id, shelf_title} أو {ok:false, error} */
export const setStrandShelfTitle = (id, title) =>
  db.rpc('set_strand_shelf_title', { p_id: id, p_title: title ?? '' });

/* ═══════════ ⑫ أهداف المادة ═══════════ */
// شجرةُ الفهرس بأعدادها في نداءٍ واحد — وبها تُفحص الأهداف لا بأسمائها (143)
export const objectivesTree = sid => db.rpc('objectives_tree', { p_subject: sid });

/* الكاتبُ الوحيد.
   🔴 و`p_remedial` يُعاد كما هو ولا يُسقَط: `save_objective` تكتب
      `remedial_item_id = p_remedial` كتابةً صريحة — فإسقاطُه يُمرّر فارغاً
      **فيمحو وصلَ عنصر العلاج** الذي ربطه إنسانٌ في شاشة المكوّنات، بلا
      شكوى ولا أثر. والنصّان (`evidence` و`remedy_note`) محميّان في القاعدة
      بـcoalesce منذ 141، أمّا هذا فمعرّفٌ ومحوُه فقدُ وصلةٍ لا فقدُ نصّ. */
export const saveObjective = o => db.rpc('save_objective', {
  p_id:          o.id      ?? null,
  p_subject:     o.subject ?? null,
  p_code:        o.code,
  p_name:        o.name,
  p_parent:      o.parent  ?? null,
  p_remedial:    o.remedial ?? null,
  p_scale:       o.scale   ?? null,
  p_strand:      o.strand  ?? null,
  p_evidence:    o.evidence    ?? null,
  p_remedy_note: o.remedy_note ?? null });

/* ═══════════ ⑩ الإدارة ═══════════ */

export const requestTeacherAccess = ({ school, subject, years, note }) =>
  db.rpc('request_teacher_access', {
    p_school: school, p_subject: subject, p_years: years, p_note: note });

export const adminRequests = status => db.rpc('admin_requests', { p_status: status });

export const adminDecide = (id, approve, note) =>
  db.rpc('admin_decide', { p_request: id, p_approve: approve, p_note: note });

/* ═══════════ ⑩-ب لوحة الإدارة — 152 ═══════════
   🔑 والحارس `is_admin()` **في كل دالّة منها، لا في هذه الطبقة**.
      فلو حرست الواجهة لكانت حراسةً تُتخطّى بفتح الطرفية.
   📐 والعقد كما هو: تُعاد استجابة Supabase بحرفها، ومعالجة الخطأ
      في الشاشة. وخمسٌ منها قارئة وثلاثٌ تكتب — والكاتبة تُعيد
      `{ ok, error }` في `data` لا في `error`، فتُقرأ قراءتين. */

export const adminOverview = ()        => db.rpc('admin_overview');
export const adminHealth   = ()        => db.rpc('admin_health');
export const adminCurators = ()        => db.rpc('admin_curators');
export const adminAudit    = (limit)   => db.rpc('admin_audit_list', { p_limit: limit ?? 60 });

export const adminUsers = (q, role) =>
  db.rpc('admin_users', { p_q: q || null, p_role: role || null });

export const adminSetRole = (userId, role, note) =>
  db.rpc('admin_set_role', { p_user: userId, p_role: role, p_note: note || null });

/* `subject = null` ⇒ كل المواد. وهو نطاقٌ لا غياب قيمة — والقاعدة
   تقرؤه كذلك في `coalesce(subject_id, 0)`. */
export const adminSetCurator = (userId, subject, on, note) =>
  db.rpc('admin_set_curator', { p_user: userId, p_subject: subject ?? null,
                                p_on: !!on, p_note: note || null });

export const adminSetTeacherSubjects = (teacherId, subjectIds, note) =>
  db.rpc('admin_set_teacher_subjects', { p_teacher: teacherId,
                                         p_subjects: subjectIds || [],
                                         p_note: note || null });

/* ═══════════ ⑩-ج إدارة المحتوى — 155 ═══════════
   🔑 الهيكلُ فوق الدرس: المقياس والمستوى والمسار والمادّة والمقرَّر
      وكود التشخيص. **وما يُؤلَّف يبقى في المحرّر** — فلا درسَ هنا
      ولا وحدةَ ولا سؤال.
   📐 و`id` فارغٌ ⇒ إنشاء، وإلا تعديل. والردُّ `{ok, id, name}` دائماً. */

export const contentTree = () => db.rpc('content_tree');

export const saveScale = o => db.rpc('save_scale', {
  p_id: o.id ?? null, p_code: o.code, p_name: o.name, p_kind: o.kind,
  p_country: o.country ?? null, p_track: o.track ?? null,
  p_sort: o.sort ?? 0, p_note: o.note ?? null });

export const saveLevel = o => db.rpc('save_level', {
  p_id: o.id ?? null, p_scale: o.scale, p_code: o.code, p_name: o.name,
  p_rank: o.rank, p_min: o.min ?? null, p_max: o.max ?? null, p_note: o.note ?? null });

export const savePath = o => db.rpc('save_path', {
  p_id: o.id ?? null, p_scale: o.scale, p_code: o.code, p_name: o.name,
  p_from_rank: o.fromRank ?? null, p_sort: o.sort ?? 0,
  p_active: o.active ?? true, p_note: o.note ?? null });

/* 🆕 b194 · و`p_stream_label` الكلمةُ التي تسمّي بها المادّةُ شُعبَها للطالب (183).
   ⚠️ **وغيابُها محوٌ لا «بلا تغيير»** — كالمسار في `setMyGrade`: الدالّةُ تكتب الحالةَ
      كاملة. والقاعدةُ تردّ محوَها ما بقيت للمادّة شُعبة («للمادّة شعب، فكلمتها المعروضة لازمة»). */
export const saveSubject = o => db.rpc('save_subject', {
  p_id: o.id ?? null, p_code: o.code, p_name: o.name, p_scale: o.scale ?? null,
  p_family: o.family ?? null, p_placement: o.placement ?? 'profile',
  p_progression: o.progression ?? 'chain', p_active: o.active ?? true,
  p_icon: o.icon ?? null, p_tool: o.tool ?? null,
  p_description: o.description ?? null, p_sort: o.sort ?? 0, p_note: o.note ?? null,
  p_stream_label: o.streamLabel ?? null });

/* ⚠️ و`p_elective_group` نصٌّ والعمودُ `smallint` — التحويلُ في الدالّة
      بتحقُّقٍ صريح (155). فيُرسَل كما كُتب في الحقل، أو `null`.
   🆕 b194 · و`p_stream` شُعبةُ المقرَّر، والفارغُ «لكلّ الشُّعب» (183) — يُكتب في كلّ حفظٍ
      كالمسار، فالنموذجُ يرسل ما في حقله. */
export const saveCourse = o => db.rpc('save_course', {
  p_id: o.id ?? null, p_subject: o.subject, p_level: o.level ?? null,
  p_title: o.title, p_path: o.path ?? null,
  p_elective_group: o.electiveGroup ?? null,
  p_position: o.position ?? 0, p_active: o.active ?? true, p_note: o.note ?? null,
  p_stream: o.stream ?? null });

/* 🆕 b210 · مدى الصفوف على المقرَّر (193) — للمدير وحده، والحدّان الفارغان يمحوانه.
   ⚠️ وليس في `saveCourse`: `save_course` لا تكتب العمودين فيبقى المدى حين يُحفظ غيرُه، وتردّ صفّاً
      يُختار لمقرَّرٍ ذي مدى — فترتيبُ النداءين في نموذج المقرَّر يتبع الصفّ (`admin_content.js`). */
export const setCourseGrades = o => db.rpc('set_course_grades', {
  p_course: o.id, p_min: o.minRank ?? null, p_max: o.maxRank ?? null, p_note: o.note ?? null });

/* 🆕 b194 · شُعبةُ المادّة — إضافةٌ وتعديل (183). والحارسُ `can_curate` في الدالّة لا
   `is_admin`: المشرفُ على المادّة يملك شُعبَها. ولا حذفَ لها — كسائر هذا الباب. */
export const saveStream = o => db.rpc('save_stream', {
  p_id: o.id ?? null, p_subject: o.subject, p_code: o.code, p_name: o.name,
  p_hint: o.hint ?? null, p_sort: o.sort ?? 0, p_note: o.note ?? null });

export const saveDxCode = o => db.rpc('save_dx_code', {
  p_code: o.code, p_name: o.name, p_remedy: o.remedy ?? null,
  p_family: o.family ?? null, p_student_note: o.studentNote ?? null,
  p_note: o.note ?? null });

/* ═══════════ ⑦ الوسائط ═══════════ */
/* 📐 العقد: المقطع الأول من المفتاح هو اسم المخزن.
     "audio/l1-a1.mp3"  ⇒  المخزن audio · المسار l1-a1.mp3
   فمخزنٌ جديد (img · docs) لا يحتاج تعديلاً هنا. */
const KEY_RX = /^([a-z0-9][a-z0-9-]*)\/(.+)$/;

export function publicUrl(key){
  const m = KEY_RX.exec(key || "");
  if(!m){ console.warn("[media] مفتاح بلا مخزن:", key); return null; }
  return db.storage.from(m[1]).getPublicUrl(m[2]).data.publicUrl;
}
/* الرفع — نقطة الاختناق الوحيدة نحو المخزنين.
   🆕 b161 · والمفتاحُ يقول أين: `r2:audio/…` ⇒ Cloudflare R2 (uploadR2 أدناه)،
      وبلا وسم ⇒ Supabase كما كان. والوسمُ يُبنى في media.js (UPLOAD_TO).
   ⚠️ upsert:false عمداً — **وحجّته غير التي كانت مكتوبة هنا.**
      كان هنا «سياسة storage لا تسمح بـupdate أصلاً»، وقِيست السياساتُ
      في `b136` فإذا `audio_update` و`img_update` قائمتان وتأذنان للمدير.
      ⇒ الطمسُ **ممكنٌ** تقنياً، فمنعُه هنا قرارٌ لا وصفٌ لقيدٍ خارجيّ:
      تصادمٌ (احتمالُه في ملياريّ) يصير خطأً ظاهراً لا طمساً صامتاً
      لوسيطٍ قد يكون مستعملاً في بطاقةٍ أو سؤالٍ آخر.
      ونظيرُه في R2 `If-None-Match: *` موقَّعاً — فيُردّ الطمسُ بـ`412`. */
export async function uploadMedia(key, file){
  if(String(key || "").startsWith("r2:")) return uploadR2(key, file);
  const m = KEY_RX.exec(key || "");
  if(!m) return { error: { message: "مفتاح بلا مخزن: " + key } };
  const { error } = await db.storage.from(m[1]).upload(m[2], file, {
    contentType: file.type || 'audio/mpeg',
    upsert: false
  });
  return { error };
}

/* 🆕 b161 · الرفعُ إلى R2 — خطوتان: توقيعٌ من الدالّة الطرفيّة، ثمّ PUT مباشرة.
   العقد كعقد uploadMedia: { error } — و`error.status` رمزُ الردّ حين يُعرف.

   📐 لماذا لا يمرّ الملفُّ بالدالّة: الدالّةُ تتحقّق وتوقّع ثمّ تنسحب، فلا
      تُحمَّل ميغابايتاتٍ لا حاجةَ لها بها، ولا يقف الرفعُ على حدّ جسمها.
   🔴 والفشلُ في PUT لا يُعرف رمزُه دائماً — **قِيس (٢١ أكتوبر):** R2 يردّ
      التوقيعَ المخالف (نوعاً أو حجماً) **بلا ترويسات CORS**، فلا يرى المتصفّح
      `403` بل `TypeError`. ⇒ الرسالةُ لا تتّكئ على الرمز، والمفتاحُ لا يُكتب
      في الحقل إلا بعد `200` (upload.js). أمّا `412` فردُّه يحمل CORS فيُقرأ.
   🔒 والحراسةُ هناك لا هنا: `can_upload_media()` بهويّة المستدعي في الدالّة،
      والنوعُ والحجمُ موقَّعان. فما في هذه الدالّة راحةٌ لا حراسة. */
async function uploadR2(key, file){
  const { data, error } = await db.functions.invoke('r2-sign', { body: { key, size: file.size } });
  if(error){
    /* ردُّ الدالّة بالعربية في جسمه ({ error }) — يُقرأ ليُعرض كما هو. */
    let message = error.message, status = error.context?.status;
    try { const j = await error.context?.json?.(); if(j?.error) message = j.error; } catch(e){}
    return { error: { message, status } };
  }
  /* الدالّةُ تُرجع المفتاحَ موسوماً — ومفتاحٌ غيرُ المطلوب يُكتب في الحقل
     فيُحيل إلى ملفٍّ لم يُرفع. فيُقارَن ولا يُفترض. */
  if(!data?.url || data.key !== key)
    return { error: { message: "ردٌّ غير متوقَّع من الدالّة: " + (data?.key || "بلا رابط") } };

  try{
    const r = await fetch(data.url, { method: "PUT", headers: data.headers, body: file });
    if(r.ok) return { error: null };
    return { error: { message: "R2 " + r.status, status: r.status } };
  }catch(e){
    return { error: { message: "رُدّ الطلبُ أو انقطع الاتصال", status: 0 } };
  }
}

/* ═══════════ ⑧ التحليلات — 85 · 86 · 87 ═══════════
   ⚠️ الثلاث `security invoker`: RLS هي التي تفصل المعلّم عن المدير
      عن الطالب. فلا تُمرَّر هنا معرّفات «للتصفية» ظنّاً أنها حماية. */

export const studentPerformance = (uid, subjectId, strandId) =>
  db.rpc('student_performance', { p_student: uid       || null,
                                  p_subject: subjectId || null,
                                  p_strand:  strandId  || null });

export const cohortPerformance = (levelId, subjectId) =>
  db.rpc('cohort_performance', { p_level_id:   levelId   || null,
                                 p_subject_id: subjectId || null });

export const studentsOverview = (levelId, subjectId, search) =>
  db.rpc('students_overview', { p_level_id:   levelId   || null,
                                p_subject_id: subjectId || null,
                                p_search:     search    || null,
                                p_limit:      100 });
export const studentDx = (uid, subjectId) =>
  db.rpc('student_dx', { p_student: uid || null, p_subject: subjectId || null });

export const quizDetail = (quizId, uid) =>
  db.rpc('quiz_detail', { p_quiz: quizId, p_student: uid || null });

/* ═══════════ ⑨ منضدةُ مراجعة المكتبة — 433 · b309 ═══════════
   الحارسُ في القاعدة (`can_curate`) — المديرُ ومنسّقُ المكتبة — فلا يُكرَّر هنا.
   🔑 والاعتمادُ يحمل بصمةَ الكتاب كما فُتح (`print`): إن تغيّر بين الفتح والاعتماد
      رُدَّ بـ`stale` ولم يُعتمد ما لم يُرَ. و`status = null` يمسح المراجعة. */
export const libraryDesk      = subject => db.rpc('library_desk',      { p_subject: subject });
export const libraryDeskBook  = id      => db.rpc('library_desk_book', { p_lesson: id });
export const libraryReviewSet = (id, status, note = null, print = null) =>
  db.rpc('library_review_set', { p_lesson: id, p_status: status, p_note: note, p_print: print });
export const librarySaveText   = (item, body) => db.rpc('library_save_text',    { p_item: item, p_body: body });
export const libraryTextVersion = id           => db.rpc('library_text_version', { p_id: id });
export const libraryRenameBook = (id, title)   => db.rpc('library_rename_book',  { p_lesson: id, p_title: title });
export const libraryPublishApproved = course   => db.rpc('library_publish_approved', { p_course: course });
/* كـ`removeLesson`: الأوّلُ يعرض ما يُزال، والثاني (`confirm`) ينفّذ — ومعه بطاقاتُ الكتاب الخاصّة */
export const libraryRemoveBook = (id, confirm = false) =>
  db.rpc('library_remove_book', { p_lesson: id, p_confirm: confirm });
