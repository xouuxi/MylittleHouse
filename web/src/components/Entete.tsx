// Barre du haut, posée dans le cadre de verre : logo + nom, liens en texte (le lien actif est une pilule de verre),
// à droite les chiffres du joueur, son niveau dans un anneau et son avatar (menu : décor, déconnexion).
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Gamepad2, Heart, House, Images, LogOut, Palette, Sparkles } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Bouton } from "@/components/ui/button";
import { Infobulle } from "@/components/ui/tooltip";
import { ChoixDecor } from "@/components/Decor";
import { niveau } from "@/lib/niveau";
import { STYLES, choisirStyle, styleChoisi } from "@/lib/style";
import { useMoi } from "@/lib/requetes";
import { deconnecter, useSession } from "@/lib/session";
import { cn } from "@/lib/utils";

export type Onglet = "profil" | "galerie" | "";

const LIENS = [
  { id: "profil", href: "/profil.html", texte: "Accueil", icone: House },
  { id: "galerie", href: "/galerie.html", texte: "Galerie", icone: Images },
] as const;

/** La petite fleur du logo, la même que dans le labo Brume. */
const Fleur = () => (
  <svg viewBox="0 0 40 40" className="size-6" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" aria-hidden>
    <path d="M20 18c-3-6-1-11 1-11s3 5-1 11zM22 19c5-4 11-3 11 0s-6 3-11 0zM21 22c4 4 4 10 1 10s-4-6-1-10zM18 22c-4 5-10 6-11 3s4-5 11-3zM18 19c-6-1-9-6-7-8s6 1 7 8z" />
    <circle cx="20" cy="20.5" r="2.4" />
  </svg>
);

const anneauFocus ="outline-none focus-visible:shadow-[0_0_0_3px_rgba(255,255,255,.45)]";

/** Petit anneau de progression avec le numéro du niveau au centre. */
export function AnneauNiveau({ n, pct, taille = 38 }: { n: number; pct: number; taille?: number }) {
  const r = taille / 2 - 2.5, tour = 2 * Math.PI * r;
  return (
    <span className="relative grid shrink-0 place-items-center" style={{ width: taille, height: taille }}>
      <svg width={taille} height={taille} className="absolute inset-0 -rotate-90" aria-hidden>
        <circle cx={taille / 2} cy={taille / 2} r={r} fill="rgba(255,255,255,.1)" stroke="rgba(255,255,255,.28)" strokeWidth="2" />
        <motion.circle cx={taille / 2} cy={taille / 2} r={r} fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round"
          strokeDasharray={tour} initial={{ strokeDashoffset: tour }} animate={{ strokeDashoffset: tour * (1 - pct / 100) }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }} />
      </svg>
      <span className="relative font-titre leading-none italic" style={{ fontSize: taille * 0.45 }}>{n}</span>
    </span>
  );
}

const Puce = ({ children, texte }: { children: ReactNode; texte: string }) => (
  <Infobulle texte={texte}>
    <span tabIndex={0} className={cn("verre inline-flex h-[30px] items-center gap-1.5 rounded-full px-3 text-[12px] font-semibold tracking-[0.04em] [&_svg]:size-3.5", anneauFocus)}>
      {children}
    </span>
  </Infobulle>
);

function ChoixStyle() {
  const [actif, setActif] = useState(styleChoisi());
  return (
    <div role="group" aria-label="Style de la page" className="flex gap-2">
      {STYLES.map((s) => (
        <button key={s.id} type="button" title={s.nom} aria-label={s.nom} aria-pressed={actif === s.id}
          onClick={() => { choisirStyle(s.id); setActif(s.id); }}
          className={cn("size-7 cursor-pointer rounded-full border-2 border-white/60 outline-none", actif === s.id && "ring-2 ring-offset-2 ring-offset-white ring-white/60")}
          style={{ background: s.couleur }} />
      ))}
    </div>
  );
}

function MenuCompte({ pseudo }: { pseudo: string }) {
  const [ouvert, setOuvert] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ouvert) return;
    const clic = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOuvert(false); };
    const touche = (e: KeyboardEvent) => { if (e.key === "Escape") setOuvert(false); };
    document.addEventListener("mousedown", clic);
    document.addEventListener("keydown", touche);
    return () => { document.removeEventListener("mousedown", clic); document.removeEventListener("keydown", touche); };
  }, [ouvert]);

  const item = "flex h-10 w-full cursor-pointer items-center gap-2.5 rounded-full px-3.5 text-left text-[12.5px] font-medium tracking-[0.04em] transition-colors hover:bg-white/14 [&_svg]:size-4 " + anneauFocus;
  return (
    <div ref={ref} className="relative">
      <button type="button" aria-haspopup="menu" aria-expanded={ouvert} aria-label={"Mon compte (" + pseudo + ")"} onClick={() => setOuvert((o) => !o)}
        className={cn("verre grid size-[38px] cursor-pointer place-items-center rounded-full font-titre text-[18px] italic transition-colors hover:bg-white/25", anneauFocus)}>
        {(pseudo || "?")[0].toUpperCase()}
      </button>
      <AnimatePresence>
        {ouvert && (
          <motion.div role="menu" initial={{ opacity: 0, y: -6, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="verre-fonce absolute top-[calc(100%+10px)] right-0 z-[60] w-[300px] rounded-[22px] p-2">
            <div className="px-3.5 pt-2 pb-2.5">
              <span className="etiquette text-white/70">Connecté·e</span>
              <b className="block truncate font-titre text-[20px] font-normal italic">{pseudo}</b>
            </div>
            <a role="menuitem" href="/profil.html" className={item}><House /> Mon accueil</a>
            <a role="menuitem" href="/index.html" className={item}><Gamepad2 /> Jouer</a>
            <div className="my-1.5 border-t border-white/20" />
            {document.documentElement.dataset.theme && <div className="px-3.5 py-1.5">
              <span className="etiquette mb-2 flex items-center gap-1.5 text-white/75"><Palette className="size-3" /> Style</span>
              <ChoixStyle />
            </div>}
            {!document.documentElement.dataset.theme && <><div className="px-3.5 py-1.5">
              <span className="etiquette mb-2 flex items-center gap-1.5 text-white/75"><Palette className="size-3" /> Décor</span>
              <ChoixDecor className="w-fit" />
            </div>
            <div className="my-1.5 border-t border-white/20" /></>}
            <button type="button" role="menuitem" onClick={deconnecter} className={item}><LogOut /> Se déconnecter</button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Entete({ actif, flottant = false }: { actif: Onglet; flottant?: boolean }) {
  const session = useSession((s) => s.session);
  const { data: moi } = useMoi(!!session);
  const nv = niveau(moi?.profil?.xp || 0);

  return (
    <header className={cn("sticky top-3 z-50 flex items-center gap-3 px-6 py-3.5 max-sm:px-3 max-sm:py-2.5",
      flottant ? "cadre rounded-full max-sm:rounded-[22px]" : "top-0 rounded-t-[28px] border-b border-white/30 bg-white/[0.07] backdrop-blur-[28px] max-sm:rounded-t-[22px]")}>
      <a href={session ? "/profil.html" : "/connexion.html"} aria-label="My little house, accueil"
        className={cn("group flex shrink-0 items-center gap-3 rounded-full pr-2", anneauFocus)}>
        <span className="verre grid size-[38px] place-items-center rounded-full transition-colors group-hover:bg-white/25">
          <Fleur />
        </span>
        <span className={cn("font-titre text-[23px] leading-none font-normal", session && "max-lg:hidden")}>My little <em className="font-light">house</em></span>
      </a>

      {session && (
        <nav aria-label="Navigation" className="ml-3 flex items-center gap-1 max-sm:ml-0">
          {LIENS.map(({ id, href, texte, icone: Icone }) => {
            const ici = actif === id;
            return (
              <a key={id} href={href} aria-current={ici ? "page" : undefined} aria-label={texte}
                className={cn(
                  "inline-flex h-[34px] items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 text-[12.5px] font-medium tracking-[0.02em] transition-colors max-sm:px-3",
                  anneauFocus,
                  ici ? "border-white/45 bg-white/20" : "border-transparent text-white/80 hover:bg-white/14 hover:text-white",
                )}>
                <Icone className="size-4 sm:hidden" strokeWidth={1.8} />
                <span className="max-sm:hidden">{texte}</span>
              </a>
            );
          })}
        </nav>
      )}

      <div className="ml-auto flex items-center gap-2">
        {session ? (
          <>
            {moi && (
              <div className="flex items-center gap-2 max-md:hidden">
                <Puce texte="Ton expérience"><Sparkles /> {nv.xp}</Puce>
                <Puce texte="Cœurs reçus"><Heart /> {moi.likesRecus}</Puce>
              </div>
            )}
            <Bouton asChild variant="plein" className="h-[38px] max-sm:w-[38px] max-sm:px-0">
              <a href="/index.html" aria-label="Jouer"><Gamepad2 /><span className="max-sm:hidden">Jouer</span></a>
            </Bouton>
            {moi && (
              <Infobulle texte={`Niveau ${nv.n} · ${nv.titre}`}>
                <span tabIndex={0} aria-label={`Niveau ${nv.n}`} className={cn("rounded-full", anneauFocus)}><AnneauNiveau n={nv.n} pct={nv.pct} /></span>
              </Infobulle>
            )}
            <MenuCompte pseudo={session.pseudo || ""} />
          </>
        ) : (
          <ChoixDecor />
        )}
      </div>
    </header>
  );
}
