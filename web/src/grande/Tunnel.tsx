// Le tunnel de rectangles, puis la feuille claire où le plan se trace, s'élève, se meuble et se colore.
import { useRef, useState } from "react";
import { useAnimationFrame } from "motion/react";
import { Monte } from "@/components/Travees";
import { ajuster, dessiner, emprise } from "@/lib/maison";
import type { Donnees } from "./donnees";
import { calme, clamp, doucement, entre, part } from "./outils";

const PHASES = [
  ["Tracer", 0, "Le plan à plat : murs, cotes et surfaces."], ["Élever", 0.26, "La feuille bascule, les murs montent."],
  ["Meubler", 0.5, "Les meubles se posent un à un."], ["Habiter", 0.76, "La matière arrive : chêne, terre cuite, sauge."],
] as const;

// un mot par rectangle : les gestes d'une journée chez soi ; le dernier reste nu, il devient le plan
const GESTES = ["Entrer", "Poser ses clés", "Ouvrir la fenêtre", "Faire un café", "Chercher la lumière", "Cuisiner", "Se mettre à table", "S'asseoir", "Lire un peu", "Dormir", "Ta maison"];
const PORTES = 12, PAS = 520;

export function Tunnel({ d }: { d: Donnees }) {
  const tunnel = useRef<HTMLElement>(null), monde = useRef<HTMLDivElement>(null), titre = useRef<HTMLDivElement>(null), feuille = useRef<HTMLCanvasElement>(null), papier = useRef<HTMLDivElement>(null);
  const lisse = useRef<number | null>(null), souris = useRef(0), dessine = useRef("");
  const [arrive, setArrive] = useState(false);
  const [p, setP] = useState(0);

  useAnimationFrame(() => {
    const t = part(tunnel.current!), q = doucement(lisse, t.p);
    if (!t.vu) return;
    const cv = feuille.current!, m = monde.current!;
    // la caméra s'arrête pile sur le dernier rectangle, qui a la taille et la place de la maison à plat
    const u = clamp(q / 0.34), cam = entre(u, 0, 1) * ((PORTES - 1) * PAS + 200);
    const taille = d.maison ? emprise(cv.clientWidth, cv.clientHeight, d.maison) : { l: Math.min(innerWidth * 0.7, 900), h: Math.min(innerHeight * 0.66, 560) };
    const tour = (entre(u, 0.35, 0.65) - entre(u, 0.65, 0.95)) * 90;
    m.style.setProperty("--l", `${taille.l}px`);
    m.style.setProperty("--h", `${taille.h}px`);
    m.style.setProperty("--droit", `${-tour}deg`); // les mots restent à l'horizontale
    m.style.top = `${cv.offsetTop + cv.clientHeight / 2}px`;
    m.style.transform = `translateZ(${cam}px) rotateZ(${tour}deg)`;
    [...m.children].forEach((porte, i) => {
      const z = cam - i * PAS - 200;
      (porte as HTMLElement).style.opacity = String(z > 420 ? 0 : clamp(1 + (z + 500) / 1500));
      // un seul mot à la fois : celui du rectangle qu'on est en train de franchir
      (porte.lastElementChild as HTMLElement).style.opacity = String(clamp(2 - Math.abs(z + 100) / 180) * entre(u, 0.04, 0.14));
    });
    titre.current!.style.opacity = String(1 - entre(u, 0.02, 0.14));
    titre.current!.classList.toggle("vu", u < 0.14); // ses mots remontent quand on revient en haut
    // le papier clair s'étend depuis le centre : le rectangle reste, son trait passe seulement du clair au foncé
    const k = entre(q, 0.336, 0.37), feuilleClaire = papier.current!;
    feuilleClaire.style.clipPath = `inset(${(1 - k) * 50}% ${(1 - k) * 50}%)`;
    feuilleClaire.style.visibility = k > 0 ? "visible" : "hidden";
    setArrive((1 - k) * innerHeight / 2 < 40); // le bord clair a atteint le haut de l'écran : la barre passe au jour

    const avance = clamp((q - 0.37) / 0.6), cle = `${avance}|${souris.current}|${innerWidth}x${innerHeight}`;
    if (q > 0.3 && cle !== dessine.current && d.maison) {
      dessine.current = cle;
      const { x, W, Hc } = ajuster(cv);
      dessiner(x, W, Hc, d.maison, avance, souris.current, false, true);
      setP(avance);
    }
  });

  const phase = PHASES.filter((f) => p >= f[1]).length - 1;

  return (
    <section ref={tunnel} data-tunnel data-nuit={arrive ? undefined : ""} className="relative h-[1300vh]" onPointerMove={(e) => (souris.current = calme ? 0 : e.clientX / innerWidth - 0.5)}>
      <div className="sticky top-0 h-screen overflow-hidden perspective-[620px]">
        <div ref={monde} className="absolute left-1/2 top-1/2 transform-3d">
          {Array.from({ length: PORTES }, (_, i) => (
            <div key={i} className="absolute left-[calc(var(--l)/-2)] top-[calc(var(--h)/-2)] h-(--h) w-(--l) transform-3d" style={{ transform: `translateZ(${-i * PAS - 200}px)` }}>
              <i className="absolute inset-0 border border-gris" />
              <b className="absolute inset-0 grid place-content-center whitespace-nowrap text-[length:calc(var(--l)*.08)] font-light tracking-[-.02em] opacity-0 rotate-[var(--droit,0deg)]">{GESTES[i]}</b>
            </div>
          ))}
        </div>

        <div ref={titre} className="vu pointer-events-none absolute inset-0 grid place-content-center text-center">
          <h1 className="text-[length:clamp(30px,4.2vw,64px)] font-normal leading-none tracking-[-.02em]"><Monte texte={`Entre, ${d.pseudo}.`} /></h1>
          <p className="petit">Défile pour traverser ta maison</p>
        </div>

        <div ref={papier} className={`invisible absolute inset-0 bg-fond text-encre [--encre:#0f0f0f] [--fil:rgba(15,15,15,.12)] [--fond:#f0f0f0] [--gris:rgba(15,15,15,.55)] ${arrive ? "" : "pointer-events-none"}`}>
          <canvas ref={feuille} role="img" aria-label={`Le plan « ${d.nom} » qui se dessine, s'élève, se meuble puis prend ses couleurs`} className="absolute left-0 top-[110px] h-[calc(100%-240px)] w-full" />
          <div className="absolute inset-x-2 bottom-14 grid grid-cols-[1fr_auto_1fr] items-end gap-4 mobile:grid-cols-[1fr_auto]">
            <div><p className="grand">{d.nom}</p><p className="petit">{PHASES[phase][2]}</p></div>
            <div className="flex gap-10 mobile:col-span-2 mobile:row-start-2">
              {d.visiteur
                ? <><a className="action" href="/connexion.html?mode=inscription">Commencer <span>→</span></a><a className="action" href="/connexion.html">Se connecter <span>→</span></a></>
                : <><a className="action" href={d.lien}>Continuer <span>→</span></a><a className="action" href="#plans">Mes plans <span>→</span></a></>}
            </div>
            <p className="grand absolute bottom-14 right-2 tabular-nums">{Math.round(p * 100)}%</p>
          </div>
        </div>

        {/* les quatre étapes restent au même endroit, du tunnel au plan */}
        <ol className="absolute inset-x-2 top-[62px] grid list-none grid-cols-4 gap-4 text-[11px] font-semibold mobile:gap-2 mobile:text-[10px]">
          {PHASES.map(([nom, debut], i) => (
            <li key={nom} className={`relative border-b border-fil pb-2 ${p > 0 && i === phase ? "text-encre" : "text-gris"}`}>
              <b>0{i + 1}</b> {nom}
              <i className="absolute -bottom-px left-0 h-px w-full origin-left bg-encre" style={{ transform: `scaleX(${clamp((p - debut) / ((PHASES[i + 1]?.[1] ?? 1) - debut))})` }} />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
