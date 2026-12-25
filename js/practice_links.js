/* ══════════════════════════════════════════════════════════
   بيان — practice_links.js  ·  جانبُ المعلّم من جلسات التدرّب

   صندوقٌ واحد يخدم الاختبارَ والرزمة معاً — والنمطُ وسيطٌ لا
   نسختان. ونسختان تتفارقان عند أوّل إصلاح، وهو داءُ هذا المشروع
   المسجَّل (KEYED في 114 · F_KIND · L_MATCH/L_CLOZE).

   🔑 والرابط **لا يشترط نشراً**: النشرُ يُدخل الاختبارَ البوّابةَ
      والدرجة، وهذه جلسةٌ لا تُقيَّم. لكنّ حالَ الأصل يُقال صراحةً
      قبل التوليد — **فاللقطةُ تُجمَّد على ما هو عليه الآن**، ومن
      ولّد رابطاً لمسودّةٍ يجب أن يعرف أنّه جمّد مسودّة.
   ══════════════════════════════════════════════════════════ */
import * as api from './api.js';
import { toast, esc, AR, N, plainErr } from './ui.js';

const DAYS = [
  [1,  'يوم واحد'], [7,  'أسبوع'], [14, 'أسبوعان'],
  [30, 'شهر'],      [90, 'ثلاثة أشهر']
];

/* 🔑 العنوانُ يُبنى من الصفحة الحاضرة لا من ثابتٍ مكتوب: المنصّة
   تعمل على GitHub Pages وعلى خادمٍ محلّيّ، وثابتٌ هنا يُنتج روابط
   تشير إلى موضعٍ آخر في إحداهما — وبصمت. */
export const practiceUrl = token =>
  location.origin + location.pathname.replace(/index\.html$/, '') + '#/t/' + token;

/* 🆕 b302 · `en` لمحرّر البطاقات في مادّةٍ إنجليزيّة: «طالما المادة تنتمي لعائلة english
   اجعل لغة العرض فيه باللغة الانجليزية». الصندوقُ كلُّه بالإنجليزيّة ومن اليسار، وبلا العَلَم
   فالعربيُّ بحرفه (ويستدعيه محرّرُ الاختبار بلا عَلَم). */
const EN_DAYS = { 1: 'One day', 7: 'One week', 14: 'Two weeks', 30: 'One month', 90: 'Three months' };
const enN = (v, one, many) => `${v} ${Number(v) === 1 ? one : many}`;

const when = (iso, en = false) => {
  try { return new Date(iso).toLocaleDateString(en ? 'en-GB' : 'ar-EG',
    { year:'numeric', month:'long', day:'numeric' }); }
  catch { return '—'; }
};


/* ═══════════ الصندوق ═══════════
   opts = { kind:'quiz'|'cards'|'lesson_cards'|'strand_cards'|'subject_cards', source, title, note }
   🆕 b347 · وكلُّ ما ليس 'quiz' بطاقاتٌ في العدّ: كان الشرطُ `=== 'cards'` فعُدّت بطاقاتُ رابط الدرس والفرع «أسئلة»،
   ونوعُ المادّة (٥ج · 472) كان سيلحق بها. */

export function practiceLinkBox({ kind, source, title, note, en = false }){
  const tr = (ar, e) => en ? e : ar;
  const box = document.createElement('div');
  box.className = 'modal';
  if(en){ box.dir = 'ltr'; box.lang = 'en'; }
  box.innerHTML = `
    <div class="card" style="max-width:560px;margin:auto">
      <div class="ed-t" style="margin-bottom:6px">${tr('رابط تدرّب', 'Practice link')}</div>
      <div class="line">${en
        ? `Anyone with the link practises <b>without an account</b> and gets a full diagnosis.
        There is no assessment, no grade and no learning record.`
        : `من يملك الرابط يتدرّب <b>بلا حساب</b> ويأخذ تشخيصاً كاملاً —
        ولا تقييم ولا درجة ولا سجلّ تعلّم يترتّب عليه.`}</div>
      <div class="line" dir="auto" style="margin-top:8px;color:var(--text)">
        ${esc(title || '')}</div>
      ${note ? `<div class="eq-hint" style="margin:8px 0 0">${esc(note)}</div>` : ''}

      <label class="fl" style="margin-top:16px">${tr('مدّة الصلاحية', 'Valid for')}</label>
      <select id="pl_d">${DAYS.map(([v,t],i) =>
        `<option value="${v}" ${i===2?'selected':''}>${en ? EN_DAYS[v] : t}</option>`).join("")}</select>
      <div class="eq-hint" style="margin-top:6px">${en
        ? `Set it now; it cannot be changed later, and the link stops by itself.`
        : `
        تُحدَّد الآن ولا تُعدَّل بعدها — والرابط يتوقّف من نفسه.`}</div>

      <div id="pl_out" style="margin-top:16px"></div>

      <div class="nav" style="margin-top:18px">
        <button class="btn primary" id="pl_go">${tr('ولّد الرابط', 'Make the link')}</button>
        <button class="btn ghost" id="pl_x">${tr('إغلاق', 'Close')}</button>
      </div>

      <div id="pl_list" style="margin-top:18px"></div>
    </div>`;
  document.body.appendChild(box);

  const $ = id => box.querySelector('#' + id);
  $('pl_x').onclick = () => box.remove();

  $('pl_go').onclick = async e => {
    const b = e.currentTarget; if(b.disabled) return;
    b.disabled = true; b.textContent = '…';

    const { data, error } = await api.createPractice(kind, source, +$('pl_d').value);
    b.disabled = false; b.textContent = tr('ولّد الرابط', 'Make the link');

    if(error){ toast(error.message); return; }
    if(!data?.ok){ toast(data?.error || tr('تعذّر التوليد', 'Could not make the link')); return; }

    $('pl_out').innerHTML = result(data, en);
    wireCopy($, data.token, en);
    list($, kind, source, en);
  };

  list($, kind, source, en);
  return box;
}


/* ═══════════ ناتجُ التوليد ═══════════
   ⚠️ والمقاليُّ والشفهيُّ المستبعَدان (`skipped_essay` يعدّهما معاً منذ 435) يُقال عددُهما هنا لا في سجلٍّ يُقرأ بعد شهر:
      المعلّم ولّد رابطاً ظنَّه كاملاً، والنقصُ يُرى أو يُصدَّق. */
const result = (d, en = false) => en ? `
  <div class="rev ok">
    <span class="tag ok">Ready</span>
    <div class="line">${d.kind !== 'quiz' ? enN(d.count, 'card', 'cards') : enN(d.count, 'question', 'questions')} ·
      valid until ${esc(when(d.expires_at, true))}</div>
    ${d.skipped_essay > 0 ? `<div class="line" style="margin-top:6px">
      ⚠️ ${enN(d.skipped_essay, 'essay or spoken question was', 'essay or spoken questions were')} left out: nothing marks them
      automatically, and no one reads or hears an anonymous visitor's answer.</div>` : ''}
    <input id="pl_u" dir="ltr" readonly value="${esc(practiceUrl(d.token))}"
           style="margin-top:10px">
    <div class="nav" style="margin-top:10px">
      <button class="btn ghost" id="pl_c">Copy the link</button>
    </div>
  </div>` : `
  <div class="rev ok">
    <span class="tag ok">جاهز</span>
    <div class="line">${d.kind !== 'quiz'
      ? N(d.count,'بطاقة','بطاقتان','بطاقات','بطاقة')
      : N(d.count,'سؤال','سؤالان','أسئلة','سؤالاً')} ·
      صالح حتى ${esc(when(d.expires_at))}</div>
    ${d.skipped_essay > 0 ? `<div class="line" style="margin-top:6px">
      ⚠️ استُبعدت الأسئلة المقالية والشفهية (${AR(d.skipped_essay)}): لا مصحِّح آليّاً لها،
      ولا يقرأ أحد إجابة زائر مجهول ولا يسمعها.</div>` : ''}
    <input id="pl_u" dir="ltr" readonly value="${esc(practiceUrl(d.token))}"
           style="margin-top:10px">
    <div class="nav" style="margin-top:10px">
      <button class="btn ghost" id="pl_c">نسخ الرابط</button>
    </div>
  </div>`;

/* النسخُ قد يُرفض (سياقٌ غير آمن · إذنٌ محجوب) — فالحقلُ يبقى ظاهراً
   محدَّداً ليُنسخ باليد. ووعدٌ مرفوضٌ بلا إمساكٍ يمرّ صامتاً. */
function wireCopy($, token, en = false){
  const btn = $('pl_c'), inp = $('pl_u');
  if(!btn) return;
  btn.onclick = async () => {
    inp.select();
    try {
      await navigator.clipboard.writeText(practiceUrl(token));
      toast(en ? 'Link copied' : 'نُسخ الرابط');
    } catch {
      toast(en ? 'Could not copy automatically. The link is selected, so copy it' : 'تعذّر النسخ تلقائياً — الرابط محدَّد فانسخه');
    }
  };
}


/* ═══════════ روابطُ هذا المصدر ═══════════
   🔑 وتُصفّى على (النمط · المصدر) لا تُعرض كلُّها: المعلّم واقفٌ على
      اختبارٍ بعينه، وقائمةٌ بكلّ روابطه تُقرأ فهرساً لا سياقاً. */
async function list($, kind, source, en = false){
  const host = $('pl_list'); if(!host) return;
  const { data, error } = await api.myPractice();
  if(error){ host.innerHTML = `<div class="eq-hint">${esc(plainErr(error))}</div>`; return; }

  const mine = (data || []).filter(s =>
    s.kind === kind && String(s.source_id) === String(source));
  if(!mine.length){ host.innerHTML = ''; return; }

  if(en){ host.innerHTML = `
    <div class="ed-t" style="margin-bottom:8px">Links for this deck</div>
    ${mine.map(s => `
      <div class="rev ${s.live ? 'ok' : 'no'}">
        <span class="tag ${s.live ? 'ok' : 'no'}">${s.live ? 'Live' : 'Expired'}</span>
        <div class="line">${s.kind !== 'quiz' ? enN(s.count, 'card', 'cards') : enN(s.count, 'question', 'questions')} ·
          ${s.live ? `until ${esc(when(s.expires_at, true))}` : `expired ${esc(when(s.expires_at, true))}`} ·
          ${enN(s.answers, 'answer', 'answers')}</div>
        ${s.live ? `<input dir="ltr" readonly value="${esc(practiceUrl(s.token))}"
                      style="margin-top:8px">` : ''}
      </div>`).join("")}
    <div class="eq-hint" style="margin-top:6px">
      The answer count is a total with no names or details. The session is not assessed.</div>`; return; }

  host.innerHTML = `
    <div class="ed-t" style="margin-bottom:8px">روابط هذا المصدر</div>
    ${mine.map(s => `
      <div class="rev ${s.live ? 'ok' : 'no'}">
        <span class="tag ${s.live ? 'ok' : 'no'}">${s.live ? 'يعمل' : 'انتهى'}</span>
        <div class="line">${s.kind !== 'quiz'
            ? N(s.count,'بطاقة','بطاقتان','بطاقات','بطاقة')
            : N(s.count,'سؤال','سؤالان','أسئلة','سؤالاً')} ·
          ${s.live ? `حتى ${esc(when(s.expires_at))}` : `انتهى ${esc(when(s.expires_at))}`} ·
          ${N(s.answers,'إجابة','إجابتان','إجابات','إجابة')}</div>
        ${s.live ? `<input dir="ltr" readonly value="${esc(practiceUrl(s.token))}"
                      style="margin-top:8px">` : ''}
      </div>`).join("")}
    <div class="eq-hint" style="margin-top:6px">
      وعدد الإجابات مجموع بلا اسم ولا تفصيل — الجلسة لا تُقيَّم.</div>`;
}
