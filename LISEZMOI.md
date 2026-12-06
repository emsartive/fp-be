# La Fiole Poilue — Registre, version web (Cloudflare, gratuit)

Même application que la version Google, hébergée sur Cloudflare Workers (offre gratuite) :
- l'application est servie depuis le réseau Cloudflare, et les images UESP sont de simples fichiers mis en cache par le téléphone ;
- le registre est un *Durable Object* doté de sa propre base SQLite. Les données restent en mémoire pendant l'utilisation, donc une page répond en quelques dizaines de millisecondes au lieu d'environ 2 s ;
- l'adresse est du type `https://fiole-poilue.<votre-compte>.workers.dev`, et l'application s'installe sur l'écran d'accueil du téléphone.

Il n'y a pas de compte Google à gérer : le problème du `/u/1/` disparaît.

## Ce qu'il faut

- Un compte Cloudflare gratuit : https://dash.cloudflare.com/sign-up. Aucune carte bancaire n'est demandée pour l'offre gratuite.
- Un ordinateur avec Node.js 20 ou plus récent : https://nodejs.org, version « LTS ».

## Déployer (10 minutes, une seule fois)

Ouvrez un terminal dans ce dossier (`cloudflare/`), puis :

```bash
npm install                         # installe l'outil Cloudflare (wrangler)
npx wrangler login                  # ouvre le navigateur : autorisez l'accès à votre compte
npx wrangler deploy                 # publie l'application et crée la base
npx wrangler secret put SETUP_KEY   # choisissez un code d'installation (une phrase secrète)
```

`wrangler deploy` affiche l'adresse de l'application, par exemple `https://fiole-poilue.mon-compte.workers.dev`.
Si Cloudflare vous demande de choisir un sous-domaine `workers.dev`, choisissez-en un : c'est gratuit.

## Premier lancement

Ouvrez l'adresse sur le téléphone. Le registre est vide, il propose deux choix.

**Nouvelle boutique** : saisissez le code d'installation (SETUP_KEY) et choisissez les codes à 4 chiffres de Jo'aaj-Dar et d'Aldren Varro. L'application installe alors :
- les 12 créations et les 32 ingrédients avec leur réserve ;
- les recettes, les charges et les images.

**Reprendre Google Sheets** : conserve tout ce qui a été saisi dans la version Google.
1. Dans l'ancien registre Google : Gérance → Maintenance → **Exporter toutes les données (JSON)**. Le fichier est téléchargé.
2. Dans la nouvelle application : « Reprendre Google Sheets », puis saisissez le code d'installation et choisissez le fichier.
3. Choisissez un **nouveau code** pour chaque compte. Les anciens codes ne sont jamais exportés.

Tout est repris : catalogue, réserve, opérations, comptes, fournisseurs, tarifs et réglages. Les articles qui n'ont pas d'image reprennent automatiquement leur icône UESP.

L'installation et la reprise ne fonctionnent que sur un registre vide. Le code d'installation ne sert plus ensuite.

## Installer sur le téléphone

- Android (Chrome) : menu ⋮ → « Ajouter à l'écran d'accueil ».
- iPhone (Safari) : bouton Partager → « Sur l'écran d'accueil ».

## Mettre à jour

Remplacez les fichiers de ce dossier par la nouvelle version, puis lancez `npx wrangler deploy`. Les données ne sont pas touchées.

## Sauvegardes

Gérance → Maintenance → Exporter toutes les données (JSON), à faire régulièrement. Le fichier produit peut aussi servir à une reprise.

## Limites de l'offre gratuite

Elles sont largement suffisantes pour une boutique :
- 100 000 requêtes par jour ;
- 5 Go de stockage.

Une journée de comptoir chargée représente quelques milliers de requêtes.

## Essayer sur l'ordinateur avant de publier

```bash
echo 'SETUP_KEY="essai"' > .dev.vars
npx wrangler dev                    # puis ouvrez http://localhost:8787
```
