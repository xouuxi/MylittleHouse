// API du jeu : un seul point d'entrée, /api/db
// Les comptes (inscription / connexion) sont gérés par /api/compte, les plans par /api/plans.
//  POST {op:"moi"}                        -> vérifie la session {id}
//  POST {op:"get",  path:"col/id"}        -> lit un document
//  POST {op:"list", path:"col"}           -> lit tous les documents d'une collection
//  POST {op:"set",  path:"col/id", data}  -> écrit SON document (jeton requis)
//  POST {op:"delete", path:"col/id"}      -> efface SON document (jeton requis)
const store = require("../lib/store");
const { secretOk, joueurDe, ipDe, tropDe, motInterdit } = require("../lib/securite");

const PUBLIC = ["profils", "galerie", "coeurs", "visites", "votes"];
const KO = 1024;
// Taille maximale d'un document, par collection
const MAX = { profils: 8 * KO, galerie: 900 * KO, coeurs: 64 * KO, visites: 64 * KO, votes: 16 * KO, plan: 450 * KO };

const segs = (p) => String(p || "").split("/").filter(Boolean);
const okSeg = (s) => /^[\w-]{1,80}$/.test(s);

// Qui a le droit de lire / écrire quoi
function droits(s, moi) {
  if (!s.length || !s.every(okSeg)) return { lire: false, ecrire: false };
  if (PUBLIC.includes(s[0]) && s.length <= 2) {
    return { lire: true, ecrire: !!moi && s.length === 2 && s[1] === moi, col: s[0] };
  }
  // Contenu d'un plan : data/users/<moi>/plans/<planId>/c0..c4 (lecture c0..c9)
  if (s[0] === "data" && s[1] === "users" && s[3] === "plans" && /^p_[\w-]{6,30}$/.test(s[4] || "")) {
    const proprio = !!moi && s[2] === moi;
    const n = s.length === 6 ? /^c(\d)$/.exec(s[5]) : null;
    return {
      lire: proprio && (s.length === 5 || !!n),
      ecrire: proprio && !!n && +n[1] <= 4,
      col: "plan",
      planId: s[4],
    };
  }
  return { lire: false, ecrire: false };
}

// ---------- Validation des documents publics ----------
const texte = (v, max) => typeof v === "string" && v.length <= max;
const nombre = (v) => v == null || (typeof v === "number" && isFinite(v));
const couleur = (v) => v == null || (typeof v === "string" && /^#[0-9a-fA-F]{3,8}$/.test(v));
const objetSimple = (o, maxCles) =>
  o && typeof o === "object" && !Array.isArray(o) && Object.keys(o).length <= maxCles &&
  Object.entries(o).every(([k, v]) => okSeg(k) && (typeof v === "number" || (typeof v === "string" && v.length <= 80)));

function valider(col, data) {
  if (col === "profils") {
    if (!texte(data.pseudo, 24) || !data.pseudo.trim()) return "pseudo invalide";
    if (motInterdit(data.pseudo)) return "pseudo refusé";
    if (!couleur(data.couleur) || !nombre(data.xp) || !nombre(data.niveau)) return "profil invalide";
    if (data.defis != null && (!Array.isArray(data.defis) || data.defis.length > 100)) return "profil invalide";
  }
  if (col === "galerie") {
    if (!texte(data.pseudo, 24) || !texte(data.titre || "", 120)) return "texte trop long";
    if (motInterdit(data.pseudo) || motInterdit(data.titre)) return "texte refusé";
    if (!couleur(data.couleur)) return "couleur invalide";
    if (data.photo && !(typeof data.photo === "string" && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(data.photo))) return "photo invalide";
    let plan;
    try { plan = JSON.parse(data.plan); } catch { return "plan invalide"; }
    if (!plan || !Array.isArray(plan.floors)) return "plan invalide";
    if (data.concours != null && !texte(data.concours, 20)) return "concours invalide";
  }
  if (col === "coeurs" && !objetSimple(data.pour || {}, 2000)) return "cœurs invalides";
  if (col === "visites" && !objetSimple(data.vus || {}, 2000)) return "visites invalides";
  if (col === "votes" && !objetSimple(data.par || {}, 500)) return "votes invalides";
  return null;
}

// ---------- Galerie : les plans et photos sont rangés à part ----------
// La liste de la galerie reste légère (quelques Ko par appart) ; le plan complet
// n'est chargé que quand on visite, et la photo est servie par /api/photo (mise en cache).
const LEGER = (id, d) => {
  const { plan, photo, ...reste } = d;
  return { ...reste, plan: "@", photo: photo ? `/api/photo?id=${id}&v=${d.at || 0}` : "" };
};

async function ecrireGalerie(id, d) {
  await store.set("galerie_plan", id, { plan: d.plan });
  if (d.photo) await store.set("galerie_photo", id, { photo: d.photo });
  else await store.del("galerie_photo", id);
  await store.set("galerie", id, LEGER(id, d));
}

async function effacerGalerie(id) {
  await store.del("galerie", id);
  await store.del("galerie_plan", id);
  await store.del("galerie_photo", id);
}

async function lireGalerie(id) {
  const leger = await store.get("galerie", id);
  if (!leger) return null;
  const lourd = await store.get("galerie_plan", id);
  return { ...leger, plan: lourd ? lourd.plan : "" };
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ erreur: "POST seulement" });
  if (!secretOk()) {
    console.error("APP_SECRET manquant ou trop court (32 caractères minimum).");
    return res.status(500).json({ erreur: "serveur mal configuré" });
  }
  let body = req.body;
  if (typeof body === "string") { try { body = JSON.parse(body); } catch { body = {}; } }
  body = body || {};
  const ip = ipDe(req);
  try {
    const moi = joueurDe(req);
    if (!moi) return res.status(401).json({ erreur: "connecte-toi" });
    if (body.op === "moi") return res.json({ id: moi });
    const s = segs(body.path);
    const d = droits(s, moi);
    // Un plan ne peut être lu ou écrit que s'il existe et appartient au joueur
    if (d.planId && (d.lire || d.ecrire)) {
      const meta = await store.get("plans", d.planId);
      if (!meta || meta.owner !== moi) { d.lire = false; d.ecrire = false; }
    }

    if (body.op === "list" || body.op === "get") {
      if (await tropDe("lire:" + ip, 600, 600)) return res.status(429).json({ erreur: "trop de requêtes" });
    }
    if (body.op === "list") {
      if (s.length % 2 !== 1 || !d.lire) return res.status(403).json({ erreur: "interdit" });
      return res.json({ docs: await store.list(s.join("/")) });
    }
    if (s.length % 2 !== 0) return res.status(400).json({ erreur: "chemin invalide" });
    const col = s.slice(0, -1).join("/"), id = s[s.length - 1];
    if (body.op === "get") {
      if (!d.lire) return res.status(403).json({ erreur: "interdit" });
      return res.json({ data: col === "galerie" ? await lireGalerie(id) : await store.get(col, id) });
    }

    if (body.op !== "set" && body.op !== "delete") return res.status(400).json({ erreur: "opération inconnue" });
    if (!d.ecrire) return res.status(403).json({ erreur: "interdit" });
    if (await tropDe("ecrire:" + ip, 400, 600) || await tropDe("ecrire:" + moi, 300, 600)) {
      return res.status(429).json({ erreur: "trop de sauvegardes, attends un peu" });
    }
    const publicCol = PUBLIC.includes(col);
    if (publicCol && (await store.isBanned(moi))) return res.status(403).json({ erreur: "compte bloqué" });

    if (body.op === "delete") {
      if (col === "galerie") await effacerGalerie(id);
      else await store.del(col, id);
      return res.json({ ok: true });
    }

    const data = body.data;
    if (!data || typeof data !== "object" || Array.isArray(data)) return res.status(400).json({ erreur: "données invalides" });
    if (JSON.stringify(data).length > MAX[d.col]) return res.status(413).json({ erreur: "trop gros" });
    const pb = valider(d.col, data);
    if (pb) return res.status(400).json({ erreur: pb });
    if (col === "profils") {
      // Le pseudo est celui du compte : on ne peut pas le changer en douce
      const ancien = await store.get("profils", id);
      if (ancien && ancien.pseudo !== data.pseudo) return res.status(400).json({ erreur: "pseudo refusé" });
      if (ancien) data.inscrit = ancien.inscrit;
    }
    if (col === "galerie" && (await tropDe("galerie:" + ip, 30, 3600))) {
      return res.status(429).json({ erreur: "trop de publications, réessaie plus tard" });
    }

    if (col === "galerie") await ecrireGalerie(id, data);
    else await store.set(col, id, data);
    return res.json({ ok: true });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ erreur: "erreur serveur" });
  }
};

module.exports.effacerGalerie = effacerGalerie;
