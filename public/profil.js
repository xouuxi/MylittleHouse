(() => {
  const { session, allerConnexion, api, el, entete, niveau, dateCourte, toast, carte } = window.Site;
  if (!session()) return allerConnexion();
  const s = session();
  const autre = new URLSearchParams(location.search).get("u");
  const estMoi = !autre || autre.toLowerCase() === String(s.pseudo || "").toLowerCase();
  entete(estMoi ? "profil" : "");
  const zone = document.getElementById("contenu");
  let onglet = "plans";

  function avatar(pseudo, couleur) {
    return el("div", { class: "avatar", style: "background:" + (/^#[0-9a-f]{3,8}$/i.test(couleur || "") ? couleur : "#5dbb3f") }, (pseudo || "?")[0].toUpperCase());
  }

  function entetteProfil({ pseudo, couleur, inscrit, xp, stats }) {
    const nv = niveau(xp);
    return el("section", { class: "panneau" }, [
      el("div", { class: "profil-haut" }, [
        avatar(pseudo, couleur),
        el("div", {}, [
          el("h1", { class: "titre-pixel" }, pseudo),
          el("div", { class: "sous" }, "Niveau " + nv.n + " · " + nv.titre + (inscrit ? " · inscrit·e le " + dateCourte(inscrit) : "")),
          el("div", { class: "xp" }, [
            el("div", { class: "barre", role: "progressbar", "aria-valuenow": String(nv.pct), "aria-valuemin": "0", "aria-valuemax": "100" }, el("i", { style: "width:" + nv.pct + "%" })),
            el("div", { class: "txt" }, nv.xp + " XP" + (nv.prochain ? " · encore " + (nv.prochain - nv.xp) + " XP pour le niveau " + (nv.n + 1) : " · niveau max !")),
          ]),
        ]),
      ]),
      el("div", { class: "stats" }, stats.map(([v, t]) => el("div", { class: "stat" }, [el("b", {}, String(v)), el("span", {}, t)]))),
    ]);
  }

  async function chargerMoi() {
    const d = await api("/api/plans", { op: "moi" });
    const etat = { moi: d.id, aime: new Set(d.aime), favoris: new Set(d.favorisIds) };
    const p = d.profil || {};
    const publics = d.plans.filter((x) => x.public).length;
    const recharger = () => chargerMoi().catch((e) => toast(e.message));

    const nouveau = el("button", {
      class: "bouton or", type: "button",
      onclick: async (e) => {
        e.currentTarget.disabled = true;
        try { location.href = "/index.html?plan=" + (await api("/api/plans", { op: "creer" })).id + "&nouveau=1"; }
        catch (err) { toast(err.message); e.currentTarget.disabled = false; }
      },
    }, "➕ Nouveau plan");

    const liste = onglet === "plans" ? d.plans : d.favoris;
    const grille = liste.length
      ? el("div", { class: "grille" }, liste.map((x) => carte(x, etat, { proprio: onglet === "plans", surChange: recharger })))
      : el("div", { class: "vide-msg" }, onglet === "plans"
        ? [el("b", {}, "Pas encore de plan"), "Clique sur « Nouveau plan » pour construire ton premier appart !"]
        : [el("b", {}, "Pas encore de favoris"), "Dans la galerie, clique sur ☆ Sauver pour garder les plans qui te plaisent."]);

    const tab = (cle, texte) => el("button", { type: "button", class: onglet === cle ? "on" : "", onclick: () => { onglet = cle; recharger(); } }, texte);

    zone.replaceChildren(
      entetteProfil({
        pseudo: p.pseudo || s.pseudo, couleur: p.couleur, inscrit: p.inscrit, xp: p.xp,
        stats: [[d.plans.length, "plans"], [publics, "publics"], [d.likesRecus, "❤ reçus"], [d.likesDonnes, "❤ donnés"], [d.favoris.length, "⭐ favoris"]],
      }),
      el("div", { style: "margin-top:22px" }, [
        el("div", { class: "onglets" }, [tab("plans", "🏠 Mes plans (" + d.plans.length + ")"), tab("favoris", "⭐ Mes favoris (" + d.favoris.length + ")")]),
        el("section", { class: "panneau" }, [
          el("div", { class: "barre-outils" }, [
            el("p", { class: "sous", style: "margin:0" }, onglet === "plans"
              ? "Tes plans sont privés par défaut. Rends-les publics pour les montrer dans la galerie."
              : "Les plans des autres que tu as gardés."),
            el("span", { class: "grow" }),
            onglet === "plans" ? nouveau : el("a", { class: "bouton bleu", href: "/galerie.html" }, "🖼️ Voir la galerie"),
          ]),
          grille,
        ]),
      ]),
    );
  }

  async function chargerAutre() {
    const d = await api("/api/plans", { op: "profil", pseudo: autre });
    const g = await api("/api/plans", { op: "galerie" });
    const etat = { moi: g.moi, aime: new Set(g.aime), favoris: new Set(g.favoris) };
    document.title = d.pseudo + " · Mon appart cosy";
    const recharger = () => chargerAutre().catch((e) => toast(e.message));
    zone.replaceChildren(
      entetteProfil({ pseudo: d.pseudo, couleur: d.couleur, inscrit: d.inscrit, xp: d.xp, stats: [[d.plans.length, "plans publics"], [d.likesRecus, "❤ reçus"]] }),
      el("section", { class: "panneau" }, [
        el("h2", { class: "titre-pixel" }, "Les plans de " + d.pseudo),
        d.plans.length
          ? el("div", { class: "grille" }, d.plans.map((x) => carte(x, etat, { surChange: recharger })))
          : el("div", { class: "vide-msg" }, [el("b", {}, "Rien à voir pour l'instant"), d.pseudo + " n'a pas encore de plan public."]),
      ]),
    );
  }

  (estMoi ? chargerMoi() : chargerAutre()).catch((e) => {
    zone.replaceChildren(el("section", { class: "panneau" }, [el("h1", { class: "titre-pixel" }, "Oups"), el("p", {}, e.message), el("a", { class: "bouton", href: "/profil.html" }, "Retour à mon profil")]));
  });
})();
