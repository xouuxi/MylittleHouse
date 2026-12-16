// La grande page de l'accueil : tunnel, plan qui se construit, calques et chapitres.
import { useEffect } from "react";
import { MotionConfig, useAnimationFrame } from "motion/react";
import { Calques } from "./Calques";
import { useGrande } from "./donnees";
import { Defile, Journee, Lexique, Manifeste, Regles } from "./Lectures";
import { Mesures } from "./Mesures";
import { Tunnel } from "./Tunnel";

/** La page s'inverse quand un chapitre sombre passe au milieu de l'écran ; la barre du haut mesure l'avancée. */
function useAmbiance() {
  useAnimationFrame(() => {
    const milieu = innerHeight / 2, ici = (s: Element) => { const r = s.getBoundingClientRect(); return r.top < milieu && r.bottom > milieu; };
    const racine = document.documentElement, tunnel = document.querySelector("[data-tunnel]");
    racine.classList.toggle("sans-fondu", !!tunnel && ici(tunnel));
    racine.classList.toggle("nuit", [...document.querySelectorAll("[data-nuit]")].some(ici));
    const max = document.documentElement.scrollHeight - innerHeight, avance = document.querySelector<HTMLElement>(".avance");
    if (avance) avance.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  });
  useEffect(() => () => document.documentElement.classList.remove("nuit", "sans-fondu"), []);
}

export function Grande() {
  const { data: d, isPending } = useGrande();
  useAmbiance();
  useEffect(() => {
    if (!isPending && location.hash) document.querySelector(location.hash)?.scrollIntoView({ behavior: "instant" });
  }, [isPending]);
  return (
    <MotionConfig reducedMotion="user">
      <div aria-hidden className={`charge fixed inset-0 z-50 bg-fond transition-[clip-path] duration-900 ease-[cubic-bezier(.76,0,.24,1)] *:absolute ${isPending ? "[clip-path:inset(0_0_0_0)]" : "pointer-events-none [clip-path:inset(0_0_100%_0)]"}`}>
        <p className="inset-x-0 top-5 text-center">Chargement</p>
        <p className="left-[2%] right-[2%] top-1/2 flex justify-between border-t border-fil text-[length:clamp(14px,2vw,26px)] *:-translate-y-1/2 *:bg-fond *:pr-2"><span>Une maison se comprend</span><span>calque</span><span>par</span><span>calque</span></p>
        <p className="inset-x-0 bottom-6 text-center">Ton atelier d'architecture intérieure, à ton échelle.</p>
      </div>
      {d && (
        <div>
          <Tunnel d={d} />
          <Manifeste />
          <Calques d={d} />
          <Mesures />
          <Defile />
          <Journee />
          <Regles />
          <Lexique />
        </div>
      )}
    </MotionConfig>
  );
}
