// Relie le jeu (app.js, écrit pour claude.ai) à notre serveur.
// - Il faut être connecté : sinon on part sur la page de connexion.
// - Chaque plan a son identifiant (?plan=…) : le jeu sauvegarde dans ce plan-là.
// - ?voir=<plan> ouvre le plan public d'un autre joueur en visite (lecture seule).
// - ?nouveau=1 crée un plan et propose de choisir un modèle.
(() => {
  const S = window.Site;
  const session = S.session();
  if (!session) { S.allerConnexion(); return; }
  const auth = session.id + ":" + session.token;

  const params = new URLSearchParams(location.search);
  let planId = params.get("plan");
  const voir = params.get("voir");
  let nouveau = params.get("nouveau") === "1";
  let meta = null;
  window.__rentrer = null;

  // ---------- Appels au serveur ----------
  const pause = (ms) => new Promise((ok) => setTimeout(ok, ms));
  async function appel(url, body, essai = 0) {
    let r;
    try {
      r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + auth }, body: JSON.stringify(body) });
    } catch (e) {
      if (essai < 2) { await pause(800 * (essai + 1)); return appel(url, body, essai + 1); }
      throw e;
    }
    if (r.status >= 500 && essai < 2) { await pause(800 * (essai + 1)); return appel(url, body, essai + 1); }
    const j = await r.json().catch(() => ({}));
    if (r.status === 401) { localStorage.removeItem(S.CLE); S.allerConnexion(); throw new Error("connecte-toi"); }
    if (!r.ok) {
      const e = new Error(j.erreur || "HTTP " + r.status);
      e.code = r.status === 403 ? "not_granted" : r.status === 429 ? "lent" : "erreur";
      throw e;
    }
    return j;
  }
  const plans = (body) => appel("/api/plans", body);

  // ---------- Choisir le plan à ouvrir ----------
  async function preparer() {
    const moi = await plans({ op: "moi" });
    window.__likesRecus = moi.likesRecus;
    window.__likesDonnes = moi.likesDonnes;
    window.__aUnPlanPublic = moi.plans.some((p) => p.public);
    window.__mesLikes = new Set(moi.aime);
    meta = planId ? moi.plans.find((p) => p.id === planId) : null;
    if (!meta && voir && !moi.plans.length) {
      // Simple visite sans avoir encore de plan : on n'en crée pas pour rien
      planId = null;
      meta = { titre: "Visite" };
      window.__planPublic = false;
      return;
    }
    if (!meta) {
      if (moi.plans.length && !nouveau) meta = moi.plans[0]; // le plus récent
      else {
        const r = await plans({ op: "creer" });
        meta = { id: r.id, public: false, titre: "Nouveau plan" };
        nouveau = true;
      }
    }
    planId = meta.id;
    window.__planPublic = !!meta.public;
    const q = new URLSearchParams({ plan: planId });
    if (voir) q.set("voir", voir);
    history.replaceState(null, "", "/index.html?" + q);
    document.title = (meta.titre || "Mon plan") + " · My little house";
  }

  // ---------- Base de données vue par le jeu ----------
  const prefixeJeu = "data/users/" + session.id + "/workspace/plan";
  const chemin = (p) => (p.startsWith(prefixeJeu) ? "data/users/" + session.id + "/plans/" + planId + p.slice(prefixeJeu.length) : p);
  const db_ = (body) => appel("/api/db", body);
  const instant = (id, data) => ({ id, exists: data != null, data: () => (data == null ? undefined : data), metadata: { fromCache: false } });
  const sansPlan = (p) => p.startsWith(prefixeJeu) && !planId;
  const doc = (p) => ({
    async get() {
      if (sansPlan(p)) return instant(p.split("/").pop(), null); const j = await db_({ op: "get", path: chemin(p) }); return instant(p.split("/").pop(), j.data); },
    async set(data) {
      if (sansPlan(p)) return;
      await db_({ op: "set", path: chemin(p), data });
      if (p.startsWith(prefixeJeu) && data && data.i === data.n - 1) apresSauvegarde();
    },
    async delete() { if (sansPlan(p)) return; await db_({ op: "delete", path: chemin(p) }); },
    collection: (c) => collection(p + "/" + c),
  });
  const collection = (c) => ({
    async get() {
      if (sansPlan(c)) return { empty: true, docs: [], size: 0 };
      const j = await db_({ op: "list", path: chemin(c) });
      const docs = (j.docs || []).map((d) => instant(d.id, d.data));
      return { empty: !docs.length, docs, size: docs.length };
    },
    doc: (id) => doc(c + "/" + id),
  });
  const db = { doc, collection };
  const user = { me: async () => ({ id: session.id, canEdit: true, isOwner: false }), id: async () => session.id };
  window.claude = { use: async (n) => (n === "db" ? db : n === "user" ? user : null) };

  // ---------- Après chaque sauvegarde : fiche du plan + photo ----------
  let tMaj = 0, dernierePhoto = 0;
  function apresSauvegarde(tout = false) {
    clearTimeout(tMaj);
    return new Promise((ok) => {
      tMaj = setTimeout(async () => {
        const j = window.__jeu;
        if (!j || j.enVisite()) return ok();
        try {
          const st = j.stats();
          await plans({ op: "maj", planId, ...st });
          meta.titre = st.titre;
          document.title = (st.titre || "Mon plan") + " · My little house";
          if (tout || Date.now() - dernierePhoto > 30000) {
            dernierePhoto = Date.now();
            const photo = j.photo();
            if (photo && photo.length < 250000) await plans({ op: "photo", planId, photo });
          }
        } catch (e) { console.warn("fiche du plan", e.message); }
        ok();
      }, tout ? 0 : 1500);
    });
  }

  // ---------- Fenêtre « Public ou privé » ----------
  const { el } = S;
  window.ouvrirVisibilite = () => {
    if (!planId) return S.toast("Tu n'as pas encore de plan à toi : clique sur « Retour à mon plan » pour en créer un.");
    const fermer = () => { fond.remove(); document.removeEventListener("keydown", echap); };
    const echap = (e) => { if (e.key === "Escape") fermer(); };
    const msg = el("div", { class: "msg", role: "status" });
    const choix = (pub) => el("button", {
      type: "button", class: "choix-visi" + (!!window.__planPublic === pub ? " on" : ""),
      onclick: async () => {
        if (!!window.__planPublic === pub) return fermer();
        msg.textContent = "Un instant…";
        try {
          await apresSauvegarde(true); // nom et photo à jour avant de publier
          const r = await plans({ op: "visibilite", planId, public: pub });
          window.__planPublic = r.public;
          if (r.public) window.__aUnPlanPublic = true;
          window.__jeu && window.__jeu.rafraichir();
          fermer();
        } catch (e) { msg.textContent = e.message; }
      },
    }, [el("b", {}, pub ? "Public" : "Privé"), el("span", {}, pub ? "Tout le monde le voit dans la galerie, peut l'aimer et le copier." : "Toi seul·e le vois.")]);
    const fond = el("div", { class: "compte-fond", onclick: (e) => e.target === fond && fermer() }, [
      el("div", { class: "compte", role: "dialog", "aria-modal": "true", "aria-label": "Public ou privé" }, [
        el("h2", {}, "Qui peut voir « " + (meta.titre || "ce plan") + " » ?"),
        el("div", { class: "choix-ligne" }, [choix(false), choix(true)]),
        msg,
        el("div", { class: "fin" }, [el("button", { type: "button", class: "doux", onclick: fermer }, "Fermer")]),
      ]),
    ]);
    document.addEventListener("keydown", echap);
    document.body.append(fond);
  };

  // ---------- Logo maison : retour à l'accueil du site ----------
  const versAccueil = () => { location.href = "/profil.html"; };
  document.addEventListener("click", (e) => { if (e.target.closest && e.target.closest(".top .brand")) versAccueil(); });
  document.addEventListener("keydown", (e) => {
    if ((e.key === "Enter" || e.key === " ") && e.target.classList && e.target.classList.contains("brand")) { e.preventDefault(); versAccueil(); }
  });
  function preparerLogo() {
    const b = document.querySelector(".top .brand");
    if (!b || b.dataset.lien) return;
    b.dataset.lien = "1";
    b.setAttribute("role", "link");
    b.setAttribute("tabindex", "0");
    b.setAttribute("aria-label", "Retour à l'accueil");
  }
  new MutationObserver(preparerLogo).observe(document.documentElement, { childList: true, subtree: true });

  // Guide « Pour commencer » : l'étape « Fais le tour » se valide dès qu'on bouge la caméra
  // (glisser, molette) ou qu'on change de vue avec les touches 2 / 3.
  function aFaitLeTour() {
    var u = window.__store;
    if (!u || !u.events || u.events.has("look")) return;
    u.events.add("look");
    u.rev.ui++;
    if (window.__jeu && window.__jeu.rafraichir) window.__jeu.rafraichir();
  }
  var glisse = null;
  document.addEventListener("pointerdown", function (e) {
    glisse = e.target.closest && e.target.closest(".stage") ? { x: e.clientX, y: e.clientY } : null;
  }, true);
  document.addEventListener("pointermove", function (e) {
    if (glisse && Math.abs(e.clientX - glisse.x) + Math.abs(e.clientY - glisse.y) > 40) { glisse = null; aFaitLeTour(); }
  }, true);
  document.addEventListener("pointerup", function () { glisse = null; }, true);
  document.addEventListener("wheel", function (e) {
    if (e.target.closest && e.target.closest(".stage")) aFaitLeTour();
  }, { capture: true, passive: true });
  document.addEventListener("keydown", function (e) {
    var t = e.target;
    if ((e.key === "2" || e.key === "3") && !(t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)))) aFaitLeTour();
  }, true);

  // ---------- Démarrage ----------
  const attendreJeu = async () => { for (let i = 0; i < 100 && !window.__jeu; i++) await pause(200); return window.__jeu; };

  async function visiter() {
    const c = await plans({ op: "contenu", planId: voir });
    if (c.plan.owner === session.id) { location.replace("/index.html?plan=" + voir); return; }
    if (!c.contenu) throw new Error("Ce plan est vide.");
    window.__visiteTitre = c.plan.titre;
    window.__visiteAimee = window.__mesLikes.has(voir);
    window.__rentrer = () => { location.href = planId ? "/index.html?plan=" + planId : "/index.html?nouveau=1"; };
    window.__aimerVisite = async () => {
      try {
        const r = await plans({ op: "aimer", planId: voir });
        window.__visiteAimee = r.aime;
        window.__jeu.rafraichir();
      } catch (e) { S.toast(e.message); }
    };
    window.__copierVisite = async () => {
      try {
        const r = await plans({ op: "copier", planId: voir });
        S.toast("📋 Copié chez toi ! Ouverture…");
        setTimeout(() => (location.href = "/index.html?plan=" + r.id), 700);
      } catch (e) { S.toast(e.message); }
    };
    await window.__jeu.visiter({ id: c.plan.owner, pseudo: c.plan.pseudo, plan: c.contenu });
  }

  function erreurDemarrage(e) {
    const app = document.getElementById("app");
    if (!app) return;
    app.replaceChildren(el("div", { class: "boot" }, [el("b", {}, "Oups, le jeu n'a pas pu démarrer"), el("span", {}, e.message), el("a", { href: "/profil.html" }, "Retour à mes plans")]));
  }

  preparer()
    .then(() => new Promise((ok, ko) => {
      const sc = document.createElement("script");
      sc.src = "app.js";
      sc.onload = ok;
      sc.onerror = () => ko(new Error("Le jeu n'a pas pu se charger."));
      document.body.append(sc);
    }))
    .then(attendreJeu)
    .then(async (j) => {
      if (!j) return;
      if (voir) await visiter().catch((e) => S.toast(e.message));
      else if (nouveau) {
        j.accueil();
        // ?modele=loft : le modèle choisi depuis l'accueil du site est appliqué tout de suite.
        const modele = params.get("modele");
        if (modele && /^[a-z]+$/.test(modele)) {
          for (let i = 0; i < 20; i++) {
            const b = document.getElementById("tpl-" + modele);
            if (b) { b.click(); break; }
            await pause(100);
          }
        }
      }
    })
    .catch(erreurDemarrage);
})();
