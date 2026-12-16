// Extrait de public/app.js les dimensions des meubles (pour les dessins de l'accueil) : node outils/catalogue.js
const fs = require("fs");
const app = fs.readFileSync("public/app.js", "utf8");
const debuts = [...app.matchAll(/\{id:"([a-z0-9][a-z0-9_-]*)",name:/g)];
const n = "(\\d*\\.?\\d+)";
const sortie = {};
debuts.forEach((m, i) => {
  const bloc = app.slice(m.index, Math.min(m.index + 900, debuts[i + 1]?.index ?? app.length));
  const d = new RegExp(`w:${n},d:${n},h:${n}`).exec(bloc);
  if (d) sortie[m[1]] = [+d[1], +d[2], +d[3]];
});
fs.writeFileSync("web/src/lib/catalogue.json", JSON.stringify(sortie));
console.log(Object.keys(sortie).length, "meubles");
