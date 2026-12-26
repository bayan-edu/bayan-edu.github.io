/* ══════════════════════════════════════════════════════════
   بيان — sims/kit/sim-kit.js · محرّك المهمّات المشترك لمحاكيات بيان (الإصدار 3: شاشةٌ واحدة)
   نصٌّ كلاسيكيّ لا وحدة ES: الإطار معزولٌ sandbox="allow-scripts" فتسقط الوحداتُ في فحص CORS.

   ما يفعله المحرّك وحده، فلا يُكتب في كلّ محاكاة:
     · الرأس ومراحل المهمّات وبطاقة البداية وزرّ الصوت.
     · المهمّة: سؤالٌ ← توقّعٌ بنقرة ← تجربة ← حكمٌ و«لماذا؟» ← التالية. ثم سؤال الختام (الإجابة ← الحكم ← الخلاصة)، ثم التجربة الحرّة.
     · شاشةٌ واحدة لكلّ مرحلة: التطبيق يملأ الإطار، ولا يعرض في كلّ مرحلة إلّا ما تحتاجه، والمشهد على الجوال يكبر ويصغر معها.
     · المقابض (منزلقات) وأقفالُها، والقياسات والسجلّ في تبويبات.
     · الكتابة الرياضيّة: ⟦…⟧ تُصفّ (رموزٌ سفلية v_AB، وأسس x^2، وكسور {a}/{b}، وجذور √(…)، ومتغيّراتٌ مائلة، ووحداتٌ قائمة)،
       وBayanSim.svgMath(عنصر text, نصّ) يكتبها داخل الرسم.
     · الصوت: مقاطع ‹المفتاح›.mp3 بجانب script.js، تُشغَّل بعد نقرة «البدء»، ويُتخطّى المقطع الغائب بصمت.
     · عقد بيان: postMessage({bayanSim:'done'}) مرّةً واحدة بعد التحقّق في سؤال الختام.
   وما تكتبه المحاكاة: المشهد والنموذج و run() (حركةٌ تنتهي بمحاولة) والتحقّق في كلّ مهمّة، و resize() إن احتاج المشهد أن يعيد قياسه.
   ══════════════════════════════════════════════════════════ */
(function(){
'use strict';
var K = window.BayanSim = { version: 3 };
var NS = 'http://www.w3.org/2000/svg';
var reduced = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
K.reduced = reduced;

/* ── الكتابة الرياضيّة ──────────────────────────────────
   داخل ⟦…⟧:  v_AB · v_{rain} · x^2 · {a}/{b} كسرٌ · √(a² + b²) · sin cos tan قائمة · الحرف اللاتينيّ أو اليونانيّ مائل
   والكلمة بعد عددٍ ومسافةٍ واحدة وحدةٌ قائمة (90 m · 3 m/s · 30 s)، والمعامل يُلصق بالمتغيّر (2x). '-' و'*' تصيران − و×. */
var FN = /^(sin|cos|tan|cot|sec|csc|log|ln|exp|max|min|lim)$/;
function grp(s, i, a, b){ if (s.charAt(i) !== a) return null; var d = 0; for (var j = i; j < s.length; j++){ if (s.charAt(j) === a) d++; else if (s.charAt(j) === b && --d === 0) return { body: s.slice(i + 1, j), end: j + 1 }; } return null; }
function scriptAt(s, i, sup){
  if (s.charAt(i + 1) === '{'){ var g = grp(s, i + 1, '{', '}'); if (g) return g; }
  /* رمزٌ سفليّ يبدأ برقم يقف عند أوّل حرف (N_2O_4 = N₂O₄، S_1P = S₁P)، وأسٌّ بلا قوسين أرقامٌ أو علامةٌ أو ° أو حرفٌ واحد (2^n، E^°) */
  var m = (sup ? /^[0-9+\-−°]+|^[A-Za-z](?![A-Za-z])/ : /^[0-9]+|^[A-Za-z\u0600-\u06FF⊥∥′][A-Za-z0-9\u0600-\u06FF⊥∥′]*/).exec(s.slice(i + 1));
  return m ? { body: m[0], end: i + 1 + m[0].length } : null;
}
/* tokens: {t, k: 'v'|'f'|'u'|'n'|'o'|'x'|'frac'|'sqrt', sub, sup, a, b} */
function lex(s){
  var out = [], i = 0, unit = false, m;
  while (i < s.length){
    var c = s.charAt(i), rest = s.slice(i);
    if (c === '{'){
      var a = grp(s, i, '{', '}');
      if (a && s.charAt(a.end) === '/' && s.charAt(a.end + 1) === '{'){ var b = grp(s, a.end + 1, '{', '}'); if (b){ out.push({ k: 'frac', a: lex(a.body), b: lex(b.body) }); i = b.end; unit = false; continue; } }
      if (a){ out = out.concat(lex(a.body)); i = a.end; continue; }
    }
    if (c === '√'){
      var r = s.charAt(i + 1) === '(' ? grp(s, i + 1, '(', ')') : null;
      if (!r){ m = /^[A-Za-z0-9.²³]+/.exec(s.slice(i + 1)); r = m ? { body: m[0], end: i + 1 + m[0].length } : null; }
      if (r){ out.push({ k: 'sqrt', a: lex(r.body) }); i = r.end; unit = false; continue; }
    }
    if ((m = /^[0-9٠-٩]+(?:[.٫][0-9٠-٩]+)?/.exec(rest))){ var nt = { k: 'n', t: m[0] }; out.push(nt); i += m[0].length; if (s.charAt(i) === '^' && (m = scriptAt(s, i, true))){ nt.sup = m.body.replace(/-/g, '−'); i = m.end; } unit = /^(?: °?|°)[A-Za-zµΩ]/.test(s.slice(i)); continue; }
    if (/[\u200e\u200f\u2066-\u2069]/.test(c)){ i++; continue; }
    if (c === '\\' && (m = /^\\(?:vec|overrightarrow)(?=\{)/.exec(rest))){ var vg = grp(s, i + m[0].length, '{', '}'); if (vg){ out.push({ k: 'vec', a: lex(vg.body) }); i = vg.end; unit = false; continue; } }
    if (c === '|'){ out.push({ k: 'bar', t: '|' }); i++; unit = false; continue; }
    if ((m = /^[A-Za-zα-ωΑ-Ωµ]+|^[\u0621-\u064A\u0640]+/.exec(rest))){
      var w = m[0], arab = /^[\u0621-\u064A]/.test(w);
      var tok = { k: arab ? 'a' : FN.test(w) ? 'f' : unit ? 'u' : /^[Α-Ω]$/.test(w) ? 'g' : 'v', t: w };
      i += w.length;
      if (tok.k === 'u'){ while ((m = /^\/[A-Za-z]+[²³]?/.exec(s.slice(i)))){ tok.t += m[0]; i += m[0].length; } }
      for (var guard = 0; guard < 2; guard++){
        var ch = s.charAt(i), g2;
        if (ch === '_' && (g2 = scriptAt(s, i, false))){ tok.sub = g2.body; i = g2.end; continue; }
        if (ch === '^' && (g2 = scriptAt(s, i, true))){ tok.sup = g2.body.replace(/-/g, '−'); i = g2.end; continue; }
        break;
      }
      if (tok.k !== 'u') unit = false;
      out.push(tok); continue;
    }
    if (c === '-') c = '−'; else if (c === '*') c = '×';
    if (/[=+−×÷⇒<>≤≥≈≠]/.test(c)){ out.push({ k: 'o', t: c }); unit = false; i++; continue; }
    if (c !== ' ' && c !== '°' && c !== '%' && c !== '²' && c !== '³') unit = false;
    var xt = { k: 'x', t: c }; out.push(xt); i++;
    /* رمزٌ سفليّ أو أسٌّ بعد قوس: Ca(OH)_2 و(…)^n و[B]^2، وأسٌّ بعد درجة */
    if (c === ')' || c === ']') for (var g3 = 0; g3 < 2; g3++){
      if (s.charAt(i) === '_' && (m = scriptAt(s, i, false))){ xt.sub = m.body; i = m.end; continue; }
      if (s.charAt(i) === '^' && (m = scriptAt(s, i, true))){ xt.sup = m.body.replace(/-/g, '−'); i = m.end; continue; }
      break;
    }
    else if (c === '°' && s.charAt(i) === '^' && (m = scriptAt(s, i, true))){ xt.sup = m.body.replace(/-/g, '−'); i = m.end; }
  }
  return out;
}
/* ── الترميز المصريّ: ما يراه الطالب في اختبارات بيان (js/ui.js ‏MATH_AR وإضافة arabic-mathjax) ──
   cfg.mathStyle = 'ar' (أو #mathar في العنوان للمعاينة): الحروف اللاتينية تُترجم كما تترجمها المنصّة، والأرقام مشرقية،
   والصيغة كلّها من اليمين. ما خارج الخريطة (s, v, p…) واليونانية (π θ Δ) والوحدات بعد الأرقام تبقى كما هي. */
var AR_ID = { a: 'أ', b: 'ب', c: 'جـ', x: 'س', y: 'ص', z: 'ع', n: 'ن', f: 'ق', g: 'جـ', h: 'هـ', k: 'ك', r: 'ر', t: 'ت', d: 'د', e: 'هـ', m: 'م', l: 'ل' };
var AR_FN = { sin: 'جا', cos: 'جتا', tan: 'ظا', cot: 'ظتا', sec: 'قا', csc: 'قتا', log: 'لو', lim: 'نهــا' };
K.MATH_AR = false;
/* الأرقام المشرقيّة كما يكتبها محرّك اختبارات بيان: يُحوَّل كلّ رقمٍ وحده، وتبقى النقطة العشرية «.» كما هي (٢.٥) */
function arDigits(t){ return String(t).replace(/[0-9]/g, function(d){ return '٠١٢٣٤٥٦٧٨٩'.charAt(+d); }); }
function arText(t){
  if (!K.MATH_AR) return t.t;
  if (t.k === 'f' && AR_FN[t.t]) return AR_FN[t.t];
  if (t.k === 'v') return t.t.replace(/[A-Za-z]/g, function(ch){ return AR_ID[ch.toLowerCase()] || ch; });
  if (t.k === 'n') return arDigits(t.t);
  if (t.t === ',') return '،';
  return t.t;
}
K.arDigits = arDigits;
/* الأسّ بترميز الصفحة: أرقامه مشرقيّة وحرفه بحرف المنصّة في الترميز المصريّ */
function arSup(t){ return K.MATH_AR ? arDigits(String(t).replace(/[A-Za-z]/g, function(ch){ return AR_ID[ch.toLowerCase()] || ch; })) : t; }
/* رقمٌ للعرض بترميز الصفحة: مشرقيّ في الترميز المصريّ (والنقطة العشرية كما هي)، وإشارة السالب «−» */
K.num = function(x, d){ var s = (d == null ? String(x) : Number(x).toFixed(d)).replace('-', '−'); return K.MATH_AR ? arDigits(s).replace(/^−/, '\u200f−') : s; };
/* نصٌّ فيه أرقامٌ خارج ⟦⟧ (عدّادات، تدريج محاور): أرقامه مشرقيّة في الترميز المصريّ، وكما هي في غيره */
K.digits = function(t){ return K.MATH_AR ? arDigits(t).replace(/(^|[\s(])−(?=[٠-٩])/g, '$1\u200f−') : String(t); };
function esc(t){ return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function html(toks){
  return toks.map(function(t){
    if (t.k === 'frac') return '<span class="mfrac"><span>' + html(t.a) + '</span><span>' + html(t.b) + '</span></span>';
    if (t.k === 'sqrt') return '<span class="msqrt"><i>√</i><span>' + html(t.a) + '</span></span>';
    if (t.k === 'vec') return '<span class="mvec">' + html(t.a) + '</span>';
    var C = { v: 'mv', f: 'mf', u: 'mu', g: 'mg', a: 'ma', bar: 'mo' }[t.k], tx = arText(t);
    if (K.MATH_AR && tx !== t.t && t.k === 'v') C = 'ma';
    var b = C ? '<span class="' + C + '">' + esc(tx) + '</span>' : esc(tx);
    if (t.sub) b += '<sub>' + html(lex(t.sub)).replace(/class="mv"/g, 'class="mu"') + '</sub>';
    if (t.sup) b += '<sup>' + esc(arSup(t.sup)) + '</sup>';
    return b;
  }).join('');
}
K.mathHTML = function(e){
  e = String(e);
  /* كمّيةٌ بترميزٍ مشرقيّ خالص (أرقام ٠-٩ أو حروف عربية بلا حرفٍ لاتينيّ) تُقرأ من اليمين، فتبقى إشارة السالب قبل الرقم */
  var rtl = K.MATH_AR || (/[\u0600-\u06FF]/.test(e) && !/[A-Za-z]/.test(e));
  return '<span class="m' + (rtl ? ' mr' : '') + '">' + html(lex(e)) + '</span>';
};
/* في الترميز المصريّ تصير أرقام النصّ خارج ⟦⟧ مشرقيّةً أيضاً، ولا تُمسّ الوسوم ولا الكيانات */
function digOut(s){ if (!K.MATH_AR) return s; return s.split(/(⟦[^⟧]*⟧|<[^>]*>|&#?\w+;)/).map(function(p, i){ return i % 2 ? p : K.digits(p); }).join(''); }
K.math = function(s){
  return digOut(String(s == null ? '' : s)).replace(/(^|[\s(«])((?:[وف]?[بلك]?ـ?)?)([(«]?)⟦([^⟧]*)⟧([.,،؛:!?؟)»]*)/g, function(_, sp, pre, a, e, b){
    var m = K.mathHTML(e); return sp + (pre || a || b ? '<span class="mnb">' + pre + a + m + b + '</span>' : m);
  });
};
/* معامل تكبير نصوص رسمٍ ليظهر أصغرها على الشاشة بـ minPx (9 افتراضاً)، تُضرب فيه أحجام الخطّ في cfg.resize:
   unitFont أصغر حجم خطٍّ في الرسم بوحدات viewBox */
K.textScale = function(svg, unitFont, minPx){
  var vb = svg && svg.viewBox && svg.viewBox.baseVal, r = svg ? svg.getBoundingClientRect() : null;
  if (!vb || !vb.width || !r || !r.width) return 1;
  var sc = Math.min(r.width / vb.width, r.height / vb.height);
  return Math.max(1, (minPx || 9) / ((unitFont || 10) * sc));
};
/* نصٌّ بلا وسوم لقارئ الشاشة والتلميحات */
var SUPC = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '+': '⁺', '-': '⁻', '−': '⁻', n: 'ⁿ', x: 'ˣ' };
K.plain = function(s){ var r = plain0(s); return K.MATH_AR ? arDigits(r) : r; };
function plain0(s){ return String(s == null ? '' : s).replace(/⟦([^⟧]*)⟧/g, function(_, e){ e = e.replace(/\\(?:vec|overrightarrow)\{([^}]*)\}/g, function(_, v){ return v.replace(/(\S)/g, '$1' + (K.MATH_AR ? '\u20d6' : '\u20d7')); }); if (K.MATH_AR) e = e.replace(/\b(sin|cos|tan|cot|sec|csc|log|lim)\b/g, function(f){ return AR_FN[f]; }).replace(/(^|[^A-Za-z])([A-Za-z]{1,2})(?![A-Za-z])/g, function(_, p, w){ return /^(cm|mm|km|kg|ml|s)$/.test(w) ? _ : p + w.replace(/[A-Za-z]/g, function(ch){ return AR_ID[ch.toLowerCase()] || ch; }); }); e = e.replace(/\{([^{}]*)\}\/\{([^{}]*)\}/g, '$1 ÷ $2').replace(/\^\{?([0-9+\-−]+|[A-Za-z°])\}?/g, function(_, x){ return x.replace(/./g, function(ch){ return SUPC[ch] || ch; }); }).replace(/_(?:\{([^}]*)\}|([0-9]+|[A-Za-z\u0600-\u06FF][A-Za-z0-9\u0600-\u06FF]*))/g, function(_, a, b){ var x = a || b; return /^[0-9]+$/.test(x) ? x.replace(/[0-9]/g, function(d){ return '₀₁₂₃₄₅₆₇₈₉'.charAt(+d); }) : ' ' + x; }).replace(/[{}]/g, ''); return K.MATH_AR ? arDigits(e) : e; }).replace(/<[^>]+>/g, ''); };
/* داخل الرسم: عنصر <text> يُملأ بأجزاءٍ مائلة وسفليّة. ما لا يحوي حرفاً عربياً يُكتب من اليسار إلى اليمين،
   ويبقى موضعه كما رُسم (تُقلب start وend). الكسر في الرسم يُكتب a/b، والجذر √(…). */
K.svgMath = function(el, s){
  s = String(s == null ? '' : s);
  while (el.firstChild) el.removeChild(el.firstChild);
  var ar = /[\u0600-\u06FF]/.test(s.replace(/⟦[^⟧]*⟧/g, ''));
  var mathOnly = (s.match(/⟦([^⟧]*)⟧/g) || []).join(' '), rtlm = K.MATH_AR || (/[\u0600-\u06FF]/.test(mathOnly) && !/[A-Za-z]/.test(mathOnly));
  if (!ar && !rtlm && el.getAttribute('direction') !== 'ltr'){
    el.setAttribute('direction', 'ltr');
    var an = el.getAttribute('text-anchor'); if (an === 'start') el.setAttribute('text-anchor', 'end'); else if (an === 'end') el.setAttribute('text-anchor', 'start');
  }
  var fs = parseFloat(el.getAttribute('font-size')) || 11, shift = 0, vecs = [];
  if (el.__vecPath){ el.__vecPath.forEach(function(pth){ if (pth.parentNode) pth.parentNode.removeChild(pth); }); el.__vecPath = null; el.__vecFix = null; }
  function span(t, o){
    var ts = document.createElementNS(NS, 'tspan'); ts.textContent = t; o = o || {};
    if (o.it) ts.setAttribute('font-style', 'italic');
    if (o.mf) ts.setAttribute('font-family', "'Cambria Math','STIX Two Math','Times New Roman',serif");
    var want = o.sub ? fs * .32 : o.sup ? -fs * .42 : 0;
    if (want !== shift){ ts.setAttribute('dy', (want - shift).toFixed(2)); shift = want; }
    if (o.sub || o.sup) ts.setAttribute('font-size', (fs * .74).toFixed(1));
    el.appendChild(ts);
  }
  function flat(toks){
    toks.forEach(function(t){
      if (t.k === 'frac'){ span('('); flat(t.a); span(')/('); flat(t.b); span(')'); return; }
      if (t.k === 'sqrt'){ span('√('); flat(t.a); span(')'); return; }
      if (t.k === 'vec'){ var vt = t.a.map(function(x){ return arText(x); }).join(''); vecs.push({ at: el.textContent.length, n: vt.length }); span(vt, { it: !K.MATH_AR && /^[A-Za-z]+$/.test(vt) }); return; }
      var tx = arText(t);
      if (t.k === 'a' && !rtlm) span('\u2068' + t.t + '\u2069');
      else { var iso = rtlm && /[A-Za-zα-ωΑ-Ωµ]/.test(tx); span(iso ? '\u2068' + tx + '\u2069' : tx, { it: t.k === 'v' && tx === t.t, mf: t.k === 'bar' }); }
      if (t.sub) span(arSup(t.sub), { sub: true });
      if (t.sup) span(arSup(t.sup), { sup: true });
    });
  }
  s.split(/(⟦[^⟧]*⟧)/).forEach(function(p){ if (!p) return; if (p.charAt(0) === '⟦'){ if (ar) span(rtlm ? '\u2067' : '\u2066'); flat(lex(p.slice(1, -1))); if (ar) span('\u2069'); } else span(K.MATH_AR ? K.digits(p) : p); });
  if (shift) span('\u200b');
  if (vecs.length){
    /* سهم المتّجه فوق حروفه: يُرسم بعد التخطيط فوق مواضع الحروف نفسها، ويتّجه يساراً حين تُقرأ الصيغة من اليمين كما يرسمه محرّك اختبارات بيان */
    el.__vecFix = function(){
      (el.__vecPath || []).forEach(function(pth){ if (pth.parentNode) pth.parentNode.removeChild(pth); });
      el.__vecPath = []; if (!el.parentNode || !el.getExtentOfChar) return;
      var f = parseFloat(el.getAttribute('font-size')) || fs, col = el.getAttribute('fill') || getComputedStyle(el).fill || 'currentColor';
      vecs.forEach(function(v){
        var x0 = 1e9, x1 = -1e9, y0 = 1e9;
        for (var i = v.at; i < v.at + v.n; i++){ try { var r = el.getExtentOfChar(i); if (r.width){ x0 = Math.min(x0, r.x); x1 = Math.max(x1, r.x + r.width); y0 = Math.min(y0, r.y); } } catch (e){} }
        if (x1 <= x0) return;
        var y = y0 - f * .04, hd = f * .2, a = rtlm ? x0 : x1, dir = rtlm ? 1 : -1;
        var pth = document.createElementNS(NS, 'path');
        pth.setAttribute('d', 'M' + (x0 + f * .04).toFixed(2) + ',' + y.toFixed(2) + 'H' + (x1 - f * .04).toFixed(2) + 'M' + (a + dir * hd).toFixed(2) + ',' + (y - hd * .55).toFixed(2) + 'L' + a.toFixed(2) + ',' + y.toFixed(2) + 'L' + (a + dir * hd).toFixed(2) + ',' + (y + hd * .55).toFixed(2));
        pth.setAttribute('fill', 'none'); pth.setAttribute('stroke', col); pth.setAttribute('stroke-width', (f * .075).toFixed(2)); pth.setAttribute('stroke-linecap', 'round'); pth.setAttribute('stroke-linejoin', 'round');
        if (el.getAttribute('transform')) pth.setAttribute('transform', el.getAttribute('transform'));
        el.parentNode.insertBefore(pth, el.nextSibling); el.__vecPath.push(pth);
      });
    };
    el.__vecFix();
  }
  return el;
};

function h(tag, cls, inner){ var e = document.createElement(tag); if (cls) e.className = cls; if (inner != null) e.innerHTML = inner; return e; }
var ICON_ON = '<svg class="on" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/><path d="M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
var ICON_OFF = '<svg class="off" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>';
/* نسبة المشهد من العمود على الجوال في كلّ مرحلة (والباقي لبطاقة المهمّة) */
var SLOT = { intro: .44, predict: .34, run: .42, verdict: .26, quiz: 0, lab: .34 };

K.start = function(cfg){
  K.MATH_AR = cfg.mathStyle === 'ar' || /[#&]mathar\b/.test(location.href);
  /* العناوين والشارات نصٌّ عاديّ: تُنزع منها أقواس الرياضيات */
  ['title', 'sub'].forEach(function(k){ if (cfg[k]) cfg[k] = K.plain(cfg[k]); });
  (cfg.missions || []).forEach(function(m){ if (m.title) m.title = K.plain(m.title); if (m.chip) m.chip = K.plain(m.chip); });
  var clips = (cfg.voice && cfg.voice.clips) || {};
  function T(k){ if (k == null) return ''; if (clips[k]) return K.math(clips[k].show); return K.math(k); }

  /* ── الصوت ───────────────────────────────────────── */
  var V = { on: true, a: new Audio(), q: [], unlocked: false, btn: null };
  V.a.preload = 'auto';
  V.next = function(){
    var k = V.q.shift();
    if (!k){ if (V.btn) V.btn.classList.remove('speaking'); return; }
    if (!clips[k]){ V.next(); return; }
    V.a.src = (cfg.voiceBase || '') + k + '.mp3';
    if (V.btn) V.btn.classList.add('speaking');
    var p; try { p = V.a.play(); } catch (e) { V.next(); return; }
    if (p && p.catch) p.catch(function(){ V.q = []; if (V.btn) V.btn.classList.remove('speaking'); });
  };
  V.a.addEventListener('ended', function(){ V.next(); });
  V.a.addEventListener('error', function(){ V.next(); });
  V.say = function(keys){
    keys = [].concat(keys || []).filter(Boolean);
    try { V.a.pause(); } catch (e) {}
    V.q = keys.slice();
    if (!V.on || !V.unlocked || !keys.length){ V.q = []; if (V.btn) V.btn.classList.remove('speaking'); return; }
    V.next();
  };

  /* ── الهيكل ──────────────────────────────────────── */
  document.body.innerHTML = '';
  var app = h('div', 'app'); document.body.appendChild(app);
  var top = h('header', 'top');
  top.innerHTML = '<h1><span class="logo">' + (cfg.icon || '') + '</span>' + cfg.title + (cfg.sub ? ' <small>' + cfg.sub + '</small>' : '') + '</h1>';
  var steps = h('nav', 'steps'); steps.setAttribute('aria-label', 'مراحل المحاكاة'); top.appendChild(steps);
  var vbtn = h('button', 'iconbtn', ICON_ON + ICON_OFF); vbtn.type = 'button'; vbtn.setAttribute('aria-pressed', 'true');
  vbtn.setAttribute('aria-label', 'الإرشاد الصوتي'); vbtn.title = 'الإرشاد الصوتي'; V.btn = vbtn;
  vbtn.addEventListener('click', function(){ V.on = !V.on; vbtn.setAttribute('aria-pressed', V.on ? 'true' : 'false'); if (!V.on) V.say([]); });
  if (cfg.voice) top.appendChild(vbtn);
  app.appendChild(top);
  var grid = h('div', 'grid'); app.appendChild(grid);
  var panel = h('aside', 'panel'); grid.appendChild(panel);
  var mbox = h('div', 'card mission'); mbox.setAttribute('aria-live', 'polite'); panel.appendChild(mbox);
  var kbox = h('div', 'card knobs'); kbox.setAttribute('aria-label', 'المقابض'); panel.appendChild(kbox);
  var mainc = h('div', 'mainc'); grid.appendChild(mainc);
  var vtabs = h('div', 'vtabs'); vtabs.setAttribute('role', 'tablist'); mainc.appendChild(vtabs);
  var scene = h('div', 'scene'); scene.setAttribute('role', 'region'); scene.setAttribute('aria-label', cfg.stageLabel || 'المشهد'); mainc.appendChild(scene);
  var runbar = h('div', 'runbar'); mainc.appendChild(runbar);
  var runBtn = h('button', 'btn primary', cfg.runLabel || 'الانطلاق'); runBtn.type = 'button';
  var resetBtn = h('button', 'btn', cfg.resetLabel || 'إعادة'); resetBtn.type = 'button';
  var runnote = h('span', 'runnote');
  var hud = h('span', 'hud');
  runbar.appendChild(runBtn); if (cfg.reset) runbar.appendChild(resetBtn); runbar.appendChild(runnote); runbar.appendChild(hud);
  /* في الجوال يقف شريط الحالة في صفّ الألسنة: إن ضاق أُخفيت قطعه الأولى وبقي آخرها (القيمة) كاملاً */
  function fitHud(){
    var sp = [].slice.call(hud.children);
    sp.forEach(function(e){ e.style.display = ''; });
    if (!hud.classList.contains('hudtab')) return;
    for (var i = 0; i < sp.length - 1 && hud.scrollWidth > hud.clientWidth + 1; i++) sp[i].style.display = 'none';
  }
  if (window.MutationObserver) new MutationObserver(fitHud).observe(hud, { childList: true, subtree: true, characterData: true });
  var data = h('section', 'data'); data.setAttribute('role', 'tabpanel'); data.setAttribute('aria-label', 'القياسات'); mainc.appendChild(data);
  var logpane = h('section', 'logpane log'); logpane.setAttribute('role', 'tabpanel'); logpane.setAttribute('aria-label', 'سجلّ المحاولات'); mainc.appendChild(logpane);
  /* سؤال الختام بأرقامٍ جديدة: على الحاسوب يُغطّى المشهد والقراءات والسجلّ حتى الإجابة، لأنّها تعرض حالة آخر مهمّةٍ محلولة.
     وعلى الجوال يغيب المشهد في الختام أصلاً. ومحاكاةٌ يحتاج سؤالها إلى الرسم تضع quiz.keepScene: true. */
  var qcover = h('div', 'quizcover', '<p>سؤال الختام بأرقامٍ جديدة، فلا رسم معه.<br>يعود المشهد والسجلّ بعد الإجابة.</p>'); qcover.setAttribute('aria-hidden', 'true'); mainc.appendChild(qcover);
  var live = h('div', 'sr'); live.setAttribute('aria-live', 'polite'); document.body.appendChild(live);

  /* ── الحالة ──────────────────────────────────────── */
  var S = {}; Object.keys(cfg.state).forEach(function(k){ S[k] = cfg.state[k]; });
  var M = cfg.missions.slice();
  var STAGES = M.concat([{ key: 'q', chip: (M.length + 1) + ' سؤال الختام', short: 'ختام' }, { key: 'lab', chip: 'تجربة حرّة', short: 'حرّة' }]);
  var cur = 0, reached = 0, pred = {}, solved = {}, misses = {}, hinted = {}, attempts = [], last = null, running = false;
  var quizDone = false, doneSent = false, qPick = {}, qView = 'ask', labNote = '', labIdeas = false, started = false;
  var narrow = false, view = 'data';

  var api = { S: S, scene: scene, data: data, hud: hud, runnote: runnote, live: live, reduced: reduced, math: K.math, svgMath: K.svgMath, T: T, say: function(k){ V.say(k); } };
  api.phase = function(){ var m = STAGES[cur]; return { key: m.key, pred: pred[m.key], solved: !!solved[m.key], lab: m.key === 'lab', quiz: m.key === 'q', running: running, narrow: narrow }; };
  api.attempts = function(){ return attempts; };
  api.last = function(){ return last; };
  api.set = function(k, v){ S[k] = v; last = null; syncKnobs(); if (cfg.change) cfg.change(api); };
  api.size = function(){ return { w: scene.clientWidth, h: scene.clientHeight }; };

  function kind(){
    var m = STAGES[cur];
    if (!started) return 'intro';
    if (m.key === 'q') return 'quiz';
    if (m.key === 'lab') return 'lab';
    return !pred[m.key] ? 'predict' : !solved[m.key] ? 'run' : 'verdict';
  }

  /* ── التخطيط: عمودان أو عمودٌ واحد، والمشهد يتبع المرحلة ── */
  var mq = window.matchMedia ? matchMedia('(max-width: 759px)') : null;
  function layout(){
    var n = mq ? mq.matches : window.innerWidth < 760;
    if (n !== narrow){
      narrow = n; app.classList.toggle('narrow', n);
      if (n){ hud.className = 'hud hudtab'; panel.insertBefore(vtabs, mbox); panel.appendChild(data); panel.appendChild(logpane); view = 'mission'; }
      else { hud.className = 'hud'; runbar.appendChild(hud); mainc.appendChild(vtabs); mainc.appendChild(data); mainc.appendChild(logpane); view = 'data'; }
      drawTabs();
    }
    var k = kind();
    ['intro', 'predict', 'run', 'verdict', 'quiz', 'lab'].forEach(function(x){ app.classList.toggle('st-' + x, x === k); });
    app.classList.toggle('quizask', k === 'quiz' && !quizDone && !(cfg.quiz && cfg.quiz.keepScene));
    var slot = SLOT[k] * grid.clientHeight;
    if (cfg.sceneAspect && slot) slot = Math.min(slot, mainc.clientWidth / cfg.sceneAspect);
    app.style.setProperty('--slot', Math.round(slot) + 'px');
    /* إن لم تتّسع بطاقة المهمّة لما فيها صغُر المشهد بقدر الزيادة، إلى حدٍّ أدنى */
    if (narrow && slot && view === 'mission'){
      var over = (mbox.scrollHeight - mbox.clientHeight) + Math.max(0, panel.scrollHeight - panel.clientHeight);
      if (over > 0){ var min = Math.max(110, .2 * grid.clientHeight); app.style.setProperty('--slot', Math.round(Math.max(min, slot - over - 2)) + 'px'); }
    }
    var kn = kbox.classList; kn.toggle('compact', k === 'predict' || k === 'verdict' || k === 'quiz' || k === 'intro');
    kn.toggle('none', !(cfg.knobs || []).length || k === 'quiz' || (narrow && (k === 'predict' || k === 'verdict' || (k === 'lab' && labIdeas))));
    app.classList.remove('tighttitle');
    if (narrow){ var t1 = top.querySelector('h1'); if (t1.scrollWidth > t1.clientWidth + 1) app.classList.add('tighttitle'); }
    if (!narrow){
      app.classList.remove('tightchips');
      var h1 = top.querySelector('h1');
      if (top.scrollWidth > top.clientWidth + 1 || h1.scrollWidth > h1.clientWidth + 1) app.classList.add('tightchips');
    }
  }
  if (mq){ if (mq.addEventListener) mq.addEventListener('change', layout); else if (mq.addListener) mq.addListener(layout); }
  window.addEventListener('resize', function(){ layout(); });
  /* خطّ العنوان يصل بعد الرسم الأوّل فيتّسع النصّ: نعيد القياس حين تكتمل الخطوط */
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(); });

  /* ── التبويبات: المشهد · القياسات · السجلّ ── */
  function hasData(){ return !!data.firstChild; }
  function setView(v){ view = v; drawTabs(); }
  function drawTabs(){
    vtabs.textContent = '';
    var tabs = narrow ? [['mission', 'المهمّة']] : [];
    if (hasData()) tabs.push(['data', cfg.dataLabel || 'القياسات']);
    tabs.push(['log', 'السجلّ']);
    if (!narrow && view === 'mission') view = hasData() ? 'data' : 'log';
    if (view === 'data' && !hasData()) view = narrow ? 'mission' : 'log';
    tabs.forEach(function(t){
      var b = h('button', 'vtab', t[1] + (t[0] === 'log' && attempts.length ? ' <span class="n">(' + K.digits(attempts.length) + ')</span>' : ''));
      b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', view === t[0] ? 'true' : 'false');
      b.addEventListener('click', function(){ setView(t[0]); });
      vtabs.appendChild(b);
    });
    if (narrow){ vtabs.appendChild(hud); fitHud(); }
    var off = narrow && view !== 'mission';
    mbox.classList.toggle('pane-off', off); kbox.classList.toggle('pane-off', off);
    data.classList.toggle('pane-off', view !== 'data');
    logpane.classList.toggle('pane-off', view !== 'log');
  }

  /* ── المقابض ─────────────────────────────────────── */
  var inputs = {};
  (cfg.knobs || []).forEach(function(kn){
    var row = h('div', 'ctrl'); row.id = 'c-' + kn.id;
    row.innerHTML = '<label for="k-' + kn.id + '"><i style="background:' + (kn.color || 'var(--line-strong)') + '"></i>' + K.math(kn.label) + '</label><output id="o-' + kn.id + '" for="k-' + kn.id + '"></output>' +
      '<input type="range" id="k-' + kn.id + '" min="' + kn.min + '" max="' + kn.max + '" step="' + kn.step + '">' + (kn.sub ? '<div class="sub" id="s-' + kn.id + '"></div>' : '');
    kbox.appendChild(row);
    var inp = row.querySelector('input'); inputs[kn.id] = inp;
    inp.addEventListener('input', function(){ S[kn.id] = +inp.value; last = null; syncKnobs(); if (cfg.change) cfg.change(api); if (STAGES[cur].key === 'lab') labRefresh(); });
  });
  function syncKnobs(){
    (cfg.knobs || []).forEach(function(kn){
      var v = S[kn.id], inp = inputs[kn.id];
      inp.value = v; document.getElementById('o-' + kn.id).innerHTML = K.math(kn.fmt ? kn.fmt(v) : v);
      var sub = kn.sub ? kn.sub(v, S) : ''; if (kn.sub) document.getElementById('s-' + kn.id).innerHTML = K.math(sub);
      inp.setAttribute('aria-valuetext', (kn.say ? kn.say(v) : String(v)) + (sub ? '، ' + K.plain(sub) : ''));
    });
  }
  function labFree(id){ var L = cfg.lab || {}; return !L.free || L.free.indexOf(id) >= 0; }
  function setLocks(){
    var m = STAGES[cur], lab = m.key === 'lab', q = m.key === 'q';
    (cfg.knobs || []).forEach(function(kn){
      // in the lab every knob is free, unless cfg.lab.free lists the ones that act there; the others are hidden in the lab
      var inLab = lab && labFree(kn.id);
      var free = inLab || (!lab && m.free && m.free.indexOf(kn.id) >= 0 && pred[m.key] && !solved[m.key]);
      inputs[kn.id].disabled = !free || running;
      var c = document.getElementById('c-' + kn.id);
      c.classList.toggle('locked', !lab && !q && !free);
      c.style.display = lab && !inLab ? 'none' : '';
    });
    runBtn.disabled = running || q || !(lab || pred[m.key]);
    resetBtn.disabled = running;
    [].forEach.call(mbox.querySelectorAll('[data-run]'), function(b){ b.disabled = running; });
    layout();
  }

  /* ── الانطلاق ────────────────────────────────────── */
  function run(){
    if (running) return;
    var m = STAGES[cur]; if (m.key === 'q' || !(m.key === 'lab' || pred[m.key])) return;
    if (narrow && view !== 'mission') setView('mission');
    running = true; setLocks(); V.say([]);
    Promise.resolve(cfg.run(api)).then(function(r){
      running = false;
      if (r){ attempts.unshift(r); last = r; drawLog(); }
      if (cfg.change) cfg.change(api);
      setLocks(); afterAttempt(r);
    });
  }
  runBtn.addEventListener('click', run);
  resetBtn.addEventListener('click', function(){ if (running) return; last = null; if (cfg.reset) cfg.reset(api); if (cfg.change) cfg.change(api); });
  function inlineRun(){ var b = h('button', 'btn primary inrun', cfg.runLabel || 'الانطلاق'); b.type = 'button'; b.setAttribute('data-run', ''); b.disabled = running; b.addEventListener('click', run); return b; }

  /* ── سجلّ المحاولات (تبويبٌ مستقلّ) ─────────────────── */
  logpane.innerHTML = '<table hidden><thead><tr>' + cfg.logCols.map(function(c){ return '<th>' + K.math(c.h) + '</th>'; }).join('') + '</tr></thead><tbody></tbody></table><p class="empty">تظهر هنا كلّ محاولة، لنقارن بينها.</p>';
  api.mountLog = function(){};   /* للتوافق: السجلّ صار تبويباً يملكه القالب */
  function drawLog(){
    var tb = logpane.querySelector('tbody'); tb.textContent = '';
    attempts.slice(0, 5).forEach(function(r){
      var tr = document.createElement('tr');
      cfg.logCols.forEach(function(c){ var td = document.createElement('td'); td.innerHTML = K.math(c.f(r)); tr.appendChild(td); });
      tb.appendChild(tr);
    });
    logpane.querySelector('table').hidden = !attempts.length; logpane.querySelector('.empty').hidden = !!attempts.length;
    drawTabs();
  }

  /* ── المراحل ─────────────────────────────────────── */
  function drawSteps(){
    steps.textContent = '';
    STAGES.forEach(function(m, i){
      var short = K.digits(m.short || (String(m.chip).split(' ')[0]));
      var b = h('button', 'chip', '<b class="cs">' + short + '</b><span class="cl">' + K.digits(m.chip) + '</span>'); b.type = 'button';
      b.setAttribute('aria-label', K.digits(m.chip));
      if (i === cur) b.setAttribute('aria-current', 'step');
      if (solved[m.key] || (m.key === 'q' && quizDone)) b.classList.add('done');
      b.disabled = running || !(m.key === 'lab' || i <= reached);
      b.addEventListener('click', function(){ go(i); });
      steps.appendChild(b);
    });
    if (narrow){ app.classList.remove('tighttitle'); var t1 = top.querySelector('h1'); if (t1.scrollWidth > t1.clientWidth + 1) app.classList.add('tighttitle'); }
  }
  function go(i, quiet){
    if (running) return;
    cur = i; var m = STAGES[i];
    if (m.setup && !solved[m.key]) Object.keys(m.setup).forEach(function(k){ S[k] = m.setup[k]; });
    if (m.key === 'q' && quizDone && qView === 'ask') qView = 'result';
    if (m.key === 'lab') labIdeas = false;
    last = null; syncKnobs(); if (cfg.reset) cfg.reset(api); if (cfg.change) cfg.change(api);
    drawSteps(); drawMission(); setLocks();
    if (!quiet){
      if (m.key === 'q') V.say(quizDone ? [] : cfg.quiz.intro);
      else if (m.key === 'lab'){ labNote = ''; V.say(cfg.lab.intro); labRefresh(true); }
      else if (!solved[m.key]) V.say(pred[m.key] ? m.go : m.ask);
    }
  }
  api.go = go;
  function opt(o, i, onclick, picked, locked){
    var b = h('button', 'opt'); b.type = 'button';
    b.innerHTML = '<span class="mk">' + 'أبجد'.charAt(i) + '</span><span class="tx">' + K.math(o.t) + '</span>';
    b.setAttribute('aria-pressed', picked ? 'true' : 'false'); b.disabled = !!locked;
    b.addEventListener('click', onclick); return b;
  }
  function kicker(i, title){ var n = M.length; return '<div class="kicker">المهمّة ' + K.digits(i + 1) + ' من ' + K.digits(n) + ' <i><b style="width:' + Math.round((i + 1) / n * 100) + '%"></b></i>' + (title ? '<span class="t">' + title + '</span>' : '') + '</div>'; }
  function foot(){ var f = h('div', 'foot'); mbox.appendChild(f); return f; }
  function drawMission(){
    var m = STAGES[cur]; mbox.textContent = ''; mbox.scrollTop = 0;
    if (m.key === 'q') return drawQuiz();
    if (m.key === 'lab') return drawLab();
    if (!pred[m.key]){
      mbox.appendChild(h('div', null, kicker(cur) + '<h2>' + m.title + '</h2><p class="ask">' + T(m.ask) + '</p>'));
      var os = h('div', 'opts'); mbox.appendChild(os);
      m.opts.forEach(function(o, i){
        os.appendChild(opt(o, i, function(){ pred[m.key] = o.k; drawMission(); setLocks(); if (cfg.change) cfg.change(api); V.say(m.go); var b = mbox.querySelector('[data-run]'); if (b && narrow && document.hasFocus()) b.focus({ preventScroll: true }); }, false, false));
      });
      mbox.appendChild(h('p', 'runnote', 'التوقّع أوّلاً، ثم التجربة.'));
      return;
    }
    var picked = m.opts.filter(function(o){ return o.k === pred[m.key]; })[0];
    if (!solved[m.key]){
      mbox.appendChild(h('div', null, kicker(cur, m.title)));
      mbox.appendChild(h('p', 'picked', 'توقّعنا: <b>' + K.math(picked ? picked.t : '') + '</b>'));
      /* بعد محاولةٍ لم تبلغ الهدف تحلّ ملاحظتها محلّ نصّ الانطلاق، فلا يطول المربّع */
      if (hinted[m.key] && m.hint) mbox.appendChild(h('div', 'todo', '<p><b>التلميح:</b> ' + T(m.hint) + '</p>'));
      else mbox.appendChild(h('div', 'todo', '<p>' + (m.missNote || T(m.go)) + '</p>'));
      foot().appendChild(inlineRun());
      return;
    }
    var r = solved[m.key], right = pred[m.key] === m.answer;
    mbox.appendChild(h('div', null, kicker(cur, m.title)));
    mbox.appendChild(h('div', 'verdict', '<div class="k">' + (right ? 'جاءت النتيجة كما توقّعنا' : 'جاءت النتيجة خلاف التوقّع') + ' · توقّعنا: ' + K.math(picked ? picked.t : '') + '</div>' + m.result(r, api)));
    var keys = whyKeys(m);
    mbox.appendChild(h('div', 'why-box', '<div class="k">لماذا؟</div>' + keys.map(function(k){ return '<p>' + T(k) + '</p>'; }).join('')));
    var nx = h('button', 'btn primary', cur < M.length - 1 ? 'المهمّة التالية' : 'سؤال الختام'); nx.type = 'button';
    nx.addEventListener('click', function(){ reached = Math.max(reached, cur + 1); go(cur + 1); });
    foot().appendChild(nx);
    reached = Math.max(reached, cur + 1); drawSteps();
  }
  function whyKeys(m){ return [].concat(m.why[pred[m.key]] || [], m.tail || []); }
  function afterAttempt(r){
    var m = STAGES[cur];
    if (m.key === 'lab'){ labRefresh(); return; }
    if (!m.opts || !pred[m.key] || solved[m.key]) return;
    var res = m.check(attempts, api);
    if (res){ solved[m.key] = res; m.missNote = ''; drawMission(); setLocks(); if (cfg.change) cfg.change(api); V.say(whyKeys(m)); return; }
    var miss = m.miss ? m.miss(r, api) : null;
    if (miss){
      misses[m.key] = (misses[m.key] || 0) + 1; m.missNote = miss.html;
      var say = [miss.clip];
      if (m.hint && misses[m.key] >= (m.hintAfter || 2) && !hinted[m.key]){ hinted[m.key] = true; say.push(m.hint); }
      drawMission(); setLocks(); V.say(say); return;
    }
    drawMission(); setLocks();
  }

  /* ── سؤال الختام: الإجابة ← الحكم ← الخلاصة، كلٌّ في شاشة ── */
  function quizRight(){ return cfg.quiz.opts.every(function(o){ return !!qPick[o.k] === !!o.ok; }); }
  function drawQuiz(){
    var Q = cfg.quiz, need = Q.pick || 1;
    if (qView === 'sum'){
      mbox.appendChild(h('div', null, '<div class="kicker">بعد سؤال الختام</div><h2>الخلاصة</h2><ul class="law">' + Q.summary.map(function(s){ return '<li>' + K.math(s) + '</li>'; }).join('') + '</ul>'));
      var f0 = foot();
      var lab = h('button', 'btn primary', 'تجربة حرّة'); lab.type = 'button'; lab.addEventListener('click', function(){ go(STAGES.length - 1); }); f0.appendChild(lab);
      var back = h('button', 'linkbtn', 'إجاباتنا في السؤال'); back.type = 'button'; back.addEventListener('click', function(){ qView = 'result'; drawMission(); }); f0.appendChild(back);
      return;
    }
    var top1 = quizDone ? '<div class="kicker">سؤال الختام</div><div class="verdict">' + T(quizRight() ? Q.right : Q.wrong) + '</div>'
                        : '<div class="kicker">سؤال الختام · ' + K.plain(clips[Q.intro] ? clips[Q.intro].show : '') + '</div><p class="ask">' + K.math(Q.ask) + '</p>';
    mbox.appendChild(h('div', null, top1));
    var os = h('div', 'opts'); mbox.appendChild(os);
    Q.opts.forEach(function(o, i){
      var b = opt(o, i, function(){
        if (quizDone) return;
        if (need === 1) qPick = {};
        if (qPick[o.k]) delete qPick[o.k]; else if (Object.keys(qPick).length < need) qPick[o.k] = 1;
        drawMission();
      }, !!qPick[o.k], quizDone);
      if (quizDone){
        b.querySelector('.mk').textContent = o.ok ? '✔' : (qPick[o.k] ? '✗' : 'أبجد'.charAt(i));
        if (o.ok) b.classList.add('ok'); else if (qPick[o.k]) b.classList.add('bad');
        var tail = o.ok ? (qPick[o.k] ? '' : '<span class="why">صحيحة، ولم تُختر.</span>') : (qPick[o.k] ? '<span class="why"><b>لماذا لا تصحّ:</b> ' + K.math(o.why) + '</span>' : '');
        b.querySelector('.tx').innerHTML = K.math(o.t) + tail;
      }
      os.appendChild(b);
    });
    var f = foot();
    if (!quizDone){
      var c = h('button', 'btn primary', 'التحقّق'); c.type = 'button'; c.disabled = Object.keys(qPick).length !== need;
      c.addEventListener('click', function(){
        quizDone = true; qView = 'result'; reached = STAGES.length - 1; sendDone(); drawSteps(); drawMission(); layout();
        V.say(quizRight() ? Q.right : Q.wrong);
      });
      f.appendChild(c); f.appendChild(h('span', 'runnote', need === 2 ? 'اختيار عبارتين' : 'اختيار إجابة واحدة'));
      return;
    }
    var sb = h('button', 'btn primary', 'الخلاصة'); sb.type = 'button'; sb.addEventListener('click', function(){ qView = 'sum'; drawMission(); }); f.appendChild(sb);
  }
  function sendDone(){ if (doneSent) return; doneSent = true; try { window.parent.postMessage({ bayanSim: 'done' }, '*'); } catch (e) {} }

  /* ── التجربة الحرّة ──────────────────────────────── */
  function drawLab(){
    var L = cfg.lab;
    if (labIdeas){
      mbox.appendChild(h('div', null, '<div class="kicker">تجربة حرّة</div><h2>أفكارٌ للتجربة</h2><ul class="law">' + L.ideas.map(function(s){ return '<li>' + K.math(s) + '</li>'; }).join('') + '</ul>'));
      var b0 = h('button', 'linkbtn', 'الرجوع'); b0.type = 'button'; b0.addEventListener('click', function(){ labIdeas = false; drawMission(); setLocks(); });
      var f0 = foot(); f0.appendChild(inlineRun()); f0.appendChild(b0);
      return;
    }
    mbox.appendChild(h('div', null, '<div class="kicker">تجربة حرّة' + ((cfg.knobs || []).every(function(kn){ return labFree(kn.id); }) ? ' · كلّ المقابض متاحة' : '') + '</div><p>' + T(L.intro) + '</p>'));
    mbox.appendChild(h('p', 'hint', ''));
    var f = foot(); f.appendChild(inlineRun());
    if (L.ideas && L.ideas.length){ var ib = h('button', 'linkbtn', 'أفكارٌ للتجربة (' + K.digits(L.ideas.length) + ')'); ib.type = 'button'; ib.addEventListener('click', function(){ labIdeas = true; drawMission(); setLocks(); }); f.appendChild(ib); }
    labRefresh(true);
  }
  function labRefresh(silent){
    if (STAGES[cur].key !== 'lab') return;
    var n = cfg.lab.note ? cfg.lab.note(api) : null, el = mbox.querySelector('.hint');
    if (!el) return;
    el.innerHTML = n ? (n.clip ? T(n.clip) : '') + (n.html || '') : '';
    el.hidden = !el.innerHTML;
    var key = n && n.clip ? n.clip : '';
    if (key && key !== labNote && !silent) V.say(key);
    labNote = key; layout();
  }

  /* ── بطاقة البداية ───────────────────────────────── */
  function startCard(){
    var sc = h('div', 'startcard'); sc.setAttribute('role', 'dialog'); sc.setAttribute('aria-modal', 'true'); sc.setAttribute('aria-labelledby', 'sc-t');
    sc.innerHTML = '<div class="box">' + (cfg.art ? '<div class="art">' + cfg.art + '</div>' : '') + '<h2 id="sc-t">' + cfg.title + '</h2><p>' + T(cfg.intro) + '</p><div class="row"></div></div>';
    var go1 = h('button', 'btn primary', 'البدء'); go1.type = 'button';
    var row = sc.querySelector('.row'); row.appendChild(go1);
    if (cfg.voice) row.appendChild(h('span', 'runnote', 'بإرشادٍ صوتيّ، وزرّ السمّاعة في الأعلى يوقفه.'));
    go1.addEventListener('click', function(){
      V.unlocked = true; started = true; sc.remove(); layout();
      V.say([cfg.intro, M[0].ask]);
      var f = mbox.querySelector('.opt'); if (f && document.hasFocus()) f.focus({ preventScroll: true });
    });
    document.body.appendChild(sc); if (document.hasFocus()) go1.focus();
  }

  /* ── إعادة قياس المشهد حين يتغيّر حجمه ─────────────── */
  if (window.ResizeObserver && cfg.resize){
    var rq = 0, lastW = 0, lastH = 0;
    new ResizeObserver(function(){
      cancelAnimationFrame(rq);
      rq = requestAnimationFrame(function(){ var w = scene.clientWidth, hh = scene.clientHeight; if (!w || !hh || (w === lastW && hh === lastH)) return; lastW = w; lastH = hh; if (!running) cfg.resize(api); });
    }).observe(scene);
  }

  /* ── حدٌّ أدنى لنصّ المشهد على الشاشة: ما يظهر أصغر من MINPX يُكبَّر خطّه وحده، ويعود إلى حجمه حين يتّسع الرسم.
     cfg.minTextPx يغيّره، و0 يطفئه (لمحاكاةٍ رتّبت نصّها للجوال بنفسها). رسوم بطاقات القياس لا تُمسّ بعد. ── */
  var MINPX = cfg.minTextPx == null ? 9 : cfg.minTextPx, fq = 0, fitting = false;
  function fitText(){
    fq = 0; if (!MINPX) return; fitting = true;
    [scene].forEach(function(root){
      root.querySelectorAll('svg').forEach(function(sv){
        if (!sv.getScreenCTM) return;
        var m = sv.getScreenCTM(); if (!m) return; var sc = Math.hypot(m.a, m.b); if (!sc) return;
        sv.querySelectorAll('text').forEach(function(t){
          if (t.closest('defs,marker,symbol,pattern')) return;
          var f0 = +t.getAttribute('data-fs0'), fa = t.getAttribute('font-size');
          if (f0 && fa !== t.getAttribute('data-fset')){ f0 = 0; t.removeAttribute('data-fk'); }   /* المحاكاة غيّرت الخطّ بنفسها */
          if (!f0){ f0 = parseFloat(fa) || parseFloat(getComputedStyle(t).fontSize) || 0; if (!f0) return; t.setAttribute('data-fs0', f0); t.setAttribute('data-fset', fa || ''); }
          var tm = t.getScreenCTM(), ts = tm ? Math.hypot(tm.a, tm.b) : sc;
          var k = f0 * ts < MINPX ? MINPX / (f0 * ts) : 1, cur = +t.getAttribute('data-fk') || 1;
          if (t.__vecFix && !(t.__vecPath && t.__vecPath.length)) t.__vecFix();   /* سهم متّجهٍ رُسم قبل أن يظهر نصّه */
          if (Math.abs(k - cur) < .01) return;
          var nf = k === 1 ? String(f0) : (f0 * k).toFixed(2); t.setAttribute('font-size', nf); t.setAttribute('data-fset', nf); t.setAttribute('data-fk', k.toFixed(3));
          if (t.__vecFix) setTimeout(t.__vecFix);
          t.querySelectorAll('tspan[font-size]').forEach(function(sp){ var g0 = +sp.getAttribute('data-fs0') || parseFloat(sp.getAttribute('font-size')); sp.setAttribute('data-fs0', g0); sp.setAttribute('font-size', (g0 * k).toFixed(2)); var dy = sp.getAttribute('dy'); if (dy != null){ var d0 = sp.hasAttribute('data-dy0') ? +sp.getAttribute('data-dy0') : parseFloat(dy); sp.setAttribute('data-dy0', d0); sp.setAttribute('dy', (d0 * k).toFixed(2)); } });
        });
      });
    });
    fitting = false;
  }
  K.fitText = fitText;
  function fitSoon(){ if (!fq) fq = requestAnimationFrame(fitText); }
  if (window.MutationObserver){
    var mo = new MutationObserver(function(){ if (!fitting){ if (fq){ cancelAnimationFrame(fq); fq = 0; } fitText(); } });
    [scene].forEach(function(root){ mo.observe(root, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['transform', 'viewBox', 'width', 'height', 'class', 'style'] }); });
  }
  if (window.ResizeObserver) new ResizeObserver(fitSoon).observe(scene);
  window.addEventListener('resize', fitSoon);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitSoon);

  /* ── الإقلاع ─────────────────────────────────────── */
  layout();
  if (cfg.mount) cfg.mount(api);
  drawTabs(); drawLog();
  syncKnobs(); go(0, true); startCard();
  return api;
};
})();
