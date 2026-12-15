// Petit serveur local pour tester sans Vercel : npm run dev, puis http://localhost:3000
const http = require("http");
const fs = require("fs");
const path = require("path");
const handler = require("./api/db");
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".json": "application/json", ".png": "image/png", ".css": "text/css" };
http.createServer((req, res) => {
  if (req.url.startsWith("/api/db")) {
    let raw = "";
    req.on("data", (c) => (raw += c));
    req.on("end", () => {
      try { req.body = JSON.parse(raw || "{}"); } catch { req.body = {}; }
      res.status = (c) => ((res.statusCode = c), res);
      res.json = (o) => { res.setHeader("Content-Type", "application/json"); res.end(JSON.stringify(o)); };
      handler(req, res);
    });
    return;
  }
  let f = decodeURIComponent(req.url.split("?")[0]);
  if (f === "/") f = "/index.html";
  const p = path.join(__dirname, "public", path.normalize(f));
  if (!p.startsWith(path.join(__dirname, "public"))) return res.writeHead(403).end();
  fs.readFile(p, (e, b) => {
    if (e) return res.writeHead(404).end("introuvable");
    res.writeHead(200, { "Content-Type": TYPES[path.extname(p)] || "application/octet-stream" });
    res.end(b);
  });
}).listen(process.env.PORT || 3000, () => console.log("Mon appart cosy → http://localhost:" + (process.env.PORT || 3000)));
