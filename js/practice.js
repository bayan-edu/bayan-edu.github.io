/* ══════════════════════════════════════════════════════════
   بيان — practice.js  ·  جلسةُ تدرّبٍ بلا حساب

   شاشةُ من يملك الرابط: لا تسجيلَ دخول، ولا تقييمَ، ولا سجلَّ
   تعلّمٍ يترتّب. والتشخيصُ كاملُ الجودة — وهو سببُ وجودها.

   🔑 ولا راسمَ ثانٍ: السؤالُ يُرسم بـ render_q.js عينِها، والمزاوجةُ
      تُسنَد بـ match_dnd.js عينِها. فما يراه الزائر هو ما يراه
      الطالب — **لأنها الشيفرة نفسها**، لا محاكاةً لها.
      ولذلك رُدَّت حمولةُ القاعدة إلى عقد get_quiz في SQL 119، ولم
      يُعدَّل الراسمُ ليقبل شكلاً ثانياً.

   🔑 **وسؤالٌ واحدٌ في الشاشة، بخلاف شاشة الاختبار.** ثَمَّ يُجاب
      الكلُّ ثمّ يُصحَّح، وهنا التشخيصُ يقع **حيث يقع الخطأ** — وتأخيرُه
      إلى الآخر يجعله مراجعةً، والمراجعةُ ليست تدرّباً.

   ⚠️ **ولا درجةَ في الختام ولا نسبة.** «لا تقييم ولا قياس» حكمٌ لا
      زينة: رقمٌ في الآخر يحوّل التدرّبَ امتحاناً في ذهن من جلس له.
      فالخاتمةُ ما تكرّر من التشخيص — وهو ما يُفيد فعلاً.
   ══════════════════════════════════════════════════════════ */
import * as api from './api.js';
import { app, bar, head, toast, esc, fmt, AR, media, pgMedia, srcOf,
         scrollTop, backText, N, joinList, dirOf, isNetErr, plainErr } from './ui.js';
import { questionText, questionBody, KIND_LABEL,
         sentenceText, sentencesOf, sentencePart, judgments, orderingUnit } from './render_q.js';   // 🆕 b245 · أنماطُ ق١٦ (211) · b255 sentencePart
import { wireMatching } from './match_dnd.js';

/* حالةُ الجلسة — تعيش هنا لا في S: زائرٌ بلا حساب لا حالةَ تطبيقٍ له،
   ووضعُها في S يوهم بقيّةَ الوحدات أنّ ثَمَّ مستخدماً. */
let P = null;

const PLEDGE = 'جلسة تدرّب — لا تُقيَّم ولا تُسجَّل في أيّ سجلّ';


/* ═══════════ ① الدخول ═══════════ */

export async function openPractice(token){
  bar.innerHTML = "";
  head("جلسة تدرّب", "جار فتح الرابط…");
  app.innerHTML = `<div class="status">جار فتح الرابط…</div>`;

  const { data, error } = await api.openPractice(token);
  if(error){ return fail(error.message); }
  if(!data?.ok){ return fail(data?.error || 'تعذّر فتح الرابط'); }

  P = { token, name:null, kind:data.kind, title:data.title,
        expires: data.expires_at,
        items: data.kind === 'cards' ? (data.cards||[]) : (data.questions||[]),
        passages: data.passages || [],
        i: 0, a: null, shown:false, notes: new Map() };

  intro();
}

function fail(msg){
  head("جلسة تدرّب", "");
  app.innerHTML = `
    <div class="err"><b>تعذّر فتح الجلسة</b>${esc(plainErr(msg))}</div>
    ${/* 🆕 b338 · وانقطاعُ الاتصال لا يُحال فيه على رابطٍ جديد: الرابطُ لم يُقرأ أصلاً */''}
    ${isNetErr(msg) ? '' : `<p class="hint">ولعلّ الرابط صحيح — فيُطلب من معلّمك رابط جديد،
      إذ روابط التدرّب لها مدّة تنتهي.</p>`}`;
}


/* ═══════════ ② التنويه قبل البدء ═══════════
   ⚠️ صريحٌ قبل أن يبدأ لا بعد أن ينتهي: من ظنّ أنّه يُمتحَن يقيس
      نفسه بما لا يُقاس. وهو التزامُ المنصّة بعدم التضليل الصامت. */

function intro(){
  head(P.title || 'جلسة تدرّب', PLEDGE);
  const n = P.items.length;
  app.innerHTML = `
    <div class="card">
      <div class="line" style="color:var(--text)">
        ${P.kind === 'cards'
          ? `${N(n,'بطاقة','بطاقتان','بطاقات','بطاقة')} — تُقلَب، والحكم على نفسك.`
          : `${N(n,'سؤال','سؤالان','أسئلة','سؤالاً')} — والجواب يُتبَع بـ<b>أيّ خطأ وقعت فيه وما علاجه</b>،
             لا «أخطأت» وحدها.`}
      </div>
      <div class="line" style="margin-top:10px">
        ولا حدّ للمحاولات: يُعاد السؤال حتى يُفهَم.
        ${/* 🆕 b179 · بلا فاصل: الجملةُ قبلها تنتهي بنقطة، و«·» بعدها كانت فاصلاً ثانياً
              يُقرأ صفراً (joinList · ui.js). فالتاليةُ جملةٌ تبدأ بواوها. */''}
        ${P.expires ? `والرابط صالح حتى ${esc(new Date(P.expires)
            .toLocaleDateString('ar-EG', { year:'numeric', month:'long', day:'numeric' }))}` : ''}
      </div>
      <label class="fl" style="margin-top:16px">اسمك <span style="opacity:.6">(اختياري)</span></label>
      <input type="text" id="pnm" maxlength="40" placeholder="يظهر لمعلّمك، ولا يُتحقَّق منه">
    </div>
    <div class="nav" style="margin-top:16px">
      <button class="btn primary" id="pgo">بدء ←</button>
    </div>`;

  document.getElementById("pgo").onclick = () => {
    P.name = document.getElementById("pnm").value.trim() || null;
    P.i = 0; draw();
  };
  scrollTop();
}


/* ═══════════ ③ الرسم ═══════════ */

const cur = () => P.items[P.i];

/* إجابةٌ فارغة بحسب النمط — كأختها في quiz.js، والأسماءُ عينُها
   لأنّ الحمولة التي تصل القاعدة عينُها. */
function blank(q){
  return { o:null, os:[], txt:[], pairs:{}, j:null, seq:[], kind:q.kind };   // 🆕 b245 · j الحكم · seq الترتيب
}

/* 🆕 b245 · الجملةُ تُنقر في النصّ كما في الاختبار (b241): سؤالٌ واحدٌ في الشاشة فلا تسليحَ ولا مطابقة —
   جملُ السؤال هي جملُ النصّ الملفوفة. ولفٌّ تعذّر ⇒ القائمةُ في البطاقة. */
const tapsText = q => q.kind === 'sentence' || q.kind === 'judge';

function draw(){
  if(P.i >= P.items.length) return done();
  const it = cur();
  P.a = blank(it);
  P.shown = false;

  head(P.title || 'جلسة تدرّب', PLEDGE);
  app.innerHTML = P.kind === 'cards' ? cardHtml(it) : quizHtml(it);
  wire();
  scrollTop();
}

const counter = () =>
  `<div class="qnum">${AR(P.i + 1)} من ${AR(P.items.length)}</div>`;

function quizHtml(q){
  const pg = P.passages.find(p => String(p.id) === String(q.passage_id));
  const qAudio = srcOf(q.audio);
  const snt = tapsText(q) && pg?.body ? sentenceText(pg.body, sentencesOf(q), P.a.o) : null;
  const part = !!snt && sentencePart(pg.body, q);   // 🆕 b255 · نطاقُ السؤال جزءٌ من النصّ ⇒ يُظلَّل (ق٢٠ · كالامتحان)
  return `
    ${pg ? (snt ? `<div class="card">${pg.title ? `<div class="psg-t" dir="auto">${esc(pg.title)}</div>` : ''}
              <div class="psg snt-on${part ? ' snt-part' : ''}" dir="auto">${snt}</div>${pgMedia(pg)}</div>`
         : `<div class="card"><div class="line" style="color:var(--text)"
              dir="auto">${pg.title ? `<b>${esc(pg.title)}</b><br>` : ''}${fmt(pg.body||'')}</div>
            ${pgMedia(pg)}</div>`) : ''}
    <div class="qcard" data-q="${q.id}">
      ${counter()}
      <div class="qnum" style="color:var(--text-muted)">${esc(KIND_LABEL[q.kind] || 'سؤال')}</div>
      ${media(q)}
      ${qAudio ? `<audio controls preload="metadata" src="${esc(qAudio)}"
                   style="width:100%;margin-bottom:12px"></audio>` : ''}
      ${questionText(q, q.kind === 'cloze' ? P.a.pairs : P.a.txt)}
      ${questionBody(q, { picked: o => false, values: P.a.txt, pairs: P.a.pairs, seq: P.a.seq,
                          list: tapsText(q) && !snt, part })}
    </div>
    <div id="fb"></div>
    <div class="nav" style="margin-top:16px">
      <button class="btn primary" id="psend">التحقّق</button>
    </div>`;
}

/* البطاقة: وجهٌ ثمّ ظهرٌ ثمّ حكمٌ على النفس. ولا «صحيح/خطأ» —
   التقديرُ أربعُ درجاتٍ كما في محرّك المنصّة، ولا يُترجَم حكماً. */
function cardHtml(c){
  return `
    <div class="qcard" data-q="${c.id}">
      ${counter()}
      <div class="line" dir="auto"
           style="color:var(--text);font-size:var(--fs-read)">${fmt(c.front || '')}</div>
      <div id="back" hidden>
        <div class="line pr-bk" dir="auto"
             style="margin-top:14px"><b>${fmt(backText(c.back || ''))}</b></div>
        ${c.note ? `<div class="line" dir="auto" style="margin-top:8px;opacity:.85">${fmt(c.note)}</div>` : ''}
      </div>
    </div>
    <div class="nav" style="margin-top:16px">
      <button class="btn primary" id="pflip">قلب البطاقة</button>
    </div>
    <div id="rate" hidden>
      <p class="hint">كيف كانت؟</p>
      <div class="nav">
        <button class="btn ghost" data-r="1">صعبة</button>
        <button class="btn ghost" data-r="2">بجهد</button>
        <button class="btn ghost" data-r="3">جيدة</button>
        <button class="btn ghost" data-r="4">سهلة</button>
      </div>
    </div>`;
}


/* ═══════════ ④ الأسلاك — بعقد quiz.js عينِه ═══════════ */

function wire(){
  if(P.kind === 'cards'){
    document.getElementById("pflip").onclick = () => {
      document.getElementById("back").hidden = false;
      document.getElementById("pflip").hidden = true;
      document.getElementById("rate").hidden = false;
    };
    document.querySelectorAll('#rate [data-r]').forEach(b => b.onclick = async () => {
      const { data, error } = await api.answerPractice(
        P.token, P.name, cur().id, { rating: +b.dataset.r });
      if(error){ toast(error.message); return; }
      if(!data?.ok){ toast(data?.error || 'تعذّر التسجيل'); return; }
      P.i++; draw();
    });
    return;
  }

  const a = P.a;

  wireMatching(app, (ik, bk) => {
    if(bk) a.pairs[ik] = bk; else delete a.pairs[ik];
  });

  /* 🆕 b245 · الجملةُ المختارة: في النصّ وفي سطر «المختارة» وفي القائمة الاحتياطيّة معاً — حالةٌ واحدة تُرسم في ثلاثة */
  const pickSentence = id => {
    const o = sentencesOf(cur()).find(x => x.id === id); if(!o) return;
    a.o = id;
    const at = sentencesOf(cur()).indexOf(o);
    app.querySelectorAll('.psg .snt').forEach(s => s.classList.toggle('sel', +s.dataset.s === at));
    app.querySelectorAll('.snt-list .opt').forEach(x => x.classList.toggle('sel', +x.dataset.o === id));
    const pick = app.querySelector('.snt-pick');
    if(pick){ pick.innerHTML = fmt(o.body); pick.dir = dirOf(o.body); pick.classList.add('on'); }
  };
  app.querySelector('.psg.snt-on')?.addEventListener('keydown', e => {
    const s = e.target.closest?.('.snt');
    if(!s || P.shown || (e.key !== 'Enter' && e.key !== ' ')) return;
    e.preventDefault(); pickSentence(+s.dataset.o);
  });

  app.onclick = e => {
    if(P.shown) { if(e.target.closest('.snt, [data-ord], [data-j]')) return; }
    const s = e.target.closest('.psg .snt');
    if(s){ if(!P.shown) pickSentence(+s.dataset.o); return; }

    /* 🆕 b245 · الترتيب: بندٌ في القائمة ⇒ الخانةُ التالية · ومرتّبٌ ⇒ يعود — والوحدةُ تُعاد وحدها (كالاختبار · b243) */
    const ob = e.target.closest('[data-ord]');
    if(ob){
      if(P.shown || ob.disabled) return;
      const v = +ob.dataset.ord, i = a.seq.indexOf(v);
      if(i >= 0) a.seq.splice(i, 1); else a.seq.push(v);
      const unit = app.querySelector('.ord');
      if(unit) unit.outerHTML = orderingUnit(cur(), a.seq, false, false);
      (i >= 0 ? app.querySelector(`.ord-pool [data-ord="${v}"]`)
              : app.querySelector('.ord-pool [data-ord]') || app.querySelector(`.ord-seq [data-ord="${v}"]`))?.focus();
      return;
    }

    const b = e.target.closest('.opt'); if(!b) return;
    if(P.shown) return;                       // بعد الكشف لا يُبدَّل

    /* 🆕 b245 · حكمٌ ودليلُه: زرُّ الحكم (`data-j`) بين الأحكام وحدها، والقائمةُ الاحتياطيّة للدليل (`data-o`) */
    if(a.kind === 'judge' && b.dataset.j){
      a.j = +b.dataset.j;
      app.querySelectorAll('.jd-a .opt').forEach(x => x.classList.toggle('sel', +x.dataset.j === a.j));
      return;
    }
    if(a.kind === 'judge' || a.kind === 'sentence'){ pickSentence(+b.dataset.o); return; }

    const v = +b.dataset.o;
    if(a.kind === 'msq'){
      const j = a.os.indexOf(v);
      if(j >= 0) a.os.splice(j,1); else a.os.push(v);
      const on = a.os.includes(v);
      b.classList.toggle('sel', on);
      const t = b.querySelector('.tick'); if(t) t.textContent = on ? '✔' : '';
      return;
    }
    a.o = v;
    app.querySelectorAll('.opt').forEach(x =>
      x.classList.toggle('sel', +x.dataset.o === v));
  };

  app.oninput = e => {
    const t = e.target;
    if(t.classList.contains('gap-in')) a.txt[+t.dataset.i] = t.value;
  };

  document.getElementById("psend").onclick = send;
}

/* الحمولةُ بأسماء submit_attempt عينِها — فالعقدُ واحدٌ في المسارين */
function payload(q, a){
  if(q.kind === 'mcq' || q.kind === 'sentence') return { o: a.o == null ? '' : String(a.o) };
  if(q.kind === 'judge')    return { j: a.j == null ? '' : String(a.j), o: a.o == null ? '' : String(a.o) };   // 🆕 b245
  if(q.kind === 'ordering') return { seq: a.seq };                                                          // 🆕 b245
  if(q.kind === 'msq') return { os: a.os };
  if(q.kind === 'gap') return { txt: a.txt };
  return { pairs: a.pairs };
}


/* ═══════════ ⑤ التحقّق والتشخيص ═══════════ */

async function send(){
  const q = cur(), btn = document.getElementById("psend");

  if(P.shown){ P.i++; draw(); return; }        // الزرُّ نفسُه يصير «التالي»

  btn.disabled = true; btn.textContent = 'جار التحقّق…';
  const { data, error } = await api.answerPractice(P.token, P.name, q.id, payload(q, P.a));
  btn.disabled = false;

  if(error){ btn.textContent = 'التحقّق'; toast(error.message); return; }
  if(!data?.ok){ btn.textContent = 'التحقّق'; toast(data.error || 'تعذّر التحقّق'); return; }

  P.shown = true;
  /* ما تكرّر يُجمع على **نصّ التشخيص** لا على كوده — لأنّ النصّ هو ما
     يقرؤه المتدرّب، والكودُ لغةُ مؤلّف (62 · 95). */
  if(data.dx?.note) P.notes.set(data.dx.note, (P.notes.get(data.dx.note) || 0) + 1);

  document.getElementById("fb").innerHTML = feedback(data);
  app.querySelectorAll('.opt, .gap-in, .pair-slot, .bank-w, .slot-x')
     .forEach(el => { el.disabled = true; });
  btn.textContent = P.i + 1 < P.items.length ? 'التالي ←' : 'إنهاء';
  document.getElementById("fb").scrollIntoView({ behavior:'smooth', block:'nearest' });
}

function feedback(r){
  const ok = r.is_correct;
  /* 🆕 b245 · والحكمُ ودليلُه والترتيبُ درجةٌ لا عددُ إصابات — والترتيبُ يقول كيف صُحِّح (كمراجعة الاختبار · b243) */
  const part = (r.hits != null && r.of)
    ? (r.kind === 'judge'    ? `<div class="line">الدرجة: <b>${AR(r.hits)} من ${AR(r.of)}</b></div>`
     : r.kind === 'ordering' ? `<div class="line">الدرجة: <b>${AR(r.hits)} من ${AR(r.of)}</b> — درجة لكل بند جاء بعد ما يسبقه في الترتيب الصحيح</div>`
     : `<div class="line">أصبت ${AR(r.hits)} من ${AR(r.of)}</div>`) : '';
  return `
    <div class="rev ${ok ? 'ok' : 'no'}" style="margin-top:14px">
      <span class="tag ${ok ? 'ok' : 'no'}">${ok ? 'صحيحة' : 'خاطئة'}</span>
      ${part}
      ${!ok && r.correct != null ? correctHtml(r) : ''}
      ${r.dx?.note
        ? `<div class="trap"><strong>لماذا وقع الخطأ</strong>${fmt(r.dx.note)}</div>` : ''}
      ${r.explanation ? `<div class="line" dir="auto"
            style="margin-top:10px">${fmt(r.explanation)}</div>` : ''}
    </div>`;
}

/* الصوابُ يصل من القاعدة بأشكالٍ بحسب النمط — ويُقرأ سطراً واحداً.
   والقيمةُ تصل **نصّاً لا رمزاً** (119)، فلا فكَّ مفاتيحَ لها هنا.

   🔴 **وأمّا المفتاح فيُفَكّ — وقيس أنّه كان يُعرض خاماً:** مفاتيحُ
      المزاوجة رموزُ تأليفٍ (`i1` · `i2`)، فكان السطر يقرأ
      «i١: طويل» — رمزٌ لا يعنيه، ورقمٌ عربيٌّ داخل حرفٍ لاتينيّ.
      ⇒ المفتاحُ يُترجَم إلى **نصّ البند** من `options` (وهي في الحمولة
      أصلاً بمفاتيحها منذ 119). وفي «إكمال من قائمة» لا خيارات، والمفتاحُ
      **رقمُ الفراغ** نفسُه — فيُعرَّب رقماً كما يُرقَّم في نصّ السؤال. */
/* 🆕 b245 · صوابُ أنماط ق١٦ كتلةٌ لا سطر: الجملةُ والترتيبُ مصفوفتا معرّفات (لا خاناتُ إكمال)، والحكمُ خريطةُ مفاتيح —
   كلٌّ يُقرأ **بنصّه** من خيارات السؤال، وكلُّ نصٍّ معزولٌ (`bdi`) في سطره. ⚠️ وكانت سطراً واحداً بـ«» حول جملٍ إنجليزيّة
   داخل سطرٍ عربيّ، فانقلبت العلامتان ونقطةُ الجملة إلى طرفها الآخر (كشفته لقطة — فخُّ الاتجاه في ذاكرة المشروع). */
function correctHtml(r){
  const c = r.correct, opts = cur().options || [];
  const txt = o => `<bdi>${esc(String(o?.body ?? '—'))}</bdi>`;
  const byId = id => opts.find(o => String(o.id) === String(id));
  const byK  = k  => opts.find(o => o.k === k);
  if(r.kind === 'sentence')
    return `<div class="line">الصواب: ${(Array.isArray(c) ? c : [c]).map(id =>
      `<b class="snt-q">${txt(byId(id))}</b>`).join(' · ')}</div>`;
  if(r.kind === 'ordering')
    return `<div class="line">الترتيب الصحيح:</div>${(Array.isArray(c) ? c : []).map((id, i) =>
      `<div class="line">${AR(i + 1)}. ${txt(byId(id))}</div>`).join('')}`;
  if(r.kind === 'judge')
    return `<div class="line">ما يدعمه النص:</div>${Object.entries(c.map || {}).map(([jk, ss]) =>
      `<div class="line">${txt(byK(jk))} — ${(ss || []).map(s => `<b class="snt-q">${txt(byK(s))}</b>`).join(' · ')}</div>`).join('')}`;
  return `<div class="line" dir="auto">الصواب: <b>${esc(showCorrect(r))}</b></div>`;
}

function showCorrect(r){
  const c = r.correct;
  if(c == null) return '—';
  const opts = cur().options || [];

  // gap: مصفوفةُ خاناتٍ، ولكلّ خانةٍ بدائلُها
  if(Array.isArray(c))
    return joinList(c.map(v => Array.isArray(v) ? v.join(' / ') : String(v)), '  ·  ');

  // matching · cloze: { مفتاحُ البند → نصُّ الصواب }
  if(typeof c === 'object'){
    const at   = k => opts.findIndex(o => String(o.k) === String(k));
    const name = k => { const i = at(k);
      return i >= 0 ? String(opts[i].body) : (isFinite(+k) ? AR(+k) : String(k)); };
    const pairs = Object.keys(c)
      .sort((x, y) => {
        const ax = at(x), ay = at(y);
        if(ax >= 0 || ay >= 0) return (ax < 0 ? 1e9 : ax) - (ay < 0 ? 1e9 : ay);
        return (+x || 0) - (+y || 0);
      })
      .map(k => `${name(k)} ← ${c[k]}`);
    return joinList(pairs, '  ·  ');          // 🆕 b179 · «،» أو «·» بلسان القائمة — التعليلُ في ui.js
  }

  // mcq: معرّفُ خيار
  const o = (cur().options || []).find(x => String(x.id) === String(c));
  return o ? String(o.body) : String(c);
}


/* ═══════════ ⑥ الخاتمة — تشخيصٌ لا درجة ═══════════ */

function done(){
  head(P.title || 'جلسة تدرّب', 'انتهت الجلسة');
  const rows = [...P.notes.entries()].sort((a,b) => b[1] - a[1]);
  app.innerHTML = `
    <div class="card">
      <div class="line" style="color:var(--text);font-size:var(--fs-read)">
        انتهت الجلسة${P.name ? ` يا ${esc(P.name)}` : ''}.</div>
      <div class="line" style="margin-top:8px">${PLEDGE}.
        ومن أراد قياساً حقيقياً ومتابعة معلّم فليسجّل في بيان.</div>
    </div>

    ${rows.length ? `
      <h2 class="sec">ما تكرّر معك</h2>
      <p class="hint">يوصف الوقوع ولا يُضاف إليك — والمرّة الواحدة صدفة لا نمط.</p>
      ${rows.map(([note, n]) => `
        <div class="rev no"><span class="tag no">${AR(n)}</span>
          <div class="line" dir="auto" style="color:var(--text)">${fmt(note)}</div>
        </div>`).join("")}`
    : `<p class="hint">لم يُسجَّل نمط خطأ متكرّر في هذه الجلسة.</p>`}

    <div class="nav" style="margin-top:20px">
      <button class="btn primary" id="pagain">إعادة الجلسة</button>
      <a class="btn ghost" href="./" style="text-decoration:none">بيان</a>
    </div>`;

  document.getElementById("pagain").onclick = () => {
    P.i = 0; P.notes.clear(); draw();
  };
  app.onclick = null; app.oninput = null;
  scrollTop();
}
