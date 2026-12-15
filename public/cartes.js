// Cartes de plans, partagées par le profil et la galerie.
(() => {
  const { el, api, toast, dateCourte, confirmer } = window.Site;

  // etat : { aime:Set, favoris:Set, moi } ; options : { proprio, surChange }
  function carte(p, etat, options = {}) {
    const moi = p.owner === etat.moi;
    const ouvrir = moi ? "/index.html?plan=" + p.id : "/index.html?voir=" + p.id;
    const vignette = el("a", { class: "vignette", href: ouvrir, title: moi ? "Ouvrir pour modifier" : "Visiter en 3D" }, [
      p.photo ? el("img", { src: p.photo, alt: "Aperçu de « " + p.titre + " »", loading: "lazy" }) : el("span", { class: "vide" }, "Pas encore de photo"),
      options.proprio ? el("span", { class: "etiquette" + (p.public ? " public" : "") }, p.public ? "🌍 Public" : "🔒 Privé") : null,
    ]);

    const meta = [
      p.pieces + " pièce" + (p.pieces > 1 ? "s" : "") + " · " + p.objets + " objet" + (p.objets > 1 ? "s" : ""),
    ];
    const ligneAuteur = options.proprio
      ? el("div", { class: "meta" }, "Modifié le " + dateCourte(p.maj) + (p.public ? " · ❤ " + p.likes : ""))
      : el("div", { class: "meta" }, ["par ", el("a", { href: "/profil.html?u=" + encodeURIComponent(p.pseudo) }, p.pseudo), " · " + dateCourte(p.maj)]);
    const copie = p.copieDe ? el("div", { class: "meta" }, ["📋 inspiré de ", el("a", { href: "/profil.html?u=" + encodeURIComponent(p.copieDe.pseudo) }, p.copieDe.pseudo)]) : null;

    const actions = [];
    if (options.proprio) {
      actions.push(el("a", { class: "bouton petit", href: ouvrir }, "✏️ Ouvrir"));
      actions.push(el("button", {
        class: "bouton petit " + (p.public ? "pierre" : "bleu"), type: "button",
        title: p.public ? "Retirer de la galerie" : "Montrer dans la galerie",
        onclick: async (e) => {
          e.currentTarget.disabled = true;
          try {
            const r = await api("/api/plans", { op: "visibilite", planId: p.id, public: !p.public });
            p.public = r.public;
            toast(p.public ? "🌍 Ton plan est dans la galerie !" : "🔒 Ton plan est redevenu privé.");
            options.surChange && options.surChange();
          } catch (err) { toast(err.message); e.currentTarget.disabled = false; }
        },
      }, p.public ? "🔒 Rendre privé" : "🌍 Rendre public"));
      actions.push(el("button", {
        class: "bouton petit rouge", type: "button", title: "Supprimer ce plan",
        onclick: async () => {
          if (!(await confirmer("Supprimer ce plan ?", "« " + p.titre + " » sera effacé pour toujours, avec ses cœurs.", "🗑️ Supprimer"))) return;
          try { await api("/api/plans", { op: "supprimer", planId: p.id }); toast("Plan supprimé."); options.surChange && options.surChange(); }
          catch (err) { toast(err.message); }
        },
      }, "🗑️"));
    } else {
      const aime = etat.aime.has(p.id), fav = etat.favoris.has(p.id);
      const bCoeur = el("button", {
        class: "bouton petit coeur " + (aime ? "on" : "pierre"), type: "button", "aria-pressed": String(aime),
        title: aime ? "Je n'aime plus" : "J'aime",
        onclick: async () => {
          if (moi) return toast("Tu ne peux pas aimer ton propre plan 😉");
          try {
            const r = await api("/api/plans", { op: "aimer", planId: p.id });
            p.likes = r.likes;
            r.aime ? etat.aime.add(p.id) : etat.aime.delete(p.id);
            options.surChange && options.surChange();
          } catch (err) { toast(err.message); }
        },
      }, "❤ " + p.likes);
      const bFav = el("button", {
        class: "bouton petit " + (fav ? "or" : "pierre"), type: "button", "aria-pressed": String(fav),
        title: fav ? "Retirer de mes favoris" : "Garder dans mes favoris",
        onclick: async () => {
          try {
            const r = await api("/api/plans", { op: "favori", planId: p.id });
            r.favori ? etat.favoris.add(p.id) : etat.favoris.delete(p.id);
            toast(r.favori ? "⭐ Ajouté à tes favoris" : "Retiré de tes favoris");
            options.surChange && options.surChange();
          } catch (err) { toast(err.message); }
        },
      }, fav ? "⭐ Sauvé" : "☆ Sauver");
      const bCopier = el("button", {
        class: "bouton petit bois", type: "button", title: "Copier ce plan chez moi pour le modifier",
        onclick: async (e) => {
          e.currentTarget.disabled = true;
          try {
            const r = await api("/api/plans", { op: "copier", planId: p.id });
            toast("📋 Copié chez toi ! Ouverture…");
            setTimeout(() => (location.href = "/index.html?plan=" + r.id), 700);
          } catch (err) { toast(err.message); e.currentTarget.disabled = false; }
        },
      }, "📋 Copier chez moi");
      actions.push(bCoeur, bFav, bCopier);
    }

    return el("article", { class: "carte" }, [
      vignette,
      el("div", { class: "corps" }, [
        el("h3", { class: "nom" }, p.titre),
        ligneAuteur,
        el("div", { class: "meta" }, meta),
        copie,
        el("div", { class: "actions" }, actions),
      ]),
    ]);
  }

  window.Site.carte = carte;
})();
