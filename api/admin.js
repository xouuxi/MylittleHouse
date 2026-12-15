// Modération : POST /api/admin avec l'en-tête "x-admin-key: <ADMIN_KEY>"
//  {op:"galerie"}            -> liste des apparts publiés (sans les plans)
//  {op:"retirer", id}        -> retire l'appart d'un joueur de la galerie
//  {op:"bannir", id, oui}    -> bloque (oui:true) ou débloque un joueur
//  {op:"stats"}              -> chiffres rapides
const store = require("../lib/store");
const { egal, ipDe, tropDe } = require("../lib/securite");
const { effacerGalerie } = require("./db");

const okId = (id) => /^j_[\w-]{6,30}$/.test(String(id || ""));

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
      const [g, p, bannis] = await Promise.all([store.list("galerie"), store.list("profils"), store.bannis()]);
      return res.json({ galerie: g.map((x) => ({ id: x.id, ...x.data })), profils: p.map((x) => ({ id: x.id, pseudo: x.data.pseudo })), bannis });
    }
    if (body.op === "retirer" && okId(body.id)) {
      await effacerGalerie(body.id);
      return res.json({ ok: true });
    }
    if (body.op === "bannir" && okId(body.id)) {
      await store.ban(body.id, !!body.oui);
      if (body.oui) {
        await effacerGalerie(body.id);
        await store.del("profils", body.id);
      }
      return res.json({ ok: true });
    }
    if (body.op === "stats") {
      const [g, p] = await Promise.all([store.list("galerie"), store.list("profils")]);
      return res.json({ base: store.kind, cles: await store.taille(), joueurs: p.length, galerie: g.length });
    }
    return res.status(400).json({ erreur: "opération inconnue" });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ erreur: "erreur serveur" });
  }
};
