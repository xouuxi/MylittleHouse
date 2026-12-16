// Titre « petit train » : les phrases se relaient, chacune dans ses polices. Les lettres roulent sur un rail
// (la ligne, un virage à droite, puis le bas à l'envers) pendant que la phrase suivante arrive par la gauche.
import { useEffect, useRef } from "react";
import { usePolice } from "@/lib/polices";

type Police = "mono" | "sans" | "serif";
export type Phrase = { texte: string; police: Police }[];

const POSE = 3200, TRAJET = 2200; // ms
const borne = (v: number) => Math.min(1, Math.max(0, v));
const doux = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

type Lettre = { c: string; x: number; y: number; police: string };

export function Train({ phrases }: { phrases: Phrase[] }) {
  const toile = useRef<HTMLCanvasElement>(null);
  const cle = JSON.stringify(phrases);
  const version = usePolice((s) => s.version);

  useEffect(() => {
    const cv = toile.current!, x = cv.getContext("2d")!;
    const liste: Phrase[] = JSON.parse(cle);
    const POLICES = (p: Police) => (t: number) => `${version.phrases[p][0]} ${t}px ${version.phrases[p][1]}`;
    const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0, H = 0, poses: Lettre[][] = [], image = 0, visible = true;

    // place chaque lettre : 1re ligne à gauche, dernière à droite, les autres au milieu
    function composer() {
      const d = Math.min(2, devicePixelRatio || 1);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W * d; cv.height = H * d;
      x.setTransform(d, 0, 0, d, 0, 0);
      poses = liste.map((phrase) => {
        const pas = H / (phrase.length + 0.7);
        let taille = Math.min(pas * 0.78, 190);
        const largeur = () => Math.max(...phrase.map((l) => { x.font = POLICES(l.police)(taille); return x.measureText(l.texte).width; }));
        taille *= Math.min(1, (W * 0.86) / largeur());
        return phrase.flatMap((ligne, n) => {
          x.font = POLICES(ligne.police)(taille);
          const l = x.measureText(ligne.texte).width;
          const k = phrase.length < 2 ? 0.5 : n / (phrase.length - 1);
          const gauche = W * 0.05 + (W * 0.9 - l) * k;
          const y = pas * (n + 1) - (pas - taille) * 0.15;
          return [...ligne.texte].map((c, i) => ({ c, y, police: x.font, x: gauche + x.measureText(ligne.texte.slice(0, i)).width }));
        });
      });
    }

    /** Point et inclinaison du rail à la distance s, pour une ligne posée à la hauteur y. */
    function rail(s: number, y: number): [number, number, number] {
      const bas = H - 14, r = Math.max(1, Math.min(70, W * 0.09, (bas - y) / 2)), debut = W - r - 6;
      const virage = (Math.PI / 2) * r, droit = Math.max(0, bas - y - 2 * r);
      if (s <= debut) return [s, y, 0];
      let d = s - debut;
      if (d <= virage) { const a = d / r; return [debut + r * Math.sin(a), y + r - r * Math.cos(a), a]; }
      d -= virage;
      if (d <= droit) return [debut + r, y + r + d, Math.PI / 2];
      d -= droit;
      if (d <= virage) { const a = d / r; return [debut + r * Math.cos(a), bas - r + r * Math.sin(a), Math.PI / 2 + a]; }
      return [debut - (d - virage), bas, Math.PI];
    }

    function lettre(l: Lettre, s: number, en_route: boolean) {
      x.font = l.police;
      // traînées grises derrière la lettre tant qu'elle roule
      for (const [recul, encre] of en_route ? [[16, 0.14], [8, 0.3], [0, 1]] : [[0, 1]]) {
        const [px, py, a] = rail(s - recul, l.y);
        x.save(); x.translate(px, py); x.rotate(a);
        x.fillStyle = `rgba(11,11,11,${encre})`;
        x.fillText(l.c, 0, 0);
        x.restore();
      }
    }

    let depart = 0;
    function peindre(maintenant: number) {
      if (!depart) depart = maintenant;
      const t = maintenant - depart, cycle = POSE + TRAJET;
      const n = liste.length > 1 ? Math.floor(t / cycle) : 0;
      const q = liste.length > 1 && !calme ? borne(((t % cycle) - POSE) / TRAJET) : 0;
      x.clearRect(0, 0, W, H);
      const avant = poses[n % liste.length], apres = poses[(n + 1) % liste.length];
      // la tête du train (à droite) part en premier
      const avance = (l: Lettre) => doux(borne((q - (1 - borne(l.x / W)) * 0.14) / 0.86));
      for (const l of avant) lettre(l, l.x + avance(l) * (2.2 * W + H), q > 0 && avance(l) > 0 && avance(l) < 1);
      if (q > 0) for (const l of apres) lettre(l, l.x - (1 - avance(l)) * (W * 1.1), avance(l) < 1);
      if (!calme && visible) image = requestAnimationFrame(peindre);
    }
    const relancer = () => { cancelAnimationFrame(image); image = requestAnimationFrame(peindre); };

    let vivant = true;
    // les polices doivent être chargées avant de mesurer les lettres
    Promise.all((["mono", "sans", "serif"] as Police[]).map((p) => document.fonts.load(POLICES(p)(40)))).finally(() => {
      if (!vivant) return;
      composer(); relancer();
    });
    const taille = new ResizeObserver(() => { if (poses.length) { composer(); relancer(); } });
    taille.observe(cv);
    const vue = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && poses.length) relancer(); });
    vue.observe(cv);
    return () => { vivant = false; cancelAnimationFrame(image); taille.disconnect(); vue.disconnect(); };
  }, [cle, version]);

  return (
    <h1 className="t-train">
      <span className="sr-only">{phrases[0].map((l) => l.texte).join(" ")}</span>
      <canvas ref={toile} aria-hidden />
    </h1>
  );
}
