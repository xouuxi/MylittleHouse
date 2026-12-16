// Petit serveur local pour tester sans Vercel : npm run dev, puis http://localhost:3000
// Il imite Vercel : fichiers de public/, fonctions de api/, et en-têtes de sécurité de vercel.json.
const http = require("http");
const fs = require("fs");
const path = require("path");

const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".json": "application/json",
  ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".css": "text/css; charset=utf-8", ".txt": "text/plain; charset=utf-8",
};
const PUBLIC = path.join(__dirname, "public");
const config = JSON.parse(fs.readFileSync(path.join(__dirname, "vercel.json"), "utf8"));
const regles = (config.headers || []).map((h) => ({ re: new RegExp("^" + h.source + "$"), headers: h.headers }));

const MAX_CORPS = 4.5 * 1024 * 1024; // même limite que Vercel

http.createServer((req, res) => {
  const u = new URL(req.url, "http://localhost");
  for (const r of regles) if (r.re.test(u.pathname)) for (const h of r.headers) res.setHeader(h.key, h.value);

  const fn = /^\/api\/([\w-]+)$/.exec(u.pathname);
  if (fn) {
    const fichier = path.join(__dirname, "api", fn[1] + ".js");
    if (!fs.existsSync(fichier)) return res.writeHead(404).end();
    const handler = require(fichier);
    let raw = "", trop = false;
    req.setEncoding("utf8");
    req.on("data", (c) => { raw += c; if (raw.length > MAX_CORPS) { trop = true; req.destroy(); } });
    req.on("end", () => {
      if (trop) return res.writeHead(413).end();
      try { req.body = JSON.parse(raw || "{}"); } catch { req.body = {}; }
      req.query = Object.fromEntries(u.searchParams);
      res.status = (c) => ((res.statusCode = c), res);
      res.json = (o) => { res.setHeader("Content-Type", "application/json"); res.end(JSON.stringify(o)); };
      Promise.resolve(handler(req, res)).catch((e) => { console.error(e); res.statusCode = 500; res.end(); });
    });
    return;
  }

  let f = decodeURIComponent(u.pathname);
  // Comme vercel.json : la racine ouvre l'accueil.
  if (f === "/") return res.writeHead(307, { Location: "/profil.html" + u.search }).end();
  const p = path.join(PUBLIC, path.normalize(f));
  if (!p.startsWith(PUBLIC + path.sep)) return res.writeHead(403).end();
  fs.readFile(p, (e, b) => {
    if (e) return res.writeHead(404).end("introuvable");
    res.writeHead(200, { "Content-Type": TYPES[path.extname(p)] || "application/octet-stream" });
    res.end(b);
  });
}).listen(process.env.PORT || 3000, () => console.log("My little house → http://localhost:" + (process.env.PORT || 3000)));
