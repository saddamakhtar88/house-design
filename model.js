/* Builds the 3D house from house.js. World: X right, Y up, Z towards the road. 1 unit = 1 foot. */
const MODEL = (() => {
  const E = .75, { W, D, FF, PLOT, GL, LANE, COLS, FY, DUCT: SH, STAIR: S, floors } = HOUSE, T = THREE;
  const wx = x => x - W / 2, wz = y => D / 2 - y;

  /* ---------- materials, with textures drawn in code so nothing has to be downloaded ---------- */
  const tex = (px, feet, draw) => {
    const c = document.createElement('canvas'); c.width = c.height = px; draw(c.getContext('2d'), px);
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(1 / feet, 1 / feet); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
  };
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const speck = (g, p, cols, n, s) => { for (let i = 0; i < n; i++) { g.fillStyle = cols[Math.floor(rnd() * cols.length)]; g.fillRect(rnd() * p, rnd() * p, s, s); } };
  const tiles = (base, line, nx, ny) => (g, p) => { g.fillStyle = base; g.fillRect(0, 0, p, p); speck(g, p, ['rgba(255,255,255,.05)', 'rgba(0,0,0,.025)'], 2500, 4); g.fillStyle = line; for (let i = 0; i < nx; i++) g.fillRect(i * p / nx, 0, 2, p); for (let i = 0; i < ny; i++) g.fillRect(0, i * p / ny, p, 2); };
  const planks = (a, b) => (g, p) => { const n = 8, h = p / n; for (let i = 0; i < n; i++) { g.fillStyle = i % 3 ? a : b; g.fillRect(0, i * h, p, h); for (let j = 0; j < 26; j++) { g.fillStyle = `rgba(80,45,15,${.03 + rnd() * .06})`; g.fillRect(rnd() * p, i * h + rnd() * h, 60 + rnd() * 200, 1.5); } g.fillStyle = 'rgba(60,35,15,.35)'; g.fillRect(0, i * h, p, 1.5); g.fillRect((i * 197) % p, i * h, 1.5, h); } };
  const std = (color, rough = .8, extra = {}) => new T.MeshStandardMaterial({ color, roughness: rough, ...extra });
  const map = (t, rough = .7) => new T.MeshStandardMaterial({ map: t, roughness: rough });
  // photographed surfaces from assets.js: colour picture, relief picture, size in feet
  const loader = new T.TextureLoader(), pic = (uri, feet, colour) => { const t = loader.load(uri); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(1 / feet, 1 / feet); t.anisotropy = 8; if (colour) t.colorSpace = T.SRGBColorSpace; return t; };
  const photo = (name, feet, { color = '#fff', rough = .7, relief = 1, tint = true, ...more } = {}) => new T.MeshStandardMaterial({ color, roughness: rough, map: tint ? pic(ASSETS.tex[name].c, feet, true) : null, normalMap: pic(ASSETS.tex[name].n, feet), normalScale: new T.Vector2(relief, relief), ...more });
  const M = {
    wall: photo('plaster', 5, { color: '#f3f0ea', rough: .93, relief: .22, tint: false }), out: photo('plaster', 5, { color: '#cfbd9d', rough: .85, relief: .16, tint: false }), trim: std('#e9e5dc', .9),
    clad: new T.MeshStandardMaterial({ roughness: .5, map: tex(512, 4, (g, p) => { g.fillStyle = '#77604c'; g.fillRect(0, 0, p, p); speck(g, p, ['rgba(255,235,210,.06)', 'rgba(30,15,5,.07)'], 5000, 3); g.fillStyle = '#5b4838'; g.fillRect(0, 0, p, 2); g.fillRect(0, p / 2, p, 2); g.fillRect(0, 0, 2, p); }) }), base: new T.MeshStandardMaterial({ roughness: .55, map: tex(512, 4, (g, p) => { g.fillStyle = '#6d675f'; g.fillRect(0, 0, p, p); speck(g, p, ['rgba(255,255,255,.07)', 'rgba(0,0,0,.09)'], 7000, 3); g.fillStyle = '#524d47'; g.fillRect(0, 0, 2, p); g.fillRect(p / 2, 0, 2, p); }) }), door: std('#4a4f54', .5, { metalness: .35 }), frost: std('#dfe8ea', .6), cut: std('#33383b', .9),
    slab: photo('plaster', 6, { color: '#eceae5', rough: .95, relief: .3, tint: false }), band: photo('plaster', 4, { color: '#a9a8a3', rough: .9, relief: .8, tint: false }), skirt: std('#cfcbc3', .5),
    tile: map(tex(1024, 8, (g, p) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const v = 205 + rnd() * 9; g.fillStyle = `rgb(${v},${v - 5},${v - 13})`; g.fillRect(i * p / 4, j * p / 2, p / 4, p / 2); } for (let i = 0; i < 260; i++) { const x = rnd() * p, y = rnd() * p, r = 20 + rnd() * 90, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, rnd() > .5 ? 'rgba(255,255,255,.05)' : 'rgba(120,105,85,.045)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); } speck(g, p, ['rgba(255,255,255,.07)', 'rgba(60,50,40,.05)'], 9000, 2); g.fillStyle = '#b0aaa0'; for (let i = 0; i < 4; i++) g.fillRect(i * p / 4, 0, 1.5, p); for (let j = 0; j < 2; j++) g.fillRect(0, j * p / 2, p, 1.5); }), .33),
    grip: map(tex(512, 4, tiles('#a3a4a0', '#868782', 4, 4)), .7), roof: map(tex(512, 4, tiles('#ddd2bd', '#bfb39d', 4, 4)), .8),
    paver: photo('plaster', 3, { rough: .92, relief: .9, tint: false, map: tex(512, 4, tiles('#aaa69c', '#827e75', 4, 2)) }),
    wood: photo('floor', 6, { rough: .5, relief: .5 }), oak: photo('oak', 4, { rough: .55, relief: .5, color: '#f2e6d6' }), fin: photo('oak', 4, { rough: .7, relief: .6, color: '#c79a6c' }),
    grass: photo('grass', 7, { color: '#a9cf6f', rough: 1 }), earth: photo('grass', 16, { color: '#e9d7b4', rough: 1 }), road: photo('road', 10, { color: '#c9c7c4', rough: .95 }),
    dark: std('#23272a', .45, { metalness: .3 }), steel: std('#a4a9ac', .3, { metalness: .85 }), white: std('#f6f5f2', .3), stone: std('#3b3d3f', .25), ceramic: std('#fdfdfc', .08),
    cloth: photo('linen', 1.6, { color: '#8e969b', rough: 1, tint: false }), linen: photo('linen', 2, { color: '#efece5', rough: 1, relief: .6, tint: false }), throw: photo('linen', 1.4, { color: '#a4553f', rough: 1, tint: false }), sheer: photo('linen', 1.5, { color: '#f3efe6', rough: 1, relief: .5, tint: false, side: T.DoubleSide }),
    red: std('#a33a2c', .9), rug: photo('linen', .9, { color: '#cbc4b6', rough: 1, relief: 1.6, tint: false }), leaf: std('#4b6f35', .9), leaf2: std('#5f8743', .9), pot: std('#a9a69e', .9), trunk: std('#6e5a45', 1),
    tyre: std('#1b1d1f', .9), screen: std('#08090a', .08), mirror: std('#dfe6ea', .03, { metalness: 1 }),
    n1: photo('plaster', 5, { color: '#dcc9a8', rough: .95, tint: false }), n2: photo('plaster', 5, { color: '#c9d1cf', rough: .95, tint: false }), n3: photo('plaster', 5, { color: '#d9b9a0', rough: .95, tint: false }),
    panel: new T.MeshStandardMaterial({ roughness: .12, metalness: .35, map: tex(256, 1.04, (g, p) => { g.fillStyle = '#14254a'; g.fillRect(0, 0, p, p); g.fillStyle = '#6f83ab'; g.fillRect(0, 0, p, 3); g.fillRect(0, 0, 3, p); g.fillRect(p / 2, 0, 3, p); g.fillRect(0, p / 2, p, 3); g.fillStyle = 'rgba(160,180,215,.35)'; for (let i = 1; i < 12; i++) g.fillRect(i * p / 12, 0, 1, p); }) }),
    glass: new T.MeshStandardMaterial({ color: '#9fb9c2', transparent: true, opacity: .2, roughness: .02, metalness: .25, envMapIntensity: 1.6, depthWrite: false }),
    sheet: std('#dcdfdc', .5, { metalness: .15 }), pane: std('#6d808a', .12, { metalness: .75 }),
    lamp: new T.MeshStandardMaterial({ color: '#fff', emissive: '#ffd9a0', emissiveIntensity: 0 })
  };

  M.oak.color.setRGB(1.75, 1.72, 1.66); M.fin.color.setRGB(1.35, 1.2, 1.05); M.wood.color.setRGB(1.75, 1.66, 1.5); M.earth.color.setRGB(1.1, 1.08, .98); M.grass.color.setRGB(.75, 1.05, .45); // the photos are darker than the finishes we want

  /* ---------- everything is a simple shape in plan coordinates, merged per floor and material ---------- */
  const unit = new T.BoxGeometry(1, 1, 1).toNonIndexed(), GRAIN = new Set(['oak', 'fin', 'panel']);
  const groups = {}; let cur;
  const layer = name => (cur = groups[name] ||= { bins: {}, g: new T.Group() });
  function emit(mat, geo, cx, cy, cz, w = 1, h = 1, d = 1) {
    const b = cur.bins[mat] ||= { p: [], n: [], u: [] }, P = geo.attributes.position, N = geo.attributes.normal;
    const long = !GRAIN.has(mat) || (w === 1 && h === 1 && d === 1) ? '' : w >= h && w >= d ? 'x' : h >= d ? 'y' : 'z';
    for (let i = 0; i < P.count; i++) {
      const X = cx + P.getX(i) * w, Y = cy + P.getY(i) * h, Z = cz + P.getZ(i) * d, nx = N.getX(i), ny = N.getY(i), nz = N.getZ(i), ax = Math.abs(nx), ay = Math.abs(ny), az = Math.abs(nz);
      b.p.push(X, Y, Z); b.n.push(nx, ny, nz);
      let u = X, v = Y, a = 'x'; if (ay >= ax && ay >= az) { v = Z; } else if (ax >= az) { u = Z; a = 'z'; }
      long === a ? b.u.push(v, u) : b.u.push(u, v); // wood grain follows the longest side
    }
  }
  const box = (mat, x, y, z, w, d, h) => emit(mat, unit, wx(x + w / 2), z + h / 2, wz(y + d / 2), w, h, d);
  function piece(mat, x, y, z, w, d, h, r) { // furniture part with a softened edge
    const m = Math.min(w, d, h); if (!r && m < .09) return box(mat, x, y, z, w, d, h);
    const q = new T.RoundedBoxGeometry(w, h, d, r ? 3 : 1, Math.min(r || .035, m * .48));
    emit(mat, q.index ? q.toNonIndexed() : q, wx(x + w / 2), z + h / 2, wz(y + d / 2));
  }
  const solid = (mat, geo, x, y, z) => emit(mat, geo.index ? geo.toNonIndexed() : geo, wx(x), z, wz(y));
  const cyl = (m, x, y, z, r, h, r2 = r) => solid(m, new T.CylinderGeometry(r2, r, h, 18), x, y, z + h / 2);
  const ball = (m, x, y, z, r) => solid(m, new T.IcosahedronGeometry(r, 1), x, y, z);
  const bake = () => Object.values(groups).forEach(l => Object.entries(l.bins).forEach(([m, b]) => {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(b.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(b.n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(b.u, 2));
    const mesh = new T.Mesh(g, M[m]); mesh.castShadow = m !== 'glass'; mesh.receiveShadow = m !== 'glass'; mesh.userData.noAO = m === 'glass'; l.g.add(mesh);
  }));

  /* ---------- walls ---------- */
  function buildWall(w, z, H, cut) {
    H = Math.min(H, w.top || 99);
    const s = PLAN.start(w), e = PLAN.end(w), ext = w.t > .5, m = ext ? 'out' : 'wall';
    const put = (mat, a0, a1, z0, z1, t = w.t, off = 0) => {
      z1 = Math.min(z1, H); if (a1 - a0 < .01 || z1 - z0 < .01) return;
      const r = PLAN.strip(w, a0, a1, t, off); box(mat, r.x, r.y, z + z0, r.w, r.d, z1 - z0);
      if (cut && z1 === H && mat === m) box('cut', r.x, r.y, z + H, r.w, r.d, .04);
    };
    const inward = PLAN.horiz(w) ? (w.y1 < D / 2 ? 1 : -1) * (w.flip ? -1 : 1) : (w.x1 < W / 2 ? 1 : -1);
    const fill = (a0, a1, z0, z1) => { put(m, a0, a1, z0, z1); if (ext) put('wall', Math.max(a0, s + .1), Math.min(a1, e - .1), z0, z1, .03, inward * w.t / 2); if (w.skin) put('out', a0, a1, z0, z1, .03, -w.t / 2); }; // room side painted, outdoor side weatherproof
    let a = s;
    [...w.ops].sort((p, q) => p.c - q.c).forEach(o => {
      const o0 = o.c - o.w / 2, o1 = o.c + o.w / 2;
      fill(a, o0, 0, H); fill(o0, o1, 0, o.s); fill(o0, o1, o.h, H); a = o1;
      const f = .16;
      if (o.k === 'door') {
        put('white', o0, o0 + .12, 0, o.h, w.t + .06); put('white', o1 - .12, o1, 0, o.h, w.t + .06); put('white', o0, o1, o.h - .12, o.h, w.t + .06);
        if (o.pocket) { put('oak', o0 - .1, o0 + .35, .05, o.h - .12, .13); put('steel', o0 + .2, o0 + .26, 3, 3.7, .2); return; }
        const hx = o.hinge ? o1 - .14 : o0 + .02, L = o.w - .3, h = Math.min(o.h - .15, H); // leaf stands open at 90 degrees
        const at = o.swing > 0 ? w.t / 2 : -w.t / 2 - L;
        const dm = o.steel ? 'dark' : 'oak'; PLAN.horiz(w) ? box(dm, hx, w.y1 + at, z, .13, L, h) : box(dm, w.x1 + at, hx, z, L, .13, h);
        if (o.lock) { const e = w.x1 + at + (o.swing > 0 ? L : 0) - (o.swing > 0 ? .5 : 0); box('steel', e, hx - .05, z + 2.9, .22, .23, .75); box('steel', e - .25, hx - .14, z + 3.35, .5, .41, .09); if (!cut) box('steel', e - .3, hx - .07, z + 4.9, .75, .27, .14); } // handle, lock and night bolt
        return;
      }
      if (o.k === 'steel') { // solid folding steel doors, shown locked, with a barred light strip above
        const T1 = 7.5, p = o.w / 4; put('dark', o0, o1, T1, T1 + .15, .3); put('dark', o0, o1, o.h - .15, o.h, .3); [o0, o1 - .15].forEach(q => put('dark', q, q + .15, -(o.drop || 0), o.h, .3));
        for (let i = 0; i < 4; i++) { const a0 = o0 + i * p + .03, a1 = o0 + (i + 1) * p - .03; put('door', a0, a1, .05 - (o.drop || 0), T1, .14); [[.3, 3.3], [3.7, 7.1]].forEach(q => put('door', a0 + .3, a1 - .3, q[0], q[1], .2)); }
        put('steel', o.c - .3, o.c - .2, 3.1, 4.3, .4); put('steel', o.c + .2, o.c + .3, 3.1, 4.3, .4);
        put('glass', o0, o1, T1 + .15, o.h - .15, .07); for (let q = o0 + .4; q < o1; q += .4) put('dark', q, q + .06, T1, o.h, .08, -w.t / 2 + .05); return;
      }
      const n = o.k === 'fold' ? 6 : o.k === 'slide' ? 3 : o.w > 3.5 ? 2 : 1;
      const open = o.k === 'fold' ? [1, 2, 3, 4] : o.k === 'slide' ? [1] : [];
      put('dark', o0, o1, o.h - f, o.h, .3); put('dark', o0, o1, o.s, o.s + (o.s ? f : .05), .3);
      for (let i = 0; i <= n; i++) { const c = o0 + (o.w - f) * i / n; if (!(open.includes(i) && open.includes(i - 1))) put('dark', c, c + f, o.s, o.h, .28); }
      for (let i = 0; i < n; i++) {
        const p = o.w / n, g0 = o0 + p * i, c = open.includes(i);
        if (o.k === 'vent') put('frost', o0, o1, o.s, o.h, .08);
        else if (!c) put('glass', g0, g0 + p, o.s, o.h, .07);
        else if (o.k === 'slide') put('glass', o0, o0 + p, o.s, o.h, .07, .16);
        else if (!cut) { // folded leaves stacked beside the opening
          const u = i < 3 ? o0 + p + .1 + (i - 1) * .22 : o1 - p - .3 - (4 - i) * .22, r = PLAN.strip(w, u, u + .1); box('dark', r.x, r.y - 1.9, z, .1, 1.9, .15); box('dark', r.x, r.y - 1.9, z + o.h - .25, .1, 1.9, .15); box('glass', r.x, r.y - 1.9, z, .06, 1.9, o.h);
        }
      }
      if (o.bars) { const off = (w.skin || (PLAN.horiz(w) ? w.y1 < D / 2 : w.x1 < W / 2) ? -1 : 1) * (w.t / 2 - .06); for (let q = o0 + .36; q < o1 - .1; q += .36) put('dark', q, q + .06, o.s, o.h, .07, off); for (let q = o.bars > 1 ? (o.s + o.h) / 2 : o.s + .9; q < o.h - .3; q += o.bars > 1 ? 99 : 1.35) put('dark', o0, o1, q, q + .1, .05, off); }
      if (o.s) put('band', o0 - .1, o1 + .1, o.s - .12, o.s, w.t + .3);
      const face = PLAN.horiz(w) ? (w.y1 > D / 2 ? 1 : -1) : (w.x1 > W / 2 ? 1 : -1);
      if (ext && !cut && o.w > 2 && !o.flush && o.k !== 'slide' && H > 8 && (o.shade || !(PLAN.horiz(w) && face < 0))) { // rain and sun shade, sloped so dust washes off
        const L = o.w + .8, hz = PLAN.horiz(w), g = hz ? new T.BoxGeometry(L, .2, 1.6).rotateX(-face * .16) : new T.BoxGeometry(1.6, .2, L).rotateZ(-face * .16), off = face * (w.t / 2 + .72);
        solid('band', g, hz ? o.c : w.x1 + off, hz ? w.y1 + off : o.c, z + o.h + .38);
      }
    });
    fill(a, e, 0, H);
    if (!cut || H < 5) { let k = s; const face = !ext ? 0 : (PLAN.horiz(w) ? w.y1 < D / 2 : w.x1 < W / 2) ? 1 : -1, sk = (p, q) => put('skirt', p, q, 0, .32, ext ? .06 : w.t + .07, face * (w.t / 2 + .02)); [...w.ops].sort((p, q) => p.c - q.c).forEach(o => { if (o.s) return; sk(k, o.c - o.w / 2); k = o.c + o.w / 2; }); sk(k, e); }
  }

  const TOP = floors.length - 1; // the terrace
  const placed = []; // photographed models, put in place once they are decoded
  /* ---------- furniture: drawn facing +ly inside its own box, then turned ---------- */
  function item([k, x, y, w, d, dir], z) {
    const side = dir === 'E' || dir === 'W', LW = side ? d : w, LD = side ? w : d;
    const b = (m, lx, ly, lz, lw, ld, lh, r) => dir === 'N' ? piece(m, x + lx, y + ly, z + lz, lw, ld, lh, r) : dir === 'S' ? piece(m, x + lx, y + d - ly - ld, z + lz, lw, ld, lh, r)
      : dir === 'E' ? piece(m, x + ly, y + lx, z + lz, ld, lw, lh, r) : piece(m, x + w - ly - ld, y + lx, z + lz, ld, lw, lh, r);
    const model = (name, size, up = 0) => placed.push({ name, x: x + w / 2, y: y + d / 2, z: z + up, turn: { S: 0, E: 1, N: 2, W: 3 }[dir], size, g: cur.g });
    const legs = (m, h, i = .12, t = .12) => [[i, i], [LW - i - t, i], [i, LD - i - t], [LW - i - t, LD - i - t]].forEach(p => b(m, p[0], p[1], 0, t, t, h));
    const doors = (m, n, y0, z0, z1) => { for (let i = 0; i < n; i++) b(m, i * LW / n + .02, y0, z0, LW / n - .04, .06, z1 - z0); };
    const F = {
bed() { b('oak', 0, .1, .3, LW, LD - .1, .5); b('oak', 0, 0, 0, LW, .18, 3.3); b('linen', .06, .2, .8, LW - .12, LD - .3, .8, .16); const n = LW > 4 ? 2 : 1, p = LW / n; for (let i = 0; i < n; i++) { b('linen', i * p + .28, .25, 1.55, p - .56, 1.35, .5, .23); b('white', i * p + .4, .75, 1.7, p - .8, 1.2, .45, .21); } b('linen', -.04, LD * .36, .75, LW + .08, LD * .62, 1.02, .2); b('cloth', -.06, LD * .66, .8, LW + .12, LD * .24, 1.02, .2); },
            side() { b('oak', 0, 0, .4, LW, LD, 1.3); b('lamp', LW / 2 - .2, LD / 2 - .2, 1.7, .4, .4, .6); },
      wardrobe() { const n = Math.max(2, Math.round(LW / 1.6)), keep = cur; b('white', 0, 0, 0, LW, LD, 7); doors('linen', n, LD, .25, 6.95); for (let i = 1; i < n; i += 2) b('dark', i * LW / n - .04, LD + .05, 3, .08, .06, 1.6);
        layer('full' + Math.round(z / FF)); const up = z === floors[TOP].z ? 1.4 : 2.95; b('white', 0, 0, 7, LW, LD, up); doors('linen', n, LD, 7.05, 6.95 + up); cur = keep; }, // the loft doors show when the ceiling is on
      seat() { b('white', 0, 0, 0, LW, LD, 1.35); doors('oak', 4, LD, .1, 1.3); b('cloth', 0, 0, 1.35, LW, LD + .05, .32, .12); [[.3, 'throw'], [1.7, 'linen'], [LW - 1.6, 'throw']].forEach(p => b(p[1], p[0], .05, 1.6, 1.3, .4, 1.1, .18)); },
      bunk() { [[0, .4], [0, 4.6]].forEach(([q, h]) => { b('oak', 0, 0, h, LW, LD, .5); b('linen', .1, .12, h + .5, LW - .2, LD - .24, .5, .14); b('white', .5, .3, h + .9, LW - 1, 1.2, .4, .18); b('cloth', .05, LD * .4, h + .52, LW - .1, LD * .56, .56, .14); }); [[0, 0], [LW - .2, 0], [0, LD - .2], [LW - .2, LD - .2]].forEach(p => b('oak', p[0], p[1], 0, .2, .2, 6.6)); [0, LW - .12].forEach(q => b('oak', q, 0, 6.1, .12, LD - (q ? 0 : 0), .3)); b('oak', 0, 0, 6.1, LW, .12, .3); b('oak', .5, LD, 0, .14, .14, 5.6); b('oak', 1.9, LD, 0, .14, .14, 5.6); for (let i = 1; i < 6; i++) b('oak', .5, LD, i * .9, 1.5, .12, .12); },
      handshower() { b('steel', LW / 2, 0, 3, .06, .08, 3.2); b('steel', LW / 2 - .1, .05, 5.9, .28, .3, .1); b('steel', LW / 2 - .15, 0, 2.8, .4, .2, .15); },
sofa() { b('cloth', 0, 0, .4, LW, LD, .7, .1); b('cloth', 0, 0, .5, LW, .6, 2.1, .18); b('cloth', 0, 0, .5, .55, LD, 1.55, .16); b('cloth', LW - .55, 0, .5, .55, LD, 1.55, .16); const n = Math.max(2, Math.round((LW - 1.1) / 2.2)), p = (LW - 1.1) / n; for (let i = 0; i < n; i++) { b('cloth', .55 + i * p, .5, 1.02, p - .03, LD - .48, .55, .15); b('cloth', .57 + i * p, .5, 1.5, p - .07, .6, 1.35, .22); } b('throw', .7, .95, 1.55, 1.3, .4, 1.15, .18); b('linen', LW - 2, .95, 1.55, 1.3, .4, 1.15, .18); legs('dark', .42, .2, .12); },
      arm() { model('chair', Math.max(LW, 2.6)); },
      low() { model('coffee', Math.max(LW, LD)); },
            table() { b('oak', 0, 0, 2.35, LW, LD, .13); legs('dark', 2.35, .2, .16); if (LW > 5.6) { model('lamp', 1.25, 7.15); b('white', LW / 2 - .5, LD / 2 - .5, 2.48, 1, 1, .12, .05); cyl('ceramic', x + w / 2, y + d / 2, z + 2.55, .3, .3, .42); } },
      desk() { b('oak', 0, 0, 2.35, LW, LD, .12); b('white', 0, 0, 0, 1.3, LD, 2.35); b('dark', LW - .2, 0, 0, .12, LD, 2.35); b('screen', LW / 2 - .5, .3, 2.6, 1.7, .08, 1); },
      chair() { b('oak', .05, 0, 1.45, LW - .1, LD - .05, .1); b('oak', .05, 0, 2, LW - .1, .1, .75); legs('dark', 1.45, .08, .1); [.08, LW - .18].forEach(q => b('dark', q, 0, 1.5, .1, .1, 1.2)); },
      stool() { b('oak', 0, 0, 2.2, LW, LD, .12); legs('dark', 2.2, .1, .08); },
      round() { cyl('oak', x + w / 2, y + d / 2, z + 2.3, w / 2, .12); cyl('dark', x + w / 2, y + d / 2, z, .1, 2.3); cyl('dark', x + w / 2, y + d / 2, z, .8, .06); },
      rug() { b('rug', 0, 0, .03, LW, LD, .05); },
      tv() { b('oak', .3, 0, .7, LW - .6, LD, 1.1); b('screen', .9, .1, 2.9, LW - 1.8, .15, 2.7); },
      shelf() { b('white', 0, 0, 0, LW, .06, 6.6); for (let i = 0; i < 6; i++) b('oak', 0, 0, i * 1.3, LW, LD, .08); b('oak', 0, 0, 0, .08, LD, 6.6); b('oak', LW - .08, 0, 0, .08, LD, 6.6); for (let i = 0; i < 14; i++) { const q = .3 + rnd() * (LW - 1.3); b(['cloth', 'red', 'linen', 'stone'][i % 4], q, .15, .08 + 1.3 * (i % 5), .5 + rnd() * .4, LD * .6, .6 + rnd() * .35); } },
      shoe() { b('white', 0, 0, .3, LW, LD, 2.6); doors('oak', 2, LD, .35, 2.85); },
      counter() { b('white', 0, 0, 0, LW, LD, 2.8); b('stone', 0, 0, 2.8, LW, LD, .1); },
      kcounter() { base(); b('steel', LW / 2 - 1.2, .3, 2.95, 2.4, 1.2, .03); b('steel', LW / 2, .15, 2.9, .08, .08, .9); b('steel', LW / 2, .15, 3.75, .08, .6, .06); },
      hob() { base(); b('screen', LW - 2.7, .25, 2.96, 2.3, 1.4, .04);[[-2.2, .6], [-1.1, .6], [-1.65, 1.2]].forEach(p => b('steel', LW + p[0] - .15, p[1] - .15, 3, .4, .3, .1)); b('linen', 0, 0, 2.95, LW, .04, 2.05); b('steel', LW - 2.7, 0, 5.4, 2.3, 1.5, .35); b('steel', LW - 1.9, 0, 5.7, .8, .8, 4.2); b('white', 0, 0, 5, LW - 2.8, 1.1, 2.6); },
      fridge() { b('steel', 0, 0, .1, LW, LD - .1, 6.2); b('steel', .02, LD - .08, .15, LW - .04, .08, 3.6); b('steel', .02, LD - .08, 3.82, LW - .04, .08, 2.45); b('dark', .15, LD, 2.2, .07, .08, 1.3); b('dark', .15, LD, 4, .07, .08, 1.2); },
      island() { b('white', .1, .1, 0, LW - .2, LD - .7, 2.85); b('stone', 0, 0, 2.85, LW, LD, .12);cyl('ceramic', x + w * .5, y + d * .3, z + 2.97, .3, .25, .5); },
      washer() { b('white', 0, 0, 0, LW, LD, 2.8); b('dark', LW / 2 - .6, LD, .8, 1.2, .04, 1.2); },
      ucounter() { base(); b('steel', .5, .3, 2.95, 1.6, 1.1, .03); },
      wc() { b('white', 0, 0, 0, LW, .5, 3.6); b('ceramic', .08, .45, .7, LW - .16, LD - .45, .68, .3); b('ceramic', .06, .45, 1.36, LW - .12, LD - .45, .1, .045); b('steel', LW / 2 - .3, .5, 2.9, .6, .04, .35); },
      basin() { b('oak', 0, 0, 1.6, LW, LD, .9); b('ceramic', -.03, 0, 2.5, LW + .06, LD + .03, .32, .06); b('steel', LW / 2 - .04, .15, 2.8, .08, .4, .6); b('mirror', 0, .02, 3.8, LW, .05, 2.6); b('lamp', .1, .02, 6.5, LW - .2, .1, .1); },
      cupwall() { b('white', 0, 0, 0, LW, LD, 5.6); doors('oak', Math.round(LW / 2), LD, .25, 5.5); },
      mat() { const n = Math.round(LW / 2), k = Math.round(LD / 2), c = ['leaf2', 'n1', 'red', 'n2']; for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) b(c[(i + 2 * j + (j >> 1)) % 4], i * LW / n + .02, j * LD / k + .02, .02, LW / n - .04, LD / k - .04, .08); },
      ktable() { cyl('white', x + w / 2, y + d / 2, z + 1.5, w / 2, .1); cyl('leaf2', x + w / 2, y + d / 2, z, .25, 1.5); cyl('leaf2', x + w / 2, y + d / 2, z, .8, .06); },
      kchair() { b('red', 0, 0, .85, LW, LD, .09, .03); b('red', 0, 0, .94, LW, .09, .95, .03); legs('oak', .85, .05, .09); },
      slide() { [[.1, .2], [LW - .25, .2], [.1, 1.5], [LW - .25, 1.5]].forEach(p => b('oak', p[0], p[1], 0, .15, .15, 3.6)); b('oak', .1, .2, 2.2, LW - .2, 1.45, .12); [.5, 1, 1.5].forEach(q => b('oak', .25, .1, q, LW - .5, .3, .1)); for (let i = 0; i < 12; i++) b('leaf2', .3, 1.6 + i * .36, 2.2 - i * .18, LW - .6, .38, .12); },
      kwc() { b('white', 0, 0, 0, LW, .4, 2.8); b('ceramic', .06, .35, .35, LW - .12, LD - .35, .6, .25); b('ceramic', .04, .35, .93, LW - .08, LD - .35, .08, .04); b('steel', LW / 2 - .25, .4, 2.1, .5, .04, .3); },
      kbasin() { b('oak', 0, 0, .9, LW, LD, .75); b('ceramic', -.03, 0, 1.65, LW + .06, LD + .03, .3, .06); b('steel', LW / 2 - .04, .15, 1.9, .08, .35, .5); b('mirror', 0, .02, 2.8, LW, .05, 1.8); },
      shower() { b('glass', 0, LD, 0, LW * .55, .06, 6.8); b('steel', LW / 2, 0, 6.6, .08, 1.3, .08); b('steel', LW / 2 - .3, 1, 6.5, .7, .7, .06); b('dark', .4, .05, .03, LW - .8, .25, .03); },
plant() { model('plant', w * 1.45); },
      solar() { // raised roof: 2 rows, walkway, 2 rows. ly runs from the low front edge to the high back edge
        const T8 = .14, a = Math.atan(T8), F0 = 10, up = ly => F0 + ly * T8, row = 3.67, walk = 2, W3 = LW / 4;
        const slope = (m, lx, l0, l1, t, h, dz) => solid(m, new T.BoxGeometry(t, h, (l1 - l0) / Math.cos(a)).rotateX(a), x + lx, y + (l0 + l1) / 2, z + up((l0 + l1) / 2) + dz);
        const post = (lx, ly, z0 = 0) => { b('dark', lx - .16, ly - .16, z0, .32, .32, up(ly) - .3 - z0); b('dark', lx - .4, ly - .4, z0, .8, .8, .08); };
        [[.25, .85, 3.5], [LW / 2, .85, 3.5], [LW - .25, .85, 8.9], [.25, LD - .3, 3.5], [LW / 2, LD - .3, 0], [LW - .25, LD - .3, 8.9]].forEach(p => post(...p)); // only one post stands in the event space
        [.85, 8.34, LD - .3].forEach(q => b('dark', 0, q - .15, up(q) - .55, LW, .3, .32)); [.25, W3, W3 * 2, W3 * 3, LW - .25].forEach(q => slope('steel', q, 0, LD, .2, .28, -.1));
        [0, 1, 2, 3].forEach(j => { const ly = (j + .5) * row + (j > 1 ? walk : 0); for (let i = 0; i < 4; i++) { solid('steel', new T.BoxGeometry(W3 - .06, .13, row - .05).rotateX(a), x + (i + .5) * W3, y + ly, z + up(ly) + .12); solid('panel', new T.BoxGeometry(W3 - .18, .02, row - .17).rotateX(a), x + (i + .5) * W3, y + ly, z + up(ly) + .2); } });
        slope('sheet', 16.4, 2 * row - .15, 2 * row + walk + .15, 27.2, .06, -.3); // sheet below the walkway keeps the rain out
        const w0 = 2 * row, zw = up(w0 + 1) - .06; // walkway grating with a hatch for the ladder
        [[0, 1], [2.8, LW]].forEach(([p, q]) => { for (let k = 0; k < 9; k++) b('steel', p, w0 + .08 + k * .22, zw, q - p, .06, .12); for (let k = p; k < q; k += .8) b('steel', k, w0 + .06, zw - .02, .06, 1.88, .1); });
        [0, LW - .1].forEach(q => { [w0 + .05, w0 + walk - .15].forEach(r => b('dark', q, r, zw, .1, .1, 3.3)); b('dark', q, w0, zw + 3.25, .1, walk, .1); b('dark', q, w0, zw + 1.7, .1, walk, .07); });
        for (let k = 0; k <= 4; k++) b('dark', .05 + k * (LW - .2) / 4, w0 + walk - .1, zw, .08, .08, .9); b('steel', 0, w0 + walk - .08, zw + .86, LW, .04, .04); // safety line
        [w0 + .25, w0 + 1.6].forEach(r => b('dark', 1.7, r, 0, .12, .12, zw + 3)); for (let k = 1; k < 11; k++) b('steel', 1.72, w0 + .25, k, .08, 1.4, .08); // ladder
        [w0 - .1, LD - .1].forEach(ly => { b('steel', 0, ly, up(ly) + .34, LW, .09, .09); for (let k = .9; k < LW; k += 1.9) b('dark', k, ly - .08, up(ly) + .3, .1, .16, .1); }); b('steel', LW - .1, w0, zw + .2, .09, LD - w0, .09); // rinse pipe and nozzles
        b('steel', 0, -.42, up(0) - .2, LW, .42, .08); b('steel', 0, -.46, up(0) - .2, LW, .05, .36); b('steel', .1, -.3, -TOP * FF - .7, .24, .24, up(0) - .2 + TOP * FF + .7); // gutter and downpipe
      },
      tank() { b('band', 0, 0, 0, LW, LD, 1.2); cyl('dark', x + w / 2, y + d / 2, z + 1.2, 1.8, 4); cyl('dark', x + w / 2, y + d / 2, z + 5.2, 1.8, .4, .7); [2, 3, 4].forEach(q => cyl('dark', x + w / 2, y + d / 2, z + q, 1.86, .12)); b('steel', LW / 2 + 1.3, 0, 0, .12, .12, 3); },
      car() { model('car', 13.8); },
            bike() { [.95, LD - .95].forEach(q => solid('tyre', new T.CylinderGeometry(.85, .85, .3, 20).rotateZ(Math.PI / 2), x + w / 2, y + q, z + .85)); b('red', LW / 2 - .35, 1.4, 1, .7, 2.6, 1); b('dark', LW / 2 - .4, .6, 2, .8, 2.4, .35); b('dark', .1, LD - 1.7, 3, LW - .2, .12, .12); b('dark', LW / 2 - .1, LD - 1.7, 1, .2, .2, 2.1); }
    };
    const base = () => { b('white', 0, 0, .3, LW, LD - .15, 2.55); doors('oak', Math.max(2, Math.round(LW / 1.7)), LD - .14, .35, 2.8); b('stone', 0, 0, 2.85, LW, LD, .1); };
    F[k]();
  }

  const railing = (x, y, z, w, d) => { const along = w > d, L = along ? w : d; box('dark', x, y, z + 3.4, along ? L : .16, along ? .16 : L, .12); box('dark', x, y, z + .25, along ? L : .1, along ? .1 : L, .08); for (let a = 0; a < L; a += .36) box('dark', x + (along ? a : .04), y + (along ? .04 : a), z + .25, .06, .06, 3.2); };

  function curtain(w, o, e, z) { // gathered cloth beside a window
    const h = PLAN.horiz(w), inward = (h ? w.y1 < D / 2 : w.x1 < W / 2) ? 1 : -1, W1 = Math.min(1.1, o.w * .2), top = o.h + .45, bot = Math.max(.1, o.s - .5), g = new T.PlaneGeometry(W1, top - bot, 40, 1), P = g.attributes.position;
    for (let i = 0; i < P.count; i++) P.setZ(i, .07 * Math.sin(P.getX(i) / W1 * Math.PI * 13)); if (h) { if (inward > 0) g.rotateY(Math.PI); } else g.rotateY(inward * Math.PI / 2); g.computeVertexNormals();
    const c = o.c + e * (o.w / 2 + .05), off = inward * (w.t / 2 + .2); solid('sheer', g, h ? c : w.x1 + off, h ? w.y1 + off : c, z + (top + bot) / 2);
    if (e > 0) { const r = PLAN.strip(w, o.c - o.w / 2 - .8, o.c + o.w / 2 + .8, .07, off); box('dark', r.x, r.y, z + top, r.w, r.d, .07); }
  }

  /* ---------- the house ---------- */
  const CUT = 4.6;
  floors.forEach((f, i) => {
    const z = f.z, H = f.wallH || FF - .5;
    layer('base' + i);
    if (!i) {
      const lx = LANE.x1, ry = LANE.ramp; box('band', 0, ry, -1.5, W, D - ry, 1.46); box('band', lx - .5, FY, -1.5, W - lx + .5, ry - FY, 1.46); box('band', 0, FY, -1.5, E, ry - FY, 1.5); // floor plinth
      box('paver', E, ry, -.04, lx - E, LANE.y1 - ry, .05); // the lane, then its ramp down to the road
      const run = ry - PLOT.y0, sl = Math.atan(-GL / run); solid('paver', new T.BoxGeometry(lx - 1.3, .3, run / Math.cos(sl)).rotateX(sl), (E + lx - .55) / 2, (ry + PLOT.y0) / 2, GL / 2 - .14);
      box('dark', lx - .05, ry, 0, .35, LANE.y1 - ry, .02); // flush drain channel
      COLS.forEach(p => box('wall', p[0] - .5, p[1] - .5, 0, 1, 1, CUT));
      box('band', lx + .3, PLOT.y0, -1.5, W - lx - .3, FY - PLOT.y0, 1.12); box('band', 13.4, D, -1.5, 4, 1.4, 1.12); // steps
    }
    else { [[0, FY, W, S.y0 - FY], [0, S.y0, S.x0, S.y1 - S.y0], [S.x1, S.y0, W - S.x1, S.y1 - S.y0], [0, S.y1, W, SH.y - S.y1], [0, SH.y, SH.x, SH.d], [SH.x + SH.w, SH.y, W - SH.x - SH.w, SH.d], [0, SH.y + SH.d, W, D - SH.y - SH.d]].forEach(r => box('slab', r[0], r[1], z - .5, r[2], r[3], .5)); }
    f.rooms.forEach(r => { if (!i && r.open || r.f === 'shaft') return; (r.parts || [[r.x, r.y, r.w, r.d]]).forEach(p => box(r.f, p[0], p[1], z - .04, p[2], p[3], .05)); });
    if (i === TOP) { box('roof', 0, FY, z - .04, 20.6, D - FY, .045); box('roof', 20.6, 1.9, z - .04, 9.4, D - 1.9, .045); } else { const x = i ? .7 : LANE.x1; box('tile', x, FY + .1, z - .04, 20.8 - x, 15.9, .045); box('tile', x, 1.1, z - .04, 29.3 - x, 15, .045); box('tile', .7, 16.1, z - .04, 28.6, 21.2, .045); }
    if (i) box('stone', S.x0, S.y0 - .1, z - .5, S.x1 - S.x0, .1, .52);
    f.items.forEach(it => { const own = it[0] === 'solar' ? 'top' : it[0] === 'car' ? (it[2] > 0 ? 'car1' : 'car0') : it[0] === 'bike' ? 'car0' : !i && /round|chair/.test(it[0]) ? 'party' : 0; if (own) layer(own); item(it, z); if (own) layer('base' + i); });
    if (f.school) { layer('school'); f.school.forEach(it => item(it, z)); layer('base' + i); }
    if (i === TOP) { [[0, FY, 20.5, .5], [0, FY + .5, .5, 16.325 - FY - .5], [W - .5, 1.94, .5, 14.385]].forEach(r => { box('out', r[0], r[1], z - .04, r[2], r[3], 3.4); box('band', r[0] - .06, r[1] - .06, z + 3.36, r[2] + .12, r[3] + .12, .14); }); }
    else { // stair flight up from this floor
      const r = FF / 18, t = (S.yL - S.y0) / 8;
      for (let n = 1; n <= 8; n++) { const h = n * r; box('band', S.x0, S.y0 + (n - 1) * t, z + Math.max(0, h - 1.1), 4, t, Math.min(h, 1.1) - .08); box('stone', S.x0, S.y0 + (n - 1) * t - .06, z + h - .08, 4, t + .06, .08);
        if (!i) layer('up0'); const q = FF / 2 + n * r; box('band', 25.25, S.yL - n * t, z + q - 1.1, 4, t, 1.02); box('stone', 25.25, S.yL - n * t, z + q - .08, 4, t + .06, .08); if (!i) layer('base0'); }
      if (!i) { layer('up0'); for (let q = 0; q < 4; q++) box('oak', 21.1 + q * 2.03, 1.375, .1, 1.99, .06, 4.4); }
      box('band', S.x0, S.yL, z + FF / 2 - .6, 8.35, S.y1 - S.yL, .52); box('stone', S.x0, S.yL, z + FF / 2 - .08, 8.35, S.y1 - S.yL, .08);
      for (let n = 1; n <= 8; n++) [[24.75, n * r], [25.3, FF - (n - 1) * r]].forEach(([x, h], k) => { if (!i) layer(k ? 'up0' : 'base0'); box('dark', x, S.y0 + (n - .5) * t, z + h - .1, .07, .07, 3.1); });
      const rail = (x, h0, up) => solid('dark', new T.BoxGeometry(.13, .13, Math.hypot(8 * t, 8 * r)).rotateX(up * Math.atan2(r, t)), x + .035, (S.y0 + S.yL) / 2, z + h0 + 4.5 * r + 2.98);
      rail(25.3, FF / 2, -1); if (!i) layer('base0'); rail(24.75, 0, 1);
    }
    layer('full' + i); f.walls.forEach(w => buildWall(w, z, H));
    if (!i) { COLS.forEach(p => box('wall', p[0] - .5, p[1] - .5, CUT, 1, 1, H - CUT)); [[FY + .9, .7], [1.7, 15.2]].forEach(([a, b]) => box('linen', LANE.x1 - .17, Math.min(a, b), H - .45, .34, Math.abs(b - a), .42)); } // roll-down blinds between lane and hall
    if (i < TOP) { // ceiling fans, downlights and curtains
      [[[15.8, -7], [16.5, 7], [25, 11], [17, 20], [9, 31.5], [21.5, 31.5]], [[7.5, -9], [21.5, 6.5], [22, 19], [6.7, 31.6], [23, 31]]][i].forEach(([fx, fy], n) => { const t = z + FF - .5; cyl('white', fx, fy, t - .15, .25, .15); cyl('white', fx, fy, t - 1.1, .05, 1); cyl('white', fx, fy, t - 1.4, .38, .32, .3); for (let q = 0; q < 3; q++) { const an = q * 2.094 + n * .5, g = new T.BoxGeometry(1.75, .035, .42).rotateX(.16).translate(1.2, 0, 0).rotateY(an); solid('white', g, fx, fy, t - 1.24); } });
      [[5, -10], [15, -10], [25, -10], [9, -3], [17, -3], [5, 3.2], [15, 3.2], [25, 3.2], [5, 9.4], [15, 9.4], [25, 9.4], [19, 15], [19, 20], [19, 24.5], [25, 12.7], [5, 28], [10, 35], [15, 31], [25, 29], [25, 35]].forEach(p => { cyl('lamp', p[0], p[1], z + FF - .53, .2, .03); });
      // storage lofts above the bathrooms, opened from the landing
      (i === 1 ? [[.75, 16.7, 8.6, 4.25, 9.74]] : []).forEach(q => { box('white', q[0], q[1], z + 7.65, q[2], q[3], .12); cyl('lamp', q[0] + q[2] * .6, q[1] + 2.1, z + 7.62, .2, .03); for (let k = 0; k < 2; k++) box('linen', q[4], q[1] + k * q[3] / 2 + .02, z + 7.8, .06, q[3] / 2 - .04, 2); });
      if (i) f.walls.filter(w => w.t > .5).forEach(w => w.ops.filter(o => o.k === 'win' && o.w > 2.2 && !(o.c > 20.5 && w.y1 < 0 && PLAN.horiz(w))).forEach(o => [-1, 1].forEach(e => curtain(w, o, e, z))));
    }
    if (i === TOP) f.walls.filter(w => w.y1 > 30 && PLAN.horiz(w)).forEach(w => w.ops.forEach(o => [-1, 1].forEach(e => curtain(w, o, e, z))));
    { box('steel', 5.64, 19.6, z + 6.6, .07, .8, .8); box('steel', 6.5, 21.32, z + 6.6, .8, .07, .8); } // exhaust fans into the duct
    layer('cut' + i); f.walls.forEach(w => buildWall(w, z, CUT, true)); if (i) cyl('white', 6.5, 19.8, z, .19, CUT);
    if (i) { layer('base' + i); [[-.02, FY - .02, W + .04, .02], [-.02, D, W + .04, .02], [-.02, FY, .02, D - FY], [W, FY, .02, D - FY]].forEach(q => box('out', q[0], q[1], z - .5, q[2], q[3], .5)); } // painted slab edge
    if (i === 1) { // flat washable tile panel around the left front windows
      layer('full' + i); const o = f.walls[2].ops[0], p0 = .8, p1 = 12, l = o.c - o.w / 2, r = o.c + o.w / 2, z0 = z - .5, z1 = z + FF - .5; [[p0, l, z0, z1], [r, p1, z0, z1], [l, r, z0, z + o.s], [l, r, z + o.h, z1]].forEach(q => box('clad', q[0], FY - .12, q[2], q[1] - q[0], .1, q[3] - q[2]));
    }
  });
  layer('base0'); // washable base course and door mats
  [[-.07, FY, .07, D - FY], [W, FY, .07, D - FY], [0, D, 13.6, .07], [17.2, D, W - 17.2, .07], [0, FY - .07, 1, .07], [10.5, FY - .07, 1.15, .07], [15.75, FY - .07, 9.5, .07], [28.95, FY - .07, 1.05, .07]].forEach(q => box('base', q[0], q[1], -1.5, q[2], q[3], 4)); box('dark', 25.4, -13.6, .01, 3, 2.6, .04); box('dark', 12.2, -13.6, .01, 3.2, 2.6, .04);
  layer('up0'); cyl('lamp', 27.3, -7.97, 8.2, .2, .03);
  layer('top'); { // one roof over the whole terrace: solar panels slope to the front, insulated sheets slope to the back
    const z = floors[TOP].z, fall = .06, ya = .9, yb = 38.9, top = y => 11.85 - (y - ya) * fall, sl = Math.atan(fall), len = (yb - ya) / Math.cos(sl), my = (ya + yb) / 2;
    box('out', 20.1, -14.7, z + 8.5, 9.95, 16.85, .4); box('out', 0, 16.3, z + 8.53, W, D - 16.3, .35); box('slab', E, 16.7, z + 8.48, W - 2 * E, D - E - 16.7, .05);
    solid('sheet', new T.BoxGeometry(30.2, .2, len).rotateX(-sl), 15, my, z + top(my)); for (let x = .4; x < 30; x += 1.4) solid('sheet', new T.BoxGeometry(.18, .12, len).rotateX(-sl), x, my, z + top(my) + .14);
    [.25, 7.7, 15, 22.3, 29.75].forEach(x => solid('steel', new T.BoxGeometry(.2, .28, len).rotateX(-sl), x, my, z + top(my) - .24)); [19.5, 37.75].forEach(y => box('dark', 0, y - .15, z + top(y) - .7, 30, .3, .32));
    [[.25, 37.75, 8.8], [15, 37.75, 8.8], [29.75, 37.75, 8.8], [.25, 19.5, 8.8], [7.84, 19.5, 8.8], [15, 19.5, 8.8], [29.75, 19.5, 8.8]].forEach(([x, y, h]) => box('dark', x - .16, y - .16, z + h, .32, .32, top(y) - .7 - h));
    box('steel', 0, yb - .05, z + top(yb) - .25, 30, .42, .3); box('steel', .1, yb, 0, .24, .24, z + top(yb) - .2); // back gutter and downpipe
    [[6.5, 19.8], [7.1, 20.4]].forEach(q => cyl('white', q[0], q[1], z + 8.8, .17, 4.2)); // drain vent and fan pipe
    // roll-down blinds, shown rolled up
    [[.6, -14.4, 14.1, .3], [15.3, -14.4, 5, .3], [.1, -13.9, .3, 14.8], [.1, 1.8, .3, 14.3], [29.6, 2.2, .3, 13.9]].forEach(q => box('linen', q[0], q[1], z + 8.75, q[2], q[3], .34));
    [[6, -7, 11.1], [15, -7, 11.1], [8, 9, 11.3], [22, 8, 11.4], [18, 21, 8.7], [6.5, 31.6, 8.7], [21, 31.6, 8.7]].forEach(([fx, fy, h], n) => { const t = z + h - .3; cyl('white', fx, fy, t - 1.1, .05, 1.1); cyl('white', fx, fy, t - 1.4, .38, .32, .3); cyl('lamp', fx + 3, fy, z + h - .4, .2, .05); for (let q = 0; q < 3; q++) { const g = new T.BoxGeometry(1.75, .035, .42).rotateX(.16).translate(1.2, 0, 0).rotateY(q * 2.094 + n * .5); solid('white', g, fx, fy, t - 1.24); } });
  }

  layer('site'); {
    const { x0, x1, y0, y1 } = PLOT;
    box('earth', -300, -340, GL - .5, 624, 324, .45); box('earth', -300, y0, GL - .5, 624, 360, .5);
    box('road', -300, -40, GL - .1, 624, 22, .1);
    box('paver', x0, D, GL - .3, 30, y1 - D, .32); box('paver', x0, y0 - 2, GL - .3, 30, 2, .32);
    const bw = (x, y, w, d) => { box('base', x - .05, y - .05, -1.5, w + .1, d + .1, 2.6); box('out', x, y, -1.5, w, d, 6.4); box('band', x - .08, y - .08, 4.9, w + .16, d + .16, .15); };
    [x0, x1 - .5].forEach(q => bw(q, D + .1, .5, y1 - D - .1)); bw(x0, y1 - .5, 30, .5);
  }
  bake();
  /* decode the models and stand them in place; the file is all local, so this takes a moment, not a download */
  const ready = Promise.all(Object.entries(ASSETS.glb).map(([name, b64]) => new Promise((ok, no) => {
    const raw = atob(b64), buf = new Uint8Array(raw.length); for (let i = 0; i < raw.length; i++) buf[i] = raw.charCodeAt(i);
    new T.GLTFLoader().parse(buf.buffer, '', m => {
      const src = m.scene; src.updateMatrixWorld(true); const bb = new T.Box3().setFromObject(src), sz = bb.getSize(new T.Vector3()), mid = bb.getCenter(new T.Vector3());
      const spots = placed.filter(p => p.name === name), byGroup = new Map(); spots.forEach(p => byGroup.has(p.g) ? byGroup.get(p.g).push(p) : byGroup.set(p.g, [p]));
      src.traverse(o => { if (!o.isMesh) return; const mat = o.material, leafy = mat.alphaTest > 0 || mat.transparent; if (leafy) { mat.transparent = false; mat.alphaTest = .4; mat.side = T.DoubleSide; mat.color.setRGB(1.7, 1.85, 1.3); }
        byGroup.forEach((list, g) => { const im = new T.InstancedMesh(o.geometry, mat, list.length); im.castShadow = im.receiveShadow = true; im.userData.noAO = leafy; im.frustumCulled = false;
          list.forEach((p, i) => { const k = p.tall ? p.tall / sz.y : p.size / Math.max(sz.x, sz.z); im.setMatrixAt(i, new T.Matrix4().makeTranslation(wx(p.x), p.z, wz(p.y)).multiply(new T.Matrix4().makeRotationY(p.turn * Math.PI / 2 + (FRONT[name] || 0))).multiply(new T.Matrix4().makeScale(k, k, k)).multiply(new T.Matrix4().makeTranslation(-mid.x, -bb.min.y, -mid.z)).multiply(o.matrixWorld)); }); g.add(im); }); });
      ok();
    }, no);
  })));
  const FRONT = { coffee: Math.PI / 2 };
  const root = new T.Group(); Object.values(groups).forEach(l => root.add(l.g));

  /* what is visible: -1 whole house, 0 and up dollhouse view of one floor */
  function show(level) {
    floors.forEach((_, i) => { groups['base' + i].g.visible = level < 0 || i <= level; groups['full' + i].g.visible = level < 0 || i < level; groups['cut' + i].g.visible = i === level; });
    groups.top.g.visible = level < 0; groups.up0.g.visible = level !== 0;
  }

  const cars = n => { groups.car0.g.visible = n > 0; groups.car1.g.visible = n > 1; groups.school.g.visible = n < 0; groups.party.g.visible = n >= 0; }; // the outer car stays longest: it can leave on its own

  /* walls you cannot walk through, per floor: [x0,y0,x1,y1] */
  const solids = floors.map((f, i) => {
    const out = [];
    f.walls.forEach(w => { let a = PLAN.start(w); const add = (s, e) => { if (e - s > .01) { const r = PLAN.strip(w, s, e); out.push([r.x, r.y, r.x + r.w, r.y + r.d]); } };
      [...w.ops].sort((p, q) => p.c - q.c).forEach(o => { if (o.s > 0 || o.k === 'steel') return; const third = o.w / 3, s0 = o.c - o.w / 2, e0 = o.c + o.w / 2; add(a, o.k === 'slide' ? s0 + third : o.k === 'fold' ? s0 + o.w / 6 : s0); a = o.k === 'slide' ? e0 - third : o.k === 'fold' ? e0 - o.w / 6 : e0; }); add(a, PLAN.end(w)); });
    if (i === TOP) out.push([0, FY, W, FY + .5], [0, D - .5, W, D], [0, FY, .5, D], [W - .5, FY, W, D], [14.8, 1.1, 15.2, 1.5]);
    if (!i) out.push([PLOT.x0, PLOT.y0 - 8, PLOT.x1, PLOT.y0 - 7.5], [PLOT.x0, PLOT.y1 - .5, PLOT.x1, PLOT.y1], [PLOT.x0, PLOT.y0 - 8, PLOT.x0 + .5, PLOT.y1], [PLOT.x1 - .5, PLOT.y0 - 8, PLOT.x1, PLOT.y1], ...COLS.map(p => [p[0] - .5, p[1] - .5, p[0] + .5, p[1] + .5]));
    return out;
  });
  return { root, show, cars, solids, M, wx, wz, ready };
})();
