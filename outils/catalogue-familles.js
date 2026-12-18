// Range le catalogue de l'éditeur en familles, titre le volet d'accueil et traduit les restes d'anglais (app.js est un bundle sans source).
// Remplacements exacts, sans effet si déjà faits. À relancer après les autres outils si app.js est regénéré.
const fs = require("fs");
const fichier = require("path").join(__dirname, "../public/app.js");
let s = fs.readFileSync(fichier, "utf8");

const familles = [
  ["Pièces de vie", ["sejour", "lounge", "chambre", "kitchen", "bain"]],
  ["Mobilier", ["seating", "storage"]],
  ["Décoration", ["decor", "lighting", "plants", "noel"]],
  ["Travail", ["desks", "accessories", "tech", "meeting", "pods", "reception", "lab"]],
  ["Dehors & détente", ["outdoor", "play", "wellness"]],
  ["Bâti & chantier", ["fixtures", "moving"]],
];
const tuile = 'v("button",{type:"button",id:"cat-"+n.id,class:"cat-tile",onClick:()=>w0({cat:n.id}),children:[v(h3,{type:SP[n.id]}),v("span",{class:"card-n",children:n.name}),v("span",{class:"card-s",children:Ft(Bv[n.id],"objet")})]},n.id)';

const retouches = [
  ['title:"Crée ton appartement en 3D"', 'title:"Un nouveau plan"'],
  ['kind:"ghost",title:"Close",onClick:a', 'kind:"ghost",title:"Fermer",onClick:a'],
  [`ks.filter(n=>Bv[n.id]).map(n=>${tuile})`,
   `${JSON.stringify(familles)}.flatMap(([f,ids])=>[v("h4",{class:"cat-famille",children:f},f),...ids.map(i=>ks.find(n=>n.id===i)).filter(n=>n&&Bv[n.id]).map(n=>${tuile})])`],
  ['children:"‹ All categories"', 'children:"‹ Toutes les catégories"'],
  ['"Recently placed":', '"Posés récemment":'],
  ['children:"Recently placed"', 'children:"Posés récemment"'],
  ['"Clear search"', '"Effacer la recherche"'],
  ['t.mount==="wall"?" · wall":t.mount==="ceiling"?" · ceiling":t.mount==="surface"?" · on a surface":""', 't.mount==="wall"?" · au mur":t.mount==="ceiling"?" · au plafond":t.mount==="surface"?" · à poser sur un meuble":""'],
];
for (const [avant, apres] of retouches) {
  if (s.includes(apres)) continue;
  if (!s.includes(avant)) { console.error("introuvable :", avant.slice(0, 80)); process.exitCode = 1; continue; }
  s = s.split(avant).join(apres);
}
fs.writeFileSync(fichier, s);
