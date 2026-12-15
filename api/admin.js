// Modération : POST /api/admin avec l'en-tête "x-admin-key: <ADMIN_KEY>"
//  {op:"galerie"}            -> plans publics + joueurs bloqués
//  {op:"retirer", planId}    -> rend un plan privé (il quitte la galerie)
//  {op:"bannir", id, oui}    -> bloque (oui:true) ou débloque un joueur
//  {op:"stats"}              -> chiffres rapides
const store = require("../lib/store");
const { egal, ipDe, tropDe } = require("../lib/securite");

const okId = (id) => /^j_[\w-]{6,30}$/.test(String(id || ""));
const okPlan = (id) => /^p_[\w-]{6,30}$/.test(String(id || ""));

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  const cle = process.env.ADMIN_KEY || (process.env.VERCEL ? "" : "admin-local");
  if (!cle || (process.env.VERCEL && cle.length < 12)) return res.status(404).json({ erreur: "désactivé" });
  if (req.method !== "POST") return res.status(405).json({ erreur: "POST seulement" });
  if (await tropDe("admin:" + ipDe(req), 30, 600)) return res.status(429).json({ erreur: "trop d'essais" });
  if (!egal(req.headers["x-admin-key"] || "", cle)) return res.status(403).json({ erreur: "mauvaise clé" });
  let body = req.body;
  if (typeof body === "string") { try { body = JSON.parse(body); } catch { body = {}; } }
  body = body || {};
  try {
    if (body.op === "galerie") {
      const [plans, bannis] = await Promise.all([store.list("plans"), store.bannis()]);
      const pub = plans.map((x) => x.data).filter((p) => p.public).map((p) => ({
        id: p.id, owner: p.owner, pseudo: p.pseudo, titre: p.titre, at: p.publieLe || p.maj, likes: p.likes || 0,
        photo: p.photoV ? `/api/photo?plan=${p.id}&v=${p.photoV}` : "",
      }));
      return res.json({ plans: pub, bannis });
    }
    if (body.op === "retirer" && okPlan(body.planId)) {
      const p = await store.get("plans", body.planId);
      if (p) await store.set("plans", p.id, { ...p, public: false });
      return res.json({ ok: true });
    }
    if (body.op === "bannir" && okId(body.id)) {
      await store.ban(body.id, !!body.oui);
      if (body.oui) {
        for (const { data: p } of await store.list("plans")) {
          if (p.owner === body.id && p.public) await store.set("plans", p.id, { ...p, public: false });
        }
      }
      return res.json({ ok: true });
    }
    if (body.op === "stats") {
      const [plans, profils] = await Promise.all([store.list("plans"), store.list("profils")]);
      return res.json({
        base: store.kind, cles: await store.taille(), joueurs: profils.length,
        plans: plans.length, publics: plans.filter((x) => x.data.public).length,
      });
    }
    return res.status(400).json({ erreur: "opération inconnue" });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ erreur: "erreur serveur" });
  }
};
