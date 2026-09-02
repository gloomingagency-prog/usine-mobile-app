# Usine à apps mobiles — guide pour Claude Code

Usine qui produit et exploite un portfolio d'apps mobiles : radar
d'opportunités → gate de viabilité adversarial → build agentique sur
châssis Expo → stores → run mesuré. Cockpit Next.js + Neon sur Vercel ;
crons/agents sur le VPS. Voir `docs/planning/` (cadrage, architecture,
analyse de marché sourcée).

**Principe directeur : l'IA argumente, le CODE tranche, l'HUMAIN valide
l'argent.**

## Structure

- `cockpit/` — dashboard Next.js 15 + Drizzle + Neon, déployé sur Vercel.
  **Projet Vercel = `usine-apps-mobile`** (nom trompeur : c'est bien le
  cockpit, il sert `usine-cockpit.vercel.app` et porte les variables
  d'environnement). Root directory `cockpit` → **déployer depuis la
  RACINE du dépôt**, jamais depuis `cockpit/` : lancer la commande dans
  le sous-dossier crée un projet DOUBLON, vide de variables, qui répond
  503 pendant que l'URL réelle sert une version périmée (incident
  2026-08-16 : deux déploiements perdus sans erreur visible).
  Après tout déploiement, vérifier sur l'URL RÉELLE, pas sur celle que
  la CLI renvoie.
- `radar/` — étage 0, cron VPS quotidien 05:30 UTC (docker node:22-alpine).
- `gate/` — étage 1, cron VPS horaire :15. DeepSeek argumente, le code
  calcule le verdict go/pivot/kill.
- `TRAME_PROJET_MOBILE/` — méthode (auto-ignorée de git, ne jamais commiter).
- **Les apps du portfolio vivent dans `/Users/mehdi/code/usine-apps/<nom>/`**
  (un repo par app, D3) — première entrée : `promptlandia` (ex-NeoMind, app existante de
  l'utilisateur, idée `MANUELLE:neomind` au gate avec codeSpark Academy
  comme référence de minage).
- VPS : `ssh -i ~/.ssh/usine_vps ubuntu@145.239.79.21` (déploiement par
  rsync ; jamais d'édition directe sur la machine).

## Règles non négociables

1. **Commits signés `gloomingagency@gmail.com`** — un autre auteur fait
   BLOQUER le déploiement Vercel (incident vécu : deploy BLOCKED).
2. **`cockpit/.env` s'édite en APPEND-ONLY** ; la DERNIÈRE occurrence
   d'une variable fait foi. Le `DATABASE_URL` Supabase qui y traîne est
   celui du projet ECOM — ne JAMAIS l'utiliser ici (cockpit = Neon,
   projet `usine-cockpit`).
3. **Migration appliquée AVANT de déployer le code qui s'en sert**
   (`npx drizzle-kit migrate` avec le DATABASE_URL de fin de .env).
4. **Base accédée uniquement côté serveur** ; toute route sensible passe
   par le middleware Basic Auth. Exceptions listées dans le matcher
   (`/statut` public lecture seule, `/api/veille` par CRON_SECRET,
   `/api/idee-action` par signature HMAC + expiration).
5. **Aucune app ne se construit sans verdict `go` du gate** + validation
   humaine (Apple 4.3 durci 2026-06 : un flot d'apps similaires met le
   COMPTE en danger). Un kill est un succès.
6. **Tout cron : verrou atomique en base + heartbeat** (`cron_heartbeats`,
   `expected_every_sec`) ; running > 2× cadence = crash auto-libéré. La
   veille (`/api/veille`, cron Vercel 07:00 UTC) tourne HORS du VPS —
   le surveillant ne partage jamais le chemin mort des surveillés.
7. **Sorties LLM : JSON contraint, parsé défensivement, consigne de
   compacité + retry** — incident vécu : réponse tronquée par max_tokens
   → JSON invalide (gate, 2026-08-11). Vérifier `finish_reason`.
8. **Les scores/verdicts sont calculés PAR CODE** (seuils explicites,
   décote données maigres) — jamais laissés à l'appréciation du modèle.
   **Et l'ÉCHELLE de notation se vérifie** (`gate/calibration.mjs`) :
   un correcteur sans barème se réfugie dans la moyenne basse. Incident
   2026-09-01 : sur 56 notes, aucune ne dépassait 42 pour un seuil de
   go fixé à 55 — le gate était arithmétiquement incapable de dire oui,
   et 66 % des notes tassées dans dix points ne classaient plus rien.
   Un gate qui ne SÉPARE pas est décoratif, qu'il refuse tout ou
   accepte tout. Corriger l'échelle, jamais le seuil : baisser la barre
   fait dire oui au hasard. Toute évolution du gate change
   `CALIBRATION`, et les anciens dossiers se refont juger
   (`--reanalyser`) — sans quoi on compare des verdicts rendus avec
   deux barèmes différents.
9. **Un push n'est jamais une mise en ligne** : vérifier l'état READY du
   déploiement, puis tester les routes en prod (401 sans auth, 200 avec).
10. **Banc d'auto-test AVANT toute remise à l'utilisateur** (incident
    2026-08-12 : 5 erreurs essuyées par l'utilisateur qui servait de
    banc de test). Émulateur Android du Mac (`~/Library/Android/sdk`,
    AVD flutter_emulator headless) + APK EAS + Metro : dérouler le
    parcours en captures adb (`input tap/text`, `screencap`), y compris
    OFFLINE (`svc wifi disable`). L'utilisateur ne teste que ce qui a
    été VU fonctionner.
11. **Grouper les commits** (quotas Vercel : les déploiements CLI partent
    à chaque `deploy`, pas à chaque push tant que l'app GitHub Vercel
    n'est pas installée).
12. **Ce qui est PROPRE À UNE APP vit dans sa fiche cockpit, pas dans son
    dépôt.** L'usine produit un portfolio : tout artefact rangé dans le
    dépôt d'une app finit recopié à la main dans la suivante, donc faux.
    `apps.meta` porte l'identité éditoriale et visuelle
    (`identite : {promesse, public, ton, couleurs, motifs, aEviter}`),
    et le cockpit en DÉDUIT ce dont le propriétaire a besoin — à
    commencer par le prompt de la bannière de store
    (`src/lib/prompt-banniere.ts`), affiché sur `/apps/<id>` avec un
    bouton « copier », parce que le cockpit se consulte au téléphone.
    Rien de dérivé n'est stocké : on recalcule, sinon deux vérités
    dérivent.

13. **Tout ce que le PROPRIÉTAIRE doit faire s'écrit dans le COCKPIT,
    jamais seulement dans une réponse de conversation.** Une marche à
    suivre, une valeur à coller, un choix de formulaire, un piège à
    éviter : si c'est un geste humain, sa place est dans
    `cockpit/src/lib/procedures-seed.ts` — étapes et valeurs copiables —
    parce que le cockpit se consulte au téléphone, là où le geste se
    fait.
    Deux fois le même incident le 2026-08-19 : le cheminement du
    formulaire D-U-N-S puis le choix du numéro de téléphone livrés en
    conversation. Résultat du premier : « Marwell Studio » saisi à la
    main dans le moteur de Dun & Bradstreet — une faute de frappe ET la
    marque au lieu de la dénomination légale, sur le formulaire qui
    commande toute la chaîne du store.
    Une conversation défile et se perd ; une valeur copiable ne se
    retape pas. Le test avant de répondre : « est-ce que l'utilisateur
    devra relire ce message pour agir ? » Si oui, ça va au cockpit
    D'ABORD, et la réponse ne fait qu'y renvoyer.

## Avant toute remise : `./verifier.sh`

Cinq garde-fous en une commande (types, charte, calibration du gate,
calibration du QA, doublons de contenu). `--tout` inclut ceux qui
interrogent un service ; `--liste` dit ce que chacun protège sans rien
lancer. Aucun n'est cosmétique : chacun vient d'un incident payé.

Un contrôle qui échoue pour une raison SANS RAPPORT avec ce qu'il
surveille (variable manquante, réseau) est pire qu'un contrôle absent :
on apprend à ignorer ses croix. Le corriger, jamais le contourner.

## Apprendre — non négociable aussi

Chaque incident corrigé se grave DANS LA MÊME SESSION, au bon réceptacle :

- **Piège de code ou d'outillage de ce dépôt** → `docs/planning/LECONS.md`
  (le piège, la cause, le correctif, la règle).
- **Leçon générique** (méthode, notation par IA, chaînes, cockpits) → le
  repo central `~/code/trames` puis `./publier.sh` — tous les projets la
  récupèrent. C'est le but même de l'usine : ne repayer aucun
  apprentissage.
- **Geste humain sur une plateforme tierce** → `procedures-seed.ts`
  (règle 13).

Un garde-fou CODÉ vaut mieux qu'une ligne de documentation : le gate a
`gate/calibration.mjs`, les captures refusent de produire une image
mauvaise, le cockpit teste les URL au lieu de conseiller de les tester.

## Décisions actées (détail : cockpit /decisions et docs/planning/)

Portfolio propre (D1) · Google d'abord, compte organisation D-U-N-S,
Android first, Apple ensuite (D2) · monorepo + repo par app (D3) ·
apps local-first sinon Neon par app (D4) · cockpit Next+Neon (D4bis) ·
apps React Native + Expo (D4ter) · n8n glue + crons scripts, Inngest si
besoin (D5) · budget 1ère app ≤ 50-100 $ hors comptes (D7) · les deux
appareils de test disponibles (D8).

## Ce qui reste à faire (ne pas supposer que c'est fait)

- D6 (périmètre définitif du radar) : en attente de plus de données —
  le spectre reste LARGE (jeux, éducation, formations inclus).
- Compte Google Play organisation : à créer par l'utilisateur
  (prochainement) ; Apple ensuite.
- Installer l'app GitHub Vercel (deploy auto sur push) — pour l'instant
  déploiement par CLI.
- Étages 2+ : cadrage généré, châssis Expo + create-app, build
  agentique, release, run (taxonomie d'actions, mesures J+7).
- Purge périodique des heartbeats anciens (garder les erreurs).

## Trame (repo central ~/code/trames) — projet EXISTANT mis à niveau progressivement
- Plateforme(s) : mobile web · Domaine(s) : aucun · `.trame.json`.
- **Prochaine action de toute session : lire `docs/planning/AUDIT_TRAME.md` et livrer le maillon 1 du plan** (skill `audit-trame`) — mise à niveau maillon par maillon, jamais de refonte ; cocher le maillon livré ; leçon → `trames.sh lecon`.
- Règles permanentes (si absentes ci-dessus) : 3 propositions Feature/Design/UX par réponse ; design premium ; doctrine commerce (`TRAME/0-socle/regles/DOCTRINE_COMMERCE.md`) ; amélioration continue (skill global).
