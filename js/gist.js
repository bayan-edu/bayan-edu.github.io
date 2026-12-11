/* ══════════════════════════════════════════════════════════
   بيان — gist.js  سؤالُ الفكرة العامة فوق مشغّل المقطع الصوتيّ (b234 · 202)

   حكمُ المالك (٨ نوفمبر): سؤالٌ واحدٌ بأربعة خيارات يوجّه **الاستماعَ الأوّل** — «الاختيار أثناء الاستماع لا مشكلة،
   والتغذية الراجعة بعد الضغط على تسليم، ولا يُفعَّل تسليم إلا بعد انتهاء المقطع» · «ظهور السؤال عند فتح المقطع مرة ثانية
   مع إجابته في المرة الأولى لا يضيف جديداً … غالباً الزيارة الثانية للتدرّب على النطق» · والتوجيه: «Listen and choose the
   correct answer» و«استمع واختر الإجابة الصحيحة أو استمعي واختاري».

   🔑 **لا يُسجَّل شيء في القاعدة** — والمفتاحُ يصل المتصفّحَ عن علم (رأسُ 202 ④). والتسليمُ يتذكّره المتصفّح وحده
      (`bayan.gist.<المصدر>`)، فلا تُعرض البطاقةُ بعده على هذا الجهاز. وجهازٌ آخر يعرضها: حدٌّ معلن، لا عطل.
   🔑 **والبطاقةُ كلُّها بلغة المقطع** (`lang` من `item_gist`): التوجيهُ والسؤالُ والزرُّ والتغذية — والعربيُّ خطابٌ يُفصل
      بـ`G()` بثلاث صيغ (bayan-language-identity §٤).
   🔑 **وزرُّ التسليم يقول متى يُفعَّل بلا سطر شرح:** شريطٌ في خلفيّته يمتلئ مع التشغيل، ويُفعَّل عند `ended` إن اختير جواب.
      فلا تعليمةَ تُكتب — وهو ما طلبه المالك للمشغّل نفسِه (b233: «لا داعي لهذه التعليمات»).
   🎨 الاختيارُ بلون «اخترتَ» (`accent`) قبل التسليم، وبعده الحكمُ بعائلتيه (`ok` · `danger`) — ونصُّ الوسم هو الحامل.
   📌 ولا تشخيص: هو توجيهٌ لا قياس، فلا كودَ ولا هدف. ومكانُ السؤال المقيس محرّكُ الاختبار.

   🆕 b277 · **والإجابةُ بوابةُ النصّ والتدرّب** (416 · حكمُ المالك، ١١ ديسمبر): «فلا نص إذا كان هناك سؤال استماع، بعد الاجابة
      على سؤال الفهم يكون النص متاحا» · «التدريب الصوتي لا يكون متاحا اصلا طالما لم يستمع الاستماع الاول». فنُقض البندُ الأوّل
      أعلاه في موضعٍ واحد: **يُسجَّل في القاعدة أنّه سلّم** (`answer_gist`) — العلامةُ لا الخيار. وصار ظهورُ البطاقة بعلامة القاعدة
      (`answered`) لا بذاكرة هذا الجهاز، فلا تعود على جهازٍ آخر بعد الإجابة، ولا تختفي عن طالبٍ لم يُجب وإن فتح الصفحة مراراً.
      ⇒ والنجاحُ يُعلَن بحدث `bayan:gist` على الحاوية، فيسأل المشغّلُ عن السطور ثانيةً ويفتح التدرّب (`lines_player.js`).
      📌 **وإجابةٌ سبقت هذه النسخة** (محفوظةٌ في الجهاز وحده) تُرفع إلى القاعدة بصمت أوّلَ مرّة، فلا يُسأل عنها ثانيةً.
      📌 **وقبل تطبيق 416** لا تعيد `item_gist` حقلَ `answered` — فيبقى السلوكُ القديم كما هو: لا نداءَ يفشل ولا بطاقةَ تُحجب.
   ══════════════════════════════════════════════════════════ */
import * as realApi from './api.js';
import { esc, G, icon } from './ui.js';
import { S } from './state.js';

const DONE = id => 'bayan.gist.' + id;
const seen = id => { try { return localStorage.getItem(DONE(id)) === '1'; } catch { return false; } };
const mark = id => { try { localStorage.setItem(DONE(id), '1'); } catch {} };

/* نصوصُ البطاقة بلغة المقطع — والعربيُّ بصيغة القارئ (`g`) */
const TXT = {
  en: g => ({ cue: 'Listen and choose the correct answer', go: 'Submit', key: 'Correct answer', mine: 'Your choice',
              right: 'Good listening!', wrong: 'The main idea is the marked answer. You can listen again.',
              fail: 'Not recorded. The connection may be the problem.', again: 'Try again' }),
  ar: g => ({ cue: G(g, 'استمع واختر الإجابة الصحيحة', 'استمعي واختاري الإجابة الصحيحة', 'الاستماع ثم اختيار الإجابة الصحيحة'),
              go: 'تسليم', key: 'الإجابة الصحيحة', mine: 'اختيارك',
              right: G(g, 'أحسنتَ الاستماع', 'أحسنتِ الاستماع', 'استماع موفّق'),
              wrong: 'الفكرة العامة في الإجابة المعلَّمة، ويمكنك الاستماع مرة أخرى.',
              fail: 'لم يُسجَّل — ربما تكون المشكلة في الاتصال', again: 'إعادة المحاولة' })
};
const LET = { en: ['A', 'B', 'C', 'D'], ar: ['أ', 'ب', 'ج', 'د'] };

/* box حاويةُ المشغّل (.aud) · au عنصرُ الصوت · item المصدر ({ id }) ⇒ البطاقة أو null
   تُوضع في صدر الحاوية قبل المشغّل: تُقرأ قبل أن يُضغط تشغيل */
export async function attachGist(box, au, item, { api = realApi } = {}){
  if(!box || !au || !item?.id) return null;
  const r = await api.itemGist(item.id).then(x => x, () => null);
  const g = r?.data?.ok ? r.data.gist : null;
  if(!g || !box.isConnected) return null;
  /* 🆕 b277 · علامةُ القاعدة إن وُجدت (416)، وإلّا ذاكرةُ الجهاز كما كانت */
  const gate = typeof r.data.answered === 'boolean' && typeof api.answerGist === 'function';
  const told = () => box.dispatchEvent(new CustomEvent('bayan:gist'));
  if(gate && r.data.answered){ mark(item.id); return null; }
  if(seen(item.id)){
    if(gate) api.answerGist(item.id).then(x => { if(x?.data?.ok) told(); }, () => {});
    return null;
  }

  const lang = r.data.lang === 'en' ? 'en' : 'ar', T = TXT[lang](S.prof?.gram_gender), L = LET[lang];
  const name = 'gs' + item.id;
  const el = document.createElement('section');
  el.className = 'gs';
  el.dir = lang === 'en' ? 'ltr' : 'rtl';
  el.lang = lang;
  el.setAttribute('aria-labelledby', name + 'q');
  el.innerHTML = `
    <p class="gs-cue">${icon('audio')}<span>${esc(T.cue)}</span></p>
    <h3 class="gs-q" id="${name}q">${esc(g.q)}</h3>
    <div class="gs-opts" role="radiogroup" aria-labelledby="${name}q">
      ${g.choices.map((c, i) => `<label class="gs-o" data-i="${i}">
        <input type="radio" name="${name}" value="${i}">
        <span class="gs-l" aria-hidden="true">${L[i]}</span>
        <span class="gs-t">${esc(c)}</span>
        <span class="gs-tag"></span>
        <span class="gs-why"></span>
      </label>`).join('')}
    </div>
    <div class="gs-foot">
      <button type="button" class="gs-go" disabled><span class="gs-fill" aria-hidden="true"></span><span class="gs-gt">${esc(T.go)}</span></button>
      <p class="gs-say" aria-live="polite"></p>
    </div>`;
  box.prepend(el);

  const go = el.querySelector('.gs-go'), fill = el.querySelector('.gs-fill'), say = el.querySelector('.gs-say');
  let heard = false, done = false;
  const pick = () => el.querySelector(`input[name="${name}"]:checked`);
  const sync = () => { go.disabled = done || !heard || !pick(); };

  /* الشريطُ مع التشغيل — ونسبةٌ لا عرض: `scaleX` لا يُعيد التخطيط في كلّ إطار */
  const prog = () => {
    if(heard || done) return;
    const d = au.duration;
    if(Number.isFinite(d) && d > 0) fill.style.transform = `scaleX(${Math.min(1, au.currentTime / d)})`;
  };
  au.addEventListener('timeupdate', prog);
  au.addEventListener('ended', () => {
    heard = true;
    fill.style.transform = 'scaleX(1)';
    el.classList.add('heard');
    sync();
  });
  el.querySelectorAll('input').forEach(x => x.onchange = () => {
    el.querySelectorAll('.gs-o').forEach(o => o.classList.toggle('on', o.querySelector('input').checked));
    sync();
  });

  /* 🆕 b277 · التسليمُ يُسجَّل أوّلاً، والتغذيةُ بعده: فإن لم يُسجَّل بقيت البطاقةُ كما هي بزرٍّ يعيد المحاولة — والإجابةُ التي لم
     تصل القاعدة لا تفتح شيئاً، فلا يُخبَر الطالبُ بما لم يقع */
  go.onclick = async () => {
    const p = pick();
    if(!p || !heard || done) return;
    done = true;
    if(gate){
      go.disabled = true;
      say.textContent = ''; say.className = 'gs-say';
      const x = await api.answerGist(item.id).then(v => v, () => null);
      if(!x || x.error || !x.data?.ok){
        done = false;
        say.textContent = T.fail; say.className = 'gs-say no';
        el.querySelector('.gs-gt').textContent = T.again;
        sync();
        return;
      }
    }
    const mine = +p.value;
    el.classList.add('done');
    el.querySelectorAll('.gs-o').forEach((o, i) => {
      o.querySelector('input').disabled = true;
      o.classList.toggle('ok', i === g.key);
      o.classList.toggle('no', i === mine && i !== g.key);
      o.querySelector('.gs-tag').textContent = i === g.key ? '✔ ' + T.key : i === mine ? T.mine : '';
      const w = (g.why?.[i] || '').trim();
      o.querySelector('.gs-why').textContent = (i === g.key || i === mine) ? w : '';
    });
    say.textContent = mine === g.key ? T.right : T.wrong;
    say.className = 'gs-say ' + (mine === g.key ? 'ok' : 'no');
    go.hidden = true;
    mark(item.id);
    if(gate) told();
  };
  return el;
}
