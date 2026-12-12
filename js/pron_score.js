/* ══════════════════════════════════════════════════════════
   بيان — pron_score.js  مختبرُ النطق: المنطقُ النقيّ (نموذجٌ تجريبيّ · ١١ ديسمبر ٢٠٢٦ · لا يُنشر)

   طلبُ المالك (١١ ديسمبر): «هل يمكنك بناء أداة خاصة بنا مثل تلك التي تستخدمها Rosetta stone … ونخزنها على R2 بحيث يقوم
   الطالب بتنزيل تلك الاداة على جهازه اول مرة فقط ثم تعمل محليا على متصفح الطالب» ⇐ «بعد الإصلاح الحالي» (b274).

   ⚠️ **تجربةٌ لا ميزة:** تسكن `tools/pron-lab/` فلا يبلغها البناء (`PUBLISH` في tools/build.mjs)، ولا تمسّ شاشةً من شاشات الدرس.
      وتغييرُ البنية — نموذجٌ يُنزَّل إلى جهاز الطالب — اقتراحٌ يُعرض بأرقامه قبل أن يُبنى (AGENTS.md §١).

   المنطقُ ثلاثُ خطوات، والنموذجُ خارجها (`model.js`): هذا الملفّ يأخذ احتمالاتِ الأصوات لكلّ إطارٍ ويعطي الحكم.
   ① **النطقُ المتوقَّع** (`pronounce`): الجملةُ معلومةٌ سلفاً، فأصواتُها من معجم CMU (رموزُ ARPAbet بلا نبر). ⚠️ وكلمةٌ ليست
      فيه تُذكر ولا تُخمَّن — وفي الإنتاج تُحفظ أصواتُ السطر مع نصّه عند التأليف، فلا يُنزَّل المعجمُ للطالب أصلاً.
   ② **المحاذاة القسريّة** (`align`): Viterbi على سلسلة الأصوات بترتيبها، والصمتُ بين الكلمات اختياريّ. فيُعرف إطارُ كلّ صوتٍ
      وكلّ كلمةٍ في تسجيل الطالب **مهما اختلفت سرعتُه** — وهذا ما ينقص «الخطّين» اليوم (يُقارَنان بالنسبة لا بالكلمة).
   ③ **درجةُ كلّ صوت** (`score`): «جودةُ النطق» GOP (Witt & Young 2000) بصيغة النموذج العصبيّ: متوسّطُ لوغاريتم احتمال الصوت
      المطلوب في إطاراته ناقصاً متوسّطَ لوغاريتم أرجح صوتٍ فيها ⇒ صفرٌ حين يكون المطلوبُ أرجحَها، وسالبٌ بقدر ما غلبه غيرُه.
      والدرجةُ ‏100·exp(GOP)‏ — نسبةُ احتمال المطلوب إلى الأرجح — ومعها **ما سُمع بدلاً منه** (`heard`): P سُمعت B.
   ④ **ونقلُ خطّ التنغيم إلى زمن الأصل كلمةً كلمة** (`warp`): كلُّ كلمةٍ عند الطالب تُمدّ أو تُضغط إلى مدّة نظيرتها في الأصل.
   ══════════════════════════════════════════════════════════ */

/* أصواتُ ARPAbet التسعة والثلاثون — كما في معجم CMU بلا أرقام النبر */
export const ARPA = Object.freeze(['AA', 'AE', 'AH', 'AO', 'AW', 'AY', 'B', 'CH', 'D', 'DH', 'EH', 'ER', 'EY', 'F', 'G', 'HH',
  'IH', 'IY', 'JH', 'K', 'L', 'M', 'N', 'NG', 'OW', 'OY', 'P', 'R', 'S', 'SH', 'T', 'TH', 'UH', 'UW', 'V', 'W', 'Y', 'Z', 'ZH']);

/* كلماتُ الجملة كما يبحث عنها المعجم: صغيرةٌ، والفاصلةُ العليا داخل الكلمة باقية (don't · it's) */
export function tokens(text){
  return String(text || '').toLowerCase().replace(/[‘’ʼ]/g, "'").match(/[a-z]+(?:'[a-z]+)*/g) || [];
}

/* ① { words: [{ w, raw, ph: ['HH','AH','L','OW'] }], oov: ['…'] } — dict: { word: 'HH AH0 L OW1' } أو دالّةٌ بها (🆕 b284) */
const bare = raw => String(raw).trim().split(/\s+/).map(p => p.replace(/\d/g, ''));
export function pronounce(text, dict){
  const get = typeof dict === 'function' ? dict : w => dict?.[w];
  const words = [], oov = [];
  for(const w of tokens(text)){
    const raw = get(w);
    if(!raw){ oov.push(w); words.push({ w, ph: [] }); continue; }
    words.push({ w, raw: String(raw).trim(), ph: bare(raw) });
  }
  return { words, oov };
}

/* لوغاريتمُ softmax لكلّ إطار — logits مسطّحةٌ (T × V) */
export function logSoftmax(logits, T, V){
  const out = new Float32Array(T * V);
  for(let t = 0; t < T; t++){
    const b = t * V;
    let max = -Infinity;
    for(let v = 0; v < V; v++) if(logits[b + v] > max) max = logits[b + v];
    let s = 0;
    for(let v = 0; v < V; v++) s += Math.exp(logits[b + v] - max);
    const lse = max + Math.log(s);
    for(let v = 0; v < V; v++) out[b + v] = logits[b + v] - lse;
  }
  return out;
}

/* سلسلةُ الحالات: الأصواتُ بترتيبها لا تُتخطّى، والصمتُ (sil) أو الفراغُ (blank · نماذج CTC) بينها اختياريّ.
   ⚠️ وفي CTC صوتان متماثلان متجاوران (bookkeeper: K K) لا يُفصل بينهما إلا فراغٌ — فهو هناك إلزاميّ.
   وكلُّ صوتٍ يُكرَّر minFrames حالةً: لا يأخذ أقلَّ من minFrames إطاراً (في نموذج الإطارات ‏١٠ م.ث) */
function states(words, { sil = -1, blank = -1, minFrames = 1 }){
  const S = [];
  const gap = (last, nextId, between) => {
    if(blank >= 0) S.push({ id: blank, skip: !(last != null && last === nextId), ph: -1 });
    if(sil >= 0 && (between || last == null || nextId == null)) S.push({ id: sil, skip: true, ph: -1 });
  };
  let k = 0, last = null;
  words.forEach((wd, wi) => {
    wd.ids.forEach((id, pi) => {
      gap(last, id, pi === 0);
      for(let m = 0; m < minFrames; m++) S.push({ id, skip: false, ph: k, sub: m, last: m === minFrames - 1 });
      last = id; k++;
    });
  });
  gap(last, null, true);
  return S;
}

/* ② المحاذاة ⇒ { phones: [{ k, word, id, a, b }], frames: Int32Array (رقمُ الصوت لكلّ إطار أو −1 للصمت), ok }
   logp: Float32Array (T × V) · words: [{ w, ids: [..] }] */
export function align(logp, T, V, words, o = {}){
  const S = states(words, o);
  const N = S.length;
  const phonesN = words.reduce((n, w) => n + w.ids.length, 0);
  const need = S.filter(s => !s.skip).length;
  if(!phonesN || T < need) return { phones: [], frames: new Int32Array(T).fill(-1), ok: false };

  const NEG = -1e30;
  let prev = new Float64Array(N).fill(NEG), cur = new Float64Array(N);
  const back = new Int32Array(T * N);
  const emit = (t, s) => logp[t * V + S[s].id];

  /* البدايةُ: أيُّ حالةٍ قبل أوّل حالةٍ إلزاميّة أو هي */
  for(let s = 0; s < N; s++){ prev[s] = emit(0, s); back[s] = -1; if(!S[s].skip) break; }

  for(let t = 1; t < T; t++){
    cur.fill(NEG);
    for(let s = 0; s < N; s++){
      /* البقاء: الصمتُ والفراغُ وآخرُ نسخ الصوت وحدها تبقى — النسخُ قبلها تمضي إطاراً إطاراً */
      let best = (S[s].skip || S[s].last !== false) ? prev[s] : NEG, from = s;
      /* القدومُ من السابق، أو من قبله إن كان ما بينهما اختياريّاً */
      for(let p = s - 1; p >= 0; p--){
        if(prev[p] > best){ best = prev[p]; from = p; }
        if(!S[p].skip) break;
      }
      if(best <= NEG / 2) continue;
      cur[s] = best + emit(t, s);
      back[t * N + s] = from;
    }
    [prev, cur] = [cur, prev];
  }

  /* النهايةُ: آخرُ حالةٍ إلزاميّة أو ما بعدها */
  let end = -1, endV = NEG;
  for(let s = N - 1; s >= 0; s--){
    if(prev[s] > endV){ endV = prev[s]; end = s; }
    if(!S[s].skip) break;
  }
  if(end < 0 || endV <= NEG / 2) return { phones: [], frames: new Int32Array(T).fill(-1), ok: false };
  /* 🆕 b284 · ودرجةُ المسار كلِّه (`total`): بها يُختار بين نطقين للكلمة (`judge`) */

  const path = new Int32Array(T);
  for(let t = T - 1, s = end; t >= 0; t--){ path[t] = s; if(t > 0) s = back[t * N + s]; }

  const frames = new Int32Array(T);
  for(let t = 0; t < T; t++) frames[t] = S[path[t]].ph;

  const flat = [];
  words.forEach((wd, wi) => wd.ids.forEach(id => flat.push({ k: flat.length, word: wi, id, a: -1, b: -1 })));
  for(let t = 0; t < T; t++){
    const k = frames[t];
    if(k < 0) continue;
    if(flat[k].a < 0) flat[k].a = t;
    flat[k].b = t + 1;
  }
  return { phones: flat, frames, ok: flat.every(p => p.a >= 0), total: endV };
}

/* ③ درجةُ كلّ صوتٍ ⇒ يضيف إلى كلّ صوت: gop · score (٠–١٠٠) · heard (أرجحُ صوتٍ في إطاراته)
   cand: أرقامُ الأصوات التي يُقارَن بها (بلا صمتٍ ولا فراغ) */
export function score(logp, V, phones, cand){
  return phones.map(p => {
    const n = p.b - p.a;
    if(n <= 0) return { ...p, gop: -Infinity, score: 0, heard: null };
    let tgt = 0, best = 0;
    const sum = new Float64Array(cand.length);
    for(let t = p.a; t < p.b; t++){
      const row = t * V;
      tgt += logp[row + p.id];
      let m = -Infinity;
      cand.forEach((c, i) => { const v = logp[row + c]; sum[i] += v; if(v > m) m = v; });
      best += Math.max(m, logp[row + p.id]);
    }
    let hi = 0;
    for(let i = 1; i < cand.length; i++) if(sum[i] > sum[hi]) hi = i;
    const gop = (tgt - best) / n;
    return { ...p, gop, score: Math.round(100 * Math.exp(gop)), heard: cand[hi] };
  });
}

/* خلاصةُ الكلمة: متوسّطُ أصواتها وأضعفُها وزمنُها بالثواني ⇒ [{ w, score, weak, t0, t1, phones }] */
export function wordsOf(words, scored, frameSec, { weakBelow = 60 } = {}){
  return words.map((wd, wi) => {
    const ph = scored.filter(p => p.word === wi);
    if(!ph.length) return { w: wd.w, score: null, weak: [], t0: null, t1: null, phones: [] };
    const sc = Math.round(ph.reduce((s, p) => s + p.score, 0) / ph.length);
    return { w: wd.w, score: sc, weak: ph.filter(p => p.score < weakBelow), t0: ph[0].a * frameSec, t1: ph[ph.length - 1].b * frameSec, phones: ph };
  });
}

/* ③ب طبقةُ التقييم المتعلَّمة (train_scorer.py): تقرأ احتمالَ كلّ الأصوات في إطارات الصوت ومدّتَه وجارَيه،
   فتتوقّع درجةَ المصحّحين (٠–٢) ⇒ score من ١٠٠. تُصلح أكثرَ إنذارات الأصوات القصيرة الزائفة.
   الخصائصُ بترتيبها في train_scorer.py حرفاً بحرف — أيُّ تغييرٍ هنا يُبطل الأوزان. */
export function featuresOf(logp, V, phones){
  const lpps = phones.map(p => {
    const n = Math.max(1, p.b - p.a); let s = 0;
    for(let t = p.a; t < p.b; t++) s += logp[t * V + p.id];
    return Math.max(s / n, -20);
  });
  return phones.map((p, i) => {
    const n = Math.max(1, p.b - p.a), x = [];
    for(let v = 0; v < V; v++){ let s = 0; for(let t = p.a; t < p.b; t++) s += logp[t * V + v]; x.push(Math.max(s / n, -20)); }
    const fr = p.b - p.a, prev = i > 0, next = i < phones.length - 1;
    x.push(lpps[i], Math.max(p.gop ?? -20, -20), Math.log(fr + 1), fr <= 3 ? 1 : 0,
           prev ? lpps[i - 1] : 0, next ? lpps[i + 1] : 0, prev ? 0 : 1, next ? 0 : 1);
    for(let v = 0; v < V; v++) x.push(v === p.id ? 1 : 0);
    return x;
  });
}
export function learned(logp, V, phones, sc){
  const X = featuresOf(logp, V, phones), H = sc.b1.length;
  return X.map(x => {
    const z = x.map((v, j) => (v - sc.mu[j]) / sc.sd[j]);
    let out = sc.b2;
    for(let h = 0; h < H; h++){
      let a = sc.b1[h];
      for(let j = 0; j < z.length; j++) a += z[j] * sc.W1[j][h];
      if(a > 0) out += a * sc.W2[h];
    }
    return out;
  });
}

/* ④ نقلُ نقاط الطالب { t (م.ث) … } إلى زمن الأصل: داخل كلّ كلمةٍ خطّيّاً، وما بين الكلمتين على الفجوة بينهما.
   mine/ref: [{ t0, t1 }] بالثواني لكلماتٍ متناظرة (الكلمةُ بلا زمنٍ تُتخطّى) */
export function warp(points, mine, ref){
  const knots = [];
  mine.forEach((m, i) => {
    const r = ref[i];
    if(m?.t0 == null || r?.t0 == null) return;
    knots.push([m.t0 * 1000, r.t0 * 1000], [m.t1 * 1000, r.t1 * 1000]);
  });
  if(knots.length < 2) return points.map(p => ({ ...p }));
  const map = t => {
    if(t <= knots[0][0]) return knots[0][1] + (t - knots[0][0]);
    for(let i = 1; i < knots.length; i++){
      const [x0, y0] = knots[i - 1], [x1, y1] = knots[i];
      if(t <= x1) return x1 === x0 ? y1 : y0 + (t - x0) * (y1 - y0) / (x1 - x0);
    }
    const [xl, yl] = knots[knots.length - 1];
    return yl + (t - xl);
  };
  return points.map(p => ({ ...p, t: map(p.t) }));
}

/* خيطٌ واحد من البداية إلى النهاية: logits ⇒ كلمات بدرجاتها. model: { vocab: { 'AA': 3, … }, sil, blank } */
/* كلمةٌ قيلت مكانها كلمةٌ أخرى (cut بدل pass): طبقةُ التقييم تعلّمت من مصحّحين نادراً ما رأوا كلمةً مستبدَلة،
   فترفع الأصواتَ القصيرة الضعيفة ظنّاً أنّها سليمة. فإن كانت درجةُ الكلمة الخامّ (متوسّطُ GOP بوزن الإطارات) دون word،
   وسُمع في نصف أصواتها فأكثر (صوتان على الأقلّ) صوتٌ آخر بدرجةٍ خامّ دون phone ⇐ لا تعلو درجةُ تلك الأصوات على درجتها الخامّ.
   على ١٠٠٠ تسجيلٍ من speechocean762: تُعلَّم ٦٠٪ من الكلمات التي فيها صوتان خاطئان بيّنان، و٨٪ من الكلمات السليمة. */
export const REPLACED = { word: 20, phone: 20, frac: 0.5 };
export function replaced(wds, scored, R = REPLACED){
  wds.forEach((_, wi) => {
    const ph = scored.filter(p => p.word === wi && p.b > p.a);
    const n = ph.reduce((s, p) => s + (p.b - p.a), 0);
    if(ph.length < 2 || !n) return;
    const wraw = 100 * Math.exp(ph.reduce((s, p) => s + p.gop * (p.b - p.a), 0) / n);
    const bad = ph.filter(p => p.heard !== p.id && p.raw < R.phone);
    if(wraw >= R.word || bad.length < 2 || bad.length < R.frac * ph.length) return;
    bad.forEach(p => { p.score = Math.min(p.score, p.raw); p.replaced = true; });
  });
}

/* 🆕 b284 · **والكلمةُ تُقبل بأيّ نطقٍ صحيحٍ لها** (`model.alts(w, raw)` ⇒ نطقاتٌ أخرى · pron_variants.js): تُحاذى أوّلاً بنطق
   المعجم، وما لم يسلم من كلماتها — صوتٌ فيها دون `TRY` — يُجرَّب فيه كلُّ نطقٍ آخر والباقي ثابت، ويُؤخذ ما **رجحت به درجةُ
   المسار كلِّه** (`align.total`) كما تختار أدواتُ المحاذاة بين مداخل المعجم. فالحَكَمُ الصوتُ لا أسهلُ النطقين على الطالب:
   من قال كلمةً أخرى لم يرجح له شيء. و`pr` نطقُ الكلمة المختار بأرقام نبره.
   🎯 و`GAIN` رجحانٌ بيّنٌ لا بشعرة — قِيس (١٢ ديسمبر · ٨٨٣ كلمةً سليمة بثلاثة أصوات، و٧٨ كلمةً استُبدلت عمداً):
      بلا نطقٍ آخر: ٥٧ إنذاراً كاذباً وكُشف ٦١ · بلا حدٍّ: ١٣ و٤٨ · عند ١٢: ١٣ و٥٢ · **عند ٢٠: ١٧ و٥٦**.
      ⚠️ والأصواتُ آليّة: لم يُقس على طلّابٍ بعد */
const TRY = 80, GAIN = 20;
export function judge(logits, T, V, text, dict, model, frameSec){
  const logp = logSoftmax(logits, T, V);
  const { words, oov } = pronounce(text, dict);
  const ids = model.vocab;
  const num = ph => ph.map(p => ids[p]).filter(x => x != null);
  let wds = words.map(w => ({ w: w.w, pr: w.raw, ids: num(w.ph) }));
  const cand = ARPA.map(p => ids[p]).filter(x => x != null);
  const opt = { sil: ids[model.sil] ?? -1, blank: ids[model.blank] ?? -1, minFrames: model.minFrames || 1 };
  const back = Object.fromEntries(Object.entries(ids).map(([k, v]) => [v, k]));
  /* مع طبقة التقييم: الدرجةُ توقّعُ المصحّحين، و«راجِعه» دون حدّها (إنذارٌ كاذب نحو ١٠٪ على السليم) */
  const sc = model.scorer, lrn = !!sc && sc.mu.length === 2 * V + 8;
  const grade = (al, ws) => {
    const scored = score(logp, V, al.phones, cand);
    scored.forEach(p => { p.ph = back[p.id]; p.heardPh = back[p.heard]; });
    if(lrn){
      learned(logp, V, scored, sc).forEach((y, i) => { scored[i].pred = y; scored[i].raw = scored[i].score; scored[i].score = Math.round(100 * Math.min(1, Math.max(0, y / 2))); });
      replaced(ws, scored);
    }
    return scored;
  };
  let al = align(logp, T, V, wds, opt), scored = grade(al, wds);
  if(model.alts && al.ok){
    const shaky = [...new Set(scored.filter(p => p.score < TRY).map(p => p.word))];
    let moved = false;
    for(const i of shaky) for(const raw of model.alts(wds[i].w, wds[i].pr) || []){
      const ws = wds.map((w, j) => j === i ? { ...w, pr: raw, ids: num(bare(raw)) } : w);
      const a = align(logp, T, V, ws, opt);
      if(a.ok && a.total > al.total + GAIN){ al = a; wds = ws; moved = true; }
    }
    if(moved) scored = grade(al, wds);
  }
  const out = wordsOf(wds, scored, frameSec, lrn ? { weakBelow: 100 * sc.weakBelow / 2 } : undefined);
  out.forEach((w, i) => { w.pr = wds[i].pr; });
  return { ok: al.ok, oov, words: out, phones: scored, ...(lrn && { learned: true }) };
}
