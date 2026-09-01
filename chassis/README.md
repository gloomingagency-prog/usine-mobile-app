# Châssis — ce qui se réutilise d'une app à l'autre

L'usine produit un **portefeuille**. Ce qui se recopie à la main d'une app
à la suivante finit par diverger : on corrige un défaut dans l'une, jamais
dans les autres. Ce dossier porte ce qui doit rester commun.

## Ce que le châssis apporte, et pourquoi c'est CELA

Pas le code applicatif — c'est l'outillage. Sur PromptLandia, l'écriture
des écrans a été rapide ; ce qui a coûté cher, ce sont les chaînes qui
garantissent qu'une livraison est réellement livrée :

| Brique | Ce qu'elle évite, et qui est arrivé pour de vrai |
|---|---|
| `livrer.mjs` | Une publication OTA annoncée « réussie » que l'appareil ne reçoit jamais. |
| `verifier-ota.mjs` | Le même défaut, mais constaté : on interroge le serveur d'Expo avec les en-têtes d'un vrai appareil, et on refuse un manifeste absent ou périmé. |
| `captures-store.mjs` | Des captures faites à la main, donc jamais refaites : les françaises ont eu douze jours de retard sur l'app. Le script bascule la langue, franchit la barrière parentale, neutralise la barre de statut, et **refuse de produire** une image dont il a constaté qu'elle serait mauvaise. |
| `verifier-contenu.mjs` | Du contenu bilingue qui diverge sans que personne ne le voie. |

Chacune de ces briques existe parce qu'un incident l'a rendue nécessaire.
Recommencer une app sans elles, c'est racheter les mêmes incidents.

## Ce que le châssis n'apporte PAS (encore)

Les écrans, la navigation, l'authentification, le modèle de données. Ils
sont aujourd'hui dans `usine-apps/promptlandia` et fortement liés à ce
que fait cette app : profils enfants, barrière parentale, progression par
concept. Les extraire demanderait de décider ce qui est vraiment commun à
DEUX apps — et pour l'instant il n'y en a qu'une.

**C'est délibéré.** Généraliser à partir d'un seul exemple produit une
abstraction qui ne convient ni à la première app ni à la deuxième. Le
châssis grossira quand la deuxième app aura montré ce qui se répète
réellement. En attendant, il porte ce qui est déjà prouvé générique.

## Usage

```sh
node chassis/create-app.mjs --nom <slug> --titre "<Titre>" --scheme <scheme>
```

Crée `~/code/usine-apps/<slug>/` avec la structure du monorepo, les
scripts d'outillage paramétrés, et un `chassis.json` qui retient les
paramètres — de sorte qu'une mise à jour du châssis puisse être rejouée
plus tard sans les redemander.

## Règle qui commande tout

Aucune app ne se crée sans **verdict `go` du gate** ET validation humaine
(règle 5 du dépôt). `create-app` le vérifie en base et refuse sinon :
Apple a durci la guideline 4.3 en juin 2026, et un flot d'apps similaires
met en danger le COMPTE, pas seulement l'app.
