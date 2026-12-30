/* تجربة الزائر. لا محاولة ولا درجات ولا تسجيل لفتح محاكاة طالب.
   الحالة في هذه الصفحة فقط، وما يمرّ إلى البوّابة هو حقول الدراسة نفسها. */
import { app, bar, head, AR, esc, escA, examples } from './ui.js';
import { runHTML, cardStage, calmNow } from './cards_page.js';
import { icon, sprite } from './welcome.js';
import { openSummit } from './card_game_summit.js';

// عيّنة ثابتة من دروس منشورة (٢٨ ديسمبر ٢٠٢٦). لا يحتاج الزائر صلاحية قراءة المستودع.
export const cards = [
  { id:'welcome-19792', lang:'en', front:'baker (n)', image:'r2:img/c71-d4i21a.webp',
    back:'خَبَّاز · a person who makes bread and cakes',
    note:'Hassan is a baker, and he works at night.؛The baker makes bread before the shop opens.؛Our baker sells small cakes in the morning.' },
  { id:'welcome-19713', lang:'en', front:'platform (n)', image:'r2:img/c71-o9bmcv.webp',
    back:'رَصِيفُ الْمَحَطَّة · the place at a station where you wait for a train',
    note:'The train is coming, so wait on the platform.؛Our train leaves from platform three at seven.؛She stood on the platform and watched the train arrive.' },
  { id:'welcome-19999', lang:'en', front:'slippery (adj)', image:'r2:img/c71-rm1shg.webp',
    back:'زَلِق · smooth and easy to fall on',
    note:'The wet floor is slippery this morning.؛Walk slowly on the slippery ice outside.؛Wet soap made the bathroom floor slippery.' }
];

const art = key => `<img src="/img/subj_${key}.webp" alt="">`;
const mark = body => `<svg aria-hidden="true" viewBox="0 0 48 48">${body}</svg>`;
const sources = [
  ['معلم','من معلّم', art('ielts')],
  ['صديق','من صديق',mark('<circle fill="#35b7ae" cx="33" cy="15" r="8"/><path fill="#35b7ae" d="M20 41q0-18 13-18t13 18Z"/><circle fill="#3879ea" cx="16" cy="14" r="9"/><path fill="#3879ea" d="M1 43q0-19 15-19t15 19Z"/>')],
  ['جوجل','بحث على Google',''],
  ['يوتيوب','يوتيوب',mark('<rect width="46" height="32" x="1" y="8" rx="9" fill="#ff0033"/><path fill="white" d="M20 16v16l14-8Z"/>')],
  ['تيك توك','تيك توك',mark('<path id="bt-note" fill="none" stroke-width="8" stroke="#25f4ee" d="M40 15Q28 15 28 3v27a10 10 0 1 1-9-10"/><use href="#bt-note" x="3" y="3" style="filter:hue-rotate(165deg)"/><path fill="none" stroke-width="7" stroke="#171721" d="M42 17Q30 17 30 5v27a10 10 0 1 1-9-10"/>')],
  ['فيسبوك','فيسبوك',mark('<circle cx="24" cy="24" r="23" fill="#1877f2"/><path fill="white" d="M20 47V29h-6v-7h6v-5q0-10 10-10h5v7h-4q-4 0-4 4v4h8l-1 7h-7v18Z"/>')],
  ['غير ذلك','مصدر آخر',mark('<circle cx="24" cy="24" r="21" fill="#e2ecf9"/><path d="M14 24h.1m10 0h.1m10 0h.1" stroke="#37577a" stroke-width="5" stroke-linecap="round"/>')]
];

const activities = {
  en:['اللغة الإنجليزية','ثلاث بطاقات وجولة قصيرة في The Summit','english'],
  science:['العلوم','عبور النهر وقياس حموضة الماء','science'],
  aptitude:['القدرات العامة','تحدٍّ قصير في النسب المئوية','math']
};

export function showTrial({loadStudy, google, register}){
  head('بدء التجربة');
  document.body.classList.add('gate');
  bar.replaceChildren();
  import('/games/summit/compa.scorm.js').catch(() => {}); // تبقى الأسئلة قابلة للإجابة دون الشخصية
  app.innerHTML = `<main class="bw bt">
    <div class="bt-top">
      <button class="bt-prev" aria-label="رجوع">${icon('left')}</button>
      <progress aria-label="تقدّم التجربة" max="6"></progress>
      <a aria-label="خروج من التجربة" href="/">${icon('close')}</a>
    </div>
    <div class="bt-body"></div>
    <div class="bt-bottom"><div>
      <button class="bt-alt"></button>
      <button class="bw-action bt-next"></button>
    </div></div>
  </main>`;
  const root = app.firstElementChild;
  const one = q => root.querySelector(q);
  const body = one('.bt-body'), next = one('.bt-next'), alt = one('.bt-alt');
  const study = { k:'', cur:'', gr:'', ex:[] };
  let options, source = '', activity = '';
  const goRegister = () => register(study);
  const exit = () => location.assign('/');
  const selectedSchool = () => options.school.find(x=>String(x.id) === study.cur);
  const selectedExams = () => options.exams.filter(x=>study.ex.includes(String(x.id)));
  const available = () => study.k === 'school' ? ['en','science']
    : [...new Set(selectedExams().map(x=>x.slug === 'qudurat' ? 'aptitude' : 'en'))];

  function action(label, fn, other = '', secondary = null){
    next.disabled = !fn;
    next.innerHTML = label + icon('left');
    next.onclick = fn;
    alt.hidden = !other;
    alt.textContent = other;
    alt.onclick = secondary;
  }

  function screen(step, question, back, state = 'questioning'){
    one('.bt-bottom').hidden = false;
    one('progress').value = step;
    one('.bt-prev').onclick = back;
    body.innerHTML = `<div class="bt-ask">${sprite(state)}<h1 tabindex="-1">${question}</h1></div>
      <div class="bt-panel"></div>`;
    one('h1').focus({preventScroll:true});
    window.scrollTo(0,0);
    return one('.bt-panel');
  }

  // لا يُعاد رسم الصفحة عند الاختيار، فيبقى تركيز لوحة المفاتيح في مكانه.
  function choices(rows, active, select, {wide=false, multiple=false, personal=true}={}){
    const list = document.createElement('div');
    const noro = one('.bt-ask luminous-sprite');
    const initial = noro.getAttribute('state');
    let readyAt = 0;
    // تتغيّر الإجابة فورًا حتى عند النقر السريع. لا نقطع حركة اليد لإعادتها من أوّلها.
    function acknowledge(btn){
      const now = performance.now();
      if(now < readyAt || !noro.setState) return;
      const box = btn.getBoundingClientRect(), face = noro.getBoundingClientRect();
      const direction = (box.left + box.width/2 - face.left - face.width/2) / 230;
      noro.setState('acknowledge', {direction});
      readyAt = now + 1300;
    }
    list.className = 'bt-choices' + (wide ? ' bt-wide' : '');
    if(personal) list.classList.add('bt-personal');
    list.innerHTML = rows.map(([id,title,image,detail])=>`
      <button data-choice="${escA(id)}" aria-pressed="${active.includes(id)}">
        ${image}<span><bdi>${esc(title)}</bdi>${detail ? `<small>${esc(detail)}</small>` : ''}</span>
      </button>`).join('');
    list.querySelectorAll('button').forEach(btn=>btn.onclick = () => {
      const pressed = !multiple || btn.getAttribute('aria-pressed') !== 'true';
      if(!multiple) list.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed','false'));
      btn.setAttribute('aria-pressed',pressed);
      if(personal && pressed) acknowledge(btn);
      if(multiple && !list.querySelector('[aria-pressed=true]')){
        noro.setAttribute('state',initial);
        readyAt = 0;
      }
      select(btn.dataset.choice, pressed);
    });
    one('.bt-panel').append(list);
  }

  function goal(){
    screen(1,'أهلًا بك في بيان! <span>ما هدفك؟</span>',exit,'welcome');
    choices([
      ['school','أدرس منهجًا مدرسيًا',art('reading'),'دروس وتدريبات تناسب صفّي'],
      ['exam','أستعدّ لاختبار',art('ielts'),'تدريب على مهارات الاختبار']
    ],[study.k], k => {
      if(k !== study.k){
        Object.assign(study,{k,cur:'',gr:'',ex:[]});
        activity = '';
      }
      next.disabled = false;
    },{wide:true});
    action('متابعة',path);
    next.disabled = !study.k;
  }

  async function path(){
    const school = study.k === 'school';
    const panel = screen(2,school ? 'ما منهجك الدراسي؟' : 'أيّ الاختبارات يهمّك؟',goal);
    panel.innerHTML = '<p role="status">لحظة لتحميل الخيارات…</p>';
    action('متابعة',null);
    let data;
    try{ data = await loadStudy(); }catch{}
    if(!panel.isConnected) return;
    if(!data || (school ? !data.school.length : data.examError || !data.examScale || !data.exams.length)){
      panel.innerHTML = '<p role="alert">تعذّر عرض الخيارات الآن. يمكنك إعادة المحاولة أو تجربة نشاط دون اختيار مسار.</p>';
      action('إعادة المحاولة',path,'تجربة نشاط',() => subject(['en','science','aptitude']));
      return;
    }
    options = data;
    panel.innerHTML = school ? '' : '<p>يمكنك اختيار أكثر من اختبار.</p>';
    if(school){
      choices(options.school.map(x=>[String(x.id),x.name,art('study')]),[study.cur],id=>{
        if(study.cur !== id) study.gr = '';
        study.cur = id;
        next.disabled = false;
      },{wide:true});
      action('متابعة',grade);
      next.disabled = !study.cur;
    }else{
      choices(options.exams.map(x=>[String(x.id),x.name,art(x.slug === 'qudurat' ? 'math' : x.slug === 'ielts' ? 'ielts' : 'english')]),study.ex,(id,on)=>{
        study.ex = on ? [...study.ex,id] : study.ex.filter(x=>x !== id);
        next.disabled = !study.ex.length;
        activity = '';
      },{wide:true,multiple:true});
      action('متابعة',examActivity);
      next.disabled = !study.ex.length;
    }
  }

  function grade(){
    screen(3,'ما صفّك الدراسي؟',path);
    choices([...selectedSchool().levels].sort((a,b)=>a.rank-b.rank).map((l,i)=>[
      study.cur+'|'+l.id,l.name,`<em>${AR(i+1)}</em>`
    ]),[study.gr],id=>{study.gr = id; next.disabled = false;},{wide:true});
    action('متابعة',() => subject(available()));
    next.disabled = !study.gr;
  }

  function examActivity(){
    const ids = available();
    if(ids.length > 1) return subject(ids);
    activity = ids[0];
    referral(path);
  }

  function subject(ids, again = false){
    const back = study.k === 'school' && study.gr ? grade : path;
    screen(3.5,'بأيّ نشاط نبدأ؟',back);
    choices(ids.map(id=>{
      const [name,desc,image] = activities[id];
      return [id,name,art(image),desc];
    }),[activity],id=>{activity = id; next.disabled = false;},{wide:true});
    action('متابعة',() => {
      if(again){
        returnToReferral = () => subject(ids,true);
        beginActivity();
      }else referral(() => subject(ids));
    });
    next.disabled = !ids.includes(activity);
  }

  let returnToReferral;
  function referral(back){
    returnToReferral = () => referral(back);
    screen(4,'كيف عرفت عن بيان؟',back,'listening');
    choices(sources.map(([id,name,svg])=>[id,name,svg || google]),[source],id=>{
      source = id;
      next.disabled = false;
    });
    action('متابعة',beginActivity,'تخطّي السؤال',()=>{source=''; beginActivity();});
    next.disabled = !source;
  }

  function beginActivity(){
    if(activity === 'en') review();
    if(activity === 'science') lab();
    if(activity === 'aptitude') challenge();
  }

  function review(){
    // عارض الطالب نفسه، مع بقاء التقدير وطريقة التذكّر في ذاكرة الجولة وحدها.
    const calm = calmNow(), queue = cards.map(c=>({...c})), practice = [];
    const page = document.createElement('div');
    page.className = 'bt-review';
    page.innerHTML = runHTML({en:false, calm, title:'تذكّرها', back:'رجوع'});
    app.replaceChildren(page);
    window.scrollTo(0,0);
    const host = page.querySelector('#fcStage');
    host.dir = 'ltr';
    host.lang = 'en';
    page.querySelector('#bk').onclick = () => { app.replaceChildren(root); returnToReferral(); };
    const stage = cardStage(host, {en:true, calm, keys:true, onRate:async (grade, btn)=>{
      stage.hold(btn);
      const card = queue.shift();
      if(grade === 1){
        card.my_note = await stage.miss(card.my_note);
        if(!page.isConnected) return;
        queue.push(card);
      }else{
        // للسؤال في القمّة سياق آخر من أمثلة البطاقة، ولا تمرّ إليه ملاحظة الزائر.
        const original = cards.find(c=>c.id === card.id);
        practice.push({...original, note:examples(card.note).filter(s=>s !== card._ex).join('؛')});
      }
      if(queue.length) show(grade === 1 ? 'under' : 'away');
      else{
        app.replaceChildren(root);
        const panel = screen(5,'لنجرّب الكلمات في جمل جديدة!',review,'insight');
        panel.innerHTML = '<p role="status">اختر الكلمة المناسبة لكلّ جملة لتصل إلى القمّة.</p>';
        action('لعب The Summit',()=>climb(practice));
      }
    }});
    function show(how){
      page.querySelector('#fcLeft').textContent = `بقي ${AR(queue.length)} من ${AR(cards.length)}`;
      page.querySelector('#fcProg').style.inlineSize = 100*practice.length/cards.length + '%';
      stage.show(queue[0],queue.length,how);
    }
    show();
  }

  function climb(practice){
    const opened = openSummit({subject:{id:'welcome',code:'sk_lab'}, cards:practice, trial:true, onExit(correct){
      root.inert = false;
      if(Number.isInteger(correct)){
        finish(correct === 3 ? 'ثلاث إجابات صحيحة من ثلاث!' : 'كلمات الجولة للمراجعة');
        one('.bt-finish strong').insertAdjacentHTML('afterend',`<ul>${cards.map(c=>`<li><bdi>${esc(c.front)}</bdi> — ${esc(c.back.split(' · ')[0])}</li>`).join('')}</ul>`);
      }
      else action('العودة إلى اللعبة',()=>climb(practice),'إنهاء التجربة',()=>finish());
    }});
    if(opened === false){
      one('.bt-panel [role=status]').textContent = 'تعذّر فتح اللعبة لأن تخزين الجلسة غير متاح.';
      action('إنهاء التجربة',()=>finish());
    }else root.inert = true;
  }

  function lab(){
    const panel = screen(5,'أيّ تجربة نبدأ بها؟',returnToReferral,'explaining');
    // يفتح الاختيار المختبر مباشرة. تبقى التجربة الثانية متاحة عند الرجوع.
    one('.bt-bottom').hidden = true;
    const labs = [
      {title:'عبور النهر', question:'كيف توجّه القارب ليصل إلى المرسى المقابل؟',
        src:'/sims/river-crossing.html',
        art:`<svg viewBox="0 0 100 100" aria-hidden="true">
          <rect x="3" y="5" width="94" height="90" rx="22" fill="#a7cf82"/>
          <path d="M3 24Q28 18 51 24T97 24V76Q72 82 50 76T3 76Z" fill="#59bfce"/>
          <path d="M13 39q6-4 12 0t12 0m33 21q5-4 10 0t10 0" stroke="#d5f6ff" stroke-width="3" fill="none"/>
          <path d="M28 77 67 25" stroke="#965d10" stroke-width="3" stroke-dasharray="4 5" fill="none"/>
          <path d="M22 73h13v13H22zM22 15h13v14H22z" fill="#ac7544"/>
          <path d="M29 18V5l14 5-12 4" fill="#0d345e"/>
          <g transform="translate(49 50) rotate(34)" stroke="#0d345e" stroke-width="2.6">
            <path d="M0-21Q14-11 10 16Q0 21-10 16Q-14-11 0-21Z" fill="white"/>
            <path d="M-9-3H9M-9 8H9M-4 18h8v5h-8z" fill="#0d345e"/>
          </g>
        </svg>`},
      {title:'مختبر المياه ثلاثي الأبعاد', question:'هل تتساوى ثلاث عيّنات من الماء في درجة الحموضة؟',
        src:'/sims/ph-water-3d.html', art:art('chemistry')}
    ];
    panel.innerHTML = `<div class="bt-choices bt-wide bt-labs">${labs.map(lab =>
      `<button type="button" aria-haspopup="dialog">${lab.art}<span>${lab.title}<small>${lab.question}</small></span>${icon('left')}</button>`
    ).join('')}</div>`;
    panel.querySelectorAll('button').forEach((button, index) => {
      button.onclick = () => openLab(labs[index]);
    });
  }

  function openLab({title,src}){
    const dialog = document.createElement('dialog');
    dialog.className = 'bt-sim';
    dialog.setAttribute('aria-label', title);
    dialog.innerHTML = `<div><button class="bw-link">${icon('back')} رجوع</button>
      <button class="bw-action">إنهاء التجربة</button></div>
      <iframe title="${title}" sandbox="allow-scripts" src="${src}"></iframe>`;
    root.append(dialog);
    dialog.querySelector('.bw-link').onclick = () => dialog.close();
    dialog.querySelector('.bw-action').onclick = () => dialog.close('finish');
    dialog.onclose = () => {
      dialog.remove();
      if(dialog.returnValue === 'finish') finish();
    };
    dialog.showModal();
  }

  function challenge(){
    const panel = screen(5,'كم يصبح سعر الكتاب بعد الخصمين؟',returnToReferral,'thinking');
    panel.innerHTML = '<p>سعر كتاب ٢٠٠ جنيه. خُفّض سعره ٢٠٪، ثم خُصم ١٠٪ من السعر الجديد.</p>';
    const reasons = [
      'طرح ١٠ جنيهات يخلط بين النسبة والمبلغ. كم تساوي ١٠٪ من السعر الجديد؟',
      'جمع النسبتين يفترض أن الخصمين من السعر نفسه. الخصم الثاني يُحسب من ١٦٠ جنيهاً.',
      'إجابة صحيحة. بعد الخصم الأول بقي ١٦٠ جنيهاً. الخصم الثاني ١٦ جنيهاً، فيبقى ١٤٤ جنيهاً.'
    ];
    choices(['١٥٠','١٤٠','١٤٤'].map((n,i)=>[String(i),n+' جنيهاً','']),[],id=>{
      const ok = id === '2';
      const note = one('.bt-feedback');
      note.textContent = reasons[id];
      note.classList.toggle('bt-right',ok);
      one('luminous-sprite').setAttribute('state',ok?'mastery':'gentle_nudge');
      if(ok) action('متابعة',()=>finish());
      else action('عرض الحل',()=>{
        note.textContent = 'بعد خصم ٢٠٪ يصبح السعر ١٦٠ جنيهاً. نخصم ١٠٪ من ١٦٠، أي ١٦ جنيهاً، فيبقى ١٤٤ جنيهاً.';
        action('متابعة',()=>finish());
      });
      note.scrollIntoView({block:'nearest'});
    },{wide:true,personal:false});
    panel.insertAdjacentHTML('beforeend','<div class="bt-feedback" aria-live="polite"></div>');
    action('متابعة',()=>finish());
    next.disabled = true;
  }

  function finish(summary=''){
    const panel = screen(6,'هذه بداية رحلتك في بيان!',beginActivity,'mastery');
    panel.innerHTML = `<div class="bt-finish">${summary ? `<strong>${summary}</strong>` : ''}
      <p>بحسابك يمكنك حفظ تقدّمك في الدروس ومواصلة التعلّم من حيث توقّفت.</p>
      <a class="bw-link" href="/login">لديّ حساب بالفعل</a></div>`;
    action('إنشاء حساب',goRegister,'تجربة نشاط آخر',()=>subject(['en','science','aptitude'],true));
  }
  goal();
}
