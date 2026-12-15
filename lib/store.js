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
      return Object.entries(all).map(([id, v]) => ({ id, data: parse(v) }));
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
  const load = () => {
    try { return { ...vide(), ...JSON.parse(fs.readFileSync(file, "utf8")) }; } catch { return vide(); }
  };
  const save = (db) => {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify(db));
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
