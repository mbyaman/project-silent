// Project Silent · Steam kapsamı · 6 odalı denizaltı (three.js 0.160)
// x = boy (−15 kıç … +15 baş), y = yükseklik (zemin −1.4), z = derinlik (arka duvar −R, ön açık)
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const canvas = document.getElementById("cv");
const view = document.getElementById("view");
const hsLayer = document.getElementById("hs");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0e1113);
scene.fog = new THREE.Fog(0x0e1113, 34, 60);
const camera = new THREE.PerspectiveCamera(38, 1, .1, 120);
const controls = new OrbitControls(camera, canvas);
Object.assign(controls, { enableDamping: true, dampingFactor: .08, minDistance: 4, maxDistance: 90, minPolarAngle: .55, maxPolarAngle: 1.75, minAzimuthAngle: -1.1, maxAzimuthAngle: 1.1, screenSpacePanning: true });

const R = 2.4, FY = -1.4, HL = 15;
const root = new THREE.Group(); scene.add(root);
const anims = [], texUpd = [];
const HOME = { pos: new THREE.Vector3(0, 6.5, 27), tgt: new THREE.Vector3(0, -.2, -.6) };
export const ROOM_X = { 1: 12.5, 2: 7.5, 3: 2.5, 4: -2.5, 5: -7.5, 6: -12.5 };

// ---------- malzemeler ----------
const mats = {};
function M(c, o = {}) {
  const k = c + JSON.stringify(o);
  if (!mats[k]) mats[k] = new THREE.MeshStandardMaterial({ color: c, flatShading: true, roughness: o.r ?? .8, metalness: o.m ?? .15, emissive: o.e ?? 0, emissiveIntensity: o.ei ?? 1, side: o.side ?? THREE.FrontSide, transparent: !!o.op, opacity: o.op ?? 1 });
  return mats[k];
}
const C = { olive: 0x58634a, oliveD: 0x3e4533, cream: 0xbfb594, steel: 0x7a7464, steelD: 0x47453d, brass: 0xb5853a, red: 0x962c22, black: 0x1c1b19, wood: 0x6b4a2a, bed: 0x8c8366, blue: 0x3a5f8a, yellow: 0xc29a2a, green: 0x4f7a3a, teal: 0x2f8f83 };
const BR = { m: .6, r: .4 };

let TAG = null; const TAGS = {};
function tagged(id, fn) { const prev = TAG; TAG = id; fn(); TAG = prev; }
function add(o, p = [0, 0, 0], r = [0, 0, 0], parent = root) { o.position.set(...p); o.rotation.set(...r); parent.add(o); o.castShadow = true; o.receiveShadow = true; if (TAG && parent === root) (TAGS[TAG] ||= []).push(o); return o; }
function box(w, h, d, c, p, r, o, parent) { return add(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M(c, o)), p, r, parent); }
function cyl(rt, rb, h, c, p, r, seg = 12, o, parent) { return add(new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), M(c, o)), p, r, parent); }
function sph(rad, c, p, o, parent) { return add(new THREE.Mesh(new THREE.SphereGeometry(rad, 10, 8), M(c, o)), p, [0, 0, 0], parent); }
function tube(pts, rad, c, o = {}, seg = 40) {
  const curve = new THREE.CatmullRomCurve3(pts.map(q => new THREE.Vector3(...q)));
  add(new THREE.Mesh(new THREE.TubeGeometry(curve, seg, rad, 6), M(c, o))); return curve;
}
function canvasTex(w, h, draw, live) {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h; const x = cv.getContext("2d");
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  const upd = time => { draw(x, w, h, time); t.needsUpdate = true; };
  upd(0); if (live) texUpd.push(upd); return t;
}
function screen(w, h, p, r, draw, live = true, px = 256) {
  const t = canvasTex(px, Math.round(px * h / w), draw, live);
  return add(new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })), p, r);
}
function wheel(rad, c, p, r, spokes = 3) {
  const g = new THREE.Group(); add(g, p, r);
  g.add(new THREE.Mesh(new THREE.TorusGeometry(rad, rad * .1, 6, 20), M(c, BR)));
  for (let i = 0; i < spokes; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(rad * 2, rad * .09, rad * .09), M(c, BR)); s.rotation.z = i * Math.PI / spokes; g.add(s); }
  return g;
}
function crew(p, ry = 0, col = 0xc0392b) {
  const g = new THREE.Group(); add(g, p, [0, ry, 0]);
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(.22, .55, 3, 8), M(0x55593f)); body.position.y = .78; g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(.18, 10, 8), M(0xb08a6a)); head.position.y = 1.38; g.add(head);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(.19, .19, .1, 10), M(0x2a2c24)); cap.position.y = 1.5; g.add(cap);
  const band = new THREE.Mesh(new THREE.TorusGeometry(.2, .04, 4, 12), M(col, { e: col, ei: .6 })); band.position.y = 1.08; band.rotation.x = Math.PI / 2; g.add(band);
  for (const sx of [-.12, .12]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(.14, .5, .16), M(0x3f4332)); leg.position.set(sx, .25, 0); g.add(leg); }
  const ph = Math.random() * 6; anims.push(t => g.position.y = p[1] + Math.sin(t * 1.5 + ph) * .01);
  return g;
}
function wallYZ(th, rr = R - .1) { return [rr * Math.sin(th), rr * Math.cos(th)]; }

// ---------- gövde ----------
function hull() {
  const th0 = .4 * Math.PI, th1 = 1.6 * Math.PI;
  const geo = new THREE.CylinderGeometry(R, R, 2 * HL, 40, 1, true, th0, th1 - th0); geo.rotateZ(Math.PI / 2);
  add(new THREE.Mesh(geo, M(C.olive, { side: THREE.DoubleSide })));
  const g2 = new THREE.CylinderGeometry(R - .03, R - .03, 2 * HL, 40, 1, true, Math.PI - .1, .75); g2.rotateZ(Math.PI / 2);
  add(new THREE.Mesh(g2, M(C.cream, { side: THREE.DoubleSide })));
  for (let x = -HL + .6; x <= HL - .5; x += 1.25) {
    const pts = []; for (let i = 0; i <= 22; i++) { const th = th0 + (th1 - th0) * i / 22; const [y, z] = wallYZ(th, R - .07); pts.push([x, y, z]); }
    tube(pts, .05, C.oliveD, {}, 24);
  }
  const zb = -Math.sqrt(R * R - FY * FY), zf = 1.3, fw = zf - zb;
  const gt = canvasTex(64, 64, (x, W, H) => { x.fillStyle = "#3a3832"; x.fillRect(0, 0, W, H); x.fillStyle = "#57534a"; for (let i = 0; i < 8; i++) { x.fillRect(i * 8, 0, 3, H); x.fillRect(0, i * 8, W, 2); } });
  gt.wrapS = gt.wrapT = THREE.RepeatWrapping; gt.repeat.set(2 * HL * 1.4, fw * 1.4);
  add(new THREE.Mesh(new THREE.BoxGeometry(2 * HL, .1, fw), new THREE.MeshStandardMaterial({ map: gt, roughness: .8, metalness: .3 })), [0, FY - .05, (zb + zf) / 2]);
  box(2 * HL, .12, .06, C.yellow, [0, FY + .02, zf - .03]);
  // borular (tavan boyunca)
  [[C.steel, .0], [C.black, .12], [C.red, .24]].forEach(([c, d]) => cyl(.05, .05, 2 * HL, c, [0, 2.05 - d * .3, -1.0 - d], [0, 0, Math.PI / 2], 6));
  // bölmeler
  for (const bx of [-HL, -10, -5, 0, 5, 10, HL]) bulkhead(bx, Math.abs(bx) === HL);
  // kule
  box(5, 1.5, 1.5, C.oliveD, [8.6, R + .6, -.6]);
  box(4.4, .12, 1.6, C.oliveD, [8.6, R + 1.4, -.6]);
  cyl(.08, .08, 2.2, C.steelD, [9.8, R + 2.1, -.6]);
  cyl(.05, .05, 1.6, C.steelD, [7.6, R + 1.9, -.6]);
}
function bulkhead(x, solid) {
  const th0 = .4 * Math.PI, th1 = 1.6 * Math.PI, s = new THREE.Shape();
  for (let i = 0; i <= 40; i++) { const th = th0 + (th1 - th0) * i / 40; const u = R * Math.cos(th), v = R * Math.sin(th); i ? s.lineTo(u, v) : s.moveTo(u, v); }
  s.closePath();
  if (!solid) { const h = new THREE.Path(); h.absellipse(-.2, -.35, .55, .82, 0, Math.PI * 2, false); s.holes.push(h); }
  const m = new THREE.Mesh(new THREE.ShapeGeometry(s, 24), M(solid ? C.oliveD : C.steel, { side: THREE.DoubleSide }));
  add(m, [x, 0, 0], [0, -Math.PI / 2, 0]);
  if (!solid) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.62, .06, 6, 24), M(C.steelD, BR)); ring.scale.set(1, 1.4, 1);
    add(ring, [x, -.35, -.2], [0, Math.PI / 2, 0]);
  }
}

// ---------- odalar ----------
const SEA = (x, W, H, t) => {
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#1d4f5a"); g.addColorStop(1, "#0a1f26"); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.fillStyle = "rgba(160,220,210,.25)"; for (let i = 0; i < 26; i++) { const px = (i * 53 + t * 18) % W, py = (i * 37 + t * 9 * (i % 3 + 1)) % H; x.fillRect(W - px, py, 2, 2); }
  x.fillStyle = "#06141a"; x.beginPath(); x.moveTo(0, H); x.lineTo(0, H * .7); x.lineTo(W * .3, H * .55 + Math.sin(t * .3) * 4); x.lineTo(W * .5, H * .8); x.lineTo(W, H * .6); x.lineTo(W, H); x.fill();
};
// ---------- oda ortak detayı ----------
function wallKit(X, seed = 0) {
  // arka duvarda vanalar, göstergeler, kablo kanalı
  box(4.6, .1, .12, C.steelD, [X, 1.25, -R + .42]);
  for (let i = 0; i < 3; i++) cyl(.025, .025, 4.6, [C.red, C.black, C.blue][i], [X, 1.14 - i * .07, -R + .48], [0, 0, Math.PI / 2], 6);
  const wx = X + (seed % 2 ? 2.0 : -2.0);
  const w = wheel(.16, C.red, [wx, 1.02, -R + .62], [0, 0, 0], 2);
  const g = new THREE.Group(); add(g, [wx + (seed % 2 ? -.45 : .45), 1.0, -R + .58]);
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(.13, .13, .06, 16), M(C.brass, BR)).rotateX(Math.PI / 2));
  const f = new THREE.Mesh(new THREE.CircleGeometry(.11, 16), M(0xe8dcb8, { e: 0x2a2418 })); f.position.z = .035; g.add(f);
  const n = new THREE.Mesh(new THREE.BoxGeometry(.09, .012, .01), M(C.red)); n.position.set(.03, 0, .04); g.add(n); const ph = seed * 1.7; anims.push(t => n.rotation.z = Math.sin(t * .8 + ph) * .4 + .3);
}
function hatchWheel(x) { for (const s of [-1, 1]) wheel(.18, C.steelD, [x + s * .06, -.35, -.2], [0, Math.PI / 2, 0], 3); }

// ---------- 1 KAPTAN ----------
function room1() {
  const X = ROOM_X[1];
  tagged("dumen", () => {
    screen(2.2, 1.2, [14.92, .7, -.6], [0, -Math.PI / 2, 0], SEA);
    const fr = new THREE.Mesh(new THREE.TorusGeometry(.75, .08, 6, 6), M(C.brass, BR)); fr.scale.set(1.6, .9, 1); add(fr, [14.9, .7, -.6], [0, Math.PI / 2, Math.PI / 6]);
    box(.8, 1.0, 2.0, C.oliveD, [14.1, FY + .5, -.6]);
    const w = wheel(.42, C.brass, [13.6, .45, -.6], [0, Math.PI / 2, 0]); anims.push(t => w.rotation.x = Math.sin(t * .6) * .5);
    box(.12, .5, .1, 0xe07b2a, [13.95, .25, .3], [0, 0, -.3]); box(.12, .5, .1, C.yellow, [13.95, .25, .5], [0, 0, .3]);
    cyl(.07, .07, 1.6, C.steelD, [12.9, .9, .2]); box(.25, .2, .3, C.steelD, [12.9, .15, .2]);
  });
  tagged("otopilot", () => {
    box(.45, .35, .55, C.steelD, [14.2, .2, -1.65]);
    const ap = sph(.07, 0x3fd18a, [13.96, .3, -1.65], { e: 0x3fd18a, ei: 2 }); anims.push(t => { const c = (t % 8) < 5; ap.material = M(c ? 0x3fd18a : 0xe0822a, { e: c ? 0x3fd18a : 0xe0822a, ei: 2 }); });
  });
  tagged("harita", () => { box(1.6, .9, 1.1, C.wood, [11.4, FY + .45, -.4]); screen(1.5, 1.0, [11.4, FY + .92, -.4], [-Math.PI / 2, 0, 0], MAPTEX); });
  tagged("pano", () => { box(1.95, 1.05, .08, C.steelD, [12.2, .5, -R + .2]); screen(1.8, .9, [12.2, .5, -R + .25], [0, 0, 0], PANEL); });
  tagged("boru", () => {
    for (let i = 0; i < 5; i++) { cyl(.05, .13, .24, C.brass, [10.55 + i * .26, 1.45, -1.78], [Math.PI / 2.4, 0, 0], 12, BR); cyl(.035, .035, .5, C.brass, [10.55 + i * .26, 1.75, -1.95], [0, 0, 0], 6, BR); }
    cyl(.05, .05, 2 * HL, C.brass, [0, 2.02, -1.98], [0, 0, Math.PI / 2], 8, BR);
    for (const x of [7.6, 2.6, -2.4, -7.4, -12.4]) { cyl(.035, .035, .55, C.brass, [x, 1.74, -1.98], [0, 0, 0], 6, BR); cyl(.05, .12, .22, C.brass, [x, 1.42, -1.84], [Math.PI / 2.4, 0, 0], 12, BR); }
  });
  wallKit(X, 1); sign("KAPTAN · ПОСТ", [12.4, 1.65, -R + .45]);
  crew([13.2, FY, -.6], -Math.PI / 2, 0xc0392b);
}
const MAPTEX = (x, W, H, t) => {
  x.fillStyle = "#0f2c2a"; x.fillRect(0, 0, W, H);
  x.strokeStyle = "rgba(80,190,170,.55)"; x.lineWidth = 2;
  for (let k = 0; k < 6; k++) { x.beginPath(); for (let i = 0; i <= 40; i++) { const px = i / 40 * W, py = H * (.2 + k * .13) + Math.sin(i * .5 + t * 1.2 + k) * 5; i ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); }
  const on = (t % 3) < 1.6;
  if (on) { x.fillStyle = "#ff5a48"; [[.35, .4], [.6, .62], [.78, .3]].forEach(([a, b]) => { x.beginPath(); x.arc(a * W, b * H, 7, 0, 7); x.fill(); }); }
  x.fillStyle = "rgba(232,123,42,.35)"; x.beginPath(); x.moveTo(W * .5, 0); x.lineTo(W * .38, H * .5); x.lineTo(W * .62, H * .5); x.fill();
  x.fillStyle = "#8fe38a"; x.beginPath(); x.moveTo(W * .12, H * .75); x.lineTo(W * .2, H * .7); x.lineTo(W * .18, H * .8); x.fill();
};
const PANEL = (x, W, H, t) => {
  x.fillStyle = "#1c1b19"; x.fillRect(0, 0, W, H);
  ["RADAR", "YATAKH.", "ELEKTRİK", "TORPİDO", "MOTOR"].forEach((n, i) => {
    const cx = W * (.12 + i * .19), bad = i === 2 && Math.floor(t * 2.5) % 2 === 0;
    x.fillStyle = bad ? "#ff3b2a" : (i === 2 ? "#5a1a14" : "#3fa35a"); x.beginPath(); x.arc(cx, H * .42, 14, 0, 7); x.fill();
    x.fillStyle = "#d8d0bb"; x.font = "bold 12px Arial"; x.textAlign = "center"; x.fillText(n, cx, H * .82);
  });
};
function sign(txt, p, r = [0, 0, 0], w = 1.6) {
  return screen(w, .28, p, r, (x, W, H) => { x.fillStyle = "#c9bb94"; x.fillRect(0, 0, W, H); x.strokeStyle = "#8a1f17"; x.lineWidth = 4; x.strokeRect(2, 2, W - 4, H - 4); x.fillStyle = "#8a1f17"; x.font = `bold ${H * .58}px Impact,Arial`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(txt, W / 2, H / 2 + 1); }, false, 320);
}

// ---------- 2 RADAR (jam radyosu + sonar) ----------
const RADIO = (x, W, H, t) => {
  x.fillStyle = "#07160f"; x.fillRect(0, 0, W, H); x.fillStyle = "#8fe38a"; x.font = `bold ${H * .32}px Consolas,monospace`; x.textAlign = "left"; x.textBaseline = "middle";
  x.fillText("A> 98.176 K", W * .05, H * .3);
  x.fillStyle = "#ffd25a"; let px = W - ((t * 60) % (W * 1.6)); for (const m of "−··  ·−  ·−··   ") { if (m === "·") { x.fillRect(px, H * .7, 8, 8); px += 14; } else if (m === "−") { x.fillRect(px, H * .7, 24, 8); px += 30; } else px += 14; }
};
const RADAR = (x, W, H, t) => {
  x.fillStyle = "#07160f"; x.fillRect(0, 0, W, H); const cx = W / 2, cy = H / 2, r = Math.min(W, H) * .44;
  x.strokeStyle = "rgba(90,220,140,.4)"; x.lineWidth = 2; for (const k of [.33, .66, 1]) { x.beginPath(); x.arc(cx, cy, r * k, 0, 7); x.stroke(); }
  const a = t * 1.6; x.strokeStyle = "rgba(120,255,160,.9)"; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); x.stroke();
  x.fillStyle = "#ff5a48"; x.beginPath(); x.arc(cx + r * .5, cy - r * .35, 6, 0, 7); x.fill(); x.beginPath(); x.arc(cx - r * .4, cy + r * .3, 6, 0, 7); x.fill();
};
const GRID = (x, W, H, t) => {
  x.fillStyle = "#0c1a12"; x.fillRect(0, 0, W, H); x.strokeStyle = "rgba(90,220,140,.45)"; x.lineWidth = 1.5;
  for (let i = 1; i < 6; i++) { x.beginPath(); x.moveTo(i * W / 6, 0); x.lineTo(i * W / 6, H); x.stroke(); x.beginPath(); x.moveTo(0, i * H / 6); x.lineTo(W, i * H / 6); x.stroke(); }
  x.fillStyle = "#ffd25a"; x.font = `bold ${H / 8}px Arial`; x.textAlign = "center"; x.fillText("2", W * .42, H * .6); x.fillText("1", W * .58, H * .43);
  x.fillStyle = "#ff5a48"; x.fillRect(W * .5 + 4, H * .5 + 4, W / 6 - 8, H / 6 - 8);
  const sx = ((t * .3) % 1) * W; x.fillStyle = "rgba(95,207,122,.25)"; x.fillRect(sx, 0, 8, H);
};
const CHALK = (x, W, H) => {
  x.fillStyle = "#1e2420"; x.fillRect(0, 0, W, H); x.fillStyle = "#e8e4d0"; x.font = `${H * .13}px "Segoe Print","Comic Sans MS",cursive`; x.textAlign = "left";
  ["E ·   T −", "A ·−  I ··  M −−  N −·", "D −··  G −−·  K −·−  O −−−", "R ·−·  S ···  U ··−  W ·−−", "B −···  L ·−··  …"].forEach((s, i) => x.fillText(s, 10, H * (.17 + i * .18)));
};
function room2() {
  const X = ROOM_X[2];
  tagged("radar", () => {
    box(1.9, 1.15, .62, C.oliveD, [X + .9, FY + .58, -R + .78]);
    screen(1.3, .42, [X + .9, .05, -R + 1.1], [-.2, 0, 0], RADIO);
    for (const dx of [.4, 1.4]) { const k = cyl(.17, .17, .12, 0x26292b, [X + dx, -.42, -R + 1.12], [Math.PI / 2 - .2, 0, 0], 18); const tick = box(.03, .1, .02, C.yellow, [X + dx, -.34, -R + 1.2]); anims.push(t => k.rotation.y = Math.sin(t * .9 + dx) * 1.2); }
    ["K", "D", "G", "B"].forEach((d, i) => box(.1, .1, .06, i === 0 ? 0xe0a33a : 0x3a4048, [X + .75 + i * .14, -.45, -R + 1.13]));
    const lockL = sph(.05, 0x5fcf7a, [X + 1.75, -.1, -R + 1.13], { e: 0x5fcf7a, ei: 2 }); anims.push(t => lockL.visible = (t % 4) > 1);
    screen(1.6, .8, [X + .7, 1.15, -R + .44], [0, 0, 0], CHALK, false);
    box(1.3, 1.0, .6, C.oliveD, [X - .6, FY + .5, -R + .8]);
    screen(.8, .8, [X - .6, .25, -R + 1.12], [-.25, 0, 0], RADAR);
    box(.9, .06, .3, 0x2a2d30, [X - .6, -.48, -R + 1.25]);
  });
  tagged("mayin", () => {
    box(1.1, 1.0, .6, C.oliveD, [X - 1.9, FY + .5, -R + .8]);
    screen(.8, .8, [X - 1.9, .25, -R + 1.12], [-.25, 0, 0], GRID);
    cyl(.15, .18, .12, C.black, [X - 1.9, .9, -R + .95]);
  });
  cyl(.06, .06, 3.2, C.steelD, [X + 2.1, .5, -1.4]);
  wallKit(X, 2); sign("RADAR · РЛС", [X - .6, 1.65, -R + .45]);
  crew([X + 1.75, FY, -.05], Math.PI * .85, 0x2f8f83); crew([X - 1.9, FY, -.1], Math.PI, 0x2f8f83);
}

// ---------- 3 YATAKHANE ----------
const DIAL = (x, W, H, t) => {
  x.fillStyle = "#e8dcb8"; x.beginPath(); x.arc(W / 2, H / 2, W * .46, 0, 7); x.fill();
  [[0, .75, "#3fa35a"], [.75, .9, "#e0a33a"], [.9, 1, "#c0392b"]].forEach(([s, e, c]) => { x.beginPath(); x.arc(W / 2, H / 2, W * .38, Math.PI * .75 + s * Math.PI * 1.5, Math.PI * .75 + e * Math.PI * 1.5); x.strokeStyle = c; x.lineWidth = W * .07; x.stroke(); });
  const v = (Math.sin(t * .4) + 1) / 2 * .9, an = Math.PI * .75 + v * Math.PI * 1.5; x.strokeStyle = "#8a1f17"; x.lineWidth = W * .04; x.beginPath(); x.moveTo(W / 2, H / 2); x.lineTo(W / 2 + Math.cos(an) * W * .34, H / 2 + Math.sin(an) * W * .34); x.stroke();
  x.fillStyle = "#333"; x.font = `bold ${W * .1}px Arial`; x.textAlign = "center"; x.fillText("PRESSURE", W / 2, H * .8);
};
function room3() {
  const X = ROOM_X[3];
  tagged("elkitabi", () => {
    for (const dx of [-1.5, .1]) for (const y of [FY + .45, FY + 1.35]) { box(1.5, .14, .75, C.steelD, [X + dx, y, -R + 1.0]); box(1.4, .12, .65, C.bed, [X + dx, y + .12, -R + 1.0]); box(.35, .1, .5, 0xd8d0bb, [X + dx - .5, y + .22, -R + 1.0]); }
    for (const dx of [-2.3, -.7, .9]) cyl(.03, .03, 1.9, C.steelD, [X + dx, FY + .95, -R + .65]);
    box(.3, .06, .22, 0x8a2a20, [X - 1.1, FY + .64, -R + 1.15], [0, .3, 0]);
  });
  tagged("oksijen", () => {
    for (const dx of [1.35, 2.25]) {
      const tb = cyl(.3, .3, 1.45, 0x6f8a7a, [X + dx, FY + .73, -R + .95], [0, 0, 0], 16, { m: .4, r: .5 });
      anims.push(t => { const s = 1 + Math.max(0, Math.sin(t * .4)) * .07; tb.scale.set(s, 1, s); });
      for (const yy of [FY + .4, FY + 1.1]) cyl(.315, .315, .06, 0x3a3a32, [X + dx, yy, -R + .95]);
      cyl(.035, .035, .45, C.steel, [X + dx, FY + 1.67, -R + .95]);
      const h = box(.44, .07, .07, C.red, [X + dx, FY + 1.9, -R + .95]); anims.push(t => h.position.y = FY + 1.9 - Math.max(0, Math.sin(t * .4 + 2.6)) * .1);
    }
    screen(.42, .42, [X + 1.8, -.15, -R + .6], [0, 0, 0], DIAL);
  });
  tagged("fan", () => {
    cyl(.44, .44, .3, C.steelD, [X - .3, 1.72, -1.35], [Math.PI / 2, 0, 0], 18);
    const blades = new THREE.Group(); add(blades, [X - .3, 1.72, -1.18]);
    for (let i = 0; i < 5; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(.72, .12, .02), M(C.cream)); b.rotation.z = i * Math.PI / 5 * 2; blades.add(b); }
    anims.push(t => blades.rotation.z = ((t % 12) < 8 ? t * 8 : 8 * 8 + (t % 12 - 8) * .3));
    const sw = box(.14, .22, .06, C.steelD, [X + .45, 1.1, -R + .62]); box(.04, .1, .04, C.red, [X + .45, 1.13, -R + .67]);
  });
  wallKit(X, 3); sign("YATAKHANE · КУБРИК", [X - .7, 1.65, -R + .45], [0, 0, 0], 2);
}

// ---------- 4 ELEKTRİK (jam sigorta + kablo) ----------
const FUSETEX = (x, W, H, t) => {
  x.fillStyle = "#2c2622"; x.fillRect(0, 0, W, H);
  const lit = Math.floor(t / 4) % 2 === 0; [0, 2, 4].forEach(i => { x.fillStyle = lit ? "#5fcf7a" : "#d8d8d0"; x.beginPath(); x.arc(W * .08, H * (.12 + i * .19), H * .06, 0, 7); x.fill(); });
  [1, 3].forEach(i => { x.fillStyle = "#d8d8d0"; x.beginPath(); x.arc(W * .08, H * (.12 + i * .19), H * .06, 0, 7); x.fill(); });
  const L = [["Z1", "S3", "A2", "F5", "Z4"], ["A5", "Z3", "F1", "S2", "A3"], ["S5", "F2", "Z5", "A1", "S4"], ["F3", "A4", "S1", "Z2", "F4"]];
  L.forEach((row, j) => row.forEach((s, i) => { const a = W * (.2 + i * .16), b = H * (.06 + j * .235); x.fillStyle = "#1a1c1e"; x.fillRect(a, b, W * .11, H * .15); const down = s === "Z3" && !lit; x.fillStyle = down ? "#5fcf7a" : "#9a9a92"; x.fillRect(a + W * .035, down ? b + H * .08 : b + H * .015, W * .04, H * .055); x.fillStyle = "#bbb"; x.font = `bold ${H * .045}px Arial`; x.textAlign = "center"; x.fillText(s, a + W * .055, b + H * .2); }));
};
const CABLETEX = (x, W, H, t) => {
  x.fillStyle = "#141618"; x.fillRect(0, 0, W, H);
  ["#c0392b", "#3fa35a", "#2a6fd1", "#e0b040"].forEach((c, i) => { x.fillStyle = i === 2 ? c : "#2a2f33"; x.fillRect(W * (.25 + i * .14), H * .06, W * .08, H * .08); x.fillStyle = "#999"; x.font = `bold ${H * .05}px Arial`; x.textAlign = "center"; x.fillText("KYMS"[i], W * (.29 + i * .14), H * .2); });
  const ok = (t % 8) > 5; x.fillStyle = ok ? "#5fcf7a" : "#ff4a38"; x.beginPath(); x.arc(W * .9, H * .1, H * .04, 0, 7); x.fill();
  const cols = ["#e07b2a", "#e8e8e0", "#2a2a2a", "#8a4ac0"], to = [1, 3, 0, 2], k = Math.min(1, (t % 8) / 5);
  cols.forEach((c, i) => { const y0 = H * (.32 + i * .17), y1 = H * (.32 + to[i] * .17), n = Math.min(1, Math.max(0, k * 4 - i)); x.strokeStyle = c; x.lineWidth = H * .035; x.beginPath(); x.moveTo(W * .08, y0); if (n > 0) x.bezierCurveTo(W * .4, y0 + H * .1, W * .5, y1 + H * .1, W * (.08 + .72 * n), y0 + (y1 - y0) * n); else x.lineTo(W * .2, y0 + H * .08); x.stroke(); x.fillStyle = "#3a3e42"; x.fillRect(W * .8, H * (.29 + i * .17), W * .14, H * .07); });
};
function room4() {
  const X = ROOM_X[4];
  tagged("sigorta", () => {
    box(1.75, 1.45, .3, 0x5a463a, [X - 1.0, .35, -R + .65], [0, 0, 0], { r: .9 });
    screen(1.6, 1.3, [X - 1.0, .35, -R + .81], [0, 0, 0], FUSETEX);
    const lid = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.4, .04), M(0x101214, { op: .55, r: .2 })); lid.geometry.translate(.85, 0, 0); add(lid, [X - 1.85, .35, -R + .84], [0, -1.15, 0]);
    box(.36, .36, .01, 0xe8d878, [X - 1.4, .5, -R + 1.42], [0, -1.15, 0]);
    tube([[X - 1.5, -.37, -R + .7], [X - 1.5, -.9, -R + .65], [X - 1.5, FY + .05, -R + .7]], .05, C.black, {}, 8);
    tube([[X - .5, -.37, -R + .7], [X - .5, -.9, -R + .65], [X - .5, FY + .05, -R + .7]], .05, C.black, {}, 8);
  });
  tagged("kablo", () => {
    box(1.25, 1.25, .5, 0x16191b, [X + 1.05, .15, -R + .7]);
    screen(1.15, 1.15, [X + 1.05, .15, -R + .96], [0, 0, 0], CABLETEX);
    box(1.3, 1.3, .04, 0x101214, [X + 1.05, .15, -R + .99], [0, 0, 0], { op: .35, r: .1 });
    box(.06, .2, .05, C.brass, [X + 1.62, .15, -R + 1.03], [0, 0, 0], BR);
    box(.3, .25, .01, 0xe8e0c8, [X + 1.95, .55, -R + .62]);
  });
  const lever = box(.08, .5, .08, C.red, [X + 2.1, -.3, -R + .7]); anims.push(t => lever.rotation.z = Math.sin(t * .8) * .2);
  wallKit(X, 4); sign("ELEKTRİK · ЩИТ", [X, 1.65, -R + .45], [0, 0, 0], 1.8);
  crew([X - .2, FY, -.4], Math.PI, 0xe0a33a);
}

// ---------- 5 TORPİDO ----------
function torpedo(p, r = [0, 0, Math.PI / 2], len = 2.6) {
  const g = new THREE.Group(); add(g, p, r);
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(.24, .24, len, 16), M(0x4a5a42, { r: .5, m: .35 })));
  const n = new THREE.Mesh(new THREE.SphereGeometry(.24, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), M(0x4a5a42, { r: .5, m: .35 })); n.position.y = len / 2; g.add(n);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(.25, .25, .1, 16), M(C.red)); band.position.y = len / 2 - .3; g.add(band);
  const tail = new THREE.Mesh(new THREE.CylinderGeometry(.24, .1, .35, 16), M(0x3a4434)); tail.position.y = -len / 2 - .17; g.add(tail);
  for (let i = 0; i < 4; i++) { const f = new THREE.Mesh(new THREE.BoxGeometry(.03, .28, .4), M(C.steelD)); f.position.y = -len / 2 - .2; f.rotation.y = i * Math.PI / 2; g.add(f); }
  return g;
}
function room5() {
  const X = ROOM_X[5];
  tagged("atesh", () => {
    cyl(.5, .5, .12, C.steelD, [-9.96, -.25, -1.0], [0, 0, Math.PI / 2], 20, BR);
    const door = cyl(.42, .42, .1, C.brass, [-9.9, -.25, -1.0], [0, 0, Math.PI / 2], 20, BR);
    box(3.2, .1, .7, C.steelD, [X - .1, FY + .55, -R + 1.0]); box(3.2, .1, .7, C.steelD, [X - .1, FY + 1.15, -R + 1.0]);
    torpedo([X - .1, FY + .85, -R + 1.0]); torpedo([X - .1, FY + 1.45, -R + 1.05]);
    box(2.4, .14, .45, C.steel, [X - .9, -.62, -1.0]);
    for (const dx of [-1.9, -.1]) box(.1, .7, .1, C.steelD, [X + dx, -1.0, -1.0]);
    const sled = torpedo([X - .6, -.3, -1.0]);
    anims.push(t => { const k = (t % 9) / 9; sled.position.x = X - .6 - Math.min(1, Math.max(0, (k - .35) * 3)) * .7; });
    box(4.4, .08, .08, C.yellow, [X, 1.95, -1.0]);
    const tr = box(.3, .2, .25, C.steelD, [X, 1.82, -1.0]); const hook = cyl(.01, .01, .8, 0x888888, [X, 1.35, -1.0]);
    anims.push(t => { tr.position.x = X + Math.sin(t * .7) * 1.2; hook.position.x = tr.position.x; });
  });
  tagged("karsi", () => {
    box(1.15, 1.1, .6, C.oliveD, [X + 1.65, FY + .55, -R + .75]);
    screen(.78, .78, [X + 1.65, .32, -R + 1.06], [-.25, 0, 0], RADAR);
    const js = cyl(.035, .035, .32, C.black, [X + 1.65, -.22, -R + 1.25], [.5, 0, 0]); sph(.06, C.red, [X + 1.65, -.08, -R + 1.33]);
    anims.push(t => js.rotation.z = Math.sin(t * 1.3) * .25);
  });
  wallKit(X, 5); sign("TORPİDO · ТОРПЕДА", [X + .4, 1.65, -R + .45], [0, 0, 0], 2);
  crew([X + 1.0, FY, -.3], Math.PI, 0xe0a33a);
}

// ---------- 6 MOTOR · AKÜ ----------
function room6() {
  const X = ROOM_X[6];
  tagged("isinma", () => {
    const eng = box(2.0, 1.1, 1.1, 0x5a4a3a, [X + .3, FY + .55, -1.1], [0, 0, 0], { m: .4 });
    anims.push(t => { const h = (t % 10) / 10; eng.material = M(0x5a4a3a, { m: .4, e: 0xff4a1a, ei: Math.max(0, h - .5) * .9 }); });
    for (let i = 0; i < 4; i++) { cyl(.15, .15, .4, C.steel, [X - .4 + i * .48, FY + 1.3, -1.1]); cyl(.05, .05, .5, C.black, [X - .4 + i * .48, FY + 1.7, -1.1]); }
    for (const [dx, dz] of [[-1.0, -1.1], [1.6, -1.1], [.3, .05]]) {
      cyl(.05, .05, .9, C.steelD, [X + dx, FY + .45, dz]); cyl(.12, .14, .15, C.steelD, [X + dx, FY + .07, dz]);
      const h = box(.36, .06, .06, C.red, [X + dx, FY + .92, dz]); anims.push(t => h.position.y = FY + .92 - (Math.floor(t * 1.2) % 2) * .12);
    }
  });
  tagged("yakit", () => { box(1.1, .9, .06, C.steelD, [X - 1.4, .65, -R + .46]); screen(1.0, .8, [X - 1.4, .65, -R + .5], [0, 0, 0], PIPES); cyl(.18, .18, .5, 0x7a3a1a, [X - 2.1, FY + .25, -1.6]); });
  tagged("aku", () => { for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) box(.5, .42, .55, 0x2c3a44, [X + 1.35 + j * .55, FY + .22 + i * .45, -R + .85]); box(.55, .55, .06, C.steelD, [X + 1.6, 1.0, -R + .48]); screen(.5, .5, [X + 1.6, 1.0, -R + .52], [0, 0, 0], COLORS); });
  wallKit(X, 6); sign("MOTOR · ДИЗЕЛЬ", [X, 1.65, -R + .45], [0, 0, 0], 2);
  crew([X - .6, FY, .2], Math.PI * .8, 0x6c9a3a);
}
const PIPES = (x, W, H, t) => {
  x.fillStyle = "#1c1b19"; x.fillRect(0, 0, W, H); const n = 4, cw = W / n, ch = H / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const lit = (i + j) <= Math.floor((t * 1.2) % 8); x.strokeStyle = lit ? "#e0a33a" : "#6d675a"; x.lineWidth = 10;
    const cx = i * cw + cw / 2, cy = j * ch + ch / 2; x.beginPath();
    if ((i + j) % 2) { x.moveTo(cx - cw / 2, cy); x.lineTo(cx + cw / 2, cy); } else { x.moveTo(cx, cy - ch / 2); x.lineTo(cx, cy); x.lineTo(cx + cw / 2, cy); }
    x.stroke();
  }
};
const COLS = ["#2a6fd1", "#e0b040", "#c0392b", "#e07b2a"];
const COLORS = (x, W, H, t) => {
  x.fillStyle = "#1c1b19"; x.fillRect(0, 0, W, H); const k = Math.floor(t * 1.5) % 6;
  COLS.forEach((c, i) => { x.fillStyle = c; x.globalAlpha = i === k % 4 ? 1 : .3; x.fillRect((i % 2) * W / 2 + 6, Math.floor(i / 2) * H / 2 + 6, W / 2 - 12, H / 2 - 12); });
  x.globalAlpha = 1;
};
function exterior() {
  // baş ve kıç konileri, pervane, dümen kanatları
  const bow = new THREE.CylinderGeometry(R, .35, 3.6, 40, 1, true); bow.rotateZ(Math.PI / 2); add(new THREE.Mesh(bow, M(C.olive, { side: THREE.DoubleSide })), [HL + 1.8, 0, 0]);
  const st = new THREE.CylinderGeometry(.3, R, 4.2, 40, 1, true); st.rotateZ(Math.PI / 2); add(new THREE.Mesh(st, M(C.olive, { side: THREE.DoubleSide })), [-HL - 2.1, 0, 0]);
  const prop = new THREE.Group(); add(prop, [-HL - 4.35, 0, 0]);
  for (let i = 0; i < 5; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(.06, 1.1, .3), M(C.brass, BR)); b.position.y = .45; const g = new THREE.Group(); g.rotation.x = i * Math.PI * 2 / 5; g.add(b); prop.add(g); }
  anims.push(t => prop.rotation.x = t * 3);
  box(1.4, 2.6, .08, C.oliveD, [-HL - 3.2, 0, 0]); box(1.4, .08, 2.6, C.oliveD, [-HL - 3.2, 0, 0]);
}

// ---------- sahne ----------
scene.add(new THREE.HemisphereLight(0xd8e0e8, 0x2a2620, 1.1));
const key = new THREE.DirectionalLight(0xffe2b8, 1.4); key.position.set(4, 10, 12); key.castShadow = true;
key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -18, right: 18, top: 6, bottom: -6 }); key.shadow.bias = -.0015; scene.add(key);
for (const x of [-12.5, -7.5, -2.5, 2.5, 7.5, 12.5]) { const l = new THREE.PointLight(0xffc98a, 6, 7, 1.6); l.position.set(x, 1.6, -.6); scene.add(l); const b = sph(.08, 0xffd9a0, [x, 1.95, -.9], { e: 0xffd9a0, ei: 1.5 }); }
hull(); exterior(); room1(); room2(); room3(); room4(); room5(); room6();

// ---------- seçim halkası, sıcak noktalar ----------
const ring = new THREE.Mesh(new THREE.TorusGeometry(.32, .035, 8, 32), new THREE.MeshBasicMaterial({ color: 0xff5a3c, toneMapped: false })); ring.visible = false; scene.add(ring);
let hot = [];
export function setHotspots(list, onPick) {
  hsLayer.innerHTML = ""; hot = list.map(s => {
    const el = document.createElement("button"); el.className = "hs"; el.innerHTML = `<i>${s.n}</i><span>${s.title}</span>`;
    el.onclick = () => onPick(s.id); hsLayer.appendChild(el);
    return { s, el, v: new THREE.Vector3(...s.p) };
  });
}
export function setRoomLabels(rooms, onPick) {
  rooms.forEach(r => { const el = document.createElement("button"); el.className = "rl"; el.textContent = `${r.no} · ${r.name.replace(" ODASI", "")}`; el.onclick = () => onPick(r.no); hsLayer.appendChild(el); hot.push({ room: r.no, el, v: new THREE.Vector3(ROOM_X[r.no], R + .35, -.2) }); });
}
let tween = null;
function fly(pos, tgt, dur = 1.1) { tween = { p0: camera.position.clone(), t0: controls.target.clone(), p1: pos, t1: tgt, s: performance.now(), d: dur * 1000 }; }
const zoomK = () => Math.max(1, 1.7 / camera.aspect);
export function focusRoom(no) { const x = ROOM_X[no], k = zoomK(); fly(new THREE.Vector3(x + .3, 1.6 * k, 9 * k), new THREE.Vector3(x, -.1, -1)); ring.visible = false; highlight(null); current = null; }
export function focusSystem(s) {
  ring.visible = true; ring.position.set(...s.p); ring.lookAt(s.p[0], s.p[1], s.p[2] + 5);
  if (s.room) { const k = zoomK(); fly(new THREE.Vector3(s.p[0] + .8, s.p[1] + 1.4 * k, s.p[2] + 7.2 * k), new THREE.Vector3(s.p[0], s.p[1] - .1, s.p[2] - .3)); }
  else home();
  current = s; highlight(s.id);
}
let current = null, hi = [];
function highlight(id) {
  hi.forEach(h => h.m.material = h.orig); hi = [];
  (TAGS[id] || []).forEach(o => o.traverse(m => { if (m.isMesh && m.material && m.material.isMeshStandardMaterial) { const c = m.material.clone(); c.emissive = new THREE.Color(0xffa040); hi.push({ m, orig: m.material, c }); m.material = c; } }));
}
export function home() { fly(HOME.pos.clone(), HOME.tgt.clone()); highlight(null); current = null; ring.visible = false; }

let first = true;
function resize() {
  const w = view.clientWidth, h = view.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  const d = Math.max(20 / (Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect), 7 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
  HOME.pos.set(0, d * .28, d); scene.fog.near = d + 4; scene.fog.far = d + 45;
  if (first) { camera.position.copy(HOME.pos); controls.target.copy(HOME.tgt); first = false; }
}
addEventListener("resize", resize); new ResizeObserver(resize).observe(view); resize();

const v = new THREE.Vector3();
let lastTex = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const t = now / 1000;
  if (tween) { const k = Math.min(1, (now - tween.s) / tween.d), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; camera.position.lerpVectors(tween.p0, tween.p1, e); controls.target.lerpVectors(tween.t0, tween.t1, e); if (k >= 1) tween = null; }
  controls.update();
  anims.forEach(f => f(t));
  if (now - lastTex > 66) { texUpd.forEach(u => u(t)); lastTex = now; }
  ring.scale.setScalar(1 + Math.sin(t * 5) * .12);
  const pulse = .18 + .32 * (Math.sin(t * 4) + 1) / 2; hi.forEach(h => { if (h.m.material === h.c) h.c.emissiveIntensity = pulse; });
  renderer.render(scene, camera);
  const W = view.clientWidth, H = view.clientHeight, dist = camera.position.distanceTo(controls.target);
  hot.forEach(h => {
    v.copy(h.v).project(camera); const vis = v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05;
    const show = h.room ? dist > 16 : true;
    h.el.style.display = vis && show ? "" : "none";
    h.el.style.transform = `translate(${(v.x + 1) / 2 * W}px,${(1 - v.y) / 2 * H}px)`;
    if (h.s) h.el.classList.toggle("on", current && current.id === h.s.id);
    if (h.s) h.el.classList.toggle("far", dist > 16);
  });
}
requestAnimationFrame(frame);
window.dispatchEvent(new Event("gemi3d-ready"));
