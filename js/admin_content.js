/* ══════════════════════════════════════════════════════════
   بيان — admin_content.js
   لسانُ «إدارة المحتوى» في لوحة الإدارة (155)

   🔑 **الحدُّ الفاصل، وهو سببُ وجود هذه الوحدة:**
        المحرّر  ⇐ الدرس · الوحدة · البند · السؤال · الاختبار
        الإدارة  ⇐ المقياس · المستوى · المسار · المادّة · الشعبة · المقرَّر · الكود
      **فلا تلمس هذه الشاشةُ درساً ولا وحدةً ولا سؤالاً.** وفمان لقاعدةٍ
      واحدة ينحرف أحدُهما عن الآخر — وتلك علّةُ `147` بعينها.

   🔑 **ونموذجٌ واحدٌ يخدم السبعة.** لكلّ كيانٍ **وصفُ حقول** لا دالّةُ
      رسمٍ خاصّة، و`formHtml`/`readForm` تبنيان وتقرآن. ⇒ حقلٌ يُضاف
      سطرٌ في الوصف، **ولا تُنسخ شاشةٌ سابعةً فتفترق عن أخواتها.**
      🆕 b194 · والشعبةُ (183) سابعتُها: تسكن مادّتَها كما يسكن المستوى منهجَه.

   ⛔ **ولا حذفَ في هذه الشاشة ولا زرَّ له.** حذفُ مادّةٍ يجرّ
      `courses → units → lessons → items → quizzes → questions → answers`
      بـ`cascade`: **محاولةُ طالبٍ تُمحى بنقرة.** والإخفاءُ بـ`active`
      حيث وُجد، والحذفُ يبقى فعلاً متعمَّداً في محرّر القاعدة.

   🔒 والحراسةُ في القاعدة: `is_admin()` في كلّ دالّة (155) — إلا الشعبةَ:
      `can_curate()` في `save_stream` (183)، فالمشرفُ على المادّة يملك شُعبَها.
   ══════════════════════════════════════════════════════════ */
import * as api from './api.js';
import { esc, escA, AR, N, errBox, gradesText } from './ui.js';

/* ── حالةُ اللسان — تبقى بين الرسمات فلا يفقد الناظر موضعه ── */
let sec  = 'scales';     // القسم المعروض
let tree = null;         // آخرُ شجرةٍ قُرئت
let open = null;         // { kind, id, scale } — النموذجُ المفتوح، و`scale` أبُ الفرع:
                         //  منهجُ المستوى والمسار، ومادّةُ الشعبة (b194)
let host = null;         // العنصرُ الذي نرسم فيه
let flash = null;        // { kind:'done', text } — ردُّ آخر حفظٍ نجح، فوق القائمة حتى يُغلق
let segFocus = false;    // القسمُ المختار يُستعاد إليه التركيزُ بعد إعادة الرسم
let back  = null;        // { kind, id } — الزرُّ الذي فتح النموذج، تعود إليه العينُ حين يُطوى

const SECS = [['scales','المناهج'], ['subjects','المواد'],
              ['courses','المقرّرات'], ['dx','أكواد التشخيص']];

/* 🔴 **الفاصلُ يُباعَد ويُخفَّف — وإلا قُرئ رقماً.** الفاصل `·` والصفرُ
   العربيّ `٠` **رسمٌ واحدٌ تقريباً**: نقطةٌ صغيرةٌ في وسط السطر. فسطرٌ
   يقول «مسار · ١٧ مادّة» يُقرأ على الشاشة **«مسار ١٧٠ مادّة»**، ويُصدَّق.
   وقيس بالتكبير أربعةَ أضعاف، ولم يكن انزياحَ اتّجاه: `bdi` و`RLM`
   أخرجا الرسمَ نفسَه. ⇒ **العلاجُ بصريٌّ لا بِنيويّ**: مسافةٌ تفصل،
   ولونٌ يقول «علامةُ ترقيم لا رقم».
   ⚠️ **والعلّةُ أوسعُ من هذه الشاشة** — كلُّ `·` يجاور `AR()` في المنصّة
      يحمل الالتباسَ نفسَه. مُثبتةٌ في `STATE` دَيناً يُرى. */
export const SEP = ' <span class="ax-sep">·</span> ';
const S_ = SEP;

/* ══════════ ① وصفُ الحقول — مصدرُ الحقيقة للنموذج والقراءة ══════════
   [مفتاح · عنوان · نوع · لازم؟ · خيارات · وسمُ الفراغ]
   والأنواع: text · num · bool · select · area
   🔑 والعناوينُ أسماء لا أوامر (§٦ من هوية اللغة): «الكود» لا «اكتب الكود».
   🆕 b194 · **ووسمُ الفراغ للقائمة الاختياريّة يسمّي أثرَه** حيث كان للفراغ معنى: شعبةُ
      المقرَّر الفارغةُ «لكلّ الشعب» لا «—» (183) — وهي حجّةُ «مشترك بين الصفوف» في المحرّر (b192).
      وبلا وسمٍ تبقى «—» كما كانت.
   🆕 b194 · و`fresh` عنوانُ النموذج الجديد حيث لا يصحّ «… جديد»: كان «مادّة جديد». */

const KIND  = [['academic','دراسيّ'], ['proficiency','إتقان']];
const PLACE = [['profile','من الملفّ'], ['test','باختبار'], ['open','مفتوح']];
const PROG  = [['chain','متسلسل'], ['level','بالمستوى'], ['free','حرّ']];

const FORMS = {
  scale: { name:'منهج', fields:[
    ['code','الكود','text',1], ['name','الاسم','text',1],
    ['kind','النوع','select',1,KIND],
    ['country','البلد','text'], ['track','الشعبة','text'],
    ['sort','الترتيب','num']]},

  level: { name:'مستوى', fields:[
    ['code','الكود','text',1], ['name','الاسم','text',1],
    ['rank','الرتبة','num',1],
    ['min','أدنى درجة','num'], ['max','أعلى درجة','num']]},

  path: { name:'مسار', fields:[
    ['code','الكود','text',1], ['name','الاسم','text',1],
    ['fromRank','يبدأ من الرتبة','num'], ['sort','الترتيب','num'],
    ['active','مفتوح','bool']]},

  subject: { name:'مادّة', fresh:'مادّة جديدة', fields:[
    ['code','الكود','text',1], ['name','الاسم','text',1],
    ['scale','المنهج','select',0,'scales'],
    ['family','العائلة','text',0,'families'],
    ['placement','التسكين','select',1,PLACE],
    ['progression','التدرّج','select',1,PROG],
    /* 🆕 b194 · الكلمةُ التي يرى بها الطالبُ شُعبَ المادّة (ق٢ · 183) — حقلٌ حرٌّ باقتراحٍ
       كالعائلة. وتُكتب قبل أوّل شعبة، ولا تُمحى ما بقيت للمادّة شعبة: القاعدةُ تردّهما */
    ['streamLabel','الكلمة المعروضة للشعب','text',0,'streamLabels'],
    ['sort','الترتيب','num'], ['active','مفتوحة','bool'],
    ['description','الوصف','area']]},

  /* 🆕 b194 · شعبةُ المادّة (183) — والكودُ للقاعدة والاسمُ للطالب، وسطرُ العون تحت الخيار */
  stream: { name:'شعبة', fresh:'شعبة جديدة', fields:[
    ['code','الكود','text',1], ['name','الاسم','text',1],
    ['hint','سطر العون','text'], ['sort','الترتيب','num']]},

  course: { name:'مقرَّر', fields:[
    ['title','العنوان','text',1],
    ['subject','المادّة','select',1,'subjects'],
    ['level','المستوى','select',0,'levels'],
    /* 🆕 b210 · مدى الصفوف (193): يعبر المناهج، ولا يجتمع مع المستوى — والنموذجُ يعطّل أحدَهما
       بالآخر (`wireGrades`)، ويحفظه بنداءٍ ثانٍ (`saveCourseForm`) */
    ['minRank','من الصفّ','select',0,'grades'],
    ['maxRank','إلى الصفّ','select',0,'grades'],
    ['gradesHint','يراه كلُّ طالبٍ صفُّه بين الحدّين، في أيّ منهج — ولا يجتمع مع المستوى','hint'],
    ['path','المسار','select',0,'paths'],
    ['stream','الشعبة','select',0,'streams','لكلّ الشعب'],     // 🆕 b194 · 183
    ['electiveGroup','مجموعة الاختيار','num'],
    ['position','الترتيب','num'], ['active','مفتوح','bool']]},

  dx: { name:'كود تشخيص', fields:[
    ['code','الكود','text',1], ['name','الاسم','text',1],
    ['family','العائلة','text',0,'dxFamilies'],
    ['remedy','العلاج','area'],
    ['studentNote','ملاحظة للطالب','area']]}
};

/* القوائمُ المشتقّة من الشجرة — تُبنى عند الرسم لا تُخزَّن */
function options(src){
  if(!tree) return [];
  if(src === 'scales')   return tree.scales.map(s => [s.id, s.name]);
  if(src === 'subjects') return tree.subjects.map(s => [s.id, s.name]);
  if(src === 'levels')   return tree.scales.flatMap(s =>
      (s.levels||[]).map(l => [l.id, s.name + ' · ' + l.name]));
  if(src === 'paths')    return tree.scales.flatMap(s =>
      (s.paths||[]).map(p => [p.id, s.name + ' · ' + p.name]));
  if(src === 'families')   return (tree.families?.subject || []).map(f => [f, f]);
  if(src === 'dxFamilies') return (tree.families?.dx || []).map(f => [f, f]);
  /* 🆕 b194 · شعبُ كلّ مادّةٍ باسم مادّتها كالمستويات بمنهجها — والقاعدةُ تردّ شعبةً من غير
     مادّة المقرَّر («هذه الشعبة ليست من شعب المادّة»). والكلمةُ المعروضة: ق٢ وما كُتب قبلُ */
  if(src === 'streams')    return tree.subjects.flatMap(s =>
      (s.streams||[]).map(st => [st.id, s.name + ' · ' + st.name]));
  if(src === 'streamLabels') return [...new Set(['التخصص', 'نوع الاختبار',
      ...tree.subjects.map(s => s.stream_label).filter(Boolean)])].map(v => [v, v]);
  /* 🆕 b210 · الصفوف ١–١٢ — رتبةُ المستوى الدراسيّ رقمُ صفّه (193 ①)، وبجانب الرقم اسمُه في المناهج
     الدراسيّة إن وُجد. ⚠️ والفاصلُ شرطةٌ لا `·`: الخيارُ نصٌّ لا يحمل `S_`، و«١٠ ·» تُقرأ «١٠٠» (رأسُ الوحدة) */
  if(src === 'grades') return Array.from({ length: 12 }, (_, i) => {
      const names = [...new Set(tree.scales.filter(s => s.kind === 'academic')
        .flatMap(s => (s.levels || []).filter(l => l.rank === i + 1))
        .map(l => l.name.replace(/^الصف\s+/, '')))];
      return [i + 1, `الصف ${AR(i + 1)}` + (names.length ? ' — ' + names.join('، ') : '')];
    });
  return [];
}

/* ══════════ ⓪ مشتركٌ مع `admin.js` — الألسنة وشريطُ الردّ ══════════ */

/* ألسنةٌ بأزرارٍ وسهمين: اللسانُ المختار وحده في ترتيب Tab، والسهمان ينقلان بينها
   (والاتجاهُ عربيّ: اليسارُ «التالي»). و`go(key)` يرسم ما اختير. */
export function axTabs(list, go){
  if(!list) return;
  const tabs = [...list.querySelectorAll('[role="tab"]')];
  tabs.forEach((t, i) => {
    t.onclick = () => go(t.dataset.t ?? t.dataset.s);
    t.onkeydown = e => {
      const d = e.key === 'ArrowLeft' ? 1 : e.key === 'ArrowRight' ? -1 : 0;
      const to = d ? tabs[(i + d + tabs.length) % tabs.length]
               : e.key === 'Home' ? tabs[0] : e.key === 'End' ? tabs[tabs.length - 1] : null;
      if(!to) return;
      e.preventDefault();
      to.focus(); to.click();
    };
  });
}

/* 🆕 **شريطُ الردّ** — «تمّ» محايد، والرفضُ كهرمانيّ («انتبه»)؛ ولا أخضرَ للنجاح: الأخضرُ «أصبتَ» وحدها.
   📐 و`aria-live` يُعلَن ما يتغيّر فيه لا ما وُلد ممتلئاً: فيُرسم فارغاً والنصُّ في `data-say`،
      ثمّ تملؤه `sayBanners` بعد إطار — فيسمعه قارئُ الشاشة كما يراه الناظر. */
export function banner(f, who){
  if(!f) return '';
  const text = (who ? who + ': ' : '') + f.text;
  return `<div class="ax-fb ${f.kind === 'refusal' ? 'is-refusal' : 'is-done'}" role="status" aria-live="polite" aria-atomic="true">
    <span class="ax-fb-t" data-say="${escA(text)}"></span>
    <button type="button" class="ax-btn is-quiet is-sm" data-fb-x>إغلاق</button>
  </div>`;
}

export function sayBanners(root){
  const els = [...(root || document).querySelectorAll('.ax-fb-t[data-say]')];
  if(els.length) requestAnimationFrame(() => els.forEach(e => {
    e.textContent = e.dataset.say; e.removeAttribute('data-say');
  }));
}

/* ══════════ ② النموذج — بناءً وقراءة ══════════
   🆕 (`.ax`) **شبكةٌ من عمودين** تنطوي عموداً على الهاتف، والنصُّ الطويل (الوصف · العلاج)
   ومربّعُ «مفتوح» وسطرُ العون بعرضها كلِّه. والكودُ يُكتب من اليسار بحرفٍ ثابت العرض. */

function formHtml(kind, row, extra){
  const f = FORMS[kind];
  const val = k => row && row[k] != null ? row[k] : '';
  const opt = need => need ? '' : ' <span class="ax-opt-n">— اختياريّ</span>';
  const one = ([k, label, type, need, src, none]) => {
    const id = `cf-${k}`;
    /* 🆕 b210 · سطرُ عونٍ بين الحقول لا حقل — بلا `id` فلا تقرؤه `readForm` */
    if(type === 'hint') return `<p class="ax-help ax-full">${label}</p>`;
    if(type === 'bool')
      return `<label class="ax-check ax-full"><input type="checkbox" id="${id}"
                ${row == null || row[k] ? 'checked' : ''}><span>${label}</span></label>`;
    if(type === 'area')
      return `<div class="ax-f ax-full"><label class="ax-lbl" for="${id}">${label}${opt(need)}</label>
              <textarea id="${id}" class="ax-input ax-ta">${esc(val(k))}</textarea></div>`;
    if(type === 'select'){
      const opts = Array.isArray(src) ? src : options(src);
      return `<div class="ax-f"><label class="ax-lbl" for="${id}">${label}${opt(need)}</label>
        <select id="${id}" class="ax-input"${need ? ' aria-required="true"' : ''}>
          ${need ? '' : `<option value="">${none ? `— ${esc(none)} —` : '—'}</option>`}
          ${opts.map(([v, t]) => `<option value="${escA(v)}"
             ${String(val(k)) === String(v) ? 'selected' : ''}>${esc(t)}</option>`).join('')}
        </select></div>`;
    }
    /* والعائلةُ حقلٌ حرٌّ بقائمةِ اقتراحٍ — لا `select` (155 · الحكم ②):
       القاعدةُ لا تقيّدها، ودالّةٌ تردّ ما تقبله القاعدةُ تكذب. */
    const list = src && !Array.isArray(src) ? ` list="dl-${k}"` : '';
    const dl   = list ? `<datalist id="dl-${k}">${
      options(src).map(([v]) => `<option value="${escA(v)}">`).join('')}</datalist>` : '';
    /* 🆕 الكودُ لاتينيٌّ يُكتب من اليسار. **وكودُ التشخيص لا يُعاد تسميتُه** (تحذيرُه فوق النموذج):
       فيُقرأ ولا يُكتب في التعديل — `readonly` لا `disabled`، فيبقى يُنسخ ويُرسَل كما هو */
    const code = k === 'code';
    const lock = code && kind === 'dx' && row != null;
    return `<div class="ax-f"><label class="ax-lbl" for="${id}">${label}${opt(need)}</label>
            <input type="${type === 'num' ? 'number' : 'text'}" id="${id}" class="ax-input${code ? ' is-code' : ''}"
                   value="${escA(val(k))}"${list}${code ? ' dir="ltr" autocomplete="off" spellcheck="false"' : ''}${
                   need ? ' aria-required="true"' : ''}${lock ? ' readonly aria-readonly="true"' : ''}>${dl}</div>`;
  };

  /* العنوانُ يسمّي ما يُعدَّل باسمه — «تعديل اللغة العربية» لا «تعديل مادّة» */
  const what = !row ? '' : kind === 'dx' ? `<bdi dir="ltr">${esc(row.code)}</bdi>`
             : `<bdi>${esc(row.name ?? row.title ?? f.name)}</bdi>`;
  return `<div class="ax-form" role="group" aria-labelledby="cfT">
    <div class="ax-pt" id="cfT">${row ? 'تعديل ' + what : (f.fresh || f.name + ' جديد')}</div>
    ${extra || ''}
    <div class="ax-grid">${f.fields.map(one).join('')}</div>
    <div class="ax-ffoot">
      <div class="ax-f"><label class="ax-lbl" for="cf-note">سبب التغيير — يُحفظ في السجلّ</label>
        <input type="text" id="cf-note" class="ax-input" placeholder="اختياريّ" autocomplete="off"></div>
      <div id="cfMsg"></div>
      <div class="ax-row">
        <button type="button" class="ax-btn is-primary" id="cfSave">حفظ</button>
        <button type="button" class="ax-btn is-quiet"   id="cfBack">إلغاء</button>
      </div>
    </div>
  </div>`;
}

function readForm(kind){
  const o = {};
  for(const [k, , type] of FORMS[kind].fields){
    const el = document.getElementById(`cf-${k}`);
    if(!el) continue;
    o[k] = type === 'bool' ? el.checked
         : type === 'num'  ? (el.value === '' ? null : Number(el.value))
         :                   (el.value === '' ? null : el.value);
  }
  o.note = document.getElementById('cf-note')?.value || null;
  return o;
}

/* 🆕 الرفضُ والخطأ يُقالان **داخل النموذج** فوق زرّيه — حيث العين، وما كُتب باقٍ يُصحَّح.
   وبلا نموذجٍ مفتوح (لا يقع اليوم) يعودان إلى أعلى اللسان. */
function formSay(html){
  const m = document.getElementById('cfMsg');
  if(m){ m.innerHTML = html; sayBanners(m); wireBanners(m); return; }
  host.insertAdjacentHTML('afterbegin', html);
  sayBanners(host); wireBanners(host);
}

/* 📐 والكاتبةُ تُقرأ قراءتين: `error` من الناقل و`data.ok` من الدالّة —
   ومن قرأ واحدةً أرى المستخدمَ نجاحاً وهو رفض. */
async function run(fn, payload, where){
  const { data, error } = await fn(payload);
  if(error){ formSay(errBox(error, where)); return false; }
  if(data && data.ok === false){ formSay(banner({ kind:'refusal', text: data.error || 'تعذّر الحفظ' })); return false; }
  flash = { kind:'done', text:'تمّ' };
  open = null; tree = null;          // الشجرةُ تُعاد قراءتُها بعد كلّ كتابة
  await paintContent(host);
  return true;
}

/* ══════════ ③ الرسم ══════════ */

const NEW = { scales:['scale','منهج جديد'], subjects:['subject','مادّة جديدة'],
              courses:['course','مقرَّر جديد'], dx:['dx','كود جديد'] };

export async function paintContent(el){
  host = el;
  if(!tree){
    const { data, error } = await api.contentTree();
    if(error){ host.innerHTML = errBox(error, 'شجرة المحتوى'); return; }
    tree = data || {};
  }

  /* 🆕 زرُّ الإنشاء واحدٌ في الشريط، واسمُه يتبع القسمَ المعروض */
  const [nk, nw] = NEW[sec];
  host.innerHTML = `
    <div class="ax-sbar">
      <div class="ax-seg" id="cSecs" role="tablist" aria-label="أقسام إدارة المحتوى">
        ${SECS.map(([k, t]) => `<button type="button" role="tab" class="ax-segb" data-s="${k}"
           id="cs-${k}" aria-controls="cBody" aria-selected="${sec === k}" tabindex="${sec === k ? 0 : -1}">${t}</button>`).join('')}
      </div>
      <button type="button" class="ax-btn is-primary" data-new="${nk}"
              aria-expanded="${open?.kind === nk && open.id == null}">${nw}</button>
    </div>
    ${banner(flash)}
    <div id="cBody" role="tabpanel" aria-labelledby="cs-${sec}"></div>`;

  if(segFocus){ host.querySelector(`#cs-${sec}`)?.focus(); segFocus = false; }
  axTabs(host.querySelector('#cSecs'), k => { sec = k; open = null; flash = null; segFocus = true; paintContent(host); });

  const body = document.getElementById('cBody');
  body.innerHTML = sec === 'scales'   ? scalesHtml()
                 : sec === 'subjects' ? subjectsHtml()
                 : sec === 'courses'  ? coursesHtml()
                 :                      dxHtml();
  wire(host);
  sayBanners(host);
  wireBanners(host);
  /* النموذجُ الذي فُتح يأخذ العين: أوّلُ حقلٍ يُكتب فيه — وحين يُطوى تعود إلى زرّه،
     فلا يسقط تركيزُ لوحة المفاتيح إلى أوّل الصفحة بعد كلّ رسم */
  if(open) host.querySelector('.ax-form .ax-input:not([readonly])')?.focus();
  else if(back){
    const sel = back.id == null ? `[data-new="${back.kind}"]`
              : `[data-edit="${back.kind}"][data-i="${CSS.escape(String(back.id))}"]`;
    host.querySelector(sel)?.focus();
    back = null;
  }
}

function wireBanners(root){
  root.querySelectorAll('[data-fb-x]').forEach(x => x.onclick = () => {
    const fbEl = x.closest('.ax-fb');
    if(fbEl && !fbEl.closest('#cfMsg')) flash = null;
    fbEl?.remove();
  });
}

/* النموذجُ الجديد لكيانٍ في رأس القسم — بطاقةٌ فوق القائمة */
const freshCard = kind => open?.kind === kind && open.id == null
  ? `<div class="ax-card is-open"><div class="ax-panel">${formHtml(kind, null)}</div></div>` : '';

const code = c => `<span class="ax-code"><bdi dir="ltr">${esc(c)}</bdi></span>`;
const editBtn = (kind, id, sc) => `<button type="button" class="ax-btn is-sm" data-edit="${kind}"
   data-i="${escA(id)}"${sc != null ? ` data-sc="${sc}"` : ''} aria-expanded="${open?.kind === kind && open.id === id}">تعديل</button>`;

/* ── المناهج: منهجٌ يُفتح على مستوياته ومساراته ── */
function scalesHtml(){
  const s = tree.scales || [];
  return `${freshCard('scale')}
    <div class="ax-stack">
    ${s.length ? s.map(x => `
      <article class="ax-card ${open?.scale === x.id || (open?.kind === 'scale' && open.id === x.id) ? 'is-open' : ''}">
        <div class="ax-cb">
          <div class="ax-ch">
            <div class="ax-id">
              <div class="ax-tr">
                <span class="ax-nm"><bdi>${esc(x.name)}</bdi></span>
                ${code(x.code)}
                <span class="ax-chip">${esc((KIND.find(k => k[0] === x.kind) || [,x.kind])[1])}</span>
                ${x.country ? `<span class="ax-chip"><bdi>${esc(x.country)}</bdi></span>` : ''}
              </div>
              <div class="ax-meta">${[
                N(x.levels.length,'مستوى','مستويان','مستويات','مستوًى'),
                N(x.paths.length,'مسار','مساران','مسارات','مساراً'),
                N(Number(x.subjects),'مادّة','مادّتان','مواد','مادّة')].join(S_)}</div>
            </div>
            <div class="ax-acts">
              ${editBtn('scale', x.id)}
              <button type="button" class="ax-btn is-sm" data-new="level" data-i="${x.id}">مستوى جديد</button>
              <button type="button" class="ax-btn is-sm" data-new="path"  data-i="${x.id}">مسار جديد</button>
            </div>
          </div>
          ${x.levels.length ? `<div class="ax-nest"><div class="ax-nh">المستويات</div><div class="ax-rows">
            ${x.levels.map(l => rowHtml('level', l, x.id, [
               `رتبة ${AR(l.rank)}`,
               l.min_score != null ? `الدرجة ${AR(l.min_score)}–${AR(l.max_score)}` : '',
               N(Number(l.courses),'مقرَّر','مقرَّران','مقرّرات','مقرَّراً')
             ].filter(Boolean).join(S_))).join('')}</div></div>` : ''}
          ${x.paths.length ? `<div class="ax-nest"><div class="ax-nh">المسارات</div><div class="ax-rows">
            ${x.paths.map(p => rowHtml('path', p, x.id, [
               code(p.code),
               p.from_rank != null ? `من رتبة ${AR(p.from_rank)}` : '',
               p.active ? '' : '<span class="ax-chip is-off">مغلق</span>'
             ].filter(Boolean).join(S_))).join('')}</div></div>` : ''}
        </div>
        ${open?.kind === 'scale' && open.id === x.id ? `<div class="ax-panel">${formHtml('scale', x)}</div>` : ''}
        ${open?.scale === x.id && open.id == null && (open.kind === 'level' || open.kind === 'path')
          ? `<div class="ax-panel">${formHtml(open.kind, null)}</div>` : ''}
      </article>`).join('') : '<div class="ax-empty">لا منهج بعد.</div>'}
    </div>`;
}

function rowHtml(kind, r, scale, meta){
  const on = open?.kind === kind && open.id === r.id;
  return `<div class="ax-r ${on ? 'is-open' : ''}">
    <div class="ax-rx">
      <div class="ax-rt"><bdi>${esc(r.name)}</bdi></div>
      <div class="ax-rm">${meta}</div>
    </div>
    ${editBtn(kind, r.id, scale)}
    ${on ? `<div class="ax-rf">${formHtml(kind, r)}</div>` : ''}
  </div>`;
}

/* ── المواد ── */
function subjectsHtml(){
  const s = tree.subjects || [];
  return `${freshCard('subject')}
    <div class="ax-stack">
    ${s.length ? s.map(x => `
      <article class="ax-card ${(open?.kind === 'subject' && open.id === x.id) || (open?.kind === 'stream' && open.scale === x.id) ? 'is-open' : ''}">
        <div class="ax-cb">
          <div class="ax-ch">
            <div class="ax-id">
              <div class="ax-tr">
                <span class="ax-nm"><bdi>${esc(x.name)}</bdi></span>
                ${code(x.code)}
                ${/* المغلقةُ حالٌ لا إنذار: محايدةٌ بحدٍّ متقطّع */''}
                ${x.active ? '' : '<span class="ax-chip is-off">مغلقة</span>'}
              </div>
              <div class="ax-meta">${[
                x.scale ? `<bdi>${esc(x.scale)}</bdi>` : '— بلا منهج',
                x.family ? `<bdi>${esc(x.family)}</bdi>` : '',
                esc((PLACE.find(p => p[0] === x.placement) || [,x.placement])[1]),
                esc((PROG.find(p => p[0] === x.progression) || [,x.progression])[1])
               ].filter(Boolean).join(S_)}</div>
            </div>
            <div class="ax-acts">
              ${editBtn('subject', x.id)}
              <button type="button" class="ax-btn is-sm" data-new="stream" data-i="${x.id}">شعبة جديدة</button>
            </div>
          </div>
          <div class="ax-chips">
            <span class="ax-chip">${N(Number(x.courses),'مقرَّر','مقرَّران','مقرّرات','مقرَّراً')}</span>
            <span class="ax-chip">${N(Number(x.teachers),'معلّم','معلّمان','معلّمون','معلّماً')}</span>
            ${(x.streams || []).length
              ? `<span class="ax-chip">${N(x.streams.length,'شعبة','شعبتان','شعب','شعبة')}</span>` : ''}
          </div>
          ${streamsHtml(x)}
        </div>
        ${open?.kind === 'subject' && open.id === x.id ? `<div class="ax-panel">${formHtml('subject', {
           ...x, scale: x.scale_id, streamLabel: x.stream_label })}</div>` : ''}
        ${open?.kind === 'stream' && open.scale === x.id && open.id == null
          ? `<div class="ax-panel">${formHtml('stream', null)}</div>` : ''}
      </article>`).join('') : '<div class="ax-empty">لا مادّة بعد.</div>'}
    </div>`;
}

/* 🆕 b194 · شعبُ المادّة تحتها كمستويات المنهج تحته (183) — والعدّانِ قبل التعديل: شعبةٌ
   يختارها طلّابٌ يُقرأ اسمُها الجديد عندهم كلِّهم. والكلمةُ المعروضة في العنوان: هي ما يراه الطالبُ
   فوق الأسماء («اختيار التخصص»). ولا حذف — والقاعدةُ تردّه ما بقي لها مقرَّرٌ أو طالب. */
function streamsHtml(x){
  const s = x.streams || [];
  if(!s.length) return '';
  return `<div class="ax-nest"><div class="ax-nh">الشعب${x.stream_label
      ? ` <span class="ax-dim">— «<bdi>${esc(x.stream_label)}</bdi>» عند الطالب</span>` : ''}</div><div class="ax-rows">
    ${s.map(st => rowHtml('stream', st, x.id, [
       code(st.code),
       st.hint ? `<bdi>${esc(st.hint)}</bdi>` : '',
       N(Number(st.courses),'مقرَّر','مقرَّران','مقرّرات','مقرَّراً'),
       N(Number(st.students),'طالب','طالبان','طلاب','طالباً')
     ].filter(Boolean).join(S_))).join('')}</div></div>`;
}

/* ── المقرّرات — مجموعةً بموادّها، فالأربعون صفّاً متساوياً لا تُقرأ ── */
function coursesHtml(){
  const c = tree.courses || [];
  const by = {};
  c.forEach(x => (by[x.subject || '—'] ||= []).push(x));
  return `${freshCard('course')}
    <div class="ax-stack">
    ${c.length ? Object.entries(by).map(([sub, list]) => `
      <section class="ax-card">
        <div class="ax-cb">
          <div class="ax-gh"><span class="ax-nm"><bdi>${esc(sub)}</bdi></span>
            <span class="ax-chip">${N(list.length,'مقرَّر','مقرَّران','مقرّرات','مقرَّراً')}</span></div>
          <div class="ax-rows">
          ${list.map(x => { const on = open?.kind === 'course' && open.id === x.id;
            return `<div class="ax-r ${on ? 'is-open' : ''}">
            <div class="ax-rx">
              <div class="ax-rt"><bdi>${esc(x.title)}</bdi>${x.active ? '' : ' <span class="ax-chip is-off">مغلق</span>'}</div>
              <div class="ax-rm">${[
                x.min_rank != null ? gradesText(x) : (x.level ? `<bdi>${esc(x.level)}</bdi>` : '— بلا مستوى'),   // 🆕 b210 · 193
                x.path ? `<bdi>${esc(x.path)}</bdi>` : '',
                x.stream ? `<bdi>${esc(x.stream)}</bdi>` : '',                               // 🆕 b194 · 183
                N(Number(x.units),'وحدة','وحدتان','وحدات','وحدة'),
                N(Number(x.lessons),'درس','درسان','دروس','درساً')
               ].filter(Boolean).join(S_)}</div>
            </div>
            ${editBtn('course', x.id)}
            ${on ? `<div class="ax-rf">${formHtml('course', {
               ...x, subject: x.subject_id, level: x.level_id, path: x.path_id,
               stream: x.stream_id, electiveGroup: x.elective_group,
               minRank: x.min_rank, maxRank: x.max_rank })}</div>` : ''}
          </div>`; }).join('')}
          </div>
        </div>
      </section>`).join('') : '<div class="ax-empty">لا مقرَّر بعد.</div>'}
    </div>`;
}

/* ── أكواد التشخيص — ميزةُ المنصّة، مجموعةً بعائلاتها ──
   🎨 البرقوقيُّ صوتُ التشخيص وحده (رأس base.css): الكودُ وعلاجُه به، وما سواهما محايد.
      و«— بلا علاج» خافتٌ لا برقوقيّ: لا صوتَ تشخيصٍ حيث لا تشخيص يُقال. */
function dxHtml(){
  const d = tree.dx || [];
  const by = {};
  d.forEach(x => (by[x.family || '— بلا عائلة'] ||= []).push(x));
  return `${freshCard('dx')}
    <div class="ax-stack">
    ${d.length ? Object.entries(by).map(([fam, list]) => `
      <section class="ax-card">
        <div class="ax-cb">
          <div class="ax-gh"><span class="ax-nm"><bdi>${esc(fam)}</bdi></span>
            <span class="ax-chip">${N(list.length,'كود','كودان','أكواد','كوداً')}</span></div>
          <div class="ax-rows">
          ${list.map(x => { const on = open?.kind === 'dx' && open.id === x.code;
            return `<div class="ax-r ${on ? 'is-open' : ''}">
            <div class="ax-rx">
              <div class="ax-rt"><span class="ax-code is-dx"><bdi dir="ltr">${esc(x.code)}</bdi></span> <bdi>${esc(x.name)}</bdi></div>
              <div class="ax-rm ${x.remedy ? 'ax-remedy' : ''}">${x.remedy ? `<bdi>${esc(x.remedy)}</bdi>` : '— بلا علاج'}</div>
              <div class="ax-rm">${Number(x.uses)
                ? N(Number(x.uses),'موضع','موضعان','مواضع','موضعاً')
                : '<span class="ax-dim">لم يُستعمل بعد</span>'}</div>
            </div>
            ${editBtn('dx', x.code)}
            ${on ? `<div class="ax-rf">${formHtml('dx', {
               ...x, studentNote: x.student_note }, '<div class="ax-why"><svg class="ax-ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8v4.5M12 16h.01"/></svg><span>والكود لا يُعاد تسميتُه — '
               + '<code dir="ltr">answers.dx_code</code> يحمله، وتغييرُه يقطع تشخيصَ محاولاتٍ وقعت.</span></div>')}</div>` : ''}
          </div>`; }).join('')}
          </div>
        </div>
      </section>`).join('') : '<div class="ax-empty">لا كود بعد.</div>'}
    </div>`;
}

/* ══════════ ④ التوصيل ══════════ */

function wire(root){
  root.querySelectorAll('[data-new]').forEach(b => b.onclick = () => {
    const k = b.dataset.new, sc = b.dataset.i ? Number(b.dataset.i) : null;
    /* نقرةٌ ثانيةٌ على زرّ النموذج المفتوح تطويه — كأزرار الأعضاء */
    open = open?.kind === k && open.id == null && (open.scale ?? null) === sc
      ? null : { kind: k, id: null, scale: sc };
    back = open ? null : { kind: k, id: null };
    flash = null;
    paintContent(host);
  });
  root.querySelectorAll('[data-edit]').forEach(b => b.onclick = () => {
    const k = b.dataset.edit, id = k === 'dx' ? b.dataset.i : Number(b.dataset.i);
    open = open?.kind === k && open.id === id
      ? null : { kind: k, id, scale: b.dataset.sc ? Number(b.dataset.sc) : null };
    back = open ? null : { kind: k, id };
    flash = null;
    paintContent(host);
  });

  const cancel = document.getElementById('cfBack');
  if(cancel) cancel.onclick = () => { back = open; open = null; paintContent(host); };
  if(open?.kind === 'course') wireGrades();

  const save = document.getElementById('cfSave');
  if(save) save.onclick = async () => {
    const o = readForm(open.kind);
    o.id = open.id;
    /* الزرّان يُعطَّلان ما دام النداءُ قائماً — نقرتان تُنشئان مادّتين */
    const btns = [save, cancel].filter(Boolean);
    btns.forEach(x => x.disabled = true);
    try{
      if(open.kind === 'scale')   return await run(api.saveScale,   o, 'حفظ المنهج');
      if(open.kind === 'level')   return await run(api.saveLevel,   { ...o, scale: open.scale }, 'حفظ المستوى');
      if(open.kind === 'path')    return await run(api.savePath,    { ...o, scale: open.scale }, 'حفظ المسار');
      if(open.kind === 'subject') return await run(api.saveSubject, o, 'حفظ المادّة');
      if(open.kind === 'stream')  return await run(api.saveStream,  { ...o, subject: open.scale }, 'حفظ الشعبة');   // 🆕 b194
      if(open.kind === 'course')  return await saveCourseForm(o);                               // 🆕 b210
      /* والكودُ مفتاحُه نصُّه: `id` لا معنى له، والقاعدةُ تُدرج أو تُحدّث */
      if(open.kind === 'dx')      return await run(api.saveDxCode,  o, 'حفظ الكود');
    } finally {
      btns.forEach(x => { if(x.isConnected) x.disabled = false; });
    }
  };

  /* Esc داخل النموذج = إلغاء */
  const form = root.querySelector('.ax-form');
  if(form && cancel) form.onkeydown = e => { if(e.key === 'Escape'){ e.preventDefault(); cancel.click(); } };
}

/* 🆕 b210 · المستوى ومدى الصفوف لا يجتمعان (193 ②) — يُعطَّل أحدُهما بالآخر، فلا يُرسَل ما تردّه
   القاعدة. وحدٌّ يُختار وأخوه فارغ يأخذ قيمتَه (مدى صفٍّ واحد)، ثمّ يُعدَّل */
function wireGrades(){
  const lv = document.getElementById('cf-level');
  const lo = document.getElementById('cf-minRank');
  const hi = document.getElementById('cf-maxRank');
  if(!lv || !lo || !hi) return;
  const sync = () => {
    lv.disabled = lo.value !== '' || hi.value !== '';
    lo.disabled = hi.disabled = lv.value !== '';
  };
  lo.onchange = () => { if(lo.value && !hi.value) hi.value = lo.value; sync(); };
  hi.onchange = () => { if(hi.value && !lo.value) lo.value = hi.value; sync(); };
  lv.onchange = sync;
  sync();
}

/* 🆕 b210 · المقرَّرُ ومداه نداءان (193 ⑧): `save_course` لا تكتب المدى، و`set_course_grades` تكتبه وحده.
   ⇒ يُنادى المدى إن تغيّر وحده، وبترتيبٍ تقبله القاعدة: صفٌّ يُختار لمقرَّرٍ كان له مدى ⇐ المدى يُمحى
   أوّلاً، وإلّا فالمقرَّرُ أوّلاً — والجديدُ لا مدى له قبل أن يوجد.
   ⚠️ وإن نجح الأوّلُ وردّت القاعدةُ الثاني بقي النموذجُ مفتوحاً بما كُتب فيه، **وعلى المقرَّر الذي
      أُنشئ**: فحفظٌ ثانٍ يعدّله ولا يُنشئ أخاه. والشجرةُ تُقرأ بعد آخر نداءٍ ينجح. */
async function saveCourseForm(o){
  const was = (tree.courses || []).find(c => c.id === open.id) || {};
  const min = o.minRank == null ? null : Number(o.minRank);
  const max = o.maxRank == null ? null : Number(o.maxRank);
  const moved = (was.min_rank ?? null) !== min || (was.max_rank ?? null) !== max;
  const first = moved && was.min_rank != null && o.level != null;    // صفٌّ مكانَ مدى
  const grades = () => step(api.setCourseGrades({ id: open.id, minRank: min, maxRank: max, note: o.note }),
                            'حفظ مدى الصفوف');

  if(first && !await grades()) return;
  const saved = await step(api.saveCourse(o), 'حفظ المقرَّر');
  if(!saved) return;
  if(open.id == null) open.id = saved.id;
  if(moved && !first && !await grades()) return;
  flash = { kind:'done', text:'تمّ' };
  open = null; tree = null;
  await paintContent(host);
}

/* خطوةٌ من حفظٍ بنداءين — بقراءتَي `run` نفسيهما، ولا تُغلق النموذج: الإغلاقُ بعد آخرها */
async function step(call, where){
  const { data, error } = await call;
  if(error){ formSay(errBox(error, where)); return null; }
  if(data && data.ok === false){ formSay(banner({ kind:'refusal', text: data.error || 'تعذّر الحفظ' })); return null; }
  return data || {};
}

/* تُنادى من `admin.js` حين يُغادَر اللسان — فالشجرةُ لا تبقى بين الجلسات */
export function resetContent(){ tree = null; open = null; flash = null; }
