/* ══════════════════════════════════════════════════════════
   بيان — question_void.js  ③  حذفُ سؤالٍ أُجيب عنه (459 · b342)

   📌 يُقال للمعلّم «حذف» (قرارُ المالك ٢٣ ديسمبر: هي المعهودة)، والاسمُ في
      الشيفرة والقاعدة `void`، تمييزاً له عن `delete_question` لما لم يُجب عنه أحد.

   سؤالٌ ظهر خطؤه بعد أن أجاب عنه الطلاب ولا يُراد له بديل: يُحذف
   بإجاباته، وتُعاد نسبةُ كلّ محاولةٍ على أسئلتها الباقية.

   🔑 والحكمُ كلُّه في القاعدة (`void_question`): النداءُ الأوّل يعرض
      الأثر ولا يكتب، والثاني ينفّذه بعدد الإجابات الذي عُرض. فلا
      تُحسب نسبةٌ هنا ولا يُقدَّر عدد — الشاشةُ تقرأ ما ستفعله القاعدة.
   🔑 و`<dialog>` لا `confirm()`: القرارُ على أرقامٍ وأسماءٍ تُقرأ.
      والتركيزُ على «إلغاء» لا على الحذف (قرارُ المالك في حوار المنضدة).
   ⚠️ والمتقاعدُ يُبطَل من هنا كذلك: إجاباتُه ما زالت في نسب أصحابها،
      و`quiz_for_edit` لا تُرجعه — فقائمتُه من `countedOld`.
   ══════════════════════════════════════════════════════════ */
import * as api from './api.js';
import { toast, esc, fmt, AR, N, plainErr, mathBoot } from './ui.js';
import { bodyRead } from './render_q.js';

const pct    = n => `${AR(n)}٪`;
const tries  = n => N(n, 'محاولة واحدة', 'محاولتين', 'محاولات', 'محاولة');
export const answersN = n => N(n, 'إجابة واحدة', 'إجابتان', 'إجابات', 'إجابة');

/* ما تقبله القاعدة اليوم: لا بنكَ ولا نموذجَ ولا أداةَ تحديد مستوى (459) */
export const canVoid = z => !!z && z.role === 'quiz' && !z.tool;

/* الإصداراتُ المتقاعدة التي أُجيب عنها — ⇒ { rows: [{ id, body, answers }], error }
   المعاينةُ نفسُها هي العدّاد: من لا إجاباتِ له تردّه، فلا يُعرض. ⚠️ وما رُدّ لمحاولةٍ لا يصحّ حسابُها (`attempts`)
   إجاباتُه قائمة، فيُعرض بلا عدد، والنافذةُ تقول سبب الردّ. */
export async function countedOld(quizId){
  const { data, error } = await api.retiredQuestions(quizId);
  if(error) return { rows: [], error: error.message };
  const seen = await Promise.all((data || []).map(q => api.voidQuestion(q.id)));
  const bad = seen.find(r => r.error);
  return { error: bad?.error?.message || null,
           rows: (data || []).map((q, i) => { const v = seen[i].data;
                               return { ...q, answers: v?.ok ? v.answers : v?.attempts ? null : 0 }; })
                             .filter(q => q.answers !== 0) };
}


/* ═══════════ ما تعرضه المعاينة ═══════════ */

function picksHTML(d){
  if(!d.picks?.length) return '';
  const gap = d.kind === 'gap';
  /* الفراغاتُ المتعدّدة محفوظةٌ بفاصل «|» بين جوابٍ وجواب */
  const text = p => p.t == null ? '<i>بلا إجابة</i>'
                  : gap ? `<bdi>${esc(p.t.split('|').map(s => s.trim() || '…').join(' · '))}</bdi>` : fmt(p.t);
  return `<h4>${gap ? 'ما كتبه الطلاب' : 'ما اختاره الطلاب'}</h4>
    <ul class="vd-picks">${d.picks.map(p => `<li>
      <span class="vd-n">${AR(p.n)}</span>
      <span class="vd-t" dir="auto">${text(p)}</span>
      ${p.key ? `<span class="vd-k">✔ ${gap ? 'مقبولة' : 'الصحيحة'}</span>` : ''}</li>`).join('')}</ul>`;
}

function effectHTML(d){
  if(!d.counted) return '';
  const cell = (n, t) => `<div${n ? '' : ' class="nil"'}><b>${AR(n)}</b><span>${t}</span></div>`;
  return `<h4>نسب المحاولات بعد الحذف</h4>
    <div class="vd-fx">${cell(d.up, 'ترتفع')}${cell(d.down, 'تنخفض')}${cell(d.same, 'لا تتغير')}</div>
    ${d.rose ? `<p>ويبلغ درجة النجاح ${N(d.rose, 'طالب واحد', 'طالبان', 'طلاب', 'طالباً')}.</p>` : ''}`;
}

const who = x => x.name ? `<bdi>${esc(x.name)}</bdi>` : 'طالب من غير طلابك';

function fellHTML(d){
  if(!d.fell?.length) return '';
  return `<div class="vd-warn"><b>ينزل تحت درجة النجاح</b>
    <ul>${d.fell.map(x => `<li>${who(x)}: من ${pct(x.from)} إلى ${pct(x.to)}، والنجاح من ${pct(x.mark)}
      ${x.closes?.length ? `<br>ويُقفل عليه: ${x.closes.map(t => `<bdi>${esc(t)}</bdi>`).join(' · ')}` : ''}</li>`).join('')}</ul></div>`;
}

function gradedHTML(d){
  if(!d.graded?.length) return '';
  return `<div class="vd-warn"><b>محاولات صُحّحت، وقد يكون في درجتها نصيب لهذا السؤال</b>
    <ul>${d.graded.map(x => `<li>${who(x)}: درجتها ${AR(x.essay_score)}</li>`).join('')}</ul>
    <span>درجتها لا تتغير وحدها، وتلزم مراجعتها بعد الحذف.</span></div>`;
}

function bodyHTML(q, d, note){
  const right = !d.counted ? '' : d.answers === 1 ? (d.right ? '، وهي صحيحة' : '، وهي خاطئة')
    : (d.right ? `، منها ${N(d.right, 'إجابة واحدة صحيحة', 'إجابتان صحيحتان', 'إجابات صحيحة', 'إجابة صحيحة')}` : '، وليس فيها إجابة صحيحة');
  return `
    <div class="vd-q" dir="auto">${bodyRead(q.body || '—')}</div>
    ${note ? `<p class="vd-note" role="status">${esc(note)}</p>` : ''}
    <p>${d.counted
      ? 'يُحذف السؤال بإجاباته نهائياً، وتُحسب نسبة كل محاولة من أسئلتها الباقية.'
      : 'يُحذف السؤال بإجاباته نهائياً. وهو خارج النسبة، فلا تتغير نسبة أحد.'}</p>
    <p class="vd-sub">${answersN(d.answers)} من ${N(d.students, 'طالب واحد', 'طالبين', 'طلاب', 'طالباً')}${right}.
      ${d.retired ? 'وتبقى أسئلة الاختبار الحالية كما هي.'
        : `ويبقى في الاختبار ${N(d.left, 'سؤال واحد', 'سؤالان', 'أسئلة', 'سؤالاً')}.`}</p>
    ${effectHTML(d)}${fellHTML(d)}${gradedHTML(d)}${picksHTML(d)}
    ${d.older?.length ? `<p class="vd-sub">له إصدار قديم أُجيب عنه، ولا يشمله هذا الحذف. وهو في آخر قائمة الأسئلة.</p>` : ''}`;
}


/* ═══════════ النافذة ═══════════
   q: { id, body, retired } · والردُّ وعدٌ: true تغيّر شيءٌ في القاعدة فيُعاد التحميل · false لا. */
export function voidDialog(q){
  return new Promise(done => {
    let d = null, changed = false, busy = false;
    const box = document.createElement('dialog');
    box.className = 'vd';
    box.setAttribute('aria-labelledby', 'vd-h');
    box.innerHTML = `
      <h3 id="vd-h">${q.retired ? 'حذف الإصدار القديم' : 'حذف السؤال'}</h3>
      <div class="vd-body" tabindex="-1"><div class="status">جار حساب الأثر…</div></div>
      <div class="nav">
        <button class="btn vd-go" id="vd-ok" hidden>حذف نهائي</button>
        <button class="btn ghost" id="vd-x" autofocus>إلغاء</button>
      </div>`;
    const main = box.querySelector('.vd-body'), ok = box.querySelector('#vd-ok'), x = box.querySelector('#vd-x');

    const refuse = m => {
      d = null; ok.hidden = true; x.textContent = 'إغلاق';
      main.innerHTML = `<div class="vd-q" dir="auto">${bodyRead(q.body || '—')}</div>
        <div class="warnbox" role="alert">${esc(plainErr(m))}</div>`;
    };
    const preview = async note => {
      const r = await api.voidQuestion(q.id);
      if(!box.isConnected) return;
      if(r.error || !r.data?.ok) return refuse(r.error?.message || r.data?.error || 'تعذّر حساب الأثر');
      d = r.data;
      main.innerHTML = bodyHTML(q, d, note);
      main.scrollTop = 0;
      ok.hidden = false;
    };

    ok.onclick = async () => {
      if(busy || !d) return;
      busy = true; ok.disabled = x.disabled = true; ok.textContent = '…';
      const r = await api.voidQuestion(q.id, true, d.answers);
      busy = false; ok.disabled = x.disabled = false; ok.textContent = 'حذف نهائي';

      /* أجاب عنه طالبٌ بعد المعاينة ⇒ تُعرض أرقامُها الجديدة، ولا يُنفَّذ ما لم يُرَ */
      if(r.data?.stale) return preview('تغيّر عدد الإجابات بعد فتح النافذة، وهذه أرقامه الآن.');
      /* 🔴 انقطاعٌ لا يُعرف أوصل قبله الأمرُ أم لا ⇒ يُعاد التحميل عند الإغلاق فيُقرأ ما وقع */
      if(r.error || !r.data?.ok){ changed = true; return refuse(r.error?.message || r.data?.error || 'تعذّر الحذف'); }

      changed = true;
      const n = r.data.up + r.data.down + r.data.same;
      toast('حُذف السؤال' + (r.data.counted ? ` · أُعيد حساب ${tries(n)}` : ''));
      box.close();
    };
    x.onclick = () => box.close();
    box.addEventListener('cancel', e => { if(busy) e.preventDefault(); });   // Esc والأمرُ في الطريق
    box.addEventListener('close', () => { box.remove(); done(changed); });

    document.body.append(box);
    mathBoot(box);                                   // النافذةُ خارج `#app`، ومراقبُ المعادلات عليه وحده
    box.showModal();
    preview();
  });
}
