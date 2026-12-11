/* ══════════════════════════════════════════════════════════
   بيان — audio_pitch.js  خطُّ التنغيم: المنطقُ النقيّ (b223 · مختبر الصوتيّات، الخطوة ٦)

   الخطّة (٦ نوفمبر): «وحدةٌ نقيّة لتتبّع ارتفاع الصوت وانخفاضه، تُختبر في node بإشاراتٍ صوتيّة مصنوعة معروفة النتيجة · يُرسم
   المنحنى بالنسبة إلى مدى صوت صاحبه، ويُعرض منحنى الطالب فوق منحنى الأصل للسطر الواحد، وتظهر عليهما مواضع الوقفات». وفي النقاش:
   «وضعُ موجة الصوت بجوار موجة الأصل يبدو مقارنةً ولا يقيس شيئاً … أمّا خطّ التنغيم فيُرسم بالنسبة إلى مدى صوت صاحبه، فيُقارَن
   شكل اللحن لا حدّة الصوت، وهو ما تسمعه الأذن فعلاً». والقياسُ في `tools/audio_pitch.test.mjs`، والرسمُ في `lines_practice.js`.

   ① **الارتفاعُ بـYIN** (de Cheveigné · Kawahara 2002): دالّةُ الفرق، فمتوسّطُها التراكميّ المعيَّر، فأوّلُ انخفاضٍ تحت العتبة
      ثمّ قاعُه، فاستيفاءٌ بقطعٍ مكافئ. وإطارٌ أخفضُ من الأعلى بعشرين ديسيبل لا يُسأل (صمتٌ أو نَفَس) — فالوقفةُ فجوةٌ في الخطّ.
   ② **ثمّ التنظيف** (`clean`): المقطعُ المجهورُ أقصرُ من ثلاثين م.ث يسقط، والقفزةُ بديوانٍ (ضعفٌ أو نصف) تُطوى إلى وسيط
      جوارها — وهو أشهرُ أخطاء التتبّع — ثمّ وسيطُ خمسة إطاراتٍ داخل كلّ مقطع لا عبر الفجوة.
   ③ **والمنحنى بأنصاف النغمات حول وسيط صاحبه** (`semis`): صوتُ الطالب وصوتُ الأصل يختلفان حدّةً، ويُقارَن الشكلُ وحده —
      الصاعدُ صاعدٌ في الصوتين.
   ══════════════════════════════════════════════════════════ */

/* `range` مدى الرسم بأنصاف النغمات حول الوسيط: ±٦ — صعودُ السؤال وهبوطُ الخبر في الإنجليزيّة بين ثلاثٍ وثماني نغمات،
   فيملآن أكثرَ المخطّط، ورجفةُ نغمةٍ أو اثنتين تبقى صغيرة. ⚠️ لا مدى يُحسب من الخطّين: يُكبّر رجفةَ الصوت الرتيب فيبدو صعوداً
   (وكان ±١٠ أوّلاً: هبوطُ ٥٫٨ نغمات ملأ ربعَ الارتفاع — رُئي في لقطة) */
/* 🆕 b230 · و`tailMs` نافذةُ الرسم: السطرُ الأطولُ من ستّ ثوانٍ يُرسم آخرُه وحده — قرارُ المالك (٨ نوفمبر): «عرض آخر 8 ثوان أو
   الطول الموصى به». والموصى به ستّ: الجملةُ في الحوار بين ثانيتين وأربع، وصعودُ السؤال وهبوطُ الخبر في آخر ثانيةٍ منها — وثماني
   ثوانٍ في عرض الهاتف (نحو ثلاثمئة نقطة) ثلاثُ قراءاتٍ للنقطة، فيعود الخطُّ شرائط (رُئي في لقطة المالك لسطرٍ من عشرين ثانية) */
/* 🆕 b275 · و`loose` عتبةُ الصوت الحقيقيّ: إطارٌ لم ينزل فيه الفرقُ تحت `thresh` يُؤخذ أعمقُ قاعٍ فيه إن نزل تحت ٠٫٣٥ — وهو
   ما يقترحه أصلُ YIN نفسُه حين لا يبلغ إطارٌ العتبة. ⚠️ لقطةُ المالك (١١ ديسمبر · السطر ١، الجزء ١): خطُّ الأصل متّصل وخطُّه ثلاثُ
   نُتَف. والسببُ أنّ ٠٫١٥ ضُبطت على إشاراتٍ مصنوعة وعلى صوت الأصل المصقول، وكلامُ الإنسان من ميكروفون فيه ضجيجٌ وصدى ورجفة:
   قِيس على خمسة تسجيلاتٍ بشريّة حقيقيّة (LibriSpeech وخطبة، وأحدُها مضغوطٌ بـOpus مع ضجيجٍ وصدى كما يسجّل المتصفّح) ⇐ المرسومُ
   من الصوت المجهور تضاعف بين مرّتين وعشرين، و٨٨–٩٧٪ ممّا أُضيف على نغمتين من جاره المؤكَّد. والتفصيلُ في STATE.md عند b275.
   و`bridgeMs` فجوةٌ تُعبر في الرسم: الحرفُ المهموس داخل الكلمة (س · ت · ك) يقطع الصوتَ المجهور بين ثلاثين وثمانين م.ث، فيتقطّع
   الخطُّ نُتَفاً بلا وقفةٍ يسمعها أحد · وما زاد عليها وقفةٌ حقيقيّة تبقى فجوة */
export const PITCH = Object.freeze({ rate: 16000, winMs: 25, hopMs: 10, fmin: 70, fmax: 450, thresh: 0.15, loose: 0.35, gateDb: -20, minRunMs: 30,
                                     range: 6, tailMs: 6000, bridgeMs: 80, minMs: 60 });

/* إطارٌ واحد: الترددُ بالهرتز أو null بلا دورٍ واضح. d · dp مخزنان يُعاد استعمالُهما */
function yin(x, off, W, tauMin, tauMax, rate, thresh, dp, loose = 0){
  let run = 0;
  dp[0] = 1;
  for(let tau = 1; tau <= tauMax; tau++){
    let s = 0;
    for(let i = 0; i < W; i++){ const v = x[off + i] - x[off + i + tau]; s += v * v; }
    run += s;
    dp[tau] = run > 0 ? s * tau / run : 1;
  }
  let tau = -1;
  for(let t = tauMin; t <= tauMax; t++){
    if(dp[t] < thresh){ while(t + 1 <= tauMax && dp[t + 1] < dp[t]) t++; tau = t; break; }
  }
  /* 🆕 b275 · ولا انخفاضَ تحت العتبة ⇒ أعمقُ قاعٍ محلّيٍّ تحت `loose` (قاعٌ لا حافّةٌ تنحدر إلى أطول دور) */
  if(tau < 1 && loose > thresh){
    let m = loose;
    for(let t = tauMin; t < tauMax; t++) if(dp[t] < m && dp[t] <= dp[t - 1] && dp[t] <= dp[t + 1]){ m = dp[t]; tau = t; }
  }
  if(tau < 1) return null;
  const a = dp[tau - 1], b = dp[tau], c = tau < tauMax ? dp[tau + 1] : b;
  const den = a + c - 2 * b;
  const sh = den > 0 ? Math.max(-0.5, Math.min(0.5, (a - c) / (2 * den))) : 0;
  return rate / (tau + sh);
}

/* عيّناتٌ أحاديّة ⇒ [{ t, hz }] — t منتصفُ الإطار بالمللي ثانية، وhz null حيث لا صوتَ مجهور */
export function track(samples, rate = PITCH.rate, o = {}){
  const { winMs, hopMs, fmin, fmax, thresh, loose, gateDb } = { ...PITCH, ...o };
  const W = Math.max(8, Math.round(rate * winMs / 1000)), hop = Math.max(1, Math.round(rate * hopMs / 1000));
  const tauMin = Math.max(2, Math.floor(rate / fmax)), tauMax = Math.ceil(rate / fmin);
  const n = samples?.length || 0;
  const frames = n - W - tauMax >= 0 ? Math.floor((n - W - tauMax) / hop) + 1 : 0;
  const rms = new Float32Array(frames);
  let peak = 0;
  for(let f = 0; f < frames; f++){
    let s = 0;
    for(let i = f * hop, e = i + W; i < e; i++){ const v = samples[i]; s += v * v; }
    rms[f] = Math.sqrt(s / W);
    if(rms[f] > peak) peak = rms[f];
  }
  const gate = Math.max(peak * Math.pow(10, gateDb / 20), 1e-3);
  const dp = new Float64Array(tauMax + 1);
  const out = new Array(frames);
  for(let f = 0; f < frames; f++){
    const t = Math.round((f * hop + W / 2) / rate * 1000);
    out[f] = { t, hz: rms[f] >= gate ? yin(samples, f * hop, W, tauMin, tauMax, rate, thresh, dp, loose) : null };
  }
  return out;
}

const median = a => { const s = [...a].sort((x, y) => x - y); return s.length ? s[s.length >> 1] : null; };
/* المقاطعُ المجهورة المتّصلة ⇒ [[i0, i1)] */
function runs(pts){
  const out = [];
  for(let i = 0; i < pts.length;){
    if(pts[i].hz == null){ i++; continue; }
    let j = i;
    while(j < pts.length && pts[j].hz != null) j++;
    out.push([i, j]); i = j;
  }
  return out;
}

/* ② التنظيف ⇒ نقاطٌ جديدة */
export function clean(points, { hopMs = PITCH.hopMs, minRunMs = PITCH.minRunMs } = {}){
  const pts = (points || []).map(p => ({ t: p.t, hz: p.hz ?? null }));
  const minRun = Math.max(1, Math.round(minRunMs / hopMs));
  for(const [a, b] of runs(pts)) if(b - a < minRun) for(let i = a; i < b; i++) pts[i].hz = null;
  /* الديوان: كلُّ إطارٍ يُقابَل بوسيط تسعة حوله (من المجهور)، وما بعُد عنه ضعفاً أو نصفاً يُطوى إليه */
  const raw = pts.map(p => p.hz);
  for(let i = 0; i < pts.length; i++){
    if(raw[i] == null) continue;
    const near = [];
    for(let j = Math.max(0, i - 4); j <= Math.min(pts.length - 1, i + 4); j++) if(raw[j] != null) near.push(raw[j]);
    const m = median(near);
    let h = raw[i];
    if(h > m * 1.7) h /= 2;
    else if(h < m / 1.7) h *= 2;
    pts[i].hz = h;
  }
  /* 🔴 والديوانُ على السطر كلِّه: مقطعٌ مجهورٌ بتمامه على نصف التردّد لا يكشفه الجوار — فجوارُه من المقطع نفسِه. قِيس على
     ملفٍّ حقيقيّ (`l1-a1.mp3` من صفحة bayanclass.com): مقاطعُ من عشرة إطاراتٍ إلى سبعة عشر بـ٨٤ و١١٠ و١٠٥ هـ بين مقاطعَ لقائلةٍ
     واحدة بـ١٨٨–٢٢٨ — وأكثرُها أواخرُ عبارات. والسطرُ لقائلٍ واحد ⇒ يُطوى كلُّ إطارٍ بعُد عن وسيط السطر أكثرَ من ١٫٧٥ (نحو عشر
     نغمات) إليه بالدواوين — وحركةُ الصوت الحقيقيّة في سطرٍ واحد قلّما تبلغ ذلك */
  const gm = median(pts.filter(p => p.hz != null).map(p => p.hz));
  if(gm) for(const p of pts){
    if(p.hz == null) continue;
    while(p.hz > gm * 1.75) p.hz /= 2;
    while(p.hz < gm / 1.75) p.hz *= 2;
  }
  for(const [a, b] of runs(pts)){
    const v = pts.slice(a, b).map(p => p.hz);
    for(let i = a; i < b; i++){
      const w = v.slice(Math.max(0, i - a - 2), Math.min(v.length, i - a + 3));
      pts[i].hz = median(w);
    }
  }
  return pts;
}

/* ③ أنصافُ النغمات حول الوسيط ⇒ { points: [{ t, st }], med, span: [t0, t1] | null } */
export function semis(points){
  const v = (points || []).filter(p => p.hz != null).map(p => p.hz);
  if(v.length < 3) return { points: (points || []).map(p => ({ t: p.t, st: null })), med: null, span: null };
  const med = median(v);
  const pts = points.map(p => ({ t: p.t, st: p.hz != null ? 12 * Math.log2(p.hz / med) : null }));
  const voiced = pts.filter(p => p.st != null);
  return { points: pts, med, span: [voiced[0].t, voiced[voiced.length - 1].t] };
}

/* كلُّه معاً: عيّناتُ السطر ⇒ منحناه */
export const contour = (samples, rate = PITCH.rate, o = {}) => semis(clean(track(samples, rate, o), o));

/* 🆕 b275 · خطوطُ الرسم ⇒ [[{ t, st }…]]: المقاطعُ المجهورة، وما بينها دون `bridgeMs` يُعبر، وما قصُر بعد ذلك عن `minMs` يسقط.
   وهي هي ما يرسمه `geometry` وما يحكم عليه `ending` — فلا يُقال للطالب عن خطٍّ لا يراه */
/* 🆕 b276 · و`jumpSt` قفزةٌ تقطع الخطّ: نغماتٌ بين نقطتين متجاورتين لا يقفزها صوتٌ في عُشر ثانية — والعبورُ (`bridgeMs`) كان
   يصل طرفي فجوةٍ بينهما خمسُ نغماتٍ أو ستّ فيرسم جرفاً قائماً (لقطةُ المالك · ١١ ديسمبر: «Intonation of line 1, part 4»).
   وبلا ذكرٍ لا قطع، كما كان */
export function strokes(c, { hopMs = PITCH.hopMs, bridgeMs = PITCH.bridgeMs, minMs = PITCH.minMs, jumpSt = Infinity } = {}){
  if(!c?.span) return [];
  const [t0, t1] = c.span, gap = Math.max(hopMs * 3, bridgeMs);
  const runs = [];
  let cur = null, prev = null, last = null;
  for(const p of c.points || []){
    if(p.st == null || p.t < t0 || p.t > t1) continue;
    if(!cur || p.t - prev > gap || Math.abs(p.st - last) > jumpSt){ cur = []; runs.push(cur); }
    cur.push(p); prev = p.t; last = p.st;
  }
  return runs.filter(r => r[r.length - 1].t - r[0].t >= minMs);
}

/* اتّجاهُ آخر السطر ⇒ 'rise' · 'fall' · 'level' · null.
   🆕 b273 · **وصار يُقال للطالب** سطراً فوق الخطّين (`chart` في lines_practice.js) — وكان للقياس وحده («الرسمُ لا يقول للطالب
   صاعد ولا هابط: يرى الخطّين ويسمع») حتى سأل المالك عن الرسم: «ماذا يعني هذا للطالب؟»
   🔴 b275 · **وصار حكماً على الحركة الأخيرة** في آخر `ms` من الخطّ المرسوم، لا ميلَ خطٍّ مستقيمٍ في ثلثه الأخير. لقطةُ المالك
   (١١ ديسمبر): الأصلُ ينزل ثمّ يصعد نحو نغمتين في آخره (فاصلةُ «Dr. Mona Hassan,») فقيل «هابط» — الميلُ يجمع النزول والصعود
   فيغلب الأطول. وصوتُ الطالب قيل «هابط» وخطُّه المرسوم مستوٍ: الحكمُ كان على نُتَفٍ لا تُرسم. ⇐ الآن: آخرُ النقاط (`endMs`)
   تُقابَل بأخفض الخطّ وأعلاه في النافذة، **والأحدثُ منهما يحسم**: قاعٌ بعد القمّة ثمّ صعودٌ منه ⇐ صاعد، وقمّةٌ بعد القاع ثمّ
   نزولٌ منها ⇐ هابط · والحركةُ دون `st` نغمةً ونصف ⇐ مستوٍ · والنافذةُ آخرُ عبارةٍ بعد آخر وقفة */
export function ending(c, { ms = 700, endMs = 100, st = 1.5, k = 2, pauseMs = 250, bridgeMs, jumpSt } = {}){
  /* 🆕 b276 · وخياراتُ الخطوط من الرسم نفسِه إن مُرّرت — فلا يُحكم على خطٍّ غير المرسوم */
  const rs = strokes(c, { ...(bridgeMs != null && { bridgeMs }), ...(jumpSt != null && { jumpSt }) });
  if(!rs.length) return null;
  const pts = rs.flatMap(r => smooth(r, k)), t1 = pts[pts.length - 1].t;
  /* والنافذةُ لا تعبر وقفة: آخرُ عبارةٍ بعد آخر سكتةٍ أطولَ من `pauseMs` — فلا تُقابَل كلمةٌ بعد السكتة بما قبلها */
  let from = t1 - ms;
  for(let i = pts.length - 1; i > 0 && pts[i].t >= from; i--) if(pts[i].t - pts[i - 1].t > pauseMs){ from = pts[i].t; break; }
  const win = pts.filter(p => p.t >= from);
  if(win.length < 4) return null;
  const last = win.filter(p => p.t >= t1 - endMs), e = last.reduce((a, p) => a + p.st, 0) / last.length;
  let lo = 0, hi = 0;
  win.forEach((p, i) => { if(p.st < win[lo].st) lo = i; if(p.st > win[hi].st) hi = i; });
  const up = e - win[lo].st, down = win[hi].st - e;
  if(up >= st && (down < st || lo > hi)) return 'rise';
  if(down >= st && (up < st || hi > lo)) return 'fall';
  return 'level';
}

/* 🆕 b230 · آخرُ `ms` من المجهور ⇒ منحنًى بالشكل نفسِه ومعه `trimmed`، **ويُعاد توسيطُه على وسيط النافذة**: وسيطُ السطر كلِّه
   يُزيح آخرَه عن الوسط إن كان أعلى أوّلِه أو أخفض. وما لم يطُل عن النافذة يعود كما هو (`trimmed: false`) */
export function tail(c, ms = PITCH.tailMs){
  if(!c?.span || !(ms > 0) || c.span[1] - c.span[0] <= ms) return c?.span ? { ...c, trimmed: false } : c;
  const from = c.span[1] - ms;
  const pts = c.points.filter(p => p.t >= from);
  const v = pts.filter(p => p.st != null).map(p => p.st);
  if(v.length < 3) return { ...c, trimmed: false };
  const m = median(v);
  const out = pts.map(p => ({ t: p.t, st: p.st != null ? p.st - m : null }));
  const voiced = out.filter(p => p.st != null);
  return { points: out, med: c.med != null ? c.med * Math.pow(2, m / 12) : null,
           span: [voiced[0].t, voiced[voiced.length - 1].t], trimmed: true };
}

/* 🆕 b230 · ونافذةُ الخطّين معاً، **والأصلُ مرجعُها**: إن طال عن `ms` قُصّ إلى آخره، وقُصّ صوتُ الطالب **بالنسبة نفسِها** من
   آخره — فيُقابَل آخرُ الجملة بآخرها ولو اختلف الإيقاع · وما لم يطُل الأصلُ يُرسم الخطّان كاملين: قصُّ أحدهما وحده يُقابل آخرَ
   جملةٍ بجملةٍ كاملة (أصلٌ من خمس ثوانٍ وطالبٌ تمهّل فبلغ سبعاً) · وبلا أصلٍ يُقصّ صوتُ الطالب بالنافذة نفسِها */
export function pair(og, me, ms = PITCH.tailMs){
  if(og?.span){
    const o = tail(og, ms);
    if(!o.trimmed) return { og: o, me: me?.span ? { ...me, trimmed: false } : me, trimmed: false };
    const m = me?.span ? tail(me, (me.span[1] - me.span[0]) * ms / (og.span[1] - og.span[0])) : me;
    return { og: o, me: m, trimmed: true };
  }
  const m = tail(me, ms);
  return { og, me: m, trimmed: !!m?.trimmed };
}

/* 🆕 b230 · تنعيمٌ للرسم وحده: متوسّطٌ متحرّكٌ (±k إطاراً) داخل كلّ مقطعٍ مجهور، ولا يعبر الوقفة — فرجفةُ الإطار لا تُرسم سنّاً */
export function smooth(points, k = 2){
  const pts = points || [];
  const out = pts.map(p => ({ t: p.t, st: p.st }));
  for(let i = 0; i < pts.length;){
    if(pts[i].st == null){ i++; continue; }
    let j = i;
    while(j < pts.length && pts[j].st != null) j++;
    for(let a = i; a < j; a++){
      let s = 0, n = 0;
      for(let b = Math.max(i, a - k); b <= Math.min(j - 1, a + k); b++){ s += pts[b].st; n++; }
      out[a].st = s / n;
    }
    i = j;
  }
  return out;
}

/* 🆕 b230 · هندسةُ الرسم الجديد ⇒ { d, end, segs }: كلُّ مقطعٍ مجهورٍ منحنًى ناعم (Catmull-Rom ⇐ Bézier) لا خطوطٌ مكسورة، وما
   قصُر عن `minMs` يسقط (نُقطٌ تشوّش ولا تحمل لحناً)، و`end` آخرُ نقطةٍ مرسومة — علامةُ آخر الجملة حيث يُقرأ التنغيم.
   والإحداثيّاتُ كـ`path` (الزمنُ عرضاً، وأنصافُ النغمات ارتفاعاً، والعربيُّ من اليمين)، ونقطةُ التحكّم لا تخرج عن المخطّط.
   و`padY` حاشيةُ الأعلى والأسفل وحدهما (فيهما «أعلى» و«أخفض» في المخطّط) — وبلا ذكرٍ هي `pad` */
export function geometry(c, { w = 300, h = 90, pad = 6, padY = pad, range = PITCH.range, hopMs = PITCH.hopMs, rtl = false, minMs = PITCH.minMs,
                                 bridgeMs = PITCH.bridgeMs, jumpSt = Infinity, step = 2 } = {}){
  if(!c?.span) return { d: '', end: null, segs: 0 };
  const [t0, t1] = c.span, dt = Math.max(1, t1 - t0);
  const X = t => { const x = pad + (t - t0) / dt * (w - 2 * pad); return rtl ? w - x : x; };
  const Y = st => h / 2 - Math.max(-range, Math.min(range, st)) / range * (h / 2 - padY);
  const f = v => Math.round(v * 10) / 10;
  const cy = v => Math.max(0, Math.min(h, v));
  /* 🆕 b275 · المقاطعُ من `strokes`: الفجوةُ دون `bridgeMs` تُعبر — وهي ما يحكم عليه `ending` */
  const kept = strokes(c, { hopMs, bridgeMs, minMs, jumpSt });
  let d = '', end = null;
  for(const r of kept){
    const s = r.filter((_, i) => i % step === 0 || i === r.length - 1).map(p => [X(p.t), Y(p.st)]);
    let seg = `M${f(s[0][0])} ${f(s[0][1])}`;
    for(let i = 0; i < s.length - 1; i++){
      const p0 = s[i - 1] || s[i], p1 = s[i], p2 = s[i + 1], p3 = s[i + 2] || p2;
      seg += ` C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(cy(p1[1] + (p2[1] - p0[1]) / 6))} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${
        f(cy(p2[1] - (p3[1] - p1[1]) / 6))} ${f(p2[0])} ${f(p2[1])}`;
    }
    d += (d ? ' ' : '') + seg;
    end = s[s.length - 1];
  }
  return { d, end: end ? [f(end[0]), f(end[1])] : null, segs: kept.length };
}

/* مسارُ SVG: الزمنُ من أوّل المجهور إلى آخره عرضاً، وأنصافُ النغمات ارتفاعاً (±range حول الوسط) — والفجوةُ تقطع الخطّ
   (إطارٌ غيرُ مجهور، أو بُعدٌ بين نقطتين فوق ثلاثة إطارات). و`rtl` يعكس الزمن لنصٍّ عربيّ.
   📌 b230 · الرسمُ صار بـ`geometry`، وهذا خطٌّ بكلّ إطار بلا تنعيم — يبقى للقياس: نقاطُه الإطاراتُ نفسُها فتُقرأ في الاختبار */
export function path(c, { w = 300, h = 90, pad = 4, range = PITCH.range, hopMs = PITCH.hopMs, rtl = false } = {}){
  if(!c?.span) return '';
  const [t0, t1] = c.span, dt = Math.max(1, t1 - t0);
  const X = t => { const x = pad + (t - t0) / dt * (w - 2 * pad); return rtl ? w - x : x; };
  const Y = st => h / 2 - Math.max(-range, Math.min(range, st)) / range * (h / 2 - pad);
  const f = v => Math.round(v * 10) / 10;
  let d = '', prev = null;
  for(const p of c.points){
    if(p.st == null || p.t < t0 || p.t > t1){ prev = null; continue; }
    d += (prev == null || p.t - prev > hopMs * 3 ? 'M' : 'L') + f(X(p.t)) + ' ' + f(Y(p.st)) + ' ';
    prev = p.t;
  }
  return d.trim();
}
