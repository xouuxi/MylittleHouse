import { useEffect, useRef, useState, type FormEvent } from "react";
import { Fin, Monte, numero, Trame, useSuit } from "@/components/Travees";
import { api } from "@/lib/api";
import { useSession } from "@/lib/session";
import type { Session } from "@/lib/types";

type Mode = "connexion" | "inscription";
const params = new URLSearchParams(location.search);

// Retour seulement vers une page de notre site (jamais un autre domaine).
export function retourSur() {
  const r = params.get("retour") || "";
  return /^\/(?!\/)[\w\-./?=&%]*$/.test(r) && !r.startsWith("/connexion") ? r : "/profil.html";
}

const ATOUTS = [
  ["Trace", "Tes pièces, puis plus de 1000 objets pour les meubler."],
  ["Éclaire", "Des lumières douces, un rayon Noël, la vue en 3D."],
  ["Montre", "Publie tes plans dans la galerie et récolte des cœurs."],
  ["Progresse", "Des missions, des leçons d'architecture, des niveaux."],
];

export function Connexion() {
  const connecter = useSession((s) => s.connecter);
  const [mode, setMode] = useState<Mode>(params.get("mode") === "inscription" ? "inscription" : "connexion");
  const [pseudo, setPseudo] = useState("");
  const [mdp, setMdp] = useState("");
  const [mdp2, setMdp2] = useState("");
  const [erreur, setErreur] = useState("");
  const [envoi, setEnvoi] = useState(false);
  const refPseudo = useRef<HTMLInputElement>(null);
  const titre = useSuit<HTMLDivElement>();
  const atouts = useSuit<HTMLUListElement>();
  const ins = mode === "inscription";

  useEffect(() => { setErreur(""); refPseudo.current?.focus({ preventScroll: true }); }, [mode]);

  async function valider(e: FormEvent) {
    e.preventDefault();
    const p = pseudo.trim();
    if (!p || !mdp) return setErreur("Remplis ton pseudo et ton mot de passe.");
    if (ins) {
      if (!/^[A-Za-z0-9_\-]{3,20}$/.test(p)) return setErreur("Ton pseudo doit faire 3 à 20 caractères : lettres, chiffres, _ ou -.");
      if (mdp.length < 6) return setErreur("Ton mot de passe doit faire au moins 6 caractères.");
      if (mdp !== mdp2) return setErreur("Les deux mots de passe ne sont pas pareils.");
    }
    setEnvoi(true);
    setErreur("");
    try {
      const s = await api<Session & { nouveau?: boolean }>("/api/compte", { op: mode, pseudo: p, mdp }, { auth: false });
      connecter(s);
      // Première fois : on crée son premier plan et on choisit un modèle
      location.replace(s.nouveau ? "/index.html?nouveau=1" : retourSur());
    } catch (err) {
      setErreur((err as Error).message);
      setEnvoi(false);
    }
  }

  return (
    <Trame>
      <main>
        <section className="travees entree">
          <div ref={titre} className="entree-titre suit">
            <h1 className="grand"><Monte texte="Entre" /><br /><Monte texte="chez toi." /></h1>
            <p className="note">Ton atelier d'architecture intérieure, à ton échelle.</p>
          </div>

          <form noValidate onSubmit={valider} className="fiche-entree">
            <div className="onglets-entree" role="group" aria-label="Connexion ou inscription">
              <button type="button" className="lien" aria-pressed={!ins} onClick={() => setMode("connexion")}>Se connecter</button>
              <button type="button" className="lien" aria-pressed={ins} onClick={() => setMode("inscription")}>S'inscrire</button>
            </div>
            <label className="champ">
              <span className="petit">Pseudo</span>
              <input ref={refPseudo} name="username" autoComplete="username" required minLength={3} maxLength={20} spellCheck={false}
                value={pseudo} onChange={(e) => setPseudo(e.target.value)} aria-invalid={!!erreur && !pseudo.trim()} />
              {ins && <small>3 à 20 caractères : lettres, chiffres, _ ou -. Visible dans la galerie.</small>}
            </label>
            <label className="champ">
              <span className="petit">Mot de passe</span>
              <input type="password" name="password" autoComplete={ins ? "new-password" : "current-password"} required minLength={6} maxLength={100}
                value={mdp} onChange={(e) => setMdp(e.target.value)} />
              {ins && <small>Au moins 6 caractères. Note-le bien : il ne peut pas être récupéré.</small>}
            </label>
            {ins && (
              <label className="champ">
                <span className="petit">Répète le mot de passe</span>
                <input type="password" autoComplete="new-password" maxLength={100} value={mdp2} onChange={(e) => setMdp2(e.target.value)} />
              </label>
            )}
            <p role="alert" className="erreur">{erreur}</p>
            <button type="submit" className="action valider" disabled={envoi}>
              {envoi ? "Un instant…" : ins ? "Créer mon compte" : "Jouer"} <span>→</span>
            </button>
          </form>
        </section>

        <ul ref={atouts} className="atouts suit">
          {ATOUTS.map(([t, x], i) => (
            <li key={t}><p className="petit">{numero(i)}</p><h2>{t}</h2><p className="note">{x}</p></li>
          ))}
        </ul>

        <Fin><p className="petit" style={{ gridColumn: "5/9" }}>My little house</p></Fin>
      </main>
    </Trame>
  );
}
