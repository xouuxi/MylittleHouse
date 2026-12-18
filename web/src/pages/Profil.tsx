// Accueil (et profil public avec ?u=). Un seul langage du haut en bas : trame de huit travées,
// chapitres numérotés, lignes fines, grands titres. Grande page : web/src/grande/. Tout est en classes Tailwind (base : web/src/accueil.css).
import { useEffect, useState, type FormEvent } from "react";
import { Attente, Chapitre, Fin, Plans, Trame, useSuit } from "@/components/Travees";
import { Grande } from "@/grande/Grande";
import { MODELES } from "@/lib/modeles";
import { useCreer, useGalerie, useMoi, useProfil, type EtatJoueur } from "@/lib/requetes";
import { useSession } from "@/lib/session";
import { dateCourte, pluriel } from "@/lib/utils";

const autre = new URLSearchParams(location.search).get("u");
const INSCRIPTION = "/connexion.html?mode=inscription";

const QUESTIONS = [
  ["Faut-il savoir dessiner ?", "Non. Tu tires un rectangle, la pièce apparaît avec sa surface. Les portes et les fenêtres se posent d'un clic sur un mur."],
  ["Combien d'objets puis-je poser ?", "Le catalogue en compte plus de mille : assises, lits, cuisine, salle de bain, plantes, luminaires et un rayon Noël."],
  ["Qui voit mes plans ?", "Toi seul tant qu'un plan est privé. Publié, il entre dans la galerie : les autres peuvent le visiter et l'aimer."],
  ["Puis-je garder une copie ?", "Oui : depuis le menu Plan, télécharge le fichier du plan ou une image PNG de la vue."],
];

/** Les modèles : cinq emprises à la même échelle, comme sur une planche de comparaison. */
function Modeles({ creer }: { creer?: ReturnType<typeof useCreer> }) {
  const ref = useSuit<HTMLUListElement>();
  return (
    <ul ref={ref} className="suit group grid grid-cols-[repeat(5,1fr)] border-y border-fil [--m:calc((100vw-96px)/5/15)] mobile:grid-cols-[1fr] mobile:[--m:calc((100vw-40px)/22)]">
      {MODELES.map((m, i) => (
        <li key={m.id} className="[&+li]:border-l [&+li]:border-fil mobile:[&+li]:border-l-0 mobile:[&+li]:border-t" style={{ "--l": m.l, "--p": m.p, "--i": i } as React.CSSProperties}>
          <button type="button" className="group/b flex h-full w-full flex-col items-start gap-3 px-2 pb-7 text-left text-[13.333px] leading-[normal]" disabled={creer?.isPending || creer?.isSuccess} onClick={() => (creer ? creer.mutate(m.id) : (location.href = INSCRIPTION))}>
            <span className="mb-5 flex h-[calc(var(--m)*10+110px)] flex-col items-center justify-end gap-2.5 self-stretch mobile:mb-2 mobile:h-auto mobile:items-start mobile:pt-6">
              <i className="block h-[calc(var(--p)*var(--m))] w-[calc(var(--l)*var(--m))] origin-bottom border border-encre [transform:scaleY(0)] [transition:transform_.9s_cubic-bezier(.19,1,.22,1)_calc(var(--i)*120ms),background-color_.35s] group-[.vu]:[transform:none] group-hover/b:bg-encre group-focus-visible/b:bg-encre motion-reduce:[transform:none]" />
              <small className="text-[11px] text-gris">{m.l} × {m.p} m</small>
            </span>
            <b className="text-[length:clamp(20px,2vw,32px)] font-light leading-[1.1] tracking-[-.02em]">{m.nom}</b>
            <span className="note flex-1">{m.texte}</span>
            <span className="lien">{creer?.isPending && creer.variables === m.id ? "Création…" : "Créer →"}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

/** Les questions : on en touche une, la réponse s'écrit en grand. */
function Questions({ n: chapitre = "10" }: { n?: string }) {
  const [i, setI] = useState(0);
  const [q, r] = QUESTIONS[i];
  const ref = useSuit<HTMLElement>(0.3);
  return (
    <section ref={ref} className="mt-[24vh] flex min-h-screen flex-col justify-center gap-[7vh] px-2 py-[90px]" data-nuit aria-label="Questions de chantier">
      <p className="petit">{chapitre} · Questions de chantier</p>
      <div className="flex flex-wrap gap-x-[34px] gap-y-2.5 border-y border-fil py-[22px]">{QUESTIONS.map(([x], n) => <button key={x} type="button" className="text-[14px] leading-[1.6] text-gris underline-offset-[6px] aria-pressed:text-encre aria-pressed:underline" aria-pressed={n === i} onClick={() => setI(n)}>{x}</button>)}</div>
      <p key={q} className="min-h-[4.5em] max-w-[20ch] text-[length:clamp(28px,4.8vw,76px)] font-light leading-[1.12] tracking-[-.03em]" aria-live="polite">{r.split(" ").map((mot, n) => <span key={n} className="opacity-0 in-[.vu]:animate-mot motion-reduce:opacity-100" style={{ animationDelay: n * 28 + "ms" }}>{mot} </span>)}</p>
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
    <div className="col-[3/9] px-2 mobile:col-[1/9]">
      <form onSubmit={ajouter}><input className="w-full border-b border-encre text-[20px] leading-[2] outline-0" value={saisie} onChange={(e) => setSaisie(e.target.value)} maxLength={80} aria-label="Nouvelle idée déco" placeholder="Une idée, puis Entrée" /></form>
      <ul>{notes.map((n) => (
        <li key={n.id} className="flex justify-between gap-4 border-b border-fil py-2.5 text-[15px] wrap-anywhere">{n.texte}<button type="button" className="lien" onClick={() => setNotes((l) => l.filter((x) => x.id !== n.id))}>Effacer</button></li>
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
        <p className="petit col-[2/4]">Page blanche</p>
        <div className="col-[5/9]">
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
  if (!d) return <main><Grande /></main>; // le tunnel s'affiche sans attendre le reste

  const etat: EtatJoueur = { moi: d.id, aime: new Set(d.aime), favoris: new Set(d.favorisIds) };
  const mesPlans = onglet === "plans";
  const dernier = [...d.plans].sort((a, b) => (b.maj || 0) - (a.maj || 0))[0];

  return (
    <main>
      <Grande />

      <Chapitre id="plans" n="07" titre="Tes plans" note="Privés tant que tu ne les publies pas. Survole un plan : il prend ses couleurs.">
        <div className="travees items-end pb-5">
          <div role="group" aria-label="Liste affichée" className="col-[4/7] flex gap-6 mobile:col-[1/9] mobile:mb-3.5 mobile:justify-self-start">
            <button type="button" className="lien" aria-pressed={mesPlans} onClick={() => setOnglet("plans")}>Mes plans ({d.plans.length})</button>
            <button type="button" className="lien" aria-pressed={!mesPlans} onClick={() => setOnglet("favoris")}>Favoris ({d.favoris.length})</button>
          </div>
          <button type="button" className="action col-[7/9] ml-2 justify-self-end mobile:col-[1/9] mobile:mb-3.5 mobile:justify-self-start" disabled={creer.isPending || creer.isSuccess} onClick={() => creer.mutate(undefined)}>
            {creer.isPending ? "Création…" : "Nouveau plan"} <span>→</span>
          </button>
        </div>
        <Plans key={onglet} plans={mesPlans ? d.plans : d.favoris} etat={etat} proprio={mesPlans}
          vide={mesPlans ? "Pas encore de plan. Ton premier appart commence par un trait." : "Pas encore de favoris. Dans la galerie, touche l'étoile sous un plan pour le garder ici."} />
      </Chapitre>

      <Chapitre id="modeles" n="08" titre="Partir d'un modèle" note="Cinq surfaces de départ, dessinées à la même échelle. Choisis la tienne.">
        <Modeles creer={creer} />
      </Chapitre>

      <Chapitre id="atelier" n="09" titre="Ton atelier" note={`${pluriel(d.plans.length, "plan")}, ${d.plans.filter((x) => x.public).length} en galerie.`}>
        <div className="border-b border-fil"><div className="travees items-start border-t border-fil py-[30px]"><p className="petit col-[1/3] mobile:col-[1/9] mobile:mb-3">Ton carnet d'idées</p><Carnet joueur={d.id} /></div></div>
      </Chapitre>

      <Questions />

      <Fin>
        <p className="petit col-[2/4]">{dernier ? <>Dernier plan<br />{dernier.titre}</> : "Page blanche"}</p>
        <div className="col-[5/9]">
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
  document.title = d.pseudo + " · Esquisse";
  const etat: EtatJoueur = { moi: g.moi, aime: new Set(g.aime), favoris: new Set(g.favoris) };
  // Les cœurs à jour viennent du cache de la galerie quand le plan y est.
  const parId = new Map(g.plans.map((p) => [p.id, p]));
  return (
    <main>
      <Chapitre id="plans" titre={d.pseudo} note={`${pluriel(d.plans.length, "plan")} publié${d.plans.length > 1 ? "s" : ""}${d.inscrit ? ` · depuis le ${dateCourte(d.inscrit)}` : ""}`}>
        <Plans plans={d.plans.map((p) => parId.get(p.id) || p)} etat={etat} vide={d.pseudo + " n'a pas encore de plan public."} />
      </Chapitre>
      <Fin><p className="col-[5/9]"><a className="action" href="/galerie.html">Retour à la galerie <span>→</span></a></p></Fin>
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
      [4, "#modeles", "Modèles"], [6, "/galerie.html", "Galerie"], [7, "/index.html", "Éditeur"], [8, "/connexion.html", "Se connecter"],
    ] : [
      [2, "#plans", autre ? "Ses plans" : "Mes plans"],
      ...(moi ? [[4, "#modeles", "Modèles"], [5, "#atelier", "Atelier"]] as [number, string, string][] : []),
      [6, "/galerie.html", "Galerie"], [7, "/index.html", "Éditeur"],
    ]}>
      {visiteur ? <Visiteur /> : moi ? <MonProfil /> : <ProfilAutre pseudo={autre!} />}
    </Trame>
  );
}
