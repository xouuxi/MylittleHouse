// Branche public/precision.js sur l'éditeur et ajoute les champs de cotes (app.js est un bundle sans source).
// Remplacements exacts, sans effet si déjà faits. À relancer après les autres outils si app.js est regénéré.
const fs = require("fs");
const fichier = require("path").join(__dirname, "../public/app.js");
let s = fs.readFileSync(fichier, "utf8");

const champ = (label, valeur, commit) => `v(De,{label:"${label}",children:v(Ga,{value:${valeur},onCommit:${commit}})})`;
const cote = (axe, depart) => `q=>{let y=Pm(q,a);y>=.5&&r(_=>{_.pts=_.pts.map(z=>{let k=z.slice();k[${axe}]>s.${depart}+.001&&(k[${axe}]=Math.round((s.${depart}+y)*1e3)/1e3);return k});for(let o of _.openings||[]){let A=_.pts[o.edge],B=_.pts[(o.edge+1)%_.pts.length];o.t=Math.min(o.t,Math.max(.4,Math.hypot(B[0]-A[0],B[1]-A[1])-.5))}})}`;
const position = (cle) => `q=>{let y=parseFloat(String(q).replace(",","."));isFinite(y)&&l(f=>{f.${cle}=Math.round(y*1e3)/1e3})}`;
const nom = 'v(De,{label:"Nom",children:v(Ga,{id:"room-name",value:t.name,onCommit:w=>r(y=>{y.name=w.trim()||y.name})})}),!e&&v(wt,{children:[';

// [avant, après, marque qui prouve que c'est déjà fait]
const retouches = [
  // la page voit l'état de l'éditeur, et passe devant ses touches
  ['window.addEventListener("keydown",a=>this.onKey(a)),', 'window.__esq={ctl:this,get U(){return U},w0,Fe,objets:()=>ga(),pieces:()=>Qe,ouvertures:()=>as},window.addEventListener("keydown",a=>this.onKey(a)),', "window.__esq="],
  ['return}let o=U.ui,s=e.ctrlKey||e.metaKey,n=e.key.toLowerCase();if(e.code==="Space")', 'return}if(window.esqTouche&&window.esqTouche(e))return;let o=U.ui,s=e.ctrlKey||e.metaKey,n=e.key.toLowerCase();if(e.code==="Space")', "window.esqTouche"],
  // le pas de la grille se choisit
  ['r1=(t,e)=>t==="metric"?e?.01:.1:', 'r1=(t,e)=>t==="metric"?e?.01:window.esqPas||.1:', "window.esqPas"],
  // le catalogue reste rangé tant qu'on ne le demande pas
  ['quality:"high",lens:!0,panel:!0,', 'quality:"high",lens:!0,panel:!1,', 'lens:!0,panel:!1,'],
  // cotes exactes d'une pièce rectangulaire
  [nom, nom + "h&&" + champ("Largeur", "Ke(s.w,a)", cote(0, "x0")) + ",h&&" + champ("Profondeur", "Ke(s.d,a)", cote(1, "z0")) + ",", 'label:"Profondeur"'],
  // position et angle exacts d'un objet
  ['!e&&s&&v(wt,{children:[c&&v(De,{label:"Couleur"', `!e&&s&&v(wt,{children:[v("div",{class:"champs-3",children:[${champ("X (m)", "String(Math.round(n.x*100)/100)", position("x"))},${champ("Y (m)", "String(Math.round(n.z*100)/100)", position("z"))},${champ("Angle (°)", "String(n.r||0)", position("r"))}]}),c&&v(De,{label:"Couleur"`, 'class:"champs-3"'],
  // l'aide ouvre la liste des raccourcis ; le guide pas à pas n'existe plus
  ['onClick:()=>w0({modal:{kind:"keys"}}),children:"Touches et souris"', 'onClick:()=>window.esqAide(),children:"Raccourcis clavier"', 'children:"Raccourcis clavier"'],
  ['v(os,{icon:"check",onClick:()=>{t.guideOpen=!0,Tr(),w0({})},children:"Pour commencer"}),', '', 'title:"Aide",right:!0'],
  ['v(Lw,{icon:"help",title:"Help",right:!0,', 'v(Lw,{icon:"help",title:"Aide",right:!0,', 'title:"Aide",right:!0'],
  ['children:t.mode==="layout"?"Furniture":', 'children:t.mode==="layout"?"Catalogue":', 'children:t.mode==="layout"?"Catalogue":'],
  // la cote du haut ne passe pas sous les outils
  ['(this.h-(this.w<700?150:200))/(a.d+1)', '(this.h-(this.w<700?190:250))/(a.d+1)', '(this.w<700?190:250)'],
  // restes d'anglais
  ...[["Turn left (Q)", "Tourner à gauche (Q)"], ["Turn right (E)", "Tourner à droite (E)"], ["Zoom out (-)", "Dézoomer (-)"], ["Zoom in (+)", "Zoomer (+)"], ["Fit the floor (F)", "Tout voir (F)"],
    ["Plan view (2)", "Plan (2)"], ["Model view (3)", "Maquette (3)"], ["View options", "Affichage (U)"], ["Undo (Ctrl+Z)", "Annuler (Ctrl+Z)"], ["Redo (Ctrl+Shift+Z)", "Rétablir (Ctrl+Maj+Z)"],
    ["Turn left (Shift+R)", "Tourner à gauche (Maj+R)"], ["Duplicate (Ctrl+D)", "Dupliquer (Ctrl+D)"]].map(([a, b]) => [`"${a}"`, `"${b}"`, `"${b}"`]),
  ...[["Left", "Gauche"], ["Centre", "Centre"], ["Right", "Droite"], ["Top", "Haut"], ["Middle", "Milieu"], ["Bottom", "Bas"], ["Space across", "Répartir ↔"], ["Space down", "Répartir ↕"]]
    .filter(([a, b]) => a !== b).map(([a, b]) => [`children:"${a}"})`, `children:"${b}"})`, `children:"${b}"})`]),
  ['Ke(i.h,r)," high"', 'Ke(i.h,r)," de haut"', '" de haut"'],
];
for (const [avant, apres, marque] of retouches) {
  if (s.includes(marque)) continue;
  if (!s.includes(avant)) { console.error("introuvable :", avant.slice(0, 90)); process.exitCode = 1; continue; }
  s = s.split(avant).join(apres);
}
fs.writeFileSync(fichier, s);
