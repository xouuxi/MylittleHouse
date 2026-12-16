// Ce que partagent les pages (accueil, galerie, connexion) : la navigation sur la trame, les chapitres,
// les plans dessinés et le pied « CHEZTOI ». Les styles sont dans public/accueil/accueil.css.
import { StrictMode, useEffect, useRef, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { toast, Toaster } from "sonner";
import { ajuster, dessiner, type preparer } from "@/lib/maison";
import { useAimer, useCopier, useDessin, useFavori, useSupprimer, useVisibilite, type EtatJoueur } from "@/lib/requetes";
import type { Plan } from "@/lib/types";
import { dateCourte, pluriel } from "@/lib/utils";

export const numero = (i: number) => String(i + 1).padStart(2, "0");

/** Affiche une page dans #racine, avec les données serveur et les notifications. */
export function afficher(page: ReactNode) {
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

const LOGO = <svg viewBox="0 0 48 26" aria-hidden><path d="M1 26V1h23v25M24 7h11v19M35 16h12v10" /></svg>;

/** La trame et la barre du haut. Chaque lien tient sa colonne ; `sortir` ajoute le bouton de déconnexion. */
export function Trame({ liens = [], sortir, children }: { liens?: [col: number, href: string, nom: string, ici?: boolean][]; sortir?: () => void; children: ReactNode }) {
  return (
    <>
      <div className="grille" aria-hidden />
      <header className="nav">
        <a className="logo" href="/profil.html" aria-label="My little house, accueil">{LOGO}</a>
        {liens.map(([col, href, nom, ici]) => <a key={nom} href={href} data-col={col} aria-current={ici ? "page" : undefined}>{nom}</a>)}
        {sortir && <button type="button" onClick={sortir}>Sortir</button>}
        <i className="avance" />
      </header>
      {children}
    </>
  );
}

/** Monte en douceur quand il arrive à l'écran. */
export function useSuit<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const vue = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add("vu"); vue.disconnect(); } }, { threshold: 0.12 });
    vue.observe(el);
    return () => vue.disconnect();
  }, []);
  return ref;
}

export const Monte = ({ texte, lettres }: { texte: string; lettres?: boolean }) => (
  <>{(lettres ? [...texte] : texte.split(" ")).map((m, i) => (
    <span key={i}><span className="monte" style={{ "--i": i } as React.CSSProperties}><span>{m}</span></span>{lettres ? "" : " "}</span>
  ))}</>
);

/** La même tête que les chapitres 01 à 06. */
export function Chapitre({ id, n, titre, note, children }: { id: string; n?: string; titre: string; note: string; children: ReactNode }) {
  const ref = useSuit<HTMLElement>();
  return (
    <section id={id} className="bloc">
      <header ref={ref} className="travees entete suit">
        <p className="petit" style={{ gridColumn: "1/3" }}>{n && "Chapitre " + n}</p>
        <h2 className="grand" style={{ gridColumn: "3/6" }}><Monte texte={titre} /></h2>
        <p className="note" style={{ gridColumn: "6/9" }}>{note}</p>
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
    const vue = new IntersectionObserver(([e]) => { if (e.isIntersecting) { vue.disconnect(); vu = true; vers(but); } }, { threshold: 0.3 });
    vue.observe(cv);
    const taille = new ResizeObserver(peindre);
    taille.observe(cv);
    const colorer = () => vers(1), effacer = () => vers(TRAIT);
    autour.addEventListener("pointerenter", colorer);
    autour.addEventListener("pointerleave", effacer);
    return () => { cancelAnimationFrame(image); vue.disconnect(); taille.disconnect(); autour.removeEventListener("pointerenter", colorer); autour.removeEventListener("pointerleave", effacer); };
  }, [data]);
  return toile;
}

/** Bouton qui demande confirmation dans une fenêtre. */
export function Supprimer({ plan, surOui, attente }: { plan: Plan; surOui: () => void; attente: boolean }) {
  const fenetre = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" className="lien" disabled={attente} onClick={() => fenetre.current!.showModal()}>Supprimer</button>
      <dialog ref={fenetre} className="confirme">
        <p className="grand">Supprimer ce plan ?</p>
        <p>« {plan.titre} » sera effacé pour toujours, avec ses cœurs.</p>
        <div>
          <button type="button" className="lien" onClick={() => fenetre.current!.close()}>Annuler</button>
          <button type="button" className="lien" onClick={() => { fenetre.current!.close(); surOui(); }}>Supprimer</button>
        </div>
      </dialog>
    </>
  );
}

/** Un plan : le dessin posé sur la trame, son nom à côté. */
function LignePlan({ plan: p, n, etat, proprio }: { plan: Plan; n: number; etat: EtatJoueur; proprio?: boolean }) {
  const moi = p.owner === etat.moi;
  const ouvrir = (moi ? "/index.html?plan=" : "/index.html?voir=") + p.id;
  const aime = etat.aime.has(p.id), fav = etat.favoris.has(p.id);
  const aimer = useAimer(), favori = useFavori(), visibilite = useVisibilite(), supprimer = useSupprimer(), copier = useCopier();
  const { data } = useDessin(p.id, p.maj);
  const toile = useConstruction(data ?? null);
  return (
    <li className="travees un-plan">
      <a className="dessin" href={ouvrir} aria-label={(moi ? "Ouvrir « " : "Visiter « ") + p.titre + " »"}><canvas ref={toile} aria-hidden /></a>
      <div className="fiche">
        <p className="petit">P-{numero(n)}</p>
        <h3><a href={ouvrir}>{p.titre}</a></h3>
        <p className="note">
          {!proprio && `par ${p.pseudo} · `}{pluriel(p.pieces, "pièce")} · {pluriel(p.objets, "objet")} · {dateCourte(p.maj)}
          {proprio && (p.public ? " · public" : " · privé")}
          {p.copieDe && ` · inspiré de ${p.copieDe.pseudo}`}
        </p>
        <div className="actes">
          <a className="action" href={ouvrir}>{moi ? "Ouvrir" : "Visiter"} <span>→</span></a>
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

export const Plans = ({ plans, etat, proprio, vide }: { plans: Plan[]; etat: EtatJoueur; proprio?: boolean; vide: string }) =>
  plans.length
    ? <ul className="les-plans">{plans.map((p, i) => <LignePlan key={p.id} plan={p} n={i} etat={etat} proprio={proprio} />)}</ul>
    : <div className="travees les-plans"><p className="vide-liste">{vide}</p></div>;

export function Fin({ children }: { children: ReactNode }) {
  const ref = useSuit<HTMLElement>();
  return (
    <footer ref={ref} className="fin">
      <div className="travees">{children}</div>
      <div className="mot" aria-hidden><Monte texte="CHEZTOI" lettres /></div>
    </footer>
  );
}

export const Attente = ({ message }: { message?: string }) => (
  <main className="attente">
    {message ? <><p>{message}</p><p><a className="action" href="/profil.html">Retour à mes plans <span>→</span></a></p></> : <p className="petit" aria-busy="true">Chargement…</p>}
  </main>
);

