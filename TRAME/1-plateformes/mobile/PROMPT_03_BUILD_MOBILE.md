# Phase 3 · Construction MOBILE — la boucle de build

> Se colle UNE fois pour lancer la machine ; chaque session reprend ensuite
> avec le prompt de reprise en bas de page.

---

## PROMPT DE LANCEMENT

Le cadrage, l'architecture et le CLAUDE.md sont en place. On construit.

**Ta méthode, non négociable :**

1. **Maillon par maillon, testé SUR APPAREIL RÉEL.** Un seul maillon ouvert
   à la fois : code → test sur un VRAI téléphone (build de dev Expo — le
   simulateur ne compte pas : il ment sur les perfs, le clavier, le réseau,
   les permissions) → commit détaillé → plan d'avancement mis à jour.
   Le maillon 1 est le squelette : app installée sur mon téléphone, Sentry
   qui remonte un crash de test, CI qui build.

2. **Chaque écran naît avec son état OFFLINE et son état VIDE.** Pas
   d'écran « happy path seulement » : sans réseau, sans données, en
   erreur — les trois états font partie du maillon, pas d'une passe
   ultérieure.

3. **Une release interne par SEMAINE** (TestFlight / Play interne) dès le
   maillon 2 — le délai de review s'apprivoise en le vivant tôt, et je
   teste sur mon téléphone au fil de l'eau, pas à la fin.

4. **Le budget de perf se mesure à CHAQUE maillon** : temps de démarrage,
   fps sur l'appareil bas de gamme, taille d'app. Une régression se corrige
   dans le maillon qui l'a créée, jamais « plus tard ».

5. **Jamais de secret dans l'app.** Tout appel qui porte une clé passe par
   le backend. L'app est publique et décompilable — c'est un invariant.

6. **Challenge en continu.** Incohérence dans le plan, coût évitable,
   simplification possible : dis-le AVANT de coder, pas après.

7. **Applique `LECONS_TERRAIN.md` en permanence** — en particulier :
   migration appliquée avant push, sécurité par script après chaque
   migration, vérifier que le correctif est dans le build livré, grouper
   les commits, capitaliser chaque incident dans le CLAUDE.md.

Commence par me montrer le découpage en maillons de l'audit, on valide,
puis maillon 1.

---

## PROMPT DE REPRISE (chaque nouvelle session)

Reprends le projet : lis CLAUDE.md, `docs/planning/`, et l'état du dernier
maillon (git log + plan d'avancement). Dis-moi en 5 lignes où on en est et
ce que tu attaques, puis continue la boucle — mêmes règles (appareil réel,
états offline/vide, release hebdo, budget de perf, un maillon à la fois).
