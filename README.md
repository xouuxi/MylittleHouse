# 🏠 Mon appart cosy

Crée ton appartement en 3D, ajoute des pièces, décore-le avec plus de 1000 objets (dont tout un rayon Noël), joue avec la lumière orange… et partage-le avec les autres joueurs : **défis & niveaux**, **galerie**, **concours de déco** chaque semaine.

Hébergement : **Vercel** (gratuit) + base de données **Upstash Redis** (gratuite).

---

## Ce qu'il y a dedans

```
mon-appart-cosy/
├── public/                 ← le site (ce que les joueurs voient)
│   ├── index.html
│   ├── app.js              ← tout le jeu (moteur 3D, catalogue, défis…)
│   ├── jeu-serveur.js      ← branche le jeu sur notre API + fenêtre « Mon compte »
│   ├── compte.css
│   ├── admin.html/.js/.css ← page de modération
│   └── mon-appart.json     ← ton appart « 3 pièces à meubler »
├── api/
│   ├── db.js               ← l'API du jeu (sauvegardes, galerie, cœurs, votes)
│   ├── photo.js            ← sert les photos de la galerie (mises en cache)
│   └── admin.js            ← modération (clé secrète)
├── lib/
│   ├── store.js            ← où sont rangées les données (Redis en ligne, un fichier en local)
│   └── securite.js         ← jetons, limites anti-abus, filtre de mots
├── dev-server.js           ← serveur pour tester sur ton ordi
├── package.json
└── vercel.json             ← config Vercel + en-têtes de sécurité
```

## Sécurité

- **Comptes sans mot de passe** : chaque navigateur reçoit un identifiant et un jeton signé par le serveur (`APP_SECRET`). Seul ce jeton permet de modifier *ton* appart, *ta* fiche dans la galerie, *tes* cœurs et *ton* vote.
- **Code de sauvegarde** : menu **Plan → Mon compte**. Il permet de retrouver son compte sur un autre appareil. Toute personne qui a ce code peut modifier l'appart : il ne faut pas le partager.
- **Limites anti-abus** par connexion : 120 nouveaux joueurs par heure, 400 sauvegardes par 10 min, 30 publications en galerie par heure, 600 lectures par 10 min.
- **Contrôle des données** : taille maximale par document, plans et photos vérifiés (seulement du JPEG), chemins autorisés listés un par un.
- **Filtre de gros mots** sur les pseudos et les noms d'apparts (`lib/securite.js`, listes `PARTOUT` et `SEULS`).
- **Modération** : la page `/admin.html` permet de retirer un appart ou de bloquer un joueur.
- **En-têtes de sécurité** (CSP, anti-iframe, etc.) dans `vercel.json`.

---

## 1. Tester sur ton ordi

Il te faut [Node.js](https://nodejs.org) (version 18 ou plus).

```bash
npm install
npm run dev
```

Ouvre **http://localhost:3000** (ou le port affiché).

En local, les données sont rangées dans `.data/` (supprime ce dossier pour tout remettre à zéro). La page de modération s'ouvre sur `/admin.html` avec la clé `admin-local`.

---

## 2. Mettre en ligne sur Vercel

1. **Envoyer le projet** : `vercel login`, puis `vercel` dans ce dossier.
2. **Brancher la base** : sur vercel.com → ton projet → onglet **Storage** → **Create Database** → **Upstash for Redis** (plan gratuit) → connecte-la au projet. Vercel ajoute tout seul `KV_REST_API_URL` et `KV_REST_API_TOKEN`.
3. **Ajouter les secrets** (Settings → Environment Variables, ou `vercel env add`) :
   - `APP_SECRET` : 64 caractères au hasard. **Ne le change plus jamais**, sinon tous les joueurs perdent leur compte.
   - `ADMIN_KEY` : ta clé pour la page de modération (au moins 12 caractères).
4. **Mettre en production** : `vercel --prod`.

## Modérer

Ouvre `https://ton-site.vercel.app/admin.html` et entre ta `ADMIN_KEY`. Tu peux :
- **Retirer** un appart de la galerie ;
- **Bloquer** un joueur : son appart et son pseudo sont retirés, et il ne peut plus rien publier.

## Changer des choses

- **Ton appart de départ** : remplace `public/mon-appart.json` par un plan téléchargé depuis le jeu (menu **Plan → Télécharger le plan**), en gardant le même nom de fichier.
- **Thèmes du concours** : dans `public/app.js`, cherche `THEMES=`.
- **Défis** : cherche `DEFIS=` dans `public/app.js`.
- **Mots interdits** : listes `PARTOUT` et `SEULS` dans `lib/securite.js`.

## Limites du plan gratuit

- **Upstash** : 256 Mo de données et 500 000 commandes par mois. Une ouverture du jeu coûte environ 10 commandes, ce qui fait environ 40 000 visites par mois.
- **Vercel Hobby** : réservé à un usage non commercial, largement suffisant pour ce jeu.
