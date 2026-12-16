# Découvrir Esquisse

Un atelier d'architecture intérieure dans le navigateur : on trace un plan à l'échelle, on le meuble, on le visite en 3D.

**Essayer : https://studio-esquisse.vercel.app**

Rien à installer. La page d'accueil se visite sans compte ; pour créer un plan, un pseudo et un mot de passe suffisent (aucun e-mail demandé).

## En cinq minutes

1. Ouvrir le site et défiler : une maison se construit calque par calque.
2. Créer un compte et choisir un modèle de départ.
3. Tirer un rectangle : la pièce apparaît avec sa surface.
4. Poser des portes, des fenêtres et des meubles.
5. Passer de la 2D à la 3D, puis changer la lumière.

## Raccourcis

| Touche | Action |
| --- | --- |
| `V` | Sélectionner |
| `M` | Mesurer |
| `F` | Plein écran |
| `Échap` | Arrêter l'outil en cours |

Sur ordinateur, `F` active le plein écran et `Échap` le quitte.

## Ce qui est intéressant à regarder

**Aucun modèle 3D.** Pas un seul fichier Blender : chaque meuble est une petite fonction qui assemble des boîtes, des cylindres et des coussins. Modifier une dimension dans le code modifie le meuble.

**Un fichier, deux dessins.** Le plan est un JSON de points en mètres. La 2D (un plan d'architecte au trait) et la 3D en sont deux lectures.

**La 2D vient de la 3D.** Le symbole vu de dessus est tiré du modèle 3D du meuble : rien n'est dessiné deux fois.

**Les murs s'effacent.** Ceux qui se trouvent devant la caméra s'abaissent tout seuls.

**Rien n'est recalculé pour rien.** Quand ni la caméra ni le plan ne bougent, la scène 3D n'est pas redessinée.

Les explications détaillées sont dans le [README](README.md#sous-le-capot).

## Où chercher dans le code

| Pour comprendre | Fichier |
| --- | --- |
| La page d'accueil animée | `public/accueil/grande.js` |
| Le plan d'architecte (cotes, nord, échelle) | `public/plan-architecte.js` |
| Le lien entre l'éditeur et le serveur | `public/jeu-serveur.js` |
| Les comptes et les mots de passe | `api/compte.js`, `lib/securite.js` |
| Qui peut lire et écrire quoi | `api/db.js`, `api/plans.js` |
| Les pages du site | `web/src/pages/` |

`public/app.js`, l'éditeur 3D, est compilé et minifié : il se lit difficilement.

## Lancer sur son ordinateur

```bash
npm install
npm run dev
```

Node.js 22 est requis. Aucune base de données ni clé à configurer : en local, tout est écrit dans `.data/`.

## Signaler un problème

Ouvrir une *issue* sur GitHub, en précisant le navigateur, l'appareil et les étapes pour reproduire. Pour une faille de sécurité, contacter l'autrice en privé plutôt que publiquement.
