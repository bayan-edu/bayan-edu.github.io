/* ══════════════════════════════════════════════════════════
   بيان — tools/arabic_library_audit.mjs · فحصُ كتب «مكتبة بيان» العربيّة: التدرّجُ، وقاعدةُ التشكيل، والآيات
   (أداةٌ لا تُنشر · تقرأ ولا تكتب في القاعدة)

   لماذا (٥ ديسمبر ٢٠٢٦): أُدرج في المكتبة العربيّة (`sk_read_ar`) ٢٨٠ كتاباً يوم ٢ ديسمبر، نحوُ مئةٍ منها قصصُ أنبياءَ وقصصٌ
   قرآنيّة. والمكتبةُ الإنجليزيّة فُحصت بمسطرةٍ جاهزة (إطارُ R وقائمةُ CEFR-J · `card-level-check.csv`) — وللعربيّة لا إطارَ بعد
   (`spec-arabic-library.md` ع-٣). وهذه **الطبقةُ الأولى** من مراجعةٍ بثلاث طبقات (ع١٣): الآليُّ الحاسم الذي لا يجتهد. والثانيةُ
   (مراجعةٌ علميّةٌ جملةً جملة) والثالثةُ (توقيعُ المراجع الشرعيّ) لا تُغني عنهما هذه الأداة — **تختصر عليهما الطريق.**

   وتُحاكَم بقرارات المالك (٥ ديسمبر · `spec-arabic-library.md` §٢):
   · ع٩  النصُّ القرآنيُّ بالرسم العثمانيّ كما في مصحف المدينة، بحرفه وضبطه — والتشكيلُ التعليميُّ يقف عند القوس.
   · ع١٠ التشكيلُ تامٌّ في AR1–AR6 بقاعدةٍ مكتوبة (§٢-ب هناك)، ثمّ حدٌّ أدنى من AR7.
   · ع١٢ كلُّ معلومةٍ تفسيريّةٍ بمصدرها ظاهراً، وما لا يثبت قطعاً يُستبعد — وذاك حكمُ قارئٍ لا آلة (الطبقةُ الثانية).

   التشغيل:
      node tools/arabic_library_audit.mjs [--books=.tts-compare/audit/arabic-books.json]

   المدخلان (في `.tts-compare/` — يتجاهله `.gitignore`: نصوصُ الكتب لا تُرفع إلى مستودعٍ عامّ):
   ① نصوصُ الكتب — مصفوفةُ JSON: [{ id, level, rank, tier, title, published, body }] (body فارغٌ للكتاب بلا نصّ).
      تُصدَّر بهذا الاستعلام (قراءةٌ وحدها) — في محرّر Supabase يُنسخ الناتجُ خانةً واحدة إلى الملفّ:
        select coalesce(json_agg(b order by b.rank, b.tier, b.id), '[]') from (
          select l.id, lv.name as level, lv.rank, c.tier, l.title, l.published,
                 (select string_agg(i.body, E'\n\n' order by i.position) from items i
                   where i.lesson_id = l.id and i.kind = 'text') as body
            from lessons l join subjects s on s.id = l.subject_id
            join courses c on c.id = l.course_id join levels lv on lv.id = c.level_id
           where s.code = 'sk_read_ar') b;
   ② نصُّ المصحف — **نسخةُ المنصّة في R2 بعينها** (`core.js` · `QURAN.text`) التي تتلو منها دالّةُ الصوت، لا تنزيلٌ جديد من Tanzil:
      يُنزَّل مرّةً إلى `.tts-compare/quran/r2/quran-uthmani.txt`، وتُطبع بصمتُه (md5) مع كلّ تشغيل.
      ⚠️ **وهذه النسخةُ بلا علامات الوقف** (قِيس: يوسف ٢٣ «مَعَاذَ ٱللَّهِ إِنَّهُۥ» بلا «ۖ»)، ومصحفُ المدينة يثبتها. فالمقارنةُ هنا
         تتجاوز علاماتِ الوقف في الطرفين — **والنصُّ البديلُ الذي يُكتب في الكتب يحتاج نسخةً بها** (قرارٌ مفتوح · STATE §٠·د).
      ✅ **ونصُّ مجمع الملك فهد جُلب وقِيس (٥ ديسمبر):** `.tts-compare/quran/kfgqpc/` ومصدرُه وبصماتُه في `SOURCE.md` هناك —
         **حروفُه حروفُ نسخة المنصّة كلمةً كلمة في الآيات الـ٦٢٣٦ كلِّها**، وفيه ٤٢٨٠ علامةَ وقف. **لكنّه مرمَّزٌ لخطّ المجمع:** التنوينُ
         المفتوح بـU+0657/U+065E/U+0656، فبخطّ Amiri تظهر علامةٌ خاطئة («هُدٗى») — فلا يُكتب في الكتب إلا ومعه خطُّه (قرارُ المالك).

   المخرجان (في جذر المستودع، خارج `PUBLISH` فلا يُنشران — كـ`card-level-check.csv`):
   · `arabic-library-audit.csv`  — صفٌّ لكلّ كتاب: مقاييسُ التدرّج وموضعُها من جيرانها، وقاعدةُ التشكيل بنداً بنداً، وعددُ الآيات وما خالف منها.
   · `arabic-library-verses.csv` — صفٌّ لكلّ آية: ما بين ﴿ ﴾ بحكم مطابقته للمصحف وإحالته، وكلُّ «قال الله» لا تليها آية.
   · `arabic-library-prose-verses.csv` — صفٌّ لكلّ موضعٍ في النثر بلا قوسين فيه لفظُ آية، بلفظها أو بتصرّف (`proseVerses`):
                                   كم كلمةً منها، وما زاد وما نقص وما تغيّر، وسياقُه، ورتبتُه ①–④ وما يُقترح فيه.

   🔑 **كلُّ فحصٍ بما يخصّه** (AGENTS ④) — أعمدةٌ منفصلة لا حكمٌ جامع، والرقمُ يُعرض بجانب ما يُقاس عليه.
   🔴 **وما لا تفحصه** (فلا يُعدّ ناجحاً لأنّه لم يُذكر · AGENTS ⑤):
      · صوابُ الإعراب ولا صوابُ الحركة — يُقاس **وجودُ** الحركة لا صحّتُها («جَيْشَ سُلَيْمَاْنُ» تمرّ هنا مشكولةً تامّة).
      · همزةُ القطع المكتوبةُ ألفاً («اخي») · وهمزةُ الوصل في غير «ال» («اِسْمٌ»): لا تُعرف بلا معجم.
      · المعنى كلُّه: الإسرائيليّات، ونسبةُ القول، والعصمة، وما لا يثبت — الطبقةُ الثانية.
      · أسئلةُ الاختبارات وشروحُها — تُفحص بعد النصوص.
      · مستوى المفردات: لا قائمةَ عربيّةً معتمدةً بعد (SAMER · BAREC ينتظران التحقّق من ترخيصهما).
   ══════════════════════════════════════════════════════════ */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const T = await import(pathToFileURL(join(ROOT, 'supabase/functions/tts/core.js')));
const { SURAHS } = await import(pathToFileURL(join(ROOT, 'js/quran.js')));

/* ── الحروفُ وعلاماتُها ─────────────────────────────────── */
const FATHA = '\u064E', DAMMA = '\u064F', KASRA = '\u0650', SHADDA = '\u0651', SUKUN = '\u0652';
const LETTER = /[\u0621-\u063F\u0641-\u064A\u0671]/;  // الحروفُ العربيّة وألفُ الوصل «ٱ» — والتطويلُ (U+0640) في مداها وليس حرفاً
const MARK = /[\u064B-\u0652\u0670]/;              // التنوينُ والحركاتُ والشدّةُ والسكونُ والألفُ الخنجريّة
const FATHATAN = String.fromCharCode(0x064B);
const SHAMSI = 'تثدذرزسشصضطظلن';
const ALIF = 'اٱ';

/* الكلمةُ حروفاً ولكلّ حرفٍ علاماتُه بعده — والتطويلُ وما ليس حرفاً ولا علامةً يسقط («اللَّـهِ» = «اللَّهِ») */
export function graphemes(word){
  const g = [];
  for(const ch of String(word).normalize('NFC')){
    if(LETTER.test(ch)) g.push({ ch, marks: '' });
    else if(MARK.test(ch) && g.length) g[g.length - 1].marks += ch;
  }
  return g;
}

/* لامُ «ال» إن كانت: بعد سابقةٍ اختياريّة (و ف ب ك) ثمّ ألفٍ ثمّ لام ⇒ { alif, lam } —
   أو «لِلْ» (لامُ الجرّ تُسقط ألف «ال»، وقبلها واوٌ أو فاء) ⇒ { alif: -1, lam } */
export function articleLam(g){
  const i = g.length > 3 && 'وفبك'.includes(g[0].ch) && ALIF.includes(g[1].ch) && g[2].ch === 'ل' ? 1 : 0;
  if(ALIF.includes(g[i]?.ch) && g[i + 1]?.ch === 'ل' && g.length > i + 2) return { alif: i, lam: i + 1 };
  const k = g.length > 3 && 'وف'.includes(g[0].ch) && g[1].ch === 'ل' ? 1 : 0;
  if(g[k]?.ch === 'ل' && g[k].marks.includes(KASRA) && g[k + 1]?.ch === 'ل' && g.length > k + 2) return { alif: -1, lam: k + 1 };
  return null;
}

/* ① التشكيلُ التامّ: كلُّ حرفٍ بعلامته — إلا ما لا يُشكَّل في القاعدة (ع١٠ ②③④):
   الألفُ والمقصورة · واوُ المدّ بعد ضمّة وياؤه بعد كسرة · لامُ «ال» الشمسيّة (ما بعدها مشدّد) ⇒ { need, bare: [مواضع] } */
export function bareLetters(word){
  const g = graphemes(word), art = articleLam(g), bare = [];
  let need = 0;
  g.forEach((x, i) => {
    if('اٱآى'.includes(x.ch)) return;
    const prev = i > 0 ? g[i - 1].marks : '', next = g[i + 1];
    if(!x.marks && x.ch === 'و' && prev.includes(DAMMA)) return;
    if(!x.marks && x.ch === 'ي' && prev.includes(KASRA)) return;
    if(!x.marks && art && i === art.lam && next?.marks.includes(SHADDA)) return;
    need++;
    if(x.marks) return;
    /* ولا يُعدّ ناقصاً عُرفان معروفان، والنطقُ بهما واحد (كما قاس `tashkeel_eval.mjs` قبلُ):
       تنوينُ الفتح على الألف لا على ما قبلها («كَرِيْماً» = «كَرِيمًا») · والفتحةُ تُترك قبل ألف المدّ («قالَ» — والسكونُ عليها يُعدّ في ②) */
    if(next?.ch === 'ا' && (next.marks.includes(FATHATAN) || !next.marks || next.marks === SUKUN) && !(art && i + 1 === art.alif)) return;
    bare.push(i);
  });
  return { need, bare };
}

/* ② سكونٌ على حرف مدّ: ألفٌ أو مقصورةٌ في غير أوّل الكلمة · واوٌ بعد ضمّة · ياءٌ بعد كسرة («قَاْلَ» · «عَلَىْ» · «نُوْحٌ» · «فِيْ»).
   واللينُ ليس مدّاً: «بَيْتٌ» و«يَوْمٌ» سكونُهما صواب */
export function maddSukun(word){
  const g = graphemes(word), art = articleLam(g);
  let n = 0;
  g.forEach((x, i) => {
    if(i === 0 || !x.marks.includes(SUKUN)) return;
    if('اى'.includes(x.ch) && !(art && i === art.alif)) n++;
    else if(x.ch === 'و' && g[i - 1].marks.includes(DAMMA)) n++;
    else if(x.ch === 'ي' && g[i - 1].marks.includes(KASRA)) n++;
  });
  return n;
}

/* ③ سكونٌ على اللام الشمسيّة وما بعدها مشدّد — نطقان متناقضان في حرفين («اْلْسَّلَاْمُ») */
export function shamsiSukun(word){
  const g = graphemes(word), art = articleLam(g);
  if(!art) return 0;
  const lam = g[art.lam], next = g[art.lam + 1];
  return lam.marks.includes(SUKUN) && next && SHAMSI.includes(next.ch) && next.marks.includes(SHADDA) ? 1 : 0;
}

/* ④ علامةٌ على همزة الوصل: ألفُ «ال» بحركةٍ أو سكون أو مكتوبةً «ٱ» («اْلْ» · «اَلْ» · «ٱلْ») — أو ألفٌ ساكنةٌ أوّلَ الكلمة */
export function waslMark(word){
  const g = graphemes(word), art = articleLam(g);
  if(art && art.alif >= 0) return g[art.alif].marks || g[art.alif].ch === 'ٱ' ? 1 : 0;
  return g[0]?.ch === 'ا' && g[0].marks.includes(SUKUN) ? 1 : 0;
}

/* ── النصّ: الآياتُ وإحالاتُها والنثر ───────────────────── */
/* حروفٌ بلا علاماتٍ ولا تطويل، والألفاتُ ألفٌ، والمقصورةُ ياء، والمربوطةُ هاء — للمقارنة بالأسماء لا للعرض */
export const plain = s => String(s ?? '').normalize('NFC').replace(/[\u064B-\u065F\u0670\u0640\u06D6-\u06ED]/g, '')
  .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');
const CITE = /^\s*[\[(]([^\])\n]{1,40})[\])]/;

/* ما بين ﴿ ﴾ بترتيبه، وإحالتُه إن تلته ⇒ [{ text, inner, cite, at }] */
export function quotes(body){
  const out = [], re = /﴿([^﴾]*)﴾/g;
  let m;
  while((m = re.exec(String(body ?? '')))){
    const c = String(body).slice(re.lastIndex, re.lastIndex + 60).match(CITE);
    out.push({ text: m[0], inner: m[1].trim(), cite: c ? c[1].trim() : '', at: m.index });
  }
  return out;
}

/* النثرُ وحده: الآياتُ والإحالاتُ وأسطرُ الوسائط ([صورة: …]) تُنزع — فقاعدةُ التشكيل لا تمسّ نصَّ المصحف (ع١٠ ⑥) */
export const prose = body => String(body ?? '').replace(/﴿[^﴾]*﴾/g, ' ').replace(/\[[^\]\n]*\]/g, ' ');

/* «[البقرة: 260]» · «(سورة مريم، الآية 30)» · «[هود: 81-82]» ⇒ { s, from, to } — والاسمُ المجهول s = null */
const SURAH_BY = new Map(SURAHS.map(([name], i) => [plain(name), i + 1]));
const bare_al = s => s.replace(/^ال/, '');
export function parseCite(cite){
  const m = plain(cite).replace(/[٠-٩]/g, d => String(d.charCodeAt(0) - 0x660)).trim()
    .match(/^(?:سوره\s+)?(.+?)\s*[:،,]\s*(?:الايه|الايات|ايه|ايات)?\s*(\d+)(?:\s*[-–—]\s*(\d+))?$/);
  if(!m) return null;
  const name = m[1].trim();
  const s = SURAH_BY.get(name) ?? [...SURAH_BY].find(([k]) => bare_al(k) === bare_al(name))?.[1] ?? null;
  return { s, from: +m[2], to: +(m[3] ?? m[2]) };
}

/* ── المصحف ─────────────────────────────────────────────── */
const WAQF = /[\u06D6-\u06DC\u06DE\u06E9]/g;       // علاماتُ الوقف والحزب والسجدة — لا رسمٌ ولا ضبط
const norm = s => String(s).normalize('NFC').replace(WAQF, ' ').replace(/\s+/g, ' ').trim();

/* فهرسٌ لبعض المصحف — لتُطلب الآيةُ حيث أحالها الكتابُ أوّلاً: آياتُ الإحالة، ثمّ سورتُها، ثمّ المصحفُ كلّه.
   فـ«يَا قَوْمِ اعْبُدُوا اللَّهَ» في الأعراف ٥٩ وهود ٥٠ معاً، و«ٱلرَّحْمَٰنِ ٱلرَّحِيمِ» في الفاتحة ١ و٣ — و`findQuote` تردّ أوّلَ المواضع
   (قِيس ٥ ديسمبر: إحالاتٌ صحيحةٌ بدت مخالفةً لهذا وحده) */
const partIndexes = new WeakMap();
function partIndex(index, s, from = 1, to = Infinity){
  let m = partIndexes.get(index);
  if(!m) partIndexes.set(index, m = new Map());
  const key = `${s}:${from}-${to}`;
  if(!m.has(key)){
    const lines = [];
    for(const [k, words] of index.verses){
      const [vs, va] = k.split(':').map(Number);
      if(vs === s && va >= from && va <= to) lines.push(`${vs}|${va}|${words.join(' ')}`);
    }
    m.set(key, T.quranIndex(lines.join('\n'), []));
  }
  return m.get(key);
}
const versesText = (index, s, from, to) => {
  const out = [];
  for(let a = from; a <= to; a++) out.push(...(index.verses.get(`${s}:${a}`) || []));
  return out.join(' ');
};

/* السورةُ والآياتُ التي عُرفت هي ما كُتب في الإحالة؟ (بعد التعرّف — `ranges` من `findQuote`) */
export function citeCheck(cite, ranges){
  if(!cite) return 'بلا إحالة';
  const c = parseCite(cite);
  if(!c || !c.s) return 'إحالةٌ لم تُفهم';
  if(!ranges.length) return '—';
  if(ranges.some(r => r.s !== c.s)) return 'السورةُ تخالف';
  const got = [...new Set(ranges.map(r => r.a))], want = [];
  for(let a = c.from; a <= c.to; a++) want.push(a);
  return got.length === want.length && got.every(a => want.includes(a)) ? 'مطابقة' : 'رقمُ الآية يخالف';
}

/* الآيةُ بين القوسين: أين هي (`findQuote` — هيكلُ الحروف، في السورة المُحال إليها أوّلاً) ثمّ أهي هي بحرفها وضبطها (مقارنةٌ تامّة)
   — فالأولى تعرف ولا تتحقّق. ⇒ { verdict, score, where, ranges, mushaf, diff, cite, teach, safe }
   · `teach`: كلماتٌ دخلها التشكيلُ التعليميّ (②–④) داخل القوسين — «﴿إِنِّيْ عَبْدُ اْللَّهِ﴾»
   · `safe`: «نعم» حين تطابق حروفُ المقتبَس حروفَ المصحف كلَّها (١٠٠٪) — فاستبدالُه بنصّ المصحف لا يغيّر كلمة؛ وإلّا «يُراجَع» */
export function verseCheck(index, inner, cite = ''){
  const c = cite ? parseCite(cite) : null;
  const all = T.findQuote(index, inner);
  const ladder = c?.s ? [T.findQuote(partIndex(index, c.s, c.from, c.to), inner), T.findQuote(partIndex(index, c.s), inner)] : [];
  const hit = ladder.find(h => h.score >= all.score) ?? all;          // التساوي للموضع المُحال إليه، والأضيقُ أوّلاً
  const kind = T.quoteVerdict(hit.score);
  const teach = inner.split(/\s+/).filter(w => maddSukun(w) || waslMark(w) || shamsiSukun(w)).length;
  const base = { score: hit.score, ranges: hit.ranges, teach };
  if(kind !== 'quran'){
    const cited = c?.s ? versesText(index, c.s, c.from, c.to) : '';
    return { ...base, verdict: kind === 'unsure' ? 'تشبه آيةً ولا تطابقها' : 'ليست في المصحف',
             where: cited ? `${c.s}:${c.from}${c.to > c.from ? `-${c.to}` : ''} (الإحالة)` : kind === 'unsure' ? hit.ranges.map(r => `${r.s}:${r.a}`).join(' + ') : '',
             mushaf: cited, diff: '', cite: !cite ? 'بلا إحالة' : !c?.s ? 'إحالةٌ لم تُفهم' : 'لا يُحكم: الآيةُ لم تُعرف', safe: '' };
  }
  const where = hit.ranges.map(r => `${r.s}:${r.a}`).join(' + ');
  const mushaf = hit.ranges.flatMap(r => (index.verses.get(`${r.s}:${r.a}`) || []).slice(r.from, r.to + 1)).join(' ');
  const out = { ...base, where, mushaf, cite: citeCheck(cite, hit.ranges), safe: hit.score === 1 ? 'نعم' : 'يُراجَع' };
  const q = norm(inner), w = norm(mushaf);
  if(q === w) return { ...out, verdict: 'مطابقة', diff: '', safe: '—' };
  const qa = q.split(' '), wa = w.split(' ');
  if(qa.length !== wa.length) return { ...out, verdict: 'يخالف رسمَ المصحف', diff: `كلماتُها ${qa.length} وفي المصحف ${wa.length}` };
  const pairs = qa.map((x, i) => [x, wa[i]]).filter(([x, y]) => x !== y);
  const lettersSame = pairs.every(([x, y]) => T.quoteSkeleton(x) === T.quoteSkeleton(y));
  return { ...out, verdict: lettersSame ? 'الحروفُ مطابقة والضبطُ يخالف' : 'يخالف رسمَ المصحف',
           diff: pairs.slice(0, 4).map(([x, y]) => `${x} ← ${y}`).join(' · ') + (pairs.length > 4 ? ` · و${pairs.length - 4} غيرها` : '') };
}

/* ألفاظُ القرآن في النثر بلا قوسين: أربعُ كلماتٍ متتالية (بهيكل `quoteSkeleton`) في المصحف ⇒ يُعرض ما امتدّ منها */
export function ngramIndex(index, n = 4){
  const map = new Map(), bySurah = new Map();
  for(const [key, words] of index.verses){
    const s = +key.split(':')[0];
    if(!bySurah.has(s)) bySurah.set(s, []);
    for(const w of words){ const k = T.quoteSkeleton(w); if(k) bySurah.get(s).push([k, key]); }
  }
  for(const seq of bySurah.values())
    for(let i = 0; i + n <= seq.length; i++){
      const k = seq.slice(i, i + n).map(x => x[0]).join('|');
      if(!map.has(k)) map.set(k, seq[i][1]);
    }
  return { n, map };
}
export function unmarkedSpans(grams, body){
  const toks = String(body ?? '').replace(/﴿[^﴾]*﴾/g, ' § ').replace(/\[[^\]\n]*\]/g, ' § ').split(/\s+/)
    .map(w => ({ w, k: w === '§' ? '' : T.quoteSkeleton(w), end: /[.!؟?:؛]$/.test(w) })).filter(t => t.k || t.w === '§');
  const hit = new Array(toks.length).fill(null);
  for(let i = 0; i + grams.n <= toks.length; i++){
    const part = toks.slice(i, i + grams.n);
    if(part.some(t => !t.k) || part.slice(0, -1).some(t => t.end)) continue;   // لا تعبر الأربعُ نهايةَ جملة
    const loc = grams.map.get(part.map(t => t.k).join('|'));
    if(loc) for(let j = i; j < i + grams.n; j++) hit[j] ??= loc;
  }
  const spans = [];
  for(let i = 0; i < toks.length; i++){
    if(!hit[i]) continue;
    let j = i;
    while(j + 1 < toks.length && hit[j + 1]) j++;
    spans.push({ text: toks.slice(i, j + 1).map(t => t.w).join(' '), where: hit[i], words: j - i + 1 });
    i = j;
  }
  return spans;
}

/* الآيةُ في النثر بلا قوسين — بلفظها أو بتصرّفٍ يسير (طلبُ المالك ٥ ديسمبر: «افحص إذا كان هناك آياتٌ قرآنيّة وسط النصّ بدون أقواس»).
   `unmarkedSpans` أعلاه لا ترى إلا أربعَ كلماتٍ متتاليةً بلفظها، فتفوتها الآيةُ التي سقطت منها كلمةٌ أو أُبدلت — وهي أخطرُ الحالين:
   يقرؤها الطفلُ قرآناً وليست بلفظه. فهنا:
   ① البذرةُ ثلاثُ كلماتٍ متتالية من آيةٍ واحدة (بهيكل `quoteSkeleton`) — وتُترك البذرةُ التي في أكثرَ من `cap` آية لشيوعها.
   ② ثمّ تُحاذى جملةُ الكتاب بكلّ آيةٍ رشّحتها البذور كلمةً كلمة (أطولُ تتابعٍ مشترك)، ويؤخذ أكثفُ عنقودٍ منها.
   ③ ويُقبل إن جمع أربعَ كلماتٍ فأكثر وكثافتُه في الطرفين ٧٠٪ فأكثر — فلا تُعدّ كلماتٌ متفرّقةٌ في جملةٍ طويلة آيةً.
   ④ ويُعاد البحثُ فيما بقي من الجملة: فقد تحمل آيتين متتاليتين (2813 · هود ٤٢–٤٣). */
export function verseGrams(index, n = 3, cap = 40){
  const words = new Map(), map = new Map();
  for(const [key, raw] of index.verses){
    const sk = raw.map(T.quoteSkeleton);
    words.set(key, { raw, sk });
    for(let i = 0; i + n <= sk.length; i++){
      if(sk.slice(i, i + n).some(x => !x)) continue;
      const g = sk.slice(i, i + n).join('|');
      let s = map.get(g);
      if(!s) map.set(g, s = new Set());
      if(s.size <= cap) s.add(key);
    }
  }
  return { n, cap, map, words };
}
/* الكلمتان واحدة: بحروفها، أو بفرق الرسم وحده (واوُ «الصلوة» و«الزكوة» و«الحيوة» ⇐ ألفُ الإملاء) ⇒ 2 ·
   أو بينهما حرفٌ واحد في كلمةٍ من ثلاثة أحرفٍ فأكثر («يصيبهم» ⇐ «يصيبكم») ⇒ 1: تُحاذى، وتُعرض تغييراً */
const rasm = k => k.replace(/و(?=[هت])/g, '');
const bare = k => k.length > 3 && /^[وف]/.test(k) ? k.slice(1) : k;   // واوُ العطف وفاؤه في أوّل الكلمة وصلُ سردٍ لا لفظ
function sameWord(x, y){
  if(!x || !y) return 0;
  if(x === y || rasm(x) === rasm(y) || rasm(bare(x)) === rasm(bare(y))) return 2;
  if(Math.min(x.length, y.length) < 3 || Math.abs(x.length - y.length) > 1) return 0;
  let i = 0, j = x.length - 1, k = y.length - 1;
  while(i < x.length && i < y.length && x[i] === y[i]) i++;
  while(j >= i && k >= i && x[j] === y[k]){ j--; k--; }
  return Math.max(j, k) - i < 1 ? 1 : 0;
}
function lcsPairs(a, b){   // أطولُ تتابعٍ مشترك ⇒ أزواجُ المواضع [i في الكتاب, j في الآية, 2 مطابقة | 1 قريبة]
  const n = a.length, m = b.length, L = Array.from({ length: n + 1 }, () => new Int16Array(m + 1));
  const E = a.map(x => b.map(y => sameWord(x, y)));
  for(let i = n - 1; i >= 0; i--) for(let j = m - 1; j >= 0; j--)
    L[i][j] = E[i][j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const pairs = [];
  for(let i = 0, j = 0; i < n && j < m;){
    if(E[i][j]){ pairs.push([i, j, E[i][j]]); i++; j++; }
    else if(L[i + 1][j] >= L[i][j + 1]) i++;
    else j++;
  }
  return pairs;
}
function densest(pairs, gap = 3){   // العنقودُ الأطول: لا تتباعد فيه كلمتان متطابقتان متتاليتان أكثرَ من `gap` في أيّ الطرفين
  let best = [], cur = [];
  for(const p of pairs){
    const q = cur.at(-1);
    if(q && (p[0] - q[0] > gap || p[1] - q[1] > gap)){ if(cur.length > best.length) best = cur; cur = []; }
    cur.push(p);
  }
  best = cur.length > best.length ? cur : best;
  let i = 0, j = best.length;   // وطرفاه كلمتان مطابقتان: القريبةُ في الطرف («عَلِمَ ← أَوَلَمْ») تمدّ المدى بغير القرآن
  while(i < j && best[i][2] !== 2) i++;
  while(j > i && best[j - 1][2] !== 2) j--;
  return best.slice(i, j);
}
/* كلمةٌ وحيدةٌ في طرف العنقود تفصلها عن البقيّة فجوةٌ في طرفٍ دون الآخر إطارُ السرد لا من المقتبَس، وإن وافقت الآية:
   «قَالَ بِخُشُوعٍ: رَبِّ هَبْ…» · «قَالَ اللَّهُ تَعَالَى إِنَّ اللَّهَ…» · «قَالَ هُودٌ: يَا قَوْمِ…» (والآيةُ «هُودٗاۚ قَالَ يَٰقَوۡمِ»).
   والفجوةُ في الطرفين معاً إبدالٌ يبقى («مِنْ عَذَابِ اللَّهِ» ⇐ «مِنۡ أَمۡرِ ٱللَّهِ»). وما بقي دون أربعٍ بعد التقليم لا يُعدّ («قَالَ الِابْنُ سَآوِي إِلَى جَبَلٍ») */
function edges(c){
  const gap = (p, q) => q[0] - p[0] !== q[1] - p[1];
  while(c.length > 1 && gap(c[0], c[1])) c = c.slice(1);
  while(c.length > 1 && gap(c.at(-2), c.at(-1))) c = c.slice(0, -1);
  return c;
}
const SAYS_GOD = /(?:قال|يقول|قول|قوله)\s+(?:الله|تعالي|تعالى|سبحانه|ربنا)|انزل\s+الله|في\s+كتابه|في\s+القران/;
const SAYS = /(?:^|\s)[وف]?(?:قال|قالت|قالوا|قالا|يقول|تقول|يقولون|نادي|نادى|ناداه|ناداهم|دعا|صاح|اجاب|رد|سال|سأل)(?:\s|$)/;
export function proseVerses(vg, body){
  const out = [];
  const paras = String(body ?? '').replace(/﴿[^﴾]*﴾/g, '\n').replace(/\[[^\]\n]*\]/g, '\n').split(/\n+/);
  for(const para of paras){
    const toks = [];   // و«يا» النداءِ موصولةٌ بما بعدها كما في المصحف («يَٰقَوۡمِ»)
    for(const w of para.split(/\s+/).filter(Boolean)){
      const t = { w, k: T.quoteSkeleton(w), end: /[.!؟?؛…]["»”]?$/.test(w) }, p = toks.at(-1);
      if(p && p.k === 'ي' && plain(p.w).replace(/[^\p{L}]/gu, '') === 'يا' && !p.end && t.k){ p.w += ' ' + w; p.k += t.k; p.end = t.end; }
      else toks.push(t);
    }
    const sents = [];
    let cur = [];
    toks.forEach((t, i) => { cur.push(i); if(t.end){ sents.push(cur); cur = []; } });
    if(cur.length) sents.push(cur);
    for(const S of sents){
      const sk = S.map(i => toks[i].k), used = new Array(sk.length).fill(false);
      for(let round = 0; round < 4; round++){
        const a = sk.map((x, i) => used[i] ? '' : x), cand = new Set();
        for(let i = 0; i + vg.n <= a.length; i++){
          if(a.slice(i, i + vg.n).some(x => !x)) continue;
          const s = vg.map.get(a.slice(i, i + vg.n).join('|'));
          if(s && s.size <= vg.cap) for(const k of s) cand.add(k);
        }
        let best = null;
        for(const key of cand){
          const v = vg.words.get(key), c = edges(densest(lcsPairs(a, v.sk)));
          if(c.length < 4) continue;
          const i0 = c[0][0], i1 = c.at(-1)[0], j0 = c[0][1], j1 = c.at(-1)[1];
          const d = Math.min(c.length / (i1 - i0 + 1), c.length / (j1 - j0 + 1));
          if(d < 0.7) continue;
          const score = c.length + d;
          if(!best || score > best.score || (score === best.score && v.sk.length < best.v.sk.length)) best = { key, v, c, i0, i1, j0, j1, score };
        }
        if(!best) break;
        const { key, v, c, i0, i1, j0, j1 } = best;
        for(let i = i0; i <= i1; i++) used[i] = true;
        const m = c.length, cover = m / v.sk.length;
        const exact = m === i1 - i0 + 1 && m === j1 - j0 + 1 && c.every(p => p[2] === 2);
        const inB = new Set(c.map(p => p[0])), inV = new Set(c.map(p => p[1]));
        const added = [], dropped = [], changed = c.filter(p => p[2] === 1).map(p => `${toks[S[p[0]]].w} ← ${v.raw[p[1]]}`);
        for(let i = i0; i <= i1; i++) if(!inB.has(i)) added.push(toks[S[i]].w);
        for(let j = j0; j <= j1; j++) if(!inV.has(j)) dropped.push(v.raw[j]);
        const before = plain(S.slice(Math.max(0, i0 - 6), i0).map(i => toks[i].w).join(' ')).replace(/[^\p{L}\s]/gu, ' ');
        const ctx = SAYS_GOD.test(before) ? 'منسوبٌ إلى الله' : SAYS.test(before) || /^[وف]?(?:قال|قالت|قالوا|قالا|يقول|تقول)$/.test(plain(toks[S[i0]].w).replace(/[^\p{L}]/gu, '')) || /^[«"“]/.test(toks[S[i0]].w) ? 'على لسان قائل' : 'في السرد';
        const kind = cover >= 0.9 ? 'آيةٌ كاملة' : cover >= 0.6 ? 'جلُّ آية' : m >= 6 ? 'جزءُ آية' : 'عبارةٌ قرآنيّة';
        /* الحكمُ للمراجع، والأداةُ ترتّب: كلامُ الله يُنقل بنصّه · والقولُ على لسان نبيٍّ أو قائلٍ بلفظ آيةٍ يُسمع قرآناً، فإمّا نصُّه وإمّا
           صياغةٌ تبتعد عنه · والسردُ الذي يحكي الآيةَ بضمير الغائب («أنجى اللهُ صالحاً») روايةٌ لمعناها لا اقتباس */
        const advice = ctx === 'منسوبٌ إلى الله' ? '① كلامُ الله يُنقل بنصّه: يُقوَّس بنصّ المصحف وإحالته'
          : kind === 'عبارةٌ قرآنيّة' && (exact || ctx === 'في السرد') ? '④ عبارةٌ قرآنيّةٌ قصيرة: تبقى صياغةً — حكمُ المراجع'
          : ctx === 'على لسان قائل' ? (exact ? '② قولٌ بلفظ آية: يُقوَّس بنصّ المصحف وإحالته، أو يُصاغ بغير لفظها'
                                              : '② قولٌ بلفظ آيةٍ دخله تغيير — يُسمع قرآناً وليس بلفظه: نصُّ المصحف بين قوسين، أو صياغةٌ تبتعد عنه')
          : exact ? '③ سردٌ بلفظ آية: يُقوَّس اقتباساً أو يبقى سرداً — حكمُ المراجع'
          : '③ سردٌ يحكي الآيةَ بتصرّف: يبقى صياغةً — حكمُ المراجع';
        out.push({ text: S.slice(i0, i1 + 1).map(i => toks[i].w).join(' '), where: key, from: j0 + 1, to: j1 + 1, of: v.sk.length,
                   words: m, cover, exact, added, dropped, changed, kind, ctx, advice, mushaf: v.raw.slice(j0, j1 + 1).join(' ') });
      }
    }
  }
  return out;
}

/* «قال الله» أو «قال تعالى» في فقرةٍ لا آيةَ فيها — نسبةُ قولٍ إلى الله بغير نصّه */
export function saysWithoutVerse(body){
  const paras = String(body ?? '').split(/\n+/).map(p => p.trim()).filter(Boolean);
  return paras.filter((p, i) => !p.includes('﴿') && !(paras[i + 1] || '').startsWith('﴿')   // «قال الله تعالى:» وآيتُها في السطر التالي
    && /(?:^|\s)[وف]?(?:قال|يقول)\s+(?:الله|تعالي)/.test(plain(p).replace(/[^\p{L}\s]/gu, ' ')));
}

/* ── التدرّج ────────────────────────────────────────────── */
const PROPHETS = ['ادم', 'ادريس', 'نوح', 'هود', 'صالح', 'ابراهيم', 'لوط', 'اسماعيل', 'اسحاق', 'يعقوب', 'يوسف', 'ايوب', 'شعيب',
  'موسي', 'هارون', 'داود', 'سليمان', 'الياس', 'اليسع', 'يونس', 'زكريا', 'يحيي', 'عيسي', 'مريم', 'العزير'];
const tokensOf = s => plain(s).replace(/[^\p{L}\s]/gu, ' ').split(/\s+/).filter(Boolean)
  .flatMap(t => /^[وفبلك]/.test(t) && t.length > 3 ? [t, t.slice(1)] : [t]);
export const namesIn = s => [...new Set(tokensOf(s).filter(t => PROPHETS.includes(t)))];
const RELIGIOUS = /عليه السلام|عليها السلام|عليهما السلام|ﷺ|اصحاب الفيل|اصحاب السبت|قارون|سبا|زمزم|الكعبه|تبوك|الهجره|نبي الله/;

/* مقاييسُ ما يقرؤه الطفل — الآياتُ منه (تُقرأ)، والإحالاتُ وأسطرُ الوسائط لا.
   والجملةُ ما بين «. ! ؟ …» أو سطرين — قسمةٌ بسيطةٌ مكتوبة، لا قسمةُ القارئ (`textSentences`) */
export function measures(body){
  const read = String(body ?? '').replace(/\[[^\]\n]*\]/g, ' ').replace(/[﴿﴾]/g, ' ');
  const words = s => s.split(/\s+/).filter(w => LETTER.test(w));
  const all = words(read), sents = read.split(/[.!؟?…]+|\n+/).map(words).filter(x => x.length);
  const letters = all.reduce((n, w) => n + graphemes(w).length, 0);
  return { words: all.length, sentences: sents.length,
           msl: sents.length ? all.length / sents.length : 0, mwl: all.length ? letters / all.length : 0 };
}

/* قاعدةُ التشكيل على النثر كلِّه ⇒ عدّاتُ البنود ③–⑤ ونسبةُ ① وأمثلتُها */
export function tashkeel(body){
  let need = 0, bare = 0, madd = 0, shamsi = 0, wasl = 0;
  const p = prose(body), bareWords = [], maddWords = [];
  for(const w of p.split(/\s+/)){
    if(!LETTER.test(w)) continue;
    const b = bareLetters(w);
    need += b.need; bare += b.bare.length;
    if(b.bare.length && bareWords.length < 5) bareWords.push(w.replace(/[^\u0621-\u0652\u0670\u0671]/g, ''));
    const m = maddSukun(w);
    madd += m;
    if(m && maddWords.length < 3) maddWords.push(w.replace(/[^\u0621-\u0652\u0670\u0671]/g, ''));
    shamsi += shamsiSukun(w); wasl += waslMark(w);
  }
  return { need, bare, ratio: need ? bare / need : 0, madd, shamsi, wasl, kashida: (p.match(/\u0640/g) || []).length,
           bareWords, maddWords };
}

/* ── التشغيل ────────────────────────────────────────────── */
const median = xs => { const a = [...xs].sort((x, y) => x - y); return a.length ? (a.length % 2 ? a[(a.length - 1) / 2] : (a[a.length / 2 - 1] + a[a.length / 2]) / 2) : 0; };
const r1 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100;
const csv = rows => '\uFEFF' + rows.map(r => r.map(v => {
  const s = String(v ?? '');
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}).join(',')).join('\n') + '\n';
const md5 = b => createHash('md5').update(b).digest('hex');

async function mushafText(){
  const file = join(ROOT, '.tts-compare', 'quran', 'r2', 'quran-uthmani.txt');
  if(!existsSync(file)){
    const url = T.MEDIA + T.QURAN.text;
    console.log(`⬇️  ${url}`);
    const res = await fetch(url);
    if(!res.ok) throw new Error(`HTTP ${res.status} · ${url} — نزّله بيدك إلى ${file}`);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, Buffer.from(await res.arrayBuffer()));
  }
  return readFileSync(file);
}

async function main(){
  const arg = process.argv.find(a => a.startsWith('--books='));
  const booksFile = arg ? arg.slice(8) : join(ROOT, '.tts-compare', 'audit', 'arabic-books.json');
  if(!existsSync(booksFile)){
    console.error(`❌ لا ملفَّ كتب: ${booksFile}\n   صدّره بالاستعلام في رأس هذا الملفّ.`);
    process.exit(1);
  }
  const booksRaw = readFileSync(booksFile), books = JSON.parse(booksRaw);
  const quranRaw = await mushafText();
  const index = T.quranIndex(quranRaw.toString('utf8'), []);
  const vg = verseGrams(index);
  console.log(`📚 الكتب ${books.length} · md5 ${md5(booksRaw)}`);
  console.log(`📖 المصحف ${index.verses.size} آية · md5 ${md5(quranRaw)}`);

  /* المقاييسُ أوّلاً: الجيرانُ والقصصُ تُقاس على الكلّ */
  for(const b of books){
    b.has = !!(b.body && LETTER.test(b.body));
    b.m = measures(b.body);
    b.names = namesIn(b.title);
    b.religious = RELIGIOUS.test(plain(b.title)) || b.names.length > 0;
  }
  const ranks = [...new Set(books.map(b => b.rank))].sort((x, y) => x - y);
  const lvl = new Map(ranks.map(r => {
    const xs = books.filter(b => b.rank === r && b.has);
    return [r, { level: xs[0]?.level ?? books.find(b => b.rank === r).level, words: median(xs.map(b => b.m.words)), msl: median(xs.map(b => b.m.msl)) }];
  }));
  const near = (b, key, fmt) => {
    const i = ranks.indexOf(b.rank), lo = lvl.get(ranks[i - 1]), hi = lvl.get(ranks[i + 1]);
    if(lo && b.m[key] < lo[key]) return `دون وسيط ${lo.level} (${fmt(lo[key])})`;
    if(hi && b.m[key] > hi[key]) return `فوق وسيط ${hi.level} (${fmt(hi[key])})`;
    return '';
  };

  const head = ['id', 'المستوى', 'الطبقة', 'العنوان', 'منشور', 'قصّةٌ دينيّة', 'النبيّ في العنوان', 'غائبٌ عن النصّ',
    'قصصُه في المستوى', 'الكلمات', 'الجمل', 'طولُ الجملة', 'طولُ الكلمة (حروف)', 'الكلماتُ من جيرانها', 'الجملةُ من جيرانها',
    'أسهلُ من نسخةٍ أدنى', '① حروفٌ تنقصها الحركة', '① نسبتُها', '① أمثلة', '② سكونٌ على حرف مدّ', '② أمثلة',
    '③ سكونٌ على اللام الشمسيّة', '④ علامةٌ على همزة الوصل', '⑤ تطويل', 'آياتٌ بين القوسين', 'آياتٌ لا تطابق المصحف',
    'إحالاتٌ لا تطابق', 'قرآنٌ بلا قوسين (①–③)', 'عباراتٌ قرآنيّة (④)', '«قال الله» بلا آية', 'حروفٌ مفردة', 'ملاحظة'];
  const rows = [head], verses = [['id', 'المستوى', 'العنوان', 'النوع', 'م', 'النصّ في الكتاب', 'موضعُه في المصحف', 'التطابق ٪',
    'الحكم', 'الفروق (المكتوب ← المصحف)', 'كلماتٌ بتشكيلٍ تعليميّ', 'الإحالة في الكتاب', 'حكمُ الإحالة', 'يُستبدل بنصّ المصحف آليّاً', 'نصُّ المصحف']];
  const proseRows = [['id', 'المستوى', 'العنوان', 'م', 'في الكتاب', 'موضعُه في المصحف', 'كلماتُ الآية', 'من الآية', 'الصنف', 'اللفظ',
    'زاد · نقص · تغيّر', 'السياق', 'ما يُقترح', 'نصُّ المصحف (Tanzil)']];
  const tally = { books: 0, empty: 0, full: 0, quotes: 0, ok: 0, marks: 0, rasm: 0, notQuran: 0, citeBad: 0, teach: 0, safe: 0, says: 0,
                  pv: 0, pvBooks: 0, pvExact: 0, adv: { '①': 0, '②': 0, '③': 0, '④': 0 } };

  for(const b of books){
    tally.books++;
    if(!b.has){
      tally.empty++;
      rows.push([b.id, b.level, b.tier, b.title, b.published ? 'نعم' : '', b.religious ? 'نعم' : '', b.names.join(' '), '', '',
        0, 0, '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', 'بلا نصّ']);
      continue;
    }
    const t = tashkeel(b.body);
    if(t.ratio <= 0.02) tally.full++;
    const bodyNames = new Set(tokensOf(b.body));
    const missing = b.names.filter(n => !bodyNames.has(n));
    const same = b.names.length ? books.filter(x => x.rank === b.rank && x.names.includes(b.names[0])).length : '';
    const easier = b.names.length ? books.find(x => x.has && x.rank < b.rank && x.names.includes(b.names[0])
      && x.m.words > b.m.words && x.m.msl > b.m.msl) : null;
    const singles = prose(b.body).split(/\s+/).filter(w => graphemes(w).length === 1 && !/[\d٠-٩]/.test(w));

    const qs = quotes(b.body);
    let bad = 0, citeBad = 0;
    qs.forEach((q, i) => {
      const v = verseCheck(index, q.inner, q.cite), c = v.cite;
      tally.quotes++;
      if(v.verdict === 'مطابقة') tally.ok++;
      else if(v.verdict === 'الحروفُ مطابقة والضبطُ يخالف') tally.marks++;
      else if(v.verdict === 'يخالف رسمَ المصحف') tally.rasm++;
      else tally.notQuran++;
      if(v.verdict !== 'مطابقة') bad++;
      if(c !== 'مطابقة' && c !== 'لا يُحكم: الآيةُ لم تُعرف'){ citeBad++; tally.citeBad++; }
      if(v.teach) tally.teach++;
      if(v.safe === 'نعم') tally.safe++;
      verses.push([b.id, b.level, b.title, 'بين القوسين', i + 1, q.inner, v.where, Math.round(v.score * 100), v.verdict, v.diff,
                   v.teach || '', q.cite, c, v.safe, v.mushaf]);
    });
    const pv = proseVerses(vg, b.body);
    if(pv.length) tally.pvBooks++;
    pv.forEach((h, i) => {
      tally.pv++; if(h.exact) tally.pvExact++; tally.adv[h.advice[0]]++;
      proseRows.push([b.id, b.level, b.title, i + 1, h.text, h.where, `${h.from}–${h.to} من ${h.of}`, `${Math.round(h.cover * 100)}٪`, h.kind,
        h.exact ? 'بلفظه' : 'بتصرّف', [...h.added.map(x => '+' + x), ...h.dropped.map(x => '−' + x), ...h.changed].join(' · '),
        h.ctx, h.advice, h.mushaf]);
    });
    const major = pv.filter(h => h.advice[0] !== '④').length;
    const says = saysWithoutVerse(b.body);
    says.forEach(p => { tally.says++; verses.push([b.id, b.level, b.title, '«قال الله» بلا آية', '', p, '', '', 'قولٌ يُنسب إلى الله بغير نصّ آية', '', '', '', '', '', '']); });

    rows.push([b.id, b.level, b.tier, b.title, b.published ? 'نعم' : '', b.religious ? 'نعم' : '', b.names.join(' '), missing.join(' '),
      same, b.m.words, b.m.sentences, r1(b.m.msl), r2(b.m.mwl), near(b, 'words', Math.round), near(b, 'msl', r1),
      easier ? `${easier.level} · ${easier.id}` : '', t.bare, `${Math.round(t.ratio * 100)}٪`, t.bareWords.join(' '), t.madd, t.maddWords.join(' '),
      t.shamsi, t.wasl, t.kashida, qs.length, bad, citeBad, major, pv.length - major, says.length,
      singles.length ? `${singles.length}: ${singles.slice(0, 5).join(' ')}` : '', '']);
  }

  writeFileSync(join(ROOT, 'arabic-library-audit.csv'), csv(rows));
  writeFileSync(join(ROOT, 'arabic-library-verses.csv'), csv(verses));
  writeFileSync(join(ROOT, 'arabic-library-prose-verses.csv'), csv(proseRows));
  console.log('\n📏 وسيطُ كلّ مستوى (الكتبُ ذاتُ النصّ):');
  for(const r of ranks){ const L = lvl.get(r); console.log(`   ${L.level}: ${L.words} كلمة · الجملة ${r1(L.msl)}`); }
  console.log(`\n📚 ${tally.books} كتاباً · بلا نصّ ${tally.empty} · مشكولٌ تامّاً (ما ينقصه ≤ ٢٪) ${tally.full}`);
  console.log(`📖 آياتٌ بين القوسين ${tally.quotes}: مطابقة ${tally.ok} · الحروفُ مطابقة والضبطُ يخالف ${tally.marks} · يخالف الرسم ${tally.rasm} · ليست آيةً أو تشبهها ${tally.notQuran}`);
  console.log(`   يُستبدل آليّاً (حروفُه حروفُ المصحف) ${tally.safe} · فيها تشكيلٌ تعليميّ ${tally.teach} · إحالاتٌ لا تطابق أو غائبة ${tally.citeBad}`);
  console.log(`🔎 القرآنُ في النثر بلا قوسين ${tally.pv} موضعاً في ${tally.pvBooks} كتاباً (بلفظه ${tally.pvExact} · بتصرّف ${tally.pv - tally.pvExact}):`
    + ` ① منسوبٌ إلى الله ${tally.adv['①']} · ② قولٌ بلفظ آية ${tally.adv['②']} · ③ سردٌ بلفظ آية ${tally.adv['③']} · ④ عبارةٌ قصيرة ${tally.adv['④']}`);
  console.log(`   «قال الله» بلا آية ${tally.says}`);
  console.log('\n✅ arabic-library-audit.csv · arabic-library-verses.csv · arabic-library-prose-verses.csv');
}

if(process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
