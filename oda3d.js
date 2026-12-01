// Project Silent · Steam kapsamı · bölme konseptleri (three.js 0.160, PS1 havası, düşük poligon)
// Oda koordinatı: x = boy (−5 kıç … +5 baş), y = yükseklik (zemin −1.5), z = derinlik (arka duvar −2.6, ön açık)
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const canvas = document.getElementById("cv");
const view = document.getElementById("view");
const hsLayer = document.getElementById("hs");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false });
renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
const PIX = 2; // düşük çözünürlük, büyütülmüş piksel

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0d0c0a);
scene.fog = new THREE.Fog(0x0d0c0a, 13, 24);
const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 60);
const controls = new OrbitControls(camera, canvas);
Object.assign(controls, { enableDamping: true, dampingFactor: .08, minDistance: 2.2, maxDistance: 15, minPolarAngle: .7, maxPolarAngle: 1.8, minAzimuthAngle: -1.0, maxAzimuthAngle: 1.0, enablePan: false });

const L = 10, R = 2.6, FY = -1.5;
let root = null, anims = [], hotspots = [], running = false, t0 = performance.now();
const HOME = { pos: new THREE.Vector3(-3.0, 2.3, 10.4), tgt: new THREE.Vector3(.2, -.15, -.8) };
let tween = null;

// ---------- malzemeler ----------
const mats = {};
function M(c, o = {}) {
  const k = c + JSON.stringify(o);
  if (!mats[k]) mats[k] = new THREE.MeshStandardMaterial({ color: c, flatShading: true, roughness: o.r ?? .85, metalness: o.m ?? .15, emissive: o.e ?? 0, emissiveIntensity: o.ei ?? 1, side: o.side ?? THREE.FrontSide, transparent: !!o.op, opacity: o.op ?? 1 });
  return mats[k];
}
const C = { olive: 0x5f6a4c, oliveD: 0x444b33, cream: 0xbdb391, steel: 0x76705f, steelD: 0x48463e, brass: 0xb0802f, red: 0x8f2a20, rust: 0x7a4a2a, black: 0x1d1c19, wood: 0x6b4a2a, bed: 0x8c8366, blueP: 0x3a5f8a, yellowP: 0xb08a22 };
const BR = { m: .6, r: .4 };

// ---------- yardımcılar ----------
function add(o, p = [0, 0, 0], r = [0, 0, 0], parent = root) { o.position.set(...p); o.rotation.set(...r); parent.add(o); return o; }
function box(w, h, d, c, p, r, o) { return add(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M(c, o)), p, r); }
function cyl(rt, rb, h, c, p, r, seg = 10, o) { return add(new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), M(c, o)), p, r); }
function sph(rad, c, p, o) { return add(new THREE.Mesh(new THREE.SphereGeometry(rad, 8, 6), M(c, o)), p); }
function plane(w, h, mat, p, r) { return add(new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat), p, r); }
function tube(pts, rad, c, o, seg = 40, parent) {
  const curve = new THREE.CatmullRomCurve3(pts.map(q => new THREE.Vector3(...q)), false, "catmullrom", .1);
  add(new THREE.Mesh(new THREE.TubeGeometry(curve, seg, rad, 6), M(c, o)), [0, 0, 0], [0, 0, 0], parent);
  return curve;
}
function canvasTex(w, h, draw) {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h; const x = cv.getContext("2d"); draw(x, w, h);
  const t = new THREE.CanvasTexture(cv); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace; t.userData = { cv, x }; return t;
}
function texMat(t, o = {}) { return new THREE.MeshStandardMaterial({ map: t, flatShading: true, roughness: o.r ?? .9, emissive: o.e ? 0xffffff : 0, emissiveMap: o.e ? t : null, emissiveIntensity: o.e ?? 0, side: THREE.DoubleSide }); }
function sign(lines, w = 1.2, h = .45, bg = "#c9bb94", fg = "#8a1f17") {
  const t = canvasTex(192, Math.max(24, Math.round(192 * h / w)), (x, W, H) => {
    x.fillStyle = bg; x.fillRect(0, 0, W, H); x.strokeStyle = fg; x.lineWidth = 3; x.strokeRect(3, 3, W - 6, H - 6);
    x.fillStyle = fg; x.textAlign = "center"; x.textBaseline = "middle";
    lines.forEach((s, i) => { x.font = `bold ${i ? 13 : Math.min(24, H * .55)}px Impact, Arial`; x.fillText(s, W / 2, H * (lines.length === 1 ? .52 : (i ? .76 : .4))); });
  });
  return texMat(t);
}
function wheel(rad, c, p, r, spokes = 3) {
  const g = new THREE.Group(); add(g, p, r);
  g.add(new THREE.Mesh(new THREE.TorusGeometry(rad, rad * .12, 5, 16), M(c, { m: .4, r: .5 })));
  for (let i = 0; i < spokes; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(rad * 2, rad * .1, rad * .1), M(c)); s.rotation.z = i * Math.PI / spokes; g.add(s); }
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(rad * .2, rad * .2, rad * .3, 8), M(C.black)).rotateX(Math.PI / 2));
  return g;
}
function gauge(p, r = [0, 0, 0], s = .22) {
  const g = new THREE.Group(); add(g, p, r);
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(s, s, .08, 14), M(C.brass, BR)).rotateX(Math.PI / 2));
  const f = new THREE.Mesh(new THREE.CircleGeometry(s * .82, 14), M(0xe8dcb8, { e: 0x2a2418 })); f.position.z = .045; g.add(f);
  const n = new THREE.Mesh(new THREE.BoxGeometry(s * .7, .02, .01), M(C.red)); n.position.set(s * .25, 0, .05); g.add(n);
  const ph = Math.random() * 6; anims.push(t => n.rotation.z = Math.sin(t * .7 + ph) * .3 + .4);
  return g;
}
function lamp(p, color = 0xffc070, I = 6, dist = 7) {
  cyl(.03, .03, .3, C.black, [p[0], p[1] + .2, p[2]]);
  cyl(.05, .26, .2, C.oliveD, p, [0, 0, 0], 8);
  for (const dy of [-.14, -.24]) add(new THREE.Mesh(new THREE.TorusGeometry(.14, .012, 3, 8), M(C.black)), [p[0], p[1] + dy, p[2]], [Math.PI / 2, 0, 0]);
  const b = sph(.09, color, [p[0], p[1] - .16, p[2]], { e: color, ei: 1.6 });
  const l = new THREE.PointLight(color, I, dist, 1.5); l.position.set(p[0], p[1] - .4, p[2]); root.add(l);
  return { bulb: b, light: l };
}
function keyLight(p, tgt, color = 0xffd9a0, I = 30, ang = .7) {
  const s = new THREE.SpotLight(color, I, 14, ang, .6, 1.4); s.position.set(...p); s.target.position.set(...tgt);
  s.castShadow = true; s.shadow.mapSize.set(512, 512); s.shadow.bias = -.002; root.add(s); root.add(s.target); return s;
}
function crew(p, ry = 0, col = 0xc0392b, pose = 0, phones = false) {
  const g = new THREE.Group(); add(g, p, [0, ry, 0]);
  const dy = pose * .32;
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(.24, .6, 3, 8), M(0x5a5f45)); body.position.y = .8 - dy; g.add(body);
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(.255, .255, .07, 8), M(0x2a2820)); belt.position.y = .62 - dy; g.add(belt);
  const head = new THREE.Mesh(new THREE.SphereGeometry(.2, 8, 6), M(0x3b3d30)); head.position.y = 1.45 - dy; g.add(head);
  const mask = new THREE.Mesh(new THREE.BoxGeometry(.24, .12, .1), M(0x1a1c1a, { r: .3 })); mask.position.set(0, 1.44 - dy, .18); g.add(mask);
  const hose = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .35, 5), M(0x1a1c1a)); hose.position.set(0, 1.22 - dy, .22); hose.rotation.x = .3; g.add(hose);
  const band = new THREE.Mesh(new THREE.TorusGeometry(.2, .045, 4, 10), M(col, { e: col, ei: .5 })); band.position.y = 1.34 - dy; band.rotation.x = Math.PI / 2; g.add(band);
  for (const sx of [-.3, .3]) { const arm = new THREE.Mesh(new THREE.CapsuleGeometry(.07, .45, 2, 5), M(0x555a40)); arm.position.set(sx, .9 - dy, .12); arm.rotation.x = -.7; g.add(arm); }
  if (pose) { for (const sx of [-.13, .13]) { const th = new THREE.Mesh(new THREE.BoxGeometry(.15, .15, .5), M(0x4a4e38)); th.position.set(sx, .5, .2); g.add(th); const sh = new THREE.Mesh(new THREE.BoxGeometry(.14, .5, .15), M(0x4a4e38)); sh.position.set(sx, .25, .45); g.add(sh); } }
  else for (const sx of [-.13, .13]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(.15, .55, .17), M(0x4a4e38)); leg.position.set(sx, .27, 0); g.add(leg); }
  if (phones) { const hp = new THREE.Mesh(new THREE.TorusGeometry(.23, .03, 4, 10, Math.PI), M(C.black)); hp.position.y = 1.47 - dy; hp.rotation.y = Math.PI / 2; g.add(hp); for (const sx of [-.22, .22]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, .07, 8), M(C.black)); c.rotation.z = Math.PI / 2; c.position.set(sx, 1.45 - dy, 0); g.add(c); } }
  const ph = Math.random() * 6; anims.push(t => g.position.y = p[1] + Math.sin(t * 1.6 + ph) * .012);
  return g;
}
function hot(label, p, cam) { hotspots.push({ label, v: new THREE.Vector3(...p), cam: cam ? new THREE.Vector3(...cam) : null }); }
function torpedo(p, r = [0, 0, Math.PI / 2], len = 3.2, parent = root) {
  const g = new THREE.Group(); add(g, p, r, parent);
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(.27, .27, len, 12), M(0x4a5a42, { r: .5, m: .35 })));
  const n = new THREE.Mesh(new THREE.SphereGeometry(.27, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), M(0x4a5a42, { r: .5, m: .35 })); n.position.y = len / 2; g.add(n);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(.28, .28, .1, 12), M(C.red)); band.position.y = len / 2 - .35; g.add(band);
  const band2 = new THREE.Mesh(new THREE.CylinderGeometry(.28, .28, .05, 12), M(0xc9bb94)); band2.position.y = -len / 2 + .5; g.add(band2);
  const tail = new THREE.Mesh(new THREE.CylinderGeometry(.27, .12, .4, 12), M(0x3a4434)); tail.position.y = -len / 2 - .2; g.add(tail);
  for (let i = 0; i < 4; i++) { const f = new THREE.Mesh(new THREE.BoxGeometry(.03, .3, .45), M(C.steelD)); f.position.y = -len / 2 - .2; f.rotation.y = i * Math.PI / 2; g.add(f); }
  const prop = new THREE.Mesh(new THREE.BoxGeometry(.5, .04, .08), M(C.brass, BR)); prop.position.y = -len / 2 - .42; g.add(prop);
  return g;
}
function wallPos(th, rr = R - .1) { return [rr * Math.sin(th), rr * Math.cos(th)]; } // [y, z]
function blinkLamp(p, c = 0xff3a2a, speed = 2) { const s = sph(.07, c, p, { e: c, ei: 2.2 }); if (speed) anims.push(t => s.visible = Math.floor(t * speed) % 2 === 0); return s; }

// ---------- ortak gövde ----------
function shell(no, opts = {}) {
  const th0 = .42 * Math.PI, th1 = 1.58 * Math.PI;
  const geo = new THREE.CylinderGeometry(R, R, L, 28, 1, true, th0, th1 - th0); geo.rotateZ(Math.PI / 2);
  add(new THREE.Mesh(geo, M(C.olive, { side: THREE.DoubleSide }))).userData.recv = true;
  const g2 = new THREE.CylinderGeometry(R - .03, R - .03, L, 28, 1, true, Math.PI - .08, .7); g2.rotateZ(Math.PI / 2);
  add(new THREE.Mesh(g2, M(C.cream, { side: THREE.DoubleSide }))).userData.recv = true;
  for (let x = -L / 2 + .6; x <= L / 2 - .5; x += 1.25) {
    const pts = []; for (let i = 0; i <= 22; i++) { const th = th0 + (th1 - th0) * i / 22; const [y, z] = wallPos(th, R - .08); pts.push([x, y, z]); }
    tube(pts, .055, C.oliveD, {}, 26);
  }
  for (const th of [Math.PI - .55, Math.PI + .62]) { const [y, z] = wallPos(th, R - .1); box(L, .08, .08, C.oliveD, [0, y, z]); }
  [[C.blueP, Math.PI - .32], [C.yellowP, Math.PI - .4], [C.red, Math.PI - .25]].forEach(([c, th], i) => {
    const [y, z] = wallPos(th, R - .22 - i * .05); cyl(.05, .05, L, c, [0, y, z], [0, 0, Math.PI / 2], 6);
    for (let x = -L / 2 + 1.1 + i * .7; x < L / 2 - .5; x += 2.6) cyl(.075, .075, .06, C.steelD, [x, y, z], [0, 0, Math.PI / 2], 8);
  });
  const zb = -Math.sqrt(R * R - FY * FY), zf = 1.25, fw = zf - zb;
  const gt = canvasTex(64, 64, (x, W, H) => { x.fillStyle = "#3a3832"; x.fillRect(0, 0, W, H); x.fillStyle = "#5d594d"; for (let i = 0; i < 8; i++) { x.fillRect(i * 8, 0, 3, H); x.fillRect(0, i * 8, W, 2); } });
  gt.wrapS = gt.wrapT = THREE.RepeatWrapping; gt.repeat.set(L * 1.5, fw * 1.5);
  add(new THREE.Mesh(new THREE.BoxGeometry(L, .1, fw), new THREE.MeshStandardMaterial({ map: gt, roughness: .8, metalness: .3 })), [0, FY - .05, (zb + zf) / 2]).userData.recv = true;
  box(L, .14, .06, C.yellowP, [0, FY + .02, zf - .03]);
  for (let i = 0; i < 5; i++) cyl(.04 + (i % 2) * .015, .04 + (i % 2) * .015, L, [C.steel, C.black, C.rust, C.steelD, C.black][i], [0, 2.28 - i * .05, -.75 - i * .14], [0, 0, Math.PI / 2], 6);
  for (const sx of [-1, 1]) {
    add(new THREE.Mesh(new THREE.CircleGeometry(R, 28, -.58 * Math.PI, 1.16 * Math.PI), M(C.oliveD, { side: THREE.DoubleSide })), [sx * L / 2, 0, 0], [0, Math.PI / 2, 0]).userData.recv = true;
    if (opts.noHatch === sx) continue;
    const h = add(new THREE.Mesh(new THREE.TorusGeometry(.6, .1, 6, 18), M(C.steel, { m: .4 })), [sx * (L / 2 - .05), -.35, -.3], [0, Math.PI / 2, 0]); h.scale.set(1, 1.4, 1);
    add(new THREE.Mesh(new THREE.CircleGeometry(.58, 18), M(0x2a2a24)), [sx * (L / 2 - .02), -.35, -.3], [0, -sx * Math.PI / 2, 0]).scale.set(1, 1.4, 1);
    wheel(.22, C.red, [sx * (L / 2 - .2), -.35, -.3], [0, Math.PI / 2, 0], 3);
    for (const a of [0, 1.57, 3.14, 4.71]) box(.06, .14, .08, C.steelD, [sx * (L / 2 - .12), -.35 + Math.sin(a) * .82, -.3 + Math.cos(a) * .62]);
  }
  const sx0 = opts.signSide ?? -1;
  plane(1.1, .42, sign([`ОТСЕК № ${no}`, opts.signTr ?? ""]), [sx0 * (L / 2 - .03), 1.2, -1.15], [0, -sx0 * Math.PI / 2, 0]);
}
function speakingPipe(sx, mouthY = .55, mouthZ = -1.45, label = "Konuşma borusu ağzı") {
  const y = 2.0, z = -1.6;
  tube([[-L / 2, y, z], [0, y, z], [L / 2, y, z]], .085, C.brass, BR, 30);
  for (let x = -L / 2 + .8; x < L / 2; x += 2.2) cyl(.13, .13, .07, C.brass, [x, y, z], [0, 0, Math.PI / 2], 8, BR);
  const drop = tube([[sx, y, z], [sx, y - .5, z + .02], [sx, mouthY + .45, mouthZ - .05], [sx, mouthY + .12, mouthZ]], .085, C.brass, BR, 20);
  add(new THREE.Mesh(new THREE.CylinderGeometry(.25, .08, .34, 14, 1, true), M(C.brass, { ...BR, side: THREE.DoubleSide })), [sx, mouthY, mouthZ + .12], [Math.PI / 2 + .35, 0, 0]);
  add(new THREE.Mesh(new THREE.CircleGeometry(.2, 12), M(C.black)), [sx, mouthY + .02, mouthZ + .06], [-.35, 0, 0]);
  add(new THREE.Mesh(new THREE.CylinderGeometry(.26, .26, .03, 14), M(C.brass, BR)), [sx + .3, mouthY + .2, mouthZ + .1], [0, 0, 1.2]);
  hot(label, [sx, mouthY, mouthZ + .2], [sx - .4, mouthY + .3, mouthZ + 2.4]);
  const p = sph(.07, 0xff5a3a, [0, y, z], { e: 0xff5a3a, ei: 2.5 });
  const far = sx > 0 ? -L / 2 : L / 2;
  anims.push(t => { const k = (t * .25) % 1; if (k < .7) p.position.set(far + (sx - far) * k / .7, y, z); else p.position.copy(drop.getPointAt((k - .7) / .3)); });
}

// ---------- bölmeler ----------
const BUILD = {
  1() { // KÖPRÜ: dümen ön cama bakar
    shell(1, { noHatch: 1, signTr: "KÖPRÜ" });
    const wt = canvasTex(160, 80, () => { });
    const fish = [...Array(5)].map((_, i) => ({ x: Math.random() * 160, y: 15 + Math.random() * 40, s: .3 + Math.random() * .5, k: i }));
    anims.push(t => { const { x } = wt.userData; const g = x.createLinearGradient(0, 0, 0, 80); g.addColorStop(0, "#1d5a63"); g.addColorStop(1, "#06161a"); x.fillStyle = g; x.fillRect(0, 0, 160, 80);
      x.fillStyle = "rgba(160,230,220,.12)"; for (let i = 0; i < 5; i++) { const ox = ((t * 6 + i * 37) % 200) - 20; x.beginPath(); x.moveTo(ox, 0); x.lineTo(ox + 14, 0); x.lineTo(ox - 10, 80); x.lineTo(ox - 22, 80); x.fill(); }
      x.fillStyle = "#0a1f22"; x.beginPath(); x.moveTo(0, 80); for (let i = 0; i <= 160; i += 16) x.lineTo(i, 62 + Math.sin(i * .09 + 1) * 9); x.lineTo(160, 80); x.fill();
      x.fillStyle = "rgba(10,30,30,.9)"; fish.forEach(f => { const fx = (f.x + t * 12 * f.s) % 180 - 10, fy = f.y + Math.sin(t + f.k) * 2; x.beginPath(); x.ellipse(fx, fy, 5, 2, 0, 0, 7); x.fill(); x.beginPath(); x.moveTo(fx - 5, fy); x.lineTo(fx - 9, fy - 3); x.lineTo(fx - 9, fy + 3); x.fill(); });
      x.fillStyle = "rgba(200,255,240,.5)"; for (let i = 0; i < 14; i++) { const py = ((i * 37 - t * 5 * (1 + i % 3)) % 80 + 80) % 80; x.fillRect((i * 23 + t * 3) % 160, py, 1, 1); }
      wt.needsUpdate = true; });
    plane(3.0, 1.25, new THREE.MeshBasicMaterial({ map: wt }), [L / 2 - .06, .65, -.75], [0, -Math.PI / 2, 0]);
    box(.12, .14, 3.3, C.brass, [L / 2 - .1, 1.32, -.75], [0, 0, 0], BR); box(.12, .14, 3.3, C.brass, [L / 2 - .1, -.02, -.75], [0, 0, 0], BR);
    for (const z of [-2.35, -1.25, -.25, .85]) box(.12, 1.4, .12, C.brass, [L / 2 - .1, .65, z], [0, 0, 0], BR);
    const wl = new THREE.PointLight(0x3aa8b8, 6, 6, 1.4); wl.position.set(L / 2 - .9, .7, -.7); root.add(wl);
    anims.push(t => wl.intensity = 5 + Math.sin(t * 1.3) * 1.2);
    hot("Ön cam", [L / 2 - .1, 1.45, -.75], [1.2, 1.0, 1.5]);
    // dümen konsolu (camın altında)
    box(.9, 1.3, 3.2, C.oliveD, [4.4, -.85, -.75]);
    box(.6, .1, 3.2, C.steelD, [4.05, -.15, -.75]);
    const st = canvasTex(64, 64, (x) => { x.fillStyle = "#0c1f12"; x.fillRect(0, 0, 64, 64); x.strokeStyle = "#3fae5a"; x.lineWidth = 1; for (let r = 8; r < 32; r += 8) { x.beginPath(); x.arc(32, 32, r, 0, 7); x.stroke(); } x.fillStyle = "#9fff9f"; x.font = "bold 9px monospace"; x.fillText("K", 29, 9); x.fillText("G", 29, 61); x.fillText("D", 56, 35); x.fillText("B", 2, 35); x.fillStyle = "#dfffdf"; x.fillRect(30, 30, 4, 7); });
    plane(.5, .5, texMat(st, { e: 1.2 }), [4.3, .2, -.75], [0, -Math.PI / 2, 0]);
    box(.1, .62, .62, C.black, [4.36, .2, -.75]);
    for (const z of [-1.75, -1.45, -.05, .25]) gauge([4.3, .2, z], [0, -Math.PI / 2, 0], .12);
    hot("Konsol sonar haritası (K G D B)", [4.3, .6, -.75], [2.2, .6, .1]);
    cyl(.12, .16, 1.2, C.steelD, [3.55, -.95, -.75]);
    const hw = wheel(.55, C.steelD, [3.4, -.05, -.75], [0, Math.PI / 2, 0]);
    for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3 + Math.PI / 2; const s = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, .22, 6), M(i ? C.yellowP : C.red)); s.position.set(Math.cos(a) * .55, Math.sin(a) * .55, 0); s.rotation.z = a; hw.add(s); }
    hw.rotation.order = "YXZ"; anims.push(t => hw.rotation.z = Math.sin(t * .6) * .45);
    hot("Dümen (cama bakar)", [3.4, .6, -.75], [1.3, .8, .9]);
    box(.35, .5, .35, C.black, [3.7, -.9, .3]);
    const sl = box(.07, .65, .07, C.black, [3.7, -.45, .22], [0, 0, .5]); sph(.09, 0xd8572e, [3.55, -.15, .22]);
    const dl = box(.07, .65, .07, C.black, [3.7, -.45, .42], [0, 0, -.4]); sph(.09, C.yellowP, [3.82, -.15, .42]);
    anims.push(t => { sl.rotation.z = .5 + Math.sin(t * .4) * .2; dl.rotation.z = -.4 + Math.sin(t * .5 + 1) * .25; });
    hot("Hız ve derinlik kolları", [3.7, .15, .32], [1.8, .4, 2.2]);
    box(.45, .25, .45, C.black, [3.75, -.7, .95]); cyl(.18, .18, .1, C.red, [3.75, -.53, .95], [0, 0, 0], 14, { e: 0x500000 });
    hot("Torpido ateş düğmesi", [3.75, -.25, .95], [2.0, .3, 2.6]);
    box(.5, 1.2, .5, C.oliveD, [3.6, -.9, -1.95]);
    const pw = wheel(.38, C.red, [3.35, -.05, -1.95], [0, Math.PI / 2, 0]); pw.rotation.order = "YXZ";
    anims.push(t => pw.rotation.z = Math.sin(t * .5 + 2) * .5);
    gauge([3.9, .55, -1.95], [0, -Math.PI / 2, 0], .24);
    hot("Dalış dümeni (derinlik)", [3.35, .5, -1.95], [1.5, .6, -.4]);
    crew([2.55, FY, -.75], Math.PI / 2, 0x6c9a3a); crew([2.6, FY, -1.75], Math.PI / 2, 0x2f8f83);
    // kaptan arıza panosu
    const pt = canvasTex(256, 96, (x, W, H) => { x.fillStyle = "#161512"; x.fillRect(0, 0, W, H); x.fillStyle = "#c9bb94"; x.font = "bold 13px monospace"; x.fillText("АВАРИЙНЫЙ ЩИТ · ARIZA PANOSU", 10, 18); x.font = "bold 20px Impact"; for (let i = 0; i < 7; i++) x.fillText(String(i + 1), 22 + i * 33, 86); });
    plane(2.3, .86, texMat(pt, { e: .5 }), [-.6, .95, -2.12]);
    box(2.45, 1.0, .1, C.black, [-.6, .95, -2.2]);
    for (let i = 0; i < 7; i++) {
      const x = -.6 - 1.15 + (28 + i * 33) / 256 * 2.3, c = i === 4 ? 0xff2a1a : (i === 2 ? 0xffb020 : 0x5ad06a);
      const s = sph(.075, c, [x, .95, -2.07], { e: c, ei: 1.8 }); if (i === 4) anims.push(t => s.visible = Math.floor(t * 2.5) % 2 === 0);
    }
    hot("Kaptan arıza panosu", [-.6, 1.55, -2.0], [-.6, 1.0, .7]);
    box(.3, 1.0, .1, C.black, [.85, .95, -2.18]);
    const bars = []; for (let i = 0; i < 6; i++) { const c = i < 3 ? 0x5ad06a : i < 5 ? 0xffb020 : 0xff2a1a; bars.push(box(.2, .1, .03, c, [.85, .55 + i * .15, -2.1], [0, 0, 0], { e: c, ei: 1.4 })); }
    anims.push(t => { const lv = 2 + Math.round((Math.sin(t * .9) + 1) * 1.8); bars.forEach((b, i) => b.visible = i < lv); });
    hot("Gürültü göstergesi", [.85, 1.6, -2.05], [.6, 1.1, .4]);
    cyl(.15, .15, 2.6, C.steelD, [1.4, 1.2, -.5], [0, 0, 0], 12, { m: .5, r: .5 });
    box(.45, .32, .42, C.black, [1.4, .05, -.4]); box(.9, .08, .08, C.black, [1.4, -.08, -.4]);
    cyl(.4, .4, .05, C.steel, [1.4, 2.45, -.5], [0, 0, 0], 12);
    hot("Periskop", [1.4, .4, -.3], [.0, .5, 1.6]);
    // boru merkezi
    box(.25, 1.5, .25, C.brass, [-3.4, .8, -2.05], [0, 0, 0], BR);
    for (let i = 0; i < 6; i++) {
      const y = .25 + i * .26, x = -3.4 + (i % 2 ? .35 : -.35);
      tube([[-3.4, y, -2.05], [x, y, -1.95], [x, y, -1.75]], .05, C.brass, BR, 8);
      add(new THREE.Mesh(new THREE.CylinderGeometry(.13, .05, .2, 10, 1, true), M(C.brass, { ...BR, side: THREE.DoubleSide })), [x, y, -1.66], [Math.PI / 2, 0, 0]);
      plane(.16, .12, sign([String(i + 2)], .16, .12, "#c9bb94", "#1a1710"), [x + (i % 2 ? .24 : -.24), y, -1.98]);
    }
    tube([[-3.4, 1.55, -2.05], [-3.4, 2.0, -1.8], [-3.4, 2.0, -1.6]], .085, C.brass, BR, 10);
    hot("Boru merkezi (bölme 2–7)", [-3.4, 1.7, -1.8], [-2.6, 1.1, .6]);
    box(1.4, .08, .9, C.wood, [-2.2, -.4, .1]);
    plane(1.15, .7, texMat(canvasTex(64, 40, (x) => { x.fillStyle = "#d8c99a"; x.fillRect(0, 0, 64, 40); x.strokeStyle = "#6a5a3a"; for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(0, i * 8); x.bezierCurveTo(20, i * 8 + 6, 40, i * 8 - 6, 64, i * 8 + 2); x.stroke(); } x.strokeStyle = "#a32d2d"; x.lineWidth = 2; x.beginPath(); x.moveTo(6, 34); x.lineTo(30, 20); x.lineTo(56, 8); x.stroke(); })), [-2.2, -.35, .1], [-Math.PI / 2, 0, 0]);
    for (const [x, z] of [[-2.8, -.25], [-1.6, -.25], [-2.8, .45], [-1.6, .45]]) box(.07, 1.0, .07, C.steelD, [x, -.95, z]);
    hot("Harita masası", [-2.2, -.1, .1], [-2.6, 1.0, 2.2]);
    crew([-.2, FY, .1], -2.6, 0xc0392b);
    speakingPipe(.1, .5, -1.6);
    lamp([-1.8, 2.05, .2], 0xffc070, 4); lamp([1.0, 2.05, .3], 0xffc070, 4);
    keyLight([0, 2.2, 1.8], [2.5, -.6, -1.0], 0xffd9a0, 40, .8);
  },
  2() { // SONAR VE TELSİZ
    shell(2, { signTr: "SONAR · TELSİZ" });
    box(2.6, 1.3, .9, C.cream, [-1.1, -.85, -1.65]); box(2.6, 1.2, .5, C.cream, [-1.1, .4, -1.95], [-.18, 0, 0]);
    const so = canvasTex(128, 128, () => { });
    const blips = [[.5, .3], [-.3, .55], [.2, -.6], [-.6, -.2]];
    anims.push(t => { const { x } = so.userData, a = t * 1.6; x.fillStyle = "rgba(6,22,10,.3)"; x.fillRect(0, 0, 128, 128);
      x.strokeStyle = "#1f6a2e"; x.lineWidth = 1; for (const r of [20, 40, 60]) { x.beginPath(); x.arc(64, 64, r, 0, 7); x.stroke(); }
      x.beginPath(); x.moveTo(64, 4); x.lineTo(64, 124); x.moveTo(4, 64); x.lineTo(124, 64); x.stroke();
      x.strokeStyle = "#7dff8e"; x.lineWidth = 2; x.beginPath(); x.moveTo(64, 64); x.lineTo(64 + 60 * Math.cos(a), 64 + 60 * Math.sin(a)); x.stroke();
      for (const [bx, by] of blips) { const d = (((a - Math.atan2(by, bx)) % 6.283) + 6.283) % 6.283; if (d < 1.4) { x.fillStyle = `rgba(255,80,60,${1 - d / 1.4})`; x.fillRect(64 + bx * 60 - 3, 64 + by * 60 - 3, 6, 6); } }
      so.needsUpdate = true; });
    add(new THREE.Mesh(new THREE.CircleGeometry(.5, 24), new THREE.MeshBasicMaterial({ map: so })), [-1.5, .42, -1.68], [-.18, 0, 0]);
    add(new THREE.Mesh(new THREE.TorusGeometry(.52, .05, 5, 20), M(C.black)), [-1.5, .42, -1.69], [-.18, 0, 0]);
    const tt = canvasTex(96, 64, () => { });
    anims.push(t => { const { x } = tt.userData; x.fillStyle = "#08140c"; x.fillRect(0, 0, 96, 64); x.strokeStyle = "#3fae5a"; x.strokeRect(2, 2, 92, 60); x.fillStyle = "#7dff8e"; x.font = "8px monospace"; x.fillText("ТЕРМОКЛИН", 6, 12);
      x.fillStyle = "rgba(255,80,60,.35)"; x.fillRect(4, 34, 88, 6);
      x.strokeStyle = "#e8b04a"; x.lineWidth = 2; x.beginPath(); for (let y = 16; y < 60; y += 2) { const vv = y < 34 ? 70 : y < 40 ? 70 - (y - 34) * 8 : 22; x.lineTo(vv + Math.sin(t + y) * .6, y); } x.stroke(); tt.needsUpdate = true; });
    plane(.75, .5, new THREE.MeshBasicMaterial({ map: tt }), [-.35, .45, -1.67], [-.18, 0, 0]);
    for (let i = 0; i < 8; i++) box(.1, .07, .1, i % 3 ? C.black : C.red, [-2.1 + i * .22, -.17, -1.22]);
    hot("Amerikan sonarı (360°)", [-1.5, 1.05, -1.6], [-1.4, .5, .8]);
    hot("Termoklin ekranı", [-.35, .85, -1.6], [-.3, .5, .8]);
    box(.9, 3.0, .7, C.oliveD, [-3.8, .0, -1.85]);
    const leds = []; for (let r = 0; r < 8; r++) for (let c = 0; c < 4; c++) { const col = [0x5ad06a, 0xffb020, 0xff3a2a][(r + c) % 3]; leds.push(box(.06, .06, .02, col, [-4.05 + c * .17, -.8 + r * .22, -1.49], [0, 0, 0], { e: col, ei: 1.5 })); }
    anims.push(t => leds.forEach((l, i) => l.visible = Math.sin(t * (1 + i % 5) + i) > -.3));
    hot("Dinleme rafı", [-3.8, 1.6, -1.6], [-3.2, .6, .6]);
    box(1.9, .08, 1.0, C.wood, [2.0, -.6, -1.5]); for (const [x, z] of [[1.15, -1.9], [2.85, -1.9], [1.15, -1.1], [2.85, -1.1]]) box(.07, .9, .07, C.steelD, [x, -1.07, z]);
    box(1.5, .75, .6, C.oliveD, [2.0, -.17, -1.75]);
    wheel(.15, C.black, [1.6, -.15, -1.43], [0, 0, 0], 2); wheel(.15, C.black, [2.4, -.15, -1.43], [0, 0, 0], 2);
    const rd = canvasTex(64, 16, (x) => { x.fillStyle = "#1a0503"; x.fillRect(0, 0, 64, 16); x.fillStyle = "#ff4a2a"; x.font = "bold 12px monospace"; x.fillText("98.176", 8, 12); });
    plane(.6, .15, texMat(rd, { e: 1.5 }), [2.0, .1, -1.44]);
    box(.3, .05, .15, C.black, [2.3, -.53, -1.15]); const key = box(.18, .03, .05, C.brass, [2.3, -.48, -1.15], [0, 0, 0], BR);
    anims.push(t => key.rotation.z = (Math.sin(t * 9) > .3 ? -.15 : 0));
    hot("Telsiz · frekans", [2.0, .45, -1.6], [2.0, .3, .9]); hot("Mors anahtarı", [2.3, -.35, -1.1], [2.6, .2, .9]);
    cyl(.28, .28, .08, C.red, [-1.3, -.95, -.6]); cyl(.05, .05, .5, C.steelD, [-1.3, -1.22, -.6]);
    crew([-1.3, FY + .12, -.45], Math.PI, 0x2f8f83, 1, true);
    hot("Kulaklık · yalnız sonarcı duyar", [-1.3, 1.25, -.45], [-.2, .8, 1.6]);
    speakingPipe(.65, .55, -1.55);
    lamp([0, 2.05, .2], 0xffb060, 3);
    const gl = new THREE.PointLight(0x5cff7a, 4, 4, 1.3); gl.position.set(-1.3, .4, -.9); root.add(gl);
    keyLight([-.5, 2.2, 2.0], [-1.0, -.4, -1.4], 0xffcf90, 25, .75);
  },
  3() { // TORPİDO ODASI
    shell(3, { signTr: "TORPİDO" });
    [1.2, 2.5, 3.8].forEach((x, i) => {
      const g = new THREE.Group(); add(g, [x, -.1, -1.7], [0, .55, 0]);
      const b = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, 1.6, 14), M(C.steel, { m: .5, r: .5 })); b.rotation.z = Math.PI / 2; b.position.x = -.3; g.add(b);
      for (const dx of [-.6, 0]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(.47, .47, .08, 14), M(C.steelD)); r.rotation.z = Math.PI / 2; r.position.x = dx - .3; g.add(r); }
      const door = new THREE.Mesh(new THREE.CylinderGeometry(.4, .4, .1, 14), M(i === 1 ? C.red : C.steelD, { m: .4 })); door.rotation.z = Math.PI / 2; door.position.x = -1.12; g.add(door);
      if (i === 1) { door.rotation.set(0, -1.2, Math.PI / 2); door.position.set(-1.1, 0, .35); }
      const w = wheel(.13, C.brass, [-1.18, 0, 0], [0, Math.PI / 2, 0]); root.remove(w); g.add(w);
      blinkLamp([x - .55, .75, -1.55], i === 1 ? 0xffb020 : 0x5ad06a, i === 1 ? 3 : 0);
      wheel(.16, C.red, [x - .55, .4, -1.5], [0, 0, 0], 2); wheel(.16, C.yellowP, [x - .2, .4, -1.62], [0, 0, 0], 2);
    });
    plane(.9, .3, sign(["ГОТОВ", "HAZIR"], .9, .3), [2.5, 1.25, -2.2]);
    hot("Torpido tüpleri", [2.5, .9, -2.0], [2.8, .7, .9]);
    hot("Açı ve derinlik çarkları", [1.85, .4, -1.4], [1.8, .5, .7]);
    box(2.6, .1, .5, C.steelD, [1.0, -.6, -.75], [0, .55, 0]);
    const tray = new THREE.Group(); add(tray, [1.0, -.3, -.75], [0, .55, 0]);
    const tp = torpedo([0, 0, 0], [0, 0, Math.PI / 2], 3.0, tray);
    anims.push(t => { const k = (Math.sin(t * .6) + 1) / 2; tp.position.x = .6 - k * .9; });
    hot("Yükleme kızağı", [.6, .1, -.7], [.2, .6, 1.8]);
    for (const [y, z] of [[-1.0, -.2], [-1.0, .5], [-.2, -.2]]) { torpedo([-2.6, y, z]); box(3.6, .07, .07, C.steelD, [-2.6, y - .3, z]); }
    for (const x of [-4.2, -1.0]) for (const z of [-.2, .5]) box(.08, 1.6, .08, C.steelD, [x, -.7, z]);
    hot("Torpido rafı", [-2.6, .3, .2], [-2.4, .6, 2.6]);
    box(8.4, .14, .14, C.steelD, [-.2, 2.2, .1]);
    const hoist = new THREE.Group(); add(hoist, [-1.2, 2.05, .1]);
    hoist.add(new THREE.Mesh(new THREE.BoxGeometry(.4, .3, .3), M(C.red)));
    for (const dx of [-.6, .6]) { const ch = new THREE.Mesh(new THREE.CylinderGeometry(.015, .015, 1.0, 4), M(C.black)); ch.position.set(dx, -.65, 0); hoist.add(ch); }
    const bar = new THREE.Mesh(new THREE.BoxGeometry(1.5, .06, .06), M(C.steelD)); bar.position.y = -.2; hoist.add(bar);
    const ht = torpedo([0, -1.4, 0], [0, 0, Math.PI / 2], 3.0, hoist);
    anims.push(t => { hoist.position.x = -1.2 + Math.sin(t * .4) * 1.0; ht.rotation.x = Math.sin(t * 1.3) * .05; });
    hot("Tavan vinci", [-1.2, 2.3, .1], [-1.4, 1.2, 2.6]);
    box(.9, 1.4, .5, C.wood, [-4.3, -.8, -1.6]);
    for (let i = 0; i < 6; i++) cyl(.06, .1, .35, 0xb08a5a, [-4.6 + i * .12, 0, -1.4], [Math.PI / 2, 0, 0], 6);
    box(.4, .12, .12, 0x5a4a3a, [-4.1, -.05, -1.3]);
    hot("Tahta tıkaç dolabı", [-4.3, .3, -1.4], [-3.6, .5, .6]);
    crew([1.9, FY, -.1], -2.3, 0xe0a33a);
    speakingPipe(-.6, .55, -1.55);
    lamp([-2.6, 2.05, .6], 0xffb060, 4); lamp([2.5, 2.05, .5], 0xffc070, 4);
    blinkLamp([4.9, 1.7, .3]);
    keyLight([0, 2.2, 2.2], [1.6, -.6, -1.2], 0xffd9a0, 35, .85);
  },
  4() { // MÜRETTEBAT
    shell(4, { signTr: "MÜRETTEBAT" });
    for (const x of [-3.7, -2.3]) {
      for (const y of [-1.0, -.1, .8]) { box(1.3, .1, .75, C.steelD, [x, y, -1.6]); box(1.2, .15, .7, C.bed, [x, y + .1, -1.6]); box(.3, .1, .4, 0xd8d0b8, [x - .4, y + .22, -1.6]); }
      for (const dx of [-.62, .62]) box(.06, 2.6, .06, C.steelD, [x + dx, -.2, -1.22]);
      box(.45, 2.3, .03, 0x7a2f22, [x + .38, -.15, -1.2], [0, 0, 0], { r: 1 });
    }
    hot("Ranzalar", [-3.0, 1.5, -1.3], [-2.6, .8, .9]);
    const ps = canvasTex(64, 96, (x) => { x.fillStyle = "#a32d2d"; x.fillRect(0, 0, 64, 96); x.fillStyle = "#e8d9b0"; x.beginPath(); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * 4 * Math.PI / 5; x.lineTo(32 + Math.cos(a) * 18, 34 + Math.sin(a) * 18); } x.fill(); x.font = "bold 10px Impact"; x.textAlign = "center"; x.fillText("СЛАВА", 32, 72); x.fillText("ФЛОТУ!", 32, 86); });
    plane(.55, .8, texMat(ps), [-1.25, 1.3, -2.15]);
    box(1.4, 1.0, .7, C.cream, [-.2, -1.0, -1.8]); box(1.4, .06, .75, C.steel, [-.2, -.47, -1.8]);
    cyl(.18, .22, .45, C.brass, [-.45, -.22, -1.75], [0, 0, 0], 12, BR); cyl(.08, .14, .18, C.brass, [-.45, .09, -1.75], [0, 0, 0], 8, BR);
    const steam = add(new THREE.Mesh(new THREE.SphereGeometry(.06, 6, 5), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .35 })), [-.45, .3, -1.75]);
    anims.push(t => { const k = (t * .6) % 1; steam.position.y = .25 + k * .6; steam.material.opacity = .4 * (1 - k); steam.scale.setScalar(1 + k * 2); });
    hot("Kambuz · semaver", [-.3, .5, -1.6], [-.2, .4, .7]);
    box(1.6, .08, 1.0, C.wood, [1.2, -.55, -.7]); for (const [x, z] of [[.5, -1.1], [1.9, -1.1], [.5, -.3], [1.9, -.3]]) box(.07, .9, .07, C.steelD, [x, -1.03, z]);
    box(1.6, .08, .35, C.wood, [1.2, -.95, .1]);
    box(.5, .09, .38, 0x5d6a3a, [1.0, -.46, -.7], [0, .3, 0]); box(.46, .02, .36, 0xeee0bb, [1.5, -.5, -.65], [0, -.2, 0]);
    for (const [x, z] of [[.6, -.4], [1.8, -.95]]) { cyl(.05, .045, .12, 0xd8d0b8, [x, -.45, z], [0, 0, 0], 8); cyl(.055, .055, .03, C.brass, [x, -.5, z], [0, 0, 0], 8, BR); }
    const rl = new THREE.PointLight(0xffd090, 3, 2.6); rl.position.set(1.2, .3, -.6); root.add(rl);
    hot("El kitabı masası", [1.1, -.2, -.7], [1.0, .5, 1.4]);
    const mt = canvasTex(160, 100, (x) => { x.fillStyle = "#23271f"; x.fillRect(0, 0, 160, 100); x.fillStyle = "#dcd6c4"; x.font = "11px monospace";
      "A·− B−··· C−·−· D−·· E· F··−· G−−· H···· I·· K−·− L·−·· M−− N−· O−−− S··· T− U··− Y−·−− Z−−··".split(" ").forEach((s, i) => x.fillText(s, 5 + (i % 4) * 39, 15 + Math.floor(i / 4) * 19)); });
    plane(1.6, 1.0, texMat(mt), [1.2, .95, -2.15]); box(1.75, 1.15, .05, C.wood, [1.2, .95, -2.2]);
    hot("Tebeşir Mors tablosu", [1.2, 1.6, -2.05], [1.2, .9, .4]);
    for (const x of [3.0, 3.85]) {
      cyl(.32, .32, 2.2, 0x3e5a6a, [x, -.35, -1.8], [0, 0, 0], 14, { m: .4, r: .5 });
      for (const y of [-.9, .2]) cyl(.335, .335, .1, C.steelD, [x, y, -1.8], [0, 0, 0], 14);
      cyl(.06, .06, .5, C.brass, [x, 1.0, -1.8], [0, 0, 0], 8, BR); box(.7, .08, .08, C.red, [x, 1.25, -1.8]);
    }
    gauge([3.42, .85, -1.9], [0, 0, 0], .28);
    const bar = []; for (let i = 0; i < 8; i++) { const c = i < 5 ? 0x5ad06a : i < 7 ? 0xffb020 : 0xff2a1a; bar.push(box(.22, .09, .03, c, [3.42, -.6 + i * .12, -1.65], [0, 0, 0], { e: c, ei: 1.3 })); }
    anims.push(t => { const lv = 1 + Math.floor(((t * .12) % 1) * 8); bar.forEach((b, i) => b.visible = i < lv); });
    blinkLamp([2.95, 1.55, -1.8], 0xffb020, 2); blinkLamp([3.9, 1.55, -1.8], 0xffb020, 2);
    hot("Oksijen istasyonu (2 kişi)", [3.42, 1.75, -1.7], [3.2, .9, .9]);
    crew([3.0, FY, -1.0], Math.PI, 0xc0392b); crew([3.85, FY, -1.0], Math.PI, 0xe0a33a);
    speakingPipe(-1.2, .55, -1.55);
    lamp([-2.8, 2.05, .2], 0xffb060, 3); lamp([1.4, 2.05, .2], 0xffc070, 4);
    keyLight([.5, 2.2, 2.0], [1.5, -.6, -1.3], 0xffd9a0, 30, .85);
  },
  5() { // DİZEL
    shell(5, { signTr: "DİZEL" });
    for (const x of [-2.4, 1.0]) {
      box(2.6, 1.3, 1.2, C.oliveD, [x, -.85, -1.35]);
      box(2.7, .12, 1.3, C.steelD, [x, -.15, -1.35]);
      for (let i = 0; i < 5; i++) { box(.4, .38, .55, C.steel, [x - 1.0 + i * .5, .1, -1.35]); box(.3, .06, .4, C.red, [x - 1.0 + i * .5, .32, -1.35]); }
      const fw = cyl(.65, .65, .15, C.steelD, [x + 1.4, -.8, -1.35], [0, 0, Math.PI / 2], 16, { m: .5 });
      anims.push((t, dt) => fw.rotation.x += dt * 6);
      tube([[x - .8, .3, -1.7], [x - .6, 1.4, -1.9], [x + .4, 2.0, -1.8]], .12, C.rust, {}, 14);
      box(2.4, .07, .35, C.steelD, [x, -.15, -.55]);
    }
    box(9, .06, .6, C.steelD, [0, FY + .06, .3]);
    hot("Dizel motorlar", [-2.4, .7, -1.3], [-2.2, .8, 1.4]);
    const fan = new THREE.Group(); add(fan, [3.75, 1.0, -1.9]);
    fan.add(new THREE.Mesh(new THREE.TorusGeometry(.55, .07, 6, 18), M(C.steelD)));
    const blades = new THREE.Group(); fan.add(blades);
    for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(.2, .5, .03), M(C.steel)); b.position.y = .25; const h = new THREE.Group(); h.add(b); h.rotation.z = i * Math.PI / 2; blades.add(h); }
    for (let i = 0; i < 5; i++) { const gr = new THREE.Mesh(new THREE.BoxGeometry(1.1, .02, .02), M(C.black)); gr.position.set(0, -.44 + i * .22, .08); fan.add(gr); }
    anims.push((t, dt) => blades.rotation.z += dt * 9);
    hot("Havalandırma fanı (gürültü)", [3.75, 1.75, -1.8], [3.4, .9, .7]);
    const pump = cyl(.35, .35, .8, C.red, [3.6, -1.1, -1.5], [0, 0, Math.PI / 2], 12); box(.5, .45, .45, C.steelD, [2.95, -1.15, -1.5]);
    anims.push(t => pump.position.y = -1.1 + Math.sin(t * 40) * .01);
    hot("Sintine pompası (gürültü)", [3.4, -.55, -1.4], [3.2, .2, 1.0]);
    box(.9, .65, .15, C.cream, [2.4, .65, -2.1]); for (let i = 0; i < 2; i++) box(.08, .28, .08, C.black, [2.2 + i * .4, .65, -2.0], [.5, 0, 0]);
    plane(.8, .16, sign(["ВЕНТ · НАСОС"], .8, .16), [2.4, 1.07, -2.02]);
    hot("Fan ve pompa şalterleri", [2.4, 1.25, -2.0], [2.4, .8, .5]);
    for (let i = 0; i < 4; i++) wheel(.2, C.red, [-4.35, -.5 + i * .5, -1.75 + i * .05], [0, .6, 0], 2);
    cyl(.08, .08, 2.2, C.blueP, [-4.55, .2, -1.95], [0, 0, 0], 6);
    hot("Balast vanaları", [-4.35, 1.6, -1.6], [-3.6, .6, .6]);
    const drip = sph(.05, 0x88b8c8, [-.7, 1.55, -2.0], { e: 0x203840 });
    anims.push(t => { const k = (t * 1.5) % 1; drip.position.y = 1.55 - k * 3.0; drip.visible = k < .98; });
    box(.25, .25, .05, C.wood, [-.7, 1.75, -2.08]);
    hot("Sızıntı · tahta tıkaç", [-.7, 2.05, -1.9], [-.6, 1.2, .4]);
    crew([-.7, FY + .06, .3], -2.6, 0x6c9a3a);
    speakingPipe(-.2, .6, -1.55);
    lamp([-2.4, 2.05, .3], 0xffa050, 4); lamp([1.8, 2.05, .3], 0xffa050, 4);
    keyLight([0, 2.2, 2.2], [-.5, -.6, -1.4], 0xffc890, 30, .9);
  },
  6() { // ELEKTRİK MOTOR
    shell(6, { signTr: "ELEKTRİK" });
    cyl(.95, .95, 3.4, C.oliveD, [-1.4, -.5, -1.2], [0, 0, Math.PI / 2], 16, { m: .3 });
    for (let i = 0; i < 9; i++) cyl(1.0, 1.0, .06, C.steelD, [-2.95 + i * .38, -.5, -1.2], [0, 0, Math.PI / 2], 16);
    cyl(.22, .22, 1.4, C.steel, [1.0, -.5, -1.2], [0, 0, Math.PI / 2], 10, { m: .5 });
    const sh = cyl(.3, .3, .2, C.red, [1.6, -.5, -1.2], [0, 0, Math.PI / 2], 10); anims.push((t, dt) => sh.rotation.x += dt * 5);
    hot("Ana elektrik motoru", [-1.4, .7, -1.1], [-1.2, .8, 1.4]);
    box(1.7, 1.9, .3, C.oliveD, [3.0, .45, -2.05]);
    const door = new THREE.Group(); add(door, [2.15, .45, -1.88]); const dm = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.8, .05), M(0x52574a, { r: .3, op: .85 })); dm.position.x = -.8; door.add(dm); door.rotation.y = 1.9;
    const rows = [0x5ad06a, 0x4a7ae0, 0xff9a30, 0xa060d0];
    rows.forEach((c, r) => { for (let i = 0; i < 5; i++) { box(.16, .22, .1, 0xe8dcb8, [2.45 + i * .28, -.2 + r * .3, -1.87]); box(.16, .04, .11, c, [2.45 + i * .28, -.1 + r * .3, -1.86]); } });
    const lamps5 = []; for (let i = 0; i < 5; i++) lamps5.push(sph(.08, 0xbbbbbb, [2.45 + i * .28, 1.15, -1.86]));
    const note = canvasTex(64, 48, (x) => { x.fillStyle = "#f0e070"; x.fillRect(0, 0, 64, 48); x.font = "bold 9px monospace"; [["Yeşil=Z", "#2a6a2a"], ["Mavi=S", "#2a4a9a"], ["Turuncu=A", "#a85a10"], ["Mor=F", "#6a2a8a"]].forEach(([s, c], i) => { x.fillStyle = c; x.fillText(s, 4, 11 + i * 11); }); });
    plane(.4, .3, texMat(note), [3.75, 1.2, -1.88], [0, 0, .06]);
    hot("Dağıtım panosu · sigortalar", [3.0, 1.6, -1.9], [2.9, .8, .4]);
    box(1.1, .8, .2, C.cream, [-3.9, .95, -2.1]); for (let i = 0; i < 3; i++) box(.1, .35, .1, C.red, [-4.25 + i * .35, .95, -1.98], [.6, 0, 0]);
    plane(1.0, .16, sign(["АККУМУЛЯТОР"], 1.0, .16), [-3.9, 1.45, -2.0]);
    hot("Akü şalterleri", [-3.9, 1.6, -1.95], [-3.6, .9, .4]);
    for (let i = 0; i < 3; i++) tube([[-.5 + i * .15, -1.4, -2.0], [.8, -1.2, -2.1], [2.2 + i * .1, -.6, -2.15]], .045, [C.black, C.red, C.rust][i], {}, 12);
    speakingPipe(.4, .55, -1.55);
    const L1 = lamp([-1.6, 2.05, .3], 0xffc070, 5), L2 = lamp([2.4, 2.05, .3], 0xffc070, 5);
    const em = new THREE.PointLight(0xff2a1a, 0, 7); em.position.set(0, 1.6, 0); root.add(em);
    const key = keyLight([0, 2.2, 2.2], [1.5, -.4, -1.5], 0xffd9a0, 30, .85);
    anims.push(t => { const out = Math.floor(t / 3.5) % 2 === 1; for (const l of [L1, L2]) { l.light.intensity = out ? 0 : 5; l.bulb.visible = !out; } em.intensity = out ? 5 : 0; key.intensity = out ? 4 : 30;
      lamps5.forEach((s, i) => { const lit = out && (i === 0 || i === 2 || i === 4); s.material = M(lit ? 0x4a7ae0 : 0xbbbbbb, { e: lit ? 0x4a7ae0 : 0x111111, ei: lit ? 2.5 : 1 }); }); });
    crew([3.0, FY, -1.0], Math.PI, 0x6c9a3a);
  },
  7() { // KIÇ TORPİDO
    shell(7, { noHatch: -1, signSide: 1, signTr: "KIÇ TORPİDO" });
    for (const z of [-.5, .55]) {
      cyl(.42, .42, .6, C.steel, [-L / 2 + .3, .1, z - .55], [0, 0, Math.PI / 2], 14, { m: .5 });
      cyl(.4, .4, .1, C.steelD, [-L / 2 + .65, .1, z - .55], [0, 0, Math.PI / 2], 14);
      wheel(.14, C.brass, [-L / 2 + .72, .45, z - .55], [0, Math.PI / 2, 0]);
    }
    hot("Kıç torpido tüpleri", [-L / 2 + .7, .8, -.5], [-2.6, .8, 1.4]);
    box(1.6, 1.3, .5, C.steelD, [-1.8, -.85, -1.8]);
    for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) cyl(.09, .09, .45, C.yellowP, [-2.45 + i * .26, -.62 + r * .5, -1.55], [Math.PI / 2, 0, 0], 8);
    plane(1.2, .2, sign(["ЛОЖНЫЕ ЦЕЛИ"], 1.2, .2), [-1.8, .0, -1.54]);
    cyl(.16, .16, 1.8, C.steel, [.3, .6, -1.8], [.5, 0, 0], 10, { m: .5 }); box(.6, .55, .55, C.oliveD, [.3, -.35, -2.0]);
    const lever = box(.08, .6, .08, C.red, [.75, -.2, -1.75], [.4, 0, 0]); anims.push(t => lever.rotation.x = .4 + Math.max(0, Math.sin(t * .8)) * .7);
    hot("Karşı tedbir kartuşları", [-1.8, .3, -1.6], [-1.6, .5, .8]); hot("Kartuş atıcısı", [.3, 1.5, -1.6], [.6, .8, .9]);
    box(2.0, .5, 1.0, C.oliveD, [2.6, -1.25, -.8]);
    const ram1 = cyl(.1, .1, 1.2, C.steel, [2.6, -.9, -1.1], [0, 0, Math.PI / 2], 8, { m: .6 }), ram2 = cyl(.1, .1, 1.2, C.steel, [2.6, -.9, -.5], [0, 0, Math.PI / 2], 8, { m: .6 });
    cyl(.16, .16, .8, C.red, [1.9, -.9, -1.1], [0, 0, Math.PI / 2], 8); cyl(.16, .16, .8, C.red, [1.9, -.9, -.5], [0, 0, Math.PI / 2], 8);
    const qd = cyl(.5, .5, .1, C.steelD, [3.3, -.9, -.8], [0, 0, 0], 12);
    anims.push(t => { const s = Math.sin(t * .6) * .25; ram1.position.x = 2.6 + s; ram2.position.x = 2.6 - s; qd.rotation.y = s; });
    hot("Dümen dişlisi", [2.6, -.4, -.8], [2.4, .4, 1.6]);
    add(new THREE.Mesh(new THREE.TorusGeometry(.5, .09, 6, 14), M(C.steel, { m: .4 })), [3.9, 2.38, -.5], [Math.PI / 2 - .2, 0, 0]);
    wheel(.25, C.red, [3.9, 2.25, -.45], [Math.PI / 2 - .2, 0, 0]);
    box(.07, 3.6, .07, C.steelD, [3.6, .4, .0]); box(.07, 3.6, .07, C.steelD, [4.2, .4, .0]);
    for (let i = 0; i < 8; i++) box(.6, .05, .05, C.steelD, [3.9, -1.2 + i * .42, .0]);
    hot("Acil kaçış kapağı", [3.9, 2.55, -.3], [2.6, 1.6, 1.4]);
    crew([.0, FY, -.9], Math.PI, 0xe0a33a);
    speakingPipe(-3.6, .55, -1.55);
    lamp([0, 2.05, .3], 0xffa050, 3);
    const red = new THREE.PointLight(0xff2a1a, 0, 7); red.position.set(-2, 1.5, 0); root.add(red);
    anims.push(t => red.intensity = Math.floor(t * 1.5) % 2 ? 4 : 0);
    blinkLamp([-L / 2 + .25, 1.7, .4]);
    keyLight([-.5, 2.2, 2.2], [-1.5, -.6, -1.2], 0xffcf90, 30, .85);
  }
};

// ---------- sahne yönetimi ----------
function clear() {
  if (root) { scene.remove(root); root.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
  anims = []; hotspots = []; hsLayer.innerHTML = ""; tween = null;
}
function build(no) {
  clear();
  root = new THREE.Group(); scene.add(root);
  root.add(new THREE.HemisphereLight(0xffe2b0, 0x2a2618, 1.0));
  BUILD[no]();
  root.traverse(o => { if (o.isMesh) { o.receiveShadow = true; o.castShadow = !o.userData.recv && !o.material.isMeshBasicMaterial; } });
  hotspots.forEach((h, i) => {
    const d = document.createElement("div"); d.className = "hs"; d.innerHTML = `${i + 1}<span>${h.label}</span>`;
    d.onclick = () => focusStation(i); hsLayer.appendChild(d); h.el = d;
  });
  window.setStations && window.setStations(hotspots.map(h => h.label));
  camera.position.copy(HOME.pos); controls.target.copy(HOME.tgt); controls.update();
}
function goTo(pos, tgt) { tween = { p0: camera.position.clone(), t0: controls.target.clone(), p1: pos, t1: tgt, k: 0 }; }
function focusStation(i) {
  const h = hotspots[i]; if (!h) return;
  goTo(h.cam ? h.cam.clone() : h.v.clone().add(new THREE.Vector3(-.8, .5, 3.0)), h.v.clone());
  hotspots.forEach((q, j) => q.el.classList.toggle("cur", j === i)); window.markStation && window.markStation(i);
}
window.focusStation = focusStation;
window.resetView = () => { goTo(HOME.pos.clone(), HOME.tgt.clone()); hotspots.forEach(q => q.el.classList.remove("cur")); window.markStation && window.markStation(-1); };
function size() {
  const w = view.clientWidth, h = view.clientHeight; if (!w) return;
  renderer.setSize(Math.round(w / PIX), Math.round(h / PIX), false);
  camera.aspect = w / h; camera.updateProjectionMatrix();
}
let last = performance.now();
const v = new THREE.Vector3();
function loop(now) {
  if (!running) return;
  requestAnimationFrame(loop);
  const t = (now - t0) / 1000, dt = Math.min(.05, (now - last) / 1000); last = now;
  anims.forEach(f => f(t, dt));
  if (tween) { tween.k = Math.min(1, tween.k + dt / .9); const k = tween.k, e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    camera.position.lerpVectors(tween.p0, tween.p1, e); controls.target.lerpVectors(tween.t0, tween.t1, e); if (k >= 1) tween = null; }
  controls.update();
  renderer.render(scene, camera);
  const w = view.clientWidth, h = view.clientHeight;
  hotspots.forEach(hp => { v.copy(hp.v); v.project(camera); const vis = v.z < 1 && Math.abs(v.x) < 1 && Math.abs(v.y) < 1;
    hp.el.style.opacity = vis ? 1 : 0; hp.el.style.pointerEvents = vis ? "auto" : "none"; hp.el.style.left = ((v.x + 1) / 2 * w) + "px"; hp.el.style.top = ((1 - v.y) / 2 * h) + "px"; });
}
canvas.addEventListener("pointerdown", () => { tween = null; });
window.showRoom3D = no => {
  requestAnimationFrame(() => { size(); build(no); if (!running) { running = true; last = performance.now(); requestAnimationFrame(loop); } });
};
window.hideRoom3D = () => { running = false; };
addEventListener("resize", size);
addEventListener("fitted", size);
if (window.currentRoom) window.showRoom3D(window.currentRoom);
