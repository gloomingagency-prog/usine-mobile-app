
- **osascript « tell application Terminal » BLOQUE depuis launchd** (pas d'autorisation
  Automation dans ce contexte) : l'écouteur mobile est resté suspendu. Ouvrir Terminal
  par `open -a Terminal fichier.command` (aucun Apple Event) — 30/08/2026.
- **Un `.command` lancé par Terminal depuis launchd n'a pas le PATH utilisateur** :
  `claude` introuvable, fenêtre fermée, aucun signal. Toujours un chemin absolu ET une
  preuve d'exécution (pid) vérifiée par l'appelant — « pas d'erreur » ≠ « ça a marché ».
- **`python3 - <<'EOF'` prend le heredoc comme STDIN** : `json.load(sys.stdin)` lit
  alors le script lui-même, pas le pipe — le dépôt échouait en silence. Script python
  dans un FICHIER dès qu'il doit lire stdin. Corollaire : ne jamais marquer une tâche
  « remise » avant la confirmation de son exécution réelle (le Lanceur confirme
  maintenant par les ids réellement déposés) — 31/08/2026.
- **Un juge IA sans barème ancré ne peut pas dire oui** : 56 notes émises, aucune au-dessus
  de 42, pour un seuil de feu vert à 55 — zéro feu vert en 14 dossiers, ce qui passait pour
  de la rigueur. Donner cinq paliers avec leur signification, PUIS recalibrer les seuils
  dessus (sans quoi le juge passe de « refuse tout » à « n'élimine rien »), PUIS mesurer le
  pouvoir discriminant par script — 01/09/2026.
- **Une chaîne s'arrête au premier maillon qui exige un clic humain** : 99 entrées en
  attente en amont, zéro devant le juge, un cron qui tournait chaque heure pour écrire
  « rien à analyser ». Franchir les maillons intermédiaires par le CODE avec un seuil
  explicite ; garder l'humain là où il engage l'argent — 01/09/2026.
- **Vérifier depuis là où l'outil TOURNE** : un tableau de contrôle qui lisait le disque
  local rendait « inconnu » sur l'hébergeur, précisément là où la question se pose. Faire
  remonter la preuve en base au moment où l'artefact est produit — et tester les URL
  plutôt que d'écrire « à re-tester avant soumission » — 01/09/2026.
