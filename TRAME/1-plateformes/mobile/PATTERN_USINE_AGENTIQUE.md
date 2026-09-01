# Pattern · L'usine agentique — boucle d'autonomie & ops résilientes

> Capitalisation de l'usine ecom (juillet-août 2026) : l'architecture d'un
> produit qui **se pilote et s'améliore seul** dans des limites prouvées.
> Ces patterns sont TECH-AGNOSTIQUES — ils valent pour une app mobile avec
> backend automatisé, un jeu qui s'équilibre par télémétrie, ou tout produit
> où une boucle agentique tourne 24/7. À lire après `PROMPT_01B` (les 4
> niveaux d'automatisation) : ce fichier détaille comment on construit le
> **niveau autonomie** SANS jamais lâcher la main sur l'argent ni la qualité.

Principe directeur, non négociable : **l'IA argumente, le CODE tranche,
l'HUMAIN valide l'argent.** Tout le reste en découle.

---

## 1 · La boucle d'autonomie (le cœur)

Le piège classique d'un « agent autonome » : il propose des actions en
**texte libre** que personne n'exécute, ou pire, qu'il exécute sans garde-fou.
Résultat vécu avant correction : la boucle tournait à vide (le diagnostic
proposait « baisser les prix » en prose, aucun exécuteur ne matchait) et les
statistiques d'efficacité ne s'accumulaient jamais par type d'action.

La solution en cinq maillons :

### a. Taxonomie FERMÉE d'actions (pas de texte libre)

Une liste finie de codes d'action, chacun portant des drapeaux :

```
CODE_ACTION = {
  libelle,        // humain
  pourIa,         // la ligne injectée dans le prompt du diagnostic
  argent: bool,   // true = touche à l'argent → JAMAIS exécutable en auto
  executable: bool // false = pas d'exécuteur codé → reste une proposition
}
```

L'IA du diagnostic **choisit un code dans cette liste** (+ des params), elle
n'invente pas d'action. Le CODE valide le code proposé (`estCodeAction`) :
un code inconnu retombe automatiquement en simple proposition, jamais
exécuté. Les actions deviennent des **types stables** → les mesures
d'efficacité s'accumulent enfin par type.

### b. Dispatcher avec pouvoirs REVALIDÉS à l'exécution

Un exécuteur par code. Le dispatcher n'exécute une action `auto` que si :
- le code est `executable` ET **non-`argent`** (défense en profondeur : même
  si la config listait une action argent en auto par erreur, le CODE refuse) ;
- le pouvoir est **revalidé EN BASE au moment de l'exécution** (pas au moment
  du diagnostic) — retirer un pouvoir a effet immédiat, même sur les actions
  déjà en file ;
- une seule exécution par code et par passe.

Chaque résultat est journalisé (exécutée/échec/ignorée + résumé), un échec
lève une alerte. **Prouvé en réel** : une action argent frauduleusement
marquée `auto` a été bloquée par le code (« action argent — gate humain
requis »), pas par la config.

### c. L'argent prépare un GATE OUTILLÉ, il ne s'exécute jamais

Une action qui touche à l'argent (changer un prix, engager une dépense) ne
modifie rien : elle **prépare un dossier de décision entièrement chiffré par
le code** — valeur proposée, impact recalculé (marge, P&L revalidé aux
conditions réelles, refus si non viable), avant/après. L'humain valide dans
une file « À traiter » → le CODE applique alors le changement dans le système
réel + trace dans l'audit. L'argent garde son gate, mais la friction
disparaît (l'humain lit deux chiffres et clique).

### d. Mesure différée (J+7) : la boucle d'apprentissage

Chaque action exécutée est mesurée après N jours contre un **snapshot de
référence pris AVANT** (KPIs du jour de l'action). Verdict par code :
positif / négatif / neutre / indéterminé. Sans mesure, une action « auto »
est une croyance ; avec, c'est une hypothèse falsifiable.

### e. Promotion/rétrogradation PAR PREUVES (jamais par confiance)

Une action ne devient `auto` que par un **gate de promotion** déclenché sur
preuves : min. N mesures J+7, **zéro négative**, taux de réussite ≥ seuil.
L'humain valide l'octroi (réversible : le retirer la repasse en proposition).
Symétrique : une action déjà auto dont la preuve se dégrade est **proposée à
la rétrogradation**. L'usine GAGNE son autonomie sur preuves, elle ne se la
donne pas.

> **Seed prudent** : n'accorder d'emblée en `auto` que les actions déjà
> exécutées sans condition par ailleurs (ex. un rafraîchissement idempotent
> que le cron faisait déjà) — zéro risque nouveau, et l'octroi est audité.

---

## 2 · Multi-tenant DÈS LE PREMIER JOUR (la dette la plus chère)

Erreur vécue : construire mono-tenant « pour aller vite », puis rétrofitter.
Le coût du rétrofit dépasse de loin l'économie initiale.

Règles à poser AVANT la première ligne de logique métier :
- **Credentials/config par tenant en base** + un résolveur avec repli global
  (`configPour(tenant)` → creds du tenant sinon défaut). Un seul point de
  résolution, utilisé partout.
- **Rattacher chaque entité à SON tenant à la création** (`tenant_id` écrit
  au moment où l'entité rejoint le tenant), et **scoper TOUTES les sélections
  par tenant**. Le piège : une requête « le dernier X retenu » sans filtre
  tenant fonctionne en démo mono-tenant et sert les données du mauvais tenant
  dès le second. Vérifier chaque sélection globale.
- Une ressource déjà rattachée à un autre tenant n'est **jamais** reprise.

Pour un produit mobile multi-compte/multi-org : c'est la même chose que
l'isolation RLS de `LECONS_TERRAIN` (règles 7, 11), poussée jusqu'aux
sélections applicatives.

---

## 3 · Résilience des tâches planifiées (l'usine tourne 24/7)

> Voir aussi la skill `resilient-scheduled-job`. Points durs vécus :

- **Verrou anti-chevauchement atomique.** Un cron relancé pendant qu'une
  exécution tourne ne doit pas doubler le travail (doubles gates, doubles
  écritures). Insert-si-absent en UNE requête (`INSERT … SELECT … WHERE NOT
  EXISTS … running`). Un `running` plus vieux que 2× la durée normale = un
  crash (machine coupée, timeout) → on le marque `error` et le verrou **se
  libère seul**. Testé : pose / refus pendant run / reprise après crash.
- **Purge intégrée.** Les heartbeats/succès s'accumulent (des milliers de
  lignes/mois) — purger les succès anciens au passage d'un cron de
  maintenance ; **garder les erreurs** (mémoire d'incident).
- **Le déploiement n'est pas un git pull.** Sur la machine qui porte les
  crons, la source de vérité reste le poste + le dépôt ; la machine reçoit
  par `rsync` (jamais d'édition directe). Une commande, build qui échoue =
  pas de redémarrage (l'ancienne version continue).

---

## 4 · La surveillance ne doit JAMAIS partager le chemin mort (leçon la plus chère)

Incident : les crons applicatifs ont été **muets 16 jours** sans que
personne le sache — un pare-feu bloquait le trafic interne vers l'admin, et
le surveillant de cohérence passait par **le même chemin bloqué** que les
surveillés. Le veilleur était aveugle de la même cécité.

Règles qui en découlent :
- **Un cron silencieux au-delà de 2× sa cadence = PANNE, pas un retard** →
  alerte CRITIQUE + notification e-mail (digest). Les alertes `warning`
  existantes sont **promues** en critique quand la panne s'aggrave, au lieu
  de rester cachées derrière leur ancienne sévérité.
- **Le contrôle de cohérence se fait sur les DONNÉES RÉELLES** (déclaré ↔
  vécu : les crons ont-ils écrit ? les tâches IA ont-elles un modèle ? les
  règles requises existent-elles ?) — pas sur une hypothèse de bon
  fonctionnement.
- **Une page de statut PUBLIQUE, lecture seule, zéro donnée sensible**
  (heartbeat, dernier cron par agent, compteurs de files) — consultable du
  téléphone sans se connecter, avec l'**uptime par agent** (on voit si TOUT
  dormait ou juste un workflow). C'est ce qui aurait rendu le trou de 16
  jours visible en un regard.

---

## 5 · Le pipeline agentique de production (rappel des invariants)

Repris de `PROMPT_01B` et durci par la prod :
- **L'IA ne décide jamais d'une donnée métier** (prix, montant, statut).
- **Chaque sortie IA a son QA** (contre-lecture vs sources) ; **chaque sortie
  client-facing a un gate humain OU un repli déterministe** — jamais un
  placeholder, mais une version **factuelle construite par le code** (les
  faits vérifiés + rien d'inventé).
- **Sources pauvres → enrichir AVANT de générer.** Un modèle nourri d'un
  titre brut invente des bénéfices que le QA rejette (à raison). Extraire les
  faits d'abord (ex. lecture VISION d'une infographie produit ; ne rapporter
  que le lisible) puis générer sur cette base.
- **Garde amont = garde aval.** Quand un QA rejette en boucle un même motif,
  vérifier que le prompt en amont interdit **le même motif**, pas une liste
  plus étroite. (Cas réel : le QA refusait « sans faille / sans erreur » —
  des promesses de perfection — que le prompt n'interdisait pas ; aucune
  fiche ne passait, QA bloqué à 35. Alignement → QA 95.)
- **Catalogue de modèles configurable par tâche en base** + repli
  inter-fournisseurs sur panne (jamais re-essayer le même compte à sec).
- **Idempotence des entrants** : les webhooks rejouent — dédupliquer
  (select-puis-insert, fenêtre de temps), signer et vérifier (fail-closed).

---

## 6 · Discipline de capitalisation (ce qui fait durer tout ça)

- **Toute erreur corrigée = une ligne dans `LECONS_TERRAIN.md` + le process/
  garde-fou mis à jour dans la MÊME session.** Une leçon qui ne modifie pas
  un process n'est pas apprise.
- **L'état du projet dans le `CLAUDE.md` se reconsolide régulièrement** — un
  état vieux de deux semaines fait prendre de mauvaises décisions.
- **Fin de chaque itération : 3 propositions concrètes** (Feature / Design /
  UX), ancrées dans ce qui vient d'être livré (cf. `PROMPT_05`).
