/* ══════════════════════════════════════════════════════════
   بيان — stress.js  النبرُ في «التدرّب بصوتك»: موضعُه في الكلمة، ومقارنتُه بصوت الطالب (🆕 b278)

   🎯 **طلبُ المالك (١١ ديسمبر) ولقطتُه:** «the comparison to include the stress as well» — والكلماتُ تحت الرسم كما في
      ELSA: «Could you · SEND · the · re-PORT?».
   ① **موضعُ النبر من المعجم** (CMUdict — حاضرٌ مع نموذج النطق): كلُّ حرفِ علّةٍ برقمه (١ نبرٌ أوّل · ٢ ثانٍ · ٠ بلا نبر).
      وتُكتب الكلمةُ للطالب (`label`): كلمةُ المعنى ذاتُ المقطع الواحد كبيرة («SEND») · وذاتُ المقاطع مقسومةٌ ومقطعُها المنبورُ
      كبير («re-PORT») · وكلماتُ الربط صغيرة («the» · «could you») — فالكبيرُ ما يُضغط عليه في الجملة.
      ⚠️ **وتقسيمُ الهجاء تقريبيّ** (`syllables`): حروفُ العلّة في الكتابة بعدد حروف العلّة في النطق، وإلّا لم تُقسم الكلمة
      وكُتبت كما هي — فلا تُعرض قسمةٌ خاطئة.
   ② **وموضعُه في الصوت** (`prominence`): نموذجُ النطق يعرف متى نُطق كلُّ صوت، فيُقاس كلُّ حرفِ علّةٍ في الكلمة بثلاث:
      طولُه وعلوُّه (الطاقة) وارتفاعُ نغمته — كلٌّ نسبةً إلى أخواته في الكلمة نفسها، والأبرزُ هو المنبور.
   ③ **والحكمُ تلميحٌ لا درجة** (`compare`): يُقال للكلمة «النبرُ على غير موضعه» إذا اختلف أبرزُ مقاطع الطالب عن المعجم
      **واتّفق الأصلُ مع المعجم** — فإن لم يتّفقا فالقياسُ نفسُه موضعُ شكّ، فلا حكم. وفرقٌ ضئيلٌ بين المقطعين لا حكمَ فيه.
      ⚠️ **ولم يُقس على تسجيلاتٍ مصحَّحةٍ بعد** — فيُعرض تلميحاً، والأذنُ مرجعٌ معه.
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
/* الكلمةُ مكتوبةً ⇐ مقاطعُ بعدد حروف العلّة في النطق n ⇒ ['re', 'port'] أو null إن لم يتّفق العدد */
export function syllables(word, n){
  const w = String(word || '');
  if(!w || !(n > 0)) return null;
  if(n === 1) return [w];
  const lw = w.toLowerCase();
  const groups = [];
  const re = /[aeiou]+|y(?![aeiou])/g;
  let m;
  while((m = re.exec(lw))){
    if(m[0] === 'y' && m.index === 0) continue;                 // «y» في أوّل الكلمة صامت: «yes» · «you»
    groups.push([m.index, m.index + m[0].length]);
  }
  /* العلّةُ الصامتةُ في الآخر: «make» · «loved» · «takes» — وتبقى في «-le» بعد صامت («ta-ble») */
  while(groups.length > n){
    const g = groups[groups.length - 1], tail = lw.slice(g[0]);
    if(/^e[sd]?$/.test(tail) && !/[^aeiou]le$/.test(lw)) groups.pop();
    else break;
  }
  if(groups.length !== n) return null;
  const cuts = [];
  for(let i = 0; i < n - 1; i++){
    const a = groups[i][1], b = groups[i + 1][0], cons = lw.slice(a, b);
    let c;
    if(i === n - 2 && /[^aeiou]le$/.test(lw) && b === lw.length - 1) c = b - 2;   // «-Cle» مقطعٌ وحده: «ta-ble» · «lit-tle»
    else if(cons.length <= 1) c = a;                                 // V-CV: «re-port» · «a-ble»
    else if(cons.length === 2 && DIGRAPH.test(cons)) c = cons === 'ck' ? b : a;   // «fa-ther» · «tick-et»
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

/* بروزُ كلّ حرفِ علّةٍ في كلمة ⇒ { at, margin } أو null.
   vs [{ a, b }] حدودُ حروف العلّة بالثواني · energy(a, b) ⇒ dB · pitch(a, b) ⇒ نغمةٌ أو null.
   والدرجةُ مجموعُ ثلاثٍ موحَّدةٍ داخل الكلمة: الطولُ والعلوُّ والنغمة — و`margin` فرقُ الأوّل عن الثاني */
export function prominence(vs, energy, pitch){
  if(!vs || vs.length < 2) return null;
  const z = xs => {
    const ok = xs.filter(x => x != null);
    if(ok.length < 2) return xs.map(() => 0);
    const m = ok.reduce((s, x) => s + x, 0) / ok.length;
    const sd = Math.sqrt(ok.reduce((s, x) => s + (x - m) ** 2, 0) / ok.length) || 1;
    return xs.map(x => x == null ? 0 : (x - m) / sd);
  };
  const dur = z(vs.map(v => Math.log(Math.max(0.01, v.b - v.a))));
  const en = z(vs.map(v => energy(v.a, v.b)));
  const pi = z(vs.map(v => pitch(v.a, v.b)));
  const sc = vs.map((_, i) => dur[i] + en[i] + pi[i]);
  const order = sc.map((s, i) => [s, i]).sort((x, y) => y[0] - x[0]);
  return { at: order[0][1], margin: order[0][0] - order[1][0], sc };
}

/* حكمُ كلمة ⇒ 'ok' · 'off' · null (لا حكم).
   want موضعُ النبر في المعجم · og و me ما قاله `prominence` للأصل ولصوت الطالب · `minMargin` فرقٌ أقلُّ منه لا يُحكم به */
export function compare(want, og, me, { minMargin = 0.6 } = {}){
  if(want == null || want < 0 || !me) return null;
  if(og && og.at !== want) return null;                 // الأصلُ نفسُه لا يوافق المعجم بقياسنا ⇒ القياسُ موضعُ شكّ
  if(me.at === want) return 'ok';
  return me.margin >= minMargin ? 'off' : null;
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
   dict(w) مدخلُ الكلمة في المعجم · me/og { ws, frameSec, energy, pitch } */
export function judgeWords(text, dict, me, og = null){
  const mv = vowelsOf(me?.ws, me?.frameSec), ov = og ? vowelsOf(og.ws, og.frameSec) : [];
  return (me?.ws || []).map((w, i) => {
    const d = digits(dict(String(w.w).toLowerCase()));
    const lw = String(w.w).toLowerCase();
    const want = d.length > 1 && !FUNC.has(lw) ? d.indexOf(1) : -1;
    const base = { w: w.s ?? w.w, label: label(w.s ?? w.w, d), want, st: null, said: null };
    if(want < 0 || mv[i]?.length !== d.length) return base;
    const pm = prominence(mv[i], me.energy, me.pitch);
    const po = ov[i]?.length === d.length ? prominence(ov[i], og.energy, og.pitch) : null;
    const st = compare(want, po, pm);
    const s = syllables(w.s ?? w.w, d.length);
    return { ...base, st, said: st === 'off' && s ? s.map((x, j) => j === pm.at ? x.toUpperCase() : x.toLowerCase()).join('-') : null };
  });
}
