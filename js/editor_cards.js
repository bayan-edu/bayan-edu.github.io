/* ══════════════════════════════════════════════════════════
   بيان — editor_cards.js  ④  البطاقات

   أداةُ إنتاجٍ لا استهلاك — ولهذا سبقت شاشةَ الطالب:
   الشاشة تُصقل ببطاقةٍ تُراجَع، والمحرّر هو الذي يُنتجها.

   🔑 والمجموعة تتبع (مادة · صفّ) لا مقرَّراً — لأن lessons لا
      تحمل course_id، وcourses.path_id يجعل الدرسَ الواحد ينتمي
      لعدّة مقرَّرات. ⇒ ندخل من المقرَّر ونكتب subject_id + level_id.

   وقلبُ الشاشة زرُّ «لصق قائمة»: عمودان من Word أو Excel، يُحلَّلان
   في المتصفح ثم save_cards في نداءٍ واحد. وإعادة اللصق **تصحيحٌ
   لا تكرار** — الفهرس على (deck_id, front_key) يتكفّل بذلك.

   🆕 b135 · وقد صار للوسائط محرّر: زرُّ رفعٍ لكلّ حقلٍ من الثلاثة
      (صورةُ الوجه · صورةُ المعنى · النُّطق) عبر `attachUpload`، والمفتاحُ
      يُلصق يدوياً كما كان فلا يُكسَر عُرف. والجرّةُ في الوجهين معاً —
      في المعاينة أسفلَ هذا الملفّ وفي جلسة الطالب بنداءٍ واحد
      (`cardImg` في `ui.js`)، فلا يرى المؤلّف ما لا يراه الطالب.
      وسلسلةُ الصورة: `160` العمودُ والمخزن · `161` البوّابةُ وdeck_cards ·
      `162` وdue_cards — فبلغت الطالبَ، وقِيس ذلك على الحيّ لا بالظنّ.

   🆕 b216 · وصوتُ الوجه العربيّ يُولَّد من النموذج نفسِه (`card_voice.js`): مفتاحُه يملأ حقلَ النطق، وحفظُ البطاقة هو الاعتماد.

   🆕 b346 · **الشاشةُ على مستودع المادّة** (`spec-card-banks.md` §٢·٥ · الجزء ٥ب · القاعدة `471`):
      · تُقرأ بـ`bank_cards` **بنطاق** لا بمجموعة — شريطٌ فوق المِصفاة اعتمده المالك (الخيار أ · ٢٥ ديسمبر): «دروس هذا المقرَّر»
        (الافتراض) · «‹المادّة› كلّها» · «مستودع ‹…› كلّه» (لا يُحمَّل إلّا بطلب · لمشرفيه) · «بلا درس»، وبجانب كلٍّ عددُه.
        فمستودعُ English ٤٤٨٣ بطاقة (نحو ٣ م.ب) لا يُحمَّل كلُّه لمن فتح مقرَّراً فيه سبعُ بطاقات.
      · والجديدةُ تُكتب في `write_deck` (الخادمُ يختارها: المستودعُ إن كانت فيه بطاقات، وإلّا مجموعةُ مستوى المقرَّر) —
        **فسقط نموذجُ «إنشاء مجموعة» وحذفُ الفارغة** (ق٦): المستودعُ يُنشئه المالك ولا يُحذف.
      · **واللصقُ يُصنَّف قبل الحفظ** (`classify_cards`): جديدةٌ تُكتب · موجودةٌ بمعناها تُربط فقط · موجودةٌ بمعنًى آخر يختار المؤلّفُ لها
        (هي نفسُها، أو معنًى ثانٍ بـ`sense`). ⚠️ **وسقط «إعادةُ اللصق تصحيح»:** كانت تستبدل المعنى والأمثلةَ والصورتين بما لُصق، وفي المستودع
        البطاقةُ قد تكون لمادّةٍ أخرى — فالتصحيحُ من نموذج البطاقة، وفيه يُعرض أثرُه.
      · **وحفظُ بطاقةٍ تظهر خارج المقرَّر يعرض أثرَه أوّلاً** (`card_impact` · نافذةٌ على نمط «حذف» في `b342`).
   ══════════════════════════════════════════════════════════ */
import * as api from './api.js';
import { S } from './state.js';
import { app, head, toast, esc, escA, AR, errBox, nav, setWide, scrollTop, dirOf, backText, examples, sayable, sayGroup, bindSay, N, authorLang, enAuthor, contentDir, plainErr } from './ui.js';
import { runHTML, cardStage, calmNow } from './cards_page.js';

import { openCourse, courseTags, toolBtn } from './editor.js';
import { backToLesson, backLabel } from './editor_items.js';
import { practiceLinkBox } from './practice_links.js';
import { attachUpload } from './upload.js';
import { cardVoice } from './card_voice.js';
import { needVoice, deckVoices } from './voice_rows.js';

let ctx = null;   // { course, lessons }
/* 🆕 b271 · لغةُ مادّة المقرَّر (409 · `authorLang`): بها تبدأ البطاقةُ الجديدة والدفعةُ — وكانتا تبدآن بالعربيّة في كلّ مادّة */
const subjLang = () => authorLang(ctx?.course?.subject_id) || 'ar';

/* 🆕 b302 · **ومحرّرُ البطاقات بالإنجليزيّة يساراً في موادّ الإنجليزيّة** — طلبُ المالك (١٤ ديسمبر): «أيضا طالما المادة تنتمي لعائلة
   english اجعل لغة العرض فيه باللغة الانجليزية». حدُّ `b300` بعينه (صفحتا المقرَّر والدرس · editor_items.js): `enAuthor` على مادّة
   المقرَّر، و`contentDir(true)` بعد `nav()`، ولفظان في سطرٍ واحد (`tr`)، والعددُ لاتينيٌّ بجمعه الإنجليزيّ (`cnt`) لا `N` الهنديّة.
   ⚠️ **ولا تمسّ ما يُحفظ:** «اللغة» في النموذج والدفعة تبقى وسمَ المحتوى (`subjLang`)، وهذا لسانُ الواجهة وحدها. والمادّةُ العربيّة
      تُرسم بألفاظها بحرفها كما كانت.
   📌 وما بقي عربيّاً عمداً: لوحةُ «صوت الوجه» (`card_voice.js` — لا تظهر إلّا لبطاقةٍ عربيّة، وأصواتُها وتشكيلُها للعربيّة) ورسالةُ
      الخطأ المشتركة (`errBox`). */
let EN = false;
const tr   = (ar, en) => EN ? en : ar;
const num0 = v => EN ? String(v) : AR(v);
const cnt  = (v, ar, en) => EN ? `${v} ${Number(v) === 1 ? en[0] : en[1]}` : N(v, ...ar);
const cardsN = v => cnt(v, ['بطاقة', 'بطاقتان', 'بطاقات', 'بطاقة'], ['card', 'cards']);
const subjOf = course => (S.tree?.subjects || []).find(s => String(s.id) === String(course?.subject_id));
let D   = [];     // مجموعاتُ المادّة (`subject_decks`) — لعدّ مجموعات الطلاب واسمِ مجموعة الكتابة
let cur = null;   // مجموعةُ الكتابة { id, title, cards? } — حيث تُكتب الجديدة (`write_deck`)
let C   = [];     // بطاقاتُ النطاق المعروض

/* 🆕 b346 · نطاقُ القراءة وأعدادُه — والتعليلُ في رأس الملفّ. `BANK` المستودع { id, title, subjects }،
   و`NOBANK` يُرفع حين يردّ الخادمُ «المستودع كلّه» (ليس لغير مشرفيه): فيُطفأ زرُّه ويقول سببَه، ولا يُنقر ثانيةً على رفض. */
let SCOPE = 'course';
let COUNTS = {};
let BANK = null;
let NOBANK = false;
let TAG = false;  // وضعُ الوسم الجماعي مفتوح؟ (b131)
let SEL = new Set();  // معرّفاتُ البطاقات المحدَّدة فيه
/* 🔴 والوجهةُ تُحفَظ خارج الرسم: كلُّ تحديدٍ يُعيد رسمَ الشريط، فمُنتقٍ
   يقرأ قيمتَه من DOM يعود إلى «— اختر درساً —» بعد كلّ نقرة — فيختار
   المؤلّف الدرسَ ثمّ يحدّد بطاقاته فيضيع اختيارُه بلا إنذار. */
let TG  = { lesson: '', strand: '' };

/* 🆕 b134 · وحالةُ المِصفاة تسكن هنا **للعلّة نفسِها** المكتوبة فوق:
   كلُّ تحديدٍ ووسمٍ يُعيد الرسم، ومِصفاةٌ تُقرأ من DOM تضيع عند أوّل
   نقرة — فيبحث المراجعُ ثمّ يُحدّد فيضيع بحثُه بلا إنذار. */
let F = { q: '', lesson: '', strand: '', flag: '', sort: 'pos' };

/* 🆕 b217 · وتشغيلُ «توليد الأصوات» الجاري أو الأخير ({ state, stop, done } · `deckVoices`) — يسكن هنا لا في الرسم: الشاشةُ تُرسم من جديد
   مع كلّ وسمٍ وتصفية، والتوليدُ يمضي عشرَ دقائق، فلوحتُه تُبنى من حاله أينما عاد المؤلّف إلى مجموعته. */
let VR = null;

/* 🆕 b224 · وموضعُ المؤلّف في القائمة يسكن هنا للعلّة نفسِها — طلبُ المالك (٧ نوفمبر) بلقطةٍ من ٣٩٧ بطاقة.
   🔴 **وكانت كلُّ عودةٍ تمرّ بـ`openDeck`:** تُفرغ المِصفاةَ والبحثَ والترتيب، وتصعد إلى أوّل القائمة. فمراجعةُ
      ٣٩٧ صوتاً من نماذجها (لوحةُ «أصوات المجموعة» تطلبها) بحثٌ عن الموضع ٣٩٧ مرّة — **قِيس قبل التعديل:** مِصفاةُ
      ٤٤ بطاقة ⇐ ٣٩٧ بلا مِصفاة، والبطاقةُ على بعد ٢٤٨٠٠px من أعلى الشاشة. ومثلُه كان في كلّ تحديدٍ بالوسم.
   ⇒ `LAST` آخرُ بطاقةٍ فُتح نموذجُها، وصفُّها يقول «هنا توقّفت». و`SPOT` موضعُ صفّها في النافذة لحظةَ فتحه
     وجارُه التالي في الظاهر (`keepSpot`) — والعودةُ تُعيده إلى موضعه بعينه (`backToList`).
   🔑 **والجارُ لبطاقةٍ أخرجها التعديلُ من المِصفاة** (أُضيفت صورةٌ في «بلا صورة»): يقوم مقامَها في موضعها،
      فتصير المِصفاةُ قائمةَ عملٍ تقصر مع كلّ إصلاح — ويُقال للمؤلّف إنّها خرجت، فلا يظنّها ضاعت. */
let LAST = null;
let SPOT = null;   // { id, top, next, y }

/* 🆕 b225 · والصفحات — طلبُ المالك (٧ نوفمبر): «عرضها على صفحات كلُّ صفحةٍ تحتوي على عددٍ معيّنٍ يمكن تحديده
   (10-20-30-100) لسهولة التحرير والتعديل».
   🔑 **والصفحةُ شريحةٌ من الظاهر لا مِصفاةٌ ثانية:** `visible()` تبقى حكمَ ما يُرى، والصفحةُ تقطعه — فالعدّادُ
      والرقائقُ ورابطُ التدرّب والمعاينةُ تعدّ ما طابق كلَّه، لا ما في الصفحة.
   📌 والعددُ يُحفظ في المتصفّح لا في القاعدة: راحةُ ناظرٍ لا حالُ مجموعة. والصفحةُ حالُ الجلسة كالمِصفاة —
      وفتحُ المجموعة من جديد يبدأ من الأولى. */
const SIZES = [10, 20, 30, 100];
const SIZE_KEY = 'ed-cards-page';
let PG = { size: 20, page: 1 };
try{ const v = +localStorage.getItem(SIZE_KEY); if(SIZES.includes(v)) PG.size = v; }catch(e){}


/* ═══════════ رقائقُ الحال — عدٌّ ومِصفاةٌ في عنصرٍ واحد ═══════════

   🔑 **والمِصفاةُ تُحاكي حارسَ البوّابة ولا تخترع معياراً.**
   `import_cards` (الملفّ `159`) تُنذر بثلاثةٍ بأعيانها: **أمثلةٌ أقلُّ
   من ثلاثة · بلا درس · بندان متطابقان** — فهذه هي الرقائق، لا غيرُها.
   **ومعيارٌ لا تقيسه البوّابةُ يُنتج مسطرتين تفترقان.**

   📌 وصيغتُها مُعادةٌ من `editor_quiz.js` («عدٌّ هو في حقيقته **فلتر**»)
      بفئتها `eq-kb` — **ولا ملفَّ ثانٍ ولا لونَ جديد.**

   ⚠️ **وفرقٌ مقيسٌ يُقال: البوّابةُ تعدّ الأمثلةَ بالفاصلة `؛` وحدَها،
      و`examples()` تشطر بها وبالسطر الجديد و` | ` معاً.** فنوتةٌ بأسطرٍ
      يختلف عدُّها بين الشاشة والبوّابة. واعتُمدت `examples()` هنا لأنّها
      **ما يقرؤه الطالبُ فعلاً** — والصفُّ نفسُه يعرض بها «٣ أمثلة».
      والتوحيدُ بينهما بندٌ مفتوحٌ لا يُحسم في شاشة.

   🆕 b135 · و«بلا صورة» دخلت بعد أن صار لها بيانات: `deck_cards` تردّ
      `front_image` منذ `161`. **وكانت مؤجَّلةً بقصد**، لأنّ رقيقةً تقول
      «بلا صورة» وفي البطاقة صورةُ وجهٍ **تكذب**.
      ⚖️ وهي الوحيدةُ التي ليست تحذيرَ بوّابة: **البوّابةُ لا تُنذر بغياب
         صورة، ولا ينبغي** — فليست كلُّ بطاقةٍ تستحقّها. وهي هنا **بُعدُ
         مراجعةٍ لا حكمَ نقص**، ولهذا تبقى محايدةً ولا تلبس الكهرمان. */

const FLAGS = {
  few: { label: 'أمثلتها أقلُّ من ثلاثة', en: 'Fewer than three examples', warn: true,
         hit: c => examples(c.note).length < 3 },
  nol: { label: 'بلا درس', en: 'No lesson', warn: true,
         hit: c => !(c.lessons || []).length },
  dup: { label: 'بندان متطابقان', en: 'Repeated example', warn: true,
         hit: c => { const x = examples(c.note);
                     return x.length > 1 && new Set(x).size !== x.length; } },
  nim: { label: 'بلا صورة', en: 'No picture', warn: false,
         hit: c => !c.image && !c.front_image },
};
const flagLabel = k => EN ? FLAGS[k].en : FLAGS[k].label;


/* الظاهرُ الآن — دالّةٌ نقيّة: لا حالةَ فيها ولا أثرَ لها خارجها.
   🔑 **والترشيحُ في المتصفّح لا في القاعدة:** `deck_cards` تجلب
   المجموعةَ كلَّها بنداءٍ واحد، وهي واحدةٌ لكلّ (مادة · صفّ) — فنداءٌ
   لكلّ حرفٍ يُكتب إسراف. والحدُّ يُعاد النظرُ فيه يوم يُقاس لا اليوم. */
function visible(){
  const q = F.q.trim().toLowerCase();
  const out = C.filter(c => {
    if(F.lesson && !(c.lessons || []).some(l => String(l.id) === F.lesson)) return false;
    if(F.strand && !(c.strands || []).some(s => String(s.id) === F.strand)) return false;
    if(F.flag   && !FLAGS[F.flag].hit(c)) return false;
    if(q && !`${c.front} ${c.back} ${c.note || ''}`.toLowerCase().includes(q)) return false;
    return true;
  });
  if(F.sort === 'abc') out.sort((a, b) => String(a.front).localeCompare(String(b.front), EN ? 'en' : 'ar'));
  if(F.sort === 'new') out.sort((a, b) => b.id - a.id);
  return out;                 /* 'pos' — ترتيبُ المؤلّف كما ردّته القاعدة */
}

/* 🆕 b225 · الصفحاتُ من الظاهر. والصفحةُ تُحصر في مداها عند كلّ قراءة: حذفٌ أو مِصفاةٌ تُقصّر القائمة
   فلا تبقى صفحةٌ فارغةٌ يُسأل عمّا فيها. */
const pages    = () => Math.max(1, Math.ceil(visible().length / PG.size));
const clampPg  = () => { PG.page = Math.min(Math.max(1, PG.page), pages()); };
const pageRows = () => { clampPg(); return visible().slice((PG.page - 1) * PG.size, PG.page * PG.size); };
const pageOf   = id => {
  if(id == null) return null;
  const i = visible().findIndex(c => String(c.id) === String(id));
  return i < 0 ? null : Math.floor(i / PG.size) + 1;
};


/* ═══════════ الدخول ═══════════ */

/* 🆕 b151 · والوسيطُ الثاني **درسٌ يُرشَّح به عند الفتح** — يأتي من أيقونة
   البطاقات على صفّ الدرس في المحرّر (`167`). ولم يُبنَ له مرشّحٌ جديد:
   `F.lesson` قائمٌ في شريط المصفاة منذ كُتب، وهذا يُمهره لا غير.
   🔑 **والمِصفاةُ تُعرَض لا تُخفى:** المنسدلةُ تُظهر اسمَ الدرس المنتقى
      و«كلُّ الدروس» على بعد نقرة — فمن جاء من درسٍ يعرف لِمَ يرى بعضاً،
      ويخرج منه بلا أن يتعلّم مساراً جديداً. */
export async function openCards(course, lessonId){
  ctx = { course, lessons: [] };
  nav('editor'); setWide(true);
  /* 🆕 b187 · البروازُ (المادّة · الصفّ) بدل سطرٍ تحت العنوان — كشاشة دروس المقرَّر
     (`b186`)، وطلبُ المالك: «بنفس الأسلوب». وهما مفتاحُ المجموعة بعينه (رأسُ الملفّ)،
     ويُحسبان مرّةً هنا فيرثهما كلُّ ما يُفتح من المجموعة: الشاشاتُ الفرعيّة لا تنادي
     `head()`، فالرأسُ يبقى رأسَ المجموعة وهي مفتوحة. */
  ctx.tags = await courseTags(course);     // تملأ `S.tree` إن خلا، فالمادّةُ تُقرأ بعدها
  EN = enAuthor(subjOf(course));            // 🆕 b302 · لسانُ الواجهة — التعليلُ عند تعريفه أعلى الملفّ
  if(EN) contentDir(true);                  // بعد `nav()` لأنّها تردّ الاتجاه
  head(tr("البطاقات", "Cards"), "", false, ctx.tags);
  app.innerHTML = `<div class="status">${tr('جار التحميل…', 'Loading…')}</div>`;

  const [decks, lessons, strands] = await Promise.all([
    api.subjectDecks(course.subject_id),
    api.authorLessons(course.id),
    api.listStrands(course.subject_id)
  ]);

  D = decks.data || [];          // 🆕 b346 · لم تعد بابَ الشاشة: خطؤها لا يحجبها (البطاقاتُ من `bank_cards`)
  ctx.lessons = lessons.data || [];
  /* الفروعُ المنتقاة وحدها: الأبُ غيرُ المنتقى عنوانٌ لا وجهةٌ للوسم */
  ctx.strands = (strands.data || []).filter(s => s.selectable !== false);
  NOBANK = false;

  /* 🆕 b134 · ولا شاشةَ وسطى بعد اليوم — والقائمةُ تُفتح مباشرة.
     🆕 b346 · **ولا «لا مجموعةَ بعد» ولا نموذجَ مجموعة:** لكلّ مادّةٍ مستودع (`468`)، والخادمُ يختار مجموعةَ الكتابة ونطاقَ الفتح
        (`null` ⇐ «دروس هذا المقرَّر» إن كان فيها بطاقات، وإلّا المادّة كلّها — مقرَّراتُ المكتبة الفارغة ٥٥ من ١٠٣). */
  openDeck(lessonId, null);
}


/* ═══════════ ① القراءةُ بالنطاق (🆕 b346) ═══════════ */

/* تملأ الحالَ كلَّها من ردٍّ واحد، ولا تمسّها إن رُدّ النداء: نطاقٌ رُفض يترك المؤلّفَ في نطاقه */
async function fetchCards(scope = SCOPE){
  const { data, error } = await api.bankCards(ctx.course.subject_id, ctx.course.id, scope);
  if(error) return { error };
  BANK = data.bank || null; COUNTS = data.counts || {}; SCOPE = data.scope;
  /* واسمُ مجموعة الكتابة من `subject_decks` (عنوانُ رابط التدرّب)، وإلّا اسمُ المستودع */
  cur = D.find(d => String(d.id) === String(data.write_deck)) || { id: data.write_deck, title: BANK?.title || '' };
  C = data.cards || [];
  return {};
}

const subjName = () => subjOf(ctx.course)?.name || '';
/* «المستودع كلّه» لا يُعرض لمستودعٍ لا يجمع إلّا مادّةً واحدة: نطاقُه نطاقُ المادّة بعينه، وزرّان بعددٍ واحد يسألان عن فرقٍ لا يوجد */
const shared = () => (BANK?.subjects || []).length > 1;
const SCOPES = () => [
  ['course',  tr('دروس هذا المقرّر', "This course's lessons")],
  ['subject', tr(`${subjName()} كلّها`, `All of ${subjName()}`)],
  ...(shared() ? [['bank', tr(`مستودع ${BANK.title} كلّه`, `The whole ${BANK.title} bank`)]] : []),
  ['none',    tr('بلا درس', 'No lesson')]];
const scopeName = k => (SCOPES().find(x => x[0] === k) || [, ''])[1];

/* 🔑 **الأعدادُ الأربعة تُرى قبل التحميل** — والزرُّ الذي عددُه صفرٌ يُعرض ولا يُنقر (سابقةُ `b133` و`b89`): الصفرُ خبر، ونطاقٌ فارغٌ يُفتح
   ليقول «لا شيء» زرٌّ يكذب. 📌 و«المستودع كلّه» بعد رفضه يبقى ظاهراً مطفأً بسببه، لا يغيب فيُظنّ أنّه لم يكن. */
function scopeBar(){
  return `<div class="cd-scope" role="group" aria-label="${tr('البطاقات المعروضة', 'Cards shown')}">
    ${SCOPES().map(([k, label]) => {
      const n = COUNTS[k] ?? 0, on = k === SCOPE, deny = k === 'bank' && NOBANK;
      return `<button type="button" data-scope="${k}" aria-pressed="${on}"${(!n && !on) || deny ? ' disabled' : ''}${
        deny ? ` title="${tr('للمشرفين على موادّ المستودع', "For the bank's supervisors")}"` : ''}>
        <span dir="auto">${esc(label)}</span><b>${num0(n)}</b></button>`;
    }).join('')}
  </div>`;
}

async function setScope(k){
  if(k === SCOPE) return;
  const box = document.getElementById('cdList');
  if(box) box.innerHTML = `<div class="status">${tr('جار التحميل…', 'Loading…')}</div>`;
  const r = await fetchCards(k);
  if(r.error){
    if(k === 'bank') NOBANK = true;
    toast(k === 'bank' ? tr('المستودع كلّه للمشرفين على موادّه', "The whole bank is for its subjects' supervisors")
                       : plainErr(r.error.message), false);
  } else { SEL.clear(); PG.page = 1; LAST = null; }
  renderCards();
  document.querySelector(`[data-scope="${SCOPE}"]`)?.focus({ preventScroll: true });
}


/* ═══════════ ③ بطاقات النطاق ═══════════ */

/* 🆕 b346 · والوسيطُ الثاني نطاقٌ لا مجموعة: `null` يترك الاختيارَ للخادم (الفتحُ)، والغائبُ النطاقُ الحاضر (حفظُ دفعة) */
async function openDeck(lessonId, scope = SCOPE){
  TAG = false; SEL.clear(); LAST = SPOT = null; PG.page = 1;
  /* والدرسُ نصٌّ لا رقم: المقارنةُ في `pass()` و`sel()` كلتاهما
     `String(id) === F.lesson` — فرقمٌ هنا يُسقط المصفاة صامتاً. */
  F = { q: '', lesson: lessonId ? String(lessonId) : '',
        strand: '', flag: '', sort: 'pos' };
  head(tr("البطاقات", "Cards"), "", false, ctx.tags);
  app.innerHTML = `<div class="status">${tr('جار التحميل…', 'Loading…')}</div>`;
  const { error } = await fetchCards(scope);
  if(error){ app.innerHTML = errBox(error, 'البطاقات'); return; }
  renderCards();
  scrollTop();
}

/* 🆕 b224 · يُحفظ الموضعُ قبل مغادرة القائمة إلى شاشةٍ من شاشاتها: نموذجُ البطاقة (`id` بطاقتُه، ولا `id` لجديدة)
   واللصقُ والمعاينةُ ورابطُ التدرّب. ويُقاس الصفُّ في النافذة لا الصفحةُ وحدها: ما فوقه قد يطول وهو غائب
   (لوحةُ الأصوات تُكمل توليدها)، فموضعُه من أعلى الشاشة أصدقُ من رقم التمرير. */
function keepSpot(id = null){
  const rows = visible(), i = rows.findIndex(c => c.id === id);
  const el = id == null ? null : document.querySelector(`#cdList .ed-row[data-c="${id}"]`);
  SPOT = { id, y: window.scrollY,
           top:  el ? el.getBoundingClientRect().top : null,
           next: i < 0 ? null : (rows[i + 1] || rows[i - 1] || {}).id ?? null };
}

/* 🔴 ونزولُ هذه الشاشات إلى أعلاها فوريٌّ لا انسيابيّ (`scrollTop`). الانسيابُ يجري بعد رسمها نصفَ ثانية، ومن عاد
   قبل تمامه (نقرةٌ خاطئةٌ على ✏️ ثمّ «عودة») طُبّقت بقيّتُه فوق العودة — **قِيس في Edge:** عودةٌ بعد ١٥٠ms أنزلت
   البطاقةَ ١٠٤–١٣٣px عن موضعها، وبعد ٦٠٠ms وقعت فيه بعينه. والشاشةُ تُستبدل كلُّها، فلا يُفقد بالفوريّ شيء. */
const toTop = () => window.scrollTo(0, 0);

/* والعودةُ إلى القائمة كما تُركت: المِصفاةُ والترتيبُ ووضعُ الوسم وتحديدُه على حالها، والبطاقةُ في موضعها من الشاشة.
   والقراءةُ من القاعدة لا من الذاكرة (حكمُ الوسم أدناه): ما حُفظ في النموذج يُرى في صفّه كما حُفظ.
   📌 و`made` بطاقةٌ جديدة حُفظت — لا موضعَ لها قبل الحفظ، فتُنزَل إليها في وسط الشاشة. */
async function backToList(made){
  const s = SPOT; SPOT = null;
  const id = s?.id ?? made ?? null;
  if(id != null) LAST = id;
  app.innerHTML = `<div class="status">${tr('جار التحميل…', 'Loading…')}</div>`;
  const { error } = await fetchCards();
  if(error){ app.innerHTML = errBox(error, 'البطاقات'); return; }
  /* 🆕 b225 · وصفحتُها قبل الرسم: صفحةُ البطاقة، أو صفحةُ جارِها إن خرجت من المِصفاة — وإلّا فالتي تُركت */
  PG.page = pageOf(id) ?? pageOf(s?.next) ?? PG.page;
  renderCards();
  if(!s) return;

  const row = k => k == null ? null : document.querySelector(`#cdList .ed-row[data-c="${k}"]`);
  const at  = (el, top) => window.scrollTo(0, window.scrollY + el.getBoundingClientRect().top - top);
  const el = row(id), nx = row(s.next);
  if(el && s.top != null) at(el, s.top);
  else if(el) el.scrollIntoView({ block: 'center' });
  else if(nx && s.top != null) at(nx, s.top);
  else window.scrollTo(0, s.y);
  /* والتركيزُ إلى زرّ تحريرها — أو جارِها إن خرجت: من يتنقّل بلوحة المفاتيح يكمل من موضعه، لا من أوّل الصفحة */
  if(id != null) (el || nx)?.querySelector('[data-ed]')?.focus({ preventScroll: true });
}

/* إعادةُ القراءة في موضعها — بعد حذفٍ من القائمة نفسِها: الصفُّ يغيب، وما تحته يصعد إلى مكانه */
async function reload(){
  const y = window.scrollY;
  const { error } = await fetchCards();
  if(error) return toast(error.message, false);
  renderCards();
  window.scrollTo(0, y);
}

/* شريطُ الفرز والمِصفاة — فوق القائمة، لا داخلَ صفوفها */
function filterBar(){
  const sel = (k, rows, label, head) => `
    <select id="f_${k}" data-fk="${k}" class="eq-obj" style="max-width:220px;margin:0">
      <option value="">${head}</option>
      ${rows.map(r => `<option value="${r.id}"${
        String(r.id) === F[k] ? ' selected' : ''}>${esc(r[label])}</option>`).join('')}
    </select>`;

  /* 🔑 **والصفرُ يُعرض ولا يُخفى** (سابقةُ `b133`): «بلا درس ٠» معلومةٌ
     يحتاجها المراجع — ورقيقةٌ غائبةٌ تُقرأ سهواً لا طمأنينة.
     📌 و`lack` الكهرمانيّة حيث العددُ فوق الصفر: هي جملةُ `warn`
        نفسُها — «انتبه»، لا حكمٌ على إجابةِ طالب. */
  const kb = k => {
    const m = C.filter(FLAGS[k].hit).length;
    return `<button class="eq-kb${F.flag === k ? ' on' : ''}${
      m && FLAGS[k].warn ? ' lack' : ''}"
      data-fl="${k}" title="${esc(flagLabel(k))}${tr(' — عرضُها وحدها', ' — show only these')}"
      ><b>${num0(m)}</b><span>${esc(flagLabel(k))}</span></button>`;
  };

  return `<div class="ed-filter">
    <div class="eq-brow">
      <input type="search" id="f_q" class="eq-obj" style="max-width:280px;margin:0"
             placeholder="${tr('بحثٌ في الوجه والمعنى والأمثلة', 'Search front, meaning and examples')}" value="${esc(F.q)}">
      ${sel('lesson', ctx.lessons || [], 'title', tr('كلُّ الدروس', 'All lessons'))}
      ${sel('strand', ctx.strands || [], 'name',  tr('كلُّ الفروع', 'All strands'))}
      <span class="eq-strip-g"></span>
      <select id="f_sort" class="eq-obj" style="max-width:180px;margin:0">
        <option value="pos"${F.sort === 'pos' ? ' selected' : ''}>${tr('ترتيبُ المؤلّف', "Author's order")}</option>
        <option value="abc"${F.sort === 'abc' ? ' selected' : ''}>${tr('أبجديٌّ بالوجه', 'A–Z by front')}</option>
        <option value="new"${F.sort === 'new' ? ' selected' : ''}>${tr('الأحدثُ إدخالاً', 'Newest first')}</option>
      </select>
      ${/* 🆕 b225 · عددُ الصفحة بجوار الترتيب: كلاهما يقول كيف تُعرض القائمة لا ما فيها. ولا يظهر لمجموعةٍ
            لا تملأ أصغرَ صفحة — منتقٍ لا يغيّر شيئاً أثاثٌ لا أداة (حكمُ الشريط نفسِه على المجموعة الفارغة). */''}
      ${C.length > SIZES[0] ? `<select id="f_size" class="eq-obj" style="max-width:150px;margin:0"
              aria-label="${tr('عدد البطاقات في الصفحة', 'Cards per page')}">
        ${SIZES.map(n => `<option value="${n}"${n === PG.size ? ' selected' : ''}>${tr(`${AR(n)} في الصفحة`, `${n} per page`)}</option>`).join('')}
      </select>` : ''}
    </div>
    <div class="eq-brow" style="margin-top:10px">
      ${Object.keys(FLAGS).map(kb).join('')}
      <span class="eq-strip-g"></span>
      <span class="ed-fstat" id="cdStat">${statText(visible().length)}</span>
      ${/* 🔑 ومعطَّلٌ في الرسم لا في الربط وحده: بين أوّل طلاءٍ وعملِ
            JS لحظةٌ يبدو فيها الزرُّ فاعلاً وهو لا يفعل — وزرٌّ يكذب
            لحظةً يُعلّم أنّ الأزرار تكذب. قِيس في المتصفّح. */''}
      <button class="it-b" id="f_clr"${sifted() ? '' : ' disabled'}>${tr('رفعُ المِصفاة', 'Clear filters')}</button>
    </div>
  </div>`;
}

const sifted = () => !!(F.q || F.lesson || F.strand || F.flag);

const statText = n => sifted()
  ? tr(`يُعرض ${AR(n)} من ${AR(C.length)}`, `Showing ${n} of ${C.length}`)
  : cardsN(C.length);


/* 🔴 **ولا يُعاد رسمُ الشريط عند كلّ حرف:** حقلُ البحث يفقد التركيز،
   فيكتب المراجعُ حرفاً ثمّ يُطرَد منه. فتُحدَّث القائمةُ وحدَها —
   وهي سابقةُ `editor_quiz.js` بنصّها: «الرقائق وحدها، فلا يُعاد رسمُ
   الشريط كلِّه عند تبديل فلتر». */
function redrawList(){
  const box = document.getElementById('cdList');
  if(!box) return renderCards();
  const rows = pageRows();
  box.innerHTML = rows.length ? rows.map(cardRow).join('') : emptyNote();
  const st = document.getElementById('cdStat');
  if(st) st.textContent = statText(visible().length);
  app.querySelectorAll('[data-fl]').forEach(b =>
    b.classList.toggle('on', b.dataset.fl === F.flag));
  const clr = document.getElementById('f_clr');
  if(clr) clr.disabled = !sifted();
  /* 🆕 b225 · والصفحاتُ تُرسم مع القائمة — وشريطُ الوسم معها إن كان مفتوحاً: عدّا زرَّي التحديد يتبعان الظاهر.
     🔴 وكان «تحديدُ الظاهر (٣٩٧)» يبقى بعدده بعد أن ترشّح المِصفاةُ ٤٤ (`redrawList` لم تكن ترسمه) — يحدّد
        الصحيحَ ويقول غيرَه. والمنتقيان فيه لا يضيعان: وجهتُهما في `TG` خارج الرسم. */
  drawPagers();
  if(TAG){ const tb = app.querySelector('.ed-tagbar'); if(tb){ tb.outerHTML = tagBar(); wireTagBar(); } }
  wireRows();
}

/* ═══════════ صفحاتُ القائمة (🆕 b225) ═══════════
   شريطان بنصٍّ واحد: فوق القائمة بجوار اسم المجموعة (فلا يزيد الشاشةَ سطراً)، وتحتها حيث تنتهي الصفحة —
   فمن راجع عشرين بطاقةً وجد «التالية» عند يده. ولا شريطَ لصفحةٍ واحدة: أزرارٌ لا تنقل إلى شيءٍ تكذب.
   📌 والأرقامُ الأولى والأخيرة وما حول الحاضرة، والنقاطُ لما بينها — فأربعون صفحةً لا تصير أربعين زرّاً.
   ⚠️ والصفحةُ الحاضرة `aria-current` وصبغةُ `accent` («اخترتَ» · كـ`.it-k.on`): هي اختيارُ المؤلّف، بخلاف
      «هنا توقّفت» المحايدة — تلك ذكرى لا اختيار. */
const pageList = (p, last) => {
  if(last <= 7) return Array.from({ length: last }, (_, i) => i + 1);
  let lo = Math.max(2, Math.min(p - 1, last - 4)), hi = Math.min(last - 1, Math.max(p + 1, 5));
  if(lo === 3) lo = 2;                 // نقاطٌ تُخفي صفحةً واحدةً أطولُ من رقمها
  if(hi === last - 2) hi = last - 1;
  const mid = [];
  for(let k = lo; k <= hi; k++) mid.push(k);
  return [1, ...(lo > 2 ? ['…'] : []), ...mid, ...(hi < last - 1 ? ['…'] : []), last];
};

function pager(label){
  const n = visible().length, last = pages();
  if(last < 2) return '';
  clampPg();
  const p = PG.page, from = (p - 1) * PG.size + 1, to = Math.min(n, p * PG.size);
  const num = k => k === '…' ? '<span class="cd-gap" aria-hidden="true">…</span>'
    : `<button type="button" class="it-b" data-pg="${k}" aria-label="${tr(`الصفحة ${AR(k)}`, `Page ${k}`)}"${
        k === p ? ' aria-current="page"' : ''}>${num0(k)}</button>`;
  return `<nav class="cd-pg" aria-label="${label}">
    <button type="button" class="it-b" data-pg="${p - 1}" aria-label="${tr('الصفحة السابقة', 'Previous page')}"${p > 1 ? '' : ' disabled'}>${tr('السابقة', 'Previous')}</button>
    ${pageList(p, last).map(num).join('')}
    <button type="button" class="it-b" data-pg="${p + 1}" aria-label="${tr('الصفحة التالية', 'Next page')}"${p < last ? '' : ' disabled'}>${tr('التالية', 'Next')}</button>
    <span class="cd-rng">${from === to ? num0(from) : `${num0(from)}–${num0(to)}`} ${tr('من', 'of')} ${num0(n)}</span>
  </nav>`;
}

const PG_TOP = () => tr('صفحات البطاقات', 'Card pages'), PG_BOT = () => tr('صفحات البطاقات، أسفل القائمة', 'Card pages, bottom of the list');
const wirePager = () => app.querySelectorAll('[data-pg]').forEach(x => x.onclick = () => goPage(+x.dataset.pg));

function drawPagers(){
  const t = document.getElementById('pgTop'), b = document.getElementById('pgBot');
  if(t) t.innerHTML = pager(PG_TOP());
  if(b) b.innerHTML = pager(PG_BOT());
  wirePager();
}

/* الانتقال: القائمةُ وحدها تُرسم والمِصفاةُ في مكانها. ورأسُ القائمة يُنزَل إليه إن كان تحت الشريط العلويّ —
   فمن نقر «التالية» أسفلَ الصفحة يبدأ من أوّل التالية لا من وسطها. والتركيزُ إلى أوّل بطاقة: هناك يُكمَل العمل. */
function goPage(p){
  PG.page = p; redrawList();
  const h = document.getElementById('cdHead'), bar = document.getElementById('bar');
  if(h && h.getBoundingClientRect().top < (bar ? bar.getBoundingClientRect().bottom : 0))
    h.scrollIntoView({ block: 'start' });
  document.querySelector('#cdList [data-ed]')?.focus({ preventScroll: true });
}

function wireFilterBar(){
  const $ = id => document.getElementById(id);
  /* 🆕 b225 · وكلُّ تغييرٍ فيما يُعرض يبدأ من الصفحة الأولى: الصفحةُ الثالثة من قائمةٍ أخرى رقمٌ لا معنى له */
  const q = $('f_q');
  if(q) q.oninput = () => { F.q = q.value; PG.page = 1; redrawList(); };

  app.querySelectorAll('[data-fk]').forEach(s =>
    s.onchange = () => { F[s.dataset.fk] = s.value; PG.page = 1; redrawList(); });

  const so = $('f_sort');
  if(so) so.onchange = () => { F.sort = so.value; PG.page = 1; redrawList(); };

  /* …إلّا عددَ الصفحة: أوّلُ بطاقةٍ في الصفحة الحاضرة تبقى ظاهرةً بعد التبديل — فالثانيةُ من مئة (١٠١–٢٠٠)
     تصير الحاديةَ عشرةَ من عشرة (١٠١–١١٠)، لا الأولى. */
  const sz = $('f_size');
  if(sz) sz.onchange = () => {
    const first = (PG.page - 1) * PG.size;
    PG.size = +sz.value;
    PG.page = Math.floor(first / PG.size) + 1;
    try{ localStorage.setItem(SIZE_KEY, String(PG.size)); }catch(e){}
    redrawList();
  };

  /* الرقيقةُ تُبدّل حالها: نقرةٌ تُظهرها وحدها، ونقرةٌ تُعيد الكلّ */
  app.querySelectorAll('[data-fl]').forEach(b => b.onclick = () => {
    F.flag = F.flag === b.dataset.fl ? '' : b.dataset.fl;
    PG.page = 1;
    redrawList();
  });

  const clr = $('f_clr');
  if(clr){
    clr.disabled = !sifted();
    clr.onclick  = () => {
      F.q = F.lesson = F.strand = F.flag = '';
      PG.page = 1;
      renderCards();          /* ترفع المِصفاةَ وتُعيد حقولَ الشريط معها */
    };
  }
}


function emptyNote(){
  /* 🆕 b346 · والمستودعُ الذي فيه بطاقاتٌ ليس «لا بطاقة بعد»: النطاقُ هو الفارغ، وشريطُه فوقه بأعداده */
  if(!sifted() && COUNTS.bank) return `<div class="ed-empty">${tr('لا بطاقة في هذا النطاق.', 'No card in this range.')}</div>`;
  return sifted()
    ? `<div class="ed-empty">${tr('ولا بطاقةَ تُطابق المِصفاة — ورفعُها بالزرّ أعلاه.', 'No card matches the filters. Clear them with the button above.')}</div>`
    /* 🆕 b134 · و«الصق» صارت مصدراً: أمرٌ مذكَّرٌ في نصّ المؤلّف، وهو
       أحدُ المواضع التي تنتظر في مهارة اللغة (§١٣) — وأُصلح لأنّ
       السطرَ نُقل في هذه الدفعة، لا توسيعاً لها. */
    : `<div class="ed-empty">${tr(`لا بطاقة بعد.
       ولصقُ عمودين يكفي: الوجه ثمّ المعنى، والفاصل بينهما Tab.`, 'No cards yet. Pasting two columns is enough: the front, then the meaning, separated by a Tab.')}</div>`;
}


/* 🔑 والدرسُ والفرعُ يُعرضان على كلّ صفّ: بطاقةٌ بلا تصنيف لا تصل
   طالباً إلا باختياره، **وهذا صمتٌ يجب أن يُرى** — فالفراغ هنا
   معلومةٌ لا نقصُ زينة. */
function tags(c){
  const ls = c.lessons || [], ss = c.strands || [];
  if(!ls.length && !ss.length)
    return `<span class="chip warn">${tr('بلا درس ولا فرع', 'No lesson or strand')}</span>`;
  /* 🆕 b172 · `dir="auto"` على الشارة نفسِها: متنُها نصُّ مؤلّفٍ خالصٌ
     (عنوانُ درس · اسمُ فرع) لا وسمَ معه — فلا حاجةَ إلى `bdi` كشارةِ 🌿
     في `editor.js`. وعنوانٌ ينتهي بعلامةٍ محايدة كان يُقرأ
     `?Reading: Whose Responsibility Is It` داخل الشارة. */
  /* 🆕 b346 · ودرسٌ من مادّةٍ أخرى في المستودع يحمل اسمَ مادّته (`bank_cards` · §٢·٥): «IELTS · Unit 3» — فلا يُظنّ من دروس هذه المادّة */
  const other = l => l.subject && String(l.subject_id) !== String(ctx.course.subject_id);
  return ls.map(l => `<span class="chip" dir="auto">${other(l) ? `<bdi>${esc(l.subject)}</bdi> · ` : ''}${esc(l.title)}</span>`).join('')
       + ss.map(s => `<span class="chip g" dir="auto">${esc(s.name)}</span>`).join('');
}

/* 🆕 b224 · آخرُ بطاقةٍ فُتح نموذجُها (`LAST`) — والتعليلُ عند تعريفه أعلى الملفّ */
const isLast = c => LAST != null && String(c.id) === String(LAST);
const LAST_CHIP = () => `<span class="chip cd-last">${tr('هنا توقّفت', 'You stopped here')}</span>`;

/* 🆕 b227 · الأمثلةُ في الصفّ — طلبُ المالك (٧ نوفمبر): «عرض الأمثلة أيضاً على البطاقة من الخارج لسهولة المراجعة، بحيث
   يتمّ الضغط على تحرير للتعديل عند ملاحظة خطأ».
   🔑 **كما يقرؤها الطالب** (`examples()` — مصدرُ البطاقة واللعبة والمعاينة)، سطراً لكلّ مثالٍ باتّجاه نصّه. والطالبُ يلقى
      واحداً منها في كلّ ظهور (`pickExample`)، والمراجعُ يراها كلَّها — فهو يحكم على ما قد يُعرض، لا على ما عُرض مرّة.
   ⚠️ **وخارج `.ed-bk` لا داخلها:** تلك `white-space:pre-line`، فكلُّ سطرٍ جديدٍ بين وسوم قائمةٍ فيها يصير سطراً فارغاً يُرى.
   📌 ومعاينةُ اللصق تناديها أيضاً: «معاينةٌ تخالف ما سيُرسم بعد الحفظ تكذب على صاحبها» (`pasteBox`). */
const exHtml = note => {
  const xs = examples(note);
  return xs.length ? `<ul class="cd-ex" aria-label="${tr('الأمثلة', 'Examples')}">${
    xs.map(x => `<li dir="${dirOf(x)}">${esc(x)}</li>`).join('')}</ul>` : '';
};

/* 🆕 b226 · والعلامةُ تنتقل في مكانها عند الاستماع (`wireRows`) بلا رسمٍ جديد: الرسمُ يهدم الزرَّ الذي في يد المؤلّف
   فيضيع تركيزُه، ويعيد بناءَ عشرين صفّاً لأجل صفّين. */
function markLast(id){
  LAST = id;
  app.querySelectorAll('#cdList .ed-row.last').forEach(r => { r.classList.remove('last'); r.querySelector('.cd-last')?.remove(); });
  const r = app.querySelector(`#cdList .ed-row[data-c="${id}"]`);
  if(!r) return;
  r.classList.add('last');
  r.querySelector('.ed-m')?.insertAdjacentHTML('afterbegin', LAST_CHIP());
}

/* 🆕 b134 · والصفُّ خرج من جوف الرسم لأنّ `redrawList` تُنادِيه وحدَها
   🆕 b224 · و«هنا توقّفت» شارةٌ تُقرأ لا لونٌ يُخمَّن: الإطارُ وحده لا يقول لِمَ اختلف الصفّ.
      والعبارةُ اسمُ المنصّة القائم للاستئناف («من حيث توقّفت» في `quiz.js`)، وماضيها يصحّ للمؤلّف والمؤلّفة
      بلا تشكيل (الهويّة اللغويّة §٤ · الدرجة ③). والشارةُ أوّلُ سطرها: إليها تقع العينُ قبل سواها.
   🆕 b226 · وزرُّ النطق في الصفّ — طلبُ المالك (٧ نوفمبر): «زرّ الاستماع على البطاقة من الخارج حتى يمكن الاستماع للكلمة
      دون الدخول إلى التحرير». **وهو زرُّ الطالب بعينه** (`sayable` · `sayGroup` · `bindSay` في ui.js — ثابت ⑨): ملفٌّ ⇐ «نُطق»،
      وإنجليزيّةٌ بلا ملفّ ⇐ قراءةُ الجهاز بلهجتيها، وعربيّةٌ بلا ملفّ ⇐ لا زرّ — فيسمع المؤلّفُ ما سيسمعه الطالب لا تقريباً له.
      ويقف بجوار المنطوق (الوجه أو المعنى) كما يقف في البطاقة. **وسقطت شارةُ «🔊 نُطق»:** الزرُّ يقولها ويُسمعها —
      إلّا لملفٍّ لا يجد له `sayable` موضعاً (لا لاتينيَّ فيه)، فتبقى الشارةُ خبراً كما كانت. */
const cardRow = c => {
  const say = sayable(c);
  const sayAt = side => say && say.side === side ? sayGroup(c, say.text) : '';
  return `
    <div class="ed-row${SEL.has(c.id) ? ' on' : ''}${isLast(c) ? ' last' : ''}" data-c="${c.id}">
      ${TAG ? `<label class="pick-c" title="${tr('حدّد', 'Select')}">
        <input type="checkbox" data-sel="${c.id}" ${SEL.has(c.id) ? 'checked' : ''}>
      </label>` : ''}
      <div style="flex:0 0 34%;min-width:0">
        <div class="cd-fr" dir="${dirOf(c.front)}"><div class="ed-t">${esc(c.front)}</div>${sayAt('front')}</div>
        <div class="ed-m">
          ${isLast(c) ? LAST_CHIP() : ''}
          ${(c.lang || 'ar') !== 'ar'
            ? `<span class="chip g">${esc(String(c.lang).toUpperCase())}</span>` : ''}
          ${c.audio && !say ? `<span class="chip">🔊 ${tr('نُطق', 'Audio')}</span>` : ''}
          ${/* 🆕 b135 · وشارةٌ تقول أيَّ صورةٍ تحمل، لا أنّها تحمل صورة:
                «وجه» و«معنى» موضعان مختلفان في عين الطالب. */''}
          ${c.front_image ? `<span class="chip">🖼 ${tr('وجه', 'Front')}</span>` : ''}
          ${c.image ? `<span class="chip">🖼 ${tr('معنى', 'Meaning')}</span>` : ''}
          ${/* 🔓 b227 · وسقطت شارةُ «٣ أمثلة»: الأمثلةُ نفسُها تحت المعنى (`exHtml`)، وعدُّها يُرى بلمحة —
                وكانت تقول «٢ أمثلة» حيث الصوابُ «مثالان» (الهويّة اللغويّة §١١). ورقيقةُ «أمثلتها أقلُّ من ثلاثة» باقية. */''}
        </div>
        <div class="ed-m" style="margin-top:4px">${tags(c)}</div>
      </div>
      <div style="flex:1;min-width:0">
        <div class="ed-bk" style="color:var(--text-muted);font-size:var(--fs-meta);line-height:1.6"
             dir="${dirOf(c.back)}">${esc(backText(c.back))}${sayAt('back')}</div>${exHtml(c.note)}
      </div>
      ${/* 🆕 b227 · وللزرّين اسمان: «تحرير» اسمُ المالك له، وقارئُ الشاشة يسمع الوصفَ وحده — فوجهُ البطاقة فيه
            (حكمُ «إزالة مقابل البند ٣»). وكانا رسمين بلا اسم: «قلم» و«سلّة». */''}
      ${/* 🆕 b356 · ومعاينةُ البطاقة وحدها بعين الطالب — طلبُ المالك (٢٨ ديسمبر): «إمكانية معاينة بطاقة واحدة». وهي `preview` نفسُها
            على بطاقةٍ واحدة: يرى المراجعُ البطاقةَ التي يشكّ فيها كما يلقاها الطالب، لا بعد أن يدور على المجموعة كلّها. */''}
      <button class="it-b" data-pv="${c.id}" title="${tr('معاينة بعين الطالب', 'Student preview')}" aria-label="${escA(`${tr('معاينة بعين الطالب', 'Student preview')}: ${c.front}`)}">👁</button>
      <button class="it-b wide" data-ed="${c.id}" title="${tr('تحرير', 'Edit')}" aria-label="${escA(`${tr('تحرير', 'Edit')}: ${c.front}`)}">✏️</button>
      <button class="it-b" data-rm="${c.id}" title="${tr('حذف', 'Delete')}" aria-label="${escA(`${tr('حذف', 'Delete')}: ${c.front}`)}">🗑</button>
    </div>`;
};


function renderCards(){
  const rows = pageRows();

  app.innerHTML = `
    <div class="crumb" id="bk">${tr('→', '←')} ${backLabel(ctx.course, EN)}</div>

    ${/* 🆕 b187 · شريطُ الأدوات بأسلوب دروس المقرَّر (`.ed-tools` · `b186`) — كانت خمسةَ
          أزرارٍ متساويةِ العرض. ⇒ الإنشاءُ (لصقُ قائمة · بطاقةٌ واحدة) | الوسمُ | وفي
          طرف الشريط ما يُري الطالبَ البطاقات (المعاينة · رابطُ التدرّب): الأوّلان
          يصنعان، والأوسطُ يصنّف، والآخران يُخرجان — وهو ترتيبُ العمل نفسُه.
       📌 والوسمُ وضعٌ يُفتح ويُغلق: `aria-pressed` تقول حالَه لقارئ الشاشة، وصبغةُ
          `accent` تقولها للعين («اخترتَ») — لا زرٌّ ممتلئٌ ثانٍ ينافس «لصق قائمة».
       📌 و«أضف بطاقاتٍ إلى درس» صارت «إضافة بطاقات إلى درس»: أمرٌ مذكّرٌ في زرّ،
          والزرُّ مصدر (الهويّة اللغويّة §٦). */''}
    <div class="ed-tools">
      <div class="ed-tg">
        ${toolBtn('paste', 'paste', tr('لصق قائمة', 'Paste a list'), ' pri')}
        ${toolBtn('one', 'plus', tr('بطاقة واحدة', 'One card'))}
      </div>
      ${/* 🔴 b131 · ورُفع «⚙️ اسم المجموعة». المجموعةُ بعد `157` حاويةٌ
            واحدةٌ لكلّ (مادة · صفّ)، واسمُها مشتقٌّ من اسم المادة —
            فزرُّ إعادة التسمية **يدعو المؤلّف أن يكسر اسماً مشتقّاً**،
            ويعد بتصنيفٍ لا تفعله الحاويةُ أصلاً. والتصنيفُ على
            البطاقة: الدرسُ والفرع. ⇒ زرٌّ غامضُ الغرضِ ضرره أكبر. */''}
      ${/* 🆕 b89 · ولا يظهر لرزمةٍ فارغة: create_practice_session تردّها
            («لا بطاقة في هذه الرزمة»)، وزرٌّ لا يُنتج إلا رسالةَ رفضٍ
            يُعلّم أنّ الأزرار تكذب. — والحكمُ نفسُه على المعاينة والوسم. */''}
      ${C.length ? `<div class="ed-tg">
        ${toolBtn('tag', 'tag', TAG ? tr('إنهاء الوسم', 'Done tagging') : tr('إضافة بطاقات إلى درس', 'Add cards to a lesson'), '',
                  `aria-pressed="${TAG}"`)}
      </div>
      ${/* 🆕 b217 · ولا يظهر إلا لمجموعةٍ فيها ما لا صوت له — حكمُ `b89` على زرٍّ لا يُنتج إلا رفضاً */''}
      ${needVoice(C).length || VR?.state.running ? `<div class="ed-tg">
        ${toolBtn('vall', 'speak', tr('توليد الأصوات', 'Generate audio'), '', VR?.state.running ? 'disabled' : '')}
      </div>` : ''}
      <div class="ed-tg ed-tend">
        ${toolBtn('pv', 'eye', tr('معاينة بعين الطالب', 'Student preview'))}
        ${toolBtn('plink', 'link', tr('رابط تدرّب', 'Practice link'))}
      </div>` : ''}
    </div>

    ${VR && String(VR.subject) === String(ctx.course.subject_id) ? `<section class="vp" id="vrun" style="margin:0 0 14px" aria-label="${tr('أصوات البطاقات', 'Card audio')}">${runHtml(VR.state)}</section>` : ''}

    ${TAG ? tagBar() : ''}

    ${/* 🆕 b346 · شريطُ النطاق فوق المِصفاة ودائماً — نطاقٌ فارغٌ ينتقل منه المؤلّفُ إلى غيره، والمِصفاةُ تعمل داخل ما حُمِّل */''}
    ${scopeBar()}

    ${/* الشريطُ لا يُعرض لمجموعةٍ فارغة: مِصفاةٌ على صفرٍ أثاثٌ لا أداة */''}
    ${C.length ? filterBar() : ''}

    <div class="ed-sec">
      ${/* 🆕 b172 · وترويسةُ المجموعة كترويسة الوحدة في `editor.js`:
            اسمُ المادّة قد يكون لاتينيّاً (`English`)، والعدّادُ أرقامٌ
            هنديّةٌ لا تَحكم الاتجاه. */''}
      ${/* 🆕 b225 · والترويسةُ صفٌّ يحمل شريطَ الصفحات في طرفه (`.cd-head`) — والتعليلُ عند `pager()` */''}
      <div class="cd-head" id="cdHead">
        ${/* 🆕 b346 · والترويسةُ اسمُ النطاق لا اسمُ مجموعة: ما في القائمة بطاقاتُ النطاق، من مجموعةٍ أو أكثر قبل نقلها إلى المستودع */''}
        <div class="grp" dir="auto">${esc(scopeName(SCOPE))} <span class="chip">${num0(C.length)}</span></div>
        <div id="pgTop">${pager(PG_TOP())}</div>
      </div>
      <div id="cdList">${rows.length ? rows.map(cardRow).join("") : emptyNote()}</div>
      <div id="pgBot">${pager(PG_BOT())}</div>
    </div>

    ${/* 🔓 b346 · وسقط «حذف المجموعة الفارغة»: قائمةٌ فارغةٌ في نطاقٍ لا تعني مجموعةً فارغة، والمستودعُ لا يُحذف (`470`) — ولا نموذجَ يُنشئ بدلها */''}
    ${D.some(d => d.mine) ? `<div class="ed-sec">
      <div class="grp">${tr('مجموعات الطلاب', "Students' decks")}
        <span class="chip">${num0(D.filter(d => d.mine).length)}</span></div>
      <div class="ed-empty">${tr('تُعرض عدداً ولا تُفتح — محتواها ملك صاحبه.', 'Shown as a count only. Their content belongs to their owners.')}</div>
    </div>` : ''}`;

  document.getElementById('bk').onclick = () => backToLesson(ctx.course);
  document.getElementById('paste').onclick = pasteBox;
  document.getElementById('one').onclick   = () => cardForm(null);
  const pv = document.getElementById('pv'); if(pv) pv.onclick = () => preview();   // 🆕 b356 · لا `preview` نفسُها: النقرةُ تمرّر حدثَها فيُظنّ بطاقة

  const pl = document.getElementById('plink');
  if(pl) pl.onclick = linkPicker;

  const tg = document.getElementById('tag');
  if(tg) tg.onclick = () => { TAG = !TAG; SEL.clear(); renderCards(); };

  const va = document.getElementById('vall');
  if(va) va.onclick = voiceAll;
  wireRun();

  app.querySelectorAll('[data-scope]').forEach(b => b.onclick = () => setScope(b.dataset.scope));

  wireFilterBar();
  wireTagBar();
  wireRows();
  wirePager();
  /* 🔴 b224 · ولا تمريرَ في الرسم. الرسمُ يُعاد مع كلّ تحديدٍ في الوسم وكلّ وسمٍ وانتهاءِ توليد الأصوات،
     و`scrollTop()` هنا كان يصعد بالمؤلّف إلى أوّل القائمة في كلٍّ منها — **قِيس:** تحديدُ بطاقةٍ على بعد
     ١٦٨٠٠px نادى الصعود. ⇒ الصعودُ للفتح وحده (`openDeck`)، والعودةُ إلى موضعها (`backToList`). */
}


/* 🆕 b217 · «توليد الأصوات»: صوتُ كلّ بطاقةٍ عربيّةٍ بلا صوت، يُكتب فيها ساعةَ توليده فيسمعه الطالب — حكمُ المالك في الاعتماد: «اعتماد آليّ
   فوري». والسؤالُ قبله يقول ذلك وعددَه، فنقرةٌ لا تُطلق عشرَ دقائق من الكلفة بلا علم. والتشغيلُ في المتصفّح بهويّة المؤلّف (حارسُ الدالّة
   `card_voice_problem`)، وإغلاقُ الصفحة يوقفه فيكمل الزرُّ ما بقي: ما كُتب لا يُعاد. */
function voiceAll(){
  const n = needVoice(C).length;
  if(!n) return toast(tr('لكل بطاقة صوتها', 'Every card has its audio'));
  if(!confirm(tr(`عدد البطاقات بلا صوت: ${AR(n)}. يُولَّد صوتها بصوت الراوي Iapetus، ويُكتب في كل بطاقة فيسمعه الطالب فوراً. المتابعة؟`,
    `Cards without audio: ${n}. Their audio will be made with the narrator voice Iapetus and saved on each card, so students hear it at once. Continue?`))) return;
  /* 🆕 b346 · والنطاقُ قد يجمع بطاقاتِ أكثرَ من مجموعة (قبل نقلها إلى المستودع)، و`set_card_voices` تكتب في مجموعةٍ واحدة لكلّ نداء
     (`c.deck_id = p_deck`) ⇒ تشغيلٌ لكلّ مجموعةٍ على التوالي، وحالٌ واحدةٌ تُرسم لها كلّها. وما يوقف تشغيلاً (انقطاعٌ · صلاحية) يوقف ما بعده. */
  const groups = new Map();
  needVoice(C).forEach(c => { const k = c.deck_id ?? cur.id; if(!groups.has(k)) groups.set(k, []); groups.get(k).push(c); });
  const subject = ctx.course.subject_id;
  const st = { total: n, done: 0, saved: 0, failed: [], stopped: false, running: true };
  const paint = () => {
    const box = document.getElementById('vrun');
    if(box && String(ctx?.course?.subject_id) === String(subject)){ box.innerHTML = runHtml(st); wireRun(); }
  };
  let now = null;
  const done = (async () => {
    for(const [deck, cards] of groups){
      if(st.stopped) break;
      const base = { done: st.done, saved: st.saved, failed: st.failed.slice() };
      now = deckVoices({ deck, cards, api, onChange: s => {
        st.done = base.done + s.done; st.saved = base.saved + s.saved; st.failed = [...base.failed, ...s.failed];
        paint(); } });
      if((await now.done).stopped) st.stopped = true;
    }
    st.running = false; paint();
  })();
  VR = { state: st, subject, done, stop(){ st.stopped = true; now?.stop(); paint(); } };
  renderCards();
  /* وبعده تُقرأ البطاقاتُ ثانيةً: شارةُ «🔊 نُطق» ومن بقي بلا صوت — والمؤلّفُ ما زال في مادّته */
  done.then(async () => {
    if(String(ctx?.course?.subject_id) !== String(subject) || !document.getElementById('cdList')) return;
    const r = await fetchCards();
    if(!r.error) renderCards();
  });
}

function runHtml(s){
  const head = s.running ? tr(`يُولَّد ${AR(s.done)} من ${AR(s.total)}…`, `Making ${s.done} of ${s.total}…`)
    : s.stopped ? tr('أُوقف التوليد', 'Stopped') : tr('انتهى التوليد', 'Finished');
  /* والفاصلُ بعد العدد فاصلةٌ لا «·»: النقطةُ بعد رقمٍ هنديٍّ تُقرأ صفراً («١ ·» ⇐ «١٠») — قِيس في اللقطة */
  const tally = EN ? `Audio saved: ${s.saved}${s.failed.length ? `, failed: ${s.failed.length}` : ''}`
    : `الأصوات المكتوبة: ${AR(s.saved)}${s.failed.length ? `، وما تعذّر: ${AR(s.failed.length)}` : ''}`;
  const after = s.running ? tr('وإغلاق الصفحة يوقفه، فيكمل الزر ما بقي.', 'Closing the page stops it; the button finishes the rest.')
    : s.failed.length || s.stopped ? tr('وما بقي بلا صوت يعيده الزر نفسه.', 'The same button redoes the cards still without audio.')
    : tr('ويُراجَع صوت كل بطاقة من نموذجها.', "Check each card's audio from its form.");
  const shown = s.running ? [] : s.failed.slice(0, 40);
  return `<div class="vp-top"><b class="vp-h">${tr('أصوات البطاقات', 'Card audio')}</b><span class="vp-sum">${head}</span></div>
    <p class="vp-say">${tally}. ${after}</p>
    ${s.running ? `<div class="vp-acts"><button type="button" class="mf-up" id="vstop"${s.stopped ? ' disabled' : ''}>${tr('إيقاف', 'Stop')}</button></div>` : ''}
    ${shown.map(f => `<p class="vp-rn bad"><bdi>${esc(f.front)}</bdi> — ${esc(plainErr(f.error))}</p>`).join('')}
    ${s.failed.length > shown.length && !s.running ? `<p class="vp-rn">${tr(`وغيرها ${AR(s.failed.length - shown.length)}.`, `And ${s.failed.length - shown.length} more.`)}</p>` : ''}`;
}

function wireRun(){
  const b = document.getElementById('vstop');
  if(b) b.onclick = () => VR?.stop();
}


/* 🆕 b134 · وربطُ الصفوف خرج وحدَه: `redrawList` تُعيد بناءها بلا الشريط،
   فلو بقي الربطُ في `renderCards` لعادت الصفوفُ بلا أزرارٍ تعمل. */
function wireRows(){
  app.querySelectorAll('[data-ed]').forEach(b => b.onclick = e => {
    e.stopPropagation();
    cardForm(C.find(x => String(x.id) === b.dataset.ed));
  });
  app.querySelectorAll('[data-pv]').forEach(b => b.onclick = e => {
    e.stopPropagation();
    preview(C.find(x => String(x.id) === b.dataset.pv));
  });
  app.querySelectorAll('[data-rm]').forEach(b => b.onclick = async e => {
    e.stopPropagation();
    if(!confirm(tr('حذف البطاقة؟', 'Delete this card?'))) return;
    const id = +b.dataset.rm;
    const { error } = await api.deleteCard(id);
    if(error) return toast(error.message, false);   // 🔒 تُرفض إن كان يراجعها طلاب
    /* 🆕 b224 · والحذفُ في موضعه لا فتحٌ جديد: `openDeck` كانت تُفرغ المِصفاةَ وتصعد إلى أوّل القائمة.
       وما يتعلّق بالبطاقة الغائبة يغيب معها — تحديدُها في الوسم، وعلامةُ «هنا توقّفت». */
    SEL.delete(id); if(String(LAST) === String(id)) LAST = null;
    toast(tr('حُذفت', 'Deleted')); reload();
  });

  /* 🆕 b226 · زرُّ النطق في الصفّ — `bindSay` نفسُها (توقفُ النقرة عند الزرّ فلا تُحدّد الصفَّ في الوسم).
     🔑 **والاستماعُ فحص:** يحمل الصفُّ بعده «هنا توقّفت» كمن فتح البطاقة — «آخر بطاقةٍ تمّ تعديلها أو فحصها» بنصّ
        طلب المالك الأوّل. فمن راجع الأصوات صفّاً صفّاً ثمّ ابتعد في القائمة أو خرج إلى المعاينة وجد آخرَ ما سمعه معلَّماً. */
  app.querySelectorAll('#cdList .ed-row[data-c]').forEach(r => {
    const c = C.find(x => String(x.id) === r.dataset.c), say = sayable(c);
    if(!say) return;
    bindSay(r, c, say);
    r.querySelectorAll('[data-say]').forEach(b => b.addEventListener('click', () => markLast(c.id)));
    /* 🆕 b302 · وأسماءُ أزرار النطق تصل عربيّةً من `sayGroup` — وفي الواجهة الإنجليزيّة بلسانها، كما تفعل جلسةُ الطالب (`cardStage`) */
    if(EN) r.querySelectorAll('[data-say]').forEach(b => {
      const t = { 'en-gb': 'British accent', 'en-us': 'American accent', audio: 'Listen' }[b.dataset.say] || 'Listen';
      b.title = say.text ? `${t}: ${say.text}` : t; b.setAttribute('aria-label', b.title); });
  });
  if(!TAG) return;

  const flip = id => { SEL.has(id) ? SEL.delete(id) : SEL.add(id); renderCards(); };
  app.querySelectorAll('[data-sel]').forEach(b =>
    b.onchange = () => flip(+b.dataset.sel));

  /* والصفُّ كلُّه هدفٌ للنقر: تحديدُ عشرين بطاقةً بإصابة مربّعٍ من
     ١٨px عشرين مرّةً عملٌ يُتعب ويُخطئ — والمساحةُ موجودةٌ مجّاناً. */
  app.querySelectorAll('.ed-row[data-c]').forEach(r => r.onclick = e => {
    if(e.target.closest('button') || e.target.closest('input')) return;
    flip(+r.dataset.c);
  });
}


/* ═══════════ ③-أ الوسمُ الجماعي — أين تُضاف البطاقةُ القائمة لدرس ═══════════

   🔴 **والعطلُ أنّ البابَ لم يكن له مقبض.** `link_cards_lesson` و
   `link_cards_strand` مبنيّتان منذ `157` وتقبلان **دفعةً** من البطاقات —
   ولم تُنادَ إلا من صندوق اللصق، أي **عند الإدخال وحده**. فمن أدخل
   بطاقةً ثمّ أراد إضافتها إلى درسٍ لاحقاً لم يجد إلا فتحَ كلِّ بطاقةٍ
   على حدة. ومصطلحٌ يتكرّر في خمسة دروسٍ يعني خمسَ فتحاتٍ لبطاقةٍ واحدة.

   🔑 **والوسمُ شرطُ الوصول لا زينة:** قائمةُ مصطلحات السؤال تُبنى من
      `card_lessons` (158)، وطابورُ الطالب يُرتَّب بها (`due_cards` ③).
      فبطاقةٌ بلا درسٍ **لا تصل طالباً ولا تظهر لمؤلّفٍ يربط سؤالاً** —
      والشارةُ الكهرمانيّة «بلا درس ولا فرع» كانت تقول ذلك ولا تقول
      أين يُصلَح.

   📌 **والإزالةُ تُعرض مع الإضافة:** الوسمُ الجماعيُّ يُخطئ جماعيّاً،
      و`p_on` موجودٌ في الدالّتين منذ `157`. وفعلٌ لا رجعةَ له إلا
      بفتح البطاقات واحدةً واحدة ليس فعلاً جماعيّاً. */

function tagBar(){
  const n = SEL.size;
  /* 🆕 b225 · «الظاهرُ» صار اثنين حين تكون الصفحاتُ أكثرَ من واحدة: ما في الصفحة، وما طابق المِصفاةَ في صفحاتها كلّها.
     ⇒ زرّان يقول كلٌّ منهما ما يحدّده وعدده — فلا زرَّ يحدّد ما لا يُرى وهو يوهم أنّه ما يُرى (العلّةُ أدناه في `wireTagBar`).
     📌 وصفحةٌ واحدة ⇒ الزرُّ الواحد كما كان: الصفحةُ هي الظاهرُ كلُّه. */
  const all = visible().length, here = pageRows().length;
  const sel = (k, rows, label, head) => `
    <select id="tg_${k}" data-tgk="${k}" class="eq-obj" style="max-width:260px">
      <option value="">— ${head} —</option>
      ${rows.map(r => `<option value="${r.id}" ${
        String(r.id) === String(TG[k]) ? 'selected' : ''}>${esc(r[label])}</option>`).join('')}
    </select>`;

  return `<div class="ed-tagbar">
    <div class="eq-brow">
      <span class="eq-bt">🏷 ${tr('وسمُ ما تُحدّده', 'Tag the selected cards')}</span>
      <span class="chip${n ? ' g' : ''}">${n ? cardsN(n)
                                             : tr('لم تُحدّد بعد', 'None selected yet')}</span>
      <span class="eq-strip-g"></span>
      ${here < all
        ? `<button class="it-b" id="selpage">${tr('تحديد هذه الصفحة', 'Select this page')} (${num0(here)})</button>
           <button class="it-b" id="selall">${tr('تحديد الصفحات كلّها', 'Select all pages')} (${num0(all)})</button>`
        : `<button class="it-b" id="selall">${tr('تحديدُ الظاهر', 'Select all shown')} (${num0(all)})</button>`}
      <button class="it-b" id="selnone">${tr('إلغاء التحديد', 'Clear selection')}</button>
    </div>

    <div class="eq-brow" style="margin-top:10px">
      ${sel('lesson', ctx.lessons || [], 'title', tr('اختر درساً', 'Choose a lesson'))}
      <button class="it-b" data-tg="lesson" data-on="1" ${n?'':'disabled'}>${tr('أضفها إليه', 'Add them to it')}</button>
      <button class="it-b lk" data-tg="lesson" data-on="0" ${n?'':'disabled'}>${tr('أزلها منه', 'Remove them from it')}</button>
    </div>

    <div class="eq-brow" style="margin-top:8px">
      ${sel('strand', ctx.strands || [], 'name', tr('اختر فرعاً', 'Choose a strand'))}
      <button class="it-b" data-tg="strand" data-on="1" ${n?'':'disabled'}>${tr('أضفها إليه', 'Add them to it')}</button>
      <button class="it-b lk" data-tg="strand" data-on="0" ${n?'':'disabled'}>${tr('أزلها منه', 'Remove them from it')}</button>
    </div>

    <div class="ed-hint" style="margin-top:10px">💡 ${tr(`<b>الدرسُ يقول أين
      تظهر البطاقة</b> — وبه تدخل قائمةَ بطاقات أسئلة ذلك الدرس،
      وطابورَ طالبٍ فُتح له. <b>والفرعُ يقول ما نوعُها.</b>
      وبطاقةٌ واحدةٌ تُضاف إلى عدّة دروس.`, `<b>The lesson says where the card appears</b>: it joins that lesson's question
      card list and the review queue of students who have the lesson open. <b>The strand says what kind it is.</b>
      One card can be added to several lessons.`)}</div>
  </div>`;
}

function wireTagBar(){
  if(!TAG) return;
  const $ = id => document.getElementById(id);

  app.querySelectorAll('[data-tgk]').forEach(s =>
    s.onchange = () => { TG[s.dataset.tgk] = s.value; });

  /* 🔑 **ومكسبُ المِصفاة عملٌ لا عرض:** «تحديدُ الظاهر» يقع على ما
     رشّحته المِصفاةُ لا على المجموعة كلِّها. فرقيقةُ «بلا درس» ⇒
     تحديدُ الظاهر ⇒ وسمٌ واحد — **والمِصفاةُ تُطفئ بعينها الرقيقةَ
     التي أظهرتها.** وبدونه يكون الزرُّ فخّاً: يُحدّد ما لا يُرى. */
  const all = $('selall'), none = $('selnone'), page = $('selpage');
  if(all)  all.onclick  = () => { visible().forEach(c => SEL.add(c.id)); renderCards(); };
  if(page) page.onclick = () => { pageRows().forEach(c => SEL.add(c.id)); renderCards(); };
  if(none) none.onclick = () => { SEL.clear(); renderCards(); };

  app.querySelectorAll('[data-tg]').forEach(b => b.onclick = async () => {
    const kind = b.dataset.tg, on = b.dataset.on === '1';
    const pick = $('tg_' + kind);
    const id   = +pick.value;
    if(!id) return toast(kind === 'lesson' ? tr('اختر درساً أوّلاً', 'Choose a lesson first') : tr('اختر فرعاً أوّلاً', 'Choose a strand first'), false);
    if(!SEL.size) return toast(tr('حدّد بطاقةً واحدةً على الأقل', 'Select at least one card'), false);

    const ids   = [...SEL];
    const label = pick.options[pick.selectedIndex].text;
    b.disabled = true;
    const { error } = kind === 'lesson'
      ? await api.linkCardsLesson(ids, id, on)
      : await api.linkCardsStrand(ids, id, on);
    b.disabled = false;
    if(error) return toast(error.message, false);

    toast(EN ? `${on ? 'Added' : 'Removed'} ${cardsN(ids.length)} ${on ? 'to' : 'from'} “${label}”`
      : `${on ? 'أُضيفت' : 'أُزيلت'} ${N(ids.length,'بطاقة','بطاقتان','بطاقات','بطاقة')} ${
      on ? 'إلى' : 'من'} «${label}»`);

    /* ⚠️ والقراءةُ من القاعدة لا من الذاكرة: الوسمُ يُغيّر رقائقَ الصفوف،
       وتحديثُها محليّاً يفترض نجاحاً لم يُقرأ — ونسختان تفترقان بصمت.
       📌 والوضعُ يبقى مفتوحاً والتحديدُ يُفرَغ: الوسمُ عملٌ متتابع —
          دفعةٌ لدرس، ثمّ دفعةٌ لآخر. وإخراجُ المؤلّف بعد كلّ دفعةٍ
          يجعله يُعيد فتحَ البابِ خمسَ مرّاتٍ ليضع خمسَ وسوم. */
    const r = await fetchCards();
    if(r.error) return toast(r.error.message, false);
    SEL.clear(); renderCards();
  });
}


/* ═══════════ ③-ب نطاقُ رابط التدرّب ═══════════

   🔴 ولولا هذا لصار الرابطُ على **المادة كلِّها**: كان يُبنى من
   مجموعة، والمجموعةُ صارت حاويةَ المادة (sql/157). ميزةٌ تُفرَغ
   بصمت — والصمتُ يُصدَّق.

   🔑 والدرسُ أوّلاً لا الفرع: إيقاعُ المعلّم أن يُنهي درساً فيُرسل
      بطاقاته. والفرعُ للمراجعة قبل الامتحان، وهي أندر.

   📌 وما لا بطاقاتِ له لا يُعرض: درسٌ فارغٌ في القائمة يُنتج رابطاً
      يعتذر عند الضغط — ويُعلّم أنّ الأزرار تكذب. */

function linkPicker(){
  keepSpot();
  const byLesson = new Map(), byStrand = new Map();
  C.forEach(c => {
    (c.lessons || []).forEach(l => byLesson.set(l.id, (byLesson.get(l.id) || 0) + 1));
    (c.strands || []).forEach(s => byStrand.set(s.id, (byStrand.get(s.id) || 0) + 1));
  });

  /* 🆕 b172 · و`dir="auto"` على الزرّ: متنُه اسمُ درسٍ أو فرعٍ من القاعدة
     وعدّادُه أرقامٌ هنديّة — فالحَكَمُ الاسمُ وحده، ودروسُ الإنجليزية
     كلُّها لاتينيّةُ العنوان. */
  const opt = (rows, map, label, kind) => rows
    .filter(r => map.get(r.id))
    .map(r => `<button class="it-b wide" dir="auto" data-k="${kind}" data-s="${r.id}"
                 data-t="${esc(r[label])}">${esc(r[label])}
               <span class="chip">${num0(map.get(r.id))}</span></button>`).join('');

  const ls = opt(ctx.lessons, byLesson, 'title', 'lesson_cards');
  const st = opt(ctx.strands, byStrand, 'name',  'strand_cards');

  app.innerHTML = `
    <div class="crumb" id="bk">${tr('→ عودة للبطاقات', '← Back to cards')}</div>
    <div class="ed-sec">
      <div class="grp">${tr('على أيّ شيءٍ يتدرّب الطالب؟', 'What will students practise?')}</div>

      <div class="ed-hint">🔑 ${tr(`<b>وبطاقاتُ الدرس هي الغالب.</b> واللقطة
        تُجمَّد عند الإنشاء — فما تضيفه بعد الرابط لا يدخله.`, `<b>A lesson's cards are the usual choice.</b> The set is
        fixed when the link is made, so cards you add later are not in it.`)}</div>

      <div class="grp" style="margin-top:14px">${tr('درسٌ بعينه', 'One lesson')}</div>
      ${ls || `<div class="ed-empty">${tr('لا درسَ له بطاقاتٌ بعد.', 'No lesson has cards yet.')}</div>`}

      <div class="grp" style="margin-top:14px">${tr('فرعٌ من المادة', 'One strand of the subject')}</div>
      ${st || `<div class="ed-empty">${tr('لا فرعَ له بطاقاتٌ بعد.', 'No strand has cards yet.')}</div>`}

      <div class="grp" style="margin-top:14px">${tr('أو المادة كلُّها', 'Or the whole subject')}</div>
      ${/* 🆕 b347 · ٥ج · **بطاقاتُ المادّة باسمها** (نوعُ `subject_cards` · 472) لا مجموعةُ الكتابة: البطاقاتُ الرسميّةُ المربوطةُ
            بدروس المادّة (ق١٣)، فلا يحمل الرابطُ بطاقاتِ مادّةٍ أخرى من المستودع ولا ينكسر بعد النقل. وعددُها عددُ «‹المادّة› كلّها»
            في شريط النطاق (`bank_cards.counts.subject` · قِيس مطابقاً على IELTS ٩٥١)، وعددٌ لا يُعرف لا يُكتب. */''}
      <button class="it-b wide" dir="auto" data-k="subject_cards" data-s="${ctx.course.subject_id}"
        data-t="${esc(subjName())}">${esc(subjName())}
        ${COUNTS.subject != null ? `<span class="chip">${num0(COUNTS.subject)}</span>` : ''}</button>
    </div>`;

  document.getElementById('bk').onclick = () => backToList();
  app.querySelectorAll('[data-k]').forEach(b => b.onclick = () =>
    practiceLinkBox({ kind: b.dataset.k, source: +b.dataset.s, title: b.dataset.t, en: EN }));
  toTop();
}


/* ═══════════ ④ اللصق الجماعي ═══════════ */

/* الفاصل: Tab أوّلاً (وهو ما ينتجه النسخُ من جدول)، ثم | ثم —.
   ولا يُقسَم على الشرطة العادية: النصّ العربي يحتملها داخله. */
function parse(text){
  return text.split(/\r?\n/).map(l => l.trim()).filter(Boolean).map(l => {
    let p = l.includes('\t') ? l.split('\t')
          : l.includes('|')  ? l.split('|')
          : l.includes('—')  ? l.split('—')
          : [l];
    p = p.map(x => x.trim());
    return { front: p[0] || '', back: p[1] || '', note: p[2] || '' };
  });
}

/* 🆕 b302 · إرشادُ اللصق بالإنجليزيّة لموادّها — المعنى نفسُه سطراً بسطر، والعربيُّ باقٍ في موضعه أدناه بحرفه */
const PASTE_HINTS_EN = `
        <div class="ed-hint">📋 <b>One line per card.</b> The front, then the meaning,
          separated by a <b>Tab</b>, which is what copying from a Word or Excel table gives you.
          <code>|</code> and <code>—</code> work too.</div>
        <div class="ed-hint" style="opacity:.75"><b>A third column holds the example.</b>
          Separate several examples with <code>؛</code> and the card shows one each time.
          <b>A single fixed example</b> teaches the sentence, not the idea.</div>
        <div class="ed-hint" style="opacity:.75">🔑 <b>The strongest front is a sentence with a gap:</b>
          write <code>{{ }}</code> where the word goes, so the term is recalled in context.</div>
        <div class="ed-hint" style="opacity:.75">♻️ <b>No card is written twice.</b> The check sorts the lines:
          new ones are added, ones that exist with the same meaning are only linked, and for ones that exist with another
          meaning you choose. <b>To correct an existing card, open it from the list.</b></div>
        <div class="ed-hint" style="opacity:.75">🔊 <b>The language turns on pronunciation:</b>
          the student's device reads English aloud when the card has no audio file.
          <b>Arabic needs an audio file</b>, made or uploaded from the card form.</div>`;

function pasteBox(){
  keepSpot();
  app.innerHTML = `
    <div class="crumb" id="bk">${tr('→ عودة للبطاقات', '← Back to cards')}</div>
    <div class="ed-form">
      <div class="ed-side">${EN ? PASTE_HINTS_EN : `
        <div class="ed-hint">📋 <b>سطر لكلّ بطاقة.</b> الوجه ثمّ المعنى،
          والفاصل <b>Tab</b> — وهو ما ينتجه النسخ من جدول Word أو Excel.
          ويقبل <code>|</code> و<code>—</code> أيضاً.</div>
        <div class="ed-hint" style="opacity:.75"><b>عمود ثالث — المثال:</b>
          وتُكتب عدّة أمثلة مفصولة بـ<code>؛</code>، فتختار البطاقة
          واحداً في كلّ لقاء. <b>ومثال ثابت يُحفظ بنصّه</b> فيتعرّف
          الطالب الجملة لا المفهوم.</div>
        <div class="ed-hint" style="opacity:.75">🔑 <b>وأقوى وجه جملة
          بفراغ:</b> يُكتب <code>{{ }}</code> مكان الكلمة — فيُسترجَع
          المصطلح في سياقه لا مجرَّداً.</div>
        <div class="ed-hint" style="opacity:.75">♻️ <b>ولا تتكرّر بطاقة.</b> الفحص يفرز الأسطر:
          الجديد يُضاف، والموجود بمعناه يُربط فقط، والموجود بمعنى آخر تختار له.
          <b>وتصحيح بطاقة موجودة من نموذجها في القائمة.</b></div>
        <div class="ed-hint" style="opacity:.75">🔊 <b>واللغة تفتح النُّطق:</b>
          الإنجليزية يقرؤها جهاز الطالب آلياً حين لا يكون للبطاقة ملفّ
          صوت. <b>والعربية صوتها ملفّ</b> يُولَّد أو يُرفع من نموذج البطاقة —
          فقارئ الجهاز يُسقط الإعراب، ونطقٌ خاطئ يُحفظ أسوأ من لا نطق.</div>`}
      </div>

      <div class="card" style="flex:1">
        <div class="ed-3">
          <div>
            <label class="fl">${tr('لغة هذه الدفعة', 'Language of this batch')}</label>
            <select id="lg">
              <option value="ar">${tr('عربية', 'Arabic')}</option>
              <option value="en" ${subjLang() === 'en' ? 'selected' : ''}>${tr('إنجليزية', 'English')}</option>
            </select>
          </div>
          <div>
            <label class="fl">${tr('درسُها', 'Lesson')} <span style="opacity:.6">(${tr('اختياري', 'optional')})</span></label>
            <select id="ls1">
              <option value="">— ${tr('بلا درس', 'No lesson')} —</option>
              ${ctx.lessons.map(l => `<option value="${l.id}">${esc(l.title)}</option>`).join("")}
            </select>
          </div>
          <div>
            <label class="fl">${tr('فرعُها', 'Strand')} <span style="opacity:.6">(${tr('اختياري', 'optional')})</span></label>
            <select id="st1" ${ctx.strands.length ? '' : 'disabled'}>
              <option value="">${ctx.strands.length ? tr('— بلا فرع —', '— No strand —') : tr('لا فروعَ للمادة', 'The subject has no strands')}</option>
              ${ctx.strands.map(s => `<option value="${s.id}">${esc(s.name)}</option>`).join("")}
            </select>
          </div>
        </div>

        <label class="fl" style="margin-top:16px">${tr('القائمة', 'The list')}</label>
        <textarea id="tx" dir="auto" style="min-height:220px;font-family:var(--font-mono,monospace)"
          placeholder="${tr('الاستعارة المكنية&#9;تشبيه حُذف فيه المشبَّه به وبقيت قرينة من لوازمه', 'pigeon&#9;a bird with short legs that lives in towns')}"></textarea>

        <div class="nav" style="margin-top:14px">
          <button class="btn" id="chk">${tr('فحص ما سيُحفظ', 'Check what will be saved')}</button>
          <button class="btn primary" id="sv" disabled>${tr('حفظ', 'Save')}</button>
        </div>

        <div id="out" style="margin-top:14px"></div>
      </div>
    </div>`;

  document.getElementById('bk').onclick = () => backToList();

  /* 🆕 b346 · الفحصُ يسأل القاعدة (`classify_cards` · لا تكتب): لكلّ سطرٍ حالُه — والأقسامُ تُعرض بأعدادها قبل أيّ حفظ.
     🔑 **والموجودُ بمعنًى آخر يُختار له سطراً سطراً**، والافتراضُ «هي نفسُها» لأنّه لا يكتب شيئاً: معنًى ثانٍ بطاقةٌ تبقى، فلا تُنشأ بلا قصد.
     📌 و`K` تُبطَل بأيّ تعديلٍ في القائمة: تصنيفُ نصٍّ تغيّر لا يُحفظ عليه. */
  let K = [], bad = [];
  const tx = document.getElementById('tx'), sv = document.getElementById('sv'), out = document.getElementById('out');
  tx.oninput = () => { if(K.length){ K = []; sv.disabled = true; out.innerHTML = ''; } };

  const meaningOf = k => (k.matches || []).find(m => m.same) || (k.matches || [])[0] || {};
  const from = m => m.written_in ? `<span class="chip" dir="auto">${esc(m.written_in)}</span>` : '';
  const row = (r, extra = '') => `<div class="ed-row">
      <div style="flex:0 0 34%;min-width:0"><div class="ed-t" dir="${dirOf(r.front)}">${esc(r.front)}</div>${extra}</div>
      <div style="flex:1;min-width:0"><div class="ed-bk" style="color:var(--text-muted);font-size:var(--fs-meta)"
        dir="${dirOf(r.back)}">${esc(backText(r.back))}</div>${exHtml(r.note)}</div></div>`;
  const more = n => n > 0 ? `<div class="ed-empty">${tr(`…و${AR(n)} غيرها`, `…and ${n} more`)}</div>` : '';
  const sec = (title, n, tone, say) => `<div class="grp" style="margin-top:14px">${title}
      <span class="chip${tone}">${num0(n)}</span></div>${say ? `<div class="small" style="text-align:start">${say}</div>` : ''}`;

  function draw(){
    const by = st => K.filter(k => k.status === st);
    const nw = by('new'), same = by('same'), other = by('other'), rep = by('repeat'), inv = by('invalid');
    const skip = bad.length + inv.length;
    out.innerHTML = `
      ${skip ? `<div class="warnbox">${tr(`${AR(skip)} سطراً بلا وجه أو معنى
        — يُتجاهَل. تأكّد أن الفاصل Tab لا مسافات.`, `${cnt(skip, [], ['line has', 'lines have'])} no front or meaning and will be skipped. Make sure the separator is a Tab, not spaces.`)}</div>` : ''}
      ${!K.length ? `<div class="warnbox">${tr('لا سطر صالح.', 'No valid line.')}</div>` : ''}

      ${nw.length ? `${sec(tr('جديدة، تُضاف', 'New, to be added'), nw.length, ' g')}
        ${nw.slice(0, 6).map(k => row(k.row)).join('')}${more(nw.length - 6)}` : ''}

      ${same.length ? `${sec(tr('موجودة بالمعنى نفسه', 'Already there with the same meaning'), same.length, '',
          tr('لا يُكتب منها شيء، وتُربط بالدرس والفرع المختارين أعلاه.', 'Nothing is written; they are linked to the lesson and strand chosen above.'))}
        ${same.slice(0, 6).map(k => row(k.row, `<div class="ed-m">${from(meaningOf(k))}</div>`)).join('')}${more(same.length - 6)}` : ''}

      ${other.length ? `${sec(tr('موجودة بمعنى آخر', 'Already there with another meaning'), other.length, ' warn',
          tr('لكلّ سطر اختيار: البطاقة نفسها فتبقى بمعناها وتُربط، أو معنى ثانٍ فتُضاف بطاقة أخرى.',
             'Choose for each line: the same card keeps its meaning and is linked, or another meaning adds a second card.'))}
        ${other.length > 1 ? `<div class="eq-brow" style="margin:8px 0">
          <span class="small">${tr('للكلّ:', 'For all:')}</span>
          <button type="button" class="it-b" data-all="keep">${tr('البطاقة نفسها', 'The same card')}</button>
          <button type="button" class="it-b" data-all="sense">${tr('معنى ثانٍ', 'Another meaning')}</button></div>` : ''}
        ${other.map(k => { const m = meaningOf(k), i = K.indexOf(k), extra = (k.matches || []).length - 1;
          return `<div class="ed-row">
            <div style="flex:0 0 34%;min-width:0"><div class="ed-t" dir="${dirOf(k.row.front)}">${esc(k.row.front)}</div>
              <div class="ed-m">${from(m)}</div></div>
            <div style="flex:1;min-width:0;font-size:var(--fs-meta)">
              <div><span class="small">${tr('الموجود:', 'Existing:')}</span> <span dir="auto">${esc(backText(m.back || ''))}</span>${
                extra > 0 ? ` <span class="small">${tr(`(ولها ${AR(extra)} غيره)`, `(and ${extra} more)`)}</span>` : ''}</div>
              <div><span class="small">${tr('الملصوق:', 'Pasted:')}</span> <span dir="auto">${esc(backText(k.row.back))}</span></div>
              <div class="cd-pick" role="radiogroup" aria-label="${escA(k.row.front)}">
                <label><input type="radio" name="kp${i}" data-kp="${i}" value="keep"${k.pick === 'keep' ? ' checked' : ''}> ${tr('البطاقة نفسها', 'The same card')}</label>
                <label><input type="radio" name="kp${i}" data-kp="${i}" value="sense"${k.pick === 'sense' ? ' checked' : ''}> ${tr('معنى ثانٍ', 'Another meaning')}</label>
              </div></div></div>`; }).join('')}` : ''}

      ${rep.length ? `${sec(tr('مكرّرة في القائمة', 'Repeated in the list'), rep.length, '',
          tr('يُحفظ أوّل ظهور لها وحده.', 'Only the first one is saved.'))}` : ''}`;

    out.querySelectorAll('[data-kp]').forEach(x => x.onchange = () => { K[+x.dataset.kp].pick = x.value; });
    out.querySelectorAll('[data-all]').forEach(x => x.onclick = () => {
      K.forEach(k => { if(k.status === 'other') k.pick = x.dataset.all; }); draw(); });
    sv.disabled = !K.some(k => ['new', 'same', 'other'].includes(k.status));
  }

  document.getElementById('chk').onclick = async () => {
    const rows = parse(tx.value);
    const good = rows.filter(r => r.front && r.back);
    bad = rows.filter(r => !r.front || !r.back);
    K = []; sv.disabled = true;
    out.innerHTML = good.length ? `<div class="status">${tr('جار الفحص…', 'Checking…')}</div>` : '';
    if(good.length){
      const { data, error } = await api.classifyCards(ctx.course.subject_id, good.map(r => ({ front: r.front, back: r.back })));
      if(error){ out.innerHTML = `<div class="warnbox">${esc(plainErr(error.message))}</div>`; return; }
      /* `rn` ترتيبُ السطر فيما أُرسل (من ١) — به يعود كلُّ حكمٍ إلى سطره بأمثلته */
      K = (data || []).map(k => ({ ...k, row: good[k.rn - 1], pick: 'keep' }));
    }
    draw();
  };

  sv.onclick = async () => {
    if(!K.length) return;
    /* الثلاثةُ تُقرأ لحظةَ الحفظ لا عند بناء الشاشة — فقد تُبدَّل بعد الفحص */
    const lang   = document.getElementById('lg').value || null;   // 🆕 b271 · والغائبُ لغةُ المادّة (409)
    const lesson = +document.getElementById('ls1').value || null;
    const strand = +document.getElementById('st1').value || null;

    /* ما يُكتب: الجديدةُ، والمعنى الثاني بـ`sense` (معناه الملصوقُ نفسُه، فيُفرَّق بالقراءة). وما يُربط فقط: الموجودُ بمعناه والمختارُ «نفسها»
       🔴 b348 · و`sense` ستّون حرفاً لا ثمانون: القيدُ `cards_sense_shape` يحدّه بستّين بعد القصّ، فكان الحفظُ يُرفض
       لكلّ معنًى أطولَ من ستّين — وهي أكثرُ المعاني. ويُعدّ بالحروف لا بوحدات UTF-16 كما يعدّ `char_length` (477 قصّ مثلَه) */
    const senseOf = b => [...b].slice(0, 60).join('').trim();
    const write = K.filter(k => k.status === 'new' || (k.status === 'other' && k.pick === 'sense')).map(k => ({
      front: k.row.front, back: k.row.back, note: k.row.note || null, lang,
      ...(k.status === 'other' ? { sense: senseOf(k.row.back) } : {}) }));
    const keep = K.filter(k => k.status === 'same' || (k.status === 'other' && k.pick === 'keep')).map(k => meaningOf(k).id).filter(Boolean);
    if(!write.length && !(keep.length && (lesson || strand)))
      return toast(tr('لا جديد يُكتب، والموجود يحتاج درساً أو فرعاً يُربط به', 'Nothing new to write; existing cards need a lesson or strand to link to'), false);

    sv.disabled = true;
    let data = { added: 0, ids: [] };
    if(write.length){
      const r = await api.saveCards(cur.id, write);
      if(r.error){ sv.disabled = false; return toast(r.error.message, false); }
      data = r.data;
    }

    /* 🔑 و save_cards صارت تُعيد ids لما لمسته (sql/157) — وبها يُربط
       الدرسُ والفرعُ في نداءٍ تالٍ. ولم يُفتح توقيعُها بمعاملٍ ثالث:
       شكلان يقبلان نداءً بمعاملين يُردّان «function is not unique». */
    const ids = [...new Set([...(data.ids || []), ...keep])];
    let note = '';
    if(ids.length && (lesson || strand)){
      const r1 = lesson ? await api.linkCardsLesson(ids, lesson) : {};
      const r2 = strand ? await api.linkCardsStrand(ids, strand) : {};
      if(r1.error || r2.error)
        note = tr(' · وتعذّر الوسم: ', ' · Tagging failed: ') + (r1.error || r2.error).message;
    }

    const linked = lesson || strand ? keep.length : 0;
    toast(tr(`أُضيفت ${AR(data.added || 0)}`, `Added ${data.added || 0}`)
          + (linked ? tr(` · رُبطت ${AR(linked)} موجودة`, ` · Linked ${linked} existing`) : '') + note, !note);
    /* 🔑 b224 · وحفظُ الدفعة فتحٌ جديد لا عودة (`backToList`): دفعةٌ تُضاف قد تخفيها المِصفاةُ القائمة،
       فيَعِد العددُ في الرسالة بما لا يُرى. والنطاقُ الحاضرُ يبقى. */
    openDeck();
  };
  toTop();
}


/* ═══════════ ⑤ بطاقة واحدة ═══════════ */

/* مُنتقٍ متعدّد — مربّعاتٌ لا قائمةُ اختيارٍ متعدّدة:
   القائمةُ المتعدّدة تحتاج Ctrl للنقر، ويفقد المستخدمُ اختيارَه
   بنقرةٍ واحدةٍ خاطئة. والمربّعاتُ تُقرأ بلمحة وتُلمَس بإصبع. */
function picker(id, rows, label, on){
  const set = new Set((on || []).map(String));
  if(!rows.length) return `<div class="ed-empty">${tr('لا شيءَ للاختيار.', 'Nothing to choose.')}</div>`;
  return `<div class="pick" id="${id}">${rows.map(r => `
    <label class="pick-i">
      <input type="checkbox" value="${r.id}" ${set.has(String(r.id)) ? 'checked' : ''}>
      <span>${esc(r[label])}</span>
    </label>`).join('')}</div>`;
}

const picked = id => [...document.querySelectorAll(`#${id} input:checked`)]
                       .map(x => +x.value);

/* 🆕 b345 · ما للبطاقة خارج القائمة يُحفظ معها ويُعرض تحتها (`spec-card-banks.md` §٣·١ · ٥أ).
   🔴 **وكان عطلاً حيّاً:** قائمةُ الدروس دروسُ المقرَّر المفتوح وحده (`author_lessons`)، والحفظُ يرسل ما عُلّم منها، و`set_card_lessons`
      تستبدل الوصلَ كلَّه — **فيُمحى بصمتٍ ربطُ البطاقة بدرسٍ من مقرَّرٍ آخر** ولو لم تُمسّ دروسُها. وقِيس (٢٥ ديسمبر): ٣٢١٩ بطاقةً لها ربطٌ كهذا
      بحسب المقرَّر — كتبُ الفئات العمريّة في المكتبة وIELTS، ومنها الكلماتُ الخمس التي أصلحها `469`. والفروعُ كذلك: القائمةُ تُسقط غيرَ المنتقى.
   ⇒ يُرسَل ما عُلّم **ومعه ما لا يُرى**، وهذا سطرٌ للقراءة لا للنزع: من أراد نزعَه فمن مقرَّره. وبعد المستودع تكثر الدروسُ خارج المقرَّر (`470`). */
const unseen = (has, rows) => (has || []).filter(x => !rows.some(r => String(r.id) === String(x.id)));
const keepNote = (rows, label, say, chip = 'chip') => rows.length ? `
        <div class="small" style="text-align:start">${say}</div>
        <div class="ed-m">${rows.map(r => `<span class="${chip}" dir="auto">${esc(r[label])}</span>`).join('')}</div>` : '';

/* 🆕 b302 · إرشادُ نموذج البطاقة بالإنجليزيّة لموادّها — المعنى نفسُه، والعربيُّ باقٍ في موضعه أدناه بحرفه */
const CARD_HINTS_EN = `
        <div class="ed-hint">🔑 <b>The front is what students are asked.</b> Choose it by what the exam
          will ask for, not by what is easiest to write.</div>
        <div class="ed-hint" style="opacity:.75"><b>Audio:</b> the upload button fills the field with its key,
          and an outside link works too. <b>Its button sits next to the word:</b> on the front if the word is
          there, on the back if the word is the answer. For Arabic, a file is the only way, made or uploaded.</div>
        <div class="ed-hint" style="opacity:.75"><b>The two pictures:</b> the <b>front</b> picture shows with
          the question, and the <b>meaning</b> picture after the card is turned. Before adding either, ask:
          could it <b>stand in for the meaning</b>? If it is only decoration, leave it out.</div>
        <div class="ed-hint" style="opacity:.75"><b>Lesson and strand:</b> the lesson says where the card
          appears, and it enters a student's review box when the lesson opens. The strand says what kind it is,
          and a practice link can cover a whole strand. <b>A card with no lesson</b> reaches no one unless they
          choose it or a diagnosed mistake brings it.</div>`;

/* 🆕 b346 · أثرُ حفظ بطاقةٍ مشتركة (`card_impact` · §٢·٢) — على نمط نافذة «حذف» في `b342` (`question_void.js`): `<dialog>` لا `confirm()`،
   والقرارُ على أسماءٍ وأرقامٍ تُقرأ، والتركيزُ على «إلغاء». ⇒ وعدٌ: true يُحفظ · false لا.
   📌 ونداءٌ رُدّ (لا صلاحية · انقطاع) لا يحجب الحفظ: `save_card` تسأل السؤالَ نفسَه وتردّ بسببها — ونافذةٌ تقول «تعذّر» ثمّ تحفظ أسوأ. */
function impactDialog(c){
  return new Promise(async done => {
    const { data: d, error } = await api.cardImpact(c.id);
    if(error || !d) return done(true);
    const lessonsN = n => EN ? `${n} ${n === 1 ? 'lesson' : 'lessons'}` : N(n, 'درس واحد', 'درسان', 'دروس', 'درساً');
    const box = document.createElement('dialog');
    box.className = 'vd';
    box.setAttribute('aria-labelledby', 'ci-h');
    if(EN){ box.dir = 'ltr'; box.lang = 'en'; }
    box.innerHTML = `
      <h3 id="ci-h">${tr('حفظ بطاقة مشتركة', 'Save a shared card')}</h3>
      <div class="vd-body" tabindex="-1">
        <div class="vd-q" dir="${dirOf(c.front)}">${esc(c.front)}</div>
        <p>${tr('يتغيّر ما تعرضه في كل موضع تظهر فيه:', 'What it shows changes everywhere it appears:')}</p>
        <ul class="ci-list">${(d.subjects || []).map(x => `<li><bdi>${esc(x.name)}</bdi>: ${lessonsN(x.lessons)}</li>`).join('')}</ul>
        <p class="vd-sub">${d.learners
          ? tr(`ويراجعها ${N(d.learners, 'متعلم واحد', 'متعلمان', 'متعلمين', 'متعلماً')}`, `${d.learners} ${d.learners === 1 ? 'learner reviews' : 'learners review'} it`)
          : tr('ولا يراجعها أحد بعد', 'No one reviews it yet')}${d.questions
          ? tr(`، ويشير إليها ${N(d.questions, 'سؤال واحد', 'سؤالان', 'أسئلة', 'سؤالاً')}.`, `, and ${d.questions} ${d.questions === 1 ? 'question points' : 'questions point'} to it.`)
          : tr('.', '.')}</p>
      </div>
      <div class="nav">
        <button class="btn primary" id="ci-ok">${tr('حفظ', 'Save')}</button>
        <button class="btn ghost" id="ci-x" autofocus>${tr('إلغاء', 'Cancel')}</button>
      </div>`;
    let yes = false;
    box.querySelector('#ci-ok').onclick = () => { yes = true; box.close(); };
    box.querySelector('#ci-x').onclick  = () => box.close();
    box.addEventListener('close', () => { box.remove(); done(yes); });
    document.body.append(box);
    box.showModal();
  });
}

function cardForm(c){
  keepSpot(c?.id ?? null);
  const outLs = unseen(c?.lessons, ctx.lessons), outSt = unseen(c?.strands, ctx.strands);   // 🆕 b345 · والتعليلُ عند `unseen`
  app.innerHTML = `
    <div class="crumb" id="bk">${tr('→ عودة للبطاقات', '← Back to cards')}</div>
    <div class="ed-form">
      <div class="ed-side">${EN ? CARD_HINTS_EN : `
        <div class="ed-hint">🔑 <b>الوجه هو ما يُسأل عنه.</b> ويُختار بما
          سيُطلب من الطالب في الامتحان لا بما هو أسهل كتابة.</div>
        <div class="ed-hint" style="opacity:.75"><b>النُّطق:</b> زرُّ الرفع
          يملأ الحقل بمفتاحه، والرابطُ الخارجيُّ مقبولٌ أيضاً.
          <b>ويقف زرُّه بجوار الكلمة:</b> على الوجه إن كانت فيه، وعلى الظهر
          إن كانت جوابَه. وفي العربية الملفُّ هو السبيلُ الوحيد، مولَّداً
          أو مرفوعاً — فقارئ الجهاز يُسقط الإعراب، ونطقٌ خاطئ يُحفظ أسوأُ
          من لا نطق.</div>
        <div class="ed-hint" style="opacity:.75"><b>الصورتان:</b> صورةُ
          <b>الوجه</b> تُعرض مع السؤال، وصورةُ <b>المعنى</b> بعد الكشف.
          والسؤال قبل إضافة أيّهما: أتصلح <b>بديلاً عن المعنى</b>؟
          فإن كانت زينة حوله فلا تُضَف.</div>
        <div class="ed-hint" style="opacity:.75"><b>الدرس والفرع:</b> الدرسُ
          يقول أين تظهر — وبه تدخل صندوق الطالب حين يفتحه. والفرعُ يقول
          ما نوعُها، وبه يُبنى رابطُ تدرّبٍ على الفرع كلِّه.
          <b>وبطاقةٌ بلا درس</b> لا تصل أحداً إلا باختياره أو بخطأ مشخَّص.</div>`}
      </div>

      <div class="card" style="flex:1">
        <label class="fl">${tr('الوجه *', 'Front *')}</label>
        <input type="text" id="fr" value="${esc(c?.front || '')}"
               placeholder="${tr('المصطلح · أو جملة فيها {{ }}', 'The term · or a sentence with {{ }}')}">

        <label class="fl" style="margin-top:16px">${tr('المعنى *', 'Meaning *')}</label>
        <textarea id="bk2" style="min-height:90px">${esc(c?.back || '')}</textarea>

        <label class="fl" style="margin-top:16px">${tr('أمثلة', 'Examples')}
          <span style="opacity:.6">(${tr('سطر لكلّ مثال', 'one per line')})</span></label>
        <textarea id="nt" dir="auto" style="min-height:80px"
          placeholder="${tr('مثال في سطر&#10;وآخر في سطر تال', 'One example per line&#10;Another on the next line')}">${esc(c?.note || '')}</textarea>

        <div class="ed-3">
          <div>
            <label class="fl">${tr('اللغة', 'Language')}</label>
            <select id="lg">
              <option value="ar" ${(c?.lang || subjLang()) !== 'en' ? 'selected' : ''}>${tr('عربية', 'Arabic')}</option>
              <option value="en" ${(c?.lang || subjLang()) === 'en' ? 'selected' : ''}>${tr('إنجليزية', 'English')}</option>
            </select>
          </div>
          <div>
            <label class="fl">${tr('ملفّ النُّطق', 'Pronunciation audio')}</label>
            <input type="text" id="au" dir="ltr" value="${esc(c?.audio || '')}"
                   placeholder="audio/x.mp3">
          </div>
        </div>
        <div id="cvSlot"></div>

        ${/* 🆕 b135 · الصورتان صفّاً مستقلّاً: لكلٍّ زرُّ رفعٍ تحتها،
              فثلاثةُ حقولٍ بأزرارها في صفٍّ واحد تتزاحم. */''}
        <div class="ed-two" style="margin-top:14px">
          <div>
            <label class="fl">${tr('صورةُ الوجه', 'Front picture')}</label>
            <input type="text" id="imf" dir="ltr" value="${esc(c?.front_image || '')}"
                   placeholder="${tr('img/… أو https://…', 'img/… or https://…')}">
          </div>
          <div>
            <label class="fl">${tr('صورةُ المعنى', 'Meaning picture')}</label>
            <input type="text" id="im" dir="ltr" value="${esc(c?.image || '')}"
                   placeholder="${tr('img/… أو https://…', 'img/… or https://…')}">
          </div>
        </div>

        <label class="fl" style="margin-top:16px">${tr('الدروس التي تظهر فيها', 'Lessons it appears in')}</label>
        ${picker('ls', ctx.lessons, 'title', (c?.lessons || []).map(x => x.id))}
        ${keepNote(outLs, 'title', tr('وتظهر أيضاً في دروس من مقرّرات أخرى، ولا يمسّها الحفظ هنا:',
                                      'It also appears in lessons from other courses. Saving here leaves them as they are:'))}

        <label class="fl" style="margin-top:14px">${tr('الفرع', 'Strand')}</label>
        ${ctx.strands.length
          ? picker('st', ctx.strands, 'name', (c?.strands || []).map(x => x.id))
          : `<div class="ed-empty">${tr('لا فروعَ لهذه المادة بعد.', 'This subject has no strands yet.')}</div>`}
        ${keepNote(outSt, 'name', tr('ولها فروع لا تظهر في القائمة، ولا يمسّها الحفظ هنا:',
                                     'It also has strands not listed here. Saving here leaves them as they are:'), 'chip g')}

        <div class="nav" style="margin-top:20px">
          <button class="btn primary" id="sv">${tr('حفظ', 'Save')}</button>
        </div>
      </div>
    </div>`;

  document.getElementById('bk').onclick = () => backToList();

  /* 🆕 b135 · أزرارُ الرفع تلتصق بالحقول القائمة ولا تستبدلها — عقدُ
     `upload.js` منذ كُتب. والنطاقُ `c<المجموعة>`: وسمٌ للقراءة البشرية
     لا رابط، فلا يضرُّ أن تُنقل البطاقةُ بعده. */
  /* 🆕 b346 · ومجموعةُ البطاقة نفسِها لا مجموعةُ الكتابة: النطاقُ يجمع بطاقاتِ أكثرَ من مجموعة قبل النقل، ومفتاحُ صوتها المولَّد
     يحمل رقمَ مجموعتها (`set_card_voices` و`195` يسألان به) */
  const deck = c?.deck_id ?? cur.id;
  const auUp = attachUpload('au',  'c' + deck, 'audio', { en: EN });   // 🆕 b302 · `en`: الزرُّ ورسائلُه بالإنجليزيّة (upload.js)
  attachUpload('imf', 'c' + deck, 'image', { en: EN });
  attachUpload('im',  'c' + deck, 'image', { en: EN });
  /* 🆕 b366 · الحقولُ الثلاثة مخفيّةٌ ومعاينتُها مكانها (upload.js). وفي البطاقة العربيّة يتولّى «صوتُ الوجه» الاستماعَ والحذف
     (`card_voice.js`) — فمشغّلٌ ثانٍ وزرُّ إزالةٍ ثانٍ تحت الحقل تكرار. والإنجليزيّةُ بلا ذلك القسم، فلها المعاينة. */
  const lgSel = document.getElementById('lg');
  const bare = () => auUp?.classList.toggle('mf-bare', (lgSel.value || 'ar') === 'ar');
  bare(); lgSel.addEventListener('change', bare);

  /* 🆕 b216 · صوتُ الوجه بعد زرّ الرفع: يملأ الحقلَ نفسَه، وما يُسمع قبل الحفظ لا يبلغ الطالب */
  const voice = cardVoice({ fr: document.getElementById('fr'), back: document.getElementById('bk2'), lang: document.getElementById('lg'),
                            key: document.getElementById('au'), deck, card: c });
  document.getElementById('cvSlot').replaceWith(voice.el);

  document.getElementById('sv').onclick = async () => {
    const front = document.getElementById('fr').value.trim();
    const back  = document.getElementById('bk2').value.trim();
    if(!front || !back) return toast(tr('الوجه والمعنى لازمان', 'The front and the meaning are required'), false);
    /* صوتٌ وُلّد لوجهٍ تغيّر بعده لا يُحفظ معه — ويُقال، فلا يُظنّ أنّ البطاقة نطقت */
    const stale = voice.stale();

    /* 🆕 b346 · بطاقةٌ تظهر خارج هذا المقرَّر وتغيّر محتواها ⇒ أثرُها يُعرض قبل حفظها (§٢·٢). والوسمُ وحده لا يسأل: دروسُ غيرك لا تُمسّ (`b345`) */
    const val = id => document.getElementById(id).value.trim();
    const was = v => String(v ?? '').trim();
    const edited = c && (front !== was(c.front) || back !== was(c.back) || val('nt') !== was(c.note) || val('au') !== was(c.audio)
      || val('im') !== was(c.image) || val('imf') !== was(c.front_image) || (val('lg') || 'ar') !== (c.lang || 'ar'));
    if(edited && outLs.length && !(await impactDialog(c))) return;

    /* save_card بالهُويّة لا بمطابقة front — تعديل الصياغة لا يُنشئ
       صفّاً آخر. أمّا save_cards (اللصق الجماعي) فتبقى لغرضها هي. */
    const { data: id, error } = await api.saveCard({
      id: c?.id ?? null, deck, front, back,
      note:  document.getElementById('nt').value.trim() || null,
      audio: stale ? null : document.getElementById('au').value.trim() || null,
      image: document.getElementById('im').value.trim() || null,
      front_image: document.getElementById('imf').value.trim() || null,
      lang:  document.getElementById('lg').value || null });   // 🆕 b271 · والغائبُ: لغةُ المادّة إنشاءً، والمخزونُ تعديلاً (409)
    if(error) return toast(error.message, false);

    /* 🔑 والبُعدان بعد الحفظ لا معه: البطاقةُ الجديدة لا هُويّةَ لها
       قبله. ونداءان لا واحد — فدالّتان في القاعدة لا دالّة.
       ⚠️ وخطؤهما يُقال ولا يُبتلَع: البطاقةُ حُفظت والوسمُ لم يُحفظ،
          وصمتٌ هنا يُفهم «تمّ كلُّه». */
    const ls = [...picked('ls'), ...outLs.map(l => +l.id)];                                        // 🆕 b345 · وما لا يُرى معه
    const st = ctx.strands.length ? [...picked('st'), ...outSt.map(s => +s.id)] : [];
    const r1 = await api.setCardLessons(id, ls);
    const r2 = ctx.strands.length ? await api.setCardStrands(id, st) : {};
    if(r1.error || r2.error)
      return toast(tr('حُفظت البطاقة، وتعذّر الوسم: ', 'The card was saved, but tagging failed: ')
        + (r1.error || r2.error).message, false);

    await backToList(id);
    /* 🆕 b224 · وبطاقةٌ لا تطابق المِصفاةَ بعد حفظها يُقال ذلك فيها — وإلّا ظُنّت ضاعت، والمِصفاةُ هي التي تخفيها */
    const hid = !visible().some(x => String(x.id) === String(id));
    toast(tr('حُفظت', 'Saved') + (stale ? tr('، وسقط صوتها لأن الوجه تغيّر', '; its audio was dropped because the front changed') : '')
      + (hid ? tr('، والمِصفاة تخفيها', '; the filters hide it') : ''));
  };
  toTop();
}


/* ═══════════ ⑥ معاينة بعين الطالب ═══════════
   🆕 b287 · البطاقةُ بطاقةُ الطالب بعينها (`cardStage` · cards_page.js): وجهاها وقلبُها ومقاسُ نصّها ولسانُ مادّتها — وكانت نسخةً ثانيةً من
   الشيفرة تُرسم بالأصناف نفسِها. وما يفترق هنا واحد: **لا يُحفظ شيء** — التقديرُ يمضي إلى التالية، والبطاقاتُ تدور. */
/* 🆕 b356 · و`one` بطاقةٌ واحدةٌ من زرّ 👁 في صفّها: تُعرض وحدها، والتقديرُ يعيدها إلى وجهها لتُقلب ثانيةً. والعودةُ إلى صفّها في موضعه،
   ويحمل «هنا توقّفت» — فالمعاينةُ فحصٌ كالاستماع (`b226`). */
function preview(one = null){
  keepSpot(one?.id ?? null);
  const en = subjLang() === 'en', calm = calmNow();
  const list = one ? [one] : C;
  let i = 0;
  app.innerHTML = runHTML({ en: EN, calm, back: tr('عودة للبطاقات', 'Back to cards'), title: tr('معاينة بعين الطالب', 'Student preview'),
                            left: tr('لا يُحفظ منها شيء', 'Nothing here is saved') });
  /* والبطاقةُ وحدها بلسان المادّة: ما حولها شاشةُ المؤلّف */
  const host = document.getElementById('fcStage');
  if(en){ host.dir = 'ltr'; host.lang = 'en'; }
  document.getElementById('bk').onclick = () => backToList();

  const stage = cardStage(host, { en, calm, onRate: g => {
    i = (i + 1) % list.length;
    stage.show(list[i], list.length, g === 1 ? 'under' : 'away');
  } });
  stage.show(list[i], list.length);
  toTop();
}
