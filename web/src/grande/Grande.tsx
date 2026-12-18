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
  useEffect(() => { if (!location.hash) { history.scrollRestoration = "manual"; scrollTo(0, 0); } }, []);
  useEffect(() => {
    if (!isPending && location.hash) document.querySelector(location.hash)?.scrollIntoView({ behavior: "instant" });
  }, [isPending]);
  return (
    <MotionConfig reducedMotion="user">
      <div aria-hidden className={`charge fixed inset-0 z-50 bg-fond *:absolute ${isPending ? "[clip-path:inset(0_0_0_0)]" : "pointer-events-none [clip-path:inset(0_0_100%_0)]"}`}>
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
