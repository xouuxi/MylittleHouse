// Comptes des joueurs : POST /api/compte
//  {op:"inscription", pseudo, mdp}  -> crée le compte et renvoie une session {id, token, pseudo}
//  {op:"connexion",   pseudo, mdp}  -> renvoie une session {id, token, pseudo}
//  {op:"mdp", ancien, nouveau}      -> change le mot de passe (session requise)
const store = require("../lib/store");
const { secretOk, nouvelId, nouvelleSession, joueurDe, hacherMdp, verifierMdp, ipDe, tropDe, motInterdit } = require("../lib/securite");

const PSEUDO = /^[A-Za-z0-9_\-]{3,20}$/;
const cleDe = (pseudo) => String(pseudo || "").trim().toLowerCase();
const COULEURS = ["#5dbb3f", "#e05a6d", "#7b5ea7", "#3e8c8a", "#ee8a1e", "#3f72af", "#c9754f", "#d4a017"];

function mdpOk(mdp) {
  return typeof mdp === "string" && mdp.length >= 6 && mdp.length <= 100;
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ erreur: "POST seulement" });
  if (!secretOk()) return res.status(500).json({ erreur: "serveur mal configuré" });
  let body = req.body;
  if (typeof body === "string") { try { body = JSON.parse(body); } catch { body = {}; } }
  body = body || {};
  const ip = ipDe(req);
  try {
    if (body.op === "inscription") {
      const pseudo = String(body.pseudo || "").trim();
      if (!PSEUDO.test(pseudo)) return res.status(400).json({ erreur: "Ton pseudo doit faire 3 à 20 caractères : lettres, chiffres, _ ou -." });
      if (motInterdit(pseudo)) return res.status(400).json({ erreur: "Ce pseudo n'est pas accepté, choisis-en un autre." });
      if (!mdpOk(body.mdp)) return res.status(400).json({ erreur: "Ton mot de passe doit faire au moins 6 caractères." });
      if (await tropDe("inscription:" + ip, 20, 3600)) return res.status(429).json({ erreur: "Trop d'inscriptions depuis cette connexion, réessaie plus tard." });
      const cle = cleDe(pseudo);
      if (await store.get("comptes", cle)) return res.status(409).json({ erreur: "Ce pseudo est déjà pris." });
      const id = nouvelId("j_");
      const { sel, hash } = hacherMdp(body.mdp);
      const maintenant = Date.now();
      await store.set("comptes", cle, { id, pseudo, sel, hash, at: maintenant });
      await store.set("profils", id, {
        pseudo, couleur: COULEURS[Math.floor(Math.random() * COULEURS.length)],
        xp: 0, niveau: 1, defis: [], at: maintenant, inscrit: maintenant,
      });
      return res.json({ ...nouvelleSession(id), pseudo, nouveau: true });
    }

    if (body.op === "connexion") {
      const cle = cleDe(body.pseudo);
      // Limite les essais : par connexion internet et par compte
      if (await tropDe("connexion:" + ip, 30, 900) || await tropDe("connexion:" + cle, 10, 900)) {
        return res.status(429).json({ erreur: "Trop d'essais. Attends un quart d'heure et réessaie." });
      }
      const compte = PSEUDO.test(cle) ? await store.get("comptes", cle) : null;
      // Même si le compte n'existe pas, on calcule un hachage pour ne pas répondre plus vite
      const ok = compte ? verifierMdp(body.mdp || "", compte.sel, compte.hash) : (hacherMdp(String(body.mdp || "")), false);
      if (!ok) return res.status(401).json({ erreur: "Pseudo ou mot de passe incorrect." });
      if (await store.isBanned(compte.id)) return res.status(403).json({ erreur: "Ce compte a été bloqué." });
      return res.json({ ...nouvelleSession(compte.id), pseudo: compte.pseudo });
    }

    if (body.op === "mdp") {
      const moi = joueurDe(req);
      if (!moi) return res.status(401).json({ erreur: "connecte-toi" });
      const profil = await store.get("profils", moi);
      const cle = cleDe(profil && profil.pseudo);
      const compte = await store.get("comptes", cle);
      if (!compte || compte.id !== moi) return res.status(404).json({ erreur: "compte introuvable" });
      if (await tropDe("mdp:" + moi, 10, 900)) return res.status(429).json({ erreur: "Trop d'essais, réessaie plus tard." });
      if (!verifierMdp(body.ancien || "", compte.sel, compte.hash)) return res.status(401).json({ erreur: "L'ancien mot de passe est incorrect." });
      if (!mdpOk(body.nouveau)) return res.status(400).json({ erreur: "Le nouveau mot de passe doit faire au moins 6 caractères." });
      await store.set("comptes", cle, { ...compte, ...hacherMdp(body.nouveau) });
      return res.json({ ok: true });
    }

    return res.status(400).json({ erreur: "opération inconnue" });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ erreur: "erreur serveur" });
  }
};
