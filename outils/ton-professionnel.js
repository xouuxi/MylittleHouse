// Esquisse est un outil de plans d'architecture : ce script retire le vocabulaire et les éléments ludiques
// (XP, niveaux, missions, concours). Les données des comptes ne changent pas.
// À relancer après les autres scripts de outils/ si app.js est regénéré : node outils/ton-professionnel.js
const fs = require("fs");
const path = require("path");

const remplacements = {
  "public/app.js": [
    ["depuis la première version du jeu.", "depuis la première version."],
    ["Joue avec la lumière", "Règle la lumière"],
    // Bouton des missions, étape du guide et notifications de récompense
    [',{id:"defi",t:"Livre une mission",d:"Clique sur ton niveau en haut : chaque mission rapporte de l\'XP.",test:()=>J.defisLocaux.length>0,go:()=>w0({modal:{kind:"jeu",tab:"defis"}})}', ""],
    ['silence||ce(apres.n>avant?', 'silence||!1&&ce(apres.n>avant?'],
    ['"Bravo, tu es prêt·e ♡":"Bravo !"', '"Prise en main terminée":"Étape terminée"'],
    ['"Tu connais tout l\'essentiel. Profite bien de ton cocon."', '"Tu connais l\'essentiel de l\'outil."'],
    ['titre:"Partage ton cocon"', 'titre:"Partager un plan"'],
    ['"Esquisse · le jeu"', '"Esquisse"'],
    ['"Salut "+J.profil.pseudo+" !"', 'J.profil.pseudo'],
    ['Choisis ton pseudo de joueur·euse.', 'Choisis ton pseudo.'],
    ['children:"Accueil du jeu"', 'children:"Accueil"'],
    ['name:"Jeux & loisirs"', 'name:"Loisirs"'],
    ['"Tous tes plans, ton niveau, tes favoris"', '"Tous tes plans et tes favoris"'],
    ['d\'un·e autre joueur·se.', 'd\'un autre utilisateur.'],
    ['Le serveur du jeu ne répond pas.', 'Le serveur ne répond pas.'],
  ],
  "public/jeu-serveur.js": [
    ["Oups, le jeu n'a pas pu démarrer", "L'éditeur n'a pas pu démarrer"],
    ["Le jeu n'a pas pu se charger.", "L'éditeur n'a pas pu se charger."],
  ],
  "public/index.html": [
    ["Jeu en ligne avec défis, niveaux, galerie des apparts des joueurs et concours de déco hebdomadaire. Aussi : home designer, aménagement intérieur, maison de poupée.",
      "Outil en ligne avec galerie de plans. Aménagement intérieur."],
    ["Crée et décore ton appart en 3D, avec défis, galerie et concours de déco.", "Dessine tes plans d'architecture intérieure en 2D et visite-les en 3D."],
    ["Ce jeu a besoin de JavaScript", "Cet outil a besoin de JavaScript"],
  ],
  "web/src/pages/Connexion.tsx": [
    ['["Montre", "Publie tes plans dans la galerie et récolte des cœurs."]', '["Partage", "Publie tes plans dans la galerie."]'],
    ['["Progresse", "Des missions, des leçons d\'architecture, des niveaux."]', '["Exporte", "Télécharge ton plan ou une image de la vue."]'],
    ['"Jouer"} <span>', '"Se connecter"} <span>'],
  ],
  "web/src/pages/Profil.tsx": [
    ['et lui donner un cœur."]', 'et l\'aimer."]'],
    [/  \["À quoi sert l'XP \?".*\n/, ""],
    [/const GAINS = \[[\s\S]*?\/\*\* Les questions/, "/** Les questions"],
    ['<Atelier xp={xp} joueur={d.id} />', '<div className="lignes-atelier"><div className="travees"><p className="petit">Ton carnet d\'idées</p><Carnet joueur={d.id} /></div></div>'],
    ['  const xp = d.profil?.xp || 0;\n', ""],
    ['import { niveau } from "@/lib/niveau";\n', ""],
    [', ${pluriel(d.likesRecus, "cœur")} reçu${d.likesRecus > 1 ? "s" : ""}.`', '.`'],
    ['note={`${niveau(d.xp || 0).titre} · ${pluriel(d.likesRecus, "cœur")} reçus${d.inscrit ? ` · depuis le ${dateCourte(d.inscrit)}` : ""}`}',
      'note={`${pluriel(d.plans.length, "plan")} publié${d.plans.length > 1 ? "s" : ""}${d.inscrit ? ` · depuis le ${dateCourte(d.inscrit)}` : ""}`}'],
    [/\[7, "\/index\.html", "Jouer"\]/g, '[7, "/index.html", "Éditeur"]'],
  ],
  "web/src/pages/Galerie.tsx": [
    ['[7, "/index.html", "Jouer"]', '[7, "/index.html", "Éditeur"]'],
    ["le pseudo d'un joueur.", "le pseudo d'un auteur."],
    ["Les plans des joueurs. Visite-les en 3D, donne des cœurs,", "Les plans publiés. Visite-les en 3D,"],
    ['placeholder="Un plan ou un joueur"', 'placeholder="Un plan ou un auteur"'],
  ],
  "web/src/pages/Admin.tsx": [
    ['["Joueurs", d.stats.joueurs]', '["Comptes", d.stats.joueurs]'],
    ["Bloquer ce joueur ?", "Bloquer ce compte ?"],
    ["Bloquer le joueur", "Bloquer le compte"],
    ["Joueurs bloqués", "Comptes bloqués"],
    ["Débloquer ce joueur ?", "Débloquer ce compte ?"],
  ],
  "web/src/components/Entete.tsx": [
    [/\n\s*\{moi && \(\n\s*<div className="flex items-center gap-2 max-md:hidden">[\s\S]*?<\/div>\n\s*\)\}/, ""],
    [/\n\s*\{moi && \(\n\s*<Infobulle texte=\{`Niveau[\s\S]*?<\/Infobulle>\n\s*\)\}/, ""],
    ['aria-label="Jouer"><Gamepad2 /><span className="max-sm:hidden">Jouer</span>', 'aria-label="Éditeur"><House /><span className="max-sm:hidden">Éditeur</span>'],
    ['<Gamepad2 /> Jouer', '<House /> Éditeur'],
  ],
  "api/plans.js": [["Ce joueur n'existe pas.", "Ce compte n'existe pas."]],
  "web/admin.html": [["partage tes plans dans la galerie et récolte des cœurs.", "et partage tes plans dans la galerie."]],
  "web/connexion.html": [["partage tes plans dans la galerie et récolte des cœurs.", "et partage tes plans dans la galerie."]],
  "web/galerie.html": [["partage tes plans dans la galerie et récolte des cœurs.", "et partage tes plans dans la galerie."]],
  "web/profil.html": [["partage tes plans dans la galerie et récolte des cœurs.", "et partage tes plans dans la galerie."]],
  "public/accueil/grande.js": [
    ['et lui donner un cœur."]', 'et l\'aimer."]'],
    [/    \["À quoi sert l'XP \?".*\n/, ""],
  ],
  "README.md": [
    ["Jeu de décoration d'appartement en 3D dans le navigateur : plus de 800 objets, défis, niveaux, galerie et concours de déco hebdomadaire.",
      "Outil de plans d'architecture intérieure dans le navigateur : dessin en 2D, visite en 3D, plus de 800 objets et une galerie."],
    ["**Jouer en ligne :", "**En ligne :"],
    ["plans, niveau, XP, cœurs et favoris.", "plans et favoris."],
    ["page publique d'un joueur.", "page publique d'un utilisateur."],
    ["Le jeu n'importe aucun modèle", "L'éditeur n'importe aucun modèle"],
    ["et le jeu reste léger.", "et l'éditeur reste léger."],
    ["sans ralentir le jeu", "sans ralentir l'éditeur"],
    ["Si le jeu rame", "Si l'éditeur rame"],
    ["30 plans par joueur.", "30 plans par compte."],
    ["ou bloquer un joueur.", "ou bloquer un compte."],
    ["depuis le jeu)", "depuis l'éditeur)"],
    [/\| Thèmes du concours.*\n\| Défis.*\n\| Noms des missions et niveaux.*\n/, ""],
    ["ouvertures du jeu.", "ouvertures de l'éditeur."],
  ],
  "DECOUVRIR.md": [
    ["pour jouer, un pseudo", "pour créer un plan, un pseudo"],
    ["Le lien entre le jeu et le serveur", "Le lien entre l'éditeur et le serveur"],
  ],
};

const racine = path.join(__dirname, "..");
for (const [fichier, liste] of Object.entries(remplacements)) {
  const chemin = path.join(racine, fichier);
  let texte = fs.readFileSync(chemin, "utf8").replace(/\r\n/g, "\n");
  for (const [de, vers] of liste) {
    if (vers === null) continue;
    const trouve = typeof de === "string" ? texte.includes(de) : (de.lastIndex = 0, de.test(texte));
    if (!trouve) { console.log("absent :", fichier, String(de).slice(0, 70)); continue; }
    if (typeof de !== "string") de.lastIndex = 0;
    texte = typeof de === "string" ? texte.split(de).join(vers) : texte.replace(de, () => vers);
  }
  fs.writeFileSync(chemin, texte);
}
