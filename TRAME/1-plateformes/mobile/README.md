# Trame projet MOBILE — apps & jeux, de l'idée aux stores

> Dossier AUTONOME : copiez-le tel quel dans chaque nouveau repo mobile —
> il contient tout (prompts adaptés mobile, playbook, leçons, template de
> règles). Son `.gitignore` interne (`*`) fait qu'il n'est JAMAIS commité
> dans le repo du projet : c'est un outil de travail, pas du code produit.
> Trame générale multi-concepts : `/Users/mehdi/code/TRAME_PROJET/`.

## Démarrer un projet mobile (5 minutes)

```
1. mkdir mon-app && cd mon-app && git init
2. cp -r /Users/mehdi/code/TRAME_PROJET_MOBILE ./TRAME_PROJET_MOBILE
   (le dossier s'auto-ignore de git — rien à configurer)
3. Ouvrir Claude Code, coller PROMPT_00_CADRAGE_MOBILE.md avec votre [IDEE]
4. Relire/corriger chaque livrable avant la phase suivante
```

## Les phases et leurs fichiers

| Phase | Fichier | Ce que vous obtenez |
|---|---|---|
| 0 · Cadrage | `PROMPT_00_CADRAGE_MOBILE.md` | Besoin structuré + challenge contre les règles des stores, états offline par écran |
| 1 · Architecture | `PROMPT_01_ARCHITECTURE_MOBILE.md` | Décisions numérotées : Expo/Supabase, offline, releases, perf, paiement |
| 1bis · Outils | `PROMPT_01B_OUTILS_AGENTIQUE_PROCESS.md` | Benchmark d'outils à date, niveaux d'automatisation |
| 2 · Règles | `PROMPT_02_REGLES.md` + `TEMPLATE_CLAUDE_MD_MOBILE.md` | Le CLAUDE.md mobile du projet |
| 3 · Construction | `PROMPT_03_BUILD_MOBILE.md` | La boucle : maillon → appareil réel → release hebdo |
| 4 · Qualité | `PROMPT_04_QUALITE.md` | Agents QA + gates humains |
| 5 · Amélioration | `PROMPT_05_AMELIORATION_CONTINUE_ET_DESIGN.md` | La boucle post-lancement |
| Référence | `PLAYBOOK_MOBILE.md` | Stack, contraintes stores, offline, spécial JEUX, checklist pré-store |
| Référence | `LECONS_TERRAIN.md` | 41 règles capitalisées (prod DelivUp + usine agentique ecom) — s'appliquent au mobile aussi |
| Référence | `PATTERN_USINE_AGENTIQUE.md` | Le niveau autonomie : boucle diagnostic→action→mesure→promotion, gates argent, résilience crons, multi-tenant J1 |
| Référence | `CONVENTIONS_TECHNIQUES.md` | Patterns transverses éprouvés |

## Les 5 réflexes qui distinguent le mobile du web

1. **Les stores sont un gate externe** : guidelines lues au cadrage, review
   vécue dès la semaine 2 (release interne hebdo).
2. **La release n'est pas continue** : les vieilles versions vivent des mois
   — rétro-compatibilité, feature flags, kill-switch.
3. **Offline d'abord** : chaque écran a son état sans réseau.
4. **Appareil réel** : le simulateur ment — tester sur un vrai téléphone
   bas de gamme à chaque maillon.
5. **La rétention est la métrique de vérité** (D1/D7/D30) — pas les
   téléchargements.

## Avant de construire : le gate de viabilité

Le store est une marketplace : on ne code pas avant d'avoir prouvé un
**wedge**. Le cadrage (phase 0, §2bis) mène une analyse de marché
adversariale — minage des plaintes réelles (avis 1-3★ des concurrents),
check sherlocking (l'OS peut-il absorber ta feature ?), canal de
distribution des 100 premiers utilisateurs AVANT de coder — et se conclut
par un verdict **VIABLE / NON VIABLE / À PIVOTER**. Un « non viable » à ce
stade économise 4 semaines : c'est un succès. Même exigence que l'ecom.


## Règle 30/08/2026 — web + PWA d'abord, native ensuite
Une app mobile a **par défaut une version web** (responsive, PWA, OTP) — les gens sont aussi
sur ordinateur ; la supprimer se justifie par écrit. Si une PWA suffit à tester le marché,
elle part en premier (sans revue Apple/Google, 4.3 durcie) ; la native (Expo) vient ensuite,
avec la traction. À challenger projet par projet. Recette `3-outillage/recettes/PWA_APPLICATION.md`.

## Ajouts 30/08/2026 (capitalisation usine apps mobiles)
- `DOCTRINE_PORTEFEUILLE.md` : faire PERCER une app (loi de puissance), « mieux pour moins cher » avec ses 3 garde-fous, archétypes compounding / cash / loterie — encodée dans le gate.
- `ANALYSE_MARCHE_STORES_2026.md` : règles Apple 4.3(a)/(b) durcies (juin 2026), Google Play (12 testeurs / 14 j, compte organisation), économie des portfolios, outillage — chaque fait sourcé et daté ; à re-vérifier avant engagement.
