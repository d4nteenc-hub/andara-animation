(function (root) {
'use strict';
const A = root.Andara = {};
const D2R = Math.PI / 180;
A.clamp = (x, a, b) => Math.min(b, Math.max(a, x));
A.lerp = (a, b, w) => a + (b - a) * w;
A.smooth = x => x * x * (3 - 2 * x);
A.rng = function (seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
A.YAW = 75 * D2R;
A.view = { w: 640 };

A.hex = h => { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(x => x + x).join(''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; };
A.mix = (a, b, w) => { const x = A.hex(a), y = A.hex(b); return '#' + [0, 1, 2].map(i => Math.round(x[i] + (y[i] - x[i]) * w).toString(16).padStart(2, '0')).join(''); };
A.light = (c, w) => A.mix(c, '#FFFFFF', w);
A.dark = (c, w) => A.mix(c, '#000000', w);
A.SKIN = '#0F0F13';
A.COLORS = ['#E4572E', '#2A9D8F', '#E9C46A', '#4EA8DE', '#9B5DE5', '#8AB17D', '#F28CB1', '#355C9A', '#E6C79C', '#7AD6B0',
            '#B5523B', '#B8A1E3', '#F6E27F', '#D64550', '#3FA34D', '#F4A261', '#F1F1F1', '#9AA3AD', '#C9743A', '#5BC0BE'];
A.BOTTOMS = ['#5A6B8C', '#B8A27A', '#355C9A', '#6E7F5A', '#7C7F88', '#8C4A3A', '#5C4A7A', '#3E6B73', '#A8998A'];
A.HAIR_YOUNG = ['#6B4A2F', '#8A5A2B', '#B08A57', '#C98A3A', '#7A5230', '#A5A5A5'];
A.HAIR_ELDER = ['#D8D8D8', '#BDBDBD', '#EDEDED'];

A.BODIES = {
  man:     { leg: 1,   torso: 1,   head: 1,    shoulder: 1,   hip: 1,    limb: 1,    arm: 1,    stoop: 0 },
  woman:   { leg: 1,   torso: .93, head: .93,  shoulder: .8,  hip: 1.05, limb: .88,  arm: .9,   stoop: 0 },
  boy:     { leg: .52, torso: .68, head: 1.08, shoulder: .72, hip: .85,  limb: .85,  arm: .62,  stoop: 0 },
  girl:    { leg: .52, torso: .66, head: 1.08, shoulder: .66, hip: .85,  limb: .8,   arm: .6,   stoop: 0 },
  elder_m: { leg: .93, torso: .9,  head: .98,  shoulder: .9,  hip: .95,  limb: .85,  arm: .92,  stoop: 10 },
  elder_f: { leg: .88, torso: .86, head: .93,  shoulder: .75, hip: 1.05, limb: .78,  arm: .86,  stoop: 12 },
  teen_m:  { leg: .82, torso: .84, head: 1.02, shoulder: .86, hip: .9,   limb: .9,   arm: .83,  stoop: 0 },
  teen_f:  { leg: .8,  torso: .8,  head: 1,    shoulder: .72, hip: .95,  limb: .84,  arm: .78,  stoop: 0 }
};
A.ALIAS = { pria: 'man', cowok: 'man', bapak: 'man', ayah: 'man', dad: 'man', male: 'man', wanita: 'woman', cewek: 'woman', ibu: 'woman', mom: 'woman', female: 'woman',
  anak_cowok: 'boy', anak_laki: 'boy', anak_cewek: 'girl', anak_perempuan: 'girl', kakek: 'elder_m', nenek: 'elder_f', grandpa: 'elder_m', grandma: 'elder_f',
  remaja_cowok: 'teen_m', remaja_laki: 'teen_m', abg_cowok: 'teen_m', teen_boy: 'teen_m',
  remaja_cewek: 'teen_f', remaja_perempuan: 'teen_f', abg_cewek: 'teen_f', teen_girl: 'teen_f' };
A.FEMALE = { woman: 1, girl: 1, teen_f: 1, elder_f: 1 };
A.isFemale = t => !!A.FEMALE[A.ALIAS[t] || t];
A.hash = function (str) { let h = 2166136261; str = String(str); for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
A.hijabColor = function (top, bottom, w) {
  const o = [A.light(top, .38), A.light(top, .62), A.mix(top, '#F1E6D6', .55), A.light(bottom, .5), A.mix(top, '#9AA3AD', .45), '#F1EEE8', '#E6C79C', A.mix(bottom, '#F1EEE8', .3)];
  return o[Math.min(o.length - 1, Math.floor(w * o.length))];
};
A.BUILDS = { slim: .86, avg: 1, stocky: 1.24 };

const TYPE_DEF = {
  man:     { hair: { style: 'short' },  top: { style: 'tee' },  bottom: { style: 'pants' } },
  woman:   { hair: { style: 'long' },   top: { style: 'long' }, bottom: { style: 'pants' }, lashes: true },
  boy:     { hair: { style: 'crop' },   top: { style: 'tee' },  bottom: { style: 'shorts' } },
  girl:    { hair: { style: 'ponytail' }, top: { style: 'tee' }, bottom: { style: 'skirt' }, lashes: true },
  elder_m: { hair: { style: 'elder', color: '#D8D8D8' }, top: { style: 'long' }, bottom: { style: 'pants' } },
  elder_f: { hair: { style: 'bun', color: '#D8D8D8' },   top: { style: 'long' }, bottom: { style: 'skirt' }, lashes: true },
  teen_m:  { hair: { style: 'short' },  top: { style: 'tee' },  bottom: { style: 'pants' } },
  teen_f:  { hair: { style: 'ponytail' }, top: { style: 'tee' }, bottom: { style: 'pants' }, lashes: true }
};
const ACC_COLOR = { backpack: '#2A9D8F', bag: '#B5523B', scarf: '#E9C46A', tie: '#D64550', cane: '#8A6A3A' };
A.GLASSES = ['#E9B44C', '#C9743A', '#D64550', '#4EA8DE', '#9AA3AD', '#B8A1E3'];
const obj = (v, key) => typeof v === 'string' ? { [key]: v } : (v || {});
function norm(spec) {
  const type = A.ALIAS[spec.type] || spec.type || 'man';
  const td = TYPE_DEF[type] || TYPE_DEF.man;
  const s = { id: spec.id, type, build: spec.build || 'avg', scale: spec.scale || 1, z: spec.z || 0,
    lashes: spec.lashes !== undefined ? spec.lashes : !!td.lashes, halo: spec.halo };
  s.top = Object.assign({ style: 'tee', color: '#E4572E', accent: null }, td.top, obj(spec.top, 'color'));
  s.bottom = Object.assign({ style: 'pants', color: '#5A6B8C' }, td.bottom, obj(spec.bottom, 'color'));
  s.shoes = Object.assign({ color: '#E8E8EC' }, obj(spec.shoes, 'color'));
  s.hair = Object.assign({ style: 'short', color: '#6B4A2F' }, td.hair, obj(spec.hair, 'style'));
  let head = spec.head;
  if (head === undefined && A.FEMALE[type] && spec.role) {
    const p = spec.role === 'main' || spec.role === 'family' ? 1 : (spec.hijab !== undefined ? spec.hijab : .5);
    head = A.hash((spec.id || '') + ':hijab') < p ? 'hijab' : 'none';
  }
  s.head = Object.assign({ style: 'none', color: null }, obj(head, 'style'));
  const accC = n => n === 'glasses' ? A.GLASSES[Math.floor(A.hash((spec.id || s.top.color) + ':gl') * A.GLASSES.length)] : ACC_COLOR[n] || '#8A6A3A';
  s.acc = (spec.acc || []).map(a => typeof a === 'string' ? { name: a, color: accC(a) } : Object.assign({ color: accC(a.name) }, a));
  if (s.head.style === 'hijab') {
    s.hair = { style: 'none', color: s.hair.color };
    if (!s.head.color) s.head.color = A.hijabColor(s.top.color, s.bottom.color, A.hash((spec.id || s.top.color) + ':hc'));
    if (s.top.style === 'tee') s.top.style = 'long';
    s.top.sleeve = 'long';
    if (s.top.style === 'dress') s.top.len = 'long';
    if (s.bottom.style === 'shorts') s.bottom.style = 'pants';
    if (s.bottom.style === 'skirt') s.bottom.style = 'longskirt';
    s.cover = true;
  }
  if (!s.head.color) s.head.color = '#C0392B';
  return s;
}
let CID = 0;
A.makeChar = function (spec) {
  const s = norm(spec), B = A.BODIES[s.type] || A.BODIES.man, wb = A.BUILDS[s.build] || 1, u = s.scale;
  const c = { spec: s, B, wb, u, id: s.id || ('c' + (++CID)), sc: 1, keys: [] };
  c.legLen = 103 * B.leg * u; c.Lt = c.legLen * .49; c.Ls = c.legLen * .46; c.footH = c.legLen * .05;
  c.footLen = 12 * (.5 + .5 * B.leg) * u;
  c.torsoLen = 84 * B.torso * u; c.neck = 7 * u; c.headR = 17 * B.head * u; c.shDrop = 9 * B.torso * u;
  c.sw = 13 * B.shoulder * wb * u; c.hw = 14 * B.hip * wb * u; c.legGap = 9 * B.hip * wb * u;
  c.armW = 6.2 * B.limb * u; c.legW = 7 * B.limb * u;
  c.Lu = 29 * B.arm * u; c.Lf = 27 * B.arm * u;
  c.eyeK = (s.type === 'boy' || s.type === 'girl') ? 1.1 : (s.type === 'teen_m' || s.type === 'teen_f') ? 1.05 : 1;
  c.height = c.legLen + c.torsoLen + c.neck * .6 + c.headR * 2;
  return c;
};

A.solve = function (c, st) {
  const yaw = st.turn * A.YAW, sy = Math.sin(yaw), cy = Math.cos(yaw);
  const J = { yaw, sy, cy, c, turn: st.turn };
  J.ew = (w, d) => Math.sqrt(w * cy * w * cy + d * sy * d * sy);
  const L = { A: -1, B: 1 }, leg = {};
  for (const k of ['A', 'B']) {
    const l = L[k], a1 = st['t' + k] * D2R, a2 = st['s' + k] * D2R;
    const hx = l * c.legGap * cy, hz = l * c.legGap * sy;
    const kx = hx + c.Lt * Math.sin(a1), ky = -c.Lt * Math.cos(a1);
    leg[k] = { hx, hz, kx, ky, ax: kx + c.Ls * Math.sin(a2), ay: ky - c.Ls * Math.cos(a2) };
  }
  const hipY = -(Math.min(leg.A.ay, leg.B.ay) - c.footH) + (st.lift || 0);
  J.hipY = hipY;
  for (const k of ['A', 'B']) {
    const g = leg[k];
    J['hip' + k] = { x: g.hx, y: hipY, z: g.hz };
    J['knee' + k] = { x: g.kx, y: hipY + g.ky, z: g.hz };
    J['ankle' + k] = { x: g.ax, y: hipY + g.ay, z: g.hz };
    J['toe' + k] = { x: g.ax + c.footLen * sy, y: hipY + g.ay - c.footH * .5, z: g.hz + c.footLen * cy };
  }
  const lean = (st.lean + c.B.stoop + (st.slump || 0) * 8) * D2R, fwd = c.torsoLen * Math.sin(lean);
  J.lean = lean;
  J.base = { x: 0, y: hipY, z: 0 };
  J.top = { x: fwd * sy, y: hipY + c.torsoLen * Math.cos(lean), z: fwd * cy };
  for (const k of ['A', 'B']) {
    const l = L[k];
    const S = { x: J.top.x + l * (c.sw + c.armW * .35) * cy, y: J.top.y - c.shDrop, z: J.top.z + l * c.sw * sy };
    const ua = st['u' + k] * D2R, fa = st['f' + k] * D2R;
    const fz = st.fz || 0;
    const E = { x: S.x + c.Lu * Math.sin(ua), y: S.y - c.Lu * Math.cos(ua), z: S.z + fz * .55 };
    const H = { x: E.x + c.Lf * Math.sin(fa), y: E.y - c.Lf * Math.cos(fa), z: S.z + fz };
    J['sh' + k] = S; J['el' + k] = E; J['hand' + k] = H;
  }
  const hr = (st.hr || 0) * D2R;
  J.neckTop = { x: J.top.x, y: J.top.y + c.neck, z: J.top.z };
  J.head = { x: J.top.x + Math.sin(hr) * c.headR * .6 + (st.hs || 0), y: J.top.y + c.neck * .6 + c.headR * Math.cos(hr), z: J.top.z };
  J.hr = hr; J.hp = st.hp || 0;
  return J;
};

const Z = () => ({ turn: 0, lean: 0, tA: 0, tB: 0, sA: 0, sB: 0, uA: -7, uB: 7, fA: -3, fB: 3, hr: 0, hp: 0, hs: 0, lift: 0, sit: 0, lie: 0, carry: 0, fz: 0 });
const S = Math.sin, PI = Math.PI;
A.ACTIONS = {
  idle(t, c, o) {
    const p = Z(); p.turn = o.turn || 0; p.lean = .6 * S(t * 2.1);
    if (p.turn > .5) { p.uA = 4; p.uB = -3; p.fA = 14; p.fB = 12; } else { p.uA += S(t * 1.3) * 1.5; p.uB -= S(t * 1.3 + 1) * 1.5; }
    p.hr = S(t * .7) * 1.5; return p;
  },
  walk(t, c, o) {
    const p = Z(), ph = 2 * PI * (o.freq || 1) * t + (o.ph || 0), amp = 27, K = 42;
    for (const k of ['A', 'B']) {
      const sph = k === 'A' ? ph : ph + PI, th = amp * S(sph);
      p['t' + k] = th; p['s' + k] = th - (K * Math.max(0, Math.cos(sph)) + 5);
    }
    p.uA = -24 * S(ph); p.uB = 24 * S(ph); p.fA = p.uA + 18; p.fB = p.uB + 18;
    p.lean = 4; p.turn = 1; return p;
  },
  run(t, c, o) {
    const p = Z(), ph = 2 * PI * (o.freq || 1.6) * t + (o.ph || 0), amp = 46, K = 95;
    for (const k of ['A', 'B']) {
      const sph = k === 'A' ? ph : ph + PI, th = amp * S(sph);
      p['t' + k] = th; p['s' + k] = th - (K * Math.max(0, Math.cos(sph)) + 8);
    }
    p.uA = -52 * S(ph); p.uB = 52 * S(ph); p.fA = p.uA + 75; p.fB = p.uB + 75;
    p.lean = 14; p.turn = 1; p.lift = 7 * (.5 + .5 * Math.cos(2 * ph)); return p;
  },
  wave(t, c, o) {
    const p = Z(); p.turn = o.turn || 0; p.uB = 150 + 4 * S(t * 3); p.fB = 180 + 28 * S(t * 9); p.hr = 3; p.lean = .6 * S(t * 2); return p;
  },
  talk(t, c, o) {
    const p = Z(); p.turn = o.turn || 0;
    p.uB = 35 + 22 * S(t * 2.3 + .4); p.fB = 75 + 28 * S(t * 3.1);
    p.uA = -12 + 8 * S(t * 1.7 + 2); p.fA = -40 + 14 * S(t * 2.6);
    p.lean = .8 * S(t * 2.1); p.hr = 2 * S(t * 1.1); p.hp = 2 * S(t * 2.7); return p;
  },
  point(t, c, o) {
    const p = Z(); p.turn = o.turn || 0; const a = o.angle !== undefined ? o.angle : 85;
    p.uB = a; p.fB = a; p.lean = 2; return p;
  },
  cheer(t, c, o) {
    const p = Z(); p.turn = 0; const j = Math.abs(S(PI * 1.3 * t));
    p.uA = -155 + 8 * S(t * 7); p.fA = -170 + 14 * S(t * 7 + 1); p.uB = 155 - 8 * S(t * 7); p.fB = 170 - 14 * S(t * 7 + 1);
    p.tA = -10; p.tB = 10; p.lift = 14 * j; p.hp = 6; return p;
  },
  shield(t, c, o) {
    const p = Z(); p.turn = o.turn || 0; p.uA = -45; p.fA = 168; p.lean = .6 * S(t * 3); return p;
  },
  think(t, c, o) {
    const p = Z(); p.turn = o.turn || 0; p.uB = 55; p.fB = 160; p.hr = -4; p.hp = -2; return p;
  },
  sit(t, c, o) {
    const p = A.ACTIONS.idle(t, c, o); p.turn = 1; return p;
  },
  lie(t, c, o) {
    const p = Z(), back = A.lieBack(c), heel = c.footLen * .72 - back + 1, br = S(t * 1.4);
    const bend = (a, k) => { p['t' + k] = a; p['s' + k] = Math.asin(A.clamp((heel - c.Lt * S(a * D2R)) / c.Ls, -1, 1)) / D2R; };
    p.turn = 1; p.lie = 1; p.lean = -c.B.stoop + .7 * br;
    bend(8, 'A'); bend(20, 'B');
    p.uA = 4; p.fA = 6; p.uB = -12; p.fB = 162 + 2 * br;
    p.hs = c.headR - back; p.hp = -3; return p;
  },
  hug(t, c, o) {
    const p = Z(), down = A.clamp(-(o.reach || 0) * 2.4, 0, 1), up = A.clamp((o.reach || 0) * 2.4, 0, 1);
    p.turn = 1; p.lean = 8 + down * 22 - up * 4; p.uA = A.lerp(74, 22, down) + up * 6; p.fA = A.lerp(102, 42, down) + up * 6;
    p.uB = A.lerp(62, 14, down) + up * 6; p.fB = A.lerp(96, 36, down) + up * 6;
    p.hr = 4 + .8 * S(t * 2); p.hp = -2; return p;
  }
};
const SEATED_ARMS = { talk: 1, wave: 1, point: 1, think: 1 };
const seatOf = k => k.act === 'walk' || k.act === 'run' || k.act === 'lie' || k.act === 'hug' ? null : k.act === 'sit' ? (k.seat || 'chair') : (k.seat || null);
const itemOf = k => {
  if (!k.item || k.act === 'lie' || k.act === 'hug') return null;
  const o = typeof k.item === 'string' ? { name: k.item } : k.item, def = A.ITEMS[o.name] || A.ITEMS.box;
  return { name: A.ITEMS[o.name] ? o.name : 'box', color: o.color || def.color };
};
function sitDown(p, act, seat) {
  const ground = seat === 'ground', ua = ground ? 32 : 8, fa = ground ? 66 : 38;
  p.turn = 1; p.sit = 1; p.lift = 0; p.lean = p.lean * .5 - (ground ? 7 : 2);
  p.tA = ground ? 103 : 87; p.tB = ground ? 109 : 91; p.sA = ground ? 66 : -3; p.sB = ground ? 72 : 3;
  if (act === 'idle' || act === 'sit') { p.uA = ua; p.fA = fa; p.uB = ua + 6; p.fB = fa + 5; }
  else if (SEATED_ARMS[act]) { p.uA = ua; p.fA = fa; }
}
function holdItem(p, c) {
  const w = p.turn;
  p.uA = A.lerp(-14, 18, w); p.fA = A.lerp(12, 88, w); p.uB = A.lerp(14, 26, w); p.fB = A.lerp(-12, 94, w);
  p.fz = (1 - w) * (c.sw * .66 + 9 * c.u); p.carry = 1;
}
A.ITEMS = { box: { w: 30, h: 24, d: 24, color: '#C9955C' }, book: { w: 24, h: 28, d: 9, color: '#4EA8DE' }, ball: { w: 28, h: 28, d: 28, color: '#E4572E' } };
A.itemAt = function (c, J, name) {
  const def = A.ITEMS[name] || A.ITEMS.box, k = c.Lu / 29, a = J.handA, b = J.handB;
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 + def.h * k * .12, z: (a.z + b.z) / 2, w: def.w * k, h: def.h * k, d: def.d * k };
};
A.seatDims = function (c) {
  const top = c.Ls + c.footH - c.legW * .95;
  return { top, back: -c.hw * 1.25, front: c.Lt * .62, thick: 5 * c.u, rail: top + c.torsoLen * .6 };
};
A.seatedSkirt = function (c, J, long) {
  const kx = (J.kneeA.x + J.kneeB.x) / 2, ky = (J.kneeA.y + J.kneeB.y) / 2, ax = (J.ankleA.x + J.ankleB.x) / 2, ay = (J.ankleA.y + J.ankleB.y) / 2;
  const p = c.legW * 1.1, hy = J.hipY, back = -c.hw * .95;
  if (!long) {
    const ex = kx * .8, ey = hy + (ky - hy) * .8;
    return [[back, hy + 8 * c.u], [ex + p * .3, ey + p], [ex + p * .3, ey - p], [back, hy - p]];
  }
  return [[back, hy + 8 * c.u], [kx + p * .5, ky + p], [ax + p * 1.2, ay + c.footH], [Math.min(ax, kx) - p * 3.4, ay + c.footH], [Math.min(ax, kx) - p * 2.4, hy - p * 1.3], [back, hy - p]];
};
A.lieBack = c => {
  const sy = Math.sin(A.YAW), cy = Math.cos(A.YAW), w = (a, d) => Math.sqrt(a * a * cy * cy + d * d * sy * sy);
  return Math.max(w(c.sw, c.sw * .64), w(c.hw, c.hw * .64));
};
A.lieShift = (c, J, L) => ({ x: (J.head.y + c.headR) * .5 * L, y: (A.lieBack(c) + 2) * L });
A.ACTION_NAMES = Object.keys(A.ACTIONS);

A.MOODS = {
  calm:     { eye: 0,   bs: 0,    bl: 0,   mo: 0,  sm: .15,  sw: 0, tr: 0, sl: 0, cl: 0 },
  happy:    { eye: .15, bs: -.15, bl: .25, mo: .15, sm: 1,   sw: 0, tr: 0, sl: 0, cl: 0 },
  laugh:    { eye: 0,   bs: -.2,  bl: .3,  mo: 1,  sm: 1,    sw: 0, tr: 0, sl: 0, cl: 0 },
  sad:      { eye: -.15, bs: 1,   bl: -.1, mo: 0,  sm: -1,   sw: 0, tr: 0, sl: 1, cl: 0 },
  angry:    { eye: .1,  bs: -1,   bl: -.3, mo: .25, sm: -.6, sw: 0, tr: 0, sl: 0, cl: 0 },
  surprise: { eye: 1,   bs: 0,    bl: 1,   mo: .7, sm: 0,    sw: 0, tr: 0, sl: 0, cl: 0 },
  alert:    { eye: .4,  bs: .45,  bl: .3,  mo: .15, sm: 0,   sw: 0, tr: .15, sl: 0, cl: 0 },
  fear:     { eye: .8,  bs: 1,    bl: .4,  mo: .6, sm: -.3,  sw: .6, tr: .6, sl: 0, cl: 0 },
  shock:    { eye: 1,   bs: 1,    bl: .8,  mo: 1,  sm: -.2,  sw: 1, tr: 1, sl: 0, cl: 0 },
  grim:     { eye: .1,  bs: -.4,  bl: -.1, mo: 0,  sm: -.5,  sw: 0, tr: 0, sl: 0, cl: 0 },
  deadpan:  { eye: .25, bs: 0,    bl: .2,  mo: 0,  sm: 0,    sw: 0, tr: 0, sl: 0, cl: 0 },
  tired:    { eye: -.5, bs: .5,   bl: -.3, mo: 0,  sm: -.2,  sw: 0, tr: 0, sl: .6, cl: 0 },
  humor:    { eye: .2,  bs: -.2,  bl: .4,  mo: .5, sm: 1,    sw: 0, tr: 0, sl: 0, cl: 0 },
  sleep:    { eye: 0,   bs: -.1,  bl: -.4, mo: .2, sm: 0,    sw: 0, tr: 0, sl: 0, cl: 1 }
};
A.mixMood = (a, b, w) => { const o = {}; for (const k in a) o[k] = A.lerp(a[k], b[k], w); return o; };

A.story = function (beats, duration, t) {
  let idx = 0; for (let j = 0; j < beats.length; j++) if (beats[j].t <= t) idx = j;
  const cur = beats[idx], prev = beats[Math.max(0, idx - 1)];
  const w = idx === 0 ? 1 : A.smooth(A.clamp((t - cur.t) / 1.4, 0, 1));
  const m = A.mixMood(A.MOODS[prev.mood] || A.MOODS.calm, A.MOODS[cur.mood] || A.MOODS.calm, w);
  return { m, k: A.lerp(prev.i, cur.i, w), prog: A.clamp(t / duration, 0, 1), mood: cur.mood };
};

const SPEED = { walk: .085, run: .22 };
A.prepTrack = function (c, keys) {
  const ks = (keys && keys.length ? keys : [{ t: 0, act: 'idle' }]).map(k => Object.assign({}, k)).sort((a, b) => a.t - b.t);
  let x = ks[0].x !== undefined ? ks[0].x : .5, face = ks[0].face || 1, mood = 'calm', prev = null;
  ks.forEach(k => {
    k.act = k.act || 'idle';
    if (k.x !== undefined) k.x0 = k.x;
    else if (prev && prev.dur > 0 && k.t < prev.t + prev.dur) k.x0 = A.lerp(prev.x0, prev.x1, A.clamp((k.t - prev.t) / prev.dur, 0, 1));
    else k.x0 = x;
    k.x1 = k.to !== undefined ? k.to : k.x0;
    const dx = k.x1 - k.x0;
    if (!k.dur) k.dur = dx !== 0 ? Math.abs(dx) / (SPEED[k.act] || .12) : 0;
    k.face = k.face || (dx !== 0 ? Math.sign(dx) : face);
    const given = k.mood;
    k.mood = given || (k.act === 'lie' ? 'sleep' : mood);
    x = k.x1; face = k.face; mood = given || mood; prev = k;
  });
  c.keys = ks; return c;
};
function poseOf(c, k, ta) {
  const o = Object.assign({}, k);
  if ((k.act === 'walk' || k.act === 'run') && o.freq === undefined) {
    const dxu = Math.abs(k.x1 - k.x0) * A.view.w / (c.sc || 1);
    if (dxu > 0 && k.dur > 0) o.freq = A.clamp(dxu / k.dur / ((k.act === 'run' ? 2.9 : 1.75) * c.legLen), .35, 3);
  }
  const p = (A.ACTIONS[k.act] || A.ACTIONS.idle)(ta, c, o), seat = seatOf(k);
  if (seat) sitDown(p, k.act, seat);
  if (itemOf(k)) holdItem(p, c);
  return p;
}
A.hugGap = (a, b) => { const d = A.clamp(Math.abs(a.height - b.height) / 70, 0, 1); return (a.headR + b.headR) * A.lerp(.95, .7, d) + (a.torsoLen + b.torsoLen) * A.lerp(.15, .09, d); };
A.prepCast = function (cast, tracks, scaled) {
  tracks = tracks || {};
  cast.forEach(c => A.prepTrack(c, tracks[c.id]));
  const byId = {}; cast.forEach(c => { byId[c.id] = c; });
  const xAt = (c, t) => { let k = c.keys[0]; for (const q of c.keys) if (q.t <= t) k = q; return k.dur > 0 ? A.lerp(k.x0, k.x1, A.clamp((t - k.t) / k.dur, 0, 1)) : k.x0; };
  const plans = cast.map((c, ci) => c.keys.map(k => {
    const o = k.act === 'hug' ? byId[k.with] : null; if (!o || o === c) return null;
    const me = xAt(c, k.t), other = xAt(o, k.t), dir = Math.sign(other - me) || (cast.indexOf(o) > ci ? 1 : -1);
    const mutual = o.keys.some(q => q.act === 'hug' && q.with === c.id && Math.abs(q.t - k.t) < 1.5);
    const gap = A.hugGap(c, o) * (scaled ? c.sc : 1) / A.view.w;
    const to = mutual ? (me + other) / 2 - dir * gap / 2 : other - dir * gap;
    return { x: me, to, face: dir, dur: Math.max(.4, Math.abs(to - me) / .25), reach: (o.height - c.height) / c.height };
  }));
  cast.forEach((c, i) => {
    if (!plans[i].some(Boolean)) return;
    const raw = tracks[c.id].slice().sort((a, b) => a.t - b.t);
    A.prepTrack(c, raw.map((k, j) => Object.assign({}, k, plans[i][j] || {})));
  });
  return cast;
};
A.stateAt = function (c, t, bm) {
  const ks = c.keys; let i = 0;
  for (let j = 0; j < ks.length; j++) if (ks[j].t <= t) i = j;
  const cur = ks[i], prev = ks[Math.max(0, i - 1)], ta = t - cur.t;
  const w = i === 0 ? 1 : A.smooth(A.clamp(ta / .4, 0, 1));
  const pc = poseOf(c, cur, ta), pp = i === 0 ? pc : poseOf(c, prev, t - prev.t), pose = {};
  for (const k in pc) pose[k] = A.lerp(pp[k], pc[k], w);
  const mood = k => k.mood === 'beats' ? (bm || A.MOODS.calm) : (A.MOODS[k.mood] || A.MOODS.calm);
  const m = A.mixMood(mood(prev), mood(cur), i === 0 ? 1 : A.smooth(A.clamp(ta / .5, 0, 1)));
  pose.slump = m.sl; pose.hp = (pose.hp || 0) - m.sl * 10;
  const mv = cur.dur > 0 ? A.clamp(ta / cur.dur, 0, 1) : 1;
  return { xn: A.lerp(cur.x0, cur.x1, mv), face: cur.face, pose, m, look: cur.look || null, act: cur.act,
           seat: seatOf(cur) || seatOf(prev), item: itemOf(cur) || itemOf(prev),
           jit: Math.sin(t * 45 + c.u * 7) * .6 * m.tr, moving: cur.dur > 0 && mv < 1 };
};

A.TOD = {
  dusk: { dark: false, sky: [[0, '#0C0E2E'], [.30, '#2A2358'], [.52, '#6B3A72'], [.72, '#C5545C'], [.88, '#F18B55'], [1, '#FFBC73']],
          far: '#8A4A76', mid: '#4C2A5B', near: '#1B1230', win: .55, street: ['#4A2A47', '#120B1C'], side: '#2E1E3D', haze: '#FFB071', glow: '#FF9A5C',
          stars: 1, glowK: .9, cloudDark: '#4A2660', cloudWarm: '#FF9A5C', fog: 0xE9805A, ground: 0x2E2745, lane: '#E8B76A', light: { kind: 'sun', x: .78, y: .6 } },
  day:  { dark: false, sky: [[0, '#3E86D6'], [.45, '#7DB6EA'], [.8, '#BFE0F5'], [1, '#EAF6FF']],
          far: '#A9C0DB', mid: '#8AA3C2', near: '#56688A', win: 0, street: ['#6B7480', '#3A414B'], side: '#8C95A1', haze: '#EAF6FF', glow: '#FFF2C2',
          stars: 0, glowK: .22, cloudDark: '#FFFFFF', cloudWarm: '#DCEBFA', fog: 0xBFE0F5, ground: 0x4A525C, lane: '#F4E7B0', light: { kind: 'sun', x: .8, y: .2 } },
  night:{ dark: true, sky: [[0, '#050714'], [.5, '#0C1233'], [1, '#26336E']],
          far: '#27356B', mid: '#1B2550', near: '#0E1330', win: .6, street: ['#1E2542', '#080B16'], side: '#232B4C', haze: '#3C4C94', glow: '#7F9BFF',
          stars: 1, glowK: .55, cloudDark: '#18214A', cloudWarm: '#4A5CB0', fog: 0x2A3770, ground: 0x151B33, lane: '#C9C27A', light: { kind: 'moon', x: .75, y: .22 } },
  overcast: { dark: false, sky: [[0, '#59616B'], [.6, '#8A939E'], [1, '#B7BEC6']],
          far: '#9AA3AF', mid: '#77818E', near: '#434B57', win: .12, street: ['#5A6068', '#2B3036'], side: '#6E7580', haze: '#B7BEC6', glow: '#D6DCE3',
          stars: 0, glowK: 0, cloudDark: '#6F7885', cloudWarm: '#C7CED6', fog: 0xB7BEC6, ground: 0x3A4048, lane: '#D9D9C0', light: { kind: 'none', x: .5, y: .2 } }
};

A.autoCast = function (n, seed, opts) {
  opts = opts || {}; const r = A.rng(seed || 1), pick = a => a[Math.floor(r() * a.length)], chance = p => r() < p;
  const types = opts.types || ['man', 'woman', 'teen_m', 'teen_f', 'boy', 'girl', 'elder_m', 'elder_f'];
  const hj = opts.hijab !== undefined ? A.clamp(+opts.hijab, 0, 1) : .5;
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const tops = shuffle(A.COLORS), out = [];
  for (let i = 0; i < n; i++) {
    const type = A.ALIAS[types[i % types.length]] || types[i % types.length], topC = tops[i % tops.length];
    let botC = pick(A.BOTTOMS); if (botC === topC) botC = A.BOTTOMS[0];
    const sp = { id: opts.prefix ? opts.prefix + (i + 1) : 'p' + (i + 1), type, top: { color: topC }, bottom: { color: botC }, acc: [], z: opts.z ? opts.z[i % opts.z.length] : 0 };
    sp.build = pick(['slim', 'avg', 'avg', 'stocky']); sp.scale = +(.94 + r() * .12).toFixed(2);
    sp.shoes = { color: pick(['#E8E8EC', '#C9743A', '#9AA3AD', '#E9C46A', '#5BC0BE']) };
    const young = () => pick(A.HAIR_YOUNG), elder = () => pick(A.HAIR_ELDER);
    const hijab = A.FEMALE[type] ? r() < hj : false;
    if (type === 'man') {
      sp.top.style = pick(['tee', 'long', 'hoodie']); sp.bottom.style = chance(.15) ? 'shorts' : 'pants';
      sp.hair = { style: pick(['short', 'crop', 'short']), color: young() }; if (chance(.25)) sp.head = chance(.5) ? 'cap' : 'beanie';
      if (chance(.04)) sp.acc.push('glasses'); if (chance(.15)) sp.acc.push('backpack'); if (sp.top.style === 'long' && chance(.2)) sp.acc.push('tie');
    } else if (type === 'woman') {
      sp.top.style = pick(['long', 'tee', 'dress']); sp.bottom.style = chance(.4) ? 'skirt' : 'pants';
      sp.hair = { style: pick(['long', 'bun', 'ponytail', 'short']), color: young() };
      if (chance(.3)) sp.acc.push('bag'); if (chance(.03)) sp.acc.push('glasses'); if (chance(.15)) sp.acc.push('scarf');
    } else if (type === 'teen_m') {
      sp.top.style = pick(['tee', 'hoodie', 'long']); sp.bottom.style = chance(.3) ? 'shorts' : 'pants';
      sp.hair = { style: pick(['short', 'crop', 'afro']), color: young() }; if (chance(.2)) sp.head = 'cap';
      if (chance(.45)) sp.acc.push('backpack'); if (chance(.03)) sp.acc.push('glasses');
    } else if (type === 'teen_f') {
      sp.top.style = pick(['tee', 'long', 'hoodie', 'dress']); sp.bottom.style = chance(.4) ? 'skirt' : 'pants';
      sp.hair = { style: pick(['long', 'ponytail', 'bun', 'short']), color: young() };
      if (chance(.35)) sp.acc.push('backpack'); else if (chance(.3)) sp.acc.push('bag'); if (chance(.03)) sp.acc.push('glasses');
    } else if (type === 'boy') {
      sp.top.style = pick(['tee', 'hoodie']); sp.bottom.style = chance(.6) ? 'shorts' : 'pants';
      sp.hair = { style: pick(['crop', 'short', 'afro']), color: young() }; if (chance(.2)) sp.head = 'cap'; if (chance(.5)) sp.acc.push('backpack');
    } else if (type === 'girl') {
      sp.top.style = pick(['tee', 'dress', 'long']); sp.bottom.style = chance(.6) ? 'skirt' : 'pants';
      sp.hair = { style: pick(['ponytail', 'long', 'bun']), color: young() }; if (!hijab && chance(.1)) sp.head = 'beanie'; if (chance(.4)) sp.acc.push('backpack');
    } else if (type === 'elder_m') {
      sp.top.style = pick(['long', 'tee']); sp.hair = { style: 'elder', color: elder() }; if (chance(.3)) sp.head = 'peci';
      if (chance(.5)) sp.acc.push('cane'); if (chance(.06)) sp.acc.push('glasses');
    } else {
      sp.top.style = pick(['long', 'dress']); sp.bottom.style = chance(.6) ? 'skirt' : 'pants';
      sp.hair = { style: 'bun', color: elder() };
      if (chance(.4)) sp.acc.push('cane'); if (chance(.06)) sp.acc.push('glasses'); if (chance(.2)) sp.acc.push('bag');
    }
    if (A.FEMALE[type]) {
      if (hijab) sp.head = { style: 'hijab', color: A.hijabColor(topC, botC, r()) };
      else if (!sp.head) sp.head = 'none';
    }
    out.push(sp);
  }
  return out;
};
})(typeof window !== 'undefined' ? window : globalThis);
