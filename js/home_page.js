/* ══════════════════════════════════════════════════════════
   بيان — home_page.js · رسمُ الرئيسة «المواد» (b289 · 🔁 b290)

   🔁 **b290 · من ستّة ألوانٍ إلى لونٍ واحد.** رأى المالك `b289` حيّةً (١٣ ديسمبر) فقال: «التنوع اللوني يسبب نوع من التشتت، ثانيا الالوان طفولية
      في شاشة لطلاب ثانوي بالغين، عنوان موادي ومهاراتي تاهت وسط البطاقات، الهدف تنسيق الصفحة لتظهر بشكل احترافي». فالخطّةُ منّا والتنفيذُ من Gemini،
      وثلاثةُ أحكامٍ تحكمها:
      ① **لونٌ واحد للمنصّة (الكحليّ)، وسطحٌ واحدٌ قويّ في الصفحة: «متابعة».** وما عداها محايد — والملوَّنُ صورُ الموادّ وحدها، صغيرةً على مربّعٍ واحد.
      ② **والقسمُ لوحةٌ لها رأس، لا عنوانٌ فوق بطاقاتٍ متناثرة:** العنوانُ رأسُ لوحته فلا يضيع، والموادُّ خلايا تفصلها خطوطٌ دقيقة.
      ③ **والخليّةُ كلُّها زرّ، فلا «البدء» على كلّ واحدة:** كانت تتكرّر ستَّ مرّاتٍ في شاشة. ولا تُكتب دعوةٌ إلّا حيث الفعلُ غيرُ فتح المادّة («تحديد المستوى»).
      🔓 فسقط لونُ المادّة (`hueOf`) والموجُ والحافّةُ الطينيّة والهالاتُ وراء الصفحة.

   🔑 **التالي أوّلاً، وزرُّه الزرُّ المعبّأُ الوحيد:** «متابعة» تفتح الدرسَ التالي باسمه، وبجانبها ما ينتظر اليوم (بطاقات · ملاحظات)،
      ثمّ الموادّ. «حالتُك قبل قائمتك» (b66 · b176) باقٍ.
   🔑 **ولا أخضرَ ولا أحمر:** التقدّمُ شريطٌ كحليٌّ وعددٌ بجواره؛ إنجازٌ لا حكمٌ على إجابة (قانونُ الألوان في رأس base.css).
   🔑 **ولا شيءَ يُقال مرّتين:** عددُ البطاقات والملاحظات في القائمة الجانبيّة، فلا يُكتب على البابين إلّا حيث لا قائمة (الهاتف)؛ ولا نسبةَ
      بجوار العدد الذي حُسبت منه.

   ⚠️ **وهذا الملفُّ يرسم ولا يفعل:** لا نداءَ قاعدةٍ ولا فتحَ مادّةٍ هنا — الربطُ والأحكامُ في student.js (`loadList`). والعقدُ بينهما:
      `data-i` المادّة (و`data-past` وجهُها السابق) · `data-path` المسار · والمعرّفاتُ `go-resume` · `go-cards` · `go-fb` · `pastHdr` · `pastBox`.
   ══════════════════════════════════════════════════════════ */
import { esc, escA, AR, N, NW } from './ui.js';

const line = (d, w, c) => `<svg class="${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const GO    = line('<path d="M15 18l-6-6 6-6"/>', 2, 'hm-ic hm-chev');
const DOWN  = line('<path d="M6 9l6 6 6-6"/>', 2, 'hm-ic');
const CLOCK = line('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', 1.85, 'hm-ic s');
const TICK  = line('<path d="M20 6L9 17l-5-5"/>', 2.4, 'hm-ic s');
const DECK  = line('<rect x="4" y="7" width="14" height="14" rx="2.5"/><path d="M8 7V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2"/>', 1.85, 'hm-dic');
const NOTE  = line('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>', 1.85, 'hm-dic');

/* وجهُ المادّة: صورتُها المجسّمة على مربّعٍ واحدٍ محايد، وإلّا أوّلُ حرفٍ من اسمها في المربّع نفسِه (بلا «ال»: أربعُ موادَّ بالألف لا تُعرف به).
   🔓 b290 · وسقط الشكلُ برمزه (`shape` · ui.js): دائرةٌ فارغة لمادّةٍ بلا رمز، وإيموجي ملوّنٌ لغيرها.
   📌 و`alt` فارغ: الصورةُ زخرفة واسمُ المادّة مكتوبٌ بجوارها — ولو حمل الاسمَ لقرأه قارئُ الشاشة مرّتين (b160). */
const letter = n => { const s = String(n || '').trim(); return ([...s.replace(/^ال(?=\S{2})/, '')][0] || '').toUpperCase(); };
const tile = c => `<span class="hm-tile" aria-hidden="true">${c.art ? `<img src="${escA(c.art)}" alt="" width="46" height="46" decoding="async">` : `<b>${esc(letter(c.name))}</b>`}</span>`;
const lessons = n => NW(n, 'درس', 'درسان', 'دروس', 'درساً');
const outOf   = (a, b) => `${AR(a)} من ${AR(b)}<span class="sr-only"> ${lessons(b)}</span>`;

/* شريطُ التقدّم: `--p` من صفرٍ إلى واحد، ويُحرَّك بـ`transform` وحده (`homeMotion` · student.js).
   ⚠️ وله أرضٌ وسقف: درسٌ من أربعةٍ وأربعين يُرى، وسبعةَ عشرَ من ثمانيةَ عشرَ لا يُرى تامّاً */
const bar = p => `<span class="hm-bar" aria-hidden="true"><i style="--p:${p >= 1 ? 1 : Math.max(.08, Math.min(.94, p)).toFixed(3)}"></i></span>`;

/* c: { id, past, name, desc, art, p ما أُنجز (٠–١) أو ٠, done, total, over مكتملة, act فعلٌ غيرُ الفتح («تحديد المستوى» · «اختيار الشعبة») أو '',
        note ما يُكتب بلا تقدّم, level المستوى أو '', elective, empty «قيد الإعداد», shut لا بابَ لها }
   🔑 و`button` لا `div` بدور زرّ: كلُّ ما فيه نصٌّ وصورة، فلوحةُ المفاتيح والإعلانُ منه.
   📌 والوصفُ في `title` لا على الوجه: سطران فيه يُطيلان الخليّة فتفقد الشبكةُ انتظامَها. */
function cell(c){
  const st = [c.empty ? `<span>قيد الإعداد</span>` : c.act ? `<span class="hm-act">${esc(c.act)}</span>` : '',
              c.level ? `<span class="hm-lv"><bdi>${esc(c.level)}</bdi></span>` : '',
              c.empty || c.act ? '' : c.over ? `${bar(1)}<span class="hm-over">${TICK}مكتملة</span>`
                : c.p > 0 ? `${bar(c.p)}<span>${outOf(c.done, c.total)}</span>` : c.note ? `<span>${c.note}</span>` : '',
              c.elective ? '<span class="hm-opt">اختيارية</span>' : ''].filter(Boolean).join('');
  return `<button type="button" class="hm-cell" data-i="${escA(c.id)}"${c.past ? ' data-past="1"' : ''}${c.desc ? ` title="${escA(c.desc)}"` : ''}>
      ${tile(c)}<span class="hm-tx"><span class="hm-nm"><bdi>${esc(c.name)}</bdi></span>${st ? `<span class="hm-st">${st}</span>` : ''}</span>${GO}</button>`;
}
/* ⚠️ **والمغلقةُ ليست خليّة:** لا بابَ لها، فسطرٌ واحدٌ في ذيل لوحتها يسمّيها — كانت ثلاثَ بطاقاتٍ رماديّةٍ بحجم المفتوحة (b289).
   وذاتُ الشُّعب «قيد الإعداد» بابٌ إلى شاشة الاختيار (b197) فتبقى خليّة */
const cells = l => { const open = l.filter(c => !c.shut); return open.length ? `<div class="hm-clip"><div class="hm-grid">${open.map(cell).join('')}</div></div>` : ''; };
const soon  = l => { const shut = l.filter(c => c.shut); return shut.length ? `<p class="hm-foot">${CLOCK}<span>قيد الإعداد: ${shut.map(c => `<bdi>${esc(c.name)}</bdi>`).join('، ')}</span></p>` : ''; };
const panel = (id, t, l, sum) => !l.length ? '' : `<section class="hm-panel" aria-labelledby="${id}"><header class="hm-ph"><h2 id="${id}">${t}</h2>${sum || ''}</header>${cells(l)}${soon(l)}</section>`;

/* r: { done, total } — مجموعُ موادّ الصفّ تحته، وهو «الإنجاز» في الأداء بعينه (`179` · b184). ولا يُكتب قبل أوّل درس: «٠ من ١٦٢» رقمٌ لا يقول شيئاً */
const progress = r => !r?.done ? '' : `<p class="hm-sum">${bar(r.done / r.total)}<span>أُنجز ${outOf(r.done, r.total)}</span></p>`;

/* h: { eye سطرُ السياق أو '', title, go كلمةُ الزرّ, name · art وجهُ المادّة } — البطاقةُ كلُّها زرٌّ واحد (`.hm-go::after` يملؤها) */
const hero = h => `<section class="hm-hero">${tile(h)}
      <div class="hm-htx">${h.eye ? `<p class="hm-eye">${h.eye}</p>` : ''}<h2 class="hm-ht"><bdi>${esc(h.title)}</bdi></h2></div>
      <button type="button" class="hm-go" id="go-resume" aria-label="${escA(`${h.go}: ${h.title}`)}"><span>${h.go}${GO}</span></button>
    </section>`;

/* بابا اليوم. 📌 والعددُ يُكتب دائماً ويُخفى حيث القائمةُ الجانبيّةُ ظاهرة (screens.css): الحكمُ بالعرض لا بالجهاز */
const door = (id, pic, t, n) => `<button type="button" class="hm-door" id="${id}">${pic}<span class="hm-dtx"><span class="hm-dt">${t}</span><span class="hm-dn">${n}</span></span>${GO}</button>`;
const doors = d => [
  d.due   ? door('go-cards', DECK, 'بطاقات اليوم', N(d.due, 'بطاقة واحدة', 'بطاقتان', 'بطاقات', 'بطاقة')) : '',
  d.notes ? door('go-fb', NOTE, 'ملاحظات جديدة', N(d.notes, 'ملاحظة واحدة', 'ملاحظتان', 'ملاحظات', 'ملاحظة')) : ''].filter(Boolean);

/* «مسارك» — والتعليلُ عند `pathChoices` في student.js. 📌 والسطرُ يقول ما سيقع وأنّه يُغيَّر **قبل** النقر: النقرةُ تحفظ بلا تأكيد */
const ask = paths => `<section class="hm-ask"><div class="hm-atx"><h2 class="hm-at">مسارك</h2>
        <p>موادّ مسارك تظهر هنا بعد اختياره، ويمكنك تغييره لاحقاً من ملفّك.</p></div>
      <div class="hm-paths">${paths.map(x => `<button type="button" data-path="${escA(x.id)}"><bdi>${esc(x.name)}</bdi></button>`).join('')}</div>
    </section>`;

const h1 = hi => `<h1 class="hm-hi"><bdi>${esc(hi)}</bdi></h1>`;

/* p: { hi, hero أو null, due, notes, paths, ring, grade · skills · past } — وكلُّ مجموعةٍ خلايا بشكل `cell` أعلاه، والمكتملُ في آخر مجموعته */
export function homeHTML(p){
  const d = doors(p), top = (p.hero ? hero(p.hero) : '') + (d.length ? `<div class="hm-doors">${d.join('')}</div>` : '');
  return `<div class="lp hm"><div class="hm-in">
    ${h1(p.hi)}
    ${top ? `<div class="hm-top${p.hero && d.length ? ' both' : ''}">${top}</div>` : ''}
    ${p.paths.length ? ask(p.paths) : ''}
    ${panel('hmGrade', 'موادّ صفّي', p.grade, progress(p.ring))}
    ${panel('hmSkills', 'مهاراتي', p.skills)}
    ${p.past.length ? `<section class="hm-panel"><h2 class="hm-fh"><button type="button" class="hm-fold" id="pastHdr" aria-expanded="false" aria-controls="pastBox"><span>موادّ صفوف سابقة</span>${DOWN}</button></h2>
      <div id="pastBox" hidden>${cells(p.past)}</div></section>` : ''}
    ${!p.grade.length && !p.skills.length && !p.past.length ? `<section class="hm-panel hm-none"><span class="hm-tile" aria-hidden="true">${CLOCK}</span>
      <h2>لا توجد مواد متاحة بعد</h2><p>موادّ صفّك وتدريبات المهارات قيد الإعداد، وستظهر هنا فور جهوزها.</p></section>` : ''}
  </div></div>`;
}

/* ما يُرى قبل وصول الردّ: الترحيبُ معروفٌ فيُكتب، وما تحته بهيئته ومقاسه — «شبحٌ مخالفٌ للقادم يُحدث قفزة» (ui.js · SKEL) */
export const waitHTML = (hi, n) => `<div class="lp hm"><div class="hm-in">${h1(hi)}<span class="sr-only" role="status">جار التحميل…</span>
    <div class="hm-top"><i class="sk-b hm-sk"></i></div>
    <div class="hm-panel"><div class="hm-ph"><i class="sk-b" style="width:104px;height:20px"></i></div><div class="hm-clip"><div class="hm-grid">${
      '<div class="hm-cell"><i class="sk-b hm-tile"></i><span class="hm-tx"><i class="sk-b" style="width:104px;height:14px"></i><i class="sk-b" style="width:66px;height:11px"></i></span></div>'.repeat(n)}</div></div></div></div></div>`;
/* وتعذّرُ الجلب في الصفحة نفسِها: بلا هذا تنقلب الأرضيّةُ والترحيبُ إلى هيئة المنصّة الأولى لحظةَ الانقطاع */
export const failHTML = (hi, why) => `<div class="lp hm"><div class="hm-in">${h1(hi)}<div class="err" role="alert"><b>تعذّر التحميل</b>${esc(why)}</div></div></div>`;
