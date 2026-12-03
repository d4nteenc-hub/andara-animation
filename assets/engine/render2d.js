/* ANDARA RENDER 2D - menggambar karakter dari rangka engine sebagai SVG (bentuk datar bergradasi, TANPA pura-pura 3D).
 * Dipanggil lewat Andara.start(SCENE). Mendefinisikan window.renderFrame(t) dan window.__READY__. */
(function () {
const A = window.Andara, D2R = Math.PI / 180;
const f = n => (+n).toFixed(1);

A.start = function (SCENE) {
const stage = document.getElementById('stage');
const W = stage.clientWidth || 380, H = stage.clientHeight || 400;
const S = H / 400, gY = H * .78, feet0 = H * .8425;
A.view.w = W / S;
const env = Object.assign({ type: 'city', tod: 'dusk', seed: 7, clouds: true, ash: false }, SCENE.env || {});
const fx = Object.assign({ shake: true, vignette: true, meteor: null }, SCENE.fx || {});
const tod = A.TOD[env.tod] || A.TOD.dusk, rand = A.rng(env.seed);
const SK = A.SKIN;

/* ---------- lingkungan ---------- */
function skyline(seed, color, op, minH, maxH, bwMin, bwMax, gapHalf, windows) {
  const r = A.rng(seed); let x = -H * bwMax * .5, d = '', win = '';
  while (x < W + H * bwMax) {
    const bw = H * (bwMin + r() * (bwMax - bwMin)), cx = x + bw / 2, dist = Math.abs(cx - W / 2);
    let h = H * (minH + r() * (maxH - minH)); if (dist < gapHalf) h *= .35 + .65 * (dist / gapHalf);
    const top = gY - h;
    d += 'M' + f(x) + ' ' + f(gY) + 'V' + f(top) + 'H' + f(x + bw) + 'V' + f(gY) + 'Z';
    if (r() > .8 && h > H * .14) d += 'M' + f(cx - 1) + ' ' + f(top) + 'V' + f(top - H * (.02 + .04 * r())) + 'H' + f(cx + 1) + 'V' + f(top) + 'Z';
    if (windows && tod.win > .05 && bw > H * .045 && h > H * .1) {
      const rows = Math.min(7, Math.floor((h - H * .04) / (H * .032)));
      for (let i = 0; i < rows; i++) {
        const y = top + H * .03 + i * H * .032; if (y > gY - H * .03) break;
        let dash = ''; for (let k = 0; k < 6; k++) dash += f(H * .011) + ' ' + f(H * (.012 + (1.15 - tod.win) * r() * .05)) + ' ';
        win += '<line x1="' + f(x + bw * .12) + '" y1="' + f(y) + '" x2="' + f(x + bw * .88) + '" y2="' + f(y) + '" stroke="' + (r() > .45 ? '#FFC76B' : '#FFE3A3') + '" stroke-width="' + f(H * .01) + '" stroke-dasharray="' + dash + '"/>';
      }
    }
    x += bw + H * .004 * r();
  }
  return '<path d="' + d + '" fill="' + color + '" opacity="' + op + '"/>' + win;
}
function streak(cx, cy, rx, ry) {
  return '<g class="cl"><ellipse cx="' + f(cx) + '" cy="' + f(cy) + '" rx="' + f(rx) + '" ry="' + f(ry) + '" fill="' + tod.cloudDark + '" opacity="' + (env.tod === 'day' ? .85 : .55) + '"/><ellipse cx="' + f(cx) + '" cy="' + f(cy + ry * .7) + '" rx="' + f(rx * .85) + '" ry="' + f(ry * .3) + '" fill="' + tod.cloudWarm + '" opacity=".3"/></g>';
}
const lx = (SCENE.env && SCENE.env.light ? SCENE.env.light.x : tod.light.x) * W, ly = (SCENE.env && SCENE.env.light ? SCENE.env.light.y : tod.light.y) * gY;
const lkind = (SCENE.env && SCENE.env.light && SCENE.env.light.kind) || tod.light.kind;
const met = fx.meteor ? { x: (fx.meteor.x !== undefined ? fx.meteor.x : .2) * W, y: (fx.meteor.y !== undefined ? fx.meteor.y : .19) * H } : null;
let stars = '', ashs = ''; const ashSeed = [], NASH = 46;
if (tod.stars) for (let i = 0; i < 40; i++) stars += '<circle class="st" cx="' + f(rand() * W) + '" cy="' + f(rand() * gY * .42) + '" r="' + f(H * (.0025 + rand() * .0025)) + '" fill="#FFFFFF"/>';
if (env.ash || fx.ash) for (let i = 0; i < NASH; i++) { ashs += '<circle class="ash" r="' + f(H * (.0028 + rand() * .0035)) + '" fill="' + (rand() > .5 ? '#FFB36B' : '#FFD9A3') + '"/>'; ashSeed.push({ x: rand() * W, s: .55 + rand() * .9, p: rand() * 10 }); }
const skyStops = tod.sky.map(s => '<stop offset="' + s[0] + '" stop-color="' + s[1] + '"/>').join('');
const glowC = lkind === 'none' ? tod.glow : tod.glow;
const gcx = met ? met.x : lx, gcy = met ? met.y : ly;

let envSvg = '<rect x="-10" y="-10" width="' + (W + 20) + '" height="' + (gY + 10) + '" fill="url(#sk)"/>' + stars +
  (lkind !== 'none' || met ? '<rect id="glowR" x="0" y="0" width="' + W + '" height="' + gY + '" fill="url(#gm)"/>' : '');
if (lkind === 'sun' && !met) envSvg += '<circle cx="' + f(lx) + '" cy="' + f(ly) + '" r="' + f(H * .045) + '" fill="#FFF3C4"/>';
if (lkind === 'moon' && !met) envSvg += '<circle cx="' + f(lx) + '" cy="' + f(ly) + '" r="' + f(H * .04) + '" fill="#EEF2FF"/><circle cx="' + f(lx + H * .012) + '" cy="' + f(ly - H * .008) + '" r="' + f(H * .034) + '" fill="#DDE4FA" opacity=".55"/>';
if (env.clouds) envSvg += '<g id="clouds">' + streak(W * .66, gY * .63, W * .27, H * .03) + streak(W * .26, gY * .75, W * .24, H * .026) + streak(W * .82, gY * .47, W * .15, H * .02) + streak(W * .5, gY * .33, W * .2, H * .018) + '</g>';
if (met) envSvg += '<g id="met"><g id="fl"><path d="M8 -13.6 Q-120 -87 -306 -180 Q-130 -60 -8 13.6 Z" fill="url(#tr)"/><path d="M5 -8 Q-90 -60 -240 -142 Q-100 -34 -5 8 Z" fill="#FFE3A3" opacity=".7"/></g>' +
  '<circle cx="-60" cy="-35" r="1.6" fill="#FFE3A3"/><circle cx="-100" cy="-58" r="1.2" fill="#FFE3A3"/><circle cx="-34" cy="22" r="1.4" fill="#FFE3A3"/>' +
  '<g id="pl"><circle r="21" fill="#FF8C42"/><circle r="14" fill="#FFC15E"/><circle r="8" fill="#FFF3C4"/><circle cx="12" cy="8" r="2.6" fill="#7A2E2A"/><circle cx="-12" cy="10" r="2" fill="#7A2E2A"/></g></g>';
if (env.type === 'city') {
  envSvg += skyline(11, tod.far, .85, .125, .265, .04, .08, W * .16, false) + skyline(23, tod.mid, 1, .095, .355, .045, .09, W * .12, false) +
    '<rect x="0" y="' + f(gY - H * .22) + '" width="' + W + '" height="' + f(H * .225) + '" fill="url(#hz)"/>' +
    skyline(37, tod.near, 1, .055, .4, .05, .11, W * .14, true) +
    '<rect x="0" y="' + f(gY - H * .1) + '" width="' + W + '" height="' + f(H * .105) + '" fill="url(#hz)" opacity=".7"/>';
}
envSvg += '<rect x="0" y="' + f(gY) + '" width="' + W + '" height="' + f(H - gY + 2) + '" fill="url(#rd)"/>';
if (env.type === 'city') envSvg += '<rect x="0" y="' + f(gY) + '" width="' + W + '" height="' + f(H * .0225) + '" fill="' + tod.side + '"/>' +
  '<line x1="0" y1="' + f(gY) + '" x2="' + W + '" y2="' + f(gY) + '" stroke="' + tod.glow + '" stroke-width="1.2" opacity=".45"/>' +
  '<line x1="0" y1="' + f(H * .94) + '" x2="' + W + '" y2="' + f(H * .94) + '" stroke="' + tod.lane + '" stroke-width="' + f(H * .01) + '" stroke-linecap="round" stroke-dasharray="' + f(H * .065) + ' ' + f(H * .055) + '" opacity=".55"/>';
else envSvg += '<ellipse cx="' + W / 2 + '" cy="' + f(gY + H * .05) + '" rx="' + f(W * .45) + '" ry="' + f(H * .05) + '" fill="' + tod.glow + '" opacity=".14"/>';

/* ---------- gambar satu karakter (koordinat lokal: kaki di y=0, Y layar = -y) ---------- */
function drawChar(c, st, J, t, idx) {
  const sp = c.spec, m = st.m, turn = J.turn, prof = turn > .5, T = J.top, Bp = J.base, top = sp.top, bot = sp.bottom;
  const L = (a, b, w, col, op) => '<line x1="' + f(a.x) + '" y1="' + f(-a.y) + '" x2="' + f(b.x) + '" y2="' + f(-b.y) + '" stroke="' + col + '" stroke-width="' + f(w) + '" stroke-linecap="round"' + (op ? ' opacity="' + op + '"' : '') + '/>';
  const C = (p, r, col) => '<circle cx="' + f(p.x) + '" cy="' + f(-p.y) + '" r="' + f(r) + '" fill="' + col + '"/>';
  const pt = (p, q, w) => ({ x: p.x + (q.x - p.x) * w, y: p.y + (q.y - p.y) * w });
  const poly = (pts, col, sw) => '<path d="M' + pts.map(p => f(p[0]) + ' ' + f(p[1])).join('L') + 'Z" fill="' + col + '" stroke="' + col + '" stroke-width="' + (sw || 0) + '" stroke-linejoin="round"/>';
  const dress = top.style === 'dress', sleeveCol = k => (k === 'A' && prof) ? A.dark(top.color, .14) : top.color;
  const out = [];
  const hasAcc = n => sp.acc.find(a => a.name === n);

  /* belakang: ransel */
  const bp = hasAcc('backpack');
  if (bp) {
    const bx = A.lerp(0, -(c.sw * .62 + 9), turn), bw = A.lerp(c.sw * 1.2, 11, turn);
    out.push('<rect x="' + f(T.x + bx - bw) + '" y="' + f(-T.y + 4) + '" width="' + f(bw * 2) + '" height="' + f(c.torsoLen * .62) + '" rx="' + f(5 * c.u) + '" fill="' + bp.color + '"/>');
  }
  /* kaki */
  const leg = k => {
    const hip = J['hip' + k], kn = J['knee' + k], an = J['ankle' + k], toe = J['toe' + k], l = k === 'A' ? -1 : 1;
    let s = L(hip, kn, c.legW, SK) + L(kn, an, c.legW, SK);
    const bw = c.legW * 1.9, bc = (k === 'A' && prof) ? A.dark(bot.color, .14) : bot.color;
    if (bot.style === 'pants' && !dress) s += L(hip, kn, bw, bc) + L(kn, pt(kn, an, .86), bw * .95, bc);
    else if (bot.style === 'shorts' && !dress) s += L(hip, pt(hip, kn, .8), bw * 1.08, bc);
    const sc = (k === 'A' && prof) ? A.dark(sp.shoes.color, .15) : sp.shoes.color;
    const rx = c.footLen * (.95 + .25 * turn), ry = 5.5 * (.6 + .4 * c.B.leg) * c.u;
    s += '<ellipse cx="' + f((an.x + toe.x) / 2 + (1 - turn) * l * 2.5) + '" cy="' + f(-(an.y - c.footH + ry * .9)) + '" rx="' + f(rx) + '" ry="' + f(ry) + '" fill="' + sc + '"/>';
    return s;
  };
  out.push(leg('A'), leg('B'));
  /* rok / gaun */
  if (dress || bot.style === 'skirt') {
    const col = dress ? top.color : bot.color, drop = c.legLen * (sp.type.startsWith('elder') ? .52 : .44), sway = Math.sin(t * 2 + idx) * 1;
    const wt = J.ew(c.hw * .98, c.hw * .6), wb = J.ew(c.hw * 1.6, c.hw * 1.1), yt = -(J.hipY + 6), yh = -(J.hipY - drop);
    out.push('<path d="M' + f(Bp.x - wt) + ' ' + f(yt) + 'L' + f(Bp.x - wb + sway) + ' ' + f(yh) + 'Q' + f(Bp.x) + ' ' + f(yh + 5) + ' ' + f(Bp.x + wb + sway) + ' ' + f(yh) + 'L' + f(Bp.x + wt) + ' ' + f(yt) + 'Z" fill="' + col + '" stroke="' + col + '" stroke-width="2" stroke-linejoin="round"/>');
  }
  /* lengan jauh (A) di profil */
  const arm = k => {
    const Sh = J['sh' + k], E = J['el' + k], Hh = J['hand' + k], sc = sleeveCol(k);
    let s = L(Sh, E, c.armW, SK) + L(E, Hh, c.armW, SK);
    if (top.style === 'tee' || dress) s += L(Sh, pt(Sh, E, dress ? .35 : .62), c.armW * 1.75, sc);
    else { s += L(Sh, E, c.armW * 1.7, sc) + L(E, pt(E, Hh, .9), c.armW * 1.6, sc); }
    return s + C(Hh, c.armW * .9, SK);
  };
  if (prof) out.push(arm('A'));
  /* leher + badan */
  out.push(L(T, J.neckTop, c.armW * 1.25, SK));
  const dS = c.sw * .62, dH = c.hw * .62, wS = J.ew(c.sw, dS), wH = J.ew(c.hw, dH);
  const isF = sp.type === 'woman' || sp.type === 'girl' || sp.type === 'elder_f';
  const wy = Bp.y + (T.y - Bp.y) * .42, wx = Bp.x + (T.x - Bp.x) * .42, wW = J.ew((isF ? c.sw * .8 : (c.sw + c.hw) / 2 * .97), dS * .85);
  const tp = [[T.x - wS, -T.y], [T.x + wS, -T.y], [wx + wW, -wy], [Bp.x + wH, -Bp.y + 2], [Bp.x - wH, -Bp.y + 2], [wx - wW, -wy]];
  out.push(poly(tp, top.color, 5));
  out.push('<path d="M' + f(T.x - wS + 2.5) + ' ' + f(-T.y + 4) + 'L' + f(wx - wW + 2.5) + ' ' + f(-wy) + 'L' + f(Bp.x - wH + 2.5) + ' ' + f(-Bp.y - 4) + '" fill="none" stroke="' + A.light(top.color, .45) + '" stroke-width="2.4" stroke-linecap="round" opacity=".5"/>');
  if (top.accent) out.push(L({ x: T.x - wS * .9, y: T.y - c.torsoLen * .3 }, { x: T.x + wS * .9, y: T.y - c.torsoLen * .3 }, 6 * c.u, top.accent));
  if (!dress && (bot.style === 'pants' || bot.style === 'shorts')) out.push(poly([[Bp.x - wH, -Bp.y - 11 * c.u], [Bp.x + wH, -Bp.y - 11 * c.u], [Bp.x + wH, -Bp.y + 3], [Bp.x - wH, -Bp.y + 3]], bot.color, 4) + L({ x: Bp.x - wH, y: Bp.y + 8 * c.u }, { x: Bp.x + wH, y: Bp.y + 8 * c.u }, 2.6, A.dark(bot.color, .35)));
  if (top.style === 'hoodie') out.push('<ellipse cx="' + f(T.x) + '" cy="' + f(-T.y - 1) + '" rx="' + f(wS * .95) + '" ry="' + f(6 * c.u) + '" fill="' + A.dark(top.color, .12) + '"/>' + L({ x: Bp.x - wH * .5, y: Bp.y + c.torsoLen * .22 }, { x: Bp.x + wH * .5, y: Bp.y + c.torsoLen * .22 }, 7 * c.u, A.dark(top.color, .14), .8));
  /* aksesori badan */
  const tie = hasAcc('tie'); if (tie) out.push(poly([[T.x - 3 * c.u, -T.y + 2], [T.x + 3 * c.u, -T.y + 2], [T.x + 2 * c.u, -T.y + 26 * c.u], [T.x, -T.y + 30 * c.u], [T.x - 2 * c.u, -T.y + 26 * c.u]], tie.color, 1));
  if (bp) { const a = { x: T.x - wS * .55, y: T.y - 2 }, b = { x: Bp.x - wH * .5, y: Bp.y + c.torsoLen * .25 }; out.push(L(a, b, 3, A.dark(bp.color, .25)), L({ x: T.x + wS * .55, y: T.y - 2 }, { x: Bp.x + wH * .5, y: Bp.y + c.torsoLen * .25 }, 3, A.dark(bp.color, .25))); }
  const bag = hasAcc('bag'); if (bag) { const a = J.shA, b = { x: Bp.x + wH, y: Bp.y + 6 }; out.push(L({ x: a.x + 2, y: a.y + 2 }, b, 2.6, A.dark(bag.color, .2)), poly([[b.x - 8 * c.u, -b.y - 4], [b.x + 8 * c.u, -b.y - 4], [b.x + 8 * c.u, -b.y + 11 * c.u], [b.x - 8 * c.u, -b.y + 11 * c.u]], bag.color, 3)); }
  /* lengan dekat (B) / kedua lengan di tampak depan */
  if (!prof) out.push(arm('A'));
  out.push(arm('B'));
  const cane = hasAcc('cane'); if (cane) { const h = J.handB; out.push(L(h, { x: h.x + 3, y: 0 }, 3.4 * c.u, cane.color), '<path d="M' + f(h.x - 5 * c.u) + ' ' + f(-h.y - 2) + 'Q' + f(h.x) + ' ' + f(-h.y - 9 * c.u) + ' ' + f(h.x + 5 * c.u) + ' ' + f(-h.y - 2) + '" fill="none" stroke="' + cane.color + '" stroke-width="' + f(3.4 * c.u) + '" stroke-linecap="round"/>'); }

  /* kepala */
  const r = c.headR, k = r / 17, hx = J.head.x, hy0 = -J.head.y, R = r * 1.07;
  const hcol = sp.hair.color, hs = sp.hair.style, ws = sp.head.style, wc = sp.head.color;
  const cap = (col, RR, y0, ctrl) => { const yy = y0 * r, xe = Math.sqrt(Math.max(1, RR * RR - yy * yy)); return '<path d="M' + f(hx - xe) + ' ' + f(hy0 + yy) + 'A' + f(RR) + ' ' + f(RR) + ' 0 0 1 ' + f(hx + xe) + ' ' + f(hy0 + yy) + 'Q' + f(hx) + ' ' + f(hy0 + ctrl * r) + ' ' + f(hx - xe) + ' ' + f(hy0 + yy) + 'Z" fill="' + col + '" stroke="' + col + '" stroke-width="1" stroke-linejoin="round"/>'; };
  const roll = 'rotate(' + f(J.hr / D2R) + ' ' + f(hx) + ' ' + f(hy0) + ')';
  out.push('<g transform="' + roll + '">');
  if (ws === 'hijab') {
    out.push('<circle cx="' + f(hx) + '" cy="' + f(hy0 + r * .1) + '" r="' + f(r * 1.32) + '" fill="' + wc + '"/>' + poly([[hx - r * 1.2, hy0 + r * .3], [T.x - wS * 1.15, -T.y - 2], [T.x - wS * .9, -T.y + 20 * c.u], [T.x + wS * .9, -T.y + 20 * c.u], [T.x + wS * 1.15, -T.y - 2], [hx + r * 1.2, hy0 + r * .3]], wc, 5) +
      '<path d="M' + f(T.x - wS * .8) + ' ' + f(-T.y + 14 * c.u) + 'Q' + f(T.x) + ' ' + f(-T.y + 24 * c.u) + ' ' + f(T.x + wS * .8) + ' ' + f(-T.y + 14 * c.u) + '" fill="none" stroke="' + A.dark(wc, .18) + '" stroke-width="2" opacity=".6"/>');
  }
  if (hs === 'afro') out.push('<circle cx="' + f(hx) + '" cy="' + f(hy0 - r * .22) + '" r="' + f(r * 1.4) + '" fill="' + hcol + '"/>');
  if (hs === 'long') out.push(poly([[hx - R, hy0 - r * .1], [hx - R * 1.12, hy0 + r * 2.1], [hx + R * 1.12, hy0 + r * 2.1], [hx + R, hy0 - r * .1]], hcol, 5));
  if (hs === 'ponytail') { const px = hx + A.lerp(r * 1.0, -r * 1.05, turn); out.push('<ellipse cx="' + f(px) + '" cy="' + f(hy0 + r * .45) + '" rx="' + f(r * .3) + '" ry="' + f(r * .75) + '" fill="' + hcol + '" transform="rotate(' + f(A.lerp(-14, 12, turn)) + ' ' + f(px) + ' ' + f(hy0 - r * .1) + ')"/>'); }
  if (top.style === 'hoodie' && ws === 'none') out.push('<ellipse cx="' + f(hx) + '" cy="' + f(hy0 + r * 1.05) + '" rx="' + f(r * 1.1) + '" ry="' + f(r * .5) + '" fill="' + A.dark(top.color, .12) + '"/>');
  out.push('<circle cx="' + f(hx) + '" cy="' + f(hy0 + (ws === 'hijab' ? r * .06 : 0)) + '" r="' + f(ws === 'hijab' ? r * .93 : r) + '" fill="' + SK + '"/>');
  /* wajah */
  const dy = -J.hp * .25 * k, ey = hy0 + .12 * r + dy;
  const exA = hx + A.lerp(-7, 3.5, turn) * k, exB = hx + A.lerp(7, 10.5, turn) * k;
  const lk = st.look || [0, 0], blink = ((t + idx * 1.3) % 4.6) > 4.48 ? .1 : 1;
  const rx = 4.8 * (1 + .12 * m.eye) * c.eyeK * k * (1 - .15 * turn), ry = 5.8 * (1 + .2 * m.eye) * c.eyeK * k * blink;
  const pdx = A.clamp((lk[0] * 1.8 + 1.4 * turn) * k, -rx * .55, rx * .55), pdy = A.clamp(lk[1] * 1.8 * k, -ry * .5, ry * .5), pr = 2.2 * k * (1 + .1 * m.eye);
  const bwid = 1 - .3 * turn, yo = ey - (8.2 + 1.5 * m.eye + 3 * m.bl) * k, yi = yo - 5.5 * m.bs * k;
  const brow = (ex, side) => '<path d="M' + f(ex + side * 5.2 * k * bwid) + ' ' + f(yo) + 'L' + f(ex - side * 3.6 * k * bwid) + ' ' + f(yi) + '" fill="none" stroke="#FFFFFF" stroke-width="' + f(2.2 * k) + '" stroke-linecap="round"/>';
  out.push(brow(exA, -1) + brow(exB, 1));
  [exA, exB].forEach((ex, i) => {
    out.push('<ellipse cx="' + f(ex) + '" cy="' + f(ey) + '" rx="' + f(rx) + '" ry="' + f(Math.max(.6, ry)) + '" fill="#FFFFFF"/>');
    if (blink > .5) out.push('<circle cx="' + f(ex + pdx) + '" cy="' + f(ey + pdy) + '" r="' + f(pr) + '" fill="' + SK + '"/>');
    if (sp.lashes) { const s = i ? 1 : -1; out.push('<path d="M' + f(ex + s * rx * .8) + ' ' + f(ey - ry * .5) + 'L' + f(ex + s * rx * 1.6) + ' ' + f(ey - ry * 1.1) + 'M' + f(ex + s * rx * .95) + ' ' + f(ey - ry * .1) + 'L' + f(ex + s * rx * 1.75) + ' ' + f(ey - ry * .4) + '" stroke="#FFFFFF" stroke-width="' + f(1.4 * k) + '" stroke-linecap="round" fill="none"/>'); }
  });
  const mx = hx + A.lerp(0, 9, turn) * k, my = hy0 + 11 * k + dy, rw = 4.8 * k * (1 - .2 * turn);
  if (m.mo > .3 && m.sm > .4) { const dp = (3 + 7 * m.mo) * k; out.push('<path d="M' + f(mx - rw * 1.1) + ' ' + f(my) + 'Q' + f(mx) + ' ' + f(my + dp * 2) + ' ' + f(mx + rw * 1.1) + ' ' + f(my) + 'Z" fill="' + SK + '" stroke="#FFFFFF" stroke-width="' + f(1.8 * k) + '" stroke-linejoin="round"/>'); }
  else if (m.mo > .12) out.push('<ellipse cx="' + f(mx) + '" cy="' + f(my + 1.5 * k) + '" rx="' + f(rw * (1 - .3 * m.mo) * (1 + .3 * Math.max(0, m.sm))) + '" ry="' + f((.6 + 3.2 * m.mo) * k) + '" fill="' + SK + '" stroke="#FFFFFF" stroke-width="' + f(1.8 * k) + '"/>');
  else out.push('<path d="M' + f(mx - rw) + ' ' + f(my) + 'Q' + f(mx) + ' ' + f(my + m.sm * 5.5 * k) + ' ' + f(mx + rw) + ' ' + f(my) + '" fill="none" stroke="#FFFFFF" stroke-width="' + f(2 * k) + '" stroke-linecap="round"/>');
  if (m.sw > .02) { const w = ((t * .45) + idx * .31) % 1, sx = hx + 14.5 * k, sy = hy0 - 10 * k + w * 14 * k; out.push('<path d="M' + f(sx) + ' ' + f(sy) + 'Q' + f(sx + 3 * k) + ' ' + f(sy + 5 * k) + ' ' + f(sx) + ' ' + f(sy + 8 * k) + 'Q' + f(sx - 3 * k) + ' ' + f(sy + 5 * k) + ' ' + f(sx) + ' ' + f(sy) + 'Z" fill="#BFE6FF" opacity="' + f(m.sw * Math.sin(w * Math.PI)) + '"/>'); }
  /* di atas wajah: rambut depan, penutup kepala, kacamata */
  if (hs === 'short') out.push(cap(hcol, R, -.45, -.95));
  if (hs === 'crop') out.push(cap(hcol, R, -.58, -.98));
  if (hs === 'long' || hs === 'ponytail') out.push(cap(hcol, R, -.45, -.9));
  if (hs === 'bun') out.push(cap(hcol, R, -.5, -.95) + '<circle cx="' + f(hx) + '" cy="' + f(hy0 - r * 1.18) + '" r="' + f(r * .42) + '" fill="' + hcol + '"/>');
  if (hs === 'elder') out.push('<ellipse cx="' + f(hx - r * .96) + '" cy="' + f(hy0 - r * .05) + '" rx="' + f(r * .2) + '" ry="' + f(r * .38) + '" fill="' + hcol + '"/><ellipse cx="' + f(hx + r * .96) + '" cy="' + f(hy0 - r * .05) + '" rx="' + f(r * .2) + '" ry="' + f(r * .38) + '" fill="' + hcol + '"/>' + cap(hcol, R, -.68, -1));
  if (hs === 'afro') out.push(cap(hcol, R * 1.02, -.5, -.95));
  if (ws === 'cap') out.push(cap(wc, R * 1.03, -.3, -.3) + L({ x: hx - R * (1 - turn) * .95 + turn * R * .1, y: -(hy0 - r * .3) }, { x: hx + R * (1 - turn) * .95 + turn * R * 1.7, y: -(hy0 - r * .3) }, r * .17, A.dark(wc, .12)));
  if (ws === 'beanie') out.push(cap(wc, R * 1.04, -.12, -.2) + '<line x1="' + f(hx - R * .98) + '" y1="' + f(hy0 - r * .1) + '" x2="' + f(hx + R * .98) + '" y2="' + f(hy0 - r * .1) + '" stroke="' + A.dark(wc, .2) + '" stroke-width="' + f(r * .22) + '" stroke-linecap="round"/>');
  if (ws === 'peci') out.push(poly([[hx - R * .86, hy0 - r * .5], [hx - R * .72, hy0 - r * 1.3], [hx + R * .72, hy0 - r * 1.3], [hx + R * .86, hy0 - r * .5]], wc, 3) + '<line x1="' + f(hx - R * .86) + '" y1="' + f(hy0 - r * .5) + '" x2="' + f(hx + R * .86) + '" y2="' + f(hy0 - r * .5) + '" stroke="#D8B26A" stroke-width="' + f(r * .12) + '" stroke-linecap="round"/>');
  if (ws === 'hijab') out.push('<path d="M' + f(hx - r * .93) + ' ' + f(hy0 - r * .15) + 'A' + f(r * .93) + ' ' + f(r * .93) + ' 0 0 1 ' + f(hx + r * .93) + ' ' + f(hy0 - r * .15) + '" fill="none" stroke="' + wc + '" stroke-width="' + f(r * .28) + '"/>');
  if (hasAcc('glasses')) { const gr = rx * 1.4; out.push('<circle cx="' + f(exA) + '" cy="' + f(ey) + '" r="' + f(gr) + '" fill="none" stroke="#FFFFFF" stroke-width="' + f(1.2 * k) + '"/><circle cx="' + f(exB) + '" cy="' + f(ey) + '" r="' + f(gr) + '" fill="none" stroke="#FFFFFF" stroke-width="' + f(1.5 * k) + '"/><line x1="' + f(exA + gr) + '" y1="' + f(ey) + '" x2="' + f(exB - gr) + '" y2="' + f(ey) + '" stroke="#FFFFFF" stroke-width="' + f(1.5 * k) + '"/>'); }
  out.push('</g>');
  const sc = hasAcc('scarf'); if (sc) out.push(L({ x: T.x - wS * .6, y: T.y + 1 }, { x: T.x + wS * .6, y: T.y + 1 }, c.armW * 1.7, sc.color) + L({ x: T.x + wS * .4, y: T.y }, { x: T.x + wS * .5, y: T.y - 22 * c.u }, 5.5 * c.u, A.dark(sc.color, .12)));
  return out.join('');
}

/* ---------- rakit SVG ---------- */
const meteorDefs = met ? '<linearGradient id="tr" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="-306" y2="-180"><stop offset="0" stop-color="#FFB347"/><stop offset="1" stop-color="#FF7A4C" stop-opacity="0"/></linearGradient>' : '';
const cast = (SCENE.cast || []).map(sp => A.makeChar(sp));
cast.forEach(c => { c.sc = 1 / (1 + c.spec.z * .18); A.prepTrack(c, (SCENE.tracks || {})[c.id]); });
const order = cast.map((c, i) => i).sort((a, b) => (cast[b].spec.z - cast[a].spec.z) || (a - b));
const needHalo = tod.dark;
stage.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid slice"><defs>' +
 '<linearGradient id="sk" x1="0" y1="0" x2="0" y2="1">' + skyStops + '</linearGradient>' +
 '<radialGradient id="gm" gradientUnits="userSpaceOnUse" cx="' + f(gcx) + '" cy="' + f(gcy) + '" r="' + f(H * .45) + '"><stop offset="0" stop-color="' + (met ? '#FFD08A' : glowC) + '" stop-opacity=".95"/><stop offset=".3" stop-color="' + glowC + '" stop-opacity=".42"/><stop offset="1" stop-color="' + glowC + '" stop-opacity="0"/></radialGradient>' + meteorDefs +
 '<linearGradient id="hz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + tod.haze + '" stop-opacity="0"/><stop offset="1" stop-color="' + tod.haze + '" stop-opacity=".6"/></linearGradient>' +
 '<linearGradient id="rd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + tod.street[0] + '"/><stop offset="1" stop-color="' + tod.street[1] + '"/></linearGradient>' +
 '<radialGradient id="halo"><stop offset="0" stop-color="' + tod.glow + '" stop-opacity=".42"/><stop offset="1" stop-color="' + tod.glow + '" stop-opacity="0"/></radialGradient>' +
 '<radialGradient id="vg" gradientUnits="userSpaceOnUse" cx="' + W / 2 + '" cy="' + H * .5 + '" r="' + f(Math.max(W, H) * .68) + '"><stop offset=".55" stop-color="#0A0612" stop-opacity="0"/><stop offset="1" stop-color="#0A0612" stop-opacity="' + (env.tod === 'day' ? .3 : .62) + '"/></radialGradient>' +
 '</defs><g id="world">' + envSvg +
 order.map(i => '<g id="ch' + i + '"></g>').join('') + ashs + '</g>' + (fx.vignette ? '<rect x="0" y="0" width="' + W + '" height="' + H + '" fill="url(#vg)"/>' : '') + '</svg>';

const $ = id => stage.querySelector('#' + id);
const world = $('world'), metG = $('met'), flG = $('fl'), plG = $('pl'), gm = stage.querySelector('#gm'), clouds = stage.querySelectorAll('.cl');
const starEls = stage.querySelectorAll('.st'), ashEls = stage.querySelectorAll('.ash');
const groups = cast.map((c, i) => $('ch' + i));
const dur = SCENE.duration || 20;
const camKeys = ((SCENE.camera && SCENE.camera.keys) || []).slice().sort((a, b) => a.t - b.t);
function camAt(t) {
  if (!camKeys.length) return { x: .5, zoom: 1 };
  let i = 0; for (let j = 0; j < camKeys.length; j++) if (camKeys[j].t <= t) i = j;
  const a = camKeys[i], b = camKeys[Math.min(i + 1, camKeys.length - 1)], w = b.t > a.t ? A.smooth(A.clamp((t - a.t) / (b.t - a.t), 0, 1)) : 0;
  return { x: A.lerp(a.x !== undefined ? a.x : .5, b.x !== undefined ? b.x : .5, w), zoom: A.lerp(a.zoom || 1, b.zoom || 1, w) };
}

window.renderFrame = function (t) {
  const sty = A.story(SCENE.beats || [{ t: 0, mood: 'calm', i: .2 }], dur, t), prog = A.smooth(sty.prog);
  /* lingkungan */
  if (metG) {
    const mx = met.x + W * .035 * prog, my = met.y + H * .05 * prog, sc = S * (1 + .35 * prog + .05 * Math.sin(t * 6));
    metG.setAttribute('transform', 'translate(' + f(mx) + ' ' + f(my) + ') scale(' + sc.toFixed(3) + ')');
    plG.setAttribute('transform', 'scale(' + (1 + .06 * Math.sin(t * 8)).toFixed(3) + ')');
    flG.setAttribute('opacity', (.85 + .15 * Math.sin(t * 11)).toFixed(2));
    gm.setAttribute('cx', f(mx)); gm.setAttribute('cy', f(my)); gm.setAttribute('r', f(H * .45 * (1 + .25 * prog)));
  }
  clouds.forEach((cl, i) => cl.setAttribute('transform', 'translate(' + f(Math.sin(t * .1 + i * 1.7) * W * .02) + ' 0)'));
  starEls.forEach((s, i) => s.setAttribute('opacity', (.45 + .55 * Math.sin(t * 1.5 + i * 2.1)).toFixed(2)));
  if (ashEls.length) {
    const show = Math.floor(ashEls.length * (.25 + .75 * sty.k));
    ashEls.forEach((a, i) => { const s = ashSeed[i]; a.setAttribute('cx', f(s.x + Math.sin(t * .8 + s.p) * H * .012)); a.setAttribute('cy', f(((t * s.s * H * .055 + s.p * H * .1) % (H + 20)) - 10)); a.setAttribute('opacity', i < show ? '.85' : '0'); });
  }
  /* kamera */
  const cm = camAt(t), push = ((SCENE.camera && SCENE.camera.push) || 0) * prog, zoom = cm.zoom * (1 + push);
  const shk = fx.shake ? H * .0018 * sty.k * sty.k * (SCENE.camera && SCENE.camera.shake !== undefined ? SCENE.camera.shake : 1) : 0, cy = H * .55;
  world.setAttribute('transform', 'translate(' + f(W / 2 + Math.sin(t * 31) * shk) + ' ' + f(cy + Math.sin(t * 27) * shk) + ') scale(' + zoom.toFixed(4) + ') translate(' + f(-cm.x * W) + ' ' + f(-cy) + ')');
  /* karakter */
  cast.forEach((c, i) => {
    const st = A.stateAt(c, t, sty.m), J = A.solve(c, st.pose), sc = S * c.sc;
    const px = st.xn * W + st.jit * sc, py = feet0 - c.spec.z * H * .032;
    groups[i].setAttribute('transform', 'translate(' + f(px) + ' ' + f(py) + ') scale(' + f(sc * st.face) + ' ' + f(sc) + ')');
    const halo = (c.spec.halo !== undefined ? c.spec.halo : needHalo) ? '<ellipse cx="0" cy="' + f(-c.height * .5) + '" rx="' + f(c.height * .4) + '" ry="' + f(c.height * .62) + '" fill="url(#halo)"/>' : '';
    groups[i].innerHTML = halo + drawChar(c, st, J, t, i);
  });
};
window.__READY__ = true;
if (!window.__OFFLINE__) { const t0 = performance.now(); (function loop() { window.renderFrame(((performance.now() - t0) / 1000) % dur); requestAnimationFrame(loop); })(); }
};
})();
