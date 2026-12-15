// Photo d'un plan : GET /api/photo?plan=<plan>&v=<version>
// L'image est mise en cache par le CDN de Vercel : elle ne coûte presque rien à servir.
const store = require("../lib/store");

module.exports = async (req, res) => {
  const q = req.query || {};
  const plan = String(q.plan || ""), id = String(q.id || "");
  const okPlan = /^p_[\w-]{6,30}$/.test(plan), okId = /^j_[\w-]{6,30}$/.test(id);
  if (req.method !== "GET" || (!okPlan && !okId)) return res.status(400).end();
  try {
    const d = okPlan ? await store.get("plans_photo", plan) : await store.get("galerie_photo", id);
    const m = d && /^data:image\/jpeg;base64,(.+)$/.exec(d.photo || "");
    if (!m) {
      res.setHeader("Cache-Control", "public, max-age=60");
      return res.status(404).end();
    }
    res.setHeader("Content-Type", "image/jpeg");
    res.setHeader("Cache-Control", "public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800");
    res.status(200).end(Buffer.from(m[1], "base64"));
  } catch (e) {
    console.error(e);
    res.status(500).end();
  }
};
