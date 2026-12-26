/* Prospekt: come si entra e si esce dalle schede, e come compaiono le sezioni. Tutto spento per chi chiede meno movimento. */
(function () {
"use strict";
const SC = window.PK_SCENA, PK = window.PK, A = window.anime;
if (!SC || !PK || !A || SC.calm || !("IntersectionObserver" in window) || !Element.prototype.animate) return;
const cl = x => Math.max(0, Math.min(1, x)), mix = (a, b, t) => a + (b - a) * t, io3 = t => (t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2), oexp = t => (t >= 1 ? 1 : 1 - 2 ** (-10 * t));
const EASE = "cubic-bezier(.2,.75,.2,1)", $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* 1. Mettere a fuoco un elemento quando arriva sullo schermo */
const vede = new IntersectionObserver(L => { let n = 0; for (const e of L.filter(e => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left)) { vede.unobserve(e.target); entra(e.target, n++ * 70); } }, { rootMargin: "0px 0px -8% 0px" });
function entra(e, d) {
  e.style.setProperty("--d", d + "ms"); e.classList.add("si"); cresci(e, d);
  setTimeout(() => { e.classList.remove("mv", "si"); e.style.removeProperty("--d"); }, d + 900);
}
function aspetta(L) { for (const e of L) if (!e.classList.contains("mv")) { e.classList.add("mv"); vede.observe(e); } }
/* barre e numeri: prima il livello di oggi, poi il tratto fino al potenziale */
function cresci(e, d) {
  const bar = (q, da, dur, r) => { q.forEach((b, i) => b.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration: dur, delay: d + da + i * r, easing: EASE, fill: "backwards" })); };
  for (const s of [".ln .o", ".scale .now"]) { const q = $$(s, e); q.forEach(b => (b.style.transformOrigin = "0 50%")); bar(q, 120, 750, 22); }
  for (const s of [".ln .p", ".scale .gap"]) { const q = $$(s, e); q.forEach(b => (b.style.transformOrigin = "0 50%")); bar(q, 520, 900, 22); }
  $$(".hb i b,.hb3 i b", e).forEach((b, i) => { b.style.transformOrigin = b.parentElement.matches(".l") ? "100% 50%" : "0 50%"; b.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration: 800, delay: d + 200 + i * 18, easing: EASE, fill: "backwards" }); });
  $$(".radar polygon[fill^='#']", e).forEach((b, i) => { b.style.transformBox = "view-box"; b.style.transformOrigin = "50% 50%"; b.animate([{ transform: "scale(.1)", opacity: 0 }, { transform: "scale(1)", opacity: 1 }], { duration: 1000, delay: d + 200 + i * 260, easing: EASE, fill: "backwards" }); });
  $$(".scale .pot", e).forEach(b => b.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: d + 1250, fill: "backwards" }));
  $$(".rating .nums b", e).concat(e.matches(".rating") ? $$(".nums b", e) : []).filter((b, i, L) => L.indexOf(b) === i).forEach((b, i) => {
    const n = +b.textContent; if (!n) return; const da = i ? +(b.closest(".nums").querySelector("b").dataset.n || 0) : 0, o = { v: da }; b.dataset.n = n; b.textContent = da;
    A.animate(o, { v: n, duration: 800, delay: d + 80 + i * 300, ease: "outExpo", onUpdate: () => { b.textContent = Math.round(o.v); }, onComplete: () => { b.textContent = n; } });
  });
}

/* 2. Il giocatore in 3D che vola al suo posto nella scheda */
let vivo = null;
function volo(host, svg, p, da, intro) {
  if (vivo) vivo(); const pz = SC.pezzi(p); if (pz.length < 3) return;
  const c = document.createElement("canvas"), d = Math.min(devicePixelRatio || 1, 2), W = innerWidth, H = innerHeight, G = c.getContext("2d");
  c.className = "volo"; c.width = W * d; c.height = H * d; G.scale(d, d); c.setAttribute("aria-hidden", "true"); host.appendChild(c); svg.style.opacity = 0;
  const T1 = intro ? 460 : 0, T2 = intro ? 680 : 950, t0 = performance.now(); let fine = false;
  const stop = () => { if (fine) return; fine = true; svg.style.opacity = ""; c.remove(); vivo = null; }; vivo = stop;
  const meta = () => { const r = svg.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, r: r.width / 468 * 146 }; };
  const m0 = meta(), inVista = m0.y > 60 && m0.y < H - 40, C = { x: W / 2, y: H * .5, r: Math.min(W * .3, H * .27) };
  if (!inVista && intro) { svg.style.opacity = ""; attesa(svg, p, host); }
  const passo = t => {
    if (fine) return; if (!svg.isConnected || !c.isConnected) return stop();
    const e = t - t0, a = cl(e / (T1 || 1)), b = io3(cl((e - T1) / T2)), q = 1 - (1 - a) ** 3, gi = -2.4 * (1 - cl(e / (T1 + T2))) ** 1.6, m = meta(); G.clearRect(0, 0, W, H);
    if (intro) {
      const x = mix(da.x, C.x, q), y = mix(da.y, C.y, q), r = mix(da.r, C.r, q);
      if (inVista) SC.ruota(G, pz, { x: mix(x, m.x, b), y: mix(y, m.y, b), r: mix(r, m.r, b), tilt: 1 - b, ext: 1 - b, burst: .55 * q * (1 - b), giro: gi, v: Math.max(q, .05), v2: Math.max(q, .05), al: Math.min(1, a * 4) });
      else SC.ruota(G, pz, { x, y, r: r * (1 + b * .7), tilt: 1, ext: 1, burst: .5 * q + b * 2.4, giro: gi, v: q, v2: q, al: Math.min(1, a * 4) * (1 - b) });
    } else SC.ruota(G, pz, { x: m.x, y: m.y, r: m.r * mix(.86, 1, b), tilt: 1 - b, ext: 1 - b, burst: .35 * (1 - b), giro: -1.7 * (1 - b), v: cl(e / 420) ** .5, v2: cl(e / 700) ** .5, al: cl(e / 200) });
    if (inVista || !intro) { const s = cl((e - T1 - T2 + 60) / 200); svg.style.opacity = s; c.style.opacity = 1 - cl((s - .5) * 2); }
    if (e > T1 + T2 + 160) return stop(); requestAnimationFrame(passo);
  };
  requestAnimationFrame(passo);
}
/* se il DNA è più in basso, si compone quando ci si arriva */
function attesa(svg, p, host) {
  svg.style.opacity = 0;
  const o = new IntersectionObserver(L => { if (!svg.isConnected) return o.disconnect(); if (L.some(e => e.isIntersecting)) { o.disconnect(); volo(host, svg, p, null, false); } }, { threshold: .35 }); o.observe(svg);
}

/* 3. Aprire e chiudere una scheda: nasce dalla carta che hai toccato e ci torna */
let tocco = null, F = null, chiude = null, prima = false, mostra = "";
const riq = r => `inset(${Math.max(0, r.top).toFixed(0)}px ${Math.max(0, innerWidth - r.right).toFixed(0)}px ${Math.max(0, innerHeight - r.bottom).toFixed(0)}px ${Math.max(0, r.left).toFixed(0)}px round 16px)`;
document.addEventListener("click", e => { const b = e.target.closest("[data-act=apri],a[href^='#']"); if (b) tocco = (b.closest(".pc") || b).getBoundingClientRect(); prima = !!(F && F.open); }, true);
const pulisci = d => d.getAnimations({ subtree: true }).forEach(x => { if (x.id === "fondo") x.cancel(); });
function finestra() {
  const d = $("dialog.sheet"); if (!d || d === F) return d; F = d; const vera = d.close.bind(d);
  d.close = () => {
    if (!d.open || chiude) return; if (vivo) vivo(); try {
    const s = $(".prof", d)?.dataset.slug, k = s && $$(`#pk-grid .pc[data-slug="${CSS.escape(s)}"]`).map(x => x.getBoundingClientRect()).find(r => r.bottom > 0 && r.top < innerHeight);
    const a = k ? d.animate([{ clipPath: "inset(0px 0px 0px 0px round 0px)", opacity: 1 }, { opacity: 1, offset: .6 }, { clipPath: riq(k), opacity: 0 }], { duration: 380, easing: "cubic-bezier(.5,0,.2,1)" }) : d.animate([{ opacity: 1, filter: "blur(0)" }, { opacity: 0, filter: "blur(10px)" }], { duration: 260, easing: "ease-in" });
    d.animate([{ opacity: 1 }, { opacity: 0 }], { duration: k ? 380 : 260, easing: "ease-in", fill: "forwards", pseudoElement: "::backdrop" }).id = "fondo";
    chiude = a; const via = () => { if (chiude !== a) return; chiude = null; mostra = ""; vera(); pulisci(d); }; a.onfinish = via; setTimeout(via, 600); } catch (e) { chiude = null; mostra = ""; vera(); }
  };
  d.addEventListener("cancel", e => { e.preventDefault(); d.close(); }); return d;
}
function apri(p) { try { entrata(p); } catch (e) { $$("dialog .mv").forEach(x => x.classList.remove("mv", "si")); if (vivo) vivo(); } }
function entrata(p) {
  const d = finestra(); if (!d) return; const ora = p ? p.slug : location.hash; if (ora === mostra && !chiude) return; mostra = ora; /* stessa scheda ridisegnata con dati freschi: niente giro */
  if (chiude) { const a = chiude; chiude = null; a.cancel(); pulisci(d); prima = false; }
  const r = tocco && tocco.width ? tocco : { left: innerWidth * .3, right: innerWidth * .7, top: innerHeight * .35, bottom: innerHeight * .65, width: innerWidth * .4 }; tocco = null;
  const dopo = prima; prima = false;
  if (!dopo) d.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, pseudoElement: "::backdrop" });
  if (!dopo) d.animate([{ clipPath: riq(r), opacity: .4 }, { opacity: 1, offset: .35 }, { clipPath: "inset(0px 0px 0px 0px round 0px)", opacity: 1 }], { duration: 560, easing: "cubic-bezier(.6,0,.1,1)" });
  const L = $$(".prof-id > .av,.prof-id h1,.prof-id .who,.prof-id .why,.prof-id .crit,.prof-id .watch-n,.prof-h>.rating,.dna-side,.abil-side,.cols>.blk,.prof>.blk,.prof>header:not(.prof-h)>*,.fighters>*,.verdict,.duel>*,.shl>li", d), h = innerHeight;
  L.forEach(e => e.classList.add("mv"));
  const dna = p && $(".dna-side .dna", d); if (dna) volo(d, dna, p, { x: (r.left + r.right) / 2, y: (Math.max(0, r.top) + Math.min(h, r.bottom)) / 2, r: Math.min(60, r.width / 4) }, true);
  /* il testo arriva mentre i pezzi si sistemano */
  setTimeout(() => { let n = 0; for (const e of L) { if (!e.isConnected) continue; if (e.getBoundingClientRect().top < h * .95) entra(e, n++ * 55); else vede.observe(e); } }, dna ? 400 : 120);
}
const pr = window.PK_onOpen; window.PK_onOpen = p => { if (pr) pr(p); apri(p); };
addEventListener("hashchange", () => { const h = location.hash.slice(1); if (h === "confronto" || h === "lista") apri(null); });

/* 4. Le sezioni della pagina */
aspetta($$(".ts-flow>*>*:not(#pk-board):not(#s-last)").concat($$("#s-last,#pk-board .filters")).filter(e => e.getBoundingClientRect().top > innerHeight * .9));
let noti = new Set(); const griglia = () => { const L = $$("#pk-grid>.pc"), nuovi = L.filter(e => !noti.has(e.dataset.slug)); noti = new Set(L.map(e => e.dataset.slug)); aspetta(nuovi); };
const bacheca = (window.PROSPEKT || {}).modo === "sito" && $("#pk-board"); if (bacheca) griglia(); if (bacheca) new MutationObserver(griglia).observe(bacheca, { childList: true, subtree: true });
/* cambiare giocatore in «Prova tu» */
const dn = $("#s-pdna"), scelto = () => $("#s-pick [aria-pressed=true]")?.dataset.pick;
const comp = () => { const s = dn && $(".dna", dn), p = PK.bySlug(scelto()); if (s && p) attesa(s, p, document.body); };
let ult = scelto(); comp(); if (dn) new MutationObserver(() => { if (scelto() !== ult) { ult = scelto(); comp(); } }).observe(dn, { childList: true });

/* 5. I link interni: la pagina si scioglie e si ricompone nel punto giusto, senza corse */
const velo = document.createElement("div"); velo.className = "velo"; document.body.appendChild(velo);
document.addEventListener("click", e => {
  const a = e.target.closest("a[href^='#']"); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || a.closest("dialog")) return;
  const t = document.getElementById(a.getAttribute("href").slice(1)); if (!t || !t.closest("main,header,.story")) return; e.preventDefault();
  velo.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, easing: "ease-in", fill: "forwards" }).onfinish = () => {
    const y = t.id === "top" ? 0 : t.getBoundingClientRect().top + scrollY - 76; scrollTo({ top: y, behavior: "instant" });
    requestAnimationFrame(() => { velo.getAnimations().forEach(x => x.cancel()); velo.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 520, easing: "ease-out" }); const f = $("h1,h2", t) || t; f.tabIndex = -1; f.focus({ preventScroll: true }); });
  };
});
})();
