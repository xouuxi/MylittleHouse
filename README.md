# 🏠 My little house

Crée ton appartement en 3D, ajoute des pièces, décore-le avec plus de 1000 objets (dont tout un rayon Noël), joue avec la lumière orange… et partage-le avec les autres joueurs : **défis & niveaux**, **galerie**, **concours de déco** chaque semaine.

Hébergement : **Vercel** (gratuit) + base de données **Upstash Redis** (gratuite).

---

## Comment ça marche pour les joueurs

1. On arrive sur le site → page **connexion / inscription** (pseudo + mot de passe).
2. **Première fois** : un premier plan est créé et le jeu propose de choisir un modèle.
3. Chaque plan est **sauvegardé automatiquement** sur le compte. Il est **privé** par défaut ; le bouton 🔒 Privé / 🌍 Public dans la barre du jeu le montre (ou non) dans la galerie.
4. **Mes plans** (`/profil.html`) : tous ses plans, son niveau, son XP, ses cœurs et ses favoris.
5. **Galerie** (`/galerie.html`) : tous les plans publics. On peut les visiter en 3D, les aimer ❤, les sauver ⭐ et les copier chez soi 📋 pour les modifier.
6. `/profil.html?u=<pseudo>` : la page publique d'un joueur.

## Ce qu'il y a dedans

Les **pages du site** sont écrites en **React + TypeScript** (Vite, Tailwind CSS, composants façon shadcn/ui sur Radix, animations Motion, icônes Lucide, notifications Sonner, état Zustand, données serveur TanStack Query).
L'**éditeur 3D** (Three.js) et le **serveur** (Vercel + Upstash) n'ont pas changé.

```
web/                         ← sources des pages du site (React + TypeScript)
├── connexion.html, profil.html, galerie.html, admin.html   ← points d'entrée Vite
└── src/
    ├── pages/               ← Connexion, Profil, Galerie, Admin
    ├── components/          ← carte de plan, en-tête, décor, fenêtre de confirmation
    │   └── ui/              ← boutons, onglets, fenêtres, champs (style shadcn/ui)
    ├── lib/                 ← session (Zustand), API, requêtes (TanStack Query), niveaux, décor
    └── styles.css           ← thème « Brume » en Tailwind
public/                      ← ce qui est servi
├── connexion.html … admin.html + ui/   ← GÉNÉRÉS par « npm run build » (ne pas modifier à la main)
├── index.html + app.js      ← le jeu (éditeur 3D)
├── site.js                  ← outils communs utilisés par le jeu (session, en-tête)
├── jeu-serveur.js           ← relie le jeu au serveur (plan ouvert, sauvegardes, visites)
├── theme-jeu.css, brume.css/js, fonds/   ← apparence du jeu et décors
api/                         ← compte, plans, db, photo, admin (inchangés)
lib/store.js, lib/securite.js
```

La session (`appart.session.v1`) et le choix du décor (`brume-fond`) sont partagés entre les pages React et le jeu.

## Sécurité

- **Mots de passe** hachés avec scrypt (jamais stockés en clair). Sessions signées par le serveur (`APP_SECRET`), valables 60 jours.
- Un plan privé n'est lisible que par son propriétaire ; personne ne peut modifier, publier ou supprimer le plan d'un autre.
- **Limites anti-abus** : essais de connexion (10 par compte / 15 min), inscriptions, sauvegardes, publications, likes, copies ; 30 plans maximum par joueur.
- **Filtre de gros mots** sur les pseudos et les noms des plans publics. **Modération** sur `/admin.html`.
- Pas d'e-mail : un mot de passe oublié ne peut pas être récupéré (pense à le noter).

---

## 1. Tester sur ton ordi

Il te faut [Node.js](https://nodejs.org) (version 18 ou plus).

```bash
npm install
npm run dev        # construit les pages puis lance le serveur local
```

Pour travailler sur les pages avec rechargement à chaud : lance `npm run serveur` dans un terminal et `npm run dev:ui` dans un autre, puis ouvre http://localhost:5173/connexion.html. Vérifier les types : `npm run typecheck`.

Ouvre **http://localhost:3000** (ou le port affiché).

En local, les données sont rangées dans `.data/` (supprime ce dossier pour tout remettre à zéro). La page de modération s'ouvre sur `/admin.html` avec la clé `admin-local`. Tu arrives d'abord sur la page de connexion : crée-toi un compte.

---

## 2. Mettre en ligne sur Vercel

1. **Envoyer le projet** : `vercel login`, puis `vercel` dans ce dossier.
2. **Brancher la base** : sur vercel.com → ton projet → onglet **Storage** → **Create Database** → **Upstash for Redis** (plan gratuit) → connecte-la au projet. Vercel ajoute tout seul `KV_REST_API_URL` et `KV_REST_API_TOKEN`.
3. **Ajouter les secrets** (Settings → Environment Variables, ou `vercel env add`) :
   - `APP_SECRET` : 64 caractères au hasard. **Ne le change plus jamais**, sinon tous les joueurs perdent leur compte.
   - `ADMIN_KEY` : ta clé pour la page de modération (au moins 12 caractères).
4. **Mettre en production** : `vercel --prod`. Vercel lance tout seul `npm run build` (réglé dans `vercel.json`).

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
