// Noms « architecte » des missions et des niveaux : node outils/noms-architecte.js
// À relancer si public/app.js est regénéré. Les identifiants des missions ne changent pas (rien n'est perdu).
const fs = require("fs");

const NIVEAUX = [
  ["Nouvel·le locataire", "Stagiaire d'agence"], ["Déco-curieux·se", "Dessinateur·rice"], ["Chineur·se", "Projeteur·se"],
  ["Home stylist", "Architecte d'intérieur"], ["Pro du cosy", "Chef·fe de projet"], ["Architecte d'intérieur", "Architecte DPLG"],
  ["Star de la déco", "Maître·sse d'œuvre"], ["Légende du cocooning", "Urbaniste"], ["Maître·sse du matcha 🍵", "Grand Prix matcha 🍵"],
  ["Icône cosy", "Bâtisseur·se de légende"],
];
const MISSIONS = [
  ["Première pièce", "Le premier trait"], ["Bonne nuit", "L'alcôve"], ["Esprit de Noël", "Installation d'hiver"],
  ["Ô beau sapin", "Point focal"], ["Ambiance cosy", "L'heure dorée"], ["Salle de bain complète", "La pièce d'eau"],
  ["Cuisine équipée", "Le triangle d'activité"], ["Main verte", "Façade végétale"], ["Pause matcha", "Pause de chantier"],
  ["Grand appart", "Grand programme"], ["Jardin d'hiver", "Paysage d'hiver"], ["Petit monde", "Échelle un demi"],
  ["Deux étages", "Élévation"], ["Décorateur·rice", "Second œuvre"], ["Pro de l'aménagement", "L'œuvre totale"],
  ["Portes ouvertes", "Vernissage"], ["Curieux·se", "Visite de chantier"], ["Cœur tendre", "Jury bienveillant"],
  ["Coup de cœur", "Prix du public"],
];
const TEXTES = [["défis réussis sur", "missions livrées sur"], ["Défis & niveau", "Carnet de chantier"], ["Défi réussi", "Mission livrée"], ["title:\"Défis et niveau\"", "title:\"Carnet de chantier\""], ["Réussis un défi", "Livre une mission"], ["chaque défi rapporte", "chaque mission rapporte"], ["Défis et niveau", "Carnet de chantier"], ["🏆 Défi réussi : ", "Mission livrée : "]];

function changer(fichier, remplacements) {
  let s = fs.readFileSync(fichier, "utf8");
  for (const [de, a] of remplacements) s = s.split(de).join(a);
  fs.writeFileSync(fichier, s);
}
// seulement à l'intérieur des listes, pour ne toucher à aucun autre texte du jeu ; du dernier niveau au premier
// (« Architecte d'intérieur » change de rang)
function titres(fichier) {
  let s = fs.readFileSync(fichier, "utf8");
  const debut = s.search(/NIVEAUX[^=]{0,30}=\s*\[\s*\[0,/), fin = s.indexOf("];", debut) > 0 && fichier.endsWith(".ts") ? s.indexOf("];", debut) + 2 : s.indexOf("]]", debut) + 2;
  if (debut < 0) throw new Error("niveaux introuvables dans " + fichier);
  let liste = s.slice(debut, fin);
  if (!liste.includes(NIVEAUX[0][0])) return; // déjà fait
  for (const [de, a] of [...NIVEAUX].reverse()) liste = liste.replace('"' + de + '"', () => '"' + a + '"');
  fs.writeFileSync(fichier, s.slice(0, debut) + liste + s.slice(fin));
}
["public/app.js", "public/site.js", "web/src/lib/niveau.ts"].forEach(titres);
changer("public/app.js", [...MISSIONS.map(([de, a]) => ['t:"' + de + '",d:', 't:"' + a + '",d:']), ...TEXTES]);
const app = fs.readFileSync("public/app.js", "utf8");
console.log(MISSIONS.filter(([, a]) => app.includes('t:"' + a + '",d:')).length + "/" + MISSIONS.length + " missions renommées");
