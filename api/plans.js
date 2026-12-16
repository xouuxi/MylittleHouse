// Plans des joueurs : POST /api/plans (session requise)
//  {op:"moi"}                          -> mon profil, mes plans, mes favoris, mes likes
//  {op:"creer"}                        -> nouveau plan privé {id}
//  {op:"info", planId}                 -> infos d'un plan (le mien, ou public)
//  {op:"maj", planId, titre, pieces, objets} -> met à jour la fiche après une sauvegarde
//  {op:"photo", planId, photo}         -> photo du plan (JPEG en data URL)
//  {op:"visibilite", planId, public}   -> rend public / privé
//  {op:"supprimer", planId}
//  {op:"galerie"}                      -> tous les plans publics
//  {op:"profil", pseudo}               -> profil public d'un joueur et ses plans publics
//  {op:"aimer", planId} / {op:"favori", planId} -> ajoute / enlève
//  {op:"copier", planId}               -> copie un plan public chez moi {id}
//  {op:"contenu", planId}              -> le plan complet (le mien, ou public) pour le visiter
const store = require("../lib/store");
const { secretOk, nouvelId, joueurDe, ipDe, tropDe, motInterdit } = require("../lib/securite");

const MAX_PLANS = 30;
const okPlan = (id) => /^p_[\w-]{6,30}$/.test(String(id || ""));
const colContenu = (owner, planId) => `data/users/${owner}/plans/${planId}`;

const fiche = (p) => ({
  id: p.id, owner: p.owner, pseudo: p.pseudo, titre: p.titre, public: !!p.public,
  at: p.at, maj: p.maj, pieces: p.pieces || 0, objets: p.objets || 0, likes: p.likes || 0,
  photo: p.photoV ? `/api/photo?plan=${p.id}&v=${p.photoV}` : "",
  copieDe: p.copieDe || null,
});

async function lireContenu(owner, planId) {
  const docs = (await store.list(colContenu(owner, planId))).map((d) => d.data).filter((d) => d && typeof d.i === "number");
  docs.sort((a, b) => a.i - b.i);
  if (!docs.length) return null;
  const rev = docs[0].rev, morceaux = docs.filter((d) => d.rev === rev);
  if (morceaux.length !== docs[0].n) return null;
  return morceaux.map((d) => d.chunk).join("");
}

async function ecrireContenu(owner, planId, texte) {
  const taille = 180000, n = Math.max(1, Math.ceil(texte.length / taille)), rev = Date.now().toString(36);
  for (let i = 0; i < n; i++) {
    await store.set(colContenu(owner, planId), "c" + i, { i, n, rev, at: Date.now(), chunk: texte.slice(i * taille, (i + 1) * taille) });
  }
}

async function effacerPlan(p) {
  for (let i = 0; i < 10; i++) await store.del(colContenu(p.owner, p.id), "c" + i);
  await store.del("plans_photo", p.id);
  await store.del("plans", p.id);
}

const ensembleDe = async (col, moi) => ((await store.get(col, moi)) || {}).plans || {};

async function basculer(col, moi, planId) {
  const ens = await ensembleDe(col, moi);
  const oui = !ens[planId];
  if (oui) ens[planId] = Date.now(); else delete ens[planId];
  if (Object.keys(ens).length > 2000) return null;
  await store.set(col, moi, { plans: ens });
  return oui;
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ erreur: "POST seulement" });
  if (!secretOk()) return res.status(500).json({ erreur: "serveur mal configuré" });
  const moi = joueurDe(req);
  if (!moi) return res.status(401).json({ erreur: "connecte-toi" });
  let body = req.body;
  if (typeof body === "string") { try { body = JSON.parse(body); } catch { body = {}; } }
  body = body || {};
  const ip = ipDe(req);

  try {
    if (await tropDe("plans:" + ip, 900, 600)) return res.status(429).json({ erreur: "Trop de requêtes, attends un peu." });
    const ecrit = !["moi", "info", "galerie", "profil", "contenu"].includes(body.op);
    if (ecrit && (await store.isBanned(moi))) return res.status(403).json({ erreur: "compte bloqué" });

    // Fiche d'un plan, avec contrôle du propriétaire
    let plan = null;
    if (body.planId != null) {
      if (!okPlan(body.planId)) return res.status(400).json({ erreur: "plan invalide" });
      plan = await store.get("plans", body.planId);
      if (!plan) return res.status(404).json({ erreur: "Ce plan n'existe plus." });
    }
    const aMoi = plan && plan.owner === moi;
    const visible = plan && (aMoi || plan.public);

    switch (body.op) {
      case "moi": {
        const [profil, tous, aime, favoris] = await Promise.all([
          store.get("profils", moi), store.list("plans"), ensembleDe("aime", moi), ensembleDe("favoris", moi),
        ]);
        // Compte supprimé (ou base remise à zéro) : la session ne vaut plus rien
        if (!profil) return res.status(401).json({ erreur: "Ce compte n'existe plus." });
        const plans = tous.map((d) => d.data);
        const mes = plans.filter((p) => p.owner === moi).sort((a, b) => (b.maj || 0) - (a.maj || 0));
        const parId = Object.fromEntries(plans.map((p) => [p.id, p]));
        return res.json({
          id: moi, profil,
          plans: mes.map(fiche),
          favoris: Object.keys(favoris).map((id) => parId[id]).filter((p) => p && (p.public || p.owner === moi)).map(fiche),
          aime: Object.keys(aime), favorisIds: Object.keys(favoris),
          likesRecus: mes.reduce((s, p) => s + (p.likes || 0), 0),
          likesDonnes: Object.keys(aime).length,
        });
      }

      case "creer": {
        const mes = (await store.list("plans")).filter((d) => d.data.owner === moi);
        if (mes.length >= MAX_PLANS) return res.status(400).json({ erreur: `Tu as déjà ${MAX_PLANS} plans : supprimes-en un d'abord.` });
        const profil = await store.get("profils", moi);
        const id = nouvelId("p_"), maintenant = Date.now();
        await store.set("plans", id, { id, owner: moi, pseudo: profil ? profil.pseudo : "?", titre: "Nouveau plan", public: false, at: maintenant, maj: maintenant, likes: 0 });
        return res.json({ id });
      }

      case "info":
        if (!visible) return res.status(403).json({ erreur: "Ce plan est privé." });
        return res.json({ plan: fiche(plan), aMoi });

      case "maj": {
        if (!aMoi) return res.status(403).json({ erreur: "interdit" });
        const titre = String(body.titre || "").trim().slice(0, 60) || "Sans titre";
        if (plan.public && motInterdit(titre)) return res.status(400).json({ erreur: "Ce nom de plan n'est pas accepté." });
        const n = (v) => Math.max(0, Math.min(100000, Math.floor(+v || 0)));
        await store.set("plans", plan.id, { ...plan, titre, pieces: n(body.pieces), objets: n(body.objets), maj: Date.now() });
        return res.json({ ok: true });
      }

      case "photo": {
        if (!aMoi) return res.status(403).json({ erreur: "interdit" });
        const photo = String(body.photo || "");
        if (photo.length > 250 * 1024 || !/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(photo)) return res.status(400).json({ erreur: "photo invalide" });
        if (await tropDe("photo:" + moi, 60, 3600)) return res.status(429).json({ erreur: "trop de photos" });
        await store.set("plans_photo", plan.id, { photo });
        await store.set("plans", plan.id, { ...plan, photoV: Date.now().toString(36) });
        return res.json({ ok: true });
      }

      case "visibilite": {
        if (!aMoi) return res.status(403).json({ erreur: "interdit" });
        const pub = !!body.public;
        if (pub && motInterdit(plan.titre)) return res.status(400).json({ erreur: "Le nom de ce plan n'est pas accepté : renomme-le avant de le rendre public." });
        if (pub && (await tropDe("publier:" + moi, 30, 3600))) return res.status(429).json({ erreur: "Trop de publications, réessaie plus tard." });
        await store.set("plans", plan.id, { ...plan, public: pub, publieLe: pub ? plan.publieLe || Date.now() : null });
        return res.json({ ok: true, public: pub });
      }

      case "supprimer":
        if (!aMoi) return res.status(403).json({ erreur: "interdit" });
        await effacerPlan(plan);
        return res.json({ ok: true });

      case "galerie": {
        const [tous, aime, favoris] = await Promise.all([store.list("plans"), ensembleDe("aime", moi), ensembleDe("favoris", moi)]);
        const pub = tous.map((d) => d.data).filter((p) => p.public);
        return res.json({ plans: pub.map(fiche), aime: Object.keys(aime), favoris: Object.keys(favoris), moi });
      }

      case "profil": {
        const cle = String(body.pseudo || "").trim().toLowerCase();
        const compte = /^[a-z0-9_\-]{3,20}$/.test(cle) ? await store.get("comptes", cle) : null;
        if (!compte) return res.status(404).json({ erreur: "Ce compte n'existe pas." });
        const [profil, tous] = await Promise.all([store.get("profils", compte.id), store.list("plans")]);
        const siens = tous.map((d) => d.data).filter((p) => p.owner === compte.id);
        const publics = siens.filter((p) => p.public || compte.id === moi);
        return res.json({
          id: compte.id, pseudo: compte.pseudo, inscrit: compte.at,
          niveau: profil ? profil.niveau : 1, xp: profil ? profil.xp : 0, couleur: profil && profil.couleur,
          plans: publics.sort((a, b) => (b.maj || 0) - (a.maj || 0)).map(fiche),
          likesRecus: siens.reduce((s, p) => s + (p.likes || 0), 0),
        });
      }

      case "aimer": {
        if (!visible) return res.status(403).json({ erreur: "Ce plan est privé." });
        if (await tropDe("aimer:" + moi, 200, 3600)) return res.status(429).json({ erreur: "Doucement avec les cœurs !" });
        const oui = await basculer("aime", moi, plan.id);
        if (oui === null) return res.status(400).json({ erreur: "trop de likes" });
        const frais = await store.get("plans", plan.id);
        const likes = Math.max(0, (frais.likes || 0) + (oui ? 1 : -1));
        await store.set("plans", plan.id, { ...frais, likes });
        return res.json({ aime: oui, likes });
      }

      case "favori": {
        if (!visible) return res.status(403).json({ erreur: "Ce plan est privé." });
        const oui = await basculer("favoris", moi, plan.id);
        if (oui === null) return res.status(400).json({ erreur: "trop de favoris" });
        return res.json({ favori: oui });
      }

      case "copier": {
        if (!visible) return res.status(403).json({ erreur: "Ce plan est privé." });
        const mes = (await store.list("plans")).filter((d) => d.data.owner === moi);
        if (mes.length >= MAX_PLANS) return res.status(400).json({ erreur: `Tu as déjà ${MAX_PLANS} plans : supprimes-en un d'abord.` });
        if (await tropDe("copier:" + moi, 30, 3600)) return res.status(429).json({ erreur: "Trop de copies, réessaie plus tard." });
        const texte = await lireContenu(plan.owner, plan.id);
        if (!texte) return res.status(400).json({ erreur: "Ce plan est vide." });
        const profil = await store.get("profils", moi);
        const id = nouvelId("p_"), maintenant = Date.now();
        const titre = aMoi ? plan.titre + " (copie)" : plan.titre;
        await ecrireContenu(moi, id, texte);
        await store.set("plans", id, {
          id, owner: moi, pseudo: profil ? profil.pseudo : "?", titre, public: false, at: maintenant, maj: maintenant,
          likes: 0, pieces: plan.pieces, objets: plan.objets,
          copieDe: aMoi ? null : { id: plan.id, pseudo: plan.pseudo, titre: plan.titre },
        });
        const photo = await store.get("plans_photo", plan.id);
        if (photo) {
          await store.set("plans_photo", id, photo);
          const frais = await store.get("plans", id);
          await store.set("plans", id, { ...frais, photoV: Date.now().toString(36) });
        }
        return res.json({ id });
      }

      case "contenu": {
        if (!visible) return res.status(403).json({ erreur: "Ce plan est privé." });
        const texte = await lireContenu(plan.owner, plan.id);
        return res.json({ plan: fiche(plan), contenu: texte });
      }
    }
    return res.status(400).json({ erreur: "opération inconnue" });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ erreur: "erreur serveur" });
  }
};
