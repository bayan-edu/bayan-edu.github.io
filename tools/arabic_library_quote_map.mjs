/* ══════════════════════════════════════════════════════════
   مقتبَسُ السؤال يتبع الكتاب: عبارةٌ من النصّ القديم ⇐ موضعُها في النصّ الجديد (ع١٠)

   node tools/arabic_library_quote_map.mjs <need.json> --snapshot=<old.json> --final=<final.json> --out=<quotes.json>
   need.json: [{ q, f, key, book, was, marked }]   was = حروفُ المقتبَس كما يقرؤها الحارس (G) · marked = 1 إن كان مضبوطاً
   ⇐ quotes.json: [{ q, f, key, now }] — now من الكتاب الجديد بحروفه وترقيمه الداخليّ، وبضبطه إن كان المقتبَسُ مضبوطاً
   الكلماتُ تُحاذى بأطول تتابعٍ مشترك (بحروف G)، وما تغيّر بينها كتلةٌ تُؤخذ كاملة.
   ══════════════════════════════════════════════════════════ */
import { readFileSync, writeFileSync } from 'node:fs';
const arg = k => process.argv.find(a => a.startsWith(`--${k}=`))?.slice(k.length + 3);
const g1 = w => w.normalize('NFC').replace(/[ً-ٰٟـۖ-ۭ]/g, '').replace(/[ٱأإآ]/g, 'ا').replace(/ى/g, 'ي');
/* كلماتُ G بمواضعها في النصّ: حرفٌ أو علامةٌ متّصلة */
function words(body){
  const out = [];
  for(const m of body.matchAll(/[ء-يٱً-ٰٟـ]+/g)){
    const w = g1(m[0]); if(w) out.push({ w, at: m.index, end: m.index + m[0].length });
  }
  return out;
}
function align(a, b){
  const n = a.length, m = b.length, L = Array.from({ length: n + 1 }, () => new Int32Array(m + 1));
  for(let i = n - 1; i >= 0; i--) for(let j = m - 1; j >= 0; j--) L[i][j] = a[i].w === b[j].w ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const to = new Array(n); let i = 0, j = 0, bi = 0, bj = 0;
  /* كتلةٌ تغيّرت: إن تساوى عددُ كلماتها قبلُ وبعدُ قابلت كلُّ كلمةٍ نظيرتها، وإلّا أُخذت الكتلةُ كاملة */
  const block = () => { for(let k = bi; k < i; k++) to[k] = i - bi === j - bj ? { s: bj + k - bi, e: bj + k - bi } : { s: bj, e: j - 1 }; };
  while(i < n || j < m){
    if(i < n && j < m && a[i].w === b[j].w){ block(); to[i] = { s: j, e: j }; i++; j++; bi = i; bj = j; }
    else if(j < m && (i === n || L[i][j + 1] >= L[i + 1][j])) j++;
    else i++;
  }
  block();
  return to;
}
const snap = JSON.parse(readFileSync(arg('snapshot'), 'utf8')), fin = JSON.parse(readFileSync(arg('final'), 'utf8'));
const need = JSON.parse(readFileSync(process.argv[2], 'utf8')), out = [];
for(const x of need){
  const ob = snap.find(b => b.id === x.book).body, nb = fin.find(b => b.id === x.book).body;
  const A = words(ob), B = words(nb), to = align(A, B), was = x.was.split(' ');
  let at = -1;
  for(let i = 0; i + was.length <= A.length && at < 0; i++) if(was.every((w, k) => A[i + k].w === w)) at = i;
  if(at < 0) throw new Error(`${x.q}/${x.key}: «${x.was}» ليس في الكتاب ${x.book} القديم`);
  const s = to[at].s, e = to[at + was.length - 1].e;
  if(s > e) throw new Error(`${x.q}/${x.key}: سقط المقتبَسُ كلُّه من الكتاب الجديد`);
  let now = nb.slice(B[s].at, B[e].end).replace(/\s*\n\s*/g, ' ');
  if(!x.marked) now = now.replace(/[ً-ْٰ]/g, '');
  out.push({ q: x.q, f: x.f, key: x.key, now });
  console.log(`${x.q}·${x.f} «${x.was}» ⇐ «${now}»`);
}
writeFileSync(arg('out'), JSON.stringify(out, null, 1));
