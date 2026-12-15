# 🏠 Mon appart cosy

Crée ton appartement en 3D, ajoute des pièces, décore-le avec plus de 1000 objets (dont tout un rayon Noël), joue avec la lumière orange… et partage-le avec les autres joueurs : **défis & niveaux**, **galerie**, **concours de déco** chaque semaine.

Ce dossier est la version « hors claude.ai » du jeu, prête pour **Vercel**.

---

## Ce qu'il y a dedans

```
mon-appart-cosy/
├── public/                 ← le site (ce que les joueurs voient)
│   ├── index.html
│   ├── app.js              ← tout le jeu (moteur 3D, catalogue, défis…)
│   ├── jeu-serveur.js      ← branche le jeu sur notre API à la place de claude.ai
│   └── mon-appart.json     ← ton appart « 3 pièces à meubler », sauvegardé tel quel
├── api/db.js               ← l'API du jeu (sauvegardes, galerie, cœurs, votes)
├── lib/store.js            ← où sont rangées les données (Redis en ligne, un fichier en local)
├── dev-server.js           ← serveur pour tester sur ton ordi
├── package.json
└── vercel.json
```

**Comment marchent les comptes :** pas besoin de mot de passe. Au premier passage, le serveur donne à chaque navigateur un identifiant de joueur et un jeton secret (gardés dans le navigateur). Seul ce jeton permet de modifier *ton* appart, *ta* fiche dans la galerie, *tes* cœurs et *ton* vote. Les autres peuvent lire la galerie, mais personne ne peut toucher aux affaires d'un autre joueur.

> ⚠️ Si tu vides les données du navigateur ou changes d'ordi, tu deviens un nouveau joueur. Pense à télécharger ton plan (menu **Plan → Download plan file**) de temps en temps.

---

## 1. Tester sur ton ordi

Il te faut [Node.js](https://nodejs.org) (version 18 ou plus).

```bash
cd mon-appart-cosy
npm install
npm run dev
```

Ouvre **http://localhost:3000**. Au démarrage, choisis **« 🏠 L'appart d'Axelle »** pour retrouver ton appart.

En local, les données sont rangées dans `.data/db.json` (tu peux supprimer ce fichier pour tout remettre à zéro).

---

## 2. Mettre en ligne sur Vercel

### a) Envoyer le projet

**Option simple, avec GitHub (conseillé) :**
1. Crée un dépôt sur GitHub et pousse ce dossier dedans :
   ```bash
   git init
   git add .
   git commit -m "Mon appart cosy"
   git branch -M main
   git remote add origin https://github.com/TON-PSEUDO/mon-appart-cosy.git
   git push -u origin main
   ```
2. Sur [vercel.com](https://vercel.com) → **Add New… → Project** → importe le dépôt.
3. *Framework Preset* : **Other**. Ne change rien d'autre (le dossier `public` est déjà indiqué dans `vercel.json`). Clique **Deploy**.

**Option en ligne de commande :**
```bash
npm i -g vercel
vercel login
vercel          # premier envoi (aperçu)
```

### b) Brancher la base de données (obligatoire pour jouer à plusieurs)

Sans base de données, Vercel ne garde rien entre deux visites. On utilise **Upstash Redis** (gratuit pour un petit jeu) :

1. Dans ton projet sur Vercel → onglet **Storage** → **Create Database** → **Upstash** → **Redis** (plan gratuit) → connecte-le à ton projet.
2. Vercel ajoute tout seul les variables `KV_REST_API_URL` et `KV_REST_API_TOKEN`. (Le code accepte aussi `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` si tu crées la base directement sur upstash.com.)
3. **Redeploy** le projet (onglet Deployments → ⋯ → Redeploy), ou en ligne de commande : `vercel --prod`.

C'est tout : ton jeu est sur `https://ton-projet.vercel.app` 🎉

### c) Récupérer ton appart en ligne

Ouvre ton site → **🏠 L'appart d'Axelle** → il est enregistré sur ton nouveau compte joueur. Ensuite **🎮 → Galerie** : choisis ton pseudo et publie-le !

---

## Changer des choses

- **Ton appart de départ** : remplace `public/mon-appart.json` par un plan téléchargé depuis le jeu (menu Plan → Download plan file), en gardant le même nom de fichier.
- **Thèmes du concours** : dans `public/app.js`, cherche `THEMES=` (8 thèmes qui tournent chaque semaine).
- **Défis** : cherche `DEFIS=` dans `public/app.js`.

## Bon à savoir

- Le jeu n'utilise que des fichiers statiques + une fonction `/api/db` : ça tient très largement dans le plan gratuit de Vercel.
- Les photos de la galerie sont des petites images JPEG (≈ 30 Ko) prises depuis ta vue au moment où tu publies.
- Pas de modération automatique : comme c'est public, garde un œil sur les pseudos et les noms d'apparts. Pour retirer une fiche, supprime la clé correspondante dans la base Upstash (hash `col:galerie`).
