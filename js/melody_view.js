/* ══════════════════════════════════════════════════════════
   بيان — melody_view.js  جملةُ الطالب بحكمها، ولحنُها تحت كلماتها (🆕 b284)

   🎯 **طلبُ المالك (١٢ ديسمبر):** «redesign and soften … the representation of intonation. it still sharp and not meaningful to
      students. Also after recording, I prefer showing the whole recorded segment in box No. 1 highlighting what is correct and
      what is wrong alongside the stress spots» ⇐ وافق على التصميم: «نعم، ابنِه».
   ① **الجملةُ كاملةً مرّةً واحدة**: السليمةُ خضراء · وما فيها صوتٌ ضعيف بأرضيّةٍ ورديّة وتحتها «one sound» · وغيرُ الواضحة بخطٍّ متموّجٍ
      وتحتها «not clear» — فلا يقوم الحكمُ على اللون وحده. وفوق المقطع الذي يُضغط عليه نقطةٌ كحليّة، وفوق ما ضغط عليه الطالبُ
      في غير موضعه حلقةٌ باسم «you». فسقطت الرقاقاتُ الثلاث و«Say WEL-come, not wel-COME».
   ② **واللحنُ تحت الكلمات نفسِها**: ارتفاعٌ واحدٌ لكلّ مقطع (وسيطُ نغمته في حرف علّته) لا المنحنى الخامّ — فالمنحنى الخامُّ يحمل
      رجفةَ الصوت وقفزاتِ الحروف المهموسة، وهي الحدّةُ التي شكا منها المالك. والأصلُ شريطٌ عريض، والطالبُ خطٌّ رفيعٌ فوقه، وسهمٌ في
      آخر كلٍّ: هنا يُقرأ السؤالُ من الخبر. وما لم يُسمع آخرُه بلا سهم.
   ③ **ونصيحةٌ واحدة** (`hintOf`): آخرُ الجملة، ثمّ كلمةٌ غيرُ واضحة، ثمّ النبر، ثمّ الصوت، وإلّا ثناء.
   ⚠️ **النبرُ غيرُ اللحن:** أعلى مقطعٍ ليس المنبورَ دائماً — فلا تُبنى نصيحةُ أحدهما على رسم الآخر.
   `build` و`hintOf` و`mono` نقيّةٌ تُقاس في node (`tools/melody_view.test.mjs`)، و`mount` وحدها تمسّ الصفحة.
   ══════════════════════════════════════════════════════════ */

import { VOWELS, FUNC, digits, syllables } from './stress.js';

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const r1 = v => Math.round(v * 10) / 10;
const median = v => { const x = v.filter(y => y != null).sort((a, b) => a - b); return x.length ? x[x.length >> 1] : null; };

/* `minSpan` أضيقُ مدى يُرسم (أنصافُ نغمات): صوتٌ رتيبٌ يبقى رتيباً ولا يُكبَّر · `cap` ما بعُد عن وسيط الجملة أكثرَ منه خطأُ قياسٍ في
   الغالب (قفزةُ ثُمانيّة)، فيُردّ إليه ولا يسحق الباقي · `glide` أقلُّ ميلٍ يُرسم لآخر الجملة إن صعد أو هبط */
export const VIEW = Object.freeze({ h: 70, pad: 11, minSpan: 8, cap: 9, glide: 2, gap: 12, gapMax: 26, tail: 34 });
/* `st` أقلُّ ميلٍ يُسمّى صعوداً أو هبوطاً · `step` وأقلُّ فرقٍ عن المقطع قبله إن استوى المقطعُ نفسُه · `pts` أقلُّ ما يُحكم به (٤٠ مث) ·
   `afterMs` ما يُقبل بعد آخر صوتٍ محاذى */
const END = Object.freeze({ st: 1.5, step: 2, pts: 4, afterMs: 60 });

/* النصُّ ⇒ قطعٌ تُعرض: كلُّ كلمةٍ (بنمط `assess` في pron_engine.js، فأرقامُها `n` أرقامُ أحكامه) بعلاماتها قبلها وبعدها، و`glue`
   لما لا مسافةَ قبله («well-known»). والعددُ («2026») قطعةٌ بلا كلمة (n = −1)، والشرطةُ تلحق ما قبلها.
   وعلامةُ تنصيصٍ فُتحت في جملةٍ وأُغلقت في أخرى تسقط */
const RX = /[A-Za-z]+(?:['’ʼ‘][A-Za-z]+)*/g;
export function pieces(text){
  let s = String(text || '').trim();
  if((s.match(/["“”]/g) || []).length % 2) s = s.replace(/["“”]/g, '');
  const out = [];
  let n = 0;
  for(const tok of s.split(/\s+/).filter(Boolean)){
    const ms = [...tok.matchAll(RX)];
    if(!ms.length){
      if(/[\p{L}\p{N}]/u.test(tok) || !out.length) out.push({ t: tok, pre: '', post: '', glue: false, n: -1 });
      else out[out.length - 1].post += ' ' + tok;
      continue;
    }
    ms.forEach((m, i) => out.push({ t: m[0], pre: i ? '' : tok.slice(0, m.index), post: tok.slice(m.index + m[0].length, ms[i + 1]?.index),
      glue: i > 0, n: n++ }));
  }
  return out;
}

/* نغمةُ كلّ حرفِ علّةٍ في كلمة ⇒ [{ st وسيطُه, a وسيطُ نصفه الأوّل, b وسيطُ نصفه الثاني }] */
function tones(w, fs, c){
  const at = (a, b) => median((c?.points || []).filter(p => p.st != null && p.t >= a && p.t <= b).map(p => p.st));
  return (w?.ph || []).filter(p => VOWELS.has(p.ph) && p.b > p.a).map(p => {
    const a = p.a * fs * 1000, b = p.b * fs * 1000, m = (a + b) / 2;
    return { st: at(a, b), a: at(a, m), b: at(m, b) };
  });
}
/* آخرُ الجملة: صعد الصوتُ أم هبط؟ ⇒ 'rise' · 'fall' · 'level' · أو null حين لا يُسمع آخرُها.
   يُقرأ **المقطعُ الأخيرُ وحده** بزمنه من المحاذاة (حرفُ علّته وما بعده): ثلثُه الأخيرُ إلى ثلثه الأوّل، فإن استوى فإلى المقطع قبله.
   ⚠️ وكان الحكمُ بـ`ending` (`audio_pitch.js`) على آخر المنحنى أيّاً كان موضعُه من الكلمات، فإن خفت الصوتُ في آخر كلمةٍ وسقطت
      نغمتُه («in-ter-est») صار ما قبله هو الآخر — وعلى هذا الحكم تقوم أوّلُ نصيحةٍ في البطاقة. ⇒ **والمجهولُ يُسكت عنه**.
   🎯 قِيس على ٩٢ جملةً بطريقةٍ مستقلّة (مجموعُ التوافقيّات): عكسُ الاتجاه كان في ١٧ فصار في ٤، وسُكت عن ١٥ */
export function endOf({ ws, fs, c }){
  const vs = (ws || []).flatMap(w => w.ph || []).filter(p => VOWELS.has(p.ph) && p.b > p.a), v = vs.at(-1);
  if(!v || !ws.at(-1).ph?.includes(v)) return null;
  const at = (a, b) => (c?.points || []).filter(p => p.st != null && p.t >= a && p.t <= b).map(p => p.st), T = f => f * fs * 1000;
  const q = at(T(v.a), T(ws.at(-1).ph.at(-1).b) + END.afterMs);
  if(q.length < END.pts) return null;
  const k = Math.max(2, Math.round(q.length / 3)), b = median(q.slice(-k)), d = b - median(q.slice(0, k));
  if(Math.abs(d) >= END.st) return d > 0 ? 'rise' : 'fall';
  const u = vs.at(-2), p = u ? median(at(T(u.a), T(u.b))) : null;
  return p == null || Math.abs(b - p) < END.step ? 'level' : b > p ? 'rise' : 'fall';
}
/* ارتفاعُ الجزء j من n أجزاءٍ للكلمة ⇒ [نغمة]، ولآخر الجملة [بدايتُه، نهايتُه] بميل `end`. وكلمةٌ نُطقت بمقاطعَ أقلّ («ev-ry») تُوزَّع نغماتُها */
function level(g, j, n, last, end){
  if(!g.length) return null;
  const c = n === 1 ? g : [g[g.length === n ? j : Math.round(j * (g.length - 1) / (n - 1))]];
  const x = median(c.map(q => q.st));
  if(!last) return x == null ? null : [x];
  const a = median(c.map(q => q.a)) ?? x, b = median(c.map(q => q.b)) ?? x;
  if(a == null) return null;
  const k = end === 'rise' ? 1 : end === 'fall' ? -1 : 0;
  return [a, k ? a + k * Math.max(VIEW.glide, Math.abs(b - a)) : a];
}
/* ما لا نغمةَ له (همسٌ، أو عددٌ لا كلمة) بين جاريه، والطرفُ كأقرب جار. ⇒ هل في الخطّ ما يُرسم؟ */
function fill(list, key){
  const cap = v => Math.max(-VIEW.cap, Math.min(VIEW.cap, v));
  const ok = list.map((s, i) => s[key] ? i : -1).filter(i => i >= 0);
  if(!ok.length) return false;
  for(const i of ok) list[i][key] = list[i][key].map(cap);
  list.forEach((s, i) => {
    if(s[key]) return;
    const l = ok.filter(x => x < i).pop(), r = ok.find(x => x > i);
    const vl = l != null ? list[l][key].at(-1) : null, vr = r != null ? list[r][key][0] : null;
    s[key] = [vl == null ? vr : vr == null ? vl : vl + (vr - vl) * (i - l) / (r - l)];
  });
  return true;
}

/* بياناتُ الرسم ⇒ { words: [{ t, v, tag, pre, post, glue, syl: [{ t, on, you, og, me }] }], ends: { og, me }, has: { og, me }, hint }
   text نصُّ الوحدة · heard أحكامُ كلماتها بترتيبها [{ st, heard }] (أو null: الجملةُ بلا حكمٍ بعد) ·
   me و og { ws كلماتُ النموذج بأصواتها, fs زمنُ إطاره, c منحنى التنغيم } أو null · stress ما قاله `judgeWords` · entry(w) المعجم */
export function build({ text, heard = null, me = null, og = null, stress = null, entry = null }){
  const ps = pieces(text), nw = ps.filter(p => p.n >= 0).length;
  const fit = heard?.length === nw ? heard : null;
  const side = x => x?.ws?.length === nw && x.c?.span ? x : null;
  const M = side(me), O = side(og);
  const ends = { og: O && endOf(O), me: M && endOf(M) };
  const lastN = nw - 1;
  const words = ps.map(p => {
    const h = p.n >= 0 ? fit?.[p.n] : null, low = p.t.toLowerCase().replace(/[’ʼ‘]/g, "'");
    const w = { t: p.t, v: h?.st || (fit && p.n < 0 ? 'none' : ''), heard: h?.heard ?? null, pre: p.pre, post: p.post, glue: p.glue, syl: [] };
    const fn = p.n < 0 || FUNC.has(low) || FUNC.has(low.split("'")[0]);
    const d = p.n < 0 ? [] : digits(og?.ws?.[p.n]?.pr || entry?.(low));
    const sp = !fn && d.length > 1 ? syllables(p.t, d.length) : null, part = sp || [p.t];
    /* والحلقةُ حيث ضغط الطالب — من `said` («wel-COME»)، وهو null لكلمةٍ لا تُقسم. وكلمةٌ غيرُ واضحة يُقال فيها ذلك وحده */
    const sx = stress?.[p.n], you = sp && w.v !== 'word' && sx?.st === 'off' && sx.said ? sx.said.split('-').findIndex(x => x === x.toUpperCase()) : -1;
    const gm = M && p.n >= 0 ? tones(M.ws[p.n], M.fs, M.c) : [], go = O && p.n >= 0 ? tones(O.ws[p.n], O.fs, O.c) : [];
    w.syl = part.map((t, j) => {
      const last = p.n === lastN && j === part.length - 1;
      return { t, on: !fn && (sp ? d[j] === 1 : d.length === 1), you: j === you, last,
        og: level(go, j, part.length, last, ends.og), me: level(gm, j, part.length, last, ends.me) };
    });
    return w;
  });
  const flat = words.flatMap(w => w.syl);
  const has = { og: fill(flat, 'og'), me: fill(flat, 'me') };
  return { words, ends, has, hint: fit ? hintOf(words, ends, stress) : null };
}

/* نصيحةٌ واحدة ⇒ { k مفتاحُ عبارتها, w الكلمة, s المقطع, good } أو null */
export function hintOf(words, ends, stress){
  const real = words.filter(w => w.v && w.v !== 'none');
  if(!real.length || real.every(w => w.v === 'skip')) return null;
  const first = (...st) => real.find(w => st.includes(w.v));
  if(ends?.og && ends?.me && ends.og !== ends.me && ends.og !== 'level')
    return { k: ends.og === 'rise' ? 'up' : 'down', w: real.at(-1).t };
  const bad = first('word', 'sub', 'del');
  if(bad) return { k: 'again', w: bad.t };
  const off = stress?.find(x => x.st === 'off' && x.said && x.label.includes('-'));   // ولا كلمةَ غيرُ واضحة هنا: سبقت
  if(off) return { k: 'stress', w: off.w, s: off.label.split('-').find(x => x === x.toUpperCase()).toLowerCase() };
  const one = first('sound');
  if(one) return { k: 'sound', w: one.t };
  return { k: ends?.og && ends.og === ends.me ? 'good' : 'clear', good: true };
}

/* منحنًى رتيب (Fritsch–Carlson): يمرّ بالنقاط ولا يعلو فوقها ولا ينزل تحتها — فلا تلّةَ في الرسم لم يقلها الصوت */
export function mono(p){
  const n = p.length;
  if(n < 2) return '';
  const dx = [], s = [], m = [];
  for(let i = 0; i < n - 1; i++){ dx[i] = Math.max(1, p[i + 1][0] - p[i][0]); s[i] = (p[i + 1][1] - p[i][1]) / dx[i]; }
  m[0] = s[0]; m[n - 1] = s[n - 2];
  for(let i = 1; i < n - 1; i++)
    m[i] = s[i - 1] * s[i] <= 0 ? 0 : 3 * (dx[i - 1] + dx[i]) / ((2 * dx[i] + dx[i - 1]) / s[i - 1] + (dx[i] + 2 * dx[i - 1]) / s[i]);
  let d = `M${r1(p[0][0])} ${r1(p[0][1])}`;
  for(let i = 0; i < n - 1; i++)
    d += `C${r1(p[i][0] + dx[i] / 3)} ${r1(p[i][1] + m[i] * dx[i] / 3)} ${r1(p[i + 1][0] - dx[i] / 3)} ${r1(p[i + 1][1] - m[i + 1] * dx[i] / 3)} ${
      r1(p[i + 1][0])} ${r1(p[i + 1][1])}`;
  return d;
}
/* رأسُ السهم عند b قادماً من a، بطول k */
function arrow(a, b, k){
  const t = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const q = o => `${r1(b[0] - k * Math.cos(t + o))} ${r1(b[1] - k * Math.sin(t + o))}`;
  return `M${q(.62)}L${r1(b[0])} ${r1(b[1])}L${q(-.62)}`;
}

let uid = 0;
const ICO = { good: '<path d="M5 13l4.5 4.5L19 7"/>', tip: '<path d="M12 3a6 6 0 0 1 3.5 10.9V16h-7v-2.1A6 6 0 0 1 12 3zM9.5 20h5"/>' };

/* الرسمُ في الصفحة — el حاويةٌ لها عرض · T { orig, yours, you, tag, hint } ألفاظُها. الأسطرُ من عرض الكلمات المقيس، فيُعاد عند تبدّل العرض.
   ⇒ false إن كانت الحاويةُ بلا عرضٍ (مخفيّة) فلم يُرسم شيء */
export function mount(el, data, T, { anim = false } = {}){
  const W = el.clientWidth, H = VIEW.h;
  if(!W) return false;
  const line = data.has.me || data.has.og;
  const flat = data.words.flatMap(w => w.syl);
  const tagOf = w => w.v === 'sub' && w.heard ? `“${w.heard}”` : T.tag[w.v] || '';
  /* والأصنافُ `v-…` لا `ok` · `sub`: فـ`.sub` صنفٌ عامّ في base.css */
  const unit = (w, i, tags) => `<span class="mv-u${w.v ? ' v-' + w.v : ''}" data-w="${i}"><span class="mv-s">${w.syl.map((s, j) =>
    `<span class="mv-y${s.on ? ' on' : ''}${s.you ? ' you' : ''}"${s.you ? ` data-you="${esc(T.you)}"` : ''}>${j ? '' : esc(w.pre)}${esc(s.t)}${
      j === w.syl.length - 1 ? esc(w.post) : ''}</span>`).join('')}</span>${tags ? `<span class="mv-t">${esc(tagOf(w))}</span>` : ''}</span>`;
  /* الكلماتُ الملتصقة («well-known») كتلةٌ واحدة لا يُكسر السطرُ داخلها */
  const blocks = [];
  data.words.forEach((w, i) => w.glue && blocks.length ? blocks.at(-1).push(i) : blocks.push([i]));
  const block = (b, tags) => `<span class="mv-b">${b.map(i => unit(data.words[i], i, tags)).join('')}</span>`;
  const row = (bs, g, tags) => `<div class="mv-w" style="gap:${r1(g)}px">${bs.map(b => block(b, tags)).join('')}</div>`;
  /* والجملةُ لقارئ الشاشة نصّاً متّصلاً وما يُراجَع منها — والمقاطعُ المفرّقةُ تُخفى عنه */
  const full = data.words.map(w => `${w.glue ? '' : ' '}${w.pre}${w.t}${w.post}`).join('').trim();
  const marked = data.words.filter(w => tagOf(w)).map(w => `${w.t}: ${tagOf(w)}`).join('. ');
  const key = line ? `<div class="mv-k" aria-hidden="true">${data.has.og ? `<span><i class="o"></i>${T.orig}</span>` : ''}${
    data.has.me ? `<span><i class="m"></i>${T.yours}</span>` : ''}</div>` : '';
  const sr = `<p class="sr-only">${esc(full)} ${esc(marked)}</p>`;
  el.classList.toggle('anim', anim);
  el.innerHTML = row(blocks, VIEW.gap, false);

  const ws = [...el.querySelectorAll('.mv-b')].map(b => b.getBoundingClientRect().width), n = blocks.length;
  const end = line ? VIEW.tail : 0, side = line ? 10 : 0;
  const wrap = max => {
    const L = [[]];
    let x = 0;
    ws.forEach((v, i) => {
      if(L.at(-1).length && x + v + (i === n - 1 ? end : side) > max){ L.push([]); x = 0; }
      L.at(-1).push(i);
      x += v + VIEW.gap;
    });
    return L;
  };
  /* أسطرٌ متوازنة: أضيقُ عرضٍ يعطي عددَ الأسطر نفسَه — فلا كلمةَ يتيمةً في آخرها */
  let lines = wrap(W);
  for(let k = W * .5; k < W && lines.length > 1; k += 8){ const L = wrap(k); if(L.length === lines.length){ lines = L; break; } }
  el.innerHTML = key + sr + lines.map((ix, li) => {
    const free = W - ix.reduce((s, i) => s + ws[i], 0) - (li === lines.length - 1 ? end : side);
    const g = ix.length > 1 && line ? Math.max(VIEW.gap, Math.min(VIEW.gapMax, free / (ix.length - 1))) : VIEW.gap;
    const bs = ix.map(i => blocks[i]), tags = bs.flat().some(i => tagOf(data.words[i]));
    return `<div class="mv-r" aria-hidden="true">${row(bs, g, tags)}${line ? `<svg class="mv-v" height="${H}"></svg>` : ''}</div>`;
  }).join('') + hintHTML(data.hint, T);
  if(line) curves(el, flat, data, W, H);
  return true;
}

function hintHTML(h, T){
  if(!h) return '';
  const q = x => `<q>${esc(x)}</q>`;
  return `<p class="mv-h${h.good ? ' good' : ''}"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"
    stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${h.good ? ICO.good : ICO.tip}</svg><span>${
    T.hint[h.k](h.w != null ? q(h.w) : '', h.s != null ? q(h.s) : '')}</span></p>`;
}

function curves(el, flat, { has, ends }, W, H){
  const keys = ['og', 'me'].filter(k => has[k]);
  const all = flat.flatMap(s => keys.flatMap(k => s[k])), lo = Math.min(...all), hi = Math.max(...all);
  const span = Math.max(VIEW.minSpan, hi - lo), top = (lo + hi) / 2 + span / 2;
  const Y = v => VIEW.pad + (top - v) / span * (H - 2 * VIEW.pad);
  const rows = [...el.querySelectorAll('.mv-r')], pos = [];
  rows.forEach((r, li) => {
    const R = r.getBoundingClientRect();
    r.querySelectorAll('.mv-y').forEach(y => { const b = y.getBoundingClientRect(); pos.push({ li, l: b.left - R.left, r: b.right - R.left }); });
  });
  rows.forEach((r, li) => {
    const own = flat.map((_, i) => i).filter(i => pos[i].li === li);
    if(!own.length) return;
    const a = own[0], z = own.at(-1), final = z === flat.length - 1;
    /* نقاطُ الخطّ k في هذا السطر: مقطعٌ بنقطةٍ في وسطه، ويبدأ السطرُ وينتهي في منتصف الطريق إلى جاره في السطر الآخر — فيُقرأ الخطُّ متّصلاً */
    const line = k => {
      const p = [];
      if(a > 0) p.push([0, (Y(flat[a - 1][k].at(-1)) + Y(flat[a][k][0])) / 2]);
      for(const i of own){
        const s = flat[i], x = pos[i], c = (x.l + x.r) / 2;
        if(i === flat.length - 1) p.push([Math.min(c, x.l + 14), Y(s[k][0])], [Math.min(W - 8, x.r + 20), Y(s[k].at(-1))]);
        else p.push([c, Y(s[k][0])]);
      }
      if(!final) p.push([Math.min(W - 4, pos[z].r + 14), (Y(flat[z][k].at(-1)) + Y(flat[z + 1][k][0])) / 2]);
      return p;
    };
    const id = `mvh${++uid}`, out = [];
    if(has.og){
      const o = line('og'), d = mono(o);
      out.push(`<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="mv-g0"/><stop offset="1" class="mv-g1"/></linearGradient></defs>
        <path class="mv-f" d="${d}L${r1(o.at(-1)[0])} ${H}L${r1(o[0][0])} ${H}Z" fill="url(#${id})"/><path class="mv-o" d="${d}"/>${
        final && ends.og ? `<path class="mv-oa" d="${arrow(o.at(-2), o.at(-1), 8)}"/>` : ''}`);
    }
    if(has.me){
      const m = line('me'), d = mono(m);
      out.push(`<path class="mv-mh" pathLength="1" d="${d}"/><path class="mv-m" pathLength="1" d="${d}"/>${
        final && ends.me ? `<path class="mv-m end" d="${arrow(m.at(-2), m.at(-1), 9)}"/>` : ''}`);
    }
    const svg = r.querySelector('svg');
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.innerHTML = out.join('');
  });
}
