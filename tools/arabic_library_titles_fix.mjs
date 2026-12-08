/* ══════════════════════════════════════════════════════════
   عناوينُ المكتبة (ع٩ · ٧ ديسمبر) — طلبُ المالك: «نعم افحصها وراعي مقام الأنبياء في التسمية»،
   ثمّ على المقترح: «نعم، ولكن جمل (ج) احذفها بالكامل» ⇐ (أ) و(ب) وحدهما، ولا شيءَ من (ج).

   (أ) عنوانٌ لقصّةٍ غيرِ التي تحته ⇐ العنوانُ وسطرُ المصدر يتبعان النصَّ (وأسئلتُه تتبعه من قبل · قرار 278):
       2765 (داود) · 2811 (سليمان والنملة) · 3119 (زكريّا) · 3135 («رَجُلٌ صَالِحٌ» لا يُسمّى، ونبوّةُ عُزَيرٍ لم تثبت —
       «وَمَا أَدْرِي أَعُزَيْرٌ نَبِيٌّ هُوَ أَمْ لَا» · أبو داود 4674).
   (ب) نبيٌّ سُمّي في العنوان بلا تسليم ⇐ «عَلَيْهِ / عَلَيْهِمَا السَّلَامُ» بضبط عنوانه:
       2735 · 2818 (إسحاق) · 2740 · 2805 · 2819 (يحيى) · 2749 (نوح) · 2753 (إبراهيم) · 2773 (صالح).

   العنوانُ في القاعدة أربعُ نسخ: `lessons.title` · `items.title` (مادّةُ النصّ) · `quizzes.title` · `passages.title`
   (المقطعُ المفرَّغ، نصُّه نصُّ الكتاب) ⇐ تُكتب الأربعُ معاً، ويُحفظ عنوانُ المقطع القديم في `passage_history` (AGENTS §٤).
   ومعها `lessons.summary` حيث خالف النصّ.

   البراهين (وإلّا لا SQL): النسخُ الأربع اليومَ واحدةٌ وبصمتُها بصمةُ الملفّ الحيّ · العنوانُ الجديد بلا ملحوظةٍ من
   أداة الفحص (كلُّ نبيٍّ مسلَّمٌ عليه · ولا نبيَّ لا يُذكر في النصّ · ولا ثلاثُ كلماتٍ بلفظ آية) · سورُ سطر المصدر تلتقي
   بإحالات النصّ · ولا مقطعَ بنصٍّ قديم · ومحاكاةُ SQL على الملفّ الحيّ = الناتج.

   يقرأ: `audit/arabic-books.json` · `audit/library-summaries.json` · `audit/live-titles-398.json` (النسخُ الأربع وبصماتُها).
   ويكتب: `.tts-compare/titles-fix-before-after.md` (للمالك) · و`--sql=sql/398_….sql` حين تمرّ البراهينُ كلُّها.
   ══════════════════════════════════════════════════════════ */
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname, basename } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const A9 = join(ROOT, '.tts-compare/audit');
const T = await import(pathToFileURL(join(ROOT, 'supabase/functions/tts/core.js')));
const TT = await import(pathToFileURL(join(ROOT, 'tools/arabic_library_titles.mjs')));
const md5 = s => createHash('md5').update(s, 'utf8').digest('hex');
const b64 = s => Buffer.from(s, 'utf8').toString('base64');

export const TITLES = {
  /* (أ) */
  2765: { title: 'دَاوُدُ عَلَيْهِ السَّلَامُ وَالْحَدِيدُ اللَّيِّنُ', summary: 'سورة سبأ (10–11)، سورة الأنبياء (79–80)' },
  2811: { title: 'سُلَيْمَانُ عَلَيْهِ السَّلَامُ وَالنَّمْلَةُ الْحَكِيمَةُ', summary: 'سورة النمل (16–19)' },
  3119: { title: 'زَكَرِيَّا عَلَيْهِ السَّلَامُ وَالدُّعَاءُ الْمُسْتَجَابُ', summary: 'سورة آل عمران (38–41)، سورة مريم (2–15)' },
  3135: { title: 'الرَّجُلُ الصَّالِحُ وَآيَةُ الْإِحْيَاءِ بَعْدَ مِائَةِ عَامٍ' },
  /* (ب) */
  2735: { title: 'ضَيْفُ إِبْرَاهِيمَ الْمُكْرَمُونَ وَبِشَارَةُ إِسْحَاقَ عَلَيْهِمَا السَّلَامُ' },
  2818: { title: 'ضَيْفُ إِبْرَاهِيمَ وَبِشَارَةُ إِسْحَاقَ عَلَيْهِمَا السَّلَامُ' },
  2740: { title: 'زَكَرِيَّا وَبِشَارَةُ يَحْيَى عَلَيْهِمَا السَّلَامُ' },
  2805: { title: 'زَكَرِيَّاْ وَبِشَاْرَةُ اْلْمَلَاْئِكَةِ بِيَحْيَىْ عَلَيْهِمَا اْلْسَّلَاْمُ' },
  2819: { title: 'زَكَرِيَّا وَيَحْيَى عَلَيْهِمَا السَّلَامُ وَالْبِشَارَةُ فِي الْمِحْرَابِ' },
  2749: { title: 'سَفِيْنَةُ نُوْحٍ عَلَيْهِ السَّلَاْمُ وَنَجَاْةُ الْمُؤْمِنِيْنَ' },
  2753: { title: 'إِبْرَاْهِيْمُ وَإِسْمَاْعِيْلُ عَلَيْهِمَا اْلْسَّلَاْمُ وَبِنَاْءُ اْلْكَعْبَةِ' },   // عنوانُ 2756 بحرفه
  2773: { title: 'نَبِيُّ اللَّهِ صَالِحٌ عَلَيْهِ السَّلَامُ وَنَاقَةُ اللَّهِ الْمُبَارَكَةُ' },
};

export const WHY = {
  2765: '(أ) العنوانُ «إبراهيم والنار» والنصُّ وأسئلتُه الخمسة عن داود عليه السلام: تسبيحُ الجبال والطير، وإلانةُ الحديد، والدروع',
  2811: '(أ) العنوانُ «أيّوب» والنصُّ وأسئلتُه الخمسة عن سليمان عليه السلام والنملة («اْلْنَّمْلَةِ اْلْحَكِيْمَةِ» في النصّ وفي س29591)',
  3119: '(أ) العنوانُ «قوم سبأ» والنصُّ عن زكريّا عليه السلام ودعائه، وخاتمتُه: «إِنَّ الدُّعَاءَ الصَّادِقَ يَفْتَحُ أَبْوَابَ الْفَرَجِ»',
  3135: '(أ) العنوانُ «الْعُزَيْرُ عَلَيْهِ السَّلامُ» والنصُّ «رَجُلٌ صَالِحٌ» لا يُسمّى: القرآنُ لم يسمِّه، ونبوّةُ عُزَيرٍ لم تثبت (أبو داود 4674)',
  2735: '(ب) إبراهيمُ وإسحاقُ بلا تسليم', 2818: '(ب) إسحاقُ بلا تسليم', 2740: '(ب) يحيى بلا تسليم', 2805: '(ب) يحيى بلا تسليم',
  2819: '(ب) يحيى بلا تسليم', 2749: '(ب) نوحٌ بلا تسليم', 2753: '(ب) إبراهيمُ وإسماعيلُ بلا تسليم (فصار عنوانَ 2756 بحرفه)',
  2773: '(ب) «نَبِيُّ اللَّهِ صَالِحٌ» بلا تسليم',
};

/* نبيٌّ في العنوان لا يُسمّى في النصّ، وتسميتُه ثابتة — والعلّةُ مكتوبة */
export const NAMED_ELSEWHERE = {
  2818: { 'اسحاق': 'النصُّ «﴿…إِنَّا نُبَشِّرُكَ بِغُلَٰمٍ عَلِيمٖ﴾ [الحجر: 53]»، والغلامُ العليم إسحاقُ عليه السلام: «فَبَشَّرۡنَٰهَا بِإِسۡحَٰقَ» (هود 71) — وتسميتُه في العنوان قائمةٌ قبل 398 وأقرّها المالك' },
};

const arg = k => process.argv.find(a => a.startsWith(`--${k}=`))?.split('=').slice(1).join('=');

export function plan(){
  const books = new Map(JSON.parse(readFileSync(join(A9, 'arabic-books.json'), 'utf8')).map(b => [b.id, b]));
  const live = JSON.parse(readFileSync(join(A9, 'live-titles-398.json'), 'utf8'));
  const index = T.quranIndex(readFileSync(join(ROOT, '.tts-compare/quran/r2/quran-uthmani.txt'), 'utf8'), []);
  const V = [...index.verses].map(([k, raw]) => ({ k, sk: raw.map(T.quoteSkeleton) }));
  const fails = [], rows = [];
  const fail = m => fails.push(m);

  for(const [L0, d] of Object.entries(TITLES)){
    const lesson = +L0, b = books.get(lesson), mine = live.filter(r => r.lesson === lesson);
    const get = t => mine.filter(r => r.t === t);
    const les = get('lesson')[0], item = get('item:text'), quiz = get('quiz'), pas = get('passage'), sum = get('summary')[0];
    if(!b?.body || !les || item.length !== 1){ fail(`${lesson}: لا نصّ أو لا درس أو مادّةُ النصّ ليست واحدة`); continue; }
    /* النسخُ الأربع اليومَ واحدة، وهي عنوانُ الكتاب في التصدير */
    for(const r of [les, ...item, ...quiz, ...pas]) if(r.m !== les.m || md5(r.v) !== r.m) fail(`${lesson}: نسخةُ ${r.t} ${r.ref} غيرُ عنوان الدرس`);
    if(b.title !== les.v) fail(`${lesson}: عنوانُ التصدير غيرُ عنوان القاعدة`);
    if(quiz.length > 1) fail(`${lesson}: أكثرُ من اختبار`);
    const t = d.title.normalize('NFC');
    if(t !== d.title) fail(`${lesson}: العنوانُ الجديد ليس NFC`);
    if(t === les.v) fail(`${lesson}: العنوانُ لا يتغيّر`);
    /* العنوانُ الجديد بلا ملحوظة: التسليم · النبيُّ في النصّ · لفظُ آية */
    const bsk = ' ' + b.body.normalize('NFC').split(/[\s:،؛.!؟()«»\-–—]+/).map(T.skeleton).filter(Boolean).join(' ') + ' ';
    for(const x of TT.honor(t)){
      if(!x.ok) fail(`${lesson}: «${x.n}» ${x.why}`);
      if(!x.why?.startsWith('اسمُ') && !bsk.includes(x.n) && !NAMED_ELSEWHERE[lesson]?.[x.n]) fail(`${lesson}: «${x.n}» في العنوان ولا يُذكر في النصّ`);
    }
    for(const h of TT.quranRuns(t, V)) fail(`${lesson}: «${h.words}» ${h.n} كلماتٍ بلفظ آية (${h.k})`);
    /* سطرُ المصدر يلتقي بإحالات النصّ */
    const S = d.summary ?? sum?.v ?? '';
    const sk = s => T.skeleton(s).replace(/^ال/, '').replace(/ة$/, 'ه');
    const sSur = new Set([...S.matchAll(/سورة\s+([^\s(:،0-9]+(?:\s[^\s(:،0-9]+)?)/g)].map(m => sk(m[1])));
    const bSur = new Set([...b.body.matchAll(/\[([^\]:]+):\s*[\d٠-٩]/g)].map(m => sk(m[1])));
    if(bSur.size && ![...bSur].some(x => sSur.has(x))) fail(`${lesson}: سطرُ المصدر «${S}» لا يلتقي بإحالات النصّ (${[...bSur].join('، ')})`);
    if(d.summary && (!sum || d.summary === sum.v)) fail(`${lesson}: سطرُ المصدر لا يوجد أو لا يتغيّر`);
    rows.push({ lesson, level: b.level, item: item[0].ref, quiz: quiz[0]?.ref ?? null, passages: pas.map(p => p.ref),
                old: les.v, md5_old: les.m, now: t, md5_new: md5(t),
                s_old: d.summary ? sum.v : null, s_md5_old: d.summary ? sum.m : null, s_now: d.summary ?? null, s_md5_new: d.summary ? md5(d.summary) : null });
  }
  /* لا عنوانان جديدان متطابقان إلّا ما قُصد (2753 = 2756) */
  const all = [...books.values()].map(b => [b.id, TITLES[b.id]?.title ?? b.title]);
  for(const r of rows){ const same = all.filter(([id, t]) => id !== r.lesson && t === r.now).map(([id]) => id);
    if(same.length && !(r.lesson === 2753 && same.join() === '2756')) fail(`${r.lesson}: عنوانُه الجديد عنوانُ ${same.join('، ')}`); }

  /* محاكاةُ SQL على الملفّ الحيّ */
  for(const r of rows){
    const sim = Buffer.from(b64(r.now), 'base64').toString('utf8');
    if(md5(sim) !== r.md5_new) fail(`${r.lesson}: المحاكاةُ غيرُ ما قِيس`);
    if(r.s_now && md5(Buffer.from(b64(r.s_now), 'base64').toString('utf8')) !== r.s_md5_new) fail(`${r.lesson}: محاكاةُ المصدر غيرُ ما قِيس`);
  }
  return { rows, fails };
}

function sqlFile({ rows, n, day }){
  const payload = rows.map(r => JSON.stringify({ lesson: r.lesson, item: r.item, quiz: r.quiz, passages: r.passages,
    md5_old: r.md5_old, md5_new: r.md5_new, b: b64(r.now),
    s_md5_old: r.s_md5_old, s_md5_new: r.s_md5_new, s: r.s_now ? b64(r.s_now) : null }));
  const ids = rows.map(r => r.lesson).sort((a, b) => a - b);
  const A = rows.filter(r => WHY[r.lesson].startsWith('(أ)')).map(r => r.lesson), B = rows.filter(r => WHY[r.lesson].startsWith('(ب)')).map(r => r.lesson);
  return `/* ══════════════════════════════════════════════════════════
   ${n} · مكتبة بيان: العنوانُ يتبع النصَّ الذي تحته، وكلُّ نبيٍّ يُسمّى فيه يُسلَّم عليه

   لماذا: طلبُ المالك (ع٩ · ٧ ديسمبر): «نعم افحصها وراعي مقام الأنبياء في التسمية»، ثمّ على المقترح:
   «نعم، ولكن جمل (ج) احذفها بالكامل» ⇐ (أ) و(ب) وحدهما.
   (أ) ${A.length} عناوين لقصّةٍ غيرِ التي تحتها (${A.join(' · ')}) ⇐ العنوانُ وسطرُ المصدر يتبعان النصَّ وأسئلتَه، و3135
       لا يسمّي «الرَّجُلَ الصَّالِحَ» ولا يُثبت له نبوّةً (القرآنُ لم يسمِّه · أبو داود 4674).
   (ب) ${B.length} عناوين سُمّي فيها نبيٌّ بلا تسليم (${B.join(' · ')}) ⇐ «عَلَيْهِ / عَلَيْهِمَا السَّلَامُ» بضبط عنوانه.
   ما يُكتب: العنوانُ في نسخه الأربع معاً — الدرس · مادّةُ النصّ · الاختبار · المقطعُ المفرَّغ — ويُحفظ عنوانُ المقطع
   القديم في passage_history · وسطرُ المصدر في 2765 · 2811 · 3119.
   والسببُ لكلّ كتابٍ في tools/arabic_library_titles_fix.mjs (WHY) · والفحصُ في tools/arabic_library_titles.mjs.

   🔒 حرّاس: كلُّ نسخةٍ بصمتُها بصمةُ يوم الفحص أو بصمةُ الناتج، وإلّا لا يُكتب شيء · وبعد الكتابة النسخُ الأربع = الناتج.
   ♻️ يُعاد تشغيلُه: ما صار ناتجاً يُتجاوز، ولا يُحفظ في السجلّ مرّتين.
   (${day})
   ══════════════════════════════════════════════════════════ */

do $do$
declare
  r record; t text; s text; c text; pr record; nl int := 0; nk int := 0; nh int := 0; ns int := 0; v_bad text;
begin
  if exists (select 1 from lessons where id = any(array[${ids.join(',')}]::bigint[]) and (pass_mark is null or pass_mark < 80)) then
    raise exception 'حدُّ الإنجاز في أحد الكتب دون ٨٠ — حارسُه يرفض التحديث · لا يُكتب شيء'; end if;
  if exists (select 1 from passages p join items i on i.quiz_id = p.quiz_id
              where i.lesson_id = any(array[${ids.join(',')}]::bigint[]) and p.body is not null) then
    raise exception 'مقطعٌ بنصٍّ قديم في أحد الكتب — لا يُكتب شيء'; end if;

  for r in select * from jsonb_to_recordset($kf$[
  ${payload.join(',\n  ')}
]$kf$::jsonb)
             as x(lesson bigint, item bigint, quiz bigint, passages jsonb, md5_old text, md5_new text, b text,
                  s_md5_old text, s_md5_new text, s text)
  loop
    t := convert_from(decode(r.b, 'base64'), 'UTF8');
    if md5(t) <> r.md5_new then raise exception 'الدرس %: العنوانُ في الحمولة غيرُ ما قِيس — لا يُكتب شيء', r.lesson; end if;

    /* ① الدرس */
    select l.title into c from lessons l where l.id = r.lesson for update;
    if not found then raise exception 'الدرس % لا يوجد', r.lesson; end if;
    if md5(c) is distinct from r.md5_new then
      if md5(c) is distinct from r.md5_old then raise exception 'الدرس %: عنوانُه تغيّر منذ الفحص — لا يُكتب شيء', r.lesson; end if;
      update lessons set title = t where id = r.lesson; nl := nl + 1;
    end if;
    if r.s is not null then
      s := convert_from(decode(r.s, 'base64'), 'UTF8');
      if md5(s) <> r.s_md5_new then raise exception 'الدرس %: المصدرُ في الحمولة غيرُ ما قِيس', r.lesson; end if;
      select l.summary into c from lessons l where l.id = r.lesson;
      if md5(c) is distinct from r.s_md5_new then
        if md5(c) is distinct from r.s_md5_old then raise exception 'الدرس %: سطرُ المصدر تغيّر منذ الفحص — لا يُكتب شيء', r.lesson; end if;
        update lessons set summary = s where id = r.lesson; ns := ns + 1;
      end if;
    end if;

    /* ② مادّةُ النصّ */
    select i.title into c from items i where i.id = r.item and i.lesson_id = r.lesson and i.kind = 'text' for update;
    if not found then raise exception 'الدرس %: مادّةُ النصّ % لا توجد', r.lesson, r.item; end if;
    if md5(c) is distinct from r.md5_new then
      if md5(c) is distinct from r.md5_old then raise exception 'الدرس %: عنوانُ مادّة النصّ تغيّر — لا يُكتب شيء', r.lesson; end if;
      update items set title = t where id = r.item; nk := nk + 1;
    end if;

    /* ③ الاختبار ④ المقطع */
    if r.quiz is not null then
      if not exists (select 1 from items i where i.lesson_id = r.lesson and i.quiz_id = r.quiz) then
        raise exception 'الدرس %: الاختبارُ % ليس منه', r.lesson, r.quiz; end if;
      select q.title into c from quizzes q where q.id = r.quiz for update;
      if md5(c) is distinct from r.md5_new then
        if md5(c) is distinct from r.md5_old then raise exception 'الدرس %: عنوانُ الاختبار تغيّر — لا يُكتب شيء', r.lesson; end if;
        update quizzes set title = t where id = r.quiz; nk := nk + 1;
      end if;
      if (select count(*) from passages x where x.quiz_id = r.quiz) <> jsonb_array_length(r.passages) then
        raise exception 'الدرس %: مقاطعُ الاختبار غيرُ ما فُحص — لا يُكتب شيء', r.lesson; end if;
      for pr in select x.* from passages x where x.quiz_id = r.quiz
                  and x.id in (select (e)::bigint from jsonb_array_elements_text(r.passages) e) for update
      loop
        if md5(pr.title) is distinct from r.md5_new then
          if md5(pr.title) is distinct from r.md5_old then raise exception 'المقطع %: عنوانُه تغيّر — لا يُكتب شيء', pr.id; end if;
          insert into passage_history (passage_id, title, body, media_url, kind, replaced_by)
          values (pr.id, pr.title, pr.body, pr.media_url, pr.kind, null);
          update passages set title = t where id = pr.id; nh := nh + 1;
        end if;
      end loop;
    end if;
  end loop;

  /* بعد الكتابة: النسخُ الأربع واحدة، وهي الناتج */
  select string_agg(x, ' · ') into v_bad from (
    select l.id || ' ' || z.k x
      from lessons l
      cross join lateral (select 'مادّةُ النصّ' k, i.title v from items i where i.lesson_id = l.id and i.kind = 'text'
                          union all select 'الاختبار', q.title from items i join quizzes q on q.id = i.quiz_id where i.lesson_id = l.id
                          union all select 'المقطع', p.title from items i join passages p on p.quiz_id = i.quiz_id where i.lesson_id = l.id) z
     where l.id = any(array[${ids.join(',')}]::bigint[]) and z.v is distinct from l.title
  ) g;
  if v_bad is not null then raise exception 'نسخُ العنوان لا تتّفق — لا يُكتب شيء: %', v_bad; end if;
  if (select md5(string_agg(l.id || '|' || l.title || '|' || coalesce(l.summary, ''), E'\\n' order by l.id)) from lessons l
       where l.id = any(array[${ids.join(',')}]::bigint[])) <> '${md5(SUMMARY_JOIN(rows))}' then
    raise exception 'العناوينُ وسطورُ المصدر بعد الكتابة غيرُ ما قِيس — لا يُكتب شيء'; end if;
  raise notice '${n} · الدروس % · مادّةُ النصّ والاختبار % · المقاطع % (حُفظ القديمُ في السجلّ) · سطورُ المصدر %', nl, nk, nh, ns;
end $do$;

insert into public.sql_log (n, title, applied_at)
values ('${n}', 'مكتبة بيان: العنوانُ يتبع النصَّ الذي تحته (2765 · 2811 · 3119 · 3135)، وكلُّ نبيٍّ يُسمّى فيه يُسلَّم عليه', now())
on conflict (n) do update set applied_at = now();
`;
}

let LIVE_SUMMARY = null;
function SUMMARY_JOIN(rows){
  return [...rows].sort((a, b) => a.lesson - b.lesson)
    .map(r => `${r.lesson}|${r.now}|${r.s_now ?? LIVE_SUMMARY.get(r.lesson) ?? ''}`).join('\n');
}

export async function main(){
  const { rows, fails } = plan();
  LIVE_SUMMARY = new Map(JSON.parse(readFileSync(join(A9, 'live-titles-398.json'), 'utf8')).filter(r => r.t === 'summary').map(r => [r.lesson, r.v]));
  const md = ['# عناوينُ المكتبة — قبل وبعد', '',
    'طلبُ المالك: «نعم افحصها وراعي مقام الأنبياء في التسمية»، ثمّ «نعم، ولكن جمل (ج) احذفها بالكامل» ⇐ (أ) و(ب) وحدهما.', '',
    'يُكتب العنوانُ في نسخه الأربع معاً: الدرس · مادّةُ النصّ · الاختبار · المقطع (ويُحفظ القديمُ في سجلّه).', ''];
  for(const [h, k] of [['## (أ) العنوانُ يتبع النصَّ الذي تحته', '(أ)'], ['## (ب) التسليمُ على الأنبياء في العنوان', '(ب)']]){
    md.push(h, '');
    for(const r of rows.filter(r => WHY[r.lesson].startsWith(k))){
      md.push(`**${r.lesson}** · ${r.level} — ${WHY[r.lesson].replace(/^\(.\) /, '')}`, '',
              `- قبل: ${r.old}`, `- بعد: **${r.now}**`);
      if(r.s_now) md.push(`- سطرُ المصدر: ${r.s_old} ⇐ **${r.s_now}**`);
      md.push('');
    }
  }
  md.push('## ولا يُكتب شيءٌ من (ج)', '', '3121 · 3125 · 3120 · 3132 تبقى عناوينُها كما هي.', '');
  writeFileSync(join(ROOT, '.tts-compare/titles-fix-before-after.md'), md.join('\n'));
  console.log(`📖 العناوين ${rows.length} · (أ) ${rows.filter(r => WHY[r.lesson].startsWith('(أ)')).length} · (ب) ${rows.filter(r => WHY[r.lesson].startsWith('(ب)')).length} · سطورُ المصدر ${rows.filter(r => r.s_now).length} · المقاطع ${rows.reduce((a, r) => a + r.passages.length, 0)}`);
  if(fails.length){ fails.forEach(f => console.log('❌', f)); console.log(`\n❌ ${fails.length} — لا SQL`); process.exitCode = 1; return; }
  const out = arg('sql');
  if(out){
    const n = basename(out).match(/^(\d+)_/)?.[1], day = new Date().toISOString().slice(0, 10);
    writeFileSync(join(ROOT, out), sqlFile({ rows, n, day }));
    console.log(`🗄️  ${out} — لا يُشغَّل إلا بإذن المالك`);
  }
  console.log('\n✅ البراهينُ كلُّها مرّت');
}

if(process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
