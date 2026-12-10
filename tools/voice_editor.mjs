/* ══════════════════════════════════════════════════════════
   بيان — tools/voice_editor.mjs · محرّرُ النصّ المنطوق في محاكاةٍ لها صوت

   node tools/voice_editor.mjs sims/ph-water-voice [--port 8791]   ثمّ  http://127.0.0.1:8791

   صفحةٌ واحدة يُقرأ فيها كلُّ مقطع: ما يُكتب تحت المشهد (`show`)، وما يُرسَل إلى الصوت (`say`)، والصوتُ نفسُه
   بجانبهما. فيُعدَّل `say` في مكانه، ويُسمع المقطع، ويُحكم عليه — وهي القاعدة ① في `spec-sim-voice.md`.

   🔑 **`script.js` يبقى المصدرَ الواحد.** الحفظُ يبدّل سلسلةَ `say` لمفتاحٍ واحد في الملفّ نفسِه ولا يمسّ ما حولها
      (التعليقاتُ والترتيب و`show` باقيةٌ حرفاً حرفاً)، ثمّ يُعاد تنفيذُ الملفّ ويُطابَق كلُّ نصٍّ فيه قبل الكتابة.
   🔑 **والحكمُ لـ`sim_voice.mjs --check` لا لهذه الأداة.** البصمةُ هنا نسخةٌ من `hashOf` هناك (السطر ٥٧) لعرض الحال
      وحده، أمّا السطرُ الأخضر أو الأحمر في أعلى الصفحة فناتجُ `--check` نفسِه — فإن افترقت النسختان ظهر الفرق صاخباً.
   📌 **«سمعتُه: الصوت يطابق النص»** يختم بصمةَ النصّ الجديد على الصوت القائم في `manifest.json` (والحجمُ والمدّة باقيان).
      وهو لمقطعٍ تغيّر نصُّه — كحركةٍ وُضعت على كلمة — وسُمع فوُجد الصوتُ يقوله كما كُتب. وما لم يُطابق يبقى أحمرَ
      حتّى يُعاد توليده.
   ⚠️ **محلّيٌّ وحده:** يسمع على 127.0.0.1، ويردّ كلَّ طلبٍ يأتي باسم مضيفٍ آخر، ولا يقبل الكتابة إلا بـ JSON —
      فصفحةٌ غريبةٌ في المتصفّح لا تكتب في المستودع.
   ══════════════════════════════════════════════════════════ */
import http from 'node:http';
import { readFileSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const portAt = args.indexOf('--port');
const PORT = portAt >= 0 ? Number(args[portAt + 1]) : 8791;
const dirArg = args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--port');
if(!dirArg || !Number.isInteger(PORT)){ console.error('usage: node tools/voice_editor.mjs <sims/folder> [--port 8791]'); process.exit(2); }
const DIR = resolve(ROOT, dirArg);
const SCRIPT = join(DIR, 'script.js'), MAN = join(DIR, 'manifest.json');
const PAGE = join(ROOT, 'tools', 'voice_editor.html');
const KEY_RX = /^[a-z][a-z0-9_]{0,31}$/;
if(!existsSync(SCRIPT)){ console.error(`no script.js in ${DIR}`); process.exit(2); }

/* ── النصّ: كما يقرؤه sim_voice.mjs — سياقٌ معزول له `window` وحدها ── */
function run(src){
  const ctx = { window: {} };
  runInNewContext(src, ctx, { filename: 'script.js' });
  const S = Object.values(ctx.window).find(v => v && typeof v === 'object' && v.clips);
  if(!S) throw new Error('script.js assigns no window.* object with clips');
  return S;
}
const load = () => { const src = readFileSync(SCRIPT, 'utf8'); return { src, S: run(src) }; };
const hashOf = (S, say) => createHash('sha256')
  .update(JSON.stringify({ say, voice: S.voice, model: S.model, language: S.language, prompt: S.prompt }))
  .digest('hex').slice(0, 16);
const readMan = () => existsSync(MAN) ? JSON.parse(readFileSync(MAN, 'utf8')) : { clips: {} };

/* ── المجموعات: عناوينُ `/* ── … ── *\/` في الملفّ، بترتيبها ── */
function groups(src, keys){
  const out = []; let cur = { title: '', keys: [] };
  for(const line of src.split('\n')){
    const g = line.match(/\/\*\s*──\s*(.+?)\s*──/);
    if(g){ if(cur.keys.length) out.push(cur); cur = { title: g[1], keys: [] }; continue; }
    const k = line.match(/^\s*([a-z][a-z0-9_]*)\s*:\s*\{/);
    if(k && keys.has(k[1]) && !cur.keys.includes(k[1])) cur.keys.push(k[1]);
  }
  if(cur.keys.length) out.push(cur);
  const seen = new Set(out.flatMap(g => g.keys));
  const rest = [...keys].filter(k => !seen.has(k));          // مفتاحٌ لم يقع تحت عنوان — يُعرض ولا يضيع
  if(rest.length) out.push({ title: 'بلا عنوان', keys: rest });
  return out;
}

function check(){
  try {
    return { ok: true, out: execFileSync(process.execPath, [join(ROOT, 'tools/sim_voice.mjs'), dirArg, '--check'],
      { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim() };
  } catch(e){ return { ok: false, out: `${e.stdout || ''}${e.stderr || ''}`.trim() || String(e.message) }; }
}

function state(){
  const { src, S } = load(); const man = readMan();
  const clips = {};
  for(const [k, c] of Object.entries(S.clips)){
    const m = man.clips?.[k], file = join(DIR, `${k}.mp3`), has = existsSync(file);
    clips[k] = { show: c.show, say: c.say, audio: has, ms: m?.ms ?? null,
      status: !has ? 'none' : !m ? 'unstamped' : m.hash !== hashOf(S, c.say) ? 'stale'
            : statSync(file).size !== m.bytes ? 'file' : 'ok' };
  }
  return { dir: dirArg.replace(/\\/g, '/'), voice: S.voice, model: S.model ?? null, language: S.language,
           groups: groups(src, new Set(Object.keys(S.clips))), clips, check: check() };
}

/* ── الحفظ: سلسلةُ `say` لمفتاحٍ واحد، ولا شيءَ غيرُها ── */
const esc = s => s.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
function saveSay(k, say){
  if(!KEY_RX.test(k)) throw new Error('bad key');
  say = String(say ?? '').replace(/\s+/g, ' ').trim();
  if(!say) throw new Error('النص المنطوق فارغ');
  const { src, S } = load();
  if(!S.clips[k]) throw new Error(`no clip «${k}»`);
  const STR = String.raw`'(?:[^'\\\n]|\\.)*'`;
  const rx = new RegExp(String.raw`(\b${k}\s*:\s*\{\s*show\s*:\s*${STR}\s*,\s*say\s*:\s*)${STR}`, 'g');
  const n = [...src.matchAll(rx)].length;
  if(n !== 1) throw new Error(`${k}: ${n} say strings matched, expected 1 — edit script.js by hand`);
  const next = src.replace(rx, (_, head) => `${head}'${esc(say)}'`);
  const S2 = run(next);                                        // يُعاد تنفيذُه، ويُطابَق كلُّ شيء قبل الكتابة
  for(const f of ['voice', 'model', 'language', 'prompt']) if(S2[f] !== S[f]) throw new Error(`save would change ${f}`);
  const a = Object.keys(S.clips), b = Object.keys(S2.clips);
  if(a.join() !== b.join()) throw new Error('save would change the clip keys');
  for(const x of a){
    if(S2.clips[x].show !== S.clips[x].show) throw new Error(`save would change show of ${x}`);
    if(S2.clips[x].say !== (x === k ? say : S.clips[x].say)) throw new Error(`save would change say of ${x}`);
  }
  writeFileSync(SCRIPT, next);
}

/* ── «سمعتُه»: بصمةُ النصّ الحاليّ تُختم على الصوت القائم ── */
function heard(k){
  if(!KEY_RX.test(k)) throw new Error('bad key');
  const { S } = load(); const man = readMan(); const m = man.clips?.[k], file = join(DIR, `${k}.mp3`);
  if(!S.clips[k]) throw new Error(`no clip «${k}»`);
  if(!m || !existsSync(file)) throw new Error(`${k}: لا صوت مختوم له`);
  if(statSync(file).size !== m.bytes) throw new Error(`${k}.mp3 ليس الملف المختوم`);
  m.hash = hashOf(S, S.clips[k].say);
  writeFileSync(MAN, JSON.stringify(man, null, 1) + '\n');
}

/* ── الخادم ── */
const HOSTS = new Set([`127.0.0.1:${PORT}`, `localhost:${PORT}`]);
const send = (res, code, type, body) => { res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store' }); res.end(body); };
const json = (res, code, obj) => send(res, code, 'application/json; charset=utf-8', JSON.stringify(obj));

http.createServer((req, res) => {
  if(!HOSTS.has(req.headers.host)) return send(res, 403, 'text/plain', 'host');
  const url = new URL(req.url, `http://${req.headers.host}`);
  try {
    if(req.method === 'GET' && url.pathname === '/') return send(res, 200, 'text/html; charset=utf-8', readFileSync(PAGE));
    if(req.method === 'GET' && url.pathname === '/state') return json(res, 200, state());
    const a = url.pathname.match(/^\/audio\/([a-z][a-z0-9_]{0,31})\.mp3$/);
    if(req.method === 'GET' && a){
      const f = join(DIR, `${a[1]}.mp3`);
      return existsSync(f) ? send(res, 200, 'audio/mpeg', readFileSync(f)) : send(res, 404, 'text/plain', 'no audio');
    }
    if(req.method === 'POST' && (url.pathname === '/say' || url.pathname === '/heard')){
      if(!/^application\/json\b/.test(req.headers['content-type'] || '')) return send(res, 415, 'text/plain', 'json only');
      let body = '';
      req.on('data', d => { body += d; if(body.length > 65536) req.destroy(); });
      req.on('end', () => {
        try {
          const p = JSON.parse(body);
          if(url.pathname === '/say') saveSay(p.key, p.say); else heard(p.key);
          json(res, 200, state());
        } catch(e){ json(res, 400, { error: e.message }); }
      });
      return;
    }
    send(res, 404, 'text/plain', 'not found');
  } catch(e){ json(res, 500, { error: e.message }); }
}).listen(PORT, '127.0.0.1', () => console.log(`voice editor · ${dirArg} · http://127.0.0.1:${PORT}`));
