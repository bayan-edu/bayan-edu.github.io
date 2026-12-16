# يولّد قسم b314 في css/lawha.css (خلفية صورة المالك ١٦ ديسمبر): python3 tools/lawha_bg.py /tmp/out.css ثم يُلصق مكان القسم
import urllib.parse, re, sys
def cr(pts, close=False):
    # catmull-rom -> cubic bezier path through pts
    d=f"M{pts[0][0]} {pts[0][1]}"
    for i in range(len(pts)-1):
        p0=pts[i-1] if i>0 else pts[i]; p1=pts[i]; p2=pts[i+1]; p3=pts[i+2] if i+2<len(pts) else p2
        c1=(p1[0]+(p2[0]-p0[0])/6, p1[1]+(p2[1]-p0[1])/6); c2=(p2[0]-(p3[0]-p1[0])/6, p2[1]-(p3[1]-p1[1])/6)
        f=lambda v: ('%.1f'%v).rstrip('0').rstrip('.')
        d+=f"C{f(c1[0])} {f(c1[1])} {f(c2[0])} {f(c2[1])} {p2[0]} {p2[1]}"
    return d
def uri(svg): return 'url("data:image/svg+xml,'+urllib.parse.quote(svg,safe=' =:/,.-#()').replace(' ','%20').replace('#','%23')+'")'

# ── الموجة تحت الحزام — منقولة من نقاط الصورة (١٢٣٦px → ١٤٤٠، ٦٥px → ٥٢)
navy=[(0,14),(240,22),(360,38),(480,37),(600,17),(720,9),(840,14),(960,20),(1080,23),(1440,21)]
teal=[(0,44),(130,43),(240,42),(330,50),(400,47),(470,37),(520,28)]
def band(page,t1='#9AECF4',t2='#7FD3D8'):
    nv=cr(navy[::-1])  # from right to left along the edge
    nv="M1440 0V21"+nv[len("M1440 21"):] if nv.startswith("M1440 21") else nv
    navy_d="M0 0H1440V21"+cr(navy[::-1])[len("M1440 21"):]+"Z"
    teal_d="M0 0H520V28"+cr(teal[::-1])[len("M520 28"):]+"Z"
    return ("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1440 52' preserveAspectRatio='none'>"
      f"<defs><linearGradient id='t' x1='0' x2='1'><stop offset='0' stop-color='{t1}'/><stop offset='1' stop-color='{t2}'/></linearGradient></defs>"
      f"<rect width='1440' height='52' fill='{page}'/><path d='{teal_d}' fill='url(#t)'/><path d='{navy_d}' fill='#0D345E'/></svg>")

# ── الموجات السفلية: ثلاث طبقات (١٤٤٠×٢٠٠)
back=[(0,49),(120,45),(300,80),(500,124),(720,156),(860,200)]
right=[(640,200),(820,168),(1000,128),(1160,98),(1300,96),(1440,112)]
front=[(0,117),(110,112),(300,134),(500,168),(700,200)]
def waves(c_back,c_right,c_front):
    b="M0 200V49"+cr(back)[len("M0 49"):]+"Z"
    r=cr(right)+"V200Z"
    f="M0 200V117"+cr(front)[len("M0 117"):]+"Z"
    return ("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1440 200' preserveAspectRatio='none'>"
      f"<path d='{b}' fill='{c_back}'/><path d='{r}' fill='{c_right}'/><path d='{f}' fill='{c_front}'/></svg>")

# ── المشهد الجانبي: منحنى ناعم، وكتابٌ مفتوحٌ باهت، وفقاعتان (٤٠٠×٣٤٠)
BOOK=("M100 176c-18-10-38-14-58-12v62c20-2 40 2 58 12z"
      "M100 176c18-10 38-14 58-12v62c-20-2-40 2-58 12z")
def side(c_sw,c_sw2,c_book,c_line,c_bub):
    top=cr([(0,20),(90,40),(170,105),(215,190),(270,270),(400,340)])
    bot=cr([(400,340),(260,318),(120,312),(0,322)])[len("M400 340"):]
    sw=top+bot+"Z"
    return ("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 340'>"
      f"<defs><linearGradient id='s' x1='0' y1='0' x2='.6' y2='1'><stop offset='0' stop-color='{c_sw}'/><stop offset='.7' stop-color='{c_sw2}'/><stop offset='1' stop-color='{c_sw2}' stop-opacity='0'/></linearGradient></defs>"
      f"<path d='{sw}' fill='url(#s)'/>"
      f"<path d='{BOOK}' fill='{c_book}' stroke='{c_line}' stroke-width='3' stroke-linejoin='round'/>"
      f"<path d='M100 176v62M52 178c14-1 28 2 38 7M52 194c14-1 28 2 38 7M148 178c-14-1-28 2-38 7M148 194c-14-1-28 2-38 7' fill='none' stroke='{c_line}' stroke-width='3' stroke-linecap='round'/>"
      f"<circle cx='180' cy='105' r='17' fill='{c_bub}'/><circle cx='217' cy='150' r='20' fill='{c_bub}'/></svg>")

L=dict(page='#F2F6FE',
  band=band('#F2F6FE'),
  waves=waves('#E3F3F9','#E2EBFA','#CDEEF5'),
  side=side('#E2F2F8','#EEF5FC','#E3EEF8','#D3E5F2','#E3ECF8'))
D=dict(page='#0E1320',
  band=band('#0E1320','#3FA9AD','#2C8389'),
  waves=waves('#13262F','#152035','#163039'),
  side=side('#132430','#0E1320','#16202E','#1F2D3E','#151F2D'))
out=f"""
/* ══════════════════════════════════════════════════════════
   🆕 b314 · خلفيةٌ واحدةٌ لكلّ الصفحات — منقولةٌ من صورة المالك
   المالك ١٦ ديسمبر (صورة «تذكّرها»): «هل يمكنك أن تستقي الخلفية من هذه
   الصورة ووحّدها على جميع صفحات المنصة للمعلم والطالب على جميع المستويات».
   ──────────────────────────────────────────────────────────
   🔑 الخلفيةُ وحدها لا البطاقات: صفحةٌ زرقاءُ باهتة، وموجةٌ فيروزيّةٌ سماويّة
      تحت الحزام في يساره، ومنحنًى ناعمٌ وكتابٌ مفتوحٌ وفقاعتان في الحاشية
      اليسرى، وثلاثُ موجاتٍ في أسفل الشاشة. والنقاطُ مأخوذةٌ من الصورة بالقياس
      (عمودٌ كلَّ ١٠٣px)، لا بالعين.
   ⚠️ وهذا ينقض الحكم ④ في رأس الملفّ («ألوانُ الشعار لا تُفرش في الخلفية»)
      بطلب المالك نفسِه: الفيروزيُّ هنا مُبهَتٌ إلى ٩٪–١٥٪ تقريباً، زينةٌ لا معنى،
      ولا يقع على شيءٍ يُضغط ولا على حكم.
   📐 «وحّدها»: كانت صفحاتٌ تلبس سماءها (`.lp-sky` في الدروس والبطاقات، وحديقةُ
      المكتبة `.lb::before` بطلب ١٢ نوفمبر) وكانت داكنةُ `.pm/.sx/.tx/.ax` تغلب
      لونَ اللوحة بخصوصيّةٍ أعلى. فاللونُ هنا بـ`!important`، والسماواتُ تُطفأ.
   📐 طبقةٌ ثابتة (`body::before` · `z-index:-1`) كطبقة `b297` قبلها: لا تتحرّك
      مع التمرير، والبطاقاتُ البيضاء فوقها. ومستطيلُ الموجة بلون الصفحة الجديد.
   ══════════════════════════════════════════════════════════ */
:root{{--lw-page:{L['page']}}}
:root[data-theme="dark"]{{--lw-page:{D['page']}}}
:root body:not(.gate){{--page:var(--lw-page)!important}}
body:not(.gate)::before{{display:block!important;content:"";position:fixed;inset:0;z-index:-1;pointer-events:none;
  -webkit-mask-image:none;mask-image:none;
  background:{uri(L['side'])} left 0 top 62%/min(400px,34vw) auto no-repeat,
             {uri(L['waves'])} center bottom/100% min(200px,26vh) no-repeat}}
:root[data-theme="dark"] body:not(.gate)::before{{
  background:{uri(D['side'])} left 0 top 62%/min(400px,34vw) auto no-repeat,
             {uri(D['waves'])} center bottom/100% min(200px,26vh) no-repeat}}
#bar:has(.topbar)::after{{background-image:{uri(L['band'])}}}
:root[data-theme="dark"] #bar:has(.topbar)::after{{background-image:{uri(D['band'])}}}
/* لمعةٌ قطريّةٌ خافتة في الحزام كما في الصورة، تحت قبّعة التخرّج */
#bar .topbar{{background:url("data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A//www.w3.org/2000/svg%27%20viewBox%3D%270%200%2024%2024%27%20fill%3D%27%23fff%27%20fill-opacity%3D%27.04%27%20stroke%3D%27%23fff%27%20stroke-opacity%3D%27.07%27%20stroke-width%3D%271.2%27%20stroke-linecap%3D%27round%27%20stroke-linejoin%3D%27round%27%3E%3Cpath%20d%3D%27M21.42%2010.922a1%201%200%200%200-.019-1.838L12.83%205.18a2%202%200%200%200-1.66%200L2.6%209.08a1%201%200%200%200%200%201.832l8.57%203.908a2%202%200%200%200%201.66%200z%27/%3E%3Cpath%20d%3D%27M22%2010v6%27%20fill%3D%27none%27/%3E%3Cpath%20d%3D%27M6%2012.5V16a6%203%200%200%200%2012%200v-3.5%27/%3E%3C/svg%3E") no-repeat left 21% center/92px,
  linear-gradient(115deg,transparent 48%,rgba(255,255,255,.035) 48%,rgba(255,255,255,.035) 70%,transparent 70%),
  var(--brand-navy)!important}}
.lp-sky{{display:none!important}}
.lb::before{{background:none!important}}
@media(max-width:700px){{#bar .topbar{{background:var(--brand-navy)!important}}
  body:not(.gate)::before{{background-size:min(220px,46vw) auto,100% min(120px,18vh)!important}}}}
"""
open(sys.argv[1],'w').write(out)
