/* ══════════════════════════════════════════════════════════
   بيان — r2-sign · core.js
   المنطقُ النقيّ للدالّة الطرفيّة: لا Deno ولا شبكة ولا سرّ.
   فيُقاس في node كما يُشحن (`node tools/r2_sign.test.mjs`).

   لماذا دالّةٌ طرفيّة أصلاً (قرارُ المالك · ٢٠ أكتوبر):
     الرفعُ إلى R2 يقتضي توقيعاً بمفتاحٍ سرّيّ، والسرُّ لا يسكن
     المتصفّح. فالدالّةُ تتحقّق من الصلاحية بـ`can_upload_media()`
     — الحارسُ نفسُه الذي يحرس مخازن Supabase — ثمّ تُسلّم المتصفّحَ
     رابطاً موقَّعاً لملفٍّ واحدٍ بعينه، يرفع إليه مباشرةً ويموت بعد
     دقائق. فلا يمرّ الملفُّ بالدالّة، ولا يرى المتصفّحُ السرّ.

   🆕 388 · **وفرعٌ ثانٍ للّقطة** (`checkShelf` · `shelfPlan` أسفل الفحص): المكانُ والبايتاتُ
      من القاعدة لا من المتصفّح — التعليلُ عنده.

   🔒 وما يُوقَّع (فتردّه R2 إن خالفه المتصفّح — `403`):
        · المسارُ بعينه          — لا يُرفع إلى غيره
        · `Content-Type`         — تقرّره الدالّةُ من اللاحقة لا المتصفّح
        · `Content-Length`       — الحجمُ المُعلَن، فلا يُرفع أكبرُ منه
        · `If-None-Match: *`     — لا يُطمَس ملفٌّ قائم (`412`)، نظيرُ
                                   `upsert:false` في `api.js`
   ══════════════════════════════════════════════════════════ */

/* المدّة: تُفحص عند بدء الرفع لا عند تمامه، والصوتُ ١٠ م.ب على شبكةٍ
   ضعيفة يبدأ في ثوانٍ. وعشرُ دقائق تتّسع لتأخّرِ المؤلّف بين التوقيع
   والرفع، ولا تُبقي الرابطَ صالحاً زمناً يُغري. */
export const EXPIRES = 600;

/* 📐 المسطرةُ مسطرةُ `js/media.js` حرفاً — `AUDIO_EXT`/`AUDIO_MAX_MB`
   و`IMG_EXT`/`IMG_MAX_MB` — والأنواعُ أنواعُ مخزنَي Supabase.
   ⚠️ ومسطرتان تفترقان: حدٌّ هنا أضيقُ من media.js يردّ ما قبلته
      الشاشة بعد الانتظار، وأوسعُ يقبل ما لا تقبله. فإن تغيّر أحدُهما
      تغيّرا معاً. (والقياسُ يقرأ media.js ويقارن — لا يثق بهذا التعليق.)
   📐 والفيديو غائبٌ عمداً: يدخل مع مشغّله، لا قبله. */
export const RULES = Object.freeze({
  audio: { maxMb: 10, types: { mp3: 'audio/mpeg', m4a: 'audio/mp4', ogg: 'audio/ogg',
                               wav: 'audio/wav',  aac: 'audio/aac' } },
  img:   { maxMb: 2,  types: { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg',
                               webp: 'image/webp' } },
});

/* شكلُ المفتاح كما تبنيه `mediaKey` في media.js:
     مجلّد/نطاق-ستُّ خاناتٍ.لاحقة   والنطاقُ [a-z0-9]{1,8} بعد تطهيره
   والوسمُ `r2:` مقبولٌ ومنزوع: المسارُ في المخزن هو المفتاحُ بلا وسمه.
   ⇒ لا `..` ولا `/` زائدة ولا حرفٌ كبير ولا مسافة — المسطرةُ تمنعها بنيةً. */
export const KEY_RX = /^(?:r2:)?([a-z]+)\/([a-z0-9]{1,8})-([a-z0-9]{6})\.([a-z0-9]{2,4})$/;

/**
 * يفحص طلبَ التوقيع. العقد: { path, type, size, key } أو { error, status }.
 * الحجمُ يُعلنه المتصفّح (file.size) ويُوقَّع، فلا يُرفع غيرُه.
 */
export function check(body){
  const raw = String(body?.key ?? '');
  const m = KEY_RX.exec(raw);
  if(!m) return { error: 'مفتاحٌ بغير مسطرة media.js', status: 400 };

  const [, folder, , , ext] = m;
  const rule = RULES[folder];
  if(!rule) return { error: `مجلّدٌ غير مأذون: ${folder}`, status: 400 };

  const type = rule.types[ext];
  if(!type) return { error: `صيغةٌ غير مقبولة في ${folder}: ${ext}`, status: 400 };

  const size = Number(body?.size);
  if(!Number.isInteger(size) || size < 1) return { error: 'حجمٌ غير صالح', status: 400 };
  if(size > rule.maxMb * 1048576)
    return { error: `الملفّ أكبر من حدّ ${folder} (${rule.maxMb} م.ب)`, status: 413 };

  const path = raw.replace(/^r2:/, '');
  return { path, type, size, key: 'r2:' + path };
}

/* ══ 🆕 388 · لقطةُ الرفوف — فرعٌ ثانٍ (spec-library-snapshot.md §٢-د) ══════════════
   الوسائطُ أعلاه: المتصفّحُ يختار الملفَّ ومكانَه، والحارسُ `can_upload_media`.
   وهنا عكسُه: **المكانُ والبايتاتُ من القاعدة** (`library_shelf_build` بهويّة القارئ —
   والحارسُ أنّ المقرَّرَ مقرَّرُه)، والمتصفّحُ ساعٍ يحمل ما لا يملك تغييرَه:
        · المسارُ بعينه                     — مشتقٌّ من بصمة المحتوى
        · `Content-MD5` من بصمة القاعدة      — جسمٌ آخر يردّه R2
        · `Content-Length`                   — حجمُ النصّ بالبايت
        · `If-None-Match: *`                 — لا يُطمس ملفٌّ قائم
        · `Cache-Control` سنةً `immutable`   — المفتاحُ بصمةٌ فلا قِدَمَ في الذاكرة
   فلا يمرّ هذا الفرعُ بـRULES ولا بمسطرة media.js: المجلّدُ `lib` غائبٌ عنها عمداً، فالرافعُ
   المأذونُ للوسائط لا يكتب لقطةً بيده (ويقيسه الفحصُ ① في tools/r2_sign.test.mjs). */
export const SHELF_RX    = /^r2:lib\/c([0-9]{1,7})-([0-9a-f]{6})\.json$/;
export const SHELF_TYPE  = 'application/json; charset=utf-8';
export const SHELF_CACHE = 'public, max-age=31536000, immutable';
export const SHELF_MAX   = 2 * 1048576;          // أكبرُ لقطةٍ اليوم ٥٦ ك.ب — والحدُّ صمّامٌ لا مسطرة

/** طلبُ المتصفّح: { shelf: مقرَّر, missing?: true } ⇒ { course, missing } أو { error, status }. */
export function checkShelf(body){
  const course = body?.shelf;
  if(!Number.isInteger(course) || course < 1 || course > 9999999)
    return { error: 'رقمُ المقرَّر غير صالح', status: 400 };
  return { course, missing: body?.missing === true };
}

/**
 * ردُّ القاعدة (`library_shelf_build`) حين بنت ⇒ ما يُوقَّع: { path, type, size, md5, cache, key, text }.
 * لا يثق بالردّ ثقةً عمياء: المفتاحُ على المسطرة، ومقرَّرُه المطلوبُ نفسُه، وبصمتُه أوّلُ البصمة،
 * والحجمُ حجمُ النصّ بالبايت. فخللٌ بين القاعدة والدالّة يُقال هنا لا عند R2.
 */
export function shelfPlan(build, course){
  if(!build || build.ok !== true || build.fresh !== false)
    return { error: 'ردُّ البناء ليس بناءً', status: 500 };
  const m = SHELF_RX.exec(String(build.key ?? ''));
  const md5 = String(build.md5 ?? '');
  const text = build.text;
  if(!m || Number(m[1]) !== course)                 return { error: 'مفتاحُ اللقطة لا يوافق المقرَّر', status: 500 };
  if(!/^[0-9a-f]{32}$/.test(md5) || m[2] !== md5.slice(0, 6))
                                                    return { error: 'بصمةُ اللقطة لا توافق مفتاحَها', status: 500 };
  if(typeof text !== 'string')                      return { error: 'اللقطةُ بلا نصّ', status: 500 };
  const size = new TextEncoder().encode(text).length;
  if(size !== build.size)                           return { error: 'حجمُ اللقطة لا يوافق نصَّها', status: 500 };
  if(size > SHELF_MAX)                              return { error: 'اللقطةُ أكبرُ من الحدّ', status: 413 };
  const b64 = String(build.md5_b64 ?? '');
  if(b64 !== hexToBase64(md5))                      return { error: 'البصمتان لا تتّفقان', status: 500 };
  return { path: build.key.replace(/^r2:/, ''), type: SHELF_TYPE, size, md5: b64, cache: SHELF_CACHE,
           key: build.key, text };
}

/* البصمةُ ستّ عشرةَ بايتاً: سداسيّةٌ من القاعدة، وبترميز base64 في الترويسة (Content-MD5) */
function hexToBase64(hex){
  let bin = '';
  for(let i = 0; i < hex.length; i += 2) bin += String.fromCharCode(parseInt(hex.slice(i, i + 2), 16));
  return btoa(bin);
}

/**
 * يوقّع رابطَ رفعٍ لملفٍّ واحد. `AwsClient` يُمرَّر ولا يُستورد: الدالّةُ
 * تمرّر `npm:aws4fetch` والقياسُ يمرّر نسختَه — فالمنطقُ واحدٌ في البيئتين.
 * @returns {{ url: string, headers: Record<string,string> }}
 *   `headers` ما يجب أن يرسله المتصفّح بأعيانه. و`Content-Length`
 *   ليس منها: يضعه المتصفّحُ وحده من حجم الملفّ، ولا يُكتب يدوياً.
 */
export async function presign(AwsClient, env, { path, type, size, md5, cache }, opts = {}){
  const client = new AwsClient({ accessKeyId: env.accessKeyId, secretAccessKey: env.secretAccessKey,
                                 service: 's3', region: 'auto' });
  const url = new URL(`https://${env.accountId}.r2.cloudflarestorage.com/${env.bucket}/${path}`);
  url.searchParams.set('X-Amz-Expires', String(opts.expires ?? EXPIRES));

  const send = { 'Content-Type': type, 'If-None-Match': '*' };
  /* 🆕 388 · للّقطة وحدها: البصمةُ والذاكرةُ تُوقَّعان معاً (`allHeaders`)، فحذفُ إحداهما أو تغييرُها يُسقط التوقيع.
     والوسائطُ بلاهما كما كانت — ترويساتُها الموقَّعة أربعٌ لم تتغيّر (القياسُ ③). */
  if(md5)   send['Content-MD5']   = md5;
  if(cache) send['Cache-Control'] = cache;
  const signed = await client.sign(
    new Request(url, { method: 'PUT', headers: { ...send, 'Content-Length': String(size) } }),
    { aws: { signQuery: true, allHeaders: true, ...(opts.datetime ? { datetime: opts.datetime } : {}) } });

  return { url: signed.url, headers: send };
}
