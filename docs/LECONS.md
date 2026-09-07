
## 2026-09-07 — Une cadence « par défaut » fabrique des pannes

La veille prêtait 24 h à tout job sans `expected_every_sec`. Le script de
captures store pose volontairement NUL (« une capture n'est pas
périodique ») : chaque matin, e-mail « critique » pour captures-fr/en
« silencieuses depuis 116 h » — pendant que le radar et le gate tournaient
normalement. Le bruit use la confiance dans les vraies alertes. Règle : un
job sans cadence déclarée n'est pas un cron → aucune alerte de silence
(les erreurs restent signalées, la fraîcheur des captures reste lisible sur
/sante et dans « prêt à publier »). Le contrat d'un champ NUL se respecte
partout où il est lu — l'accueil le faisait déjà, pas la veille.
