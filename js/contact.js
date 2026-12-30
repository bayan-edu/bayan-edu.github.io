// مراسلات الإدارة منفصلة عن صندوق المعلّم. لا يختار العميل صاحب الرسالة ولا من يراها.
import * as api from './api.js';
import { S } from './state.js';
import { app, head, nav, esc, refreshCounts, icon, toast, goRoute, keyAllowed, paintBadges } from './ui.js';

const isAdmin = () => (S.roleInfo?.role || S.prof.role) === 'admin';
const badge = field => `<span class="bdg soft bc-badge" data-n="${field}" hidden></span>`;

// يتشارك الصندوقان المدخل والعدّاد الإجمالي فقط. لكلّ منهما مستلموه وحالة قراءته.
export function messageNav(active){
  if(isAdmin()){
    const tab = (key, title, field) =>
      `<button type="button" data-mail="${key}" ${key===active?'aria-current="page"':''}>${title}${badge(field)}</button>`;
    return `<nav class="bc-tabs" aria-label="الرسائل">
      ${tab('inbox','مراسلات الطلاب','messages')}${tab('contact','صندوق الوارد','contact')}
    </nav>`;
  }
  const student = keyAllowed('chat');
  if(active==='contact'){
    return `<button type="button" class="bc-back" data-mail="${student?'chat':'inbox'}">${icon('back')}الرسائل</button>`;
  }
  const entry = (key, symbol, title, sub, field) => `
    <button type="button" class="bc-entry" data-mail="${key}">
      <span class="bc-avatar">${symbol}</span>
      <span><strong>${title}</strong><small>${sub}</small></span>
      ${badge(field)}${icon('back')}
    </button>`;
  return `<div class="bc-entries">
    ${entry('contact','<img src="/favicon.svg" alt="">','فريق بيان','للاستفسارات والمقترحات','contact')}
    ${student ? entry('academic',icon('chat'),'مراسلات المعلّمين','لأسئلتك عن الدروس','messages') : ''}
  </div>`;
}

export function wireMessages(openAcademic){
  paintBadges(app);
  for(const b of app.querySelectorAll('[data-mail]')){
    const key = b.dataset.mail;
    b.onclick = key === 'academic' ? () => openAcademic() : () => goRoute(key);
  }
}

const contactTopics = ['استفسار','اقتراح','مشكلة تقنية','تعاون']
  .map(topic => `<option>${topic}</option>`).join('');

const unavailable = 'تعذّر تأكيد الإرسال. يمكنك المحاولة لاحقًا أو مراسلتنا على info@bayanclass.com';
async function sendLetter(topic,body){
  try{
    const {data,error} = await api.contactSend(topic,body);
    if(error) return unavailable;
    if(data === 'sent') return '';
    return ({
      slow:'وصلت عدة رسائل خلال وقت قصير. يرجى المحاولة بعد عشر دقائق.',
      duplicate:'وصلت رسالة مماثلة قبل قليل. لا حاجة إلى إعادة إرسالها.',
      invalid:'يرجى مراجعة بيانات الرسالة وكتابة نص قصير وواضح.',
      forbidden:'لا يمكن إرسال رسالة من هذا الحساب.'
    })[data] || unavailable;
  }catch{ return unavailable; }
}

const stamp = date => new Date(date).toLocaleString('ar-EG',{dateStyle:'medium',timeStyle:'short'});
const pageSize = 20;

export function loadContact({fromBell=false}={}){
  const admin = isAdmin();
  const title = admin ? 'الرسائل' : 'فريق بيان';
  nav('contact');
  head(title);
  let filter = fromBell ? 'new' : 'all', offset = 0, version = 0;
  const filters = {all:'الكل',new:admin?'غير مقروءة':'ردود جديدة',pending:'بانتظار الرد',done:'تم الرد'};
  app.innerHTML = `<div class="bc-hub">${messageNav('contact')}
    <section class="bc-mail" aria-label="${admin?'صندوق الوارد':title}">
    <div class="bc-intro">
      <div><h2>${admin?'رسائل الطلاب والمعلّمين إلى فريق بيان':'رسائلك مع فريق بيان'}</h2>
        <p>${admin?'تصل ردودك إلى أصحاب الرسائل داخل بيان.':'ستجد الرد هنا، وسيظهر إشعار عند وصوله.'}</p></div>
      <button class="btn" data-action>${icon('contact')}${admin?'تحديث الوارد':'رسالة جديدة'}</button>
    </div>
    ${admin ? '' : `<form class="bc-compose" hidden>
      <label>موضوع الرسالة<select required><option value="">اختيار الموضوع</option>${contactTopics}</select></label>
      <label>رسالتك<textarea required dir="auto" maxlength="2000" rows="4"></textarea></label>
      <p role="alert"></p><button class="btn">إرسال الرسالة</button>
    </form>`}
    <div class="bc-filters" role="group" aria-label="عرض الرسائل">
      ${Object.entries(filters).map(([key,text])=>`<button data-filter="${key}">${text}</button>`).join('')}
    </div>
    <div class="bc-list"></div>
    <div class="bc-pages"><button data-prev>السابق</button><button data-next>التالي</button></div>
  </section></div>`;
  wireMessages();
  const root = app.querySelector('.bc-mail');
  const list = root.querySelector('.bc-list');
  const prev = root.querySelector('[data-prev]'), next = root.querySelector('[data-next]');
  const action = root.querySelector('[data-action]');
  const compose = root.querySelector('.bc-compose');
  if(admin) action.onclick = () => { refreshCounts(); render(); };
  else {
    action.setAttribute('aria-expanded','false');
    action.onclick = () => {
      compose.hidden = !compose.hidden;
      action.setAttribute('aria-expanded', String(!compose.hidden));
      action.textContent = compose.hidden ? 'رسالة جديدة' : 'إخفاء النموذج';
      if(!compose.hidden) compose.querySelector('select').focus();
    };
    compose.onsubmit = async e => {
      e.preventDefault();
      const body = compose.querySelector('textarea').value.trim();
      const alert = compose.querySelector('[role=alert]');
      if(!body){ alert.textContent='نص الرسالة مطلوب.'; return; }
      alert.textContent = '';
      const topic = compose.querySelector('select').value;
      for(const el of compose.elements) el.disabled = true;
      const failure = await sendLetter(topic,body);
      if(!root.isConnected) return;
      for(const el of compose.elements) el.disabled = false;
      if(failure){ alert.textContent=failure; return; }
      compose.reset();
      if(!compose.hidden) action.click();
      toast('وصلت رسالتك، شكرًا لتواصلك معنا!');
      filter = 'all'; offset = 0; render();
    };
  }
  for(const b of root.querySelectorAll('[data-filter]')){
    b.onclick = () => {filter=b.dataset.filter; offset=0; render();};
  }
  prev.onclick = () => {offset=Math.max(0,offset-pageSize); render();};
  next.onclick = () => {offset+=pageSize; render();};

  function isNew(m){
    return admin ? !m.opened_at : m.answered_at && !m.seen_at;
  }
  function status(m){
    return isNew(m) ? (admin?'جديدة':'ردّ جديد') : m.answered_at?'تم الرد':'بانتظار الرد';
  }
  function letter(m){
    const who = m.role==='teacher' ? 'معلّم' : 'طالب';
    return `<details class="bc-letter">
      <summary>
        <span class="bc-symbol">${icon('contact')}</span>
        <span><strong dir="auto">${admin ? esc(m.name||who) : esc(m.topic)}</strong>
          <small>${admin ? who+' · '+esc(m.topic)+' · ' : ''}${stamp(m.sent_at)}</small></span>
        <span class="bc-status" data-new="${!!isNew(m)}">${status(m)}</span>
      </summary>
      <div class="bc-content">
        <p class="bc-body" dir="auto">${esc(m.body)}</p>
        ${m.answered_at ? `<div class="bc-answer">
          <strong>فريق بيان</strong>
          <small>${stamp(m.answered_at)}</small>
          ${m.answer ? `<p class="bc-body" dir="auto">${esc(m.answer)}</p>` : ''}</div>`
          : !admin ? '' : `<form class="bc-reply"><label>ردّك باسم فريق بيان<textarea required maxlength="4000" dir="auto"></textarea></label>
              <button class="btn">إرسال الرد</button></form>`}
        <p role="alert"></p>
      </div>
    </details>`;
  }
  function wire(el,m){
    const alert = el.querySelector('[role=alert]');
    el.ontoggle = async () => {
      if(!el.open || !isNew(m)) return;
      const r = await api.contactOpen(m.id);
      if(!el.isConnected) return;
      if(r.error || !r.data){ alert.textContent='تعذّر تحديث حالة القراءة.'; return; }
      if(admin) m.opened_at=true; else m.seen_at=true;
      const badge = el.querySelector('.bc-status');
      badge.textContent=status(m); badge.dataset.new='false';
      refreshCounts();
    };
    const reply = el.querySelector('.bc-reply');
    if(reply) reply.onsubmit = e => {
      e.preventDefault();
      const body = reply.querySelector('textarea').value.trim();
      if(!body){ alert.textContent='نص الرد مطلوب.'; return; }
      finish(body);
    };
    async function finish(body){
      const controls = el.querySelectorAll('button,textarea');
      controls.forEach(c=>c.disabled=true);
      const r = await api.contactReply(m.id,body);
      if(!el.isConnected) return;
      if(r.error || !r.data){
        controls.forEach(c=>c.disabled=false);
        alert.textContent='تعذّر تأكيد الرد. قد تكون الرسالة قد تلقّت ردًا بالفعل. يرجى تحديث الوارد.';
        return;
      }
      toast('أُرسل الرد');
      refreshCounts(); render();
    }
  }
  async function render(){
    const id=++version;
    for(const b of root.querySelectorAll('[data-filter]')) b.setAttribute('aria-pressed',String(b.dataset.filter===filter));
    prev.hidden=next.hidden=true;
    list.innerHTML='<p role="status">جارٍ تحميل الرسائل…</p>';
    const {data,error} = await api.contactLetters(filter,offset);
    if(!root.isConnected || version!==id) return;
    if(error || !Array.isArray(data)){
      list.innerHTML='<p role="alert">تعذّر تحميل الرسائل. يمكنك التواصل معنا عبر <a dir="ltr" href="mailto:info@bayanclass.com">info@bayanclass.com</a></p><button>إعادة المحاولة</button>';
      list.querySelector('button').onclick=render;
      return;
    }
    if(!data.length && offset){ offset=Math.max(0,offset-pageSize); return render(); }
    prev.hidden=!offset; next.hidden=data.length<=pageSize;
    const rows=data.slice(0,pageSize);
    if(compose && id===1 && filter==='all' && !rows.length && compose.hidden) action.click();
    list.innerHTML = rows.map(letter).join('') || '<p role="status">لا توجد رسائل هنا.</p>';
    list.querySelectorAll('details').forEach((el,i)=>wire(el,rows[i]));
    if(fromBell && id===1 && rows.length===1) list.querySelector('details').open=true;
  }
  render();
}
