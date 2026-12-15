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
  store = {
    kind: "redis",
    async get(col, id) {
      const v = await redis.hget("col:" + col, id);
      return v == null ? null : JSON.parse(v);
    },
    async list(col) {
      const all = (await redis.hgetall("col:" + col)) || {};
      return Object.entries(all).map(([id, v]) => ({ id, data: typeof v === "string" ? JSON.parse(v) : v }));
    },
    async set(col, id, data) {
      await redis.hset("col:" + col, { [id]: JSON.stringify(data) });
    },
    async del(col, id) {
      await redis.hdel("col:" + col, id);
    },
    async getToken(id) {
      return await redis.get("tok:" + id);
    },
    async setToken(id, hash) {
      await redis.set("tok:" + id, hash);
    },
  };
} else {
  const file = path.join(process.env.VERCEL ? "/tmp" : process.cwd(), ".data", "db.json");
  const load = () => {
    try { return JSON.parse(fs.readFileSync(file, "utf8")); } catch { return { cols: {}, tokens: {} }; }
  };
  const save = (db) => {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify(db));
  };
  store = {
    kind: "fichier",
    async get(col, id) { const db = load(); return (db.cols[col] || {})[id] ?? null; },
    async list(col) { const db = load(); return Object.entries(db.cols[col] || {}).map(([id, data]) => ({ id, data })); },
    async set(col, id, data) { const db = load(); (db.cols[col] ||= {})[id] = data; save(db); },
    async del(col, id) { const db = load(); if (db.cols[col]) delete db.cols[col][id]; save(db); },
    async getToken(id) { return load().tokens[id] ?? null; },
    async setToken(id, hash) { const db = load(); db.tokens[id] = hash; save(db); },
  };
}

module.exports = store;
