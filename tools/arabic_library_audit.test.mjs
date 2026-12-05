/* ══════════════════════════════════════════════════════════
   قياسُ tools/arabic_library_audit.mjs — بلا قاعدةٍ ولا شبكة.
     node tools/arabic_library_audit.test.mjs

   البنودُ بأمثلةٍ معروفةِ الجواب، أكثرُها من كتب المكتبة نفسِها (٥ ديسمبر) — وكلُّ بندٍ بما يقع وبما لا يقع،
   فالفحصُ الذي لا يُخطئ في الصحيح نصفُ فحص. والمصحفُ من عيّنة القياس (`tools/fixtures/quran_quotes.json` · Tanzil بحرفه).
   ══════════════════════════════════════════════════════════ */
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const A = await import(pathToFileURL(join(ROOT, 'tools/arabic_library_audit.mjs')));
const T = await import(pathToFileURL(join(ROOT, 'supabase/functions/tts/core.js')));

let bad = 0, n = 0;
const ok = (name, cond, extra = '') => { n++; if(!cond) bad++; console.log(cond ? '✅' : '❌', name, cond ? '' : extra); };
const show = v => JSON.stringify(v);
const bareOf = w => A.bareLetters(w).bare.length;

/* ① التشكيلُ التامّ */
for(const w of ['السَّلَامُ', 'الْقَمَرُ', 'قَالَ', 'فِي', 'يَقُولُونَ', 'اللَّهِ', 'لِلنَّاسِ', 'وَالطَّيْرَ', 'عَلَى', 'كِتَابًا', 'بَيْتٌ', 'هَٰذَا', 'اللَّـهِ', 'مَدْرَسَةٌ'])
  ok(`① «${w}» مشكولةٌ تامّة`, bareOf(w) === 0, show(A.bareLetters(w)));
ok('① «مدرسة» بلا حركة: خمسةُ حروفٍ تنقصها', bareOf('مدرسة') === 5, show(A.bareLetters('مدرسة')));
ok('① «السلام»: اللامُ والسينُ والميم بلا علامة (والفتحةُ قبل ألف المدّ عُرفٌ لا يُعدّ)', bareOf('السلام') === 3, show(A.bareLetters('السلام')));
ok('① «كَتَبَ» بلا إعراب: الباءُ وحدها', bareOf('كَتَبَ') === 0 && bareOf('كَتَب') === 1);
ok('① من 2733: «خلقه» بلا حركة', bareOf('خلقه') === 4);

/* ② سكونٌ على حرف مدّ */
for(const [w, k] of [['قَاْلَ', 1], ['فِيْ', 1], ['نُوْحٌ', 1], ['عَلَىْ', 1], ['اْلْسَّلَاْمُ', 1], ['قَالَ', 0], ['بَيْتٌ', 0], ['يَوْمٌ', 0], ['اْلْقَمَرُ', 0]])
  ok(`② «${w}» ⇒ ${k}`, A.maddSukun(w) === k, show(A.maddSukun(w)));

/* ③ سكونٌ على اللام الشمسيّة */
for(const [w, k] of [['اْلْسَّلَاْمُ', 1], ['وَاْلْطَّيْرَ', 1], ['السَّلَامُ', 0], ['الْقَمَرُ', 0], ['اْلْقَمَرُ', 0]])
  ok(`③ «${w}» ⇒ ${k}`, A.shamsiSukun(w) === k, show(A.shamsiSukun(w)));

/* ④ علامةٌ على همزة الوصل */
for(const [w, k] of [['اْلْقَمَرُ', 1], ['اَلْقِطُّ', 1], ['ٱلْحَلْوى', 1], ['بِاْلْسُّجُوْدِ', 1], ['الْقَمَرُ', 0], ['وَالْقَمَرُ', 0], ['أَكَلَ', 0], ['اْذْهَبْ', 1]])
  ok(`④ «${w}» ⇒ ${k}`, A.waslMark(w) === k, show(A.waslMark(w)));

/* النثرُ بلا آياتٍ ولا إحالات */
{
  const body = 'قَاْلَ اْللَّهُ: ﴿تَرْمِيْهِمْ بِحِجَاْرَةٍ﴾ [الفيل: 4].\n\n[صورة: r2:img/x.webp | فيل]';
  ok('النثرُ يُسقط ما بين القوسين والإحالةَ وسطرَ الصورة', !A.prose(body).includes('تَرْمِيْهِمْ') && !A.prose(body).includes('الفيل') && !A.prose(body).includes('r2:'));
  const t = A.tashkeel(body);
  ok('وقاعدةُ التشكيل لا تعدّ ما في الآية (②: «قَاْلَ» وحدها)', t.madd === 1, show(t));
}

/* الآياتُ وإحالاتُها */
{
  const q = A.quotes('قَالَ: ﴿ إِنِّي عَبْدُ اللَّهِ ﴾ [مريم: 30]. ثمّ ﴿فَقَالُواْ سَلَامًاْ﴾ وانتهى.');
  ok('quotes: آيتان بترتيبهما', q.length === 2 && q[0].inner === 'إِنِّي عَبْدُ اللَّهِ', show(q));
  ok('quotes: الإحالةُ بعد القوس الأوّل · ولا إحالةَ للثاني', q[0].cite === 'مريم: 30' && q[1].cite === '', show(q));
}
for(const [c, want] of [['الفيل: 4', [105, 4, 4]], ['اْلْبَقَرَةِ: 260', [2, 260, 260]], ['يُوسُفَ: 21', [12, 21, 21]],
                        ['هود: 81-82', [11, 81, 82]], ['سورة مريم، الآية 30', [19, 30, 30]], ['يس: ٢٠', [36, 20, 20]], ['ص: 71', [38, 71, 71]]]){
  const p = A.parseCite(c);
  ok(`parseCite «${c}»`, p && p.s === want[0] && p.from === want[1] && p.to === want[2], show(p));
}
ok('parseCite: اسمٌ لا سورةَ به ⇒ s = null', A.parseCite('الكهوف: 3')?.s === null);
ok('parseCite: بلا رقم ⇒ null', A.parseCite('رواه البخاري') === null);

/* المصحف — من عيّنة القياس */
const fx = JSON.parse(readFileSync(join(ROOT, 'tools/fixtures/quran_quotes.json'), 'utf8'));
const index = T.quranIndex(fx.tanzil.join('\n'), []);
{
  const exact = '﴿ٱللَّهُ لَآ إِلَٰهَ إِلَّا هُوَ ٱلْحَىُّ ٱلْقَيُّومُ﴾';
  const v = A.verseCheck(index, exact.slice(1, -1));
  ok('verseCheck: آيةٌ بحرف المصحف ⇒ «مطابقة» في 2:255', v.verdict === 'مطابقة' && v.where === '2:255', show(v));
  ok('citeCheck: [البقرة: 255] تطابق', A.citeCheck('البقرة: 255', v.ranges) === 'مطابقة');
  ok('citeCheck: [البقرة: 256] رقمُ الآية يخالف', A.citeCheck('البقرة: 256', v.ranges) === 'رقمُ الآية يخالف');
  ok('citeCheck: [آل عمران: 255] السورةُ تخالف', A.citeCheck('آل عمران: 255', v.ranges) === 'السورةُ تخالف');
  ok('citeCheck: بلا إحالة', A.citeCheck('', v.ranges) === 'بلا إحالة');

  const imlai = A.verseCheck(index, 'اللَّهُ لَا إِلَهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ');
  ok('verseCheck: الآيةُ نفسُها بإملاءٍ حديث ⇒ تُعرف ولا تطابق', imlai.where === '2:255' && imlai.verdict !== 'مطابقة', show(imlai));
  ok('… والفروقُ مكتوبةٌ كلمةً كلمة', imlai.diff.includes('←'), show(imlai.diff));

  const sukun = A.verseCheck(index, 'قُلْ هُوَ اْللَّهُ أَحَدٌ');
  ok('verseCheck: تشكيلٌ تعليميّ داخل القوسين (كـ2733) ⇒ «الحروفُ مطابقة والضبطُ يخالف»', sukun.verdict === 'الحروفُ مطابقة والضبطُ يخالف' && sukun.where === '112:1', show(sukun));

  const waqf = A.verseCheck(index, 'ٱللَّهُ لَآ إِلَٰهَ إِلَّا هُوَ ۚ ٱلْحَىُّ ٱلْقَيُّومُ');
  ok('verseCheck: علامةُ وقفٍ زائدةٌ على نسخة المنصّة لا تُعدّ خلافاً', waqf.verdict === 'مطابقة', show(waqf));

  const prose = A.verseCheck(index, 'ذَهَبَ الْوَلَدُ إِلَى السُّوقِ مَعَ أَبِيهِ');
  ok('verseCheck: نثرٌ بين القوسين ⇒ ليس آية', prose.verdict === 'ليست في المصحف' || prose.verdict === 'تشبه آيةً ولا تطابقها', show(prose));

  const r1 = A.verseCheck(index, 'ٱلرَّحْمَٰنِ ٱلرَّحِيمِ', 'الفاتحة: 3');
  ok('verseCheck: عبارةٌ في آيتين من سورةٍ واحدة تُطلب حيث أُحيلت (الفاتحة ٣ لا ١)', r1.where === '1:3' && r1.cite === 'مطابقة' && r1.verdict === 'مطابقة', show(r1));
  const r0 = A.verseCheck(index, 'ٱلرَّحْمَٰنِ ٱلرَّحِيمِ');
  ok('verseCheck: وبلا إحالةٍ أوّلُ مواضعها', r0.where === '1:1' && r0.cite === 'بلا إحالة', show(r0));
  const r2 = A.verseCheck(index, 'لَآ إِكْرَاهَ فِى ٱلدِّينِ', 'آل عمران: 109');
  ok('verseCheck: آيةٌ أُحيلت إلى غير سورتها ⇒ «السورةُ تخالف» وموضعُها الحقّ', r2.where === '2:256' && r2.cite === 'السورةُ تخالف', show(r2));
  const r3 = A.verseCheck(index, 'لَآ إِكْرَاهَ فِى ٱلدِّينِ', 'البقرة: 255');
  ok('verseCheck: في سورتها وبغير رقمها ⇒ «رقمُ الآية يخالف»', r3.where === '2:256' && r3.cite === 'رقمُ الآية يخالف', show(r3));
  const r4 = A.verseCheck(index, 'ذَهَبَ الْوَلَدُ إِلَى السُّوقِ', 'البقرة: 255');
  ok('verseCheck: ما لم يُعرف وله إحالة ⇒ نصُّ الآية المُحال إليها عونٌ للمراجع، ولا حكمَ على الإحالة',
     r4.where.includes('2:255') && r4.mushaf.split(' ').length === 50 && r4.cite === 'لا يُحكم: الآيةُ لم تُعرف', show(r4));
  const r5 = A.verseCheck(index, 'قُلْ هُوَ اْللَّهُ أَحَدٌ', 'الإخلاص: 1');
  ok('verseCheck: التشكيلُ التعليميّ داخل القوسين يُعدّ (كلمةٌ واحدة) · والحروفُ حروفُ المصحف ⇒ يُستبدل آليّاً', r5.teach === 1 && r5.safe === 'نعم', show(r5));
  ok('verseCheck: والإملاءُ الحديثُ لـ2:255 حروفُه تختلف (الحيّ/الحىّ سواء، والألفاتُ لا تُعدّ) ⇒ يُستبدل', imlai.safe === 'نعم', show(imlai));

  const grams = A.ngramIndex(index);
  const spans = A.unmarkedSpans(grams, 'قَالَ الرَّجُلُ: لَا إِلَهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ. ثُمَّ ذَهَبَ.');
  ok('unmarkedSpans: ألفاظُ آيةٍ في النثر بلا قوسين تُعرف بموضعها', spans.length === 1 && spans[0].where === '2:255', show(spans));
  ok('unmarkedSpans: وما بين القوسين لا يُعدّ', A.unmarkedSpans(grams, 'قَالَ: ﴿لَا إِلَهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ﴾.').length === 0);
  ok('unmarkedSpans: والنثرُ الخالص لا شيء', A.unmarkedSpans(grams, 'ذَهَبَ الْوَلَدُ إِلَى السُّوقِ مَعَ أَبِيهِ صَبَاحًا').length === 0);
}

/* «قال الله» بلا آية */
ok('saysWithoutVerse: «قَالَ اللَّهُ:» تليها آية ⇒ لا شيء', A.saysWithoutVerse('قَالَ اللَّهُ: ﴿تَرْمِيهِم﴾ [الفيل: 4].').length === 0);
ok('saysWithoutVerse: «قَالَ اللَّهُ تَعَالَى» بلا آية ⇒ تُعرض', A.saysWithoutVerse('قَالَ اللَّهُ تَعَالَى إِنَّهُ يُحِبُّ الصَّادِقِينَ.').length === 1);
ok('saysWithoutVerse: «فَقَالَ تَعَالَى» بلا آية ⇒ تُعرض', A.saysWithoutVerse('فَقَالَ تَعَالَى لَهُمْ كُونُوا').length === 1);
ok('saysWithoutVerse: «قَالَ الرَّجُلُ» لا شيء', A.saysWithoutVerse('قَالَ الرَّجُلُ: شُكْرًا.').length === 0);

/* الأسماءُ والمقاييس */
ok('namesIn: «أَيُّوبُ عَلَيْهِ السَّلَامُ» ⇒ ايوب', show(A.namesIn('أَيُّوبُ عَلَيْهِ السَّلَامُ وَعَظِيمُ الصَّبْرِ')) === show(['ايوب']));
ok('namesIn: «إِبْرَاْهِيْمُ وَإِسْمَاْعِيْلُ» ⇒ الاثنان', show(A.namesIn('إِبْرَاْهِيْمُ وَإِسْمَاْعِيْلُ وَبِنَاْءُ اْلْكَعْبَةِ')) === show(['ابراهيم', 'اسماعيل']));
ok('namesIn: «عِيْسَىْ» و«مُوْسَىْ»', show(A.namesIn('عِيْسَىْ وَمُوْسَىْ')) === show(['عيسي', 'موسي']));
{
  const m = A.measures('ذَهَبَ الْوَلَدُ. قَالَ: ﴿قُلْ هُوَ ٱللَّهُ أَحَدٌ﴾ [الإخلاص: 1].\n\nانْتَهَى');
  ok('measures: الآيةُ تُقرأ فتُعدّ، والإحالةُ لا', m.words === 8 && m.sentences === 3, show(m));
}

console.log(`\n${bad ? '❌' : '✅'} ${n - bad} من ${n}`);
process.exit(bad ? 1 : 0);
