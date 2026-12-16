// Outils communs aux pages du site : session, appels à l'API, en-tête, petits éléments.
(() => {
  const CLE = "appart.session.v1";

  const session = () => {
    try {
      const s = JSON.parse(localStorage.getItem(CLE) || "null");
      if (!s || !s.id || !s.token) return null;
      const exp = parseInt(String(s.token).split(".")[0], 36) * 1000;
      return exp > Date.now() ? s : null;
    } catch { return null; }
  };

  const allerConnexion = () => {
    const retour = location.pathname + location.search;
    location.replace("/connexion.html" + (retour && retour !== "/connexion.html" ? "?retour=" + encodeURIComponent(retour) : ""));
  };

  const deconnecter = () => {
    localStorage.removeItem(CLE);
    location.href = "/connexion.html";
  };

  async function api(url, body, { auth = true } = {}) {
    const s = session();
    const r = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(auth && s ? { Authorization: "Bearer " + s.id + ":" + s.token } : {}) },
      body: JSON.stringify(body || {}),
    });
    const j = await r.json().catch(() => ({}));
    if (r.status === 401 && auth) { localStorage.removeItem(CLE); allerConnexion(); throw new Error("connecte-toi"); }
    if (!r.ok) { const e = new Error(j.erreur || "Erreur " + r.status); e.status = r.status; throw e; }
    return j;
  }

  const el = (tag, props = {}, enfants = []) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (v == null || v === false) continue;
      if (k === "class") e.className = v;
      else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
      else if (k in e && typeof v !== "string") e[k] = v;
      else e.setAttribute(k, v === true ? "" : v);
    }
    for (const c of [].concat(enfants)) if (c != null && c !== false) e.append(c);
    return e;
  };

  let toastT = 0;
  const toast = (texte) => {
    document.querySelectorAll(".toast-site").forEach((t) => t.remove());
    const t = el("div", { class: "toast-site", role: "status" }, texte);
    document.body.append(t);
    clearTimeout(toastT);
    toastT = setTimeout(() => t.remove(), 2600);
  };

  const plumbob = () => {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 11 16");
    svg.setAttribute("class", "plumbob");
    svg.setAttribute("shape-rendering", "crispEdges");
    svg.setAttribute("aria-hidden", "true");
    const px = [
      [5, 0, 1, 1, "#2b1d12"], [4, 1, 3, 1, "#2b1d12"], [3, 2, 5, 1, "#2b1d12"], [2, 3, 7, 1, "#2b1d12"], [1, 4, 9, 4, "#2b1d12"],
      [2, 8, 7, 1, "#2b1d12"], [3, 9, 5, 2, "#2b1d12"], [4, 11, 3, 3, "#2b1d12"], [5, 14, 1, 2, "#2b1d12"],
      [5, 1, 1, 1, "#8fe36a"], [4, 2, 3, 1, "#8fe36a"], [3, 3, 5, 1, "#6fd14a"], [2, 4, 7, 4, "#5dbb3f"], [3, 8, 5, 1, "#3a8a2a"],
      [4, 9, 3, 2, "#3a8a2a"], [5, 11, 1, 3, "#2e7420"], [3, 4, 2, 2, "#c8f5a8"],
    ];
    for (const [x, y, w, h, c] of px) {
      const r = document.createElementNS(ns, "rect");
      r.setAttribute("x", x); r.setAttribute("y", y); r.setAttribute("width", w); r.setAttribute("height", h); r.setAttribute("fill", c);
      svg.append(r);
    }
    return svg;
  };

  // En-tête commun : logo + navigation
  function entete(actif) {
    const s = session();
    const lien = (href, texte, cle, classe = "bois") =>
      el("a", { class: "bouton petit " + (actif === cle ? "actif" : classe), href, "aria-current": actif === cle ? "page" : null }, texte);
    const nav = s
      ? [
          el("span", { class: "qui" }, "👋 " + (s.pseudo || "")),
          lien("/profil.html", "🏠 Mes plans", "profil"),
          lien("/galerie.html", "🖼️ Galerie", "galerie"),
          el("button", { class: "bouton petit pierre", type: "button", onclick: deconnecter }, "Déconnexion"),
        ]
      : [];
    const h = el("header", { class: "entete" }, [
      el("a", { class: "logo", href: s ? "/profil.html" : "/connexion.html" }, [plumbob(), "My little house"]),
      el("nav", { class: "nav", "aria-label": "Navigation" }, nav),
    ]);
    document.body.prepend(h);
  }

  const NIVEAUX = [[0, "Stagiaire d'agence"], [100, "Dessinateur·rice"], [250, "Projeteur·se"], [450, "Architecte d'intérieur"], [700, "Chef·fe de projet"], [1000, "Architecte DPLG"], [1400, "Maître·sse d'œuvre"], [1900, "Urbaniste"], [2500, "Grand Prix matcha 🍵"], [3200, "Bâtisseur·se de légende"]];
  function niveau(xp) {
    xp = xp || 0;
    let i = 0;
    for (let k = 0; k < NIVEAUX.length; k++) if (xp >= NIVEAUX[k][0]) i = k;
    const suiv = NIVEAUX[i + 1];
    return { n: i + 1, titre: NIVEAUX[i][1], pct: suiv ? Math.round(((xp - NIVEAUX[i][0]) / (suiv[0] - NIVEAUX[i][0])) * 100) : 100, prochain: suiv ? suiv[0] : null, xp };
  }

  const dateCourte = (t) => (t ? new Date(t).toLocaleDateString("fr-CH", { day: "numeric", month: "short", year: "numeric" }) : "");

  // Petite fenêtre de confirmation
  function confirmer(titre, texte, oui = "Oui", classe = "rouge") {
    return new Promise((ok) => {
      const fermer = (v) => { fond.remove(); ok(v); };
      const fond = el("div", { class: "fenetre-fond", onclick: (e) => e.target === fond && fermer(false) }, [
        el("div", { class: "panneau fenetre", role: "dialog", "aria-modal": "true" }, [
          el("h2", { class: "titre-pixel" }, titre),
          el("p", {}, texte),
          el("div", { class: "fin" }, [
            el("button", { class: "bouton pierre", type: "button", onclick: () => fermer(false) }, "Annuler"),
            el("button", { class: "bouton " + classe, type: "button", onclick: () => fermer(true) }, oui),
          ]),
        ]),
      ]);
      document.body.append(fond);
      fond.querySelector("." + classe).focus();
    });
  }

  window.Site = { CLE, session, allerConnexion, deconnecter, api, el, toast, entete, niveau, dateCourte, confirmer, plumbob };
})();
