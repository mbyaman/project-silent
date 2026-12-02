// Project Silent · Steam · sistem animasyonları (2D canvas, 480×270)
(function () {
const W = 480, H = 270, TAU = Math.PI * 2;
const COL = { bg0: "#0d1215", bg1: "#0a0e10", line: "#2e3a42", mut: "#8d979c", tx: "#ece8de", acc: "#e2513a", ok: "#5fcf7a", amb: "#e8a838", teal: "#3fb3a2", red: "#ff4a38", water: "#2a86c4" };
const A = {};
// ---------- yardımcılar ----------
function bg(x) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, COL.bg0); g.addColorStop(1, COL.bg1); x.fillStyle = g; x.fillRect(0, 0, W, H); }
function T(x, s, px, py, o = {}) { x.fillStyle = o.c || COL.tx; x.font = `${o.w || 600} ${o.s || 13}px "Segoe UI",Arial`; x.textAlign = o.a || "center"; x.textBaseline = "middle"; x.fillText(s, px, py); }
function R(x, a, b, w, h, f, st, lw = 2, r = 0) { x.beginPath(); if (r) x.roundRect(a, b, w, h, r); else x.rect(a, b, w, h); if (f) { x.fillStyle = f; x.fill(); } if (st) { x.strokeStyle = st; x.lineWidth = lw; x.stroke(); } }
function C(x, a, b, r, f, st, lw = 2) { x.beginPath(); x.arc(a, b, r, 0, TAU); if (f) { x.fillStyle = f; x.fill(); } if (st) { x.strokeStyle = st; x.lineWidth = lw; x.stroke(); } }
function L(x, pts, st, lw = 2, dash) { x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.strokeStyle = st; x.lineWidth = lw; x.setLineDash(dash || []); x.stroke(); x.setLineDash([]); }
function glow(x, a, b, r, c) { const g = x.createRadialGradient(a, b, 0, a, b, r); g.addColorStop(0, c); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(a - r, b - r, 2 * r, 2 * r); }
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = k => k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
function ph(t, ds) { const tot = ds.reduce((a, b) => a + b, 0); let u = t % tot; for (let i = 0; i < ds.length; i++) { if (u < ds[i]) return { i, k: u / ds[i] }; u -= ds[i]; } return { i: ds.length - 1, k: 1 }; }
function steps(x, labels, i) {
  const n = labels.length, w = (W - 40) / n; R(x, 0, H - 34, W, 34, "rgba(0,0,0,.35)");
  labels.forEach((l, j) => { const cx = 20 + w * j + w / 2, on = j === i, done = j < i;
    C(x, 20 + w * j + 12, H - 17, 9, on ? COL.acc : done ? "#2f4a3a" : "#1f272d", on ? "#fff" : null, 1.5);
    T(x, "" + (j + 1), 20 + w * j + 12, H - 16.5, { s: 10, c: on ? "#fff" : COL.mut, w: 700 });
    T(x, l, 20 + w * j + 26, H - 17, { s: 11, c: on ? COL.tx : done ? "#7fae8a" : COL.mut, a: "left", w: on ? 700 : 500 }); });
}
function cap(x, s, c) { T(x, s, W / 2, 18, { s: 14, c: c || COL.tx, w: 700 }); }
function sub(x, a, b, ang = 0, s = 1, c = COL.ok) { x.save(); x.translate(a, b); x.rotate(ang); x.scale(s, s); x.beginPath(); x.ellipse(0, 0, 18, 6, 0, 0, TAU); x.fillStyle = c; x.fill(); R(x, -3, -9, 7, 4, c); x.restore(); }
function subSide(x, a, b, s = 1, c = "#10161a") { x.save(); x.translate(a, b); x.scale(s, s); x.beginPath(); x.ellipse(0, 0, 46, 12, 0, 0, TAU); x.fillStyle = c; x.fill(); R(x, -6, -22, 22, 12, c, null, 0, 3); L(x, [[8, -22], [8, -32]], c, 2); x.restore(); }
function shipSide(x, a, b, s = 1, c = "#c9c2b0") { x.save(); x.translate(a, b); x.scale(s, s); x.beginPath(); x.moveTo(-40, 0); x.lineTo(40, 0); x.lineTo(32, 10); x.lineTo(-34, 10); x.closePath(); x.fillStyle = c; x.fill(); R(x, -10, -12, 18, 12, c); L(x, [[0, -12], [0, -22]], c, 2); x.restore(); }
function cone(x, a, top, h, w, al = .3) { x.beginPath(); x.moveTo(a - 8, top); x.lineTo(a - w, top + h); x.lineTo(a + w, top + h); x.lineTo(a + 8, top); x.closePath(); x.fillStyle = `rgba(232,123,42,${al})`; x.fill(); }
function meter(x, a, b, w, v, lab, marks) { R(x, a, b, w, 12, "#11181c", COL.line, 1.5, 3); const c = v > 60 ? COL.red : v > 40 ? COL.amb : COL.ok; R(x, a + 1, b + 1, (w - 2) * clamp(v / 100), 10, c, null, 0, 2); if (marks) marks.forEach(m => L(x, [[a + w * m / 100, b - 3], [a + w * m / 100, b + 15]], "#fff", 1)); if (lab) T(x, lab, a, b - 9, { s: 10, c: COL.mut, a: "left", w: 700 }); }
function pipeSeg(x, pts, c, lw = 8) { L(x, pts, "#3b3426", lw + 4); L(x, pts, c, lw); }
const ROOMS = ["MOTOR", "TORPİDO", "ELEKTRİK", "YATAKH.", "RADAR", "KAPTAN"];
function hullRow(x, y, fill, h = 58) {
  R(x, 22, y - 6, W - 44, h + 12, "#141b20", "#3a4650", 2, 30);
  for (let i = 0; i < 6; i++) { const a = 34 + i * 69; R(x, a, y, 64, h, fill ? fill(i) : "#1a2228", "#33404a", 1.5, 4); T(x, ROOMS[i], a + 32, y + h + 18, { s: 10, c: COL.mut, w: 700 }); }
}
const roomX = i => 34 + i * 69 + 32;

// ---------- KAPTAN ----------
A.dumen = (x, t) => { bg(x); const off = t * 70;
  for (const s of [-1, 1]) { x.beginPath(); x.moveTo(0, s < 0 ? 0 : H); for (let i = 0; i <= 48; i++) { const px = i * 10, py = 128 + s * 62 + Math.sin((px + off) * .018) * 30 + Math.sin((px + off) * .05) * 6; x.lineTo(px, py); } x.lineTo(W, s < 0 ? 0 : H); x.closePath(); x.fillStyle = "#1d2a2c"; x.fill(); }
  const f = px => 128 + Math.sin((px + off) * .018) * 30, ang = Math.atan2(f(166) - f(154), 12);
  for (let i = 1; i < 10; i++) C(x, 160 - i * 9, f(160 - i * 9), 3 - i * .25, `rgba(150,220,210,${.35 - i * .03})`);
  sub(x, 160, f(160), ang, 1.3);
  R(x, 300, 40, 160, 100, "#0e2a2e", "#5a5040", 4, 10); x.save(); x.beginPath(); x.roundRect(302, 42, 156, 96, 8); x.clip(); const g = x.createLinearGradient(0, 42, 0, 138); g.addColorStop(0, "#1f5a62"); g.addColorStop(1, "#08191c"); x.fillStyle = g; x.fillRect(302, 42, 156, 96);
  x.fillStyle = "#07141a"; x.beginPath(); x.moveTo(302, 138); x.lineTo(302, 110 + Math.sin(t) * 6); x.lineTo(360, 96); x.lineTo(400, 120); x.lineTo(458, 100 + Math.cos(t) * 6); x.lineTo(458, 138); x.fill(); x.restore();
  T(x, "ÖN CAM", 380, 152, { s: 10, c: COL.mut, w: 700 }); cap(x, "Kaptan camdan bakarak kanyondan geçer");
  steps(x, ["Camdan bak", "Hız ve derinlik", "Borudan emir ver"], Math.floor(t / 3) % 3);
};
A.harita = (x, t) => { bg(x); const p = ph(t, [2.5, 2, 4]);
  R(x, 20, 46, 150, 150, "#0a1a12", COL.line, 1.5, 6); T(x, "SONAR (RADAR ODASI)", 95, 36, { s: 10, c: COL.mut, w: 700 });
  for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) R(x, 25 + i * 29, 51 + j * 29, 27, 27, "#0f2419");
  const cur = [25 + 3 * 29 + 13, 51 + 1 * 29 + 13], marked = p.i > 0 || p.k > .6;
  C(x, cur[0], cur[1], 7, marked ? COL.red : "rgba(255,74,56,.25)");
  if (p.i === 0) { const mx = 40 + (cur[0] - 40) * ease(p.k), my = 200 + (cur[1] - 200) * ease(p.k); L(x, [[mx, my], [mx + 8, my + 12]], "#fff", 2); C(x, mx, my, 3, "#fff"); }
  if (p.i >= 1) { const k = p.i === 1 ? ease(p.k) : 1; L(x, [[175, 120], [175 + 60 * k, 120]], COL.amb, 3); x.fillStyle = COL.amb; x.beginPath(); x.moveTo(175 + 60 * k + 8, 120); x.lineTo(175 + 60 * k, 114); x.lineTo(175 + 60 * k, 126); x.fill(); }
  // 3D harita (izometrik)
  x.save(); x.translate(350, 120); T(x, "KAPTANIN 3D HARİTASI", 0, -84, { s: 10, c: COL.mut, w: 700 });
  for (let k = 0; k < 7; k++) { x.beginPath(); for (let i = 0; i <= 30; i++) { const u = i / 30 - .5, v = k / 6 - .5, px = (u - v) * 170, py = (u + v) * 60 + Math.sin(i * .6 + t * 1.5 + k) * 4; i ? x.lineTo(px, py) : x.moveTo(px, py); } x.strokeStyle = "rgba(63,179,162,.55)"; x.lineWidth = 1.5; x.stroke(); }
  const ping = (t % 2) / 2; C(x, -60, 30, 10 + ping * 130, null, `rgba(95,207,122,${1 - ping})`, 2); sub(x, -60, 30, -.4, .8);
  if (p.i === 2) { const on = Math.sin(ping * Math.PI) > .2; if (on) { glow(x, 20, -10, 22, "rgba(255,74,56,.6)"); C(x, 20, -10, 6, COL.red); } C(x, 70, 25, 6, null, "#555", 1.5); T(x, "işaretlenmedi = görünmez", 70, 44, { s: 9, c: "#666" }); }
  x.restore();
  cap(x, ["Sonarcı mayını işaretler", "İşaret kaptanın haritasına gider", "Mayın ping ile birlikte görünür"][p.i]);
  steps(x, ["İşaretle", "Haritaya düşer", "Ping ile görünür"], p.i);
};
A.pano = (x, t) => { bg(x); const p = ph(t, [2.2, 2.6, 2.4]);
  R(x, 40, 44, 400, 92, "#15191b", "#4a463c", 3, 6); T(x, "ARIZA PANOSU", 240, 58, { s: 10, c: COL.mut, w: 700 });
  const names = ["RADAR", "YATAKHANE", "ELEKTRİK", "TORPİDO", "MOTOR"];
  names.forEach((n, i) => { const a = 82 + i * 79, bad = i === 2 && p.i < 2, lit = bad && Math.floor(t * 4) % 2 === 0; if (lit) glow(x, a, 92, 34, "rgba(255,60,40,.55)");
    C(x, a, 92, 15, bad ? (lit ? COL.red : "#4a1812") : COL.ok, "#111", 2); T(x, n, a, 122, { s: 10, c: COL.mut, w: 700 }); });
  hullRow(x, 160, i => i === 2 && p.i < 2 ? "#2a1614" : "#1a2228", 30);
  if (p.i >= 1) { const k = p.i === 1 ? ease(p.k) : 1, fx = roomX(5), tx = roomX(2); L(x, [[fx, 154], [fx - (fx - tx) * k, 154]], COL.amb, 3); C(x, fx - (fx - tx) * k, 154, 5, COL.amb); if (p.i === 1) T(x, "\"Elektrik, sigorta!\"", 300, 146, { s: 12, c: COL.amb, w: 700 }); }
  if (p.i === 2) { const k = ease(p.k); C(x, roomX(3) - (roomX(3) - roomX(2)) * k, 178, 7, "#e0a33a"); }
  cap(x, ["Elektrik odasının lambası kırmızı yanıp söner", "Kaptan o odanın borusundan emri verir", "Mürettebat koşar, düzeltir; lamba yeşil"][p.i], p.i === 2 ? COL.ok : COL.tx);
  steps(x, ["Lamba yanar", "Kaptan söyler", "Ekip düzeltir"], p.i);
};
A.otopilot = (x, t) => { bg(x); const p = ph(t, [5, 5]), on = p.i === 0;
  L(x, [[30, 200], [120, 120], [220, 170], [330, 90], [450, 130]], "#33404a", 2, [6, 6]);
  const route = k => { const pts = [[30, 200], [120, 120], [220, 170], [330, 90], [450, 130]], s = k * 4, i = Math.min(3, Math.floor(s)), f = s - i; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f, Math.atan2(pts[i + 1][1] - pts[i][1], pts[i + 1][0] - pts[i][0])]; };
  const u = ((t * .1) % 1), [sx, sy, sa] = route(u); sub(x, sx, sy, sa, 1.2, on ? COL.teal : COL.ok);
  meter(x, 30, 56, 200, on ? (1 - p.k) * 100 : 0, on ? "OTOPİLOT · kalan süre" : "OTOPİLOT", null);
  meter(x, 260, 56, 190, on ? p.k * 100 : (1 - p.k) * 100, "ISI", [100]);
  T(x, on ? "15–20 sn çalışır" : "30 sn soğur", 140, 88, { s: 12, c: on ? COL.teal : COL.amb, w: 700 });
  if (!on) { C(x, 400, 196, 18, "#2a1d10", COL.amb, 2); T(x, "⟲", 400, 196, { s: 18, c: COL.amb }); T(x, "Kaptan dümende", 400, 224, { s: 11, c: COL.amb }); }
  else { T(x, "Kaptan ortak işe koşabilir", 380, 200, { s: 11, c: COL.teal }); }
  cap(x, on ? "Otopilot gemiyi doğru rotada tutar" : "Isındı: kaptan dümene döner");
  steps(x, ["Aç ve git", "Isındı, bekle"], p.i);
};
A.boru = (x, t) => { bg(x); const p = ph(t, [5.5, 3.5]);
  hullRow(x, 120, null, 54);
  pipeSeg(x, [[40, 92], [W - 40, 92]], "#b5853a", 7);
  for (let i = 0; i < 6; i++) { pipeSeg(x, [[roomX(i), 92], [roomX(i), 118]], "#b5853a", 5); x.fillStyle = "#c99a4a"; x.beginPath(); x.moveTo(roomX(i) - 8, 118); x.lineTo(roomX(i) + 8, 118); x.lineTo(roomX(i) + 4, 112); x.lineTo(roomX(i) - 4, 112); x.fill(); }
  if (p.i === 0) {
    const sel = Math.floor(p.k * 3) % 3, tgt = [2, 0, 4][sel], k = (p.k * 3) % 1;
    R(x, roomX(5) - 46, 40, 92, 26, "#11181c", COL.amb, 1.5, 4); T(x, "◀ " + ROOMS[tgt] + " ▶", roomX(5), 53, { s: 11, c: COL.amb, w: 700 });
    const px = roomX(5) - (roomX(5) - roomX(tgt)) * ease(clamp(k * 1.3));
    glow(x, px, 92, 16, "rgba(226,81,58,.7)"); C(x, px, 92, 5, "#fff");
    R(x, roomX(tgt) - 32, 120, 64, 54, null, COL.acc, 2.5, 4); C(x, roomX(5), 150, 6, "#c0392b");
    cap(x, "Boru ağzında oda seçilir, ses yalnız oraya gider");
  } else {
    const a = roomX(3); for (let r = 0; r < 3; r++) { const rr = ((t * 30 + r * 14) % 42); C(x, a - 12, 150, rr, null, `rgba(236,232,222,${.6 - rr / 70})`, 1.5); }
    C(x, a - 12, 150, 6, "#3fb3a2"); C(x, a + 14, 150, 6, "#e0a33a"); cap(x, "Aynı odada yakın ses: uzaklıkla azalır, yankılanır");
  }
  steps(x, ["Konuşma borusu", "Yakın ses"], p.i);
};

// ---------- RADAR (jam: radyo ve sonar şifresi) ----------
const MORSE = { D: "−··", A: "·−", L: "·−··" };
A.radar = (x, t) => { bg(x); const p = ph(t, [3.2, 1.6, 3.6, 2.2, 2.6]);
  // şifre ekranı
  R(x, 20, 40, 200, 46, "#07170f", "#2c4a36", 2, 4); T(x, "A> 98.176  KUZEY", 120, 63, { s: 17, c: "#8fe38a", w: 700 });
  T(x, "ŞİFRE EKRANI", 120, 32, { s: 9, c: COL.mut, w: 700 });
  // düğmeler
  const k0 = p.i === 0 ? ease(p.k) : 1, v1 = Math.round(20 + 78 * k0), v2 = Math.round(40 + 136 * k0);
  [[70, 140, v1, 100, "0–100"], [170, 140, v2, 200, "0–200"]].forEach(([a, b, v, mx, lab]) => { C(x, a, b, 30, "#1c1f21", "#6b6250", 3); const an = -Math.PI * .75 + (v / mx) * Math.PI * 1.5; L(x, [[a, b], [a + Math.cos(an) * 24, b + Math.sin(an) * 24]], COL.amb, 3); T(x, "" + v, a, b + 44, { s: 13, c: COL.tx, w: 700 }); T(x, lab, a, b - 40, { s: 9, c: COL.mut }); });
  // yön tuşları + kilit
  ["K", "D", "G", "B"].forEach((d, i) => { const on = d === "K" && p.i >= 1; R(x, 240 + i * 34, 120, 28, 28, on ? COL.amb : "#20272c", "#3a4650", 1.5, 4); T(x, d, 254 + i * 34, 134, { s: 13, c: on ? "#111" : COL.tx, w: 700 }); });
  const lock = p.i >= 1; if (lock) glow(x, 400, 134, 22, "rgba(95,207,122,.6)"); C(x, 400, 134, 9, lock ? COL.ok : "#1d2a22", "#333", 1.5); T(x, "KİLİT", 400, 156, { s: 9, c: COL.mut, w: 700 });
  // mors şeridi
  R(x, 240, 40, 220, 46, "#07170f", "#2c4a36", 2, 4); T(x, "RADYO", 350, 32, { s: 9, c: COL.mut, w: 700 });
  if (p.i >= 2) { x.save(); x.beginPath(); x.rect(242, 42, 216, 42); x.clip(); const s = "D A L   D A L".split(" "); let px = 460 - ((p.i === 2 ? p.k : 1) * 260) % 400; x.fillStyle = "#ffd25a";
    for (const ch of "DAL DAL") { if (ch === " ") { px += 26; continue; } for (const m of MORSE[ch]) { if (m === "·") { x.fillRect(px, 60, 6, 6); px += 12; } else { x.fillRect(px, 60, 20, 6); px += 26; } } px += 18; } L(x, [[350, 44], [350, 82]], "rgba(255,255,255,.4)", 1); x.restore(); }
  if (p.i >= 3) { R(x, 240, 176, 120, 34, "#07170f", "#2c4a36", 2, 4); const typed = "DAL".slice(0, p.i === 3 ? Math.ceil(p.k * 3) : 3); T(x, "A> " + typed + (Math.floor(t * 3) % 2 ? "_" : ""), 300, 193, { s: 15, c: "#8fe38a", w: 700 });
    R(x, 372, 176, 88, 34, "#1b1a14", "#5a5040", 1.5, 3); T(x, "D −··  A ·−  L ·−··", 416, 193, { s: 8, c: "#d8d0b0" }); }
  if (p.i === 4) { R(x, 20, 40, 440, 186, "rgba(7,23,15,.96)", "#2c4a36", 2, 6); const a = t * 2.2; for (const r of [30, 60, 88]) C(x, 240, 132, r, null, "rgba(95,207,122,.35)", 1.5);
    L(x, [[240, 132], [240 + Math.cos(a) * 88, 132 + Math.sin(a) * 88]], COL.ok, 2); C(x, 290, 96, 6, COL.red); C(x, 196, 170, 6, COL.red); T(x, "RADAR AÇIK", 240, 60, { s: 14, c: COL.ok, w: 700 }); }
  cap(x, ["Düğmeler çevrilir: 98 · 176", "KUZEY için K'ye basılır, kilit yanar", "Mors sinyali akar", "Tebeşir tablosuyla çözülür: DAL", "Radar açılır, düşmanlar görünür"][p.i], p.i === 4 ? COL.ok : COL.tx);
  steps(x, ["Frekans", "Yön", "Mors", "Kelime", "Açık"], p.i);
};
A.mayin = (x, t) => { bg(x); const p = ph(t, [3, 2.2, 3]);
  const ox = 30, oy = 44, cw = 30, n = 8, m = 5, mines = [[3, 1], [5, 3], [6, 0]];
  R(x, ox - 6, oy - 6, n * cw + 12, m * cw + 12, "#0a1a12", COL.line, 1.5, 6);
  const sweep = p.i === 0 ? p.k * n : n;
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const seen = i < sweep; R(x, ox + i * cw, oy + j * cw, cw - 2, cw - 2, seen ? "#12301f" : "#0d1a14");
    const mine = mines.findIndex(q => q[0] === i && q[1] === j); if (seen && mine >= 0) { const flagged = p.i >= 1 && (p.i > 1 || p.k > mine / 3); C(x, ox + i * cw + 14, oy + j * cw + 14, 7, COL.red); if (flagged) { L(x, [[ox + i * cw + 20, oy + j * cw + 4], [ox + i * cw + 20, oy + j * cw + 16]], "#fff", 2); x.fillStyle = COL.amb; x.fillRect(ox + i * cw + 20, oy + j * cw + 4, 7, 5); } } }
  if (p.i === 0) { const sx = ox + sweep * cw; x.fillStyle = "rgba(95,207,122,.25)"; x.fillRect(sx - 10, oy, 10, m * cw); }
  T(x, "→", 300, 118, { s: 28, c: p.i === 2 ? COL.amb : "#444" }); R(x, 330, 50, 130, 140, "#0f2c2a", COL.line, 1.5, 6); T(x, "3D HARİTA", 395, 40, { s: 9, c: COL.mut, w: 700 });
  if (p.i === 2) { const on = Math.sin(t * Math.PI) > 0; mines.forEach(([i, j]) => { if (on) { glow(x, 345 + i * 13, 70 + j * 24, 14, "rgba(255,74,56,.5)"); C(x, 345 + i * 13, 70 + j * 24, 5, COL.red); } }); sub(x, 350, 175, -.5, .6); }
  cap(x, ["Sonar yolun önünü tarar, yankılar mayını gösterir", "Sonarcı mayınları işaretler", "İşaretli mayınlar kaptanın haritasında"][p.i]);
  steps(x, ["Tara", "İşaretle", "Haritada"], p.i);
};

// ---------- YATAKHANE ----------
function tank(x, a, b, v, press) { const sw = v > .5 ? (v - .5) * 10 : 0, hot = clamp((v - .75) * 4);
  x.fillStyle = `rgb(${90 + hot * 90},${110 - hot * 40},${100 - hot * 50})`; x.beginPath(); x.roundRect(a - 22 - sw, b, 44 + 2 * sw, 120, 18); x.fill(); x.strokeStyle = "#222"; x.lineWidth = 2; x.stroke();
  for (const yy of [b + 30, b + 90]) R(x, a - 24 - sw, yy, 48 + 2 * sw, 6, "#3a3a32");
  const d = press ? 10 : 0; R(x, a - 2, b - 26 + d, 4, 26 - d, "#999"); R(x, a - 26, b - 32 + d, 52, 8, COL.acc, "#111", 1, 3); }
function gaugeDial(x, a, b, v, lab) { C(x, a, b, 34, "#e8dcb8", "#6b5a30", 4); [[0, .75, COL.ok], [.75, .9, COL.amb], [.9, 1, COL.red]].forEach(([s, e, c]) => { x.beginPath(); x.arc(a, b, 28, Math.PI * .75 + s * Math.PI * 1.5, Math.PI * .75 + e * Math.PI * 1.5); x.strokeStyle = c; x.lineWidth = 5; x.stroke(); });
  const an = Math.PI * .75 + clamp(v) * Math.PI * 1.5; L(x, [[a, b], [a + Math.cos(an) * 24, b + Math.sin(an) * 24]], "#8a1f17", 3); C(x, a, b, 4, "#333"); T(x, Math.round(v * 100) + "%", a, b + 46, { s: 13, w: 700 }); T(x, lab, a, b - 44, { s: 9, c: COL.mut, w: 700 }); }
A.oksijen = (x, t) => { bg(x); const p = ph(t, [3.5, 2, 2.2]); let v = p.i === 0 ? .3 + .45 * p.k : p.i === 1 ? .75 + .17 * p.k : .92 * (1 - ease(p.k));
  const press = p.i === 2; tank(x, 120, 80, v, press); tank(x, 360, 80, v, press);
  gaugeDial(x, 240, 120, v, "PRESSURE");
  if (p.i === 1) { const lit = Math.floor(t * 4) % 2; glow(x, 240, 46, 30, lit ? "rgba(255,74,56,.5)" : "rgba(232,168,56,.4)"); }
  if (press) { T(x, "1", 120, 216, { s: 12, c: COL.amb, w: 700 }); T(x, "2", 360, 216, { s: 12, c: COL.amb, w: 700 }); x.fillStyle = "rgba(230,230,230,.5)"; for (let i = 0; i < 6; i++) { C(x, 150 + i * 4, 90 - i * 6 - (t * 30 % 10), 3 + i, "rgba(230,230,230,.15)"); C(x, 330 - i * 4, 90 - i * 6 - (t * 30 % 10), 3 + i, "rgba(230,230,230,.15)"); } }
  cap(x, ["Basınç kendi kendine dolar", "%75 sarı, %90 kırmızı alarm: tüpler şişer", "İki oyuncu iki pompayı birlikte basılı tutar"][p.i], p.i === 2 ? COL.ok : p.i === 1 ? COL.amb : COL.tx);
  steps(x, ["Dolar", "Alarm", "İkisi birden basar"], p.i);
};
A.fan = (x, t) => { bg(x); const p = ph(t, [3, 4, 2.5]); const on = p.i !== 1;
  const sp = on ? t * 14 : t * 14 * Math.max(0, 1 - p.k * 3); x.save(); x.translate(110, 120); C(x, 0, 0, 70, "#161d21", "#3a4650", 4); x.rotate(sp);
  for (let i = 0; i < 5; i++) { x.rotate(TAU / 5); x.fillStyle = "#bfb594"; x.beginPath(); x.ellipse(32, 0, 30, 10, .3, 0, TAU); x.fill(); } x.restore(); C(x, 110, 120, 10, "#333", "#555");
  for (let i = 0; i < 6; i++) L(x, [[110 - 64 + i * 25, 52], [110 - 64 + i * 25, 188]], "rgba(60,70,78,.6)", 2);
  const noise = on ? 62 : Math.max(12, 62 - p.k * 160); meter(x, 230, 70, 220, noise, "GÜRÜLTÜ", [40, 60]);
  const o2 = p.i === 1 ? .35 + p.k * .5 : p.i === 0 ? .35 + p.k * .1 : .85 - p.k * .3; meter(x, 230, 130, 220, o2 * 100, on ? "OKSİJEN BASINCI · normal" : "OKSİJEN BASINCI · %25 hızlı", [75, 90]);
  R(x, 230, 160, 92, 26, on ? "#1a2a1f" : "#2a1d10", on ? COL.ok : COL.amb, 1.5, 4); T(x, on ? "FAN AÇIK" : "FAN KAPALI", 276, 173, { s: 11, c: on ? COL.ok : COL.amb, w: 700 });
  cap(x, ["Fan açık: hava iyi ama gürültülü (+5/sn)", "Sessizlikte kapatılır: sessiz ama oksijen hızlı dolar", "Tehlike geçince hemen yeniden açılır"][p.i]);
  steps(x, ["Açık", "Kapalı", "Yeniden aç"], p.i);
};
A.elkitabi = (x, t) => { bg(x); const k = (t % 3) / 3;
  R(x, 120, 50, 240, 160, "#7a2418", "#3a120c", 3, 6); R(x, 130, 56, 110, 148, "#e8e0c8"); R(x, 240, 56, 110, 148, "#e8e0c8");
  T(x, "NASIL", 185, 100, { s: 16, c: "#7a2418", w: 800 }); T(x, "OYNANIR?", 185, 122, { s: 16, c: "#7a2418", w: 800 }); for (let i = 0; i < 6; i++) R(x, 252, 80 + i * 16, 80 - (i % 3) * 14, 4, "#b8ae92");
  const w = 110 * Math.cos(k * Math.PI); x.fillStyle = "#d8cfb4"; x.fillRect(240, 56, w, 148);
  cap(x, "Kısa kılavuz: kontroller ve odaların işleri"); steps(x, ["Ranzada uyan", "Kılavuzu oku"], Math.floor(t / 3) % 2);
};

// ---------- ELEKTRİK (jam) ----------
const FUSE = [["Z1", "S3", "A2", "F5", "Z4"], ["A5", "Z3", "F1", "S2", "A3"], ["S5", "F2", "Z5", "A1", "S4"], ["F3", "A4", "S1", "Z2", "F4"]];
A.sigorta = (x, t) => { bg(x); const p = ph(t, [1.8, 2.2, 2.2, 2.4]); const dark = p.i < 3 || p.k < .3;
  if (dark) { x.fillStyle = "rgba(0,0,0,.35)"; x.fillRect(0, 0, W, H); }
  R(x, 30, 40, 300, 186, "#3a2e26", "#5b4a3a", 3, 6);
  const lit = [0, 2, 4]; for (let i = 0; i < 5; i++) { const on = p.i >= 1 && lit.includes(i) && (p.i > 1 || p.k > lit.indexOf(i) / 3); if (on) glow(x, 56, 64 + i * 34, 18, "rgba(95,207,122,.55)"); C(x, 56, 64 + i * 34, 10, on ? COL.ok : "#e8e8e0", "#222", 1.5); }
  FUSE.forEach((row, j) => row.forEach((lab, i) => { const a = 96 + i * 46, b = 52 + j * 44, tgt = lab === "Z3", down = tgt && p.i === 3 && p.k > .2;
    R(x, a, b, 32, 30, "#22262a", tgt && p.i >= 2 ? COL.amb : "#444", tgt && p.i >= 2 ? 2.5 : 1, 3); R(x, a + 11, down ? b + 16 : b + 4, 10, 12, down ? COL.ok : "#9a9a92", null, 0, 2); T(x, lab, a + 16, b + 38, { s: 8, c: COL.mut, w: 700 }); }));
  // not
  x.save(); x.translate(350, 50); x.rotate(.04); R(x, 0, 0, 110, 96, "#e8d878"); ["Yeşil = Z", "Mavi = S", "Turuncu = A", "Mor = F"].forEach((s, i) => T(x, s, 55, 18 + i * 21, { s: 12, c: i === 0 && p.i >= 2 ? "#a01a10" : "#333", w: i === 0 && p.i >= 2 ? 800 : 600 })); x.restore();
  if (p.i >= 2) { R(x, 350, 162, 110, 40, "#11181c", COL.amb, 2, 4); T(x, "3 yeşil → Z3", 405, 182, { s: 13, c: COL.amb, w: 700 }); }
  if (p.i === 3 && p.k > .3) { glow(x, 240, 30, 160, "rgba(255,210,120,.18)"); }
  cap(x, ["Elektrik kesildi: gemi karanlık", "Lambalar yanar: 3 tane yeşil", "Notta yeşil = Z, sayı 3", "Z3 şalteri indirilir, elektrik gelir"][p.i], p.i === 3 ? COL.ok : COL.tx);
  steps(x, ["Kesinti", "Lambaları say", "Notu oku", "Şalteri indir"], p.i);
};
function sym(x, kind, a, b, c) { x.fillStyle = c; x.strokeStyle = c; x.lineWidth = 2;
  if (kind === 0) { x.beginPath(); x.roundRect(a - 8, b - 6, 16, 12, 4); x.fill(); C(x, a - 5, b, 1.5, "#111"); }
  else if (kind === 1) { x.beginPath(); x.moveTo(a - 5, b - 10); x.lineTo(a, b - 2); x.lineTo(a + 5, b - 10); x.stroke(); C(x, a, b + 3, 6, c); }
  else if (kind === 2) { x.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 4 : 9, an = -Math.PI / 2 + i * Math.PI / 5; x.lineTo(a + Math.cos(an) * r, b + Math.sin(an) * r); } x.closePath(); x.fill(); }
  else { x.beginPath(); x.moveTo(a - 5, b - 9); x.lineTo(a + 1, b - 9); x.lineTo(a + 1, b + 2); x.lineTo(a + 9, b + 4); x.lineTo(a + 9, b + 8); x.lineTo(a - 5, b + 8); x.closePath(); x.fill(); } }
A.kablo = (x, t) => { bg(x); const p = ph(t, [2, 4.8, 2]);
  const cables = [["turuncu", "#e07b2a"], ["beyaz", "#e8e8e0"], ["siyah", "#2a2a2a"], ["mor", "#8a4ac0"]];
  const slotOf = { "siyah": 0, "turuncu": 1, "mor": 2, "beyaz": 3 }; // mavi satırı: künye siyah · madalya turuncu · yıldız mor · bot beyaz
  R(x, 24, 40, 300, 186, "#16191b", "#3a4650", 2, 6);
  ["K", "Y", "M", "S"].forEach((l, i) => { const c = ["#c0392b", "#3fa35a", "#2a6fd1", "#e0b040"][i], on = i === 2 && p.i >= 0; if (on) glow(x, 110 + i * 44, 58, 16, "rgba(42,111,209,.7)"); R(x, 102 + i * 44, 50, 16, 16, on ? c : "#2a2f33", "#111", 1, 2); T(x, l, 110 + i * 44, 76, { s: 9, c: COL.mut, w: 700 }); });
  const status = p.i === 2 ? COL.ok : COL.red; glow(x, 300, 58, 14, p.i === 2 ? "rgba(95,207,122,.5)" : "rgba(255,74,56,.5)"); C(x, 300, 58, 7, status);
  cables.forEach(([n, c], i) => { const y = 104 + i * 30; R(x, 36, y - 6, 18, 12, c, "#111", 1, 2); });
  for (let j = 0; j < 4; j++) { const y = 104 + j * 30; R(x, 270, y - 11, 40, 22, "#22262a", "#555", 1, 3); sym(x, j, 290, y, "#c9b68a"); }
  const done = p.i === 0 ? 0 : p.i === 1 ? p.k * 4 : 4;
  cables.forEach(([n, c], i) => { const y0 = 104 + i * 30, j = slotOf[n], y1 = 104 + j * 30, k = clamp(done - i); if (k <= 0) { L(x, [[54, y0], [80, y0 + 20]], c, 4); return; }
    const ex = 54 + (268 - 54) * ease(k), ey = y0 + (y1 - y0) * ease(k); x.beginPath(); x.moveTo(54, y0); x.bezierCurveTo(140, y0 + 40, 200, ey + 30, ex, ey); x.strokeStyle = c; x.lineWidth = 4; x.stroke(); });
  R(x, 338, 46, 126, 132, "#e8e0c8"); T(x, "NOT · MAVİ (M)", 401, 60, { s: 10, c: "#333", w: 800 });
  [["künye", "siyah"], ["madalya", "turuncu"], ["yıldız", "mor"], ["bot", "beyaz"]].forEach(([s, c], i) => { sym(x, i, 356, 84 + i * 24, "#5a4a2a"); T(x, c, 410, 84 + i * 24, { s: 11, c: "#333", a: "left" }); T(x, "→", 380, 84 + i * 24, { s: 11, c: "#777" }); });
  cap(x, ["Arıza: fişler fırlar, mavi LED yanar, dümen kilitli", "Kablolar nottaki mavi satırına göre takılır", "Dördü doğru: lamba yeşil, dümen serbest"][p.i], p.i === 2 ? COL.ok : COL.tx);
  steps(x, ["LED'e bak", "Kabloları tak", "Dümen serbest"], p.i);
};

// ---------- TORPİDO ----------
function grid(x, ox, oy, s, lab) { R(x, ox - 18, oy - 26, 4 * s + 30, 4 * s + 40, "#0a1a12", COL.line, 1.5, 6);
  for (let i = 0; i <= 4; i++) { L(x, [[ox + i * s, oy], [ox + i * s, oy + 4 * s]], "#28463a", 1); L(x, [[ox, oy + i * s], [ox + 4 * s, oy + i * s]], "#28463a", 1); }
  for (let i = 0; i < 4; i++) { T(x, "" + (i + 1), ox + i * s + s / 2, oy - 10, { s: 9, c: COL.mut, w: 700 }); T(x, "ABCD"[i], ox - 9, oy + i * s + s / 2, { s: 9, c: COL.mut, w: 700 }); }
  for (const r of [s * .9, s * 1.6]) C(x, ox + 2 * s, oy + 2 * s, r, null, "rgba(63,120,200,.5)", 1.2); R(x, ox + 2 * s - 4, oy + 2 * s - 4, 8, 8, COL.ok); T(x, lab, ox + 2 * s, oy + 4 * s + 8, { s: 9, c: COL.mut, w: 700 }); }
A.atesh = (x, t) => { bg(x); const p = ph(t, [1.8, 1.8, 1.8, 1.4, 1.8, 2]); const s = 26;
  grid(x, 34, 56, s, "RADAR ODASI"); x.fillStyle = COL.red; x.beginPath(); x.moveTo(34 + 3 * s + 4, 56 + s + 12); x.lineTo(34 + 4 * s - 4, 56 + s + 12); x.lineTo(34 + 4 * s - 8, 56 + s + 18); x.lineTo(34 + 3 * s + 8, 56 + s + 18); x.fill();
  if (p.i === 0) { const k = ease(p.k); T(x, "\"B4!\"", 150 + 40 * k, 60, { s: 18, c: COL.amb, w: 800 }); }
  // torpido odası yan kesit
  const ox = 180, oy = 44; R(x, ox, oy, 280, 150, "#141b20", "#3a4650", 2, 8); T(x, "TORPİDO ODASI", ox + 140, oy - 8, { s: 9, c: COL.mut, w: 700 });
  L(x, [[ox + 20, oy + 20], [ox + 260, oy + 20]], "#c29a2a", 4); R(x, ox + 6, oy + 70, 22, 50, "#5a4a30", "#222", 1.5, 3); C(x, ox + 17, oy + 95, 9, "#b5853a", "#222", 1.5);
  R(x, ox + 40, oy + 112, 200, 8, "#555"); // kızak
  let tx = ox + 200, ty = oy + 50; const crane = p.i === 1 ? ease(p.k) : p.i > 1 ? 1 : 0;
  if (p.i <= 1) { tx = ox + 200 - 60 * crane; ty = oy + 50 + 50 * crane; }
  else { tx = ox + 140 - (p.i === 2 ? ease(p.k) : 1) * 90; ty = oy + 100; }
  R(x, tx - 6, oy + 18, 12, 8, "#333"); if (p.i <= 1) L(x, [[tx, oy + 26], [tx, ty - 8]], "#888", 1.5);
  R(x, tx - 40, ty - 8, 80, 16, "#4a5a42", "#222", 1.5, 8); R(x, tx - 26, ty - 8, 6, 16, COL.acc);
  if (p.i >= 2) { const rk = p.i === 2 ? ease(p.k) : 1; R(x, tx + 42, ty - 4, 60 * (1 - rk) + 10, 8, "#888"); }
  const door = p.i >= 3; L(x, [[ox + 28, oy + 82], [ox + 28, door ? oy + 108 : oy + 86]], door ? COL.ok : "#777", 4);
  // nişan
  if (p.i >= 4) { const k = p.i === 4 ? ease(p.k) : 1; R(x, ox + 170, oy + 26, 100, 70, "#0a1a12", COL.line, 1.5, 4); const cx = ox + 195 + 60 * k * .8, cy = oy + 61 - 20 * k; C(x, cx, cy, 8, null, COL.red, 2); L(x, [[cx - 12, cy], [cx + 12, cy]], COL.red, 1.5); L(x, [[cx, cy - 12], [cx, cy + 12]], COL.red, 1.5); T(x, "B4", ox + 220, oy + 104, { s: 11, c: COL.amb, w: 700 }); }
  if (p.i === 5) { const k = p.k; L(x, [[34 + 2 * s, 56 + 2 * s], [34 + 2 * s + (1.5 * s) * k, 56 + 2 * s - (.6 * s) * k]], COL.amb, 2, [4, 3]); if (k > .85) glow(x, 34 + 3.5 * s, 56 + 1.4 * s, 26, "rgba(255,160,60,.9)"); }
  cap(x, ["Radarcı düşmanın karesini borudan söyler", "Torpidocu tavan vinciyle torpidoyu kızağa indirir", "Sürgüyü iter: torpido tüpe girer", "Kapağı kapatır", "Nişangâhı B4 karesine getirir, konumu girer", "Ateş!"][p.i], p.i === 5 ? COL.amb : COL.tx);
  steps(x, ["B4!", "Vinç", "Sürgü", "Kapak", "Nişan", "Ateş"], p.i);
};
A.karsi = (x, t) => { bg(x); const p = ph(t, [1.5, 3.2, 1.3, 3]); const cx = 170, cy = 122;
  C(x, cx, cy, 92, "#0b2522", "#2c4a46", 2); for (const r of [32, 64]) C(x, cx, cy, r, null, "rgba(63,179,162,.35)", 1); const sw = t * 2; L(x, [[cx, cy], [cx + Math.cos(sw) * 92, cy + Math.sin(sw) * 92]], "rgba(63,179,162,.6)", 1.5); sub(x, cx, cy, 0, .7);
  const fast = Math.floor(t / 9) % 2 === 1, sp = fast ? 1.6 : 1, tk = clamp((p.i + p.k) / 3.2 * sp * .7), tx = cx + 82 - 50 * tk, ty = cy - 62 + 38 * tk;
  if (p.i < 3) { glow(x, tx, ty, 14, "rgba(255,74,56,.6)"); C(x, tx, ty, 5, COL.red); }
  const aim = p.i === 0 ? [cx - 40 + (tx - cx + 40) * ease(p.k), cy + 50 + (ty - cy - 50) * ease(p.k)] : [tx, ty];
  if (p.i <= 2) { C(x, aim[0], aim[1], 13, null, "#ffd25a", 2); L(x, [[aim[0] - 18, aim[1]], [aim[0] - 8, aim[1]]], "#ffd25a", 2); L(x, [[aim[0] + 8, aim[1]], [aim[0] + 18, aim[1]]], "#ffd25a", 2);
    const lk = p.i === 1 ? p.k : p.i === 2 ? 1 : 0; x.beginPath(); x.arc(aim[0], aim[1], 19, -Math.PI / 2, -Math.PI / 2 + TAU * lk); x.strokeStyle = "#ffd25a"; x.lineWidth = 4; x.stroke(); }
  if (p.i === 2) L(x, [[cx, cy], [cx + (tx - cx) * p.k, cy + (ty - cy) * p.k]], "#ffd25a", 2, [4, 3]);
  if (p.i === 3) { const r = p.k * 40; C(x, tx, ty, r, null, `rgba(255,210,90,${1 - p.k})`, 3); }
  // sağ: fare
  R(x, 300, 54, 160, 140, "#11181c", COL.line, 1.5, 6); x.save(); x.translate(380, 120); const mv = Math.sin(t * 2) * 10; x.beginPath(); x.roundRect(-20 + mv, -30, 40, 60, 18); x.fillStyle = "#2a3036"; x.fill(); x.strokeStyle = "#555"; x.stroke(); L(x, [[mv, -30], [mv, -8]], "#555", 1.5); x.restore();
  T(x, p.i === 1 ? ((p.k * 3).toFixed(1) + " / 3 sn") : fast ? "hızlı torpido" : "nişanı tut", 380, 178, { s: 12, c: "#ffd25a", w: 700 });
  cap(x, ["Fareyle radarda nişan alınır", "Kırmızı torpidonun üstünde 3 saniye tutulur", "Güdümlü karşı torpido kendiliğinden çıkar", "Vuruldu"][p.i], p.i === 3 ? COL.ok : COL.tx);
  steps(x, ["Nişan al", "3 sn tut", "Ateş", "Vuruldu"], p.i);
};

// ---------- MOTOR · AKÜ ----------
A.yakit = (x, t) => { bg(x); const p = ph(t, [1.6, 4, 2.4]); const n = 5, s = 52, ox = 60, oy = 60;
  const path = [[0, 0], [1, 0], [1, 1], [2, 1], [3, 1], [3, 0], [4, 0]]; const shape = { "0,0": "h", "1,0": "ld", "1,1": "ur", "2,1": "h", "3,1": "lu", "3,0": "dr", "4,0": "h" };
  R(x, ox - 10, oy - 10, n * s + 20, 2 * s + 20, "#141b20", COL.line, 1.5, 6);
  const rot = p.i === 0 ? 0 : p.i === 1 ? p.k * 7 : 7;
  for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { const key = i + "," + j, sh = shape[key], idx = path.findIndex(q => q[0] === i && q[1] === j);
    const a = ox + i * s, b = oy + j * s; R(x, a + 2, b + 2, s - 4, s - 4, "#1c2429", "#2e3a42", 1, 4); if (!sh) { pipeSeg(x, [[a + 10, b + s / 2], [a + s / 2, b + s / 2], [a + s / 2, b + 10]], "#5a554a", 7); continue; }
    const ok = idx < rot; const ang = ok ? 0 : (idx % 3 + 1) * Math.PI / 2; const filled = p.i === 2 && p.k * 8 > idx;
    x.save(); x.translate(a + s / 2, b + s / 2); x.rotate(ang); const c = filled ? COL.amb : ok ? "#8a8270" : "#5a554a", hh = s / 2 - 2;
    const seg = { h: [[-hh, 0], [hh, 0]], ld: [[-hh, 0], [0, 0], [0, hh]], ur: [[0, -hh], [0, 0], [hh, 0]], lu: [[-hh, 0], [0, 0], [0, -hh]], dr: [[0, hh], [0, 0], [hh, 0]] }[sh];
    pipeSeg(x, seg, c, 8); x.restore(); }
  R(x, 18, oy + 8, 36, 36, "#3a2a14", COL.amb, 2, 4); T(x, "⛽", 36, oy + 27, { s: 16 });
  const run = p.i === 2 && p.k > .85; R(x, ox + n * s + 14, oy - 4, 74, 60, run ? "#4a3020" : "#22262a", run ? COL.amb : "#444", 2, 6); T(x, "MOTOR", ox + n * s + 51, oy + 26, { s: 12, c: run ? COL.amb : "#777", w: 700 });
  if (p.i === 0) { const b = Math.floor(t * 3) % 2; T(x, "!", ox + n * s + 51, oy - 18, { s: 22, c: b ? COL.red : "#5a1a14", w: 900 }); }
  sub(x, 80 + (run ? (t * 40) % 300 : 0), 210, 0, 1, run ? COL.ok : "#666"); T(x, run ? "gemi ilerliyor" : "gemi durdu", 240, 210, { s: 11, c: run ? COL.ok : COL.red, w: 700 });
  cap(x, ["Motor durdu: uyarı yanar, ses kesilir, gemi durur", "Borular çevrilir, yol tamamlanır", "Yakıt motora ulaşır, motor çalışır"][p.i], p.i === 2 ? COL.ok : COL.tx);
  steps(x, ["Motor durdu", "Boruları çevir", "Yakıt akar"], p.i);
};
A.aku = (x, t) => { bg(x); const cols = ["#2a6fd1", "#e0b040", "#c0392b", "#e07b2a"], names = ["mavi", "sarı", "kırmızı", "turuncu"], seq = [0, 1, 2, 3];
  const dur = [2, 3, 4, 5], tot = dur.reduce((a, b) => a + b) + 2.5; let u = t % tot, lvl = 0; while (lvl < 4 && u >= dur[lvl]) { u -= dur[lvl]; lvl++; }
  const done = lvl >= 4, n = Math.min(4, lvl + 1), half = !done ? u < n * .5 : false, show = half ? Math.floor(u / .5) : -1, rep = !done && !half ? Math.floor((u - n * .5) / .5) : -1;
  R(x, 40, 44, 190, 170, "#16191b", "#3a4650", 2, 8);
  cols.forEach((c, i) => { const a = 58 + (i % 2) * 84, b = 60 + Math.floor(i / 2) * 74, on = done ? true : (half && seq[show] === i) || (!half && seq[rep] === i); if (on) glow(x, a + 35, b + 30, 40, c + "aa"); R(x, a, b, 70, 60, c, "#111", 2, 8); x.globalAlpha = on ? 0 : .6; R(x, a, b, 70, 60, "#0a0a0a", null, 0, 8); x.globalAlpha = 1; });
  T(x, done ? "TAMAM" : half ? "PANEL GÖSTERİYOR" : "OYUNCU TEKRARLIYOR", 350, 70, { s: 12, c: done ? COL.ok : half ? COL.amb : COL.teal, w: 700 });
  T(x, names.slice(0, done ? 4 : n).join(" · "), 350, 100, { s: 14, w: 700 });
  const sp = done ? 100 : 50; meter(x, 270, 150, 170, sp, "HIZ %" + sp, null);
  cap(x, done ? "Sıra tamamlandı: akü düzeldi, tam hız" : "Akü bozuk: motor %50 hızda", done ? COL.ok : COL.tx);
  steps(x, ["mavi", "+ sarı", "+ kırmızı", "+ turuncu"], Math.min(3, lvl));
};
A.isinma = (x, t) => { bg(x); const p = ph(t, [3.4, 4.6]); const heat = p.i === 0 ? 55 + p.k * 35 : 90 - ease(p.k) * 55, beat = Math.floor(t * 1.8) % 2 === 0;
  const hk = clamp((heat - 55) / 40); R(x, 170, 70, 140, 90, `rgb(${80 + hk * 120},${62 - hk * 10},${46})`, "#222", 2, 8); for (let i = 0; i < 4; i++) R(x, 184 + i * 30, 54, 22, 18, "#6a6a62", "#222", 1, 3);
  if (hk > .3) glow(x, 240, 115, 90, `rgba(255,90,30,${hk * .35})`);
  for (const a of [200, 250, 290]) { const yy = 50 - ((t * 25 + a) % 30); C(x, a, yy, 6 + ((t * 25 + a) % 30) / 4, `rgba(220,220,220,${.25 * hk})`); }
  const pumps = [[110, 115], [370, 115], [240, 200]]; pumps.forEach(([a, b], i) => { const d = p.i === 1 && beat ? 10 : 0; R(x, a - 3, b - 30 + d, 6, 34 - d, "#888"); R(x, a - 22, b - 34 + d, 44, 8, COL.acc, "#111", 1, 3); R(x, a - 14, b + 4, 28, 10, "#333"); T(x, "" + (i + 1), a, b + 24, { s: 11, c: COL.amb, w: 700 }); });
  if (beat) glow(x, 420, 210, 20, "rgba(255,210,90,.6)"); C(x, 420, 210, 8, beat ? "#ffd25a" : "#3a3420"); T(x, "RİTİM", 420, 230, { s: 9, c: COL.mut, w: 700 });
  meter(x, 30, 44, 110, heat, "ISI", [85]);
  cap(x, p.i === 0 ? "Motor çalıştıkça ısınır: blok kızarır" : "Üç oyuncu ritimle aynı anda basar: motor soğur", p.i === 1 ? COL.ok : COL.amb);
  steps(x, ["Isınıyor", "Üçü birlikte pompala"], p.i);
};

// ---------- GEMİ GENELİ ----------
A.sessizlik = (x, t) => { bg(x); const p = ph(t, [2.2, 5, 2.4]);
  const g = x.createLinearGradient(0, 40, 0, H); g.addColorStop(0, "#1a4a5a"); g.addColorStop(1, "#08161c"); x.fillStyle = g; x.fillRect(0, 40, W, H - 74);
  L(x, Array.from({ length: 49 }, (_, i) => [i * 10, 40 + Math.sin(i * .6 + t * 2) * 2]), "#5aa0b0", 2);
  const sx = p.i === 0 ? 520 - 200 * p.k : p.i === 1 ? 320 - 160 * p.k : 160 - 220 * p.k; cone(x, sx, 44, 190, 90, .32); shipSide(x, sx, 32, .9);
  subSide(x, 240, 160, .8, "#05090b"); const inside = Math.abs(sx - 240) < 90;
  const noise = inside ? 18 + Math.max(0, Math.sin(t * 4)) * 6 : 58; meter(x, 300, 60, 160, noise, "GÜRÜLTÜ", [40, 60]);
  const icons = [["fan", inside], ["motor", inside], ["mürettebat", inside]]; icons.forEach(([n, off], i) => { R(x, 300 + i * 56, 84, 50, 22, off ? "#1a2a1f" : "#2a1d10", off ? COL.ok : COL.amb, 1, 3); T(x, n, 325 + i * 56, 95, { s: 9, c: off ? COL.ok : COL.amb, w: 700 }); });
  if (inside) T(x, "kıpırdamadan bekle", 380, 124, { s: 11, c: COL.ok, w: 700 });
  cap(x, ["Kaptan turuncu alanı görür: \"Sessizlik!\"", "Herkes donar, fan kapanır, motor susar", "Gemi uzaklaştı: fark edilmedik"][p.i], p.i === 2 ? COL.ok : COL.tx);
  steps(x, ["Uyarı", "Sessiz geçiş", "Geçildi"], p.i);
};
A.hasar = (x, t) => { bg(x); const p = ph(t, [3.2, 3.2, 2.6]);
  const fire = p.i === 0 ? p.k : 1, water = p.i === 1 ? p.k : p.i === 2 ? 1 : 0;
  hullRow(x, 80, i => i === 5 ? "#18261d" : "#1a2228", 70);
  // yangın: elektrik → yanına yayılır
  const fr = [[2, 1], [3, Math.max(0, fire - .5) * 2]]; fr.forEach(([i, a]) => { for (let k = 0; k < 7; k++) { if (k / 7 > a) continue; const bx = 34 + i * 69 + 6 + k * 8, h = 18 + Math.sin(t * 9 + k * 2) * 7; x.fillStyle = k % 2 ? "#ffb347" : "#e2513a"; x.beginPath(); x.moveTo(bx, 150); x.quadraticCurveTo(bx + 4, 150 - h, bx + 8, 150); x.fill(); } });
  if (p.i >= 1) { const i = 1, hh = 68 * water; x.fillStyle = "rgba(42,134,196,.75)"; x.fillRect(34 + i * 69 + 1, 150 - hh, 62, hh); L(x, [[34 + i * 69 + 32, 84], [34 + i * 69 + 32, 150 - hh]], "rgba(120,190,240,.8)", 3); }
  [[2, p.i === 0], [1, p.i >= 1]].forEach(([i, on]) => { if (on) T(x, "!", roomX(i), 66, { s: 26, c: Math.floor(t * 3) % 2 ? COL.red : "#7a2a20", w: 900 }); });
  T(x, "✓", roomX(5), 116, { s: 22, c: COL.ok }); T(x, "yanmaz, su almaz", roomX(5), 136, { s: 8, c: COL.ok });
  if (p.i === 2) { R(x, 60, 178, 360, 30, "#2a1210", COL.red, 1.5, 4); T(x, "Bir oda tamamen dolarsa ya da yanarsa gemi batar", 240, 193, { s: 12, c: "#ffb0a0", w: 700 }); }
  cap(x, ["Yangın yayılarak komşu odaya geçer", "Cıvatalar patlar, oda yavaş yavaş dolar", "Batma kuralı"][p.i]);
  steps(x, ["Yangın", "Su alma", "Batma"], p.i);
};
window.ANIM = A; window.ANIM_W = W; window.ANIM_H = H;
})();
