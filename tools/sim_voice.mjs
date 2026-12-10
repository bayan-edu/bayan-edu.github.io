/* ══════════════════════════════════════════════════════════
   بيان — tools/sim_voice.mjs · صوتُ الإرشاد في المحاكيات (أداةٌ لا تُنشر)

   المحاكي صفحةٌ مستقلّةٌ في `sims/`، وإرشادُه الصوتيّ ملفّاتٌ ثابتةٌ بجانبه — لا دالّةُ `tts`: تلك للمؤلّفين من داخل المنصّة
   وتكتب في R2 بحارسها، وهذه مادّةٌ مؤلَّفةٌ تُرفع مع المحاكي في المستودع كما يُرفع هو.

   المجلّدُ فيه `script.js` (يُسنِد `window.‹اسم› = { voice, model, language, prompt, clips: { مفتاح: { show, say } } }`)،
   ومنه تُولَّد `‹المفتاح›.mp3` وتُختم في `manifest.json` ببصمة ما أُرسل (النصُّ المشكول والصوتُ والنموذجُ واللهجةُ والتوجيه):
      node --env-file=.env.local tools/sim_voice.mjs sims/ph-water-voice              ← يولّد ما نقص أو تغيّر نصُّه، وحده
      node --env-file=.env.local tools/sim_voice.mjs sims/ph-water-voice --only i1,r2 ← يعيد هذين وإن لم يتغيّرا
      node tools/sim_voice.mjs sims/ph-water-voice --check                             ← بلا شبكة: أكلُّ مقطعٍ صوتُه نصُّه؟
   🔑 **و`--check` يصيح ولا يُصلح:** نصٌّ عُدّل بعد توليد صوته يُسمع قديماً تحت شرحٍ جديد — وذاك الصامتُ الذي يُصدَّق
      (AGENTS ⑤). ومقطعٌ بلا نصّ (يتيم) يصيح كذلك.
   🔑 الدخولُ بحساب الخدمة (`GOOGLE_SA_FILE` في `.env.local` — يُقرأ ولا يُطبع منه شيء)، والطلبُ والردُّ بمنطق `tts` نفسِه
      (`ttsRequest` لا · فالتوجيهُ هنا توجيهُ المحاكي، و`readTts` نعم: يفكّ الصوت ويقيس مدّته من إطاراته).
   🔑 **محرّكان، يختارهما اسمُ الصوت:** اسمٌ كاملٌ من Chirp 3 HD (`ar-XA-Chirp3-HD-Sulafat`) يُرسَل نصُّه وحده بلا توجيهٍ
      ولا نموذج — فالنصُّ نفسُه هو ما يُقال، واللهجةُ تُكتب فيه. واسمٌ مجرّد (`Sulafat`) يذهب إلى `gemini-2.5-flash-tts` مع `prompt`.
   ⚠️ حصّةُ `gemini-2.5-flash-tts` نحو عشرة طلباتٍ في الدقيقة (قِيس ٢٨ أكتوبر — `core.js` عند `retryable`) ⇒ طلبٌ كلَّ ٦٫٥ ثانية،
      و429/503 يُعادان بما تقوله Google.
   ══════════════════════════════════════════════════════════ */
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';
import { runInNewContext } from 'node:vm';
import { post, parse, okStatus, saToken } from './google.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const T = await import(pathToFileURL(join(ROOT, 'supabase/functions/tts/core.js')));

const args = process.argv.slice(2);
const dirArg = args.find(a => !a.startsWith('--') && !args[args.indexOf(a) - 1]?.startsWith('--only'));
if(!dirArg){ console.error('usage: node tools/sim_voice.mjs <sims/folder> [--check] [--only k1,k2]'); process.exit(2); }
const DIR = resolve(ROOT, dirArg);
const CHECK = args.includes('--check');
const onlyAt = args.indexOf('--only');
const ONLY = onlyAt >= 0 ? new Set(String(args[onlyAt + 1] || '').split(',').filter(Boolean)) : null;

/* ── النصّ: يُنفَّذ الملفّ في سياقٍ معزول له `window` وحدها، ويُؤخذ أوّلُ ما أسنده وفيه `clips` ── */
const ctx = { window: {} };
runInNewContext(readFileSync(join(DIR, 'script.js'), 'utf8'), ctx, { filename: 'script.js' });
const S = Object.values(ctx.window).find(v => v && typeof v === 'object' && v.clips);
if(!S) throw new Error('script.js assigns no window.* object with clips');
const CHIRP = /-Chirp3-HD-/.test(S.voice || '');
for(const k of CHIRP ? ['voice', 'language'] : ['voice', 'model', 'language', 'prompt'])
  if(typeof S[k] !== 'string' || !S[k]) throw new Error(`script.js: missing ${k}`);
if(CHIRP && (S.prompt || S.model)) throw new Error('script.js: a Chirp 3 HD voice takes no prompt or model — the text is all it reads');
const KEY_RX = /^[a-z][a-z0-9_]{0,31}$/;
const clips = Object.entries(S.clips);
for(const [k, c] of clips){
  if(!KEY_RX.test(k)) throw new Error(`bad clip key «${k}» — it becomes a file name`);
  if(typeof c.say !== 'string' || !c.say.trim() || typeof c.show !== 'string' || !c.show.trim())
    throw new Error(`clip ${k}: say and show are both required`);
}
if(ONLY) for(const k of ONLY) if(!S.clips[k]) throw new Error(`--only: no clip «${k}»`);

const hashOf = c => createHash('sha256')
  .update(JSON.stringify({ say: c.say, voice: S.voice, model: S.model, language: S.language, prompt: S.prompt }))
  .digest('hex').slice(0, 16);

const MAN = join(DIR, 'manifest.json');
const man = existsSync(MAN) ? JSON.parse(readFileSync(MAN, 'utf8')) : { clips: {} };
man.clips ??= {};

/* ── الفحص: بلا شبكة ── */
function audit(){
  const bad = [];
  for(const [k, c] of clips){
    const m = man.clips[k], file = join(DIR, `${k}.mp3`);
    if(!existsSync(file)) bad.push(`${k}: no ${k}.mp3`);
    else if(!m) bad.push(`${k}: mp3 without a manifest entry`);
    else if(m.hash !== hashOf(c)) bad.push(`${k}: the text changed after its voice was made`);
    else if(readFileSync(file).length !== m.bytes) bad.push(`${k}: ${k}.mp3 is not the file that was made`);
  }
  const known = new Set(clips.map(([k]) => k));
  for(const f of readdirSync(DIR).filter(f => f.endsWith('.mp3')))
    if(!known.has(f.slice(0, -4))) bad.push(`${f}: orphan — no clip in script.js`);
  for(const k of Object.keys(man.clips)) if(!known.has(k)) bad.push(`manifest: «${k}» has no clip`);
  return bad;
}

if(CHECK){
  const bad = audit();
  const total = Object.values(man.clips).reduce((a, m) => a + (m.ms || 0), 0);
  if(bad.length){ console.error(`✗ ${bad.length} problem(s):\n  ` + bad.join('\n  ')); process.exit(1); }
  console.log(`✓ ${clips.length} clips · each voice matches its text · ${(total / 1000).toFixed(1)} s in all`);
  process.exit(0);
}

/* ── التوليد ── */
const todo = clips.filter(([k, c]) => ONLY ? ONLY.has(k)
  : !existsSync(join(DIR, `${k}.mp3`)) || man.clips[k]?.hash !== hashOf(c));
if(!todo.length){ console.log('nothing to make — every clip matches its text'); process.exit(0); }
if(!process.env.GOOGLE_SA_FILE) throw new Error('GOOGLE_SA_FILE is not set — run with --env-file=.env.local');

const { token } = await saToken(process.env.GOOGLE_SA_FILE);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const GAP = CHIRP ? 400 : 6500;
let last = 0;

console.log(`${todo.length} clip(s) · ${S.voice} · ${CHIRP ? 'Chirp 3 HD' : S.model} · ${S.language}`);
for(const [k, c] of todo){
  const body = JSON.stringify(CHIRP
    ? { input: { text: c.say }, voice: { languageCode: S.language, name: S.voice }, audioConfig: { audioEncoding: 'MP3' } }
    : { input: { prompt: S.prompt, text: c.say },
        voice: { languageCode: S.language, name: S.voice, model_name: S.model },
        audioConfig: { audioEncoding: 'MP3' } });
  let out = null;
  for(let attempt = 0; attempt < 5 && !out; attempt++){
    const wait = last + GAP - Date.now();
    if(wait > 0) await sleep(wait);
    last = Date.now();
    let res;
    try { res = await post(T.TTS.endpoint, { authorization: `Bearer ${token}`, 'content-type': 'application/json' }, body); }
    catch(e){ console.warn(`  ${k}: ${e.message} — retrying`); await sleep(T.backoffMs(attempt)); continue; }
    const json = parse(res.text);
    if(okStatus(res.status)){
      const r = T.readTts(json);
      if(r.error) throw new Error(`${k}: ${r.error}`);
      out = r;
    } else if(T.retryable(res.status)){
      console.warn(`  ${k}: ${res.status} — waiting`); await sleep(T.backoffMs(attempt));
    } else throw new Error(`${k}: ${T.googleError(res.status, json, res.text)}`);
  }
  if(!out) throw new Error(`${k}: gave up after 5 attempts`);
  writeFileSync(join(DIR, `${k}.mp3`), out.bytes);
  man.clips[k] = { hash: hashOf(c), ms: out.ms, bytes: out.bytes.length };
  /* يُكتب بعد كلّ مقطع: انقطاعٌ في منتصف الطريق لا يُضيّع ما وُلّد */
  writeFileSync(MAN, JSON.stringify({ voice: S.voice, model: S.model, language: S.language,
    clips: Object.fromEntries(Object.entries(man.clips).sort(([a], [b]) => a.localeCompare(b))) }, null, 1) + '\n');
  console.log(`  ✓ ${k} · ${(out.ms / 1000).toFixed(1)} s · ${(out.bytes.length / 1024).toFixed(0)} KB`);
}
const bad = audit();
console.log(bad.length ? `✗ still ${bad.length} problem(s):\n  ${bad.join('\n  ')}` : `✓ all ${clips.length} clips match their text`);
process.exit(bad.length ? 1 : 0);
