# Audit de mise à niveau — usine-mobile-app (2026-09-01) — pré-rempli par auditer.sh

> **Niveau atteint : 21/23 conforme · 2 partiel · 0 absent** (preuves mécaniques = greps ; l'agent CONFIRME sur captures et runs réels — skill `audit-trame`). Un ⬜ (sans objet) se justifie ; un ✅ mécanique n'est pas une preuve visuelle.

## Preuves mécaniques
- [ ] ✅ Décisions avec avis/chiffres — preuve : 34 fichier(s) « gate », 27 fichier(s) verdict/QA
- [ ] ✅ Socle/QA des sorties IA — preuve : 27 fichier(s) QA/verdict, 0 fichier(s) IA
- [ ] ✅ Analyse de marché versionnée — preuve : 1 doc(s) marché dans docs/
- [ ] ✅ P&L / rentabilité par code — preuve : 3 fichier(s) marge/pnl
- [ ] ✅ Argent gaté (billing/paiement) — preuve : 13 fichier(s)
- [x] ✅ Charte en tokens — preuve : `verifier-charte.mjs` (dans `verifier.sh`) : **0 couleur à corriger, 84 usages légitimes triés** (définitions de jetons, e-mails HTML, icônes générées) — 07/09/2026. Le « 112 hex » du grep comptait les jetons eux-mêmes : un compteur qui ne trie pas fait migrer ce qui n'a pas à l'être.
- [ ] ✅ Primitives accessibles — preuve : 0 confirm() natif(s)
- [ ] ✅ Responsive (min-width:0 / media) — preuve : 8 min-w-0, 9 @media — À PROUVER par capture 390 px
- [ ] ✅ Script de capture (audit visuel) — preuve : 3 fichier(s) playwright/puppeteer
- [ ] ✅ PWA (manifest, service worker push, notifications) — preuve : 2 fichier(s)
- [ ] ✅ Connexion par OTP (obligatoire en PWA) — preuve : 2 fichier(s) otp
- [ ] ✅ Jobs longs hors serverless (file/queue) — preuve : 3 fichier(s) queue, 0 maxDuration
- [ ] ✅ Tâches planifiées surveillées (heartbeat/journal) — preuve : 14 fichier(s)
- [ ] ✅ Replis IA — preuve : 8 fichier(s) repli/fallback
- [ ] ✅ Aucun secret côté client — preuve : 0 NEXT_PUBLIC_*SECRET/KEY/TOKEN
- [ ] ✅ Webhooks signés/idempotents — preuve : 4 fichier(s) hmac/signature
- [ ] 🟡 Sécurité base par script (RLS/policies) — preuve : 0 fichier(s) SQL RLS
- [ ] 🟡 Erreurs (Sentry) — CODE POSÉ le 08/09/2026 : `@sentry/nextjs`, `instrumentation.ts` (+ `onRequestError`, qui seul fait remonter une page serveur qui plante), configurations serveur/edge/client, `withSentryConfig`. **Inerte tant que `SENTRY_DSN_COCKPIT` est absent** — reste 🟡 jusqu'à la création du projet Sentry (geste humain : démarche `sentry-cockpit` au cockpit). Du code sans DSN ne surveille rien : le cocher vert serait un mensonge.
- [ ] ✅ Analytics produit — preuve : 1 fichier(s)
- [x] ✅ Tests — preuve : vitest + 16 tests verts (signature HMAC, badges, lexique), branché dans verifier.sh — 2026-09-07
- [ ] ✅ CLAUDE.md à jour — preuve : 155 lignes, règles permanentes : 1 mention(s)
- [ ] ✅ Registre des leçons — preuve : 1 fichier(s) LECONS
- [ ] ✅ Revue de pilotage sur chiffres — preuve : 4 fichier(s)

## À confirmer sur preuves réelles (l'agent)
- Capture desktop + 390 px de chaque écran principal (`TRAME/3-outillage/scripts/capturer.mjs`) : débordements ? vides expliqués ? actions longues visibles ?
- Une décision affichée avec avis + chiffres vs seuils ? Une auto-décision tracée ?
- Un repli IA exercé en réel ? Un job long lancé depuis un bouton et exécuté hors serverless ?
- Doctrine commerce : quelle vente est retardée ? quel profit laissé sur la table ? paiement immédiat par défaut ?

## Plan de mise à niveau — par ce que chaque maillon DÉBLOQUE (à ordonner par l'agent)
6. Charte en tokens
- [x] **20. Tests — LIVRÉ le 2026-09-07** : vitest + `npm test` ; 16 tests sur la logique pure
  (signature des liens d'action, badges de statut, lexique). Correction au passage :
  `termeDe` ne matche plus un terme à l'intérieur d'un autre mot (« go » dans
  « Google ») — frontière de mot des deux côtés. Relancé par `./verifier.sh`.

Règle : un maillon à la fois, non destructif, testé en réel, commité, coché ici. Leçon → `trames.sh lecon`.
