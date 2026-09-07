# Backlog — propositions non retenues, et pourquoi

> Chaque session se termine par trois propositions (Feature / Design / UX).
> Celles qui ne sont pas prises descendent ici avec leur décision — sinon
> elles reviennent à chaque session, et on repropose ce qui a déjà été
> écarté.
>
> Une proposition consignée ici n'est pas morte : elle attend un contexte.
> La colonne « ce qui la réveillerait » dit lequel.

## En attente d'un déclencheur

| Proposition | Décision | Ce qui la réveillerait |
|---|---|---|
| Détecter les `go` qui se ressemblent trop (risque Apple 4.3 sur un flot d'apps voisines) | Non prise — un seul dossier sera construit à la fois pour l'instant | Le jour où deux apps du portefeuille sont en build simultané |
| Comparer deux `go` côte à côte sur leurs quatre dimensions | Non prise — les deux `go` du moment sont écartés au profit d'une idée retenue à la main | Trois `go` ou plus en attente de décision |
| Rappel quand une mesure écrite à la main vieillit (relevé QA daté en dur) | Non prise — une seule mesure concernée | Une deuxième mesure manuelle datée dans le cockpit |
| Vérifier après écriture dans les scripts d'édition (utilitaire commun) | Non prise — corrigée au cas par cas | Une seconde leçon perdue par une écriture non vérifiée |
| Marqueur « réhabilité » sur les 7 dossiers passés de kill à pivot | Non prise — ils sont désormais triés par « actionnable / en veille », ce qui répond mieux | Un nouveau recalcul massif de verdicts |
| Proposer automatiquement un meilleur voisin à miner | Non prise — fait à la main, et la mesure a montré qu'une meilleure référence ne donne pas forcément un meilleur dossier | Une troisième idée manuelle mal jugée faute de référence |
| Mesurer la variance du gate (trois analyses du même dossier) | **À reprendre** — six passages ont donné 37→55, et personne ne sait quel crédit accorder à un verdict | Avant la prochaine décision de build fondée sur un écart de moins de 10 points |
| Afficher un intervalle plutôt qu'un nombre (« 45-55, trois mesures ») | Dépend de la mesure de variance ci-dessus | Quand la variance sera chiffrée |
| Migrer « les 112 hex en dur » du cockpit vers des jetons (proposition OpenCode, 2-4 j) | **Non prise** — le compte est mécanique : `verifier-charte` trie déjà et rend 0 défaut réel, 84 usages légitimes. Migrer des définitions de jetons vers des jetons est un travail sans objet | Le jour où `verifier-charte` rend plus de 0 |

## Prises et livrées

Pour mémoire, et pour ne pas les reproposer : point d'entrée `verifier.sh`,
hook de pré-push, page santé, page chemin critique, lexique au survol,
motif d'écartement, tri actionnable/veille des pivots, atouts du porteur,
recalcul des verdicts sans rappeler l'IA, « retenir malgré le verdict »,
banc de tests du cockpit (plomberie puis jugement métier), garde-fous
remontés sur la page Statut, un seul registre de leçons.
