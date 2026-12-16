// Chapitre 02 : le plan séparé en cinq calques au trait.
import { useRef, useState } from "react";
import { useAnimationFrame } from "motion/react";
import type { Donnees } from "./donnees";
import { clamp, contour, doucement, entre, part, toile, trait, type Point } from "./outils";

const CALQUES = [
  ["La trame", "Avant le premier mur, il y a la grille. Un mètre par carreau : assez grande pour aller vite, assez fine pour qu'un lit ne déborde pas. Tout ce qui suit s'accroche à elle."],
  ["Les sols", "Une pièce, c'est d'abord une surface. Son nom dit ce qu'on y fait, sa forme dit comment on y circule. Dehors aussi : une terrasse se dessine comme un salon."],
  ["Les murs", "Deux mètres soixante de haut. Ils séparent, portent les tableaux, arrêtent le bruit. Retires-en un : la cuisine devient un lieu où l'on reste."],
  ["Les ouvertures", "Une fenêtre ne se pose pas au milieu par réflexe. On la place là où l'on veut regarder, et la porte là où l'on ne veut pas traverser le salon."],
  ["Les meubles", "Ils viennent en dernier et donnent l'échelle. Un plan vide paraît toujours trop grand ; meublé, il dit la vérité."],
];

function dessinerCalques(cv: HTMLCanvasElement, D: Donnees, p: number, actif: number, noms: HTMLElement[]) {
  const [x0, y0, x1, y1] = D.boite, lx = x1 - x0, ly = y1 - y0;
  const { x, W, H } = toile(cv);
  const petit = W < 700;
  const e = Math.min((W * (petit ? 0.8 : 0.42)) / ((lx + ly) * 0.866), (H * 0.34) / ((lx + ly) * 0.5));
  const ecart = entre(p, 0.03, 0.2) * (1 - entre(p, 0.9, 1)) * H * 0.14;
  const P = (a: number, b: number, z = 0, c = 0): Point => [W * (petit ? 0.5 : 0.52) + (a - x0 - lx / 2 - (b - y0 - ly / 2)) * 0.866 * e,
    H * (petit ? 0.46 : 0.56) + (a - x0 - lx / 2 + b - y0 - ly / 2) * 0.5 * e - z * e - (c - 2) * ecart];
  const calque = (i: number) => { x.globalAlpha = i === actif || ecart < 20 ? 1 : 0.2; x.lineWidth = i === actif ? 1.5 : 1; };
  calque(0); x.globalAlpha *= 0.45;
  for (let a = Math.floor(x0); a <= Math.ceil(x1); a++) trait(x, P(a, y0), P(a, y1));
  for (let b = Math.floor(y0); b <= Math.ceil(y1); b++) trait(x, P(x0, b), P(x1, b));
  calque(1); D.pieces.forEach((r) => contour(x, r.pts.map((q) => P(q[0], q[1], 0, 1))));
  calque(2); D.murs.forEach(([a, b]) => contour(x, [P(a[0], a[1], 0, 2), P(b[0], b[1], 0, 2), P(b[0], b[1], 2.4, 2), P(a[0], a[1], 2.4, 2)]));
  calque(3); D.trous.forEach(([a, b]) => contour(x, [P(a[0], a[1], 0.4, 3), P(b[0], b[1], 0.4, 3), P(b[0], b[1], 2.1, 3), P(a[0], a[1], 2.1, 3)]));
  calque(4); D.meubles.forEach((meuble) => { const bas = meuble.map((q) => P(q[0], q[1], 0, 4)), haut = meuble.map((q) => P(q[0], q[1], 0.6, 4)); contour(x, bas); contour(x, haut); bas.forEach((q, i) => trait(x, q, haut[i])); });
  x.lineWidth = 1; x.globalAlpha = 0.35; x.setLineDash([2, 4]);
  for (const [a, b] of [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]) trait(x, P(a, b, 0, 0), P(a, b, 0, 4));
  x.setLineDash([]);
  noms.forEach((n, i) => {
    const q = P(x1, y0, 0, i);
    n.style.top = `${q[1]}px`;
    n.style.opacity = String(ecart > 20 && !petit ? (i === actif ? 1 : 0.35) : 0);
    if (ecart > 20 && !petit) { x.globalAlpha = i === actif ? 0.8 : 0.2; trait(x, q, [W * 0.8, q[1]]); }
  });
  x.globalAlpha = 1;
}

export function Calques({ d }: { d: Donnees }) {
  const scene = useRef<HTMLElement>(null), cv = useRef<HTMLCanvasElement>(null), noms = useRef<HTMLDivElement>(null);
  const lisse = useRef<number | null>(null), avant = useRef("");
  const [actif, setActif] = useState(0);

  useAnimationFrame(() => {
    const c = part(scene.current!), q = doucement(lisse, c.p);
    const cle = `${q}|${getComputedStyle(document.documentElement).color}|${innerWidth}x${innerHeight}`;
    if (!c.vu || cle === avant.current) return;
    avant.current = cle;
    const a = Math.min(4, Math.floor(clamp((q - 0.18) / 0.7) * 5));
    setActif(a);
    dessinerCalques(cv.current!, d, q, a, [...noms.current!.children] as HTMLElement[]);
  });

  return (
    <section ref={scene} className="relative h-[520vh]">
      <div className="sticky top-0 h-screen overflow-hidden">
        <canvas ref={cv} role="img" aria-label={`Le plan de ${d.nom} séparé en calques`} className="absolute inset-0 h-full w-full" />
        <div className="absolute left-2 top-[72px] w-[24%] mobile:bottom-0 mobile:top-auto mobile:h-[250px] mobile:w-[calc(100%-16px)]">
          <p className="petit">Chapitre 02 · calque par calque</p>
          {CALQUES.map(([t, texte], i) => (
            <div key={t} className={`absolute left-0 top-10 w-full transition-[opacity,translate] duration-500 ease-[cubic-bezier(.22,1,.36,1)] ${i === actif ? "opacity-100" : "translate-y-[18px] opacity-0"}`}>
              <h2 className="grand my-6 text-[length:clamp(30px,4vw,60px)] mobile:my-2 mobile:text-[26px]">0{i + 1} <br className="mobile:hidden" />{t}</h2>
              <p className="max-w-[32ch] text-[15px] leading-[1.6] mobile:text-[13px]">{texte}</p>
            </div>
          ))}
        </div>
        <div ref={noms} className="pointer-events-none absolute inset-0">
          {CALQUES.map(([t], i) => <p key={t} className="absolute left-[80%] right-2 border-t border-fil pt-1 text-[11px] font-semibold transition-opacity duration-300">0{i + 1} · {t}</p>)}
        </div>
      </div>
    </section>
  );
}
