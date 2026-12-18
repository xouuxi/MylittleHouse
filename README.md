# Esquisse

Outil de plans d'architecture intérieure dans le navigateur : dessin en 2D, visite en 3D, plus de 800 objets et une galerie.

**En ligne : https://studio-esquisse.vercel.app**

Curieux ? Commencer par [Découvrir Esquisse](DECOUVRIR.md).

Hébergement : Vercel et Upstash Redis (plans gratuits).

## Fonctionnement

- Inscription avec un pseudo et un mot de passe.
- Les plans sont sauvegardés automatiquement. Ils sont privés par défaut et peuvent être publiés dans la galerie.
- `/profil.html` : plans et favoris.
- `/galerie.html` : visiter, aimer, enregistrer et copier les plans publics.
- `/profil.html?u=<pseudo>` : page publique d'un utilisateur.

## Sous le capot

### Technologies

| Partie | Technologies |
| --- | --- |
| Éditeur 3D | Three.js (WebGL), Preact |
| Pages du site | React, TypeScript, Vite, Tailwind CSS v4, Radix, Motion, Zustand, TanStack Query |
| Serveur | Fonctions Vercel (Node.js) |
| Données | Upstash Redis en ligne, fichiers dans `.data/` en local |

### Un plan, deux vues

Un plan est un simple fichier JSON, en mètres. Une pièce est une liste de points, une porte ou une fenêtre est placée sur un de ses côtés, et un meuble tient en un type, une position et un angle.

```json
{ "name": "Cuisine", "pts": [[0, 0], [4.2, 0], [4.2, 6.3], [0, 6.3]],
  "openings": [{ "edge": 3, "t": 3.95, "type": "window", "w": 4.6 }] }
```

Aucune forme 3D n'est enregistrée. La 2D et la 3D sont deux dessins de ces mêmes données : ce qui change dans l'une change dans l'autre.

### La 3D

L'éditeur n'importe aucun modèle : ni Blender, ni fichier `.glb`. Chaque meuble est **construit par du code**, en assemblant des formes simples à leurs dimensions réelles. Voici un extrait simplifié du canapé :

```js
// l'assise : une boîte aux bords arrondis
t.box(largeur, 0.18, profondeur, { mat: "accent:fabric", r: 0.04 });

// les accoudoirs : un seul côté décrit, l'autre est son miroir
t.mirrorX(cote => cote.cushion(0.21, 0.41, profondeur, { puff: 4 }));

// un coussin par place
for (let i = 0; i < places; i++) t.cushion(0.6, 0.17, 0.64, { puff: 5 });
```

La boîte à outils comprend des boîtes, des cylindres, des tores, des formes tournées (`lathe`, comme sur un tour de potier) et des coussins gonflés (`puff`). Une matière est désignée par un nom (`wood:walnut`, `metal:brass`).

À l'écran, Three.js ajoute les ombres en temps réel, l'occlusion ambiante (GTAO, qui assombrit les coins et le dessous des meubles) et un halo autour des lumières. Les murs situés devant la caméra s'abaissent pour laisser voir l'intérieur.

### La 2D

La vue 2D n'est pas la 3D vue de dessus : elle est dessinée à part, au trait, avec l'API Canvas 2D. Le symbole de chaque meuble est tiré de son modèle 3D, il n'y a donc rien à dessiner deux fois. `public/plan-architecte.js` ajoute les cotes, le nord, l'échelle graphique et le cartouche.

### Pourquoi du code plutôt que Blender

| Avec du code | Avec des modèles Blender |
| --- | --- |
| Rien à télécharger en plus | Un fichier par objet à charger |
| Couleurs et matières modifiables à la volée | Variantes à préparer ou matières à remplacer |
| Dimensions exactes, en mètres | Échelles à vérifier à chaque import |
| Style homogène, une variante en quelques lignes | Liberté totale sur les formes |
| Formes organiques difficiles | Formes organiques faciles |

Pour un plan d'appartement, les meubles sont surtout des volumes géométriques : le code suffit et l'éditeur reste léger. Blender deviendrait intéressant pour des objets très détaillés (sculptures, animaux, plantes réalistes), au prix d'un chargement plus lourd et d'optimisations supplémentaires.

### Rester fluide

Ce que fait le moteur :

- **Dessin à la demande** : la scène n'est recalculée que si la caméra ou le plan bouge.
- **Instanciation** : les meubles identiques partagent leur géométrie (`InstancedMesh`). Dix chaises coûtent à peu près autant à envoyer au processeur graphique qu'une seule.
- **Matières partagées** : une poignée de matières pour tout le catalogue, la couleur étant portée par la géométrie.
- **Résolution plafonnée** sur les écrans très denses.
- **Mode Rapide** : sans les effets, à résolution simple.
- **Caches** : les symboles 2D sont réutilisés, et les vignettes du catalogue sont fabriquées par petites tranches pour ne pas figer la page.

Pour ajouter un objet sans ralentir l'éditeur :

- réutiliser les matières existantes ;
- éviter les détails invisibles à l'échelle d'une pièce et les courbes trop finement découpées ;
- limiter les lumières, qui coûtent bien plus cher que les formes ;
- tester avec beaucoup d'exemplaires, sur un téléphone.

Si l'éditeur rame : passer les **Détails** sur **Rapide** dans le menu, fermer les autres onglets et vérifier que l'accélération matérielle du navigateur est activée.

L'éditeur s'allège de lui-même (`outils/fluidite.js`) : l'occlusion ambiante est coupée pendant les mouvements de caméra, et la résolution passe à 1 pixel d'écran si les images tombent sous environ 40 par seconde.

### Poser avec précision

- Le zoom va jusqu'à 0,7 m et se centre sur l'objet sous le curseur ; la caméra se relève avec le dessus d'une table.
- Un objet de surface (tasse, bougies, plateau) se pose sur la surface visée, à la bonne hauteur.
- Le pas d'aimantation se resserre quand on zoome : 5 cm de loin, 2 cm sous 9 m, 1 cm sous 4 m. Ctrl supprime l'aimantation, Alt déplace d'un centimètre, G change la grille.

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
outils/    scripts de retouche de app.js (noms, plan, ton, catalogue, éclairage, fluidité, précision)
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
- Limites anti-abus sur les connexions et les actions, 30 plans par compte.
- Filtre de gros mots sur les pseudos et les noms des plans publics.
- Aucun e-mail enregistré : un mot de passe oublié ne peut pas être récupéré.

## Modération

Sur `/admin.html`, avec `ADMIN_KEY` : retirer un plan de la galerie ou bloquer un compte.

## Personnalisation

| À modifier | Emplacement |
| --- | --- |
| Appartement de départ | `public/mon-appart.json` (plan téléchargé depuis l'éditeur) |
| Mots interdits | `PARTOUT` et `SEULS` dans `lib/securite.js` |

## Limites des plans gratuits

- Upstash : 256 Mo et 500 000 commandes par mois, soit environ 40 000 ouvertures de l'éditeur.
- Vercel Hobby : usage non commercial uniquement.
