// Project Silent · Steam · operasyon animasyonları (960×460, üstten harita)
(function () {
const W = 960, H = 460, TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = k => k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
function ph(t, ds) { const tot = ds.reduce((a, b) => a + b, 0); let u = t % tot; for (let i = 0; i < ds.length; i++) { if (u < ds[i]) return { i, k: u / ds[i] }; u -= ds[i]; } return { i: ds.length - 1, k: 1 }; }
function T(x, s, px, py, o = {}) { x.fillStyle = o.c || "#ece8de"; x.font = `${o.w || 600} ${o.s || 14}px "Segoe UI",Arial`; x.textAlign = o.a || "center"; x.textBaseline = "middle"; x.fillText(s, px, py); }
function C(x, a, b, r, f, st, lw = 2) { x.beginPath(); x.arc(a, b, r, 0, TAU); if (f) { x.fillStyle = f; x.fill(); } if (st) { x.strokeStyle = st; x.lineWidth = lw; x.stroke(); } }
function glow(x, a, b, r, c) { const g = x.createRadialGradient(a, b, 0, a, b, r); g.addColorStop(0, c); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(a - r, b - r, 2 * r, 2 * r); }
function sea(x, t) {
  const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, "#0d2a36"); g.addColorStop(1, "#06141b"); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.strokeStyle = "rgba(90,160,180,.08)"; x.lineWidth = 1; for (let i = 0; i < W; i += 48) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, H); x.stroke(); } for (let j = 0; j < H; j += 48) { x.beginPath(); x.moveTo(0, j); x.lineTo(W, j); x.stroke(); }
}
function land(x, pts, c = "#2a2f24") { x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.closePath(); x.fillStyle = c; x.fill(); x.strokeStyle = "#4a5240"; x.lineWidth = 2; x.stroke(); }
function sub(x, a, b, ang, s = 1, c = "#5fcf7a") { x.save(); x.translate(a, b); x.rotate(ang); x.scale(s, s); x.beginPath(); x.ellipse(0, 0, 20, 7, 0, 0, TAU); x.fillStyle = c; x.fill(); x.fillRect(-3, -10, 8, 5); x.restore(); }
function ship(x, a, b, ang, s = 1, c = "#c9c2b0") { x.save(); x.translate(a, b); x.rotate(ang); x.scale(s, s); x.beginPath(); x.moveTo(24, 0); x.lineTo(10, -8); x.lineTo(-20, -8); x.lineTo(-20, 8); x.lineTo(10, 8); x.closePath(); x.fillStyle = c; x.fill(); x.restore(); }
function carrier(x, a, b, s = 1) { x.save(); x.translate(a, b); x.scale(s, s); x.beginPath(); x.moveTo(60, 0); x.lineTo(40, -18); x.lineTo(-60, -18); x.lineTo(-60, 18); x.lineTo(40, 18); x.closePath(); x.fillStyle = "#b9b2a0"; x.fill(); x.fillStyle = "#6a6458"; x.fillRect(5, -26, 18, 10); x.strokeStyle = "#8a8474"; x.setLineDash([8, 6]); x.beginPath(); x.moveTo(-50, 0); x.lineTo(40, 0); x.stroke(); x.setLineDash([]); x.restore(); }
function path(pts, k) { let L = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L += d; } let u = clamp(k) * L; for (let i = 0; i < seg.length; i++) { if (u <= seg[i] || i === seg.length - 1) { const f = seg[i] ? clamp(u / seg[i]) : 0, a = pts[i], b = pts[i + 1]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, Math.atan2(b[1] - a[1], b[0] - a[0])]; } u -= seg[i]; } }
function trail(x, pts, k, c = "rgba(95,207,122,.55)") { const n = 60; x.beginPath(); for (let i = 0; i <= n; i++) { const [a, b] = path(pts, k * i / n); i ? x.lineTo(a, b) : x.moveTo(a, b); } x.strokeStyle = c; x.lineWidth = 2.5; x.setLineDash([7, 6]); x.stroke(); x.setLineDash([]); }
function banner(x, s, c = "#ece8de") { x.fillStyle = "rgba(5,10,12,.7)"; x.fillRect(0, 0, W, 40); T(x, s, W / 2, 20, { s: 17, c, w: 700 }); }

// ---------- OPERASYON 1 · KAÇIŞ (jam bölümü) ----------
const P1 = [[60, 380], [180, 330], [260, 360], [360, 260], [470, 300], [560, 190], [680, 230], [780, 130], [900, 90]];
const OPS = {};
OPS.kacis = (x, t) => { sea(x, t); const p = ph(t, [4, 6, 3]); const k = p.i === 0 ? p.k * .2 : p.i === 1 ? .2 + p.k * .65 : .85 + p.k * .15;
  land(x, [[0, 0], [300, 0], [330, 120], [250, 210], [150, 250], [0, 270]]); land(x, [[420, 460], [450, 380], [560, 330], [640, 360], [700, 300], [820, 290], [960, 250], [960, 460]]); land(x, [[420, 0], [460, 110], [520, 130], [620, 100], [700, 40], [720, 0]]);
  x.fillStyle = "rgba(192,57,43,.18)"; x.fillRect(840, 40, 120, 160); T(x, "SOVYET SULARI", 900, 58, { s: 12, c: "#e2513a", w: 800 });
  trail(x, P1, k); const [sx, sy, sa] = path(P1, k); sub(x, sx, sy, sa, 1.3);
  if (p.i === 1) { for (let j = 0; j < 2; j++) { const kk = clamp(k - .08 - j * .05), [tx, ty] = path(P1, kk); glow(x, tx, ty, 14, "rgba(255,74,56,.6)"); C(x, tx, ty, 4, "#ff4a38"); }
    if (p.k > .5) { const [tx, ty] = path(P1, k - .05); C(x, tx, ty, (p.k - .5) * 50, null, "rgba(255,210,90,.8)", 2); }
    const ev = Math.floor(p.k * 3); T(x, ["⚡ Elektrik kesildi → sigorta", "📻 Sonar şifresi değişti → radar", "⚠ Arkadan torpido → karşı torpido"][ev], sx, sy - 34, { s: 12, c: "#e8a838", w: 700 }); }
  if (p.i === 2) { glow(x, 900, 90, 60, "rgba(95,207,122,.35)"); }
  banner(x, ["Çalınan Amerikan sonarıyla yola çık", "Kanyondan geç: arızaları düzelt, torpidolardan kaç", "Sovyet sularına ulaş: operasyon tamam"][p.i], p.i === 2 ? "#5fcf7a" : "#ece8de");
  return p.i;
};

// ---------- OPERASYON 2 · AV ----------
const P2 = [[40, 400], [150, 360], [250, 380], [340, 300], [430, 330], [520, 250], [600, 270], [660, 230]];
const SHIPS = [[230, 320, .2], [420, 270, -.3], [560, 300, .4]];
const P2b = [[660, 230], [740, 300], [830, 380], [940, 430]];
OPS.av = (x, t) => { sea(x, t); const p = ph(t, [7, 2.4, 2.6, 4.5]);
  land(x, [[0, 0], [200, 0], [220, 90], [140, 170], [0, 200]]);
  // küçük Amerikan gemileri ve turuncu dinleme alanları
  SHIPS.forEach(([a, b, r], i) => { const dx = Math.sin(t * .4 + i) * 10; C(x, a + dx, b, 62, "rgba(232,123,42,.16)", "rgba(232,123,42,.55)", 1.5); ship(x, a + dx, b, r + Math.PI / 2 * 0, 1); });
  const k1 = p.i === 0 ? p.k : 1; trail(x, P2, k1); let [sx, sy, sa] = path(P2, k1);
  const inside = SHIPS.some(([a, b], i) => Math.hypot(sx - a - Math.sin(t * .4 + i) * 10, sy - b) < 62);
  // uçak gemisi
  const seen = p.i >= 1; if (seen) { const fade = p.i === 1 ? p.k : 1; x.globalAlpha = fade; carrier(x, 840, 120, 1.1); for (const [a, b] of [[760, 80], [900, 190]]) ship(x, a, b, 0, .8); x.globalAlpha = 1; }
  if (p.i === 1) { const r = p.k * 420; C(x, sx, sy, r, null, `rgba(95,207,122,${1 - p.k})`, 2.5); T(x, "RADAR", sx, sy + 30, { s: 11, c: "#5fcf7a", w: 700 }); }
  if (p.i === 2) { const k = ease(clamp(p.k * 1.3)); const tx = sx + (820 - sx) * k, ty = sy + (125 - sy) * k; x.strokeStyle = "#e8a838"; x.lineWidth = 2; x.setLineDash([5, 4]); x.beginPath(); x.moveTo(sx, sy); x.lineTo(tx, ty); x.stroke(); x.setLineDash([]); C(x, tx, ty, 4, "#ffd25a");
    if (p.k > .75) { const e = (p.k - .75) * 4; glow(x, 830, 122, 30 + e * 70, `rgba(255,150,60,${.9 - e * .5})`); C(x, 830, 122, e * 60, null, "rgba(255,210,90,.8)", 3); } }
  if (p.i === 3) { const k = ease(p.k); [sx, sy, sa] = path(P2b, k); trail(x, P2b, k, "rgba(95,207,122,.8)");
    for (const [a, b] of [[700, 160], [780, 220]]) { const r = 30 + ((t * 40) % 60); C(x, a, b, r, null, `rgba(255,74,56,${.6 * (1 - p.k)})`, 2); ship(x, a + p.k * 30, b + p.k * 20, .6, .8); }
    x.globalAlpha = .55; carrier(x, 840, 120, 1.1); x.globalAlpha = 1; glow(x, 835, 118, 34 + Math.sin(t * 9) * 4, "rgba(255,120,40,.65)"); for (let i = 0; i < 5; i++) C(x, 830 - i * 14 - (t * 20 % 14), 100 - i * 9, 6 + i * 2, null, "rgba(180,180,180,.25)", 4); T(x, "TAM HIZ", sx, sy - 28, { s: 12, c: "#5fcf7a", w: 800 }); }
  sub(x, sx, sy, sa, 1.3, inside && p.i === 0 ? "#3fb3a2" : "#5fcf7a");
  if (inside && p.i === 0) { x.fillStyle = "rgba(5,10,12,.75)"; x.fillRect(sx - 60, sy - 50, 120, 24); T(x, "SESSİZLİK", sx, sy - 38, { s: 12, c: "#e8a838", w: 800 }); }
  banner(x, ["Amerikan gemilerinin arasından geç: altlarından geçerken herkes susar", "Uçak gemisi radarda belirir", "Radar kareyi söyler, torpido ateşlenir: isabet", "Tam hızla açık denize kaç, izini kaybettir"][p.i], p.i === 3 && p.k > .9 ? "#5fcf7a" : "#ece8de");
  return p.i;
};

// ---------- OPERASYON 3 · BUZ ALTI ----------
const P3 = [[50, 380], [170, 330], [260, 250], [360, 230], [470, 300], [580, 320], [680, 230], [790, 170], [880, 110]];
const HOLES = [[300, 240, 34], [640, 270, 30]];
const ENEMY = [520, 170];
OPS.buzalti = (x, t) => { sea(x, t); const p = ph(t, [3.2, 2.6, 5, 3]);
  const k = p.i === 0 ? p.k * .27 : p.i === 1 ? .27 + p.k * .03 : p.i === 2 ? .3 + p.k * .5 : .8 + p.k * .2;
  // buz tabakası, açıklıklar
  x.save(); x.beginPath(); x.rect(0, 0, W, H); HOLES.forEach(([a, b, r]) => { x.moveTo(a + r, b); x.arc(a, b, r, 0, TAU); }); const br = p.i === 3 ? 10 + p.k * 40 : 10; x.moveTo(880 + br, 110); x.arc(880, 110, br, 0, TAU);
  x.fillStyle = "rgba(205,225,235,.55)"; x.fill("evenodd"); x.restore();
  x.strokeStyle = "rgba(255,255,255,.35)"; x.lineWidth = 1.5; for (const [a, b, c, d] of [[100, 120, 220, 170], [380, 60, 450, 140], [700, 380, 820, 330], [160, 420, 260, 380]]) { x.beginPath(); x.moveTo(a, b); x.lineTo((a + c) / 2 + 12, (b + d) / 2 - 10); x.lineTo(c, d); x.stroke(); }
  HOLES.forEach(([a, b, r]) => { C(x, a, b, r, null, "rgba(140,200,230,.9)", 2); T(x, "açıklık", a, b + r + 12, { s: 11, c: "#cfe6f0" }); });
  x.fillStyle = "rgba(192,57,43,.25)"; x.fillRect(840, 70, 100, 80); T(x, "SOVYET ÜSSÜ", 890, 60, { s: 12, c: "#ffb0a0", w: 800 });
  // düşman denizaltısı
  const near = p.i === 2; if (p.i >= 2) { const r = 40 + ((t * 50) % 90); C(x, ENEMY[0], ENEMY[1], r, null, `rgba(255,74,56,${.6 - r / 220})`, 2); sub(x, ENEMY[0], ENEMY[1], Math.PI * .9, 1.1, "#c0392b"); }
  trail(x, P3, k); const [sx, sy, sa] = path(P3, k); sub(x, sx, sy, sa, 1.3, near ? "#3fb3a2" : "#5fcf7a");
  // oksijen
  let o2 = p.i === 0 ? .35 + p.k * .45 : p.i === 1 ? .8 - p.k * .6 : p.i === 2 ? .2 + p.k * .7 : .9 - p.k * .9;
  x.fillStyle = "rgba(5,10,12,.75)"; x.fillRect(20, 56, 250, 58); T(x, "OKSİJEN BASINCI", 30, 70, { s: 11, c: "#9aa3a8", a: "left", w: 700 });
  x.fillStyle = "#11181c"; x.fillRect(30, 82, 230, 12); x.fillStyle = o2 > .9 ? "#ff4a38" : o2 > .75 ? "#e8a838" : "#5fcf7a"; x.fillRect(30, 82, 230 * clamp(o2), 12);
  T(x, near ? "FAN KAPALI · %25 hızlı" : p.i === 1 ? "hava tazeleniyor" : "fan açık", 30, 104, { s: 11, c: near ? "#e8a838" : "#cfe6f0", a: "left" });
  if (near) { x.fillStyle = "rgba(5,10,12,.75)"; x.fillRect(sx - 60, sy - 50, 120, 24); T(x, "SESSİZLİK", sx, sy - 38, { s: 12, c: "#e8a838", w: 800 }); }
  if (p.i === 1) glow(x, HOLES[0][0], HOLES[0][1], 60, "rgba(160,220,255,.35)");
  if (p.i === 3 && p.k > .6) glow(x, 880, 110, 80, "rgba(255,255,255,.35)");
  banner(x, ["Buzun altında yüzeye çıkılamaz: oksijen dolar", "Buz açıklığında hava tazelenir", "Amerikan denizaltısı dinliyor: sessizlik, fanlar kapalı, oksijen hızlı dolar", "Üsse var, buzu kırıp yüzeye çık"][p.i], p.i === 3 && p.k > .8 ? "#5fcf7a" : "#ece8de");
  return p.i;
};
window.OPS = OPS; window.OPS_W = W; window.OPS_H = H;
})();
