(() => {
  const { session, api, entete } = window.Site;
  const params = new URLSearchParams(location.search);
  const retourSur = () => {
    const r = params.get("retour") || "";
    // Seulement une page de notre site (jamais un autre domaine)
    return /^\/(?!\/)[\w\-./?=&%]*$/.test(r) && !r.startsWith("/connexion") ? r : "/profil.html";
  };

  if (session()) { location.replace(retourSur()); return; }
  entete();

  const $ = (id) => document.getElementById(id);
  let mode = params.get("mode") === "inscription" ? "inscription" : "connexion";

  function afficher() {
    const ins = mode === "inscription";
    $("tab-connexion").classList.toggle("on", !ins);
    $("tab-inscription").classList.toggle("on", ins);
    $("tab-connexion").setAttribute("aria-selected", String(!ins));
    $("tab-inscription").setAttribute("aria-selected", String(ins));
    $("titre-form").textContent = ins ? "Crée ton compte" : "Content de te revoir !";
    $("aide-pseudo").hidden = !ins;
    $("aide-mdp").hidden = !ins;
    $("bloc-mdp2").hidden = !ins;
    $("mdp").autocomplete = ins ? "new-password" : "current-password";
    $("valider").textContent = ins ? "✨ Créer mon compte" : "▶ Jouer";
    $("erreur").textContent = "";
  }
  $("tab-connexion").onclick = () => { mode = "connexion"; afficher(); $("pseudo").focus(); };
  $("tab-inscription").onclick = () => { mode = "inscription"; afficher(); $("pseudo").focus(); };
  afficher();
  $("pseudo").focus();

  $("formulaire").addEventListener("submit", async (e) => {
    e.preventDefault();
    const pseudo = $("pseudo").value.trim(), mdp = $("mdp").value;
    const erreur = (t) => ($("erreur").textContent = t);
    if (!pseudo || !mdp) return erreur("Remplis ton pseudo et ton mot de passe.");
    if (mode === "inscription") {
      if (!/^[A-Za-z0-9_\-]{3,20}$/.test(pseudo)) return erreur("Ton pseudo doit faire 3 à 20 caractères : lettres, chiffres, _ ou -.");
      if (mdp.length < 6) return erreur("Ton mot de passe doit faire au moins 6 caractères.");
      if (mdp !== $("mdp2").value) return erreur("Les deux mots de passe ne sont pas pareils.");
    }
    $("valider").disabled = true;
    erreur("");
    try {
      const s = await api("/api/compte", { op: mode, pseudo, mdp }, { auth: false });
      localStorage.setItem(window.Site.CLE, JSON.stringify({ id: s.id, token: s.token, pseudo: s.pseudo }));
      // Première fois : on crée son premier plan et on choisit un modèle
      location.replace(s.nouveau ? "/index.html?nouveau=1" : retourSur());
    } catch (err) {
      erreur(err.message);
      $("valider").disabled = false;
    }
  });
})();
