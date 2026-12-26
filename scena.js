/* Prospekt: la scena della prima pagina. Un giocatore smontato in 16 pezzi, disegnato su canvas.
   Lo scorrimento decide la scena; anime.js (MIT, Julian Garnier) muove l'apertura e i pezzi con le prove. */
(function () {
"use strict";
const A = window.anime, PK = window.PK, cv = document.querySelector("#scena"), st = document.querySelector("#storia");
if (!A || !PK) return;
const pagina = !!(cv && st); /* nel catalogo non c'è la storia: serve solo il giocatore in 3D */
let g = pagina ? cv.getContext("2d") : null; const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
const COL = { TEC: [92, 200, 255], TAT: [185, 167, 255], FIS: [255, 180, 92], MEN: [110, 231, 168] };
const rgb = (c, k, a) => `rgba(${c.map(v => Math.round(v * k)).join()},${a})`;
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t;
/* tilt 0 = dall'alto (il DNA di gioco delle schede), 1 = di tre quarti */
let S = { x: .7, y: .53, size: 1, tilt: 1, turn: 0, ext: 1, burst: 0, lab: 0, ev: 0, wheel: 1, gauge: 0, num: 0, field: 0, pins: 0 };
const E = { linear: t => t, outQuad: t => 1 - (1 - t) ** 2, inOutQuad: t => (t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2), inOutCubic: t => (t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2) };
const T0 = { ...S }, N = { v: 0 }; let LIFT = Array.from({ length: 16 }, () => ({ v: 0 })); const FERMI = LIFT.map(() => ({ v: 0 }));
let W = 0, H = 0, small = false, P = null, W16 = [], u = 0, uT = 0, spin = .35, vel = calm ? 0 : .0026, fact = -1, tl = null, dirty = true, last = 0, mids = [];
const chs = pagina ? [...st.querySelectorAll(".ch")] : [];

function build() {
  const D = small ? { l: .5, r: .5, y: .27, k: .92 } : W < 1240 ? { l: .72, r: .25, y: .53, k: .84 } : { l: .7, r: .28, y: .53, k: 1 };
  Object.assign(T0, { x: D.l, y: D.y, size: D.k }); tl = [];
  const add = (o, at) => { const { ease = "inOutCubic", duration = 640, ...to } = o; for (const k in to) tl.push({ k, to: to[k], at, d: duration, e: E[ease] }); };
  /* 1: si apre  2: le prove  3: dall'alto, il voto  4: il campo */
  add({ burst: 1, lab: 1, turn: .9, size: D.k * (small ? .78 : .84) }, 180);
  add({ x: D.r, burst: .3, ev: 1, turn: 2.1, tilt: .92, size: D.k * (small ? .84 : .95) }, 1180);
  add({ lab: 0, duration: 260 }, 2060);
  add({ x: D.l, burst: 0, ev: 0, tilt: 0, ext: 0, turn: 6.2832 - .35, size: D.k * (small ? .78 : .95), duration: 480 }, 2060);
  add({ gauge: 1, duration: 300, ease: "outQuad" }, 2500);
  add({ num: 1, duration: 300, ease: "inOutQuad" }, 2620);
  add({ gauge: 0, duration: 200 }, 3180);
  add({ x: .5, y: small ? .3 : .7, wheel: 0, tilt: .9, duration: 380 }, 3200);
  add({ field: 1, duration: 330, ease: "outQuad" }, 3500);
  add({ pins: 1, duration: 380, ease: "linear" }, 3610);
  add({ turn: 6.2832 + .1, duration: 600, ease: "outQuad" }, 3420);
  tl.sort((a, b) => a.at - b.at); seek(u);
}
/* ogni valore dipende solo dal punto della pagina: uguale scendendo e risalendo */
function seek(x) {
  Object.assign(S, T0);
  for (const q of tl) { const t = (x * 1000 - q.at) / q.d; if (t > 0) S[q.k] = t >= 1 ? q.to : mix(S[q.k], q.to, q.e(t)); }
}
function measure() {
  const r = cv.parentElement.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
  W = r.width; H = r.height; small = innerWidth <= 980; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0);
  mids = chs.map(c => { const q = c.getBoundingClientRect(), t = q.top + scrollY; return small ? t + q.height - innerHeight : t + q.height / 2 - innerHeight / 2; });
  if (!small) mids[mids.length - 1] = chs[chs.length - 1].getBoundingClientRect().top + scrollY;
  mids[0] = 0; build(); read(); u = uT; dirty = true;
}
function read() {
  const y = scrollY; let i = 0; while (i < mids.length - 1 && y >= mids[i + 1]) i++;
  uT = i >= mids.length - 1 ? mids.length - 1 : i + cl((y - mids[i]) / (mids[i + 1] - mids[i] || 1));
  if (calm) uT = Math.round(uT);
}
const pezzi = p => PK.abilOf(p).map((a, i, L) => ({ n: a[0], g: a[1], v: +a[2], p: +a[3], e: +a[4], k: a[5], a: -Math.PI / 2 + i * 2 * Math.PI / L.length, h: Math.PI / L.length }));
/* disegna il giocatore di una scheda su un altro canvas: stessa scena, altri valori */
function ruota(G, pz, q) {
  const old = [g, S, W16, LIFT]; g = G; S = Object.assign({ ev: 0, burst: 0, tilt: 0, ext: 0 }, q); W16 = pz; LIFT = FERMI;
  const t = S.tilt * 1.02; ct = Math.cos(t); ss = Math.sin(t); sn = Math.sin(q.giro); cs = Math.cos(q.giro); cx = q.x; cy = q.y; R = q.r;
  pz.map((w, i) => [w, i, Math.cos(w.a) * sn + Math.sin(w.a) * cs]).sort((a, b) => a[2] - b[2]).forEach(o => wedge(o[0], o[1], q.al));
  [g, S, W16, LIFT] = old; dirty = true;
}
function data() {
  P = PK.bySlug("lorenzo-mezzotero") || PK.players()[0]; if (!P) return;
  W16 = pezzi(P);
  cv.setAttribute("aria-label", P.nome + ": " + W16.map(w => w.n + " " + w.v).join(", ")); fact = -1; dirty = true;
}
/* Proiezione: x a destra, y verso chi guarda, z in alto */
let cx, cy, R, ct, sn, cs, ss;
const pr = (x, y, z) => { const X = x * cs - y * sn, Y = x * sn + y * cs; return [cx + X * R, cy + (Y * ct - z * ss) * R]; };
const poly = pts => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); };
const R0 = .27, SEG = 7;
function wedge(w, i, al) {
  const val = cl(w.v / 20) * (S.v ?? N.v), pot = cl(w.p / 20) * (S.v2 ?? S.v ?? N.v), e = S.ext, hot = LIFT[i].v, c = COL[w.g];
  const r1 = mix(R0 + (1 - R0) * val, 1, e), rp = mix(R0 + (1 - R0) * pot, 1, e), zb = hot * .22, zt = zb + val * .72 * e + .002, zp = zb + pot * .72 * e;
  const fam = Math.floor(i / 4), fa = -Math.PI / 2 + (fam * 4 + 1.5) * 2 * Math.PI / 16;
  const ox = (Math.cos(fa) * .2 + Math.cos(w.a) * .16) * S.burst, oy = (Math.sin(fa) * .2 + Math.sin(w.a) * .16) * S.burst;
  const a0 = w.a - w.h + .035, a1 = w.a + w.h - .035, arc = r => Array.from({ length: SEG + 1 }, (_, k) => { const t = mix(a0, a1, k / SEG); return [ox + r * Math.cos(t), oy + r * Math.sin(t)]; });
  const O = arc(r1), I = arc(R0), solid = w.e > 0, dim = al * mix(1, solid ? 1 : .35, S.ev), f = solid ? .96 : .3;
  const face = (p, q, k) => { poly([pr(p[0], p[1], zb), pr(q[0], q[1], zb), pr(q[0], q[1], zt), pr(p[0], p[1], zt)]); g.fillStyle = rgb(c, k, dim * (solid ? 1 : .5)); g.fill(); };
  const front = (nx, ny) => nx * sn + ny * cs > .001;
  if (ss > .02 && e > .01) {
    for (let k = 0; k < SEG; k++) { const t = mix(a0, a1, (k + .5) / SEG); if (front(-Math.cos(t), -Math.sin(t))) face(I[k], I[k + 1], .3); }
    if (front(Math.sin(a0), -Math.cos(a0))) face(I[0], O[0], .42);
    if (front(-Math.sin(a1), Math.cos(a1))) face(I[SEG], O[SEG], .36);
    for (let k = 0; k < SEG; k++) { const t = mix(a0, a1, (k + .5) / SEG); if (front(Math.cos(t), Math.sin(t))) face(O[k], O[k + 1], .5 + .12 * Math.cos(t + spin)); }
  }
  poly([...O.map(p => pr(p[0], p[1], zt)), ...I.reverse().map(p => pr(p[0], p[1], zt))]);
  g.fillStyle = rgb(c, 1, dim * f); g.fill(); g.lineWidth = 1; g.strokeStyle = rgb(c, 1, dim * .9); g.stroke();
  /* il potenziale: solo il contorno, sopra il pezzo */
  const Op = arc(rp); poly([...Op.map(p => pr(p[0], p[1], zp)), ...arc(R0).reverse().map(p => pr(p[0], p[1], zp))]);
  g.setLineDash([3, 4]); g.strokeStyle = rgb(c, 1, dim * .55); g.stroke(); g.setLineDash([]);
  const back = cl(-(Math.cos(w.a) * sn + Math.sin(w.a) * cs) * 2.2 + .25);
  w._l = pr(ox + Math.cos(w.a) * mix(1.13, 1.06, back), oy + Math.sin(w.a) * mix(1.13, 1.06, back), mix(zb, zp + .1, back * Math.min(1, e * S.tilt * 1.2)));
}
function labels(al) {
  const fs = small ? 11 : 13; g.textBaseline = "middle"; const box = [];
  W16.forEach((w, i) => {
    if (W < 1240 && !w.e) return;
    const on = al * mix(1, w.e ? 1 : .3, S.ev), [x, y0] = w._l; let y = y0; if (on < .02) return;
    const dx = x - cx, side = Math.abs(dx) < R * .24 ? "center" : dx > 0 ? "left" : "right", t = `${w.n} ${w.v}`;
    g.font = `600 ${fs}px Inter,system-ui,sans-serif`; g.textAlign = side; const tw = g.measureText(t).width;
    const X = cl(x, side === "right" ? tw + 6 : side === "center" ? tw / 2 + 6 : 6, W - (side === "left" ? tw + 6 : side === "center" ? tw / 2 + 6 : 6));
    const x0 = side === "left" ? X : side === "right" ? X - tw : X - tw / 2, hit = () => box.find(b => x0 < b[1] + 6 && x0 + tw > b[0] - 6 && Math.abs(y - b[2]) < fs * 1.25);
    for (let k = 0, b; k < 6 && (b = hit()); k++) y = b[2] + (y0 < cy ? -1 : 1) * fs * 1.3; box.push([x0, x0 + tw, y]);
    g.lineWidth = 4; g.lineJoin = "round"; g.strokeStyle = `rgba(7,19,14,${on * .85})`; g.strokeText(t, X, y);
    g.fillStyle = LIFT[i].v > .3 ? rgb(COL[w.g], 1, on) : `rgba(230,242,234,${on * .9})`; g.fillText(t, X, y);
  });
}
function gauge(al) {
  const v = P.val || {}, a = mix(v.ca_prima ?? P.ca, P.ca, S.num), b = mix(v.pa_prima ?? P.pa, P.pa, S.num), r = R * 1.38, at = x => -Math.PI / 2 + x / 100 * 2 * Math.PI;
  for (let i = 0; i < 100; i++) { const t = at(i), k = i % 10 ? .025 : .06; g.beginPath(); g.moveTo(cx + Math.cos(t) * r, cy + Math.sin(t) * r); g.lineTo(cx + Math.cos(t) * r * (1 + k), cy + Math.sin(t) * r * (1 + k)); g.strokeStyle = `rgba(230,242,234,${al * (i % 10 ? .18 : .5)})`; g.lineWidth = 1; g.stroke(); }
  g.lineCap = "round";
  const arc = (x, y, c, w) => { g.beginPath(); g.arc(cx, cy, r * .97, at(x), at(y)); g.strokeStyle = c; g.lineWidth = w; g.stroke(); };
  arc(a, b, `rgba(110,231,168,${al * .28})`, 5); arc(0, a * al, `rgba(110,231,168,${al})`, 5);
  if ((v.ca_prima ?? P.ca) < a) arc(v.ca_prima, a, `rgba(255,180,92,${al})`, 5);
  g.lineCap = "butt";
}
function field(al) {
  const X = 1.55, Y = 1, line = (pts, w = 1.2) => { const n = pts.length - 1, m = al * n; g.beginPath(); g.moveTo(...pr(...pts[0], 0)); for (let i = 1; i <= Math.ceil(m) && i <= n; i++) { const f = cl(m - i + 1), p = pts[i - 1], q = pts[i]; g.lineTo(...pr(mix(p[0], q[0], f), mix(p[1], q[1], f), 0)); } g.strokeStyle = `rgba(150,205,178,${.75 * al})`; g.lineWidth = w; g.stroke(); };
  poly([[-X, -Y], [X, -Y], [X, Y], [-X, Y]].map(p => pr(p[0], p[1], 0))); g.fillStyle = `rgba(18,50,34,${al * .75})`; g.fill();
  const box = (x, y, X2, Y2) => [[x, y], [X2, y], [X2, Y2], [x, Y2], [x, y]];
  line(box(-X, -Y, X, Y), 1.8); line([[0, -Y], [0, Y]]); line(Array.from({ length: 41 }, (_, i) => [.27 * Math.cos(i / 40 * 6.2832), .27 * Math.sin(i / 40 * 6.2832)]));
  for (const s of [-1, 1]) { line(box(s * X, -.59, s * (X - .48), .59)); line(box(s * X, -.27, s * (X - .16), .27)); }
  const n = window.PK_NUMERI ? window.PK_NUMERI.n : 0; if (!n || S.pins <= 0) return;
  const cols = Math.round(Math.sqrt(n * 1.55)), rows = Math.ceil(n / cols), open = Math.max(1, Math.floor(n / (PK.players().length + 1)));
  const L = []; for (let i = 0; i < n; i++) { const r = Math.floor(i / cols), k = r === rows - 1 ? n - cols * (rows - 1) : cols, x = ((i % cols) + .5 - k / 2) * (2 * X * .94 / cols), y = (r + .5 - rows / 2) * (2 * Y * .92 / rows); L.push([x, y, (i + 1) % open === 0 && (i + 1) / open <= PK.players().length]); }
  L.sort((a, b) => (a[0] * sn + a[1] * cs) - (b[0] * sn + b[1] * cs));
  for (const [x, y, o] of L) {
    const t = cl(S.pins * 1.7 - Math.hypot(x, y) * .42); if (t <= 0) continue;
    const z = (1 - Math.pow(1 - t, 3)) * (o ? .4 : .2), a = pr(x, y, 0), b = pr(x, y, z), q = Math.max(2.2, R * (o ? .026 : .017));
    g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.strokeStyle = `rgba(${o ? "255,180,92" : "110,231,168"},${.5 * t})`; g.lineWidth = 1.3; g.stroke();
    g.beginPath(); g.arc(b[0], b[1], q, 0, 6.2832); g.fillStyle = o ? `rgba(255,180,92,${t})` : `rgba(110,231,168,${t})`; g.fill();
  }
}
function draw() {
  g.clearRect(0, 0, W, H); if (!P || !W16.length) return;
  const base = small ? Math.min(W * .345, H * .21) : Math.min(W * .19, H * .33), t = S.tilt * 1.02, an = spin * S.tilt * (1 - S.field) + S.turn;
  ct = Math.cos(t); ss = Math.sin(t); sn = Math.sin(an); cs = Math.cos(an); cx = W * S.x; cy = H * S.y + base * .22 * S.tilt * S.ext * S.wheel;
  if (S.field > .001) { R = small ? Math.min(W * .285, H * .2) : Math.min(W * .25, H * .35); field(S.field); }
  const wh = S.wheel; if (wh > .02) {
    R = base * S.size * mix(.06, 1, wh); const al = cl(wh * 3);
    if (S.ext < .99 || S.tilt < .9) for (const v of [5, 10, 15, 20]) { g.beginPath(); g.ellipse(cx, cy, R * (R0 + (1 - R0) * v / 20), R * (R0 + (1 - R0) * v / 20) * ct, 0, 0, 6.2832); g.strokeStyle = `rgba(230,242,234,${.12 * al * (1 - S.ext)})`; g.lineWidth = 1; g.stroke(); }
    const pl = al * S.tilt * (1 - S.lab) * .5; if (pl > .01) { for (let i = 0; i < 72; i++) { const t = i / 72 * 6.2832, k = i % 9 ? 1.2 : 1.27; g.beginPath(); g.moveTo(...pr(1.15 * Math.cos(t), 1.15 * Math.sin(t), 0)); g.lineTo(...pr(k * Math.cos(t), k * Math.sin(t), 0)); g.strokeStyle = `rgba(150,205,178,${pl * (i % 9 ? .6 : 1)})`; g.lineWidth = 1; g.stroke(); } }
    W16.map((w, i) => [w, i, Math.cos(w.a) * sn + Math.sin(w.a) * cs]).sort((a, b) => a[2] - b[2]).forEach(q => wedge(q[0], q[1], al));
    if (S.lab > .01) labels(S.lab * al); if (S.gauge > .01) gauge(S.gauge);
  }
}
function facts() {
  const L = [...document.querySelectorAll("#s-evl li")], f = u > 1.62 && u < 2.75 && L.length ? cl(Math.floor((u - 1.62) / .92 * L.length), 0, L.length - 1) : -1;
  if (f === fact) return; fact = f; L.forEach((l, i) => l.classList.toggle("on", i === f));
  const pu = f >= 0 && P.prove && P.prove[f] ? P.prove[f][2] : {};
  W16.forEach((w, i) => A.animate(LIFT[i], { v: pu[w.k] ? 1 : 0, duration: calm ? 1 : 420, ease: "outBack(1.6)" }));
}
function numbers() {
  const v = P && P.val; if (!v) return; const a = document.querySelector("#s-nca"), b = document.querySelector("#s-npa"); if (!a) return;
  const x = Math.round(mix(v.ca_prima, P.ca, S.num)), y = Math.round(mix(v.pa_prima, P.pa, S.num)); if (a.textContent != x) a.textContent = x; if (b.textContent != y) b.textContent = y;
}
let sfum = ""; const hint = document.querySelector(".hint");
const liscio = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
function sfuma() {
  const fine = st.offsetTop + st.offsetHeight - innerHeight, via = cl((scrollY - fine) / (innerHeight * .8)), k = u.toFixed(3) + via.toFixed(3); if (k === sfum) return; sfum = k;
  chs.forEach((c, i) => { const d = u - i, a = i === chs.length - 1 && d > 0 ? 1 : 1 - liscio(.3, .56, Math.abs(d)), e = c.firstElementChild.style; if (small) e.opacity = i && a < 1 && d < 0 ? Math.max(a, 0) : a; else { e.opacity = a; e.filter = a < .995 ? `blur(${((1 - a) * 9).toFixed(1)}px)` : ""; e.transform = a < .995 ? `translateY(${((d < 0 ? 1 : -1) * (1 - a) * 34).toFixed(1)}px)` : ""; } });
  if (hint) hint.style.opacity = 1 - liscio(.02, .16, u);
  cv.style.opacity = 1 - liscio(.15, .95, via); cv.style.transform = via ? `scale(${1 + via * .14})` : "";
}
let old = "";
function frame(t) {
  requestAnimationFrame(frame); const dt = Math.min(50, t - last); last = t;
  if (scrollY > st.offsetTop + st.offsetHeight + 200 || !tl) return;
  u = calm ? uT : Math.abs(uT - u) < .0005 ? uT : u + (uT - u) * (1 - Math.exp(-dt / 90));
  if (!drag && Math.abs(vel) > .00001) { spin += vel * dt / 16; vel *= Math.exp(-dt / 2600); }
  seek(u); facts(); numbers(); if (!calm) sfuma();
  const k = u.toFixed(4) + spin.toFixed(4) + N.v.toFixed(3) + LIFT.map(x => x.v.toFixed(2)).join(); if (k !== old || dirty) { old = k; dirty = false; draw(); }
}
window.PK_SCENA = { data, measure, pezzi, ruota, calm };
if (!pagina) return;
/* si gira con il dito o con il mouse */
let drag = null;
cv.addEventListener("pointerdown", e => { drag = e.clientX; vel = 0; cv.setPointerCapture(e.pointerId); });
cv.addEventListener("pointermove", e => { if (drag == null) return; const d = (e.clientX - drag) * -.008; drag = e.clientX; spin += d; vel = calm ? 0 : d * .6; });
for (const n of ["pointerup", "pointercancel"]) cv.addEventListener(n, () => { drag = null; });
addEventListener("scroll", read, { passive: true }); let rs; addEventListener("resize", () => { clearTimeout(rs); rs = setTimeout(() => { if (Math.abs(innerWidth - W) > 1 || !small) measure(); }, 120); });
data(); measure(); if (calm) N.v = 1; else A.animate(N, { v: 1, duration: 1500, ease: "outExpo", delay: 150 });
document.fonts && document.fonts.ready.then(measure); requestAnimationFrame(frame);
})();
