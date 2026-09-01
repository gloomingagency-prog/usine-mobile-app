# Phase 1 · Architecture MOBILE — l'audit pré-implémentation

> Après le cadrage relu et corrigé. Durée : 1 session.
> Livrable : `docs/planning/AUDIT_PRE_IMPLEMENTATION.md`, décisions numérotées.

---

## PROMPT À COLLER

Le cadrage est validé (`docs/planning/CADRAGE.md`). Écris l'audit
pré-implémentation avec des DÉCISIONS NUMÉROTÉES (D1, D2…) que je valide une
à une. Point de départ par défaut (justifie tout écart) :

- **App : Expo (React Native + TypeScript)** — builds EAS, OTA updates pour
  le JS, un seul code iOS/Android. Écart possible : Godot si c'est un jeu
  dont le gameplay est le cœur (physique, perfs), à justifier.
- **Backend : Supabase** (Postgres + Auth + Storage) — et TOUTES les leçons
  de `LECONS_TERRAIN.md` s'appliquent : RLS par script idempotent rejoué
  après chaque migration, selects explicites, rôles vérifiés.
- **Erreurs : Sentry** (SDK React Native) dès le maillon 1.
- **Paiement : RevenueCat** au-dessus des IAP si abonnement/achats.
- **Analytics : PostHog** (free tier) — entonnoirs + rétention.

L'audit couvre, avec une décision par point :
1. **Plateformes et ordre de sortie** (iOS d'abord ? Android d'abord ? les deux ?)
2. **Stratégie offline** : quelles données en cache local (quelle lib —
   MMKV/SQLite), quelle file d'attente d'écritures, quelle résolution de
   conflits à la resynchronisation
3. **Stratégie de release** : rythme TestFlight/Play interne (hebdo dès le
   maillon 2), OTA vs build natif (qu'est-ce qui déclenche un passage en
   review ?), mise à jour forcée/kill-switch, rétro-compatibilité API
   (les vieilles versions vivent des mois)
4. **Navigation et écrans** : la carte des écrans avec leur état offline
5. **Modèle de données** : schéma + qui écrit quoi (client vs serveur),
   invariants de sécurité (jamais de secret dans l'app — elle est
   décompilable par n'importe qui)
6. **Budget de performance chiffré** : démarrage < 2 s, 60 fps sur un
   Android à 200 €, app < 50 Mo — et COMMENT on le mesure à chaque maillon
7. **Circuit de paiement** de bout en bout (sandbox → prod, restauration
   d'achats, remboursements)
8. **Notifications** : lesquelles, déclenchées par quoi, et le moment où on
   demande la permission
9. **Découpage en maillons** pour la phase 3 — le maillon 1 est TOUJOURS :
   app squelette installée sur un vrai appareil + Sentry qui remonte un
   crash de test + CI qui build

Pour un JEU, ajoute : moteur retenu, boucle cœur (le prototype gris est le
maillon 1), économie du jeu en TABLES de données modifiables sans
redéploiement, télémétrie d'équilibrage.

Challenge mes réponses du cadrage si l'architecture les contredit.
