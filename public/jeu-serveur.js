// Remplace le "window.claude" de claude.ai par notre propre serveur (/api/db).
// Chaque navigateur reçoit un identifiant de joueur + un jeton secret, gardés dans localStorage.
(() => {
  const CLE = "appart.joueur.v1";
  const appel = async (body, auth) => {
    const r = await fetch("/api/db", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(auth ? { Authorization: "Bearer " + auth } : {}) },
      body: JSON.stringify(body),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { const e = new Error(j.erreur || "HTTP " + r.status); e.code = r.status === 403 ? "not_granted" : "erreur"; throw e; }
    return j;
  };
  let joueur = null;
  try { joueur = JSON.parse(localStorage.getItem(CLE) || "null"); } catch {}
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
})();
