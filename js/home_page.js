/* ══════════════════════════════════════════════════════════
   بيان — home_page.js · رسمُ الرئيسة «المواد» (b289 · 🔁 b291)

   🔁 **b291 · بطاقاتٌ بيضاءُ والصورةُ كبيرةٌ بجانب الاسم.** قال المالك عن `b290` (١٣ ديسمبر): «تنتقل بين النقيض للنقيض لدرجة ان التحديث أعتقد أنه
      تراجع عن النقطة التي بدأنا منها … يمكنك الاسترشاد بكيف تنتظم المواد في المنصات العالمية». فقيست صفحاتُ الموادّ في BBC Bitesize وGoogle Classroom
      وDuolingo وBrilliant، ورُسم له اتّجاهان داخل المنصّة، فاختار الأوّل. وثلاثةُ أحكامٍ تجمع تلك الصفحات وتحكم هذه:
      ① **بطاقاتٌ منفصلةٌ متساوية على أرضٍ هادئة** — لا جدولٌ تفصله خطوط (b290)، ولا بطاقةٌ ملوّنةٌ كلُّها (b289).
      ② **والصورةُ مصدرُ اللون والحياة:** كبيرةٌ على أرضٍ واحدةٍ باهتة في كلّ البطاقات. صغّرها `b290` إلى ٤٦ فذهب من الصفحة ما يميّز مادّةً من مادّة.
      ③ **وعنوانُ القسم وحدَه فوق بطاقاته**، أكبرُ من أسمائها بوضوح، وأقربُ إليها ممّا قبله.
      📌 وقبلها: ستّةُ ألوانٍ وموجٌ وحافّةٌ طينيّة (`b289`) ردّها بأنّها تشتّت وطفوليّةٌ على ثانويّين وتضيع العناوين فيها — **فلا يُردّ على ملاحظةٍ بعكس
         التصميم كلِّه، بل بما سمّته.**

   🔑 **التالي أوّلاً، وزرُّه الزرُّ المعبّأُ الوحيد:** «متابعة» تفتح الدرسَ التالي باسمه، وبجانبها ما ينتظر اليوم (بطاقات · ملاحظات)،
      ثمّ الموادّ. «حالتُك قبل قائمتك» (b66 · b176) باقٍ.
   🔑 **ولا أخضرَ ولا أحمر:** التقدّمُ شريطٌ أزرقُ وعددٌ بجواره؛ إنجازٌ لا حكمٌ على إجابة (قانونُ الألوان في رأس base.css).
   🔑 **ولا شيءَ يُقال مرّتين:** عددُ البطاقات والملاحظات في القائمة الجانبيّة، فلا يُكتب على البابين إلّا حيث لا قائمة (الهاتف)؛ ولا نسبةَ
      بجوار العدد الذي حُسبت منه.

   ⚠️ **وهذا الملفُّ يرسم ولا يفعل:** لا نداءَ قاعدةٍ ولا فتحَ مادّةٍ هنا — الربطُ والأحكامُ في student.js (`loadList`). والعقدُ بينهما:
      `data-i` المادّة (و`data-past` وجهُها السابق) · `data-path` المسار · والمعرّفاتُ `go-resume` · `go-cards` · `go-fb` · `pastHdr` · `pastBox`.
   ══════════════════════════════════════════════════════════ */
import { esc, escA, AR, N, NW, plainErr } from './ui.js';

const line = (d, w, c) => `<svg class="${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const GO    = line('<path d="M15 18l-6-6 6-6"/>', 2, 'hm-ic hm-chev');
const DOWN  = line('<path d="M6 9l6 6 6-6"/>', 2, 'hm-ic');
const CLOCK = line('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', 1.85, 'hm-ic s');
const TICK  = line('<path d="M20 6L9 17l-5-5"/>', 2.4, 'hm-ic s');
const DECK  = line('<rect x="4" y="7" width="14" height="14" rx="2.5"/><path d="M8 7V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2"/>', 1.85, 'hm-dic');
const NOTE  = line('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>', 1.85, 'hm-dic');

/* وجهُ المادّة: صورتُها المجسّمة على أرضٍ واحدةٍ لكلّ الموادّ، وإلّا أوّلُ حرفٍ من اسمها في موضعها (بلا «ال»: أربعُ موادَّ بالألف لا تُعرف به).
   🔓 b290 · وسقط الشكلُ برمزه (`shape` · ui.js): دائرةٌ فارغة لمادّةٍ بلا رمز، وإيموجي ملوّنٌ لغيرها.
   📌 و`alt` فارغ: الصورةُ زخرفة واسمُ المادّة مكتوبٌ بجوارها — ولو حمل الاسمَ لقرأه قارئُ الشاشة مرّتين (b160). */
const letter = n => { const s = String(n || '').trim(); return ([...s.replace(/^ال(?=\S{2})/, '')][0] || '').toUpperCase(); };
const tile = c => `<span class="hm-tile" aria-hidden="true">${c.art ? `<img src="${escA(c.art)}" alt="" width="84" height="84" decoding="async">` : `<b>${esc(letter(c.name))}</b>`}</span>`;
const lessons = n => NW(n, 'درس', 'درسان', 'دروس', 'درساً');
const outOf   = (a, b) => `${AR(a)} من ${AR(b)}<span class="sr-only"> ${lessons(b)}</span>`;

/* شريطُ التقدّم: `--p` من صفرٍ إلى واحد، ويُحرَّك بـ`transform` وحده (`homeMotion` · student.js).
   ⚠️ وله أرضٌ وسقف: درسٌ من أربعةٍ وأربعين يُرى، وسبعةَ عشرَ من ثمانيةَ عشرَ لا يُرى تامّاً */
const bar = p => `<span class="hm-bar" aria-hidden="true"><i style="--p:${p >= 1 ? 1 : Math.max(.08, Math.min(.94, p)).toFixed(3)}"></i></span>`;

/* c: { id, past, name, desc, art, p ما أُنجز (٠–١) أو ٠, done, total, over مكتملة, act فعلٌ غيرُ الفتح («تحديد المستوى» · «اختيار الشعبة») أو '',
        note ما يُكتب بلا تقدّم, level المستوى أو '', elective, empty «قيد الإعداد», shut لا بابَ لها }
   🔑 **والبطاقةُ كلُّها زرّ، فلا «البدء» على كلّ واحدة** (b290): كانت تتكرّر ستَّ مرّاتٍ في شاشة. ولا تُكتب دعوةٌ إلّا حيث الفعلُ غيرُ فتح المادّة («تحديد المستوى»).
   🔑 و`button` لا `div` بدور زرّ: كلُّ ما فيه نصٌّ وصورة، فلوحةُ المفاتيح والإعلانُ منه.
   📌 والوصفُ في `title` لا على الوجه: سطران فيه يُطيلان البطاقة فتفقد الشبكةُ انتظامَها. */
function cell(c){
  const st = [c.empty ? `<span>قيد الإعداد</span>` : c.act ? `<span class="hm-act">${esc(c.act)}</span>` : '',
              c.level ? `<span class="hm-lv"><bdi>${esc(c.level)}</bdi></span>` : '',
              c.empty || c.act ? '' : c.over ? `${bar(1)}<span class="hm-over">${TICK}مكتملة</span>`
                : c.p > 0 ? `${bar(c.p)}<span>${outOf(c.done, c.total)}</span>` : c.note ? `<span>${c.note}</span>` : '',
              c.elective ? '<span class="hm-opt">اختيارية</span>' : ''].filter(Boolean).join('');
  return `<button type="button" class="hm-cell" data-i="${escA(c.id)}"${c.past ? ' data-past="1"' : ''}${c.desc ? ` title="${escA(c.desc)}"` : ''}>
      ${tile(c)}<span class="hm-tx"><span class="hm-nm"><bdi>${esc(c.name)}</bdi></span>${st ? `<span class="hm-st">${st}</span>` : ''}</span></button>`;
}
/* ⚠️ **والمغلقةُ ليست بطاقة:** لا بابَ لها، فسطرٌ واحدٌ تحت قسمها يسمّيها — كانت ثلاثَ بطاقاتٍ رماديّةٍ بحجم المفتوحة (b289).
   وذاتُ الشُّعب «قيد الإعداد» بابٌ إلى شاشة الاختيار (b197) فتبقى بطاقة */
const cells = l => { const open = l.filter(c => !c.shut); return open.length ? `<div class="hm-grid">${open.map(cell).join('')}</div>` : ''; };
const soon  = l => { const shut = l.filter(c => c.shut); return shut.length ? `<p class="hm-foot">${CLOCK}<span>قيد الإعداد: ${shut.map(c => `<bdi>${esc(c.name)}</bdi>`).join('، ')}</span></p>` : ''; };
function group(id, t, l, sum){
  if(!l.length) return '';
  // يبقى «قيد الإعداد» تحت عنوانه، حتى لو كان الاختبار الوحيد في القائمة.
  const row = id === 'hmExams' && l.length === 1 && !l[0].shut;
  return `<section class="hm-sec${row ? ' hm-exam-row' : ''}" aria-labelledby="${id}"><header class="hm-ph"><h2 id="${id}">${t}</h2>${sum || ''}</header>${cells(l)}${soon(l)}</section>`;
}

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

/* p: { hi, hero أو null, due, notes, paths, ring, exams · grade · skills · past } — وكلُّ مجموعةٍ بطاقاتٌ بشكل `cell` أعلاه، والمكتملُ في آخر مجموعته.
   🆕 b335 · و«اختباراتي» أوّلُ المجموعات (ق٨): ما جاء المتعلّمُ لأجله يُرى قبل غيره — وياؤها ياءُ جارتيها («موادّ صفّي» · «مهاراتي») */
export function homeHTML(p){
  const d = doors(p), top = (p.hero ? hero(p.hero) : '') + (d.length ? `<div class="hm-doors">${d.join('')}</div>` : '');
  return `<div class="lp hm"><div class="hm-in">
    ${h1(p.hi)}
    ${top ? `<div class="hm-top${p.hero && d.length ? ' both' : ''}">${top}</div>` : ''}
    ${p.paths.length ? ask(p.paths) : ''}
    ${group('hmExams', 'اختباراتي', p.exams || [])}
    ${group('hmGrade', 'موادّ صفّي', p.grade, progress(p.ring))}
    ${group('hmSkills', 'مهاراتي', p.skills)}
    ${p.past.length ? `<section class="hm-sec"><h2 class="hm-fh"><button type="button" class="hm-fold" id="pastHdr" aria-expanded="false" aria-controls="pastBox"><span>موادّ صفوف سابقة</span>${DOWN}</button></h2>
      <div id="pastBox" hidden>${cells(p.past)}</div></section>` : ''}
    ${!(p.exams || []).length && !p.grade.length && !p.skills.length && !p.past.length ? `<section class="hm-sec hm-none"><span class="hm-tile" aria-hidden="true">${CLOCK}</span>
      <h2>لا توجد مواد متاحة بعد</h2><p>موادّ صفّك وتدريبات المهارات قيد الإعداد، وستظهر هنا فور جهوزها.</p></section>` : ''}
  </div></div>`;
}

/* ما يُرى قبل وصول الردّ: الترحيبُ معروفٌ فيُكتب، وما تحته بهيئته ومقاسه — «شبحٌ مخالفٌ للقادم يُحدث قفزة» (ui.js · SKEL) */
/* 🔁 b319 · وأعلى الشبح تخمينٌ لما سيعلو الصفحة لا كتلةٌ واحدةٌ بمقاس «متابعة» — ملاحظةُ مراجع التصميم: «الشبح يُحمَّل ثمّ
   يقفز المحتوى». قِيست القفزة: كتلةُ ١١٤px والقادمُ بابا اليوم وحدهما (٥٢px)، فيصعد ما تحتها ٦٢px لحظةَ وصول الردّ.
   ⇒ `top`: { hero أتظهر «متابعة»، doors كم باباً (٠–٢) } — يخمّنها النداءُ ممّا في اليد (student.js · `loadList`)،
      والرسمُ بهيئة `homeHTML` نفسِها: ‎.hm-top‎ و‎.both‎ و‎.hm-doors‎ — فالأعمدةُ والفجواتُ واحدة.
   📌 وصفُّ العنوان بارتفاع عنوانه (٢٨px) لا بارتفاع الكتلة الرماديّة فيه (٢٤): أربعُ بكسلاتٍ كانت تقفز معها. */
const skTop = t => {
  const d = t.doors ? `<div class="hm-doors">${'<i class="sk-b hm-sk-d"></i>'.repeat(t.doors)}</div>` : '';
  return t.hero || d ? `<div class="hm-top${t.hero && d ? ' both' : ''}">${t.hero ? '<i class="sk-b hm-sk"></i>' : ''}${d}</div>` : '';
};
export const waitHTML = (hi, n, top = { hero: true, doors: 0 }) => `<div class="lp hm"><div class="hm-in">${h1(hi)}<span class="sr-only" role="status">جار التحميل…</span>
    ${skTop(top)}
    <div class="hm-sec"><div class="hm-ph" style="min-height:28px"><i class="sk-b" style="width:118px;height:24px"></i></div><div class="hm-grid">${
      '<div class="hm-cell"><i class="sk-b hm-tile"></i><span class="hm-tx"><i class="sk-b" style="width:104px;height:14px"></i><i class="sk-b" style="width:66px;height:11px"></i></span></div>'.repeat(n)}</div></div></div></div>`;
/* وتعذّرُ الجلب في الصفحة نفسِها: بلا هذا تنقلب الأرضيّةُ والترحيبُ إلى هيئة المنصّة الأولى لحظةَ الانقطاع */
export const failHTML = (hi, why) => `<div class="lp hm"><div class="hm-in">${h1(hi)}<div class="err" role="alert"><b>تعذّر التحميل</b>${esc(plainErr(why))}</div></div></div>`;
