(() => {
  const { session, allerConnexion, api, el, entete, toast, carte } = window.Site;
  if (!session()) return allerConnexion();
  entete("galerie");

  const grille = document.getElementById("grille");
  const recherche = document.getElementById("recherche");
  let donnees = null, tri = "recent";

  function afficher() {
    if (!donnees) return;
    const q = recherche.value.trim().toLowerCase();
    let liste = donnees.plans.filter((p) => !q || p.titre.toLowerCase().includes(q) || p.pseudo.toLowerCase().includes(q));
    if (tri === "favoris") liste = liste.filter((p) => donnees.etat.favoris.has(p.id));
    liste.sort((a, b) => (tri === "likes" ? b.likes - a.likes || b.maj - a.maj : (b.maj || 0) - (a.maj || 0)));
    grille.replaceChildren(
      liste.length
        ? el("div", { class: "grille" }, liste.map((p) => carte(p, donnees.etat, { surChange: afficher })))
        : el("div", { class: "vide-msg" }, tri === "favoris"
          ? [el("b", {}, "Pas encore de favoris"), "Clique sur ☆ Sauver sous un plan pour le garder ici."]
          : q ? [el("b", {}, "Aucun résultat"), "Essaie un autre mot."]
          : [el("b", {}, "La galerie est vide"), "Sois la première personne à rendre un plan public depuis ton profil !"]),
    );
  }

  document.getElementById("tri").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-tri]");
    if (!b) return;
    tri = b.dataset.tri;
    for (const x of document.querySelectorAll("#tri button")) x.className = "bouton petit " + (x === b ? "actif" : "bois");
    afficher();
  });
  recherche.addEventListener("input", afficher);

  api("/api/plans", { op: "galerie" })
    .then((d) => {
      donnees = { plans: d.plans, etat: { moi: d.moi, aime: new Set(d.aime), favoris: new Set(d.favoris) } };
      afficher();
    })
    .catch((e) => { grille.replaceChildren(el("p", { class: "erreur" }, e.message)); toast(e.message); });
})();
