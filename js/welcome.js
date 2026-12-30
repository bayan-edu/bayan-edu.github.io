import { app, bar, head, toggleTheme } from './ui.js';

const paths = {
  mail: 'M5 4h14q3 0 3 3v10q0 3-3 3H5q-3 0-3-3V7q0-3 3-3ZM3 6l9 7 9-7',
  audience: 'M18.5 18.5 5.5 5.5M5.5 17V5.5H17',
  down: 'M12 4v16m-7-7 7 7 7-7',
  replay: 'M4 11a8 8 0 1 1 1.7 6M4 5v6h6',
  left: 'M20 12H4m7-7-7 7 7 7',
  back: 'm15 6-6 6 6 6',
  login: 'M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4M3 12h12m-5-5 5 5-5 5',
  moon: 'M20.8 14A9 9 0 0 1 10 3.2 9 9 0 1 0 20.8 14Z',
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4',
  close: 'M6 6l12 12M6 18 18 6',
  pause: 'M9 6v12m6-12v12',
  play: 'M7 5v14l11-7Z',
  shield: 'M4 5l8-3 8 3v6q0 7-8 11-8-4-8-11ZM8.5 12l2.5 2.5 5-5',
  teacher: 'M2 8l10-5 10 5-10 5-10-5ZM6 10v6q6 5 12 0v-6M22 8v8',
};
export const icon = name => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
const trial = `<a class="bw-action" href="/try">بدء التجربة ${icon('left')}</a>`;
const login = '<a class="bw-action bw-secondary" href="/login">لديّ حساب بالفعل</a>';
export const sprite = (state, {still = false} = {}) => `<luminous-sprite age-tier="teen" motion-style="calm" state="${state}"${still ? ' still' : ''} size="100%" aria-hidden="true"></luminous-sprite>`;
const clay = name => `<img src="/img/kind/${name}.webp" alt="" width="80" height="80">`;

// رسوم المسارات مستقلة عن شارات أنواع المحتوى التي تدور حول نورو.
const tracks = [
  ['البكالوريا المصرية', 'دروس وتدريبات في العلوم المتكاملة والرياضيات واللغات والتاريخ والفلسفة.',
    '<circle cx="33" cy="12" r="8" fill="#ffb833"/><path fill="#f3ac38" d="M1 39 19 8l18 31Z"/><path fill="#be7123" d="M19 8v31h18Z"/><path fill="#ffcf64" d="m22 39 13-21 12 21Z"/><path fill="#da8831" d="M35 18v21h12Z"/>'],
  ['الثانوية السعودية', 'يمكنك دراسة مواد الثانوية والاستعداد للجامعة بمفردك أو مع معلّمك.',
    '<path fill="#138d60" d="M23 22q-9-8-19 0 2-11 16-7Q15 9 8 11q8-9 16 0 7-9 16 0-8-2-12 4 13-4 16 7-11-8-19 0l2 13h-6Z"/><path d="M5 27Q31 46 43 41M43 27Q17 46 5 41" stroke="#138d60" stroke-width="3.5" stroke-linecap="round" fill="none"/>'],
  ['IELTS', 'تبدأ بتحديد مستواك، ثم تتدرّب على القراءة والاستماع والكتابة والمحادثة.',
    '<path d="M5 15 24 4l19 11v2H5Z" fill="#5956bb" stroke="#5956bb" stroke-width="4" stroke-linejoin="round"/><circle cx="24" cy="12" r="3" fill="#ffd25f"/><path d="M6 20h36v17H6Z" fill="#e4e4ff"/><path d="M9 20v16m10-16v16m10-16v16m10-16v16" stroke="#7879da" stroke-width="5"/><rect x="5" y="36" width="38" height="4" rx="1.5" fill="#8889e5"/><rect x="2" y="40" width="44" height="4" rx="2" fill="#514da4"/>'],
  ['STEP', 'تتدرّب على فهم ما تقرأ وتسمع، وعلى قواعد اللغة الإنجليزية استعداداً للاختبار.',
    '<rect x="7" y="6" width="33" height="39" rx="6" fill="#417af4"/><rect x="11" y="10" width="25" height="31" rx="3" fill="#e4efff"/><rect x="16" y="3" width="15" height="9" rx="3" fill="#173961"/><path fill="none" stroke="#3377ed" stroke-width="3" stroke-linecap="round" d="m15 21 3 3 5-6m4 3h5M16 32h16"/>'],
  ['القدرات العامة', 'تتدرّب على أسئلة لفظية وكمّية، وتعرف لماذا قد تبدو بعض الإجابات الخاطئة صحيحة.',
    '<circle cx="21" cy="27" r="19" fill="#f45358"/><circle cx="21" cy="27" r="13" fill="white"/><circle cx="21" cy="27" r="7" fill="#f45358"/><path stroke="#1a4267" stroke-width="3" stroke-linecap="round" d="M21 27 39 9"/><path fill="#159fbb" d="M32 16V9l9-8v7h7l-9 8Z"/>'],
  ['مكتبة بيان', 'قصص وكتب بالعربية والإنجليزية تناسب مستواك. يمكنك الاستماع إليها أو قراءتها بصوتك.',
    '<path fill="#317be6" d="M2 10h44v31H2Z"/><path fill="#a5e8fe" d="M5 6q12-1 19 5v29q-8-6-19-5Z"/><path fill="#56b4ff" d="M43 6q-12-1-19 5v29q8-6 19-5Z"/><path fill="#ffb629" d="M31 8l6-2v18l-3-3-3 4Z"/>'],
  ['English Lab', 'تستمع إلى حوار بالإنجليزية، ثم تسجّل أحد الأدوار بصوتك وتقارن نطقك بالنطق الأصلي.',
    '<path d="M7 29v-6a17 17 0 1 1 34 0v6" fill="none" stroke="#9553d9" stroke-width="6"/><rect x="2" y="22" width="14" height="20" rx="6" fill="#743ac7"/><rect x="32" y="22" width="14" height="20" rx="6" fill="#743ac7"/>']
];

function stage(){
  return `<div class="bw-stage" aria-hidden="true">
    <svg viewBox="0 0 520 440" class="bw-sky" fill="none">
      <ellipse cx="260" cy="219" rx="239" ry="150" transform="rotate(-21 260 219)" stroke="currentColor" stroke-width="2.5" stroke-dasharray="4 10" stroke-linecap="round"/>
      <circle cx="201" cy="54" r="5" fill="#46bcca"/><circle cx="477" cy="194" r="5" fill="#839df9"/><circle cx="96" cy="244" r="4" fill="#ffbd45"/>
    </svg>
    ${clay('simulation')}${clay('audio')}${clay('video')}${clay('book')}
    ${sprite('welcome')}
  </div>`;
}

function trackBar(){
  return `<section class="bw-tracks" id="bw-tracks" aria-label="المسارات">
    <div class="bw-limit bw-strip">
      <button aria-label="المسار السابق" data-dir="-1">${icon('back')}</button>
      <div class="bw-rail">${tracks.map(([name,,art], i) => `
        <button data-track="${i}" aria-expanded="false" aria-controls="bw-detail">
          <svg viewBox="0 0 48 48" width="38" height="38" aria-hidden="true">${art}</svg><bdi>${name}</bdi>
        </button>`).join('')}</div>
      <button aria-label="المسار التالي" data-dir="1">${icon('back')}</button>
      <button class="bw-motion" aria-label="إيقاف حركة المسارات">${icon('pause')}</button>
    </div>
    <div id="bw-detail" hidden class="bw-limit"></div>
  </section>`;
}

const howTitle = 'كيف تتعلّم مع بيان؟';
const teacherTopics = [
  ['progress','ماذا أتقن طلابك؟',
    'تابع مستوى الإتقان حسب الصف والمادة وفروعها. راجع محاولات كلّ طالب لتحدّد من يحتاج إلى مزيد من المتابعة.',
    'M4 20V10m8 10V4m8 16V7'],
  ['diagnosis','لماذا أخطأ الطالب؟',
    'تعرّف إلى الأخطاء التي تتكرّر لدى الطالب، واطّلع على تشخيصها وطرق معالجتها لتختار كيف تعيد شرح الفكرة.',
    'M17 17l5 5M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM7 10l2 2 4-4'],
  ['feedback','ملاحظاتك تصنع فرقًا',
    'صحّح الإجابات المقالية والشفهية، واستمع إلى القراءات الجهرية. أرسل ملاحظاتك إلى الطالب وتابع معه عبر الرسائل.',
    'M5 3h14a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-9l-7 4V5a2 2 0 0 1 2-2ZM8 8h8m-8 5h5'],
  ['author','شارك خبرتك التعليمية',
    'أنشئ دروسًا تفاعلية، واربط أسئلتك بأهداف التعلّم، وأضف بطاقات للمراجعة. تتاح أدوات التأليف وفق صلاحياتك في المقرّر.',
    'M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15']
];

// رسوم رمزيّة فقط. لا تعرض صفحة الزائر محاولات أو بيانات من لوحة المعلّم.
export function teacherBoard(){
  return `<div class="bw-board" aria-hidden="true">
    <svg viewBox="0 0 500 380" fill="none">
      <defs>
        <linearGradient id="bw-chalk" x1="0" y1="0" x2=".9" y2="1">
          <stop stop-color="#157c80"/><stop offset="1" stop-color="#105268"/>
        </linearGradient>
      </defs>
      <ellipse cx="246" cy="194" rx="224" ry="169" fill="#4bc9c7" opacity=".11"/>
      <ellipse cx="245" cy="342" rx="223" ry="15" fill="#15486e" opacity=".11"/>
      <g stroke-linecap="round" stroke-linejoin="round">
        <path d="M118 248 88 335m198-87 30 87" stroke="#995b31" stroke-width="17"/>
        <path d="M115 248 85 335m198-87 30 87" stroke="#e9a555" stroke-width="11"/>
        <rect x="33" y="55" width="374" height="227" rx="18" fill="#b7753b"/>
        <rect x="33" y="48" width="374" height="227" rx="18" fill="#ffce81"/>
        <rect x="44" y="59" width="352" height="204" rx="10" fill="url(#bw-chalk)" stroke="#e5a256" stroke-width="4"/>
        <path d="M53 113V77q0-8 9-8h92" stroke="#90e5df" stroke-width="4" opacity=".3"/>
        <path d="m69 207 44-15m-39 25 35-12m213-103 35-13m-29 21 35-13" stroke="#ebfffa" opacity=".16" stroke-width="5"/>
        <g transform="translate(194 157)" stroke="#efffff" stroke-width="6">
          <g data-sketch="progress">
            <path d="M-68 57Q-85 29-34 23T-15-7Q-37-32 28-28" stroke-dasharray="3 12"/>
            <path d="M35 53V-64l58 19-58 19m-22 79h44" stroke="#ffda71"/>
            <circle cx="-69" cy="59" r="6" fill="white"/>
          </g>
          <g data-sketch="diagnosis">
            <path d="M-6-60h-55q-12 0-12 12v100q0 10 10 10h72q10 0 10-10V39m-72-72h32m-32 25h15m-15 24h12m-12 23h32"/>
            <path d="M43 22 78 57" stroke="#ffdc77" stroke-width="15"/>
            <circle cx="15" cy="-7" r="41" stroke="#ffdc77" stroke-width="8"/>
            <path d="M-8-11q3-15 19-19" stroke="#acebe4"/>
          </g>
          <g data-sketch="feedback">
            <path d="M-28 21h-11l-27 22V21q-15 0-15-15v-48q0-14 14-14h76q15 0 15 14v13m-82-1h54m-54 21h20"/>
            <path d="M0-10h66q14 0 14 14v29q0 14-14 14v19L41 47H0q-14 0-14-14V4Q-14-10 0-10Zm9 29h1m21 0h1m21 0h1" stroke="#ffdc77"/>
          </g>
          <g data-sketch="author">
            <path d="M0-23q-35-19-80-11v86q45-8 80 11 35-19 80-11V2M0-23v86m-60-72 37 6m-37 18 37 6"/>
            <path d="m23 13 6-23 54-55 17 17L46 7Zm47-65 17 17" stroke="#ffdc77"/>
          </g>
        </g>
        <path d="M71 257h30m8 0h18" stroke-width="7" stroke="#fff"/>
        <rect x="245" y="246" width="57" height="15" rx="4" fill="#e48c48"/>
        <path d="M247 258h53" stroke="#633f31" stroke-width="6"/>
        <rect x="24" y="268" width="393" height="13" rx="6" fill="#eda051"/>
        <path d="M30 269h381" stroke="#ffda97" stroke-width="5"/>
        <g stroke-width="5">
          <path d="M27 319h123a12 12 0 0 1 0 24H27" fill="#e3f1ff" stroke="#376cda"/>
          <path d="M144 296H50a11 11 0 0 0 0 22h94" fill="#fff6df" stroke="#eb9c31"/>
          <path d="M62 325v19l7-5 7 5v-19Z" fill="#ff7461" stroke="none"/>
        </g>
      </g>
    </svg>
    ${sprite('34_acknowledge', {still:true})}
  </div>`;
}

function forTeachers(){
  return `<section id="bw-teachers" class="bw-tint" aria-labelledby="bw-teacher-heading">
    <div class="bw-limit bw-teachers">
      <div class="bw-teacher-intro">
        <p>بيان للمعلّمين</p>
        <h2 id="bw-teacher-heading">اعرف أين يتعثّر طلابك، <span>وكيف تساعدهم.</span></h2>
      </div>
      ${teacherBoard()}
      <div class="bw-topics">
        ${teacherTopics.map(([id,title,copy,path])=>`
          <details name="bw-teaching" data-topic="${id}"${id==='diagnosis' ? ' open' : ''}>
            <summary><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" aria-hidden="true"><path d="${path}"/></svg>
              ${title}${icon('back')}</summary>
            <p>${copy}</p>
          </details>`).join('')}
        <a class="bw-action" href="/teachers">اكتشف بيان للمعلّمين ${icon('left')}</a>
      </div>
    </div>
  </section>`;
}

function features(){
  const benefits = [
    ['simulation','فهم أعمق','في المختبرات التفاعلية يمكنك توقّع النتيجة واختبارها بنفسك.'],
    ['book','نصوص تتفاعل معها','تتعرف على معاني الكلمات والمصطلحات في سياق الدرس فتتذكرها بشكل أفضل.'],
    ['recording','الإنجليزية بصوتك','استمع إلى الحوار، وسجل بصوتك، وقارن نطقك بالنطق الأصلي.'],
    ['quiz','تتعلّم من أخطائك','تعرف سبب الخطأ المحتمل في إجابتك، وما يساعدك على تصحيحه.'],
    ['deck','مراجعة في وقتها','يستخدم بيان خوارزمية حديثة مبنية على أبحاث التكرار المتباعد لتحديد موعد مراجعة كل بطاقة حسب أدائك.'],
    ['infographic','تقدّم تراه','تابع تطوّر أدائك، واكتشف ما أتقنته وما يحتاج إلى مزيد من التدريب.'],
  ];
  return `<section class="bw-limit bw-benefits" id="bw-how" aria-labelledby="bw-how-title">
    <h2 id="bw-how-title" data-reveal>${howTitle}</h2>
    <div>
      ${benefits.map(([art,title,text])=>`<article data-reveal>
        ${clay(art)}<h3>${title}</h3><p>${text}</p>
      </article>`).join('')}
    </div>
  </section>`;
}

function mentor(){
  return `<section class="bw-limit bw-mentor" aria-labelledby="bw-mentor-title">
    <div class="bw-mentor-copy" data-reveal>
      <h2 id="bw-mentor-title">معلّمك <span>أقرب إليك</span></h2>
      <p>اختر معلّمك، وشاركه رحلة تعلّمك. يتابع تقدّمك، ويعرف أين تحتاج إلى المساعدة، ويمكنك أن تسأله وتتلقّى ملاحظاته.</p>
    </div>
    <figure class="bw-connection" data-reveal>
      <img width="1232" height="628" loading="lazy" decoding="async" src="/img/welcome/progress.webp" alt="رسم توضيحي للأداء الأسبوعي الذي يتابعه المعلّم">
      <div class="bw-mentor-noro">${sprite('welcome',{still:true})}</div>
    </figure>
  </section>`;
}

function devices(){
  return `<section class="bw-limit bw-devices" aria-labelledby="bw-devices-title">
    <div class="bw-device-copy" data-reveal>
      <h2 id="bw-devices-title">بيان معك، <span>أينما كنت.</span></h2>
      <p>ادرس وراجع وتدرّب على حاسوبك أو هاتفك أو جهازك اللوحي.</p>
    </div>
    <div class="bw-device-scene" data-reveal dir="ltr" aria-hidden="true">
      <svg viewBox="0 0 720 398" fill="none">
        <ellipse cx="349" cy="199" rx="334" ry="157" transform="rotate(-12 349 199)" stroke="currentColor" stroke-width="2.5" stroke-dasharray="3 11" stroke-linecap="round"/>
      </svg>
      <div class="bw-laptop"><img loading="lazy" decoding="async" src="/img/welcome/laptop.webp" alt=""></div>
      <div class="bw-tablet"><img loading="lazy" decoding="async" src="/img/welcome/tablet.webp" alt=""></div>
      <div class="bw-phone"><img loading="lazy" decoding="async" src="/img/welcome/phone.webp" alt=""></div>
      ${sprite('welcome',{still:true})}
    </div>
  </section>`;
}

// ترتيب العناصر في المستند يبدأ من اليمين. نؤخّر فقط ما دخل معًا، حتى لا ينتظر
// الزائر على الهاتف بطاقاتٍ مرّ بها، ولا تعود الحركة عند الرجوع إلى أعلى الصفحة.
export function revealOnScroll(root){
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  if(reduce.matches || !('IntersectionObserver' in window)) return;
  const pending = new Set(root.querySelectorAll('[data-reveal]'));
  const stop = () => {
    observer.disconnect();
    reduce.removeEventListener('change', stop);
    pending.forEach(el=>el.classList.remove('bw-wait'));
    pending.clear();
  };
  // قد يصل الصف الثاني في دفعة مستقلة قبل اكتمال تتابع الصف الأول.
  let nextStart = 0;
  const observer = new IntersectionObserver(entries=>{
    if(!root.isConnected) return stop();
    const now = performance.now();
    for(const {target, isIntersecting, boundingClientRect} of entries){
      if(!isIntersecting && boundingClientRect.bottom > 0) continue;
      observer.unobserve(target);
      pending.delete(target);
      target.classList.remove('bw-wait');
      if(isIntersecting){
        const delay = Math.min(620,Math.max(0,nextStart-now));
        target.style.setProperty('--bw-delay', delay+'ms');
        nextStart = now + delay + 105;
        target.classList.add('bw-enter');
      }
    }
    if(!pending.size) stop();
  }, {rootMargin:'0px 0px -24px'});
  reduce.addEventListener('change',stop);
  pending.forEach(el=>{ el.classList.add('bw-wait'); observer.observe(el); });
}

function wireTracks(root){
  const one = selector => root.querySelector(selector);
  const all = selector => root.querySelectorAll(selector);
  const trackButtons = all('[data-track]');
  const detail = one('#bw-detail');
  let index = -1;
  function selectTrack(i){
    index = index === i ? -1 : i;
    trackButtons.forEach((btn,j) => btn.setAttribute('aria-expanded',j === index));
    detail.hidden = index < 0;
    if(detail.hidden) return;
    trackButtons[i].scrollIntoView({block:'nearest',inline:'nearest'});
    detail.innerHTML = `<strong><bdi>${tracks[i][0]}</bdi></strong><p>${tracks[i][1]}</p>
      <a href="/try" class="bw-link">بدء التجربة ${icon('left')}</a>`;
    detail.scrollIntoView({block:'nearest'});
  }
  trackButtons.forEach((btn,i)=>btn.onclick = () => selectTrack(i));
  // التنقّل في الشريط لا يختار مساراً ولا يحرّك الصفحة رأسياً.
  const strip = one('.bw-strip'), rail = one('.bw-rail'), motion = one('.bw-motion');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let timer, visible = false, paused = false;
  function move(step = 1){
    const width = trackButtons[0].getBoundingClientRect().width;
    if(!width || rail.scrollWidth <= rail.clientWidth) return;
    const end = Math.round((rail.scrollWidth - rail.clientWidth) / width);
    let pos = Math.max(0, Math.min(end, Math.round(-rail.scrollLeft / width)));
    // ندوّر زرّاً خارج المشهد ونثبّت ما يراه الزائر قبل الخطوة التالية.
    // تبقى الأزرار نفسها بأسمائها وأحداثها، ولا ترتدّ الحركة عند آخر مسار.
    if(pos + step > end || pos + step < 0){
      if(step > 0) rail.append(rail.firstElementChild);
      else rail.prepend(rail.lastElementChild);
      pos -= step;
      rail.scrollTo({left:-width * pos, behavior:'instant'});
    }
    rail.scrollTo({left:-width * (pos + step), behavior:reduce.matches ? 'instant' : 'smooth'});
  }
  function schedule(){
    clearTimeout(timer);
    if(paused || !visible || reduce.matches || document.hidden || index >= 0 ||
      strip.querySelector(':focus-visible') ||
      (matchMedia('(hover:hover)').matches && strip.matches(':hover')) || !root.isConnected) return;
    timer = setTimeout(()=>{
      if(!root.isConnected) return;
      move();
      schedule();
    },5000);
  }
  function pause(value){
    paused = value;
    motion.innerHTML = icon(paused ? 'play' : 'pause');
    motion.setAttribute('aria-label', paused ? 'تشغيل حركة المسارات' : 'إيقاف حركة المسارات');
    schedule();
  }
  motion.onclick = ()=>{
    if(paused && index >= 0) selectTrack(index);
    pause(!paused);
  };
  rail.addEventListener('pointerdown',()=>pause(true));
  all('[data-dir]').forEach(btn=>btn.onclick = () => { pause(true); move(Number(btn.dataset.dir)); });
  strip.onpointerenter = ()=>clearTimeout(timer);
  strip.onpointerleave = ()=>requestAnimationFrame(schedule);
  strip.addEventListener('focusin',()=>clearTimeout(timer));
  strip.addEventListener('focusout',()=>requestAnimationFrame(schedule));
  const observer = new IntersectionObserver(([entry])=>{
    visible = entry.isIntersecting;
    if(!root.isConnected){
      observer.disconnect();
      document.removeEventListener('visibilitychange',schedule);
      reduce.removeEventListener('change',schedule);
    }
    schedule();
  });
  observer.observe(strip);
  document.addEventListener('visibilitychange',schedule);
  reduce.addEventListener('change',schedule);
}

export function welcomeNav(links, action = ''){
  return `<nav class="bw-nav" aria-label="تصفّح بيان">
      <div class="bw-limit">
        ${links}
        <button class="bw-theme" aria-label="تبديل السمة">${icon('moon')}${icon('sun')}</button>
        <a class="bw-sign" href="/login">${icon('login')} الدخول</a>
        ${action}
      </div>
      <svg viewBox="0 0 1440 25" preserveAspectRatio="none" aria-hidden="true"><path fill="currentColor" d="M0 0H1440V7C1230 29 1050 8 840 8S325 39 0 9Z"/></svg>
    </nav>`;
}

// البريد قناة بديلة حتى إذا تعذّر الاتصال بصندوق الإدارة.
export function welcomeFooter(logo, teachers = false){
  const root = app.querySelector('.bw');
  const preview = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  const motto = 'حيث يلتقي المعلّم وطلابه';
  root.insertAdjacentHTML('beforeend', `
    <footer class="bw-footer">
      <svg class="bw-shore" viewBox="0 0 1440 32" preserveAspectRatio="none" aria-hidden="true">
        <path fill="currentColor" d="M0 17Q267 -12 676 15T1440 8V32H0Z"/>
      </svg>
      ${teachers ? '' : `<div class="bw-invite"><h2>بيان، ${motto}.</h2>${trial}</div>`}
      <div class="bw-limit">
        <div class="bw-directory">
          <div><a href="/" aria-label="بيان، الصفحة الرئيسية">${logo}</a>
            ${teachers ? `<p>${motto}</p>` : ''}</div>
          <nav aria-label="روابط بيان">
            ${teachers ? '<a href="/">الصفحة الرئيسية</a><a href="/login">تسجيل الدخول</a>'
              : `<button data-go="bw-how">${howTitle}</button><a href="/teachers">للمعلّمين ${icon('audience')}</a>`}
          </nav>
          <div class="bw-reach">
            <button aria-haspopup="dialog" aria-controls="bw-contact">${icon('mail')} تواصل معنا</button>
            <a dir="ltr" href="mailto:info@bayanclass.com">info@bayanclass.com</a>
          </div>
        </div>
        <div class="bw-legal">
          <small dir="rtl">منصة بيان <bdi dir="rtl"><span>©</span> ${new Date().getFullYear()}</bdi></small>
          <a href="/privacy.html">سياسة الخصوصية</a></div>
      </div>
    </footer>`);
  // رابط مراجعة التذييل يتجنّب تجزئة العنوان المحجوزة للدخول في المنصّة.
  if(preview && new URLSearchParams(location.search).get('preview') === 'footer'){
    document.fonts.ready.then(() => requestAnimationFrame(() => {
      root.querySelector('.bw-footer')?.scrollIntoView({block:'end',behavior:'instant'});
    }));
  }
  root.insertAdjacentHTML('beforeend', `
    <dialog class="bw-contact" id="bw-contact" aria-labelledby="bw-contact-title" aria-describedby="bw-contact-info">
      <div class="bw-letter">
        <button type="button" class="bw-dismiss" aria-label="إغلاق">${icon('close')}</button>
        ${sprite('34_acknowledge',{still:true})}
        <h2 id="bw-contact-title">يسعدنا أن نسمع منك!</h2>
        <p id="bw-contact-info">سجّل الدخول للتواصل معنا ومتابعة الردود على رسائلك.</p>
        <div class="bw-contact-actions">
          <a class="bw-action" href="/contact" autofocus>تسجيل الدخول ${icon('login')}</a>
          <a class="bw-action bw-secondary" href="/contact?signup=1">إنشاء حساب</a>
        </div>
        <p class="bw-help">تواجه مشكلة في الدخول؟ <a dir="ltr" href="mailto:info@bayanclass.com">info@bayanclass.com</a></p>
      </div>
    </dialog>`);
  const dialog = root.querySelector('#bw-contact');
  root.querySelector('[aria-controls="bw-contact"]').onclick = () => {
    dialog.querySelector('luminous-sprite').setAttribute('theme',document.documentElement.dataset.theme);
    dialog.showModal();
    dialog.scrollTop = 0;
  };
  dialog.querySelector('.bw-dismiss').onclick = () => dialog.close();
  dialog.onclick = e => { if(e.target === dialog) dialog.close(); };
}

export function showWelcome(){
  head('', '', true);
  bar.replaceChildren();
  document.body.classList.add('gate');
  const logo = document.querySelector('#brand .compact').outerHTML;
  app.innerHTML = `<div class="bw">
    ${welcomeNav(`
        <button class="bw-brand" data-go="bw-home" aria-label="بيان، أعلى الصفحة">${logo}</button>
        <button data-go="bw-tracks">المسارات</button>
        <button data-go="bw-how">${howTitle}</button>
        <a class="bw-audience" href="/teachers">للمعلّمين ${icon('audience')}</a>`,trial)}
    <main>
      <section id="bw-home" class="bw-hero">
        <div class="bw-limit">
          <div class="bw-copy">
            <h1>تعلَّم <span>صح<svg viewBox="0 0 132 18" preserveAspectRatio="none" aria-hidden="true"><path d="M3 14Q54 -7 129 11Q132 14 127 15Q57 7 5 18Q0 18 3 14" fill="#ffbd39"/></svg></span><br><small>افهم أكثر، وتذكّر&nbsp;أطول، وتقدّم بثقة.</small></h1>
            <p>تعلّم بطريقتك، بمفردك أو مع معلّمك، من خلال دروس تفاعلية وتدريبات على المناهج الدراسية والاختبارات.</p>
            <div class="bw-actions">${trial}${login}</div>
            <a class="bw-teacher-link" href="/teachers">${icon('teacher')} هل أنت معلّم؟ اكتشف بيان للمعلّمين ${icon('left')}</a>
          </div>
          ${stage()}
        </div>
        <svg class="bw-waves" viewBox="0 0 1440 180" preserveAspectRatio="none" aria-hidden="true">
          <path fill="#50d3c1" opacity=".11" d="M0 35C247 27 340 220 849 139S1280 16 1440 6V180H0Z"/>
          <path fill="#6cb6ff" opacity=".11" d="M0 90C420 188 533 66 936 130S1287 150 1440 75V180H0Z"/>
          <path fill="#68d2da" opacity=".12" d="M0 76Q190 95 305 147T745 158Q1210 203 1440 110V180H0Z"/>
        </svg>
      </section>
      ${trackBar()}${features()}${mentor()}${devices()}${forTeachers()}
      <aside class="bw-privacy">${icon('shield')} لا نبيع بياناتك، ولا نعرض إعلانات، ولا نتتبّعك خارج المنصة.</aside>
    </main>
  </div>`;
  welcomeFooter(logo);
  const root = app.firstElementChild;
  const stageEl = root.querySelector('.bw-stage');
  const noro = stageEl.querySelector('luminous-sprite');
  const board = root.querySelector('.bw-board');
  const teacher = board.querySelector('luminous-sprite');
  function drawTopic(topic){
    board.querySelectorAll('[data-sketch]').forEach(sketch=>
      sketch.classList.toggle('active',sketch.dataset.sketch === topic));
  }
  root.querySelectorAll('[data-topic]').forEach(item=>{
    if(item.open) drawTopic(item.dataset.topic);
    item.ontoggle = ()=>{ if(item.open) drawTopic(item.dataset.topic); };
  });
  // نسخة Compa الرسمية نفسها في «القمة» (9a84a45). لا يتوقف التصفّح على تحميلها.
  const fallback = () => {
    clearTimeout(timer);
    stageEl.classList.add('bw-missing');
  };
  const timer = setTimeout(fallback,8000);
  import('/games/summit/compa.scorm.js').then(() => {
    clearTimeout(timer);
    stageEl.classList.remove('bw-missing');
  }, fallback);

  root.querySelectorAll('[data-go]').forEach(button=>button.onclick = () => {
    document.getElementById(button.dataset.go).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
  });
  root.querySelector('.bw-theme').onclick = () => {
    toggleTheme();
    noro.setAttribute('theme',document.documentElement.dataset.theme);
    teacher.setAttribute('theme',document.documentElement.dataset.theme);
  };
  // إخراج الشخصية من المستند يوقف حلقة الرسم في Compa، ويستأنفها عند العودة.
  const observe = new IntersectionObserver(entries => {
    if(!root.isConnected) return observe.disconnect();
    for(const entry of entries){
      if(entry.target === stageEl){
        if(!entry.isIntersecting) noro.remove();
        else if(!noro.isConnected) stageEl.append(noro);
      }else{
        root.querySelector('.bw-nav').classList.toggle('bw-scrolled',entry.boundingClientRect.bottom <= 80);
      }
    }
  },{rootMargin:'-80px 0px 0px'});
  observe.observe(stageEl);
  observe.observe(root.querySelector('.bw-actions'));
  wireTracks(root);
  revealOnScroll(root);
}
