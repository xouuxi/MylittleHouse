// Proposition C : « Les calques ». Le plan en couleur, ses meubles en volume, et tout ce qu'on peut en lire.
const $ = (s, r = document) => r.querySelector(s);
const clamp = (v) => Math.min(1, Math.max(0, v));
const entre = (p, a, b) => { const t = clamp((p - a) / (b - a)); return t * t * (3 - 2 * t); };
const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
const echapper = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const nb = (v, n = 1) => v.toLocaleString("fr-CH", { maximumFractionDigits: n, minimumFractionDigits: 0 });
const s = (n, mot, pluriel = `${mot}s`) => `${n} ${n > 1 ? pluriel : mot}`;

const CATEGORIES = [
  ["Assises", /^(sofa|armchair|seat|lounge|chair|stool)/, "#C4603F"],
  ["Lits", /^ch-/, "#D99A8B"],
  ["Tables et bureaux", /^(sej|table|coffee|desk|meet|ws)/, "#C9975C"],
  ["Rangements", /^(store|bookcase|lockers)/, "#8C6A4F"],
  ["Cuisine", /^(kitchen|fridge|espresso)/, "#7F9170"],
  ["Salle de bain", /^(bain|fix-toilet)/, "#8FB3BF"],
  ["Plantes et jardin", /^(plant|out)/, "#5F8A55"],
  ["Lumières et déco", /^(lamp|light|decor|rug|noel|art)/, "#D9B24C"],
];
const AUTRES = ["Autres", null, "#A9A49C"];
const categorie = (type) => CATEGORIES.find((c) => c[1].test(type)) || AUTRES;
const SOLS = { cuisine: "#EBD7B6", bain: "#C9DCE1", chambre: "#EFD9CF", terrace: "#D8C7AE", jardin: "#B9CB9C", couloir: "#DDD6CB", sejour: "#E8D2AE", enfant: "#D7D3EA", bureau: "#D5DCCB" };
const sol = (r) => SOLS[r.type] || "#E9DCC4";
const dehors = (r) => r.type === "terrace" || r.type === "jardin";

const aire = (pts) => Math.abs(pts.reduce((t, p, i) => { const q = pts[(i + 1) % pts.length]; return t + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
const centre = (pts) => [pts.reduce((t, p) => t + p[0], 0) / pts.length, pts.reduce((t, p) => t + p[1], 0) / pts.length];
function dedans([x, y], pts) {
  let oui = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [a, b] = pts[i], [c, d] = pts[j];
    if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a) oui = !oui;
  }
  return oui;
}
const boite = (pts) => { const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };

/* ---------- lecture du plan ---------- */
function lire(plan, dims) {
  const etage = plan.floors[0];
  const pieces = etage.rooms.filter((r) => r.pts?.length > 2).map((r) => ({ ...r, aire: aire(r.pts), c: centre(r.pts) }));
  const sc = plan.scenarios?.find((x) => x.id === plan.active) || plan.scenarios?.[0];
  const meubles = (sc?.items?.[etage.id] || []).filter((m) => !/ceiling|pendant|chandelier|garland|wall-art/.test(m.type)).map((m) => {
    const [w, d, h] = dims[m.type] || [0.5, 0.5, 0.6];
    const cat = categorie(m.type);
    return { type: m.type, x: m.x, y: m.z, z: m.y || 0, r: ((m.r || 0) * Math.PI) / 180, w, d, h, cat: cat[0], teinte: /^#[0-9a-f]{6}$/i.test(m.c) ? m.c : cat[2] };
  });
  // chaque meuble appartient à la plus petite pièce qui le contient
  const parTaille = [...pieces].sort((a, b) => a.aire - b.aire);
  for (const m of meubles) m.piece = parTaille.find((r) => dedans([m.x, m.y], r.pts))?.id;

  const murs = [], trous = [], vus = new Set();
  for (const p of pieces) {
    if (dehors(p)) continue;
    p.pts.forEach((a, i) => { const b = p.pts[(i + 1) % p.pts.length]; if ((p.edges?.[i]?.wall || p.wall) !== "none") murs.push([a, b]); });
    for (const o of p.openings || []) {
      const a = p.pts[o.edge], b = p.pts[(o.edge + 1) % p.pts.length];
      if (!a) continue;
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]), l = o.w || (o.type === "window" ? 1.6 : o.type === "bigwindow" ? 2.2 : 1);
      const P = (t) => [a[0] + ((b[0] - a[0]) * t) / L, a[1] + ((b[1] - a[1]) * t) / L];
      const cle = P(o.t).map((v) => v.toFixed(1)).join();
      if (vus.has(cle)) continue;
      vus.add(cle);
      trous.push({ a: P(o.t - l / 2), b: P(o.t + l / 2), l, vitre: /window|glass|slid/.test(o.type) });
    }
  }
  // longueur des murs sans compter deux fois les côtés superposés
  const lignes = new Map();
  let biais = 0;
  for (const [a, b] of murs) {
    const axe = Math.abs(a[0] - b[0]) < 0.01 ? 0 : Math.abs(a[1] - b[1]) < 0.01 ? 1 : -1;
    if (axe < 0) { biais += Math.hypot(b[0] - a[0], b[1] - a[1]); continue; }
    const cle = `${axe}:${a[axe].toFixed(2)}`;
    (lignes.get(cle) || lignes.set(cle, []).get(cle)).push([Math.min(a[1 - axe], b[1 - axe]), Math.max(a[1 - axe], b[1 - axe])]);
  }
  let longMurs = biais;
  for (const l of lignes.values()) {
    let fin = -Infinity;
    for (const [de, a] of l.sort((u, v) => u[0] - v[0])) { longMurs += Math.max(0, a - Math.max(de, fin)); fin = Math.max(fin, a); }
  }
  const imbriquee = (r) => pieces.some((q) => q !== r && q.aire > r.aire && dedans(r.c, q.pts) && !dehors(q));
  const interieur = pieces.filter((r) => !dehors(r) && !imbriquee(r)).reduce((t, r) => t + r.aire, 0);
  const exterieur = pieces.filter(dehors).reduce((t, r) => t + r.aire, 0);
  const salles = pieces.filter((r) => !pieces.some((q) => q !== r && q.aire < r.aire && !dehors(q) && dedans(q.c, r.pts)));
  const total = (sc?.items?.[etage.id] || []).length;
  return { salles, total, pieces, meubles, murs, trous, longMurs, interieur, exterieur, boite: boite(pieces.flatMap((r) => r.pts)) };
}

/* ---------- formes des meubles : des boîtes [x0,y0,z0,x1,y1,z1,couleur], centrées sur le meuble ---------- */
function formes(m) {
  const { w, d, h, type: t, teinte: c } = m, x = w / 2, y = d / 2;
  const bois = "#B98A5E", blanc = "#F7F4EE", vert = "#5F8A55";
  const pied = (a, b, haut) => [a - 0.04, b - 0.04, 0, a + 0.04, b + 0.04, haut, bois];
  const pieds = (haut) => [pied(-x + 0.08, -y + 0.08, haut), pied(x - 0.08, -y + 0.08, haut), pied(-x + 0.08, y - 0.08, haut), pied(x - 0.08, y - 0.08, haut)];
  if (/sofa|armchair|sectional/.test(t)) return [[-x, -y, 0.08, x, y, 0.4, c], [-x, -y, 0.4, x, -y + d * 0.28, h, c], [-x, -y + d * 0.28, 0.4, -x + 0.18, y, 0.6, c], [x - 0.18, -y + d * 0.28, 0.4, x, y, 0.6, c]];
  if (/lit-(?!.*chevet)|^ch-lit/.test(t)) return [[-x, -y, 0, x, y, 0.28, bois], [-x + 0.04, -y + 0.04, 0.28, x - 0.04, y - 0.04, 0.5, blanc], [-x, -y, 0, x, -y + 0.1, Math.max(h, 0.9), bois], [-x * 0.8, -y + 0.16, 0.5, x * 0.8, -y + 0.55, 0.62, "#FFFFFF"], [-x + 0.04, -y + d * 0.42, 0.5, x - 0.04, y - 0.02, 0.56, c]];
  if (/chair|stool|seat-/.test(t)) return [...pieds(0.42), [-x, -y, 0.42, x, y, 0.5, c], [-x, -y, 0.5, x, -y + 0.07, Math.max(h, 0.85), c]];
  if (/table|desk|^sej/.test(t)) return [...pieds(h - 0.05), [-x, -y, h - 0.05, x, y, h, c]];
  if (/plant|sapin|tree|bush/.test(t)) {
    const r = Math.min(x, y), H = Math.max(h, 0.5);
    return [[-r * 0.5, -r * 0.5, 0, r * 0.5, r * 0.5, H * 0.22, "#C4764F"], [-r, -r, H * 0.22, r, r, H * 0.5, vert], [-r * 0.72, -r * 0.72, H * 0.5, r * 0.72, r * 0.72, H * 0.76, "#6E9B62"], [-r * 0.4, -r * 0.4, H * 0.76, r * 0.4, r * 0.4, H, "#7FAC70"]];
  }
  if (/rug|mat\b|tapis/.test(t)) return [[-x, -y, 0, x, y, 0.02, c]];
  if (/lamp|light-floor/.test(t)) return [[-0.14, -0.14, 0, 0.14, 0.14, 0.04, "#3a3a3a"], [-0.02, -0.02, 0.04, 0.02, 0.02, h - 0.28, "#3a3a3a"], [-x * 0.7, -y * 0.7, h - 0.28, x * 0.7, y * 0.7, h, "#F2D58A"]];
  if (/kitchen|store|bookcase|cabinet|meuble/.test(t)) return [[-x, -y, 0, x, y, h * 0.92, c], [-x - 0.02, -y - 0.02, h * 0.92, x + 0.02, y + 0.02, h, blanc]];
  if (/baignoire/.test(t)) return [[-x, -y, 0, x, y, h, blanc], [-x + 0.1, -y + 0.1, h, x - 0.1, y - 0.1, h + 0.005, "#A9CBD5"]];
  return [[-x, -y, 0, x, y, h, c]];
}

/* ---------- dessin axonométrique ---------- */
function ton(hex, k) {
  const v = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return `rgb(${v.map((c) => Math.round(Math.min(255, c * k))).join(",")})`;
}
function toile(cv) {
  const r = cv.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1);
  if (cv.width !== Math.round(r.width * k) || cv.height !== Math.round(r.height * k)) { cv.width = Math.round(r.width * k); cv.height = Math.round(r.height * k); }
  const x = cv.getContext("2d");
  x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, r.width, r.height); x.lineJoin = "round";
  return { x, W: r.width, H: r.height, encre: getComputedStyle(document.documentElement).color };
}
function face(x, pts, remplir, trait) {
  x.beginPath(); pts.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]))); x.closePath();
  if (remplir) { x.fillStyle = remplir; x.fill(); }
  if (trait) { x.strokeStyle = trait; x.lineWidth = 0.7; x.stroke(); }
}
// un meuble : ses boîtes, chacune avec le dessus et les deux flancs tournés vers nous
function dessinerMeuble(x, P, m, monte, decale = 0) {
  if (monte <= 0) return;
  const c = Math.cos(m.r), sn = Math.sin(m.r);
  const M = (a, b) => [m.x + a * c - b * sn, m.y + a * sn + b * c];
  const boites = formes(m).map((f) => {
    const coins = [M(f[0], f[1]), M(f[3], f[1]), M(f[3], f[4]), M(f[0], f[4])];
    const mid = centre(coins);
    return { f, coins, mid, ordre: (f[2] + f[5]) * 2 + mid[0] + mid[1] };
  }).sort((u, v) => u.ordre - v.ordre);
  x.globalAlpha = clamp(monte * 1.6);
  for (const { f, coins, mid } of boites) {
    const bas = f[2] + m.z + decale + (1 - monte) * 1.6, haut = f[5] + m.z + decale + (1 - monte) * 1.6;
    coins.forEach((a, i) => {
      const b = coins[(i + 1) % 4];
      // normale sortante : on ne dessine que les flancs qui regardent vers +x ou +y
      const nx = (a[0] + b[0]) / 2 - mid[0], ny = (a[1] + b[1]) / 2 - mid[1];
      if (nx + ny <= 0) return;
      face(x, [P(a[0], a[1], bas), P(b[0], b[1], bas), P(b[0], b[1], haut), P(a[0], a[1], haut)], ton(f[6], Math.abs(nx) > Math.abs(ny) ? 0.78 : 0.9), "rgba(15,15,15,.45)");
    });
    face(x, coins.map((q) => P(q[0], q[1], haut)), ton(f[6], 1.06), "rgba(15,15,15,.45)");
  }
  x.globalAlpha = 1;
}
const profondeur = (a, b) => a.x + a.y - (b.x + b.y);

// une projection qui fait tenir la boîte [x0,y0,x1,y1] (et `haut` mètres) dans la zone donnée
function projection([x0, y0, x1, y1], cx, cy, large, hauteur, haut = 1.2) {
  const lx = x1 - x0, ly = y1 - y0;
  const e = Math.min(large / ((lx + ly) * 0.866), hauteur / ((lx + ly) * 0.5 + haut));
  return { e, P: (a, b, z = 0) => [cx + (a - x0 - lx / 2 - (b - y0 - ly / 2)) * 0.866 * e, cy + (a - x0 - lx / 2 + b - y0 - ly / 2) * 0.5 * e - z * e] };
}

// plan entier ou pièce seule, en couleur, avec ses murs du fond ; `ecart` soulève les calques
function maquette(cv, L, { pieces = L.pieces, meubles = L.meubles, pose = 1, ecart = 0 } = {}) {
  const { x, W, H, encre } = toile(cv);
  if (!pieces.length) return;
  const b = boite(pieces.flatMap((r) => r.pts));
  const { e, P } = projection(b, W / 2, H * 0.54, W * 0.94, H * 0.8, 1.4 + (ecart * 2) / 40);
  const lever = (ecart / e) * 0.9;
  [...pieces].sort((a, c) => c.aire - a.aire).forEach((r) => face(x, r.pts.map((q) => P(q[0], q[1], 0)), sol(r), "rgba(15,15,15,.5)"));
  // murs : ceux du fond sont hauts, ceux de devant restent bas pour voir à l'intérieur
  const [, , bx1, by1] = b;
  const ids = new Set(pieces.map((r) => r.id));
  const cotes = (pieces === L.pieces ? L.murs : pieces.filter((r) => !dehors(r)).flatMap((r) => r.pts.map((a, i) => [a, r.pts[(i + 1) % r.pts.length]])))
    .map(([a, c]) => ({ a, c, x: (a[0] + c[0]) / 2, y: (a[1] + c[1]) / 2 })).sort(profondeur);
  const mur = ({ a, c }, h) => face(x, [P(a[0], a[1], lever), P(c[0], c[1], lever), P(c[0], c[1], lever + h), P(a[0], a[1], lever + h)], "rgba(250,247,240,.92)", "rgba(15,15,15,.7)");
  const devant = (m) => (Math.abs(m.a[1] - m.c[1]) < 0.01 ? m.y > (pieces === L.pieces ? by1 - 0.1 : b[3] - 0.1) : m.x > (pieces === L.pieces ? bx1 - 0.1 : b[2] - 0.1));
  cotes.filter((m) => !devant(m)).forEach((m) => mur(m, 1.2 * clamp(pose * 2)));
  if (ids.size) meubles.map((m, i) => [m, i]).sort((u, v) => profondeur(u[0], v[0])).forEach(([m, i]) => dessinerMeuble(x, P, m, clamp((pose * 1.5 - (i / meubles.length) * 0.5)), lever * 2));
  cotes.filter(devant).forEach((m) => mur(m, 0.25 * clamp(pose * 2)));
  x.fillStyle = encre;
}

// la scène principale : cinq calques qui se séparent, puis se reposent
function eclate(cv, L, p) {
  const { x, W, H, encre } = toile(cv);
  const petit = W < 700;
  const { P: P0 } = projection(L.boite, W * (petit ? 0.5 : 0.47), H * 0.58, W * (petit ? 0.82 : 0.42), H * 0.36, 0.5);
  const ecart = entre(p, 0.06, 0.4) * (1 - entre(p, 0.84, 1)) * H * 0.14;
  const P = (a, b, z = 0, c = 0) => { const q = P0(a, b, z); return [q[0], q[1] - (c - 2) * ecart]; };
  const actif = p < 0.3 || p > 0.84 ? -1 : Math.min(4, Math.floor((p - 0.3) / 0.108));
  const voile = (i) => (actif < 0 || actif === i ? 1 : 0.22);
  const [x0, y0, x1, y1] = L.boite;
  const t = (i) => entre(p, i * 0.02, 0.1 + i * 0.03);
  // 0 · la trame
  x.globalAlpha = 0.3 * voile(0); x.strokeStyle = encre; x.lineWidth = actif === 0 ? 1.4 : 0.8;
  x.beginPath();
  for (let a = Math.floor(x0); a <= Math.ceil(x1); a++) { x.moveTo(...P(a, y0)); x.lineTo(...P(a, y1)); }
  for (let b = Math.floor(y0); b <= Math.ceil(y1); b++) { x.moveTo(...P(x0, b)); x.lineTo(...P(x1, b)); }
  x.stroke();
  // 1 · les sols
  x.globalAlpha = voile(1) * t(1);
  [...L.pieces].sort((a, b) => b.aire - a.aire).forEach((r) => face(x, r.pts.map((q) => P(q[0], q[1], 0, 1)), sol(r), "rgba(15,15,15,.55)"));
  // 2 · les murs
  x.globalAlpha = voile(2) * 0.9;
  L.murs.map(([a, b]) => ({ a, b, x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 })).sort(profondeur)
    .forEach(({ a, b }) => face(x, [P(a[0], a[1], 0, 2), P(b[0], b[1], 0, 2), P(b[0], b[1], 2.2 * t(2), 2), P(a[0], a[1], 2.2 * t(2), 2)], "rgba(250,247,240,.55)", "rgba(15,15,15,.75)"));
  // 3 · les ouvertures
  x.globalAlpha = voile(3) * t(3);
  L.trous.forEach(({ a, b, vitre }) => { const bas = vitre ? 0.5 : 0, haut = 2.1; face(x, [P(a[0], a[1], bas, 3), P(b[0], b[1], bas, 3), P(b[0], b[1], haut, 3), P(a[0], a[1], haut, 3)], vitre ? "rgba(143,190,206,.8)" : "#C9975C", "rgba(15,15,15,.7)"); });
  // 4 · les meubles
  x.globalAlpha = 1;
  if (voile(4) === 1) [...L.meubles].sort(profondeur).forEach((m) => dessinerMeuble(x, (a, b, z) => P(a, b, z, 4), m, t(4)));
  else { x.globalAlpha = 0.25; L.meubles.forEach((m) => face(x, [P(m.x - m.w / 2, m.y - m.d / 2, 0, 4), P(m.x + m.w / 2, m.y - m.d / 2, 0, 4), P(m.x + m.w / 2, m.y + m.d / 2, 0, 4), P(m.x - m.w / 2, m.y + m.d / 2, 0, 4)], m.teinte)); }
  // lignes de rappel
  x.strokeStyle = encre; x.globalAlpha = 0.35; x.setLineDash([2, 4]); x.lineWidth = 1; x.beginPath();
  for (const [a, b] of [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]) { x.moveTo(...P(a, b, 0, 0)); x.lineTo(...P(a, b, 0, 4)); }
  x.stroke(); x.setLineDash([]);
  [...$(".noms").children].forEach((n, i) => {
    const q = P(x1, y0, 0, i), y = Math.max(96 + (4 - i) * 70, Math.min(H - 130 - i * 70, q[1]));
    n.style.top = `${y}px`; n.style.opacity = ecart > 30 ? (actif < 0 || actif === i ? 1 : 0.35) : 0; n.classList.toggle("actif", actif === i);
    if (ecart > 30 && !petit) { x.globalAlpha = actif === i ? 0.8 : 0.25; x.beginPath(); x.moveTo(...q); x.lineTo(W * 0.72, y); x.stroke(); }
  });
  x.globalAlpha = 1;
}

/* ---------- la page ---------- */
const chiffre = (v, unite, nom, note) => `<div class="chiffre vu-quand"><p class="valeur" data-val="${v}">0</p><p class="petit">${unite ? `${unite} · ` : ""}${nom}</p><p class="note">${note}</p></div>`;
const titre = (n, t, texte) => `<header class="travees entete vu-quand"><p class="petit" style="grid-column:1/3">${n}</p><h2 class="grand" style="grid-column:3/6">${t}</h2><p class="note" style="grid-column:6/9">${texte}</p></header>`;
const compte = (liste, cle) => liste.reduce((m, x) => m.set(cle(x), (m.get(cle(x)) || 0) + 1), new Map());

export function calques(D) {
  const L = lire(D.plan, D.dims);
  const [x0, y0, x1, y1] = L.boite;
  const fenetres = L.trous.filter((o) => o.vitre), portes = L.trous.length - fenetres.length;
  const vitrage = fenetres.reduce((t, o) => t + o.l, 0);
  const cats = [...compte(L.meubles, (m) => m.cat)].sort((a, b) => b[1] - a[1]);
  const couleurDe = (nom) => (CATEGORIES.find((c) => c[0] === nom) || AUTRES)[2];
  const emprise = L.meubles.filter((m) => !/rug|mat\b/.test(m.type)).reduce((t, m) => t + m.w * m.d, 0);
  const surface = L.interieur + L.exterieur;
  const fiche = (n, nom, valeur, lignes) => `<div class="nom"><p class="petit">${n} · ${nom}</p><p class="grand">${valeur}</p><ul>${lignes.map((l) => `<li>${l}</li>`).join("")}</ul></div>`;
  const pieces = L.pieces.map((r) => ({ r, meubles: L.meubles.filter((m) => m.piece === r.id), b: boite(r.pts) })).filter((p) => p.meubles.length || p.r.aire < 100);
  const perimetre = (r) => r.pts.reduce((t, p, i) => { const q = r.pts[(i + 1) % r.pts.length]; return t + Math.hypot(q[0] - p[0], q[1] - p[1]); }, 0);

  const html = `<section class="scene c" style="height:620vh"><div class="colle"><canvas role="img" aria-label="Le plan de ${echapper(D.nom)} séparé en cinq calques"></canvas>
    <div class="tete"><h1 class="grand">Une maison se comprend calque par calque.</h1>
      <dl><dt>Plan</dt><dd>${echapper(D.nom)}</dd><dt>Emprise</dt><dd>${nb(x1 - x0, 2)} × ${nb(y1 - y0, 2)} m</dd><dt>Surface</dt><dd>${nb(surface, 0)} m²</dd><dt>Contenu</dt><dd>${s(L.salles.length, "pièce")}, ${s(L.total, "objet")}</dd></dl>
      <a class="action petit" href="${D.lien}">Continuer <span>→</span></a></div>
    <div class="noms">
      ${fiche("01", "La trame", `${nb(x1 - x0, 1)} × ${nb(y1 - y0, 1)} m`, ["Une maille d'un mètre", `${Math.ceil(x1 - x0) * Math.ceil(y1 - y0)} carreaux`])}
      ${fiche("02", "Les sols", `${nb(surface, 0)} m²`, [`${nb(L.interieur, 0)} m² à l'intérieur`, `${nb(L.exterieur, 0)} m² dehors`])}
      ${fiche("03", "Les murs", `${nb(L.longMurs, 1)} m`, ["Hauteur 2,60 m", `${nb(L.longMurs * 2.6, 0)} m² à peindre par face`])}
      ${fiche("04", "Les ouvertures", `${L.trous.length}`, [`${s(fenetres.length, "fenêtre")}, ${nb(vitrage, 1)} m de vitrage`, s(portes, "porte")])}
      ${fiche("05", "Les meubles", `${L.total}`, [`${nb(emprise, 1)} m² occupés au sol`, cats.slice(0, 2).map(([n, v]) => `${v} ${n.toLowerCase()}`).join(", ")])}
    </div></div></section>

  <section class="bloc">${titre("Fiche technique", "Ce que dit ton plan", "Tout est mesuré sur le dessin : rien à saisir, les chiffres suivent chaque trait.")}
    <div class="chiffres">
      ${chiffre(Math.round(L.interieur), "m²", "intérieur", "Surface habitable, murs compris.")}
      ${chiffre(Math.round(L.exterieur), "m²", "extérieur", "Terrasse et jardin.")}
      ${chiffre(L.salles.length, "", "pièces", `La plus grande : ${echapper([...L.salles].sort((a, b) => b.aire - a.aire)[0].name)}.`)}
      ${chiffre(L.total, "", "objets posés", `Un tous les ${nb(surface / Math.max(1, L.total), 1)} m².`)}
      ${chiffre(Math.round(L.longMurs), "m", "de murs", "Côtés partagés comptés une fois.")}
      ${chiffre(fenetres.length, "", "fenêtres", `${nb((vitrage * 1.6 * 100) / Math.max(1, L.interieur), 0)} % de la surface en vitrage.`)}
      ${chiffre(portes, "", "portes", "Passages et portes.")}
      ${chiffre(Math.round((emprise * 100) / Math.max(1, surface)), "%", "du sol occupé", "Sans les tapis : le reste est du vide, et c'est bien.")}
    </div></section>

  <section class="bloc">${titre("Pièce par pièce", "Chaque pièce, sortie du plan", "Ses meubles, ses couleurs, ses mesures. Passe la souris sur un dessin pour le soulever.")}
    ${pieces.map((p, i) => {
      const [a, b, c, d] = p.b;
      const c2 = [...compte(p.meubles, (m) => m.cat)].sort((u, v) => v[1] - u[1]);
      return `<article class="piece travees vu-quand${i % 2 ? " inverse" : ""}">
        <div class="texte"><p class="petit">P-${String(i + 1).padStart(2, "0")}</p><h3 class="grand">${echapper(p.r.name || "Pièce")}</h3>
          <dl><dt>Surface</dt><dd>${nb(p.r.aire, 1)} m²</dd><dt>Dimensions</dt><dd>${nb(c - a, 2)} × ${nb(d - b, 2)} m</dd><dt>Périmètre</dt><dd>${nb(perimetre(p.r), 1)} m</dd><dt>Ouvertures</dt><dd>${dehors(p.r) ? "plein air" : (p.r.openings || []).length}</dd><dt>Objets</dt><dd>${p.meubles.length}</dd></dl>
          <ul class="legende-c">${c2.map(([n, v]) => `<li><i data-c="${couleurDe(n)}"></i>${n}<b>${v}</b></li>`).join("") || "<li>Encore vide.</li>"}</ul></div>
        <canvas data-piece="${p.r.id}" role="img" aria-label="${echapper(p.r.name || "Pièce")} et ses meubles"></canvas></article>`;
    }).join("")}</section>

  <section class="bloc">${titre("Inventaire", "De quoi ta maison est faite", "La part de chaque famille d'objets, avec sa couleur sur les dessins.")}
    <div class="barre vu-quand">${cats.map(([n, v]) => `<i data-c="${couleurDe(n)}" data-f="${v}" title="${n} : ${v}"></i>`).join("")}</div>
    <ul class="inventaire">${cats.map(([n, v]) => `<li class="travees"><p style="grid-column:3/6"><i data-c="${couleurDe(n)}"></i>${n}</p><p style="grid-column:6/7">${s(v, "objet")}</p><p style="grid-column:7/9">${nb((v * 100) / L.meubles.length, 0)} %</p></li>`).join("")}</ul></section>

  <section class="bloc">${titre("Tes plans", `${s(D.plans.length || 1, "plan")} sur la table`, "Avec leurs meubles et leurs couleurs. Au survol, les calques s'écartent.")}
    <div class="planches">${(D.plans.length ? D.plans : [{ id: "", nom: D.nom }]).map((p, i) => `<a class="planche vu-quand" href="${p.id ? `/index.html?plan=${encodeURIComponent(p.id)}` : "/index.html"}" data-plan="${i}">
      <canvas role="img" aria-label="${echapper(p.nom || p.titre || "Plan")}"></canvas><p class="grand">${echapper(p.nom || p.titre || "Mon plan")}</p>
      <p class="petit">${[p.pieces != null && s(p.pieces, "pièce"), p.objets != null && s(p.objets, "objet"), p.maj && new Date(p.maj).toLocaleDateString("fr-CH", { day: "numeric", month: "long" }), p.public != null && (p.public ? "public" : "privé"), p.likes ? s(p.likes, "cœur") : ""].filter(Boolean).join(" · ")}</p></a>`).join("")}</div></section>`;

  function monter(scene) {
    // couleurs posées ici : la CSP interdit les attributs style dans le HTML généré
    document.querySelectorAll("[data-c]").forEach((i) => { i.style.background = i.dataset.c; if (i.dataset.f) i.style.flexGrow = i.dataset.f; });
    const grand = $("canvas", scene);
    const dessins = [];
    const ajouter = (cv, lecture, options, survol) => {
      const d = { cv, lecture, options, pose: 0, ecart: 0, visible: false, dessus: false, cle: "" };
      new IntersectionObserver(([e]) => { d.visible = e.isIntersecting; }, { threshold: 0.15 }).observe(cv);
      survol.addEventListener("pointerenter", () => (d.dessus = true));
      survol.addEventListener("pointerleave", () => (d.dessus = false));
      dessins.push(d);
    };
    for (const p of pieces) {
      const cv = $(`canvas[data-piece="${p.r.id}"]`);
      ajouter(cv, L, { pieces: [p.r], meubles: p.meubles }, cv);
    }
    document.querySelectorAll(".planche").forEach(async (a, i) => {
      const plan = D.plans[i] ? await D.contenu(D.plans[i].id) : D.plan;
      if (plan?.floors?.[0]?.rooms?.length) ajouter($("canvas", a), lire(plan, D.dims), {}, a);
    });
    const voir = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && e.target.classList.add("vu")), { threshold: 0.2 });
    document.querySelectorAll(".bloc .vu-quand").forEach((el) => voir.observe(el));

    let lisse = 0, avant = "";
    (function image() {
      const r = scene.getBoundingClientRect(), p = clamp(-r.top / Math.max(1, r.height - innerHeight));
      lisse = calme || Math.abs(p - lisse) < 0.0005 ? p : lisse + (p - lisse) * 0.12;
      const max = document.documentElement.scrollHeight - innerHeight;
      $(".avance").style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
      const q = Math.max(lisse, 0.16);
      const cle = `${q}|${innerWidth}x${innerHeight}|${document.documentElement.className}|${getComputedStyle(document.documentElement).color}`;
      if (cle !== avant && r.bottom > 0) { avant = cle; eclate(grand, L, q); }
      for (const d of dessins) {
        if (!d.visible) continue;
        d.pose = calme ? 1 : Math.min(1, d.pose + 0.014);
        const but = d.dessus ? 34 : 0;
        d.ecart = calme ? but : d.ecart + (but - d.ecart) * 0.14;
        const k = `${d.pose}|${d.ecart.toFixed(1)}|${d.cv.clientWidth}`;
        if (k !== d.cle) { d.cle = k; maquette(d.cv, d.lecture, { ...d.options, pose: d.pose, ecart: d.ecart }); }
      }
      document.querySelectorAll(".chiffre.vu .valeur:not([data-fait])").forEach((el) => {
        el.dataset.fait = "1";
        const fin = +el.dataset.val, t0 = performance.now();
        (function monter(t) { const k = calme ? 1 : clamp((t - t0) / 1200); el.textContent = Math.round(fin * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(monter); })(t0);
      });
      requestAnimationFrame(image);
    })();
  }
  return { html, monter };
}
