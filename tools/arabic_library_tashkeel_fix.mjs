/* ══════════════════════════════════════════════════════════
   بيان — tools/arabic_library_tashkeel_fix.mjs · الدفعة 404: قاعدةُ التشكيل في نصوص المكتبة العربيّة — البنودُ التي لا اجتهادَ فيها

   حكمُ المالك (٨ ديسمبر): «أصلح مسألة الحركات حسب المتفق عليه في جميع النصوص» — والمتّفقُ عليه قاعدةُ §٢-ب (ع١٠).
   هذه الدفعةُ تحذف ما تحذفه القاعدة ولا تضيف شيئاً (`arabic_library_tashkeel_rules.mjs`): ② ③ ④ ⑤ والعلامةَ المكرّرة.
   وما تضيفه القاعدة (① كلُّ حرفٍ بحركته) اجتهادٌ لغويٌّ يُراجَع — دفعةٌ بعدها.
   ومعها مقطعا اختبار 2979 · 2988: نسختان قديمتان من الكتاب (حروفُهما حروفُه، والفرقُ حركاتٌ ومسافات) ⇐ تُحفظان في
   `passage_history` وتُفرَّغان فيقرأ الاختبارُ الكتاب (كما في `394`).

   يقرأ: `.tts-compare/audit/arabic-books-404.json` — الكتبُ الحيّة بعد `403` (بصمتُها المجمَّعة = القاعدة: `aaf1a0d7…`).
   يكتب: `sql/404_arabic_library_tashkeel_rules_fix.sql` · `.tts-compare/404_….dry.sql` · `.tts-compare/tashkeel-rules-before-after.md`.

   🔒 البراهين (وإلّا لا يُكتب ملفّ): الحروفُ هي هي في كلّ كتاب · ما بين ﴿ ﴾ بايتاً ببايت · الإحالاتُ تُقرأ كما كانت ·
      لا يبقى ② ③ ④ في النثر · ولا يزيد حرفٌ عارٍ · والتطويلُ الباقي لحرفٍ وحده أو لشكل.
   🔒 وفي القاعدة: بصمةُ كلّ نصٍّ قبلُ = ما قِيس، ثمّ يُطبَّق النمطُ نفسُه هناك وبصمةُ الناتج = بصمتُه هنا، وإلّا لا يُكتب شيء.
   ══════════════════════════════════════════════════════════ */
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as T from './arabic_library_tashkeel_rules.mjs';
import * as A from './arabic_library_audit.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const md5 = s => createHash('md5').update(s, 'utf8').digest('hex');
const books = JSON.parse(readFileSync(join(ROOT, '.tts-compare/audit/arabic-books-404.json'), 'utf8'));
const LIVE = 'aaf1a0d7d7bbd9d7eec85a16576cb27b';
const combined = md5(books.map(b => `${b.id} ${md5(b.body)}`).join('\n'));
if(combined !== LIVE) throw new Error(`اللقطةُ ليست القاعدةَ الحيّة (${combined})`);

const forms = T.waslForms(books.map(b => b.body));
const R = T.rules(forms);
const skel = s => s.normalize('NFC').replace(/[ً-ْٰـ]/g, '').replace(/ٱ/g, 'ا');
const words = s => s.match(/[ء-ْٰٱـ]+/g) ?? [];
const fails = [], plan = [], review = R.map(r => ({ r, n: 0, books: new Set(), forms: new Map() }));

for(const b of books){
  const out = b.body.split(/(﴿[^﴾]*﴾)/).map((seg, i) => {
    if(i % 2) return seg;
    return R.reduce((s, r, k) => {
      const next = T.applyRule(r, s);
      if(next !== s){
        const v = review[k]; v.n += [...s.matchAll(new RegExp(r.re, 'gu'))].length; v.books.add(b.id);
        const wb = words(s), wa = words(next);
        if(wb.length !== wa.length) fails.push(`${b.id}: «${r.name}» غيّر عددَ الكلمات`);
        else wb.forEach((w, j) => { if(w !== wa[j]){ const key = `${w} ⇐ ${wa[j]}`; v.forms.set(key, (v.forms.get(key) ?? 0) + 1); } });
      }
      return next;
    }, seg);
  });
  const now = out.join('');
  if(now !== T.normalize(b.body, R)) fails.push(`${b.id}: الطريقان مختلفان`);
  if(skel(now) !== skel(b.body)) fails.push(`${b.id}: تغيّرت الحروف`);
  if((b.body.match(/﴿[^﴾]*﴾/g) ?? []).join('|') !== (now.match(/﴿[^﴾]*﴾/g) ?? []).join('|')) fails.push(`${b.id}: مُسّ ما بين القوسين`);
  const cite = t => (t.match(/\[[^\]\n]*\]/g) ?? []).map(c => JSON.stringify(A.parseCite(c))).join('|');
  if(cite(b.body) !== cite(now)) fails.push(`${b.id}: تغيّرت قراءةُ إحالة`);
  const t0 = A.tashkeel(b.body), t1 = A.tashkeel(now);
  if(t1.madd || t1.shamsi || t1.wasl) fails.push(`${b.id}: بقي ②${t1.madd} ③${t1.shamsi} ④${t1.wasl}`);
  if(t1.bare > t0.bare) fails.push(`${b.id}: زادت الحروفُ العارية ${t0.bare} ⇐ ${t1.bare}`);
  for(const k of T.outside(now).match(/\S*ـ\S*/g) ?? [])
    if(words(k).filter(w => w.includes('ـ')).some(w => w.replace(/[ً-ْٰـ]/g, '').length > 1)) fails.push(`${b.id}: تطويلٌ باقٍ في «${k}»`);
  if(now !== b.body) plan.push({ lesson: b.id, level: `${b.level}·${b.tier}`, title: b.title, md5_old: md5(b.body), md5_new: md5(now),
                                  before: { madd: t0.madd, shamsi: t0.shamsi, wasl: t0.wasl, kashida: t0.kashida } });
}

/* المقطعان: بصمتُهما يومَ الفحص، وعددُ أسئلتهما الحيّة، والكتابُ الذي يقرآنه بعد الدفعة */
const PASSAGES = [{ id: 3812, quiz: 3085, lesson: 2979, md5: 'd30829d0881467a84741f1a4742d14d0', questions: 4 },
                  { id: 3821, quiz: 3094, lesson: 2988, md5: '61022a1c60869f22ac90ffad4cab9949', questions: 5 }];
for(const p of PASSAGES){
  const b = books.find(x => x.id === p.lesson);
  p.book = md5(T.normalize(b.body, R));
}

/* للمالك: كلُّ صورةٍ تغيّرت، بندًا بندًا */
const md = ['# الدفعة 404 · قاعدةُ التشكيل — البنودُ التي لا اجتهادَ فيها (قبل ⇐ بعد)', '',
  `الكتبُ التي تتغيّر: **${plan.length}** من ${books.length} · والحروفُ هي هي في كلّ كتاب · وما بين ﴿ ﴾ لا يُمسّ.`, ''];
for(const v of review){
  md.push(`## ${v.r.id} ${v.r.name} — ${v.n} موضعاً في ${v.books.size} كتاباً`, '');
  md.push([...v.forms.entries()].sort((a, b) => b[1] - a[1]).map(([w, n]) => `${w}${n > 1 ? ` ×${n}` : ''}`).join(' · ') || '—', '');
}
md.push('## الكتب', '', ...plan.map(p => `- ${p.lesson} · ${p.level} · ${p.title} — ② ${p.before.madd} · ③ ${p.before.shamsi} · ④ ${p.before.wasl} · ⑤ ${p.before.kashida}`));
writeFileSync(join(ROOT, '.tts-compare/tashkeel-rules-before-after.md'), md.join('\n') + '\n');

for(const v of review) console.log(`${v.r.id} ${v.r.name}: ${v.n} في ${v.books.size} كتاباً`);
console.log(`📖 تتغيّر ${plan.length} كتاباً · ✗ ${fails.length}`);
if(fails.length){ fails.forEach(f => console.log('  ✗', f)); process.exit(1); }

/* ── SQL ─────────────────────────────────────────────── */
const N = '404', TITLE = 'قاعدةُ التشكيل في نصوص المكتبة العربيّة — البنودُ التي لا اجتهادَ فيها (② حرفُ المدّ · ③ اللامُ الشمسيّة · ④ همزةُ الوصل · ⑤ التطويل) والعلامةُ المكرّرة، ومقطعا 2979 · 2988 يقرآن الكتاب — بحكم المالك';
const chain = T.sqlChain(R, 'm[2]');
const rows = plan.map(p => `(${p.lesson},'${p.md5_old}','${p.md5_new}')`);
const sql = dry => `/* ══════════════════════════════════════════════════════════
   ${N} · ${TITLE}
${dry ? '\n   ⚠️ تجربةٌ جافّة: ترفع استثناءً في آخرها فلا يُكتب شيء — ليست ملفَّ الكتابة.\n' : ''}
   لماذا: حكمُ المالك (ع١٠ · ٨ ديسمبر): «أصلح مسألة الحركات حسب المتفق عليه في جميع النصوص» — والمتّفقُ عليه قاعدةُ
   spec-arabic-library.md §٢-ب. وهذه الدفعةُ ما تحذفه القاعدةُ وحده (لا تضيف علامة، ولا تمسّ حرفاً):
     ② سكونُ حرف المدّ («قَاْلَ» ⇐ «قَالَ» · «فِيْ» ⇐ «فِي» · «نُوْحٌ» ⇐ «نُوحٌ») · ③ سكونُ اللام الشمسيّة («الْسَّلَامُ» ⇐ «السَّلَامُ») ·
     ④ علامةُ همزة الوصل («اْللَّهُ» ⇐ «اللَّهُ» · «اِسْتَمَرَّ» ⇐ «اسْتَمَرَّ» — والثانيةُ في ١٤ كلمةً قُرئت واحدةً واحدة) ·
     ⑤ التطويلُ داخلَ الكلمة («اللَّـهِ» ⇐ «اللَّهِ» — ويبقى «بِـ» وحدها وسطرُ الشكل) · والعلامةُ المكرّرة («آدََمُ» ⇐ «آدَمُ»).
   وما بين ﴿ ﴾ نصُّ المصحف لا يُمسّ (⑥). وما تضيفه القاعدة (① كلُّ حرفٍ بحركته) دفعةٌ بعدها.
   ${plan.length} كتاباً من ${books.length}. ومقطعا اختبار 2979 · 2988 نسختان قديمتان من الكتاب (حروفُهما حروفُه) ⇐ تُحفظان في
   passage_history وتُفرَّغان فيقرأ الاختبارُ الكتاب (كما في 394).

   🔒 لكلّ كتاب: بصمتُه قبلُ = ما قِيس · ثمّ تُطبَّق الأنماطُ نفسُها هنا خارج ﴿ ﴾ (بمحارف \\uXXXX لا تمسّها القناة)
      وبصمةُ الناتج = بصمتُه في الأداة (tools/arabic_library_tashkeel_fix.mjs) · وإلّا لا يُكتب شيء.
   ══════════════════════════════════════════════════════════ */
do $do$
declare
  r record; b text; v_new text; k int; nb int := 0; np int := 0;
begin
  for r in select * from (values
    ${rows.join(',\n    ')}
  ) v(l, o, n) loop
    select count(*) into k from items where lesson_id = r.l and kind = 'text';
    if k <> 1 then raise exception 'الكتاب %: موادُّ نصّه % لا واحدة — لا يُكتب شيء', r.l, k; end if;
    select i.body into b from items i where i.lesson_id = r.l and i.kind = 'text' for update;
    if md5(b) is distinct from r.o then raise exception 'الكتاب %: نصُّه تغيّر منذ القياس — لا يُكتب شيء', r.l; end if;
    select string_agg(coalesce(m[1], ${chain}), '' order by ord) into v_new
      from regexp_matches(b, '(\\uFD3F[^\\uFD3E]*\\uFD3E)|([^\\uFD3F]+)', 'g') with ordinality as t(m, ord);
    if md5(v_new) is distinct from r.n then raise exception 'الكتاب %: الناتجُ هنا غيرُ ما قِيس في الأداة — لا يُكتب شيء', r.l; end if;
    update items set body = v_new where lesson_id = r.l and kind = 'text';
    nb := nb + 1;
  end loop;
  if nb <> ${plan.length} then raise exception 'كُتب % كتاباً لا ${plan.length} — لا يُكتب شيء', nb; end if;

  /* المقطعان: يُحفظان ثمّ يُفرَّغان — وما يقرؤه الطالبُ بعدهما نصُّ الكتاب بعد هذه الدفعة */
  for r in select * from (values
    ${PASSAGES.map(p => `(${p.id},${p.quiz},'${p.md5}',${p.questions},'${p.book}')`).join(',\n    ')}
  ) v(id, quiz, o, q, book) loop
    select p.body into b from passages p where p.id = r.id and p.quiz_id = r.quiz for update;
    if not found then raise exception 'المقطع % (الاختبار %) لا يوجد — لا يُكتب شيء', r.id, r.quiz; end if;
    if md5(b) is distinct from r.o then raise exception 'المقطع %: نصُّه تغيّر منذ الفحص — لا يُكتب شيء', r.id; end if;
    select count(*) into k from questions q where q.passage_id = r.id and q.retired_at is null;
    if k <> r.q then raise exception 'المقطع %: أسئلتُه % لا % كما فُحصت — لا يُكتب شيء', r.id, k, r.q; end if;
    insert into passage_history (passage_id, title, body, media_url, kind, replaced_by)
    select p.id, p.title, p.body, p.media_url, p.kind, null from passages p where p.id = r.id;
    update passages set body = null where id = r.id;
    if (select md5(coalesce(p.body, library_book_text(p.quiz_id))) from passages p where p.id = r.id) is distinct from r.book then
      raise exception 'المقطع %: ما يقرؤه الطالبُ بعد التفريغ ليس نصَّ الكتاب — لا يُكتب شيء', r.id; end if;
    np := np + 1;
  end loop;

${dry ? `  raise exception '${N} · تجربةٌ جافّة — لم يُكتب شيء: % كتاباً على بصمة الناتج، و% مقطعين يقرآن الكتاب', nb, np;`
      : `  raise notice '${N} · % كتاباً على بصمة الناتج، و% مقطعين يقرآن الكتاب', nb, np;`}
end $do$;
${dry ? '' : `
insert into public.sql_log (n, title, applied_at)
values ('${N}', '${TITLE}', now())
on conflict (n) do update set applied_at = now();
`}`;
writeFileSync(join(ROOT, `sql/${N}_arabic_library_tashkeel_rules_fix.sql`), sql(false));
writeFileSync(join(ROOT, `.tts-compare/${N}_arabic_library_tashkeel_rules_fix.dry.sql`), sql(true));
writeFileSync(join(ROOT, '.tts-compare/audit/tashkeel-rules-404.json'), JSON.stringify({ forms, plan, passages: PASSAGES }, null, 1));
console.log(`🗄️ sql/${N}_arabic_library_tashkeel_rules_fix.sql · ${sql(false).length} حرفاً`);
