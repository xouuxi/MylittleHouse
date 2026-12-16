// Proposition D : la grande page. Le tunnel, les calques au trait, puis des chapitres à lire.
import { ajuster, dessiner, emprise, preparer } from "./maison.js";

const PHASES = [["Tracer", 0, "Le plan à plat : murs, cotes et surfaces."], ["Élever", 0.26, "La feuille bascule, les murs montent."], ["Meubler", 0.5, "Les meubles se posent un à un."], ["Habiter", 0.76, "La matière arrive : chêne, terre cuite, sauge."]];

export function grande(D, o) {
  const { $, clamp, entre, calme, echapper, monte, toile, trait, contour, racine, arret } = o;
  const [x0, y0, x1, y1] = D.boite, lx = x1 - x0, ly = y1 - y0;
  const m = (v) => v.toFixed(2).replace(".", ",");

  const entete = (n, titre, texte) => `<header class="travees entete suit"><p class="petit" style="grid-column:1/3">Chapitre ${n}</p><h2 class="grand" style="grid-column:3/6">${monte(titre)}</h2><p class="note" style="grid-column:6/9">${texte}</p></header>`;

  const portes = Array.from({ length: 12 }, (_, i) => {
    const mots = [["Tracer", "Mesurer", "Aligner", "Couper"], ["Ouvrir", "Éclairer", "Traverser", "Voir"], ["Meubler", "Choisir", "Poser", "Composer"], ["Habiter", "Toucher", "Sentir", "Rester"]][i % 4];
    return `<div class="porte" style="transform:translateZ(${-i * 520 - 200}px)"><i></i><span class="face g">${mots[0]}</span><span class="face d">${mots[1]}</span><span class="face s">${mots[2]}</span><span class="face p">${mots[3]}</span></div>`;
  }).join("");

  const CALQUES = [
    ["La trame", "Avant le premier mur, il y a la grille. Un mètre par carreau : assez grande pour aller vite, assez fine pour qu'un lit ne déborde pas. Tout ce qui suit s'accroche à elle."],
    ["Les sols", "Une pièce, c'est d'abord une surface. Son nom dit ce qu'on y fait, sa forme dit comment on y circule. Dehors aussi : une terrasse se dessine comme un salon."],
    ["Les murs", "Deux mètres soixante de haut. Ils séparent, portent les tableaux, arrêtent le bruit. Retires-en un : la cuisine devient un lieu où l'on reste."],
    ["Les ouvertures", "Une fenêtre ne se pose pas au milieu par réflexe. On la place là où l'on veut regarder, et la porte là où l'on ne veut pas traverser le salon."],
    ["Les meubles", "Ils viennent en dernier et donnent l'échelle. Un plan vide paraît toujours trop grand ; meublé, il dit la vérité."],
  ];

  const MESURES = [
    [90, "Un passage", "La largeur pour marcher sans se tourner. En dessous de 70 cm, on se cogne."],
    [90, "Un plan de travail", "La hauteur courante d'une cuisine. Idéalement, dix centimètres sous ton coude."],
    [75, "Une table", "On y mange, on y dessine. La chaise qui va avec s'assoit autour de 45 cm."],
    [45, "Une assise", "Canapé, chaise, bord de lit : le corps aime toujours à peu près la même hauteur."],
    [40, "Canapé, table basse", "La distance pour poser sa tasse sans se lever, et passer les jambes."],
    [70, "Table, suspension", "De la table au bas de la lampe : elle éclaire les assiettes, pas les yeux."],
    [60, "Autour du lit", "De chaque côté, de quoi se lever et faire le lit sans acrobatie."],
    [105, "Un interrupteur", "La hauteur où la main tombe quand on entre, sans regarder."],
  ];

  const JOUR = [
    ["07:00", "La lumière entre à l'est", "C'est là qu'on met la chambre quand on veut se réveiller sans sonnerie, ou la table du petit déjeuner quand on aime prendre son temps."],
    ["10:00", "La table devient un bureau", "Perpendiculaire à la fenêtre : la lumière vient de côté, l'écran ne brille pas, et on lève les yeux vers dehors."],
    ["13:00", "La cuisine tourne", "Évier, plaques, frigo : trois points à portée de quelques pas. C'est le triangle d'activité, et il évite de traverser la pièce une casserole à la main."],
    ["17:00", "Le soleil descend à l'ouest", "Le salon prend la couleur du soir. Un fauteuil de trois quarts vers la fenêtre suffit à en faire un rendez-vous."],
    ["21:00", "On baisse les lampes", "Trois sources basses valent mieux qu'un plafonnier : une pour lire, une pour parler, une pour ne rien faire."],
    ["23:00", "La maison se tait", "Le meilleur plan est celui qu'on traverse dans le noir sans se cogner à rien."],
  ];

  const LEXIQUE = [
    ["Allège", "Le morceau de mur sous une fenêtre."], ["Calepinage", "Le dessin de la pose : carreaux, lames, joints."],
    ["Cloison", "Un mur qui sépare sans rien porter."], ["Cote", "Une mesure écrite sur le plan, avec ses deux repères."],
    ["Coupe", "La maison tranchée à la verticale, pour voir les hauteurs."], ["Élévation", "Une façade ou un mur dessiné de face, sans perspective."],
    ["Enfilade", "Des pièces qui s'ouvrent l'une sur l'autre, sur un même axe."], ["Imposte", "La partie vitrée au-dessus d'une porte."],
    ["Linteau", "La pièce qui franchit une ouverture et soutient le mur au-dessus."], ["Trémie", "Le trou laissé dans un plancher pour un escalier."],
    ["Trumeau", "Le pan de mur entre deux fenêtres."], ["Refend", "Un mur porteur à l'intérieur de la maison."],
  ];

  const REGLES = [
    ["1,618", "Le nombre d'or", "Un rectangle dont le long côté vaut 1,618 fois le court paraît posé, calme. Une bonne proportion pour un tapis ou une pièce à vivre."],
    ["183", "Le Modulor", "Le Corbusier a bâti ses mesures sur un corps de 1,83 m, bras levé à 2,26 m. La maison se mesure d'abord à quelqu'un."],
    ["60·30·10", "Les couleurs", "Soixante pour cent d'une teinte calme, trente d'une matière, dix d'un accent. Le rouge en petit carré, pas en mur."],
    ["⅔", "Le canapé et le mur", "Un meuble qui occupe environ les deux tiers de son mur paraît à sa place. Trop court il flotte, trop long il étouffe."],
  ];

  const QUESTIONS = [
    ["Faut-il savoir dessiner ?", "Non. Tu tires un rectangle, la pièce apparaît avec sa surface. Les portes et les fenêtres se posent d'un clic sur un mur."],
    ["Combien d'objets puis-je poser ?", "Le catalogue en compte plus de mille : assises, lits, cuisine, salle de bain, plantes, luminaires et un rayon Noël."],
    ["Qui voit mes plans ?", "Toi seul tant qu'un plan est privé. Si tu le rends public, il entre dans la galerie et les autres peuvent le visiter et l'aimer."],
    ["Puis-je garder une copie ?", "Oui : depuis le menu Plan, télécharge le fichier du plan ou une image PNG de la vue."],
  ];

  const manifeste = `Une maison n'est pas une liste de meubles. C'est une suite de gestes : entrer, poser ses clés, chercher la lumière, s'asseoir quelque part sans y penser. Dessiner un plan, c'est décider de ces gestes avant de les vivre. Ici tu traces à l'échelle, tu te trompes sans rien casser, et tu recommences jusqu'à ce que la pièce ait l'air d'avoir toujours été comme ça.`;

  const html = `
  <section class="scene b" data-nuit style="height:1100vh"><div class="colle"><div class="monde">${portes}</div>
    <div class="titre vu"><h1>${monte(`Entre, ${D.pseudo}.`)}</h1><p class="petit">Défile pour traverser ta maison</p></div>
    <div class="arrivee"><ol class="etapes">${PHASES.map(([nom], i) => `<li><b>0${i + 1}</b> ${nom}<i></i></li>`).join("")}</ol>
    <canvas role="img" aria-label="Le plan « ${echapper(D.nom)} » qui se dessine, s'élève, se meuble puis prend ses couleurs"></canvas>
    <div class="pied"><div><p class="grand">${echapper(D.nom)}</p><p class="petit etape"></p></div>
    <div class="g">${D.visiteur
      ? `<a class="action" href="/connexion.html?mode=inscription">Commencer <span>→</span></a><a class="action" href="/connexion.html">Se connecter <span>→</span></a>`
      : `<a class="action" href="${D.lien}">Continuer <span>→</span></a><a class="action" href="#plans">Mes plans <span>→</span></a>`}</div><p class="grand compte">0%</p></div></div></div></section>

  <section class="manifeste travees"><p class="petit" style="grid-column:1/3">Chapitre 01<br>Pourquoi dessiner</p>
    <p class="grand" style="grid-column:3/8">${manifeste.split(" ").map((w) => `<span>${w}</span>`).join(" ")}</p></section>

  <section class="scene calques" style="height:520vh"><div class="colle"><canvas role="img" aria-label="Le plan de ${echapper(D.nom)} séparé en calques"></canvas>
    <div class="recit"><p class="petit">Chapitre 02 · calque par calque</p>${CALQUES.map(([t, texte], i) => `<div class="pas"><h2 class="grand">0${i + 1} <br>${t}</h2><p>${texte}</p></div>`).join("")}</div>
    <div class="noms">${CALQUES.map(([t], i) => `<p class="nom">0${i + 1} · ${t}</p>`).join("")}</div></div></section>

  <section class="scene mesures" data-nuit style="height:460vh"><div class="colle"><div class="ruban">
    <div class="mesure ouverture"><p class="petit">Chapitre 03</p><h2 class="grand">Les mesures qui changent tout.</h2><p class="note">En centimètres. Des repères d'usage, pas des lois : ton corps a le dernier mot.</p></div>
    ${MESURES.map(([v, t, texte]) => `<div class="mesure"><p class="valeur">${v}</p><svg viewBox="0 0 300 40" aria-hidden="true"><path d="M2 20H${v * 2.6}M2 8V32M${v * 2.6} 8V32M-4 26l12-12M${v * 2.6 - 6} 26l12-12"/></svg><h3 class="grand">${t}</h3><p class="note">${texte}</p></div>`).join("")}
  </div></div></section>

  <div class="defile" aria-hidden="true"><p>Tracer · Mesurer · Ouvrir · Meubler · Habiter · Tracer · Mesurer</p><p>Trame · Cote · Coupe · Axe · Seuil · Lumière · Trame · Cote · Coupe</p></div>

  <section class="bloc">${entete("04", "Une journée dans un plan", "Un bon dessin se vérifie à toutes les heures. Voici la nôtre, inventée mais pas tant que ça.")}
    ${JOUR.map(([h, t, texte]) => `<article class="heure travees suit"><p class="valeur" style="grid-column:1/4">${h}</p><h3 class="grand" style="grid-column:4/6">${t}</h3><p class="note" style="grid-column:6/9">${texte}</p></article>`).join("")}</section>

  <section class="bloc" data-nuit>${entete("05", "Quatre règles, à plier", "On les apprend pour savoir quand les oublier.")}
    <div class="regles">${REGLES.map(([v, t, texte]) => `<article class="suit"><p class="valeur">${v}</p><h3 class="grand">${t}</h3><p class="note">${texte}</p></article>`).join("")}</div></section>

  <section class="bloc">${entete("06", "Parler comme un plan", "Douze mots que les architectes emploient sans prévenir.")}
    <dl class="lexique">${LEXIQUE.map(([t, d]) => `<div class="travees suit"><dt class="grand" style="grid-column:3/5">${t}</dt><dd style="grid-column:5/8">${d}</dd></div>`).join("")}</dl></section>`;

  // les cinq calques au trait, séparés
  function calques(cv, p) {
    const { x, W, H } = toile(cv);
    const petit = W < 700;
    const e = Math.min((W * (petit ? 0.8 : 0.42)) / ((lx + ly) * 0.866), (H * 0.34) / ((lx + ly) * 0.5));
    const ecart = entre(p, 0.03, 0.2) * (1 - entre(p, 0.9, 1)) * H * 0.14;
    const P = (a, b, z = 0, c = 0) => [W * (petit ? 0.5 : 0.52) + (a - x0 - lx / 2 - (b - y0 - ly / 2)) * 0.866 * e,
      H * (petit ? 0.46 : 0.56) + (a - x0 - lx / 2 + b - y0 - ly / 2) * 0.5 * e - z * e - (c - 2) * ecart];
    const actif = Math.min(4, Math.floor(clamp((p - 0.18) / 0.7) * 5));
    const calque = (i) => { x.globalAlpha = i === actif || ecart < 20 ? 1 : 0.2; x.lineWidth = i === actif ? 1.5 : 1; };
    calque(0); x.globalAlpha *= 0.45;
    for (let a = Math.floor(x0); a <= Math.ceil(x1); a++) trait(x, P(a, y0), P(a, y1));
    for (let b = Math.floor(y0); b <= Math.ceil(y1); b++) trait(x, P(x0, b), P(x1, b));
    calque(1); D.pieces.forEach((r) => contour(x, r.pts.map((q) => P(q[0], q[1], 0, 1))));
    calque(2); D.murs.forEach(([a, b]) => contour(x, [P(a[0], a[1], 0, 2), P(b[0], b[1], 0, 2), P(b[0], b[1], 2.4, 2), P(a[0], a[1], 2.4, 2)]));
    calque(3); D.trous.forEach(([a, b]) => contour(x, [P(a[0], a[1], 0.4, 3), P(b[0], b[1], 0.4, 3), P(b[0], b[1], 2.1, 3), P(a[0], a[1], 2.1, 3)]));
    calque(4); D.meubles.forEach((meuble) => { const bas = meuble.map((q) => P(q[0], q[1], 0, 4)), haut = meuble.map((q) => P(q[0], q[1], 0.6, 4)); contour(x, bas); contour(x, haut); bas.forEach((q, i) => trait(x, q, haut[i])); });
    x.lineWidth = 1; x.globalAlpha = 0.35; x.setLineDash([2, 4]);
    for (const [a, b] of [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]) trait(x, P(a, b, 0, 0), P(a, b, 0, 4));
    x.setLineDash([]);
    const scene = cv.closest(".scene");
    scene.querySelectorAll(".nom").forEach((n, i) => {
      const q = P(x1, y0, 0, i), y = q[1];
      n.style.top = `${y}px`; n.style.opacity = ecart > 20 && !petit ? (i === actif ? 1 : 0.35) : 0;
      if (ecart > 20 && !petit) { x.globalAlpha = i === actif ? 0.8 : 0.2; trait(x, q, [W * 0.8, y]); }
    });
    scene.querySelectorAll(".pas").forEach((el, i) => el.classList.toggle("actif", i === actif));
    x.globalAlpha = 1;
  }

  function monter() {
    const maison = preparer(D.plan);
    let souris = 0;
    addEventListener("pointermove", (e) => (souris = calme ? 0 : e.clientX / innerWidth - 0.5), { passive: true, signal: arret });
    let dessine = "";
    const voir = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && e.target.classList.add("vu")), { threshold: 0.15 });
    racine.querySelectorAll(".suit").forEach((el) => voir.observe(el));
    const tunnel = $(".scene.b"), eclate = $(".scene.calques"), mesures = $(".scene.mesures"), mots = [...document.querySelectorAll(".manifeste span")];
    const lisse = new Map();
    let avant = "";
    const part = (el) => { const r = el.getBoundingClientRect(); return { r, p: clamp(-r.top / Math.max(1, r.height - innerHeight)), vu: r.bottom > 0 && r.top < innerHeight }; };
    const doucement = (cle, p) => { let v = lisse.get(cle) ?? p; v = calme || Math.abs(p - v) < 0.0005 ? p : v + (p - v) * 0.12; lisse.set(cle, v); return v; };
    (function image() {
      if (arret.aborted) return;
      // la page s'inverse quand un chapitre sombre passe au milieu de l'écran
      const milieu = innerHeight / 2;
      const nuit = [...document.querySelectorAll("[data-nuit]")].some((s) => { const r = s.getBoundingClientRect(); return r.top < milieu && r.bottom > milieu; });
      document.documentElement.classList.toggle("nuit", nuit);
      const max = document.documentElement.scrollHeight - innerHeight;
      document.querySelector(".avance").style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
      const teinte = `${getComputedStyle(document.documentElement).color}|${innerWidth}x${innerHeight}`;

      const t = part(tunnel), q = doucement("t", t.p);
      if (t.vu) {
        // première partie : le tunnel ; ensuite, ton plan se construit
        // la caméra s'arrête pile sur le dernier rectangle, qui a la taille et la place de la maison à plat
        const u = clamp(q / 0.34), monde = $(".monde"), cam = entre(u, 0, 1) * (11 * 520 + 200), feuille = $(".arrivee canvas");
        const taille = maison ? emprise(feuille.clientWidth, feuille.clientHeight, maison) : { l: Math.min(innerWidth * 0.7, 900), h: Math.min(innerHeight * 0.66, 560) };
        monde.style.setProperty("--l", `${taille.l}px`);
        monde.style.setProperty("--h", `${taille.h}px`);
        monde.style.top = `${feuille.offsetTop + feuille.clientHeight / 2}px`;
        monde.style.transform = `translateZ(${cam}px) rotateZ(${(entre(u, 0.35, 0.65) - entre(u, 0.65, 0.95)) * 90}deg)`;
        [...monde.children].forEach((porte, i) => { const z = cam - i * 520 - 200; porte.style.opacity = z > 420 ? 0 : clamp(1 + (z + 500) / 1500); });
        // les mots du dernier rectangle s'effacent : il ne reste que son trait
        monde.lastElementChild.querySelectorAll(".face").forEach((face) => (face.style.opacity = 1 - entre(u, 0.8, 0.97)));
        const arrive = q > 0.338;
        tunnel.toggleAttribute("data-nuit", !arrive);
        $(".titre").style.opacity = 1 - entre(u, 0.02, 0.14);
        $(".arrivee").classList.toggle("la", arrive);
        const p = clamp((q - 0.37) / 0.6), cv = $(".arrivee canvas"), cle = `${p}|${souris}|${innerWidth}x${innerHeight}`;
        if (q > 0.3 && cle !== dessine && maison) {
          dessine = cle;
          const { x, W, Hc } = ajuster(cv);
          dessiner(x, W, Hc, maison, p, souris);
          const phase = PHASES.filter((f) => p >= f[1]).length - 1;
          document.querySelectorAll(".etapes li").forEach((li, i) => {
            const debut = PHASES[i][1], suite = PHASES[i + 1]?.[1] ?? 1;
            li.classList.toggle("actif", i === phase);
            li.lastElementChild.style.transform = `scaleX(${clamp((p - debut) / (suite - debut))})`;
          });
          $(".etape").textContent = PHASES[phase][2];
          $(".compte").textContent = `${Math.round(p * 100)}%`;
        }
      }
      // le manifeste s'encre mot après mot
      const zone = $(".manifeste").getBoundingClientRect(), lu = clamp((innerHeight * 0.85 - zone.top) / zone.height) * mots.length;
      mots.forEach((w, i) => (w.style.opacity = calme || i < lu ? 1 : 0.13));

      const c = part(eclate), qc = doucement("c", c.p), cle = `${qc}|${teinte}`;
      if (c.vu && cle !== avant) { avant = cle; calques($("canvas", eclate), qc); }

      const h = part(mesures), ruban = $(".ruban", mesures);
      if (h.vu) ruban.style.transform = `translateX(${-doucement("h", h.p) * Math.max(0, ruban.scrollWidth - innerWidth)}px)`;

      const d = $(".defile").getBoundingClientRect(), glisse = (innerHeight - d.top) * 0.6;
      document.querySelectorAll(".defile p").forEach((ligne, i) => (ligne.style.transform = `translateX(${i ? glisse - innerWidth : -glisse}px)`));
      requestAnimationFrame(image);
    })();
  }
  return { html, monter };
}
