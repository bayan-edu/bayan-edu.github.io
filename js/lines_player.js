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
   🆕 b277 · **والاستماعُ الأوّل صار بوابةً تُفرض** (415 · حكمُ المالك، ١١ ديسمبر) — نقضٌ للسطر السابق: «التدريب الصوتي لا يكون
      متاحا اصلا طالما لم يستمع الاستماع الاول». والحكمُ في القاعدة (`item_lines` ⇒ `practice`): في مقطعٍ له سؤالٌ تفتحه الإجابة،
      وفي غيره سماعُه كاملاً. فقبلها يبقى الشريطُ مقفلاً بلا زرّ ويقول بسطرٍ واحد متى يُفتح. وبعدها يصل النصُّ معه (إلّا «لا يُكشف»)
      فتعمل المقارنةُ من أوّل تسجيل — **والنصُّ نفسُه مطويٌّ حتى يطلبه الطالب** («كشف النص»)، كما كان.
      ⇒ ويُسأل عن السطور ثانيةً حين يُعلَن الفتح: `bayan:gist` (سلّم الإجابة · `gist.js`) و`bayan:heard` (سُجّل السماعُ · student.js).
      وسقط معه سطرا الحال «يُكشف النص بعد الاستماع كاملاً» و«اكتمل الاستماع»: الشريطُ المقفل يقولها، والزحامُ هو ما شكاه المالك.
      📌 وبلا حقل `practice` (قبل تطبيق 415، أو نصُّ مراجعة الاختبار) يبقى السلوكُ القديم.
   ══════════════════════════════════════════════════════════ */
import * as realApi from './api.js';
import { esc, AR, G } from './ui.js';
import { S as ST } from './state.js';
import * as L from './audio_lines.js';
import { canRecord, MIC_ICON } from './recorder.js';

/* 🆕 b277 · متى يُفتح التدرّب — سطرُ الشريط المقفل (415). مبنيٌّ للمجهول فهو للجميع بلا `G()` (bayan-language-identity §٤ ④) */
const LOCK = { gist: 'يُفتح بعد الإجابة عن سؤال الاستماع أعلاه', heard: 'يُفتح بعد سماع المقطع كاملاً' };
const LOCK_EN = { gist: 'Opens after you answer the listening question above', heard: 'Opens after you hear the whole clip' };
const W = en => en ? { lines: 'Clip lines', line: '⟲ Line', show: 'Show text', hide: 'Hide text', play: k => `Play line ${k + 1}` }
                   : { lines: 'سطور المقطع', line: '⟲ السطر', show: 'كشف النص', hide: 'إخفاء النص', play: k => `سماع السطر ${AR(k + 1)}` };
/* 🆕 b235 · نصُّ الشريط. والخطواتُ انتقلت إليه من رأس اللوحة (`lines_practice.js`) لتُقرأ قبل الضغط — وهي خطابٌ يُفصل
   بـ`G()` بثلاث صيغ (b234 · bayan-language-identity §٤). والزرّان مصدران: «البدء» و«إغلاق» */
const GO = Object.freeze({
  name: 'التدرّب بصوتك',
  steps: () => G(ST.prof?.gram_gender, 'اسمع… سجّل… قارن', 'اسمعي… سجّلي… قارني', 'استماع… تسجيل… مقارنة'),
  open: 'البدء',
  close: 'إغلاق'
});
const GO_EN = Object.freeze({ name: 'Practice with your voice', steps: () => 'Listen… record… compare', open: 'Start', close: 'Close' });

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
  el.innerHTML = `<section class="al-go" aria-label="${go_.name}" hidden>
      <div class="al-go-h"><span class="al-go-i">${MIC_ICON}</span>
        <span class="al-go-t"><b>${go_.name}</b><span class="al-go-s"></span></span>
        <button type="button" class="aud-b al-go-b" data-a="prac" aria-expanded="false" aria-controls="${pid}">${go_.open}</button></div>
      <div class="al-pr" id="${pid}" hidden></div></section><div class="al-plh"></div><ol class="al-pls"></ol>`;
  box.appendChild(el);
  const go = el.querySelector('.al-go'), head = el.querySelector('.al-plh'), prac = el.querySelector('.al-pr'), list = el.querySelector('.al-pls');

  let lines = [], stopAt = null, last = -1, shown = false, P = null;
  /* 🆕 b235 · سُمع المقطعُ كاملاً؟ — من حالة المصدر عند الفتح، ومن `ended` بعده (وهو ما يسجّله المشغّل استماعاً) */
  let heard = item?.status === 'completed';
  /* 🆕 b277 · مفتوحٌ؟ — بحكم القاعدة إن قالته (415)، وإلّا مفتوحٌ دائماً كما كان */
  const open_ = () => d.practice !== false;
  const ready = () => d.practice === true || (d.practice === undefined && heard);
  au.addEventListener('ended', () => { heard = true; go.classList.toggle('ready', ready()); });
  const busy = () => el.hasAttribute('data-busy');
  function draw(){
    lines = L.fromRows(d.lines);
    const hasText = d.text === true, timed = lines.some(l => l.start != null);
    el.toggleAttribute('data-show', hasText && shown);
    head.innerHTML = `${timed ? `<button type="button" class="aud-b" data-a="line">${w.line}</button>` : ''}
        ${hasText ? `<button type="button" class="aud-b" data-a="txt" aria-pressed="${shown}">${shown ? w.hide : w.show}</button>` : ''}`;
    go.hidden = !(timed && item?.id && canRecord());
    go.classList.toggle('ready', ready());
    go.classList.toggle('lock', !open_());
    go.querySelector('.al-go-b').hidden = !open_();
    go.querySelector('.al-go-s').textContent = open_() ? go_.steps() : (d.gist ? lock.gist : lock.heard);
    list.dir = d.lang === 'ar' ? 'rtl' : 'ltr';
    list.innerHTML = lines.map((l, k) => `<li class="al-pli" data-k="${k}">${
        l.start != null ? `<button type="button" class="al-plb" data-a="play" aria-label="${w.play(k)}">▶</button>`
                        : '<span class="al-plb off" aria-hidden="true"></span>'}${
        l.speaker ? `<b class="al-who" dir="auto">${esc(l.speaker)}</b>` : ''}${
        l.text != null ? `<span class="al-t" dir="auto">${esc(l.text)}</span>` : ''}<span class="al-gap" aria-hidden="true">…</span></li>`).join('');
    paint();
    P?.redraw();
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
    last = k; stopAt = null;
    au.currentTime = sp.start / 1000;
    au.play().then(() => { stopAt = sp.end ?? (Number.isFinite(dur) ? dur - 60 : null); watch(); }).catch(() => {});
  }
  au.addEventListener('timeupdate', () => {
    if(stopAt != null && au.currentTime * 1000 >= stopAt){ au.pause(); stopAt = null; }
    paint();
  });
  au.addEventListener('seeked', paint);

  /* 🆕 b277 · يُسأل عن السطور ثانيةً حين يُعلَن الفتح (415): سلّم الإجابة، أو سُجّل السماعُ كاملاً — والإعلانُ يأتي بعد أن تكتب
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
      return;
    }
    if(b.dataset.a === 'prac') return open_() ? togglePractice() : undefined;
    if(busy()) return;
    if(b.dataset.a === 'line'){
      const k = L.lineAt(lines, au.currentTime * 1000);
      playLine(k >= 0 ? k : last >= 0 ? last : lines.findIndex(l => l.start != null));
      return;
    }
    if(b.dataset.a === 'play') playLine(+b.closest('.al-pli').dataset.k);
  });

  /* 🆕 b222 · اللوحةُ تُحمَّل عند أوّل ضغطة، والإخفاءُ يوقف ما يجري فيها
     🆕 b235 · والزرُّ في الشريط يقول ما يفعله الآن («البدء» · «إغلاق»)، و`data-open` يضمّ الشريطَ واللوحةَ بطاقةً واحدة */
  const opened = on => {
    prac.hidden = !on;
    go.toggleAttribute('data-open', on);
    const b = go.querySelector('.al-go-b');
    b.setAttribute('aria-expanded', String(on));
    b.textContent = on ? go_.close : go_.open;
  };
  async function togglePractice(){
    const on = prac.hidden;
    if(!on){ P?.hide(); opened(false); return; }
    opened(true);
    if(!P){
      prac.innerHTML = '<p class="al-pr-note">…</p>';
      const m = await import('./lines_practice.js').catch(err => { console.warn('[practice]', err); return null; });
      if(!m || !el.isConnected){ opened(false); return; }
      P = m.mountPractice(prac, { el, au, en, lines: () => lines, text: () => d.text === true, halt: () => { stopAt = null; } });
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
