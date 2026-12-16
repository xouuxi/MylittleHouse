// Labo de direction artistique : démonstration isolée, aucune dépendance au reste de l'app.
(function () {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const stage = $("#stage");

  /* ---------- Contenu des trois directions ---------- */
  const DA = {
    porcelaine: {
      roman: "I", name: "Porcelaine d'Aube", tagline: "la lumière du matin, chez soi",
      logoEm: "cosy", roomTitle: "Le salon", roomNote: "un coin lecture, peut-être ?", modalScript: "quelle douceur !", signature: "à demain matin",
      concept: "Un appartement parisien au lever du jour : la lumière rasante traverse une fenêtre en arche et pose des reflets nacrés sur des surfaces de porcelaine. L'interface se comporte comme un bel objet éditorial — un magazine de décoration qu'on pourrait habiter.",
      univers: "Ivoire, porcelaine, laiton doux et rose poudré. Tout est fin : filets d'un pixel, doubles cadres, grandes capitales serif. La magie vient de la lumière (halos d'aube, rayons à peine visibles), jamais de l'ornement. C'est la direction la plus « mode & édition » : sobre, sûre d'elle, intemporelle.",
      langage: ["L'arche : signature de la marque (fenêtres, vignettes, cadres d'aperçu).", "Doubles filets fins : un trait plein + un trait laiton décalé.", "Losanges ✦ comme ponctuation, numéros de section éditoriaux.", "Capitales espacées pour les étiquettes, italique serif pour l'émotion.", "Icônes au trait 1,25 px, extrémités arrondies."],
      fTitle: "Cormorant Garamond", fUi: "Jost", fScript: "Pinyon Script",
      altFonts: ["Bodoni Moda + Jost + Pinyon Script — plus contrasté, plus « couverture de magazine ».", "Gilda Display + Figtree + Mrs Saint Delafield — plus doux, plus discret.", "Italiana (logo seulement) + Cormorant + Jost — capitales fines pour la marque."],
      bgText: "Une aube permanente : un grand halo pêche-rose en haut à gauche (la fenêtre), un halo lavande diffus en bas à droite, des rayons coniques presque invisibles et un grain de papier très léger. Le soir, la même composition glisse vers le prune et le laiton.",
      rRadius: "Rayons sobres : 4 · 10 · 18 px, et l'arche (999 px en haut) pour les objets précieux. Boutons en pilule.",
      rShadow: "Ombres très basses et teintées prune (jamais de noir), opacité ≤ 8 %. On préfère le filet à l'ombre.",
      rIcons: "Trait fin 1,25 px, monoline, coins arrondis, sans remplissage — comme un dessin d'architecte.",
      rMotion: "Lent et glissé : 320 ms, courbe cubic-bezier(.2,.7,.2,1). Les éléments apparaissent en fondu + 8 px de montée. Au survol, un liseré laiton se dessine. Pas de rebond.",
      refs: ["Éditions Assouline, Cereal Magazine, The World of Interiors.", "Porcelaine de Limoges, laiton brossé, fenêtres haussmanniennes.", "Packaging Diptyque, Aesop, Ladurée (sans le rose systématique).", "Lumière de Vilhelm Hammershøi, rendus 3D Kinfolk."],
      pros: ["Très premium, crédible pour un jeu commercialisé.", "Vieillit bien, se décline facilement (web, mobile, réseaux).", "Lisibilité excellente, hiérarchie claire."],
      cons: ["Moins « jeu » au premier coup d'œil : la ludicité doit venir de l'animation.", "La serif fine demande de grandes tailles (≥ 28 px).", "Risque de froideur si on oublie les halos chauds."],
      palette: [["Blanc d'aube", "#FBF8F3", "Fond dominant"], ["Porcelaine", "#FFFFFF", "Surfaces"], ["Ivoire", "#F4EDE2", "Neutre 1"], ["Crème", "#E9DFD0", "Neutre 2 / filets"], ["Encre prune", "#3B3035", "Texte, bouton principal"], ["Taupe rosé", "#857479", "Texte secondaire"], ["Rose poudré", "#E8C9C6", "Accent principal"], ["Vieux rose", "#C48E92", "Accent actif"], ["Laiton doux", "#C2A27A", "Détails précieux"], ["Nacre lilas", "#ECE5EE", "Reflets, survols"], ["Sauge pâle", "#C3CDBA", "Accent secondaire"], ["Succès", "#86A283", "Fonctionnel"], ["Alerte", "#D6AE76", "Fonctionnel"], ["Erreur", "#C27478", "Fonctionnel"], ["Info", "#93A3C2", "Fonctionnel"]],
      ratio: [["#FBF8F3", 62], ["#FFFFFF", 12], ["#F4EDE2", 12], ["#3B3035", 5], ["#E8C9C6", 5], ["#C2A27A", 2], ["#C3CDBA", 2]],
    },
    herbier: {
      roman: "II", name: "Herbier Secret", tagline: "cueilli, pressé, gardé",
      logoEm: "cosy", roomTitle: "Le salon", roomNote: "ici, un ficus ?", modalScript: "joliment fleuri !", signature: "à cueillir bientôt",
      concept: "Le carnet de décoration d'une botaniste rêveuse. Chaque écran est une page de papier épais où l'on épingle des échantillons : tissus, fleurs séchées, étiquettes manuscrites. Le jeu devient une collection qu'on compose avec tendresse.",
      univers: "Papier coton, vert sauge, rose thé, terre cuite claire. Les formes sont organiques : coins en feuille (deux arrondis forts, deux arrondis doux), étiquettes à encoche, coutures en pointillés. La magie est végétale — des silhouettes de feuilles en filigrane, des lavis d'aquarelle. C'est la direction la plus chaleureuse et tactile.",
      langage: ["La feuille : rayon asymétrique 22 / 8 px sur toutes les cartes.", "Étiquettes d'herbier à encoche pour les prix, niveaux et raretés.", "Coutures en pointillés à l'intérieur des panneaux.", "Annotations manuscrites avec petite flèche, comme dans un carnet.", "Icônes en trait 1,5 px avec une petite feuille ou un bourgeon en détail."],
      fTitle: "Fraunces (axe « soft »)", fUi: "DM Sans", fScript: "Caveat",
      altFonts: ["Young Serif + Nunito Sans + Caveat — plus rond, plus convivial.", "Gloock + Karla + Reenie Beanie — plus graphique, plus « atelier ».", "Fraunces italique + Instrument Sans + Gaegu — plus vivant, encore lisible."],
      bgText: "Papier coton grainé (bruit SVG très fin), lavis aquarelle sauge et rose thé qui débordent doucement des bords, silhouettes de feuilles en filigrane à 6 % d'opacité dans les coins. Le soir, le papier se teinte de miel et les lavis passent au lilas.",
      rRadius: "Rayon « feuille » 22 / 8 px pour les cartes, 14 px pour les boutons, étiquettes à encoche découpée.",
      rShadow: "Ombre de papier posé : 1 px net sous l'objet + un voile vert très diffus (≤ 10 %). Les panneaux semblent épinglés.",
      rIcons: "Trait 1,5 px, légèrement irrégulier, avec un détail végétal récurrent (tige, bourgeon).",
      rMotion: "Organique : les cartes se soulèvent de 3 px et pivotent de 0,5° au survol, comme une feuille qu'on attrape. Apparitions de 260 ms avec un léger balancement. Les plantes ajoutées « poussent » (scale vertical).",
      refs: ["Herbiers anciens, planches botaniques de Redouté.", "Papeterie Papier Tigre, carnets Midori, étiquettes kraft.", "Jeux cozy contemporains au rendu aquarelle.", "Boutiques de fleuristes et de céramistes, lin lavé."],
      pros: ["Immédiatement chaleureux, très « cozy game ».", "Univers riche en motifs pour les récompenses, collections, saisons.", "Le système d'étiquettes rend l'information de jeu claire et charmante."],
      cons: ["Plus chargé : il faut une discipline stricte sur les textures.", "Le vert domine plus que le rose : moins « féminin » au sens strict.", "Les textures papier demandent du soin pour rester nettes sur écran."],
      palette: [["Papier coton", "#F8F5ED", "Fond dominant"], ["Feuille blanche", "#FFFDF8", "Surfaces"], ["Lin", "#EFE8D8", "Neutre 1"], ["Kraft clair", "#E0D6C1", "Neutre 2 / coutures"], ["Encre sous-bois", "#2F3A33", "Texte"], ["Mousse grise", "#6D766E", "Texte secondaire"], ["Sauge", "#A9B89E", "Accent principal"], ["Sauge profonde", "#6C8263", "Bouton principal"], ["Rose thé", "#EBCBC2", "Accent tendre"], ["Lavande séchée", "#D8D2E6", "Accent rare"], ["Terre cuite claire", "#CF9F86", "Chaleur, prix"], ["Succès", "#7C9A6C", "Fonctionnel"], ["Alerte", "#D3A45E", "Fonctionnel"], ["Erreur", "#C0766A", "Fonctionnel"], ["Info", "#8899B2", "Fonctionnel"]],
      ratio: [["#F8F5ED", 58], ["#FFFDF8", 14], ["#EFE8D8", 12], ["#6C8263", 6], ["#EBCBC2", 5], ["#CF9F86", 3], ["#D8D2E6", 2]],
    },
    nacre: {
      roman: "III", name: "Nuage Nacré", tagline: "un petit monde qui scintille",
      logoEm: "cosy", roomTitle: "Le salon", roomNote: "encore un peu de magie ?", modalScript: "c'est magique !", signature: "fais de beaux rêves",
      concept: "Un appartement suspendu dans un ciel d'aurore pastel. Les panneaux sont des nuages de verre dépoli, les boutons ont la douceur d'un coussin, et chaque action laisse une poussière d'étoiles. C'est la direction la plus « jeu » : vivante, tactile, féerique.",
      univers: "Blanc lilas, lavande, rose dragée, pêche et menthe à l'eau, réunis par des reflets irisés. Les formes sont gonflées (grands rayons, reflets internes), les surfaces translucides laissent deviner l'aurore. La magie est explicite mais dosée : scintillements, reflets nacrés, rebonds délicats.",
      langage: ["Le coussin : volumes gonflés avec reflet blanc interne en haut.", "Verre nacré : panneaux translucides, flou d'arrière-plan, liseré blanc.", "Étincelles à 4 branches comme récompense et état « nouveau ».", "Liseré irisé (lavande → rose → pêche) réservé au rare et au précieux.", "Icônes pleines aux formes rondes, avec une pastille de couleur."],
      fTitle: "DM Serif Display", fUi: "Outfit", fScript: "Parisienne",
      altFonts: ["Gloock + Outfit + Parisienne — serif plus moderne, très lisible.", "Playfair Display italique + Lexend + Allura — plus romantique.", "Fraunces (soft, wonk) + Plus Jakarta Sans + Parisienne — plus fantaisiste."],
      bgText: "Une aurore en mouvement très lent : quatre nappes de couleur (lavande, rose, pêche, menthe) dérivent sur 40 s, recouvertes d'un voile nacré. Des étincelles scintillent à intervalles irréguliers. Les panneaux en verre dépoli flottent au-dessus. Le soir, l'aurore devient un crépuscule indigo-rosé.",
      rRadius: "Généreux : 12 · 20 · 28 px, boutons en pilule pleine. Rien d'anguleux.",
      rShadow: "Ombres colorées lavande (jamais grises) + reflet blanc interne en haut : effet « gonflé » sans lourdeur.",
      rIcons: "Formes pleines arrondies, bicolores (encre + pastille pastel), comme de petits stickers.",
      rMotion: "Joueur : les boutons s'écrasent (scale .95) puis rebondissent, les objets placés tombent avec un petit rebond, les récompenses éclatent en étincelles. 220 ms, cubic-bezier(.34,1.56,.64,1).",
      refs: ["Interfaces de jeux mobiles cozy, Animal Crossing (pour la tactilité, pas le style).", "Verre dépoli de visionOS, nacre et opale.", "Illustration pastel de Jennifer Bouron, Petra Eriksson.", "Packaging de cosmétiques irisés (Glossier, Glow Recipe)."],
      pros: ["Le plus ludique et le plus immersif : on sent le jeu immédiatement.", "Excellent pour la progression, les récompenses et les animations.", "Fort potentiel de reconnaissance (l'aurore nacrée)."],
      cons: ["Plus exigeant en performance (flous, animations).", "Risque de basculer dans l'enfantin si on relâche la typographie.", "Les effets irisés se démodent plus vite que le minimalisme."],
      palette: [["Blanc lilas", "#FCFAFD", "Fond dominant"], ["Nuage", "#FFFFFF", "Surfaces (translucides)"], ["Perle", "#F3EFF8", "Neutre 1"], ["Brume", "#E6DFEF", "Neutre 2 / liserés"], ["Encre nuit", "#3A3450", "Texte"], ["Lilas gris", "#7B7591", "Texte secondaire"], ["Lavande", "#D9CFF1", "Accent principal"], ["Lavande profonde", "#8F7FC8", "Bouton principal"], ["Rose dragée", "#F6D4DF", "Accent tendre"], ["Pêche", "#FBE1D1", "Chaleur"], ["Menthe à l'eau", "#CDE6D8", "Fraîcheur, succès"], ["Succès", "#73B391", "Fonctionnel"], ["Alerte", "#E8B66E", "Fonctionnel"], ["Erreur", "#E2879A", "Fonctionnel"], ["Info", "#8AA3DE", "Fonctionnel"]],
      ratio: [["#FCFAFD", 55], ["#FFFFFF", 15], ["#F3EFF8", 12], ["#8F7FC8", 6], ["#F6D4DF", 6], ["#FBE1D1", 3], ["#CDE6D8", 3]],
    },
    givre: {
      roman: "IV", name: "Givre Doux", tagline: "fait main, avec amour",
      logoEm: "cosy", roomTitle: "Le salon", roomNote: "trop mignon ici ♡", modalScript: "trop joli !", signature: "bisous, à demain ♡",
      concept: "Une carte de personnage façon jeu de simulation : des pastilles de verre blanc givré posées sur une scène chaude et floue, comme une photo d'intérieur prise au crépuscule. Par-dessus, des petits dessins faits au stylo (cœurs, fleurs, étoiles, flèches) donnent l'impression qu'on a annoté son appart soi-même.",
      univers: "Lumière dorée d'intérieur, bois miel, lin, rose nude et vert olive doux, avec un verre blanc translucide au premier plan. Toutes les formes ont quatre coins identiques : en version « Arrondi » ce sont des pastilles pleines, en version « Carré » des tuiles nettes (bouton en haut de page). Les titres sont francs et lisibles, et les gribouillis restent rares mais précieux.",
      langage: ["Verre givré : blanc à 30–45 %, flou 18 px, liseré blanc 1 px, reflet en haut.", "Doodles au stylo : cœurs, fleurs à 5 pétales, étoiles, flèches, tracés irréguliers de 1,8 px.", "Quatre coins identiques partout : pilule (arrondi) ou 8 px (carré), jamais de mélange.", "Fiche « carte de perso » : gros titre, sous-infos en petites capitales, pastilles de traits.", "Emoji-icônes remplacés par des icônes au trait épais, posées dans un rond de verre."],
      fTitle: "Montserrat ExtraBold", fUi: "Montserrat", fScript: "Gochi Hand",
      altFonts: ["Cherry Bomb One (logo) + Montserrat + Gochi Hand — encore plus proche de vos références, plus joueur.", "Fraunces 700 + Outfit + Caveat — plus doux et un peu plus éditorial.", "Poppins 700 + Poppins + Nanum Pen Script — très net, stylo plus fin."],
      bgText: "La scène fait office de fond : de grandes taches floues (bois miel, crème, vert plante, ombre cacao) imitent une photo d'intérieur avec effet de profondeur. Tous les panneaux sont en verre blanc givré par-dessus, ce qui donne cette sensation de carte posée sur l'image. Le soir, la lumière passe au caramel et au prune.",
      rRadius: "Quatre coins identiques. Arrondi : pilules 999 px pour boutons, puces, onglets, et 24 px pour les cartes. Carré : 8 px partout.",
      rShadow: "Presque pas d'ombre : la profondeur vient du flou d'arrière-plan. Une ombre cacao très diffuse (≤ 12 %) sous les fenêtres seulement.",
      rIcons: "Trait épais 2 px, arrondi, dans un médaillon de verre ; les doodles au stylo servent d'accent (jamais d'information).",
      rMotion: "Doux et vivant : le verre « s'embue » en apparaissant (flou + fondu, 280 ms), les cœurs se dessinent trait par trait, les boutons s'enfoncent légèrement. Petit rebond sur les objets posés.",
      refs: ["Vos références : fiches de personnages Sims (« Lorelai », « Mina Shizuku »).", "Cartes de profil Pinterest / Instagram façon simblr.", "Verre dépoli d'iOS et visionOS.", "Carnets annotés au stylo, stickers dessinés à la main."],
      pros: ["Très proche de l'univers Sims tout en restant raffiné.", "Le verre blanc laisse vivre la pièce et les décors.", "Les doodles donnent une vraie personnalité, facile à décliner (récompenses, profils)."],
      cons: ["Le verre demande un fond riche : sur fond uni, il perd son effet.", "Contraste à surveiller : texte toujours en cacao foncé, jamais en blanc sur verre clair.", "Le flou coûte un peu en performance sur les vieux téléphones."],
      palette: [["Lait chaud", "#FFFBF6", "Fond, texte sur photo"], ["Verre givré", "rgba(255,255,255,.38)", "Panneaux, pastilles"], ["Lin", "#F3E9DC", "Neutre 1"], ["Sable", "#E4D3BE", "Neutre 2"], ["Cacao", "#3E2F2A", "Texte, bouton principal"], ["Taupe", "#8A776C", "Texte secondaire"], ["Rose nude", "#E9C2B4", "Accent tendre"], ["Blush", "#D99A8A", "Accent actif, cœurs"], ["Miel", "#D6A86A", "Récompenses, pièces"], ["Olive douce", "#A3AD86", "Végétal, succès"], ["Bois", "#A9805E", "Scène, profondeur"], ["Succès", "#7F9A6A", "Fonctionnel"], ["Alerte", "#D9A253", "Fonctionnel"], ["Erreur", "#C8746A", "Fonctionnel"], ["Info", "#8C9DB0", "Fonctionnel"]],
      ratio: [["#FFFBF6", 50], ["#F3E9DC", 18], ["#E4D3BE", 12], ["#3E2F2A", 7], ["#E9C2B4", 6], ["#D6A86A", 4], ["#A3AD86", 3]],
    },
    brume: {
      roman: "V", name: "Brume", tagline: "les jours doux passent lentement",
      logoEm: "cosy", roomTitle: "Le salon", roomNote: "un thé, la fenêtre ♡", modalScript: "c'est tout doux", signature: "reviens quand tu veux",
      concept: "Une interface presque invisible : du blanc, du verre et de la lumière, posés sur des décors peints qui racontent un moment suspendu (une branche en fleurs derrière la vitre, une ville dans la brume du soir, la pluie sur la fenêtre). La couleur ne vient que du décor ; l'interface reste blanche, fine et silencieuse, comme les écrans de chargement d'un jeu de vie.",
      univers: "Mélancolique et intemporel : heure dorée, crépuscule bleu, brouillard, reflets. Les panneaux sont des vitres embuées, le texte est blanc, fin et petit, avec une ombre très douce pour rester lisible. Les petits dessins au stylo (cœurs, fleurs) sont tracés en blanc, comme écrits du bout du doigt sur la buée.",
      langage: ["Verre embué : blanc 12–18 %, flou 22 px, liseré blanc 35 %.", "Texte blanc, poids léger (300–500), ombre portée diffuse.", "Doodles blancs dessinés « sur la buée » : cœurs, fleurs, étoiles.", "Quatre coins identiques (arrondi ou carré, au choix).", "Le décor change selon la pièce, l'heure ou la saison."],
      fTitle: "Cormorant (léger)", fUi: "Manrope", fScript: "Gochi Hand",
      altFonts: ["Éditorial — Cormorant italique léger + Manrope : romantique, très fin.", "Moderne — Josefin Sans léger en capitales + Manrope : proche des écrans de chargement de jeux.", "Doux — Fraunces léger + Manrope : plus chaleureux, arrondi."],
      bgText: "Le décor porte toute la couleur. Trois ambiances peintes et animées sont proposées : la fenêtre en fleurs (heure dorée, pétales qui tombent), la ville dans la brume (crépuscule, réverbères et feux), la pluie sur la vitre (heure bleue, gouttes qui glissent). Un voile sombre très léger en bas de l'écran garantit la lisibilité du texte blanc. Vous pouvez aussi tester vos propres images (menu « Décor » en haut).",
      rRadius: "Quatre coins identiques : pilule et 20 px (arrondi) ou 8 px (carré).",
      rShadow: "Aucune ombre portée sur le verre : seulement le flou et un liseré lumineux. Ombre de texte : 0 1px 14px rgba(20,10,20,.35).",
      rIcons: "Trait blanc 1,5 px, très léger, sans médaillon. Les doodles sont blancs aussi.",
      rMotion: "Lent, contemplatif : pétales, gouttes et brume bougent en continu mais très doucement. Les panneaux apparaissent en fondu flou (400 ms). Aucun rebond.",
      refs: ["Écrans de chargement des jeux de simulation de vie (fenêtre en fleurs, ville au crépuscule).", "Illustrations « lo-fi » et décors de Makoto Shinkai (lumière, pluie, reflets).", "Photographie urbaine de brouillard (Chicago, Tokyo à l'heure bleue).", "Verre dépoli de visionOS."],
      pros: ["Très immersif et émotionnel : le décor fait le jeu.", "Interface ultra épurée, blanche, intemporelle.", "Système décor + verre facile à décliner par pièce, heure, saison."],
      cons: ["Dépend de décors de grande qualité : il faudra des illustrations dédiées (ou un illustrateur).", "Lisibilité du texte blanc à surveiller sur les décors clairs.", "Moins de couleur « de marque » propre à l'interface."],
      palette: [["Blanc pur", "#FFFFFF", "Texte, icônes, primaire"], ["Verre", "rgba(255,255,255,.14)", "Panneaux"], ["Verre clair", "rgba(255,255,255,.28)", "Survol, sélection"], ["Liseré", "rgba(255,255,255,.38)", "Bordures"], ["Voile", "rgba(28,20,30,.28)", "Lisibilité"], ["Encre (rare)", "#2C2630", "Texte sur blanc"], ["Fleur", "#F6C9D3", "Accent issu du décor"], ["Ambre", "#F7D7A6", "Lumière, récompenses"], ["Brume bleue", "#BFCBDA", "Ambiance froide"], ["Bourgeon", "#CFE3C4", "Succès"], ["Alerte", "#F3C98B", "Fonctionnel"], ["Erreur", "#F3A3A8", "Fonctionnel"]],
      ratio: [["#FFFFFF", 60], ["#E9E4EC", 20], ["#F6C9D3", 8], ["#F7D7A6", 6], ["#BFCBDA", 6]],
    },
  };

  /* ---------- Icônes ---------- */
  const ICO = {
    fauteuil: '<path d="M6 11V8a3 3 0 013-3h6a3 3 0 013 3v3"/><path d="M4 11a2 2 0 012 2v2h12v-2a2 2 0 114 0v4H2v-4a2 2 0 012-2z"/><path d="M5 17v2M19 17v2"/>',
    lampe: '<path d="M8 3h8l3 7H5z"/><path d="M12 10v9M8 21h8"/>',
    plante: '<path d="M8 15h8l-1 6H9z"/><path d="M12 15V9M12 9c0-3 2-5 5-5 0 3-2 5-5 5zM12 11c0-2.5-1.8-4-4.5-4 0 2.5 1.8 4 4.5 4z"/>',
    tapis: '<path d="M3 14l9-5 9 5-9 5z"/><path d="M6 14l6-3.3 6 3.3-6 3.3z"/>',
    etagere: '<path d="M5 3v18M19 3v18M5 8h14M5 14h14M5 20h14"/><path d="M8 8V5h2v3M13 14v-3h3v3"/>',
    table: '<path d="M3 10h18M5 10l1 9M19 10l-1 9M8 13h8"/>',
    cadre: '<rect x="5" y="4" width="14" height="16" rx="1"/><path d="M8 16l3-4 2 2 2-3 2 5"/>',
    lit: '<path d="M3 18v-6h18v6M3 12V7M7 12V9h5v3M3 18v2M21 18v2"/>',
    miroir: '<path d="M12 3a6 6 0 016 6v12H6V9a6 6 0 016-6z"/><path d="M10 9l3-3"/>',
  };
  const svgIco = (k) => `<svg viewBox="0 0 24 24" class="ico">${ICO[k]}</svg>`;

  /* ---------- Pièce isométrique ---------- */
  const S = 25.4, OX = 300, OY = 230;
  const P = (x, y, z) => [OX + (x - y) * 0.866 * S, OY + (x + y) * 0.5 * S - z * S];
  const poly = (pts, cls, extra = "") => `<polygon class="${cls}" ${extra} points="${pts.map((p) => p.map((n) => n.toFixed(1)).join(",")).join(" ")}"/>`;
  function box(x, y, z, w, d, h, c) {
    const top = [P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)];
    const l = [P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x, y + d, z + h)];
    const r = [P(x + w, y, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x + w, y, z + h)];
    return poly(l, "f " + c) + poly(l, "shade1") + poly(r, "f " + c) + poly(r, "shade2") + poly(top, "f " + c) + poly(top, "edge");
  }
  const FURN = {
    tapis: () => box(2.6, 3.4, 0, 5.6, 4.6, 0.06, "c-rug") + poly([P(3.2, 4, 0.07), P(7.6, 4, 0.07), P(7.6, 7.4, 0.07), P(3.2, 7.4, 0.07)], "rug-line"),
    etagere: () => box(0, 4.8, 0, 0.9, 3.4, 4.4, "c-wood") + box(0.02, 4.9, 1.5, 0.86, 3.2, 0.08, "c-wood2") + box(0.02, 4.9, 3, 0.86, 3.2, 0.08, "c-wood2") + box(0.1, 5.3, 1.58, 0.5, 0.5, 0.9, "c-acc") + box(0.1, 6.4, 3.08, 0.5, 1, 0.5, "c-acc2"),
    fauteuil: () => box(2.2, 0.3, 0, 4.6, 2, 1, "c-sofa") + box(2.2, 0.1, 1, 4.6, 0.7, 1.4, "c-sofa") + box(2, 0.3, 0, 0.5, 2, 1.5, "c-sofa") + box(6.6, 0.3, 0, 0.5, 2, 1.5, "c-sofa") + box(3, 0.8, 1, 1.2, 0.5, 0.9, "c-acc2") + box(5, 0.8, 1, 1.2, 0.5, 0.9, "c-acc"),
    lampe: () => box(8.4, 0.6, 0, 0.8, 0.8, 0.1, "c-metal") + box(8.72, 0.92, 0.1, 0.16, 0.16, 3.6, "c-metal") + box(8.2, 0.4, 3.6, 1.2, 1.2, 1.1, "c-shade") + '<ellipse class="lamp-glow" cx="' + P(8.8, 1, 3.4)[0] + '" cy="' + P(8.8, 1, 3.4)[1] + '" rx="70" ry="44"/>',
    table: () => box(4.2, 4.6, 0, 2.4, 1.8, 0.9, "c-wood") + box(4.6, 4.9, 0.9, 0.6, 0.6, 0.35, "c-acc") + box(5.6, 5.2, 0.9, 0.8, 0.5, 0.1, "c-acc2"),
    plante: () => box(8, 7, 0, 1.2, 1.2, 1.1, "c-pot") + box(8.1, 7.1, 1.1, 1, 1, 0.9, "c-leaf") + box(8.25, 7.25, 2, 0.7, 0.7, 0.9, "c-leaf2") + box(8.4, 7.4, 2.9, 0.4, 0.4, 0.6, "c-leaf"),
    cadre: () => poly([P(3.2, 0, 3.6), P(6, 0, 3.6), P(6, 0, 5.6), P(3.2, 0, 5.6)], "frame") + poly([P(3.4, 0, 3.8), P(5.8, 0, 3.8), P(5.8, 0, 5.4), P(3.4, 0, 5.4)], "art"),
    miroir: () => '<path class="frame" d="M' + P(0, 1.4, 1.2) + "L" + P(0, 3.2, 1.2) + "L" + P(0, 3.2, 4.6) + "Q" + P(0, 3.2, 6.1) + " " + P(0, 2.3, 6.1) + "Q" + P(0, 1.4, 6.1) + " " + P(0, 1.4, 4.6) + 'Z"/>',
  };
  const ORDER = ["tapis", "miroir", "cadre", "etagere", "fauteuil", "lampe", "table", "plante"];
  const placed = new Set(["tapis", "fauteuil", "lampe", "plante", "cadre"]);

  function drawRoom(animKey) {
    const win = [P(0, 5.2, 2.2), P(0, 8.2, 2.2), P(0, 8.2, 5), P(0, 5.2, 5)];
    const archTop = P(0, 6.7, 6.3);
    const winPath = `M${win[0]} L${win[1]} L${win[2]} Q${P(0, 8.2, 6.3)} ${archTop} Q${P(0, 5.2, 6.3)} ${win[3]} Z`;
    const beam = [P(0, 5.2, 2.2), P(0, 8.2, 2.2), P(5.6, 9.6, 0), P(4.2, 6.4, 0)];
    let s = `<defs>
      <linearGradient id="gBeam" x1="0" y1="0" x2="1" y2="1"><stop offset="0" class="beam-a"/><stop offset="1" class="beam-b"/></linearGradient>
      <linearGradient id="gSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="sky-a"/><stop offset="1" class="sky-b"/></linearGradient>
    </defs>`;
    s += '<ellipse class="room-shadow" cx="300" cy="372" rx="250" ry="120"/>';
    s += poly([P(0, 10, 0), P(0, 0, 0), P(0, 0, 7), P(0, 10, 7)], "wall-l");
    s += poly([P(0, 0, 0), P(10, 0, 0), P(10, 0, 7), P(0, 0, 7)], "wall-r");
    s += poly([P(0, 0, 0), P(10, 0, 0), P(10, 10, 0), P(0, 10, 0)], "floor");
    for (let i = 1; i < 10; i++) s += `<line class="plank" x1="${P(i, 0, 0)[0]}" y1="${P(i, 0, 0)[1]}" x2="${P(i, 10, 0)[0]}" y2="${P(i, 10, 0)[1]}"/>`;
    s += poly([P(0, 10, 0.35), P(0, 0, 0.35), P(0, 0, 0), P(0, 10, 0)], "plinth") + poly([P(0, 0, 0.35), P(10, 0, 0.35), P(10, 0, 0), P(0, 0, 0)], "plinth");
    s += `<path class="window" d="${winPath}"/><path class="win-bar" d="M${P(0, 6.7, 2.2)} L${P(0, 6.7, 6.3)} M${P(0, 5.2, 4.1)} L${P(0, 8.2, 4.1)}"/>`;
    s += poly(beam, "beam");
    for (const k of ORDER) if (placed.has(k)) s += `<g class="furn${k === animKey ? " drop" : ""}" data-f="${k}">${FURN[k]()}</g>`;
    $("#room").innerHTML = s;
  }

  /* ---------- Panneau catalogue / inventaire / boutique ---------- */
  const ITEMS = [
    { k: "fauteuil", n: "Canapé Nuage", p: 240, r: "rare" },
    { k: "lampe", n: "Lampe Lune", p: 90 },
    { k: "plante", n: "Ficus en pot", p: 60 },
    { k: "tapis", n: "Tapis Berbère", p: 120 },
    { k: "etagere", n: "Étagère Atelier", p: 150 },
    { k: "table", n: "Table basse", p: 110 },
    { k: "miroir", n: "Miroir arche", p: 180, r: "rare" },
    { k: "cadre", n: "Tableau d'été", p: 70 },
    { k: "lit", n: "Lit à baldaquin", p: 420, lock: 9 },
  ];
  let tab = "catalogue";
  function drawItems() {
    const list = tab === "inventaire" ? ITEMS.filter((i) => placed.has(i.k)) : ITEMS;
    $("#items").innerHTML = list.map((i) => {
      const on = placed.has(i.k), lock = i.lock && tab !== "inventaire";
      return `<button class="item${on ? " on" : ""}${lock ? " locked" : ""}" data-item="${i.k}" ${lock ? "disabled" : ""}>
        <span class="item-thumb">${svgIco(i.k)}${i.r ? '<i class="spark"></i>' : ""}</span>
        <span class="item-n">${i.n}</span>
        <span class="item-meta">${lock ? "Niveau " + i.lock : tab === "boutique" ? "◦ " + i.p : on ? "Placé" : "Ajouter"}</span>
        ${i.r ? '<span class="tag">Rare</span>' : ""}
      </button>`;
    }).join("") || '<p class="empty">Rien ici pour l\'instant.</p>';
  }

  /* ---------- Palette, échelle, icônes ---------- */
  function drawSheets(d) {
    $("#palette").innerHTML = d.palette.map(([n, h, r]) => `<button class="sw" data-hex="${h}"><i style="background:${h}"></i><b>${n}</b><code>${h}</code><span>${r}</span></button>`).join("");
    $("#ratio").innerHTML = d.ratio.map(([h, p]) => `<i style="background:${h};flex:${p}" title="${h} · ${p} %"></i>`).join("");
    $("#scale").innerHTML = [["Display", "56", "display"], ["Titre 1", "40", "h2"], ["Titre 2", "26", "h3x"], ["Corps", "15", "body"], ["Étiquette", "12", "label"]]
      .map(([n, px, c]) => `<div class="sc"><span class="sc-n">${n} · ${px}px</span><span class="sc-s ${c}">Le salon de printemps</span></div>`).join("");
    $("#icons").innerHTML = Object.keys(ICO).map((k) => `<span title="${k}">${svgIco(k)}</span>`).join("");
    $$(".thumb[data-ico]").forEach((t) => (t.innerHTML = svgIco(t.dataset.ico)));
  }

  function fill(d) {
    $$("[data-k]").forEach((el) => {
      const v = d[el.dataset.k];
      if (v == null) return;
      if (Array.isArray(v)) el.innerHTML = v.map((x) => `<li>${x}</li>`).join("");
      else el.textContent = v;
    });
  }

  /* ---------- Sparkles (direction III) ---------- */
  const sp = $(".sparkles");
  for (let i = 0; i < 22; i++) {
    const e = document.createElement("i");
    e.style.left = Math.random() * 100 + "%"; e.style.top = Math.random() * 100 + "%";
    e.style.animationDelay = (Math.random() * 6).toFixed(2) + "s"; e.style.transform = `scale(${(0.4 + Math.random() * 0.8).toFixed(2)})`;
    sp.appendChild(e);
  }

  /* ---------- Changement de direction ---------- */
  function go(key, scroll) {
    if (!DA[key]) return;
    stage.dataset.da = key;
    $$(".lab-switch button").forEach((b) => b.setAttribute("aria-selected", b.dataset.go === key));
    fill(DA[key]); drawSheets(DA[key]);
    try { localStorage.setItem("labo-da", key); } catch (e) {}
    history.replaceState(null, "", "#" + key);
    stage.classList.remove("enter"); void stage.offsetWidth; stage.classList.add("enter");
    if (scroll) window.scrollTo({ top: 0, behavior: "smooth" });
  }
  $$(".lab-switch button").forEach((b) => b.addEventListener("click", () => go(b.dataset.go, true)));
  document.addEventListener("keydown", (e) => {
    if (e.target.matches("input, textarea")) return;
    const k = { 1: "porcelaine", 2: "herbier", 3: "nacre", 4: "givre", 5: "brume" }[e.key];
    if (k) go(k);
    if (e.key === "Escape") closeModal();
  });

  $$("[data-shape]").forEach((b) => b.addEventListener("click", () => {
    $$("[data-shape]").forEach((x) => x.classList.toggle("on", x === b));
    stage.classList.toggle("carre", b.dataset.shape === "carre");
  }));

  /* ---------- Toasts ---------- */
  function toast(kind, title, msg) {
    const t = document.createElement("div");
    t.className = "toast " + kind;
    t.innerHTML = `<span class="toast-ico">${kind === "unlock" ? svgIco("miroir") : '<svg viewBox="0 0 24 24" class="ico"><circle cx="12" cy="12" r="8"/><path d="M12 11v5M12 8h0"/></svg>'}</span><div><b>${title}</b><p>${msg}</p></div>`;
    $("#toasts").appendChild(t);
    setTimeout(() => t.classList.add("out"), 3200);
    setTimeout(() => t.remove(), 3700);
  }

  /* ---------- Interactions ---------- */
  let xp = 320, coins = 1240;
  const history_ = [];
  function setXp() {
    $("#xpBar").style.width = Math.min(100, (xp / 500) * 100) + "%";
    $("#xpTxt").textContent = `${xp} / 500 xp`;
    $("#lvlRing").style.strokeDashoffset = String(100.5 * (1 - Math.min(1, xp / 500)));
    $("#coins").textContent = coins.toLocaleString("fr-FR");
  }
  $("#items").addEventListener("click", (e) => {
    const b = e.target.closest(".item"); if (!b || b.disabled) return;
    const k = b.dataset.item;
    history_.push(new Set(placed));
    if (placed.has(k)) { placed.delete(k); drawRoom(); }
    else { placed.add(k); drawRoom(k); xp = Math.min(500, xp + 15); toast("unlock", "Objet placé", ITEMS.find((i) => i.k === k).n + " · +15 xp"); }
    setXp(); drawItems();
  });
  $("#undo").addEventListener("click", () => { const h = history_.pop(); if (!h) return; placed.clear(); h.forEach((k) => placed.add(k)); drawRoom(); drawItems(); });
  $$("[data-tab]").forEach((b) => b.addEventListener("click", () => { tab = b.dataset.tab; $$("[data-tab]").forEach((x) => x.classList.toggle("on", x === b)); drawItems(); }));
  $$(".chip").forEach((c) => c.addEventListener("click", () => $$(".chip").forEach((x) => x.classList.toggle("on", x === c))));
  $$("[data-amb]").forEach((b) => b.addEventListener("click", () => { $$("[data-amb]").forEach((x) => x.classList.toggle("on", x === b)); $("#roomFrame").classList.toggle("soir", b.dataset.amb === "soir"); }));
  $$("[data-toast]").forEach((b) => b.addEventListener("click", () => b.dataset.toast === "unlock" ? toast("unlock", "Nouvel objet débloqué", "Miroir arche · ajouté à votre inventaire") : toast("info", "Astuce", "Maintenez un objet pour le faire pivoter.")));
  $$(".toggle").forEach((t) => t.addEventListener("click", () => { t.classList.toggle("on"); t.setAttribute("aria-pressed", t.classList.contains("on")); }));
  const sel = $("#sel");
  sel.addEventListener("click", (e) => { if (e.target.tagName === "LI") sel.querySelector("b").textContent = e.target.textContent; sel.classList.toggle("open"); });
  document.addEventListener("click", (e) => { if (!sel.contains(e.target)) sel.classList.remove("open"); });
  $$(".palette").forEach((p) => p.addEventListener("click", (e) => {
    const b = e.target.closest(".sw"); if (!b) return;
    navigator.clipboard && navigator.clipboard.writeText(b.dataset.hex).catch(() => {});
    toast("info", "Copié", b.dataset.hex);
  }));

  const modal = $("#modal");
  function openModal() { modal.hidden = false; requestAnimationFrame(() => modal.classList.add("show")); }
  function closeModal() { modal.classList.remove("show"); setTimeout(() => (modal.hidden = true), 250); }
  $$("[data-open]").forEach((b) => b.addEventListener("click", () => { coins += 80; setXp(); openModal(); }));
  $$("[data-close]").forEach((b) => b.addEventListener("click", closeModal));
  modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });

  /* ---------- Démarrage ---------- */
  let start = location.hash.slice(1);
  if (!DA[start]) { try { start = localStorage.getItem("labo-da"); } catch (e) {} }
  drawRoom(); drawItems(); setXp();
  go(DA[start] ? start : "porcelaine");
})();
