import { app, bar, head, toggleTheme, AR, esc } from './ui.js';
import { icon, sprite, teacherBoard, welcomeNav, welcomeFooter, revealOnScroll } from './welcome.js';
import { studentListHTML } from './analytics.js';
import { errors as patternsHTML } from './performance_page.js';
import { gradeBench, readGrade } from './teacher.js';
import { cardStage, runHTML, calmNow } from './cards_page.js';
import { cards as trialCards } from './try.js';

// لا تتصل الجولة بملفات الطلاب. تمرّر أمثلة محلية إلى دوالّ الرسم وحدها.
const tools = [
  { id:'progress', name:'متابعة التقدّم', art:'infographic', title:'من يحتاج إلى متابعة؟',
    copy:'قارن مستويات الإتقان وافتح بطاقة أحد الطلاب لتفهم موضع التعثّر.', render:progress },
  { id:'diagnosis', name:'تشخيص الأخطاء', art:'mindmap', title:'سؤال واحد، وخطآن مختلفان',
    copy:'قارن إجابتين عن سؤال في العلوم، واختر كيف تكشف سبب الخطأ.', render:diagnosis },
  { id:'feedback', name:'التصحيح والملاحظات', art:'worksheet', title:'كيف تساعد الطالب على التحسّن؟',
    copy:'راجع إجابة مقالية واكتب ملاحظة تبيّن للطالب خطوته التالية.', render:feedback },
  { id:'author', name:'إعداد المحتوى', art:'deck', title:'كيف تبدو بطاقتك للطالب؟',
    copy:'عدّل بطاقة مراجعة واقلبها كما يفعل الطالب في درس اللغة الإنجليزية.', render:author },
];
const signup = (secondary=false) => `<a class="bw-action${secondary?' bw-secondary':''}" href="/register?role=teacher">إنشاء حساب معلّم</a>`;
const url = id => '/teachers?tool=' + id;
// صفحة الأدوات محفوظة برابط مستقل للمراجعة ولا تظهر ضمن جولة التعريف.
const toolsPage = '/teachers?tools';
// المعاينة المحلية تقدّم ملف الجولة المعتمد خارج حزمة الموقع.
const tourPage = document.querySelector('meta[name="bayan-teacher-tour"]')?.content;

function wireFinale(doc, video){
  // داخل المشغّل حتى تبقى الخاتمة مرئية في وضع ملء الشاشة، مع بقاء شريط التشغيل متاحًا.
  const stage = video.closest('.stage');
  if(!stage || stage.querySelector('.tw-finale')) return;
  const css = doc.createElement('link');
  css.rel = 'stylesheet';
  css.href = '/css/teachers_welcome.css';
  doc.head.append(css);
  const end = document.createElement('section');
  end.className = 'tw-finale';
  end.hidden = true;
  end.setAttribute('role','status');
  end.innerHTML = `${sprite('32_farewell',{still:true})}
    <h2>انتهت الجولة، <span>وبقي الكثير لتكتشفه.</span></h2>
    <p>في بيان أدوات ومصادر أخرى لطلابك، ونواصل تطويرها معك.</p>`;
  const jump = stage.querySelector('.jump');
  stage.append(end);
  function sync(){
    end.hidden = !video.ended;
    if(jump) jump.inert = video.ended;
  }
  for(const event of ['ended','play','seeking']) video.addEventListener(event, sync);
  sync();
}

function wireTour(){
  const dialog = app.querySelector('.tw-film');
  const slot = dialog.querySelector('.tw-player');
  const fallback = dialog.querySelector('[data-unavailable]');
  function close(){ dialog.close(); }
  dialog.querySelector('[data-close]').onclick = close;
  dialog.onclick = e => { if(e.target === dialog) close(); };
  dialog.onclose = () => {
    slot.replaceChildren(); // يوقف التشغيل ويحرّر الفيديو عند مغادرة الجولة.
    location.replace('/teachers');
  };
  function showFilm(){
    const frame = document.createElement('iframe');
    frame.title = 'جولة المعلّم في بيان';
    frame.allowFullscreen = true;
    frame.onload = () => {
      if(!frame.isConnected) return;
      const doc = frame.contentDocument;
      const video = doc?.querySelector('video');
      const failed = () => { slot.replaceChildren(); fallback.hidden = false; };
      if(!video || video.error) return failed();
      doc.documentElement.style.background = getComputedStyle(dialog).getPropertyValue('--tint');
      video.addEventListener('error',failed,{once:true});
      wireFinale(doc, video);
      doc.addEventListener('keydown', e => {
        if(e.key === 'Escape' && !doc.fullscreenElement) close();
      });
    };
    fallback.hidden = true;
    frame.src = tourPage;
    dialog.showModal();
    slot.replaceChildren(frame);
  }
  showFilm();
}

// كل نقطة تقريب للهاتف تحدّد زمن الانتقال بالثواني، ونسبة عرض الإطار إلى ارتفاعه،
// وموضع القص الأفقي من اليسار بالنسبة المئوية. يبدأ الانتقال قبيل استقرار المؤشر.
// عند عرض الرسم أو البطاقة نترك مساحة لطرفَي المحتوى، ولا نغيّر سرعة التسجيل.
const fullFrame = 1232/628;
// يبدأ توقيت كل تعليق من أول مقطعه. التسجيلات صامتة، ومشهد المصادر ينتهي قبل اختيار نوع الإضافة.
const scenes = [
  { file:'progress', title:'تابع تقدّم طلابك', copy:'تعرّف على من يحتاج إلى متابعة، وشاهد كيف تغيّر أداؤه من أسبوع إلى آخر.',
    focus:[[0,1.8,98],[.55,1.12,77],[3.45,1.24,86],[4.8,fullFrame,50]],
    cues:[[0,'من يحتاج إلى متابعة؟'],[3.8,'كيف تغيّر أداء سلمى؟'],[7.65,'ارتفعت نسبة الصواب من ٥٠٪ إلى ٩٠٪.']] },
  { file:'diagnosis', title:'اكتشف أسباب التعثّر', copy:'تعرّف على سبب الخطأ المحتمل، واختر ما يساعد الطالب على تصحيحه.',
    cues:[[0,'ما الفرق بين وحدتَي قياس الكثافة؟'],[2,'وحّد وحدات القياس قبل التعويض في القانون.']] },
  { file:'conversation', phone:'conversation-phone', title:'تواصل مع طلابك', copy:'اطّلع على أسئلة طلابك، واستعن بما تعرفه عن تقدّم كلّ طالب لتوضّح له ما أشكل عليه.',
    cues:[[0,'تسأل سلمى عن أثر تغيير وحدة القياس.'],[1.8,'وضّح لها بمثال كيف يتغيّر العدد وتبقى الكثافة نفسها.'],
      [7.3,'يظهر ردّك في المحادثة.'],[9.15,'']] },
  { file:'card', title:'صمّم بطاقاتك التعليمية', copy:'أضف صورة ومثالًا يوضّحان المعنى، ثم عاين البطاقة كما سيراها طلابك.',
    focus:[[0,1.58,16],[.35,1.02,15],[6.05,1.14,5],[8.55,1.63,6],
      [11,1.24,8],[13.95,fullFrame,50],[16.35,1.67,50]],
    cues:[[0,'اكتب الكلمة ومعناها.'],[3.6,'كيف تُستخدم الكلمة في جملة؟'],[6.3,'ارفع صورة من جهازك.'],
      [8.9,'عاين الصورة قبل الحفظ.'],[11.2,'اختر الدرس الذي ستظهر فيه البطاقة.'],[14.4,'افتح معاينة البطاقة.'],
      [16.5,'يتذكّر الطالب المعنى ثم يكشف الإجابة.'],[19.2,'الصورة والمثال يوضّحان المعنى.']] },
  { file:'sources', title:'استفد من مصادر الدرس', copy:'استعن بالمصادر المعتمدة، وأضف إليها ما يناسب احتياجات طلابك.',
    focus:[[0,1.8,94],[.45,1.68,87],[5,1.65,72]],
    cues:[[0,'شرح مرئي وتجربة تفاعلية في درس واحد.'],[5.5,'يمكنك أيضًا إضافة مصدر باسمك.']] },
  { file:'quiz', title:'أنشئ اختبارًا لطلابك', copy:'اربط كل سؤال بهدف تعلّم، وحدّد سبب الخطأ المحتمل، واكتب تغذية راجعة تساعد طلابك.',
    // العنوان يمينًا، ونوع السؤال في الوسط. نجمع الاختيار وسبب الخطأ في إطار
    // واحد ثم نتّسع لقراءة التغذية الراجعة قبل الانتقال إلى زرّ النشر يسارًا.
    focus:[[0,1.8,94],[.55,1.6,94],[3.9,1.3,94],[8.15,1.17,50],
      [10.9,1.34,96],[13.75,1.74,95],[16.1,1.17,5],[19.7,1.82,88],
      [23.3,fullFrame,50],[24.45,1.22,3],[25.95,1.72,54]],
    cues:[[0,'من «إضافات المعلمين»، اختر «إضافة مصدر باسمي».'],[3.9,'اختر «اختبار» ثم اكتب عنوانه.'],
      [8.5,'حدّد نوع السؤال.'],[11.2,'اكتب السؤال وحدّد الإجابة الصحيحة.'],[14,'اختر الهدف الذي يقيسه السؤال.'],
      [16.4,'يمكنك تحديد سبب الخطأ المحتمل لكل إجابة خاطئة.'],[20,'اكتب التغذية الراجعة التي تظهر بعد تسليم الإجابة.'],
      [23.5,'راجع الأسئلة ثم اختر «نشر الاختبار».'],[26.2,'سيجد طلابك الاختبار ضمن مصادر الدرس.']] },
];

const narrowFilm = matchMedia('(max-width: 520px)');
function sceneMedia(scene){
  return narrowFilm.matches && scene.phone ? scene.phone : scene.file;
}

// توضع الرسوم خارج التسجيل كي تظلّ حقول المنصة وأرقامها مقروءة.
function sceneAccent(file){
  if(file==='progress') return `
    <svg class="tw-trajectory" aria-hidden="true" viewBox="0 0 670 392" fill="none">
      <path d="M37 306C-32 69 125 2 321 27S664 45 643 214C623 372 462 372 328 363S78 449 37 306Z" fill="var(--brand-teal)" opacity=".13"/>
      <path d="M15 305C111 395 208 358 293 375S527 384 628 309" stroke="var(--brand-teal)" stroke-width="3" stroke-dasharray="4 10" stroke-linecap="round"/>
      <g stroke="#ffb52c" stroke-width="7" stroke-linecap="round"><path d="m29 47-15-17m38 5-3-21M19 70 4 68"/></g>
    </svg>`;
  if(file==='diagnosis') return `
    <svg width="0" height="0" aria-hidden="true" class="tw-mask">
      <defs><clipPath id="tw-dx-cards" clipPathUnits="objectBoundingBox">
        <rect x=".127" y=".127" width=".746" height=".35" rx=".019" ry=".037"/>
        <rect x=".127" y=".517" width=".746" height=".353" rx=".019" ry=".037"/>
      </clipPath></defs>
    </svg>
    <div class="tw-thinking">${sprite('thinking',{still:true})}</div>`;
  if(file==='conversation') return `
    <div class="tw-recipient" aria-hidden="true">
      <b>لدى الطالبة</b>
      <img loading="lazy" src="/img/welcome/conversation-phone.webp" alt="" width="840" height="840">
    </div>
    <svg aria-hidden="true" class="tw-letter" viewBox="0 0 152 96" fill="none">
      <path d="M150 84C93 88 103 5 68 27C37 48 118 73 49 31" stroke="var(--brand-teal)" stroke-width="3" stroke-linecap="round" stroke-dasharray="4 7"/>
      <g class="tw-plane">
        <path d="M4 7 57 16 44 27 44 42Z" fill="#119992"/>
        <path d="M4 7 46 25 30 48Z" fill="#52d3c5"/>
        <path d="M4 7 44 27 36 36Z" fill="#087974"/>
      </g>
    </svg>`;
  return '';
}

function storyHTML(){
  return `<section class="tw-story" aria-label="جولة المعلّم">
    <div class="tw-scenes bw-limit">
      ${scenes.map((scene,i)=>{
        const {file,title,copy,cues} = scene, media = sceneMedia(scene);
        return `<article class="tw-stop" data-scene="${file}" aria-labelledby="tw-${file}">
          <div class="tw-step" data-reveal>
            <h2 id="tw-${file}">${title}</h2>
            <p>${copy}</p>
            ${i===0?'<small>بيانات الطلاب في الجولة افتراضية.</small>':''}
          </div>
          <figure class="tw-screen" data-reveal>
            <div class="tw-composition">
              ${sceneAccent(file)}
              <div class="tw-viewport">
                ${file==='conversation'?'<b class="tw-sender">لدى المعلّمة</b>':''}
                <video muted playsinline preload="none" poster="/img/welcome/${media}-start.webp"
                  src="/img/welcome/${media}.mp4" aria-label="${title}"></video>
                ${file==='conversation'?'<img class="tw-sent" src="/img/welcome/conversation-sent.webp" loading="lazy" alt="">':''}
              </div>
            </div>
            <figcaption>
              <button type="button" aria-label="تشغيل المشهد">${icon('play')}</button>
              <span>${cues[0][1]}</span>
            </figcaption>
          </figure>
        </article>`;
      }).join('')}
    </div>
  </section>
  <section class="tw-goodbye">
    ${sprite('32_farewell',{still:true})}
    <h2>انتهت الجولة، <span>وبقي الكثير لتكتشفه.</span></h2>
    <p>في بيان أدوات ومصادر أخرى لطلابك، ونواصل تطويرها معك.</p>
    ${signup()}
  </section>`;
}

function wireStory(){
  const story = app.querySelector('.tw-story');
  const nav = app.querySelector('.bw-nav');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const stops = [...story.querySelectorAll('.tw-stop')].map((el,i)=>{
    const video = el.querySelector('video');
    const button = el.querySelector('button');
    const label = el.querySelector('figcaption span');
    const {title,cues,file,focus} = scenes[i];
    const stop = {el,video,screen:el.querySelector('.tw-composition'),held:false};
    const viewport = el.querySelector('.tw-viewport');
    if(focus){
      // نحجز ارتفاع أقرب لقطة مرة واحدة، فيثبت موضع التعليق وزر الإيقاف أثناء التقريب.
      viewport.style.setProperty('--tw-stage-ratio',Math.min(...focus.map(point=>point[1])));
      viewport.classList.add('tw-focus');
    }
    let lastFrame;
    // صورة البدء من الإطار الأول نفسه. نضبط القص قبل الرسم كي لا تتحرك الصورة عند أول timeupdate.
    video.muted = true;
    framePosition(0);
    function controls(){
      const [symbol,action] = video.ended ? ['replay','إعادة المشهد'] :
        video.paused ? ['play','تشغيل المشهد'] : ['pause','إيقاف مؤقت'];
      button.innerHTML = icon(symbol);
      button.setAttribute('aria-label',action+'، '+title);
    }
    function framePosition(time){
      if(!focus) return;
      const frame = focus.findLast(([start])=>time>=start);
      if(frame===lastFrame) return;
      lastFrame = frame;
      video.style.setProperty('--tw-frame-ratio',frame[1]);
      video.style.setProperty('--tw-focus-x',frame[2]+'%');
    }
    function caption(){
      const time = video.currentTime;
      const text = cues.findLast(([start])=>time>=start)[1];
      if(label.textContent!==text) label.textContent = text;
      framePosition(time);
      if(file==='diagnosis') el.classList.toggle('tw-remedy',time>=.68);
      if(file==='conversation') el.classList.toggle('tw-delivered',time>=9.15);
    }
    function failed(){
      viewport.classList.remove('tw-focus');
      button.hidden = true;
      label.textContent = 'تعذّر تشغيل المشهد. تظهر لقطة منه.';
    }
    for(const event of ['play','pause','ended']) video.addEventListener(event,controls);
    video.addEventListener('timeupdate',caption);
    video.addEventListener('seeked',caption);
    video.addEventListener('error',failed);
    stop.play = ()=>{
      if(video.error) return failed();
      video.play().catch(err=>{
        if(err.name==='AbortError') return;
        if(video.error) return failed();
        controls(); // قد يشترط المتصفح تفاعلاً صريحاً.
      });
    };
    button.onclick = ()=>{
      stop.held = !video.paused;
      if(stop.held) video.pause();
      else {
        stops.forEach(s=>{if(s!==stop) s.video.pause();});
        current = stop;
        visible = true;
        stop.play();
      }
    };
    controls();
    return stop;
  });

  // التمرير يختار المشهد فقط. يظلّ زمن القراءة والكتابة في التسجيل طبيعيّاً.
  let current = null, visible = false, raf = 0;
  function update(){
    raf = 0;
    if(!story.isConnected) return dispose();
    const top = nav.offsetHeight+18, middle = (innerHeight+top)/2;
    const bounds = story.getBoundingClientRect();
    nav.classList.toggle('bw-scrolled',bounds.top<=top+100);
    let next, nearest = Infinity;
    for(const s of stops){
      const rect = s.screen.getBoundingClientRect();
      const distance = Math.abs(rect.top+rect.height/2-middle);
      if(distance<nearest){ next=s; nearest=distance; }
    }
    const frame = next.screen.getBoundingClientRect();
    const height = Math.min(innerHeight,frame.bottom)-Math.max(top,frame.top);
    const onScreen = !document.hidden && height>=.57*Math.min(frame.height,innerHeight-top);
    if(current===next && visible===onScreen) return;
    visible = onScreen;
    for(const s of stops){
      if(s!==next || !visible) s.video.pause();
    }
    if(current!==next && next.video.ended && !calmNow()) next.video.currentTime = 0;
    current = next;
    if(visible && !next.held && !next.video.ended && !calmNow()) next.play();
  }
  function schedule(){ if(!raf) raf=requestAnimationFrame(update); }
  function preference(){
    story.classList.toggle('tw-calm',calmNow());
    if(calmNow()) stops.forEach(s=>s.video.pause());
    visible = false;
    schedule();
  }
  const events = new AbortController();
  const {signal} = events;
  function dispose(){
    events.abort();
    stops.forEach(s=>s.video.pause());
    resize.disconnect();
  }
  const resize = new ResizeObserver(schedule);
  resize.observe(story);
  window.addEventListener('scroll',schedule,{passive:true,signal});
  window.addEventListener('resize',schedule,{signal});
  document.addEventListener('visibilitychange',update,{signal});
  motion.addEventListener('change',preference,{signal});
  // على الشاشات الصغيرة تسجيل من واجهة الهاتف حتى تبقى الرسائل مقروءة دون اقتطاع.
  narrowFilm.addEventListener('change',()=>{
    scenes.forEach((scene,i)=>{
      if(!scene.phone) return;
      const {video,el} = stops[i];
      el.classList.remove('tw-delivered');
      el.querySelector('figcaption span').textContent = scene.cues[0][1];
      el.querySelector('button').hidden = false;
      video.poster = '/img/welcome/'+sceneMedia(scene)+'-start.webp';
      video.src = '/img/welcome/'+sceneMedia(scene)+'.mp4';
      if(current===stops[i]) visible = false;
    });
    schedule();
  },{signal});
  story.classList.toggle('tw-calm',calmNow());
  if(!calmNow()) revealOnScroll(story);
  update();
}

// عيّنة ٢٨ ديسمبر ٢٠٢٦ من العلوم المتكاملة. مصدر الربط options.id ← question_keys.dx_map ← dx_codes.
// نقتبس نصّ السؤال ومشتّتَين فحسب، ونحوّل كتابة الوحدات من TeX إلى Unicode.
// لا مفاتيح ولا محاولات حقيقية. الأسماء ومسارات المتابعة وحوار المعلّم محاكاة محليّة.
const goal = 'يحسب الكثافة أو الكتلة أو الحجم من قانون الكثافة بوحداتٍ صحيحة';
const questions = [
  {
    "id": 565,
    "body": "جسمٌ كتلته ٨٠ g وحجمه ١٠٠ cm³. ما كثافته؟",
    "errors": {
      "REV": "١٫٢٥ g/cm³",
      "MIX": "٠٫٨ kg/m³"
    }
  },
  {
    "id": 566,
    "body": "جسمٌ كتلته ١٥٠ g وحجمه ١٢٠ cm³. ما كثافته؟",
    "errors": {
      "MIX": "١٫٢٥ kg/m³"
    }
  }
];
const diagnoses = {
  "MIX": {
    "code": "MIX",
    "name": "خلطت بين شيئين متشابهين",
    "note": "خلطت بين شيئين متشابهين، بينهما فرق واحد لم تنتبه له. والحل: جدول صغير فيه ما يجمعهما وما يفرقهما.",
    "remedy": "الطالب يعرف الشيئين، والتشابه بينهما غلبه في لحظة الاختيار. ويشمل المصطلحين المتقاربين، ومستويي التحليل، والفئة الخطأ، ونسبة القول إلى غير قائله. والفارق: لو سئل عن الفرق بينهما لذكره، وإن لم يذكره فالنقص في الهدف لا في التفكير."
  },
  "REV": {
    "code": "REV",
    "name": "فهمت العلاقة بالعكس",
    "note": "عكست اتجاه العلاقة. والحل: سهم صغير قبل الإجابة يحدد الاتجاه: يزيد أم ينقص مثلا؟",
    "remedy": "الطالب أدرك وجود العلاقة وعكس طرفيها. ويشمل عكس اتجاه العلاقة، واختيار المعنى المضاد، واستعمال المطلوب إثباته دليلا. والفارق: لو سئل عن الاتجاه لحدده، وإن لم يحدده فالعلاقة نفسها لم تُتعلم بعد."
  }
};
const students = [
  {user_id:'salma', name:'سلمى', mastery:54, attempts:8, mistake:'REV', later:'MIX'},
  {user_id:'omar', name:'عمر', mastery:72, attempts:10, mistake:'MIX', later:'MIX'},
];
const guidance = {
  REV:{
    clue:'تنتج هذه القيمة عند قسمة الحجم على الكتلة. هل عكست سلمى القسمة سهوًا، أم تحتاج إلى فهم معنى الكثافة؟',
    probe:'ماذا نريد أن نعرف عن كلّ سنتيمتر مكعّب من الجسم؟',
    why:'إذا قالت سلمى «كتلته»، فاطلب منها ترتيب القسمة. إذا تعذّر عليها تحديد المطلوب، فابدأ بمعنى الكثافة.',
    later:'كتبت سلمى العدد نفسه في المرّتين. في الأولى وافق قسمة الحجم على الكتلة، وفي الثانية وافق قسمة الكتلة على الحجم، لكن الوحدة تغيّرت. اطلب منها تفسير الوحدة قبل الحكم على إتقانها.'
  },
  MIX:{
    clue:'القيمة العددية توافق قسمة الكتلة بالجرام على الحجم بالسنتيمتر المكعّب. لكن عمر كتب وحدة أخرى. هل يعرف كيف يحوّل الوحدات؟',
    probe:'إذا قسمت الجرامات على السنتيمترات المكعّبة، فبأيّ وحدة تكتب الناتج؟',
    why:'إذا سمّى عمر الوحدة، فاطلب منه إظهار التحويل. إذا تعثّر، فاكتب الوحدتين بجوار العددين واطلب منه قراءتهما معًا.',
    later:'تغيّر العدد، لكن عمر كتب في المرّتين وحدة الكيلوجرام لكلّ متر مكعّب من دون تحويل القيمة. اطلب منه كتابة وحدة كلّ كمية قبل الحساب، ثم تفسير وحدة الناتج.'
  }
};

export function showTeachers(){
  const params = new URLSearchParams(location.search);
  const tool = tools.find(t=>t.id===params.get('tool'));
  const library = params.has('tools') || location.hash==='#tools';
  const film = !tool && !library && params.has('tour') && tourPage;
  head(tool?.name || (library ? 'أدوات المعلّم' : film ? 'جولة المعلّم' : 'بيان للمعلّمين'));
  bar.replaceChildren();
  document.body.classList.add('gate');
  const logo = document.querySelector('#brand .compact').outerHTML;
  const nav = welcomeNav(`<a class="bw-brand" href="/" aria-label="بيان، الصفحة الرئيسية">${logo}</a>
    <a class="bw-audience" href="${tool || library || film ? '/teachers' : '/'}">${tool || library || film ? 'للمعلّمين' : 'للطلاب'} ${icon('audience')}</a>`,
    tool || library || film ? '' : signup());
  if(tool){
    app.innerHTML = `<div class="tw-tour">
      <div class="bw">${nav}</div>
      <main>
        <div class="bw tw-tools">
          <div class="tw-notice">${icon('shield')} <strong>وضع التجربة</strong> <span>محتوى من بيان ومحاولات افتراضية. لا حفظ ولا إرسال.</span></div>
          ${tool.id==='diagnosis' ? '' : `<nav aria-label="أدوات المعلّم">${tools.map(t=>`
            <a href="${url(t.id)}" ${t===tool?'aria-current="page"':''}>${t.name}</a>`).join('')}</nav>`}
          <h1>${tool.title}</h1>
        </div>
        <div id="tw-panel"></div>
        <div class="bw tw-end"><a class="bw-teacher-link" href="${toolsPage}">${icon('back')} كلّ الأدوات</a>${signup()}</div>
      </main>
    </div>`;
    tool.render(app.querySelector('#tw-panel'),params);
  }else if(library){
    app.innerHTML = `<div class="bw tw-home">
      ${nav}
      <main class="bw-limit tw-choices" id="tools" aria-labelledby="tw-title">
        <div class="tw-ask">${sprite('34_acknowledge',{still:true})}
          <div><h1 id="tw-title">كيف تستخدم بيان مع طلابك؟</h1>
            <p>جرّب الأدوات مع طلاب افتراضيين، من دون إنشاء حساب.</p></div>
        </div>
        <div class="tw-grid">${tools.map(t=>`
          <a href="${url(t.id)}">
            <img src="/img/kind/${t.art}.webp" alt="" width="82" height="82">
            <span><strong>${t.name}</strong>${t.copy}</span>${icon('left')}
          </a>`).join('')}</div>
        <p class="tw-scope">تتغيّر أدوات التأليف المتاحة لك حسب صلاحياتك في المقرّر.</p>
      </main>
    </div>`;
    import('/games/summit/compa.scorm.js').catch(()=>{}); // تبقى الأدوات متاحة إذا لم يصل الرسم.
  }else{
    app.innerHTML = `<div class="bw tw-home tw-landing">
      ${nav}
      <main>
        <section class="bw-hero">
          <div class="bw-limit">
            <div class="bw-copy">
              <div class="bw-teacher-intro"><p>بيان للمعلّمين</p></div>
              <h1>طلابك <span>أقرب إليك</span></h1>
              <p>تابع تقدّم كلّ طالب، واكتشف ما يحتاج إليه، وتواصل معه، وشاركه ما يساعده على التعلّم.</p>
              <div class="bw-actions">
                ${signup()}
              </div>
              <a class="bw-teacher-link" href="/login">لديك حساب؟ تسجيل الدخول ${icon('login')}</a>
            </div>
            ${teacherBoard()}
          </div>
        </section>
        ${film ? '' : `<p class="tw-cue">${icon('down')} مرّر لأسفل لاكتشاف أدوات المعلّم</p>${storyHTML()}`}
      </main>
      ${film ? `<dialog class="tw-film" aria-labelledby="tw-film-title">
        <div class="tw-shell">
          <div class="tw-film-head">
            <h2 id="tw-film-title">جولة المعلّم <span dir="ltr">1:08</span></h2>
            <button data-close aria-label="إغلاق الجولة" autofocus>${icon('close')}</button>
          </div>
          <div class="tw-player"></div>
          <p data-unavailable hidden>تعذّر تشغيل الجولة. أغلق النافذة وحاول مرة أخرى.</p>
          <div class="tw-film-links">
            ${signup()}
          </div>
        </div>
      </dialog>` : ''}
    </div>`;
    welcomeFooter(logo, true);
    app.querySelector('[data-sketch="diagnosis"]').classList.add('active');
    if(film) wireTour();
    else wireStory();
    import('/games/summit/compa.scorm.js').catch(()=>{});
  }
  app.querySelector('.bw-theme').onclick = ()=>{
    toggleTheme();
    app.querySelectorAll('luminous-sprite').forEach(el=>el.setAttribute('theme',document.documentElement.dataset.theme));
  };
}

function progress(panel){
  const rows = students.map(s=>({...s,level:'الأول الثانوي',subjects:1,
    dx_top:{name:diagnoses[s.mistake].name,n:s.later===s.mistake?2:1}}));
  panel.innerHTML = `<div class="tx">
    <p class="tw-help">اختر اسمًا لفحص إجابة في درس الكثافة، ثم قارنها بإجابة أخرى.</p>
    ${studentListHTML(rows)}</div>`;
  panel.querySelectorAll('[data-u]').forEach(row=>row.onclick=()=>{
    location.assign(url('diagnosis')+'&student='+row.dataset.u);
  });
}

// التجربة تخصّ إجابتين في تدريب واحد. لا تُضاف النتيجة إلى سجلّ الأداء.
function diagnosis(panel,params){
  const [first,next] = questions;
  const title = app.querySelector('.tw-tools h1');
  let current = students.find(s=>s.user_id===params.get('student'));
  panel.className = 'bw tw-case';
  panel.closest('main').classList.add('tc-main');
  const units = t=>esc(t).replace(/[٠-٩٫]+ (?:kg\/m³|g\/cm³|cm³|g)/g,x=>`<bdi dir="ltr">${x}</bdi>`);
  const ask = q=>`<div class="tc-stem"><small>العلوم المتكاملة · الكثافة</small><p>${units(q.body)}</p></div>`;
  const answers = ()=>`<div class="tc-answers">${students.map(s=>`
      <button type="button" data-learner="${s.user_id}" aria-pressed="${s===current}">
        <span>إجابة ${s.name}</span><strong>${units(first.errors[s.mistake])}</strong>${icon('left')}
      </button>`).join('')}</div>`;
  const action = (label,step)=>`<button type="button" class="bw-action" data-step="${step}">${label} ${icon('left')}</button>`;
  const back = (label,step)=>`<button type="button" class="tc-link" data-step="${step}">${icon('back')} ${label}</button>`;
  const steps = ['افحص الإجابة','اختر سؤالًا','قارن المحاولتين'];
  function draw(step,focus=true){
    const s=current, guide=s && guidance[s.mistake];
    title.textContent = [ 'سؤال واحد، وخطآن مختلفان', 'كيف تتحقّق من سبب الخطأ؟', 'هل تكرّر الخطأ نفسه؟' ][step];
    const track = `<ol class="tc-steps">${steps.map((label,i)=>`
      <li ${i===step?'aria-current="step"':''}><b>${AR(i+1)}</b>${label}</li>`).join('')}</ol>`;
    let content;
    if(step===0){
      content = `${ask(first)}
        <p class="tc-invite">اختر إجابةً لتفهم كيف فكّر صاحبها.</p>
        ${answers()}
        ${s ? `<section class="tc-finding" aria-live="polite">
          <small>التشخيص المسجّل لإجابة ${s.name}</small>
          <h2>«${esc(diagnoses[s.mistake].name)}»</h2>
          <p>${guide.clue}</p>
          <details><summary>كيف يظهر التشخيص في بطاقة الأداء؟</summary>
            <div class="tx"><button type="button" class="tx-btn soft" data-view>ما يراه الطالب</button></div>
            <div class="lp pm"><div class="pm-in"></div></div>
          </details>
        </section>
        <div class="tc-actions">${action('اختر سؤالًا للمتابعة',1)}</div>`
        : `<p class="tc-note">السؤال والإجابتان من محتوى بيان. أسماء الطلاب ومحاولاتهم افتراضية.</p>`}`;
    }else if(step===1){
      content = `${ask(first)}
        <p class="tc-recap">إجابة ${s.name} <strong>${units(first.errors[s.mistake])}</strong></p>
        <p class="tc-invite">أيّ سؤال يساعدك على فهم طريقة تفكير ${s.name}؟</p>
        <div class="tc-options">${students.map(x=>`
          <button type="button" data-probe="${x.mistake}">${guidance[x.mistake].probe}</button>`).join('')}</div>
        <div class="tc-reply" role="status"></div>
        <div class="tc-actions">${back('الإجابتان',0)}<span id="tc-next"></span></div>`;
    }else{
      content = `<p class="tc-invite">قارن إجابتَي ${s.name} عن سؤالين يقيسان الهدف نفسه. انتبه إلى طريقة الحساب والوحدة معًا.</p>
        <div class="tc-pair">${[first,next].map((q,i)=>`
          <article><small>${i?'السؤال الثاني':'السؤال الأوّل'}</small>
            <p>${units(q.body)}</p><strong>${units(q.errors[i?s.later:s.mistake])}</strong></article>`).join('')}</div>
        <div class="tc-options tc-judge">
          <button type="button" data-repeat="yes">تكرّر الخطأ نفسه</button>
          <button type="button" data-repeat="no">تغيّر نوع الخطأ</button>
        </div>
        <div class="tc-reply" role="status"></div>
        <div class="tc-actions">${back('سؤال المتابعة',1)}<span id="tc-next"></span></div>`;
    }
    panel.innerHTML = track+content;
    if(s && step===0){
      const toggle = panel.querySelector('[data-view]');
      const pattern = {...diagnoses[s.mistake],quizzes:1,retried:0,cleared:0,state:'untested'};
      const show = me=>{
        toggle.textContent = me ? 'العودة إلى عرض المعلّم' : 'ما يراه الطالب';
        panel.querySelector('.pm-in').innerHTML = patternsHTML({patterns:[pattern]}, {me,more:{},sel:{}});
        toggle.onclick = ()=>show(!me);
      };
      show(false);
    }
    const choose = (button,html,cta)=>{
      panel.querySelectorAll('.tc-options button').forEach(b=>b.setAttribute('aria-pressed',b===button));
      const reply = panel.querySelector('.tc-reply');
      reply.innerHTML = html;
      panel.querySelector('#tc-next').innerHTML = cta;
      panel.querySelector('.tc-actions').scrollIntoView({block:'nearest'});
    };
    panel.querySelectorAll('[data-probe]').forEach(b=>b.onclick=()=>{
      const match=b.dataset.probe===s.mistake;
      choose(b,match ? `<strong>سؤال يكشف موضع التعثّر</strong><p>${guide.why}</p>`
        : `<strong>ما الذي يختبره هذا السؤال؟</strong><p>${s.mistake==='REV'
          ? 'يفحص الوحدة، لكنّ القيمة نفسها تحتاج إلى تفسير. جرّب سؤالًا يكشف ترتيب القسمة.'
          : 'يفحص معنى الكثافة. القيمة العددية توحي بأنّ عمر رتّب القسمة ترتيبًا سليمًا. جرّب سؤالًا عن الوحدة.'}</p>`,
        match ? action('قارن بسؤال آخر',2) : '');
    });
    panel.querySelectorAll('[data-repeat]').forEach(b=>b.onclick=()=>{
      const same=s.mistake===s.later, match=(b.dataset.repeat==='yes')===same;
      choose(b,`<strong>${match?'قراءة دقيقة للإجابتين':'لنراجع ما تغيّر'}</strong>
        <p>${same?'تكرّر تشخيص «'+diagnoses[s.later].name+'» في الإجابتين.':'تغيّر التشخيص من «'+diagnoses[s.mistake].name+'» إلى «'+diagnoses[s.later].name+'».'}</p>
        <p>${guide.later}</p><small>هدف التعلّم</small><p>${esc(goal)}</p>`,
        action('جرّب إجابة '+students.find(x=>x!==s).name,3));
    });
    function select(person){
      current = person;
      history.replaceState(history.state,'',url('diagnosis')+'&student='+person.user_id);
      draw(0,false);
      const chosen = panel.querySelector('[aria-pressed="true"]');
      chosen.focus({preventScroll:true});
      chosen.scrollIntoView({block:'nearest'});
      panel.querySelector('.tc-actions').scrollIntoView({block:'nearest'});
    }
    panel.querySelectorAll('[data-learner]').forEach(b=>b.onclick=()=>select(students.find(x=>x.user_id===b.dataset.learner)));
    panel.onclick = e=>{
      const b=e.target.closest('[data-step]');
      if(!b) return;
      const n=Number(b.dataset.step);
      if(n===3) select(students.find(x=>x!==s));
      else draw(n);
    };
    if(focus){
      title.tabIndex=-1;
      title.focus({preventScroll:true});
      title.scrollIntoView({block:'start'});
    }
  }
  draw(0,false);
}

function feedback(panel){
  // السؤال ١٨٠ من بيان. الفقرة مؤلّفة للتجربة وفيها اقتراح واحد لتبقى للمعلّم فرصة توجيه محدّدة.
  const essays = [{questions:{kind:'essay',body:"Write a body paragraph of not less than SIX (6) lines on:\n\"How can schools help young Egyptians connect with their heritage?\"\n\nYour paragraph must include: a clear topic sentence · two practical suggestions · your own opinion at the end."},
    essay_text:"Schools can help young Egyptians learn about their heritage.\nOur class could visit a museum near our school.\nEach student could choose one object to study during the visit.\nA guide could tell us who used it and why.\nWe could ask questions about how people lived in the past.\nI think this visit would make history feel closer to us."}];
  const a = {essay_score:null,teacher_comment:''};
  panel.innerHTML = `<div class="tx">
    <p class="tw-help">سؤال من درس اللغة الإنجليزية وإجابة افتراضية. هل قدّمت الفقرة اقتراحين مستقلّين؟ وجّه صاحبها إلى ما يحتاج إلى تحسينه.</p>
    ${gradeBench({a,essays,kinds:'المقالية',preview:true})}
    <section id="tw-result" class="tx-card tx-pad" tabindex="-1" hidden></section></div>`;
  const form = panel.querySelector('form'), result = panel.querySelector('#tw-result');
  form.oninput = ()=>{ result.hidden = true; form.querySelector('#txSay').textContent = ''; };
  form.onsubmit = e=>{
    e.preventDefault();
    const grade = readGrade(form.elements.es.value), note = form.elements.fb.value.trim();
    const invalid = grade!=null && (!Number.isFinite(grade) || grade<0);
    if(invalid || !note){
      form.querySelector('#txSay').textContent = invalid ? 'اكتب درجة لا تقلّ عن صفر أو اترك الحقل فارغًا.' : 'اكتب ملاحظة لمعاينتها.';
      (invalid ? form.elements.es : form.elements.fb).focus();
      return;
    }
    result.innerHTML = `<h2 class="tx-h">معاينة الملاحظة</h2>
      ${grade==null?'':`<p>الدرجة ${AR(grade).replace('.', '٫')}</p>`}<p dir="auto">${esc(note)}</p>`;
    result.hidden = false;
    result.focus();
  };
}

function author(panel){
  const sample = trialCards[0];
  panel.innerHTML = `<div class="tx tw-author">
    <p class="tw-help">جرّب إعداد بطاقة من درس اللغة الإنجليزية. يمكنك تعديل النص قبل المعاينة.</p>
    <form class="tx-form tx-card tx-pad">
      <label class="tx-lb" for="tw-front">الوجه</label>
      <input class="tx-in" id="tw-front" dir="auto" required maxlength="120">
      <label class="tx-lb" for="tw-back">المعنى</label>
      <textarea class="tx-in" id="tw-back" dir="auto" required maxlength="400" rows="2"></textarea>
      <label class="tx-lb" for="tw-note">مثال</label>
      <input class="tx-in" id="tw-note" dir="auto" maxlength="220">
      <button class="tx-btn primary">معاينة بعين الطالب</button>
    </form></div>`;
  const form = panel.querySelector('form');
  const [front, back, note] = form.elements;
  front.value = sample.front;
  back.value = sample.back;
  note.value = sample.note.split('؛')[0];
  form.onsubmit = e=>{
    e.preventDefault();
    for(const field of [front,back]){
      if(!field.value.trim()){ field.value=''; field.reportValidity(); return; }
    }
    // تبقى صورة البطاقة الأصلية مع الكلمة نفسها فقط، وتُعرض المسوّدة بمكوّن المحرّر.
    const card = {lang:'en',front:front.value.trim(),back:back.value.trim(),note:note.value.trim(),
                  image:front.value.trim()===sample.front ? sample.image : null};
    const tour = app.firstElementChild, scroll = window.scrollY, calm = calmNow();
    const review = document.createElement('div');
    review.className = 'bt-review';
    review.innerHTML = runHTML({en:false,calm,title:'معاينة بعين الطالب',back:'تعديل البطاقة',left:'وضع التجربة'});
    app.replaceChildren(review);
    window.scrollTo(0,0);
    const host = review.querySelector('#fcStage');
    host.dir = 'ltr';
    host.lang = 'en';
    const close = ()=>{
      app.replaceChildren(tour);
      window.scrollTo(0,scroll);
      form.querySelector('button').focus({preventScroll:true});
    };
    review.querySelector('#bk').onclick = close;
    const stage = cardStage(host,{en:true,calm,onRate:close});
    stage.show(card,1);
    review.querySelector('#bk').focus({preventScroll:true});
  };
}
