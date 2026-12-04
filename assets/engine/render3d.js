(function () {
const A = window.Andara, D2R = Math.PI / 180;

A.start = function (SCENE) {
  const go = () => run(SCENE);
  if (window.THREE) go();
  else { const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'; s.onload = go; document.head.appendChild(s); }
};

function run(SCENE) {
const stage = document.getElementById('stage'), W = stage.clientWidth || 380, H = stage.clientHeight || 400, aspect = W / H;
const K = .01385, D0 = 8.04, WORLD_H = 400 * K;
A.view.w = 400 * aspect;
const V = (x, y, z) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0);
const env = Object.assign({ type: 'city', tod: 'dusk', seed: 7, clouds: true, ash: false }, SCENE.env || {});
const fx = Object.assign({ shake: true, vignette: true, meteor: null }, SCENE.fx || {});
const tod = A.TOD[env.tod] || A.TOD.dusk, rand = A.rng(env.seed);
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(tod.fog, 14, 80);
const cam = new THREE.PerspectiveCamera(38, aspect, .1, 140);
const ren = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
ren.setSize(W, H); ren.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); ren.setClearColor(new THREE.Color(tod.sky[0][1]));
stage.insertBefore(ren.domElement, stage.firstChild);

const gm = new THREE.DataTexture(new Uint8Array([90, 170, 255]), 3, 1, THREE.LuminanceFormat);
gm.minFilter = gm.magFilter = THREE.NearestFilter; gm.needsUpdate = true;
const toon = c => new THREE.MeshToonMaterial({ color: new THREE.Color(c), gradientMap: gm });
const basic = (c, o) => new THREE.MeshBasicMaterial(Object.assign({ color: new THREE.Color(c) }, o || {}));
const hexNum = h => parseInt(h.replace('#', ''), 16);

const skyC = document.createElement('canvas'); skyC.width = 2; skyC.height = 512;
const sx = skyC.getContext('2d'), sg = sx.createLinearGradient(0, 0, 0, 512);
tod.sky.forEach(s => sg.addColorStop(s[0], s[1])); sx.fillStyle = sg; sx.fillRect(0, 0, 2, 512);
const SKY_Z = -45, SKY_H = 34;
const sky = new THREE.Mesh(new THREE.PlaneGeometry(220, SKY_H), basic(0xffffff, { map: new THREE.CanvasTexture(skyC), fog: false })); sky.position.set(0, SKY_H / 2, SKY_Z); scene.add(sky);
const skyTop = new THREE.Mesh(new THREE.PlaneGeometry(220, 90), basic(tod.sky[0][1], { fog: false })); skyTop.position.set(0, SKY_H + 45 - .2, SKY_Z); scene.add(skyTop);
if (tod.stars) { const sp = []; for (let i = 0; i < 80; i++) sp.push((rand() - .5) * 100, 8 + rand() * 20, SKY_Z + .2); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); scene.add(new THREE.Points(g, new THREE.PointsMaterial({ size: .22, color: 0xffffff, fog: false }))); }

const baseCam = new THREE.PerspectiveCamera(38, aspect, .1, 140);
const camY0 = .34, lookY0 = 1.9; baseCam.position.set(0, camY0, D0); baseCam.lookAt(0, lookY0, 0); baseCam.updateMatrixWorld(); baseCam.updateProjectionMatrix();
function onScreen(obj, fx_, fy_, z) { const ray = V(fx_ * 2 - 1, -(fy_ * 2 - 1), .5).unproject(baseCam).sub(baseCam.position).normalize(); const tt = (z - baseCam.position.z) / ray.z; obj.position.copy(baseCam.position).addScaledVector(ray, tt); }

function streakTex(r, g, b, a) { const c = document.createElement('canvas'); c.width = 256; c.height = 32; const x = c.getContext('2d'); x.scale(1, .125); const gr = x.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(' + r + ',' + g + ',' + b + ',' + a + ')'); gr.addColorStop(1, 'rgba(' + r + ',' + g + ',' + b + ',0)'); x.fillStyle = gr; x.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(c); }
const rgb = h => A.hex(h);
const clouds = [];
if (env.clouds) {
  const dk = rgb(tod.cloudDark), wm = rgb(tod.cloudWarm), dkS = streakTex(dk[0], dk[1], dk[2], env.tod === 'day' ? .95 : .85), wmS = streakTex(wm[0], wm[1], wm[2], .6);
  [[.66, .39, .27, 1], [.26, .50, .24, .9], [.82, .30, .15, .6], [.5, .2, .2, .6]].forEach((s, i) => {
    const w = s[2] * 2 * 5.5 * aspect * 8, d = new THREE.Mesh(new THREE.PlaneGeometry(w, w * .09), new THREE.MeshBasicMaterial({ map: dkS, transparent: true, depthWrite: false, fog: false }));
    onScreen(d, s[0], s[1] * .78, SKY_Z + .5); d.position.z = SKY_Z + .5 + i * .01; scene.add(d);
    const u = new THREE.Mesh(new THREE.PlaneGeometry(w * .85, w * .035), new THREE.MeshBasicMaterial({ map: wmS, transparent: true, depthWrite: false, fog: false }));
    u.position.set(d.position.x, d.position.y - w * .03, d.position.z + .005); scene.add(u); clouds.push([d, u, d.position.x, i]);
  });
}
const glowC = document.createElement('canvas'); glowC.width = glowC.height = 128;
const gx = glowC.getContext('2d'), gg = gx.createRadialGradient(64, 64, 0, 64, 64, 64), gl = rgb(tod.glow);
gg.addColorStop(0, 'rgba(255,230,170,1)'); gg.addColorStop(.3, 'rgba(' + gl[0] + ',' + gl[1] + ',' + gl[2] + ',.45)'); gg.addColorStop(1, 'rgba(' + gl[0] + ',' + gl[1] + ',' + gl[2] + ',0)');
gx.fillStyle = gg; gx.fillRect(0, 0, 128, 128);
const glowTex = new THREE.CanvasTexture(glowC);
const el = env.light || {}, lcfg = { kind: el.kind || tod.light.kind, x: el.x !== undefined ? el.x : tod.light.x, y: el.y !== undefined ? el.y : tod.light.y }, lkind = lcfg.kind;
const lightObj = new THREE.Group(); scene.add(lightObj);
const lightGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false }));
lightGlow.scale.set(34, 34, 1); lightGlow.material.opacity = tod.glowK; lightGlow.renderOrder = 5; lightObj.add(lightGlow);
onScreen(lightObj, lcfg.x, lcfg.y * .78, SKY_Z + 1);
if (lkind === 'none') lightGlow.visible = false;
if (lkind === 'sun') { const d = new THREE.Mesh(new THREE.CircleGeometry(2.6, 28), basic(0xFFF3C4, { fog: false, transparent: true })); d.renderOrder = 6; lightObj.add(d); }
if (lkind === 'moon') { const d = new THREE.Mesh(new THREE.CircleGeometry(2.3, 28), basic(0xEEF2FF, { fog: false, transparent: true })); d.renderOrder = 6; lightObj.add(d); }
let meteor = null;
if (fx.meteor) {
  const M = new THREE.Group(); scene.add(M);
  const mg = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false })); mg.scale.set(34, 34, 1); M.add(mg);
  const cc = document.createElement('canvas'); cc.width = cc.height = 128; const cx2 = cc.getContext('2d'), cg = cx2.createRadialGradient(64, 64, 0, 64, 64, 62);
  [[0, '#FFF7D6'], [.28, '#FFE09A'], [.55, '#FFA84F'], [.82, '#FF7F3F'], [1, 'rgba(255,110,60,0)']].forEach(q => cg.addColorStop(q[0], q[1])); cx2.fillStyle = cg; cx2.beginPath(); cx2.arc(64, 64, 62, 0, 7); cx2.fill();
  const core = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cc), transparent: true, fog: false })); core.scale.set(5, 5, 1); M.add(core);
  const dir = V(-.85, .5, 0).normalize();
  const tt = inner => { const c = document.createElement('canvas'); c.width = 256; c.height = 64; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 256, 0); g.addColorStop(0, inner ? 'rgba(255,240,190,.95)' : 'rgba(255,170,90,.85)'); g.addColorStop(.5, inner ? 'rgba(255,200,120,.45)' : 'rgba(255,120,70,.35)'); g.addColorStop(1, 'rgba(255,100,60,0)'); x.fillStyle = g; x.beginPath(); const m = inner ? 20 : 4; x.moveTo(0, m); x.lineTo(256, 32); x.lineTo(0, 64 - m); x.closePath(); x.fill(); return new THREE.CanvasTexture(c); };
  const trails = [false, true].map(inn => { const m = new THREE.Mesh(new THREE.PlaneGeometry(44, inn ? 3.4 : 5.6), new THREE.MeshBasicMaterial({ map: tt(inn), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); m.rotation.z = Math.atan2(dir.y, dir.x); m.position.copy(dir).multiplyScalar(22); M.add(m); return m; });
  meteor = { M, mg, trails, fx: fx.meteor.x !== undefined ? fx.meteor.x : .2, fy: fx.meteor.y !== undefined ? fx.meteor.y : .19 };
}

const groundCol = A.mix(tod.street[0], tod.street[1], .55);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(220, 100), basic(groundCol)); ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0, -40); scene.add(ground);
if (env.type === 'city') for (let i = -10; i <= 10; i++) { const d = new THREE.Mesh(new THREE.BoxGeometry(1.2, .01, .12), basic(tod.lane)); d.position.set(i * 2.4, .01, 4.4); scene.add(d); }
else { const fg = new THREE.Mesh(new THREE.PlaneGeometry(26, 9), new THREE.MeshBasicMaterial({ map: glowTex, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false, opacity: .35 })); fg.rotation.x = -Math.PI / 2; fg.position.set(0, .02, -2); scene.add(fg); }

function winTex(bg, litProb, palette, unlit, seed) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), r = A.rng(seed);
  x.fillStyle = bg; x.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = r() < litProb ? palette[(r() * palette.length) | 0] : unlit; x.fillRect(i * 16 + 4, j * 16 + 3, 8, 10); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.NearestFilter; t.minFilter = THREE.LinearMipmapLinearFilter; return t;
}
function city(zBase, count, base, minH, maxH, gapHalf, wMin, wMax, antenna, bgc) {
  for (let i = 0; i < count; i++) {
    const x = -50 + i * (100 / count) + rand() * 1.0; if (Math.abs(x) < gapHalf) continue;
    const w = wMin + rand() * (wMax - wMin), h = minH + Math.pow(rand(), 1.4) * (maxH - minH), z = zBase - rand() * 3;
    const t = base.clone(); t.needsUpdate = true; t.repeat.set(Math.max(1, w / 2), Math.max(1, h / 3));
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 2), new THREE.MeshBasicMaterial({ map: t })); b.position.set(x, h / 2, z); scene.add(b);
    if (antenna && rand() > .72) { const a = new THREE.Mesh(new THREE.BoxGeometry(.07, h * .22 + .5, .07), basic(bgc)); a.position.set(x + (rand() - .5) * w * .5, h + (h * .22 + .5) / 2, z); scene.add(a); }
  }
}
if (env.type === 'city') {
  const wp = tod.win > .05 ? ['#FFC76B', '#FFE3A3', '#FFB35A'] : ['#9DB3CC', '#B7C8DB'], wl = tod.win > .05 ? tod.win * .6 : .25;
  city(-9, 36, winTex(tod.near, wl, wp, A.mix(tod.near, '#FFFFFF', .06), 11), 2.2, 6.4, 3.0, 1.0, 2.2, true, tod.near);
  city(-18, 40, winTex(tod.mid, wl * .8, wp, A.mix(tod.mid, '#FFFFFF', .06), 12), 3.0, 8.0, 1.6, 1.2, 2.6, true, tod.mid);
  city(-29, 46, winTex(tod.far, wl * .45, wp, A.mix(tod.far, '#FFFFFF', .05), 13), 4.0, 9.5, 0, 1.4, 3.0, false, tod.far);
}

const AMB = .6, DIR = .4;
scene.add(new THREE.AmbientLight(hexNum(A.mix('#FFFFFF', tod.haze, .06)), AMB));
const dl = new THREE.DirectionalLight(hexNum(A.mix('#FFFFFF', tod.glow, .1)), DIR); dl.position.set(-5, 6, 5); scene.add(dl);

let ash = null; const NASH = 120, ashSeed = [];
if (env.ash || fx.ash) {
  const arr = new Float32Array(NASH * 3); for (let i = 0; i < NASH; i++) ashSeed.push({ x: (rand() - .5) * 14, z: -4 + rand() * 9, s: .5 + rand() * .9, p: rand() * 10 });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(arr, 3)); scene.add(new THREE.Points(g, new THREE.PointsMaterial({ size: .07, color: 0xFFB36B, fog: false, transparent: true, opacity: .85 }))); ash = { arr, g };
}

const _d = V(0, 0, 0);
function place(m, a, b) { _d.subVectors(b, a); const L = _d.length(); m.position.copy(a).addScaledVector(_d, .5); m.scale.y = Math.max(L, 1e-4); if (L > 1e-7) m.quaternion.setFromUnitVectors(UP, _d.multiplyScalar(1 / L)); }
const lerpV = (a, b, w) => V(a.x + (b.x - a.x) * w, a.y + (b.y - a.y) * w, a.z + (b.z - a.z) * w);
const cylM = (r, m, parent) => { const s = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 12), m); parent.add(s); return s; };
const ballM = (r, m, parent, sc) => { const s = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), m); if (sc) s.scale.set(sc[0], sc[1], sc[2]); parent.add(s); return s; };

function buildChar(c) {
  const sp = c.spec, G = new THREE.Group(), u = c.u, R = {}, SKm = toon(A.SKIN), has = n => sp.acc.find(a => a.name === n), dress = sp.top.style === 'dress';
  scene.add(G);
  for (const k of ['A', 'B']) {
    R['th' + k] = cylM(c.legW * .5 * K, SKm, G); R['sh' + k] = cylM(c.legW * .5 * K, SKm, G);
    const lc = dress ? sp.top.color : sp.bottom.color, pc = toon(k === 'A' ? A.dark(lc, .08) : lc);
    R['pt' + k] = cylM(c.legW * .95 * K, pc, G); R['ps' + k] = cylM(c.legW * .9 * K, pc, G);
    R['shoe' + k] = ballM(1, toon(k === 'A' ? A.dark(sp.shoes.color, .1) : sp.shoes.color), G);
    const topc = toon(k === 'A' ? A.dark(sp.top.color, .12) : sp.top.color);
    R['ua' + k] = cylM(c.armW * .5 * K, SKm, G); R['fa' + k] = cylM(c.armW * .5 * K, SKm, G);
    R['su' + k] = cylM(c.armW * .88 * K, topc, G); R['sf' + k] = cylM(c.armW * .82 * K, topc, G);
    R['bsh' + k] = ballM(c.armW * .88 * K, topc, G); R['bel' + k] = ballM(c.armW * .56 * K, SKm, G); R['bha' + k] = ballM(c.armW * .9 * K, SKm, G);
  }
  const bodyG = new THREE.Group(); G.add(bodyG); const leanG = new THREE.Group(); bodyG.add(leanG); R.bodyG = bodyG; R.leanG = leanG;
  const dep = c.sw * .66 * K;
  const tor = new THREE.Mesh(new THREE.CylinderGeometry(c.sw * K, c.hw * K, c.torsoLen * K, 20), toon(sp.top.color)); tor.position.y = c.torsoLen * K / 2; tor.scale.z = .66; leanG.add(tor);
  if (!dress && (sp.bottom.style === 'pants' || sp.bottom.style === 'shorts')) { const pb = new THREE.Mesh(new THREE.CylinderGeometry(c.hw * 1.02 * K, c.hw * 1.04 * K, 14 * u * K, 20), toon(sp.bottom.color)); pb.position.y = 6 * u * K; pb.scale.z = .66; leanG.add(pb); }
  if (sp.top.accent) { const rr = c.sw * .96 * K, ac = new THREE.Mesh(new THREE.CylinderGeometry(rr, rr, 6 * u * K, 20), toon(sp.top.accent)); ac.position.y = c.torsoLen * .7 * K; ac.scale.z = .67; leanG.add(ac); }
  if (sp.top.style === 'hoodie') ballM(1, toon(A.dark(sp.top.color, .12)), leanG, [c.sw * .95 * K, 6 * u * K, 7 * u * K]).position.set(0, c.torsoLen * K, -3 * u * K);
  const neck = cylM(c.armW * .6 * K, SKm, leanG); neck.position.y = (c.torsoLen + c.neck * .5) * K; neck.scale.y = c.neck * K * 1.8;
  const bp = has('backpack'); if (bp) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(c.sw * 2.4 * K, c.torsoLen * .62 * K, 13 * u * K), toon(bp.color)); b.position.set(0, (c.torsoLen * .69 - 4 * u) * K, -(dep + 7 * u * K)); leanG.add(b); R.pack = [b];
    [-1, 1].forEach(s => { const st = new THREE.Mesh(new THREE.BoxGeometry(3 * u * K, c.torsoLen * .6 * K, 1.6 * K), toon(A.dark(bp.color, .25))); st.position.set(s * c.sw * .55 * K, (c.torsoLen * .66) * K, dep + .5 * K); leanG.add(st); R.pack.push(st); });
  }
  const tie = has('tie'); if (tie) { const t = new THREE.Mesh(new THREE.BoxGeometry(5 * u * K, 28 * u * K, 1.4 * K), toon(tie.color)); t.position.set(0, (c.torsoLen - 18 * u) * K, dep + .9 * K); leanG.add(t); }
  const scf = has('scarf'); if (scf) { const t = new THREE.Mesh(new THREE.TorusGeometry(c.sw * .52 * K, c.armW * .8 * K, 8, 18), toon(scf.color)); t.rotation.x = Math.PI / 2; t.position.y = (c.torsoLen + 1) * K; t.scale.set(1, 1.15, 1); leanG.add(t); const tl = new THREE.Mesh(new THREE.BoxGeometry(5 * u * K, 22 * u * K, 2 * K), toon(A.dark(scf.color, .12))); tl.position.set(c.sw * .4 * K, (c.torsoLen - 10 * u) * K, dep + 2 * K); leanG.add(tl); }
  const bag = has('bag'); if (bag) { const bx = new THREE.Mesh(new THREE.BoxGeometry(16 * u * K, 15 * u * K, 8 * u * K), toon(bag.color)); bx.position.set(c.hw * 1.05 * K + 4 * u * K, 8 * u * K, 0); leanG.add(bx); const a = V(-c.sw * .8 * K, (c.torsoLen - 8 * u) * K, dep + 1.2 * K), b = V(c.hw * 1.05 * K, 12 * u * K, dep + 1.2 * K), s = cylM(1.3 * K, toon(A.dark(bag.color, .2)), leanG); place(s, a, b); }
  const longSk = dress ? sp.top.len === 'long' : sp.bottom.style === 'longskirt', shortSleeve = (sp.top.style === 'tee' || dress) && sp.top.sleeve !== 'long';
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(c.hw * .98 * K, c.hw * 1.6 * K, 1, 28), toon(dress ? sp.top.color : sp.bottom.color)); skirt.visible = !longSk && (dress || sp.bottom.style === 'skirt'); bodyG.add(skirt); R.skirt = skirt;
  if (longSk) {
    const N = 28, pos = new Float32Array(3 * (N + 1) * 3), idx = [];
    for (let j = 0; j < 2; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + N + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx);
    const mt = toon(dress ? sp.top.color : sp.bottom.color); mt.side = THREE.DoubleSide;
    const lm = new THREE.Mesh(g, mt); lm.frustumCulled = false; G.add(lm); R.long = { g, pos, N, mesh: lm };
  }
  if (has('cane')) { R.cane = cylM(1.7 * u * K, toon(has('cane').color), G); R.crook = ballM(3.2 * u * K, toon(has('cane').color), G); }
  const r = c.headR * K, k17 = r / 17, head = new THREE.Group(); G.add(head); R.head = head;
  ballM(r * (sp.head.style === 'hijab' ? .98 : 1), SKm, head);
  const hcol = toon(sp.hair.color), wcol = toon(sp.head.color), hs = sp.hair.style, ws = sp.head.style;
  const capM = (m, RR, y0, parent) => { const s = new THREE.Mesh(new THREE.SphereGeometry(RR, 24, 16, 0, Math.PI * 2, 0, Math.acos(A.clamp(-y0, -1, 1))), m); (parent || head).add(s); return s; };
  if (hs === 'short') capM(hcol, r * 1.07, -.45); if (hs === 'crop') capM(hcol, r * 1.06, -.58); if (hs === 'long' || hs === 'ponytail') capM(hcol, r * 1.07, -.45);
  if (hs === 'bun') { capM(hcol, r * 1.07, -.5); ballM(r * .42, hcol, head).position.set(0, r * 1.18, -.1 * r); }
  if (hs === 'afro') ballM(r * 1.3, hcol, head).position.set(0, r * .3, -r * .55);
  if (hs === 'long') ballM(1, hcol, head, [r * 1.05, r * 1.45, r * .9]).position.set(0, -r * .85, -r * .4);
  if (hs === 'ponytail') { const p = ballM(1, hcol, head, [r * .3, r * .75, r * .3]); p.position.set(r * .78, -r * .2, -r * .6); p.rotation.z = -.2; }
  if (hs === 'elder') { capM(hcol, r * 1.06, -.68); [-1, 1].forEach(s => ballM(1, hcol, head, [r * .2, r * .38, r * .32]).position.set(s * r * .96, -r * .05, -r * .05)); }
  if (ws === 'cap') { capM(wcol, r * 1.08, -.3); const br = ballM(1, toon(A.dark(sp.head.color, .12)), head, [r * .95, r * .07, r * .7]); br.position.set(0, r * .3, r * .72); }
  if (ws === 'beanie') { capM(wcol, r * 1.09, -.12); const bn = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.0, r * 1.0, r * .22, 24, 1, true), toon(A.dark(sp.head.color, .2))); bn.position.y = r * .1; head.add(bn); }
  if (ws === 'peci') { const pc = new THREE.Mesh(new THREE.CylinderGeometry(r * .78, r * .9, r * .8, 22), wcol); pc.position.y = r * .9; head.add(pc); const bd = new THREE.Mesh(new THREE.TorusGeometry(r * .9, r * .06, 6, 22), basic(0xD8B26A)); bd.rotation.x = Math.PI / 2; bd.position.y = r * .5; head.add(bd); }
  if (ws === 'hijab') {
    ballM(r * 1.22, wcol, head).position.set(0, r * .08, -r * .5);
    const hTop = r * .2, hBot = -(c.neck * .6 * K + r + c.torsoLen * .25 * K), dr = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.02, Math.max(c.sw * K, r * .95) * 1.16, hTop - hBot, 24), wcol);
    dr.position.set(0, (hTop + hBot) / 2, -r * .3); dr.scale.z = .82; head.add(dr);
    const hem = new THREE.Mesh(new THREE.TorusGeometry(Math.max(c.sw * K, r * .95) * 1.1, r * .05, 6, 28, Math.PI * .7), toon(A.dark(sp.head.color, .18))); hem.rotation.set(Math.PI / 2 - .25, 0, Math.PI * .15); hem.position.set(0, hBot + r * .28, -r * .3); hem.scale.y = .82; head.add(hem);
    const band = new THREE.Mesh(new THREE.TorusGeometry(r * .93, r * .13, 8, 28, Math.PI), wcol); band.position.y = r * .1; band.scale.z = .9; head.add(band);
  }
  const zS = (x, y) => Math.sqrt(Math.max(.0001, r * r - x * x - y * y));
  const onFace = (o, x, y, lift, rz) => { const z = Math.sqrt(Math.max(r * r * .08, r * r - x * x - y * y)), n = Math.hypot(x, y, z); o.position.set(x / n * (r + lift), y / n * (r + lift), z / n * (r + lift)); o.rotation.set(-Math.asin(y / n), Math.atan2(x, z), rz || 0); };
  const W1 = basic(0xffffff), B1 = basic(0x0d0d10);
  const eyes = new THREE.Group(); head.add(eyes); const whites = [], pupils = [], brows = [], lashes = [];
  [-1, 1].forEach(s => {
    whites.push(ballM(1, basic(0xffffff), eyes)); pupils.push(ballM(1, basic(0x0d0d10), eyes));
    const b = new THREE.Mesh(new THREE.BoxGeometry(8.8 * k17, 2.4 * k17, 1.2 * k17), W1); b.rotation.order = 'YXZ'; head.add(b); brows.push(b);
    if (sp.lashes) { const l1 = new THREE.Mesh(new THREE.BoxGeometry(1, 1.15 * k17, .8 * k17), W1), l2 = l1.clone(); l1.rotation.order = l2.rotation.order = 'YXZ'; head.add(l1); head.add(l2); lashes.push([l1, l2, s]); }
  });
  const mouth = new THREE.Group(); mouth.rotation.order = 'YXZ'; head.add(mouth);
  const disc = (half, m, zz) => { const d = new THREE.Mesh(half ? new THREE.CircleGeometry(1, 24, Math.PI, Math.PI) : new THREE.CircleGeometry(1, 28), m); d.position.z = zz; mouth.add(d); return d; };
  const ovW = disc(false, W1, 0), ovB = disc(false, B1, .15 * k17), dW = disc(true, W1, 0), dB = disc(true, B1, .15 * k17);
  const smile = []; for (let i = 0; i < 7; i++) { const sg = new THREE.Mesh(new THREE.BoxGeometry(1, 2.1 * k17, .8 * k17), W1); mouth.add(sg); smile.push(sg); }
  const sweat = ballM(1, basic(0xBFE6FF, { transparent: true }), head, [2.6 * k17, 3.8 * k17, 1.6 * k17]);
  const glass = has('glasses'); const gl2 = [];
  const frx = 6.3 * c.eyeK * k17, fry = 7.4 * c.eyeK * k17;
  if (glass) {
    const gm = basic(glass.color), R2 = r + 1.3 * k17, ey0 = -.12 * r, ex0 = 7 * k17, ty = ey0 + fry * .22;
    const on = (x, y) => new THREE.Vector3(x, y, Math.sqrt(Math.max(r * r * .02, R2 * R2 - x * x - y * y)));
    const tube = (pts, closed) => { const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, closed), closed ? 56 : 16, .75 * k17, 6, closed), gm); head.add(m); gl2.push(m); };
    const seg = (a, b, n) => { const o = []; for (let q = 0; q <= n; q++) o.push(on(A.lerp(a[0], b[0], q / n), A.lerp(a[1], b[1], q / n))); return o; };
    [-1, 1].forEach(sd => {
      const ring = []; for (let q = 0; q < 40; q++) { const a = q / 40 * Math.PI * 2; ring.push(on(sd * ex0 + Math.cos(a) * frx, ey0 + Math.sin(a) * fry)); }
      tube(ring, true);
      tube(seg([sd * (ex0 + frx * .98), ty], [sd * R2 * .97, ty + fry * .1], 8), false);
    });
    tube(seg([-(ex0 - frx * .96), ty], [ex0 - frx * .96, ty], 4), false);
  }
  let halo = null;
  if (tod.dark || sp.halo) { halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false, opacity: .45 })); halo.scale.set(c.height * K * 1.5, c.height * K * 1.9, 1); halo.position.set(0, c.height * K * .5, -.5); G.add(halo); }

  const seats = {}, items = {}, drapes = {};
  const boxM = (w, h, d, mat, parent, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w * K, h * K, d * K), mat); m.position.set(x * K, y * K, z * K); parent.add(m); return m; };
  function makeSeat(kind) {
    const g = new THREE.Group(), d = A.seatDims(c), wood = toon('#9A6A43'), shade = toon(A.dark('#9A6A43', .22)), zw = c.hw * 1.25, leg = 4.2 * u;
    const mid = (d.back + d.front) / 2, len = d.front - d.back;
    boxM(len, d.thick, zw * 2, wood, g, mid, d.top - d.thick / 2, 0);
    [-1, 1].forEach(s => {
      boxM(leg, d.top, leg, shade, g, d.front - leg, d.top / 2, s * (zw - leg));
      boxM(leg, kind === 'chair' ? d.rail : d.top, leg, shade, g, d.back + leg, (kind === 'chair' ? d.rail : d.top) / 2, s * (zw - leg));
    });
    if (kind === 'chair') boxM(leg, c.torsoLen * .2, zw * 2, wood, g, d.back + leg, d.rail - c.torsoLen * .1, 0);
    G.add(g); return g;
  }
  function makeItem(name, color) {
    const g = new THREE.Group(), def = A.ITEMS[name] || A.ITEMS.box, k = c.Lu / 29, w = def.w * k, h = def.h * k, d = def.d * k;
    if (name === 'ball') {
      ballM(h / 2 * K, toon(color), g);
      const band = new THREE.Mesh(new THREE.TorusGeometry(h / 2 * K, h * .045 * K, 8, 28), basic(0xffffff)); band.rotation.x = Math.PI / 2 + .35; g.add(band);
    } else {
      boxM(w, h, d, toon(color), g, 0, 0, 0);
      if (name === 'book') boxM(2 * u, h * .84, d + 1, toon(A.light(color, .55)), g, -w * .3, 0, 0);
      else { boxM(w * .2, h + 1, d + 1, toon(A.light(color, .35)), g, 0, 0, 0); boxM(w + 1, 1.6 * u, d + 1, toon(A.dark(color, .25)), g, 0, h * .22, 0); }
    }
    G.add(g); return g;
  }
  function makeDrape(J, long) {
    const sh = new THREE.Shape(); A.seatedSkirt(c, J, long).forEach((p, i) => sh[i ? 'lineTo' : 'moveTo'](p[0] * K, p[1] * K));
    const depth = (c.legGap + c.legW * 1.15) * 2 * K, m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false }), toon(dress ? sp.top.color : sp.bottom.color));
    m.position.z = -depth / 2; G.add(m); return m;
  }

  function update(J, st, t, idx) {
    const m = st.m, P = p => V(p.x * K, p.y * K, p.z * K), yaw = J.yaw;
    const seated = !!st.seat && st.pose.sit > .5, lying = st.pose.lie > .5, holding = !!st.item && st.pose.carry > .5;
    const skirted = longSk || dress || sp.bottom.style === 'skirt', shortSeat = seated && skirted && !longSk;
    const pantsOn = longSk || shortSeat || (!dress && (sp.bottom.style === 'pants' || sp.bottom.style === 'shorts'));
    const seatKey = st.seat && st.seat !== 'ground' && st.pose.sit > .05 ? st.seat : null;
    if (seatKey && !seats[seatKey]) seats[seatKey] = makeSeat(seatKey);
    for (const key in seats) seats[key].visible = key === seatKey;
    const drapeKey = seated && skirted && st.pose.sit > .98 ? st.seat : null;
    if (drapeKey && !drapes[drapeKey]) drapes[drapeKey] = makeDrape(J, longSk);
    for (const key in drapes) drapes[key].visible = key === drapeKey;
    const itemKey = holding ? st.item.name + st.item.color : null;
    if (itemKey && !items[itemKey]) items[itemKey] = makeItem(st.item.name, st.item.color);
    for (const key in items) items[key].visible = key === itemKey;
    if (itemKey) { const it = A.itemAt(c, J, st.item.name); items[itemKey].position.set(it.x * K, it.y * K, it.z * K); items[itemKey].rotation.y = J.yaw * (st.item.name === 'book' ? .4 : 1); }
    if (halo) { const w = c.height * K * 1.5, h = c.height * K * 1.9; halo.scale.set(lying ? h : w, lying ? w : h, 1); }
    for (const k of ['A', 'B']) {
      const hip = P(J['hip' + k]), kn = P(J['knee' + k]), an = P(J['ankle' + k]), toe = P(J['toe' + k]);
      place(R['th' + k], hip, kn); place(R['sh' + k], kn, an);
      const full = longSk || (!dress && sp.bottom.style === 'pants');
      R['pt' + k].scale.x = R['pt' + k].scale.z = shortSeat ? 1.3 : 1;
      R['pt' + k].visible = pantsOn; R['ps' + k].visible = pantsOn && full;
      if (pantsOn) { place(R['pt' + k], hip, !full ? lerpV(hip, kn, .8) : kn); if (full) place(R['ps' + k], kn, lerpV(kn, an, sp.cover ? 1 : .86)); }
      const sh = R['shoe' + k], rx = c.footLen * (.95 + .25 * J.turn) * K, ry = 5.5 * (.6 + .4 * c.B.leg) * u * K;
      sh.position.set((an.x + toe.x) / 2 + (1 - J.turn) * (k === 'A' ? -1 : 1) * 1.2 * K, an.y - c.footH * K + ry * .9, (an.z + toe.z) / 2 + 1.5 * K * (1 - J.turn));
      sh.scale.set(ry * 1.5, ry, rx * 1.05); sh.rotation.y = yaw;
      const S_ = P(J['sh' + k]), E = P(J['el' + k]), Hd = P(J['hand' + k]);
      place(R['ua' + k], S_, E); place(R['fa' + k], E, Hd);
      const tee = shortSleeve;
      R['bsh' + k].position.copy(S_); R['bel' + k].position.copy(E); R['bha' + k].position.copy(Hd);
      place(R['su' + k], S_, tee ? lerpV(S_, E, dress ? .35 : .62) : E);
      R['sf' + k].visible = !tee; if (!tee) place(R['sf' + k], E, lerpV(E, Hd, .9));
      R['bel' + k].visible = !tee ? false : true;
    }
    bodyG.position.set(J.base.x * K, J.hipY * K, 0); bodyG.rotation.y = yaw; leanG.rotation.x = J.lean;
    if (R.long) R.long.mesh.visible = !(seated && skirted);
    if (R.long && R.long.mesh.visible) {
      const L_ = R.long, N = L_.N, xs = [], zs = [];
      for (const q of ['A', 'B']) for (const nm of ['knee', 'ankle']) { xs.push(J[nm + q].x); zs.push(Math.abs(J[nm + q].z)); }
      const pad = c.legW * .9, hl = Math.min(-c.hw * 1.35, Math.min.apply(null, xs) - pad), hr = Math.max(c.hw * 1.35, Math.max.apply(null, xs) + pad);
      const yt = J.hipY + 6 * u, yh = Math.min(J.ankleA.y, J.ankleB.y) + c.legLen * .05, sway = Math.sin(t * 2 + idx) * 1.2 * u;
      const rings = [[0, yt, c.hw * 1.0, c.hw * .72, true], [0, 0, 0, 0, false], [(hl + hr) / 2 + sway, yh, (hr - hl) / 2, Math.max(c.hw * 1.05, Math.max.apply(null, zs) + c.legW * 1.2), false]];
      rings[1] = [rings[2][0] * .5, (yt + yh) / 2, (rings[0][2] + rings[2][2]) * .52, (rings[0][3] + rings[2][3]) * .52, false];
      const cyw = Math.cos(yaw), syw = Math.sin(yaw);
      rings.forEach((rg, j) => {
        for (let i = 0; i <= N; i++) {
          const th = i / N * Math.PI * 2, cs = Math.cos(th), sn = Math.sin(th), e = j ? .6 : 1, lx0 = Math.sign(cs) * Math.pow(Math.abs(cs), e) * rg[2], lz0 = Math.sign(sn) * Math.pow(Math.abs(sn), e) * rg[3], o = 3 * (j * (N + 1) + i);
          const x = rg[4] ? lx0 * cyw + lz0 * syw : lx0, z = rg[4] ? -lx0 * syw + lz0 * cyw : lz0;
          L_.pos[o] = (rg[0] + x) * K; L_.pos[o + 1] = rg[1] * K; L_.pos[o + 2] = z * K;
        }
      });
      L_.g.attributes.position.needsUpdate = true; L_.g.computeVertexNormals();
    }
    skirt.visible = !longSk && (dress || sp.bottom.style === 'skirt') && !seated;
    if (skirt.visible) { const drop = c.legLen * (sp.type.startsWith('elder') ? .52 : .44) * K; skirt.scale.set(1, drop, 1); skirt.position.y = -drop / 2 + 6 * K; skirt.scale.z = 1; }
    if (R.pack) R.pack.forEach(q => { q.visible = !lying; });
    if (R.cane) R.cane.visible = R.crook.visible = !lying && !holding;
    if (R.cane) { const h = P(J.handB), gnd = V(h.x + 3 * K, 0, h.z); place(R.cane, gnd, h); R.crook.position.set(h.x, h.y + 1 * K, h.z); }
    const hp = P(J.head); head.position.copy(hp); head.rotation.set(-J.hp * D2R * .5, yaw * .6, -J.hr);
    const ey = -.12 * r, ex = 7 * k17, blink = Math.min(1 - .9 * m.cl, ((t + idx * 1.3) % 4.6) > 4.48 ? .1 : 1);
    const rx = Math.min(4.8 * (1 + .12 * m.eye) * c.eyeK * k17, glass ? frx * .78 : 1e9), ry = Math.min(5.8 * (1 + .2 * m.eye) * c.eyeK * k17, glass ? fry * .8 : 1e9) * blink, lk = st.look || [0, 0];
    [-1, 1].forEach((s, i) => {
      const w = whites[i], p = pupils[i], x = s * ex;
      w.position.set(x, ey, zS(x, ey) * .98); w.scale.set(rx, Math.max(ry, .0005), rx * .45);
      const pdx = A.clamp(lk[0] * 1.8 * k17, -rx * .55, rx * .55), pdy = A.clamp(lk[1] * 1.8 * k17, -ry * .5, ry * .5), pr = 2.2 * k17 * (1 + .1 * m.eye);
      p.visible = blink > .5; p.position.set(x + pdx, ey + pdy, w.position.z + rx * .45); p.scale.set(pr, pr, pr * .6);
      const yo = ey + ((glass ? 10.2 : 8.2) + 1.5 * m.eye + 3 * m.bl) * k17, yi = yo + 5.5 * m.bs * k17, cxb = x + s * .8 * k17, cyb = (yo + yi) / 2, br = brows[i];
      onFace(br, cxb, cyb, 1.4 * k17, -s * Math.atan2(yi - yo, 8.8 * k17));
      if (lashes[i]) [[lashes[i][0], .62, 2.3], [lashes[i][1], .18, 1.9]].forEach(([l, th, L]) => { const px = x + s * rx * Math.cos(th), py = ey + Math.max(ry, .6 * k17) * Math.sin(th), dx = s * Math.cos(th + .35), dy = Math.sin(th + .35); l.scale.x = L * k17; onFace(l, px + dx * L * k17 * .45, py + dy * L * k17 * .45, 0, Math.atan2(dy, dx)); l.position.z = w.position.z + .2 * k17; });
    });
    const my = -11 * k17, rw = 4.8 * k17, st2 = .9 * k17;
    const dshape = m.mo > .3 && m.sm > .4, oval = !dshape && m.mo > .12;
    onFace(mouth, 0, my, .5 * k17);
    dW.visible = dB.visible = dshape; ovW.visible = ovB.visible = oval; smile.forEach(q => { q.visible = !dshape && !oval; });
    if (dshape) { const dp = (3 + 7 * m.mo) * k17, hw2 = rw * 1.1; dW.position.y = st2; dW.scale.set(hw2 + st2, dp + 2 * st2, 1); dB.position.y = -st2; dB.scale.set(Math.max(.001, hw2 - st2), Math.max(.001, dp - 2 * st2), 1); }
    else if (oval) { const ox = rw * (1 - .3 * m.mo) * (1 + .3 * Math.max(0, m.sm)), oy = (.6 + 3.2 * m.mo) * k17; ovW.position.y = ovB.position.y = -1.5 * k17; ovW.scale.set(ox + st2, oy + st2, 1); ovB.scale.set(Math.max(.001, ox - st2), Math.max(.001, oy - st2), 1); }
    else {
      const cyq = -m.sm * 5.5 * k17, pt = u2 => [(-1 + 2 * u2) * rw, 2 * (1 - u2) * u2 * cyq];
      smile.forEach((q, i) => { const a = pt(i / 7), b = pt((i + 1) / 7), dx = b[0] - a[0], dy = b[1] - a[1]; q.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0); q.scale.x = Math.hypot(dx, dy) + 1.2 * k17; q.rotation.z = Math.atan2(dy, dx); });
    }
    sweat.visible = m.sw > .02; if (sweat.visible) { const w = ((t * .45) + idx * .31) % 1, sx2 = 14.5 * k17, sy2 = (10 - w * 14) * k17; sweat.position.set(sx2, sy2, zS(sx2, sy2)); sweat.material.opacity = m.sw * Math.sin(w * Math.PI); }
  }
  return { G, update, c };
}

const cast = (SCENE.cast || []).map(sp => A.makeChar(sp));
cast.forEach(c => { c.sc = 1 / (1 + c.spec.z * .18); });
A.prepCast(cast, SCENE.tracks, false);
const chars = cast.map(buildChar);
const dur = SCENE.duration || 20, camKeys = ((SCENE.camera && SCENE.camera.keys) || []).slice().sort((a, b) => a.t - b.t);
function camAt(t) {
  if (!camKeys.length) return { x: .5, zoom: 1 };
  let i = 0; for (let j = 0; j < camKeys.length; j++) if (camKeys[j].t <= t) i = j;
  const a = camKeys[i], b = camKeys[Math.min(i + 1, camKeys.length - 1)], w = b.t > a.t ? A.smooth(A.clamp((t - a.t) / (b.t - a.t), 0, 1)) : 0;
  return { x: A.lerp(a.x !== undefined ? a.x : .5, b.x !== undefined ? b.x : .5, w), zoom: A.lerp(a.zoom || 1, b.zoom || 1, w) };
}

window.renderFrame = function (t) {
  const sty = A.story(SCENE.beats || [{ t: 0, mood: 'calm', i: .2 }], dur, t), prog = A.smooth(sty.prog);
  if (meteor) { onScreen(meteor.M, meteor.fx + .035 * prog, (meteor.fy + .05 * prog) * 1, SKY_Z + 2); meteor.M.scale.setScalar(1 + .35 * prog + .05 * Math.sin(t * 6)); meteor.mg.material.opacity = .85 + .15 * Math.sin(t * 5); meteor.trails[0].material.opacity = .8 + .2 * Math.sin(t * 9); meteor.trails[1].material.opacity = .85 + .15 * Math.sin(t * 13); }
  clouds.forEach(cl => { const dx = Math.sin(t * .1 + cl[3] * 1.7) * 2.5; cl[0].position.x = cl[2] + dx; cl[1].position.x = cl[2] + dx; });
  if (ash) { const show = Math.floor(NASH * (.25 + .75 * sty.k)); ash.g.setDrawRange(0, show); for (let i = 0; i < NASH; i++) { const a = ashSeed[i]; ash.arr[i * 3] = a.x + Math.sin(t * .8 + a.p) * .25; ash.arr[i * 3 + 1] = 9 - ((t * a.s + a.p) % 10); ash.arr[i * 3 + 2] = a.z; } ash.g.attributes.position.needsUpdate = true; }
  dl.intensity = DIR + (fx.meteor ? .1 * sty.k * Math.sin(t * 9) : 0);
  const cm = camAt(t), push = ((SCENE.camera && SCENE.camera.push) || 0) * prog, zoom = Math.max(1, cm.zoom * (1 + push));
  const shk = fx.shake ? Math.min(.1, .02 * sty.k * sty.k * (SCENE.camera && SCENE.camera.shake !== undefined ? SCENE.camera.shake : 1)) : 0;
  const cx = (A.clamp(cm.x, .5 / zoom, 1 - .5 / zoom) - .5) * WORLD_H * aspect + Math.sin(t * 31) * shk, cy = camY0 + Math.sin(t * 27) * shk;
  cam.position.set(cx, cy, D0 / zoom); cam.lookAt(cx, lookY0, 0);
  chars.forEach((ch, i) => {
    const c = ch.c, st = A.stateAt(c, t, sty.m), J = A.solve(c, st.pose);
    const lie = st.pose.lie || 0, ls = A.lieShift(c, J, lie);
    ch.G.position.set((st.xn - .5) * WORLD_H * aspect + st.jit * K + ls.x * K * st.face, ls.y * K, -c.spec.z * 1.45); ch.G.scale.x = st.face;
    ch.G.rotation.z = Math.PI / 2 * lie * st.face;
    ch.update(J, st, t, i);
  });
  ren.render(scene, cam);
};
window.__READY__ = true;
if (!window.__OFFLINE__) { const c0 = performance.now(); (function loop() { window.renderFrame(((performance.now() - c0) / 1000) % dur); requestAnimationFrame(loop); })(); }
}
})();
