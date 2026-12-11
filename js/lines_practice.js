/* ══════════════════════════════════════════════════════════
   بيان — lines_practice.js  التدرّبُ بصوت الطالب في مشغّل المقطع (b222 · مختبر الصوتيّات، الخطوة ٥)

   الخطّة (٦ نوفمبر): «يسمع الأصل، ثمّ يسجّل صوته، ثمّ يسمع الأصل ثانيةً، ويحاكي فور السماع. وتبادل الأدوار: يختار الطالب
   شخصيّة، فتُشغَّل أدوار الآخرين ويُترك له دوره، ثمّ يسمع الحوار كاملاً بصوته فيه». ويُحمَّل هذا الملفُّ عند أوّل ضغطةٍ على
   «التدرّب بصوتك» في `lines_player.js`، فلا يثقل المشغّلَ على من لا يتدرّب. والحسابُ في `audio_practice.js`.

   🔒 **التسجيلُ يبقى على الجهاز** (حكمُ ٢٨ أكتوبر · الخطّة ③): لا نداءَ للقاعدة ولا للمخزن من هذا الملفّ، والتسجيلُ في الذاكرة
      ما دام المشغّلُ مفتوحاً ثمّ يُترك. **والميكروفونُ لكلّ دورٍ وحده:** يُطلب حين يبدأ الدور ويُغلق حين ينتهي (`track.stop`) —
      فبين الأدوار لا ميكروفون، وهو وعدُ صفحة الخصوصيّة §٢ بحرفه: «ولا تستمع إلى شيء خارج تلك اللحظة المحددة». ومشغّلٌ يُغلق
      والدورُ قائمٌ يُغلق الميكروفونَ معه (يُفحص كلَّ ربع ثانية).
   🎯 **ولا يُسجَّل استماعٌ بتدرّب:** المقطعُ من الأصل يقف قبيل آخر الملفّ كما يقف «⟲ السطر»، فلا يطلق `ended`.
   📱 **وiOS لا يشغّل عنصرَ صوتٍ من الشيفرة قبل أن يُشغَّل بنقرة:** فأوّلُ نقرةٍ في كلّ تدرّبٍ تفتح العنصرين (`prime`) —
      الأصلَ بصوتٍ مكتوم، وصوتَ الطالب بصمتٍ قصير — ثمّ يتتابعان بلا نقر. ⚠️ **ولم يُجرَّب على iPhone حقيقيّ بعد.**
   ══════════════════════════════════════════════════════════ */
import { esc, AR, N, G } from './ui.js';
import { S as ST } from './state.js';
import * as L from './audio_lines.js';
import * as P from './audio_practice.js';
import * as PI from './audio_pitch.js';
import { pickMime, baseMime, micError } from './recorder.js';
import * as SE from './speech_engine.js';
import * as WM from './word_match.js';
import * as PA from './audio_parts.js';
import * as PE from './pron_engine.js';
import * as PV from './pitch_view.js';

/* 🆕 b274 · اسمُ السطر أو جزئه في الألفاظ: «السطر ١» · «السطر ١، الجزء ٢» */
const ofAr = (k, j) => `السطر ${AR(k + 1)}` + (j == null ? '' : `، الجزء ${AR(j + 1)}`);
const ofEn = (k, j) => `line ${k + 1}` + (j == null ? '' : `, part ${j + 1}`);

const T_AR = Object.freeze({
  name: 'التدرّب بصوتك',
  /* 🆕 b233 · سطرٌ واحدٌ بنصّ المالك: «بعد الضغط على التدرب بصوتك يكفي عبارة "اسمع... سجل... قارن"» — وسقط معه سطرا
     «التسجيل يبقى على جهازك…» و«لكل سطر زر تسجيل…».
     🆕 b234 · وبصيغة الطالبة — قرارُ المالك: «نعم أضف للطالبة "اسمعي… سجّلي… قارني"». فهو خطابٌ يُفصل بـ`G()` (bayan-language-identity
     §٤)، والخانةُ الرابعة لمن لم يُسأل عن صيغته مصادرُ محايدة لا أمرٌ مذكّر.
     🆕 b235 · **وانتقل السطرُ إلى شريط «التدرّب بصوتك»** (`GO.steps` في lines_player.js) ليُقرأ قبل الضغط لا بعده —
     فاللوحةُ تبدأ بأنماطها، والشريطُ فوقها رأسُها */
  /* 🆕 b235 · بطلب المالك (لقطةٌ شُطب فيها سطرُ الإرشاد): «احذف العبارة المشطوبة، وبدلا من "سطرا سطرا" اكتب "الحوار كاملا"».
     فسقط `roleHint` — ومعه `noText` («والنص غير متاح…»): كان ذيلاً يُلحق به ويبدأ بالواو، فلا يقوم وحده.
     والشرحُ صار تلميحاً عند المؤشّر (`data-tip`) بنصّ المالك: «تسجل جميع الأدوار بصوتك» · «تختار دورا من الحوار لتسجله بصوتك».
     وهما مضارعٌ مخاطب ⇒ `G()` بثلاث صيغ (bayan-language-identity §٤)، والمحايدةُ مصدر */
  echo: 'الحوار كاملاً',
  role: 'تبادل الأدوار',
  echoTip: () => G(ST.prof?.gram_gender, 'تسجّل جميع الأدوار بصوتك', 'تسجّلين جميع الأدوار بصوتك', 'تسجيل جميع الأدوار بصوتك'),
  roleTip: () => G(ST.prof?.gram_gender, 'تختار دوراً من الحوار لتسجّله بصوتك', 'تختارين دوراً من الحوار لتسجّليه بصوتك',
    'اختيار دور من الحوار لتسجيله بصوتك'),
  pick: 'دورك في الحوار:',
  go: 'البدء',
  next: 'التالي',
  endRec: 'إنهاء التسجيل',
  stop: 'إيقاف',
  turn: 'دورك',
  yours: 'صوتك',
  orig: 'الأصل',
  ended: 'انتهى الحوار.',
  mix: 'سماع الحوار بصوتك',
  mixing: 'يُسمع الحوار بصوتك',
  again: 'إعادة الدور',
  other: 'دور آخر',
  stopped: 'توقّف التدرّب.',
  silent: 'لم يُلتقط صوت.',
  fail: 'تعذّر تشغيل الملف.',
  their: s => s ? `دور <bdi>${esc(s)}</bdi>` : 'يُسمع الأصل',
  /* 🆕 b274 · والسطرُ الطويلُ أجزاءٌ (`audio_parts.js`): «السطر ١، الجزء ٢» — والوصفُ لقارئ الشاشة يحتفظ برقمَيه
     (bayan-language-identity §١٣ ④) */
  lineMic: (k, j) => `التدرّب على ${ofAr(k, j)}`,
  lineMine: (k, j) => `سماع صوتك في ${ofAr(k, j)}`,
  partOrig: (k, j) => `سماع الأصل في ${ofAr(k, j)}`,
  part: j => `الجزء ${AR(j + 1)}`,
  /* 🆕 b223 · خطُّ التنغيم (مختبر الصوتيّات ٦) */
  pitchOf: (k, j) => `نبرة ${ofAr(k, j)}`,
  pitchNoOrig: 'تعذّرت قراءة الأصل، فيظهر خط صوتك وحده.',
  pitchShort: 'لا يكفي الصوت المسجّل لرسم الخط.',
  /* 🆕 b230 · نافذةُ السطر الطويل ومحورُ الارتفاع */
  pitchTail: 'والسطر طويل، فيُرسم آخره، وفيه تظهر نبرة الجملة.',
  last: s => `آخر ${N(s, 'ثانية', 'ثانيتين', 'ثوان', 'ثانية')}`,
  hi: 'أعلى',
  lo: 'أخفض',
  /* 🆕 b273 · نهايةُ السطر بكلمة (`PI.ending`) — جوابُ سؤال المالك عن الخطّين: «ماذا يعني هذا للطالب؟».
     و«صوتك» اسمٌ بالكاف فلا `G()` (bayan-language-identity §٤ ①) */
  ends: { rise: 'صاعداً ↗︎', fall: 'هابطاً ↘︎', level: 'مستوياً ←︎' },
  endsBoth: e => `ينتهي الصوتان ${e}.`,
  endsTwo: (o, m) => `ينتهي الأصل ${o}، وينتهي صوتك ${m}.`,
  endsMine: m => `ينتهي صوتك ${m}.`
});
/* 🆕 b271 · **وألفاظُ اللوحة في المادّة الإنجليزيّة** (`enSubject` · ui.js) — يمرّرها المشغّلُ صريحاً (`ctx.en`)، والمفاتيحُ مفاتيحُ
   العربيّة نفسُها، والأرقامُ غربيّة. والإنجليزيّةُ بلا جنس: «You record every role» واحدةٌ للجميع، فالتلميحان بلا `G()` */
const T_EN = Object.freeze({
  name: 'Practice with your voice',
  echo: 'Whole dialogue',
  role: 'Role play',
  echoTip: () => 'You record every role in your voice',
  roleTip: () => 'You choose one role from the dialogue and record it in your voice',
  pick: 'Your role:',
  go: 'Start',
  next: 'Next',
  endRec: 'Finish recording',
  stop: 'Stop',
  turn: 'Your turn',
  yours: 'Your voice',
  orig: 'Original',
  ended: 'The dialogue is over.',
  mix: 'Hear the dialogue with your voice',
  mixing: 'Playing the dialogue with your voice',
  again: 'Do the role again',
  other: 'Another role',
  stopped: 'Practice stopped.',
  silent: 'No sound was picked up.',
  fail: "The file couldn’t play.",
  their: s => s ? `<bdi>${esc(s)}</bdi>’s turn` : 'Playing the original',
  lineMic: (k, j) => `Practice ${ofEn(k, j)}`,
  lineMine: (k, j) => `Hear your voice in ${ofEn(k, j)}`,
  partOrig: (k, j) => `Hear the original of ${ofEn(k, j)}`,
  part: j => `Part ${j + 1}`,
  pitchOf: (k, j) => `Intonation of ${ofEn(k, j)}`,
  /* «curve» للخطّ المرسوم و«line» لسطر الحوار — كما فرّقت العربيّةُ بين «الخط» و«السطر»: والملاحظتان تُقرآن معاً تحت «Intonation of line 3» */
  pitchNoOrig: 'The original couldn’t be read, so only the curve of your voice is shown.',
  pitchShort: 'There isn’t enough recorded sound to draw the curve.',
  pitchTail: 'This line is long, so only its end is drawn. The end shows the sentence’s intonation.',
  last: s => `Last ${s} seconds`,
  hi: 'Higher',
  lo: 'Lower',
  /* 🆕 b273 · نهايةُ السطر بكلمة: صاعدةٌ أم هابطة (`PI.ending`) — جوابُ سؤال المالك عن الخطّين: «ماذا يعني هذا للطالب؟» */
  ends: { rise: 'rising ↗︎', fall: 'falling ↘︎', level: 'level →︎' },
  endsBoth: e => `Both end ${e}.`,
  endsTwo: (o, m) => `The original ends ${o}. Yours ends ${m}.`,
  endsMine: m => `Yours ends ${m}.`,
  /* 🆕 b273 · مطابقةُ الكلمات (`word_match.js` · `speech_engine.js`) — في المادّة الإنجليزيّة وحدها، فلا نظيرَ عربيّاً لها */
  wmOf: (k, j) => `Words in ${ofEn(k, j)}`,
  wmCount: (a, b) => `${a} of ${b} words heard`,
  wmBusy: 'Checking your words…',
  wmKey: ['Heard', 'Heard as another word', 'Not heard'],
  wmBy: { local: 'Written down by your browser, on this device.', cloud: 'Written down by your browser’s online speech service.',
    whisper: 'Written down on this device.' },
  wmTrust: 'Machines mishear sometimes. Trust your ears too.',
  wmOffer: mb => `To see which words were heard, download the speech engine once (about ${mb} MB). It stays on this device, and your voice stays here too.`,
  wmGet: 'Download',
  wmDl: p => `Downloading… ${p}%`,
  wmFail: 'The speech engine couldn’t download.',
  /* 🆕 b274 · ولوحةُ الكلمات تقول لماذا غابت — كانت تغيب بلا كلمة، فبدت الشاشةُ «كما هي» (لقطةُ المالك · ١١ ديسمبر) */
  wmNoText: 'Word checking starts when the text of this recording is open to you.',
  wmNone: 'This browser can’t write down speech, so your words aren’t checked here.',
  wmMissed: 'Your words couldn’t be checked this time. You can record again.',
  /* 🆕 b276 · **نموذجُ النطق أوّلاً** (`pron_engine.js`) — قرارُ المالك (١١ ديسمبر): «النموذج هو الخيار الأول، والمحركات
     الحالية بعده»، وبثلاثة ألوانٍ للكلمة: سليمة · صوتٌ فيها يحتاج عملاً · غير واضحة */
  pCount: (a, b) => `${a} of ${b} words clear`,
  pKey: ['Clear', 'A sound to work on', 'Not clear'],
  pSkip: 'Grey words aren’t checked yet.',
  pOffer: mb => `To check each word sound by sound, download the pronunciation checker once (about ${mb} MB). It stays on this device, and your voice stays here too.`,
  pMore: mb => `For a closer check, sound by sound, download the pronunciation checker once (about ${mb} MB). It stays on this device.`,
  pFail: 'The pronunciation checker couldn’t download.',
  pQuiet: 'No voice was heard in this recording.'
});
/* رسائلُ الميكروفون رسائلُ القراءة الجهريّة بحرفها (`readAr` في student.js) — والقياسُ يفحص أنّهما واحد */
const MIC = Object.freeze({
  denied: 'لم يُسمح باستعمال الميكروفون. يمكنك السماح به من إعدادات المتصفح.',
  nomic: 'لا يوجد ميكروفون في هذا الجهاز.',
  micfail: 'تعذّر تشغيل الميكروفون.'
});
/* 🆕 b271 · وبالإنجليزيّة رسائلُ القراءة الجهريّة الإنجليزيّة بحرفها (`READ_EN` في student.js) — والقياسُ يفحصهما كأختيهما */
const MIC_EN = Object.freeze({
  denied: 'Microphone access is blocked. You can allow it in your browser settings.',
  nomic: 'No microphone was found on this device.',
  micfail: 'The microphone could not start.'
});

const ICO_MIC = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"
  stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/></svg>`;
const BITRATE = 48000;                  // كما في القراءة الجهريّة: كلامٌ لا موسيقى
const ABORT = Symbol('abort');

/* عُشرُ ثانيةٍ من الصمت (WAV) — به يُفتح عنصرُ صوت الطالب بنقرة */
function silence(){
  const n = 800, b = new ArrayBuffer(44 + n * 2), v = new DataView(b);
  const W = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  W(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); W(8, 'WAVE'); W(12, 'fmt '); v.setUint32(16, 16, true);
  v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 16000, true);
  v.setUint16(32, 2, true); v.setUint16(34, 16, true); W(36, 'data'); v.setUint32(40, n * 2, true);
  return URL.createObjectURL(new Blob([b], { type: 'audio/wav' }));
}

/* 🆕 b223 · الصوتُ أرقاماً لخطّ التنغيم: يُفكّ بثمانية آلاف عيّنةٍ وقناةٍ واحدة — تكفي من ٩٠ إلى ٣٠٠ هـ بدقّة ١٪ (قيس في
   `audio_pitch.test.mjs`)، وملفٌّ من عشر دقائق نحو ١٩ م.ب في الذاكرة لا ٣٨ */
const PITCH_RATE = 8000;
/* 🆕 b273 · وبستّة عشر ألفاً لـWhisper (`speech_engine.js`): بها تعلّم، فلا إعادةَ تشكيلٍ بعد الفكّ */
async function pcm(buf, rate = PITCH_RATE){
  const ctx = new OfflineAudioContext(1, 1, rate);
  const ab = await ctx.decodeAudioData(buf);
  const n = ab.length, ch = ab.numberOfChannels, mono = new Float32Array(n);
  for(let c = 0; c < ch; c++){ const d = ab.getChannelData(c); for(let i = 0; i < n; i++) mono[i] += d[i] / ch; }
  return { data: mono, rate: ab.sampleRate };
}

/* host لوحةُ التدرّب (`.al-pr`) · ctx من المشغّل: { el, au, en, lines(), text(), halt() } ⇒ { show, hide, redraw } */
export function mountPractice(host, ctx){
  const { el, au } = ctx;
  const T = ctx.en ? T_EN : T_AR, MSG = ctx.en ? MIC_EN : MIC;        // 🆕 b271 · لسانُ المادّة من المشغّل لا من `S.subj`
  const S = { mode: 'echo', role: null, phase: 'idle', msg: '', err: '', chart: null, fresh: null, pcOpen: false };   // phase: idle · wait · turn · play · back · mix · done
  const echoT = new Map(), roleT = new Map();                               // رقمُ السطر ⇒ { url, ms, blob } — في الذاكرة وحدها
  const pitch = new Map();                                                  // رقمُ السطر ⇒ { me, og } منحنيا التنغيم
  /* 🆕 b273 · مطابقةُ الكلمات: رقمُ السطر ⇒ { busy } أو { r, eng } — نصٌّ في الذاكرة وحدها كالتسجيل.
     `eng` ما أجاب به `SE.probe` (null قبل السؤال) · `dl` تقدّمُ تنزيل Whisper (٠–١٠٠) أو 'fail' */
  const said = new Map();
  const E = { eng: null, dl: null, pron: null, pdl: null };
  /* 🆕 b276 · ونموذجُ النطق: `pron` ما أجاب به `PE.probe` ('ready' · 'cached' يُحمَّل بلا سؤال · 'offer' · 'none') و`pdl` تقدّمُ
     تنزيله أو 'fail'. و`aligned` الوحدة ⇒ { og, me } كلماتُ الأصل وصوتِ الطالب بزمنها — بها يُرسم خطُّ التنغيم كلمةً كلمة،
     و`ogW` كلماتُ الأصل لكلّ وحدةٍ ونصّها، تُحسب مرّةً */
  const aligned = new Map(), ogW = new Map();
  const me = new Audio();
  me.preload = 'auto';
  let run = null, stopTurn = null, hush = null, meOpen = false, orig = null, raw = null, o16 = null;

  const lines = () => ctx.lines();
  const durMs = () => Number.isFinite(au.duration) ? au.duration * 1000 : Infinity;

  /* 🆕 b274 · **السطرُ الطويلُ أجزاءٌ للتدرّب** (`audio_parts.js`) — حكمُ المالك (١١ ديسمبر): «تقسيم السطر الطويل الى جمل
     للتدرب لا تزيد عن الحد الوقتي المثالي المطلوب للمقارنة». فكان السطرُ الأوّل في حوار الدرس العاشر (٢١٫٤ ث) يُسجَّل كلُّه،
     ثمّ تُرسم آخرُ ستّ ثوانٍ من الأصل مقابلَ آخر ٢٨٪ من صوت الطالب بالنسبة — نافذتان لا تقعان على الكلمات نفسها.
     والآن: سطرٌ أطولُ من ستّ ثوانٍ يُعرض أجزاءً تحته (من وقفات الأصل)، ولكلّ جزءٍ ▶ وميكروفونٌ و«صوتك»، فيُرسم الجزءُ كاملاً.
     ومفتاحُ ما يُسجَّل ويُرسم ويُطابَق «وحدة»: '3' للسطر كلِّه و'3.1' لجزئه الثاني. رقمُ السطر ⇒ [{ start, end, text }] */
  const parts = new Map();
  let planSig = '', planWait = false;
  const uKey = (k, j = null) => j == null ? String(k) : `${k}.${j}`;
  const kj = u => { const [a, b] = String(u).split('.'); return [+a, b == null ? null : +b]; };
  /* الوحدةُ u ⇒ { k, j, start, end, text } أو null */
  function unit(u){
    const [k, j] = kj(u), l = lines()[k];
    if(!l) return null;
    if(j == null){ const sp = L.span(lines(), k, durMs()); return sp && { k, j, start: sp.start, end: sp.end, text: l.text || null }; }
    const p = parts.get(k)?.[j];
    return p ? { k, j, start: p.start, end: p.end, text: p.text } : null;
  }
  const isLong = k => { const sp = L.span(lines(), k, durMs()); return !!sp && sp.end != null && sp.end - sp.start > PA.PARTS.maxMs; };
  /* الأجزاءُ من وقفات الأصل (`original` — يُقرأ مرّةً واحدة)، وتُعاد إن تغيّرت السطورُ أو كُشف نصُّها: الحدودُ من الصوت فلا
     تتغيّر بالكشف، والنصُّ وحده يُوزَّع عليها. وبلا أصلٍ مقروء فمن علامات النصّ، أو بالتساوي */
  function plan(){
    const d = durMs();
    if(!Number.isFinite(d)){
      if(!planWait){ planWait = true; au.addEventListener('loadedmetadata', () => { planWait = false; if(!host.hidden) plan(); }, { once: true }); }
      return;
    }
    const sig = lines().map(l => `${l.start}:${l.end}:${l.text ? l.text.length : '-'}`).join('|') + '@' + Math.round(d);
    if(sig === planSig) return;
    planSig = sig;
    const long = lines().map((l, k) => isLong(k) ? k : -1).filter(k => k >= 0);
    if(!long.length){ parts.clear(); return; }
    (async () => {
      const o = await original();
      if(planSig !== sig) return;
      parts.clear();
      for(const k of long){ const p = PA.plan(L.span(lines(), k, d), o, lines()[k].text || null); if(p) parts.set(k, p); }
      if(!host.hidden) draw();
    })();
  }

  /* ═══════════ الرسم ═══════════ */
  const btn = (p, label, cls = '') => `<button type="button" class="aud-b${cls}" data-p="${p}">${label}</button>`;
  /* 🆕 b235 · ولكلّ نمطٍ تلميحُه — يظهر بالمؤشّر وبالتركيز، ويسمعه قارئُ الشاشة وصفاً (`aria-description`) */
  const tab = (m, label, tip) => `<button type="button" class="aud-b al-tip" data-p="mode" data-m="${m}" aria-pressed="${S.mode === m}"
    data-tip="${esc(tip)}" aria-description="${esc(tip)}">${label}</button>`;

  function status(){
    switch(S.phase){
      case 'wait': return `<span class="al-pr-msg">…</span>${btn('stop', T.stop)}`;
      case 'turn': return `<span class="al-pr-dot" aria-hidden="true"></span><b class="al-pr-msg">${T.turn}</b>
        <span class="al-pr-bar" aria-hidden="true"><i></i></span>${btn('next', S.mode === 'role' ? T.next : T.endRec, ' primary')}${btn('stop', T.stop)}`;
      case 'play': case 'back': case 'mix': return `<span class="al-pr-msg">${S.msg}</span>${btn('stop', T.stop)}`;
      case 'done': return `<span class="al-pr-msg">${T.ended}</span>${roleT.size ? btn('mix', T.mix, ' primary') : ''}${btn('go', T.again)}${btn('other', T.other)}`;
      default: return S.err ? `<span class="al-pr-err">${esc(S.err)}</span>` : S.msg ? `<span class="al-pr-msg">${S.msg}</span>` : '';
    }
  }

  function draw(){
    if(!host.isConnected || host.hidden) return decorate();
    const rs = P.roles(lines());
    if(S.mode === 'role' && !rs.length) S.mode = 'echo';
    if(S.role != null && !rs.includes(S.role)) S.role = null;
    let body = '';
    if(S.mode === 'echo') body = '';
    else if(!run && S.phase !== 'done') body = `<div class="al-pr-who"><span>${T.pick}</span>${rs.map((r, i) =>
        `<button type="button" class="aud-b" data-p="role" data-r="${i}" aria-pressed="${S.role === r}"><bdi>${esc(r)}</bdi></button>`).join('')}
        <button type="button" class="aud-b primary" data-p="go"${S.role == null ? ' disabled' : ''}>${T.go}</button></div>`;
    host.innerHTML = `${rs.length ? `<div class="al-pr-tabs" role="group" aria-label="${T.name}">${tab('echo', T.echo, T.echoTip())}${tab('role', T.role, T.roleTip())}</div>` : ''}
      ${body}<div class="al-pr-st" aria-live="polite">${status()}</div>${heardView()}${chart()}`;
    decorate();
  }

  /* 🆕 b223 · خطُّ التنغيم للسطر الأخير سطراً سطراً: الأصلُ عريضٌ محايد، وصوتُ الطالب رفيعٌ بلون التفاعل فوقه — فيُفرَّق
     بينهما باللون والعرض معاً (عمى الألوان · الرماديّ). ولا لونَ حكم: الخطّان لا يقولان «أصبت» ولا «أخطأت».
     🆕 b230 · ورسمٌ جديد بطلب المالك (٨ نوفمبر): «أوضح وأكثر تقدّماً»:
     ① **منحنياتٌ ناعمة** (`PI.smooth` ثمّ `PI.geometry`) لا خطوطٌ مكسورة، ونُتَفُ الصوت دون ٦٠ م.ث لا تُرسم.
     ② **بعرض اللوحة الحقيقيّ** لا مخطّطٌ من ثلاثمئة نقطةٍ يُمطّ — فلا يتشوّه المنحنى وتبقى النقطةُ مستديرة.
     ③ **وحول خطّ الطالب حاشيةٌ بلون اللوحة** أضيقُ من شريط الأصل: إن طابقه ظهر الخطُّ داخل الشريط لا فوقه يحجبه.
        ولكلٍّ نقطةٌ في آخره: هناك صعودُ السؤال وهبوطُ الخبر.
     ④ **خطُّ الوسط** (مدى صاحبه) وخطّان متقطّعان على ثلاث نغماتٍ فوقه وتحته، و«أعلى» و«أخفض» في جانب البدء.
     ⑤ **يظهر الخطّان مسحاً مع الزمن** في أوّل رسمٍ بعد التسجيل وحده (`S.fresh`) لا عند كلّ إعادة رسم — ولا حركةَ لمن طلب
        تقليلها (CSS).
     ⑥ **والسطرُ الأطولُ من ستّ ثوانٍ يُرسم آخرُه** (`PI.pair` — والأصلُ مرجعُ النافذة)، ويُقال ذلك في العنوان والملاحظة */
  /* 🆕 b276 · **والرسمُ في `pitch_view.js`** بطلب المالك (١١ ديسمبر) ولقطتِه: «اصلح … ظهور التمثيل البصري، بحيث يظهر بشكل مقبول
     ومفهوم ويمكن استلهام ما تستعمله تطبيقات مثل elsa speak». فالمدى يتّسع لصوت صاحبه (٦–١٠ نغمات) فلا يُقصّ على الحافّة،
     والقفزةُ تقطع الخطَّ ولا تُرسم جرفاً، وخطُّ الطالب لا يتقطّع عند كلّ حرفٍ مهموس. **وبنموذج النطق** يُنقل خطُّ الطالب إلى زمن
     الأصل كلمةً كلمة، وتُكتب الكلماتُ تحت الرسم في أعمدةٍ متناوبة — فيُرى الصعودُ والهبوطُ على أيّ كلمة. والكلماتُ هنا محايدة:
     حكمُها في لوحة الكلمات فوق، لا في الرسم */
  function chart(){
    const k = S.chart, p = k != null && S.mode === 'echo' ? pitch.get(k) : null;
    if(!p) return '';
    const fresh = S.fresh === k;
    S.fresh = null;
    const rtl = el.querySelector('.al-pls')?.dir === 'rtl';
    const cs = getComputedStyle(host);
    /* داخلُ الإطار بلا حدَّيه (١ + ١) — والارتفاعُ في الأسفل `H + 2` لأنّ الصناديق `border-box`: فالرسمُ نقطةً بنقطة */
    const W = Math.max(240, Math.round((host.clientWidth || 626) - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0) - 2));
    const H = PV.VIEW.h, f = v => Math.round(v * 10) / 10;
    const al = ctx.text() ? aligned.get(k) : null;
    const fr = PV.frame(p.og, p.me, al && p.og ? al : null);
    const dv = PV.draw(fr, { W, rtl, h: H });
    /* 🆕 b277 · والملاحظةُ لا تُكتب إلّا لحالٍ يخصّ هذا الرسم (قصيرٌ · بلا أصل · طويلٌ يُرسم آخرُه) — سقط شرحُ الرسم العامّ
       (`pitchHint` · `pitchWords`) من تحته: الطالبُ يقرؤه مرّةً ثمّ يزاحمه في كلّ سطر، والمفتاحُ «الأصل · صوتك» يكفيه */
    const note = !dv.hasMe ? T.pitchShort : [p.og == null ? T.pitchNoOrig : '', fr.trimmed ? T.pitchTail : ''].filter(Boolean).join(' ');
    const span = fr.trimmed ? T.last(PI.PITCH.tailMs / 1000) : '';
    /* 🆕 b273 · **ونهايةُ السطر بكلمة** فوق الخطّين: الصعودُ للسؤال والهبوطُ للخبر هو ما يُرى في الرسم، فيُقال صريحاً.
       🆕 b276 · ويُحكم بالخطّين المرسومين نفسِهما (`dv.ends`) — فلا تقول الكلمةُ «هابط» والرسمُ مستوٍ */
    const eo = dv.ends.og, em = dv.ends.me;
    const ends = em ? (eo ? (eo === em ? T.endsBoth(T.ends[em]) : T.endsTwo(T.ends[eo], T.ends[em])) : T.endsMine(T.ends[em])) : '';
    const dot = (e, cls) => e ? `<i class="al-pc-e ${cls}" style="left:${f(e[0] / W * 100)}%;top:${f(e[1] / H * 100)}%"></i>` : '';
    const rows = dv.labels.some(l => l.row) ? 2 : 1;
    const words = dv.labels.length ? `<div class="al-pc-x r${rows}" lang="en" dir="ltr" aria-hidden="true">${dv.labels.map(l =>
        `<span class="row${l.row}" style="left:${l.x}%">${esc(l.w)}</span>`).join('')}</div>` : '';
    /* 🆕 b277 · **والرسمُ مطويٌّ** (416 · حكمُ المالك: الصفحةُ مزدحمة): العنوانُ ونهايةُ السطر بكلمة ظاهران — وهما خلاصتُه —
       والرسمُ عند الطلب. وحالُ الطيّ تبقى بين رسمٍ ورسم (`S.pcOpen`)، فمن فتحه وجده مفتوحاً في السطر التالي */
    return `<details class="al-pc"${S.pcOpen ? ' open' : ''}><summary><b>${T.pitchOf(...kj(k))}</b>${ends ? `<span class="al-pc-v" dir="auto">${ends}</span>` : ''}</summary>
      <div class="al-pc-body"><p class="al-pc-lg">${span ? `<span class="al-pc-t">${span}</span>` : ''}${
        dv.hasOg ? `<span class="al-pc-k o">${T.orig}</span>` : ''}${dv.hasMe ? `<span class="al-pc-k m">${T.yours}</span>` : ''}</p>
      <div class="al-pc-g${rtl ? ' rtl' : ''}${fresh ? ' in' : ''}" style="height:${H + 2}px">
        <svg class="al-pc-s" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${dv.grid}</svg>
        <span class="al-pc-y hi" aria-hidden="true">${T.hi}</span><span class="al-pc-y lo" aria-hidden="true">${T.lo}</span>
        <div class="al-pc-w"><svg class="al-pc-s" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="${T.pitchOf(...kj(k))}${
          span ? ' · ' + span : ''}">${dv.curves}</svg>${dot(dv.ogEnd, 'o')}${dot(dv.meEnd, 'm')}</div>
      </div>${words}
      ${note ? `<p class="al-pc-n">${note}</p>` : ''}</div></details>`;
  }

  /* ═══════════ 🆕 b273 · مطابقةُ الكلمات ═══════════
     المحرّكُ يكتب ما سمع ⇐ ويُقارَن بالسطر كلمةً كلمة بالترتيب (`WM.matchLine` · مقارنةُ القراءة الجهريّة) ⇐ فيرى الطالب كلَّ
     كلمةٍ من السطر: قيلت · قيل غيرُها (وتحتها ما سُمع) · لم تُسمع. **ولا درجةَ ولا نجاح:** عددُ ما سُمع، والأذنُ مرجعٌ معه.
     ⛔ **في المادّة الإنجليزيّة وحدها** (`ctx.en`) وسطورُها إنجليزيّة (`.al-pls` ltr): محرّكُ Whisper المحمولُ إنجليزيٌّ
        (`whisper-tiny.en`)، ولم يُقرَّر للعربيّة شيء · **وحيث أذن المعلّم بالنصّ** (`ctx.text()`): المطابقةُ تكشف كلماتِ السطر */
  /* 🆕 b276 · والنموذجُ محرّكٌ مثلُها: يكفي أحدُهما. `modelOn` حاضرٌ أو يُقرأ من ذاكرة المتصفّح بلا سؤال */
  const modelOn = () => E.pron === 'ready' || E.pron === 'cached';
  const anyEng = () => (E.pron != null && E.pron !== 'none') || (E.eng != null && E.eng !== 'none');
  const matchable = u => ctx.en && ctx.text() && !!unit(u)?.text && el.querySelector('.al-pls')?.dir === 'ltr' && anyEng();
  /* 🆕 b274 · ولماذا لا تُطابَق؟ — كانت اللوحةُ تغيب بلا كلمة، فبدت الشاشةُ «كما هي». ⇒ السببُ في سطر، أو null:
     لا نصَّ مأذوناً به بعد (المعلّمُ لم يكشفه، أو يُكشف بعد الاستماع كاملاً) · أو متصفّحٌ لا يكتب الكلام ولا Whisper فيه.
     والعربيّةُ لا لوحةَ فيها أصلاً، فلا سبب */
  function wordsOff(u){
    if(!ctx.en || el.querySelector('.al-pls')?.dir !== 'ltr') return null;
    if(!ctx.text() || !unit(u)?.text) return T.wmNoText;
    if(E.eng === 'none' && E.pron === 'none') return T.wmNone;
    return null;
  }
  async function engine(){
    if(!ctx.en) return E.eng;
    /* 🆕 b276 · نموذجُ النطق: نُزّل من قبل ⇒ يُحمَّل الآن بلا سؤال، فيكون جاهزاً حين يسجّل الطالب */
    if(E.pron == null){
      E.pron = await PE.probe();
      if(E.pron === 'cached') PE.load().then(ok => { E.pron = ok ? 'ready' : 'none'; if(!host.hidden) draw(); });
    }
    if(E.eng == null){ E.eng = await SE.probe(); if(!host.hidden) draw(); }
    return E.eng;
  }

  /* 🆕 b276 · كلماتُ الأصل بزمنها في الوحدة k — ليُرسم خطُّ الطالب على زمن الأصل كلمةً كلمة (`PV.frame`). والأصلُ يُفكّ
     بستّة عشر ألفاً مرّةً (`original16`)، وكلماتُ كلّ وحدةٍ تُحسب مرّةً لنصّها */
  async function align(k, t, me){
    const sp = unit(k), ref = sp?.text;
    if(!ref) return;
    try {
      const key = `${k}|${ref}`;
      let og = ogW.get(key);
      if(og === undefined){
        const o = await original16();
        og = null;
        if(o){
          const a = Math.max(0, Math.floor(sp.start / 1000 * o.rate));
          const b = Math.min(o.data.length, Math.ceil((sp.end ?? durMs()) / 1000 * o.rate));
          if(b - a > o.rate * 0.3){ const r = await PE.assess(o.data.slice(a, b), ref); og = r?.ok ? r.words : null; }
        }
        ogW.set(key, og);
      }
      if(echoT.get(k) !== t || !og) return;
      aligned.set(k, { og, me });
      if(S.chart === k) draw();
    } catch(e){ console.warn('[pron] الأصل:', e); }
  }

  /* ما سُمع ⇐ الحكم. `heardP` سماعُ محرّك المتصفّح مع التسجيل (أو null) — وإن لم يكتب شيئاً فWhisper على التسجيل إن كان جاهزاً.
     ويجري بعد سماع الأصل لا معه: Whisper يشغل الصفحة، ووقوفُ المقطع عند حدّه بمؤقّتات الصفحة */
  async function judge(k, t, heardP){
    const ref = unit(k)?.text;
    if(!ref) return;
    said.set(k, { busy: true });
    if(S.chart === k) draw();
    let text = null, eng = null, tried = false;           // 🆕 b274 · `tried` حاول محرّكٌ فتعذّر — لا عرضُ تنزيلٍ لم يُقبل بعد
    /* 🆕 b276 · **النموذجُ أوّلاً:** يحاذي صوتَ الطالب بنصّ السطر صوتاً صوتاً، فيحكم على كلّ كلمة (`PE.verdict`). وتسجيلٌ بلا صوتٍ
       مسموع لا يُعطى له (`SE.voiced`) — الصمتُ يُحاذى بالقوّة فتخرج كلماتٌ لا معنى لحكمها. وإن تعذّر جرى ما بعده كما كان */
    if(modelOn() && await PE.load()){
      E.pron = 'ready';
      tried = true;
      let v = null, quiet = false;
      try {
        const d = (await pcm(await t.blob.arrayBuffer(), 16000)).data;
        if(!SE.voiced(d)) quiet = true;
        else { const a = await PE.assess(d, ref); if(a?.ok) v = a.words; }
      } catch(e){ console.warn('[pron]', e); }
      if(echoT.get(k) !== t) return;
      if(quiet || v){
        said.set(k, quiet ? { quiet: true } : { v, eng: 'model' });
        if(S.chart === k) draw();
        if(v) align(k, t, v);
        return;
      }
    }
    if(heardP){
      tried = true;
      const r = await heardP;
      if(r.text != null){ text = r.text; eng = E.eng; }
      else if(r.error !== 'aborted'){ console.warn('[speech]', r.error); E.eng = await SE.probe(); }   // الخادمُ تعذّر ⇒ Whisper
    }
    if(text == null && (E.eng === 'whisper' || E.eng === 'whisper-cached') && await SE.loadWhisper()){
      E.eng = 'whisper';
      /* 🔴 **وفي الصمت يخترع:** ثلاثُ ثوانٍ صامتة كتب منها «you» (قِيس في العدّة ١٠ ديسمبر) — وكلمةٌ مخترعةٌ قد تطابق كلمةً في
         السطر فتُعدّ مسموعة. ⇒ تسجيلٌ بلا صوتٍ مسموع (`SE.voiced`) لا يُعطى له، وما سُمع فيه لا شيء */
      tried = true;
      try { const d = (await pcm(await t.blob.arrayBuffer(), 16000)).data; text = SE.voiced(d) ? await SE.whisperText(d) : ''; eng = 'whisper'; }
      catch(e){ console.warn('[speech] Whisper:', e); }
    }
    if(echoT.get(k) !== t) return;                          // سُجّل السطرُ ثانيةً أثناء المطابقة
    /* 🆕 b274 · وتعذُّرُ المحرّك يُقال (`miss`) ولا تغيب اللوحةُ بلا كلمة */
    if(text == null) tried ? said.set(k, { miss: true }) : said.delete(k);
    else said.set(k, { r: WM.matchLine(ref, text), eng });
    if(S.chart === k) draw();
  }

  /* 🆕 b276 · موافقةُ الطالب على تنزيل نموذج النطق ⇒ يُنزَّل، ثمّ يُحكم على آخر سطرٍ سجّله. وتعذُّرُه يُقال، ويعود عرضُ ما بعده */
  function pdownload(){
    if(E.pdl != null && E.pdl !== 'fail') return;
    E.pdl = 0; draw();
    PE.load(p => {
      E.pdl = p;
      const m = host.querySelector('.al-wm-dl');
      if(m) m.textContent = T.wmDl(p);
    }).then(ok => {
      E.pdl = ok ? null : 'fail';
      E.pron = ok ? 'ready' : 'none';
      if(ok){ const k = S.chart, t = k != null && echoT.get(k); if(t) return judge(k, t, null); }
      draw();
    });
  }

  /* موافقةُ الطالب على التنزيل ⇒ يُنزَّل، ثمّ يطابق آخرَ سطرٍ سجّله */
  function download(){
    if(E.dl != null && E.dl !== 'fail') return;
    E.dl = 0; draw();
    SE.loadWhisper(p => {
      E.dl = p;
      const m = host.querySelector('.al-wm-dl');
      if(m) m.textContent = T.wmDl(p);
    }).then(done => {
      E.dl = done ? null : 'fail';
      if(done){ E.eng = 'whisper'; const k = S.chart, t = k != null && echoT.get(k); if(t) return judge(k, t, null); }
      draw();
    });
  }

  function heardView(){
    const k = S.chart;
    /* والعربيّةُ لا لوحةَ فيها، ولا `wmOf` في ألفاظها — فتخرج قبل العنوان */
    if(k == null || S.mode !== 'echo' || !echoT.has(k) || !ctx.en || el.querySelector('.al-pls')?.dir !== 'ltr') return '';
    const head = `<b>${T.wmOf(...kj(k))}</b>`;
    const off = wordsOff(k);
    if(off) return `<section class="al-wm" lang="en" dir="ltr"><p class="al-wm-h">${head}</p><p class="al-pc-n">${off}</p></section>`;
    if(!matchable(k)) return '';
    const m = said.get(k);
    if(m?.miss) return `<section class="al-wm" lang="en" dir="ltr"><p class="al-wm-h">${head}</p><p class="al-pc-n">${T.wmMissed}</p></section>`;
    if(m?.busy) return `<section class="al-wm" lang="en" dir="ltr"><p class="al-wm-h">${head}<span class="al-wm-n">${T.wmBusy}</span></p></section>`;
    if(m?.quiet) return `<section class="al-wm" lang="en" dir="ltr"><p class="al-wm-h">${head}</p><p class="al-pc-n">${T.pQuiet}</p></section>`;
    /* 🆕 b276 · حكمُ النموذج: كلُّ كلمةٍ بلونها، ومعها علامةٌ لا تقوم على اللون وحده (CSS) */
    if(m?.v){
      const n = m.v.filter(x => x.st !== 'skip').length, okN = m.v.filter(x => x.st === 'ok').length;
      const w = m.v.map(x => `<span class="al-wm-w w-${x.st}">${esc(x.s ?? x.w)}</span>`).join(' ');
      const key = ['ok', 'sound', 'word'].map((c, i) => `<span class="al-wm-k w-${c}">${T.pKey[i]}</span>`).join('');
      return `<section class="al-wm" lang="en" dir="ltr"><p class="al-wm-h">${head}<span class="al-wm-n">${T.pCount(okN, n)}</span></p>
        <p class="al-wm-l">${w}</p><p class="al-wm-key">${key}</p>
        <p class="al-pc-n">${n < m.v.length ? T.pSkip + ' ' : ''}${T.wmTrust}</p></section>`;
    }
    /* وعرضُ النموذج: أوّلُ ما يُعرض لمن لم ينزّله — وحده إن لم يكتب المتصفّحُ شيئاً، وتحت كلماته إن كتب */
    const pAct = () => E.pdl != null && E.pdl !== 'fail' ? `<span class="al-wm-dl" aria-live="polite">${T.wmDl(E.pdl)}</span>`
      : btn('pdl', T.wmGet, ' primary');
    const pOn = E.pron === 'offer' || (E.pdl != null && E.pdl !== 'fail');
    const pFail = E.pdl === 'fail' ? `<p class="al-pr-err">${T.pFail}</p>` : '';
    if(!m?.r && pOn) return `<section class="al-wm" lang="en" dir="ltr"><p class="al-wm-h">${head}</p><p class="al-wm-o">${T.pOffer(PE.MB)}</p>
        <div class="al-pr-st">${pAct()}</div></section>`;
    if(!m?.r){
      if(pFail && E.eng !== 'whisper-offer' && E.dl == null) return `<section class="al-wm" lang="en" dir="ltr"><p class="al-wm-h">${head}</p>${pFail}</section>`;
      if(E.eng !== 'whisper-offer' && E.dl !== 'fail' && E.dl == null) return '';
      const act = E.dl === 'fail' ? `<span class="al-pr-err">${T.wmFail}</span>${btn('dl', T.wmGet)}`
        : E.dl != null ? `<span class="al-wm-dl" aria-live="polite">${T.wmDl(E.dl)}</span>`
        : btn('dl', T.wmGet, ' primary');
      return `<section class="al-wm" lang="en" dir="ltr"><p class="al-wm-h">${head}</p>${pFail}<p class="al-wm-o">${T.wmOffer(SE.MODEL_MB)}</p>
        <div class="al-pr-st">${act}</div></section>`;
    }
    const r = m.r;
    const w = r.words.map(x => x.st === 'sub'
        ? `<span class="al-wm-w w-sub"><span>${esc(x.w)}</span><small>${esc(x.heard)}</small></span>`
        : `<span class="al-wm-w w-${x.st}">${esc(x.w)}</span>`).join(' ');
    const key = ['ok', 'sub', 'del'].map((c, i) => `<span class="al-wm-k w-${c}">${T.wmKey[i]}</span>`).join('');
    return `<section class="al-wm" lang="en" dir="ltr"><p class="al-wm-h">${head}<span class="al-wm-n">${T.wmCount(r.heardN, r.n)}</span></p>
      <p class="al-wm-l">${w}</p><p class="al-wm-key">${key}</p>
      <p class="al-pc-n">${T.wmBy[m.eng] || ''} ${T.wmTrust}</p>${pOn ? `<p class="al-wm-o">${T.pMore(PE.MB)}</p>
      <div class="al-pr-st">${pAct()}</div>` : ''}</section>`;
  }

  /* الأصلُ يُقرأ مرّةً لكلّ مشغّل — ويقتضي أن يأذن المخزنُ للموقع بالقراءة (CORS · ق٢). وتعذُّرُه يُقال، وخطُّ الطالب يبقى.
     🔴 **وبسؤالٍ يتخطّى الذاكرة المؤقّتة** (`?cors=…`): Cloudflare يحفظ ردَّ الرابط المجرّد ولا يفرّق بالأصل (`Vary: Origin`
        لا يُعمل به) — ويملؤها المشغّلُ نفسُه وهو لا يرسل أصلاً، فيعود الردُّ المحفوظ بلا الترويسة لكلّ صفحة (قِيس بعد حفظ القاعدة:
        `HIT` بلا `Access-Control-Allow-Origin`، والرابطُ بسؤالٍ فريدٍ يبلغ R2 فيردّ بأصل السائل). ومسحُ الذاكرة لا يدوم: يملؤها
        التشغيلُ التالي كما ملأها. والثمنُ تنزيلٌ ثانٍ للملفّ في كلّ تدرّب، وR2 لا يتقاضى على التنزيل */
  function original(){
    if(!orig) orig = (async () => {
      try {
        const src = au.currentSrc || au.src;
        const url = /^https?:/.test(src) ? src + (src.includes('?') ? '&' : '?') + 'cors=' + Date.now().toString(36) : src;
        const r = await fetch(url, { mode: 'cors', credentials: 'omit' });
        if(!r.ok) throw new Error('HTTP ' + r.status);
        const ab = await r.arrayBuffer();
        /* 🆕 b276 · ونسخةٌ مضغوطةٌ تبقى لنموذج النطق (`original16`) — والفكُّ يُفرغ ما يُعطى له في بعض المتصفّحات */
        if(ctx.en) raw = ab.slice(0);
        return await pcm(ab);
      } catch(e){ console.warn('[pitch] تعذّرت قراءة الأصل:', e); return null; }
    })();
    return orig;
  }
  /* 🆕 b276 · الأصلُ بستّة عشر ألفاً لنموذج النطق — يُفكّ مرّةً حين يُحتاج، لا مع كلّ تدرّب */
  function original16(){
    if(!o16) o16 = (async () => {
      await original();
      if(!raw) return null;
      try { return await pcm(raw.slice(0), 16000); } catch(e){ console.warn('[pron] الأصل:', e); return null; }
    })();
    return o16;
  }

  /* منحنيا السطر k: صوتُ الطالب من تسجيله، والأصلُ من حدَّي السطر في الملفّ — ويُرسمان إن بقي السطرُ هو المعروض */
  async function analyze(k){
    const t = echoT.get(k), sp = unit(k);
    if(!t || !sp) return;
    S.chart = k;
    try {
      const mine = await pcm(await t.blob.arrayBuffer());
      const meC = PI.contour(mine.data, mine.rate);
      const o = await original();
      let ogC = null;
      if(o){
        const a = Math.max(0, Math.floor(sp.start / 1000 * o.rate));
        const b = Math.min(o.data.length, Math.ceil((sp.end ?? durMs()) / 1000 * o.rate));
        if(b > a) ogC = PI.contour(o.data.subarray(a, b), o.rate);
      }
      if(echoT.get(k) !== t) return;                         // سُجّل السطرُ ثانيةً أثناء الحساب
      pitch.set(k, { me: meC, og: ogC });
      if(S.chart === k){ S.fresh = k; draw(); }
    } catch(e){ console.warn('[pitch]', e); }
  }

  /* السطور: زرُّ التسجيل لكلّ سطرٍ موقَّتٍ سطراً سطراً، و«صوتك» لما سُجّل منها · وسطورُ الدور المختار مُعلَّمة */
  const micB = (k, j) => `<button type="button" class="al-plb al-mic" data-p="echo" aria-label="${T.lineMic(k, j)}">${ICO_MIC}</button>`;
  const mineB = (k, j) => `<button type="button" class="aud-b al-mine" data-p="mine" aria-label="${T.lineMine(k, j)}">${T.yours}</button>`;
  /* 🆕 b274 · صفُّ الجزء تحت سطره: ▶ الأصل · الميكروفون · «الجزء ٢» · نصُّه (يُطوى مع نصّ السطور) · «صوتك» */
  const partRow = (k, j, p) => `<li class="al-ppi" data-k="${k}" data-u="${uKey(k, j)}"><button type="button" class="al-plb"
      data-p="seg" aria-label="${T.partOrig(k, j)}">▶</button>${micB(k, j)}<span class="al-ppn">${T.part(j)}</span>${
      p.text ? `<span class="al-t" dir="auto">${esc(p.text)}</span>` : ''}${echoT.has(uKey(k, j)) ? mineB(k, j) : ''}</li>`;
  function decorate(){
    const on = host.isConnected && !host.hidden;
    el.querySelectorAll('.al-ppi').forEach(r => r.remove());
    el.querySelectorAll('.al-pli').forEach(r => {
      const k = +r.dataset.k, l = lines()[k];
      r.querySelector('.al-mic')?.remove();
      r.querySelector('.al-mine')?.remove();
      r.classList.toggle('mine', on && S.mode === 'role' && S.role != null && l?.speaker === S.role);
      r.classList.remove('parted');
      if(!on || S.mode !== 'echo' || l?.start == null) return;
      /* السطرُ الطويل: أجزاؤه تحته ولا ميكروفونَ له — وقبل حسابها لا شيء، فلا يُسجَّل كلُّه ثمّ تظهر الأجزاء */
      if(isLong(k)){
        const ps = parts.get(k);
        if(!ps) return;
        r.classList.add('parted');
        r.insertAdjacentHTML('afterend', ps.map((p, j) => partRow(k, j, p)).join(''));
        return;
      }
      r.querySelector('.al-plb')?.insertAdjacentHTML('afterend', micB(k, null));
      if(echoT.has(uKey(k))) r.insertAdjacentHTML('beforeend', mineB(k, null));
    });
  }

  const set = (phase, msg = '') => { S.phase = phase; S.msg = msg; draw(); };
  /* السطرُ الجاري في التدرّب — والمشغّلُ لا يرسمه ما دام التدرّبُ قائماً (`data-busy`) */
  /* 🆕 b274 · والجزءُ الجاري يُعلَّم صفُّه وحده (`u` '3.1') */
  function mark(u){
    const [k, j] = kj(u);
    el.querySelectorAll('.al-pli').forEach(r => r.classList.toggle('on', j == null && +r.dataset.k === k));
    el.querySelectorAll('.al-ppi').forEach(r => r.classList.toggle('on', j != null && r.dataset.u === String(u)));
    if(k >= 0) try { el.querySelector(j == null ? `.al-pli[data-k="${k}"]` : `.al-ppi[data-u="${u}"]`)?.scrollIntoView({ block: 'nearest' }); } catch(e){}
  }
  const say = k => { const m = host.querySelector('.al-pr-msg'); if(m) m.innerHTML = T.their(lines()[k]?.speaker); };
  function live(ms){
    S.phase = 'turn'; draw();
    const i = host.querySelector('.al-pr-bar i');
    if(i){ i.style.transition = 'none'; i.style.width = '0'; void i.offsetWidth; i.style.transition = `width ${ms}ms linear`; i.style.width = '100%'; }
    host.querySelector('[data-p="next"]')?.focus({ preventScroll: true });
  }

  /* ═══════════ الجلسة ═══════════ */
  function begin(){
    abort();
    const ac = new AbortController();
    run = ac; S.err = ''; S.msg = '';
    ctx.halt?.();
    /* والمقطعُ يُسمع والطالبُ يبدأ تدرّباً ⇒ يقف أوّلاً: دورٌ في أوّل الحوار لا يُسجَّل والأصلُ يجري تحته */
    if(!au.paused) au.pause();
    el.setAttribute('data-busy', '');
    return { sig: ac.signal, primed: prime() };
  }
  const settle = () => { run = null; stopTurn = null; el.removeAttribute('data-busy'); mark(-1); };
  function finish(msg = ''){ settle(); if(S.phase !== 'done') S.phase = 'idle'; S.msg = msg; draw(); }
  function abort(msg){
    if(!run) return;
    const r = run;
    settle(); r.abort();
    S.phase = 'idle'; S.msg = msg || ''; draw();
  }
  function fail(e){
    if(e === ABORT) return;                    // أوقفه `abort` وقد رسم
    settle();
    S.phase = 'idle'; S.err = e?.mic ? MSG[e.mic] : T.fail;
    if(!e?.mic) console.warn('[practice]', e);
    draw();
  }

  /* iOS: يُفتح العنصران بنقرة الطالب نفسِها — وتنتظرهما الجلسةُ قبل أوّل خطوة، فلا يُوقف الفتحُ ما بعده */
  function prime(){
    const ps = [];
    if(!meOpen){
      meOpen = true; hush = hush || silence();
      me.src = hush;
      ps.push(me.play().then(() => me.pause(), () => {}));
    }
    if(!au.played?.length && au.paused){
      const m = au.muted;
      au.muted = true;
      ps.push(au.play().then(() => { au.pause(); au.muted = m; }, () => { au.muted = m; }));
    }
    return Promise.all(ps);
  }

  async function ready(sig){
    if(au.readyState < 1 || !Number.isFinite(au.duration)) await new Promise((res, rej) => {
      const t = setTimeout(() => rej(new Error('metadata')), 8000);
      au.addEventListener('loadedmetadata', () => { clearTimeout(t); res(); }, { once: true });
    });
    if(sig.aborted) throw ABORT;
    if(!Number.isFinite(au.duration)) throw new Error('duration');
  }

  /* مقطعٌ من الأصل [start, end) — ويقف قبيل آخر الملفّ. وإيقافُ الطالب للمشغّل يوقف التدرّبَ كلَّه */
  function playSeg(start, end, sig, onLine){
    return new Promise((res, rej) => {
      if(sig.aborted) return rej(ABORT);
      const d = durMs(), stopAt = Math.min(end ?? d, d - 60);
      let raf = 0, to = 0, near = 0, done = false, cur = -2;
      const fin = ok => {
        if(done) return;
        done = true;
        cancelAnimationFrame(raf); clearTimeout(to); clearTimeout(near);
        au.removeEventListener('timeupdate', check); au.removeEventListener('pause', onPause);
        sig.removeEventListener('abort', onAbort);
        if(!au.paused) au.pause();
        ok ? res() : rej(ABORT);
      };
      /* 🔴 والوقوفُ بمؤقّتٍ عند الحدّ لا بإطار الرسم وحده: صفحةٌ بلا إطاراتٍ (مخفيّة، أو Edge بلا واجهة) لا يبلغها إلا
         `timeupdate` كلَّ ربع ثانية — فسُمع أوّلُ دور الطالب بصوت الأصل (قِيس: ٦٦١١ مكانَ ٦٤٢٠). فإذا اقترب الحدُّ
         ضُبط مؤقّتٌ على موعده بسرعة التشغيل، ويُعاد الفحصُ عنده */
      const check = () => {
        const ms = au.currentTime * 1000;
        if(ms >= stopAt - 30) return fin(true);
        const k = L.lineAt(lines(), ms);
        if(k !== cur){ cur = k; onLine?.(k); }
        const left = stopAt - 30 - ms;
        if(left < 400 && !near) near = setTimeout(() => { near = 0; if(!done) check(); }, Math.max(0, left / (au.playbackRate || 1)));
      };
      const loop = () => { if(done) return; check(); raf = requestAnimationFrame(loop); };
      const onAbort = () => fin(false);
      const onPause = () => { if(!done) abort(T.stopped); };
      sig.addEventListener('abort', onAbort);
      au.currentTime = start / 1000;
      au.play().then(() => {
        if(done) return;
        au.addEventListener('timeupdate', check);
        au.addEventListener('pause', onPause);
        raf = requestAnimationFrame(loop);
        /* واللوحةُ المخفيّة بلا إطاراتِ رسم: `timeupdate` يكفي، وهذا حارسٌ أخير */
        to = setTimeout(() => fin(true), Math.max(0, stopAt - start) / (au.playbackRate || 1) + 2000);
      }, () => fin(false));
    });
  }

  /* تسجيلُ الطالب — وتعذُّرُ تشغيله لا يوقف الحوار */
  function playTake(url, sig){
    return new Promise((res, rej) => {
      if(sig.aborted) return rej(ABORT);
      let done = false;
      const fin = ok => {
        if(done) return;
        done = true;
        me.onended = me.onerror = null;
        sig.removeEventListener('abort', onAbort);
        try { me.pause(); } catch(e){}
        ok ? res() : rej(ABORT);
      };
      const onAbort = () => fin(false);
      sig.addEventListener('abort', onAbort);
      me.onended = () => fin(true);
      me.onerror = () => fin(true);
      me.src = url;
      me.play().catch(() => fin(true));
    });
  }

  /* دورٌ واحد: الميكروفونُ يُطلب الآن ويُغلق عند نهايته ⇒ { blob, ms } أو null بلا صوت.
     🆕 b273 · `hook` { start(), end(aborted) } — سماعُ محرّك المتصفّح يبدأ مع التسجيل ويقف معه، فلا يسمع خارج الدور */
  async function record(maxMs, sig, hook = null){
    if(sig.aborted) throw ABORT;
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    } catch(e){ throw { mic: micError(e) }; }
    const release = () => stream.getTracks().forEach(tr => { try { tr.stop(); } catch(e){} });
    if(sig.aborted || !el.isConnected){ release(); throw ABORT; }
    const want = pickMime(m => MediaRecorder.isTypeSupported(m));
    let rec;
    try { rec = new MediaRecorder(stream, { mimeType: want, audioBitsPerSecond: BITRATE }); }
    catch(e){ try { rec = new MediaRecorder(stream); } catch(e2){ release(); throw { mic: 'micfail' }; } }
    const chunks = [];
    rec.ondataavailable = e => { if(e.data?.size) chunks.push(e.data); };
    return new Promise((res, rej) => {
      let t0 = 0, cut = 0, aborted = false, closed = false;
      const guard = setInterval(() => { if(!el.isConnected) onAbort(); }, 250);   // أُغلق المشغّلُ والدورُ قائم
      const end = () => {
        clearTimeout(cut);
        if(rec.state !== 'inactive') try { rec.stop(); return; } catch(e){}
        close();
      };
      const onAbort = () => { aborted = true; end(); };
      const close = () => {
        if(closed) return;
        closed = true;
        clearInterval(guard); clearTimeout(cut);
        release();
        sig.removeEventListener('abort', onAbort);
        stopTurn = null;
        try { hook?.end(aborted); } catch(e){}
        if(aborted) return rej(ABORT);
        const type = baseMime(rec.mimeType || want) || 'audio/webm';
        res(chunks.length ? { blob: new Blob(chunks, { type }), ms: Math.round(performance.now() - t0) } : null);
      };
      rec.onstop = close;
      rec.onerror = () => close();
      rec.onstart = () => { t0 = performance.now(); cut = setTimeout(end, maxMs); live(maxMs); try { hook?.start(); } catch(e){} };
      sig.addEventListener('abort', onAbort);
      stopTurn = end;
      try { rec.start(); }
      catch(e){ clearInterval(guard); release(); sig.removeEventListener('abort', onAbort); stopTurn = null; rej({ mic: 'micfail' }); }
    });
  }

  const keep = (map, k, take) => {
    if(map.has(k)) URL.revokeObjectURL(map.get(k).url);
    map.set(k, { url: URL.createObjectURL(take.blob), ms: take.ms, blob: take.blob });
    if(map === echoT){ pitch.delete(k); said.delete(k); aligned.delete(k); }
  };
  const clear = map => { map.forEach(t => URL.revokeObjectURL(t.url)); map.clear(); };

  /* ① سطراً سطراً: صوتُ الطالب ⇐ صوتُه ثمّ الأصلُ للمقارنة.
     🆕 b229 · **والتسجيلُ يبدأ بالضغطة** — طلبُ المالك (٧ نوفمبر): «عند الضغط على ايقونة الميكروفون ان يبدأ التسجيل مباشرة،
     والزر الاخر مخصص لتشغيل الصوت الاصلي فما الداعي لاعادته قبل التسجيل». فلكلّ زرٍّ فعلُه: ▶ يُسمع الأصل متى شاء الطالب،
     والميكروفونُ يسجّل. وكان الأصلُ يُعاد قبل التسجيل (بحرف الخطّة: «يسمع الأصل، ثمّ يسجّل»)، فيُعاد سطرٌ طويلٌ سمعه للتوّ */
  /* 🆕 b274 · `u` وحدةٌ: السطرُ كلُّه ('3') أو جزؤه ('3.1') */
  async function echo(u){
    const k = u;
    const { sig, primed } = begin();
    try {
      await primed; await ready(sig);
      const sp = unit(u);
      if(!sp) return finish();
      mark(k);
      set('wait');
      /* 🆕 b273 · ومحرّكُ المتصفّح يسمع مع التسجيل — على الجهاز أو على خادمه (`speech_engine.js`) */
      const live_ = matchable(k) && !modelOn() && (E.eng === 'local' || E.eng === 'cloud');   // 🆕 b276 · والنموذجُ يُغني عنه
      let ear = null;
      const take = await record(P.turnMs((sp.end ?? durMs()) - sp.start, au.playbackRate), sig, live_ ? {
        start: () => { ear = SE.listen(SE.LANG, E.eng === 'local'); },
        end: ab => ab ? ear?.abort() : ear?.stop() } : null);
      if(!take) return finish(T.silent);
      keep(echoT, k, take);
      const t = echoT.get(k), heardP = ear?.done || null;
      set('back', T.yours);
      await playTake(echoT.get(k).url, sig);
      set('back', T.orig);
      await playSeg(sp.start, sp.end, sig);
      finish();
      analyze(k);                                            // 🆕 b223 · ثمّ خطّا التنغيم بعد المقارنة: يسمع ثمّ يرى
      if(matchable(k)) judge(k, t, heardP);                  // 🆕 b273 · وكلماتُ السطر
    } catch(e){ fail(e); }
  }

  /* 🆕 b274 · ▶ الجزء: الأصلُ من حدَّي الجزء وحده — جلسةٌ قصيرةٌ كالتدرّب، فإيقافُ المشغّل يوقفه */
  async function hear(u){
    const x = unit(u);
    if(!x) return;
    const { sig, primed } = begin();
    try { await primed; await ready(sig); mark(u); set('back', T.orig); await playSeg(x.start, x.end, sig); finish(); }
    catch(e){ fail(e); }
  }

  /* صوتُ الطالب في سطرٍ سجّله — وحده، وخطُّه يعود معه */
  async function solo(k){
    const t = echoT.get(k);
    if(!t) return;
    S.chart = k;
    if(!pitch.has(k)) analyze(k);
    const { sig, primed } = begin();
    try { await primed; mark(k); set('back', T.yours); await playTake(t.url, sig); finish(); }
    catch(e){ fail(e); }
  }

  /* ② تبادلُ الأدوار: أدوارُ الآخرين من الأصل، ودورُه بصوته */
  async function rolePlay(){
    const { sig, primed } = begin();
    clear(roleT);
    try {
      await primed; await ready(sig);
      for(const st of P.rolePlan(lines(), S.role, durMs())){
        if(st.who === 'them'){
          set('play', T.their(lines()[st.ks[0]]?.speaker));
          await playSeg(st.start, st.end, sig, k => { mark(k); say(k); });
          continue;
        }
        mark(st.k);
        set('wait');
        const take = await record(P.turnMs(st.ms ?? 3000, au.playbackRate), sig);
        if(take) keep(roleT, st.k, take);
      }
      S.phase = 'done';
      finish();
    } catch(e){ fail(e); }
  }

  /* ③ الحوارُ بصوته: سطورُه التي سجّلها مكانَ الأصل */
  async function mix(){
    const { sig, primed } = begin();
    try {
      await primed; await ready(sig);
      set('mix', T.mixing);
      for(const st of P.mixPlan(lines(), S.role, k => roleT.has(k), durMs())){
        if(st.who === 'them'){ await playSeg(st.start, st.end, sig, k => mark(k)); continue; }
        mark(st.k);
        await playTake(roleT.get(st.k).url, sig);
      }
      S.phase = 'done';
      finish();
    } catch(e){ fail(e); }
  }

  /* ═══════════ النقر ═══════════ */
  function onClick(e){
    const b = e.target.closest('button[data-p]');
    if(!b || !el.contains(b) || b.disabled) return;
    const p = b.dataset.p, row = b.closest('.al-ppi, .al-pli');
    const u = row ? (row.dataset.u ?? row.dataset.k) : null;     // 🆕 b274 · وحدةُ الصفّ: سطرٌ أو جزء
    if(p === 'mode'){
      if(S.mode === b.dataset.m) return;
      abort();
      S.mode = b.dataset.m; S.phase = 'idle'; S.msg = S.err = '';
      return draw();
    }
    if(p === 'role'){ S.role = P.roles(lines())[+b.dataset.r] ?? null; S.err = ''; return draw(); }
    if(p === 'go') return S.role != null && rolePlay();
    if(p === 'other'){ S.role = null; S.phase = 'idle'; clear(roleT); return draw(); }
    if(p === 'mix') return mix();
    if(p === 'next') return stopTurn?.();
    if(p === 'stop') return abort(T.stopped);
    if(p === 'echo' && row) return echo(u);
    if(p === 'mine' && row) return solo(u);
    if(p === 'seg' && row) return hear(u);
    if(p === 'dl') return download();                        // 🆕 b273 · موافقةُ الطالب على تنزيل Whisper
    if(p === 'pdl') return pdownload();                      // 🆕 b276 · موافقةُ الطالب على تنزيل نموذج النطق
  }
  el.addEventListener('click', onClick);
  /* 🆕 b277 · حالُ طيّ الرسم — و`toggle` لا يصعد، فيُلتقط في طريقه نزولاً */
  host.addEventListener('toggle', e => { if(e.target.matches?.('details.al-pc')) S.pcOpen = e.target.open; }, true);

  /* مشغّلٌ أُغلق ⇒ لا جلسةَ ولا ميكروفون، وتُترك التسجيلات */
  const dog = setInterval(() => { if(!el.isConnected) destroy(); }, 1000);
  function destroy(){
    clearInterval(dog);
    if(run){ const r = run; run = null; r.abort(); }
    stopTurn = null;
    clear(echoT); clear(roleT); pitch.clear(); said.clear(); parts.clear(); aligned.clear(); ogW.clear(); orig = null; raw = null; o16 = null;
    el.removeEventListener('click', onClick);
    try { me.pause(); me.removeAttribute('src'); me.load(); } catch(e){}
    if(hush){ URL.revokeObjectURL(hush); hush = null; }
  }

  return {
    show(){ host.hidden = false; draw(); engine(); plan(); },
    hide(){ abort(); host.hidden = true; decorate(); },
    redraw(){ draw(); if(!host.hidden) plan(); }
  };
}
