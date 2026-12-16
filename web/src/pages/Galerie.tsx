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
    : q ? "Aucun résultat. Essaie un autre mot, ou le pseudo d'un auteur."
    : "La galerie est encore vide. Sois la première personne à publier un plan depuis ton accueil !";
  return (
    <main>
      <Chapitre id="galerie" titre="La galerie" note="Les plans publiés. Visite-les en 3D, garde tes préférés ou copie-les chez toi.">
        <div className="travees items-end gap-y-5 pb-5">
          <label className="col-[1/4] flex flex-col gap-1.5 px-2 mobile:col-[1/9] mobile:mb-3.5">
            <span className="petit">Chercher</span>
            <input className="w-full border-b border-encre text-[24px] font-light leading-[1.8] outline-0 focus-visible:border-b-2" type="search" placeholder="Un plan ou un auteur" value={recherche} onChange={(e) => setRecherche(e.target.value)} />
          </label>
          <div className="col-[4/7] flex flex-wrap gap-6 justify-self-start px-2 mobile:col-[1/9] mobile:mb-3.5" role="group" aria-label="Trier">
            {TRIS.map(([id, nom]) => <button key={id} type="button" className="lien" aria-pressed={tri === id} onClick={() => setTri(id)}>{nom}</button>)}
          </div>
          <p className="petit col-[7/9] justify-self-end pr-2 mobile:col-[1/9] mobile:mb-3.5 mobile:justify-self-start">{pluriel(liste.length, "plan")}</p>
        </div>
        <div><Plans grille plans={liste} etat={etat} vide={vide} /></div>
      </Chapitre>
      <Fin><p className="col-[5/9]"><a className="action" href="/profil.html">Retour chez toi <span>→</span></a></p></Fin>
    </main>
  );
}

export function Galerie() {
  return (
    <Trame sortir={deconnecter} liens={[
      [2, "/profil.html#plans", "Mes plans"], [4, "/profil.html#modeles", "Modèles"], [5, "/profil.html#atelier", "Atelier"],
      [6, "/galerie.html", "Galerie", true], [7, "/index.html", "Éditeur"],
    ]}>
      <Contenu />
    </Trame>
  );
}
