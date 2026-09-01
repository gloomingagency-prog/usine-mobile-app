# Phase 0 · Cadrage MOBILE — de l'idée au besoin structuré

> Collez le prompt ci-dessous dans Claude Code, dans un dossier vide (git init fait).
> Durée typique : 1 session. Livrables : `docs/planning/CADRAGE.md` + vos réponses intégrées.

---

## PROMPT À COLLER

Je démarre une application mobile (ou un jeu). Voici l'idée brute :

**[IDEE — 3-10 lignes : le problème, pour qui, comment l'app le résout, comment ça gagne de l'argent]**

Ton rôle dans cette phase : me challenger AVANT de structurer. Ne code rien.
Lis d'abord `TRAME_PROJET_MOBILE/PLAYBOOK_MOBILE.md` et `LECONS_TERRAIN.md`.

1. **Interroge-moi d'abord** (par lots de 4-5 questions, attends mes réponses) :
   - Qui sont les utilisateurs exacts et que font-ils aujourd'hui sans l'app ?
     Sur quel téléphone (gamme, OS) ? Dans quel contexte (métro, canapé, terrain) ?
   - iOS, Android, ou les deux ? Dans quel ordre et pourquoi ?
   - Que doit faire l'app SANS réseau ? Qu'est-ce qui peut attendre la reconnexion ?
   - Modèle de revenu : achat unique, abonnement, achats in-app, pub ?
     (⚠️ chaque choix a des règles de store différentes — je te dirai lesquelles)
   - Quelles permissions sensibles (notifications, localisation, caméra,
     contacts) et à quel MOMENT du parcours les demander ?
   - Y a-t-il un backend/compte utilisateur, ou l'app vit-elle seule ?
   - Pour un JEU : décris la boucle de 30 secondes qui doit être amusante.

2. **Challenge le concept CONTRE LES RÈGLES DES STORES.** Avant de structurer,
   vérifie mon idée contre les guidelines Apple App Review et Google Play :
   dis-moi ce qui risque un REFUS ou une taxe de 15-30 %, ce qui existe déjà
   sur les stores (concurrents, leurs notes, leurs reproches en avis), les
   deux ou trois risques qui peuvent tuer le projet, et ce que tu
   simplifierais dans la V1. Contre-arguments, pas approbation.

2bis. **ANALYSE DE MARCHÉ ADVERSARIALE — même exigence que l'ecom, avec un
   GATE DE VIABILITÉ AVANT toute ligne de code.** Un store est une
   marketplace : la skill `product-wedge-analysis` s'applique directement.
   Ne te contente pas d'un tour d'horizon — mène une vraie analyse en **≥ 3
   itérations, critères définis, adversariale** (jamais superficielle) :
   - **Minage des plaintes réelles** : lis les avis 1-3★ des apps
     concurrentes (recherche web datée, cite les sources) — la douleur non
     résolue est le wedge. Ce que les gens REPROCHENT vaut mieux que ce
     qu'ils demandent.
   - **Check « sherlocking » (platform-native)** : la plateforme peut-elle
     absorber ta feature dans une mise à jour d'OS (Apple/Google intègrent
     souvent les utilitaires populaires) ? Si oui, le wedge est fragile.
   - **Check incumbent** : un gros acteur peut-il te copier en une sprint ?
     Qu'est-ce qui te protège (donnée, distribution, niche mal servie) ?
   - **Distribution d'abord** : par quel canal les 100 premiers
     utilisateurs arrivent AVANT de coder — pas « les stores » (personne ne
     te trouve). Si tu n'as pas de canal, le produit est mort-né.
   - **UNE grande feature différenciante** clairement nommée, pas un
     me-too « en mieux ».
   - **GATE DE VIABILITÉ** : conclus par un verdict explicite VIABLE / NON
     VIABLE / À PIVOTER, avec les raisons. Un « non viable » à ce stade
     économise 4 semaines de build — c'est un succès, pas un échec. Ne passe
     à la structuration que si le verdict est VIABLE.

3. **Puis écris `docs/planning/CADRAGE.md`** avec exactement ces sections :
   - **Verdict de viabilité** (résumé de l'analyse 2bis : wedge, plainte
     ciblée, canal de distribution, feature différenciante, risques
     sherlocking/incumbent)
   - **Le problème et la promesse** (3 phrases max, mesurables)
   - **Personas et contexte d'usage** (appareil, réseau, moment de la journée)
   - **Parcours bout en bout** : de la découverte sur le store à la
     désinstallation, en distinguant [AUTOMATIQUE] / [HUMAIN VALIDE] / [MANUEL]
     et, pour chaque écran, son état SANS RÉSEAU
   - **Périmètre V1 / V2 / non-périmètre** — la V1 tient en 4 semaines
   - **Contraintes stores** : ce que les guidelines imposent au concept,
     les données collectées à déclarer (data safety), l'âge cible
   - **Modèle de revenu chiffré** et son circuit technique (IAP, RevenueCat…)
   - **Métriques de vérité** : rétention D1/D7/D30 cibles, temps de
     démarrage, taille d'app — mesurables dès la V1
   - **Risques et parades** (dont : refus de review, plateforme qui change
     ses règles, appareil bas de gamme)

Ne passe à la phase 1 (architecture) qu'après ma relecture corrigée de ce document.
