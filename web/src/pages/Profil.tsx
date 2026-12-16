// Accueil (et profil public avec ?u=). Un seul langage du haut en bas : trame de huit travées,
// chapitres numérotés, lignes fines, grands titres. Les styles sont dans public/accueil/accueil.css.
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Attente, Chapitre, Fin, Monte, Plans, Trame, useSuit } from "@/components/Travees";
import { MODELES } from "@/lib/modeles";
import { niveau } from "@/lib/niveau";
import { useCreer, useGalerie, useMoi, useProfil, type EtatJoueur } from "@/lib/requetes";
import { useSession } from "@/lib/session";
import { dateCourte, pluriel } from "@/lib/utils";

const autre = new URLSearchParams(location.search).get("u");
const INSCRIPTION = "/connexion.html?mode=inscription";

const QUESTIONS = [
  ["Faut-il savoir dessiner ?", "Non. Tu tires un rectangle, la pièce apparaît avec sa surface. Les portes et les fenêtres se posent d'un clic sur un mur."],
  ["Combien d'objets puis-je poser ?", "Le catalogue en compte plus de mille : assises, lits, cuisine, salle de bain, plantes, luminaires et un rayon Noël."],
  ["Qui voit mes plans ?", "Toi seul tant qu'un plan est privé. Publié, il entre dans la galerie : les autres peuvent le visiter et lui donner un cœur."],
  ["Puis-je garder une copie ?", "Oui : depuis le menu Plan, télécharge le fichier du plan ou une image PNG de la vue."],
  ["À quoi sert l'XP ?", "Chaque mission du carnet de chantier en rapporte, chaque cœur reçu aussi. Elle fait passer de Stagiaire d'agence à Bâtisseur·se de légende."],
];

/** La grande page (tunnel, plan qui se construit, calques, chapitres) : voir public/accueil/. */
function Grande() {
  const racine = useRef<HTMLDivElement>(null);
  const [pret, setPret] = useState(false);
  useEffect(() => {
    const arret = new AbortController();
    const module = "/accueil/accueil.js";
    import(/* @vite-ignore */ module).then((m) => m.monter(racine.current, arret.signal)).catch(() => {})
      .finally(() => {
      if (arret.signal.aborted) return;
      setPret(true);
      if (location.hash) document.querySelector(location.hash)?.scrollIntoView({ behavior: "instant" });
    });
    return () => { arret.abort(); document.documentElement.classList.remove("nuit"); };
  }, []);
  return (
    <>
      <div className={pret ? "charge finie" : "charge"} aria-hidden>
        <p className="charge-n">Chargement</p>
        <p className="charge-phrase"><span>Une maison se comprend</span><span>calque</span><span>par</span><span>calque</span></p>
        <p className="charge-bas">Ton atelier d'architecture intérieure, à ton échelle.</p>
      </div>
      <div ref={racine} />
    </>
  );
}

/** Les modèles : cinq emprises à la même échelle, comme sur une planche de comparaison. */
function Modeles({ creer }: { creer?: ReturnType<typeof useCreer> }) {
  const ref = useSuit<HTMLUListElement>();
  return (
    <ul ref={ref} className="emprises suit">
      {MODELES.map((m, i) => (
        <li key={m.id} style={{ "--l": m.l, "--p": m.p, "--i": i } as React.CSSProperties}>
          <button type="button" disabled={creer?.isPending || creer?.isSuccess} onClick={() => (creer ? creer.mutate(m.id) : (location.href = INSCRIPTION))}>
            <span className="sol"><i /><small>{m.l} × {m.p} m</small></span>
            <b>{m.nom}</b>
            <span className="note">{m.texte}</span>
            <span className="lien">{creer?.isPending && creer.variables === m.id ? "Création…" : "Créer →"}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

const GAINS = [
  ["Une mission du carnet", "Chaque défi réussi dans le jeu rapporte de l'XP et ouvre une leçon d'architecture."],
  ["Un cœur reçu", "Publie un plan dans la galerie : chaque cœur vaut 10 XP."],
];

/** L'atelier : un grand chiffre, ce qu'il manque pour le suivant, et comment l'obtenir. */
function Atelier({ xp, joueur }: { xp: number; joueur: string }) {
  const nv = niveau(xp);
  const ref = useSuit<HTMLDivElement>();
  return (
    <>
      <div ref={ref} className="travees niveau suit">
        <p className="niveau-geant"><Monte texte={String(nv.n)} lettres /></p>
        <div className="niveau-texte">
          <p className="petit">Ton grade</p>
          <p className="grand">{nv.titre}</p>
          <div className="barre-xp"><svg viewBox="0 0 100 3" preserveAspectRatio="none" aria-hidden><rect width={nv.pct} height="3" /></svg></div>
          <p className="bornes"><span>{nv.xp} XP</span><span>{nv.prochain ? `encore ${nv.prochain - nv.xp} XP pour le niveau ${nv.n + 1}` : "niveau maximum"}</span></p>
        </div>
      </div>
      <div className="lignes-atelier">
        {GAINS.map(([t, x]) => (
          <div key={t} className="travees"><p className="petit">Gagner de l'XP</p><h3>{t}</h3><p className="note">{x}</p></div>
        ))}
        <div className="travees"><p className="petit">Ton carnet d'idées</p><Carnet joueur={joueur} /></div>
      </div>
    </>
  );
}

/** Les questions : on en touche une, la réponse s'écrit en grand. */
function Questions({ n: chapitre = "10" }: { n?: string }) {
  const [i, setI] = useState(0);
  const [q, r] = QUESTIONS[i];
  return (
    <section className="questions" data-nuit aria-label="Questions de chantier">
      <p className="petit">{chapitre} · Questions de chantier</p>
      <div className="demandes">{QUESTIONS.map(([x], n) => <button key={x} type="button" aria-pressed={n === i} onClick={() => setI(n)}>{x}</button>)}</div>
      <p key={q} className="reponse" aria-live="polite">{r.split(" ").map((mot, n) => <span key={n} style={{ animationDelay: n * 28 + "ms" }}>{mot} </span>)}</p>
    </section>
  );
}

/** Idées gardées sur cet appareil, une liste par joueur. */
function Carnet({ joueur }: { joueur: string }) {
  const cle = "carnet." + joueur;
  const [notes, setNotes] = useState<{ id: string; texte: string }[]>(() => {
    try { const l = JSON.parse(localStorage.getItem(cle) || "[]"); return Array.isArray(l) ? l : []; } catch { return []; }
  });
  const [saisie, setSaisie] = useState("");
  useEffect(() => { try { localStorage.setItem(cle, JSON.stringify(notes)); } catch { /* stockage indisponible */ } }, [cle, notes]);
  const ajouter = (e: FormEvent) => {
    e.preventDefault();
    const texte = saisie.trim().slice(0, 80);
    if (!texte) return;
    setNotes((l) => [{ id: Date.now().toString(36), texte }, ...l].slice(0, 12));
    setSaisie("");
  };
  return (
    <div className="carnet">
      <form onSubmit={ajouter}><input value={saisie} onChange={(e) => setSaisie(e.target.value)} maxLength={80} aria-label="Nouvelle idée déco" placeholder="Une idée, puis Entrée" /></form>
      <ul>{notes.map((n) => (
        <li key={n.id}>{n.texte}<button type="button" className="lien" onClick={() => setNotes((l) => l.filter((x) => x.id !== n.id))}>Effacer</button></li>
      ))}</ul>
    </div>
  );
}

/** L'accueil sans compte : la grande page, les modèles et les questions. */
function Visiteur() {
  return (
    <main>
      <Grande />

      <Chapitre id="modeles" n="07" titre="Partir d'un modèle" note="Cinq surfaces de départ, dessinées à la même échelle. Crée ton compte pour en choisir une.">
        <Modeles />
      </Chapitre>

      <Questions n="08" />

      <Fin>
        <p className="petit" style={{ gridColumn: "2/4" }}>Page blanche</p>
        <div style={{ gridColumn: "5/9" }}>
          <p className="grand">Ta maison,<br />ton trait.</p>
          <a className="action" href={INSCRIPTION}>Commencer <span>→</span></a>
        </div>
      </Fin>
    </main>
  );
}

function MonProfil() {
  const { data: d, error } = useMoi();
  const creer = useCreer();
  const [onglet, setOnglet] = useState<"plans" | "favoris">("plans");
  if (error) return <Attente message={error.message} />;
  if (!d) return <Attente />;

  const xp = d.profil?.xp || 0;
  const etat: EtatJoueur = { moi: d.id, aime: new Set(d.aime), favoris: new Set(d.favorisIds) };
  const mesPlans = onglet === "plans";
  const dernier = [...d.plans].sort((a, b) => (b.maj || 0) - (a.maj || 0))[0];

  return (
    <main>
      <Grande />

      <Chapitre id="plans" n="07" titre="Tes plans" note="Privés tant que tu ne les publies pas. Survole un plan : il prend ses couleurs.">
        <div className="travees outils">
          <div role="group" aria-label="Liste affichée">
            <button type="button" className="lien" aria-pressed={mesPlans} onClick={() => setOnglet("plans")}>Mes plans ({d.plans.length})</button>
            <button type="button" className="lien" aria-pressed={!mesPlans} onClick={() => setOnglet("favoris")}>Favoris ({d.favoris.length})</button>
          </div>
          <button type="button" className="action" disabled={creer.isPending || creer.isSuccess} onClick={() => creer.mutate(undefined)}>
            {creer.isPending ? "Création…" : "Nouveau plan"} <span>→</span>
          </button>
        </div>
        <Plans key={onglet} plans={mesPlans ? d.plans : d.favoris} etat={etat} proprio={mesPlans}
          vide={mesPlans ? "Pas encore de plan. Ton premier appart commence par un trait." : "Pas encore de favoris. Dans la galerie, touche l'étoile sous un plan pour le garder ici."} />
      </Chapitre>

      <Chapitre id="modeles" n="08" titre="Partir d'un modèle" note="Cinq surfaces de départ, dessinées à la même échelle. Choisis la tienne.">
        <Modeles creer={creer} />
      </Chapitre>

      <Chapitre id="atelier" n="09" titre="Ton atelier" note={`${pluriel(d.plans.length, "plan")}, ${d.plans.filter((x) => x.public).length} en galerie, ${pluriel(d.likesRecus, "cœur")} reçu${d.likesRecus > 1 ? "s" : ""}.`}>
        <Atelier xp={xp} joueur={d.id} />
      </Chapitre>

      <Questions />

      <Fin>
        <p className="petit" style={{ gridColumn: "2/4" }}>{dernier ? <>Dernier plan<br />{dernier.titre}</> : "Page blanche"}</p>
        <div style={{ gridColumn: "5/9" }}>
          <p className="grand">Ta maison,<br />ton trait.</p>
          <a className="action" href={dernier ? "/index.html?plan=" + dernier.id : "/index.html"}>Continuer <span>→</span></a>
        </div>
      </Fin>
    </main>
  );
}

function ProfilAutre({ pseudo }: { pseudo: string }) {
  const profil = useProfil(pseudo);
  const galerie = useGalerie();
  const error = profil.error || galerie.error;
  if (error) return <Attente message={error.message} />;
  if (!profil.data || !galerie.data) return <Attente />;
  const d = profil.data, g = galerie.data;
  document.title = d.pseudo + " · My little house";
  const etat: EtatJoueur = { moi: g.moi, aime: new Set(g.aime), favoris: new Set(g.favoris) };
  // Les cœurs à jour viennent du cache de la galerie quand le plan y est.
  const parId = new Map(g.plans.map((p) => [p.id, p]));
  return (
    <main>
      <Chapitre id="plans" titre={d.pseudo} note={`${niveau(d.xp || 0).titre} · ${pluriel(d.likesRecus, "cœur")} reçus${d.inscrit ? ` · depuis le ${dateCourte(d.inscrit)}` : ""}`}>
        <Plans plans={d.plans.map((p) => parId.get(p.id) || p)} etat={etat} vide={d.pseudo + " n'a pas encore de plan public."} />
      </Chapitre>
      <Fin><p style={{ gridColumn: "5/9" }}><a className="action" href="/galerie.html">Retour à la galerie <span>→</span></a></p></Fin>
    </main>
  );
}

export function Profil() {
  const session = useSession((s) => s.session);
  const oublier = useSession((s) => s.oublier);
  const moi = !autre || autre.toLowerCase() === (session?.pseudo || "").toLowerCase();
  const sortir = () => { oublier(); location.href = "/profil.html"; };
  const visiteur = !session && !autre;
  return (
    <Trame sortir={session ? sortir : undefined} liens={visiteur ? [
      [4, "#modeles", "Modèles"], [6, "/galerie.html", "Galerie"], [7, "/index.html", "Jouer"], [8, "/connexion.html", "Se connecter"],
    ] : [
      [2, "#plans", autre ? "Ses plans" : "Mes plans"],
      ...(moi ? [[4, "#modeles", "Modèles"], [5, "#atelier", "Atelier"]] as [number, string, string][] : []),
      [6, "/galerie.html", "Galerie"], [7, "/index.html", "Jouer"],
    ]}>
      {visiteur ? <Visiteur /> : moi ? <MonProfil /> : <ProfilAutre pseudo={autre!} />}
    </Trame>
  );
}
