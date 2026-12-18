// Calme l'éclat de la scène sous « Soir de Noël » et « Cosy orange » : le sol clair dépassait le seuil du halo (bloom)
// et noyait la maison dans du blanc. Seules les lampes et guirlandes brillent encore (app.js est un bundle sans source).
const fs = require("fs");
const fichier = require("path").join(__dirname, "../public/app.js");
let s = fs.readFileSync(fichier, "utf8");
const retouches = [
  ["exposure:1.18,glow:3,bloom:[.85,.84]", "exposure:1.05,glow:3,bloom:[.6,1.25]"],
  ["exposure:1.02,glow:2.2,bloom:[.45,.92]", "exposure:1,glow:2.2,bloom:[.45,1.15]"],
];
for (const [avant, apres] of retouches) {
  if (s.includes(avant)) { s = s.replace(avant, apres); console.log("fait :", avant); }
  else if (!s.includes(apres)) console.log("introuvable :", avant);
}
fs.writeFileSync(fichier, s);
