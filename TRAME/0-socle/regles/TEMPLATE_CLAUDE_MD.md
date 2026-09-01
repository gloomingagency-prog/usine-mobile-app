# Gabarit de CLAUDE.md

> Le CLAUDE.md de Delivup, anonymisé en gabarit. Remplacez les [CROCHETS], supprimez ce
> qui ne s'applique pas — mais gardez la structure : elle a fait ses preuves.

---

```markdown
# [PROJET] — guide pour Claude Code

[Une phrase : ce qu'est le produit.] Contexte complet dans `docs/planning/` — à lire
avant toute décision structurante, notamment `AUDIT_PRE_IMPLEMENTATION.md`.

## Stack retenue

- **[Framework front+back]** pour chaque application — pas d'API séparée.
- **[Base de données]** : source de vérité unique. **[ORM]** : schéma unique dans
  `[chemin]`, migrations GÉNÉRÉES (jamais écrites à la main).
- **[Email]** : un seul fournisseur — ne pas en réintroduire un second.
- **[Automatisation]** : hors de ce repo ; jamais appelée directement depuis du code
  client (voir Sécurité).
- **[Validation]** : toute entrée réseau passe par un schéma de validation.

## Structure du repo

[arbre : apps, package partagé, docs/planning]
Le package partagé contient le strict commun (schéma, clients techniques, validation,
rendu de gabarits). Si un ajout ne sert qu'à une app, il vit dans cette app.

## Base de données — pas de SQL écrit à la main

`[schema]` est la SEULE source de vérité. Toute évolution : modifier le schéma →
générer la migration → l'appliquer. Ne jamais éditer une migration générée.
[Pièges connus du driver : ex. les numériques rendus en string → toujours convertir.]

## Règle non négociable : les apps se déploient séparément

Deux déploiements, deux domaines. JAMAIS : session/cookie partagé entre apps,
build de l'une dépendant de l'autre, logique métier d'une app dans le package partagé.

## Sécurité — patterns en place, à respecter

- **[App client] n'a pas de session utilisateur** : accès par lien à usage unique
  (table de tokens). Ne pas introduire de compte sans décision explicite.
- **Aucun secret côté navigateur.** Toute clé reste dans une route serveur.
- **Les clients techniques contournent les protections de la base** : toute fonction
  qui les utilise filtre explicitement par identifiant après vérification d'un token.
- **Ne jamais appeler [l'automatisation] depuis une route** : écrire l'ÉTAT en base,
  laisser le webhook base-de-données notifier. Les routes ne connaissent aucun secret
  du moteur d'automatisation.

## IA — la machine assemble, elle n'invente jamais

- Les chiffres, prix et décisions viennent du CODE ; l'IA lit (vision/analyse), rédige
  et exécute ; l'humain valide aux gates. Rien ne part chez un client sans validation.
- Modèles configurés par tâche dans la table `[ai_model_settings]` — lue à l'exécution,
  modifiable dans l'admin sans redéploiement.
- Chaque génération passe par un agent QA (contre-lecture contre ses données sources,
  verdict + score historisés dans `[qa_reviews]`).

## Documents générés

Toujours stocker À LA FOIS les données structurées qui ont servi ET l'instantané rendu
réellement montré — jamais l'un sans l'autre. Templates de messages en base, lus au
moment de l'envoi (modifiables dans l'admin sans redéploiement).

## Méthode de travail

- Maillon par maillon : un maillon = code + TEST EN RÉEL bout en bout + commit +
  pipeline visuel (`/pipeline`) mis à jour. Jamais deux chantiers ouverts.
- Proposer les optimisations et signaler les incohérences au fil de l'eau.
- Un client/lead de test préfixé `[TEST]` sert à tous les tests bout en bout.

## Avant de committer

- `[commandes de build des apps]` doivent passer.
- [Pièges de build connus, ex. pages dynamiques à forcer.]
- Exclure systématiquement du commit : `[fichiers de secrets, .mcp.json…]`.

## Ce qui reste explicitement à faire (ne pas supposer que c'est fait)

- [Authentification staff / RLS / rate-limits — l'app n'est pas exposable telle quelle]
- [Vérification de signature des webhooks entrants]
- [Passage des produits de paiement en mode réel]
- [Liste vivante — la mettre à jour à chaque maillon terminé]
```
