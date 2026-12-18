// Ce que partagent les pages (accueil, galerie, connexion) : la navigation sur la trame, les chapitres,
// les plans dessinés et le pied « ESQUISSE ». Classes Tailwind ; base commune dans web/src/accueil.css.
import { StrictMode, useEffect, useRef, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { toast, Toaster } from "sonner";
import { defilementRegulier } from "@/lib/defilement";
import { ajuster, dessiner, type preparer } from "@/lib/maison";
import { useAimer, useCopier, useDessin, useFavori, useSupprimer, useVisibilite, type EtatJoueur } from "@/lib/requetes";
import type { Plan } from "@/lib/types";
import "@/accueil.css";
import { dateCourte, pluriel } from "@/lib/utils";

export const numero = (i: number) => String(i + 1).padStart(2, "0");

/** Affiche une page dans #racine, avec les données serveur et les notifications. */
export function afficher(page: ReactNode) {
  defilementRegulier();
  const client = new QueryClient({
    defaultOptions: { queries: { staleTime: 30_000, retry: (n, e: any) => n < 2 && !(e?.status >= 400 && e?.status < 500) } },
  });
  createRoot(document.getElementById("racine")!).render(
    <StrictMode>
      <QueryClientProvider client={client}>
        {page}
        <Toaster position="bottom-center" toastOptions={{ unstyled: true, classNames: { toast: "note-toast" } }} />
      </QueryClientProvider>
    </StrictMode>,
  );
}

const LOGO = <svg viewBox="0 0 48 26" aria-hidden className="w-10 fill-none stroke-current stroke-[1.4]"><path d="M1 26V1h23v25M24 7h11v19M35 16h12v10" /></svg>;

// la colonne de chaque lien de la barre ; sur téléphone, seuls « plans » et « éditeur » restent
const LIEN = "relative row-start-1 flex h-full items-center whitespace-nowrap pl-2 underline-offset-4 hover:underline aria-[current=page]:underline after:absolute after:bottom-0 after:left-0 after:h-[9px] after:w-px after:bg-current after:content-['']";
const COLONNES: Record<number, string> = {
  2: "col-[2] mobile:col-[2/4]", 4: "col-[4] mobile:hidden", 5: "col-[5] mobile:hidden", 6: "col-[6] mobile:hidden",
  7: "col-[7] mobile:col-[5/7]", 8: "col-[8] justify-self-end pr-3",
};

/** La trame et la barre du haut. Chaque lien tient sa colonne ; `sortir` ajoute le bouton de déconnexion. */
export function Trame({ liens = [], sortir, children }: { liens?: [col: number, href: string, nom: string, ici?: boolean][]; sortir?: () => void; children: ReactNode }) {
  return (
    <>
      <div aria-hidden className="pointer-events-none fixed inset-0 z-[1] origin-top animate-tirer bg-[repeating-linear-gradient(90deg,var(--fil)_0_1px,transparent_1px_12.5%)]" />
      <header className="fixed inset-x-0 top-0 z-20 grid h-[52px] grid-cols-[repeat(8,1fr)] items-center border-b border-fil bg-fond text-[12px] font-semibold text-encre">
        <a className="relative col-start-1 row-start-1 flex h-full items-center pl-2" href="/profil.html" aria-label="Esquisse, accueil">{LOGO}</a>
        {liens.map(([col, href, nom, ici]) => <a key={nom} href={href} data-col={col} className={`${LIEN} ${COLONNES[col]}`} aria-current={ici ? "page" : undefined}>{nom}</a>)}
        {sortir && <button type="button" className="col-[8] row-start-1 justify-self-end pr-3 mobile:col-[7/9]" onClick={sortir}>Sortir</button>}
        <i className="avance absolute bottom-0 left-0 h-px w-full origin-left bg-current [transform:scaleX(0)]" />
      </header>
      {children}
    </>
  );
}

/** Prévient quand l'élément arrive à l'écran, puis quand il en est entièrement sorti : l'effet rejoue à chaque passage. */
export function suivre(el: Element, seuil: number, entre: () => void, sort: () => void) {
  const vue = new IntersectionObserver(([e]) => {
    if (e.intersectionRatio >= seuil) entre();
    else if (!e.isIntersecting) sort();
  }, { threshold: [0, seuil] });
  vue.observe(el);
  return () => vue.disconnect();
}

/** Pose la classe « vu » tant que l'élément est à l'écran. */
export function useSuit<T extends HTMLElement>(seuil = 0.12) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (el) return suivre(el, seuil, () => el.classList.add("vu"), () => el.classList.remove("vu"));
  }, [seuil]);
  return ref;
}

export const Monte = ({ texte, lettres }: { texte: string; lettres?: boolean }) => (
  <>{(lettres ? [...texte] : texte.split(" ")).map((m, i) => (
    <span key={i}><span className="monte" style={{ "--i": i } as React.CSSProperties}><span>{m}</span></span>{lettres ? "" : " "}</span>
  ))}</>
);

/** La même tête que les chapitres 01 à 06. */
export function Chapitre({ id, n, titre, note, nuit, children }: { id?: string; n?: string; titre: string; note: string; nuit?: boolean; children: ReactNode }) {
  const ref = useSuit<HTMLElement>();
  return (
    <section id={id} className="pt-[20vh]" data-nuit={nuit ? "" : undefined}>
      <header ref={ref} className="travees suit mb-[14vh] items-start gap-y-[18px] mobile:mb-[8vh]">
        <p className="petit col-[1/3] pt-3 mobile:col-[1/9]">{n && "Chapitre " + n}</p>
        <h2 className="grand col-[3/6] text-[length:clamp(34px,4.6vw,72px)] leading-[1.02] tracking-[-.03em] mobile:col-[1/9]"><Monte texte={titre} /></h2>
        <p className="note col-[6/9] pt-2.5 text-[13px] mobile:col-[1/9]">{note}</p>
      </header>
      {children}
    </section>
  );
}

/** Dessine un plan au trait quand il arrive à l'écran ; au survol de sa ligne, il prend ses couleurs. */
export function useConstruction(data: ReturnType<typeof preparer>) {
  const toile = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!data) return;
    const cv = toile.current!, autour = cv.closest("li")!;
    const TRAIT = 0.76; // meublé, pas encore coloré
    let p = 0, but = TRAIT, image = 0, avant = 0, vu = false;
    const peindre = () => { const { x, W, Hc } = ajuster(cv); dessiner(x, W, Hc, data, p, 0, true); };
    const pas = (t: number) => {
      const ecart = (t - (avant || t)) / 3200;
      avant = t;
      p = p < but ? Math.min(but, p + ecart) : Math.max(but, p - ecart);
      peindre();
      image = p === but ? 0 : requestAnimationFrame(pas);
    };
    const vers = (v: number) => { but = v; if (vu && !image) { avant = 0; image = requestAnimationFrame(pas); } };
    const quitter = suivre(cv, 0.3,
      () => { if (!vu) { vu = true; vers(but); } },
      () => { vu = false; cancelAnimationFrame(image); image = 0; p = 0; peindre(); });
    const taille = new ResizeObserver(peindre);
    taille.observe(cv);
    const colorer = () => vers(1), effacer = () => vers(TRAIT);
    autour.addEventListener("pointerenter", colorer);
    autour.addEventListener("pointerleave", effacer);
    return () => { cancelAnimationFrame(image); quitter(); taille.disconnect(); autour.removeEventListener("pointerenter", colorer); autour.removeEventListener("pointerleave", effacer); };
  }, [data]);
  return toile;
}

/** Bouton qui demande confirmation dans une fenêtre. */
export function Supprimer({ plan, surOui, attente }: { plan: Plan; surOui: () => void; attente: boolean }) {
  const fenetre = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" className="lien" disabled={attente} onClick={() => fenetre.current!.showModal()}>Supprimer</button>
      <dialog ref={fenetre} className="m-auto w-[min(92vw,460px)] border border-encre bg-fond p-7 text-encre backdrop:bg-[rgba(15,15,15,.55)]">
        <p className="grand">Supprimer ce plan ?</p>
        <p>« {plan.titre} » sera effacé pour toujours, avec ses cœurs.</p>
        <div className="mt-7 flex justify-end gap-7">
          <button type="button" className="lien" onClick={() => fenetre.current!.close()}>Annuler</button>
          <button type="button" className="lien" onClick={() => { fenetre.current!.close(); surOui(); }}>Supprimer</button>
        </div>
      </dialog>
    </>
  );
}

/** Un plan : le dessin posé sur la trame, son nom à côté. */
function LignePlan({ plan: p, n, etat, proprio, grille }: { plan: Plan; n: number; etat: EtatJoueur; proprio?: boolean; grille?: boolean }) {
  const pair = n % 2 === 1; // le deuxième, le quatrième… : mis en miroir
  // en liste : le dessin et sa fiche côte à côte ; en grille (galerie) : la fiche sous le dessin
  const classes = grille
    ? { li: `flex flex-col border-b border-fil ${pair ? "border-l mobile:border-l-0" : ""}`, dessin: "h-[46vh] min-h-[280px]", fiche: "self-stretch" }
    : {
        li: "min-h-[80vh] items-stretch border-t border-fil mobile:min-h-0",
        dessin: `row-start-1 mobile:col-[1/9] mobile:h-[42vh] ${pair ? "col-[3/9]" : "col-[1/7]"}`,
        fiche: `row-start-1 self-end mobile:col-[1/9] mobile:row-start-2 ${pair ? "col-[1/3]" : "col-[7/9]"}`,
      };
  const moi = p.owner === etat.moi;
  const ouvrir = (moi ? "/index.html?plan=" : "/index.html?voir=") + p.id;
  const aime = etat.aime.has(p.id), fav = etat.favoris.has(p.id);
  const aimer = useAimer(), favori = useFavori(), visibilite = useVisibilite(), supprimer = useSupprimer(), copier = useCopier();
  const { data } = useDessin(p.id, p.maj);
  const toile = useConstruction(data ?? null);
  return (
    <li className={`travees ${classes.li}`}>
      <a className={`relative ${classes.dessin}`} href={ouvrir} aria-label={(moi ? "Ouvrir « " : "Visiter « ") + p.titre + " »"}><canvas ref={toile} aria-hidden className="absolute left-2 top-6 h-[calc(100%-48px)] w-[calc(100%-16px)]" /></a>
      <div className={`px-2 pb-8 pt-6 ${classes.fiche}`}>
        <p className="petit">P-{numero(n)}</p>
        <h3 className="my-3.5 text-[length:clamp(26px,2.8vw,44px)] font-light leading-[1.05] tracking-[-.03em] wrap-anywhere"><a href={ouvrir}>{p.titre}</a></h3>
        <p className="note">
          {!proprio && `par ${p.pseudo} · `}{pluriel(p.pieces, "pièce")} · {pluriel(p.objets, "objet")} · {dateCourte(p.maj)}
          {proprio && (p.public ? " · public" : " · privé")}
          {p.copieDe && ` · inspiré de ${p.copieDe.pseudo}`}
        </p>
        <div className="mt-7 flex flex-wrap items-baseline gap-x-[18px] gap-y-3">
          <a className={`action ${grille ? "" : "basis-full"}`} href={ouvrir}>{moi ? "Ouvrir" : "Visiter"} <span>→</span></a>
          {proprio ? (
            <>
              <button type="button" className="lien" disabled={visibilite.isPending} onClick={() => visibilite.mutate(p)}>{p.public ? "Retirer" : "Publier"}</button>
              <Supprimer plan={p} attente={supprimer.isPending} surOui={() => supprimer.mutate(p)} />
            </>
          ) : (
            <>
              <button type="button" className="lien" aria-label={"J'aime · " + pluriel(p.likes, "cœur")}
                onClick={() => (moi ? toast("Tu ne peux pas aimer ton propre plan.") : aimer.mutate({ plan: p, aime }))}>{aime ? "♥" : "♡"} {p.likes}</button>
              <button type="button" className="lien" onClick={() => favori.mutate({ plan: p, favori: fav })}>{fav ? "★ Gardé" : "☆ Garder"}</button>
              <button type="button" className="lien" disabled={copier.isPending || copier.isSuccess} onClick={() => copier.mutate(p)}>Copier</button>
              <a className="lien" href={"/profil.html?u=" + encodeURIComponent(p.pseudo)}>Profil</a>
            </>
          )}
        </div>
      </div>
    </li>
  );
}

export const Plans = ({ plans, etat, proprio, grille, vide }: { plans: Plan[]; etat: EtatJoueur; proprio?: boolean; grille?: boolean; vide: string }) =>
  plans.length
    ? <ul className={`border-b border-fil ${grille ? "grid grid-cols-[1fr_1fr] border-t mobile:grid-cols-[1fr]" : ""}`}>{plans.map((p, i) => <LignePlan key={p.id} plan={p} n={i} etat={etat} proprio={proprio} grille={grille} />)}</ul>
    : <div className="travees border-b border-fil"><p className="col-[4/8] px-2 py-12 text-gris mobile:col-[1/9]">{vide}</p></div>;

export function Fin({ children }: { children: ReactNode }) {
  const mot = useSuit<HTMLDivElement>(0.4);
  return (
    <footer className="flex min-h-screen flex-col justify-end pb-[70px] pt-[24vh]">
      <div className="travees">{children}</div>
      <div ref={mot} aria-hidden className="mt-[10vh] flex w-full justify-between overflow-hidden text-[17.4vw] font-black leading-[.78] tracking-[-.04em]"><Monte texte="ESQUISSE" lettres /></div>
    </footer>
  );
}

export const Attente = ({ message }: { message?: string }) => (
  <main className="grid min-h-screen place-content-center gap-5 text-center">
    {message ? <><p>{message}</p><p><a className="action" href="/profil.html">Retour à mes plans <span>→</span></a></p></> : <span aria-busy="true" aria-label="Chargement" />}
  </main>
);

