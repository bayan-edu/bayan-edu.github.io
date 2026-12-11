/* مختبرُ النطق — الصفحة (نموذجٌ تجريبيّ · لا يُنشر). المنطقُ في /js/pron_score.js، والتنزيلُ والتشغيلُ في /js/pron_model.js (b276 · يشاركهما «التدرّب بصوتك»)،
   وخطُّ التنغيم من js/audio_pitch.js نفسِه الذي يرسم «التدرّب بصوتك» — فلا يفترق خطّان */
import { PROFILES, cachedBytes, isCached, createSession, posteriors, arpaVocab } from '../../js/pron_model.js';
import { judge, warp } from '../../js/pron_score.js';
import { contour, PITCH } from '../../js/audio_pitch.js';

const $ = id => document.getElementById(id);
const VOCAB_URL = { charsiu: new URL('./vocab_en.json', import.meta.url).href, tiny: new URL('./vocab_en.json', import.meta.url).href,
                    espeak: 'https://huggingface.co/sadda-speech/wav2vec2-espeak-ctc/resolve/main/vocab.json' };
const st = { ort: null, session: null, vocab: null, dict: null, profile: null, scorer: null, mine: null, ref: null };

for(const [k, p] of Object.entries(PROFILES)) $('profile').add(new Option(`${p.name} · ${p.license} · نحو ${p.cardMB} م.ب`, k));
const pick = async () => {
  const p = PROFILES[$('profile').value];
  $('url').value = p.url || ''; $('vocabUrl').value = VOCAB_URL[$('profile').value];
  $('loadNote').textContent = !p.url ? 'لا رابطَ بعد: يُصدَّر هذا النموذج ثمّ يُلصق رابطُه' : await isCached(p.url) ? 'محفوظٌ في هذا المتصفّح — لن يُنزَّل ثانية' : `لم يُنزَّل بعد (نحو ${p.cardMB} م.ب)`;
};
$('profile').value = 'tiny';   /* الصغيرُ أوّلاً: نموذجُ بيان المختار، ومكانُه R2 */
$('profile').onchange = pick; pick();

$('load').onclick = async () => {
  $('load').disabled = true;
  try {
    const p = PROFILES[$('profile').value];
    const t0 = performance.now();
    st.ort ??= await import($('ortUrl').value);
    const libMs = performance.now() - t0;
    const [raw, dict] = await Promise.all([fetch($('vocabUrl').value).then(r => r.json()), st.dict ?? fetch($('dictUrl').value).then(r => r.json())]);
    const dl = await cachedBytes($('url').value, { onProgress: v => { $('loadNote').textContent = `تنزيل ${v}٪`; } });
    const { session, ms: createMs } = await createSession(st.ort, dl.bytes, { device: 'wasm', threads: 1 });
    const { vocab, missing } = arpaVocab(raw, p);
    /* طبقةُ التقييم إن كان للنموذج واحدة؛ وإن تعذّرت بقيت الدرجةُ الخام */
    const scorer = p.scorer ? await fetch(p.scorer).then(r => r.ok ? r.json() : null).catch(() => null) : null;
    Object.assign(st, { session, vocab, dict, profile: p, scorer });
    $('loadNote').textContent = `${(dl.bytes.length / 1e6).toFixed(1)} م.ب · ${dl.fromCache ? 'من ذاكرة المتصفّح' : 'من الشبكة'} في ${(dl.ms / 1000).toFixed(1)} ث · الجلسة ${(createMs / 1000).toFixed(1)} ث · المكتبة ${(libMs / 1000).toFixed(1)} ث`
      + (missing.length ? ` · ⚠️ ليست في مفرداته: ${missing.join(' ')}` : '');
    $('rec').disabled = false; ready();
  } catch(e){ $('loadNote').textContent = `تعذّر: ${e.message}`; console.error(e); }
  finally { $('load').disabled = false; }
};

/* أيُّ صوت ⇒ Float32Array بستّة عشر ألفاً وقناةٍ واحدة */
async function pcm16k(blob){
  const ac = new AudioContext();
  const buf = await ac.decodeAudioData(await blob.arrayBuffer());
  ac.close();
  const off = new OfflineAudioContext(1, Math.ceil(buf.duration * 16000), 16000);
  const src = off.createBufferSource(); src.buffer = buf; src.connect(off.destination); src.start();
  return (await off.startRendering()).getChannelData(0).slice();
}

let rec = null;
$('rec').onclick = async () => {
  if(rec){ rec.stop(); return; }
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
  const parts = [];
  rec = new MediaRecorder(stream);
  rec.ondataavailable = e => parts.push(e.data);
  rec.onstop = async () => {
    stream.getTracks().forEach(t => t.stop());
    st.mine = await pcm16k(new Blob(parts, { type: rec.mimeType }));
    rec = null; $('rec').textContent = 'سجّل'; ready();
  };
  rec.start(); $('rec').textContent = 'أوقف';
};
$('file').onchange = async e => { if(e.target.files[0]){ st.mine = await pcm16k(e.target.files[0]); ready(); } };
$('ref').onchange = async e => { st.ref = e.target.files[0] ? await pcm16k(e.target.files[0]) : null; };
const ready = () => { $('go').disabled = !(st.session && st.mine); };

async function run(samples){
  const post = await posteriors(st.ort, st.session, samples);
  const t0 = performance.now();
  const j = judge(post.logits, post.T, post.V, $('text').value, st.dict, { vocab: st.vocab, sil: st.profile.sil, blank: st.profile.blank, minFrames: st.profile.minFrames, scorer: st.scorer }, post.frameSec);
  return { j, ms: post.ms, judgeMs: performance.now() - t0, sec: samples.length / 16000, frameSec: post.frameSec };
}

$('go').onclick = async () => {
  $('go').disabled = true; $('goNote').textContent = 'يُحلَّل…';
  try {
    const me = await run(st.mine);
    const og = st.ref ? await run(st.ref) : null;
    show(me, og);
    $('goNote').textContent = '';
  } catch(e){ $('goNote').textContent = `تعذّر: ${e.message}`; console.error(e); }
  finally { $('go').disabled = false; }
};

const tone = s => s == null ? '' : s >= 80 ? 'hi' : s >= 60 ? 'md' : 'lo';
function show(me, og){
  $('out').hidden = false;
  const { j } = me;
  $('words').replaceChildren(...j.words.map(w => Object.assign(document.createElement('span'), {
    className: `w ${tone(w.score)}`, textContent: w.w, title: `${w.score ?? '—'}` })));
  const head = '<tr><th>word</th><th>sound</th><th>score</th><th>heard as</th><th>ms</th></tr>';
  /* «سُمع كأنه» يُكتب دائماً: الصوتُ المطلوب نفسُه إن كان سليماً، والصوتُ الآخر (بالأحمر) إن ضعفت الدرجة.
     أقربُ صوتٍ آخر يسبق المطلوبَ بفارقٍ ضئيل في ثلث الأصوات السليمة، فلا يُكتب إلا إن نزلت الدرجة */
  const weak = new Set(j.words.flatMap(w => w.weak));
  $('phones').innerHTML = head + j.phones.map(p => `<tr><td>${j.words[p.word].w}</td><td>${p.ph}</td><td class="${p.score < 60 ? 'lo' : ''}">${p.score}</td>`
    + (weak.has(p) && p.heardPh && p.heardPh !== p.ph ? `<td class="lo">${p.heardPh}</td>` : `<td>${p.ph}</td>`) + `<td>${Math.round((p.b - p.a) * me.frameSec * 1000)}</td></tr>`).join('');
  $('times').textContent = [
    `تسجيلك ${me.sec.toFixed(2)} ث · النموذج ${Math.round(me.ms)} م.ث (${(me.ms / me.sec / 1000).toFixed(2)}× من طوله) · المحاذاة والدرجة ${me.judgeMs.toFixed(1)} م.ث`,
    og ? `الأصل ${og.sec.toFixed(2)} ث · النموذج ${Math.round(og.ms)} م.ث` : '',
    j.ok ? '' : '⚠️ لم تتمّ المحاذاة: التسجيل أقصر من الجملة أو بلا كلام',
    j.oov.length ? `⚠️ خارج المعجم (لم تُحكم): ${j.oov.join(', ')}` : '',
  ].filter(Boolean).join('\n');
  draw(me, og);
}

/* الخطّان على الكلمات: صوتُ الطالب منقولٌ كلمةً كلمة إلى زمن الأصل (أو على زمنه هو إن لم يُعطَ أصل) */
function draw(me, og){
  const cv = $('pitch'), g = cv.getContext('2d'), W = cv.width, H = cv.height, pad = 8;
  g.clearRect(0, 0, W, H);
  const mineC = contour(st.mine).points;
  const refC = og ? contour(st.ref).points : null;
  const base = og ? og.j.words : me.j.words;
  const pts = og ? warp(mineC, me.j.words, og.j.words) : mineC;
  const dur = (og ? og.sec : me.sec) * 1000;
  const x = t => pad + (W - 2 * pad) * t / dur, y = s => H / 2 - (H / 2 - 20) * s / PITCH.range;
  g.font = '13px system-ui'; g.textAlign = 'center';
  base.forEach((w, i) => {
    if(w.t0 == null) return;
    g.fillStyle = 'rgb(43 108 143 / .06)'; g.fillRect(x(w.t0 * 1000), 0, x(w.t1 * 1000) - x(w.t0 * 1000), H);
    const s = me.j.words[i]?.score;
    g.fillStyle = s == null ? '#6b7478' : s >= 80 ? '#2f8f5b' : s >= 60 ? '#c8901e' : '#c4473a';
    g.fillText(w.w, x((w.t0 + w.t1) * 500), H - 6);
  });
  const line = (p, color, width) => {
    g.strokeStyle = color; g.lineWidth = width; g.beginPath();
    let on = false;
    for(const q of p){ if(q.st == null){ on = false; continue; } const X = x(q.t), Y = y(Math.max(-PITCH.range, Math.min(PITCH.range, q.st))); on ? g.lineTo(X, Y) : g.moveTo(X, Y); on = true; }
    g.stroke();
  };
  if(refC) line(refC, '#9aa3a6', 3);
  line(pts, '#2b6c8f', 2.5);
}
