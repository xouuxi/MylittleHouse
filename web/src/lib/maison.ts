// Dessine un vrai plan du jeu (pièces, ouvertures, meubles) au trait, sur un canvas. Aucune photo.
// Progression 0 → 1 : plan à plat coté, puis volumes, meubles, matières.
import DIMENSIONS from "./catalogue.json";

type Point = [number, number];
type Boite = { x0: number; y0: number; x1: number; y1: number };
export type Ouverture = { edge: number; t: number; w?: number; type: string };
export type Piece = { pts: Point[]; type?: string; name?: string; shell?: boolean; wall?: string; edges?: ({ wall?: string } | null)[]; openings?: Ouverture[] };
type Objet = { type: string; x: number; y?: number; z: number; r?: number; c?: string };
export type PlanEnregistre = { name?: string; active?: string; floors?: { id: string; rooms: Piece[] }[]; scenarios?: { id: string; items?: Record<string, Objet[]> }[] };
type Mur = { a: Point; b: Point; fond: boolean; vitre: boolean };
type Meuble = { type: string; x: number; y: number; r: number; w: number; d: number; h: number; z: number; couleur?: string };
export type PlanDessin = { pieces: Piece[]; murs: Mur[]; meubles: Meuble[]; boite: Boite };

const CATALOGUE = DIMENSIONS as unknown as Record<string, number[] | undefined>;

const H = 2.6; // hauteur des grands murs (m)
const BAS = 0.7; // murs coupés, pour voir à l'intérieur
const EP = 0.14; // épaisseur d'un mur
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const doux = (t: number) => t * t * (3 - 2 * t);
const entre = (p: number, a: number, b: number) => doux(clamp((p - a) / (b - a)));
const dehors = (r: Piece) => r.type === "terrace" || r.type === "jardin";

const SOLS: Record<string, string> = { jardin: "#B9C4A2", terrace: "#CFC3B2", cuisine: "#E0C9A8", bain: "#CBD6D8", chambre: "#E6D5C0" };
const COULEURS: [RegExp, string][] = [
  [/^(sej|sofa|lounge|seat)|sofa|armchair/, "#B9775A"],
  [/bed|lit-/, "#E4D3C3"],
  [/plant|tree|bush|hedge|flower/, "#8E9B7C"],
  [/rug|carpet/, "#D9C6B4"],
  [/kitchen|cuis|fridge|oven|sink/, "#8E9B7C"],
  [/bath|toilet|shower|wc/, "#D9D6CE"],
  [/table|desk|chair|stool|bench|store|shelf|cab/, "#C9A57E"],
];

/** Met un plan enregistré sous la forme attendue par le dessin. */
export function preparer(plan: PlanEnregistre | null | undefined): PlanDessin | null {
  const etage = plan?.floors?.[0];
  if (!plan || !etage?.rooms?.length) return null;
  const scenario = plan.scenarios?.find((s) => s.id === plan.active) || plan.scenarios?.[0];
  const pieces = etage.rooms.filter((r) => r.pts?.length > 2);
  const tous = pieces.flatMap((r) => r.pts);
  const xs = tous.map((p) => p[0]), ys = tous.map((p) => p[1]);
  const boite = { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) };
  const bati = pieces.filter((r) => !dehors(r)).flatMap((r) => r.pts);
  const fondX = Math.min(...bati.map((p) => p[0])), fondY = Math.min(...bati.map((p) => p[1]));

  // murs : chaque côté de pièce (sauf « sans mur »), sans doublon, avec ses ouvertures, en tronçons
  const murs: Mur[] = [], faits = new Set<string>();
  for (const piece of pieces) {
    if (dehors(piece)) continue;
    piece.pts.forEach((a, i) => {
      const b = piece.pts[(i + 1) % piece.pts.length];
      if ((piece.edges?.[i]?.wall || piece.wall) === "none") return;
      const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const cle = [a, b].map((p) => p.join(",")).sort().join("|");
      if (long < 0.05 || faits.has(cle)) return;
      faits.add(cle);
      const ouvertures = (piece.openings || []).filter((o) => o.edge === i).map((o) => {
        const large = o.w || (o.type === "window" ? 1.6 : o.type === "bigwindow" ? 2.2 : 1);
        return { de: o.t - large / 2, a: o.t + large / 2, vitre: /window|glass|slid/.test(o.type) };
      });
      const fond = (Math.abs(a[1] - b[1]) < 0.01 && Math.abs(a[1] - fondY) < 0.01) || (Math.abs(a[0] - b[0]) < 0.01 && Math.abs(a[0] - fondX) < 0.01);
      // coupures aux bords des ouvertures, puis tronçons d'au plus 0,5 m
      const coupes = [...new Set([0, long, ...ouvertures.flatMap((o) => [o.de, o.a])].filter((v) => v >= 0 && v <= long))].sort((u, v) => u - v);
      for (let k = 0; k < coupes.length - 1; k++) {
        const n = Math.ceil((coupes[k + 1] - coupes[k]) / 0.5);
        for (let j = 0; j < n; j++) {
          const s = coupes[k] + ((coupes[k + 1] - coupes[k]) * j) / n, e = coupes[k] + ((coupes[k + 1] - coupes[k]) * (j + 1)) / n;
          const o = ouvertures.find((q) => (s + e) / 2 > q.de && (s + e) / 2 < q.a);
          if (o && !o.vitre) continue;
          const P = (t: number): Point => [a[0] + ((b[0] - a[0]) * t) / long, a[1] + ((b[1] - a[1]) * t) / long];
          murs.push({ a: P(s), b: P(e), fond, vitre: !!o });
        }
      }
    });
  }

  // meubles : position et taille au sol ; ce qui est posé sur un meuble monte dessus
  const meubles = ((scenario?.items?.[etage.id]) || []).map((it): Meuble => {
    const dim = CATALOGUE[it.type] || [0.5, 0.5, 0.6];
    return { type: it.type, x: it.x, y: it.z, r: ((it.r || 0) * Math.PI) / 180, w: dim[0], d: dim[1], h: dim[2], z: it.y || 0, couleur: it.c };
  }).filter((m) => !/ceiling|pendant|chandelier|garland|wall-art/.test(m.type));
  const supports = meubles.filter((m) => /table|desk|counter|cabinet|sideboard|island|dresser/.test(m.type));
  for (const m of meubles) {
    if (m.z || Math.max(m.w, m.d) > 0.6) continue;
    const s = supports.find((t) => t !== m && Math.abs(m.x - t.x) < t.w / 2 && Math.abs(m.y - t.y) < t.d / 2);
    if (s) m.z = s.h;
  }
  return { pieces, murs, meubles, boite };
}

const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const PAPIER = rgb("#F0F0F0");
function teinte(hex: string, t: number, ombre = 1) {
  const b = rgb(/^#[0-9a-f]{6}$/i.test(hex) ? hex : "#C9A57E");
  return `rgb(${PAPIER.map((v, i) => Math.round((v + (b[i] - v) * t) * ombre)).join(",")})`;
}
const aire = (pts: Point[]) => Math.abs(pts.reduce((s, p, i) => { const q = pts[(i + 1) % pts.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;

/** Taille à l'écran de la maison vue à plat : le rectangle du tunnel prend exactement ces dimensions. */
export function emprise(W: number, Hc: number, { boite: B }: PlanDessin) {
  const L = B.x1 - B.x0, P = B.y1 - B.y0, E = Math.min(W / (L * 1.28), Hc / (P * 1.28));
  return { l: L * E, h: P * E };
}

/** Dessine `plan` (déjà préparé) dans le contexte. `vignette` : petit dessin, sans cotes ni grille. */
export function dessiner(x: CanvasRenderingContext2D, W: number, Hc: number, plan: PlanDessin | null, p: number, souris = 0, vignette = false, cadre = false) {
  x.clearRect(0, 0, W, Hc);
  if (!plan || !W || !Hc) return;
  const { pieces, murs, meubles, boite: B } = plan;
  const L = B.x1 - B.x0, P = B.y1 - B.y0, cx = B.x0 + L / 2, cy = B.y0 + P / 2;
  const trace = entre(p, 0, 0.22), leve = entre(p, 0.26, 0.5), pose = clamp((p - 0.5) / 0.26), couleur = entre(p, 0.76, 0.97);
  const angle = leve * (Math.PI / 4) + souris * 0.08 * leve;
  const c0 = Math.cos(angle), s0 = Math.sin(angle);
  // encombrement du dessin après rotation, pour cadrer
  const large = L * c0 + P * Math.abs(s0), haut = (L * Math.abs(s0) + P * c0) * (1 - 0.45 * leve) + H * 0.85 * leve;
  const marge = vignette ? 1.06 : 1.28;
  const E = Math.min(W / (large * marge), Hc / (haut * marge));
  const ox = W / 2, oy = Hc / 2 + (H * 0.85 * leve * E) / 2;
  const fin = vignette && W < 200 ? 0.5 : 1;

  const pt = (X: number, Y: number, Z = 0): Point => {
    const a = X - cx, b = Y - cy;
    return [ox + (a * c0 - b * s0) * E, oy + (a * s0 + b * c0) * E * (1 - 0.45 * leve) - Z * E * 0.85 * leve];
  };
  const profond = (X: number, Y: number) => (X - cx) * s0 + (Y - cy) * c0;
  function poly(points: Point[], fond: string | null, trait: string | null, alpha = 1) {
    x.beginPath();
    points.forEach((q, i) => (i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])));
    x.closePath();
    x.globalAlpha = alpha;
    if (fond) { x.fillStyle = fond; x.fill(); }
    if (trait) { x.strokeStyle = trait; x.lineWidth = fin; x.stroke(); }
    x.globalAlpha = 1;
  }
  function ligne(a: Point, b: Point, t = 1, coul = "#0F0F0F") {
    if (t <= 0) return;
    x.beginPath(); x.moveTo(a[0], a[1]);
    x.lineTo(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t);
    x.strokeStyle = coul; x.lineWidth = fin; x.stroke();
  }
  // volume à partir de ses 4 coins au sol : on ne voit que les deux faces de devant et le dessus
  function volume(coins: Point[], z: number, h: number, coul: string, alpha = 1, trait: string | null = "#0F0F0F") {
    coins.map((a, i) => {
      const b = coins[(i + 1) % 4];
      return { a, b, i, d: profond((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) };
    }).sort((u, v) => u.d - v.d).slice(2).forEach((f) => {
      poly([pt(f.a[0], f.a[1], z), pt(f.b[0], f.b[1], z), pt(f.b[0], f.b[1], z + h), pt(f.a[0], f.a[1], z + h)],
        teinte(coul, couleur, f.i % 2 ? 0.86 : 0.93), trait || teinte(coul, couleur, f.i % 2 ? 0.86 : 0.93), alpha);
    });
    poly(coins.map((a) => pt(a[0], a[1], z + h)), teinte(coul, couleur), trait || teinte(coul, couleur), alpha);
  }

  if (!vignette) {
    x.fillStyle = "rgba(11,11,11,.16)";
    for (let i = Math.floor(B.x0) - 2; i <= B.x1 + 2; i++) for (let j = Math.floor(B.y0) - 2; j <= B.y1 + 2; j++) { const q = pt(i, j); x.fillRect(q[0], q[1], 1, 1); }
  }

  // sols puis contours tracés à la mine
  const sols = [...pieces].sort((a, b) => aire(b.pts) - aire(a.pts));
  sols.forEach((r) => poly(r.pts.map((q) => pt(q[0], q[1])), teinte(SOLS[r.type || ""] || "#E3CDB0", couleur), null, Math.max(leve, couleur)));
  sols.forEach((r, k) => r.pts.forEach((a, i) => {
    const b = r.pts[(i + 1) % r.pts.length];
    const t = clamp(trace * 3 - (k / sols.length) * 2);
    ligne(pt(a[0], a[1]), pt(b[0], b[1]), t, "rgba(11,11,11,.55)");
  }));

  // le rectangle venu du tunnel : il reste, et le plan se construit dessus
  if (cadre) poly(([[B.x0, B.y0], [B.x1, B.y0], [B.x1, B.y1], [B.x0, B.y1]] as Point[]).map((q) => pt(q[0], q[1])), null, "rgba(15,15,15,.55)");

  // murs et meubles, du plus loin au plus proche
  const objets: { d: number; f: () => unknown }[] = [];
  const tm = entre(p, 0.12, 0.26);
  if (tm > 0) murs.forEach((m) => {
    const dx = m.b[0] - m.a[0], dy = m.b[1] - m.a[1], l = Math.hypot(dx, dy);
    const nx = (-dy / l) * (EP / 2), ny = (dx / l) * (EP / 2);
    const coins: Point[] = [[m.a[0] + nx, m.a[1] + ny], [m.b[0] + nx, m.b[1] + ny], [m.b[0] - nx, m.b[1] - ny], [m.a[0] - nx, m.a[1] - ny]];
    const h = (m.fond ? H : BAS) * leve;
    const f = () => {
      if (leve === 0) return poly(coins.map((c) => pt(c[0], c[1])), m.vitre ? teinte("#BCD0D4", 1) : "#3a3a37", null, tm);
      if (!m.vitre) return volume(coins, 0, h, "#EFE6DB", tm, null);
      volume(coins, 0, h * 0.3, "#EFE6DB", tm, null);
      volume(coins, h * 0.3, h * 0.55, "#BCD0D4", tm * 0.75, null);
      volume(coins, h * 0.85, h * 0.15, "#EFE6DB", tm, null);
    };
    // les grands murs du fond passent avant tout le mobilier
    objets.push({ d: m.fond ? -1e6 + profond(m.a[0], m.a[1]) : profond((m.a[0] + m.b[0]) / 2, (m.a[1] + m.b[1]) / 2), f });
    if (m.fond || !m.vitre) objets.push({ d: (m.fond ? -1e5 : 0) + profond((m.a[0] + m.b[0]) / 2, (m.a[1] + m.b[1]) / 2) + 0.001, f: () => {
      ligne(pt(m.a[0], m.a[1], h), pt(m.b[0], m.b[1], h));
    } });
  });

  meubles.forEach((m, i) => {
    const t = doux(clamp(pose * 1.8 - (i / meubles.length) * 0.8));
    if (t <= 0) return;
    const c = Math.cos(m.r), s = Math.sin(m.r);
    // repère du meuble (comme dans le jeu) : l'avant est vers +z quand r = 0
    const ici = (lx: number, lz: number): Point => [m.x + lx * c + lz * s, m.y - lx * s + lz * c];
    const rect = (lx: number, lz: number, w: number, d: number) => [ici(lx - w / 2, lz - d / 2), ici(lx + w / 2, lz - d / 2), ici(lx + w / 2, lz + d / 2), ici(lx - w / 2, lz + d / 2)];
    const coul = m.couleur || COULEURS.find(([re]) => re.test(m.type))?.[1] || "#D8CCBF";
    const chute = (1 - t) * 1.6, z = m.z + chute;
    const { w, d, h, type } = m;
    const tapis = /rug|carpet|mat-/.test(type) || h < 0.05;
    const f = () => {
      const V = (lx: number, lz: number, vw: number, vd: number, vz: number, vh: number, vc = coul) => volume(rect(lx, lz, vw, vd), z + vz, vh, vc, t);
      if (tapis) return poly((/round/.test(type) ? Array.from({ length: 24 }, (_, k) => ici((Math.cos((k / 24) * 6.283) * w) / 2, (Math.sin((k / 24) * 6.283) * d) / 2)) : rect(0, 0, w, d)).map((q) => pt(q[0], q[1], z)), teinte(coul, couleur), "rgba(11,11,11,.5)", t);
      if (/plant|tree|bush/.test(type)) {
        V(0, 0, w * 0.45, d * 0.45, 0, h * 0.25, "#B9775A");
        V(0, 0, w * 0.8, d * 0.8, h * 0.35, h * 0.35);
        return V(0, 0, w * 0.5, d * 0.5, h * 0.7, h * 0.3);
      }
      if (/sofa|armchair|lounge-mod/.test(type) && !/ottoman|table/.test(type)) {
        V(0, -d / 2 + d * 0.13, w, d * 0.26, 0, h);
        return V(0, d * 0.13, w, d * 0.74, 0, h * 0.5);
      }
      if (/bed/.test(type) && !/side|table|sofa/.test(type)) {
        V(0, -d / 2 + 0.06, w, 0.12, 0, h, "#9C8373");
        V(0, 0.06, w, d - 0.12, 0, Math.min(h, 0.45));
        return V(0, -d / 2 + 0.4, w * 0.8, 0.35, Math.min(h, 0.45), 0.12, "#F0F0F0");
      }
      if (/table|desk/.test(type) && !/lamp|night|bedside/.test(type)) {
        const e = 0.07;
        for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) V(sx * (w / 2 - e), sz * (d / 2 - e), e, e, 0, h - 0.06);
        return V(0, 0, w, d, h - 0.06, 0.06);
      }
      if (/chair|stool/.test(type)) {
        for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) V(sx * (w / 2 - 0.06), sz * (d / 2 - 0.06), 0.05, 0.05, 0, 0.42);
        V(0, 0, w, d, 0.42, 0.07);
        return h > 0.7 ? V(0, -d / 2 + 0.03, w, 0.06, 0.49, h - 0.49) : undefined;
      }
      V(0, 0, w, d, 0, h);
    };
    objets.push({ d: tapis ? -5e4 : profond(m.x, m.y) + m.z * 0.01 + 0.002, f });
  });
  objets.sort((a, b) => a.d - b.d).forEach((o) => o.f());

  // cotes et noms des pièces, sur le plan à plat
  const cote = (1 - leve) * entre(p, 0.08, 0.2);
  if (!vignette && cote > 0) {
    x.globalAlpha = cote;
    x.font = "400 10px " + (getComputedStyle(document.documentElement).getPropertyValue("--mono") || "monospace"); x.textAlign = "center";
    const g = "#6F7068", r = 14;
    const a = pt(B.x0, B.y0), b = pt(B.x1, B.y0), d = pt(B.x0, B.y1);
    ligne([a[0], a[1] - r], [b[0], b[1] - r], 1, g); ligne([a[0] - r, a[1]], [d[0] - r, d[1]], 1, g);
    for (const q of [a, b]) ligne([q[0], q[1] - r - 5], [q[0], q[1] - r + 5], 1, g);
    for (const q of [a, d]) ligne([q[0] - r - 5, q[1]], [q[0] - r + 5, q[1]], 1, g);
    x.fillStyle = g;
    x.fillText(L.toFixed(2) + " M", (a[0] + b[0]) / 2, a[1] - r - 8);
    x.save(); x.translate(a[0] - r - 8, (a[1] + d[1]) / 2); x.rotate(-Math.PI / 2); x.fillText(P.toFixed(2) + " M", 0, 0); x.restore();
    if (W > 500) {
      pieces.filter((q) => !q.shell).forEach((q) => {
        const X = q.pts.reduce((s, v) => s + v[0], 0) / q.pts.length, Y = q.pts.reduce((s, v) => s + v[1], 0) / q.pts.length;
        const o = pt(X, Y), texte = `${(q.name || "").toUpperCase()}  ${Math.round(aire(q.pts))} M²`, l = x.measureText(texte).width;
        x.fillStyle = "#F0F0F0"; x.fillRect(o[0] - l / 2 - 4, o[1] - 11, l + 8, 15);
        x.fillStyle = "#0F0F0F"; x.fillText(texte, o[0], o[1]);
      });
    }
    x.globalAlpha = 1;
  }
  if (!vignette) {
    x.fillStyle = "#0F0F0F";
    for (const q of [[B.x0, B.y0], [B.x1, B.y0], [B.x1, B.y1], [B.x0, B.y1]]) { const o = pt(q[0], q[1]); if (trace > 0) x.fillRect(o[0] - 2.5, o[1] - 2.5, 5, 5); }
  }
}

/** Prépare un canvas à la taille de son affichage (net sur les écrans haute densité). */
export function ajuster(cv: HTMLCanvasElement) {
  const d = Math.min(2, devicePixelRatio || 1), W = cv.clientWidth, Hc = cv.clientHeight;
  cv.width = W * d; cv.height = Hc * d;
  const x = cv.getContext("2d")!;
  x.setTransform(d, 0, 0, d, 0, 0);
  return { x, W, Hc };
}
