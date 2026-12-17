/* ══════════════════════════════════════════════════════════
   بيان — ui.js
   أدوات العرض المشتركة. لا تتصل بقاعدة البيانات إطلاقاً.
   ══════════════════════════════════════════════════════════ */

import { S } from './state.js';
import { mediaUrl, isManaged, accents, playAudio, speak } from './media.js';
import { renderMark, whenReady as avatarReady } from './avatar.js';

/* ── بصمة النسخة — لمعرفة أي شيفرة يشغّلها المتصفح فعلاً ── */
/* 🔑 **b119 لا b118 — وختمان لتغييرين يُفرغان الختم.** نزل على الفرع
   `b118` آخرُ (ضبطُ تباعد العلامة والأيقونة) ولوحةُ الإدارة تحمله معاً،
   والدمجُ مرّ بلا تعارضٍ **لأنّ الجانبين كتبا السطرَ نفسَه حرفاً** — وهو
   أخبثُ ما في التصادم: لا يشتكي. ⇒ هذه ترفعه، **فالختمُ يجيب «أيُّ شيفرةٍ
   يشغّلها المتصفّح»، وجوابان لسؤالٍ واحدٍ لا جواب.** */
export const BUILD = "b342";

/* ── مراسي الصفحة ── */
export const app = document.getElementById("app");
export const bar = document.getElementById("bar");

/* ── ثوابت العرض ── */
/* ── حروف الخيارات: تتبع لغة الخيار نفسه ──
   طالبٌ يقرأ سؤالاً إنجليزياً في ورقته يرى a) b) c) — فلا يصحّ
   أن تعرض الشاشة أ ب ج. والفجوة بين التدريب والامتحان في مادة
   لغة مسألة تعليمية لا شكلية. */
export const L    = ["أ","ب","ج","د","هـ","و"];
export const L_EN = ["A","B","C","D","E","F"];

/* ── الرياضيات ─────────────────────────────────────────────────
   المصدر LaTeX نصّاً — لا HTML من المؤلّف، والثابت المحروس باقٍ.
   القرار وأدلّته في STATE.md ← «الرياضيات — قرارٌ مقيس». */

/* موضع المكتبة. للفحص الأول يجوز توجيهه إلى CDN، وفي الإنتاج
   يُستضاف في المستودع: لا طرفَ ثالثاً في مسار عرضِ الطالب.
   🆕 b167 · **ومطلقٌ يبدأ بـ«/»** كلُّ مسارٍ يُحلّ على عنوان الصفحة لا على
   الوحدة (هذان · وصورُ img/ · ورابطُ الخصوصية): على /subjects/7/lessons/42
   يُطلب النسبيُّ من /subjects/7/lessons/… فيُجاب بالمنصّة نفسها لا بالملفّ.
   والبناءُ يرفض نسبيّاً جديداً (tools/build.mjs · الفحص ③). */

  export const MATHJAX_SRC = '/vendor/mathjax/MathJax.js?config=TeX-MML-AM_CHTML';
export const ARABIC_EXT  = '/vendor/arabic-mathjax';

/* علم اللفّ — أيُقلب المحتوى إلى اتجاه الكتاب العربيّ؟
   🔴 الرياضيات نعم؛ والفيزياء والكيمياء تُكتبان LTR في كتبهما،
      فلفُّهما يقلبهما خطأً. ⇒ صفةُ مقرَّر لاحقاً، وموضع التغيير
      هذا السطر وحده. (STATE.md ← «جسر المقرَّر».) */
export let MATH_AR = true;

/* 🔴 المحدِّدان \(…\) و \[…\] — لا $…$ عمداً:
   نصُّ قراءةٍ منشورٌ فيه "$5 to $10" كان سيُقرأ رياضياتٍ صامتاً.
   التغيير يجب ألّا يُرى في محتوىً قائم. */
const TEX_RX = /\\\(([\s\S]+?)\\\)|\\\[([\s\S]+?)\\\]/g;
const AR_RX  = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/;
const STRONG = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]|[A-Za-z\u00C0-\u024F]/;

/* أول محرف قويّ — نفس ما يفعله dir="auto" في المتصفح.
   نحسبه بأنفسنا حين نحتاج القرار في JS لا في العرض وحده:
   صندوق الخيار يبدأ بحرف المفتاح، فلو تُرك لـauto لحسم الاتجاه
   بالحرف نفسه — دورٌ مغلق. */
/* أول محرف قويّ — نفس ما يفعله dir="auto" في المتصفح.
   نحسبه بأنفسنا حين نحتاج القرار في JS لا في العرض وحده:
   صندوق الخيار يبدأ بحرف المفتاح، فلو تُرك لـauto لحسم الاتجاه
   بالحرف نفسه — دورٌ مغلق. */
export function dirOf(t){
  /* 🔴 تُسقط الرياضيات قبل البحث: في `\(\frac{1}{2}\)` أولُ محرفٍ
     قويّ هو `f` من `\frac` ⇒ ltr ⇒ optLabel تعطي A B C في مقرَّرٍ
     عربيّ — نقضٌ للقاعدة التي كُتبت لأجلها L_EN نفسها.
     وخيارٌ رياضيّ محضٌ يصير بلا محرفٍ قويّ ⇒ rtl ⇒ أ ب ج. وهو المطلوب. */
  const m = String(t || '').replace(TEX_RX, ' ').match(STRONG);
  return m ? (AR_RX.test(m[0]) ? 'rtl' : 'ltr') : 'rtl';
}

/* 🆕 b179 · فاصلُ القوائم: «،» في العربيّ لا «·» — قرارُ المالك (٢٣ أكتوبر). النقطةُ
   الوسطى تُقرأ صفراً هنديّاً (٠) بجوار أرقامنا، والشرطةُ «-» طرحاً قبل الرقم ومدىً بينه.
   والقائمةُ التي أوّلُ محرفٍ قويّ فيها لاتينيّ (إجاباتُ ورقةٍ إنجليزيّة · عنوانٌ إنجليزيّ)
   تبقى «·»: أرقامُها غربيّة، والفاصلةُ العربيّة بين كلماتٍ إنجليزيّة غريبةٌ عليها.
   🔑 والحكمُ `dirOf` نفسُه — فالقائمةُ الرقميّةُ المحضة بلا محرفٍ قويّ ⇒ rtl ⇒ «،»،
      وهي أحوجُ القوائم إليها. و`en` فاصلُها اللاتينيّ كما كتبه موضعُه (بعضُها بمسافتين). */
export const joinList = (parts, en = ' · ') =>
  parts.join(dirOf(parts.join(' ')) === 'ltr' ? en : '، ');

/* ظهرُ البطاقة الإنجليزيّة سطران: الترجمةُ العربيّةُ ثمّ المعنى
   الإنجليزيّ. والعقدُ في القاعدة حقلٌ واحد `الترجمة · التعريف` —
   فالبوّابةُ تردّ السطرَ الجديدَ داخل الحقول (فاصلا شاشة اللصق)،
   **والسطران عرضٌ لا تخزين.**

   🔑 ولماذا سطران لا سطرٌ واحد: `dirOf` تحكم بأوّل محرفٍ قويّ، فظهرٌ
      يبدأ بالعربيّة يصير `rtl` كلُّه، ويسكن التعريفُ الإنجليزيُّ داخل
      سطرٍ عربيّ. وثلاثةٌ تتبع ذلك قِيست: يُحاذى يميناً وهو إنجليزيّ ·
      وتقفز نقطتُه الأخيرة إلى أقصى اليسار (المحايدُ يأخذ اتّجاه
      الفقرة لا جملتَه) · وينعطف سطرُه الطويلُ من الجهة المعاكسة.
      ⇒ والشطرُ يجعل كلَّ سطرٍ **نصّاً خالصاً له اتّجاهُ نفسِه.**

   📌 والحَكَمُ اختلافُ الاتجاه لا وسمُ اللغة: `question_cards` لا تردّ
      `lang` أصلاً، فلو عُلّق الحكمُ عليه لانشقّ سلوكُ الشاشات —
      شاشةٌ تشطر وأختُها لا. **والعلّةُ المقصودةُ خلطُ خطَّين، فعليها
      يُعلَّق الحكم**: فاصلٌ بين عربيَّين يبقى كما كتبه مؤلّفُه.

   📌 والفاصلُ الأوّلُ وحدَه يُشطر — وما بعده يبقى في سطره.

   ⚠️ والعرضُ يتمّ بـ`unicode-bidi:plaintext` في css، وهي مكتوبةٌ
      أصلاً لهذا («نصٌّ بلغتين: كلُّ سطرٍ يأخذ اتجاهه من محتواه»).
      ⇒ **فمن نادى هذه في عنصرٍ خارج تلك القائمة رأى سطرين باتّجاهٍ
      واحد** — وهو نصفُ الإصلاح، وأسوأُ من تركه. */
export function backText(back){
  const b = String(back || '');
  const p = b.split(/\s*·\s*/);
  if(p.length < 2) return b;
  const head = p[0].trim();
  const tail = p.slice(1).join(' · ').trim();
  if(!head || !tail) return b;
  return dirOf(head) === dirOf(tail) ? b : head + '\n' + tail;
}

/* ── الملحقُ المعجميّ: قوسٌ ختاميٌّ فيه نقطتان (b138) ──
   «المضادّ» · «الجَمْع» · «المُفْرَد» · `Syn` · `Ant` — يكتبها المؤلّفُ في
   ذيل المعنى منذ أوّل بطاقة، **ولا حقلَ لها في الجدول** (`front` و`back`
   و`note` وحدها). فهي عُرفٌ في نصٍّ حرّ لا بنيةٌ في قاعدة.

   🔑 **والحَكَمُ النقطتان لا القوسُ — وهذا قِيس لا قُدِّر:** في القاعدة
      ٦٨٦ بطاقة، منها ٣٠١ ينتهي معناها بقوس، **و٥٢ من هذه ليست ملحقاً بل
      صُلبُ المعنى**: «من فتح القسطنطينية (١٤٥٣م) حتى اندلاع الحرب
      العالمية الأولى (١٩١٤م)». فلو أُخذ القوسُ دليلاً **لكُتم تاريخٌ هو
      الجوابُ نفسُه**. وباشتراط النقطتين: تُطابق ٢٤٩، وصفرُ مطابقةٍ كاذبة
      من نوع «٣:٠٠»، وصفرُ بطاقةٍ يبقى متنُها فارغاً.

   📌 **والقوسُ الأخيرُ وحدَه مرشَّح** (`\)\s*$`)، و`[^()]` تمنع تخطّيه
      إلى ما قبله ⇒ أقواسُ الرياضيّات في المتن («ت^(ن+١)») لا تُمسّ،
      ومعنًى ينتهي بقوسٍ بلا نقطتين يبقى كما كتبه مؤلّفُه.

   🔴 **وتُنادى قبل `backText` لا بعدها** — وبها تُسَدّ فجوةٌ نائمة:
      `backText` تشطر عند أوّل « · » إن اختلف اتّجاه الشطرين، **و٨٣ بطاقةً
      أوّلُ نقطتها داخل القوس الختاميّ**. ولم تسقط واحدةٌ بعدُ لأنّ لا
      لاتينيَّ في تلك الأقواس اليوم (قِيس: صفر) — فيومَ يُكتب `Syn` داخل
      قوسِ بطاقةٍ عربيّة ينشطر القوسُ ويتدلّى `(` وحدَه في آخر السطر.

   ⚠️ **ولا يُعاد تقطيعُ ما بداخله:** فواصلُه في القاعدة ثلاثة (`·` و`؛`
      و`|`) — فيُنقل بنصّه، ومن قطّعه كسر ما لم يُحصِه.
   📌 **والقوسان يسقطان في العرض** لا في المحفوظ: كانا فاصلاً بصريّاً
      فقيراً وقد صار للملحق سطرُه. والرسمُ وحدَه هو ما تغيّر.
   📌 **وصفوفُ القوائم لا تناديها** (`ed-bk` · `cd-b` · `pr-bk`): الصفُّ
      أداةُ تعرّفٍ لا سطحُ دراسة، والمؤلّفُ يريد أن يرى ما هو **مخزَّنٌ**
      بحروفه. والفصلُ حيث يُدرَس: وجها البطاقة. */
export function backMeta(back){
  const b = String(back || '');
  const m = b.match(/^([\s\S]*\S)\s*\(([^()]*:[^()]*)\)\s*$/);
  return m ? [m[1], m[2].trim()] : [b, ''];
}

/* أمثلةٌ متعدّدة في حقلٍ واحد: سطرٌ لكلّ مثال في المحرّر، أو مفصولةٌ
   بـ«؛» في اللصق الجماعي (حيث السطر محجوزٌ لصفٍّ كامل).
   مصدرٌ واحد تستعمله البطاقة واللعبة والمعاينة — فلا ثلاث قواعد تفترق. */
export function examples(note){
  return String(note || '')
    .split(/\r?\n|؛|\s\|\s/)
    .map(s => s.trim())
    .filter(Boolean);
}

/* 🔑 يُنتقى مرّةً لكلّ ظهور لا لكلّ رسم: فلو تغيّر المثال مع كلّ قلبةٍ
   لبدت البطاقة غير مستقرّة. والتنويع بين اللقاءات هو المقصود —
   فمثالٌ ثابت يُحفظ بنصّه، ويصير الطالب يتعرّف الجملة لا المفهوم. */
export function pickExample(note){
  const xs = examples(note);
  return xs.length ? xs[Math.floor(Math.random() * xs.length)] : '';
}

/* 🔊 ما الذي يُنطق في بطاقة، وعلى أيّ وجهٍ يقف زرُّه — أو null فلا زرّ.
   مصدرٌ واحد للجلسة والمعاينة، كـexamples أعلاه.

   🔑 ① اللغةُ وحدها لا تكفي حَكَماً: بطاقةٌ `lang='en'` قد يكون وجهها
        عربياً ومعناها إنجليزياً (معنًى ← كلمة). ⇒ يُنطق **الطرف
        اللاتينيّ** أيّهما كان، وإن لم يكن فيها لاتينيٌّ فلا زرّ.
        فزرٌّ لا يُنتج إلا نطقاً خطأً يُعلّم أنّ الأزرار تكذب.

   🔑 ② وموضعُ الزرّ يتبع موضعَ المنطوق:
        • المنطوقُ في الوجه (كلمة ← معناها) ⇒ الزرّ على **الوجه**.
          النطقُ هنا صفةُ المصطلح لا كشفٌ لجوابه — بل سماعُه قبل
          الاسترجاع يقوّي الترميزَ الصوتيّ، والمطلوبُ استرجاعُ المعنى.
        • المنطوقُ في الظهر (معنًى ← الكلمة) ⇒ الزرّ على **الظهر**
          وحده، وإظهارُه على الوجه **يُفشي الجواب**.
      📌 وهذا تدقيقٌ لقرار الملفّ `101` («يُسمع بعد الكشف») لا نقضٌ له:
         كُتب الحكمُ وحالةٌ واحدةٌ متصوَّرة، والقياسُ على بطاقةٍ حيّة
         أظهر أنّه يصحّ في اتّجاهٍ ويضرّ في الآخر.

   🔇 ③ وما بين قوسين يُسقَط من **المنطوق** لا من **المعروض**:
        «pride (n)» تُنطق «pride»، ويبقى نوعُ الكلمة على الشاشة كما
        كتبه المؤلّف. فالقارئ الآليّ ينطق القوسَ حرفاً، **والمحتوى لا
        يُشوَّه لأجل أداةٍ تقرؤه.** */
export function sayable(c){
  if(!c) return null;
  /* 🆕 b216 · والعربيةُ صوتُها ملفٌّ لا قارئُ الجهاز — عقدُ `101` في media.js: «ملفٌّ مرفوع ⇒ يُسمَع · لا ملفّ · عربية ⇒ لا زرّ». وكان هذا السطرُ
     يُسكتها **ولو حملت ملفّاً**، ولم يظهر لأنّ البطاقات كلَّها كانت بلا صوت (قِيس: ٠ من ٥٨١٢). وملفُّها صوتُ وجهها (`cardText` · `195`) ⇒ زرُّه
     على الوجه، ولا يكشف جواباً: المطلوبُ تذكُّرُ المعنى لا النطق (②). */
  if((c.lang || 'ar') === 'ar') return c.audio ? { text: String(c.front || ''), side: 'front' } : null;

  const clean = t => {
    const raw = String(t || '').replace(/\{\{\s*\}\}/g, ' ');
    const cut = raw.replace(/[([][^)\]]*[)\]]/g, ' ').replace(/\s+/g, ' ').trim();
    /* ولو لم يبقَ شيء — كأن يكون النصُّ كلُّه بين قوسين — فالأصلُ أولى
       من الصمت: نطقٌ فيه زيادةٌ خيرٌ من زرٍّ لا يقول شيئاً. */
    return cut || raw.replace(/\s+/g, ' ').trim();
  };

  const f = clean(c.front);
  if(f && dirOf(f) === 'ltr') return { text: f, side: 'front' };
  const b = clean(c.back);
  return b && dirOf(b) === 'ltr' ? { text: b, side: 'back' } : null;
}

/* 🔊 أزرارُ النطق — بناءً وربطاً في موضعٍ واحد، تستعملهما شاشةُ الطالب
   ومعاينةُ المؤلّف (ثابت ⑨). وكانتا منسوختين في الملفّين فوُحِّدتا هنا.

   🔑 وأين يقف الزرّ: **بجوار الكلمة في سطرها** لا في شريطٍ فوقها.
      والحجّة أنّ النطق صفةُ هذه الكلمة بعينها — فإبعادُه عنها يُنفق
      من انتباه الطالب في وصل الزرّ بما يخصّه، وهو الحِمل الدخيل بعينه.

   ⚠️ والاتجاه يُؤخذ من النصّ لا من الصفحة: الصفحة rtl، والمصطلح
      الإنجليزيّ ltr. فلولا dir على السطر لوقع الزرُّ **يسار** الكلمة
      — أي قبلها في ترتيب القراءة. */

/* 🆕 b226 · و`name` حيث يتكرّر الزرّ (صفوفُ قائمة المؤلّف): قارئُ الشاشة يسمع الوصفَ وحده، وعشرون «نُطق» في صفحةٍ
   لا يُفرَّق بينها — حكمُ «إزالة مقابل البند ٣» (الهويّة اللغويّة §١٣ ④). والبطاقةُ الواحدة لا تحتاجه فلا تمرّره.
   ⚠️ و`escA` لا `esc`: الاسمُ نصُّ مؤلّفٍ يسكن سمة، وتنصيصٌ فيه يُغلقها. */
export function sayGroup(c, name){
  if(!c) return '';
  const lab = t => name ? `${t}: ${name}` : t;
  const btn = (code, label, aria) =>
    `<button class="bf-say" data-say="${code}" title="${escA(lab(aria))}" aria-label="${escA(lab(aria))}"
      >${svg('speak')}${label ? `<span class="bf-say-t">${esc(label)}</span>` : ''}</button>`;
  const wrap = s => `<span class="bf-say-grp">${s}</span>`;

  /* الملفُّ المرفوع يسبق القراءةَ الآلية **ويُغني عنها**: صوتُ إنسانٍ
     مضمون، ولا معنى لعرض تقريبٍ بجواره يزاحمه. */
  if(c.audio) return wrap(btn('audio', null, 'نُطق'));

  const acc = accents(c.lang || 'en');
  if(!acc.length) return '';
  const NAME = { 'en-gb': 'نُطق بريطانيّ تقريبيّ', 'en-us': 'نُطق أمريكيّ تقريبيّ' };
  return wrap(acc.map(a => btn(a.code, a.label, NAME[a.code] || 'نُطق تقريبيّ')).join(''));
}

/* يُربط بعد كلّ رسم — العناصر تُبنى من جديد في كلّ قلبة.
   ⚠️ و stopPropagation لازمة: النقر على البطاقة يقلبها، وزرٌّ يُسمع
      ثمّ يقلب يُفقد المستمعَ ما جاء يسمعه. */
export function bindSay(root, c, say){
  root.querySelectorAll('[data-say]').forEach(b => b.onclick = e => {
    e.stopPropagation();
    const code = b.dataset.say;
    const ok = code === 'audio' ? playAudio(c.audio) : speak(say.text, code);
    if(!ok) toast('تعذّر النطق على هذا الجهاز');
    /* 🆕 b226 · وملفٌّ لا يُحمَّل يُقال (`playAudio` تعيد عنصرَه): صوتٌ لا يُسمع بلا كلمةٍ يُظنّ سماعةً معطّلة */
    else if(ok instanceof HTMLMediaElement)
      ok.addEventListener('error', () => { if(!ok.dataset.gone) toast('تعذّر تشغيل الصوت'); }, { once: true });
    /* 🆕 b304 · وحدثٌ بعد النطق لمن يتبعه بعينه (إضاءةُ المقاطع في `cards_page.js`) — لا يمسّ الصوتَ نفسَه */
    if(ok) b.dispatchEvent(new CustomEvent('said', { detail: ok }));
  });
}

/* حرف الخيار: المخزَّن إن وُجد (i · ii · iii) وإلا يُشتقّ من اتجاهه */
export const optLabel = (o, i) =>
  (o?.label && String(o.label).trim())
  || (dirOf(o?.body) === 'rtl' ? (L[i] || '') : (L_EN[i] || ''));

/* 🔑 مصدرها الحقيقي item_kinds في القاعدة (13_item_kinds.sql) — هذه نسخةٌ
   ثابتة لواجهة الطالب لتفادي نداء شبكةٍ إضافي عند فتح كل درس. أُبقيت
   يدوية عمداً حتى الآن، فإن أُضيف نمطٌ سادس عشر يوماً ولم يُحدَّث هنا،
   يظهر بأيقونة '•' — لا يكسر شيئاً، لكنه صامتٌ وجب أن يُرى:
   الإصلاح الجذريّ (قراءةٌ من item_kinds مباشرة) مؤجَّلٌ لا مقرَّر.

   🆕 b106 · وكانت إيموجي (📄 🎬 🎧 …) فصارت متجهاتٍ من `ICO`. والحجّة
   مكتوبةٌ عند `ICO` منذ كُتبت: **الإيموجي يرسمه نظام التشغيل**، فوزنُه
   يختلف بين المنصّات وينكسر الصفّ، ولونُه مخبوزٌ في المحرف فلا يتبع
   السِمة ولا حالةَ البند — وهو خارج عائلات المعنى الخمس كلِّها.
   ⚠️ والبديلُ عند نمطٍ مجهول يبقى '•' نصّاً: `ICONS[k] || '•'` منتشرةٌ
   في ثلاثة مواضع، والفراغُ فيها يُسقط الصفّ بلا صوت.
   📌 **وتُبنى تحت `ICO` لا هنا** — فهي مشتقّةٌ منها، ومصدرٌ واحد لرسمٍ
   واحد. وموضعُ التعليق هنا لأنّ القارئ يبحث عنها مع `KINDS`. */
export let ICONS;

export const KINDS = { pdf:'ملف للقراءة', video:'شرح مرئي', audio:'مقطع صوتي',
                       image:'صورة', link:'مرجع خارجي', text:'نص',
                       quiz:'اختبار', recording:'تسجيل صوتي',
                       mindmap:'خريطة ذهنية', infographic:'إنفوجرافيك',
                       slides:'شرائح عرض', worksheet:'ورقة عمل',
                       simulation:'محاكاة تفاعلية' };
/* 🆕 b271 · وأسماؤها في المادّة الإنجليزيّة (`enSubject` أدناه) — بالمفاتيح نفسِها، فنمطٌ جديدٌ يُضاف إلى الاثنين معاً،
   وما غاب هنا يعود إلى العربيّ لا إلى الفراغ (`KINDS_EN[k] || KINDS[k]`) */
export const KINDS_EN = { pdf:'Reading file', video:'Video lesson', audio:'Audio clip',
                          image:'Picture', link:'Outside link', text:'Reading text',
                          quiz:'Quiz', recording:'Voice recording',
                          mindmap:'Mind map', infographic:'Infographic',
                          slides:'Slides', worksheet:'Worksheet',
                          simulation:'Simulation' };

/* 🆕 b281 · **اسمُ الاختبار كما يُعرض على الطالب** — قرارُ المالك (١٢ ديسمبر): «لا داعي لكلمة diagnostic او تشخيصي، تكفي كلمة
   اختبار او quiz». والعنوانُ المحفوظُ في القاعدة باقٍ كما كُتب («الاختبار التشخيصي» يكتبه المحرّرُ والاستيراد)، فهذا عرضٌ لا كتابة:
   العنوانُ الجاهز يصير «الاختبار» أو «Quiz» بلسان الصفحة، وما كتبه مؤلّفُه يبقى بنصّه وتسقط منه الكلمةُ وحدها
   («الاختبار التشخيصي: الأحماض…» ⇐ «الاختبار: الأحماض…»). ⚠️ و«التشخيص» نفسُه — سببُ الخطأ وعلاجُه — ليس اسمَ اختبار، فلا يُمسّ */
export const quizName = (t, en = false) => {
  const s = String(t || '').replace(/(الاختبار)\s+التشخيصي[ُّ]*/g, '$1').replace(/(اختبار)\s+تشخيصي[ٌّ]*/g, '$1').trim();
  return en && /^(ال)?اختبار$/.test(s) ? KINDS_EN.quiz : s;
};

/* ── تحويلات نصية ── */
export const esc  = s => String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;");

/* 🆕 b135 · نصٌّ يسكن **داخل سمة** لا في متن HTML. وesc لا يمسّ
   علامة التنصيص — وهي ما يُغلق السمة: فمتنٌ فيه " يكسر الوسم.
   ⚠️ وهذه فجوةٌ قائمةٌ لا مُحدَثة: نحو عشرين موضعاً اليوم تكتب
      `title="${esc(…)}"`، وكلُّها معرَّضةٌ لنصٍّ فيه تنصيص —
      وواحدٌ منها (editor_items.js) يُصلحها بيده. وتوسيعُ esc نفسِها
      أصحُّ وأوسع: ٥١٢ نداءً تُراجَع، وليس هذا بناءَ الصورة.
   ⇒ فالأداةُ هنا باسمٍ يُطلَب، والفجوةُ مكتوبةٌ في STATE لتُرى. */
export const escA = s => esc(s).replace(/"/g, "&quot;");
export const AR   = n => String(n).replace(/[0-9]/g, d => "٠١٢٣٤٥٦٧٨٩"[+d]);
export const mmss = s => { const m=Math.floor(s/60), x=s%60; return m+":"+(x<10?"0":"")+x; };
/* 🆕 b240 · تاريخُ اليوم بصيغة حقل التاريخ (`YYYY-MM-DD`) بتوقيت الجهاز — حدٌّ أعلى لحقول الميلاد (207).
   و`en-CA` لأنّها تكتب هذه الصيغةَ بعينها؛ والحارسُ الحقّ في القاعدة بتوقيت الرياض. */
export const todayIso = () => new Date().toLocaleDateString('en-CA');
/* 🆕 b240 · حارسُ تاريخ الميلاد في الواجهة — بنصّ حارس القاعدة (`set_my_birthdate`) وحدودِه: لا مستقبل، والعمرُ ٤–١٠٠.
   🔑 **ولازمٌ لا زينة:** في التسجيل بلا جلسة يُختم التاريخُ عند أوّل دخول (`sealBirth`) — فتاريخٌ يردّه الحارسُ يومئذٍ
      يُمحى ويضيع الحقلُ الإجباريّ بصمت. فيُردّ هنا قبل أن يُنشأ الحساب. ⇒ نصُّ المشكلة أو `null`. */
export const birthProblem = d => {
  if(!d) return 'تاريخ الميلاد مطلوب';
  if(d > todayIso()) return 'تاريخ الميلاد لا يكون في المستقبل';
  const [y, m, day] = d.split('-').map(Number), t = new Date();
  const age = t.getFullYear() - y - ((t.getMonth() + 1 < m || (t.getMonth() + 1 === m && t.getDate() < day)) ? 1 : 0);
  return age < 4 || age > 100 ? 'تاريخ الميلاد خارج المدى المقبول' : null;
};
/* 🆕 b319 · حقلُ كلمة المرور بعينٍ تُظهرها — ملاحظةُ مراجعة ١٧ ديسمبر: «لا زرّ لإظهار كلمة المرور».
   🔑 وعلّتُه على الهاتف أوضح: لوحةُ مفاتيحٍ صغيرة وحروفٌ تُخفى فور كتابتها، فيُخطئ الطالبُ ولا يرى خطأه
      حتّى يُردّ الدخول. فالعينُ تقصّر الطريق إلى الخطأ لا تُضعف الحماية — الإظهارُ بيد صاحبها ولا يُحفظ.
   📌 والحقلُ بمعرّفه نفسِه: كلُّ من قرأ `#pw` أو `#pfPw` يقرؤه كما كان، والزرُّ أخٌ له لا غلافٌ يغيّر قيمته.
   📌 والزرُّ `type="button"` لا إرسال، و`aria-pressed` تقول حالَه لقارئ الشاشة، والوصفُ يتبدّل معه.
   ⚠️ و`wirePw` تُنادى بعد رسم الشاشة — النصُّ وحده لا يربط نقرة. */
export function pwField(id, ph, ac, cls = ''){
  return `<div class="pw-wrap"><input type="password" id="${id}"${cls ? ` class="${cls}"` : ''} placeholder="${ph}" autocomplete="${ac}"><button type="button" class="pw-eye" data-pw="${id}" aria-pressed="false" aria-label="إظهار كلمة المرور">${svg('eye')}</button></div>`;
}
export function wirePw(root = document){
  root.querySelectorAll('.pw-eye').forEach(b => b.onclick = () => {
    const i = document.getElementById(b.dataset.pw); if(!i) return;
    const show = i.type === 'password';
    i.type = show ? 'text' : 'password';
    b.setAttribute('aria-pressed', String(show));
    b.setAttribute('aria-label', show ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور');
    /* و`unpublish` هي العينُ مشطوبةً (راجع ICO) — فلا رسمَ ثالثاً لها */
    b.innerHTML = svg(show ? 'unpublish' : 'eye');
    i.focus();
  });
}
/* والعمرُ بمعدوده: «٨ سنوات» · «١١ سنة» — العددُ يحكم المعدود. وبينهما مسافةٌ لا تنكسر: على الهاتف
   انكسر السطرُ بين «٨» و«سنوات» (قِيس باللقطة) فقُرئ الرقمُ وحده */
/* 🆕 b313 · حقلُ التاريخ بثلاث قوائم: اليوم ثمّ الشهر ثمّ السنة، بأسماء الشهور والأرقام الهنديّة.
   ملاحظةُ مراجعة ١٦ ديسمبر: `<input type="date">` يرسمه المتصفّح بلغة جهازه لا بلغة الصفحة — فرآه الطالبُ
   «03/14/2010» بترتيبٍ أمريكيّ وأرقامٍ لاتينيّة في صفحةٍ عربيّة كلُّها. ولا سبيلَ إلى تعريبه: `lang` لا يحكمه.
   🔑 **والقيمةُ حيث كانت:** حقلٌ مخفيّ بالمعرّف نفسِه يحمل `YYYY-MM-DD` أو فراغاً — فكلُّ من قرأ `.value`
      (التسجيل · شاشةُ الصفّ · الملفّ) يقرأ كما كان، و`birthProblem` تحرسه كما كانت.
   📌 والسنواتُ من عمر ٤ إلى ١٠٠ — حدودُ `birthProblem` نفسُها، فلا تُعرض سنةٌ يردّها الحارس.
   📌 واليومُ الذي لا يقع في الشهر المختار يُعطَّل (٣١ في أبريل)، فلا يُركَّب تاريخٌ لا وجود له.
   ⚠️ والحقلُ المخفيّ لا يقبل التركيز: من أراد ردَّ الطالب إليه نادى `focusDateField`. */
const MONTHS = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
const pad2 = n => String(n).padStart(2, '0');
export function dateField(id, iso = '', cls = ''){
  const [y, m, d] = (iso || '').split('-'), Y = new Date().getFullYear();
  const opt = (v, t, on) => `<option value="${v}"${on ? ' selected' : ''}>${t}</option>`;
  const c = cls ? ` class="${cls}"` : '';
  return `<span class="dt3" data-for="${id}">
    <select${c} aria-label="اليوم">${opt('', 'اليوم')}${Array.from({ length: 31 }, (_, i) => opt(pad2(i + 1), AR(i + 1), d === pad2(i + 1))).join('')}</select>
    <select${c} aria-label="الشهر">${opt('', 'الشهر')}${MONTHS.map((t, i) => opt(pad2(i + 1), t, m === pad2(i + 1))).join('')}</select>
    <select${c} aria-label="السنة">${opt('', 'السنة')}${Array.from({ length: 97 }, (_, i) => Y - 4 - i).map(v => opt(v, AR(v), y === String(v))).join('')}</select>
    <input type="hidden" id="${id}" value="${iso || ''}"></span>`;
}
const syncDate = w => {
  const [ds, ms, ys] = w.querySelectorAll('select'), y = +ys.value || 2000, m = +ms.value;
  const last = m ? new Date(y, m, 0).getDate() : 31;
  [...ds.options].forEach((o, i) => { if(i) o.disabled = i > last; });
  if(+ds.value > last) ds.value = '';
  w.querySelector('input').value = ds.value && ms.value && ys.value ? `${ys.value}-${ms.value}-${ds.value}` : '';
};
export function setDateField(id, iso){
  const w = document.querySelector(`.dt3[data-for="${id}"]`);
  if(!w || !iso) return;
  const [y, m, d] = iso.split('-'), [ds, ms, ys] = w.querySelectorAll('select');
  ys.value = y; ms.value = m; ds.value = d; syncDate(w);
}
export const focusDateField = id => document.querySelector(`.dt3[data-for="${id}"] select`)?.focus();
document.addEventListener('change', e => { const w = e.target.closest?.('.dt3'); if(w) syncDate(w); });

export const yearsText = n => `${AR(n)} ${n >= 3 && n <= 10 ? 'سنوات' : 'سنة'}`;
/* 🆕 b250 · اسمُ مستوى المكتبة كما يُعرض: «R1 · Pre-A1» ⇐ «R1 (Pre-A1)» (قرارُ المالك على لقطة الرفوف · ١٨ نوفمبر).
   الطبقةُ (R1) هي المستوى، ودرجةُ الإطار الأوروبيّ (Pre-A1) شرحٌ له — والقوسان يقولان ذلك، والنقطةُ تجعلهما اسمين متساويين.
   📌 والاسمُ في القاعدة باقٍ بنقطته: هو اسمُ المقرّر في المحرّر والتحليلات، والقوسان عرضٌ في شاشات المكتبة وحدها.
   ⚠️ وما لا نقطةَ فيه يعود كما هو — فمستوًى بلا درجةٍ لا يُكسى قوسين فارغين. */
export const levelText = s => String(s ?? '').replace(/^\s*(.+?)\s*·\s*(.+?)\s*$/, '$1 ($2)');

/* ── الترويسة ── */
/* 🆕 b163 · عنوانُ index.html كما كُتب هناك — تعود إليه head() حين تخلو
   الشاشة من عنوان. يُقرأ مرّةً عند التحميل، فلا نسخةَ ثانيةً تُكتب هنا. */
const SITE_TITLE = document.title;

export function head(t, s, hero, tag){
  /* البوابة وحدها تُخفي الترويسة. وإزالة الصنف هنا لا في كل شاشة:
     head() تُستدعى في كل عرض، فهي المكان الوحيد الذي لا يُنسى.
     🔓 b139 · وسقط `add("screen")` الذي أضافه b95. كان قارئُه قاعدةً
        واحدة في base.css تُخفي تذييلَ الخصوصية **خارج** البوّابة، وقد
        انقلبت إلى `body.gate .site-foot` تُظهره **في** البوّابة —
        فلم يبقَ لـ`screen` قارئٌ في شيفرةٍ ولا نمط (قِيس على
        `js/` و`css/` و`*.html`). **وصنفٌ يُكتب ولا يُقرأ يُرفع، فبقاؤه
        يُوهم القارئَ بعد سنةٍ أنّ له حكماً في مكانٍ ما.**
        والتعليل كاملاً عند `.site-foot` في base.css. */
  document.body.classList.remove("gate");
  const b = document.getElementById("brand"), h = document.getElementById("head");
  b.classList.toggle("hero", !!hero);
  /* 🆕 b172 · والعنوانُ والوصفُ `dir="auto"` كبرواز السياق تحتهما
     (`head-tag` · `b163`) — **وكانا وحدَهما بلا اتجاه في صفٍّ واحد.**
     🔑 وموضعُها هنا لا في كلّ شاشة: `head()` ممرٌّ إجباريّ، وأربعُ موادّ
        من عشرين لاتينيّةُ الاسم (`English` · `French` · `IELTS` ·
        `Reading Comprehension` — قِيس ٢٢ أكتوبر)، وعنوانُ الدرس يصل
        هنا من القاعدة كما كتبه مؤلّفه.
     📌 وتُكتب في كلّ نداء لا مرّةً عند الإقلاع: الوسمُ يُقرأ من المحتوى،
        وشاشةٌ عربيّةٌ تخلف إنجليزيّةً تُعيد الحكمَ لنفسها. */
  h.dir = "auto";
  h.textContent = t || "";
  h.style.display = t ? "" : "none";
  /* ⚠️ والوصفُ يُخفى حين يغيب لا يُفرَّغ: ‎.sub‎ فيها ‎margin-top‎،
     فالفارغُ يحجز حشوَه في صدر كلّ شاشةٍ بلا وصف. وهو نظيرُ ‎.bare‎
     أدناه: لا يُحجز فراغٌ لمحتوًى غير موجود. */
  const sb = document.getElementById("subhead");
  sb.dir = "auto";
  sb.textContent = s || "";
  sb.style.display = s ? "" : "none";
  /* شاشةٌ بلا عنوان ولا وصف كانت تحجز ٢٤px حشواً فارغاً — و.bare تُلغيه.
     والتبديل هنا لا في كل شاشة: head() ممرٌّ إجباريّ لا يُنسى. */
  /* 🆕 b139 · بروازُ السياق في طرف صفّ العنوان — وسيطٌ رابعٌ اختياريّ.
     يحمل «أين أنا» (اسمَ المادة مثلاً) فيُغني عن سطرٍ ثالث تحت العنوان.
     🆕 ويقبل **واحداً أو عدّة**: شاشةُ الدروس تحمل المادة والمستوى معاً،
        فيستوي السطرُ واحداً بدل عنوانٍ وسطرٍ تحته.
     ⚠️ و`hidden` لا تفريغٌ وحده: البروازُ له حشوٌ وحدّ، فالفارغُ يبقى
        مستطيلاً صغيراً يُقرأ عطلاً. وتعليلُه نظيرُ `.sub` أعلاه.
     📌 و`textContent` لا `innerHTML`: الأسماءُ تأتي من القاعدة. */
  const tg = document.getElementById("headtags");
  /* 🆕 b163 · خرجت القائمة من `if(tg)`: عنوانُ التبويب أسفلُ يقرؤها أيضاً */
  const list = (Array.isArray(tag) ? tag : [tag]).filter(Boolean);
  if(tg){
    tg.replaceChildren(...list.map(x => {
      const e = document.createElement("span");
      e.className = "head-tag"; e.dir = "auto"; e.textContent = x; return e;
    }));
    tg.hidden = !list.length;
  }
  /* ⚠️ و`bare` لا تقرأ البرواز: شاشةٌ بلا عنوانٍ ولا وصفٍ لا برواز
     لها أصلاً — فالبروازُ سياقُ عنوانٍ لا بديلٌ عنه. */
  h.closest("header")?.classList.toggle("bare", !t && !s);
  /* 🆕 b163 · وعنوانُ التبويب يتبع الشاشة — من هنا لا من كلّ شاشة.
     كان `<title>` واحداً في المنصّة كلّها، فالتبويباتُ المفتوحة متشابهة
     وسجلُّ المتصفّح سطرٌ واحدٌ يتكرّر. ⇒ «العنوان · المادة — بيان».
     📌 الأخصُّ أوّلاً: التبويبُ الضيّق يُقصّ من آخره، فيبقى ما يميّزه.
     📌 والبروازُ الأوّل وحده: هو المادة حيث وُجد، والثاني (المستوى)
        يُطيل السطرَ ولا يميّز تبويباً من تبويب.
     🔑 **ويرث تحفُّظَ الترويسة لأنّه يُبنى من نصّها نفسه:** ما أخفته
        (اسمُ المحطّة في التسكين · b142) لا يظهر في التبويب ولا في السجلّ.
     ⚠️ وشاشةٌ بلا عنوان (البوّابة · هيكلٌ ينتظر) تعود إلى SITE_TITLE. */
  /* 🆕 b179 · والفاصلُ «،» (والتعليلُ عند `joinList`) — ودرسٌ إنجليزيّ في مادّته يبقى «·» */
  document.title = t ? joinList([t, list[0]].filter(Boolean)) + " — بيان"
                     : SITE_TITLE;
  syncBand();   // 🆕 b313 · عنوانُ الحزام — والتعليلُ عند `syncBand`
}

/* ── انقطاعُ الاتصال ──
   🆕 b338 · حين لا يبلغ `fetch()` الخادمَ يرمي المتصفّحُ خطأً نصُّه من صنعه: «Failed to fetch» (Chrome · Edge) ·
   «NetworkError when attempting to fetch resource.» (Firefox) · «Load failed» وأخواتها (Safari). وsupabase-js تمرّره
   كما هو (الجلسة) أو تسبقه بـ«TypeError: » (القاعدة) أو تُبدله بـ«Failed to send a request to the Edge Function»
   (الدوالّ الطرفيّة) — فكان الطالبُ يقرؤه إنجليزيّاً جافّاً تحت «تنبيه» في البوّابة (لقطةُ المالك · ٢١ ديسمبر).
   🔑 **والعلاجُ عند المصبّ لا في المكتبة:** `errBox` و`toast` وصناديقُ البوّابة ومُخبِرو الشاشات يمرّون بـ`plainErr`،
      والخطأُ نفسُه لا يُمسّ — مكتبةُ الجلسة تعيد المحاولة بحسب صنفه، وتبديلُ رسالته في `fetch` مُلتفٍّ يعبث بما لا نملك.
      ويبقى الأصلُ بحرفه في الطرف (`console.warn`) لمن يشخّص.
   📌 **والرسالةُ اثنتان:** `navigator.onLine === false` يقينُ الانقطاع، وغيرُه احتمال (شبكةٌ بلا إنترنت · نطاقٌ محجوب ·
      خادمٌ لا يردّ) — فيُقال «ربما» كما قيلت في «ربما تكون المشكلة في الاتصال» (b105) لا جزماً يكذب أحياناً.
   📌 **والنصُّ الخامُ وحدَه ⇒ جملةٌ تامّة** (ما وقع وما يُفعل). **وبعد سياقٍ** («تعذّر حفظ الاسم — Failed to fetch»)
      **⇒ السببُ وحده**، فالسياقُ قال ما تعذّر. واللسانُ ما مرّره النداء، وإلّا فلسانُ ما قبله: لاتينيٌّ بلا عربيّ ⇒ إنجليزيّة.
   ⚠️ **والمطابقةُ بالنصّ هشّة** (كما في `upMsg` · upload.js): متصفّحٌ يغيّر صياغته يعيد الخامَ — فيُرى ولا يُكذَب. */
const NET_RX = /(?:\b(?:TypeError|FetchError|AuthRetryableFetchError)\s*:\s*)?(?:Failed to fetch|NetworkError when attempting to fetch resource|Load failed|Network request failed|The network connection was lost|The Internet connection appears to be offline|Could not connect to the server|A server with the specified hostname could not be found|Failed to send a request to the Edge Function)\.?/i;
const NET_SAY = {
  ar: { off: ['انقطع اتصالك بالإنترنت. يمكنك إعادة المحاولة حين يعود.', 'انقطع اتصالك بالإنترنت'],
        on:  ['تعذّر الوصول إلى بيان، وربما تكون المشكلة في الاتصال. يمكنك إعادة المحاولة بعد قليل.', 'ربما تكون المشكلة في الاتصال'] },
  en: { off: ['You’re offline. You can try again once you’re back online.', 'you’re offline'],
        on:  ['Couldn’t reach Bayan. The connection may be the problem, so you can try again in a moment.', 'the connection may be the problem'] },
};
const netSay = lang => NET_SAY[lang === 'en' ? 'en' : 'ar'][navigator.onLine === false ? 'off' : 'on'];
export const isNetErr = e => NET_RX.test(typeof e === 'string' ? e : e?.message || '');
export function plainErr(m, lang){
  const s = typeof m === 'string' ? m : String(m?.message ?? m ?? '');
  const x = s.match(NET_RX);
  if(!x) return s;
  console.warn('[بيان · الاتصال]', m);
  const before = s.slice(0, x.index).trim();
  lang ||= before && /[A-Za-z]/.test(before) && !AR_RX.test(before) ? 'en' : 'ar';
  const [full, cause] = netSay(lang);
  return before ? s.slice(0, x.index) + cause + s.slice(x.index + x[0].length) : full;
}

/* ── إشعار عابر ── */
/* 🆕 b271 · و`lang` لإشعارٍ إنجليزيّ (`'en'`): الحاويةُ يمنى في إطار المنصّة، فجملةٌ إنجليزيّةٌ فيها تُحاذى يميناً وتقفز
   نقطتُها الأخيرة إلى أقصى اليسار (فخُّ المحايد · `dirOf` أعلاه). ⚠️ ولا `dir="auto"` للجميع: إشعارٌ عربيٌّ يبدأ باسمٍ
   لاتينيّ كان سينقلب — فاللسانُ يقوله من كتب الجملة لا أوّلُ محرف. ويُردّ في كلّ نداء: الحاويةُ واحدةٌ للإشعارات كلِّها */
/* 🆕 b338 · وكلُّ إشعارٍ يمرّ بـ`plainErr` — فـ`toast(error.message)` في عشرات المواضع تقول الاتصالَ بلا تعديلها واحداً واحداً.
   ورسالةُ الاتصال أطولُ من إشعارٍ عابر فتبقى خمسَ ثوانٍ لا ثلاثاً. */
export function toast(m, lang){
  const t = document.getElementById("toast");
  if(lang === 'en'){ t.dir = 'ltr'; t.lang = 'en'; }
  else { t.removeAttribute('dir'); t.removeAttribute('lang'); }
  const net = isNetErr(m);
  t.textContent = net ? plainErr(m, lang === 'en' ? 'en' : undefined) : m;
  t.classList.add("show");
  setTimeout(()=>t.classList.remove("show"), net ? 5000 : 2800);
}

/* ── تنسيق خفيف: **غامق** _مائل_ __مسطَّر__ + رياضيات ──
   يُهرَّب النصّ أولاً ثم تُستبدل العلامات — فلا يدخل HTML من
   المؤلّف إطلاقاً. تغطية ما يحتاجه التعليم بلا سطح هجوم.
   🔑 و fmt تبقى **متزامنة ولا ترسم**: تُخرج نائباً نصُّه هو المصدر،
      والرسم يقع في mathBoot. لأنها تُستدعى داخل قوالبَ نصّية في
      عشرات المواضع، وجعلها async يهدم كلّ موضعٍ تُبنى فيه شاشة. */
export function fmt(s){
  const keep = [];

  /* ① اخطف الرياضيات أولاً — فـ_ و^ فيها معنىً آخر:
     fmt تجعل _نص_ مائلاً، و`_` في LaTeX هو الأسّ السفليّ. */
  const held = String(s==null?"":s).replace(TEX_RX, (m, inl, dsp) => {
    keep.push({ tex: inl ?? dsp, blk: dsp != null });
    return "\u0000" + (keep.length - 1) + "\u0000";
  });

  /* ② نسّق ما بقي — بلا تغييرٍ عمّا كان */
  const out = esc(held)
    .replace(/\*\*([^*\n]+)\*\*/g, '<b>$1</b>')
    .replace(/__([^_\n]+)__/g,        '<u>$1</u>')
    .replace(/_([^_\n]+)_/g,          '<i>$1</i>')
    .replace(/\n/g, '<br>');

  /* ③ أعِدها نائباً — والمصدر في النصّ لا في سمة data:
     esc لا تُهرّب علامة الاقتباس، وسمةٌ تحملها تنكسر.
     ⇒ وإن تعذّر تحميل المكتبة بقي المصدر مقروءاً، ولم تُترك
       للطالب فجوةٌ بيضاء في سؤالٍ أثناء اختبار. */
  return out.replace(/\u0000(\d+)\u0000/g, (_, i) => {
    const { tex, blk } = keep[i];
    /* اللفّ هنا لا في يد المؤلّف: \alwaysar نطاقٌ لا أمر، وما يقع
       خارج قوسيها لا يُترجم ولو جاوره. ⇒ التعبير كلُّه لفّةٌ واحدة. */
       /* لا تلفّ إن صرّح المؤلّف بأيٍّ من الشكلين — لفَّ صريحاً أو تركاً
       صريحاً. والقاعدة ثابتة لا تقرأ عَلَماً ولا مادة: دالّةٌ نقيّة
       ناتجُها من نصّها وحده. */
    const body = (MATH_AR && !/\\(alwaysar|en)\b/.test(tex)) ? `\\alwaysar{${tex}}` : tex;
    const src  = blk ? `\\[${body}\\]` : `\\(${body}\\)`;
    return `<span class="tex${blk ? ' blk' : ''}">${esc(src)}</span>`;
  });
}
/* ── الوسائط ──
   صنفان لا صنف، ولكلٍّ حارسه:
     مفتاحٌ من مخزننا (audio/…) ⇒ موثوقٌ ببنائه — نحن صنعنا الرابط
     رابطٌ خارجيّ (https://…)   ⇒ يمرّ بالقائمة البيضاء كما كان
   ⚠️ ولم نُضف نطاق تخزيننا إلى SAFE عمداً: لو فعلنا، لقُبل أيّ رابط
      Supabase مكتوبٍ يدوياً — مخزنٌ آخر أو مشروعٌ آخر. */
const SAFE = /^https:\/\/(drive\.google\.com|lh3\.googleusercontent\.com|www\.youtube\.com|youtu\.be|i\.imgur\.com)\//;

// يُعرض للمؤلّف حتى لا يضع مصدراً يُحجب صامتاً
export const SAFE_HOSTS = 'مفتاح المخزن (audio/…) · أو Google Drive · YouTube · imgur';

/* المصدر الصالح للعرض — أو null.
   الحارس الوحيد لكل الوسائط: نقطةٌ واحدة تُراجَع وتُختبر. */
export function srcOf(v){
  if(!v) return null;
  if(/["'<>]/.test(v)) return null;        // لا محرفٍ يكسر سمة HTML
  if(isManaged(v))     return mediaUrl(v); // مفتاح
  return SAFE.test(v) ? v : null;          // رابط خارجيّ
}

/* 🆕 b170 · الفيديو — حارسُه أخو srcOf، ولا يُضمِّن رابطَ المعلّم كما هو:
   يُستخرج منه **معرّفُ المقطع وحده** (YouTube: أحدَ عشرَ حرفاً · Drive: معرّفُ
   الملفّ)، ثمّ نبني نحن رابطَ التشغيل وصورتَه — فلا يصل إلى الصفحة حرفٌ لم نكتبه.
   🔑 YouTube من `youtube-nocookie`: لا ملفّاتِ تتبّعٍ قبل التشغيل — والطلابُ قاصرون.
   🔑 ويُقبل ما يلصقه المعلّمُ فعلاً: watch?v= · youtu.be · shorts · embed · live ·
      ‏m. وبلا www، ووقتُ البدء (t=90 · t=1m30s). وكان SAFE لا يعرف إلا www ⇒
      رابطٌ صحيحٌ من الهاتف يُرفض صامتاً.
   ⇒ { embed, poster } أو null. */
export const VIDEO_HOSTS = 'YouTube · Google Drive';
const YT_HOST = /^(?:www\.|m\.)?(?:youtube\.com|youtube-nocookie\.com)$/;
export function videoOf(v){
  let u;
  try { u = new URL(String(v || '').trim()); } catch(e){ return null; }
  if(!/^https?:$/.test(u.protocol)) return null;   // والرابطُ المبنيُّ https دائماً
  const h = u.hostname.toLowerCase();

  let id = null;
  if(h === 'youtu.be') id = u.pathname.slice(1).split('/')[0];
  else if(YT_HOST.test(h))
    id = u.pathname === '/watch' ? u.searchParams.get('v')
       : (u.pathname.match(/^\/(?:shorts|embed|live|v)\/([^/]+)/) || [])[1];
  if(id){
    if(!/^[A-Za-z0-9_-]{11}$/.test(id)) return null;
    const t = ytStart(u.searchParams.get('t') || u.searchParams.get('start'));
    return { embed: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`
                    + (t ? `&start=${t}` : ''),
             poster: `https://i.ytimg.com/vi/${id}/hqdefault.jpg` };
  }

  if(h === 'drive.google.com'){
    const d = (u.pathname.match(/^\/file\/d\/([^/]+)/) || [])[1] || u.searchParams.get('id');
    if(d && /^[A-Za-z0-9_-]{10,}$/.test(d))
      return { embed: `https://drive.google.com/file/d/${d}/preview`,
               poster: `https://drive.google.com/thumbnail?id=${d}&sz=w960` };
  }
  return null;
}
/* «90» · «90s» · «1m30s» · «1h2m» ⇒ ثوانٍ */
function ytStart(t){
  if(!t) return 0;
  if(/^\d+$/.test(t)) return +t;
  const m = String(t).match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/);
  return m ? (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0) : 0;
}

/* 🆕 b167 · رابطُ مصدرٍ من القاعدة يُحلّ على جذر الموقع لا على عنوان الصفحة.
   `items.url` يحمل مساراتِ المحاكيات نسبيّةً (`sims/…html` · ثلاثةُ صفوف —
   قِيس ٢١ أكتوبر)، وكانت تُحلّ على «/» لأنّ المنصّةَ كلَّها كانت «/». فلمّا
   صار للدرس عنوانُه (/subjects/7/lessons/42) طُلبت من /subjects/7/lessons/sims/…
   فأجاب Cloudflare بالمنصّة نفسها **داخلَ إطار المحاكاة.**
   ⇒ ما بدأ بمخطّطٍ (https: · r2:) أو بـ«/» يمرّ كما هو، وما سواه يُسبَق بـ«/».
   ⚠️ وليست حارساً: من شاء الحراسةَ فـsrcOf أعلاه. هذه تحلّ ولا تحكم. */
export const siteUrl = u =>
  !u || /^(?:[a-z][a-z0-9+.-]*:|\/)/i.test(u) ? u : '/' + u.replace(/^\.\//, '');

/* ═══════════ 🆕 b300 · تكبيرُ صورة السؤال ═══════════
   صورةُ السؤال تُقصّ إلى ٣٦٠px في الاختبار (.qz .media)، وفيها أحياناً جدولٌ أو خريطةٌ
   لا تُقرأ بذلك الحجم. ⇒ لمسةٌ عليها تفتحها فوق الصفحة بملء الشاشة، ولمسةٌ ثانية على
   الصورة المكبَّرة تضاعفها (أو حجمُها الأصليّ إن كان أكبر) لمن أراد التفاصيل، فتُمرَّر.
   🔑 والمستمعُ واحدٌ على المستند كلّه، يُركَّب مرّةً في عمر الوحدة: الصورُ تُرسم مع كلّ سؤال،
      ولو رُبط كلٌّ بها لتكرّر الربطُ مع كلّ رسم (درسُ shutMenuOnce في editor_quiz.js).
   ♿ الصورةُ زرٌّ لقارئ الشاشة وللوحة المفاتيح، والنافذةُ dialog يأخذ زرُّ إغلاقها التركيز،
      وEscape يغلقها ويعيد التركيز إلى الصورة. */
const ZOOM_A = ' data-zoom tabindex="0" role="button" aria-label="تكبير الصورة"';
let zoomBox = null;
function openZoom(img){
  if(zoomBox) return;
  const el = document.createElement('div');
  el.className = 'zoom-ov';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  el.setAttribute('aria-label', 'الصورة مكبَّرة');
  el.innerHTML = `<img src="${escA(img.currentSrc || img.src)}" alt="${escA(img.alt || '')}">
    <button type="button" class="zoom-x" aria-label="إغلاق"><svg viewBox="0 0 24 24" width="22" height="22"
      fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true">
      <path d="M6 6l12 12M18 6L6 18"/></svg></button>`;
  document.body.append(el);
  document.documentElement.classList.add('zoom-lock');
  zoomBox = { el, back: img };
  el.querySelector('.zoom-x').focus();
}
function closeZoom(){
  if(!zoomBox) return;
  const { el, back } = zoomBox; zoomBox = null;
  el.remove();
  document.documentElement.classList.remove('zoom-lock');
  if(back.isConnected) back.focus({ preventScroll: true });
}
if(typeof document !== 'undefined'){
  document.addEventListener('click', e => {
    if(zoomBox){
      const t = e.target;
      if(t.closest('.zoom-x') || t === zoomBox.el) return closeZoom();
      if(t.matches('.zoom-ov img')){
        /* الحجمُ الأصليّ وحده لا يكفي: صورٌ كثيرة أصغرُ من الشاشة فتبقى كما هي ⇒ الضعفُ على الأقلّ */
        const on = zoomBox.el.classList.toggle('full');
        t.style.width = on ? Math.max(t.naturalWidth, t.clientWidth * 2) + 'px' : '';
      }
      return;
    }
    const img = e.target.closest?.('img.media[data-zoom]');
    if(img){ e.preventDefault(); openZoom(img); }
  });
  document.addEventListener('keydown', e => {
    if(zoomBox){
      if(e.key === 'Escape'){ e.preventDefault(); e.stopPropagation(); closeZoom(); }
      else if(e.key === 'Tab'){ e.preventDefault(); zoomBox.el.querySelector('.zoom-x').focus(); }
      return;
    }
    if((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('img.media[data-zoom]')){
      e.preventDefault(); openZoom(e.target);
    }
  }, true);
}

/* وسيط الفقرة: واحد ونوعه في kind */
export function pgMedia(p){
  if(!p?.media) return '';
  const u = srcOf(p.media);
  if(!u)
    return `<div class="err" style="margin:9px 0">مصدر غير مسموح — المسموح: ${SAFE_HOSTS}</div>`;
  if(p.kind === 'video')
    return `<iframe class="media-v" src="${esc(u)}" allowfullscreen></iframe>`;
  if(p.kind === 'image')
    return `<img class="media" src="${esc(u)}" alt="" loading="lazy"${ZOOM_A}>`;
  /* preload=metadata: تُعرف المدّة ولا يُنزَّل الملف حتى يُطلب.
     الطالب على شبكةٍ ضعيفة لا يدفع ثمن مقطعٍ قد لا يشغّله. */
  return `<audio controls preload="metadata" src="${esc(u)}"
                 style="width:100%;margin-bottom:12px"></audio>`;
}

export function media(q){
  let h = "";
  const i = srcOf(q.image), v = srcOf(q.video);
  if(i) h += `<img class="media" src="${esc(i)}" alt="" loading="lazy"${ZOOM_A}>`;
  if(v) h += `<iframe class="media-v" src="${esc(v)}" allowfullscreen></iframe>`;
  return h;
}

/* 🆕 b135 · جرّةُ وجهِ البطاقة — نداءٌ واحدٌ يشترك فيه الطالبُ
   والمعاينة، كما اشترك فيهما sayGroup. فما افترق بينهما بياناً
   (أيُّ وجهٍ يحمل أيَّ صورة) وما اشترك منطقاً (الحارسُ والوسمُ والصنف).

   🔑 والمصدر يمرُّ على srcOf كغيره — حارسُ الوسائط الواحد: مفتاحٌ
      مُدار أو مضيفٌ مأذون، وما سواه فراغٌ لا وسمٌ مكسور. ومصدرٌ
      مرفوضٌ هنا **يصمت** ولا يُنذر: الطالب في جلسةٍ يُراجع، والإنذارُ
      للمؤلّف في محرّرِه لا له.

   📐 وalt ليس فراغاً — وذاك فرقُها عن media() أعلاه. هناك الصورةُ
      تُرافق سؤالاً منصوصاً، وهنا قد تكون **هي** ما يُستدعى به المعنى.
      وأصدقُ ما نعلمه عنها أنها صورةُ هذا اللفظ، فذاك وصفُها.
      ولفظُ الفراغ `{{ }}` يُنطَق «…» ولا يُقرأ قوسين: الوسمُ يُسمَع
      ولا يُرى، ومن سمعه خاماً سمع تأليفاً لا يخصّه.

   📏 🆕 b287 · وارتفاعُها مقيَّدٌ بسقفٍ في CSS لا محجوز: البطاقةُ تطول بمحتواها إلى حدّ الشاشة ثمّ يُمرَّر نصُّها (cards_page.js)،
      فلا قياسَ يُخدع بصورةٍ لم تصل بعد — وبه سقطت نسبةُ الارتفاع وقياسُ الخطّ بالتجربة معاً. */
export function cardImg(src, label, en = false){
  const u = srcOf(src);
  if(!u) return '';
  const alt = String(label == null ? '' : label).replace(/\{\{\s*\}\}/g, '…');
  /* 🆕 b302 · و`en` لبطاقةٍ تُعرض بالإنجليزيّة: وصفُ الصورة بلسان واجهتها، فقارئُ الشاشة لا يقرأ «صورة» في جملةٍ إنجليزيّة */
  /* 📦 علبةٌ حول الصورة لا صورةٌ وحدها: العلبةُ تتوسّط، والصورةُ داخلَها بحجمها هي — فيلتصق إطارُها بها
     ولا تُحاط بحاشيةٍ من لونِ الخلفيّة. */
  return `<div class="bf-imgbox"><img class="bf-img" src="${esc(u)}"
            alt="${en ? `Picture: ${escA(alt)}` : `صورة «${escA(alt)}»`}" loading="lazy"></div>`;
}

/* ── فقاعة رسالة (يشترك فيها الطالب والمعلم) ── */
export function bubble(m, mine){
  return `<div class="msg ${mine?'me':'them'}">
    <div class="who">${esc(m.profiles?.full_name || (m.sender_role==='teacher'?'المعلم':'أنا'))}</div>
    <div>${esc(m.body).replace(/\n/g,"<br>")}</div>
    <div class="tm">${new Date(m.created_at).toLocaleString('ar-EG',
      {month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'})}</div></div>`;
}

/* ══════════════════════════════════════════════
   شريط التنقّل الدائم
   ui.js لا يعرف شيئاً عن الشاشات — تُسجَّل عنده
   خريطة الوجهات مرة واحدة في start()، فيبقى ورقة
   في شجرة الاستيراد بلا دورة.
   ══════════════════════════════════════════════ */
const ROUTES = {};
export function registerRoutes(map){ Object.assign(ROUTES, map); }

/* 🆕 b103 · وجهةٌ تُطلب من داخل شاشة — بالمُوجِّه نفسِه الذي يخدم الدرج.
   ولولاها لاستوردت كلُّ شاشةٍ شاشةَ وجهتها مباشرةً، **فتنشأ دوراتُ
   استيرادٍ يوم تُشير إحداهما إلى الأخرى.** */
export function goRoute(key){
  const go = ROUTES[key];
  if(go) go();
}

/* ══════════════════════════════════════════════════════════════
   العنوان — لكلّ قسمٍ عنوانُه  (b166 · الخطوة ٢أ)

   كانت المنصّةُ كلُّها `bayanclass.com/`: زرُّ الرجوع يُخرج منها ولو من
   شاشة التشخيص · والتحديثُ يُعيد إلى البداية · ولا رابطَ لقسمٍ يُرسَل.

   🔑 **والعنوانُ يُكتب في nav() لا في الشاشات** — الممرُّ الذي تعبره كلُّ
      شاشةٍ معلنةً قسمَها، كما تعبر head() معلنةً عنوانَها. فمن بلغ
      «تذكّرها» من الدرج أو من البحث أو من زرٍّ داخل شاشة صار عنوانُه
      /cards في كلّها — ولا سطرَ يُنسى في شاشةٍ تُكتب بعد سنة.
      ⚠️ فالقسمُ الذي تمرّره الشاشةُ إلى nav() صار يعني عنوانَها لا تظليلَ
         الدرج وحده: ملفّي وعلامتي كانتا تمرّران 'subjects' فصارتا
         'profile' و'avatar' — وإلّا كتبتا /subjects فوق شاشتيهما.
   🆕 b167 · **والمادّةُ والدرسُ عنوانان داخل قسمهما (٢ب):**
      `/subjects/7` قائمةُ دروس المادّة · `/subjects/7/lessons/42` الدرس.
      🆕 b173 · و`/subjects/7/past` دروسُ صفوفها السابقة — وجهُها في «موادّ
         صفوف سابقة» (التعليلُ عند `pastOf` في student.js).
      ⇒ الدرسُ داخل مادّته لا وحدَه: يُفتح بمعرّفَيه بلا استعلامٍ جديد
        (`openLessonAt` في student.js — وهي نفسُها مهبطُ البحث)، والرجوعُ
        منه يبلغ مادّتَه طبعاً. والمعلّمُ يرسل الرابطَ فيفتحه الطالبُ مباشرةً.
      🔑 والشاشةُ تسمّي عنوانَها حين يكون أدقَّ من قسمها: nav(القسم, العنوان).
         **وإن سكتت عنه وكان العنوانُ الحاضر في قسمها بقي** — نصُّ الدرس
         والنتيجةُ واختيارُ المعلّم شاشاتٌ داخل الدرس أو المادّة، فلا تمحو
         عنوانَهما إلى /subjects. ⇒ وبيتُ القسم يسمّيه صراحةً (loadList).
      ⚠️ وشاشاتُ التهيئة (البريد · الصفّ · التفاصيل) لا تمرّر قسماً: كانت تمرّر
         'subjects' فتمحو رابطاً جاء به صاحبُه قبل أن يصل إليه.
   📌 **وأوّلُ شاشةٍ تستبدل العنوانَ ولا تضيفه:** «/» يصير /subjects في
      موضعه. ولو أُضيف لعاد الرجوعُ من /subjects إلى «/» فرسمها ثانيةً —
      زرٌّ يدور ولا يُرجِع.
      🆕 b167 · **وكذلك أوّلُ شاشةٍ بعد فتح عنوان** (`openAddress`): درسٌ مقفلٌ
         أو غائب يردّ إلى مادّته — فيُستبدل العنوانُ ولا يُضاف، وإلّا أعاده
         الرجوعُ إلى الدرس الممنوع فردّه ثانيةً.
   ⚠️ **وما يُحلّ على عنوان الصفحة مطلقٌ يبدأ بـ«/»** (b167): index.html تُقدَّم
      على /subjects/7/lessons/42، والنسبيُّ يُطلب حينئذٍ من غير موضعه.
      والبناءُ يرفض نسبيّاً جديداً (tools/build.mjs · الفحص ③).
   ⚠️ **وجلسةُ التدرّب (‎#/t/…‎) لا تُمسّ:** زائرٌ بلا حساب، وعنوانُها رابطُها.
   📌 والعناوينُ بالإنجليزية (قرارُ المالك ٢١ أكتوبر): العربيةُ تُلصَق
      في واتساب رموزاً (‎%D8%AF…‎). */
const PATHS = {
  subjects: '/subjects',  cards: '/cards',       perf: '/performance',
  feedback: '/feedback',  chat: '/messages',
  grade: '/grading',      students: '/students', inbox: '/inbox',
  mySubjects: '/my-subjects', editor: '/editor', console: '/admin',
  profile: '/profile',    avatar: '/avatar',
};
const KEY_OF = Object.fromEntries(Object.entries(PATHS).map(([k, p]) => [p, k]));
/* إعدادُ حسابٍ لا وجهةُ عمل (b107) — فلكلّ دور، ولا مقعدَ لها في الدرج */
const OPEN_TO_ALL = ['profile', 'avatar'];

/* 🆕 b167 · العناوينُ العميقة: نمطٌ ⇒ قسمُه ومَن يفتحه بما التقطه النمط.
   تُسجَّل من start() كما registerRoutes — فتبقى هذه الوحدةُ ورقةً لا تعرف
   الشاشات. والقسمُ لها حارسُ الدور نفسُه (keyAllowed). */
const DEEP = [];
export function registerDeep(list){ DEEP.push(...list); }

/* ما يسمّيه العنوانُ الحاضر: { key, open } — أو null لـ«/» ولما لا يُعرف */
function addressRoute(){
  const p = location.pathname.replace(/\/+$/, '');
  for(const d of DEEP){
    const m = d.re.exec(p);
    if(m) return { key: d.key, open: () => d.open(...m.slice(1)) };
  }
  const key = KEY_OF[p];
  return key ? { key, open: () => goRoute(key) } : null;
}

/* القسمُ الذي يسمّيه العنوانُ الحاضر — و null لـ«/» ولما لا يُعرف */
export const addressKey = () => addressRoute()?.key || null;

/* يفتح ما يسمّيه العنوان إن فتحه الدور — ويُخبر أفعل.
   🔑 وأوّلُ كتابةٍ بعده تستبدل ولا تضيف (`replaceNext`): الفاتحُ قد يردّ إلى
      غير ما طُلب (درسٌ مقفل ⇒ مادّتُه)، وسجلٌّ يحفظ الممنوعَ يُعيده الرجوعُ إليه.
   ⚠️ والعلمُ يُستهلك في أوّل nav() بعده ولو لم يتغيّر العنوان — فلا يبقى
      مرفوعاً فتستبدل نقرةُ الطالب التالية ما كان ينبغي أن تضيفه. */
let replaceNext = false;
export function openAddress(){
  const r = addressRoute();
  if(!r || !keyAllowed(r.key)) return false;
  replaceNext = true;
  r.open();
  return true;
}

/* 🆕 b168 · مدخلٌ في السجلّ لشاشةٍ داخل العنوان نفسه — الاختبارُ اليوم (٢ج).
   كان الاختبارُ ونتيجتُه على عنوان الدرس بلا مدخلٍ يخصّهما، فالرجوعُ من شاشة
   النتيجة يتخطّى الدرسَ إلى مادّته. **والنتيجةُ تشخيصٌ يُقرأ ثمّ يُرجَع إلى الدرس
   الذي فيه علاجُه** — لا إلى قائمةٍ يُبحث فيها عنه من جديد.
   ⇒ مدخلٌ ثانٍ بالعنوان نفسه يُعلَّم `view`، والرجوعُ منه يُعيد الدرسَ من عنوانه
     (openAddress) — فيُجلب طازجاً بحالته الجديدة (أتمّه؟ فُتح ما بعده؟).
   🔑 **ومرّةً لا أكثر:** «إعادة الاختبار» ومحطّاتُ التسكين تتوالى في المدخل
      نفسه — ولو أضاف كلٌّ منها مدخلاً لاحتاج الرجوعُ ضغطاتٍ لا يُرى لها أثر.
   ⚠️ والعنوانُ لا يتغيّر: من حدّث الصفحةَ على النتيجة رأى الدرس، لا اختباراً
      يبدأ وحده ولا نتيجةً تُستعاد بلا محاولة. */
export function pushView(){
  if(history.state?.view || /^#\/t\//.test(location.hash)) return;
  history.pushState({ view: true }, '', location.pathname + location.search);
}

/* أيبلغه هذا الدورُ بعنوان؟ — والدرجُ نفسُه يجيب: ما ليس في وجهاته لا يُفتح.
   🔒 **وليس حارساً** — RLS هي الحارس. هذا ألّا يرى الطالبُ شاشةَ معلّمٍ خاوية. */
export const keyAllowed = key => !!key &&
  (OPEN_TO_ALL.includes(key) || destsOf().some(([k]) => k === key));

let here = location.pathname;          // آخرُ عنوانٍ رُسمت عليه شاشة — يُردّ إليه إن مُنع الرجوع

/* path: عنوانُ الشاشة إن كان أدقَّ من قسمها (b167). وإن سكتت عنه والعنوانُ
   الحاضرُ في قسمها بقي كما هو — والتعليلُ عند PATHS. */
function writeAddress(key, path){
  const replace = replaceNext; replaceNext = false;
  if(!key || /^#\/t\//.test(location.hash)) return;
  const cur = addressRoute();
  const want = path || (cur?.key === key ? null : PATHS[key]);
  if(!want || location.pathname === want) return;
  history[replace || !cur ? 'replaceState' : 'pushState'](null, '', want);
  here = want;
}

/* الرجوعُ والتقدّم — يُستعاد القسمُ من العنوان، ويُنادى مرّةً من start().
   ⚠️ **والاختبارُ الجاري لا يُغادَر بالرجوع.** شريطُه يحلّ محلّ الدرج فلا
      مخرجَ منه داخل المنصّة، وذاك مقصود. **وساعتُه (`S.tick`) تعدّ وحدها
      وتُسلّم عند الصفر** — فلو غادرها الطالبُ بالرجوع لسلّمت إجاباته وهو
      في شاشةٍ أخرى، ورُسمت النتيجةُ فوقها. ⇒ يُردّ العنوانُ ويُنبَّه.
      🔑 والدليلُ على الاختبار **ما في الشريط فعلاً** (`.timerbar`) لا علمٌ
         يُرفع ويُنسى إنزالُه: `finish()` تُفرغ الشريط بيدها.
      🆕 b168 · ومن غادر الموقعَ كلَّه (تحديثٌ · إغلاقٌ · رجوعٌ لا شيءَ قبله
         في المنصّة) يُسأل قبل أن يغادر — `beforeunload` أدناه.
   📌 و`onHome` من auth.js: «/» وما لا يفتحه الدورُ يُعادان إلى boot(). */
export function watchAddress(onHome){
  /* 🆕 b168 · الحارسُ الثاني: مغادرةُ الموقع كلِّه أثناء الاختبار.
     🔑 الإجاباتُ في الذاكرة وحدها حتى التسليم (`S.ans`) — فتحديثٌ بإصبعٍ
        زلّت يمحو نصفَ ساعةٍ من التفكير، **ولا يُحسب للطالب منه شيء.**
        ⇒ المتصفّحُ يسأل «أتغادر؟» ما دام شريطُ الاختبار قائماً.
     📌 والسؤالُ بعبارة المتصفّح لا بعبارتنا: النصُّ المخصّص تتجاهله
        المتصفّحاتُ منذ سنوات. ولا يظهر إلا لمن تفاعل مع الصفحة.
     ⚠️ وSafari على iOS لا يضمن الحدث — فالحارسُ هناك أضعف، والرجوعُ
        داخل المنصّة يبقى محروساً بالأوّل أدناه. */
  addEventListener('beforeunload', e => {
    if(bar.querySelector('.timerbar')){ e.preventDefault(); e.returnValue = ''; }
  });

  addEventListener('popstate', () => {
    if(bar.querySelector('.timerbar')){
      /* 🆕 b168 · ويُردّ المدخلُ بعلامته (`view`) كما كان: الاختبارُ لا يجري إلا
         في مدخلٍ صنعته pushView. ولو رُدّ بلا علامة لأضافت «إعادة الاختبار»
         مدخلاً ثانياً — قِيس: الرجوعُ صار يحتاج ضغطتين لبلوغ المادّة. */
      history.pushState({ view: true }, '', here);
      /* 🆕 b319 · **وفي التسكين يفتح الرجوعُ سؤالَ الخروج** (`#plExit` · quiz_page.js): الجلسةُ لا تسليمَ فيها يراه الطالب،
         فإشعارُ «الرجوع بعد تسليمه» يَعِد بزرٍّ لن يأتي. والسؤالُ نفسُه يقول كلفةَ الخروج، والقرارُ للطالب. */
      const out = bar.querySelector('#plExit');
      if(out){ if(out.getAttribute('aria-expanded') !== 'true') out.click(); return; }
      toast('اختبارك ما زال جارياً — الرجوع بعد تسليمه');
      return;
    }
    if(!S.user) return;                  // البوّابة: لا قسمَ يُستعاد لمن لم يدخل
    here = location.pathname;
    if(!openAddress()) onHome();
  });
}

const DEST = {
  student: [['subjects','المواد'], ['cards','تذكّرها'], ['perf','الأداء'],
            ['feedback','ملاحظاتي'], ['chat','الرسائل']],
  teacher: [['grade','التصحيح'],   ['students','الأداء'],   ['inbox','الرسائل'],
            ['mySubjects','موادّي'], ['editor','التأليف']],
  /* 🔓 b90 · «الطلبات» تقاعدت من شريط المدير: لم يعد أحدٌ يصل
     `pending_teacher` — `register_teacher` تمنح الدور فوراً، والتأليفُ
     يُحرسه تحقّقُ البريد (120). واللوحةُ وجداولُها باقيةٌ في القاعدة
     بلا حذف — تقاعدٌ رخيصٌ قابلٌ للتراجع، لا هجرةُ بيانات.
     🟡 وطرفٌ مكشوفٌ يُقال: `request_teacher_access` ما زالت ممنوحةً
        ويمكن نداؤها مباشرةً فتُنتج `pending_teacher` بلا لوحةٍ تبتّ
        فيه. لا تناديها الواجهة، ويُسحب منحُها في ملفٍّ تالٍ. */
  /* 🆕 b119 · «الإدارة» تتقدّم وجهاتِ المدير — ومقعدٌ لم يكن له.
     وكانت وجهاتُه الخمس كلُّها وجهاتَ معلّم بعد تقاعد «الطلبات» في
     `b90`، فيدير المنصّةَ من حيث يُصحّح أوراقَ طلابه. والصلاحياتُ
     والسجلُّ والمستجدات في `console` (152). */
  admin:   [['console','الإدارة'],  ['students','الأداء'],  ['editor','التأليف'],
            ['grade','التصحيح'],    ['inbox','الرسائل'],    ['mySubjects','موادّي']]
};

/* المحرّر وحده يحتاج عرضاً أوسع: التأليف عمل مكتب لا إبهام.
   nav() تُعيد الضبط لأنها تُستدعى في كل شاشة. */
export function setWide(on){
  document.querySelector('.wrap')?.classList.toggle('wide', !!on);
}

/* ── السِمة: الفاتحة افتراضية، والاختيار يُحفظ ──
   ⚠️ القراءة الأولى ليست هنا بل في <head> داخل index.html — لأن
      الوحدات (modules) مؤجَّلة، فلو قرأنا هنا لرُسمت الشاشة بيضاء
      أوّلاً ثم صُبغت، فومض البياضُ في وجه من اختار الداكنة هرباً منه.
   ⚠️ ولا تُعطَ الزرَّ سمة data-r: حلقة التوجيه أسفلُ تلتقط كل
      [data-r] وتبحث له عن مسارٍ في ROUTES — ولا مسار للسِمة.
   ⚠️ وlocalStorage يرمي في وضع التصفّح الخاص ببعض المتصفحات، فلولا
      try لسقط تبديل السِمة كله لأجل حفظٍ فاشل. */
export function toggleTheme(){
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  /* شريط عنوان المتصفح في الجوّال يتلوّن بـmeta theme-color لا بـCSS.
     واللونان يسكنان في الوسم نفسه (data-light · data-dark) — لا هنا.
     كانا في ثلاثة مواضع، فتغيّرت الصفحة (b61) وكاد الشريطُ يبقى كريمياً. */
  const m = document.querySelector('meta[name="theme-color"]');
  if(m) m.content = m.dataset[next];
  try{ localStorage.setItem("bayan.theme", next); }catch(e){}
}

/* ══════════════════════════════════════════════════════════════
   الهيكل — الشريط والدرج والجرس  (b65)

   ثلاثة قرارات لا تُقرأ من الشيفرة:

   ① **الوجهاتُ تُخفى والإشاراتُ لا تُخفى.** إخفاء التنقّل يُنقص
      اكتشافه — ثمنٌ مقبولٌ لوجهةٍ يعرفها العائد، ومرفوضٌ لما يقول
      «شيءٌ ينتظرك». ⇒ الجرس خارج الدرج، وأعدادُ الوجهات تظهر على
      بنودها داخله. **يُخفى الطريق لا النداء.**

   ② **الجرس للحدث لا للحال** (قرار `106`). ملاحظةُ معلّمٍ تقع مرّةً
      وتُقرأ فتنتهي؛ والبطاقةُ المستحقّة تتجدّد كلَّ يوم بتصميم FSRS.
      ⇒ المستحقُّ شارةٌ على «تذكّرها» **ولا يدخل الجرس أبداً** —
      وجرسٌ لا يسكت يُعلّم الصَّمَم.

   ③ **الدرج يسكن في `body` لا في `#bar`.** الاختبار يستبدل الشريط
      بعدّاده (`quiz.js`) والبوّابة تُفرغه (`auth.js`)، فلو سكن فيه
      لتبخّر مع أوّل اختبار. ⇒ يُبنى مرّةً، ويُحدَّث نصُّه عند كل تنقّل.

   🔒 وui.js لا تلمس القاعدة: الأعداد تُجلب في `auth.js` وتُسجَّل هنا
      بـregisterCounts — نفس نمط registerRoutes، فتبقى هذه الوحدة ورقةً.
   ══════════════════════════════════════════════════════════════ */

/* أيقوناتٌ خطّية بـcurrentColor. ولا إيموجي هنا خلافاً لـICONS أعلاه:
   وزنُ الإيموجي يختلف بين المنصّات فينكسر الصفّ، ولونُه مخبوزٌ في
   المحرف فلا يتبع السِمة ولا حالةَ البند. */
const ICO = {
  menu:      '<path d="M4 7h16M4 12h16M4 17h11"/>',
  bell:      '<path d="M6.5 9.5a5.5 5.5 0 1111 0c0 3.6 1 5 1.7 5.8H4.8c.7-.8 1.7-2.2 1.7-5.8z"/><path d="M10 19a2 2 0 004 0"/>',
  close:     '<path d="M6 6l12 12M18 6L6 18"/>',
  subjects:  '<path d="M4 5.5A2.5 2.5 0 016.5 3H19v14H6.5A2.5 2.5 0 004 19.5z"/><path d="M4 19.5A2.5 2.5 0 016.5 17H19v4H6.5A2.5 2.5 0 014 19.5z"/>',
  cards:     '<rect x="9" y="3" width="11" height="13" rx="2"/><path d="M6 6.5v10.5a3 3 0 003 3h8"/>',
  perf:      '<path d="M4 4v16h16"/><path d="M8 16.5v-3.5M12 16.5v-8M16 16.5v-5.5"/>',
  feedback:  '<rect x="4" y="4.5" width="16" height="13" rx="2.5"/><path d="M8 9.5h8M8 13h5"/>',
  chat:      '<path d="M20 12.2c0 3.5-3.6 6.3-8 6.3-.95 0-1.87-.13-2.72-.38L4.5 20l1.15-3.15C4.6 15.55 4 13.95 4 12.2 4 8.7 7.6 5.9 12 5.9s8 2.8 8 6.3z"/>',
  grade:     '<rect x="4" y="4" width="16" height="16" rx="3.5"/><path d="M8.5 12.3l2.6 2.6 4.4-5"/>',
  students:  '<circle cx="9.5" cy="8" r="3.2"/><path d="M3.8 19.2a5.7 5.7 0 0111.4 0"/><path d="M16.2 5.6a3.2 3.2 0 010 4.8"/><path d="M17.6 13.6a5.7 5.7 0 012.6 4.3"/>',
  inbox:     '<path d="M4 13.5l2.1-7.2A2 2 0 018 4.8h8a2 2 0 011.9 1.5L20 13.5"/><path d="M4 13.5h4.2l1.1 2.3h5.4l1.1-2.3H20v4a2 2 0 01-2 2H6a2 2 0 01-2-2z"/>',
  mySubjects:'<path d="M7.5 3.5h9A1.5 1.5 0 0118 5v15.3l-6-3.5-6 3.5V5a1.5 1.5 0 011.5-1.5z"/>',
  editor:    '<path d="M4.5 19.5l.9-3.6L16 5.3a2 2 0 012.8 0l.9.9a2 2 0 010 2.8L9.1 19.6l-3.6.9z"/><path d="M14.6 6.7l2.7 2.7"/>',
  console:   '<path d="M4 7.8h8.4M17.6 7.8H20"/><circle cx="15" cy="7.8" r="2.6"/><path d="M4 16.2h2.4M11.6 16.2H20"/><circle cx="9" cy="16.2" r="2.6"/>',
  requests:  '<circle cx="10" cy="8" r="3.2"/><path d="M4.3 19.2a5.7 5.7 0 0111.4 0"/><path d="M18.5 7v5M21 9.5h-5"/>',
  /* 🆕 b103 · الملفّ — شخصٌ مفردٌ لا مجموعة: `students` جماعةٌ يراها
     المعلّم، و`perf` مخطَّطٌ. وأيقونةٌ واحدةٌ لبندين تُربك أكثر ممّا تُوفّر. */
  profile:   '<circle cx="12" cy="8" r="3.6"/><path d="M5.2 19.4a6.8 6.8 0 0113.6 0"/>',
  /* 🆕 b107 · قلمُ العلامة — **نسخةُ الحجم الصغير من `editor`، لا معنًى
     ثانٍ له**: يُرسم عند ١٢px في قرصٍ على الصورة، وتفاصيلُ `editor`
     (الشقُّ والحدُّ الفاصل) تذوب هناك فتصير خربشة. ونفسُ منطق الشعار:
     نسخةٌ مبسّطة لأجل الأحجام الصغيرة لا رسمٌ آخر. */
  pen:       '<path d="M5 19l1-3.4L15.6 6l2.4 2.4L8.4 18z"/>',
  theme:     '<circle cx="12" cy="12" r="8.2"/><path d="M12 3.8a8.2 8.2 0 010 16.4z" fill="currentColor" stroke="none"/>',
  /* الاستئناف — مثلَّثٌ محدَّدٌ لا ممتلئ: يجاور أيقوناتٍ خطّيةً كلَّها،
     وقرصٌ أسودُ بينها يُقرأ حالةً لا فعلاً. */
  resume:    '<circle cx="12" cy="12" r="8.6"/><path d="M10.4 8.9l4.8 3.1-4.8 3.1z"/>',
  search:    '<circle cx="11" cy="11" r="6.6"/><path d="M15.7 15.7L20 20"/>',

  /* 🆕 b126 · النطق — مكبِّرٌ وموجتان. ولا ثالثةَ: عند ٢٠px تلتحم
     الثلاثُ فتصير لطخةً، والموجتان تكفيان لقراءة «صوت». */
  speak:     '<path d="M4.2 9.6h3L11.6 6v12L7.2 14.4h-3a.9.9 0 01-.9-.9v-3a.9.9 0 01.9-.9z"/><path d="M14.8 9.8a3.3 3.3 0 010 4.4"/><path d="M17.4 7.4a6.8 6.8 0 010 9.2"/>',
  /* الخروج يتبع اتجاه الصفحة: السهم إلى اليسار لأن العربية تخرج يساراً */
  out:       '<path d="M10.5 4.5H17A2 2 0 0119 6.5v11a2 2 0 01-2 2h-6.5"/><path d="M7.5 15L4.5 12l3-3M4.5 12h8.5"/>',

  /* 🆕 b186 · شريطُ أدوات المقرَّر في المحرّر (`editor.js` · `openCourse`) — كانت
     أزرارُه إيموجي (＋ 💡 🌿 🎯 ⇪)، وحجّةُ رأس هذا الكائن تقع عليها بعينها.
     📌 والبرعمُ للفروع والهدفُ للأهداف خلَفا 🌿 و🎯 بمعناهما: ما تعلّمته
        العينُ من شاراتِ الصفوف (`🌿 بلا فرع`) يبقى مقروءاً في الشريط. */
  plus:      '<path d="M12 5.5v13M5.5 12h13"/>',
  strands:   '<path d="M12 21V11.4"/><path d="M12 11.5C12 6.6 15 3.6 20.2 3.4c.2 5.2-3 8.1-8.2 8.1z"/><path d="M12 14.8c0-4-2.6-6.6-7-6.7-.1 4.2 2.6 6.7 7 6.7z"/>',
  target:    '<circle cx="12" cy="12" r="8.2"/><circle cx="12" cy="12" r="4.4"/><circle cx="12" cy="12" r=".9" fill="currentColor"/>',
  import:    '<path d="M12 4v10.4"/><path d="M7.8 10.2l4.2 4.2 4.2-4.2"/><path d="M4.6 14.6v3.1A2.3 2.3 0 006.9 20h10.2a2.3 2.3 0 002.3-2.3v-3.1"/>',
  chev:      '<path d="M7.5 10l4.5 4.5 4.5-4.5"/>',
  /* 🆕 b196 · بنوكُ المادّة (185) — أسطوانةُ المخزن: أسئلةٌ تُكتب مرّةً ويُسحب منها، لا ورقةٌ تُقرأ */
  bank:      '<ellipse cx="12" cy="6.2" rx="6.8" ry="2.6"/><path d="M5.2 6.2v11.4c0 1.4 3 2.6 6.8 2.6s6.8-1.2 6.8-2.6V6.2"/><path d="M5.2 11.9c0 1.4 3 2.6 6.8 2.6s6.8-1.2 6.8-2.6"/>',
  /* 🆕 b187 · وشريطُ البطاقات (`editor_cards.js`) — خلَفت 📋 و👁 و🏷 بمعانيها.
     ورابطُ التدرّب يستعير `link` من أنماط المصادر: الرسمُ واحدٌ والمعنى واحد. */
  paste:     '<path d="M9 4.6H7.3A2.2 2.2 0 005.1 6.8v12a2.2 2.2 0 002.2 2.2h9.4a2.2 2.2 0 002.2-2.2v-12a2.2 2.2 0 00-2.2-2.2H15"/><rect x="9" y="3" width="6" height="3.3" rx="1.1"/><path d="M8.7 11h6.6M8.7 14.4h6.6M8.7 17.8h4"/>',
  eye:       '<path d="M2.8 12s3.4-6.3 9.2-6.3 9.2 6.3 9.2 6.3-3.4 6.3-9.2 6.3S2.8 12 2.8 12z"/><circle cx="12" cy="12" r="2.9"/>',
  tag:       '<path d="M3.9 12.5V5.3a1.4 1.4 0 011.4-1.4h7.2l7.6 7.6a1.4 1.4 0 010 2l-6.9 6.9a1.4 1.4 0 01-2 0z"/><circle cx="8.3" cy="8.3" r="1.5"/>',
  /* 🆕 b214 · وشريطُ أوامر المحرّر (`.eq-tb`) — خلَفت ⚙ و👁 و🔗 و«→»، وحجّةُ رأس هذا الكائن تقع عليها بعينها.
     📌 `back` يشير إلى اليمين: الرجوعُ في RTL يمينٌ، كسهم الفتات «→ عودة…».
     📌 و`publish` أختُ `import` مقلوبةَ السهم، و`unpublish` عينُ `eye` مشطوبةً: النشرُ إظهارٌ للطلاب وإلغاؤه إخفاء. */
  back:      '<path d="M5 12h14"/><path d="M13 6l6 6-6 6"/>',
  settings:  '<circle cx="12" cy="12" r="2.9"/><circle cx="12" cy="12" r="6.4"/><path d="M12 3.2v2.4M12 18.4v2.4M3.2 12h2.4M18.4 12h2.4M5.8 5.8l1.7 1.7M16.5 16.5l1.7 1.7M5.8 18.2l1.7-1.7M16.5 7.5l1.7-1.7"/>',
  publish:   '<path d="M12 15.2V4.4"/><path d="M7.8 8.6L12 4.4l4.2 4.2"/><path d="M4.6 14.6v3.1A2.3 2.3 0 006.9 20h10.2a2.3 2.3 0 002.3-2.3v-3.1"/>',
  unpublish: '<path d="M4 4l16 16"/><path d="M9.7 5.9c.7-.1 1.5-.2 2.3-.2 5.8 0 9.2 6.3 9.2 6.3a16 16 0 01-2.8 3.5"/><path d="M6.4 7.5A15.6 15.6 0 002.8 12s3.4 6.3 9.2 6.3c1.7 0 3.2-.5 4.5-1.2"/><path d="M10 9.9a2.9 2.9 0 004 4.2"/>',
  save:      '<path d="M5.5 3.8h10.2l3.8 3.8v11a1.4 1.4 0 01-1.4 1.4H5.5a1.4 1.4 0 01-1.4-1.4V5.2a1.4 1.4 0 011.4-1.4z"/><path d="M8 3.9v4.4h7V3.9"/><path d="M7.6 20v-6.2h8.8V20"/>',
  /* 🆕 b215 · قائمةُ لوحتَي النصّ والخانة (`moreMenu`). نقاطٌ ممتلئة لا خطّية: عند ١٨px تذوب الحلقةُ في بياضها. */
  more:      '<circle cx="12" cy="5.4" r="1.7" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.7" fill="currentColor" stroke="none"/><circle cx="12" cy="18.6" r="1.7" fill="currentColor" stroke="none"/>',
  /* 🆕 b268 · قلمُ الوحدة وسهماها بجوار عنوانها (`editor.js` · `unitTools`). والسهمان رأسيّان فلا يتبعان اتجاهَ
     الصفحة كما يتبعه `back`: أعلى وأسفل في RTL هما هما. */
  edit:      '<path d="M4.6 19.4l.9-4.1L15.9 4.9a2 2 0 012.8 0l.4.4a2 2 0 010 2.8L8.7 18.5z"/><path d="M13.9 6.9l3.2 3.2"/>',
  up:        '<path d="M12 19.2V5.2"/><path d="M6.4 10.8L12 5.2l5.6 5.6"/>',
  down:      '<path d="M12 4.8v14"/><path d="M6.4 13.2l5.6 5.6 5.6-5.6"/>',
  /* 🆕 b298 · صفحةُ الدرس في المحرّر (`editor_items.js`) — خلَفت 🔒 و🗑 و«⏱» في صفوف المصادر بمعانيها،
     والرايةُ علامةُ عتبة الاجتياز على مسار الدرس: الطالبُ يبلغها بعد المواد والمراجعة، لا قبلهما. */
  lock:      '<rect x="5.2" y="10.6" width="13.6" height="9.6" rx="2.2"/><path d="M8.4 10.6V7.8a3.6 3.6 0 017.2 0v2.8"/>',
  trash:     '<path d="M4.8 6.8h14.4"/><path d="M9.6 6.6V5a1.4 1.4 0 011.4-1.4h2a1.4 1.4 0 011.4 1.4v1.6"/><path d="M6.8 6.8l.8 11.8a1.6 1.6 0 001.6 1.5h5.6a1.6 1.6 0 001.6-1.5l.8-11.8"/><path d="M10.2 10.6v5.6M13.8 10.6v5.6"/>',
  clock:     '<circle cx="12" cy="12" r="8.2"/><path d="M12 7.4V12l3 2"/>',
  flag:      '<path d="M6 20.6V3.8"/><path d="M6 4.6h10.6l-2.2 3.9 2.2 3.9H6"/>',
  /* 🆕 b329 · الفصلُ الدراسيّ (436): على الوحدة والدرس في المحرّر */
  calendar:  '<rect x="4" y="5.4" width="16" height="14.4" rx="2.6"/><path d="M4 10h16M8.4 3.4v3.8M15.6 3.4v3.8"/>',

  /* ── أنماط المصادر (b106) — كانت إيموجي في ICONS، والتعليق فوقها
     يقول لماذا لا تصلح: وزنُها يختلف بين المنصّات فينكسر الصفّ،
     ولونُها مخبوزٌ في المحرف فلا يتبع السِمة ولا حالةَ البند.
     🔑 ومفاتيحها أسماءُ `item_kinds` نفسها، فلا خريطةَ ثانية بينهما. */
  pdf:        '<path d="M6.5 3.5h7L18.5 8v12a1.5 1.5 0 01-1.5 1.5H6.5A1.5 1.5 0 015 20V5a1.5 1.5 0 011.5-1.5z"/><path d="M13.3 3.6V8h4.9"/><path d="M8.3 12.4h5.6M8.3 15.6h5.6M8.3 18.2h3.4"/>',
  video:      '<rect x="3.2" y="5" width="17.6" height="14" rx="2.6"/><path d="M10.3 9.4l5 2.6-5 2.6z"/>',
  audio:      '<path d="M4.6 14.4v-2.6a7.4 7.4 0 0114.8 0v2.6"/><path d="M4.6 13.4h1.9a1 1 0 011 1v3.2a1 1 0 01-1 1H5.8a1.2 1.2 0 01-1.2-1.2z"/><path d="M19.4 13.4h-1.9a1 1 0 00-1 1v3.2a1 1 0 001 1h.7a1.2 1.2 0 001.2-1.2z"/>',
  image:      '<rect x="3.4" y="4.8" width="17.2" height="14.4" rx="2.4"/><circle cx="8.6" cy="9.8" r="1.7"/><path d="M3.6 16.7l4.3-4a2 2 0 012.7 0l3.2 3 2-1.8a2 2 0 012.7 0l2.1 2"/>',
  link:       '<path d="M10.2 13.8a3.6 3.6 0 005.4.4l2.6-2.6a3.6 3.6 0 00-5.1-5.1l-1.5 1.5"/><path d="M13.8 10.2a3.6 3.6 0 00-5.4-.4l-2.6 2.6a3.6 3.6 0 005.1 5.1l1.5-1.5"/>',
  text:       '<path d="M5.5 5.2h13"/><path d="M12 5.4v13.4"/><path d="M9.2 18.8h5.6"/>',
  quiz:       '<rect x="4.4" y="4" width="15.2" height="16" rx="2.4"/><path d="M8 9.6l1.5 1.5 2.6-2.8"/><path d="M8 15.4l1.5 1.5 2.6-2.8"/><path d="M14.4 10h2.4M14.4 15.8h2.4"/>',
  recording:  '<rect x="9" y="3.2" width="6" height="10.4" rx="3"/><path d="M5.8 11.6a6.2 6.2 0 0012.4 0"/><path d="M12 17.8v3"/>',
  mindmap:    '<circle cx="12" cy="12" r="2.8"/><circle cx="5" cy="5.6" r="2.1"/><circle cx="19" cy="5.6" r="2.1"/><circle cx="19" cy="18.4" r="2.1"/><path d="M6.6 7.2l3.5 3.1M17.4 7.2l-3.5 3.1M17.5 16.9l-3.6-3"/>',
  infographic:'<path d="M4 20h16"/><rect x="5.6" y="12" width="3.4" height="6" rx="1"/><rect x="10.3" y="7.6" width="3.4" height="10.4" rx="1"/><rect x="15" y="10" width="3.4" height="8" rx="1"/>',
  slides:     '<rect x="3.2" y="4.2" width="17.6" height="12" rx="2.2"/><path d="M12 16.4v3.4"/><path d="M8.8 19.8h6.4"/>',
  worksheet:  '<path d="M6.6 3.6h10.8A1.4 1.4 0 0118.8 5v14a1.4 1.4 0 01-1.4 1.4H6.6A1.4 1.4 0 015.2 19V5a1.4 1.4 0 011.4-1.4z"/><path d="M8.4 8h7.2M8.4 11.6h7.2M8.4 15.2h4.2"/>',
  simulation: '<path d="M10.2 3.6v5.5L5.6 17a2.2 2.2 0 001.9 3.4h9a2.2 2.2 0 001.9-3.4l-4.6-7.9V3.6"/><path d="M9 3.6h6"/><path d="M7.7 14.2h8.6"/>'
};

const svg = k => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor"
  stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO[k] || ''}</svg>`;

/* اسمٌ عامٌّ لنفس الدالّة — تستعمله الشاشات، ويبقى svg داخلياً قصيراً.
   ولا نسخةَ ثانية: نفس المرجع باسمين، فلا يفترق الرسمان يوماً. */
export const icon = svg;

/* 🆕 b146 · أيقونات المصادر المجسَّمة — الثلاثةَ عشرَ كلُّها، بعد أن كانت
   `video` وحدها في b145. مولَّدةٌ صوراً (زجاجٌ مضيء · رمزٌ أبيض/ذهبيّ عالي
   التباين) لا رسماً متّجهاً: جُرّب المتّجهُ أوّلاً فجاء كامداً، **والبريقُ
   مطلبٌ لا زينة** — قرارُ صاحب المنصّة.
   📌 ومصدرُها `img/kind/<code>.webp` — الاسمُ هو كودُ `item_kinds` نفسُه،
      فلا خريطةَ ثانية تُنسى حين يُضاف نمط. ولهذا لا تُكتب الأسماءُ هنا
      واحداً واحداً: الوجودُ يُفحص بالقائمة أدناه وحدها.
   ⚠️ ودون ٢٢ بكسل يصير الرمزُ لطخةً (قِيس بالمتصفّح) — فالشاراتُ الصغيرة
      (`.chip`) تبقى على رسم `ICO` الخطّيّ، والمجسَّمةُ للصفوف ٢٦px فأكثر.
   ⚠️ والظلُّ **ليس مخبوزاً في الصورة**: كان انعكاسُ الأيقونة على أرضية
      التوليد البيضاء يُقرأ لطخةً على السِمة الداكنة، فطُرح عند التفريغ
      ويُضاف في CSS بـ`drop-shadow` — فيتبع السِمتين. (انظر `tools/kind_icons.py`.)
   🔑 ولونُ الأيقونة زينةٌ لا حكم: ثلاثةَ عشرَ لوناً لا تَسَعُها عجلةُ
      الألوان متمايزةً عند عمى الألوان (أدنى ΔE ٤٫٠، ولوحةُ الأفاتار بلغت
      ٨٫٧ بثمانيةٍ فقط) ⇒ **لا يُبنى على لون الأيقونة وحده تمييزٌ وظيفيّ.**
      المعنى يحمله الرمزُ واسمُ النمط — كحكم لوحة الأفاتار في `base.css`. */
const KIND_3D = ['pdf','video','audio','image','link','text','quiz','recording',
                 'mindmap','infographic','slides','worksheet','simulation'];

/* أيقونات أنماط المصادر — المجسَّمة صورةٌ، وما لا مجسَّمَ له يرجع إلى
   رسم ICO الخطّيّ (مصدرٌ واحد لرسمٍ واحد، والتعليل عند تصريح ICONS فوق). */
ICONS = Object.fromEntries(KIND_3D.map(k =>
  [k, `<img src="/img/kind/${k}.webp" class="ic-3d" alt="" loading="lazy"`
    + ` width="40" height="40">`]));

/* 🔓 b290 · وسقطت من هنا أشكالُ الموادّ (`SHAPES` · `shape` · b66): مادّةٌ بلا صورةٍ يعرّفها أوّلُ حرفٍ من اسمها (`tile` · home_page.js) */

/* ══════════════════════════════════════════════════════════════
   الهياكل الشبحية — الانتظارُ يُرى شكلُه  (b68)

   🔴 **«جارٍ التحميل…» يُفرغ الشاشة، والشبحُ يُبقيها.** سطرٌ رماديٌّ في
      الوسط يمحو كلَّ أثرٍ لما كان ولما سيكون، فيبدأ نظرُ الطالب من
      الصفر في كلّ انتقال — وهو ينتقل عشراتِ المرّات في الجلسة الواحدة.
      والشبحُ يحفظ الهيئة: تستقرّ العينُ حيث سيقع النصّ قبل أن يقع.

   ⚠️ **والشبحُ يطابق ما سيحلّ محلَّه أو لا يُرسم.** شبحٌ مخالفٌ للقادم
      يُحدث قفزةً عند الحلول، وتلك أسوأُ من سطرٍ ساكن. ولذلك تحمل
      البطاقةُ الشبحيّة صنفَ الحقيقيّة (`mentor` · `card`): شبكتُها تنطبق
      عليها، فلا يتبدّل عرضٌ ولا عددُ بطاقاتٍ في الصفّ.

   ⚠️ **واللونُ لا يأتي من الحركة.** `prefers-reduced-motion` يُطفئ كلَّ
      `animation` في base.css، فلو حُمِل الظهورُ على الإطار لرأى مَن
      يطلب سكونَ الحركة **شاشةً بيضاء لا شبحاً**. ⇒ القضيب ملوَّنٌ
      بنفسه، واللمعةُ زيادةٌ تسقط وحدها.

   ♿ **والنطقُ يُستردّ صراحةً.** «جارٍ التحميل…» كان يُقرأ لأنه نصّ،
      والقضبانُ زخرفةٌ صامتة. فلولا `role=status` لسمع قارئُ الشاشة
      صمتاً حيث كان يسمع خبراً — عطلٌ لا يراه المبصر أبداً.
   ══════════════════════════════════════════════════════════════ */
const skb = (w, h, more = '') =>
  `<i class="sk-b" style="width:${w};height:${h}px${more}"></i>`;

const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');

const SKEL = {
  /* 🔓 b289 · وسقط شبحُ المواد (`subjects`): الرئيسةُ ترسم شبحَها بهيئتها (`waitHTML` · home_page.js) */

  /* الصفوف — دروسٌ وملاحظاتٌ ورسائل وحِزم. والعروضُ متفاوتةٌ عمداً:
     قضبانٌ متساويةُ الطول تُقرأ جدولاً لا نصّاً منتظَراً. */
  rows: n => rep(n ?? 4, i => `<div class="card sk-card">
      ${skb(`${[64, 48, 71, 55][i % 4]}%`, 14)}
      ${skb(`${[88, 73, 80, 67][i % 4]}%`, 10, ';margin-top:11px')}
      <div class="sk-chips">${
        rep(2 + (i % 2), () => skb('58px', 20, ';border-radius:99px'))}</div>
    </div>`),

  /* المعلّمون — شبكتُهم غيرُ شبكة المواد (٢٨٨px لا ١٥٠)، فلها شبحُها.
     ولو استُعير شبحُ المواد لانقلب عرضُ العمود عند الحلول. */
  mentors: n => rep(n ?? 3, i => `<div class="mentor sk-card">
      ${skb(`${[52, 44, 58][i % 3]}%`, 14)}
      ${skb(`${[70, 62, 66][i % 3]}%`, 10, ';margin-top:10px')}
      ${skb('90%', 10, ';margin-top:9px')}
      ${skb('40%', 10, ';margin-top:12px')}
    </div>`),

  /* شاشةٌ مفردة — فتحُ درسٍ أو اختبارٍ أو لوحة */
  screen: () => `<div class="card sk-card">
      ${skb('54%', 17)}
      ${skb('92%', 11, ';margin-top:14px')}
      ${skb('84%', 11, ';margin-top:8px')}
      ${skb('41%', 11, ';margin-top:8px')}
    </div>`
};

/* ⚠️ النطقُ عنصرٌ مستقلّ لا غلافٌ حولها: بطاقاتُ المواد يجب أن تبقى
   أبناءً مباشرين لـ`#app` وإلا سقطت عنها الشبكة (screens.css ⁶⁶). */
/* 🆕 b139 · **هيكلٌ ينتظر، وترويسةٌ تُمسح معه.**

   🔴 وعطلٌ عامٌّ كشفه بروازُ السياق ولم يُنشئه: الشاشةُ تضع هيكلَها ثمّ
      تنتظر الشبكة، **و`head()` لا تُنادى إلا بعد الوصول** — فتبقى
      ترويسةُ الشاشة المُغادَرة فوق محتوى الشاشة المُقبِلة. وقِيس: **تسعةُ
      مواضع** على هذا الشكل في `analytics` و`flashcards` و`quiz`
      و`student`. وكان قبل البرواز عنواناً يُشبه عنواناً فلم يُرَ،
      **فلمّا صار البروازُ يسمّي المادة بانت الكذبة.**

   🔑 **والعلاج أن يقترنا في نداءٍ واحد لا يُفصَل.** دالّتان منفصلتان
      تُنسى إحداهما في الشاشة العاشرة، **ونداءٌ واحدٌ لا يُنسى نصفُه.**
   📌 وتُمرَّر الترويسةُ حين تُعرف قبل الجلب، وتُمسح حين لا تُعرف. */
export function waiting(kind, n, t, s, hero, tag){
  head(t || "", s || "", hero, tag);
  app.innerHTML = skeleton(kind, n);
}

export function skeleton(kind = 'rows', n){
  return `<span class="sr-only" role="status">جار التحميل…</span>`
       + (SKEL[kind] || SKEL.rows)(n);
}

/* الوجهة ← حقلُها في my_counts. و«المستحقّ» هنا لأنه شارةٌ على بندٍ،
   وليس في BELL أدناه لأنه حالٌ لا حدث (القرار ②). */
/* 🆕 b246 · وشاشةُ التصحيح صار فيها اختبارُ المستوى (213) ⇒ شارتُها مجموعُ حقلين: `+` يجمع، ولا يُعَدّ شيءٌ هنا من جديد —
   الحقلان من `my_counts` كما هما، وكلٌّ منهما عدُّه في القاعدة وحدها (الثابت ⑨). */
const NCOUNT = { cards:'due', feedback:'feedback', chat:'messages',
                 inbox:'messages', grade:'grading+placement', requests:'requests' };

/* بنودُ الجرس — [الوجهة · الحقل · النصّ]. ولا يُعرض بندٌ لوجهةٍ ليست
   في دور المستخدم، فيُفرز chat عن inbox بلا شرطٍ على الدور. */
const BELL = [
  /* 🆕 124 · «من معلّمك» سقطت — **ولا صيغةَ لها أصلاً**: الجرسُ عامٌّ
     على المواد كلّها، وللطالب معلّمٌ في كلّ مادة. فواحدٌ مفردٌ خبرٌ
     غيرُ صادق قبل أن يكون صيغةً خاطئة. ⇒ يُسمّى **موضعُ الجديد**. */
  ['feedback', 'feedback', n => `${N(n,'ملاحظة جديدة','ملاحظتان جديدتان','ملاحظات جديدة','ملاحظة جديدة')} على إجاباتك`],
  ['chat',     'messages', n => `${N(n,'رسالة جديدة','رسالتان جديدتان','رسائل جديدة','رسالة جديدة')} في مراسلاتك`],
  ['inbox',    'messages', n => `${N(n,'رسالة','رسالتان','رسائل','رسالة')} من طلابك`],
  /* 🔁 b325 · «محاولة» لا «إجابة مقالية»: `my_counts.grading` يعدّ المحاولاتِ التي فيها مقاليٌّ أو شفهيّ (435)، لا الإجابات */
  ['grade',    'grading',  n => `${N(n,'محاولة','محاولتان','محاولات','محاولة')} تنتظر تصحيحك`],
  /* 🆕 b246 · اختبارُ المستوى (213 · قرارُ المالك: الجرس لا الرسائل) — بندُه في شاشة التصحيح، أوّلَها.
     و«بانتظارك» لا «ينتظرك»: لا فعلَ يلزمه أن يطابق المثنّى والجمع. */
  ['grade',    'placement', n => `${N(n,'اختبار مستوى','اختبارا مستوى','اختبارات مستوى','اختبار مستوى')} بانتظارك`],
  ['requests', 'requests', n => `${N(n,'طلب','طلبان','طلبات','طلب')} انضمام معلّم`]
];

let countsFetcher = null;
export function registerCounts(fn){ countsFetcher = fn; }

/* 🔒 وكاتبُ صيغة المخاطبة مثلُه — `ui.js` لا تلمس القاعدة (الثابت ①).
   يُسجَّل من `auth.js`، فتبقى هذه الوحدة ورقةً في شجرة الاستيراد. */
let gramSetter = null;
export function registerGram(fn){ gramSetter = fn; }

/* تُنادى عند الإقلاع وبعد كلّ فعلٍ يُغيّر عدداً — لا عند كل شاشة.
   ⚠️ وفشلُ الجلب يُبقي العدد القديم ولا يصفّره: رقمٌ قديم أصدقُ من
      صفرٍ مخترع، والصفرُ الكاذب يقول «لا شيء ينتظرك» فيُهمل الطالبُ ما ينتظره. */
export async function refreshCounts(){
  if(!countsFetcher) return;
  try{ S.counts = (await countsFetcher()) || {}; }catch(e){ return; }
  paintCounts();
}

/* يُحدِّث الشارات في مكانها بلا إعادة رسم — فلا يفقد التركيزَ ولا يطبق درجاً مفتوحاً */
function paintCounts(){
  const c = S.counts || {};
  const bdg = document.getElementById('bellBdg');
  if(bdg){
    const n = c.bell || 0;
    bdg.textContent = AR(n);
    bdg.hidden = !n;
    document.getElementById('bellBtn')
      ?.setAttribute('aria-label', n ? `الإشعارات، ${AR(n)} جديدة` : 'الإشعارات، لا جديد');
  }
  document.querySelectorAll('#drawer [data-n]').forEach(el => {
    const n = el.dataset.n.split('+').reduce((s, k) => s + (c[k] || 0), 0);
    el.textContent = AR(n);
    el.hidden = !n;
  });
  const p = document.getElementById('bellPanel');
  if(p && !p.hidden) p.innerHTML = bellHtml();
}

const roleOf  = () => S.roleInfo?.role || S.prof?.role || 'student';
const destsOf = () => DEST[roleOf()] || DEST.student;

/* ═══════════ خانةُ العلامة (125) ═══════════
   🔓 **وحلّت محلّ `initials()`** — كانت تأخذ أوّل حرفٍ بلا قاعدة، فتُعطي
      «ا» لكلّ من عُرّف اسمُه و«إ» لإبراهيم. والقاعدةُ العربية صارت في
      `avatarLetter` مع تطبيع الهمزات وتجاوز «ال» ومسارٍ لاتينيّ.
   🔴 **والخانةُ ليست زينةً في المُصيِّر:** العلامةُ تُقاس من مِداد الخطّ،
      وأوّلُ رسمٍ قد يقع **قبل تحميل Almarai** فيُقاس خطُّ الاحتياط.
      ⇒ تُحاط بعنصرٍ يُعاد ملؤه مرّةً عند جاهزية الخطّ. ولولا ذلك لرأى
         المستخدمُ حرفاً منزاحاً ثمّ لا يفهم لماذا استقام بعد لحظة. */
const markSlot = (prof, size) =>
  `<span class="av-slot" data-s="${size}">${renderMark(prof, size)}</span>`;

let _marksSynced = false;
function syncMarks(){
  if(_marksSynced) return;
  _marksSynced = true;
  avatarReady().then(() => {
    document.querySelectorAll('.av-slot').forEach(el => {
      el.innerHTML = renderMark(S.prof || {}, +el.dataset.s || 32);
    });
  });
}

/* ═══════════ صيغةُ المخاطبة — طبقةُ النصّ (123 · 124) ═══════════

   `G(g, m, f, n)` — دالّةٌ نقيّة: `g` قيمةُ `gram_gender` لا ملفٌّ شخصيّ.

   🔑 **ولماذا قيمةٌ لا ملفّ:** الجملةُ الواحدة قد تحتاج صيغتين معاً —
      «انضممتِ إلى أ. هدى» فيها صيغةُ الطالبة وصيغةُ المعلّمة. فلا ملفَّ
      واحدٌ يسعهما، والحقلُ يُقرأ في اتّجاهين: عن صاحبه، وعنه في نصّ غيره.
      ولذلك حُمل `g` في حمولات `list_mentors` و`my_mentor` و`list_subjects`
      و`choose_mentor` (124).

   🔑 **والقاعدة الحاكمة: حيث تُمكن المحايدةُ تُكتب محايدةً من الأصل،
      ولا تُستدعى هذه الدالّةُ أصلاً.** كلُّ نداءٍ هنا **ضريبةُ كتابةٍ
      دائمة**: كلُّ نصٍّ جديد بعده يتضاعف. وليست مهمّةً تُنجَز مرّة.

   🔴 **والغيابُ يُصاح به ولا يُسكَت عنه.** لو رُدَّ المذكَّرُ صامتاً عند
      `null` لعاد الافتراضُ الذي بُني العمودُ كلُّه لمنعه — فمن نسي كتابة
      المحايدة يُقال له، مرّةً لكلّ نصّ. **والخطأ الصاخب يُصلَح، والصامت
      يُصدَّق.** */
const _gWarned = new Set();
export function G(g, m, f, n){
  if(g === 'f') return f;
  if(g === 'm') return m;
  if(n !== undefined) return n;
  if(!_gWarned.has(m)){
    _gWarned.add(m);
    console.warn('[بيان · 123] نصّ بلا صيغة محايدة، فرُدّ المذكّر:', m);
  }
  return m;
}

/* ══════════════════════════════════════════════════════════════
   N · العدد والمعدود — دالّةٌ نقيّةٌ ثانية بجانب G()  (b106)

   🔑 **تحسم عند كتابة الرقم ما حسمته G() عند كتابة الصيغة.** وكانت
      الشيفرة تكتب المعدودَ مفرداً منصوباً لكلّ عدد — «٧ درساً» ·
      «٣ طالباً» — وهو خطأٌ نحويٌّ **يقرؤه الطالب** في بطاقة المادّة
      وفي كلّ لوحة.

   والصوابُ يتبع العدد:  ١ بلا عدد · ٢ مثنّى · ٣–١٠ جمعٌ مجرور ·
   ١١–٩٩ مفردٌ منصوب · ١٠٠ فصاعداً مفردٌ مجرور. والمركَّبُ يتبع
   آخرَه: ١٠٥ ⇒ «دروس» · ١١٥ ⇒ «درساً» — ولهذا `% 100`.

   📌 **وسابقتُها في المستودع لا خارجَه:** `card_game_match.js:59`
      فرّقت أربعَ حالاتٍ بيدها (بلا خدش · خدشٌ واحد · خدشان · خدوش).
      فهذه تعميمُ ما عمل هناك، لا اختراعُ نمطٍ جديد.

   ⚠️ **ولا تُستدعى حيث لا معدود:** «٧٥٪» و«٥ / ٧» ليسا عدداً ومعدوداً.
   ══════════════════════════════════════════════════════════════ */

/* الكلمةُ وحدها — لمن كتب الرقمَ بنفسه (كسرٌ · «س من ص» · صفٌّ ضيّق) */
export const NW = (n, one, two, few, many) => {
  const r = Math.abs(Number(n) || 0) % 100;
  return r >= 3 && r <= 10 ? few : r < 3 ? one : many;
};

/* العبارةُ كاملةً — وهي الأصل. والواحدُ والاثنان بلا رقمٍ لأنّ العربية
   لا تقول «١ درس» ولا «٢ درسان»: الصيغةُ نفسُها تحمل العدد. */
export function N(n, one, two, few, many){
  const v = Math.abs(Number(n) || 0);
  if(v === 1) return one;
  if(v === 2) return two;
  return `${AR(n)} ${NW(v, one, two, few, many)}`;
}

/* 🆕 b289 · **الاسمُ الأوّل** — لترحيب الرئيسة وزرّ الحساب، وكانت كلمةٌ وحدها تكتب «عبد» لعبد الله.
   🔑 ما يُركّب بما بعده (عبد · أبو · أم …) وما يُركّب بما قبله (… الدين · … الله) يبقيان معاً؛ وما سواهما كلمةٌ واحدة:
      «أل» وحدها ليست علامة، فأكثرُ أسماء العائلات بها («أحمد الشمري»). */
export function firstName(full){
  const [a = '', b = ''] = String(full || '').trim().split(/\s+/);
  const joined = /^(عبد|أبو|ابو|أم|ام|ابن|بنت|abd|abdel|abdul|abu|umm)$/i.test(a) || /^(الدين|الله|الإسلام|الاسلام|الحق|الهدى)$/.test(b);
  return b && joined ? a + ' ' + b : a;
}

/* 🆕 b210 · مدى الصفوف على المقرَّر (193) — «الصفوف ١٠–١٢»، وصفٌّ واحدٌ «الصف ١٠».
   موضعٌ واحد لقائمة المقرّرات في الإدارة وبطاقتها في المحرّر: نسختان لعبارةٍ واحدة تفترقان. */
export const gradesText = c => c.min_rank === c.max_rank
  ? `الصف ${AR(c.min_rank)}` : `الصفوف ${AR(c.min_rank)}–${AR(c.max_rank)}`;

/* اسمُ الدور — ومحايدُه **فراغ** لا مذكّر: الدرجُ يعرض تحته الصفَّ أو
   المدرسة، فيبقى السطرُ ذا معنًى بلا كلمة الدور. ولو رُدَّ «طالب» عند
   الغياب لخاطب تسعةَ عشرَ حساباً قائماً بصيغةٍ لم يختاروها. */
const roleWord = (role, g) =>
  role === 'student'         ? G(g, 'طالب', 'طالبة', '')
: role === 'teacher'         ? G(g, 'معلّم', 'معلّمة', '')
: role === 'admin'           ? G(g, 'مدير', 'مديرة', '')
: role === 'pending_teacher' ? 'طلب قيد المراجعة'
:                              '';

/* 🆕 b319 · رأسٌ للّوحة — ملاحظةُ مراجع التصميم: «الإشعارات بلا عنوان». كانت اللوحةُ تنفتح على بندٍ أو على
   «لا جديد» بلا ما يقول ما هي، ولوحةُ الحساب أختُها لها رأس (`.acct-head`). ⇒ «إشعاراتك» اسماً بالكاف لا خطاباً.
   ♿ والرأسُ `aria-hidden`: اللوحةُ `role="menu"` وكلُّ ابنٍ فيها بندٌ عند قارئ الشاشة، والتسميةُ في `aria-label` اللوحة. */
const BELL_H = `<p class="bell-h" aria-hidden="true">إشعاراتك</p>`;
function bellHtml(){
  const c = S.counts || {}, keys = destsOf().map(([k]) => k);
  const rows = BELL.filter(([dest, field]) => keys.includes(dest) && (c[field] || 0) > 0);
  if(!rows.length)
    return `${BELL_H}<div class="bell-empty">لا جديد — وهذا خبر طيّب</div>`;
  return BELL_H + rows.map(([dest, field, text]) =>
    `<button class="bell-item" data-r="${dest}" role="menuitem">
       <span class="bell-ic">${svg(dest)}</span>
       <span>${text(c[field])}</span>
     </button>`).join('');
}

/* الشعار — يُستنسخ من `#brand` حيث لزم: الشريطُ ورأسُ الدرج (b107).
   ⚠️ ولا نقرأ صنفَ العنصر كما هو: `nav()` تسبق `head()` في أكثر
      الشاشات، فقد نلتقط `hero` عالقةً من البوّابة. ⇒ الأصنافُ تُكتب
      هنا صراحةً، ولا يُؤخذ من الوسم إلا متّجهُه.
   📌 و`has-logo` مقصودةٌ لا غائبة: الشعار متّجهٌ حقيقيّ بنسخةٍ
      `compact` مبسّطة لأجل الأحجام الصغيرة، فيبقى حادّاً عند ٢٥px
      بلا حاجةٍ إلى الوردمارك النصّيّ الذي كان يعوّض عن الصورة القديمة. */
const brandMark = () =>
  `<div class="brand topbrand has-logo">${document.getElementById('brand')?.innerHTML || ''}</div>`;

/* ══════════════════════════════════════════════════════════════
   اللوحتان المتدلّيتان — الجرس وقائمة الحساب  (b107)

   🔓 **بابان لغرفتين، بعد أن كانا باباً لغرفةٍ واحدة.** كان زرُّ الحساب
      يفتح الدرجَ نفسَه، وعلّلناه بـ«بابان لغرفةٍ واحدة لا قائمتان».
      والنقضُ أنّ الغرفتين اثنتان لا واحدة: من نقر ☰ يسأل **أين أذهب**،
      ومن نقر صورتَه يسأل **ما شأن حسابي**. فكان الثاني يُفتح له درجُ
      الوجهات ويبحث عن «ملفّي» في ذيله. ⇒ الوجهةُ تُطلب من ☰،
      والحسابُ يُطلب من صورته.

   ⚠️ **ولوحةٌ تُفتح تطوي أختَها.** اللوحتان تتدلّيان من طرفي الشريط
      وعرضُ كلٍّ منهما ٣٠٠px، فشريطُ جوّالٍ لا يسعهما معاً.

   📌 والجرسُ يبقى **خارج** الاثنين كما كان (القرار ①): يُخفى الطريق
      لا النداء.
   ══════════════════════════════════════════════════════════════ */
const POP = {
  bell: ['bellPanel', 'bellBtn', '.bellwrap'],
  acct: ['acctPanel', 'acctBtn', '.acctwrap']
};

const popOpen = k => {
  const p = document.getElementById(POP[k][0]);
  return !!p && !p.hidden;
};

/* refocus: يُعاد التركيز إلى زرّها — لمن أغلق بـEsc، وإلا ضاع تركيزُه
   في أوّل الصفحة بلا خبر. ولا يُعاد عند النقر خارجها: الفأرةُ ذهبت
   إلى ما نقرته، فسحبُ التركيز منه يخطف ما قصده. */
function shutPop(k, refocus){
  if(!popOpen(k)) return;
  document.getElementById(POP[k][0]).hidden = true;
  const b = document.getElementById(POP[k][1]);
  b?.setAttribute('aria-expanded', 'false');
  if(refocus) b?.focus();
}

function closePops(){ Object.keys(POP).forEach(k => shutPop(k)); }

function togglePop(k, render){
  const show = !popOpen(k);
  closePops();
  if(!show) return;
  const p = document.getElementById(POP[k][0]);
  if(!p) return;
  render(p);
  p.hidden = false;
  document.getElementById(POP[k][1])?.setAttribute('aria-expanded', 'true');
  /* ⚠️ أوّلُ **بند** لا أوّلُ زرّ: قائمةُ الحساب قد تحمل سؤالَ الصيغة
     قبل بنودها، وإنزالُ التركيز على «أنا طالب» يجعل مسافةً واحدة
     جواباً عن سؤالٍ لم يُقرأ. */
  (p.querySelector('.menu-item') || p.querySelector('button'))?.focus();
}

/* الدرج يُبنى مرّةً في body — انظر القرار ③ */
function ensureDrawer(){
  if(document.getElementById('drawer')) return;
  const scrim = document.createElement('div');
  scrim.id = 'scrim'; scrim.className = 'scrim';
  scrim.onclick = closeDrawer;
  const d = document.createElement('aside');
  d.id = 'drawer'; d.className = 'drawer';
  d.setAttribute('aria-label', 'التنقّل');   // اسمان لقائمتين — لا «القائمة» لكليهما
  /* 🆕 b181 · ولا `role="dialog"` هنا بل عند الفتح (`openDrawer`): الدرجُ صار شريطاً
     ملتصقاً على الشاشة الواسعة، والملتصقُ ليس حواراً — ولو أعلن نفسَه حواراً دائماً
     لكذب على قارئ الشاشة كما كذبت لوحةٌ بـ`role="menu"` (عند `renderAcct`).
     📌 **وبعد الشريط لا آخرَ الصفحة:** الملتصقُ وجهاتٌ قبل المحتوى، فيبلغه التنقّلُ
        بلوحة المفاتيح أوّلاً — وهو في `body` كما كان (القرار ③)، أخاً لـ`#bar` لا ابناً. */
  document.body.append(scrim);
  bar.after(d);
  /* 🆕 b181 · و☰ يُنبئ بما يُرى بعد أن تُرسم الشاشة: شاشةُ العمل تُعرف بمحتواها،
     والمحتوى يصل بعد nav() (بعد الجلب) — فحالةُ الزرّ تُعاد كلّما تبدّل #app أو
     الشريط. مراقبٌ واحدٌ هنا لا في nav(): تلك تُنادى في كلّ شاشة فتتراكم. */
  new MutationObserver(syncMenuBtn).observe(app, { childList: true });
  new MutationObserver(syncMenuBtn).observe(bar, { childList: true });
  /* 🆕 b181 · والملتصقُ يبدأ تحت الشريط العلويّ — بارتفاعه المقيس لا برقمٍ يُكتب.
     ومراقبُ حجمٍ لا قياسٌ في nav(): ارتفاعُ الشريط يتبع العرض (٥٥px ضيّقاً و٥٧ واسعاً)،
     فقياسُ الشاشة الأولى كذب حين اتّسعت النافذةُ بلا تنقّل — فدخل الملتصقُ تحته ٢px (قِيس). */
  new ResizeObserver(() => document.documentElement.style
    .setProperty('--topbar-h', bar.offsetHeight + 'px')).observe(bar);

  /* نقرةٌ خارج لوحةٍ متدلّية تطويها — وللدرج غطاؤه فلا يشترك معهما.
     ⚠️ وموضعُه هنا لا في nav(): تلك تُنادى في كلّ شاشة، فمستمعٌ فيها
        يتراكم حتى يصير على المستند عشرون مستمعاً لحدثٍ واحد. */
  document.addEventListener('click', e => {
    const t = e.target;
    if(!(t instanceof Element)) return;
    Object.keys(POP).forEach(k => { if(!t.closest(POP[k][2])) shutPop(k); });
  });

  /* حبسُ التركيز والإغلاق بـEsc — على المستند لأن الدرج قد يُعاد رسمه */
  document.addEventListener('keydown', e => {
    /* واللوحةُ المتدلّية أولى بالإغلاق: التركيزُ فيها، وهي لا تُفتح
       مع الدرج أصلاً. ولذلك تسبق حارسَ `drawer-open` أدناه. */
    if(e.key === 'Escape')
      for(const k of Object.keys(POP))
        if(popOpen(k)){ shutPop(k, true); return; }
    if(!document.body.classList.contains('drawer-open')) return;
    if(e.key === 'Escape'){ closeDrawer(); return; }
    if(e.key !== 'Tab') return;
    const f = [...d.querySelectorAll('button:not([disabled])')];
    if(!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if(e.shiftKey && document.activeElement === first){ e.preventDefault(); last.focus(); }
    else if(!e.shiftKey && document.activeElement === last){ e.preventDefault(); first.focus(); }
  });
}

/* ═══════════ السؤالُ مرّةً — لمن لم يُسأل (123 · 125) ═══════════

   التسعةَ عشرَ القائمون سجّلوا قبل العمود، فصيغتُهم `null`. ومستوى
   النصّ يعاملهم بالمحايدة — **وهي حلٌّ مؤقّت لا غاية**: العربيةُ تُلزم
   بالصيغة، والمحايدةُ تُجمّد صوتَ بيان حيث كان يخاطب.

   🔑 **والنصُّ يقول لماذا، وإلا قُرئ جمعاً للجنس.** سؤالٌ عن «ذكر أم
      أنثى» في قائمة الحساب يُقرأ سمةً ديموغرافية تُجمَع — وهو بالضبط
      ما لا تفعله بيان. فيُسأل عن **الخطاب** ويُقال إنّه لغةٌ لا سمة.

   🔑 **والخياران بمفردات التسجيل نفسِها** («أنا طالبة» لا «مؤنّث»):
      المسجِّلُ رأى هذه العبارةَ يوم سجّل، **ومفردةٌ ثانية لشيءٍ واحد
      تُقرأ شيئاً آخر.**

   📌 **ولا زرَّ صرفٍ ولا تذكيرٌ متكرّر:** الكتلةُ لا تسبق شاشةً، ولا
      تُرى إلا حين يفتح صاحبُها قائمتَه بنفسه. وتختفي بالجواب.
   🔓 **وموضعُها انتقل من الدرج إلى قائمة الحساب (b107)**، والمبدأ لم
      يتغيّر بل اشتدّ: صيغةُ المخاطبة شأنُ حسابٍ لا وجهةُ تنقّل. */
function gramAsk(prof){
  if(prof.gram_gender || !prof.id) return '';
  const r = roleOf();
  const m = r === 'teacher' ? 'أنا معلّم' : r === 'admin' ? 'أنا مدير'   : 'أنا طالب';
  const f = r === 'teacher' ? 'أنا معلّمة': r === 'admin' ? 'أنا مديرة'  : 'أنا طالبة';
  return `
    <div class="gram-ask" id="gramAsk">
      <b>كيف نخاطبك؟</b>
      <p>لتصحّ صيغة الجُمَل — «أحسنتَ» أم «أحسنتِ». إعداد لغويّ
         يُقرأ في النصّ وحده، ولا يُستعمل في غيره.</p>
      <div class="nav">
        <button class="btn ghost" data-g="m">${m}</button>
        <button class="btn ghost" data-g="f">${f}</button>
      </div>
    </div>`;
}

/* الدرج — وجهاتٌ وحدها بعد `b107`. ورأسُه الشعارُ لا الهويّة: الهويّةُ
   صارت رأسَ قائمة الحساب، **وسطرٌ واحدٌ في موضعين يُضعف كليهما**.
   والدرجُ يغطّي الشعارَ في الشريط حين ينفتح، فيحمله بدله. */
function renderDrawer(active){
  const d = document.getElementById('drawer');
  if(!d) return;
  d.innerHTML = `
    <div class="drawer-head">
      ${brandMark()}
      <button class="iconbtn" id="drawerX" aria-label="إغلاق">${svg('close')}</button>
    </div>
    <nav class="drawer-nav" aria-label="الوجهات">
      ${/* 🆕 b181 · و`aria-current` على الوجهة الحاضرة: الشريطُ الظاهرُ يجيب «أين أنا؟»
            للعين بلونه — فيجيبه لقارئ الشاشة بكلمته. */''}
      ${destsOf().map(([k, label]) => `
        <button class="menu-item ${k === active ? 'on' : ''}" data-r="${k}"
                ${k === active ? 'aria-current="page"' : ''}>
          ${svg(k)}<span>${label}</span>
          ${NCOUNT[k] ? `<span class="bdg soft" data-n="${NCOUNT[k]}" hidden></span>` : ''}
        </button>`).join('')}
    </nav>`;
  d.querySelector('#drawerX').onclick = closeDrawer;
  wire(d);
}

/* ═══════════ قائمة الحساب — ما يخصّ صاحبَها لا وجهتَه  (b107) ═══════════

   ⚠️ **ولا `role="menu"` عليها.** فيها ما ليس ببند: سطرُ الهويّة وسؤالُ
      الصيغة. ولوحةٌ تُعلن نفسَها قائمةَ بنودٍ ثمّ تحمل غيرَها **تكذب على
      قارئ الشاشة**، وهو لا يرى ما يصحّح لها. والجرسُ بنودٌ خُلَّص فبقي
      على `role="menu"` — الفرقُ في المحتوى لا في الذوق. */
function renderAcct(p){
  const prof = S.prof || {};
  /* 🆕 123 · سطرُ الهوية: الدورُ بصيغة صاحبه، ثمّ ما يُعرِّفه — الصفُّ
     للطالب والمدرسةُ للمعلّم. ومن لم يُسأل بعدُ يسقط دورُه ويبقى
     تعريفُه، **فلا يُخاطَب بصيغةٍ لم يخترها**. والسطرُ يُخفى إن خلا
     الاثنان معاً، وإلا حجز حشوَه فارغاً. */
  const sub = [roleWord(roleOf(), prof.gram_gender),
               prof.klass || prof.school].filter(Boolean).join('، ');   // 🆕 b179 · «،» — joinList
  p.innerHTML = `
    <div class="who acct-head">
      ${/* 🔓 b107 · «تغيير صورتي» لم يعد بنداً — صار **قلماً على الصورة
            نفسِها**. والحجّة أنّ الفعل يسكن الشيءَ الذي يغيّره: بندٌ في
            قائمةٍ يسمّي الصورةَ بالكلام، وقلمٌ عليها يشير إليها بلا
            كلام. وبندٌ أقلُّ في قائمةٍ تُفتح كلَّ يوم.
            📌 وسابقتُه في المستودع: `125` جعل أيقونةَ البند علامتَه
               نفسَها مصغَّرةً — «أصدقُ أيقونةٍ للفعل نتيجتُه». وهذا
               تمامُ تلك الفكرة لا نقضُها. */''}
      <button class="av-edit" data-r="avatar" aria-label="تغيير صورتي">
        ${markSlot(prof, 40)}
        <span class="av-pen">${svg('pen')}</span>
      </button>
      <span class="who-t">
        <b dir="auto">${esc(prof.full_name || 'حسابك')}</b>
        ${sub ? `<span>${esc(sub)}</span>` : ''}
      </span>
    </div>
    ${gramAsk(prof)}
    ${/* 🆕 b103 · و«ملفّي» شاشةٌ واحدةٌ للدورين تتفرّع بالدور — قسمُ
          الحساب فيها واحدٌ حرفاً، ونسختان تتفارقان. */''}
    <button class="menu-item" data-r="profile">${svg('profile')}<span>ملفّي</span></button>
    <button class="menu-item" id="themeBtn">${svg('theme')}<span>تبديل السِمة</span></button>
    <button class="menu-item danger" data-r="out">${svg('out')}<span>خروج</span></button>`;

  /* والسِمةُ لا تطوي اللوحة: من بدّلها قد يبدّلها ثانيةً ليقارن. */
  p.querySelector('#themeBtn').onclick = toggleTheme;

  /* 🔴 **والفشلُ يُقال ولا يُبتلع.** لو أُخفيت الكتلةُ بمجرّد النقر ثمّ
     رُدّ الحفظ لظنّ صاحبُها أنّه أجاب، ثمّ وجد السؤالَ عائداً غداً بلا
     سبب. ⇒ يُعطَّل الزرّان ريثما يُردّ الجواب، ويُرجَعان عند الخطأ. */
  p.querySelectorAll('#gramAsk [data-g]').forEach(b => b.onclick = async () => {
    if(!gramSetter) return;
    const btns = p.querySelectorAll('#gramAsk [data-g]');
    btns.forEach(x => x.disabled = true);
    const err = await gramSetter(b.dataset.g);
    if(err){
      btns.forEach(x => x.disabled = false);
      toast('تعذّر الحفظ — ' + (err.message || '')); return;
    }
    S.prof.gram_gender = b.dataset.g;
    renderAcct(p);                 // السطرُ والكتلةُ يتبعان الجواب فوراً
  });

  wire(p);
}

export function closeDrawer(){
  if(!document.body.classList.contains('drawer-open')) return;
  document.body.classList.remove('drawer-open');
  const d = document.getElementById('drawer');
  d?.removeAttribute('role'); d?.removeAttribute('aria-modal');   // 🆕 b181 · الحوارُ ما دام عائماً
  const b = document.getElementById('menuBtn');
  b?.setAttribute('aria-expanded', 'false');
  b?.focus();
}

function openDrawer(){
  ensureDrawer();
  closePops();                     // لوحةٌ متدلّيةٌ تحت الغطاء تُنقر ولا تُرى
  const d = document.getElementById('drawer');
  d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true');   // 🆕 b181 · والتعليلُ عند ensureDrawer
  document.body.classList.add('drawer-open');
  document.getElementById('menuBtn')?.setAttribute('aria-expanded', 'true');
  /* بعد الرسم لا قبله، وإلا ذهب التركيز إلى عنصرٍ لم يظهر بعد */
  requestAnimationFrame(() =>
    document.querySelector('#drawer .menu-item')?.focus());
}

/* ══════════════════════════════════════════════════════════════
   🆕 b181 · الشريطُ الجانبيّ — والحكمُ كلُّه في base.css («الدرجُ شريطٌ جانبيّ»)

   🔑 **والشرطُ يسكن CSS وحدها، وهذه تقرؤه ولا تعيد كتابته.** متى التصق الدرج
      (شاشةٌ واسعة · لا بوّابة · لا شاشةَ عمل) حكمٌ يُشتقّ من المحتوى بـ`:has()` —
      فلو كُتب ثانيةً هنا لافترقت النسختان يومَ تُضاف شاشةُ عمل. ⇒ `--nav-docked`.
   🔑 **و☰ زرٌّ واحد بفعلين:** على الملتصق يطويه ويبسطه ويُحفظ الاختيار؛ وحيث لا
      التصاق (الضيّقة · الاختبار · الكتاب · المحرّر) يفتح الدرجَ فوق المحتوى كما كان.
   📌 **والحالةُ الأولى في رأس index.html** (`data-nav` قبل أوّل رسم — كالسِمة):
      مفتوحٌ من ١٢٨٠px ومطويٌّ دونها، ولا تُحفظ حتى يختار صاحبُها. فالمحفوظُ اختيارٌ
      لا افتراضٌ تجمّد على شاشةٍ أولى. */
const navDocked = () =>
  getComputedStyle(document.body).getPropertyValue('--nav-docked').trim() === '1';

/* `aria-expanded` يتبع ما يُرى: البسطَ على الملتصق، والفتحَ على العائم */
function syncMenuBtn(){
  const b = document.getElementById('menuBtn');
  if(!b) return;
  b.setAttribute('aria-expanded', String(navDocked()
    ? document.documentElement.dataset.nav !== 'rail'
    : document.body.classList.contains('drawer-open')));
}

function onMenu(){
  if(!navDocked()) return openDrawer();
  const next = document.documentElement.dataset.nav === 'rail' ? 'open' : 'rail';
  document.documentElement.dataset.nav = next;
  /* ⚠️ وlocalStorage يرمي في التصفّح الخاصّ — فالطيُّ يقع ولو لم يُحفظ (كالسِمة) */
  try{ localStorage.setItem('bayan.nav', next); }catch(e){}
  syncMenuBtn();
}

/* ══════════════════════════════════════════════════════════════
   البحث  (b67)

   🔒 وui.js لا تلمس القاعدة — كعادتها. النداء والوجهةُ يُسجَّلان من
      auth.js بـregisterSearch، فتبقى هذه الوحدة ورقةً في شجرة
      الاستيراد بلا دورة. نفس نمط registerCounts و registerRoutes.

   🔴 والعرضُ مجموعٌ بالنوع لا قائمةً مسطّحة. والسبب مقيسٌ لا مذوَّق:
      word_similarity تقارن المكتوبَ بالمنصوص، ونصُّ البطاقة كلمةٌ
      ونصُّ الدرس جملة — فترتفع البطاقةُ فوق الدرس في قائمةٍ واحدة
      وإن كان الدرسُ هو المقصود. والرتبةُ **داخل النوع** صادقة،
      **وبين الأنواع** لا معنى لها. ⇒ تُستعمل حيث تصدُق وتُهمَل
      حيث لا تصدُق: ترتيبُ الأنواع تعليميٌّ ثابت — ما تتعلّم منه
      أوّلاً، ثمّ سجلُّ ما أخطأتَ فيه.
   ══════════════════════════════════════════════════════════════ */

/* [الأيقونة · العنوان] — وترتيبُ المفاتيح هو ترتيبُ المجموعات */
const SKIND = {
  lesson: ['subjects', 'الدروس'],
  item:   ['feedback', 'المصادر'],
  card:   ['cards',    'البطاقات'],
  answer: ['perf',     'أخطاؤك وتشخيصها']
};

let searchRun = null, searchGo = null;
export function registerSearch(run, go){ searchRun = run; searchGo = go; }

/* ⚠️ حارسُ السباق. الكتابةُ السريعة تُطلق نداءاتٍ متتابعة، وردودُها
   تصل بغير ترتيبها — فيغلب ردُّ «الهم» ردَّ «الهمزة» فيرى الطالب
   نتائجَ حرفٍ حذفه. ولا خطأ يظهر: نتائجُ معقولةٌ لسؤالٍ قديم. */
let sSeq = 0, sTimer = null;

function ensureSearch(){
  if(document.getElementById('sbox')) return;
  const b = document.createElement('div');
  b.id = 'sbox'; b.className = 'sbox';
  b.innerHTML = `
    <div class="spanel" role="dialog" aria-modal="true" aria-label="البحث">
      <div class="sbar">
        ${svg('search')}
        ${/* 🔓 b139 · وسقط النائبُ («دروسك ومصادرك وبطاقاتك وأخطائك»)
              — **قرارُ صاحب المنصّة: من قصد البحثَ يعرف ما يطلب.**
           ♿ و`aria-label` تبقى: النائبُ زينةٌ بصرية، **والتسميةُ حقُّ
              قارئ الشاشة** — ولو كانت التسميةَ الوحيدة لصار الحقلُ
              مجهولاً عنده بسقوطها. وهما منفصلتان هنا أصلاً. */''}
        <input class="sin" id="sin" type="search" dir="auto" autocomplete="off"
               aria-label="نصّ البحث" aria-controls="sres">
        <button class="iconbtn" id="sx" aria-label="إغلاق البحث">${svg('close')}</button>
      </div>
      <div class="sres" id="sres" aria-live="polite"></div>
    </div>`;
  document.body.append(b);

  const input = b.querySelector('#sin');
  b.querySelector('#sx').onclick = closeSearch;
  /* نقرةٌ على الخلفية تُغلق، ونقرةٌ داخل اللوحة لا */
  b.onclick = e => { if(e.target === b) closeSearch(); };
  input.oninput = () => askSearch(input.value);

  /* ⚠️ المستمع على الصندوق لا على المستند: nav() تُستدعى في كل شاشة،
     ومستمعٌ فيها يتراكم حتى يصير عشرون لحدثٍ واحد. وهذا يُبنى مرّةً. */
  b.addEventListener('keydown', e => {
    if(e.key === 'Escape'){ e.preventDefault(); closeSearch(); return; }
    if(e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    const rows = [...b.querySelectorAll('.sr')];
    if(!rows.length) return;
    e.preventDefault();
    const i = rows.indexOf(document.activeElement);
    /* السهم الأعلى من أول صفٍّ يعود إلى الحقل لا يقف: الطالب يصحّح
       ما كتب أكثر ممّا يعيد الفتح. */
    const n = e.key === 'ArrowDown' ? Math.min(i + 1, rows.length - 1)
                                    : (i <= 0 ? -1 : i - 1);
    (n < 0 ? input : rows[n]).focus();
  });
}

/* الحدُّ الأدنى حرفان — والقاعدةُ هي الحاكمة لا هذا السطر: search_all
   تُطبّع ثمّ تردّ ما دون حرفين. وهذا يوفّر نداءً لا يُغيّر حكماً،
   فلا يُنسَخ منطقُ التطبيع هنا ليفارق أصلَه يوماً. */
function askSearch(q){
  clearTimeout(sTimer);
  const my = ++sSeq;
  /* 🆕 b139 · ويُمرَّر `q` لا الفراغُ: صارت `paintSearch` تفرّق بين
     **صندوقٍ لم يُكتب فيه شيء** و**حرفٍ واحدٍ كُتب** — وهما حالان
     لا حال. والفراغُ كان يُرسَل فيستويان. */
  if((q || '').trim().length < 2){ paintSearch(null, q || ''); return; }
  sTimer = setTimeout(async () => {
    if(!searchRun) return;
    let res;
    try{ res = await searchRun(q); }catch(e){ res = { error:e }; }
    if(my !== sSeq) return;                       // ردٌّ متأخّرٌ لسؤالٍ مضى
    paintSearch(res.error ? null : (res.data || []), q, res.error);
  }, 260);
}

function paintSearch(hits, q, error){
  const box = document.getElementById('sres');
  if(!box) return;

  if(error){ box.innerHTML = errBox(error, 'البحث'); return; }
  if(hits === null){
    /* 🔓 b139 · وسقط شرحُ البحث («يبحث في دروسك ومصادرها وبطاقاتك —
       وفي أخطائك وتشخيصها. ويمكن كتابة نوع الخطأ نفسه») — **قرارُ صاحب
       المنصّة: من قصد البحثَ يعرف ما يطلب.** وهو يُعرَض قبل أن يُكتب
       حرف، فيُقرأ مرّةً ثمّ يصير جداراً بين الطالب وحقله.

       🔑 **والصندوقُ الفارغ يصمت، والحرفُ الواحد يُجاب.** وهما حالان
          كانتا واحدة: `askSearch` تُرسل فراغاً في الحالين. والفرقُ
          ليس تنميقاً — **من كتب حرفاً ولم يرَ شيئاً يظنّ البحثَ معطّلاً**،
          وذاك الصمتُ الذي يُصدَّق (AGENTS §٥·⑤). والحدُّ الأدنى حكمٌ
          في القاعدة (`search_all`)، فيُقال ولا يُترك يُحزَر.
       ⚠️ وسطرٌ واحد لا سطران: «حرفان فأكثر» جوابٌ تامّ، وما تحته كان
          شرحاً لا جواباً. */
    box.innerHTML = q
      ? `<div class="s-msg"><b>حرفان فأكثر</b></div>`
      : '';
    return;
  }
  if(!hits.length){
    box.innerHTML = `<div class="s-msg"><b>لا شيء يطابق «${esc(q)}»</b>
      كلمة واحدة، أو جذر الكلمة بلا سوابق ولواحق.</div>`;
    return;
  }

  box.innerHTML = Object.entries(SKIND).map(([kind, [ic, label]]) => {
    const rows = hits.filter(h => h.kind === kind);
    if(!rows.length) return '';
    return `<div class="sgrp">${label}<i>${AR(rows.length)}</i></div>` +
      rows.map((h, i) => `
        <button class="sr" data-k="${esc(kind)}" data-i="${esc(String(i))}">
          <span class="sr-ic">${svg(ic)}</span>
          <span class="sr-b">
            <span class="sr-t" dir="auto">${esc(h.title || '')}</span>
            ${(h.subject || h.snippet) ? `<span class="sr-s" dir="auto">${
              esc(joinList([h.subject, h.snippet].filter(Boolean)))}</span>` : ''}
            ${h.dx ? `<span class="sr-dx" dir="auto">${esc(h.dx)}</span>` : ''}
          </span>
        </button>`).join('');
  }).join('');

  box.querySelectorAll('.sr').forEach(el => el.onclick = () => {
    const hit = hits.filter(h => h.kind === el.dataset.k)[+el.dataset.i];
    closeSearch();
    if(hit && searchGo) searchGo(hit);
  });
}

export function openSearch(){
  ensureSearch();
  closeDrawer();
  closePops();
  document.body.classList.add('search-open');
  /* بعد الرسم لا قبله: عنصرٌ ما زال visibility:hidden لا يقبل التركيز */
  requestAnimationFrame(() => {
    const i = document.getElementById('sin');
    if(i){ i.select(); i.focus(); }
    if(!document.getElementById('sres').innerHTML) paintSearch(null, '');
  });
}

export function closeSearch(){
  if(!document.body.classList.contains('search-open')) return;
  sSeq++;                                   // يُلغي ردّاً في الطريق
  clearTimeout(sTimer);
  document.body.classList.remove('search-open');
  document.getElementById('searchBtn')?.focus();
}

/* «/» يفتح البحث — ولا يُسرَق المحرف ممّن يكتبه في حقل.
   ويُسجَّل مرّةً واحدة عند أول nav()، لا في كل شاشة. */
let slashOn = false;
function bindSlash(){
  if(slashOn) return; slashOn = true;
  document.addEventListener('keydown', e => {
    if(e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
    if(document.body.classList.contains('gate')) return;
    if(document.body.classList.contains('search-open')) return;
    const t = e.target;
    if(t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    e.preventDefault();
    openSearch();
  });
}

const toggleBell = () => togglePop('bell', p => { p.innerHTML = bellHtml(); wire(p); });
const toggleAcct = () => togglePop('acct', renderAcct);

/* ممرٌّ واحد للتوجيه: كلُّ [data-r] يُغلق ما فُتح ثم يذهب.
   والإغلاق قبل الذهاب لا بعده — فالشاشة الجديدة تُرسم وقد خلا الطريق. */
function wire(root){
  root.querySelectorAll('[data-r]').forEach(b => b.onclick = () => {
    const go = ROUTES[b.dataset.r];
    closeDrawer();
    closePops();
    if(go) go();
  });
}

/* 🆕 b260 · **اتجاهُ المحتوى ولسانُه** — للمكتبة الإنجليزيّة (قرارُ المالك · ٢٢ نوفمبر: «استخدم اللغة الإنجليزية أيضاً داخل المكتبة
   الإنجليزية · وحافظ على شريط المنصة والتشخيص عربي»).
   🔑 **على `#app` لا على `body`:** ورقةُ التسكين (`paperDir` · quiz.js) تقلب `body` فينقلب الشريطُ والدرجُ معها — والمالكُ أبقى
      إطارَ المنصّة عربيّاً هنا. و`#bar` معه حين يحمل عدّادَ الاختبار وحده (`withBar`): ذاك شريطُ الورقة لا شريطُ المنصّة.
   🔑 **والردُّ في `nav()` وحدها:** كلُّ شاشةٍ تبدأ بها، فالاتجاهُ لا يتسرّب من المكتبة إلى مادّةٍ بعدها — ولا يُعتمد على شاشةٍ
      أن «تتذكّر» ردَّه. والشاشةُ الإنجليزيّة تضعه بعد `nav()`. */
export function contentDir(en, withBar = false){
  for(const el of withBar ? [app, bar] : [app]){
    if(en){ el.dir = 'ltr'; el.lang = 'en'; }
    else { el.removeAttribute('dir'); el.removeAttribute('lang'); }
  }
}

/* 🆕 b271 · **موادُّ الإنجليزيّة بواجهةٍ إنجليزيّة** — قرارُ المالك (٩ ديسمبر): «نعم ابدأ في English, STEP, English Lab, IELTS
   مع بقاء شريط المنصّة والتشخيص بالعربية كما في المكتبة». فحدُّ `b260` نفسُه: المحتوى يساراً (`contentDir`) والإطارُ عربيّ.
   🔑 **بالرمز لا بالنوع ولا بلغة المصدر:** `list_subjects` لا ترسل `family` (والعلّةُ عند `LIBRARIES` في student.js)، ولغةُ
      المصدر لا تصلح دليلاً — اختباراتُ English التسعة والتسعون كلُّها `ar` (قِيس ٩ ديسمبر). ومادّةٌ إنجليزيّةٌ جديدة تُضاف هنا بسطر.
   ⚠️ **والمكتبةُ الإنجليزيّة (`sk_read`) ليست منها:** لها لسانُها وألفاظُها (`libEn` · library.js) — «Back to shelves» لا
      «Back»، ونجومٌ وختامُ كتاب. وخلطُ الاثنين يُدخل ألفاظَ المكتبة دروساً لا رفوفَ لها.
   ⚠️ **و`S.subj` تبقى على آخر مادّة** (حارسُ `quizInLesson` · quiz.js): فهذا يُسأل حيث المادّةُ مادّةُ الشاشة بيقين — صفحةُ
      الدرس وما يُفتح منها — وما يُشارَك بين شاشتين (مشغّلُ السطور في مراجعة الاختبار) يأخذ اللسانَ وسيطاً صريحاً لا يقرؤه. */
const EN_SUBJECTS = new Set(['eg_eng', 'STP1', 'sk_lab', 'sk_ielts']);
export const enSubject = subj => EN_SUBJECTS.has(subj?.code);
/* 🆕 b300 · **ومادّةُ المحرّر** تصل من `author_tree` بلا `code`، وفيها `content_lang` (409) — فبه تُعرف مادّةُ الإنجليزيّة هناك
   (صفحتا المقرَّر والدرس · قرارُ المالك ١٤ ديسمبر)، والرمزُ احتياطٌ إن وصل. */
export const enAuthor = subj => subj?.content_lang === 'en' || enSubject(subj);

/* 🆕 b271 · **ولغةُ محتوى المادّة في المحرّر** (`subjects.content_lang` · 409 · تصل بـ`author_tree`): بها تبدأ قوائمُ «اللغة» في
   نماذج النصّ المشترك والمصدر والبطاقة لما يُنشأ — وكانت تبدأ بالعربيّة في كلّ مادّة، فوُلد الإنجليزيُّ ar.
   ⚠️ وليست هي `enSubject`: تلك تحكم الواجهة (والمكتبةُ الإنجليزيّة لغتُها en ولا تدخلها)، وهذه تحكم وسمَ المحتوى.
   وقبل تطبيق 409 لا مفتاحَ ⇒ null فيبقى ما كان (العربيّة)، والقاعدةُ بعده تملأ الغائبَ بلغة المادّة على كلّ حال. */
export const authorLang = sid => (S.tree?.subjects || []).find(s => String(s.id) === String(sid))?.content_lang || null;

// active = مفتاح الوجهة الحالية · النقر على النشط يُعيد التحميل
export function nav(active, path){
  contentDir(false, true);      // 🆕 b260 · الاتجاهُ يُردّ مع كلّ شاشة — التعليلُ عند `contentDir`
  writeAddress(active, path);   // 🆕 b166 · العنوانُ يتبع القسم · b167 · وعنوانَ الشاشة إن سمّته — التعليلُ عند PATHS
  setWide(false);
  bar.innerHTML =`<div class="topbar">
    <button class="iconbtn" id="menuBtn" aria-label="التنقّل"
            aria-expanded="false" aria-controls="drawer">${svg('menu')}</button>
    ${brandMark()}
    ${/* 🆕 b313 · عنوانُ الشاشة في الحزام — نسخةٌ مرئيّةٌ من `#head` تملؤها `syncBand`، و`aria-hidden`
          لأنّ `h1#head` باقٍ لقارئ الشاشة (مخفيٌّ بصرياً في css/lawha.css). والتعليلُ في رأس ذلك الملفّ. */''}
    <div class="lw-title" aria-hidden="true"><span class="lw-ic"></span><span class="lw-t" dir="auto"></span><span class="lw-sec"></span></div>
    <span class="topgap"></span>
    <button class="iconbtn" id="searchBtn" aria-label="البحث">${svg('search')}</button>
    <span class="bellwrap">
      <button class="iconbtn" id="bellBtn" aria-label="الإشعارات"
              aria-expanded="false" aria-haspopup="menu">${svg('bell')}<span
        class="bdg" id="bellBdg" hidden></span></button>
      <div class="bellpanel" id="bellPanel" role="menu" aria-label="إشعاراتك" hidden></div>
    </span>
    <span class="acctwrap">
      <button class="acct" id="acctBtn" aria-label="حسابك"
              aria-expanded="false" aria-haspopup="true">
        ${markSlot(S.prof || {}, 30)}
        <span class="acct-n" dir="auto">${esc(firstName(S.prof?.full_name))}</span>
      </button>
      <div class="acctpanel" id="acctPanel" aria-label="حسابك" hidden></div>
    </span>
  </div>`;

  ensureDrawer();
  ensureSearch();
  bindSlash();
  renderDrawer(active);
  paintCounts();
  syncMarks();      // مرّةً في عمر الصفحة — الحارسُ داخلها (125)

  bar.querySelector('#searchBtn').onclick = openSearch;
  bar.querySelector('#menuBtn').onclick = onMenu;       // 🆕 b181 · يطوي الملتصقَ أو يفتح العائم
  bar.querySelector('#acctBtn').onclick = toggleAcct;   // غرفتان وبابان (b107)
  bar.querySelector('#bellBtn').onclick = toggleBell;
  syncMenuBtn();
  syncBand();
}

/* 🆕 b313 · «اللوحة» — عنوانُ الحزام يُنسخ من `#head` ومن الوجهة الحاضرة في الدرج.
   🔑 ويُنادى من الممرّين الإجباريّين كليهما: `nav()` تبني الشريطَ من جديد فتمحوه،
      و`head()` تغيّر العنوان — وأيُّهما جاء آخراً كتب الصواب، فلا ترتيبَ يُشترط على الشاشات.
   📌 و`textContent` لا `innerHTML`: العنوانُ يأتي من القاعدة. والأيقونةُ وحدها تُنسخ
      `outerHTML` لأنّها من `svg()` لا من مستخدم.
   🔑 ويرث تحفُّظَ الترويسة لأنّه نسخةٌ منها: ما أخفته `head()` (اسمُ المحطّة · b142) لا يظهر هنا. */
function syncBand(){
  const b = bar.querySelector('.lw-title');
  if(!b) return;
  const h = document.getElementById('head'), on = document.querySelector('#drawer .menu-item.on');
  b.querySelector('.lw-t').textContent = h && h.style.display !== 'none' ? h.textContent : '';
  b.querySelector('.lw-sec').textContent = on?.querySelector('span')?.textContent || '';
  b.querySelector('.lw-ic').innerHTML = on?.querySelector('svg')?.outerHTML || '';
}

/* ── صندوق خطأ: يُظهر رسالة Supabase كاملة بدل ابتلاعها ──
   يُدرَج في أعلى الشاشة ولا يمسح بقيتها. */
export function errBox(error, where){
  if(!error) return '';
  /* 🆕 b338 · وانقطاعُ الاتصال ليس عطلاً يُبلَغ: لا رمزَ ولا تفاصيل (و`details` فيها مكدّسُ الاستدعاء كاملاً) ولا نسخة —
     بل ما وقع وما يُفعل. والأصلُ في الطرف عند `plainErr`. */
  if(isNetErr(error)){ console.warn('[بيان · الاتصال]', where, error);
    return `<div class="err"><b>تعذّر: ${esc(where)}</b>${esc(netSay('ar')[0])}</div>`; }
  return `<div class="err"><b>تعذّر: ${esc(where)}</b>
    ${esc(error.message || 'خطأ غير معروف')}
    ${error.code    ? `<div class="line" style="margin-top:7px">الرمز: <b>${esc(error.code)}</b></div>` : ''}
    ${error.details ? `<div class="line">${esc(error.details)}</div>` : ''}
    ${error.hint    ? `<div class="line">تلميح: ${esc(error.hint)}</div>` : ''}
    <div class="line" style="margin-top:7px;opacity:.65">نسخة الواجهة: ${BUILD}</div></div>`;
}

/* ── التمرير ── */
export const scrollTop    = () => window.scrollTo({ top:0, behavior:'smooth' });
export const scrollBottom = () => window.scrollTo({ top:document.body.scrollHeight, behavior:'smooth' });
/* ── محرّك الرياضيات: يُحمَّل كسولاً عند أول معادلة تُرى ──
   شاشةٌ بلا رياضيات لا تدفع بايتاً واحداً. */
let mjReady = null;
function loadMathJax(){
  if (mjReady) return mjReady;
  return mjReady = new Promise((ok, no) => {
    const css = document.createElement('link');
    css.rel = 'stylesheet'; css.href = ARABIC_EXT + '/arabic.css';
    document.head.appendChild(css);   // الإضافة لا تحمّل تنسيقها بنفسها

    /* الضبط يسبق التحميل، ومسارُ الإضافة داخل AuthorInit:
       MathJax.Ajax لا يوجد قبل التحميل، وضبطُ المسار يجب أن يقع
       قبل أن تبدأ في تحميل إضافاتها. لحظتان متعاكستان — و
       AuthorInit هي الدالّة التي تناديها المكتبة بينهما. */
    window.MathJax = {
      extensions: ["[arabic]/arabic.js"],
      jax: ["input/TeX", "output/CommonHTML"],
      CommonHTML: { undefinedFamily: 'Amiri' },  // ⚠️ اسمٌ واحد لا قائمة — علّة موثَّقة
      showMathMenu: false,
      messageStyle: 'none',
      /* تصريحٌ لازم: يمنع $ أن يصير محدِّداً في أي حال */
      tex2jax: { inlineMath: [['\\(','\\)']], displayMath: [['\\[','\\]']] },
             /* ماكرو تمرير: \en{…} يمرّ محتواه كما هو، ووجودُه وحده هو
         الإشارة إلى fmt بألّا تلفّ. ⇒ الباب اللاتينيّ في مقرَّرٍ عربيّ. */
      /* ماكرو تمرير: \en{…} يمرّ محتواه كما هو، ووجودُه وحده هو
         الإشارة إلى fmt بألّا تلفّ. ⇒ الباب اللاتينيّ في مقرَّرٍ عربيّ.
         🔑 ورموز المنهج (ت · ح · ك · ص) تُكتب حروفاً في المصدر لا ماكرو:
            قِيس أن الناتج واحد، والحرف يعرفه المؤلّف والماكرو لا. */
      TeX: { Macros: { en: ['#1', 1] } },
      AuthorInit(){
        MathJax.Ajax.config.path["arabic"] = ARABIC_EXT;
        MathJax.Hub.Register.StartupHook("End", ok);
      }
    };
    const s = document.createElement('script');
    s.src = MATHJAX_SRC; s.onerror = no;
    document.head.appendChild(s);
  });
}

/* الممرّ الإجباريّ — مراقبٌ واحد يُسجَّل مرة في start().
   والبديل نداءٌ بعد كل innerHTML: يُنسى في أوّل شاشة تُكتب بعد
   شهر، فتظهر المعادلات مصدراً خاماً **بلا خطأ في أيّ سجلّ**. */
export function mathBoot(root){
  const draw = () => {
    const list = [...root.querySelectorAll('.tex:not(.done)')];
    if (!list.length) return;                 // ← الحارس: يوقف الدورة
    list.forEach(el => el.classList.add('done'));  // قبل الرسم لا بعده
    loadMathJax()
      .then(() => MathJax.Hub.Queue(["Typeset", MathJax.Hub, list]))
      .catch(() => {});                       // فشل ⇒ يبقى المصدر ظاهراً
  };
  new MutationObserver(draw).observe(root, { childList:true, subtree:true });
  draw();
}
