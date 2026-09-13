# Identité — Cockpit de l'usine à apps mobiles

<!-- Gabarit de la recette 3-outillage/recettes/IDENTITE_PROJET.md, rempli le
     13/09/2026 en même temps que la mise à jour de la trame. Vérifié par
     verifier-identite.py (contrôle ⑱). -->

## Le concept, en une phrase
**Le poste de pilotage d'une usine qui fabrique des apps** : le radar trouve,
le gate juge, l'humain valide l'argent. Le monde d'où ça vient est celui de
l'**atelier et du tableau de contrôle** — des voyants, des rangées, des
verdicts — jamais celui du réseau social ni du tableau de bord marketing.

**Registre** : admin (densité Linear / Stripe) · **Ce qu'on doit VOIR en 2 s** :
ce qui est cassé, ce qui attend une décision, où on en est.

## Source de l'identité
- [x] Dérivée du concept (outil interne, aucun client à relever)

## 1. Marque et monogramme
- Le nom posé : **Cockpit**, avec l'accent sur la seconde moitié du mot dans
  l'en-tête (`.brand span`).
- Icônes PWA existantes (`pwa-192.png`, `pwa-512.png`) générées par route.
- **Dette assumée** : pas encore de monogramme vectoriel propre. L'outil est
  à usage unique (un seul utilisateur, jamais distribué) — c'est le seul
  endroit où la marque n'a pas d'audience. À reprendre si le cockpit s'ouvre.

## 2. Accent — la couleur pleine et rare
- `--accent: #0e7a6e` (clair) / `#3fb9a4` (sombre) — **le vert des voyants d'un
  tableau de contrôle** : la couleur qui dit que la chaîne tourne. Elle n'est le
  défaut d'aucun framework, et elle se distingue de l'orange de
  `pronos-potes` : deux projets de l'atelier ne partagent jamais un accent.
- Porté par : action primaire · onglet actif · anneau de focus · pastille du
  maillon courant. Rien d'autre.

## 3. Les deux tons de vie
- `--vie-1: #5b7fbf` — **le bleu acier de la machine**. Distingue ce que l'usine
  fabrique TOUTE SEULE : builds, crons, radar, agents. Déjà en service sous le
  nom `--build` (conservé en alias : les pastilles de catégorie l'utilisent).
- `--vie-2: #6b5b95` — **l'encre du registre**. Distingue ce que l'HUMAIN a
  tranché et qui est gravé : décisions, leçons, verdicts passés outre. Une
  couleur d'écriture, pas de signal.
- Jamais en aplat : uniquement en teintes diluées dans le fond.

## 4. Typographie de tête
- Display : **Sora** (600/700, `next/font`) · Corps : **IBM Plex Sans**.
- Pourquoi cette voix : une grotesque géométrique un peu technique, lisible en
  rangées denses — l'écriture d'un instrument, pas d'un magazine. Le corps Plex
  vient du même monde (IBM l'a dessinée pour ses outils).

## 5. Images et traitement
- Nature : **aucune photographie**, et c'est un choix — un outil d'atelier ne
  s'illustre pas, il s'affiche. Le traitement unique est celui des **rangées et
  des pastilles** : pastille ronde colorée + rangée dense + chiffre tabulaire.
- Livrées : `og:image` (route `opengraph-image`), icônes PWA.
- États vides : `.empty` et `.au-repos` — ce dernier ne dit pas « vide » mais
  ce que l'usine fait pendant qu'on ne regarde pas.

## 6. Signature graphique répétable
- Le geste qui revient : **la pastille ronde de catégorie** (`.dot-*`,
  `.pastille`, `.rang-pastille`) posée devant chaque rangée, et le **filet
  gauche coloré** des blocs de consigne (`.consigne`, `.alerte`,
  `.etat-demarche`) qui dit d'un coup d'œil s'il faut agir, patienter ou lire.
- **Test du logo caché** : une capture du cockpit se reconnaît à ses rangées à
  pastilles et à ses filets de consigne — aucune autre app de l'atelier n'a
  cette densité.

## 7. Ton d'écriture
1. **On nomme le geste, pas l'objet** — « Copier la dénomination légale », pas
   « Valeur ». Le cockpit se lit au téléphone, au milieu d'un formulaire tiers.
2. **On écrit POURQUOI, et on date** — « bloqué depuis le 12/09 », jamais
   « erreur ». Une consigne sans raison se re-discute à chaque visite.
3. **On n'affirme jamais plus que ce qu'on mesure** — « inconnu » est un état
   légitime, à côté de « ok » et « manque ». Un tableau vert obtenu par
   optimisme est pire qu'aucun tableau.

## Ce que la charte NE touche pas
La matière reste celle de `NIVEAU_PREMIUM.md` : ombres teintées à deux couches,
rayons 10/16/24, trois durées sous 400 ms, bordure OU ombre. C'est la
séparation `identite.css` / `globals.css` qui le garantit — on peut rhabiller le
cockpit sans toucher à sa finition.

## Preuves
- `verifier-identite.py` : 13/09/2026 — 3 manquements AVANT, 0 après.
- `verifier-premium.py` : 13/09/2026 — les signalements restants portent sur
  des couleurs d'e-mail et d'images générées, hors de portée d'une variable CSS.
- Test du catalogue (posé à côté de `pronos-potes`) : non échangeables — l'un
  est vert sobre en rangées denses, l'autre orange parquet en capitales
  condensées.
