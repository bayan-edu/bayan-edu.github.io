/* ══════════════════════════════════════════════════════════
   بيان — audio_parts.js  السطرُ الطويلُ أجزاءً للتدرّب: المنطقُ النقيّ (🆕 b274 · مختبر الصوتيّات)

   لقطةُ المالك (١١ ديسمبر): «Intonation of line 1 · Last 6 seconds» — والسطرُ الأوّل ٢١٫٤ ثانية، فرُسمت آخرُ ستّ ثوانٍ من
   الأصل مقابلَ آخر ٢٨٪ من صوت الطالب بالنسبة (`PI.pair`)، والنافذتان لا تقعان على الكلمات نفسها. وحكمُ المالك بعد التقرير:
   «تقسيم السطر الطويل الى جمل للتدرب لا تزيد عن الحد الوقتي المثالي المطلوب للمقارنة».

   ① **الحدودُ من الصوت لا من النصّ** (`pauses` ⇐ `split`): وقفاتُ القارئ في الأصل — والنصُّ قد لا يُكشف للطالب أبداً
      (`reveal = 'never'`)، فلو بُنيت الأجزاءُ عليه لتغيّرت حين يُكشف. وأطولُ الوقفات في صوتٍ مقروءٍ أواخرُ الجمل، فالأجزاءُ
      جملٌ أو جملٌ متجاورة في الغالب.
   ② **والحدُّ ستّ ثوانٍ** (`PI.PITCH.tailMs` · b230) — نافذةُ الرسم نفسُها، فالجزءُ يُرسم كاملاً بلا قصّ.
   ③ **التقسيمُ أقلُّ كلفة** (برمجةٌ ديناميكيّة): كلُّ جزءٍ له كلفة، وكلُّ قطعٍ كلفتُه أكبر كلّما قصرت وقفتُه، والجزءُ الأقصرُ
      من ثانيةٍ ومئتين يُثقَل — فيُختار أقلُّ الأجزاء عدداً عند أطول الوقفات. ومسافةٌ بلا وقفةٍ أطولُ من الحدّ تُقطع قطعاً
      مكرهاً بالتساوي (`forced`)، فلا يبقى جزءٌ فوق الحدّ.
   ④ **والنصُّ يُوزَّع على الأجزاء بعد ذلك** (`textParts`): موضعُ القطع في الزمن ⇐ موضعُه في الحروف بنسبة الكلام المجهور لا
      الزمن كلِّه (الوقفةُ لا حروفَ فيها) ⇐ ثمّ يُلصق بأقرب آخرِ جملةٍ أو فاصلةٍ أو كلمة.
   ⑤ **وبلا أصلٍ مقروء** (المخزنُ لم يأذن · CORS): وقفاتٌ مقدّرةٌ من علامات النصّ إن كُشف (`textPauses`)، وإلا قطعٌ متساوٍ.

   نقيٌّ يُقاس في node (`tools/audio_parts.test.mjs`)، والتشغيلُ والرسمُ في `lines_practice.js`.
   ══════════════════════════════════════════════════════════ */

export const PARTS = Object.freeze({
  maxMs: 6000,          // = PI.PITCH.tailMs — والقياسُ يفحص أنّهما واحد
  minPartMs: 1200,      // جزءٌ أقصرُ من هذا يُثقَل: كلمةٌ أو كلمتان لا لحنَ فيهما
  frameMs: 20,          // إطارُ قياس الطاقة
  dropDb: 25,           // الصمتُ: أخفضُ من مستوى الكلام (المئين التسعون) بهذا
  floorDb: -60,         // ولا يُعدّ كلاماً ما دون هذا مطلقاً
  minPauseMs: 100,      // أقصرُ وقفةٍ تُعدّ موضعَ قطع
  partCost: 2,          // كلفةُ الجزء الواحد: أقلُّ الأجزاء أولى
  forcedCost: 40,       // وقطعٌ في غير وقفة
  shortCost: 30         // وجزءٌ أقصرُ من minPartMs
});

/* كلفةُ القطع في وقفةٍ طولُها len: وقفةُ ٦٠٠ م.ث ≈ ١٫٤ · ووقفةُ ١٥٠ ≈ ٤ — وقفةُ الجملة أولى من وقفة الفاصلة */
const cutCost = len => len > 0 ? 600 / (len + 30) : PARTS.forcedCost;

/* وقفاتُ مقطعٍ من الصوت ⇒ [{ at, len }] بالمللي ثانية من أوّله: مركزُ كلّ صمتٍ وطولُه. والصمتُ في أوّل المقطع وآخره ليس وقفة */
export function pauses(data, rate, o = {}){
  const P = { ...PARTS, ...o };
  const hop = Math.max(1, Math.round(rate * P.frameMs / 1000));
  const n = Math.floor((data?.length || 0) / hop);
  if(n < 3) return [];
  const db = new Float32Array(n);
  for(let f = 0; f < n; f++){
    let s = 0;
    for(let i = f * hop, e = i + hop; i < e; i++) s += data[i] * data[i];
    db[f] = 10 * Math.log10(s / hop + 1e-12);
  }
  const sorted = Array.from(db).sort((a, b) => a - b);
  const speech = sorted[Math.min(n - 1, Math.floor(n * 0.9))];
  const th = Math.max(P.floorDb, speech - P.dropDb);
  const out = [];
  let f = 0;
  while(f < n && db[f] < th) f++;                    // صمتُ الأوّل
  let last = n - 1;
  while(last > f && db[last] < th) last--;           // صمتُ الآخر
  for(; f <= last; f++){
    if(db[f] >= th) continue;
    let g = f;
    while(g <= last && db[g] < th) g++;
    const len = (g - f) * P.frameMs;
    if(len >= P.minPauseMs) out.push({ at: Math.round((f + g) / 2 * P.frameMs), len });
    f = g;
  }
  return out;
}

/* نقطةُ الاختصار ليست آخرَ جملة: «Dr. Mona» في حوار الدرس العاشر */
const ABBR = /(?:^|\s)(?:Dr|Mr|Mrs|Ms|Prof|St|Mt|Jr|Sr|vs|etc|e\.g|i\.e)\.$/i;
const sentEnd = before => /[.!?…]["'”’)]*$/.test(before) && !ABBR.test(before);

/* وقفاتٌ مقدّرةٌ من النصّ حين لا يُقرأ الأصل: آخرُ الجملة ٤٠٠ م.ث، والفاصلةُ ٢٠٠ — في موضعهما بنسبة الحروف */
export function textPauses(text, durMs){
  const t = String(text || ''), n = t.length;
  if(!n || !(durMs > 0)) return [];
  const out = [];
  const re = /([.!?…]+["'”’)]*)\s+|([,;:—–]+)\s+/g;
  let m;
  while((m = re.exec(t))){
    const pos = m.index + m[0].length;
    if(pos >= n) break;
    if(m[1] && !sentEnd(t.slice(0, m.index + m[1].length))) continue;
    out.push({ at: Math.round(pos / n * durMs), len: m[1] ? 400 : 200 });
  }
  return out;
}

/* سطرٌ زمنُه durMs ووقفاتُه ⇒ حدودُ أجزائه [[a, b], …] بالمللي ثانية من أوّله، ولا جزءَ فوق maxMs.
   والسطرُ الذي لا يزيد على الحدّ جزءٌ واحد */
export function split(durMs, ps = [], o = {}){
  const P = { ...PARTS, ...o };
  const D = Math.max(0, Math.round(durMs || 0));
  if(D <= P.maxMs) return [[0, D]];
  /* مواضعُ القطع الممكنة: الوقفاتُ داخل السطر، ثمّ قطعٌ مكرهٌ بالتساوي في كلّ مسافةٍ أطولَ من الحدّ */
  let pts = [...(ps || [])].filter(p => p.at > 0 && p.at < D).sort((a, b) => a.at - b.at)
    .map(p => ({ at: p.at, len: p.len || 0 }));
  const all = [{ at: 0, len: 0 }, ...pts, { at: D, len: 0 }];
  const filled = [all[0]];
  for(let i = 1; i < all.length; i++){
    const a = all[i - 1].at, b = all[i].at, gap = b - a;
    if(gap > P.maxMs){
      const k = Math.ceil(gap / P.maxMs);
      for(let j = 1; j < k; j++) filled.push({ at: Math.round(a + gap * j / k), len: 0 });
    }
    filled.push(all[i]);
  }
  /* dp[i] أقلُّ كلفةٍ لتقسيم [0, filled[i]] وآخرُ قطعٍ فيه عند i */
  const N = filled.length, dp = new Array(N).fill(Infinity), from = new Array(N).fill(-1);
  dp[0] = 0;
  for(let i = 1; i < N; i++){
    const cut = i === N - 1 ? 0 : cutCost(filled[i].len);
    for(let j = i - 1; j >= 0; j--){
      const d = filled[i].at - filled[j].at;
      if(d > P.maxMs) break;
      if(dp[j] === Infinity) continue;
      const c = dp[j] + P.partCost + (d < P.minPartMs ? P.shortCost : 0) + cut;
      if(c < dp[i]){ dp[i] = c; from[i] = j; }
    }
  }
  if(dp[N - 1] === Infinity) return [[0, D]];       // لا يقع: القطعُ المكرهُ يضمن الطريق
  const cuts = [];
  for(let i = N - 1; i > 0; i = from[i]) cuts.unshift(filled[i].at);
  const out = [];
  let a = 0;
  for(const b of cuts){ out.push([a, b]); a = b; }
  return out;
}

/* حدودُ النصّ التي يُلصق بها القطع ⇒ [{ pos, w }]: بعد آخر الجملة ٣ · بعد الفاصلة ٢ · بين كلمتين ١ */
function bounds(t){
  const out = [];
  const re = /\s+/g;
  let m;
  while((m = re.exec(t))){
    const pos = m.index + m[0].length;
    if(pos >= t.length || m.index === 0) continue;
    const before = t.slice(0, m.index);
    const w = sentEnd(before) ? 3 : /[,;:—–]$/.test(before) ? 2 : 1;
    out.push({ pos, w });
  }
  return out;
}

/* نصُّ السطر على أجزائه ⇒ [نصّ، …] بعدد الأجزاء. `voicedAt(ms)` كم من الكلام المجهور قبل ms (بلا وقفات) — وبلاها فالزمنُ كلُّه */
export function textParts(text, parts, voicedAt = null){
  const t = String(text || '').trim();
  if(!parts?.length) return [];
  if(parts.length === 1 || !t) return parts.map((_, i) => i === 0 ? t : '');
  const D = parts[parts.length - 1][1];
  const V = voicedAt ? voicedAt(D) : D;
  const frac = ms => V > 0 ? (voicedAt ? voicedAt(ms) : ms) / V : 0;
  const bs = bounds(t);
  const chosen = [];
  let lo = 0;
  for(let i = 1; i < parts.length; i++){
    const want = frac(parts[i][0]) * t.length;
    /* نافذةُ الإلصاق: ثلثُ طول الجزء بالحروف تقريباً، ولا أقلَّ من ١٢ */
    const win = Math.max(12, t.length / parts.length * 0.35);
    const left = parts.length - i;                    // ما بقي من القطع بعد هذا: لكلٍّ حدٌّ بعده
    const cand = bs.filter(b => b.pos > lo && bs.filter(c => c.pos > b.pos).length >= left - 1);
    if(!cand.length){ chosen.push(null); continue; }
    let best = null, score = -Infinity;
    for(const b of cand){
      const d = Math.abs(b.pos - want);
      const s = d <= win ? b.w * 10 - d / win * 10 : -d;   // داخل النافذة: النوعُ أولاً ثمّ القرب · وخارجها: القربُ وحده
      if(s > score){ score = s; best = b; }
    }
    chosen.push(best.pos);
    lo = best.pos;
  }
  const out = [];
  let a = 0;
  for(const c of chosen){
    if(c == null){ out.push(''); continue; }
    out.push(t.slice(a, c).trim()); a = c;
  }
  out.push(t.slice(a).trim());
  return out;
}

/* كم من الكلام المجهور قبل ms، والوقفاتُ مطروحة — لإلصاق القطع بالنصّ */
export const voicedFrom = ps => ms => {
  let v = ms;
  for(const p of ps || []){
    const a = p.at - p.len / 2, b = p.at + p.len / 2;
    if(ms <= a) break;
    v -= Math.min(ms, b) - a;
  }
  return Math.max(0, v);
};

/* الكلُّ لسطرٍ واحد ⇒ [{ start, end, text }] بالمللي ثانية في الملفّ — أو null للسطر الذي لا يزيد على الحدّ.
   `pcm` { data, rate } الأصلُ كلُّه (أو null) · `text` نصُّ السطر إن كُشف */
export function plan(span, pcm = null, text = null, o = {}){
  const P = { ...PARTS, ...o };
  if(!span || span.end == null || !Number.isFinite(span.end)) return null;
  const D = span.end - span.start;
  if(D <= P.maxMs) return null;
  let ps = [];
  if(pcm?.data?.length){
    const a = Math.max(0, Math.floor(span.start / 1000 * pcm.rate));
    const b = Math.min(pcm.data.length, Math.ceil(span.end / 1000 * pcm.rate));
    if(b > a) ps = pauses(pcm.data.subarray(a, b), pcm.rate, P);
  } else if(text) ps = textPauses(text, D);
  const cuts = split(D, ps, P);
  const tx = text ? textParts(text, cuts, pcm ? voicedFrom(ps) : null) : cuts.map(() => null);
  return cuts.map(([a, b], j) => ({ start: span.start + a, end: span.start + b, text: tx[j] || null }));
}
