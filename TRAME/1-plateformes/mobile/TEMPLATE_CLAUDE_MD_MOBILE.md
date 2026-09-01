# Modèle de CLAUDE.md — projet MOBILE

> À produire en phase 2 (adapter chaque section au projet, supprimer ce qui
> ne s'applique pas). C'est la mémoire du projet : l'agent le lit à chaque
> session. Y intégrer les règles de `LECONS_TERRAIN.md` dès le jour 1.

```markdown
# [NOM DU PROJET] — guide pour Claude Code

[2 lignes : ce que fait l'app, pour qui.]

## Stack retenue
- **Expo (React Native + TypeScript)** — builds EAS, OTA pour le JS.
- **Supabase** : Postgres (source de vérité), Auth, Storage.
- **Sentry** : crash reporting, branché depuis le maillon 1.
- **RevenueCat** : achats/abonnements (si paiement).
- **PostHog** : entonnoirs + rétention D1/D7/D30.

## Règles non négociables
1. **Aucun secret dans l'app.** L'app est décompilable — toute clé vit côté
   serveur (Edge Function / backend), jamais dans le bundle ni en env EXPO_PUBLIC.
2. **Tout écran a 3 états** : normal, VIDE, SANS RÉSEAU. Un écran sans ses
   3 états n'est pas terminé.
3. **Test sur appareil réel avant tout commit de maillon** — le simulateur
   ne compte pas.
4. **Budget de perf** : démarrage < 2 s, 60 fps sur [APPAREIL BAS DE GAMME
   DE RÉFÉRENCE], app < 50 Mo — mesuré à chaque maillon.
5. **Rétro-compatibilité** : les vieilles versions vivent des mois — une API
   ne casse jamais un contrat existant ; les coupures passent par le
   kill-switch (mise à jour forcée), testé.
6. **RLS/policies par script idempotent** rejoué après CHAQUE migration —
   jamais posées à la main (incident DelivUp : 88 tables ouvertes).
7. **Migration appliquée avant de pousser** le code qui s'en sert.
8. **Une release interne par semaine** (TestFlight / Play interne).
9. **Permissions demandées au moment de la valeur**, jamais au premier
   lancement en rafale.
10. **[JEU] L'économie du jeu vit en tables de données** — l'équilibrage se
    calibre sur la télémétrie réelle, jamais au ressenti.

## Quotas et plans (remplir AVANT le premier maillon)
- EAS build : [n] builds/mois du free tier — les grouper.
- Supabase : [plan] — limites listées.
- Review stores : compter 1-7 jours par soumission binaire.

## Ce qui reste à faire (ne pas supposer que c'est fait)
- [tenu à jour en continu — chaque incident devient une règle ici]
```
