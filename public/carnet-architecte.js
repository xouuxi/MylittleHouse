// Le carnet de chantier : une leçon d'architecte par niveau, ajoutée sous les missions de l'éditeur.
// Repères d'usage courants, pour concevoir ; ils ne remplacent pas les normes d'un vrai chantier.
(function () {
  "use strict";
  var LECONS = [
    ["Observer avant de dessiner", "Le terrain et le programme", [
      ["Qui habite ?", "Note combien de personnes, leurs horaires, qui télétravaille, les animaux. Le plan répond à une vie, pas à une surface."],
      ["Liste des besoins", "Pièces indispensables, pièces rêvées, ce qu'il faut ranger (vélos, skis, linge, papiers). Classe par priorité avant de tracer."],
      ["Où est le nord ?", "Sans orientation, pas de bon plan. Repère le lever, le midi et le coucher du soleil avant de poser la moindre pièce."],
      ["Les voisins et la vue", "D'où vient le bruit, qu'a-t-on envie de regarder, où se sent-on observé ? Ouvre vers le beau, ferme vers le reste."],
      ["Les points fixes", "Arrivées d'eau, évacuations, murs porteurs, escalier : ils coûtent cher à déplacer. Dessine autour d'eux."],
      ["Le budget", "Une maison compacte coûte moins qu'une maison découpée. Garde 10 % de réserve pour les imprévus."],
    ]],
    ["La lumière", "Orienter les pièces", [
      ["Est : le matin", "Chambres et table du petit déjeuner. Le soleil bas réveille sans surchauffer."],
      ["Sud : la journée", "Séjour et pièces où l'on reste. En hiver le soleil entre loin ; en été un débord de toit ou un store le coupe."],
      ["Ouest : le soir", "Belle lumière dorée, mais chaude l'été. Prévois des protections extérieures."],
      ["Nord : constante", "Lumière douce et régulière : bureau, atelier, ou les pièces de service (entrée, buanderie, cellier)."],
      ["Surface vitrée", "Repère : au moins 1/10 de la surface au sol en fenêtres ; vers 1/6, la pièce devient vraiment claire."],
      ["Deux côtés", "Une pièce éclairée par deux façades n'éblouit pas et se ventile toute seule."],
      ["Profondeur", "La lumière du jour porte à environ deux fois la hauteur du haut de la fenêtre. Au-delà, il fait sombre."],
      ["Protéger dehors", "Un store extérieur arrête la chaleur avant la vitre : bien plus efficace qu'un rideau."],
    ]],
    ["La circulation", "Aller d'une pièce à l'autre", [
      ["Passages", "90 cm pour marcher à l'aise, 70 cm au strict minimum, 120 cm pour se croiser."],
      ["Portes", "80 à 90 cm de large. Elles ne doivent pas cogner un meuble ni une autre porte."],
      ["Pas de couloir inutile", "Chaque mètre de couloir est un mètre de moins pour vivre. Élargis-le en bibliothèque s'il est nécessaire."],
      ["L'entrée", "Un vrai sas : poser les clés, s'asseoir pour les chaussures, pendre les manteaux, ne pas tout voir du salon."],
      ["Ne pas traverser", "Le chemin entre deux pièces ne doit pas couper le canapé de la télé ni la cuisine au travail."],
      ["Accessibilité", "Un cercle d'environ 1,50 m libre permet de faire demi-tour en fauteuil. Pense à plus tard : seuils plats, douche de plain-pied."],
      ["Escaliers", "Deux hauteurs de marche + un giron = 60 à 64 cm. Confortable : 17 cm de haut, 28 cm de profondeur."],
    ]],
    ["Les proportions", "Donner la bonne taille", [
      ["Jour et nuit", "Sépare les pièces bruyantes (séjour, cuisine) des pièces calmes (chambres). Un rangement entre les deux isole très bien."],
      ["Chambre", "9 m² au minimum, 12 à 14 m² confortable pour deux, avec 60 cm libres autour du lit."],
      ["Séjour", "Compte 20 à 30 m² avec le coin repas. Une forme proche de 1 × 1,6 se meuble mieux qu'un long couloir."],
      ["Hauteur", "2,40 m est courant ; 2,60 m et plus change tout. Une grande pièce basse paraît écrasée."],
      ["Le nombre d'or", "Un rectangle de rapport 1,618 paraît calme et posé."],
      ["La trame", "Aligne murs et ouvertures sur une grille régulière : moins de découpes, un plan plus clair."],
      ["L'axe", "Une fenêtre dans l'axe d'une porte agrandit la pièce : le regard file jusqu'à dehors."],
    ]],
    ["La cuisine", "Cuisiner sans courir", [
      ["Le triangle", "Évier, plaques, frigo : la somme des trois trajets entre 4 et 7 m."],
      ["L'ordre", "Frigo, évier, préparation, cuisson : dans le sens de la recette."],
      ["Plan de travail", "90 cm de haut, au moins 60 cm libres d'un seul tenant entre évier et plaques."],
      ["Passages", "1,00 à 1,20 m entre deux rangées, pour ouvrir un four ou un lave-vaisselle."],
      ["Hotte", "Environ 65 cm au-dessus des plaques, évacuée dehors si possible."],
      ["Sécurité", "Pas de plaques sous une fenêtre qui s'ouvre, ni au bord d'un passage."],
      ["Ranger près du geste", "Casseroles près des plaques, assiettes près du lave-vaisselle, épices à portée de main."],
    ]],
    ["Les pièces d'eau et le repos", "Salle de bain et chambre", [
      ["Regrouper l'eau", "Cuisine, bain et WC proches ou superposés : tuyaux courts, moins de bruit, moins cher."],
      ["Devant chaque appareil", "Au moins 60 à 70 cm libres devant lavabo, WC et douche."],
      ["Douche", "90 × 90 cm au minimum, 90 × 120 cm agréable."],
      ["Ventiler", "Fenêtre ou extraction mécanique, sinon moisissures. L'humidité idéale est entre 40 et 60 %."],
      ["Électricité et eau", "Aucune prise au bord de la douche ou de la baignoire : des volumes de sécurité l'interdisent."],
      ["Le lit", "La tête contre un mur plein, avec la porte en vue mais pas dans l'axe."],
      ["Température", "Vers 17 à 18 °C pour dormir, 20 °C au séjour."],
    ]],
    ["La technique", "Chaleur, air et bruit", [
      ["Compacité", "Moins de façades et de recoins, moins de pertes de chaleur."],
      ["Isoler", "Toit d'abord, puis murs, fenêtres et sol. Une isolation continue évite les ponts thermiques."],
      ["Inertie", "Dalle, brique ou pierre au soleil stockent la chaleur le jour et la rendent la nuit."],
      ["Ventiler la nuit", "Deux ouvertures opposées créent un courant d'air qui rafraîchit la maison en été."],
      ["Renouveler l'air", "Aérer 5 à 10 minutes en grand plusieurs fois par jour, ou installer une ventilation double flux."],
      ["Acoustique", "Pièces calmes loin de la rue et de l'escalier ; tapis, rideaux et livres cassent l'écho."],
      ["Structure", "On ne retire pas un mur porteur sans ingénieur. Superpose les murs d'un étage à l'autre."],
    ]],
    ["L'éclairage et les prises", "Prévoir avant de meubler", [
      ["Trois couches", "Ambiance (générale), travail (ciblée), accent (mettre en valeur). Jamais un seul plafonnier."],
      ["Couleur de la lumière", "2700 K le soir et dans les chambres, 3000 à 4000 K pour cuisiner et travailler."],
      ["Intensité", "Environ 100 à 200 lux pour circuler, 300 à 500 lux sur un plan de travail ou un bureau."],
      ["Interrupteurs", "Vers 105 cm, côté poignée. Un va-et-vient en haut et en bas de l'escalier et aux deux bouts d'un couloir."],
      ["Prises", "Dessine les meubles d'abord : prises de chaque côté du lit, au bureau, sur le plan de travail, dans l'entrée."],
      ["Suspension", "Le bas de la lampe environ 70 cm au-dessus de la table."],
      ["Écran", "Perpendiculaire à la fenêtre : ni reflet, ni contre-jour."],
    ]],
    ["Les matières et les couleurs", "Rendre la maison belle", [
      ["60 · 30 · 10", "Une teinte calme dominante, une matière secondaire, un accent."],
      ["Trois matières", "Par exemple bois, textile, pierre. Au-delà, l'œil se fatigue."],
      ["Un sol continu", "Le même sol d'une pièce à l'autre agrandit l'espace."],
      ["Clair et sombre", "Un plafond clair élève ; un mur sombre au fond donne de la profondeur."],
      ["Le vide", "Laisse des murs nus et du sol libre. Le vide fait partie du dessin."],
      ["Échelle", "Un grand tapis sous les pieds des meubles vaut mieux qu'un petit au milieu."],
      ["Vieillir", "Choisis des matériaux réparables qui se patinent : bois massif, lin, terre cuite."],
      ["Le vivant", "Des plantes près de la lumière, une vue sur un arbre : on se sent mieux."],
    ]],
    ["La maison entière", "Vérifier comme un architecte", [
      ["Une journée", "Parcours ton plan du réveil au coucher : où poses-tu tes affaires, qui gêne qui ?"],
      ["Quatre saisons", "Soleil bas l'hiver, haut l'été : les protections sont-elles là ?"],
      ["Dans dix ans", "Une chambre peut-elle devenir bureau ? Peut-on vivre au rez-de-chaussée ?"],
      ["Rangement", "Compte environ 10 % de la surface en rangements fermés."],
      ["Dedans et dehors", "La terrasse prolonge la pièce où l'on mange, au même niveau si possible."],
      ["Sécurité", "Détecteurs de fumée, garde-corps d'environ 1 m, fenêtres d'enfant sécurisées, sortie évidente."],
      ["Règles locales", "Avant de construire : permis, distances aux voisins, hauteurs. La commune a le dernier mot."],
    ]],
  ];

  function el(tag, classe, texte) {
    var e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texte) e.textContent = texte;
    return e;
  }

  function construire(niveau) {
    var bloc = el("section", "cours");
    bloc.appendChild(el("h3", "cours-titre", "Le cours d'architecte"));
    bloc.appendChild(el("p", "cours-note", "Une leçon par niveau : ce qu'un architecte pense et prévoit. Des repères pour concevoir, pas des normes."));
    LECONS.forEach(function (lecon, i) {
      var n = i + 1, d = el("details", "lecon");
      d.open = n === Math.min(niveau, LECONS.length);
      var s = el("summary");
      s.appendChild(el("span", "lecon-n", "Niveau " + n));
      var t = el("span", "lecon-t", lecon[0]);
      t.appendChild(el("small", "", lecon[1]));
      s.appendChild(t);
      s.appendChild(el("span", "lecon-etat", n < niveau ? "acquise" : n === niveau ? "en cours" : "à venir"));
      d.appendChild(s);
      var liste = el("ol", "lecon-points");
      lecon[2].forEach(function (p) {
        var li = el("li");
        li.appendChild(el("b", "", p[0]));
        li.appendChild(el("p", "", p[1]));
        liste.appendChild(li);
      });
      d.appendChild(liste);
      bloc.appendChild(d);
    });
    return bloc;
  }

  new MutationObserver(function () {
    var missions = document.querySelector(".modal .defis");
    if (!missions || missions.parentNode.querySelector(".cours")) return;
    var rond = document.querySelector(".modal .niv-rond b");
    missions.parentNode.appendChild(construire(rond ? parseInt(rond.textContent, 10) || 1 : 1));
  }).observe(document.documentElement, { childList: true, subtree: true });
})();
