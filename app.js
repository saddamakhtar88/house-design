/* Camera, sun, walking and the side panel. */
{
  const T = THREE, { floors, STAIR: S, FF, W, D } = HOUSE, { wx, wz } = MODEL, $ = id => document.getElementById(id);
  const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('mau-' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('mau-' + k, JSON.stringify(v)); } catch { } } };
  const stage = $('stage'), canvas = $('view');

  /* ---------- scene ---------- */
  const renderer = new T.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
  renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = .95;
  const scene = new T.Scene(); scene.fog = new T.Fog('#fff', 150, 420); scene.add(MODEL.root);
  // sky: colour from horizon to zenith, sun glow, soft clouds. The same sky lights the house and shows in the glass.
  const skyMat = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false,
    uniforms: { sun: { value: new T.Vector3(0, 1, 0) }, zen: { value: new T.Color() }, hor: { value: new T.Color() }, glow: { value: new T.Color() }, cloud: { value: new T.Color() }, grey: { value: 0 } },
    vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 d;uniform vec3 sun,zen,hor,glow,cloud;uniform float grey;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<6;i++){v+=a*n(p);p=p*2.03+17.;a*=.5;}return v;}
      void main(){vec3 r=normalize(d);float y=max(r.y,0.);vec3 c=mix(hor,zen,pow(y,.48));float s=max(dot(r,normalize(sun)),0.);
        c+=glow*(pow(s,6.)*.16+pow(s,90.)*.5);vec2 p=r.xz/(y+.16)*1.25;float k=smoothstep(.5,.82,fbm(p+3.));float k2=fbm(p*1.6+vec2(.12,.08)+3.);
        c=mix(c,cloud*(.82+.35*k2),k*.8*smoothstep(.02,.22,y));c=mix(c,vec3(dot(c,vec3(.3,.55,.15)))*vec3(1.03,1.,.96),grey);gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  const dome = new T.Mesh(new T.SphereGeometry(500, 32, 20), skyMat); dome.frustumCulled = false; dome.renderOrder = -1; dome.userData.noAO = true; scene.add(dome);
  const pm = new T.PMREMGenerator(renderer), skyScene = new T.Scene(), bounce = new T.Mesh(new T.CircleGeometry(400, 24).rotateX(-Math.PI / 2).translate(0, -8, 0), new T.MeshBasicMaterial());
  skyScene.add(new T.Mesh(new T.SphereGeometry(500, 32, 20), skyMat), bounce); let envRT = null;
  const cam = new T.PerspectiveCamera(42, 1, .15, 700), orbit = new T.OrbitControls(cam, canvas);
  Object.assign(orbit, { enableDamping: true, dampingFactor: .12, minDistance: 12, maxDistance: 170, maxPolarAngle: 1.53 });
  const sun = new T.DirectionalLight('#fff', 3), hemi = new T.HemisphereLight('#fffaf2', '#ece4d8', 1);
  sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -.0003; sun.shadow.normalBias = .05; sun.shadow.radius = 2.2;
  Object.assign(sun.shadow.camera, { left: -48, right: 48, top: 48, bottom: -48, near: 10, far: 260 }); scene.add(sun, sun.target, hemi);
  const lamps = [[8, -7], [22, -6], [14, 5], [9, 31], [24, 31], [18, 19], [26, 20]].map(p => { const l = new T.PointLight('#ffd7a3', 0, 26, 1.6); l.position.set(wx(p[0]), 8, wz(p[1])); scene.add(l); return l; });

  // soft contact shadows in corners and under furniture; glass, leaves and sky are left out of that pass
  const composer = new T.EffectComposer(renderer, new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4 })), ao = new T.GTAOPass(scene, cam, 4, 4);
  ao.updateGtaoMaterial({ radius: 1.8, distanceExponent: 1.2, thickness: 1, scale: 1, samples: 24 }); ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 9, rings: 3, samples: 24 });
  const hide0 = ao._overrideVisibility; ao._overrideVisibility = function () { hide0.call(this); scene.traverse(o => { if (o.userData.noAO && o.visible) { o.visible = false; this._visibilityCache.push(o); } }); };
  composer.addPass(new T.RenderPass(scene, cam)); composer.addPass(ao); composer.addPass(new T.OutputPass());
  $('detail').value = store.get('detail', matchMedia('(pointer: coarse)').matches ? 'fast' : 'high');
  $('detail').addEventListener('input', () => { store.set('detail', $('detail').value); redraw(); });

  let dirty = 3; const redraw = (n = 3) => { dirty = Math.max(dirty, n); };
  orbit.addEventListener('change', () => redraw());

  /* ---------- sun, for 25.95 degrees north ---------- */
  const mix = (a, b, t) => new T.Color(a).lerp(new T.Color(b), Math.min(1, Math.max(0, t)));
  const clock = h => `${Math.floor(h) % 12 || 12}:${String(Math.round(h % 1 * 60)).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
  function setSun() {
    const h = +$('hour').value, day = +$('season').value, face = +$('facing').value * Math.PI / 180;
    store.set('sun', { h, day, face: +$('facing').value });
    const lat = 25.95 * Math.PI / 180, dec = 23.44 * Math.PI / 180 * Math.sin(2 * Math.PI * (day - 81) / 365), ha = (h - 12) * Math.PI / 12;
    const up = Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(ha), east = -Math.cos(dec) * Math.sin(ha), north = Math.cos(lat) * Math.sin(dec) - Math.sin(lat) * Math.cos(dec) * Math.cos(ha);
    // front of the house is +Z; right-hand side seen from the road is +X
    const z = east * Math.sin(face) + north * Math.cos(face), x = -east * Math.cos(face) + north * Math.sin(face);
    const dayT = (up + .06) / .3, lit = up > -.02;
    sun.position.set(x, Math.max(up, .04), z).multiplyScalar(120); sun.intensity = lit ? 3.1 * Math.min(1, Math.max(0, (up + .02) / .18)) : 0; sun.color = mix('#ff9d5c', '#fff4e4', up / .5);
    const day1 = Math.min(1, Math.max(0, dayT)), U = skyMat.uniforms, low = up < .12, k = low ? (up + .14) / .26 : (up - .12) / .3;
    hemi.intensity = .16 + .64 * day1; scene.environmentIntensity = 1;
    U.sun.value.set(x, up, z); U.zen.value = low ? mix('#16264a', '#4a6d9c', k) : mix('#4a6d9c', '#2f6fbd', k); U.hor.value = low ? mix('#3a4a6b', '#e8a983', k) : mix('#e8b592', '#c4dcec', k);
    U.glow.value = mix('#ff8a45', '#fff1d6', up / .4).multiplyScalar(lit ? 1 : .15); U.cloud.value = low ? mix('#3b4866', '#e6b59c', k) : mix('#ecc4aa', '#ffffff', k);
    scene.fog.color = U.hor.value.clone(); bounce.material.color = mix('#23262c', '#a39c90', dayT);
    const old = envRT; U.grey.value = .78; envRT = pm.fromScene(skyScene, .02, 1, 1000); U.grey.value = 0; scene.environment = envRT.texture; old?.dispose();
    const night = Math.min(1, Math.max(0, (.14 - up) / .2)); lamps.forEach(l => l.intensity = 70 * night); MODEL.M.lamp.emissiveIntensity = .5 + 3 * night;
    $('hourOut').textContent = clock(h); renderer.shadowMap.needsUpdate = true; redraw();
  }
  const s0 = store.get('sun', {}); $('hour').value = s0.h ?? 15.5; $('season').value = s0.day ?? 80; $('facing').value = s0.face ?? 180;
  ['hour', 'season', 'facing'].forEach(i => $(i).addEventListener('input', setSun));

  /* ---------- views ---------- */
  let level = -1, fly = null, walk = null, tab = 'rooms';
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const views = [{ id: 'house', name: 'Whole house' }, ...floors.map(f => ({ id: f.id, name: f.short }))];
  function goTo(p, t) { if (calm) { cam.position.copy(p); orbit.target.copy(t); } else fly = { p0: cam.position.clone(), t0: orbit.target.clone(), p, t, k: 0 }; redraw(); }
  function setLevel(l, move = true) {
    if (walk) leave(); level = l; MODEL.show(l); lampHeight(Math.max(l, 0)); renderer.shadowMap.needsUpdate = true;
    const far = Math.max(1, 1.25 / cam.aspect), near = compact.matches ? Math.max(1.06, .93 / cam.aspect) : far;
    if (move) l < 0 ? goTo(new T.Vector3(43, 32, 95).multiplyScalar(far), new T.Vector3(0, 14, 7)) : goTo(new T.Vector3(10 * near, floors[l].z + 62 * near, 7 + 36 * near), new T.Vector3(0, floors[l].z, compact.matches ? 9 : 8));
    $('blurb').textContent = l < 0 ? `${built().toLocaleString('en-IN')} sq ft: playschool and gathering hall with parking, your home, and a guest suite with a shaded terrace. Drag to turn, scroll or pinch to zoom.` : floors[l].blurb;
    $('cars').hidden = l !== 0; drawNav(); drawLabels(); if (tab === 'rooms' || tab === 'plans') drawPanel();
    history.replaceState(null, '', '#' + views[l + 1].id); redraw();
  }
  const built = () => Math.round((W * (D - HOUSE.FY) * 2 + 9.5 * 16.4 + W * 21.7) / 10) * 10; // two floors, stair room and guest suite
  let cars = 2;
  function setCars(n) { cars = n; MODEL.cars(n); $('cars').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.n === n)); renderer.shadowMap.needsUpdate = true; if (tab === 'plans') drawPanel(); redraw(); }
  $('cars').addEventListener('click', e => { if (e.target.dataset.n) setCars(+e.target.dataset.n); });
  const lampHeight = l => lamps.forEach(p => { p.position.y = floors[l].z + 7.6; });
  function drawNav() {
    $('floors').innerHTML = views.map((_, i) => i).reverse().map(i => `<button data-l="${i - 1}" aria-pressed="${level === i - 1}">${i ? views[i].name : 'Whole <i>house</i>'}</button>`).join('') + '<button class="walk">Walk <i>inside</i></button>';
  }
  $('floors').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.l) setLevel(+b.dataset.l); else { const f = Math.max(level, 0); enter(f, floors[f].rooms[f ? 0 : 1]); } });

  // phones: numbered dots instead of names; tap a room to read what it is
  const compact = matchMedia('(max-width:700px),(max-height:500px)');
  let tags = [], picked = null;
  const within = (r, x, y) => (r.parts || [[r.x, r.y, r.w, r.d]]).some(p => x >= p[0] && x <= p[0] + p[2] && y >= p[1] && y <= p[1] + p[3]);
  function pick(j) {
    picked = j; const r = j === null ? null : floors[level].rooms[j]; $('pick').hidden = !r; tags.forEach(([s], i) => s.classList.toggle('on', i === j));
    if (r) { $('pickName').textContent = `${j + 1}. ${r.n}`; $('pickSize').textContent = `${r.parts ? '' : PLAN.size(r) + ', '}${Math.round(PLAN.area(r))} sq ft`; closeSun(); }
  }
  const closeSun = () => { $('sun').classList.remove('open'); $('sunBtn').setAttribute('aria-expanded', false); };
  $('sunBtn').addEventListener('click', () => { const o = $('sun').classList.toggle('open'); $('sunBtn').setAttribute('aria-expanded', o); if (o) pick(null); });
  $('pickGo').addEventListener('click', () => enter(level, floors[level].rooms[picked]));
  $('pickNo').addEventListener('click', () => pick(null));
  let down = null; canvas.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
  canvas.addEventListener('click', e => {
    closeSun(); if (!compact.matches || walk || level < 0 || !down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 8) return;
    const b = canvas.getBoundingClientRect(), px = e.clientX - b.left, py = e.clientY - b.top; let j = -1, best = 16;
    tags.forEach(([, p], i) => { v.copy(p).project(cam); const d = Math.hypot((v.x + 1) / 2 * b.width - px, (1 - v.y) / 2 * b.height - py); if (d < best) { best = d; j = i; } });
    if (j < 0) { const ray = new T.Raycaster(); ray.setFromCamera(new T.Vector2(px / b.width * 2 - 1, 1 - py / b.height * 2), cam); const q = ray.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), -floors[level].z), new T.Vector3()); if (q) j = floors[level].rooms.findIndex(r => within(r, q.x - wx(0), wz(0) - q.z)); }
    pick(j < 0 ? null : j);
  });
  compact.addEventListener('change', () => { drawLabels(); redraw(); });
  function drawLabels() {
    pick(null); $('labels').replaceChildren(); tags = []; if (level < 0 || walk) return;
    floors[level].rooms.forEach((r, j) => { const s = document.createElement('span'), [x, y] = r.lbl || [r.x + r.w / 2, r.y + r.d / 2]; s.append(compact.matches ? j + 1 : r.n); if (!r.parts && !compact.matches) { const m = document.createElement('small'); m.style.display = innerWidth < 900 ? 'none' : 'block'; m.textContent = PLAN.size(r); s.append(m); } $('labels').append(s); tags.push([s, new T.Vector3(wx(x), floors[level].z + 3, wz(y))]); });
  }
  const v = new T.Vector3();
  function placeLabels() { tags.forEach(([s, p]) => { v.copy(p).project(cam); s.style.transform = `translate(${((v.x + 1) / 2 * stage.clientWidth).toFixed(1)}px,${((1 - v.y) / 2 * stage.clientHeight).toFixed(1)}px) translate(-50%,-50%)`; s.hidden = v.z > 1; }); }

  /* ---------- walking ---------- */
  const keys = new Set(), R = .55, EYE = 5.3;
  function enter(f, room) {
    const [x, y, tx, ty] = room.v; fly = null; orbit.enabled = false; MODEL.show(-1); level = -1; renderer.shadowMap.needsUpdate = true;
    walk = { x, y, f, base: null, yaw: Math.atan2(tx - x, ty - y), pitch: -.06, eye: null };
    cam.fov = 68; cam.updateProjectionMatrix(); document.body.classList.add('walking'); $('walkhelp').hidden = $('pad').hidden = false; drawLabels(); lampHeight(f); stepWalk(0); redraw(); if (innerWidth <= 900) stage.scrollIntoView();
  }
  function leave() {
    walk = null; keys.clear(); orbit.enabled = true; cam.fov = 42; cam.updateProjectionMatrix(); document.body.classList.remove('walking'); $('walkhelp').hidden = $('pad').hidden = true;
  }
  $('exit').addEventListener('click', () => { const f = walk.f; leave(); setLevel(f); });
  const inStair = (x, y) => x > S.x0 && x < S.x1 && y > S.y0 && y < S.y1;
  function height(w) {
    if (w.base !== null) { const t = Math.min(1, (w.y - S.y0) / (S.yL - S.y0)) * FF / 2; return w.base * FF + (w.y >= S.yL ? FF / 2 : w.x < S.mid ? t : FF - t); }
    const g = HOUSE.GL, L = HOUSE.LANE, y0 = HOUSE.PLOT.y0; if (w.f) return w.f * FF; if (w.x < L.x1 - .5 && w.y < L.ramp) return g * Math.min(1, (L.ramp - w.y) / (L.ramp - y0)); return w.y > HOUSE.FY && w.y < D ? 0 : w.y > y0 && w.y < D + 1.4 ? g / 2 : g;
  }
  function tryMove(w, nx, ny) {
    const was = w.base !== null, now = inStair(nx, ny) && !(w.f === 0 && !was && nx > S.mid); // under the stair there is a room
    if (now) {
      if (!was) { // only enter from the open end, going up on the left or down on the right
        if (w.y >= S.y0) return; const b = nx < S.mid ? w.f : w.f - 1; if (b < 0 || b > floors.length - 2 || nx < S.x0 + .3) return; w.base = b;
      } else {
        if (nx < S.x0 + R || nx > S.x1 - R || ny > S.y1 - R) return;
        if (ny < S.yL && ((w.x < S.mid) !== (nx < S.mid))) return;
      }
    } else if (was) { if (ny >= S.y0) return; w.f = w.base + (w.x < S.mid ? 0 : 1); w.base = null; }
    else if (hit(w.f, nx, ny)) return;
    w.x = nx; w.y = ny;
  }
  const hit = (f, x, y) => MODEL.solids[f].some(r => { const dx = x - Math.max(r[0], Math.min(x, r[2])), dy = y - Math.max(r[1], Math.min(y, r[3])); return dx * dx + dy * dy < R * R; })
    || (f && f < floors.length - 1 && !(x > 0 && x < W && y > HOUSE.FY && y < D));
  function stepWalk(dt) {
    const w = walk, on = (a, b) => keys.has(a) || keys.has(b) ? 1 : 0, f = on('KeyW', 'ArrowUp') - on('KeyS', 'ArrowDown'), s = on('KeyD', 'ArrowRight') - on('KeyA', 'ArrowLeft');
    if (f || s) {
      const n = 7.5 * dt / Math.hypot(f, s), sx = Math.sin(w.yaw), cy = Math.cos(w.yaw), mx = (f * sx + s * cy) * n, my = (f * cy - s * sx) * n;
      tryMove(w, w.x + mx, w.y); tryMove(w, w.x, w.y + my); redraw();
    }
    const h = height(w) + EYE; w.eye = w.eye === null ? h : w.eye + (h - w.eye) * Math.min(1, dt * 12); if (Math.abs(h - w.eye) > .01) redraw();
    lampHeight(w.f); cam.position.set(wx(w.x), w.eye, wz(w.y)); cam.rotation.set(w.pitch, -w.yaw, 0, 'YXZ');
    const F = floors[w.f], room = F.rooms.find(r => (r.parts || [[r.x, r.y, r.w, r.d]]).some(p => w.x >= p[0] && w.x <= p[0] + p[2] && w.y >= p[1] && w.y <= p[1] + p[3]));
    const t = w.base !== null ? 'Stair' : `${room ? room.n : !w.f && (w.y < HOUSE.FY || w.y > D || w.x < 0 || w.x > W) ? 'Outside' : 'Landing'}, ${F.name.toLowerCase()}`; if ($('where').textContent !== t) $('where').textContent = t;
  }
  addEventListener('keydown', e => { if (!walk || /INPUT|SELECT/.test(e.target.tagName)) return; if (e.code === 'Escape') return $('exit').click(); if (/^(Key[WASD]|Arrow)/.test(e.code)) { keys.add(e.code); e.preventDefault(); redraw(); } });
  addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', () => keys.clear());
  let drag = null;
  canvas.addEventListener('pointerdown', e => { if (walk) { drag = [e.clientX, e.clientY]; canvas.setPointerCapture(e.pointerId); } else fly = null; });
  canvas.addEventListener('pointermove', e => { if (!walk || !drag) return; walk.yaw -= (e.clientX - drag[0]) * .0045; walk.pitch = Math.max(-1.3, Math.min(1.3, walk.pitch + (e.clientY - drag[1]) * .0045)); drag = [e.clientX, e.clientY]; redraw(); });
  ['pointerup', 'pointercancel'].forEach(n => canvas.addEventListener(n, () => { drag = null; }));
  $('pad').addEventListener('pointerdown', e => { const k = e.target.dataset.k; if (k) { keys.add(k); e.target.setPointerCapture(e.pointerId); redraw(); } });
  ['pointerup', 'pointercancel'].forEach(n => $('pad').addEventListener(n, () => keys.clear())); $('pad').addEventListener('contextmenu', e => e.preventDefault());

  /* ---------- side panel ---------- */
  const TABS = { rooms: 'Rooms', plans: 'Plans', ideas: 'Ideas', build: 'Materials', cost: 'Cost', open: 'To decide' };
  const PAINT = { Sand: '#cfbd9d', 'Warm grey': '#b3aa9c', Clay: '#c0957a', White: '#efece5' };
  let paint = store.get('paint', 'Sand'); if (!PAINT[paint]) paint = 'Sand'; MODEL.M.out.color.set(PAINT[paint]);
  const m2 = a => (a / 10.764).toFixed(1);
  const costs = Object.assign({ rate: 2200, years: 5, infl: 6, kitchen: 700000, solar: 500000, roof: 600000, site: 500000, fees: 8 }, store.get('costs', {})); if (costs.solar === 300000) costs.solar = 500000; // was the 5 kW figure
  const pf = () => Math.max(level, 0);
  const panels = {
    rooms: () => `<h2>Rooms</h2><p class="dim">Clear sizes between walls. Pick a room to stand in it.</p><p class="small">${level < 0 ? '' : floors[level].blurb}</p>` + floors.map((f, i) => level >= 0 && level !== i ? '' : `<h3>${f.name}</h3>` + f.rooms.map((r, j) => `<button class="room" data-r="${i},${j}"><b><i class="num">${j + 1}. </i>${r.n}</b><span>${Math.round(PLAN.area(r))} sq ft</span><small>${r.parts ? 'Open plan' : PLAN.size(r)}, ${m2(PLAN.area(r))} m². ${r.note}</small></button>`).join('')).join(''),
    plans: () => `<h2>${floors[pf()].name} plan</h2><div class="pick">${floors.map((f, i) => `<button data-p="${i}" aria-pressed="${pf() === i}">${f.short}</button>`).join('')}</div><button class="act small" data-zoom>Enlarge plan</button><div class="planbox">${PLAN.svg(floors[pf()], cars)}</div><p class="dim">Red arcs show which way doors swing. Outer walls 9 inches, inner walls 4½ inches, floor to floor 10′ 6″. For discussion with your architect, not for construction.</p><button class="act" data-print>Print all plans</button>`,
    ideas: () => `<h2>Making it compact</h2><p>These choices shrink the fixed parts, so more of the floor stays free.</p><dl>${HOUSE.ideas.map(d => `<dt>${d[0]}</dt><dd>${d[1]}</dd><dd class="dim">${d[2]} floor</dd>`).join('')}</dl><h2 style="margin-top:28px">Keeping the solar panels clean</h2><p>Sixteen 550 W panels, 8.8 kW, about 440 sq ft.</p><dl>${HOUSE.solar.map(d => `<dt>${d[0]}</dt><dd>${d[1]}</dd>`).join('')}</dl><h2 style="margin-top:28px">Not done yet, worth considering</h2><dl>${HOUSE.later.map(d => `<dt>${d[0]}</dt><dd>${d[1]}</dd>`).join('')}</dl>`,
    build: () => `<h2>Outside colour</h2><p class="dim">Try it on the house. The mid tones hide dust best.</p><div class="pick">${Object.keys(PAINT).map(k => `<button data-paint="${k}" aria-pressed="${paint === k}"><i style="background:${PAINT[k]}"></i>${k}</button>`).join('')}</div><h2>Keeping the dust off</h2><dl>${HOUSE.dust.map(d => `<dt>${d[0]}</dt><dd>${d[1]}</dd>`).join('')}</dl><h2 style="margin-top:28px">One small set of materials</h2><p>The Swiss look comes mostly from restraint: few materials, straight lines, storage behind flat doors. These should all be easy to buy and service in any nearby city.</p><dl>${HOUSE.materials.map(m => `<dt>${m[0]}</dt><dd>${m[1]}. ${m[2]}</dd><dd class="dim">Avoid: ${m[3].toLowerCase().replace('acp', 'ACP')}</dd>`).join('')}</dl>`,
    cost: () => `<h2>Rough cost</h2><p class="total" id="tot"></p><p class="dim" id="totNote"></p><div id="bars"></div><div class="cost">${[['rate', 'Building rate, ₹ per sq ft'], ['kitchen', 'Kitchen and wardrobes, ₹'], ['solar', 'Solar, 8 kW with frame, ₹'], ['roof', 'Terrace sheets, frame and blinds, ₹'], ['site', 'Back wall, gate, borewell, paving, ₹'], ['fees', 'Architect, engineer, approvals, %'], ['years', 'Years until you build'], ['infl', 'Price rise per year, %']].map(c => `<label for="c-${c[0]}">${c[1]}<input id="c-${c[0]}" data-c="${c[0]}" type="number" min="0" inputmode="decimal" value="${costs[c[0]]}"></label>`).join('')}</div><p class="dim" style="margin-top:14px">Every figure is a starting assumption to replace with real quotes. Published 2026 rates for standard finish in the region run from about ₹1,500 to ₹2,800 per sq ft. Land, loose furniture and GST on contracts are not included.</p>`,
    open: () => `<h2>Settle these before drawings</h2><p>The model is a concept. These are the points most likely to change it.</p><dl>${HOUSE.decisions.map(d => `<dt>${d[0]}</dt><dd>${d[1]}</dd>`).join('')}</dl>`
  };
  const lakh = n => n >= 1e7 ? `₹${(n / 1e7).toFixed(2)} crore` : `₹${(n / 1e5).toFixed(1)} lakh`;
  function drawCost() {
    const b = built() * costs.rate, rows = [['Building', b], ['Kitchen and wardrobes', costs.kitchen], ['Solar', costs.solar], ['Terrace roof', costs.roof], ['Site works', costs.site], ['Fees', b * costs.fees / 100]], now = rows.reduce((s, r) => s + r[1], 0), top = Math.max(...rows.map(r => r[1]), 1);
    $('tot').textContent = lakh(now); $('totNote').textContent = `At today’s prices for ${built().toLocaleString('en-IN')} sq ft. In ${costs.years} years: about ${lakh(now * (1 + costs.infl / 100) ** costs.years)}.`;
    $('bars').innerHTML = rows.map(r => `<div class="bar"><span>${r[0]}</span><span>${lakh(r[1])}</span><i style="width:${r[1] / top * 100}%"></i></div>`).join('');
  }
  function drawPanel() { $('tabs').innerHTML = Object.entries(TABS).map(([k, n]) => `<button role="tab" data-t="${k}" aria-selected="${k === tab}">${n}</button>`).join(''); $('panel').innerHTML = panels[tab](); if (tab === 'cost') drawCost(); }
  $('tabs').addEventListener('click', e => { const t = e.target.dataset.t; if (t) { tab = t; drawPanel(); $('panel').scrollTop = 0; $('tabs').querySelector(`[data-t=${t}]`).focus(); } });
  $('panel').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.r) { const [i, j] = b.dataset.r.split(',').map(Number); if (walk) leave(); enter(i, floors[i].rooms[j]); }
    if (b.dataset.p) setLevel(+b.dataset.p);
    if (b.dataset.paint) { paint = b.dataset.paint; store.set('paint', paint); MODEL.M.out.color.set(PAINT[paint]); $('panel').querySelectorAll('[data-paint]').forEach(q => q.setAttribute('aria-pressed', q === b)); redraw(); }
    if ('zoom' in b.dataset) { const on = $('panel').querySelector('.planbox').classList.toggle('big'); b.textContent = on ? 'Fit plan to screen' : 'Enlarge plan'; }
    if ('print' in b.dataset) { $('print').innerHTML = floors.map(f => `<section><h2>${f.name}</h2>${PLAN.svg(f, cars)}</section>`).join(''); print(); }
  });
  $('panel').addEventListener('input', e => { const c = e.target.dataset.c; if (c) { costs[c] = Math.max(0, +e.target.value || 0); store.set('costs', costs); drawCost(); } });

  /* ---------- loop: draws only when something changed ---------- */
  const size = () => { const w = stage.clientWidth, h = stage.clientHeight; renderer.setSize(w, h, false); composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); redraw(); };
  const resized = new ResizeObserver(size); resized.observe(stage); size();
  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (fly) { fly.k = Math.min(1, fly.k + dt / .9); const e = 1 - (1 - fly.k) ** 3; cam.position.lerpVectors(fly.p0, fly.p, e); orbit.target.lerpVectors(fly.t0, fly.t, e); if (fly.k === 1) fly = null; redraw(); }
    if (walk) stepWalk(dt); else orbit.update();
    if (dirty > 0) { dirty--; dome.position.copy(cam.position); $('detail').value === 'high' ? composer.render() : renderer.render(scene, cam); placeLabels(); }
  }
  const fromHash = () => Math.max(0, views.findIndex(x => '#' + x.id === location.hash)) - 1;
  addEventListener('hashchange', () => setLevel(fromHash()));
  cam.position.set(60, 40, 110); setSun(); setLevel(fromHash()); setCars(2); drawPanel(); requestAnimationFrame(frame);
  T.DefaultLoadingManager.onLoad = () => redraw(4);
  MODEL.ready.then(() => { $('wait').remove(); renderer.shadowMap.needsUpdate = true; redraw(6); }, () => { $('wait').textContent = 'Some furniture could not be loaded.'; });
  window.APP = { measure() { const g = renderer.getContext(), px = new Uint8Array(4), out = {}; for (const [n, f] of [['high', () => composer.render()], ['fast', () => renderer.render(scene, cam)]]) { f(); f(); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); const t = performance.now(); for (let i = 0; i < 10; i++) { f(); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); } out[n + ' ms'] = Math.round((performance.now() - t) / 10); } return out; }, cam, orbit, enter, tryMove, setLevel, renderer, get walk() { return walk; } };
}
