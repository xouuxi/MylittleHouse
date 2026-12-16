import { calques as pageCalques } from "./calques.js";
import { grande } from "./grande.js";
// Trois propositions d'accueil. Le dessin utilise le vrai dernier plan (ou le plan d'exemple).
const $ = (s, r = document) => r.querySelector(s);
const clamp = (v) => Math.min(1, Math.max(0, v));
const entre = (p, a, b) => { const t = clamp((p - a) / (b - a)); return t * t * (3 - 2 * t); };
const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
const V = { a: "a", b: "b", c: "c", d: "d" }[new URLSearchParams(location.search).get("v")] || "d";
const echapper = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const monte = (texte, parLettre) => (parLettre ? [...texte] : texte.split(" "))
  .map((m, i) => `<span class="monte" style="--i:${i}"><span>${echapper(m)}</span></span>`).join(parLettre ? "" : " ");

async function charger() {
  let plans = [], contenu = async () => null, pseudo = "toi", plan = null, nom = "Plan d'exemple", id = null, exemple = true;
  try {
    const s = JSON.parse(localStorage.getItem("appart.session.v1"));
    const api = (body) => fetch("/api/plans", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${s.id}:${s.token}` }, body: JSON.stringify(body) }).then((r) => (r.ok ? r.json() : Promise.reject()));
    const moi = await api({ op: "moi" });
    pseudo = s.pseudo || pseudo;
    plans = [...moi.plans].sort((a, b) => (b.maj || 0) - (a.maj || 0));
    const dernier = plans[0];
    contenu = (planId) => api({ op: "contenu", planId }).then((r) => JSON.parse(r.contenu)).catch(() => null);
    if (dernier) {
      plan = JSON.parse((await api({ op: "contenu", planId: dernier.id })).contenu);
      nom = plan.name || dernier.nom || "Mon plan"; id = dernier.id; exemple = false;
    }
  } catch { /* pas connecté : plan d'exemple */ }
  if (!plan) plan = await (await fetch("/mon-appart.json")).json();
  const dims = await (await fetch("catalogue.json")).json();
  const etage = plan.floors[0];
  const pieces = etage.rooms.filter((r) => r.pts?.length > 2);
  const sc = plan.scenarios?.find((x) => x.id === plan.active) || plan.scenarios?.[0];
  const meubles = (sc?.items?.[etage.id] || []).filter((m) => !/ceiling|pendant|chandelier|garland|wall-art/.test(m.type)).map((m) => {
    const [w, d] = dims[m.type] || [0.5, 0.5];
    const a = ((m.r || 0) * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
    return [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]].map(([x, y]) => [m.x + x * c - y * s, m.z + x * s + y * c]);
  });
  const murs = [], trous = [];
  for (const p of pieces) {
    if (p.type === "terrace" || p.type === "jardin") continue;
    p.pts.forEach((a, i) => { const b = p.pts[(i + 1) % p.pts.length]; if ((p.edges?.[i]?.wall || p.wall) !== "none") murs.push([a, b]); });
    for (const o of p.openings || []) {
      const a = p.pts[o.edge], b = p.pts[(o.edge + 1) % p.pts.length];
      if (!a) continue;
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]), l = o.w || (o.type === "window" ? 1.6 : o.type === "bigwindow" ? 2.2 : 1);
      const P = (t) => [a[0] + ((b[0] - a[0]) * t) / L, a[1] + ((b[1] - a[1]) * t) / L];
      trous.push([P(o.t - l / 2), P(o.t + l / 2)]);
    }
  }
  const pts = pieces.flatMap((r) => r.pts);
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const boite = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  return { plan, dims, plans: plans.slice(0, 8), contenu, pseudo, nom, exemple, lien: id ? `/index.html?plan=${encodeURIComponent(id)}` : "/index.html", pieces, meubles, murs, trous, boite };
}

function toile(cv) {
  const r = cv.getBoundingClientRect(), k = devicePixelRatio || 1;
  if (cv.width !== Math.round(r.width * k)) { cv.width = Math.round(r.width * k); cv.height = Math.round(r.height * k); }
  const x = cv.getContext("2d");
  x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, r.width, r.height);
  const encre = getComputedStyle(document.documentElement).color;
  x.strokeStyle = encre; x.fillStyle = encre; x.lineWidth = 1; x.font = "500 10px Helvetica, 'Inter Tight', sans-serif";
  return { x, W: r.width, H: r.height, fond: getComputedStyle(document.documentElement).backgroundColor };
}
// un trait tiré jusqu'à la fraction t
function trait(x, a, b, t = 1) {
  if (t <= 0) return;
  x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t); x.stroke();
}
const contour = (x, pts, t = 1) => pts.forEach((a, i) => trait(x, a, pts[(i + 1) % pts.length], clamp(t * pts.length - i)));

// plan vu de dessus : axes, murs, ouvertures, meubles, cotes
function planPlat(cv, D, p) {
  const { x, W, H, fond } = toile(cv);
  const [x0, y0, x1, y1] = D.boite, e = Math.min((W * 0.62) / (x1 - x0), (H * 0.66) / (y1 - y0));
  const P = ([a, b]) => [W / 2 + (a - (x0 + x1) / 2) * e, H / 2 + (b - (y0 + y1) / 2) * e];
  // axes de construction, qui traversent la feuille
  x.globalAlpha = 0.18; x.setLineDash([2, 4]);
  for (const a of new Set(D.murs.flat().map((q) => q[0]))) trait(x, [P([a, 0])[0], 0], [P([a, 0])[0], H], entre(p, 0, 0.3));
  for (const b of new Set(D.murs.flat().map((q) => q[1]))) trait(x, [0, P([0, b])[1]], [W, P([0, b])[1]], entre(p, 0.04, 0.34));
  x.setLineDash([]); x.globalAlpha = 1;
  D.pieces.forEach((r, i) => { x.globalAlpha = 0.25; contour(x, r.pts.map(P), entre(p, 0.1 + i * 0.02, 0.35 + i * 0.02)); });
  x.globalAlpha = 1; x.lineWidth = 4;
  D.murs.forEach(([a, b], i) => trait(x, P(a), P(b), entre(p, 0.22 + (i / D.murs.length) * 0.2, 0.34 + (i / D.murs.length) * 0.2)));
  if (p > 0.5) { x.strokeStyle = fond; x.lineWidth = 6; D.trous.forEach(([a, b]) => trait(x, P(a), P(b))); x.strokeStyle = x.fillStyle; x.lineWidth = 1; D.trous.forEach(([a, b]) => trait(x, P(a), P(b), entre(p, 0.5, 0.6))); }
  x.lineWidth = 1;
  D.meubles.forEach((m, i) => contour(x, m.map(P), entre(p, 0.56 + (i / D.meubles.length) * 0.28, 0.66 + (i / D.meubles.length) * 0.28)));
  // cotes
  const cote = (a, b, texte, t, debout) => {
    if (t <= 0) return;
    trait(x, a, b, t);
    for (const q of [a, b]) trait(x, [q[0] - 4, q[1] + 4], [q[0] + 4, q[1] - 4], t);
    x.save(); x.globalAlpha = t; x.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); if (debout) x.rotate(-Math.PI / 2); x.textAlign = "center"; x.fillText(texte, 0, -6); x.restore();
  };
  const m = (v) => `${v.toFixed(2).replace(".", ",")} m`;
  cote([P([x0, y0])[0], P([x0, y0])[1] - 22], [P([x1, y0])[0], P([x1, y0])[1] - 22], m(x1 - x0), entre(p, 0.82, 0.96));
  cote([P([x0, y1])[0] - 22, P([x0, y1])[1]], [P([x0, y0])[0] - 22, P([x0, y0])[1]], m(y1 - y0), entre(p, 0.86, 1), true);
  x.textAlign = "center"; x.globalAlpha = entre(p, 0.45, 0.6);
  for (const r of D.pieces) {
    const [cx, cy] = P([r.pts.reduce((s, q) => s + q[0], 0) / r.pts.length, r.pts.reduce((s, q) => s + q[1], 0) / r.pts.length]);
    const t = (r.name || "").toUpperCase();
    if (!t) continue;
    const l = x.measureText(t).width + 10;
    x.save(); x.fillStyle = fond; x.fillRect(cx - l / 2, cy - 9, l, 16); x.restore(); x.fillText(t, cx, cy + 3);
  }
  x.globalAlpha = 1;
}

const PHASES = [["Tracer", "Pièce après pièce, les murs se posent sur la trame. Les cotes et les surfaces se calculent seules."],
  ["Ouvrir", "Portes, fenêtres et baies : la lumière décide du reste."],
  ["Meubler", "Plus de mille objets à l'échelle, à poser au centimètre."],
  ["Habiter", "Lumière du soir, visite en 3D, puis publication dans la galerie."]];
const liste = (D) => `<section class="liste"><h2 class="grand travees"><span style="grid-column:4/8">${monte("La méthode")}</span></h2>
  ${PHASES.map(([t, c], i) => `<details><summary><span class="petit">0${i + 1}</span><b>${t}</b><i>+</i></summary><div class="corps"><div>${c}<br><a class="action" href="${D.lien}">Ouvrir mon plan <span>→</span></a></div></div></details>`).join("")}</section>`;
const fin = (D) => `<footer class="fin vu-quand"><div class="travees"><p class="petit" style="grid-column:2/4">${D.exemple ? "Plan d'exemple" : "Dernier plan"}<br>${echapper(D.nom)}</p><p class="grand" style="grid-column:5/9">Ta maison,<br>ton trait.<br><a class="action petit" href="${D.lien}">Continuer <span>→</span></a></p></div><div class="mot vu-quand" aria-hidden="true">${monte("CHEZTOI", true)}</div></footer>`;

const PAGES = {
  a: (D) => `<section class="a-tete vu-quand"><h1 class="mot" aria-label="Atelier">${monte("ATELIER", true)}</h1><div class="nav-place"></div>
      <div class="vide"><svg class="diagonale" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><line pathLength="1" x1="37.5" y1="0" x2="62.5" y2="100"/></svg>
      <p class="petit g">Présence du trait.<br>Exécution tranquille.</p>
      <p class="grand d">${monte(`Bonjour, ${D.pseudo}.`)}<br>${monte("Ta maison, tracée")} ${monte("avec précision.")}</p>
      <i class="fil-bas"></i><p class="petit bas">Défile pour découvrir</p></div></section>
    <section class="scene" style="height:360vh"><div class="colle"><canvas role="img" aria-label="Le plan de ${echapper(D.nom)} qui se dessine"></canvas>
      <div class="legende"><p class="grand">${echapper(D.nom)}</p><p class="petit etape"></p><a class="action" href="${D.lien}">Continuer <span>→</span></a></div><p class="compte grand">0%</p></div></section>
    ${liste(D)}${fin(D)}`,
  b: (D) => {
    const mots = [["Tracer", "Mesurer", "Aligner", "Couper"], ["Ouvrir", "Éclairer", "Traverser", "Voir"], ["Meubler", "Choisir", "Poser", "Composer"], ["Habiter", "Toucher", "Sentir", "Rester"]];
    const portes = Array.from({ length: 12 }, (_, i) => { const m = mots[i % 4]; return `<div class="porte" style="transform:translateZ(${-i * 520 - 200}px)"><i></i><span class="face g">${m[0]}</span><span class="face d">${m[1]}</span><span class="face s">${m[2]}</span><span class="face p">${m[3]}</span></div>`; }).join("");
    return `<section class="scene b" style="height:600vh"><div class="colle"><div class="monde">${portes}</div>
      <div class="titre"><h1>${monte(`Entre, ${D.pseudo}.`)}</h1><p class="petit">Défile pour traverser ta maison</p></div>
      <div class="arrivee"><canvas role="img" aria-label="Le plan de ${echapper(D.nom)}"></canvas><p class="grand" style="position:absolute;left:8px;top:70px;max-width:24%">${echapper(D.nom)}</p>
      <div class="g"><a class="action" href="${D.lien}">Continuer <span>→</span></a><a class="action" href="/profil.html">Mes plans <span>→</span></a></div></div></div></section>${liste(D)}${fin(D)}`;
  },
};

function demarrer(D) {
  const main = $("main");
  if (V === "d") {
    const G = grande(D, { $, clamp, entre, calme, echapper, monte, toile, trait, contour, planPlat, liste, fin });
    main.innerHTML = G.html;
    return G.monter();
  }
  const C = V === "c" ? pageCalques(D) : null;
  main.innerHTML = C ? C.html + liste(D) + fin(D) : PAGES[V](D);
  if (V === "b") document.documentElement.classList.add("nuit");
  if (C) {
    const vu = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && e.target.classList.add("vu")), { threshold: 0.2 });
    document.querySelectorAll(".liste h2, .fin, .fin .mot").forEach((el) => vu.observe(el));
    return C.monter($(".scene"));
  }
  const scene = $(".scene"), cv = $("canvas", scene);
  const voir = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && e.target.classList.add("vu")), { threshold: 0.2 });
  document.querySelectorAll(".vu-quand, .liste h2, .titre, .c h1").forEach((el) => voir.observe(el));
  let lisse = 0, avant = "";
  function image() {
    const r = scene.getBoundingClientRect(), p = clamp(-r.top / Math.max(1, r.height - innerHeight));
    lisse = calme ? p : lisse + (p - lisse) * 0.12;
    if (Math.abs(p - lisse) < 0.0005) lisse = p;
    const max = document.documentElement.scrollHeight - innerHeight;
    $(".avance").style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    const q = lisse;
    const cle = `${q}|${innerWidth}|${innerHeight}|${document.documentElement.className}|${getComputedStyle(document.documentElement).color}`;
    if (cle !== avant && r.bottom > 0) {
      avant = cle;
      if (V === "a") {
        planPlat(cv, D, q);
        $(".compte").textContent = `${Math.round(q * 100)}%`;
        $(".etape").textContent = PHASES[Math.min(3, Math.floor(q * 4))][0];
        // le grand mot s'écrase quand on descend
        $(".a-tete .mot").style.transform = `scaleY(${1 - clamp(scrollY / innerHeight) * 0.85})`;
      } else {
        const l = Math.min(innerWidth * 0.7, 900), h = Math.min(innerHeight * 0.66, 560);
        const monde = $(".monde");
        monde.style.setProperty("--l", `${l}px`); monde.style.setProperty("--h", `${h}px`);
        monde.style.transform = `translateZ(${entre(q, 0, 0.82) * 5900}px) rotateZ(${entre(q, 0.3, 0.55) * 90 - entre(q, 0.55, 0.78) * 90}deg)`;
        const cam = entre(q, 0, 0.82) * 5900;
        [...monde.children].forEach((porte, i) => { const z = cam - i * 520 - 200; porte.style.opacity = z > 420 ? 0 : clamp(1 + (z + 500) / 1500); });
        $(".titre").style.opacity = 1 - entre(q, 0.02, 0.12);
        $(".arrivee").classList.toggle("la", q > 0.78);
        planPlat($(".arrivee canvas"), D, clamp((q - 0.78) / 0.2));
      }
    }
    // le grand mot s'écrase aussi après la scène
    if (V === "a" && r.top > -innerHeight) $(".a-tete .mot").style.transform = `scaleY(${1 - clamp(scrollY / innerHeight) * 0.85})`;
    requestAnimationFrame(image);
  }
  requestAnimationFrame(image);
}

$(`.choix [data-v="${V}"]`).classList.add("actif");
$(".inverser").addEventListener("click", () => document.documentElement.classList.toggle("nuit"));
const charge = $(".charge"), compteur = $("b", charge);
charger().then((D) => {
  const t0 = performance.now(), duree = calme ? 0 : 1300;
  (function monter(t) {
    const k = duree ? clamp((t - t0) / duree) : 1;
    compteur.textContent = `${Math.round(k * 100)}%`;
    if (k < 1) return requestAnimationFrame(monter);
    demarrer(D);
    charge.classList.add("finie");
  })(t0);
}).catch(() => { compteur.textContent = "impossible de lire le plan"; });
