# My little house

Jeu de décoration d'appartement en 3D dans le navigateur : plus de 800 objets, défis, niveaux, galerie et concours de déco hebdomadaire.

Hébergement : Vercel et Upstash Redis (plans gratuits).

## Fonctionnement

- Inscription avec un pseudo et un mot de passe.
- Les plans sont sauvegardés automatiquement. Ils sont privés par défaut et peuvent être publiés dans la galerie.
- `/profil.html` : plans, niveau, XP, cœurs et favoris.
- `/galerie.html` : visiter, aimer, enregistrer et copier les plans publics.
- `/profil.html?u=<pseudo>` : page publique d'un joueur.

## Sous le capot

### Technologies

| Partie | Technologies |
| --- | --- |
| Éditeur 3D | Three.js (WebGL), Preact |
| Pages du site | React, TypeScript, Vite, Tailwind CSS v4, Radix, Motion, Zustand, TanStack Query |
| Serveur | Fonctions Vercel (Node.js) |
| Données | Upstash Redis en ligne, fichiers dans `.data/` en local |

### La modélisation 3D

Le jeu n'importe aucun modèle 3D : pas de Blender, pas de fichier `.glb`. Chaque meuble est **construit par du code** au moment de l'afficher, en assemblant des formes simples aux dimensions réelles, en mètres.

Une fiche du catalogue décrit l'objet (nom, rayon, largeur, profondeur, hauteur, places assises) et contient une fonction `build` qui le fabrique. Voici un extrait simplifié du canapé :

```js
// l'assise et le dossier : des boîtes aux bords arrondis
t.box(largeur, 0.18, profondeur, { mat: "accent:fabric", r: 0.04 });

// les accoudoirs : un seul côté décrit, l'autre est son miroir
t.mirrorX(cote => cote.cushion(0.21, 0.41, profondeur, { puff: 4 }));

// un coussin par place
for (let i = 0; i < places; i++) t.cushion(0.6, 0.17, 0.64, { puff: 5 });
```

La boîte à outils comprend des boîtes, des cylindres, des tores (le repose-pieds d'un tabouret), des formes tournées comme sur un tour de potier (`lathe`) et des coussins gonflés (`puff`). Les matières sont désignées par un nom (`wood:walnut`, `metal:brass`, `rubber:black`), ce qui permet de changer les couleurs sans toucher à la forme.

Avantage : des centaines d'objets sans aucun modèle à télécharger.

### Le rendu

- Lumières et ombres portées en temps réel.
- Occlusion ambiante (GTAO), qui assombrit les coins et le dessous des meubles.
- Halo lumineux (bloom) autour des sources de lumière.

### Le plan 2D

La vue 2D est dessinée comme un plan d'architecte : murs noirs, mobilier au trait, cotes, nord, échelle et cartouche (`public/plan-architecte.js`).

### Une particularité

L'éditeur (`public/app.js`) n'existe que sous forme compilée et minifiée, sans ses sources. Les retouches passent par les scripts de `outils/`, qui remplacent des passages précis du fichier.

## Installation

Node.js 22 est requis.

```bash
npm install
npm run dev
```

Le site est disponible sur http://localhost:3000.

| Commande | Rôle |
| --- | --- |
| `npm run dev` | Construit les pages et lance le serveur local |
| `npm run serveur` | Lance le serveur seul |
| `npm run dev:ui` | Rechargement à chaud des pages (http://localhost:5173), avec `npm run serveur` en parallèle |
| `npm run typecheck` | Vérifie les types |

En local, les données sont enregistrées dans `.data/` (à supprimer pour repartir de zéro). La clé de modération est `admin-local`.

## Structure

```
web/       sources des pages (React, TypeScript, Vite, Tailwind)
public/    fichiers servis
  index.html, app.js   éditeur 3D (Preact, Three.js)
  accueil/             styles de l'accueil, de la connexion et de la galerie
api/       fonctions serveur
lib/       stockage et sécurité
outils/    scripts de retouche de app.js
```

`connexion.html`, `profil.html`, `galerie.html`, `admin.html` et `ui/` dans `public/` sont générés par `npm run build` : ne pas les modifier.

## Déploiement

Chaque push sur `main` est mis en production par Vercel.

Pour un nouveau projet Vercel :

1. Importer le dépôt.
2. Ajouter une base Upstash for Redis depuis l'onglet Storage.
3. Définir les variables d'environnement :
   - `APP_SECRET` : 64 caractères aléatoires. Ne jamais le changer, sinon les comptes sont perdus.
   - `ADMIN_KEY` : clé de modération, 12 caractères minimum.

## Sécurité

- Mots de passe hachés avec scrypt, sessions signées valables 60 jours.
- Un plan privé n'est accessible qu'à son propriétaire.
- Limites anti-abus sur les connexions et les actions, 30 plans par joueur.
- Filtre de gros mots sur les pseudos et les noms des plans publics.
- Aucun e-mail enregistré : un mot de passe oublié ne peut pas être récupéré.

## Modération

Sur `/admin.html`, avec `ADMIN_KEY` : retirer un plan de la galerie ou bloquer un joueur.

## Personnalisation

| À modifier | Emplacement |
| --- | --- |
| Appartement de départ | `public/mon-appart.json` (plan téléchargé depuis le jeu) |
| Thèmes du concours | `THEMES=` dans `public/app.js` |
| Défis | `DEFIS=` dans `public/app.js` |
| Noms des missions et niveaux | `outils/noms-architecte.js` |
| Mots interdits | `PARTOUT` et `SEULS` dans `lib/securite.js` |

## Limites des plans gratuits

- Upstash : 256 Mo et 500 000 commandes par mois, soit environ 40 000 ouvertures du jeu.
- Vercel Hobby : usage non commercial uniquement.
