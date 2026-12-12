/* ══════════════════════════════════════════════════════════
   بيان — stress.js  النبرُ في «التدرّب بصوتك»: موضعُه في الكلمة، ومقارنتُه بصوت الطالب (🆕 b278)

   🎯 **طلبُ المالك (١١ ديسمبر) ولقطتُه:** «the comparison to include the stress as well» — والكلماتُ تحت الرسم كما في
      ELSA: «Could you · SEND · the · re-PORT?».
   ① **موضعُ النبر من المعجم** (CMUdict — حاضرٌ مع نموذج النطق): كلُّ حرفِ علّةٍ برقمه (١ نبرٌ أوّل · ٢ ثانٍ · ٠ بلا نبر).
      وتُكتب الكلمةُ للطالب (`label`): كلمةُ المعنى ذاتُ المقطع الواحد كبيرة («SEND») · وذاتُ المقاطع مقسومةٌ ومقطعُها المنبورُ
      كبير («re-PORT») · وكلماتُ الربط صغيرة («the» · «could you») — فالكبيرُ ما يُضغط عليه في الجملة.
      ⚠️ **وتقسيمُ الهجاء تقريبيّ** (`syllables`): حروفُ العلّة في الكتابة بعدد حروف العلّة في النطق، وإلّا لم تُقسم الكلمة
      وكُتبت كما هي — فلا تُعرض قسمةٌ خاطئة.
   ② **وموضعُه في الصوت** (`cues`): نموذجُ النطق يعرف متى نُطق كلُّ صوت، فيُقاس كلُّ حرفِ علّةٍ في الكلمة بثلاث: طولُه وعلوُّه
      (الطاقة) وارتفاعُ نغمته.
   ③ **والحكمُ تلميحٌ لا درجة** (`misplaced`): مقطعٌ غلب المنبورَ بوزنٍ واحدٍ لأدلّته الثلاثة، منسوبةً إلى صوت الأصل — فما يطول أو
      يعلو بطبعه في الكلمة لا يُحسب على الطالب.
      🆕 b284 · **وكان يُحكم بأبرز المقاطع داخل الكلمة**، ففي ذات المقطعين يزن فرقُ عُشر ديسيبل وزنَ عشرة: أخطأ في ٣٦ كلمةً من ٢٣٤
      سليمةِ النبر. والأوزانُ اليومَ من أزواجٍ يتبدّل نبرُها بمعناها (REcord · reCORD) — ١٦ زوجاً بصوتين: يُكشف نحوُ نصفها،
      ويُخطأ في ٥٪ من السليم. ⇒ ما لم تُشر إليه الحلقةُ ليس شهادةً بصحّته، فلا يُقال للطالب «نبرُك صحيح».
      ⚠️ **ولم يُقس على طلّابٍ بعد** — فيُعرض تلميحاً، والأذنُ مرجعٌ معه.
   نقيٌّ يُقاس في node (`tools/stress.test.mjs`).
   ══════════════════════════════════════════════════════════ */

export const VOWELS = Object.freeze(new Set(['AA', 'AE', 'AH', 'AO', 'AW', 'AY', 'EH', 'ER', 'EY', 'IH', 'IY', 'OW', 'OY', 'UH', 'UW']));

/* كلماتُ الربط: لا يُضغط عليها في الجملة عادةً، فتُكتب صغيرة ولا يُحكم على نبرها */
export const FUNC = Object.freeze(new Set(('a an the and or but if so as at by for from in into of off on onto out over to up with ' +
  'about than then that this these those there here is am are was were be been being do does did have has had will would shall should ' +
  'can could may might must i me my mine you your yours he him his she her hers it its we us our they them their what which who whom ' +
  'whose when where why how not no nor just very too also some any all each both than s t ll ve re d m').split(' ')));

/* مدخلُ المعجم ⇒ أرقامُ النبر لحروف العلّة بترتيبها: 'R IH0 P AO1 R T' ⇒ [0, 1] */
export const digits = raw => String(raw || '').trim().split(/\s+/).filter(p => /\d$/.test(p)).map(p => +p.slice(-1));

const DIGRAPH = /^(th|sh|ch|ph|wh|gh|qu|ck)/;
/* حرفا علّةٍ متجاوران قد ينطقان مقطعين: «i-de-a» · «sci-ence» · «val-u-a-ble» — يُفصلان حين ينقص العددُ وحده (🆕 b284) */
const HIATUS = /i(?=[aeou])|u(?=[aeio])|e(?=[ou])|e(?=a$)|e(?=at(?:e|i|o))|o(?=e[mt]|i(?:ng|c))|e(?=ing)/;
/* بدايةُ مقطعٍ ممكنةٌ من حرفين أو ثلاثة: «coun-try» لا «count-ry» */
const ONSET = /^(?:[bcfgp]l|[bcdfgpt]r|ch|sh|th|ph|wh|s[ckptw]|sl|s[cpt]r|spl|thr|shr|[gq]u)$/;
/* الكلمةُ مكتوبةً ⇐ مقاطعُ بعدد حروف العلّة في النطق n ⇒ ['re', 'port'] أو null إن لم يتّفق العدد.
   🆕 b284 · «enjoy» و«today» كانتا لا تُقسمان: الواوُ أو الألفُ ومعها «y» صوتٌ واحد، وكانت تُعدّ اثنين. و«idea» و«science»
   أيضاً: ما نقص فيه العددُ يُجرَّب بفصل حرفي علّةٍ متجاورين، ولا يُقبل إلا إن وافق العددَ بلا اختيار */
export function syllables(word, n){
  const w = String(word || '');
  if(!w || !(n > 0)) return null;
  if(n === 1) return [w];
  const lw = w.toLowerCase();
  const raw = [];
  const re = /[aeiou]+(?:y(?![aeiou]))?|y(?![aeiou])/g;
  let m;
  while((m = re.exec(lw))){
    if(m[0] === 'y' && m.index === 0) continue;                 // «y» في أوّل الكلمة صامت: «yes» · «you»
    const q = m[0][0] === 'u' && m[0].length > 1 && /[qg]/.test(lw[m.index - 1] || '');   // «qu» · «gu»: الواوُ ليست مقطعاً
    raw.push([m.index + (q ? 1 : 0), m.index + m[0].length]);
  }
  /* العلّةُ الصامتةُ في الآخر: «make» · «loved» · «takes» — وتبقى في «-le» بعد صامت («ta-ble») */
  const last = raw[raw.length - 1];
  const mute = raw.length > 1 && /^e[sd]?$/.test(lw.slice(last[0])) && !/[^aeiou]le$/.test(lw) ? raw.slice(0, -1) : raw;
  const split = gs => {
    const out = [];
    let left = n - gs.length;
    if(left <= 0) return gs;
    const at = gs.map(g => { const x = lw.slice(g[0], g[1] + 2).search(HIATUS); return x >= 0 && g[0] + x + 1 < g[1] ? g[0] + x + 1 : -1; });
    if(at.filter(x => x > 0).length !== left) return gs;
    gs.forEach((g, i) => at[i] > 0 ? out.push([g[0], at[i]], [at[i], g[1]]) : out.push(g));
    return out;
  };
  const groups = [mute, split(mute), raw, split(raw)].find(g => g.length === n);
  if(!groups) return null;
  const cuts = [];
  for(let i = 0; i < n - 1; i++){
    const a = groups[i][1], b = groups[i + 1][0], cons = lw.slice(a, b);
    let c;
    if(i === n - 2 && /[^aeiou]le$/.test(lw) && b === lw.length - 1) c = b - 2;   // «-Cle» مقطعٌ وحده: «ta-ble» · «lit-tle»
    else if(!cons) c = a;                                            // «i-de-a»
    else if(cons.length <= 1) c = a;                                 // V-CV: «re-port» · «a-ble»
    else if(cons.length === 2 && DIGRAPH.test(cons)) c = cons === 'ck' ? b : a;   // «fa-ther» · «tick-et»
    /* 🆕 b284 · وثلاثةُ صوامتَ فأكثر: آخرُها بدايةُ المقطع التالي — «gov-ern-ment» لا «go-ver-nment» · «birth-day» لا «bir-thday» */
    else if(cons.length > 2) c = b - ([3, 2].find(k => cons.length > k && ONSET.test(cons.slice(-k))) || 1);
    else c = a + 1;                                             // VC-CV: «com-pu-ter» · «pic-ture»
    cuts.push(c);
  }
  const out = [];
  let a = 0;
  for(const c of cuts){ out.push(w.slice(a, c)); a = c; }
  out.push(w.slice(a));
  return out.every(Boolean) ? out : null;
}

/* الكلمةُ للطالب: «SEND» · «re-PORT» · «the» — `d` أرقامُ نبرها (أو null لكلمةٍ خارج المعجم) */
export function label(word, d){
  const w = String(word || ''), lw = w.toLowerCase().replace(/[’]/g, "'");
  if(!d?.length || FUNC.has(lw) || FUNC.has(lw.split("'")[0])) return w;
  if(d.length === 1) return w.toUpperCase();
  const s = syllables(w, d.length), at = d.indexOf(1);
  if(!s || at < 0) return w;
  return s.map((x, i) => i === at ? x.toUpperCase() : x.toLowerCase()).join('-');
}

/* قطعُ الرسم (`pitch_view.js`): كلُّ كلمةِ معنى قطعةٌ وحدها، وكلماتُ الربط المتتابعةُ قطعةٌ واحدة — كما في لقطة المالك:
   «Could you · SEND · the · re-PORT». ws كلماتُ النموذج بزمنها (ثوانٍ) ⇒ [{ t0, t1, label, fn }] */
export function groups(ws, dict){
  const out = [];
  for(const w of ws || []){
    if(w.t0 == null || w.t1 == null) continue;
    const lw = String(w.w).toLowerCase(), fn = FUNC.has(lw) || FUNC.has(lw.split("'")[0]);
    const lab = label(w.s ?? w.w, digits(dict?.(lw)));
    const last = out[out.length - 1];
    if(fn && last?.fn){ last.t1 = w.t1; last.label += ' ' + lab; }
    else out.push({ t0: w.t0, t1: w.t1, label: lab, fn });
  }
  return out;
}

/* الكلمةُ في نصّ البطاقة ⇒ [{ s, on }] قطعٌ يُبرز منها المنبور (on) — أو null إن لم يُعرف نبرُها أو كانت كلمةَ ربط */
export function marks(word, d){
  const w = String(word || ''), lw = w.toLowerCase().replace(/[’]/g, "'");
  if(!d?.length || FUNC.has(lw) || FUNC.has(lw.split("'")[0])) return null;
  if(d.length === 1) return [{ s: w, on: true }];
  const s = syllables(w, d.length), at = d.indexOf(1);
  return s && at >= 0 ? s.map((x, i) => ({ s: x, on: i === at })) : null;
}

/* أدلّةُ كلّ حرفِ علّةٍ في كلمة ⇒ [[طولُه (لوغاريتم), علوُّه dB, نغمتُه]] · vs [{ a, b }] حدودُها بالثواني ·
   energy(a, b) ⇒ dB · pitch(a, b) ⇒ نغمةٌ أو null */
export const cues = (vs, energy, pitch) => (vs || []).map(v => [Math.log(Math.max(.01, v.b - v.a)), energy(v.a, v.b), pitch(v.a, v.b)]);
/* أوزانُ الطول والعلوّ والنغمة: `me` غلبةُ المقطع على المنبور في صوت الطالب · `rel` وزيادتُها على ما في الأصل · `min` أقلُّ مجموعٍ يُحكم به
   (انحدارٌ لوجستيّ، والأرقامُ مقرَّبة؛ ومتحقَّقٌ منه بحذف كلماتٍ والحكم عليها بما تعلّمه من سواها: ٤٤٪ عند ٥٪) */
const W = Object.freeze({ me: [1.4, .1, .25], rel: [.8, 0, .1], min: 1.5 });

/* المقطعُ الذي ضغط عليه الطالبُ في غير موضعه ⇒ ترتيبُه، أو −١ (في موضعه، أو لا يتبيّن).
   want موضعُ النبر · og و me أدلّةُ الأصل والطالب (`cues`) بعدد المقاطع نفسِه */
export function misplaced(want, og, me){
  if(!(want >= 0) || !og || og.length !== me?.length) return -1;
  const over = (s, j, k) => s[j][k] == null || s[want][k] == null ? null : s[j][k] - s[want][k];
  let at = -1, best = W.min;
  me.forEach((_, j) => {
    if(j === want) return;
    let sum = 0;
    for(let k = 0; k < 3; k++){
      const a = over(me, j, k), b = over(og, j, k);
      if(a != null) sum += W.me[k] * a + (b != null ? W.rel[k] * (a - b) : 0);
    }
    if(sum > best){ at = j; best = sum; }
  });
  return at;
}

/* كلماتُ وحدةٍ من النموذج ⇒ حدودُ حروف علّتها بالثواني.
   ws [{ w, ph: [{ ph, a, b }] }] (a, b بالإطارات) · frameSec ⇒ [[{ a, b }] لكلّ كلمة] */
export const vowelsOf = (ws, frameSec) => (ws || []).map(w => (w.ph || []).filter(p => VOWELS.has(p.ph) && p.b > p.a)
  .map(p => ({ a: p.a * frameSec, b: p.b * frameSec })));

/* الطاقةُ بالديسيبل بين a و b ثانيتين من عيّناتٍ بمعدّل rate */
export function energyOf(data, rate){
  return (a, b) => {
    const i = Math.max(0, Math.floor(a * rate)), j = Math.min(data?.length || 0, Math.ceil(b * rate));
    if(j <= i) return null;
    let s = 0;
    for(let k = i; k < j; k++) s += data[k] * data[k];
    return 10 * Math.log10(s / (j - i) + 1e-12);
  };
}
/* متوسّطُ النغمة بين a و b ثانيتين من منحنًى { points: [{ t (م.ث), st }] } — أو null إن لم يكن فيه مجهور */
export function pitchOf(c){
  return (a, b) => {
    const v = (c?.points || []).filter(p => p.st != null && p.t >= a * 1000 && p.t <= b * 1000).map(p => p.st);
    return v.length ? v.reduce((s, x) => s + x, 0) / v.length : null;
  };
}

/* الخلاصة: كلماتُ الطالب والأصل من النموذج (بترتيبٍ واحد) ⇒ [{ w, label, want, st: 'ok'|'off'|null, said }]
   dict(w) مدخلُ الكلمة في المعجم · me/og { ws, frameSec, energy, pitch }.
   🆕 b284 · وموضعُ النبر ممّا **قاله الأصل** (`pr` · النطقُ الذي اختاره له النموذج) لا من المعجم وحده: «an important record»
   اسمٌ نبرُه أوّلُه، والمعجمُ لا يحمل إلا الفعل. و`said` null حين لا تُقسم الكلمة — فلا تُكتب نصيحةٌ ناقصة */
export function judgeWords(text, dict, me, og = null){
  const mv = vowelsOf(me?.ws, me?.frameSec), ov = og ? vowelsOf(og.ws, og.frameSec) : [];
  return (me?.ws || []).map((w, i) => {
    const d = digits(og?.ws?.[i]?.pr || dict(String(w.w).toLowerCase()));
    const lw = String(w.w).toLowerCase();
    const want = d.length > 1 && !FUNC.has(lw) ? d.indexOf(1) : -1;
    const base = { w: w.s ?? w.w, label: label(w.s ?? w.w, d), want, st: null, said: null };
    if(want < 0 || mv[i]?.length !== d.length) return base;
    if(ov[i]?.length !== d.length) return base;            // بلا أصلٍ يُقابَل به لا حكم
    const at = misplaced(want, cues(ov[i], og.energy, og.pitch), cues(mv[i], me.energy, me.pitch));
    const s = at < 0 ? null : syllables(w.s ?? w.w, d.length);
    return { ...base, st: at < 0 ? 'ok' : 'off', said: s ? s.map((x, j) => j === at ? x.toUpperCase() : x.toLowerCase()).join('-') : null };
  });
}
