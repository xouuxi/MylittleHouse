// Stockage des documents du jeu.
// En ligne (Vercel) : Upstash Redis, branché depuis l'onglet Storage de Vercel.
// En local : un simple fichier .data/db.json.
const fs = require("fs");
const path = require("path");

const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

let store;

if (url && token) {
  const { Redis } = require("@upstash/redis");
  const redis = new Redis({ url, token, automaticDeserialization: false });
  const parse = (v) => (v == null ? null : typeof v === "string" ? JSON.parse(v) : v);
  store = {
    kind: "redis",
    async get(col, id) {
      return parse(await redis.hget("col:" + col, id));
    },
    async list(col) {
      const all = (await redis.hgetall("col:" + col)) || {};
      // Sans désérialisation automatique, Upstash renvoie une suite [id, document, id, document…]
      const paires = Array.isArray(all)
        ? Array.from({ length: all.length / 2 }, (_, i) => [all[2 * i], all[2 * i + 1]])
        : Object.entries(all);
      return paires.map(([id, v]) => ({ id, data: parse(v) }));
    },
    async set(col, id, data) {
      await redis.hset("col:" + col, { [id]: JSON.stringify(data) });
    },
    async del(col, id) {
      await redis.hdel("col:" + col, id);
    },
    // Compteur qui repart à zéro après `secondes` (limites anti-abus)
    async hit(key, secondes) {
      const k = "rl:" + key;
      const n = await redis.incr(k);
      if (n === 1) await redis.expire(k, secondes);
      return n;
    },
    async isBanned(id) {
      return (await redis.sismember("bannis", id)) === 1;
    },
    async ban(id, oui) {
      if (oui) await redis.sadd("bannis", id);
      else await redis.srem("bannis", id);
    },
    async bannis() {
      return (await redis.smembers("bannis")) || [];
    },
    async taille() {
      return await redis.dbsize();
    },
  };
} else {
  if (process.env.VERCEL) {
    console.error("⚠️  Aucune base Redis branchée : rien ne sera gardé. Branche Upstash dans l'onglet Storage de Vercel.");
  }
  const file = path.join(process.env.VERCEL ? "/tmp" : process.cwd(), ".data", "db.json");
  const vide = () => ({ cols: {}, bannis: [] });
  // Lecture : un fichier absent = base vide. Un fichier illisible n'est JAMAIS traité comme vide,
  // sinon la prochaine écriture effacerait tous les comptes : on réessaie, puis on refuse.
  const load = () => {
    for (let essai = 0; ; essai++) {
      let texte;
      try { texte = fs.readFileSync(file, "utf8"); } catch (e) { if (e.code === "ENOENT") return vide(); throw e; }
      try { return { ...vide(), ...JSON.parse(texte) }; } catch (e) {
        if (essai >= 4) throw new Error("Base locale illisible (" + file + ") : rien n'a été modifié.");
        const fin = Date.now() + 20; while (Date.now() < fin); // petite attente : une écriture est peut-être en cours
      }
    }
  };
  // Écriture atomique : on écrit un fichier temporaire complet puis on le renomme d'un coup.
  // Un autre serveur (ou OneDrive) ne peut donc jamais lire ni mélanger un fichier à moitié écrit.
  const save = (db) => {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const tmp = file + "." + process.pid + "." + Date.now() + "." + Math.random().toString(36).slice(2) + ".tmp";
    fs.writeFileSync(tmp, JSON.stringify(db));
    for (let essai = 0; ; essai++) {
      try { fs.renameSync(tmp, file); return; } catch (e) {
        // Sous Windows, le fichier peut être brièvement verrouillé (antivirus, OneDrive) : on réessaie.
        if (essai >= 9 || !["EPERM", "EACCES", "EBUSY"].includes(e.code)) { try { fs.unlinkSync(tmp); } catch {} throw e; }
        const fin = Date.now() + 25; while (Date.now() < fin);
      }
    }
  };
  const compteurs = new Map();
  store = {
    kind: "fichier",
    async get(col, id) { const db = load(); return (db.cols[col] || {})[id] ?? null; },
    async list(col) { const db = load(); return Object.entries(db.cols[col] || {}).map(([id, data]) => ({ id, data })); },
    async set(col, id, data) { const db = load(); (db.cols[col] ||= {})[id] = data; save(db); },
    async del(col, id) { const db = load(); if (db.cols[col]) delete db.cols[col][id]; save(db); },
    async hit(key, secondes) {
      const now = Date.now();
      let c = compteurs.get(key);
      if (!c || c.fin < now) c = { n: 0, fin: now + secondes * 1000 };
      c.n++;
      compteurs.set(key, c);
      return c.n;
    },
    async isBanned(id) { return load().bannis.includes(id); },
    async ban(id, oui) {
      const db = load();
      db.bannis = db.bannis.filter((b) => b !== id);
      if (oui) db.bannis.push(id);
      save(db);
    },
    async bannis() { return load().bannis; },
    async taille() { return Object.values(load().cols).reduce((s, c) => s + Object.keys(c).length, 0); },
  };
}

module.exports = store;
