// Retouches de app.js (bundle sans source) pour le dessin d'architecte : remplacements exacts, sans effet si déjà faits.
// À relancer si app.js est regénéré : node outils/plan-architecte.js
const fs = require("fs");
const fichier = require("path").join(__dirname, "../public/app.js");
let s = fs.readFileSync(fichier, "utf8");

const retouches = [
  // feuille : plus d'ombre portée, un cadre au trait
  ['a.shadowColor="rgba(20,30,40,.18)",a.shadowBlur=24,a.shadowOffsetY=6,a.fillRect(u[0],u[1],h[0]-u[0],h[1]-u[1]),', 'a.fillRect(u[0],u[1],h[0]-u[0],h[1]-u[1]),a.lineWidth=1,a.strokeStyle=r.grid2,a.strokeRect(u[0],u[1],h[0]-u[0],h[1]-u[1]),'],
  // pièces blanches, sans teinte
  ['a.fillStyle=r.dark?EI(w.tint,"#0c1414",.8):w.tint,a.fill()', 'a.fillStyle=r.dark?EI(w.tint,"#0c1414",.8):r.paper,a.fill()'],
  // mobilier dessiné au trait (fond de la feuille)
  ["{simple:l/this.dpr<26})", "{simple:l/this.dpr<26,fond:this.theme.paper})"],
  ["t.closePath(),t.fillStyle=MI(i,a),", "t.closePath(),t.fillStyle=s.fond||MI(i,a),"],
  // cotes, nord, échelle et cartouche après le dessin
  ["a.setLineDash([]))}}drawWall(e,a,r,o,s){", "a.setLineDash([]))}window.planArchi&&window.planArchi(a,{floor:l,bounds:this.bounds,p:n,echelle:o,w:this.w,h:this.h})}drawWall(e,a,r,o,s){"],
  // étiquettes en Helvetica, angles droits
  ['var tu=\'"Figtree", system-ui, sans-serif\';', 'var tu=\'"Helvetica Neue", "Inter Tight", Arial, sans-serif\';'],
  ["t.roundRect(Q,m0,V,$,L.r||7)", "t.rect(Q,m0,V,$)"],
  // table de la 3D : claire, quadrillée à l'encre
  ['new Ba({color:"#2d5f56",roughness:.82,metalness:0})', 'new Yo({color:"#dedede",toneMapped:!1})'],
  // cadrage : de la place autour du plan pour les cotes et les outils
  ["(this.w-80)/(a.w+2),(this.h-120)/(a.d+2)", "(this.w-(this.w<700?110:200))/(a.w+1),(this.h-(this.w<700?150:200))/(a.d+1)"],
  ["vec3(0.86, 0.95, 0.9), (g1 * 0.07 + g5 * 0.16) * fade)", "vec3(0.05), (g1 * 0.14 + g5 * 0.34) * fade)"],
  // pas d'émoji dans les noms de rayon et de modèle
  ['name:"Noël ✨"}', 'name:"Noël"}'],
  ['name:"🎄 Mon appart de Noël"', 'name:"Mon appart de Noël"'],
  ['name:"🏠 L\'appart d\'Axelle"', 'name:"L\'appart d\'Axelle"'],
];

for (const [avant, apres] of retouches) {
  if (s.includes(apres)) continue;
  if (s.split(avant).length !== 2) throw new Error("introuvable ou en double : " + avant);
  s = s.replace(avant, () => apres);
}
fs.writeFileSync(fichier, s);
console.log("app.js : dessin d'architecte en place");
