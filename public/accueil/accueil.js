// La grande page de l'accueil : tunnel, plan qui se construit, calques et chapitres (voir grande.js).
import { grande } from "./grande.js";

const clamp = (v) => Math.min(1, Math.max(0, v));
const entre = (p, a, b) => { const t = clamp((p - a) / (b - a)); return t * t * (3 - 2 * t); };
const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
const echapper = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const monte = (texte) => texte.split(" ").map((m, i) => `<span class="monte" style="--i:${i}"><span>${echapper(m)}</span></span>`).join(" ");

async function charger() {
  let plans = [], contenu = async () => null, pseudo = "toi", plan = null, nom = "Plan d'exemple", id = null, exemple = true, visiteur = true;
  try {
    const s = JSON.parse(localStorage.getItem("appart.session.v1"));
    const api = (body) => fetch("/api/plans", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${s.id}:${s.token}` }, body: JSON.stringify(body) }).then((r) => (r.ok ? r.json() : Promise.reject()));
    const moi = await api({ op: "moi" });
    pseudo = s.pseudo || pseudo;
    visiteur = false;
    plans = [...moi.plans].sort((a, b) => (b.maj || 0) - (a.maj || 0));
    const dernier = plans[0];
    contenu = (planId) => api({ op: "contenu", planId }).then((r) => JSON.parse(r.contenu)).catch(() => null);
    if (dernier) {
      plan = JSON.parse((await api({ op: "contenu", planId: dernier.id })).contenu);
      nom = plan.name || dernier.nom || "Mon plan"; id = dernier.id; exemple = false;
    }
  } catch { /* pas connecté : plan d'exemple */ }
  if (!plan) plan = await (await fetch("/mon-appart.json")).json();
  const dims = await (await fetch("/accueil/catalogue.json")).json();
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
  return { plan, dims, plans: plans.slice(0, 8), contenu, pseudo, nom, exemple, visiteur, lien: id ? `/index.html?plan=${encodeURIComponent(id)}` : "/index.html", pieces, meubles, murs, trous, boite };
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


/** Monte la grande page dans `racine` ; `arret` la démonte. */
export async function monter(racine, arret) {
  const D = await charger();
  if (arret.aborted) return;
  const G = grande(D, { $: (s, r = racine) => r.querySelector(s), clamp, entre, calme, echapper, monte, toile, trait, contour, racine, arret });
  racine.innerHTML = G.html;
  G.monter();
}
