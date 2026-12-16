import { useDeferredValue, useMemo, useState } from "react";
import { Attente, Chapitre, Fin, Plans, Trame } from "@/components/Travees";
import { useGalerie, type EtatJoueur } from "@/lib/requetes";
import { deconnecter } from "@/lib/session";
import { pluriel } from "@/lib/utils";

const TRIS = [["recent", "Récents"], ["likes", "Plus aimés"], ["favoris", "Favoris"]] as const;
type Tri = (typeof TRIS)[number][0];

function Contenu() {
  const { data, error } = useGalerie();
  const [tri, setTri] = useState<Tri>("recent");
  const [recherche, setRecherche] = useState("");
  const q = useDeferredValue(recherche.trim().toLowerCase());

  const etat: EtatJoueur | null = useMemo(() => data ? { moi: data.moi, aime: new Set(data.aime), favoris: new Set(data.favoris) } : null, [data]);
  const liste = useMemo(() => {
    if (!data || !etat) return [];
    let l = data.plans.filter((p) => !q || p.titre.toLowerCase().includes(q) || p.pseudo.toLowerCase().includes(q));
    if (tri === "favoris") l = l.filter((p) => etat.favoris.has(p.id));
    return [...l].sort((a, b) => (tri === "likes" ? b.likes - a.likes || (b.maj || 0) - (a.maj || 0) : (b.maj || 0) - (a.maj || 0)));
  }, [data, etat, q, tri]);

  if (error) return <Attente message={"La galerie n'a pas pu s'ouvrir : " + error.message} />;
  if (!data || !etat) return <Attente />;

  const vide = tri === "favoris" ? "Pas encore de favoris. Touche l'étoile sous un plan pour le garder ici."
    : q ? "Aucun résultat. Essaie un autre mot, ou le pseudo d'un joueur."
    : "La galerie est encore vide. Sois la première personne à publier un plan depuis ton accueil !";
  return (
    <main>
      <Chapitre id="galerie" titre="La galerie" note="Les plans des joueurs. Visite-les en 3D, donne des cœurs, garde tes préférés ou copie-les chez toi.">
        <div className="travees outils recherche">
          <label className="champ">
            <span className="petit">Chercher</span>
            <input type="search" placeholder="Un plan ou un joueur" value={recherche} onChange={(e) => setRecherche(e.target.value)} />
          </label>
          <div className="tris" role="group" aria-label="Trier">
            {TRIS.map(([id, nom]) => <button key={id} type="button" className="lien" aria-pressed={tri === id} onClick={() => setTri(id)}>{nom}</button>)}
          </div>
          <p className="petit compte">{pluriel(liste.length, "plan")}</p>
        </div>
        <div className="en-grille"><Plans plans={liste} etat={etat} vide={vide} /></div>
      </Chapitre>
      <Fin><p style={{ gridColumn: "5/9" }}><a className="action" href="/profil.html">Retour chez toi <span>→</span></a></p></Fin>
    </main>
  );
}

export function Galerie() {
  return (
    <Trame sortir={deconnecter} liens={[
      [2, "/profil.html#plans", "Mes plans"], [4, "/profil.html#modeles", "Modèles"], [5, "/profil.html#atelier", "Atelier"],
      [6, "/galerie.html", "Galerie", true], [7, "/index.html", "Jouer"],
    ]}>
      <Contenu />
    </Trame>
  );
}
