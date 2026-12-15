// API du jeu : un seul point d'entrée, /api/db
//  POST {op:"join"}                       -> crée un joueur {id, token}
//  POST {op:"get",  path:"col/id"}        -> lit un document
//  POST {op:"list", path:"col"}           -> lit tous les documents d'une collection
//  POST {op:"set",  path:"col/id", data}  -> écrit SON document (jeton requis)
//  POST {op:"delete", path:"col/id"}      -> efface SON document (jeton requis)
const crypto = require("crypto");
const store = require("../lib/store");

const PUBLIC = ["profils", "galerie", "coeurs", "visites", "votes"];
const MAX = 900 * 1024;

const hash = (t) => crypto.createHash("sha256").update(String(t)).digest("hex");
const segs = (p) => String(p || "").split("/").filter(Boolean);
const okSeg = (s) => /^[\w-]{1,80}$/.test(s);

async function qui(req) {
  const h = req.headers["authorization"] || "";
  const m = /^Bearer ([\w-]+):([\w-]+)$/.exec(h);
  if (!m) return null;
  const saved = await store.getToken(m[1]);
  return saved && saved === hash(m[2]) ? m[1] : null;
}

// Qui a le droit de lire / écrire quoi
function droits(s, moi) {
  if (!s.length || !s.every(okSeg)) return { lire: false, ecrire: false };
  if (PUBLIC.includes(s[0])) {
    return { lire: true, ecrire: !!moi && s.length === 2 && s[1] === moi };
  }
  if (s[0] === "data" && s[1] === "users") {
    const proprio = !!moi && s[2] === moi;
    return { lire: proprio, ecrire: proprio };
  }
  return { lire: false, ecrire: false };
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ erreur: "POST seulement" });
  let body = req.body;
  if (typeof body === "string") { try { body = JSON.parse(body); } catch { body = {}; } }
  body = body || {};
  try {
    if (body.op === "join") {
      const id = "j_" + crypto.randomBytes(9).toString("base64url");
      const token = crypto.randomBytes(24).toString("base64url");
      await store.setToken(id, hash(token));
      return res.json({ id, token });
    }
    const moi = await qui(req);
    const s = segs(body.path);
    const d = droits(s, moi);
    if (body.op === "list") {
      if (s.length % 2 !== 1 || !d.lire) return res.status(403).json({ erreur: "interdit" });
      return res.json({ docs: await store.list(s.join("/")) });
    }
    if (s.length % 2 !== 0) return res.status(400).json({ erreur: "chemin invalide" });
    const col = s.slice(0, -1).join("/"), id = s[s.length - 1];
    if (body.op === "get") {
      if (!d.lire) return res.status(403).json({ erreur: "interdit" });
      return res.json({ data: await store.get(col, id) });
    }
    if (body.op === "set") {
      if (!d.ecrire) return res.status(403).json({ erreur: "interdit" });
      const txt = JSON.stringify(body.data ?? null);
      if (txt.length > MAX) return res.status(413).json({ erreur: "trop gros" });
      if (!body.data || typeof body.data !== "object") return res.status(400).json({ erreur: "données invalides" });
      await store.set(col, id, body.data);
      return res.json({ ok: true });
    }
    if (body.op === "delete") {
      if (!d.ecrire) return res.status(403).json({ erreur: "interdit" });
      await store.del(col, id);
      return res.json({ ok: true });
    }
    return res.status(400).json({ erreur: "opération inconnue" });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ erreur: "erreur serveur" });
  }
};
