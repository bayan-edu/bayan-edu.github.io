/* ══════════════════════════════════════════════════════════
   بيان — الدالّة الطرفيّة r2-sign
   توقيعُ رابطِ رفعٍ إلى Cloudflare R2 لمؤلّفٍ مأذون. والحجّةُ كاملةً
   في رأس core.js، وهنا الغلافُ وحده: CORS · الصلاحية · الأسرار.

   📞 النداء (من api.js وحدها):
        db.functions.invoke('r2-sign', { body: { key, size } })
      ⇒ { key: 'r2:audio/…', url, headers, expires_in }
      ثمّ:  fetch(url, { method: 'PUT', headers, body: file })

   🆕 388 · **ونداءُ اللقطة** (لكلّ قارئٍ في مقرَّره — لا للمؤلّف وحده):
        db.functions.invoke('r2-sign', { body: { shelf: مقرَّر, missing?: true } })
      ⇒ صالحةٌ: { key, fresh: true[, wait] }  ·  بُنيت: { key, text, url, headers, expires_in }
      ثمّ:  ارسم من `text`، و fetch(url, { method: 'PUT', headers, body: text }) في الخلفيّة
      والحارسُ هنا `library_shelf_build` بهويّة المستدعي (`388`) لا `can_upload_media`:
      القارئُ لا يختار شيئاً — المكانُ والبايتاتُ من القاعدة (التعليلُ في core.js).

   🔑 الأسرارُ في Supabase (Edge Functions ← Secrets) لا في المستودع:
        R2_ACCOUNT_ID · R2_ACCESS_KEY_ID · R2_SECRET_ACCESS_KEY
        R2_BUCKET (اختياريّ · الافتراض bayan-media)
      ومفتاحُ R2 مقصورٌ على المخزن `bayan-media` بصلاحية Object Read & Write.

   🔒 الصلاحية: `can_upload_media()` بهويّة المستدعي نفسِه (ترويسةُ
      Authorization تُمرَّر كما هي) — فلا مسطرةَ ثانية تفترق عن مسطرة
      مخازن Supabase. **وتُنادى قبل الأسرار والتوقيع** (🆕 388 · والجسمُ قبلها
      ليُعرف الفرع — وقراءتُه لا تكشف شيئاً).
   🔴 و`verify_jwt` لا يكفي وحده — قِيس (٢١ أكتوبر): طلبٌ **بلا ترويسة
      Authorization** ومعه المفتاحُ العامّ وحده بلغ الكودَ (البوّابةُ تقبله
      بدور `anon`). وكان هنا «لا يبلغ الكودَ طلبٌ بلا جلسة» — **وصفٌ كاذبٌ
      صُحّح بالقياس.** فالحارسُ الحقّ هو `can_upload_media()`: ممنوحةٌ
      لـ`authenticated` وحده (`169`)، فالزائرُ يُردّ بـ`403` قبل أن يُقرأ شيء.
   ══════════════════════════════════════════════════════════ */
import { AwsClient } from 'npm:aws4fetch@1.0.20';
import { createClient } from 'npm:@supabase/supabase-js@2';
import { check, presign, EXPIRES, checkShelf, shelfPlan } from './core.js';

/* الأصلان اللذان تُخدَم منهما الواجهة — والنطاقُ الرسميّ أوّلاً. */
const ORIGINS = ['https://bayanclass.com', 'https://www.bayanclass.com', 'https://bayan-edu.github.io'];

const cors = (req: Request) => {
  const o = req.headers.get('Origin') ?? '';
  return {
    'Access-Control-Allow-Origin': ORIGINS.includes(o) ? o : ORIGINS[0],
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Vary': 'Origin',
  };
};

const reply = (req: Request, status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status, headers: { ...cors(req), 'Content-Type': 'application/json; charset=utf-8' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(req) });
  if (req.method !== 'POST') return reply(req, 405, { error: 'POST وحده' });

  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, {
    global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } },
    auth:   { persistSession: false, autoRefreshToken: false },
  });

  /* 🆕 388 · الجسمُ أوّلاً ليُعرف الفرع — وقراءتُه لا تكشف شيئاً: لا سرَّ يُقرأ ولا توقيعَ قبل حارس فرعه. */
  let body: unknown;
  try { body = await req.json(); } catch { return reply(req, 400, { error: 'جسمُ الطلب ليس JSON' }); }

  const env = {
    accountId:       Deno.env.get('R2_ACCOUNT_ID'),
    accessKeyId:     Deno.env.get('R2_ACCESS_KEY_ID'),
    secretAccessKey: Deno.env.get('R2_SECRET_ACCESS_KEY'),
    bucket:          Deno.env.get('R2_BUCKET') || 'bayan-media',
  };
  const noSecrets = () => !env.accountId || !env.accessKeyId || !env.secretAccessKey;

  /* ══ فرعُ اللقطة — الحارسُ البنّاءُ نفسُه بهويّة القارئ ══ */
  if (body && typeof body === 'object' && 'shelf' in body) {
    const q = checkShelf(body);
    if ('error' in q) return reply(req, q.status, { error: q.error });

    const { data: b, error: failed } = await db.rpc('library_shelf_build', { p_course: q.course, p_missing: q.missing });
    if (failed) return reply(req, 403, { error: 'تعذّر بناءُ اللقطة', code: failed.code });
    if (b?.ok !== true) return reply(req, b?.busy ? 409 : 403, { error: b?.error ?? 'تعذّر بناءُ اللقطة', busy: !!b?.busy });
    if (b.fresh === true) return reply(req, 200, { key: b.key, fresh: true, wait: !!b.wait });   // صالحةٌ: تُقرأ من R2

    const p = shelfPlan(b, q.course);
    if ('error' in p) return reply(req, p.status, { error: p.error });
    if (noSecrets()) return reply(req, 500, { error: 'أسرارُ R2 لم تُضبط في الدالّة' });

    const s = await presign(AwsClient, env, p);
    return reply(req, 200, { key: p.key, text: p.text, url: s.url, headers: s.headers, expires_in: EXPIRES });
  }

  /* ══ فرعُ الوسائط — الصلاحيةُ قبل الأسرار والتوقيع ══
     فالزائرُ لا يعرف حتى أنّ للدالّة أسراراً، والمؤلّفُ غيرُ المأذون لا يبلغ الفحص. */
  const { data: allowed, error: denied } = await db.rpc('can_upload_media');
  if (denied) return reply(req, 403, { error: 'تعذّر التحقّق من الصلاحية', code: denied.code });
  if (allowed !== true) return reply(req, 403, { error: 'الرفعُ للمؤلّفين المأذونين وحدهم' });

  /* صاخبٌ لا صامت: دالّةٌ بلا أسرارها تقول ذلك باسمه — للمأذون وحده. */
  if (noSecrets()) return reply(req, 500, { error: 'أسرارُ R2 لم تُضبط في الدالّة' });

  const c = check(body);
  if ('error' in c) return reply(req, c.status, { error: c.error });

  const s = await presign(AwsClient, env, c);
  return reply(req, 200, { key: c.key, url: s.url, headers: s.headers, expires_in: EXPIRES });
});
