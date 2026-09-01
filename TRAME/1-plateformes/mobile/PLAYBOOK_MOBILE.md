# Playbook · Applications mobiles & jeux

> Déclinaison de la trame pour un produit MOBILE (app store) ou un JEU.
> Les phases 0 à 4 de la trame s'appliquent telles quelles — ce playbook
> ajoute ce qui change : la stack, les contraintes de stores, et les
> spécificités jeu. Même exigence : documents avant le code, règles métier
> écrites, un maillon à la fois, QA avant l'humain.

## Stack recommandée (gratuite au départ, cohérente avec l'existant)

| Besoin | Choix | Pourquoi |
|---|---|---|
| App mobile | **Expo (React Native)** | Même langage/écosystème que le web (React, TypeScript) — les réflexes acquis se transfèrent ; build cloud gratuit (EAS free tier) ; OTA updates sans repasser par les stores |
| Backend | **Supabase** (Postgres + Auth + Storage) | Identique au web : mêmes patterns RLS, mêmes scripts de sécurisation — les leçons de terrain s'appliquent telles quelles |
| Erreurs | **Sentry** (SDK React Native) | Les crashs mobiles sont invisibles sans ça — un crash non vu = une désinstallation |
| Jeu 2D casual | **Phaser (web) empaqueté** dans Expo WebView, ou Godot si le jeu est le cœur du produit | Phaser = itération ultra-rapide en TS ; Godot = vrai moteur, export mobile natif, gratuit |
| Paiement | RevenueCat (free tier) au-dessus des achats in-app | Les IAP bruts Apple/Google sont un enfer de edge cases — RevenueCat les absorbe |
| Analytics | PostHog (free tier) ou équivalent | Entonnoirs et rétention — le mobile vit de la rétention J1/J7/J30, pas des vues |

## Ce qui change par rapport au web — à écrire dès la phase 0

1. **Les stores sont un GATE EXTERNE avec des règles écrites.** Lire les
   guidelines Apple (App Review) et Google Play AVANT le cadrage — des
   concepts entiers sont interdits ou taxés (paiements hors IAP, contenus,
   collecte de données). Un refus de review coûte 1-7 jours à chaque essai.
2. **La release n'est pas continue.** Contrairement au web, une version
   mise en store met des heures/jours à arriver aux utilisateurs, et les
   vieilles versions VIVENT LONGTEMPS. Conséquences à concevoir dès
   l'architecture : API rétro-compatibles, feature flags côté serveur,
   OTA updates (Expo) pour le JS, kill-switch pour les versions cassées.
3. **Offline-first ou au minimum offline-tolérant.** Un mobile perd le
   réseau dix fois par jour. Chaque écran doit avoir un état « sans
   réseau » pensé (cache local, file d'attente d'écritures, retry).
4. **Le budget de performance est réel** : temps de démarrage < 2 s,
   60 fps sur un téléphone à 200 €, taille d'app < 50 Mo. Se mesurent dès
   le premier maillon, pas à la fin.
5. **Permissions au compte-goutte** : chaque permission demandée trop tôt
   (notifications, localisation) fait fuir — demander au moment où la
   valeur est évidente pour l'utilisateur.

## Spécifique JEUX

6. **La boucle de jeu d'abord, en gris.** Prototype jouable de la boucle
   cœur (30 s de fun) avec des rectangles AVANT tout art — si la boucle
   n'est pas fun en gris, aucun habillage ne la sauvera. C'est le
   « maillon 1 » du jeu, l'équivalent du cadrage validé.
7. **L'économie du jeu est une matrice en données** (comme les règles
   métier DelivUp) : coûts, récompenses, courbes de progression dans des
   tables modifiables sans redéploiement — l'équilibrage est un calibrage
   PAR LA DONNÉE (télémétrie des vraies parties), jamais au ressenti.
8. **La rétention se construit, la monétisation s'ajoute.** D1 > 40 %,
   D7 > 15 % AVANT de poser la monétisation — monétiser un jeu qui ne
   retient pas brûle le trafic acquis.

## Checklist pré-store (en plus de CHECKLIST_PRE_LIVE)

- [ ] Testé sur un VRAI appareil bas de gamme Android ET un iPhone
- [ ] États offline de chaque écran vérifiés (mode avion)
- [ ] Crash reporting actif et vérifié (provoquer un crash de test)
- [ ] Politique de confidentialité en ligne + formulaires « data safety »
      des deux stores remplis honnêtement
- [ ] Comptes de démo pour la review Apple (ils testent à la main)
- [ ] Captures d'écran et fiche store rédigées dans la langue de la cible
- [ ] Mécanisme de mise à jour forcée (kill-switch) testé
- [ ] Version N-1 toujours fonctionnelle contre l'API courante

## Rythme de build (phase 3 adaptée)

Chaque maillon = code + test SUR APPAREIL RÉEL + commit. Un build de dev
Expo par téléphone dès le jour 1 (pas seulement le simulateur). Une release
interne (TestFlight / Play interne) par SEMAINE dès le maillon 2 — le délai
de review s'apprivoise en le vivant tôt.
