/* Dimensioned 2D plans, drawn from house.js. The road is at the bottom of the sheet. */
const PLAN = (() => {
  const ftin = v => { const t = Math.round(v * 12); return `${Math.floor(t / 12)}′${t % 12 ? ` ${t % 12}″` : ''}`; };
  const area = r => (r.parts || [[0, 0, r.w, r.d]]).reduce((s, p) => s + p[2] * p[3], 0);
  const size = r => r.parts ? 'open plan' : `${ftin(r.w)} × ${ftin(r.d)}`;

  // Shared by the model and the plans: split a wall at its openings.
  const horiz = w => w.y1 === w.y2;
  const start = w => horiz(w) ? w.x1 : w.y1, end = w => horiz(w) ? w.x2 : w.y2;
  // Rectangle in plan for a stretch a0..a1 of a wall, thickness t, shifted off across it.
  const strip = (w, a0, a1, t = w.t, off = 0) => horiz(w)
    ? { x: a0, y: w.y1 - t / 2 + off, w: a1 - a0, d: t } : { x: w.x1 - t / 2 + off, y: a0, w: t, d: a1 - a0 };

  function svg(f, cars = 2) {
    const { W, D, PLOT, FY, LANE, COLS, DUCT, STAIR: S } = HOUSE, g = f.id === 'ground', roof = f.id === 'second';
    const x0 = g ? PLOT.x0 - 4.5 : -5, x1 = g ? PLOT.x1 + 1.5 : W + 1.5, y0 = g ? PLOT.y0 - 4.5 : FY - 5, y1 = g ? PLOT.y1 + 1 : D + 1;
    const X = x => (x - x0).toFixed(2), Y = y => (y1 - y).toFixed(2);
    const R = (r, a) => `<rect x="${X(r.x)}" y="${Y(r.y + r.d)}" width="${r.w.toFixed(2)}" height="${r.d.toFixed(2)}" ${a}/>`;
    const T = (x, y, s, sz, a = '') => `<text x="${X(x)}" y="${Y(y)}" font-size="${sz}" text-anchor="middle" ${a}>${s}</text>`;
    const L = (a, b, c, d, s = '#777', w = .06, e = '') => `<line x1="${X(a)}" y1="${Y(b)}" x2="${X(c)}" y2="${Y(d)}" stroke="${s}" stroke-width="${w}" ${e}/>`;
    let o = '';
    if (g) o += R({ x: PLOT.x0, y: PLOT.y0, w: 30, d: 60 }, 'fill="#f1f1ee" stroke="#16181a" stroke-width=".3"')
      + T(15, 40.7, 'Paved strip', .9);
    f.rooms.forEach(r => (r.parts || [[r.x, r.y, r.w, r.d]]).forEach(p => {
      o += R({ x: p[0], y: p[1], w: p[2], d: p[3] }, `fill="${r.wet ? '#e2ecf0' : r.f === 'wood' ? '#f3ebdf' : r.open ? '#ececea' : '#fafafa'}"`); }));
    if (roof) o += R({ x: .25, y: FY + .25, w: W - .5, d: 16.3 - FY }, 'fill="none" stroke="#16181a" stroke-width=".5"');
    // stair
    const run = (S.yL - S.y0) / 8;
    const sx = g ? S.mid : S.x1; // on the ground floor the right half is the storage below the flight
    o += R({ x: S.x0, y: S.y0, w: sx - S.x0, d: (g ? S.yL : S.y1) - S.y0 }, 'fill="#fff" stroke="#777" stroke-width=".06"');
    for (let i = 0; i <= 8; i++) o += L(S.x0, S.y0 + i * run, sx, S.y0 + i * run);
    o += L(S.mid, S.y0, S.mid, S.yL, '#555', .15) + T(22.9, S.y0 + .4, roof ? '' : 'up', .75) + (g ? '' : T(27.2, S.y0 + .4, 'down', .75));
    o += R(DUCT, `fill="#dfe6ee" stroke="none"`) + T(DUCT.x + DUCT.w / 2, DUCT.y + 1, 'duct', .6, 'fill="#2b4f8f"');
    // furniture footprints
    const shown = g ? cars < 0 ? f.items.filter(i => !/round|chair|car|bike/.test(i[0])).concat(f.school) : f.items : f.items;
    shown.forEach(([k, x, y, w, d]) => { if (k !== 'solar' && !(k === 'car' && cars < (y > 0 ? 2 : 1)) && !(k === 'bike' && !cars)) o += R({ x, y, w, d }, `fill="${k === 'rug' ? 'none' : k === 'mat' ? '#e4ecd8' : '#fff'}" stroke="#9a9ea1" stroke-width=".07" ${k === 'round' || k === 'ktable' ? 'rx="1.5"' : k === 'tank' ? 'rx="1.9"' : k === 'plant' ? 'rx=".7"' : ''}`); });
    f.items.filter(i => i[0] === 'solar').forEach(i => { o += R({ x: i[1], y: i[2], w: i[3], d: i[4] }, 'fill="none" stroke="#2b4f8f" stroke-width=".14" stroke-dasharray=".6 .4"') + R({ x: i[1], y: i[2] + 7.34, w: i[3], d: 2 }, 'fill="none" stroke="#2b4f8f" stroke-width=".08" stroke-dasharray=".3 .3"') + T(12, i[2] + 8.1, 'cleaning walkway above', .72, 'fill="#2b4f8f"') + T(14, i[2] + 3, 'solar roof above', .72, 'fill="#2b4f8f"') + T(14, i[2] + i[4] + .6, 'insulated sheet roof above, down to the back', .72, 'fill="#2b4f8f"'); });
    // walls and openings
    f.walls.forEach(w => {
      o += R(strip(w, start(w), end(w)), 'fill="#16181a"');
      w.ops.forEach(p => {
        const a = p.c - p.w / 2, b = p.c + p.w / 2;
        o += R(strip(w, a, b, w.t + .04), 'fill="#fff"');
        if (p.k === 'steel') { o += R(strip(w, a, b, w.t * .9), 'fill="#8b9196" stroke="#16181a" stroke-width=".06"'); return; }
        if (p.k !== 'door') { o += R(strip(w, a, b, w.t * .8), 'fill="#d3e6ef" stroke="#16181a" stroke-width=".06"'); return; }
        if (p.pocket) { o += R(strip(w, a - p.w + .3, a + .3, .12), 'fill="#c8281e"'); return; }
        const c = w.x1, h = horiz(w), hinge = p.hinge ? b : a, free = p.hinge ? a : b;
        const P = (u, v) => h ? [X(u), Y(w.y1 + v)] : [X(c + v), Y(u)];
        const [hx, hy] = P(hinge, 0), [ox, oy] = P(hinge, p.swing * p.w), [fx, fy] = P(free, 0);
        const cross = (ox - hx) * (fy - hy) - (oy - hy) * (fx - hx);
        o += `<path d="M${hx} ${hy}L${ox} ${oy}A${p.w} ${p.w} 0 0 ${cross > 0 ? 1 : 0} ${fx} ${fy}" fill="none" stroke="#c8281e" stroke-width=".1"/>`;
      });
    });
    if (g) { COLS.forEach(([x, y]) => { o += R({ x: x - .5, y: y - .5, w: 1, d: 1 }, 'fill="#16181a"'); }); o += L(LANE.x1, FY + .8, LANE.x1, LANE.y1, '#2b4f8f', .1, 'stroke-dasharray=".5 .4"') + L(.75, LANE.ramp, LANE.x1, LANE.ramp, '#777', .06) + T(2.9, LANE.ramp - 1.6, 'ramp', .72) + T(5.75, PLOT.y0 + .3, 'car gate', .7) + T(13.7, PLOT.y0 + .3, 'guests', .7) + T(27.1, PLOT.y0 + .3, 'family', .7); }
    if (roof) [[15, 1.3]].forEach(([x, y]) => { o += R({ x: x - .2, y: y - .2, w: .4, d: .4 }, 'fill="#16181a"'); });
    // labels
    f.rooms.forEach(r => {
      const [x, y] = r.lbl || [r.x + r.w / 2, r.y + r.d / 2], small = r.d < 5 || r.w < 5 ? .72 : .9, st = 'paint-order="stroke" stroke="#fff" stroke-width=".35"';
      o += T(x, y + .15, r.n, small, `font-weight="700" ${st}`) + T(x, y - .95, `${r.parts ? '' : size(r) + ', '}${Math.round(area(r))} sq ft`, small * .86, st);
    });
    // overall dimensions
    const dimY = y0 + 3, dimX = x0 + 2, red = '#c8281e';
    const hd = (a, b, y) => L(a, y, b, y, red) + L(a, y - .4, a, y + .4, red, .1) + L(b, y - .4, b, y + .4, red, .1) + T((a + b) / 2, y - 1, ftin(b - a), .85, `fill="${red}"`);
    const vd = (a, b, x) => L(x, a, x, b, red) + L(x - .4, a, x + .4, a, red, .1) + L(x - .4, b, x + .4, b, red, .1) + `<text transform="translate(${X(x - .4)} ${Y((a + b) / 2)}) rotate(-90)" font-size=".85" text-anchor="middle" fill="${red}">${ftin(b - a)}</text>`;
    o += g ? hd(PLOT.x0, PLOT.x1, dimY) + vd(PLOT.y0, FY, dimX) + vd(FY, D, dimX) + vd(D, PLOT.y1, dimX) : hd(0, W, dimY) + vd(FY, D, dimX);
    o += T((x0 + x1) / 2, y0 + .5, 'Road side', .85, 'fill="#5b6064"');
    return `<svg class="plan" viewBox="0 0 ${(x1 - x0).toFixed(2)} ${(y1 - y0).toFixed(2)}" role="img" aria-label="Plan of the ${f.name.toLowerCase()}" font-family="Helvetica,Arial,sans-serif">${o}</svg>`;
  }
  return { svg, ftin, area, size, horiz, start, end, strip };
})();
