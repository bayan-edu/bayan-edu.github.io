/* ══════════════════════════════════════════════════════════
   بيان — lines_player.js  سطورُ المقطع في مشغّل الطالب (b218 · 197 · 198 · مختبر الصوتيّات، الخطوة ١)

   مشغّلُ المقطع (`toggleAudio` في student.js) بُني على ثلاث حاجات: الإعادةُ المضبوطة — «جوهر تمرين الاستماع» — وخفضُ
   السرعة، وألّا يغادر الطالبُ الصفحة. والسطورُ تجعل الإعادةَ أدقّ: «⟲ السطر» يعيد الجملةَ التي فاتته لا عشرَ ثوانٍ
   تبدأ من وسط كلمة. وهذا الملفُّ يُحمَّل بعد المشغّل، فلا يؤخّره، وتعذُّرُه يتركه كما كان.

   🎯 **والنصُّ بخيار المعلّم لا بالافتراض** (198 · حكمُ المالك: «كشف النص … خيار يحدده المعلم في الاعدادات وليس افتراضيا»):
      لا يُكشف (الافتراض) · بعد الاستماع كاملاً · متاح. **والحكمُ في القاعدة:** `item_lines` لا تُرسل نصَّ سطرٍ لم يُؤذن به،
      فلا يُخفى هنا ما وصل. وأسماءُ القائلين وإعادةُ السطور للجميع — فهي البنيةُ لا النصّ.
      وحين يُتاح النصُّ يبقى مطويّاً حتى «كشف النص»: الاستماعُ أوّلاً، والقراءةُ تأكيدٌ لا بديل. والطيُّ يُخفيه عن قارئ الشاشة
      كذلك (`display: none`). و«بعد الاستماع كاملاً» يُسأل عنها ثانيةً عند `ended`: علامةُ الإتمام يكتبها المشغّل يومها.
   🔑 **ولا يُسجَّل استماعٌ بسطر:** السطرُ الأخير يقف قبيل آخر الملفّ، فلا يطلق `ended` — و«فتحَ» ليست «سمعَ».
   🎨 **وصفُّ السطور باتّجاه لغة النصّ:** الإنجليزيُّ من اليسار — زرُّ السطر فقائلُه فكلامُه — وكان في الصفّ العربيّ يقع الكلامُ
      في الطرف الآخر بعيداً عن قائله، فتقفز العين (رُئي في لقطة ١٤١٢). والرأسُ عربيٌّ كما هو.
   🆕 b222 · **و«التدرّب بصوتك»** (`lines_practice.js` · مختبر الصوتيّات ٥): سطراً سطراً وتبادلُ الأدوار، والتسجيلُ على الجهاز.
      في الدرس وحده (`item`) لا في مراجعة الاختبار، وحيث يسجّل المتصفّح (`canRecord`)، ولسطرٍ موقَّتٍ واحدٍ على الأقلّ. ويُحمَّل
      عند أوّل ضغطة. 🔑 **واللوحةُ موضعٌ ثابت بين الرأس والسطور:** الرسمُ يعيد الرأسَ والسطورَ وحدهما (بعد الاستماع كاملاً
      مثلاً)، فلا يُمحى تدرّبٌ قائم. وما دام التدرّبُ قائماً (`data-busy`) فالمقطعُ له: لا «⟲ السطر» ولا ▶ ولا تلوينَ هنا.
   🆕 b235 · **و«التدرّب بصوتك» هدفٌ لا أداة** — حكمُ المالك (٨ نوفمبر): «أريد ابراز التدرب بصوتك كهدف رئيسي يختلف عن
      اختيارات اعادة سطر او كشف النص التي هي ادوات للتدرب». فخرج من صفّ الأدوات إلى **شريطٍ في صدر السطور** باسمه وأيقونته
      و«اسمع… سجّل… قارن» ظاهرةً قبل الضغط، **واللوحةُ تُفتح داخله** فيصيران بطاقةً واحدة. والأدواتُ تحته بجوار السطور التي
      تعمل فيها، وتبقى ظاهرةً أثناء التدرّب: «كشف النص» يُقرأ معه، و«⟲ السطر» يعمل ما لم تجرِ جلسة.
      🎯 **ويتدرّج بالاستماع** (اختيارُ المالك «(ج)»): قبل أن يُسمع المقطعُ كاملاً هادئٌ محايد، وبعده (`status` المحفوظ أو
      `ended` الآن) بلون التفاعل — «اضغط هنا». فالاستماعُ أوّلاً يُشار إليه ولا يُفرض: الشريطُ يعمل في الحالين.
   🆕 b277 · **والاستماعُ الأوّل صار بوابةً تُفرض** (420 · حكمُ المالك، ١١ ديسمبر) — نقضٌ للسطر السابق: «التدريب الصوتي لا يكون
      متاحا اصلا طالما لم يستمع الاستماع الاول». والحكمُ في القاعدة (`item_lines` ⇒ `practice`): في مقطعٍ له سؤالٌ تفتحه الإجابة،
      وفي غيره سماعُه كاملاً. فقبلها يبقى الشريطُ مقفلاً بلا زرّ ويقول بسطرٍ واحد متى يُفتح. وبعدها يصل النصُّ معه (إلّا «لا يُكشف»)
      فتعمل المقارنةُ من أوّل تسجيل — **والنصُّ نفسُه مطويٌّ حتى يطلبه الطالب** («كشف النص»)، كما كان.
      ⇒ ويُسأل عن السطور ثانيةً حين يُعلَن الفتح: `bayan:gist` (سلّم الإجابة · `gist.js`) و`bayan:heard` (سُجّل السماعُ · student.js).
      وسقط معه سطرا الحال «يُكشف النص بعد الاستماع كاملاً» و«اكتمل الاستماع»: الشريطُ المقفل يقولها، والزحامُ هو ما شكاه المالك.
      📌 وبلا حقل `practice` (قبل تطبيق 420، أو نصُّ مراجعة الاختبار) يبقى السلوكُ القديم.
   🆕 b279 · **وبتصميم المالك** (لقطة ١٢ ديسمبر): بطاقتان جنباً إلى جنب في الشاشة العريضة — «الحوار» و«التدرّب بصوتك» — وتتراصّان
      في الهاتف والتدرّبُ أوّلاً. ولكلّ سطرٍ دائرةٌ بأوّل حرفٍ من اسم قائله، وهي زرُّ سماعه. **والنصُّ مخفيٌّ حتى يُسجَّل** — حكمُ
      المالك: «Don't show the text before recording unless the learner selects to show the text». فالسطرُ قبل ذلك أشرطةٌ رماديّة
      بطول كلامه، ويظهر نصُّه حين يسجّل الطالبُ جملتَه (`lines_practice.js` يكتبه)، أو كلُّه بـ«كشف النص». و«⟲ السطر» صار «تكرار»:
      مفتاحٌ يعيد السطرَ الجاري كلّما بلغ آخرَه، حتى يُطفأ.
   ══════════════════════════════════════════════════════════ */
import * as realApi from './api.js';
import { esc, escA, AR, G } from './ui.js';
import { S as ST } from './state.js';
import * as L from './audio_lines.js';
import { canRecord, MIC_ICON } from './recorder.js';
import * as WT from './word_track.js';      // 🆕 b280 · الكلمةُ المنطوقة ونبرُها

/* 🆕 b277 · متى يُفتح التدرّب — سطرُ الشريط المقفل (420). مبنيٌّ للمجهول فهو للجميع بلا `G()` (bayan-language-identity §٤ ④) */
const LOCK = { gist: 'يُفتح بعد الإجابة عن سؤال الاستماع أعلاه', heard: 'يُفتح بعد سماع المقطع كاملاً' };
const LOCK_EN = { gist: 'Opens after you answer the listening question above', heard: 'Opens after you hear the whole clip' };
const W = en => en ? { lines: 'Clip lines', dlg: 'Dialogue', loop: 'Loop', show: 'Show text', hide: 'Hide text', play: k => `Play line ${k + 1}` }
                   : { lines: 'سطور المقطع', dlg: 'الحوار', loop: 'تكرار السطر', show: 'كشف النص', hide: 'إخفاء النص', play: k => `سماع السطر ${AR(k + 1)}` };
/* 🆕 b235 · نصُّ الشريط. والخطواتُ انتقلت إليه من رأس اللوحة (`lines_practice.js`) لتُقرأ قبل الضغط — وهي خطابٌ يُفصل
   بـ`G()` بثلاث صيغ (b234 · bayan-language-identity §٤). والزرُّ مصدر: «البدء» (🆕 b279 · وسقط «إغلاق») */
const GO = Object.freeze({
  name: 'التدرّب بصوتك',
  steps: () => G(ST.prof?.gram_gender, 'اسمع… سجّل… قارن', 'اسمعي… سجّلي… قارني', 'استماع… تسجيل… مقارنة'),
  open: 'البدء'
});
const GO_EN = Object.freeze({ name: 'Practice with your voice', steps: () => 'Listen… record… compare', open: 'Start' });

/* box حاوية المشغّل (.aud) · au عنصرُ الصوت · item المصدر ({ id, url }) ⇒ { el, lines } أو null بلا سطور
   🆕 b220 · أو `data` جاهزةٌ بصيغة `item_lines` مكانَ المصدر: نصُّ الاستماع في مراجعة الاختبار (`attempt_lines` · 200 ②) —
   فلا يُسأل عنها ثانيةً، والنصُّ مطويٌّ حتى «كشف النص» كما في الدرس: الاستماعُ أوّلاً */
export async function attachLines(box, au, item, { api = realApi, data = null, en = false } = {}){
  if(!box || !au || (!item?.id && !data)) return null;
  const go_ = en ? GO_EN : GO, lock = en ? LOCK_EN : LOCK, w = W(en);
  let d = data ? (data.ok && data.lines?.length ? data : null) : await fetchLines(api, item.id);
  if(!d || !box.isConnected) return null;

  const el = document.createElement('div');
  el.className = 'al-pl';
  el.setAttribute('role', 'group');
  el.setAttribute('aria-label', w.lines);
  const pid = 'al-pr-' + (item?.id ?? 'x');
  /* 🆕 b279 · التدرّبُ أوّلاً في ترتيب الصفحة (يُرى أوّلاً في الهاتف)، والحوارُ في العمود الأوّل في العريضة (CSS) */
  el.innerHTML = `<section class="al-go" aria-label="${go_.name}" hidden>
      <div class="al-go-h"><span class="al-go-i">${MIC_ICON}</span>
        <span class="al-go-t"><b>${go_.name}</b><span class="al-go-s"></span></span>
        <button type="button" class="aud-b al-go-b" data-a="prac" aria-expanded="false" aria-controls="${pid}">${go_.open}</button></div>
      <div class="al-pr" id="${pid}" hidden></div></section>
    <section class="al-dl" aria-label="${w.dlg}"><div class="al-plh"></div><ol class="al-pls"></ol></section>`;
  box.appendChild(el);
  const go = el.querySelector('.al-go'), head = el.querySelector('.al-plh'), prac = el.querySelector('.al-pr'), list = el.querySelector('.al-pls');

  let lines = [], stopAt = null, last = -1, shown = false, P = null, loop = false, loopK = -1;
  /* 🆕 b235 · سُمع المقطعُ كاملاً؟ — من حالة المصدر عند الفتح، ومن `ended` بعده (وهو ما يسجّله المشغّل استماعاً) */
  let heard = item?.status === 'completed';
  /* 🆕 b277 · مفتوحٌ؟ — بحكم القاعدة إن قالته (420)، وإلّا مفتوحٌ دائماً كما كان */
  const open_ = () => d.practice !== false;
  const ready = () => d.practice === true || (d.practice === undefined && heard);
  au.addEventListener('ended', () => { heard = true; go.classList.toggle('ready', ready()); });
  const busy = () => el.hasAttribute('data-busy');
  function draw(){
    lines = L.fromRows(d.lines);
    const hasText = d.text === true, timed = lines.some(l => l.start != null);
    el.toggleAttribute('data-show', hasText && shown);
    head.innerHTML = `<b class="al-dl-h">${w.dlg}</b><span class="al-plh-a">${timed ? `<button type="button" class="aud-b al-tg" data-a="loop" aria-pressed="${loop}"><span
        aria-hidden="true">⟲</span> ${w.loop}</button>` : ''}${hasText ? `<button type="button" class="aud-b al-tg" data-a="txt" aria-pressed="${shown}">${shown ? w.hide : w.show}</button>` : ''}</span>`;
    go.hidden = !(timed && item?.id && canRecord());
    el.classList.toggle('cols', !go.hidden);
    go.classList.toggle('ready', ready());
    go.classList.toggle('lock', !open_());
    go.querySelector('.al-go-b').hidden = !open_() || !prac.hidden;
    go.querySelector('.al-go-s').textContent = open_() ? go_.steps() : (d.gist ? lock.gist : lock.heard);
    list.dir = d.lang === 'ar' ? 'rtl' : 'ltr';
    /* 🆕 b279 · الدائرةُ بأوّل حرفٍ من اسم القائل (وتصير ▶ بالمؤشّر والتركيز وفي السطر الجاري)، والاسمُ والنصُّ في عمودٍ بجوارها.
       والأشرطةُ مكانَ النصّ المخفيّ بطول كلامه: من عدد حروفه إن وصل، وإلّا من مدّته */
    /* 🆕 b281 · وبلا «ال» التعريف: «المذيع» ⇐ م، لا ألفٌ لكلّ قائلٍ معرَّف */
    const first = s => (String(s || '').trim().replace(/^ال(?=\p{L}{2})/u, '').match(/\p{L}/u) || [''])[0].toUpperCase();
    /* 🆕 b281 · ولكلّ قائلٍ رقمُه بترتيب ظهوره (`data-v` · ٠–٣): به يقع كلامُه في جانبه وبلون دائرته في صفحة الدرس (`.lp` · screens.css).
       ولا أثرَ له في غيرها — مراجعةُ الاختبار قائمةٌ كما كانت */
    const voices = [...new Set(lines.map(l => l.speaker || ''))];
    list.innerHTML = lines.map((l, k) => `<li class="al-pli" data-k="${k}" data-v="${voices.indexOf(l.speaker || '') % 4}">${
        l.start != null ? `<button type="button" class="al-plb" data-a="play" aria-label="${w.play(k)}"><span class="al-av">${esc(first(l.speaker))}</span><span
          class="al-pi" aria-hidden="true">▶</span></button>`
                        : `<span class="al-plb off" aria-hidden="true"><span class="al-av">${esc(first(l.speaker))}</span></span>`}<span class="al-lb">${
        l.speaker ? `<b class="al-who" dir="auto">${esc(l.speaker)}</b>` : ''}${
        ''}<span class="al-x" dir="auto"${en ? ' lang="en"' : ''}>${body(k)}</span></span></li>`).join('');
    times.clear();
    paint();
    P?.redraw();
  }

  /* 🆕 b280 · **نصُّ السطر يُرسم من مكانٍ واحد** — طلبُ المالك (١٢ ديسمبر): «لا داعي لتكرار النص في الجهتين، يكفي عندما يضغط الطالب
     practice ان تكون اللوحة على اليسار هي المخصصة للنص والتحليل على النص في اللوحة على اليمين». فكان النصُّ يُكتب في الحوار
     (`.al-t` ثمّ `.al-tr` لما سُجّل بعضُه) ويُعاد في البطاقة ملوّناً. والآن الحوارُ يحمل النصَّ وحكمَه: جملُ التدرّب فيه
     (`P.segs`) كلٌّ بحالها — مكشوفة (كشفُ النصّ، أو سُجّلت) · الجاريةُ في البطاقة (`cur`) · وكلماتُها بلون حكمها (`v`).
     وما لم يُكشف أشرطة. وكلُّ كلمةٍ `.al-w` برقمها في السطر، عليه يقع تظليلُ المنطوقة (`spin2`) */
  function segsOf(k){
    const l = lines[k];
    if(l?.text == null) return null;
    const ss = P?.segs?.(k);
    if(ss) return ss;
    const sp = L.span(lines, k, Number.isFinite(au.duration) ? au.duration * 1000 : Infinity);
    return [{ text: l.text, see: false, cur: false, v: null, start: sp?.start, end: sp?.end, og: null }];
  }
  function body(k){
    const l = lines[k], ss = segsOf(k);
    if(!ss) return bars(l);
    const open = shown && d.text === true;
    if(!open && !ss.some(s => s.see)) return bars(l);
    const ent = open && dict ? dict : null;
    let wi = 0;
    return ss.map(s => {
      const toks = WT.tokens(s.text), base = wi;
      wi += toks.length;
      const cur = s.cur ? ' cur' : '';
      if(!open && !s.see) return `<span class="al-u gap${cur}"><i class="al-gi" aria-hidden="true"></i></span>`;
      const vs = !s.v ? null : s.v.tok ? (s.v.tok.length === toks.length ? s.v.tok : null) : WT.perToken(toks, s.v.word);
      return `<span class="al-u${cur}">${toks.map((t, i) => {
        const v = vs?.[i];
        return `<span class="al-w${v?.st ? ` w-${v.st}` : ''}" data-w="${base + i}"${v?.title ? ` title="${escA(v.title)}"` : ''}>${
          ent ? WT.stressHTML(t, ent) : esc(t)}</span>`;
      }).join(' ')}</span>`;
    }).join(' ');
  }
  /* يُعاد رسمُ النصّ وحده (لا السطور): بعد تسجيلٍ أو حكمٍ أو كشف — والأزرارُ والتركيزُ في أماكنها */
  function repaint(){
    list.querySelectorAll('.al-pli').forEach(r => { const x = r.querySelector('.al-x'); if(x) x.innerHTML = body(+r.dataset.k); });
    spk = null;
  }

  /* 🆕 b280 · **تظليلُ الكلمة المنطوقة** — كقارئ الدروس التفاعليّة (`is-spoken`)، إلّا أنّ زمنَ الكلمات هناك محسوبٌ عند التأليف،
     وهنا تقديرٌ من حدود الجملة بعدد مقاطع كلماتها (`WT.estimate`)، يحلّ محلَّه زمنُ النموذج حيث حاذى «التدرّبُ» الأصلَ (`og`).
     ويعمل ما دام المقطعُ يُسمع وكلماتُ السطر الجاري ظاهرة — والتدرّبُ قائمٌ أيضاً: جملةُ البطاقة تُسمع من هنا */
  let dict = null, dictAsked = false, spk = null, kr = 0;
  const times = new Map();
  function timesOf(k){
    const ss = segsOf(k);
    if(!ss) return null;
    const sig = ss.map(s => `${s.start}:${s.end}:${s.og ? s.og.length : '-'}:${s.text}`).join('|') + (dict ? '+' : '');
    const c = times.get(k);
    if(c?.sig === sig) return c.t;
    const dur = Number.isFinite(au.duration) ? au.duration * 1000 : Infinity;
    const t = ss.flatMap(s => {
      const toks = WT.tokens(s.text), a = s.start, b = s.end ?? (Number.isFinite(dur) ? dur : null);
      if(a == null || b == null) return toks.map(() => null);
      const est = WT.estimate(toks, a, b, dict);
      return s.og ? WT.refine(toks, est, s.og, a) : est;
    });
    times.set(k, { sig, t });
    return t;
  }
  const spin2 = () => {
    kr = 0;
    let hit = null;
    if(!au.paused){
      const ms = au.currentTime * 1000, k = L.lineAt(lines, ms);
      const row = k >= 0 ? list.querySelector(`.al-pli[data-k="${k}"]`) : null;
      if(row?.querySelector('.al-w')){
        const t = timesOf(k), i = t ? WT.at(t, ms) : -1;
        if(i >= 0) hit = row.querySelector(`.al-w[data-w="${i}"]`);
      }
    }
    if(hit !== spk){ spk?.classList.remove('spk'); hit?.classList.add('spk'); spk = hit; }
    if(!au.paused) kr = requestAnimationFrame(spin2);
  };
  au.addEventListener('play', () => { if(!kr) kr = requestAnimationFrame(spin2); });
  au.addEventListener('pause', () => { if(!kr) kr = requestAnimationFrame(spin2); });

  /* 🆕 b280 · **والنبرُ حين يُكشف النصّ** — طلبُ المالك: «إذا اختار الطالب اظهار النص من الافضل إظهار علامات stress اثناء
     الاستماع». والعلاماتُ من المعجم وحده (نحو ١ م.ب مضغوطاً، يُحفظ في المتصفّح)، يُنزَّل أوّلَ مرّةٍ يُكشف فيها نصٌّ إنجليزيّ —
     والنصُّ يظهر فوراً، والعلاماتُ حين يصل */
  function wantDict(){
    if(dict || dictAsked || !en || !shown) return;
    dictAsked = true;
    import('./pron_engine.js').then(m => m.loadDict().then(ok => {
      if(!ok){ dictAsked = false; return; }
      dict = m.entry; times.clear();
      if(el.isConnected) repaint();
    })).catch(e => { dictAsked = false; console.warn('[stress]', e); });
  }

  /* 🆕 b279 · أشرطةُ النصّ المخفيّ: سطرٌ لكلّ نحو خمسين حرفاً (أو أربع ثوان)، وآخرُها أقصر */
  /* 🆕 b281 · وفي صفحة الدرس (`.lp`) كبسولاتٌ بطول الكلمات لا أسطرٌ رماديّة: يُرى إيقاعُ الجملة وهي تُسمع — كلمةٌ بكلمةٍ من نصّها إن
     وصل، وإلّا من مدّتها (نحو ٢٫٦ كلمةً في الثانية) بأطوالٍ تتبدّل بانتظام. وهي شكلٌ لا نصّ: مخفيّةٌ عن قارئ الشاشة كالأشرطة */
  const pills = !!box.closest('.lp');
  function bars(l){
    if(pills){
      const ws = l.text != null ? WT.tokens(l.text).map(t => t.length)
        : Array.from({ length: Math.max(3, Math.min(26, Math.round((l.start != null && l.end != null ? l.end - l.start : 3000) / 385))) }, (_, j) => 3 + (j * 5 + (l.start || 0) % 7) % 6);
      return `<span class="al-gap" aria-hidden="true">${ws.map(n => `<i style="width:${Math.max(16, Math.min(74, Math.round(n * 7.4 + 4)))}px"></i>`).join('')}</span>`;
    }
    const n = l.text != null ? l.text.length / 50 : l.start != null && l.end != null ? (l.end - l.start) / 4000 : 1;
    const full = Math.max(0, Math.min(3, Math.ceil(n) - 1)), tail = Math.round(35 + ((n % 1) || 1) * 55);
    return `<span class="al-gap" aria-hidden="true">${'<i></i>'.repeat(full)}<i style="width:${Math.min(tail, 92)}%"></i></span>`;
  }

  const paint = () => {
    if(busy()) return;
    const k = L.lineAt(lines, au.currentTime * 1000);
    el.querySelectorAll('.al-pli').forEach(r => r.classList.toggle('on', +r.dataset.k === k));
  };
  const watch = () => {
    if(stopAt == null) return;
    if(au.currentTime * 1000 >= stopAt - 30){ au.pause(); stopAt = null; return; }
    requestAnimationFrame(watch);
  };
  function playLine(k){
    const dur = Number.isFinite(au.duration) ? au.duration * 1000 : Infinity;
    const sp = L.span(lines, k, dur);
    if(!sp) return;
    last = k; stopAt = null; loopK = k; rewinding = true;
    au.currentTime = sp.start / 1000;
    au.play().then(() => { stopAt = loop ? null : sp.end ?? (Number.isFinite(dur) ? dur - 60 : null); watch(); }).catch(() => {});
  }
  au.addEventListener('timeupdate', () => {
    if(stopAt != null && au.currentTime * 1000 >= stopAt){ au.pause(); stopAt = null; }
    paint();
  });
  au.addEventListener('seeked', () => { if(!busy() && !rewinding) loopK = -1; rewinding = false; paint(); });

  /* 🆕 b279 · «تكرار»: السطرُ الجاري يُعاد من أوّله كلّما بلغ آخرَه — بإطار الرسم لا بـ`timeupdate` وحده (ربعُ ثانيةٍ يُسمع فيها
     أوّلُ السطر التالي). والسطرُ يُحفظ عند أوّل إطار (`loopK`)، ويتبدّل بسماع سطرٍ آخر أو بالسحب على الشريط. ولا يعمل والتدرّبُ قائم:
     المقطعُ له */
  let rewinding = false, raf = 0;
  const spin = () => {
    raf = 0;
    if(!loop || au.paused) return;
    if(!busy()){
      const ms = au.currentTime * 1000, dur = Number.isFinite(au.duration) ? au.duration * 1000 : Infinity;
      if(loopK < 0) loopK = L.lineAt(lines, ms);
      const sp = loopK >= 0 ? L.span(lines, loopK, dur) : null;
      if(sp && ms >= Math.min(sp.end ?? dur, dur - 60) - 40){ rewinding = true; au.currentTime = sp.start / 1000; }
    }
    raf = requestAnimationFrame(spin);
  };
  au.addEventListener('play', () => { if(loop && !raf) raf = requestAnimationFrame(spin); });

  /* 🆕 b277 · يُسأل عن السطور ثانيةً حين يُعلَن الفتح (420): سلّم الإجابة، أو سُجّل السماعُ كاملاً — والإعلانُ يأتي بعد أن تكتب
     القاعدةُ علامتَها، فلا يُخمَّن بمهلة. وما وصل من قبلُ لا يُسأل عنه */
  const refresh = async () => {
    if(!item?.id || (open_() && (d.text || d.reveal === 'never'))) return;
    const nd = await fetchLines(api, item.id);
    if(nd && el.isConnected){ d = nd; draw(); }
  };
  box.addEventListener('bayan:gist', refresh);
  box.addEventListener('bayan:heard', refresh);

  el.addEventListener('click', async e => {
    const b = e.target.closest('button[data-a]');
    if(!b) return;
    if(b.dataset.a === 'txt'){
      shown = !shown;
      el.toggleAttribute('data-show', shown);
      b.setAttribute('aria-pressed', String(shown));
      b.textContent = shown ? w.hide : w.show;
      repaint(); wantDict();                                  // 🆕 b280 · النصُّ ونبرُه في الحوار
      P?.redraw();                                            // 🆕 b279 · وجملةُ البطاقة تتبعه
      return;
    }
    if(b.dataset.a === 'loop'){
      loop = !loop; loopK = -1;
      b.setAttribute('aria-pressed', String(loop));
      if(loop){ stopAt = null; if(!au.paused && !raf) raf = requestAnimationFrame(spin); }
      return;
    }
    if(b.dataset.a === 'prac') return open_() ? togglePractice() : undefined;
    if(busy()) return;
    if(b.dataset.a === 'play') playLine(+b.closest('.al-pli').dataset.k);
  });

  /* 🆕 b222 · اللوحةُ تُحمَّل عند أوّل ضغطة، والإخفاءُ يوقف ما يجري فيها
     🆕 b235 · والزرُّ في الشريط يقول ما يفعله الآن («البدء» · «إغلاق»)، و`data-open` يضمّ الشريطَ واللوحةَ بطاقةً واحدة */
  /* 🆕 b279 · وبتصميم المالك لا «إغلاق»: البطاقةُ تبقى مفتوحةً بعد «البدء»، و«إيقاف» في اللوحة يوقف ما يجري فيها */
  const opened = on => {
    prac.hidden = !on;
    go.toggleAttribute('data-open', on);
    const b = go.querySelector('.al-go-b');
    b.setAttribute('aria-expanded', String(on));
    b.hidden = on || !open_();
  };
  async function togglePractice(){
    if(!prac.hidden) return;
    opened(true);
    if(!P){
      prac.innerHTML = '<p class="al-pr-note">…</p>';
      const m = await import('./lines_practice.js').catch(err => { console.warn('[practice]', err); return null; });
      if(!m || !el.isConnected){ opened(false); return; }
      P = m.mountPractice(prac, { el, au, en, lines: () => lines, text: () => d.text === true, shown: () => shown,
        halt: () => { stopAt = null; }, repaint });
    }
    P.show();
  }

  draw();
  return { el, lines };
}

/* ⇒ ما أعادته `item_lines` إن كان له سطور، وإلّا null — والخطأُ صامتٌ هنا عمداً: المشغّلُ يبقى كما كان */
async function fetchLines(api, id){
  const { data, error } = await api.itemLines(id);
  return !error && data?.ok && data.script && data.lines?.length ? data : null;
}
