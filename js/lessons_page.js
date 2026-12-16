/* ══════════════════════════════════════════════════════════
   بيان — lessons_page.js · رسمُ قائمة دروس المادّة (🆕 b285)

   قرارُ المالك (١٢ ديسمبر) بعد رؤية النموذج: «التصميم جيد»، ثمّ «نعم، ابدأ بالدروس». وهي شقيقةُ صفحة الدرس (`lesson_page.js` · b281)
   في الطين نفسِه: الأرضيّةُ والهالاتُ وزرُّ الرجوع منها (`.lp`)، وما يخصّ القائمة تحت `.ls` (screens.css).

   🔑 **التالي أوّلاً:** بطاقةٌ واحدةٌ كبيرةٌ تقول من أين يُتابَع، وزرُّها زرُّ الصفحة الوحيد المعبّأ. **ولا يُعاد الدرسُ في وحدته**
      تحتها — فلا شيءَ يُقال مرّتين.
   🔑 **ثمّ الوحداتُ صوانيَ** فيها دروسُها: `unit` كانت تصل من `list_lessons` منذ زمنٍ ولا تُعرض.
   🔑 **ولونُ البطاقة وأيقونتُها من نوع الدرس** (القراءة · النحو · Listening …)، والنوعُ مكتوبٌ فيها: اللونُ يُسرّع ولا يحمل المعنى
      وحده. ومن أين يُعرف النوع؟ `faceOf` أدناه.
   🔑 **والمُنجَزُ مضغوطٌ في صينيّته لا أخضر:** إنجازٌ لا حكمٌ على إجابة (قانونُ الألوان في رأس base.css).
   🔑 **وفي موادّ الإنجليزيّة بالإنجليزيّة يساراً** (`enSubject` · b271 — وكانت القائمةُ آخرَ ما لم يُنقل من المرحلة الثالثة).

   ⚠️ **وهذا الملفُّ يرسم ولا يفعل:** لا نداءَ قاعدةٍ ولا فتحَ درسٍ هنا — الربطُ في student.js (`loadLessons`). والعقدُ بينهما:
      `data-i` الدرس · `data-it` المصدر · `data-deck` البطاقات · `data-open` ما يفتح الدرس · `data-b` الفرع · والمعرّفاتُ `bk` · `mnt` · `strm`.
   ══════════════════════════════════════════════════════════ */
import { esc, escA, AR, G, N, KINDS, KINDS_EN, icon } from './ui.js';
import { BACK, nameOf, words } from './lesson_page.js';

const L_ = {
  en: { back: 'Back to subjects', all: 'All', branch: 'Branch', next: 'Next', start: 'Start lesson', go: 'Continue lesson',
        done: p => p == null ? 'Completed' : `Completed · ${p}%`, prog: (a, b) => `${a} of ${b} completed`,
        who: n => `Your teacher: <bdi>${esc(n)}</bdi>`, swap: 'Change', swapAria: 'Change teacher', join: 'Choose a teacher', turn: 'Change',
        after: t => `Opens after: ${t}`, level: v => `Opens when you reach: ${v}`, shut: 'This lesson isn’t available yet',
        none: 'No lessons in this subject yet', bare: 'No lessons in this branch',
        count: n => n === 1 ? '1 lesson' : `${n} lessons` },
  ar: { back: 'رجوع للمواد', all: 'كلّ الفروع', branch: 'الفرع', next: 'التالي', start: 'بدء الدرس', go: 'متابعة الدرس',
        done: p => p == null ? 'أُنجز' : `أُنجز ${AR(p)}٪`, prog: (a, b) => `أُنجز ${AR(a)} من ${AR(b)}`,
        who: (n, g) => `${G(g, 'معلمك: أ.', 'معلمتك: أ.', 'أ.')} <bdi>${esc(n)}</bdi>`,
        swap: 'انتقال', swapAria: 'الانتقال إلى معلم آخر', join: 'الانضمام إلى معلم', turn: 'تغيير',
        after: t => `يُفتح بعد: ${t}`, level: v => `يُفتح عند الوصول إلى: ${v}`, shut: 'هذا الدرس غير متاح بعد',
        none: 'لا توجد دروس في هذه المادة بعد', bare: 'لا دروس في هذا الفرع',
        count: n => n === 1 ? 'درس واحد' : N(n, 'درس', 'درسان', 'دروس', 'درساً') }
};
const L = en => L_[en ? 'en' : 'ar'];

/* ── النوعُ من العنوان ──────────────────────────────────────
   عناوينُ العربيّة والإنجليزيّة تحمل نوعَها قبل النقطتين («1 - 2 النحو: …» · «Listening: …»)، فيُكتب سطراً فوق الاسم ولا يُعاد فيه.
   ⚠️ **وما قبل النقطتين نوعٌ إن عُرف هنا، وإلّا فهو من الاسم:** «1-1 تغيرات الحالة: كمية الحرارة…» درسُ كيمياء لا نوعَ له (قِيس على
      ٥٤ درساً منشوراً ١٢ ديسمبر).
   📌 والرقمُ في أوّله («1 - 2» · «1-1-أ») يسقط من القائمة: ترتيبُها يقوله (قرارُ المالك: «لماذا الارقام؟!»)، ويبقى في عنوان صفحة الدرس.
   📌 و`slides` للّغة والنحو لا `worksheet`: في تلك علامةُ صحٍّ خضراء تُقرأ «أُنجز» على درسٍ لم يُفتح.
   🎨 و`text-orange` و`text-indigo` أيقونةُ النصّ نفسُها ملوّنةً: رماديّةً كانت تُقرأ درساً مقفلاً بجوار الملوّنات. */
const WORDS = {};
for(const [tone, art, ...names] of [
  ['reading',   'book',      'reading', 'reading comprehension', 'القراءة'],
  ['listening', 'audio',     'listening', 'الاستماع'],
  ['listening', 'recording', 'speaking', 'pronunciation', 'التحدث'],
  ['language',  'slides',    'language', 'grammar', 'vocabulary', 'النحو', 'الصرف', 'القواعد'],
  ['writing',   'text-orange', 'writing', 'compositional analysis', 'الكتابة', 'التعبير', 'الإملاء'],
  ['novel',     'book',      'novel', 'story', 'literature', 'القصة', 'الرواية'],
  ['novel',     'mindmap',   'الأدب'],
  ['texts',     'text-indigo', 'النصوص'],
  ['rhetoric',  'image',     'البلاغة']
]) names.forEach(n => { WORDS[n] = { tone, art }; });
const bare  = s => String(s || '').replace(/[\u064B-\u065F\u0670\u0640]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim().toLowerCase();
const NUM   = /^\s*[\d٠-٩]+\s*[-–]\s*[\d٠-٩]+(?:\s*[-–]\s*[ء-ي]ـ?(?=\s))?\s+/;

/* 🆕 b289 · والعنوانُ بلا رقمه وحدَه — لبطاقة «متابعة» في الرئيسة (student.js): النوعُ يبقى فيه، فلا سطرَ فوقه يقوله */
export const plainTitle = title => String(title || '').trim().replace(NUM, '') || String(title || '');

/* ⇒ { word النوعُ كما كُتب أو '' · name الاسمُ بلا رقمٍ ولا نوع } */
function splitTitle(title){
  const t = String(title || '').trim(), s = t.replace(NUM, '') || t, k = s.indexOf(':');
  return k > 0 && WORDS[bare(s.slice(0, k))] && s.slice(k + 1).trim()
    ? { word: s.slice(0, k).trim(), name: s.slice(k + 1).trim() } : { word: '', name: s };
}

/* 🆕 b307 · ونوعُ الدرس وحدَه لمربّع رقمه في صفحة المقرَّر بالمحرّر (editor.js · `.cp-num`) — ①② من `faceOf` أدناه لا ③:
   لونُ الفرع أو الوحدة الدوّارُ يزيّن قائمةَ الطالب، وفي المحرّر يُقرأ تصنيفاً لا وجودَ له. فالمجهولُ '' ويبقى مربّعُه محايداً. */
export const toneOf = (title, unit) => (WORDS[bare(splitTitle(title).word)] || WORDS[bare(unit)])?.tone || '';

/* ⇒ وجهُ الدرس: لونُه وأيقونتُه وكلمتُه واسمُه. والأصدقُ أوّلاً:
     ① نوعٌ في عنوانه · ② واسمُ وحدته إن كان نوعاً (STEP: وحدةُ «Grammar») — وكلمتُه لا تُكتب، فعنوانُ الوحدة فوقه يقولها ·
     ③ وما لا نوعَ له (الرياضيات · التاريخ · العلوم) بصورة مادّته، ولونُه لفرعه إن كانت المادّةُ فروعاً — ويُكتب اسمُه — وإلّا فلوحدته.
   ctx: { art صورةُ المادّة أو '' , strands الفروع, units الوحدات } */
const TONES = ['language', 'novel', 'reading', 'rhetoric', 'listening', 'texts'];
const pic   = src => `<img src="${escA(src)}" alt="" width="60" height="60" decoding="async">`;
function faceOf(l, ctx){
  const { word, name } = splitTitle(l.title), k = WORDS[bare(word)] || WORDS[bare(l.unit)];
  if(k) return { word, name, tone: k.tone, art: pic(`/img/kind/${k.art}.webp`) };
  const many = ctx.strands.length > 1 && l.strand, at = many ? ctx.strands.findIndex(s => s.id === l.strand.id) : ctx.units.indexOf(l.unit || '');
  const own  = (l.items || []).find(i => i.kind !== 'quiz')?.kind || 'quiz';
  return { word: many ? l.strand.name : '', name, tone: TONES[Math.max(at, 0) % TONES.length], art: pic(ctx.art || `/img/kind/${own}.webp`) };
}

/* ── اختصاراتُ المصادر ──────────────────────────────────────
   خطّيّةٌ هادئةٌ بحبرٍ واحد: المجسَّمةُ في البطاقة واحدةٌ هي نوعُ الدرس، وستٌّ منها تتزاحم. والاسمُ عند التمرير والتركيز، ويسمعه قارئُ
   الشاشة (b146 · b149: كلُّ أيقونةٍ زرٌّ يفتح مصدرَه). والترتيبُ ترتيبُ صفحة الدرس: ما يُدرس، فالبطاقات، فالاختبار.
   📌 والنصُّ بورقةٍ (`pdf`) لا بحرف «T» الذي في `ICO.text`: ذاك رمزُ أداة الكتابة عند المؤلّف، والطالبُ يبحث عمّا يُقرأ. */
function resources(l, en){
  const btn = (attr, kind, tip, say) => `<button type="button" class="ls-rb" ${attr} data-kind="${escA(kind)}" data-tip="${escA(tip)}"
    aria-label="${escA(say)}">${icon(kind === 'text' ? 'pdf' : kind === 'deck' ? 'cards' : kind)}</button>`;
  const one = i => { const n = nameOf(i, l.title, en), k = (en ? KINDS_EN[i.kind] : KINDS[i.kind]) || '';
    return btn(`data-it="${escA(i.id)}"`, i.kind, n, k && k !== n && i.kind !== 'quiz' ? `${k}${en ? ': ' : '، '}${n}` : n); };
  const its = l.items || [], T = words(en), n = Number(l.cards || 0);
  return [...its.filter(i => i.kind !== 'quiz').map(one), n ? btn('data-deck="1"', 'deck', T.deck, `${T.deck}${en ? ': ' : '، '}${T.cards(n)}`) : '',
    ...its.filter(i => i.kind === 'quiz').map(one)].join('');
}

/* سببُ القفل يصل من القاعدة جملةً عربيّة تحمل عنوانَ ما يسبقه كاملاً برقمه ونوعه («يسبقه: 1 - 5 الأدب: …») — فيُقرأ منها الاسمُ وحده */
export function lockText(l, en){
  const T = L(en), r = String(l.reason || '').trim(), a = /^يسبقه:\s*(.+)$/s.exec(r), v = /^يفتح عند وصولك إلى:\s*(.+)$/s.exec(r);
  return a ? T.after(splitTitle(a[1]).name) : v ? T.level(v[1]) : r && !r.endsWith(':') && !en ? r : T.shut;
}
const LOCK = `<svg class="ls-lk" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"
  stroke-linejoin="round" aria-hidden="true"><rect x="5" y="10.5" width="14" height="9.5" rx="2.6"/><path d="M8.2 10.5V8a3.8 3.8 0 017.6 0v2.5"/></svg>`;

/* 🔑 البطاقةُ كلُّها زرٌّ واحدٌ يفتح الدرس (`.ls-open::after` يملؤها)، واختصاراتُ المصادر فوقه — فلا زرَّ داخل زرّ */
function card(l, f, T, en){
  const res = l.locked ? '' : resources(l, en);
  return `<li class="ls-card${l.locked ? ' locked' : l.done ? ' done' : ''}" data-i="${escA(l.id)}" data-tone="${f.tone}">
      <button type="button" class="ls-open" data-open${l.locked ? ' aria-disabled="true"' : ''}>
        <span class="ls-art">${f.art}</span>
        <span class="ls-txt">${f.word || l.done ? `<span class="ls-top">${f.word ? `<span class="ls-kind"><bdi>${esc(f.word)}</bdi></span>` : ''}${
          l.done ? `<span class="ls-ok">${T.done(l.best)}</span>` : ''}</span>` : ''}
          <span class="ls-name"><bdi>${esc(f.name)}</bdi></span>
          ${l.locked ? `<span class="ls-why">${LOCK}<span><bdi>${esc(lockText(l, en))}</bdi></span></span>` : ''}</span>
      </button>${res ? `<span class="ls-res">${res}</span>` : ''}
    </li>`;
}

/* «متابعة الدرس» لما بُدئ منه شيء: مصدرٌ أُتمّ، أو اختبارٌ لم يبلغ المطلوب */
function hero(l, f, T, en){
  const begun = l.best != null || (l.items || []).some(i => i.status === 'completed');
  return `<section class="ls-next" data-i="${escA(l.id)}" data-tone="${f.tone}" aria-label="${T.next}" aria-current="step">
      <span class="ls-art">${f.art}</span>
      <div class="ls-txt"><p class="ls-top"><span class="ls-pill">${T.next}</span>${f.word ? `<span class="ls-kind"><bdi>${esc(f.word)}</bdi></span>` : ''}${
        l.unit ? `<span class="ls-unit"><bdi>${esc(l.unit)}</bdi></span>` : ''}</p>
        <h2 class="ls-name"><bdi>${esc(f.name)}</bdi></h2></div>
      <div class="ls-act"><span class="ls-res">${resources(l, en)}</span>
        <button type="button" class="ls-start" data-open aria-label="${escA(`${begun ? T.go : T.start}: ${f.name}`)}"><span>${begun ? T.go : T.start}</span></button></div>
    </section>`;
}

/* 🆕 b315 · طيُّ الوحدة (طلبُ المالك ١٦ ديسمبر بصورة النموذج): العنوانُ زرٌّ يطوي صينيّتَه، والسهمُ أزرقُ لأنّه تفاعلٌ حقّاً.
   🔑 **والمطويُّ يقول عددَ دروسه** في العنوان نفسِه — فلا تختفي الوحدةُ بلا أثر.
   📌 والمفتاحُ المستوى والوحدة معاً: وحدتان باسمٍ واحد في مستويين لا تُطويان معاً. والحفظُ في student.js لا هنا. */
export const foldKey = (g, u) => `${g}\u0001${u}`;
const CHEV = `<svg class="ls-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"
  stroke-linejoin="round" aria-hidden="true"><path d="M6.5 9.5 12 15l5.5-5.5"/></svg>`;

/* ls الدروسُ المعروضة (بعد التصفية) · next التالي فيها أو null · o: { en, past, total دروسُ المادّة كلُّها, art, strands, folded مفاتيحُ المطويّ }
   🔑 والمستوى عنوانٌ حين تتعدّد المستوياتُ أو في الصفوف السابقة (b173: هناك وحده ما يسمّي الصفّ) — والوحدةُ داخله صينيّة */
export function listHTML(ls, next, o){
  const T = L(o.en), ctx = { art: o.art || '', strands: o.strands || [], units: [...new Set(ls.map(l => l.unit || ''))] };
  if(!ls.length) return `<div class="status">${o.total ? T.bare : T.none}</div>`;
  const levels = new Map();
  ls.forEach(l => { const g = l.level || ''; if(!levels.has(g)) levels.set(g, new Map());
    const u = levels.get(g), k = l.unit || ''; if(!u.has(k)) u.set(k, []); if(l !== next) u.get(k).push(l); });
  const many = o.past || levels.size > 1, H = many ? 'h3' : 'h2';
  const fold = o.folded || new Set(); let n = 0;
  return (next ? hero(next, faceOf(next, ctx), T, o.en) : '') + [...levels].map(([g, units]) => {
    const trays = [...units].filter(([, v]) => v.length).map(([u, v]) => {
      const id = `lsg-${++n}`, shut = !!u && fold.has(foldKey(g, u));
      return `<section class="ls-tray${shut ? ' fold' : ''}">
        ${u ? `<${H} class="ls-ut"><button type="button" class="ls-fold" data-fold="${escA(foldKey(g, u))}" aria-expanded="${!shut}" aria-controls="${id}">${
          CHEV}<bdi>${esc(u)}</bdi><span class="ls-cnt">${T.count(v.length)}</span></button></${H}>` : ''}
        <ul class="ls-grid${v.length === 1 ? ' one' : ''}" id="${id}"${shut ? ' hidden' : ''}>${v.map(l => card(l, faceOf(l, ctx), T, o.en)).join('')}</ul>
      </section>`; }).join('');
    return trays && (many && g ? `<h2 class="ls-lv"><bdi>${esc(g)}</bdi></h2>` : '') + trays;
  }).join('');
}

/* p: { en, subject, place المستوى أو «صفوف سابقة», done, total (بلا عدّادٍ ما لم يُنجَز شيء: «٠ من ١٧» رقمٌ لا يقول شيئاً), mentor, mentorG, stream: { label, name } أو null, strands } */
export function pageHTML(p){
  const T = L(p.en), st = p.strands || [];
  const sw = (id, text, say) => `<button type="button" class="ls-sw" id="${id}"${say ? ` aria-label="${escA(say)}"` : ''}>${text}</button>`;
  return `<div class="lp ls">
    <div class="lp-sky" aria-hidden="true"><i data-kind="quiz"></i><i data-kind="deck"></i><i data-kind="image"></i></div>
    <div class="ls-in">
      <header class="ls-head">
        <button type="button" class="lp-back" id="bk" aria-label="${T.back}">${BACK}<span>${T.back}</span></button>
        <h1 class="ls-subj"><bdi>${esc(p.subject)}</bdi></h1>
        ${p.place ? `<span class="lp-subj"><bdi>${esc(p.place)}</bdi></span>` : ''}
        <div class="ls-side">
          ${p.done && p.total ? `<span class="ls-prog"><i aria-hidden="true"><b style="inline-size:${Math.round(p.done / p.total * 100)}%"></b></i>${T.prog(p.done, p.total)}</span>` : ''}
          ${p.stream ? `<span class="ls-who"><span>${esc(p.stream.label)}: <bdi>${esc(p.stream.name)}</bdi></span>${sw('strm', T.turn, `${T.turn}: ${p.stream.label}`)}</span>` : ''}
          <span class="ls-who">${p.mentor ? `<span>${T.who(p.mentor, p.mentorG)}</span>${sw('mnt', T.swap, T.swapAria)}` : sw('mnt', T.join)}</span>
        </div>
      </header>
      ${st.length > 1 ? `<div class="ls-br" role="group" aria-label="${T.branch}"><button type="button" data-b="" aria-pressed="true">${T.all}</button>${
        st.map(s => `<button type="button" data-b="${escA(s.id)}" aria-pressed="false"><bdi>${esc(s.name)}</bdi></button>`).join('')}</div>` : ''}
      <div id="lsnlist"></div>
    </div>
  </div>`;
}
