// Remplace le "window.claude" de claude.ai par notre propre serveur (/api/db).
// Chaque navigateur reçoit un identifiant de joueur + un jeton secret, gardés dans localStorage.
// Le menu Plan → « Mon compte » permet de copier ce code pour le réutiliser sur un autre appareil.
(() => {
  const CLE = "appart.joueur.v2";
  const appel = async (body, auth, essai = 0) => {
    let r;
    try {
      r = await fetch("/api/db", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(auth ? { Authorization: "Bearer " + auth } : {}) },
        body: JSON.stringify(body),
      });
    } catch (e) {
      // Réseau coupé un instant : on réessaie deux fois avant d'abandonner
      if (essai < 2) { await new Promise((ok) => setTimeout(ok, 800 * (essai + 1))); return appel(body, auth, essai + 1); }
      throw e;
    }
    if (r.status >= 500 && essai < 2) { await new Promise((ok) => setTimeout(ok, 800 * (essai + 1))); return appel(body, auth, essai + 1); }
    const j = await r.json().catch(() => ({}));
    if (!r.ok) {
      const e = new Error(j.erreur || "HTTP " + r.status);
      e.code = r.status === 403 ? "not_granted" : r.status === 429 ? "lent" : "erreur";
      throw e;
    }
    return j;
  };

  const lire = () => { try { return JSON.parse(localStorage.getItem(CLE) || "null"); } catch { return null; } };
  let joueur = lire();
  const pret = (async () => {
    if (joueur && joueur.id && joueur.token) return joueur;
    joueur = await appel({ op: "join" });
    try { localStorage.setItem(CLE, JSON.stringify(joueur)); } catch {}
    return joueur;
  })();
  const auth = async () => { const j = await pret; return j.id + ":" + j.token; };
  const instant = (id, data) => ({ id, exists: data != null, data: () => (data == null ? undefined : data), metadata: { fromCache: false } });
  const doc = (p) => ({
    async get() { const j = await appel({ op: "get", path: p }, await auth()); return instant(p.split("/").pop(), j.data); },
    async set(data) { await appel({ op: "set", path: p, data }, await auth()); },
    async delete() { await appel({ op: "delete", path: p }, await auth()); },
    collection: (c) => collection(p + "/" + c),
  });
  const collection = (c) => ({
    async get() {
      const j = await appel({ op: "list", path: c }, await auth());
      const docs = (j.docs || []).map((d) => instant(d.id, d.data));
      return { empty: !docs.length, docs, size: docs.length };
    },
    doc: (id) => doc(c + "/" + id),
  });
  const db = { doc, collection };
  const user = { me: async () => ({ id: (await pret).id, canEdit: true, isOwner: false }), id: async () => (await pret).id };
  window.claude = {
    use: async (n) => {
      try { await pret; } catch { return null; }
      return n === "db" ? db : n === "user" ? user : null;
    },
  };

  // ---------- Fenêtre « Mon compte » ----------
  const el = (tag, props = {}, enfants = []) => {
    const e = Object.assign(document.createElement(tag), props);
    for (const c of [].concat(enfants)) e.append(c);
    return e;
  };

  window.ouvrirCompte = async () => {
    let j = null;
    try { j = await pret; } catch {}
    const code = j ? j.id + ":" + j.token : "";
    const fermer = () => { fond.remove(); document.removeEventListener("keydown", echap); };
    const echap = (e) => { if (e.key === "Escape") fermer(); };

    const champCode = el("input", { value: code || "Pas encore de compte (serveur injoignable)", readOnly: true, ariaLabel: "Ton code de sauvegarde" });
    const boutonCopier = el("button", { type: "button", textContent: "Copier" });
    boutonCopier.onclick = async () => {
      try { await navigator.clipboard.writeText(code); } catch { champCode.select(); document.execCommand("copy"); }
      boutonCopier.textContent = "Copié ✓";
      setTimeout(() => (boutonCopier.textContent = "Copier"), 1600);
    };

    const champNouveau = el("input", { placeholder: "Colle ici ton code de sauvegarde", ariaLabel: "Code de sauvegarde à utiliser" });
    const msg = el("div", { className: "msg", role: "status" });
    const boutonUtiliser = el("button", { type: "button", className: "doux", textContent: "Utiliser ce code" });
    boutonUtiliser.onclick = async () => {
      const v = champNouveau.value.trim();
      const m = /^(j_[\w-]{6,30}):([\w-]{20,100})$/.exec(v);
      if (!m) return (msg.textContent = "Ce code n'a pas le bon format.");
      if (v === code) return (msg.textContent = "C'est déjà ton compte actuel.");
      if (!confirm("Passer sur ce compte ? L'appart ouvert ici sera remplacé par celui du compte (pense à télécharger ton plan d'abord si tu veux le garder).")) return;
      boutonUtiliser.disabled = true;
      msg.textContent = "Vérification…";
      try {
        await appel({ op: "moi" }, v);
        localStorage.setItem(CLE, JSON.stringify({ id: m[1], token: m[2] }));
        localStorage.removeItem("appart.plan.v1"); // sinon l'appart de cet appareil écraserait celui du compte retrouvé
        location.reload();
      } catch (e) {
        msg.textContent = e.code === "lent" ? "Trop d'essais, réessaie dans quelques minutes." : "Ce code n'est pas valable.";
        boutonUtiliser.disabled = false;
      }
    };

    const fond = el("div", { className: "compte-fond" }, [
      el("div", { className: "compte", role: "dialog", ariaModal: "true", ariaLabel: "Mon compte" }, [
        el("h2", { textContent: "🔑 Mon compte" }),
        el("p", { textContent: "Ton appart, ton pseudo et tes cœurs sont liés à ce navigateur. Avec ce code de sauvegarde, tu peux les retrouver sur un autre appareil, ou si tu effaces les données du navigateur." }),
        el("div", { className: "ligne" }, [champCode, boutonCopier]),
        el("p", { className: "attention", textContent: "Garde ce code pour toi : toute personne qui l'a peut modifier ton appart." }),
        el("h3", { textContent: "Retrouver un compte" }),
        el("div", { className: "ligne" }, [champNouveau, boutonUtiliser]),
        msg,
        el("div", { className: "fin" }, [el("button", { type: "button", textContent: "Fermer", onclick: fermer })]),
      ]),
    ]);
    fond.addEventListener("click", (e) => { if (e.target === fond) fermer(); });
    document.addEventListener("keydown", echap);
    document.body.append(fond);
    champCode.focus();
    champCode.select();
  };
})();
