// Éditeur plus fluide et précis (app.js est un bundle sans source) :
//  - pendant un mouvement de caméra, l'occlusion ambiante (la plus coûteuse) est coupée, puis rétablie dès l'arrêt ;
//  - zoom beaucoup plus proche (jusqu'à 0,7 m) avec le plan proche de la caméra qui suit, pour voir une tasse ;
//  - le zoom se centre sur l'objet sous le curseur (le dessus de la table), pas sur le sol ;
//  - un petit objet se pose sur la surface visée (dessus de table), et le pas se resserre quand on zoome (1 cm de près).
const fs = require("fs");
const fichier = require("path").join(__dirname, "../public/app.js");
let s = fs.readFileSync(fichier, "utf8");
const retouches = [
  ["window.__s3=this,", ""],
  [
    "this._dirty=!1,this.render(),this.onFrame&&this.onFrame(s||this._wallsMoving)",
    "this._dirty=!1,this._fast=!!(s||this._wallsMoving),this.render(),this._fast&&(clearTimeout(this._settle),this._settle=setTimeout(()=>this.invalidate(),160)),this.onFrame&&this.onFrame(s||this._wallsMoving)",
  ],
  ["this.gtao.enabled=!0,this.lens", "this.gtao.enabled=!this._fast,this.lens"],
  ["n=Math.max(2.5,Math.min(420,o.dist*e))", "n=Math.max(.7,Math.min(420,o.dist*e))"],
  ["this.camera.near=Math.max(.2,e.dist*.02)", "this.camera.near=Math.max(.03,e.dist*.02)"],
  ["s=a!=null?this.screenToFloor(a,r):null,n=Math.max(.7", "s=a!=null?this._anchor(a,r):null,n=Math.max(.7"],
  // Hauteur de visée (ty) : en zoomant sur un dessus de table, la caméra se relève avec lui au lieu de passer dessous.
  [
    "this.camera.position.set(e.tx+e.dist*a*Math.sin(e.azim),e.dist*r,e.tz+e.dist*a*Math.cos(e.azim)),this.camera.lookAt(e.tx,.6,e.tz)",
    "this._w=Math.max(0,Math.min(1,(12-e.dist)/4)),this._ty=.6+((e.ty==null?.6:e.ty)-.6)*this._w,this.camera.position.set(e.tx+e.dist*a*Math.sin(e.azim),this._ty-.6+.6*this._w+e.dist*r,e.tz+e.dist*a*Math.cos(e.azim)),this.camera.lookAt(e.tx,this._ty,e.tz)",
  ],
  ['for(let n of["tx","tz","azim","polar","dist"])', 'for(let n of["tx","tz","azim","polar","dist","ty"])'],
  [
    "o.tx=s[0]+(o.tx-s[0])*i,o.tz=s[1]+(o.tz-s[1])*i,this._clampTarget()",
    "o.tx=s[0]+(o.tx-s[0])*i,o.tz=s[1]+(o.tz-s[1])*i,this._clampTarget(),this.cam.ty==null&&(this.cam.ty=.6),o.ty==null&&(o.ty=.6),o.ty=i<1&&s[2]!=null?o.ty+(s[2]-o.ty)*(1-i):.6+(o.ty-.6)*(i>1?1/i:1)",
  ],
  // Résolution adaptative : si l'ordinateur n'arrive pas à tenir ~40 images/s pendant un mouvement, le rendu passe à 1 pixel d'écran.
  [
    'o==="low"?1:o==="ultra"?2.5:2),this.renderer.setPixelRatio(this.dpr)',
    'o==="low"?1:o==="ultra"?2.5:this._cap||2),this.renderer.setPixelRatio(this.dpr)',
  ],
  [
    "this._fast=!!(s||this._wallsMoving),this.render(),",
    "this._fast=!!(s||this._wallsMoving),this._fast&&a>.001&&(this._ema=(this._ema||.016)*.9+a*.1,this._ema>.027&&!this._cap&&this.dpr>1&&(this._cap=1,this.resize(this.w,this.h,!0))),this.render(),",
  ],
  [
    "_clampTarget(){",
    "_anchor(e,a){let r=this.pick(e,a);if(r.item&&r.itemT!=null){let o=this.ray.ray;let d0=I0.get(r.item.type),h=d0&&d0.surface?(r.item.y||0)+d0.surface:o.origin.y+o.direction.y*r.itemT,t=d0&&d0.surface&&Math.abs(o.direction.y)>1e-4?(h-o.origin.y)/o.direction.y:r.itemT;return[o.origin.x+o.direction.x*t,o.origin.z+o.direction.z*t,h]}return this.screenToFloor(e,a)}_clampTarget(){",
  ],
  ['i={pk:o,point:o.point,kind:"none"};', 'i=(this._pk=o,{pk:o,point:o.point,kind:"none"});'],
  [
    "poseFor(e,a,r){let o=I0.get(e.type);if(!o)return null;",
    'poseFor(e,a,r){let o=I0.get(e.type);if(!o)return null;if(o.mount==="surface"&&this.stage.is3d&&this._pk&&this._pk.item&&this._pk.itemT!=null){let q=this.stage.view.ray.ray,t=this._pk.itemT,it=this._pk.item,d0=I0.get(it.type);if(d0&&d0.surface&&Math.abs(q.direction.y)>1e-4){let t2=((it.y||0)+d0.surface-q.origin.y)/q.direction.y;t2>0&&(t=t2)}a=[q.origin.x+q.direction.x*t,q.origin.z+q.direction.z*t]}',
  ],
  [
    "i||(r=nr(r,.05),o=nr(o,.05))",
    "i||(r=nr(r,(this.view.cam||{dist:99}).dist<4?.01:(this.view.cam||{dist:99}).dist<9?.02:.05),o=nr(o,(this.view.cam||{dist:99}).dist<4?.01:(this.view.cam||{dist:99}).dist<9?.02:.05))",
  ],
  // Les tables de salle à manger n'avaient pas de hauteur de plateau : on peut maintenant y poser des objets.
  ...["sej-table-4", "sej-table-6", "sej-table-ronde"].map((id) => [`{id:"${id}",name:`, `{id:"${id}",surface:.76,name:`]),
];
for (const [avant, apres] of retouches) {
  if (s.includes(apres)) continue;
  if (s.includes(avant)) { s = s.replace(avant, apres); console.log("fait :", avant.slice(0, 50)); }
  else console.log("introuvable :", avant.slice(0, 60));
}
fs.writeFileSync(fichier, s);
