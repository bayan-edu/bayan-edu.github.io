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
import * as PE from './pron_engine.js';
import * as PV from './pitch_view.js';
import * as MV from './melody_view.js';
import * as SU from './sentence_units.js';     // 🆕 b278 · الجملُ بالمعنى لا بالصمت وحده
import * as SX from './stress.js';             // 🆕 b278 · النبر

const T_AR_ENDS = Object.freeze({ rise: 'صاعداً ↗︎', fall: 'هابطاً ↘︎', level: 'مستوياً ←︎' });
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
  /* 🆕 b223 · خطُّ التنغيم (مختبر الصوتيّات ٦) */
  pitchNoOrig: 'تعذّرت قراءة الأصل، فيظهر خط صوتك وحده.',
  pitchShort: 'لا يكفي الصوت المسجّل لرسم الخط.',
  /* 🆕 b230 · نافذةُ السطر الطويل */
  pitchTail: 'والسطر طويل، فيُرسم آخره، وفيه تظهر نبرة الجملة.',
  last: s => `آخر ${N(s, 'ثانية', 'ثانيتين', 'ثوان', 'ثانية')}`,
  /* 🆕 b273 · نهايةُ السطر بكلمة (`PI.ending`) — جوابُ سؤال المالك عن الخطّين: «ماذا يعني هذا للطالب؟».
     و«صوتك» اسمٌ بالكاف فلا `G()` (bayan-language-identity §٤ ①) */
  ends: T_AR_ENDS,
  endsBoth: e => `كلا الصوتين ينتهي ${e}.`,
  endsTwo: (o, m) => `ينتهي الأصل ${o}، وينتهي صوتك ${m}.`,
  endsMine: m => `ينتهي صوتك ${m}.`,
  /* 🆕 b278 · **بطاقةُ الجملة** بطلب المالك (١١ ديسمبر): «appears on a card · no need for "your voice" in front of each sentence».
     فالجملةُ وحدها في بطاقة، وتحتها ثلاثةُ أزرار مصادر (bayan-language-identity §٦) والتنقّلُ بين الجمل */
  listen: 'استماع',
  rec: 'تسجيل',
  prevU: 'السابقة',
  nextU: 'التالية',
  cardOf: (n, m) => `${AR(n)} / ${AR(m)}`,
  cardAria: (n, m) => `الجملة ${AR(n)} من ${AR(m)}`,
  hidden: 'نص الجملة لم يظهر بعد.',
  pitchHead: 'التنغيم',
  planning: 'تُقسم الجمل…',
  /* 🆕 b279 · تصميمُ المالك: النصُّ بعد التسجيل، ورقاقةُ التنغيم، وسطرُ «حكمُ آلة». و«أذنك» اسمٌ بالكاف فلا `G()` */
  hiddenRec: 'يظهر نص الجملة بعد تسجيلها، أو باختيار «كشف النص».',
  /* 🆕 b284 · وكانت تُكتب بمفتاحها فيقرأ الطالبُ «ينتهي الصوتان fall» — منذ b279. و«كلا الصوتين ينتهي هابطاً» لا «الصوتان هابطاً» */
  iBoth: e => `كلا الصوتين ينتهي ${T_AR_ENDS[e]}`,
  iTwo: (o, m) => `ينتهي صوتك ${T_AR_ENDS[m]} والأصل ${T_AR_ENDS[o]}`,
  iMine: m => `ينتهي صوتك ${T_AR_ENDS[m]}`,
  aiNote: 'رسم آلي، وأذنك مرجع معه.'
});
/* 🆕 b271 · **وألفاظُ اللوحة في المادّة الإنجليزيّة** (`enSubject` · ui.js) — يمرّرها المشغّلُ صريحاً (`ctx.en`)، والمفاتيحُ مفاتيحُ
   العربيّة نفسُها، والأرقامُ غربيّة. والإنجليزيّةُ بلا جنس: «You record every role» واحدةٌ للجميع، فالتلميحان بلا `G()` */
const T_EN_ENDS = { rise: 'rising ↗︎', fall: 'falling ↘︎', level: 'level →︎' };
const T_EN_IE = { rise: 'Rising ↗︎', fall: 'Falling ↘︎', level: 'Level →︎' };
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
  /* «curve» للخطّ المرسوم و«line» لسطر الحوار — كما فرّقت العربيّةُ بين «الخط» و«السطر»: والملاحظتان تُقرآن معاً تحت «Intonation of line 3» */
  pitchNoOrig: 'The original couldn’t be read, so only the curve of your voice is shown.',
  pitchShort: 'There isn’t enough recorded sound to draw the curve.',
  pitchTail: 'This line is long, so only its end is drawn. The end shows the sentence’s intonation.',
  last: s => `Last ${s} seconds`,
  /* 🆕 b273 · نهايةُ السطر بكلمة: صاعدةٌ أم هابطة (`PI.ending`) — جوابُ سؤال المالك عن الخطّين: «ماذا يعني هذا للطالب؟» */
  ends: T_EN_ENDS,
  endsBoth: e => `Both end ${e}.`,
  endsTwo: (o, m) => `The original ends ${o}. Yours ends ${m}.`,
  endsMine: m => `Yours ends ${m}.`,
  /* 🆕 b278 · بطاقةُ الجملة والنبر */
  listen: 'Listen',
  rec: 'Record',
  prevU: 'Previous',
  nextU: 'Next sentence',
  cardOf: (n, m) => `${n} / ${m}`,
  cardAria: (n, m) => `Sentence ${n} of ${m}`,
  hidden: 'The text of this sentence isn’t shown yet.',
  pitchHead: 'Intonation',
  planning: 'Splitting the sentences…',
  /* 🆕 b279 · تصميمُ المالك (١٢ ديسمبر): النصُّ بعد التسجيل، والنتيجةُ رقاقاتٌ ثلاث، وسطرُ «حكمُ آلة» واحدٌ تحت الرسم */
  hiddenRec: 'Record the sentence to see its text, or choose Show text.',
  iBoth: e => `Both ${T_EN_ENDS[e]}`,
  iTwo: (o, m) => `${T_EN_IE[m]} vs ${T_EN_IE[o]}`,
  iMine: m => T_EN_IE[m],
  aiNote: 'AI pronunciation hints. Trust your ears too.',
  /* 🆕 b284 · **الجملةُ ولحنُها** (`melody_view.js`) — طلبُ المالك (١٢ ديسمبر): «showing the whole recorded segment in box No. 1
     highlighting what is correct and what is wrong alongside the stress spots». تحت الكلمة حالُها بلفظ (`tag`)، وتحت اللحن نصيحةٌ
     واحدة (`hint`): w الكلمةُ وs مقطعُها، وكلاهما مقتبسٌ سلفاً */
  you: 'you',
  tag: { sound: 'one sound', word: 'not clear', del: 'not heard', sub: 'another word', skip: 'not checked' },
  hint: {
    up: w => `Let your voice go up on ${w}, like the original.`,
    down: w => `Let your voice come down on ${w}, like the original.`,
    again: w => `Say ${w} again, slowly.`,
    stress: (w, s) => `Make ${s} the strong part of ${w}.`,
    sound: w => `One sound in ${w} needs another try.`,
    good: () => 'Your voice moves like the original.',
    clear: () => 'Your words are clear.'
  },
  /* 🆕 b273 · مطابقةُ الكلمات (`word_match.js` · `speech_engine.js`) — في المادّة الإنجليزيّة وحدها، فلا نظيرَ عربيّاً لها */
  wmBusy: 'Checking your words…',
  wmBy: { local: 'Written down by your browser, on this device.', cloud: 'Written down by your browser’s online speech service.',
    whisper: 'Written down on this device.' },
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
/* 🆕 b279 · علامةُ «ملاحظة» قبل سطر «حكمُ آلة» — رسمٌ لا محرفٌ يرسمه النظام */
const ICO_INFO = `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"
  aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>`;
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
  const S = { mode: 'echo', role: null, phase: 'idle', msg: '', err: '', chart: null, fresh: null, cur: 0 };   // 🆕 b278 · `cur` رقمُ الجملة في البطاقة   // phase: idle · wait · turn · play · back · mix · done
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
  /* 🆕 b278 · وللنبر: `ogX` صوتُ الأصل في الوحدة بستّة عشر ألفاً وزمنُ إطاره (يُقاس منه البروز)، و`stressed` حكمُ النبر محفوظاً */
  const ogX = new Map(), stressed = new Map();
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
  /* 🆕 b278 · **والجملُ بالمعنى** (`sentence_units.js`) — شكوى المالك (١١ ديسمبر): «The sentences are not divided upon good breaks.
     some sentences break between two segments». كانت الحدودُ من وقفات الصوت ثمّ يُوزَّع النصُّ عليها بالنسبة، فانقطعت جملٌ في
     وسطها. والآن الحدودُ من النصّ (آخرُ الجملة، ثمّ الفاصلة) والزمنُ وحده من الصوت — وفي كلّ سطرٍ له نصّ، لا الطويلِ وحده.
     وبلا نصٍّ مأذونٍ به يبقى التقسيمُ بالوقفات كما كان. وتغيُّرُ التقسيم (كُشف النصّ) يُسقط ما سُجّل: مفاتيحُ الوحدات تتغيّر */
  let planned = false;
  function plan(){
    const d = durMs();
    if(!Number.isFinite(d)){
      if(!planWait){ planWait = true; au.addEventListener('loadedmetadata', () => { planWait = false; if(!host.hidden) plan(); }, { once: true }); }
      return;
    }
    const sig = lines().map(l => `${l.start}:${l.end}:${l.text ? l.text.length : '-'}`).join('|') + '@' + Math.round(d);
    if(sig === planSig) return;
    const first = !planSig;
    planSig = sig;
    (async () => {
      const o = await original();
      if(planSig !== sig) return;
      const np = SU.plan(lines(), k => L.span(lines(), k, d), o);
      if(!first){ clear(echoT); pitch.clear(); said.clear(); aligned.clear(); stressed.clear(); S.chart = null; }
      parts.clear();
      np.forEach((v, k) => parts.set(k, v));
      planned = true;
      if(!host.hidden) draw();
    })();
  }
  /* الوحداتُ بترتيبها: سطرٌ موقَّتٌ واحدٌ أو جملُه */
  function queue(){
    const q = [];
    lines().forEach((l, k) => {
      if(l?.start == null) return;
      const ps = parts.get(k);
      if(ps) ps.forEach((_, j) => q.push(uKey(k, j))); else q.push(uKey(k));
    });
    return q;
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
    if(S.mode === 'echo') body = card();
    else if(!run && S.phase !== 'done') body = `<div class="al-pr-who"><span>${T.pick}</span>${rs.map((r, i) =>
        `<button type="button" class="aud-b" data-p="role" data-r="${i}" aria-pressed="${S.role === r}"><bdi>${esc(r)}</bdi></button>`).join('')}
        <button type="button" class="aud-b primary" data-p="go"${S.role == null ? ' disabled' : ''}>${T.go}</button></div>`;
    /* 🆕 b279 · رأسُ اللوحة بتصميم المالك: النمطان مفتاحٌ واحدٌ من قطعتين، وبجوارهما رقمُ الجملة من عددها */
    const q = S.mode === 'echo' && planned ? queue() : [];
    const pill = q.length ? `<span class="al-cd-n" dir="ltr" role="status" aria-label="${T.cardAria(S.cur + 1, q.length)}">${T.cardOf(S.cur + 1, q.length)}</span>` : '';
    const tabs = rs.length ? `<div class="al-seg" role="group" aria-label="${T.name}">${tab('echo', T.echo, T.echoTip())}${tab('role', T.role, T.roleTip())}</div>` : '';
    host.innerHTML = `${tabs || pill ? `<div class="al-pr-hd">${tabs}${pill}</div>` : ''}
      ${body}${S.mode === 'echo' ? '' : `<div class="al-pr-st" aria-live="polite">${status()}</div>`}`;
    lay();
    decorate();
  }

  /* 🆕 b278 · **بطاقةُ الجملة** — ما في ELSA وأخواتها: جملةٌ واحدةٌ أمام الطالب، ثلاثةُ أزرار (استماع · تسجيل · صوتك)، ونتيجتُها
     تحتها في البطاقة نفسِها (الكلمات · النبر · التنغيم)، ثمّ «التالية». وسقط من كلّ سطرٍ في القائمة ميكروفونُه و«صوتك»: القائمةُ
     تُقرأ، والبطاقةُ يُتدرّب فيها. والنصُّ يُعرض بنبره إن عُرف (المقطعُ المنبورُ بارز) */
  function sentence(text){
    if(!ctx.en || !PE.ready()) return esc(text);
    const re = /[A-Za-z]+(?:['’][A-Za-z]+)*/g;
    let out = '', i = 0, m;
    while((m = re.exec(text))){
      out += esc(text.slice(i, m.index));
      const mk = SX.marks(m[0], SX.digits(PE.stressEntry(m[0])));
      out += mk ? mk.map(x => x.on ? `<b class="al-st">${esc(x.s)}</b>` : esc(x.s)).join(mk.length > 1 ? '<span class="al-sy" aria-hidden="true">·</span>' : '') : esc(m[0]);
      i = m.index + m[0].length;
    }
    return out + esc(text.slice(i));
  }
  /* 🆕 b284 · **والجملةُ بعد التسجيل كاملةٌ بحكمها، ولحنُها تحتها** (`melody_view.js`) — مرّةً واحدةً في البطاقة، مكانَ النصّ الملوّن
     والرقاقات. وقبل الحكم (يُسمع التسجيلُ ثمّ الأصل، ثمّ تُفحص الكلمات) تظهر بلا ألوان في مكانها، فلا تقفز البطاقةُ حين يأتي.
     ⇒ بياناتُ الرسم، أو null حيث لا تُفحص الكلمات (العربيّة · نصٌّ لم يأذن به المعلّم · متصفّحٌ بلا محرّك) */
  function melody(u){
    if(u == null || S.mode !== 'echo' || !echoT.has(u) || !matchable(u)) return null;
    const m = said.get(u), text = unit(u).text, p = pitch.get(u), al = aligned.get(u);
    if(m?.v) return MV.build({ text, heard: m.v, entry: al ? PE.entry : PE.stressEntry, stress: stressOf(u),
      me: p?.me ? { ws: m.v, fs: m.fs, c: p.me } : null,
      og: al && p?.og ? { ws: al.og, fs: ogX.get(`${u}|${text}`)?.fs, c: p.og } : null });
    return MV.build({ text, entry: PE.ready() ? PE.stressEntry : null, heard: m?.r ? heardWords(m.r.words) : null });
  }
  /* مطابقةُ الكلمات تحكم على القطعة («well-known» واحدة)، والرسمُ كلمةً كلمة ⇒ لكلّ كلمةٍ حكمُ قطعتها */
  const heardWords = ws => ws.flatMap(x => MV.pieces(x.w).filter(p => p.n >= 0).map(() => ({ st: x.st, heard: x.heard })));
  /* 🆕 b279 · **ولا يُعرض النصُّ قبل التسجيل** — حكمُ المالك (١٢ ديسمبر): «Don't show the text before recording unless the learner
     selects to show the text». فيُسمع الطالبُ الجملةَ ويحاكيها بأذنه، ثمّ يرى نصَّها ملوّناً بما قال. ومكانُ النصّ قبل ذلك أشرطةٌ
     بطوله، وتحتها متى يظهر. و«كشف النص» في رأس الحوار يكشفه هنا أيضاً (`ctx.shown`). والمعلّمُ إن لم يأذن بالنصّ فلا نصَّ أصلاً */
  function bars(text){
    const n = Math.max(1, Math.ceil((text?.length || 30) / 34));
    return `<span class="al-cd-sk" aria-hidden="true">${Array.from({ length: Math.min(n, 3) }, (_, i) =>
      `<i style="width:${i === n - 1 && n > 1 ? 55 : i ? 88 : n > 1 ? 96 : 70}%"></i>`).join('')}</span>`;
  }
  function card(){
    if(!planned) return `<div class="al-cd"><p class="al-pr-msg">${T.planning}</p></div>`;
    const q = queue();
    if(!q.length) return '';
    S.cur = Math.max(0, Math.min(S.cur, q.length - 1));
    const u = q[S.cur], x = unit(u), l = lines()[x.k], busy = !!run;
    const rtl = el.querySelector('.al-pls')?.dir === 'rtl';
    const lang = ctx.en ? ' lang="en"' : '';
    const open = ctx.text() && x.text, see = open && (ctx.shown?.() || echoT.has(u));
    const mel = S.chart === u && see ? melody(u) : null;         // 🆕 b284 · الجملةُ بحكمها تحت الأزرار ⇒ لا نصَّ فوقها
    const txt = mel ? '' : see ? `<p class="al-cd-t" dir="auto"${lang}>${sentence(x.text)}</p>`
      : `<div class="al-cd-t hid">${bars(x.text)}<p class="al-cd-hn">${open ? T.hiddenRec : T.hidden}</p></div>`;
    const dis = c => c ? ' disabled' : '';
    const arrow = (back) => `<span aria-hidden="true">${(back !== rtl) ? '←' : '→'}</span>`;
    const nav = `<div class="al-cd-nav"><button type="button" class="aud-b" data-p="prevU"${dis(busy || S.cur === 0)}>${arrow(true)} ${T.prevU}</button><button
      type="button" class="aud-b primary" data-p="nextU"${dis(busy || S.cur === q.length - 1)}>${T.nextU} ${arrow(false)}</button></div>`;
    const res = S.chart === u ? results(u, mel) : '';
    return `<section class="al-cd" data-u="${u}" aria-label="${T.cardAria(S.cur + 1, q.length)}">
      ${l?.speaker ? `<p class="al-cd-h"><b class="al-who" dir="auto">${esc(l.speaker)}</b></p>` : ''}
      ${txt}
      <div class="al-cd-b"${rtl ? ' dir="rtl"' : ''}>
        <button type="button" class="aud-b" data-p="seg"${dis(busy)}><span aria-hidden="true">▶</span> ${T.listen}</button>
        <button type="button" class="aud-b primary al-cd-rec" data-p="echo"${dis(busy)}>${ICO_MIC} ${T.rec}</button>
        <button type="button" class="aud-b" data-p="mine"${dis(busy || !echoT.has(u))}><span aria-hidden="true">▶</span> ${T.yours}</button>
      </div>
      <div class="al-pr-st" aria-live="polite">${status()}</div>
      ${res}${nav}</section>`;
  }

  /* 🆕 b284 · **النتيجة**: الجملةُ ولحنُها (`melody`)، وتحتها ما يُقال عن الكلمات من انتظارٍ أو تعذُّرٍ أو عرض تنزيل، ثمّ سطرٌ واحدٌ أنّ
     هذا حكمُ آلة. وحيث لا زمنَ لكلّ كلمة — العربيّة، ومحرّكُ المتصفّح — يبقى منحنى b279 ورقاقتُه بنهاية الصوتين (بلا حكم: صاعدٌ وهابطٌ
     وصفٌ لا صوابٌ وخطأ). وأثناء فحص الكلمات لا يُرسم المنحنى: يأتي اللحنُ بعد لحظةٍ مكانَه فلا يومض أحدُهما قبل الآخر */
  const chip = (head, val, title = '') => `<span class="al-chip"${title ? ` title="${esc(title)}"` : ''}><b>${head}</b><span>${val}</span></span>`;
  function results(u, mel){
    const m = said.get(u), note = wordsNote(u), line = mel && (mel.has.me || mel.has.og);
    const c = line || (m?.busy && modelOn()) ? null : curveOf(u);
    let ic = '';
    if(c?.ends.me){
      const { og: eo, me: em } = c.ends;
      ic = chip(T.pitchHead, eo ? (eo === em ? T.iBoth(em) : T.iTwo(eo, em)) : T.iMine(em),
        eo ? (eo === em ? T.endsBoth(T.ends[em]) : T.endsTwo(T.ends[eo], T.ends[em])) : T.endsMine(T.ends[em]));
    }
    const lone = line && !mel.has.og ? T.pitchNoOrig : '';
    const judged = c || m?.v || m?.r;
    return `${mel ? `<div class="mv" data-u="${u}" lang="en" dir="ltr"></div>` : ''}${
      lone ? `<div class="al-nt" lang="en" dir="ltr"><p class="al-pc-n">${lone}</p></div>` : ''}${note}${
      ic ? `<div class="al-ch"${ctx.en ? ' lang="en" dir="ltr"' : ''}>${ic}</div>` : ''}${chart(u, c)}${
      judged ? `<p class="al-ai">${ICO_INFO}<span>${T.aiNote}</span></p>` : ''}`;
  }
  /* الرسمُ بعد أن تدخل البطاقةُ الصفحة: الأسطرُ من عرض الكلمات المقيس. ويُعاد حين يتبدّل عرضُ اللوحة أو يصل الخطّ. والحركةُ في أوّل
     رسمٍ بعد التسجيل وحده */
  let laidW = 0;
  function lay(){
    laidW = host.clientWidth;
    const box = host.querySelector('.mv');
    if(!box) return;
    const u = box.dataset.u, mel = melody(u);
    if(!mel) return;
    const line = mel.has.me || mel.has.og;
    if(MV.mount(box, mel, { orig: T.orig, yours: T.yours, you: T.you, tag: T.tag, hint: T.hint }, { anim: line && S.fresh === u }) && line) S.fresh = null;
  }
  const ro = window.ResizeObserver ? new ResizeObserver(() => { if(!host.hidden && Math.abs(host.clientWidth - laidW) > 1) lay(); }) : null;
  ro?.observe(host);
  document.fonts?.ready?.then(() => { if(host.isConnected && !host.hidden) lay(); });

  /* 🆕 b278 · **النبر** (`stress.js`): يُحكم حين تكتمل أربعة — كلماتُ الطالب بأصواتها (`said`)، وكلماتُ الأصل (`aligned`)،
     وصوتُ الأصل (`ogX`)، ومنحنيا التنغيم (`pitch`). ويُحفظ الحكم فلا يُعاد في كلّ رسم */
  function stressOf(u){
    if(stressed.has(u)) return stressed.get(u);
    const m = said.get(u), al = aligned.get(u), p = pitch.get(u), sp = unit(u), ox = ogX.get(`${u}|${sp?.text}`);
    if(!m?.v || !m.d || !al || !p?.me || !ox) return null;
    const r = SX.judgeWords(sp.text, PE.entry,
      { ws: m.v, frameSec: m.fs, energy: SX.energyOf(m.d, 16000), pitch: SX.pitchOf(p.me) },
      { ws: al.og, frameSec: ox.fs, energy: SX.energyOf(ox.d, 16000), pitch: SX.pitchOf(p.og) });
    stressed.set(u, r);
    return r;
  }
  /* 🆕 b223 · خطُّ التنغيم: الأصلُ عريضٌ محايد، وصوتُ الطالب رفيعٌ بلون التفاعل فوقه — فيُفرَّق بينهما باللون والعرض معاً (عمى
     الألوان · الرماديّ). ولا لونَ حكم: الخطّان لا يقولان «أصبت» ولا «أخطأت». (b230: منحنياتٌ ناعمة بعرض اللوحة الحقيقيّ، ونقطةٌ في
     آخر كلٍّ، ويظهران مسحاً في أوّل رسمٍ بعد التسجيل. b276: الرسمُ في `pitch_view.js`، وخطُّ الطالب على زمن الأصل كلمةً كلمة)
     🆕 b279 · **والرسمُ ظاهرٌ في لوحةٍ لا مطويّ** (تصميمُ المالك): المفتاحُ «الأصل · صوتك» في رأسها، ومجموعاتُ الكلمات بنبرها تحتها.
     وخلاصتُه (نهايةُ الصوتين) صارت رقاقةَ «التنغيم» فوقه. و`curveOf` يحسب مرّةً للرقاقة والرسم معاً */
  const PANEL_PAD = 26;                 // حشوُ اللوحة وحدّاها (CSS ‎.al-pc‎: ١٢ + ١ في كلّ جانب) — يتغيّران معاً
  function curveOf(k){
    const p = k != null && S.mode === 'echo' ? pitch.get(k) : null;
    if(!p) return null;
    const rtl = el.querySelector('.al-pls')?.dir === 'rtl';
    const cs = getComputedStyle(host);
    const W = Math.max(220, Math.round((host.clientWidth || 600) - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0) - PANEL_PAD));
    const H = PV.VIEW.h;
    const al = ctx.text() ? aligned.get(k) : null;
    const fr = PV.frame(p.og, p.me, al && p.og ? al : null);
    const dv = PV.draw(fr, { W, rtl, h: H, dict: ctx.en && PE.ready() ? PE.entry : null });
    return { p, fr, dv, W, H, rtl, ends: dv.ends };
  }
  function chart(k, c){
    if(!c) return '';
    const { p, fr, dv, W, H, rtl } = c;
    const fresh = S.fresh === k;
    S.fresh = null;
    const f = v => Math.round(v * 10) / 10;
    const note = !dv.hasMe ? T.pitchShort : [p.og == null ? T.pitchNoOrig : '', fr.trimmed ? T.pitchTail : ''].filter(Boolean).join(' ');
    const span = fr.trimmed ? T.last(PI.PITCH.tailMs / 1000) : '';
    const dot = (e, cls) => e ? `<i class="al-pc-e ${cls}" style="left:${f(e[0] / W * 100)}%;top:${f(e[1] / H * 100)}%"></i>` : '';
    const rows = dv.labels.some(l => l.row) ? 2 : 1;
    const words = dv.labels.length ? `<div class="al-pc-x r${rows}" lang="en" dir="ltr" aria-hidden="true">${dv.labels.map(l =>
        `<span class="row${l.row}" style="left:${l.x}%">${esc(l.w)}</span>`).join('')}</div>` : '';
    return `<figure class="al-pc"><figcaption class="al-pc-lg">${
        dv.hasOg ? `<span class="al-pc-k o">${T.orig}</span>` : ''}${dv.hasMe ? `<span class="al-pc-k m">${T.yours}</span>` : ''}${
        span ? `<span class="al-pc-t">${span}</span>` : ''}</figcaption>
      <div class="al-pc-g${rtl ? ' rtl' : ''}${fresh ? ' in' : ''}" style="height:${H + 2}px">
        <svg class="al-pc-s" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${dv.grid}</svg>
        <div class="al-pc-w"><svg class="al-pc-s" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="${T.pitchHead}${
          span ? ' · ' + span : ''}">${dv.curves}</svg>${dot(dv.ogEnd, 'o')}${dot(dv.meEnd, 'm')}</div>
      </div>${words}
      ${note ? `<p class="al-pc-n">${note}</p>` : ''}</figure>`;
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
  /* ⇒ كلماتُ الأصل أو null */
  async function align(k, t, me){
    const sp = unit(k), ref = sp?.text;
    if(!ref) return null;
    try {
      const key = `${k}|${ref}`;
      let og = ogW.get(key);
      if(og === undefined){
        const o = await original16();
        og = null;
        if(o){
          const a = Math.max(0, Math.floor(sp.start / 1000 * o.rate));
          const b = Math.min(o.data.length, Math.ceil((sp.end ?? durMs()) / 1000 * o.rate));
          if(b - a > o.rate * 0.3){
            const d = o.data.slice(a, b), r = await PE.assess(d, ref);
            og = r?.ok ? r.words : null;
            if(og) ogX.set(key, { d, fs: r.frameSec });       // 🆕 b278 · للنبر
          }
        }
        ogW.set(key, og);
      }
      if(echoT.get(k) !== t || !og) return null;
      aligned.set(k, { og, me });
      return og;
    } catch(e){ console.warn('[pron] الأصل:', e); return null; }
  }

  /* ما سُمع ⇐ الحكم. `heardP` سماعُ محرّك المتصفّح مع التسجيل (أو null) — وإن لم يكتب شيئاً فWhisper على التسجيل إن كان جاهزاً.
     ويجري بعد سماع الأصل لا معه: Whisper يشغل الصفحة، ووقوفُ المقطع عند حدّه بمؤقّتات الصفحة */
  async function judge(k, t, heardP){
    const ref = unit(k)?.text;
    if(!ref) return;
    said.set(k, { busy: true });
    S.chart === k ? draw() : decorate();
    let text = null, eng = null, tried = false;           // 🆕 b274 · `tried` حاول محرّكٌ فتعذّر — لا عرضُ تنزيلٍ لم يُقبل بعد
    /* 🆕 b276 · **النموذجُ أوّلاً:** يحاذي صوتَ الطالب بنصّ السطر صوتاً صوتاً، فيحكم على كلّ كلمة (`PE.verdict`). وتسجيلٌ بلا صوتٍ
       مسموع لا يُعطى له (`SE.voiced`) — الصمتُ يُحاذى بالقوّة فتخرج كلماتٌ لا معنى لحكمها. وإن تعذّر جرى ما بعده كما كان */
    if(modelOn() && await PE.load()){
      E.pron = 'ready';
      tried = true;
      let v = null, quiet = false, d = null, fs = null;
      try {
        d = (await pcm(await t.blob.arrayBuffer(), 16000)).data;
        if(!SE.voiced(d)) quiet = true;
        else { const a = await PE.assess(d, ref); if(a?.ok){ v = a.words; fs = a.frameSec; } }
      } catch(e){ console.warn('[pron]', e); }
      if(echoT.get(k) !== t) return;
      if(quiet || v){
        /* 🆕 b284 · **والأصلُ يُفحص قبل أن يُعرض الحكم:** كلمةٌ لم تسلم في صوت الأصل نفسِه لا يُلام عليها الطالب (`PE.fair`) — ولو
           عُرض الحكمُ ثمّ صُحّح لاحمرّت كلمةٌ ثمّ ابيضّت. وفي أوّل تسجيلٍ للجملة وحده يزيد الانتظارُ بقدر فحصها */
        const og = v ? await align(k, t, v) : null;
        if(echoT.get(k) !== t) return;
        said.set(k, quiet ? { quiet: true } : { v: PE.fair(v, og), eng: 'model', d, fs });   // 🆕 b278 · والصوتُ وزمنُ الإطار للنبر
        S.chart === k ? draw() : decorate();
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
    /* 🆕 b284 · ومحرّكٌ لم يكتب حرفاً لم يسمع — والكلماتُ كلُّها «not heard» تحتها نصيحةٌ بأولاها حكمٌ على الطالب بعطل الشبكة */
    if(!text?.trim()) tried ? said.set(k, { miss: true }) : said.delete(k);
    else said.set(k, { r: WM.matchLine(ref, text), eng });
    S.chart === k ? draw() : decorate();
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

  /* 🆕 b279 · ما يُقال عن الكلمات تحت الجملة: لماذا لا تُطابَق، وانتظارُها، وتعذّرُها، وعرضُ التنزيل ⇒ HTML أو ''.
     (🆕 b284 · وحكمُها في الجملة نفسِها، فسقطت رقاقتُها بعددها) */
  function wordsNote(u){
    /* والعربيّةُ لا كلماتَ فيها */
    if(u == null || S.mode !== 'echo' || !echoT.has(u) || !ctx.en || el.querySelector('.al-pls')?.dir !== 'ltr') return '';
    const nt = h => `<div class="al-nt" lang="en" dir="ltr"><p class="al-pc-n">${h}</p></div>`;
    const off = wordsOff(u);
    if(off) return nt(off);
    if(!matchable(u)) return '';
    const m = said.get(u);
    if(m?.busy) return nt(T.wmBusy);
    if(m?.quiet) return nt(T.pQuiet);
    if(m?.v) return '';
    /* وعرضُ النموذج: أوّلُ ما يُعرض لمن لم ينزّله — وحده إن لم يكتب المتصفّحُ شيئاً، وتحت كلماته إن كتب */
    const pAct = () => E.pdl != null && E.pdl !== 'fail' ? `<span class="al-wm-dl" aria-live="polite">${T.wmDl(E.pdl)}</span>`
      : btn('pdl', T.wmGet, ' primary');
    const pOn = E.pron === 'offer' || (E.pdl != null && E.pdl !== 'fail');
    const pFail = E.pdl === 'fail' ? `<p class="al-pr-err">${T.pFail}</p>` : '';
    /* 🆕 b284 · وما تعذّر فحصُه يُقال، ومعه ما يُصلحه إن لم يُنزَّل النموذجُ بعد */
    const missed = m?.miss ? nt(T.wmMissed) : '';
    const box = h => `<div class="al-nt al-wm" lang="en" dir="ltr">${h}</div>`;
    if(missed && !pOn) return missed + (pFail && box(pFail));
    if(!m?.r && pOn) return missed + box(`<p class="al-wm-o">${T.pOffer(PE.MB)}</p><div class="al-pr-st">${pAct()}</div>`);
    if(!m?.r){
      if(pFail && E.eng !== 'whisper-offer' && E.dl == null) return box(pFail);
      if(E.eng !== 'whisper-offer' && E.dl !== 'fail' && E.dl == null) return '';
      const act = E.dl === 'fail' ? `<span class="al-pr-err">${T.wmFail}</span>${btn('dl', T.wmGet)}`
        : E.dl != null ? `<span class="al-wm-dl" aria-live="polite">${T.wmDl(E.dl)}</span>`
        : btn('dl', T.wmGet, ' primary');
      return box(`${pFail}<p class="al-wm-o">${T.wmOffer(SE.MODEL_MB)}</p><div class="al-pr-st">${act}</div>`);
    }
    return `${m.eng && T.wmBy[m.eng] ? nt(T.wmBy[m.eng]) : ''}${pOn ? box(`<p class="al-wm-o">${T.pMore(PE.MB)}</p><div class="al-pr-st">${pAct()}</div>`) : ''}`;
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

  /* 🆕 b278 · **السطورُ تُقرأ ولا يُسجَّل منها** — سقط ميكروفونُ كلّ سطرٍ و«صوتك» وصفوفُ الأجزاء (طلبُ المالك: «no need for
     "your voice" in front of each sentence»)، والتدرّبُ في البطاقة. ويُعلَّم في القائمة سطرُ الجملة المعروضة، والنقرُ على سطرٍ
     يأتي بجملته الأولى إلى البطاقة. وفي تبادل الأدوار تُعلَّم سطورُ الدور كما كانت */
  function decorate(){
    const on = host.isConnected && !host.hidden;
    const q = on && S.mode === 'echo' && planned ? queue() : [];
    const ck = q.length ? kj(q[Math.min(S.cur, q.length - 1)])[0] : -1;
    /* 🆕 b279 · **وما سُجّل يُكشف نصُّه في الحوار** (حكمُ المالك: لا نصَّ قبل التسجيل): سطرٌ سُجّلت جملُه كلُّها ⇒ نصُّه كاملاً (`said`)،
       وسطرٌ سُجّل بعضُ جمله ⇒ `part` (🆕 b280 · والنصُّ نفسُه يرسمه المشغّل من `segs`). وما سُجّل في تبادل الأدوار يُكشف كلُّه */
    const got = new Map();
    echoT.forEach((_, u) => { const [k, j] = kj(u); if(!got.has(k)) got.set(k, new Set()); got.get(k).add(j); });
    el.querySelectorAll('.al-pli').forEach(r => {
      const k = +r.dataset.k, l = lines()[k];
      r.classList.toggle('mine', on && S.mode === 'role' && S.role != null && l?.speaker === S.role);
      r.classList.toggle('cur', k === ck);
      const ps = parts.get(k), g = got.get(k);
      const all = roleT.has(k) || (g && (ps ? ps.every((_, j) => g.has(j)) : g.has(null)));
      const some = !all && !!g && !!ps && ps.every(p => p.text);
      r.classList.toggle('said', !!all);
      r.classList.toggle('part', some);
    });
    ctx.repaint?.();                  // 🆕 b280 · والنصُّ نفسُه يرسمه المشغّل من `segs` — مكانٌ واحدٌ للنصّ وحكمه
  }

  /* 🆕 b280 · **جملُ السطر k لنصّ الحوار** (lines_player.js `body`) — طلبُ المالك: النصُّ في اللوحة اليسرى، والتحليلُ عليه.
     فلكلّ جملة: نصُّها وحدودُها · `see` سُجّلت فيُكشف نصُّها (حكمُ b279: لا نصَّ قبل التسجيل) · `cur` هي التي في البطاقة ·
     🆕 b284 · وحكمُ الكلمات في البطاقة وحدها، والحوارُ يُقرأ نصّاً بلا ألوان ·
     و`og` كلماتُ الأصل بزمنها إن حوذيت، بها يُضبط تظليلُ المنطوقة. وسطرٌ قُسّم بالوقفات بلا نصٍّ لأجزائه يبقى جملةً واحدة */
  function segs(k){
    const l = lines()[k];
    if(l?.text == null) return null;
    const ps = parts.get(k);
    const us = ps && ps.every(p => p.text) ? ps.map((_, j) => uKey(k, j)) : [uKey(k)];
    const on = !host.hidden && S.mode === 'echo' && planned;
    const q = on ? queue() : [], cu = q.length ? q[Math.min(S.cur, q.length - 1)] : null;
    return us.map(u => {
      const x = unit(u);
      if(!x) return null;
      const text = x.text ?? l.text;
      return { text, start: x.start, end: x.end, cur: u === cu,
        see: ctx.text() && (echoT.has(u) || roleT.has(k)), og: ogW.get(`${u}|${text}`) || null };
    }).filter(Boolean);
  }
  /* نقرةٌ على سطرٍ (لا على زرّه) في «الحوار كاملاً» ⇒ جملتُه الأولى في البطاقة */
  function pickLine(e){
    if(host.hidden || S.mode !== 'echo' || run || e.target.closest('button')) return;
    const r = e.target.closest('.al-pli');
    if(!r || !el.contains(r)) return;
    const i = queue().findIndex(u => kj(u)[0] === +r.dataset.k);
    if(i < 0 || i === S.cur) return;
    S.cur = i; S.chart = queue()[i]; S.msg = S.err = '';
    draw();
    host.querySelector('.al-cd')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  const set = (phase, msg = '') => { S.phase = phase; S.msg = msg; draw(); };
  /* السطرُ الجاري في التدرّب — والمشغّلُ لا يرسمه ما دام التدرّبُ قائماً (`data-busy`) */
  /* 🆕 b274 · والجزءُ الجاري يُعلَّم صفُّه وحده (`u` '3.1') */
  function mark(u){
    const [k, j] = kj(u);
    el.querySelectorAll('.al-pli').forEach(r => r.classList.toggle('on', +r.dataset.k === k));
    /* 🆕 b278 · وفي البطاقة لا يُمرَّر إلى القائمة: الطالبُ ينظر إلى البطاقة */
    if(k >= 0 && S.mode === 'role') try { el.querySelector(`.al-pli[data-k="${k}"]`)?.scrollIntoView({ block: 'nearest' }); } catch(e){}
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
  /* 🆕 b278 · `vad` يقف التسجيلُ وحده بعد سكوتٍ يتلو الكلام (`VAD`) — فلا يضغط الطالبُ «إنهاء التسجيل» في كلّ جملة، كما في
     تطبيقات النطق. ومتصفّحٌ لا يعطي تحليلاً (سياقُ صوتٍ معلَّق) يبقى على المهلة القصوى كما كان */
  async function record(maxMs, sig, hook = null, vad = false){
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
        try { quiet?.(); } catch(e){}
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
      let quiet = null;
      rec.onstart = () => {
        t0 = performance.now(); cut = setTimeout(end, maxMs); live(maxMs); try { hook?.start(); } catch(e){}
        if(vad) quiet = listenQuiet(stream, end);
      };
      sig.addEventListener('abort', onAbort);
      stopTurn = end;
      try { rec.start(); }
      catch(e){ clearInterval(guard); release(); sig.removeEventListener('abort', onAbort); stopTurn = null; rej({ mic: 'micfail' }); }
    });
  }

  /* 🆕 b278 · السكوتُ بعد الكلام ⇒ `done()`. الضجيجُ يُقاس في أوّل ثلث ثانية، والكلامُ ما علا عليه ١٢ ديسيبل (ولا يقلّ عن −٥٠)،
     والوقفُ بعد ١٫٢ ث من السكوت — أطولُ من وقفةٍ بين كلمتين أو عند فاصلة. ⇒ دالّةٌ تُغلق التحليل */
  const VAD = Object.freeze({ floorMs: 300, overDb: 12, minDb: -50, quietMs: 1200, everyMs: 50 });
  function listenQuiet(stream, done){
    let ac = null, iv = 0;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if(!AC) return null;
      ac = new AC();
      ac.resume?.().catch(() => {});
      const an = ac.createAnalyser();
      an.fftSize = 1024;
      ac.createMediaStreamSource(stream).connect(an);
      const buf = new Float32Array(an.fftSize), t0 = performance.now();
      let floor = null, fl = [], spoke = false, last = 0;
      iv = setInterval(() => {
        an.getFloatTimeDomainData(buf);
        let s = 0;
        for(let i = 0; i < buf.length; i++) s += buf[i] * buf[i];
        const db = 10 * Math.log10(s / buf.length + 1e-12), now = performance.now();
        if(now - t0 < VAD.floorMs){ fl.push(db); return; }
        if(floor == null) floor = fl.length ? fl.sort((a, b) => a - b)[Math.floor(fl.length / 2)] : -70;
        const loud = db > Math.max(VAD.minDb, floor + VAD.overDb);
        if(loud){ spoke = true; last = now; }
        else if(spoke && now - last > VAD.quietMs){ clearInterval(iv); done(); }
      }, VAD.everyMs);
    } catch(e){ console.warn('[vad]', e); }
    return () => { clearInterval(iv); try { ac?.close(); } catch(e){} };
  }

  const keep = (map, k, take) => {
    if(map.has(k)) URL.revokeObjectURL(map.get(k).url);
    map.set(k, { url: URL.createObjectURL(take.blob), ms: take.ms, blob: take.blob });
    if(map === echoT){ pitch.delete(k); said.delete(k); aligned.delete(k); stressed.delete(k); }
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
      S.chart = k;
      const take = await record(P.turnMs((sp.end ?? durMs()) - sp.start, au.playbackRate), sig, live_ ? {
        start: () => { ear = SE.listen(SE.LANG, E.eng === 'local'); },
        end: ab => ab ? ear?.abort() : ear?.stop() } : null, true);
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
    const p = b.dataset.p, row = b.closest('.al-cd, .al-pli');
    const u = row ? (row.dataset.u ?? row.dataset.k) : null;     // 🆕 b274 · وحدةُ الصفّ: سطرٌ أو جزء
    /* 🆕 b278 · التنقّلُ بين الجمل */
    if(p === 'prevU' || p === 'nextU'){
      if(run) return;
      S.cur += p === 'nextU' ? 1 : -1;
      S.chart = queue()[Math.max(0, Math.min(S.cur, queue().length - 1))] ?? null;
      S.msg = S.err = '';
      draw();
      host.querySelector(`[data-p="${p}"]:not([disabled])`)?.focus({ preventScroll: true });
      return;
    }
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
  el.addEventListener('click', pickLine);

  /* مشغّلٌ أُغلق ⇒ لا جلسةَ ولا ميكروفون، وتُترك التسجيلات */
  const dog = setInterval(() => { if(!el.isConnected) destroy(); }, 1000);
  function destroy(){
    clearInterval(dog);
    ro?.disconnect();
    if(run){ const r = run; run = null; r.abort(); }
    stopTurn = null;
    clear(echoT); clear(roleT); pitch.clear(); said.clear(); parts.clear(); aligned.clear(); ogW.clear(); ogX.clear(); stressed.clear();
    orig = null; raw = null; o16 = null;
    el.removeEventListener('click', onClick);
    el.removeEventListener('click', pickLine);
    try { me.pause(); me.removeAttribute('src'); me.load(); } catch(e){}
    if(hush){ URL.revokeObjectURL(hush); hush = null; }
  }

  return {
    show(){ host.hidden = false; draw(); engine(); plan(); },
    hide(){ abort(); host.hidden = true; decorate(); },
    redraw(){ draw(); if(!host.hidden) plan(); },
    segs
  };
}
