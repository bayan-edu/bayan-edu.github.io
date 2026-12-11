// مختبرُ النطق: زمنُ النموذج وحده على كلامٍ مصنوع — بلا معجمٍ ولا جملة. يكفيه نموذجٌ بالبنية نفسِها ولو بأوزانٍ عشوائيّة
// (make_shapes.py): الحسابُ لا يتغيّر بالقيم. الإحماءُ مرّةً، ثمّ ثلاثُ مرّات.
//   node tools/pron-lab/speed.mjs --ort /tmp/ortw/node_modules/onnxruntime-web --model x.onnx [--threads 1] [--secs 5]
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i < 0 ? d : process.argv[i + 1]; };
const ort = await import(pathToFileURL(join(resolve(arg('ort')), 'dist/ort.node.min.mjs')).href);
const M = await import(pathToFileURL(join(dirname(fileURLToPath(import.meta.url)), 'model.js')).href);
const file = resolve(arg('model')), threads = +arg('threads', 1), secs = +arg('secs', 5);
const { session, ms } = await M.createSession(ort, new Uint8Array(readFileSync(file)), { threads });
const x = new Float32Array(16000 * secs).map((_, i) => Math.sin(i / 10) * 0.1 + (Math.random() - .5) * .01);
await M.posteriors(ort, session, x.subarray(0, 16000));
const runs = [];
for(let i = 0; i < 3; i++) runs.push(Math.round((await M.posteriors(ort, session, x)).ms));
console.log(JSON.stringify({ file: file.split('/').pop(), threads, secs, createMs: Math.round(ms), runMs: runs }));
