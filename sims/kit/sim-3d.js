/* ══════════════════════════════════════════════════════════════════════════════
   قالب محاكيات بيان — طبقة الأبعاد الثلاثة (BayanSim.three)، الإصدار 1
   تُحمَّل بعد sim-kit.js و vendor/three-bayan.min.js:
     <script src="kit/sim-kit.js"></script>
     <script src="kit/vendor/three-bayan.min.js"></script>
     <script src="kit/sim-3d.js"></script>

   الفكرة: المشهد يُبنى مرّةً واحدة من قطعٍ جاهزة (وعاء، مسخّن، جزيئات، كتلة، أسطوانة، كرة…)،
   ويرسمه القالب بإحدى طريقتين بالكاميرا نفسها:
     • ثلاثيّ الأبعاد (WebGL) بإضاءةٍ وظلالٍ وانعكاسات، فوق جزءٍ من رسم SVG للمشهد؛
     • أو مسطّحاً في SVG بتدرّجاتٍ وظلال، حين لا يقدر الجهاز على WebGL أو يُطلب ذلك (#flat).
   فلا يكتب البناء رسمين، والنصوص والمنحنيات والمتّجهات تبقى في SVG حادّةً مقروءة.

   const v = BayanSim.three.view({ svg, box: [x, y, w, h], layer: gFlat,
             camera: { fov: 30, pos: [0, 3, 11], target: [0, 1.6, 0] }, orbit: 25 });
   v.add(BayanSim.three.parts.hotplate({ w: 4.6, d: 3.4 }));
   v.frame();   // بعد كلّ تغيير
   ══════════════════════════════════════════════════════════════════════════════ */
(function(){
'use strict';
var K = window.BayanSim; if (!K) return;
var T = window.THREE;
var B = K.three = { version: 1.1 };
var NS = 'http://www.w3.org/2000/svg';
var REDUCE = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
B.reduced = REDUCE;

(function(){
  var st = document.createElement('style');
  st.textContent = '.b3c{position:absolute;display:block;touch-action:none;z-index:1}.b3c.orbit{cursor:grab}.b3c.orbit:active{cursor:grabbing}';
  document.head.appendChild(st);
})();

function hasGL(){
  try { var c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e){ return false; }
}
B.canDraw3D = function(){ return !!T && !/[?#&]flat\b/.test(location.href) && hasGL(); };

/* ── الألوان والموادّ: لوحةٌ واحدة للرسمين ───────────────────────────── */
function rgb(h){ h = h.replace('#', ''); if (h.length === 3) h = h.replace(/./g, '$&$&'); var n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function hex(c){ return '#' + c.map(function(x){ x = Math.max(0, Math.min(255, Math.round(x))); return (x < 16 ? '0' : '') + x.toString(16); }).join(''); }
/* k < 1 يغمق، k > 1 يفتح نحو الأبيض */
function shade(h, k){ var c = rgb(h); return hex(c.map(function(x){ return k <= 1 ? x * k : x + (255 - x) * (k - 1); })); }
B.shade = shade;

/* kind: matte · gloss · metal · glass · water · ice · glow */
B.mat = function(color, kind, more){
  var m = { color: color || '#9AA3AB', kind: kind || 'matte' };
  if (more) for (var k in more) m[k] = more[k];
  return m;
};
B.M = {
  glass: B.mat('#E4F2F8', 'glass', { opacity: .13 }),
  steel: B.mat('#C3CAD1', 'metal', { rough: .32 }),
  darksteel: B.mat('#3B4249', 'metal', { rough: .42 }),
  enamel: B.mat('#EEF1F4', 'gloss'),
  rubber: B.mat('#2F3439', 'matte'),
  wood: B.mat('#B98A5E', 'matte'),
  water: B.mat('#7FC4E6', 'water', { opacity: .55 }),
  ice: B.mat('#DDF1FA', 'ice', { opacity: .8 })
};
/* ألوان العناصر (CPK) وأنصاف أقطارها في نماذج الكرات */
B.ATOM = {
  H: { c: '#F3F5F7', r: .17 }, O: { c: '#D2352B', r: .30 }, C: { c: '#4A5158', r: .27 }, N: { c: '#3D6FD8', r: .29 },
  Cl: { c: '#3DBE5C', r: .33 }, Na: { c: '#8E5AD6', r: .36 }, S: { c: '#E8C431', r: .33 }, He: { c: '#7FD6E0', r: .2 }
};

function mat3(spec){
  var c = new T.Color(spec.color), m;
  switch (spec.kind){
    case 'metal': m = new T.MeshStandardMaterial({ color: c, metalness: .85, roughness: spec.rough != null ? spec.rough : .35 }); break;
    case 'gloss': m = new T.MeshStandardMaterial({ color: c, metalness: 0, roughness: spec.rough != null ? spec.rough : .28, envMapIntensity: .55 }); break;
    case 'glass': m = new T.MeshPhysicalMaterial({ color: c, metalness: 0, roughness: .04, transparent: true, opacity: spec.opacity != null ? spec.opacity : .2,
                    clearcoat: 1, clearcoatRoughness: .05, envMapIntensity: 1.4, depthWrite: false, side: T.DoubleSide }); break;
    case 'water': m = new T.MeshPhysicalMaterial({ color: c, metalness: 0, roughness: .12, transparent: true, opacity: spec.opacity != null ? spec.opacity : .55,
                    clearcoat: .6, depthWrite: false }); break;
    case 'ice':   m = new T.MeshPhysicalMaterial({ color: c, metalness: 0, roughness: .22, transparent: true, opacity: spec.opacity != null ? spec.opacity : .8, clearcoat: .8 }); break;
    case 'glow':  m = new T.MeshStandardMaterial({ color: c, emissive: new T.Color(spec.emissive || spec.color), emissiveIntensity: spec.ei != null ? spec.ei : 1, roughness: .5 }); break;
    default:      m = new T.MeshStandardMaterial({ color: c, metalness: 0, roughness: spec.rough != null ? spec.rough : .78 });
  }
  return m;
}

/* ── القطع الأوّلية: كلٌّ منها كائنٌ من three.js يحمل وصفه للرسم المسطّح ── */
function node(obj, info){
  obj.userData.b3 = info || null;
  obj.at = function(x, y, z){ obj.position.set(x || 0, y || 0, z || 0); return obj; };
  obj.turn = function(x, y, z){ obj.rotation.set(x || 0, y || 0, z || 0); return obj; };
  obj.show = function(v){ obj.visible = v !== false; return obj; };
  /* لونٌ جديد أو توهّج (k من 0 إلى 1) لقطعةٍ واحدة */
  obj.tint = function(color){ if (info) info.spec.color = color; if (obj.material && obj.material.color) obj.material.color.set(color); return obj; };
  obj.glow = function(color, k){
    if (info){ info.glow = k > 0 ? color : null; info.gk = k; }
    if (obj.material && obj.material.emissive){ obj.material.emissive.set(color); obj.material.emissiveIntensity = (k || 0) * 2.2; }
    return obj;
  };
  return obj;
}
function mesh(geo, spec, info){
  spec = Object.assign({}, spec);
  var m = new T.Mesh(geo, mat3(spec));
  info.spec = spec;
  if (spec.kind !== 'glass' && spec.kind !== 'water'){ m.castShadow = true; m.receiveShadow = true; }
  if (spec.kind === 'glass') m.renderOrder = 3;
  if (spec.kind === 'water') m.renderOrder = 2;
  return node(m, info);
}
B.group = function(){ return node(new T.Group(), null); };
/* صندوقٌ قاعدته عند y = 0 */
B.box = function(w, h, d, spec, o){
  o = o || {};
  var g = o.r ? new T.RoundedBoxGeometry(w, h, d, 4, o.r) : new T.BoxGeometry(w, h, d);
  g.translate(0, h / 2, 0);
  return mesh(g, spec, { type: 'box', w: w, h: h, d: d });
};
/* أسطوانةٌ قاعدتها عند y = 0؛ rTop لمخروطٍ ناقص، open بلا غطاءين */
B.cyl = function(r, h, spec, o){
  o = o || {};
  var rt = o.rTop != null ? o.rTop : r;
  var g = new T.CylinderGeometry(rt, r, h, o.seg || 48, 1, !!o.open);
  g.translate(0, h / 2, 0);
  return mesh(g, spec, { type: 'cyl', r: r, rt: rt, h: h, open: !!o.open });
};
B.sphere = function(r, spec){ return mesh(new T.SphereGeometry(r, 32, 20), spec, { type: 'sphere', r: r }); };
/* حلقةٌ أفقية (في المستوى xz) */
B.ring = function(R, tube, spec){
  var g = new T.TorusGeometry(R, tube, 12, 64); g.rotateX(Math.PI / 2);
  return mesh(g, spec, { type: 'ring', R: R, tube: tube });
};

/* ── جزيئات بنماذج الكرات، مرسومةٌ دفعةً واحدة لكلّ عنصر ─────────────── */
var TPL = (function(){
  var a = 104.5 / 2 * Math.PI / 180, oh = .30, t = .31 / Math.sqrt(3);
  return {
    H2O: [['O', 0, .06, 0], ['H', -oh * Math.sin(a), .06 - oh * Math.cos(a), 0], ['H', oh * Math.sin(a), .06 - oh * Math.cos(a), 0]],
    CH4: [['C', 0, 0, 0], ['H', t, t, t], ['H', t, -t, -t], ['H', -t, t, -t], ['H', -t, -t, t]],
    CO2: [['C', 0, 0, 0], ['O', -.4, 0, 0], ['O', .4, 0, 0]],
    O2: [['O', -.2, 0, 0], ['O', .2, 0, 0]],
    N2: [['N', -.19, 0, 0], ['N', .19, 0, 0]],
    NH3: [['N', 0, .07, 0], ['H', .28, -.07, 0], ['H', -.14, -.07, .24], ['H', -.14, -.07, -.24]],
    He: [['He', 0, 0, 0]]
  };
})();
B.molecule = TPL;
/* kind: اسمٌ من القوالب أعلاه أو قائمة ذرّات [['O', x, y, z], …]؛ n عدد الجزيئات */
B.molecules = function(kind, n, o){
  o = o || {};
  var g = node(new T.Group(), null), s = o.scale || 1;
  var info = { type: 'mols', n: n, s: s, atoms: null, pos: [], rot: [], vis: [] };
  g.userData.b3 = info;
  var meshes = {}, ready = false;
  for (var i = 0; i < n; i++){ info.pos.push(new T.Vector3()); info.rot.push(new T.Euler()); info.vis.push(true); }
  function build(k){
    info.atoms = (typeof k === 'string' ? TPL[k] : k).map(function(a){ var e = B.ATOM[a[0]] || B.ATOM.C; return { el: a[0], c: e.c, r: e.r * s, p: new T.Vector3(a[1] * s, a[2] * s, a[3] * s) }; });
    for (var key in meshes){ g.remove(meshes[key]); meshes[key].geometry.dispose(); }
    meshes = {};
    var count = {};
    info.atoms.forEach(function(a){ count[a.el] = (count[a.el] || 0) + 1; });
    Object.keys(count).forEach(function(el){
      var e = B.ATOM[el] || B.ATOM.C;
      var im = new T.InstancedMesh(new T.SphereGeometry(1, 28, 18), mat3(B.mat(e.c, 'gloss', { rough: el === 'H' ? .32 : .26 })), n * count[el]);
      im.castShadow = false; im.receiveShadow = false; im.frustumCulled = false;
      meshes[el] = im; g.add(im);
    });
    ready = true; g.update();
  }
  var M = new T.Matrix4(), Q = new T.Quaternion(), P = new T.Vector3(), S = new T.Vector3(), O = new T.Matrix4();
  g.kind = function(k){ build(k); return g; };
  g.set = function(i, x, y, z, ax, ay, az){ info.pos[i].set(x, y, z); info.rot[i].set(ax || 0, ay || 0, az || 0); return g; };
  g.showMol = function(i, v){ info.vis[i] = v !== false; return g; };
  /* تُستدعى قبل الرسم: تنقل المواضع إلى مصفوفات النسخ */
  g.update = function(){
    if (!ready) return;
    var idx = {};
    for (var i = 0; i < n; i++){
      O.makeRotationFromEuler(info.rot[i]); O.setPosition(info.pos[i]);
      info.atoms.forEach(function(a){
        var k = idx[a.el] = (idx[a.el] || 0);
        P.copy(a.p).applyMatrix4(O); Q.setFromEuler(info.rot[i]);
        S.setScalar(info.vis[i] ? a.r : 0);
        M.compose(P, Q, S); meshes[a.el].setMatrixAt(k, M); idx[a.el] = k + 1;
      });
    }
    for (var el in meshes) meshes[el].instanceMatrix.needsUpdate = true;
  };
  build(kind);
  return g;
};

/* ── قطعٌ جاهزة للمختبر ───────────────────────────────────────────────── */
B.parts = {
  /* مسخّنٌ كهربائيّ: جسمٌ مستدير الحواف، وصفيحةٌ داكنة، وملفّان يتوهّجان بـ heat(k) */
  hotplate: function(o){
    o = o || {};
    var w = o.w || 4.4, d = o.d || 3.2, h = o.h || .62, g = B.group();
    g.add(B.box(w, h, d, B.M.enamel, { r: .14 }));
    g.add(B.cyl(Math.min(w, d) * .43, .06, B.M.darksteel).at(0, h, 0));
    var r1 = B.ring(Math.min(w, d) * .3, .045, B.mat('#5C636A', 'glow', { emissive: '#000000', ei: 0 })).at(0, h + .07, 0);
    var r2 = B.ring(Math.min(w, d) * .17, .045, B.mat('#5C636A', 'glow', { emissive: '#000000', ei: 0 })).at(0, h + .07, 0);
    g.add(r1); g.add(r2);
    g.add(B.cyl(.17, .14, B.M.rubber).turn(Math.PI / 2, 0, 0).at(-w * .32, h * .5, d / 2 + .02));
    var lamp = B.sphere(.075, B.mat('#55606A', 'glow', { emissive: '#000000', ei: 0 })).at(w * .34, h * .52, d / 2 + .02);
    g.add(lamp);
    var light = null;
    g.top = h + .06;
    g.heat = function(k){
      k = Math.max(0, Math.min(1, k || 0));
      var hot = '#FF6A2A';
      r1.glow(hot, k).tint(k > 0 ? '#FF8A50' : '#5C636A'); r2.glow(hot, k).tint(k > 0 ? '#FF8A50' : '#5C636A'); lamp.glow('#FF7A2E', k ? 1 : 0).tint(k ? '#FF9A5A' : '#55606A');
      if (T && g.userData.view && g.userData.view.ok){
        if (!light){ light = new T.PointLight('#FF7A3A', 0, 6, 1.6); light.position.set(0, h + .5, 0); g.add(light); }
        light.intensity = 5 * k;
      }
      return g;
    };
    return g;
  },
  /* وعاءٌ زجاجيّ أسطوانيّ بقاعدةٍ سميكة وحافّة، وغطاءٌ اختياريّ؛ liquid(level, spec) يملؤه */
  vessel: function(o){
    o = o || {};
    var r = o.r || 1.8, h = o.h || 3, g = B.group();
    g.add(B.cyl(r, .12, B.mat('#D6E8EF', 'glass', { opacity: .35 })));
    g.add(B.cyl(r, h, B.M.glass, { open: true }));
    g.add(B.ring(r, .05, B.mat('#E9F4F8', 'glass', { opacity: .45 })).at(0, h, 0));
    if (o.lid){ g.add(B.cyl(r + .1, .14, B.mat(o.lidColor || '#56697A', 'gloss', { rough: .4 })).at(0, h, 0)); g.add(B.cyl(.22, .16, B.M.darksteel).at(0, h + .14, 0)); }
    var liq = null;
    g.inner = { r: r - .06, y0: .12, y1: h };
    g.liquid = function(level, spec){
      if (!liq){ liq = B.cyl(r - .05, 1, spec || B.M.water); g.add(liq); }
      liq.show(level > .001); liq.scale.set(1, Math.max(.001, level - .12), 1); liq.position.y = .12;
      if (spec) liq.tint(spec.color);
      return g;
    };
    return g;
  }
};

/* ── المنظر: يرسم المشهد فوق مستطيلٍ من رسم SVG ─────────────────────── */
B.view = function(o){
  var svg = o.svg, box = o.box, aspect = box[2] / box[3];
  var cam = o.camera || {}, fov = cam.fov || 30;
  var target = new T.Vector3().fromArray(cam.target || [0, 1.5, 0]);
  var home = new T.Vector3().fromArray(cam.pos || [0, 3, 11]);
  var scene = new T.Scene(), camera = new T.PerspectiveCamera(fov, aspect, .1, 200);
  var v = { scene: scene, camera: camera, ok: false, box: box, live: false };
  var layer = o.layer || svg.appendChild(document.createElementNS(NS, 'g'));
  var uid = 'b3' + Math.random().toString(36).slice(2, 7);
  var az = 0, canvas = null, renderer = null, host = svg.parentNode;

  function aim(){
    var off = home.clone().sub(target); off.applyAxisAngle(new T.Vector3(0, 1, 0), az * Math.PI / 180);
    camera.position.copy(target).add(off); camera.lookAt(target);
    camera.updateMatrixWorld(); camera.updateProjectionMatrix();
  }
  aim();

  if (B.canDraw3D()){
    try {
      canvas = document.createElement('canvas'); canvas.className = 'b3c';
      canvas.setAttribute('aria-hidden', 'true');
      renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.outputColorSpace = T.SRGBColorSpace;
      renderer.toneMapping = T.NeutralToneMapping; renderer.toneMappingExposure = o.exposure || 1.05;
      renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap;
      var pm = new T.PMREMGenerator(renderer);
      scene.environment = pm.fromScene(new T.RoomEnvironment(), .04).texture; pm.dispose();
      scene.add(new T.HemisphereLight('#FFFFFF', '#D9CBB6', .55));
      var key = new T.DirectionalLight('#FFF3E2', 1.7); key.position.set(-5, 9, 7); key.castShadow = true;
      key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 4; key.shadow.bias = -.0005;
      var sc = key.shadow.camera; sc.left = -7; sc.right = 7; sc.top = 7; sc.bottom = -7; sc.near = 1; sc.far = 30;
      scene.add(key);
      var fill = new T.DirectionalLight('#E2ECFF', .45); fill.position.set(6, 4, 3); scene.add(fill);
      if (o.ground !== false){
        var gp = new T.Mesh(new T.PlaneGeometry(40, 40), new T.ShadowMaterial({ opacity: .2 }));
        gp.rotation.x = -Math.PI / 2; gp.receiveShadow = true; scene.add(gp);
      }
      if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
      host.appendChild(canvas);
      canvas.addEventListener('webglcontextlost', function(e){ e.preventDefault(); toFlat(); });
      v.ok = true;
    } catch (e){ toFlat(); }
  }
  function toFlat(){
    v.ok = false;
    if (canvas && canvas.parentNode) canvas.parentNode.removeChild(canvas);
    renderer = null; v.frame();
  }

  /* موضع اللوحة فوق المستطيل box من رسم SVG (يتبع تغيّر المقاس) */
  function place(){
    if (!v.ok) return;
    var r = svg.getBoundingClientRect(), hr = host.getBoundingClientRect(), vb = svg.viewBox.baseVal;
    if (!r.width || !vb || !vb.width) return;
    var s = Math.min(r.width / vb.width, r.height / vb.height);
    var ox = r.left - hr.left + host.scrollLeft + (r.width - vb.width * s) / 2, oy = r.top - hr.top + host.scrollTop + (r.height - vb.height * s) / 2;
    var w = Math.max(1, Math.round(box[2] * s)), h = Math.max(1, Math.round(box[3] * s));
    canvas.style.left = Math.round(ox + (box[0] - vb.x) * s) + 'px'; canvas.style.top = Math.round(oy + (box[1] - vb.y) * s) + 'px';
    canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
    renderer.setSize(w, h, false);
    v.frame();
  }
  if (window.ResizeObserver) new ResizeObserver(place).observe(svg); else window.addEventListener('resize', place);
  setTimeout(place, 0);

  /* تدويرٌ أفقيّ بالسحب في حدود o.orbit درجة */
  if (v.ok && o.orbit){
    canvas.classList.add('orbit');
    var sx = null, a0 = 0;
    canvas.addEventListener('pointerdown', function(e){ sx = e.clientX; a0 = az; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener('pointermove', function(e){ if (sx == null) return; az = Math.max(-o.orbit, Math.min(o.orbit, a0 - (e.clientX - sx) * .35)); aim(); v.frame(); });
    var up = function(){ sx = null; }; canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  }

  v.add = function(n){ scene.add(n); n.traverse(function(x){ x.userData.view = v; }); v.frame(); return n; };
  var pending = false, last = 0;
  /* اطلب رسمةً واحدة؛ الطلبات المتلاحقة تُجمع، وتُحدّ بثلاثين رسمةً في الثانية إلّا والمحاكاة تعمل (v.live) */
  v.frame = function(){
    if (pending) return; pending = true;
    requestAnimationFrame(function draw(ts){
      if (!v.live && ts - last < 32){ requestAnimationFrame(draw); return; }
      pending = false; last = ts;
      scene.traverse(function(x){ if (x.update && x.userData.b3 && x.userData.b3.type === 'mols') x.update(); });
      if (v.ok && renderer){ layer.textContent = ''; renderer.render(scene, camera); }
      else flat();
    });
  };

  /* ── الرسم المسطّح: إسقاطٌ بالكاميرا نفسها ورسّامٌ يرتّب بالعمق ── */
  var LIGHT = new T.Vector3(-.45, .8, .5).normalize(), grads = {}, defs = '';
  function proj(p){ var q = p.clone().project(camera); return [box[0] + (q.x + 1) / 2 * box[2], box[1] + (1 - q.y) / 2 * box[3]]; }
  function depth(p){ return -p.clone().applyMatrix4(camera.matrixWorldInverse).z; }
  function pxR(r, d){ return r * (box[3] / 2) / (Math.tan(fov * Math.PI / 360) * d); }
  function f(x){ return x.toFixed(1); }
  function radial(c){
    var id = uid + 'r' + c.slice(1);
    if (!grads[id]){ grads[id] = 1; defs += '<radialGradient id="' + id + '" cx=".36" cy=".32" r=".72"><stop offset="0" stop-color="' + shade(c, 1.55) + '"/><stop offset=".5" stop-color="' + c + '"/><stop offset="1" stop-color="' + shade(c, .62) + '"/></radialGradient>'; }
    return 'url(#' + id + ')';
  }
  function linear(c, glass){
    var id = uid + (glass ? 'g' : 'l') + c.slice(1);
    if (!grads[id]){ grads[id] = 1;
      defs += glass
        ? '<linearGradient id="' + id + '" x1="0" x2="1"><stop offset="0" stop-color="' + shade(c, .8) + '" stop-opacity=".55"/><stop offset=".18" stop-color="#fff" stop-opacity=".7"/><stop offset=".32" stop-color="' + c + '" stop-opacity=".16"/><stop offset=".85" stop-color="' + c + '" stop-opacity=".2"/><stop offset="1" stop-color="' + shade(c, .75) + '" stop-opacity=".5"/></linearGradient>'
        : '<linearGradient id="' + id + '" x1="0" x2="1"><stop offset="0" stop-color="' + shade(c, .66) + '"/><stop offset=".34" stop-color="' + shade(c, 1.18) + '"/><stop offset=".7" stop-color="' + c + '"/><stop offset="1" stop-color="' + shade(c, .7) + '"/></linearGradient>'; }
    return 'url(#' + id + ')';
  }
  function hull(pts){
    pts = pts.slice().sort(function(a, b){ return a[0] - b[0] || a[1] - b[1]; });
    var cr = function(o, a, b){ return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); }, lo = [], up = [];
    pts.forEach(function(p){ while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); });
    for (var i = pts.length - 1; i >= 0; i--){ var p = pts[i]; while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
    return lo.slice(0, -1).concat(up.slice(0, -1));
  }
  function poly(pts){ return pts.map(function(p){ return f(p[0]) + ',' + f(p[1]); }).join(' '); }
  function rim(o, r, y, n){
    var out = [];
    for (var i = 0; i < n; i++){ var a = i / n * Math.PI * 2; out.push(o.localToWorld(new T.Vector3(r * Math.cos(a), y, r * Math.sin(a)))); }
    return out;
  }
  function colorOf(info){ return info.glow && info.gk > 0 ? info.glow : info.spec.color; }
  function flat(){
    var items = [];
    defs = ''; grads = {};
    scene.updateMatrixWorld(true);
    var camPos = camera.position;
    scene.traverseVisible(function(x){
      var info = x.userData.b3; if (!info) return;
      var spec = info.spec, ord = spec && spec.kind === 'glass' ? 3 : spec && spec.kind === 'water' ? 2 : 1;
      if (info.type === 'sphere'){
        var c = x.getWorldPosition(new T.Vector3()), d = depth(c), p = proj(c), sc = x.getWorldScale(new T.Vector3()).x;
        items.push({ o: ord, d: d, s: '<circle cx="' + f(p[0]) + '" cy="' + f(p[1]) + '" r="' + f(pxR(info.r * sc, d)) + '" fill="' + radial(colorOf(info)) + '"/>' });
      } else if (info.type === 'mols'){
        var O = new T.Matrix4();
        for (var i = 0; i < info.n; i++){
          if (!info.vis[i]) continue;
          O.makeRotationFromEuler(info.rot[i]); O.setPosition(info.pos[i]); O.premultiply(x.matrixWorld);
          info.atoms.forEach(function(a){
            var c = a.p.clone().applyMatrix4(O), d = depth(c), p = proj(c);
            items.push({ o: 1, d: d, s: '<circle cx="' + f(p[0]) + '" cy="' + f(p[1]) + '" r="' + f(pxR(a.r, d)) + '" fill="' + radial(a.c) + '" stroke="' + shade(a.c, .55) + '" stroke-width=".4"/>' });
          });
        }
      } else if (info.type === 'box'){
        var w = info.w / 2, h = info.h, dd = info.d / 2, cs = [];
        [[-w, 0, -dd], [w, 0, -dd], [w, h, -dd], [-w, h, -dd], [-w, 0, dd], [w, 0, dd], [w, h, dd], [-w, h, dd]].forEach(function(q){ cs.push(x.localToWorld(new T.Vector3(q[0], q[1], q[2]))); });
        var faces = [[4, 5, 6, 7, [0, 0, 1]], [1, 0, 3, 2, [0, 0, -1]], [3, 7, 6, 2, [0, 1, 0]], [0, 1, 5, 4, [0, -1, 0]], [5, 1, 2, 6, [1, 0, 0]], [0, 4, 7, 3, [-1, 0, 0]]];
        var nm = new T.Matrix3().getNormalMatrix(x.matrixWorld), s = '', dsum = 0;
        cs.forEach(function(c){ dsum += depth(c); });
        faces.forEach(function(fc){
          var n = new T.Vector3(fc[4][0], fc[4][1], fc[4][2]).applyMatrix3(nm).normalize();
          var ctr = cs[fc[0]].clone().add(cs[fc[2]]).multiplyScalar(.5);
          if (n.dot(camPos.clone().sub(ctr)) <= 0) return;
          var k = .62 + .5 * Math.max(0, n.dot(LIGHT));
          s += '<polygon points="' + poly([cs[fc[0]], cs[fc[1]], cs[fc[2]], cs[fc[3]]].map(proj)) + '" fill="' + shade(colorOf(info), k) + '" stroke="' + shade(colorOf(info), k * .9) + '" stroke-width=".5" stroke-linejoin="round"/>';
        });
        items.push({ o: ord, d: dsum / 8, s: s });
      } else if (info.type === 'cyl'){
        var bot = rim(x, info.r, 0, 36), top = rim(x, info.rt, info.h, 36), pb = bot.map(proj), pt = top.map(proj);
        var all = pb.concat(pt), hl = hull(all), col = colorOf(info), glass = spec.kind === 'glass';
        var ctop = x.localToWorld(new T.Vector3(0, info.h, 0)), cb = x.localToWorld(new T.Vector3(0, 0, 0));
        var dc = (depth(ctop) + depth(cb)) / 2, s2 = '';
        if (glass){
          s2 += '<polygon points="' + poly(hl) + '" fill="' + linear(col, true) + '" stroke="' + shade(col, .55) + '" stroke-opacity=".75" stroke-width="1.1"/>';
          s2 += '<polygon points="' + poly(pt) + '" fill="none" stroke="' + shade(col, .6) + '" stroke-opacity=".7" stroke-width="1"/>';
        } else if (spec.kind === 'water'){
          s2 += '<polygon points="' + poly(hl) + '" fill="' + col + '" fill-opacity="' + (spec.opacity || .55) + '"/><polygon points="' + poly(pt) + '" fill="' + shade(col, 1.25) + '" fill-opacity=".8"/>';
        } else {
          s2 += '<polygon points="' + poly(hl) + '" fill="' + linear(col) + '"/>';
          if (camPos.y > ctop.y && !info.open) s2 += '<polygon points="' + poly(pt) + '" fill="' + shade(col, 1.12) + '" stroke="' + shade(col, .8) + '" stroke-width=".5"/>';
        }
        items.push({ o: ord, d: dc, s: s2 });
      } else if (info.type === 'ring'){
        var pr = rim(x, info.R, 0, 48), c0 = x.getWorldPosition(new T.Vector3()), d0 = depth(c0), ws = x.getWorldScale(new T.Vector3()).x;
        var colr = colorOf(info);
        items.push({ o: ord, d: d0 - .01, s: '<polygon points="' + poly(pr.map(proj)) + '" fill="none" stroke="' + colr + '" stroke-width="' + f(Math.max(.8, pxR(info.tube * 2 * ws, d0))) + '"' + (spec.kind === 'glass' ? ' stroke-opacity=".6"' : '') + '/>' });
      }
    });
    items.sort(function(a, b){ return a.o - b.o || b.d - a.d; });
    layer.innerHTML = '<defs>' + defs + '<clipPath id="' + uid + 'clip"><rect x="' + box[0] + '" y="' + box[1] + '" width="' + box[2] + '" height="' + box[3] + '"/></clipPath></defs><g clip-path="url(#' + uid + 'clip)">' + items.map(function(i){ return i.s; }).join('') + '</g>';
  }
  v.dispose = function(){ if (renderer){ renderer.dispose(); if (canvas.parentNode) canvas.parentNode.removeChild(canvas); } layer.textContent = ''; };
  v.frame();
  return v;
};
})();
