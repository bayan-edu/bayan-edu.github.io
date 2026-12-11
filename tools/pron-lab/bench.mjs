// مختبرُ النطق: قياسُ النموذج في node بمحرّك المتصفّح نفسِه (onnxruntime-web · WASM · خيطٌ واحد).
// يكتب: حجمَ الملفّ · زمنَ إنشاء الجلسة · زمنَ كلّ تسجيلٍ ونسبتَه إلى طوله · زمنَ كلّ خمس ثوانٍ · ودرجةَ كلّ صوت.
// ومع --human (بياناتُ speechocean762: درجةُ كلّ صوتٍ من مصحّحين بشر ٠–٢) يكتب ارتباطَ درجتنا بدرجتهم.
//
//   npm i --no-save --prefix /tmp/ortw onnxruntime-web@1.23.2
//   node tools/pron-lab/bench.mjs --ort /tmp/ortw/node_modules/onnxruntime-web --profile charsiu \
//        --model /path/model_quantized.onnx --vocab tools/pron-lab/vocab_en.json --dict /path/cmudict.json \
//        --set tools/pron-lab/samples/set.json [--threads 1] [--human] [--scorer tools/pron-lab/scorer_tiny.json] [--dump out.json]
//
// set.json: [{ "wav": "…", "text": "…", "dict"?: { "word": "P AA R K" }, "phones"?: [{ "ph": "P", "acc": 2 }] , "want"?: { "word": 0, "phone": 0, "heard": "B" } }]
// ⚠️ «جهازٌ ضعيف» لا يُحاكى هنا: يُقاس خيطٌ واحد على هذا المعالج، ويُضرب في معاملٍ يُذكر صراحةً في التقرير.
import { readFileSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, resolve, join } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i < 0 ? d : (process.argv[i + 1] ?? true); };
const flag = k => process.argv.includes(`--${k}`);

const ortPath = resolve(arg('ort'));
const ort = await import(pathToFileURL(join(ortPath, 'dist/ort.node.min.mjs')).href).catch(() => import(pathToFileURL(join(ortPath, 'dist/ort.mjs')).href));
const M = await import(pathToFileURL(join(HERE, 'model.js')).href);
const P = await import(pathToFileURL(join(HERE, 'pron_score.js')).href);

const profile = M.PROFILES[arg('profile', 'charsiu')];
const modelPath = resolve(arg('model'));
const raw = JSON.parse(readFileSync(resolve(arg('vocab')), 'utf8'));
const { vocab, missing } = M.arpaVocab(raw, profile);
const dict = JSON.parse(readFileSync(resolve(arg('dict')), 'utf8'));
const set = JSON.parse(readFileSync(resolve(arg('set')), 'utf8'));
const setDir = dirname(resolve(arg('set')));
const threads = +arg('threads', 1);

/* أيُّ ملفٍّ صوتيّ ⇒ Float32Array بستّة عشر ألفاً وقناةٍ واحدة (ffmpeg) */
const pcm = f => {
  const buf = execFileSync('ffmpeg', ['-v', 'error', '-i', f, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], { maxBuffer: 1 << 28 });
  return new Float32Array(buf.buffer, buf.byteOffset, buf.byteLength / 4).slice();
};

const sizeMB = statSync(modelPath).size / 1e6;
const bytes = new Uint8Array(readFileSync(modelPath));
const { session, ms: createMs } = await M.createSession(ort.default ?? ort, bytes, { threads });
console.log(`# ${profile.name} · ${sizeMB.toFixed(1)} MB · جلسة ${Math.round(createMs)} م.ث · خيوط ${threads}${missing.length ? ` · ⚠️ ليست في المفردات: ${missing.join(' ')}` : ''}`);

const scorer = arg('scorer') ? JSON.parse(readFileSync(resolve(arg('scorer')), 'utf8')) : null;
const model = { vocab, sil: profile.sil, blank: profile.blank, minFrames: profile.minFrames, scorer };
const rows = [], pairs = [], dump = [];
let wantN = 0, wantOk = 0;
for(const item of set){
  const x = pcm(resolve(setDir, item.wav));
  const sec = x.length / 16000;
  /* إحماءٌ مرّةً في أوّل تسجيل: أوّلُ تشغيلٍ يدفع ثمنَ تهيئة WASM */
  if(!rows.length) await M.posteriors(ort.default ?? ort, session, x.subarray(0, 16000));
  const post = await M.posteriors(ort.default ?? ort, session, x);
  const t0 = performance.now();
  const j = P.judge(post.logits, post.T, post.V, item.text, item.dict ? { ...dict, ...item.dict } : dict, model, post.frameSec);
  const judgeMs = performance.now() - t0;
  rows.push({ wav: item.wav, sec, ms: post.ms, judgeMs });
  const line = j.words.map(w => `${w.w}:${w.score ?? '—'}${w.weak.length ? `[${w.weak.map(p => `${p.ph}→${p.heardPh}`).join(',')}]` : ''}`).join(' ');
  console.log(`${item.wav} · ${sec.toFixed(2)} ث · نموذج ${Math.round(post.ms)} م.ث (${(post.ms / sec / 1000).toFixed(2)}×) · حكم ${judgeMs.toFixed(1)} م.ث${j.ok ? '' : ' · ⚠️ لم تتمّ المحاذاة'}${j.oov.length ? ` · خارج المعجم: ${j.oov}` : ''}\n   ${line}`);
  if(item.want){
    const w = j.words[item.want.word], p = w?.phones[item.want.phone];
    const hit = !!p && p.score < 60 && (!item.want.heard || p.heardPh === item.want.heard);
    wantN++; if(hit) wantOk++;
    console.log(`   ${hit ? '✅' : '❌'} المتوقَّع: ${w?.w} ${p?.ph} منخفض${item.want.heard ? ` ويُسمع ${item.want.heard}` : ''} ⇐ ${p?.score} ${p?.heardPh}`);
  }
  if(flag('human') && item.phones){
    const ours = j.phones;
    if(ours.length === item.phones.length){
      const lp = P.logSoftmax(post.logits, post.T, post.V);
      item.phones.forEach((h, i) => {
        pairs.push([ours[i].score, h.acc]);
        const o = ours[i], n = Math.max(1, o.b - o.a);
        let tgt = 0; for(let t = o.a; t < o.b; t++) tgt += lp[t * post.V + o.id];
        /* متوسّطُ احتمال كلّ صوتٍ في إطارات هذا الصوت (متّجه GOP) — مدخلُ طبقة التقييم */
        const vec = new Array(post.V).fill(0);
        for(let t = o.a; t < o.b; t++) for(let v = 0; v < post.V; v++) vec[v] += lp[t * post.V + v];
        dump.push({ wav: item.wav, ph: h.ph, acc: h.acc, gop: o.gop, lpp: tgt / n, frames: o.b - o.a, heard: o.heardPh,
                    id: o.id, word: o.word, k: i, pred: o.pred, vec: vec.map(x => +(x / n).toFixed(3)) });
      });
    }
    else console.log(`   ⚠️ أصواتُنا ${ours.length} وأصواتُهم ${item.phones.length} — التسجيلُ خارج الارتباط`);
  }
}

const per5 = rows.reduce((s, r) => s + r.ms / r.sec * 5, 0) / rows.length;
console.log(`\n## زمنُ خمس ثوانٍ من الكلام: ${Math.round(per5)} م.ث (متوسّط ${rows.length} تسجيلاً) · الحكمُ وحده ${(rows.reduce((s, r) => s + r.judgeMs, 0) / rows.length).toFixed(1)} م.ث`);
if(wantN) console.log(`## الأخطاءُ المصنوعة: كُشف ${wantOk} من ${wantN}`);
if(pairs.length){
  const n = pairs.length, mx = pairs.reduce((s, p) => s + p[0], 0) / n, my = pairs.reduce((s, p) => s + p[1], 0) / n;
  let sxy = 0, sxx = 0, syy = 0;
  for(const [a, b] of pairs){ sxy += (a - mx) * (b - my); sxx += (a - mx) ** 2; syy += (b - my) ** 2; }
  const r = sxy / Math.sqrt(sxx * syy);
  /* كشفُ الخطأ: صوتٌ حكم عليه المصحّحون بأقلّ من ٢ ⇐ هل نزلت درجتُنا تحت ٦٠؟ */
  const err = pairs.filter(p => p[1] < 2), good = pairs.filter(p => p[1] >= 2);
  const cut = scorer ? 100 * scorer.weakBelow / 2 : 60;
  const rec = err.filter(p => p[0] < cut).length / (err.length || 1), fa = good.filter(p => p[0] < cut).length / (good.length || 1);
  console.log(`## مع المصحّحين: ${n} صوتاً · ارتباط PCC ${r.toFixed(3)} · كُشف ${(100 * rec).toFixed(0)}٪ من أخطائهم (${err.length}) · وإنذارٌ كاذب على ${(100 * fa).toFixed(0)}٪ من السليم`);
}
if(arg('dump')) (await import('node:fs')).writeFileSync(resolve(arg('dump')), JSON.stringify(dump));
