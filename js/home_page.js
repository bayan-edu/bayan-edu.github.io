/* ══════════════════════════════════════════════════════════
   بيان — home_page.js · رسمُ الرئيسة «المواد» (🆕 b289)

   قرارُ المالك (١٣ ديسمبر) بعد رؤية النموذج: «نعم، الأزرق والرئيسية». وهي خامسةُ الأخوات في الطين نفسِه (`lesson_page.js` · b281 ·
   `lessons_page.js` · b285 · `cards_page.js` · b287 · `quiz_page.js` · b288): الأرضيّةُ والهالاتُ منها (`.lp`)، وما يخصّ الرئيسة تحت `.hm`.

   🔑 **التالي أوّلاً، وزرُّه الزرُّ المعبّأُ الوحيد:** «متابعة» تفتح الدرسَ التالي باسمه، وبجانبها ما ينتظر اليوم (بطاقات · ملاحظات)،
      ثمّ الموادّ. «حالتُك قبل قائمتك» (b66 · b176) باقٍ.
   🔁 **واللونُ صار هويةَ المادّة، والحالةُ ارتفاعَ الموج فيها.** كان العكس منذ b66 («الشكلُ هوية واللونُ حالة»): بطاقاتٌ بيضاءُ متشابهة
      وخطٌّ دقيقٌ تحت كلٍّ منها بلون حالتها. فرأى المالك أنّ «التقيد بالانماط البصرية قد خنق الابداع» (١٢ ديسمبر)، وأقرّ هذا.
      وما كان اللونُ يقوله تقوله ثلاثةٌ معاً: الموجُ (كم أُنجز) · والعددُ تحته («٥ من ٣٢») · و«البدء» لما لم يُبدأ.
      ⇒ **ولا أخضرَ ولا أحمر:** كان «أوشكت» و«أتممت» بالأخضر وهو لونُ «أصبتَ» — إنجازٌ لا حكمٌ على إجابة (قانونُ الألوان في رأس base.css).
   🔑 **ولا شيءَ يُقال مرّتين:** عددُ البطاقات والملاحظات في القائمة الجانبيّة، فلا يُكتب على البابين إلّا حيث لا قائمة (الهاتف)؛ والمادّةُ
      التي تدعو إليها «متابعة» لا تكتب بطاقتُها «البدء»؛ ولا نسبةَ بجوار العدد الذي حُسبت منه.

   ⚠️ **وهذا الملفُّ يرسم ولا يفعل:** لا نداءَ قاعدةٍ ولا فتحَ مادّةٍ هنا — الربطُ والأحكامُ في student.js (`loadList`). والعقدُ بينهما:
      `data-i` المادّة (و`data-past` وجهُها السابق) · `data-path` المسار · والمعرّفاتُ `go-resume` · `go-cards` · `go-fb` · `pastHdr` · `pastBox`.
   ══════════════════════════════════════════════════════════ */
import { esc, escA, AR, N, NW } from './ui.js';

/* ── ألوانُ الموادّ ── ستّةٌ تتوزّع بما يلائم صورةَ كلّ مادّة، والقيمُ في screens.css (`.hm [data-hue]`).
   🔑 بالصورة لا بالمعرّف: الصورةُ نفسُها مربوطةٌ بالمعرّف (`SUBJ_IMG` · student.js)، وجدولان بالمعرّفات يتفارقان.
   📌 ومادّةٌ بلا صورةٍ تأخذ لونَها من موضعها في القائمة. */
const HUES = ['indigo', 'sky', 'teal', 'violet', 'amber', 'rose'];
const HUE = { science: 'violet', arabic: 'indigo', english: 'sky', math: 'teal', history: 'amber', philosophy: 'rose', reading: 'rose', ielts: 'indigo', study: 'amber',
  physics: 'sky', chemistry: 'violet', biology: 'teal', programming: 'indigo', accounting: 'teal', business: 'amber', economics: 'sky', psychology: 'rose',
  french: 'indigo', statistics: 'violet', geography: 'sky' };
const HUE_CODE = { sk_read_ar: 'violet' };                        // تستعير صورةَ المكتبة الإنجليزيّة، ولونُها يفرّق بينهما
export const hueOf = (x, art, i) => HUE_CODE[x.code] || HUE[/subj_(\w+)\./.exec(art || '')?.[1]] || HUES[((i % 6) + 6) % 6];

const line = (d, w, c) => `<svg class="${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const GO    = line('<path d="M15 18l-6-6 6-6"/>', 2.4, 'hm-ic');
const DOWN  = line('<path d="M6 9l6 6 6-6"/>', 2.3, 'hm-ic');
const CLOCK = line('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', 2.1, 'hm-ic s');
const TICK  = line('<path d="M20 6L9 17l-5-5"/>', 3, 'hm-ic s');
/* ورقةُ الملاحظة: لا نظيرَ لها في أيقونات المصادر — والميكروفونُ هناك تسجيلُ الطالب لا كتابةُ معلّمه */
const NOTE = `<svg class="hm-dart" viewBox="0 0 64 64" aria-hidden="true"><defs>
    <linearGradient id="hmN1" x2="1" y2="1"><stop stop-color="#FF5FA2"/><stop offset=".55" stop-color="#D91B73"/><stop offset="1" stop-color="#9A0E52"/></linearGradient>
    <linearGradient id="hmN2" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".58"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
    <rect x="6" y="8" width="52" height="52" rx="16" fill="#7D0940"/><rect x="6" y="4" width="52" height="52" rx="16" fill="url(#hmN1)"/><rect x="10" y="7" width="44" height="22" rx="11" fill="url(#hmN2)"/>
    <path d="M21 16h16l8 8v20a4.5 4.5 0 01-4.5 4.5H21a4.5 4.5 0 01-4.5-4.5V20.5A4.5 4.5 0 0121 16z" fill="#FFF3F8"/><path d="M37 16v6a2.2 2.2 0 002.2 2H45z" fill="#F6B2D0"/>
    <rect x="22" y="29" width="17" height="3.6" rx="1.8" fill="#C9186B"/><rect x="22" y="36.5" width="12" height="3.6" rx="1.8" fill="#E669A0"/></svg>`;
const SKY = `<div class="lp-sky" aria-hidden="true"><i data-kind="quiz"></i><i data-kind="deck"></i><i data-kind="slides"></i></div>`;

/* وجهُ المادّة: صورتُها المجسّمة، وإلّا شكلُها برمزه (`shape` · ui.js) في الموضع نفسِه.
   📌 و`alt` فارغ: الصورةُ زخرفة واسمُ المادّة مكتوبٌ بجوارها — ولو حمل الاسمَ لقرأه قارئُ الشاشة مرّتين (b160). */
const art = (c, cls) => c.art ? `<img class="${cls}" src="${escA(c.art)}" alt="" width="122" height="122" decoding="async">`
                              : `<span class="${cls} hm-face">${c.shape}<span>${esc(c.icon || '')}</span></span>`;
const lessons = n => NW(n, 'درس', 'درسان', 'دروس', 'درساً');
const outOf   = (a, b) => `${AR(a)} من ${AR(b)}<span class="sr-only"> ${lessons(b)}</span>`;

/* ── الموج ── ارتفاعُه نسبةُ ما أُنجز (`--p`)، ويُحرَّك بـ`transform` وحده.
   ⚠️ وله أرضٌ وسقف: درسٌ من أربعةٍ وأربعين يُرى (١٣٪)، وسبعةَ عشرَ من ثمانيةَ عشرَ تترك حافّةً فوقها (٩٥٪) — و«أُتمّ» ليست هنا.
   📐 **والخطُّ لا يقطع الكلام** (`data-z`): قليلُه تحت الكلام · وأوسطُه بين الاسم والعدد · وكثيرُه فوقهما. والحدّان من قياس البطاقة:
      ١٤٦px على الحاسوب و١٢٦ على الهاتف، والاسمُ سطر. */
const level = p => Math.max(.13, Math.min(.95, p));
const zone  = p => p < .47 ? 'a' : p <= .58 ? 'b' : 'c';
const wave  = p => `<span class="hm-clip" aria-hidden="true"><svg class="hm-fill" style="--p:${level(p).toFixed(3)}" viewBox="0 0 360 150" preserveAspectRatio="none"><path d="M0 9Q95-9 185 0T360 4V170H0z"/></svg></span>`;

/* c: { id, past, name, desc, art, shape, icon, hue, p ما أُنجز (٠–١) أو ٠, done, total,
        act فعلٌ تدعو إليه البطاقة («البدء» · «تحديد المستوى») أو '', note ما يُكتب بلا دعوة, level المستوى أو '', elective, empty «قيد الإعداد», shut لا بابَ لها }
   🔑 و`button` لا `div` بدور زرّ: كلُّ ما فيه نصٌّ وصورة، فلوحةُ المفاتيح والإعلانُ منه — وكان `div` لأنّ وجهَه `div`.
   ⚠️ والمغلقةُ ليست زرّاً فلا تُعلَن زرّاً، ولا تُلتقط بلوحة المفاتيح إلى بابٍ لا يُفتح (b66).
   📌 والوصفُ في `title` لا على الوجه: سطران فيه يُطيلان البطاقة فتفقد الشبكةُ انتظامَها. */
function card(c){
  const tag = c.shut ? 'div' : 'button', p = c.p > 0 ? c.p : 0;
  const st = [c.empty ? `${CLOCK}<span>قيد الإعداد</span>` : c.act ? `<span class="hm-act">${esc(c.act)}</span>` : '',
              c.level ? `<span class="hm-lv${[...c.level].length < 5 ? '' : ' long'}"><bdi>${esc(c.level)}</bdi></span>` : '',
              c.empty || c.act ? '' : p ? `<span>${outOf(c.done, c.total)}</span>` : c.note ? `<span>${c.note}</span>` : '',
              c.elective ? '<span class="hm-opt">اختيارية</span>' : ''].filter(Boolean).join('');
  return `<${tag}${c.shut ? '' : ' type="button"'} class="hm-card${c.shut ? ' soon' : ''}${p > .9 ? ' near' : ''}" data-i="${escA(c.id)}" data-hue="${c.hue}"${c.past ? ' data-past="1"' : ''}${
      p ? ` data-z="${zone(level(p))}"` : ''}${c.desc ? ` title="${escA(c.desc)}"` : ''}>
      ${p ? wave(p) : ''}<span class="hm-art">${art(c, 'hm-pic')}</span>
      <span class="hm-tx"><span class="hm-nm"><bdi>${esc(c.name)}</bdi></span>${st ? `<span class="hm-st">${st}</span>` : ''}</span>
    </${tag}>`;
}

/* المكتملةُ قطعةٌ صغيرةٌ تُفتح — لا تختفي. والعلامةُ بحبر الصفحة لا بالأخضر: إنجازٌ لا حكمٌ على إجابة */
const mini = c => `<button type="button" class="hm-mini" data-i="${escA(c.id)}" data-hue="${c.hue}">${art(c, 'hm-mpic')}<span class="hm-nm"><bdi>${esc(c.name)}</bdi></span><span class="hm-tick">${TICK}</span></button>`;
const minis = (l, bare) => `<div class="hm-done">${bare ? '' : '<h2 class="hm-lbl">أتممتها</h2>'}<div class="hm-minis">${l.map(mini).join('')}</div></div>`;

/* r: { done, total } — مجموعُ بطاقات الصفّ تحته، وهو «الإنجاز» في الأداء بعينه (`179` · b184). ولا يُكتب قبل أوّل درس: «٠ من ١٦٢» رقمٌ لا يقول شيئاً.
   📐 و`pathLength="100"` يجعل `--p` نسبةً مئويّةً مباشرة: وحده يرسم القوسَ ويُحرّكه (`homeMotion` · student.js). */
const progress = r => !r?.done ? '' : `<span class="hm-prog"><svg class="hm-ring" style="--p:${(r.done / r.total * 100).toFixed(1)}" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" pathLength="100"/><circle class="on" cx="12" cy="12" r="9" pathLength="100" transform="rotate(-90 12 12)"/></svg><span>أُنجز ${outOf(r.done, r.total)}</span></span>`;

/* h: { eye سطرُ السياق أو '', title, go كلمةُ الزرّ, …وجهُ المادّة } — البطاقةُ كلُّها زرٌّ واحد (`.hm-go::after` يملؤها) */
const hero = h => `<section class="hm-hero" data-hue="${h.hue}"><span class="hm-clip" aria-hidden="true"><i></i></span>
      ${art(h, 'hm-hpic')}
      <div class="hm-htx">${h.eye ? `<p class="hm-eye">${h.eye}</p>` : ''}<h2 class="hm-ht"><bdi>${esc(h.title)}</bdi></h2></div>
      <button type="button" class="hm-go" id="go-resume" aria-label="${escA(`${h.go}: ${h.title}`)}"><span>${h.go}${GO}</span></button>
    </section>`;

/* بابا اليوم. 📌 والعددُ يُكتب دائماً ويُخفى حيث القائمةُ الجانبيّةُ ظاهرة (screens.css): الحكمُ بالعرض لا بالجهاز */
const door = (id, hue, pic, t, n) => `<button type="button" class="hm-door" id="${id}" data-hue="${hue}">${pic}<span class="hm-dtx"><span class="hm-dt">${t}</span><span class="hm-dn">${n}</span></span>${GO}</button>`;
const doors = d => [
  d.due   ? door('go-cards', 'sky', '<img class="hm-dart" src="/img/kind/deck.webp" alt="" width="44" height="44" decoding="async">', 'بطاقات اليوم', N(d.due, 'بطاقة واحدة', 'بطاقتان', 'بطاقات', 'بطاقة')) : '',
  d.notes ? door('go-fb', 'rose', NOTE, 'ملاحظات جديدة', N(d.notes, 'ملاحظة واحدة', 'ملاحظتان', 'ملاحظات', 'ملاحظة')) : ''].filter(Boolean);

/* «مسارك» — والتعليلُ عند `pathChoices` في student.js. 📌 والسطرُ يقول ما سيقع وأنّه يُغيَّر **قبل** النقر: النقرةُ تحفظ بلا تأكيد */
const ask = paths => `<section class="hm-ask" data-hue="amber"><div class="hm-atx"><h2 class="hm-at">مسارك</h2>
        <p>موادّ مسارك تظهر هنا بعد اختياره، ويمكنك تغييره لاحقاً من ملفّك.</p></div>
      <div class="hm-paths">${paths.map(x => `<button type="button" data-path="${escA(x.id)}"><bdi>${esc(x.name)}</bdi></button>`).join('')}</div>
    </section>`;

const h1 = hi => `<h1 class="hm-hi"><bdi>${esc(hi)}</bdi></h1>`;

/* p: { hi, hero أو null, due, notes, paths, ring, grade · skills الحيّة, done · doneSkills المكتملة منهما, past } — وكلُّ مجموعةٍ بطاقاتٌ بشكل `card` أعلاه */
export function homeHTML(p){
  const d = doors(p), top = (p.hero ? hero(p.hero) : '') + (d.length ? `<div class="hm-doors">${d.join('')}</div>` : '');
  const grid = (l, two) => l.length ? `<div class="hm-grid${two ? ' two' : ''}">${l.map(card).join('')}</div>` : '';
  const all  = !p.grade.length && p.done.length;                   // كلُّ موادّ الصفّ مكتملة ⇒ تحت عنوانها، لا في آخر الصفحة تحت عنوانٍ فارغ
  const rest = all ? p.doneSkills : [...p.done, ...p.doneSkills];
  const tail = (rest.length ? minis(rest) : '') + (p.past.length ? `<div class="hm-past"><button type="button" class="hm-fold" id="pastHdr" aria-expanded="false" aria-controls="pastBox"><span>موادّ صفوف سابقة</span>${DOWN}</button></div>` : '');
  return `<div class="lp hm">${SKY}<div class="hm-in">
    ${h1(p.hi)}
    ${top ? `<div class="hm-top${p.hero && d.length ? ' both' : ''}">${top}</div>` : ''}
    ${p.paths.length ? ask(p.paths) : ''}
    ${p.grade.length || p.done.length ? `<div class="hm-h"><h2>موادّ صفّي</h2>${progress(p.ring)}</div>${all ? minis(p.done, true) : grid(p.grade)}` : ''}
    ${p.skills.length ? `<div class="hm-h"><h2>مهاراتي</h2></div>${grid(p.skills, p.skills.length < 3 || p.skills.length === 4)}` : ''}
    ${tail ? `<div class="hm-tail">${tail}</div>` : ''}
    ${p.past.length ? `<div id="pastBox" hidden>${grid(p.past)}</div>` : ''}
    ${!p.grade.length && !p.skills.length && !p.past.length && !p.done.length && !p.doneSkills.length ? `<section class="hm-none"><img src="/img/kind/book.webp" alt="" width="84" height="84" decoding="async">
      <h2>لا توجد مواد متاحة بعد</h2><p>موادّ صفّك وتدريبات المهارات قيد الإعداد، وستظهر هنا فور جهوزها.</p></section>` : ''}
  </div></div>`;
}

/* ما يُرى قبل وصول الردّ: الترحيبُ معروفٌ فيُكتب، وما تحته بهيئته ومقاسه — «شبحٌ مخالفٌ للقادم يُحدث قفزة» (ui.js · SKEL) */
export const waitHTML = (hi, n) => `<div class="lp hm">${SKY}<div class="hm-in">${h1(hi)}<span class="sr-only" role="status">جار التحميل…</span>
    <div class="hm-top"><i class="sk-b hm-sk hero"></i></div><div class="hm-h"><i class="sk-b" style="width:96px;height:18px"></i></div>
    <div class="hm-grid">${'<i class="sk-b hm-sk"></i>'.repeat(n)}</div></div></div>`;
/* وتعذّرُ الجلب في الصفحة نفسِها: بلا هذا تنقلب الأرضيّةُ والترحيبُ إلى هيئة المنصّة الأولى لحظةَ الانقطاع */
export const failHTML = (hi, why) => `<div class="lp hm">${SKY}<div class="hm-in">${h1(hi)}<div class="err" role="alert"><b>تعذّر التحميل</b>${esc(why)}</div></div></div>`;
