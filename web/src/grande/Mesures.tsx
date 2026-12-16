// Chapitre 03 : les mesures, en ruban horizontal qui glisse au défilement.
import { useRef } from "react";
import { useAnimationFrame } from "motion/react";
import { doucement, part } from "./outils";

const MESURES: [number, string, string][] = [
  [90, "Un passage", "La largeur pour marcher sans se tourner. En dessous de 70 cm, on se cogne."],
  [90, "Un plan de travail", "La hauteur courante d'une cuisine. Idéalement, dix centimètres sous ton coude."],
  [75, "Une table", "On y mange, on y dessine. La chaise qui va avec s'assoit autour de 45 cm."],
  [45, "Une assise", "Canapé, chaise, bord de lit : le corps aime toujours à peu près la même hauteur."],
  [40, "Canapé, table basse", "La distance pour poser sa tasse sans se lever, et passer les jambes."],
  [70, "Table, suspension", "De la table au bas de la lampe : elle éclaire les assiettes, pas les yeux."],
  [60, "Autour du lit", "De chaque côté, de quoi se lever et faire le lit sans acrobatie."],
  [105, "Un interrupteur", "La hauteur où la main tombe quand on entre, sans regarder."],
];

const CASE = "flex w-[max(320px,30vw)] flex-col gap-3.5 pb-[90px] pl-2 pr-5 pt-[90px]";

export function Mesures() {
  const scene = useRef<HTMLElement>(null), ruban = useRef<HTMLDivElement>(null);
  const lisse = useRef<number | null>(null);

  useAnimationFrame(() => {
    const h = part(scene.current!), r = ruban.current!;
    if (h.vu) r.style.transform = `translateX(${-doucement(lisse, h.p) * Math.max(0, r.scrollWidth - innerWidth)}px)`;
  });

  return (
    <section ref={scene} data-nuit="" className="relative h-[460vh]">
      <div className="sticky top-0 h-screen overflow-hidden">
        <div ref={ruban} className="flex h-screen w-max">
          <div className={`${CASE} justify-center`}>
            <p className="petit">Chapitre 03</p>
            <h2 className="grand">Les mesures qui changent tout.</h2>
            <p className="note">En centimètres. Des repères d'usage, pas des lois : ton corps a le dernier mot.</p>
          </div>
          {MESURES.map(([v, t, texte]) => (
            <div key={t} className={`${CASE} justify-end border-l border-fil`}>
              <p className="mb-auto text-[length:clamp(90px,14vw,220px)] font-light leading-[.9] tracking-[-.05em]">{v}</p>
              <svg viewBox="0 0 300 40" aria-hidden className="w-full fill-none stroke-current"><path d={`M2 20H${v * 2.6}M2 8V32M${v * 2.6} 8V32M-4 26l12-12M${v * 2.6 - 6} 26l12-12`} /></svg>
              <h3 className="grand">{t}</h3>
              <p className="note">{texte}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
