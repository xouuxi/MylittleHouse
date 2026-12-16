// Le plan montré sur la grande page : le dernier de la personne connectée, sinon le plan d'exemple.
import { useQuery } from "@tanstack/react-query";
import CATALOGUE from "@/lib/catalogue.json";
import { preparer, type Piece, type PlanEnregistre } from "@/lib/maison";
import { sessionActuelle } from "@/lib/session";
import type { Point } from "./outils";

async function charger() {
  let pseudo = "toi", nom = "Plan d'exemple", id: string | null = null, visiteur = true;
  let plan: PlanEnregistre | null = null;
  try {
    const s = sessionActuelle()!;
    // appel direct : une session refusée montre l'exemple au lieu de renvoyer à la connexion
    const api = (body: object) => fetch("/api/plans", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${s.id}:${s.token}` }, body: JSON.stringify(body) })
      .then((r) => (r.ok ? r.json() : Promise.reject()));
    const moi = await api({ op: "moi" });
    pseudo = s.pseudo || pseudo;
    visiteur = false;
    const dernier = [...moi.plans].sort((a, b) => (b.maj || 0) - (a.maj || 0))[0];
    if (dernier) {
      plan = JSON.parse((await api({ op: "contenu", planId: dernier.id })).contenu) as PlanEnregistre;
      nom = plan.name || dernier.nom || "Mon plan";
      id = dernier.id;
    }
  } catch { /* pas connecté : plan d'exemple */ }
  plan ??= (await (await fetch("/mon-appart.json")).json()) as PlanEnregistre;

  // de quoi dessiner les calques : sols, murs, ouvertures, meubles
  const dims = CATALOGUE as unknown as Record<string, number[]>;
  const etage = plan.floors![0];
  const pieces: Piece[] = etage.rooms.filter((r) => r.pts?.length > 2);
  const sc = plan.scenarios?.find((x) => x.id === plan.active) || plan.scenarios?.[0];
  const meubles = (sc?.items?.[etage.id] || []).filter((m) => !/ceiling|pendant|chandelier|garland|wall-art/.test(m.type)).map((m) => {
    const [w, d] = dims[m.type] || [0.5, 0.5];
    const a = ((m.r || 0) * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
    return ([[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]] as Point[]).map(([x, y]): Point => [m.x + x * c - y * s, m.z + x * s + y * c]);
  });
  const murs: [Point, Point][] = [], trous: [Point, Point][] = [];
  for (const p of pieces) {
    if (p.type === "terrace" || p.type === "jardin") continue;
    p.pts.forEach((a, i) => { if ((p.edges?.[i]?.wall || p.wall) !== "none") murs.push([a, p.pts[(i + 1) % p.pts.length]]); });
    for (const o of p.openings || []) {
      const a = p.pts[o.edge], b = p.pts[(o.edge + 1) % p.pts.length];
      if (!a) continue;
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]), l = o.w || (o.type === "window" ? 1.6 : o.type === "bigwindow" ? 2.2 : 1);
      const P = (t: number): Point => [a[0] + ((b[0] - a[0]) * t) / L, a[1] + ((b[1] - a[1]) * t) / L];
      trous.push([P(o.t - l / 2), P(o.t + l / 2)]);
    }
  }
  const pts = pieces.flatMap((r) => r.pts);
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const boite = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] as const;
  return { maison: preparer(plan), pseudo, nom, visiteur, lien: id ? `/index.html?plan=${encodeURIComponent(id)}` : "/index.html", pieces, meubles, murs, trous, boite };
}

export type Donnees = Awaited<ReturnType<typeof charger>>;
export const useGrande = () => useQuery({ queryKey: ["grande"], queryFn: charger, staleTime: Infinity, gcTime: 0 });
