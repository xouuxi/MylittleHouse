// Les chapitres à lire : 01 pourquoi dessiner, la bande qui défile, 04 une journée, 05 les règles, 06 le lexique.
import { useRef, type ReactNode } from "react";
import { useAnimationFrame } from "motion/react";
import { Chapitre, useSuit } from "@/components/Travees";
import { calme, clamp } from "./outils";

const MANIFESTE = "Une maison n'est pas une liste de meubles. C'est une suite de gestes : entrer, poser ses clés, chercher la lumière, s'asseoir quelque part sans y penser. Dessiner un plan, c'est décider de ces gestes avant de les vivre. Ici tu traces à l'échelle, tu te trompes sans rien casser, et tu recommences jusqu'à ce que la pièce ait l'air d'avoir toujours été comme ça.".split(" ");

const JOUR = [
  ["07:00", "La lumière entre à l'est", "C'est là qu'on met la chambre quand on veut se réveiller sans sonnerie, ou la table du petit déjeuner quand on aime prendre son temps."],
  ["10:00", "La table devient un bureau", "Perpendiculaire à la fenêtre : la lumière vient de côté, l'écran ne brille pas, et on lève les yeux vers dehors."],
  ["13:00", "La cuisine tourne", "Évier, plaques, frigo : trois points à portée de quelques pas. C'est le triangle d'activité, et il évite de traverser la pièce une casserole à la main."],
  ["17:00", "Le soleil descend à l'ouest", "Le salon prend la couleur du soir. Un fauteuil de trois quarts vers la fenêtre suffit à en faire un rendez-vous."],
  ["21:00", "On baisse les lampes", "Trois sources basses valent mieux qu'un plafonnier : une pour lire, une pour parler, une pour ne rien faire."],
  ["23:00", "La maison se tait", "Le meilleur plan est celui qu'on traverse dans le noir sans se cogner à rien."],
];

const REGLES = [
  ["1,618", "Le nombre d'or", "Un rectangle dont le long côté vaut 1,618 fois le court paraît posé, calme. Une bonne proportion pour un tapis ou une pièce à vivre."],
  ["183", "Le Modulor", "Le Corbusier a bâti ses mesures sur un corps de 1,83 m, bras levé à 2,26 m. La maison se mesure d'abord à quelqu'un."],
  ["60·30·10", "Les couleurs", "Soixante pour cent d'une teinte calme, trente d'une matière, dix d'un accent. Le rouge en petit carré, pas en mur."],
  ["⅔", "Le canapé et le mur", "Un meuble qui occupe environ les deux tiers de son mur paraît à sa place. Trop court il flotte, trop long il étouffe."],
];

const LEXIQUE = [
  ["Allège", "Le morceau de mur sous une fenêtre."], ["Calepinage", "Le dessin de la pose : carreaux, lames, joints."],
  ["Cloison", "Un mur qui sépare sans rien porter."], ["Cote", "Une mesure écrite sur le plan, avec ses deux repères."],
  ["Coupe", "La maison tranchée à la verticale, pour voir les hauteurs."], ["Élévation", "Une façade ou un mur dessiné de face, sans perspective."],
  ["Enfilade", "Des pièces qui s'ouvrent l'une sur l'autre, sur un même axe."], ["Imposte", "La partie vitrée au-dessus d'une porte."],
  ["Linteau", "La pièce qui franchit une ouverture et soutient le mur au-dessus."], ["Trémie", "Le trou laissé dans un plancher pour un escalier."],
  ["Trumeau", "Le pan de mur entre deux fenêtres."], ["Refend", "Un mur porteur à l'intérieur de la maison."],
];

/** Une ligne qui monte en douceur à chaque fois qu'elle arrive à l'écran. */
function Suit({ balise: Balise = "div", className, children }: { balise?: "div" | "article"; className: string; children: ReactNode }) {
  const ref = useSuit<HTMLDivElement>(0.15);
  return <Balise ref={ref} className={`suit ${className}`}>{children}</Balise>;
}

export function Manifeste() {
  const texte = useRef<HTMLParagraphElement>(null);
  // le manifeste s'encre mot après mot
  useAnimationFrame(() => {
    // commence dès que le paragraphe entre par le bas, fini quand sa dernière ligne atteint 60 % de l'écran
    const zone = texte.current!.getBoundingClientRect(), lu = clamp((innerHeight - zone.top) / (zone.height + innerHeight * 0.4)) * MANIFESTE.length;
    [...texte.current!.children].forEach((m, i) => ((m as HTMLElement).style.opacity = calme || i < lu ? "1" : "0.13"));
  });
  return (
    <section className="travees min-h-[110vh] content-start pt-[24vh]">
      <p className="petit col-[1/3] mobile:col-[1/9] mobile:mb-6">Chapitre 01<br />Pourquoi dessiner</p>
      <p ref={texte} className="grand col-[3/8] text-[length:clamp(26px,3.6vw,56px)] leading-[1.16] mobile:col-[1/9]">
        {MANIFESTE.map((m, i) => <span key={i}>{m} </span>)}
      </p>
    </section>
  );
}

export function Defile() {
  const bande = useRef<HTMLDivElement>(null);
  useAnimationFrame(() => {
    const d = bande.current!, glisse = (innerHeight - d.getBoundingClientRect().top) * 0.6;
    [...d.children].forEach((ligne, i) => ((ligne as HTMLElement).style.transform = `translateX(${i ? glisse - innerWidth : -glisse}px)`));
  });
  return (
    <div ref={bande} aria-hidden className="overflow-hidden whitespace-nowrap py-[24vh] text-[9.5vw] leading-[1.08] tracking-[-.03em]">
      <Bande mots={["Tracer", "Mesurer", "Ouvrir", "Meubler", "Habiter"]} />
      <Bande mots={["Trame", "Cote", "Coupe", "Axe", "Seuil", "Lumière"]} className="font-light" />
    </div>
  );
}

/** Une ligne de mots numérotés comme les chapitres, répétée pour ne jamais laisser de vide. */
const Bande = ({ mots, className = "" }: { mots: string[]; className?: string }) => (
  <p className={`flex w-max ${className}`}>
    {[...mots, ...mots].map((m, i) => (
      <span key={i} className="flex items-start pr-[6vw]">
        <sup className="static mr-2.5 pt-[.9vw] text-[13px] font-semibold leading-[1.45] tracking-normal">{String((i % mots.length) + 1).padStart(2, "0")}</sup>
        {m}
      </span>
    ))}
  </p>
);

export const Journee = () => (
  <Chapitre n="04" titre="Une journée dans un plan" note="Un bon dessin se vérifie à toutes les heures. Voici la nôtre, inventée mais pas tant que ça.">
    {JOUR.map(([h, t, texte]) => (
      <Suit balise="article" key={h} className="travees items-start border-t border-fil pb-[70px] pt-[26px]">
        <p className="col-[1/4] text-[length:clamp(44px,7vw,112px)] font-light leading-[.95] tracking-[-.04em] mobile:col-[1/9]">{h}</p>
        <h3 className="grand col-[4/6] mobile:col-[1/9]">{t}</h3>
        <p className="note col-[6/9] text-[14px] leading-[1.6] mobile:col-[1/9]">{texte}</p>
      </Suit>
    ))}
  </Chapitre>
);

export const Regles = () => (
  <Chapitre nuit n="05" titre="Quatre règles, à plier" note="On les apprend pour savoir quand les oublier.">
    <div className="grid grid-cols-2 pb-[18vh] mobile:grid-cols-1">
      {REGLES.map(([v, t, texte]) => (
        <Suit balise="article" key={v} className="border-l border-t border-fil px-2 pb-[60px] pt-[18px]">
          <p className="text-[length:clamp(56px,9vw,150px)] font-light leading-[1.1] tracking-[-.05em]">{v}</p>
          <h3 className="grand">{t}</h3>
          <p className="note text-[14px] leading-[1.6]">{texte}</p>
        </Suit>
      ))}
    </div>
  </Chapitre>
);

export const Lexique = () => (
  <Chapitre n="06" titre="Parler comme un plan" note="Douze mots que les architectes emploient sans prévenir.">
    <dl className="text-[14px]">
      {LEXIQUE.map(([t, def]) => (
        <Suit key={t} className="travees border-t border-fil">
          <dt className="grand col-[3/5] py-5 text-[length:clamp(22px,2.6vw,38px)] mobile:col-[1/9] mobile:pb-0">{t}</dt>
          <dd className="col-[5/8] py-5 mobile:col-[1/9]">{def}</dd>
        </Suit>
      ))}
    </dl>
  </Chapitre>
);
