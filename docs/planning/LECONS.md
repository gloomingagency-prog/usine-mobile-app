# Registre des leçons — usine à apps mobiles

> Les pièges de CODE et d'OUTILLAGE propres à ce dépôt : le piège, la cause,
> le correctif, la règle. Les leçons génériques (méthode, notation IA,
> chaînes, cockpits) vivent dans la trame — `TRAME/0-socle/lecons/` — et
> profitent à tous les projets.
>
> À relire avant de toucher au gate, aux scripts de capture, ou au cockpit.

## Gate de viabilité

| Piège | Cause | Correctif | Règle |
|---|---|---|---|
| **Zéro `go` en 14 dossiers**, pris pour de la rigueur (01/09/2026) | Prompt « sois pessimiste » SANS barème : 56 notes, aucune > 42, seuil de `go` à 55 → verdict décidé d'avance | `GRILLE_NOTATION` : cinq paliers avec leur signification et ce qui les mérite | Une échelle sans barème s'écrase dans la moyenne basse |
| Après correction : **5 `go`, 0 `kill`** (01/09) | Échelle réancrée SANS toucher aux seuils — ils avaient été fixés pour l'ancienne | Seuils lus sur le barème : `go` si p ≥ 60 et min ≥ 55 ; `kill` si meilleure note < 50 ou p < 45 | Recalibrer les seuils fait partie du réancrage, ce n'est pas une étape optionnelle |
| Dossiers du 11/08 comparés à ceux du 01/09 | `on conflict do nothing` + requête ignorant les idées déjà jugées → réanalyse impossible | `CALIBRATION` versionnée dans chaque dossier ; `--reanalyser` reprend ce qui a un autre barème | Un verdict sans sa calibration est une note sans son barème |
| Refaire 14 analyses pour un simple changement de seuil | Les notes ne changent pas quand la RÈGLE change | `--recalculer` rejoue `calculerVerdict` sur les notes stockées | Rappeler l'IA ajouterait un bruit qui masquerait l'effet du seuil |
| La réanalyse suspendait la passe horaire 20 min | Elle prenait le verrou `gate-viabilite` | Verrou `gate-reanalyse` distinct, `expected_every_sec` NUL | Une maintenance ne prend pas le verrou de la production |
| **99 idées bloquées, 0 devant le gate** (01/09) | Rien ne promouvait `nouvelle` → `a_analyser` : il fallait un clic humain par idée | Le gate promeut lui-même quand sa file est vide (seuil 40 ; 17 idées sur 99) | Promouvoir n'engage ni build ni argent — c'est une décision de code |

Garde-fou permanent : `pnpm calibration` (dans `gate/`) sort en **erreur** si
le gate cesse de discriminer. Il a lui-même dû être corrigé le jour de sa
création — il alertait sur l'amplitude brute alors que la répartition des
verdicts (1 `go` / 9 `pivot` / 4 `kill`) prouvait le contraire.

## Captures de fiche store (`captures-store.mjs`)

| Piège | Cause | Correctif |
|---|---|---|
| Captures FR à **12 jours de retard** | Le script disait « changer la langue à la main » | `basculerLangueParEcran` touche l'onglet Profil ; les libellés `English`/`Français` ne sont pas traduits, donc reconnaissables dans les deux langues |
| Barrière parentale jamais détectée en FR | Motif écrit en dur AVEC accents, comparé à du texte désaccentué par `normaliserTexte` | Titre et bouton tirés du dictionnaire i18n (`gate.title`, `gate.confirm`) |
| L'arbre rendait « Languages / QWERTY » | `uiautomator dump` restitue la fenêtre au premier plan — le clavier | Bascule sur l'IME **vocal** : il accepte `input text` sans dessiner. Tout désactiver casse la saisie (plus de destination) |
| « barrière franchie » écrit 4× sur un écran immobile | Le script annonçait l'action, pas l'effet | Constat de la disparition ; validation par `keyevent 66` (`onSubmitEditing`) car les dumps parallèles consommaient le tap |
| Capture de l'atelier au **champ vide**, livrée quand même | Tap à « 42 % de la hauteur » alors que la mission est tirée parmi 24 libellés de longueurs variables | Champ visé dans l'arbre ; **exception levée** si la saisie n'aboutit pas |
| Prompt FR affiché « bleu a trois yeux… drole » | `adb input text` ne transmet que de l'ASCII | Phrase choisie sans accent (« qui a », « rigolo ») |
| 12 images dans un dossier qui en attend 6 | Réordonner les écrans change leur numérotation ; l'ancienne survivait | Purge du dossier avant écriture |
| Barre de statut : icônes parasites, heure variable | Réglages chassés un par un (`autofill_service` à « null » stocke la chaîne) | **Mode démo** de SystemUI : heure figée, wifi plein, mobile masqué. Rétabli en sortie |
| Trace des captures écrite dans la mauvaise base | Chaque app a la sienne (D4) ; `cron_heartbeats` vit dans celle du cockpit | Lecture de `cockpit/.env` (surchargeable par `COCKPIT_ENV`) |

## Livraison OTA

| Piège | Correctif |
|---|---|
| OTA publié, **jamais reçu** ; `livrer` annonçait le succès | Les APK Gradle locaux n'embarquent pas de canal → `app.config.js` pose `expo-channel-name` HORS EAS. `verifier-ota.mjs` interroge le serveur avec les en-têtes d'un vrai appareil et refuse un manifeste absent ou périmé |

## Cockpit

| Piège | Cause | Correctif |
|---|---|---|
| Bouton « copier » **invisible** | `rgba(255,255,255,0.65)` hérité d'une maquette sombre, sur fond clair | Jetons du thème. Chercher `rgba(255,255,255` après tout changement de thème |
| « 13 dossiers à trancher » dont **10 kills** | Le compteur additionnait tous les dossiers jugés | Seuls `go` et `pivot` attendent un humain — un kill est une décision prise |
| `/idees` à **35 écrans** de téléphone | 98 idées non triées en cartes pleines | Repliées, en lignes. Idem 50 concepts « conformes », 13 décisions tranchées, 21 étapes de procédure |
| Contrôles « prêt à publier » toujours « inconnu » | Ils lisaient `~/code/usine-apps/` — absent sur Vercel | La preuve remonte en base au moment où l'artefact est produit ; les URL sont testées (timeout 5 s → « non testée », jamais « en panne ») |
| Le banc criait « 114 cibles trop petites » | Il comptait les liens en texte courant | Filtre sur `display !== 'inline'` — un banc qui crie au loup n'est plus écouté |

## QA de contenu (02/09/2026)

| Piège | Cause | Correctif |
|---|---|---|
| Sept dimensions notées, **cinq n'avaient jamais rejeté** | « Note de 0 à 100 » sans barème — les notes se calent en haut (`adapte_6_12` : 85 à 95, écart-type 1,7) | `contenu/calibration.mjs` mesure le juge et déclare la NATURE de chaque dimension |
| Barème ancré ajouté par analogie avec le gate | Le remède ne se transpose pas : les leçons jugées ont déjà passé une boucle de réécriture exigeant 90, donc elles se ressemblent | **Retiré après mesure** (`contenu/tester-bareme.mjs` : mêmes notes, écart-type en baisse) |
| Tentation de remonter le seuil de `narration`/`interessant` à 78 | Elles séparent de +5 points, mais le seuil ne l'exploite pas | **Écartée sur calcul** : 21 rejetées attrapées pour 19 publiées perdues — rapport 1,1 |
| L'outil criait sur `jeux`, qui rejette 12 fois sur 218 | Seuil d'écart-type fixé au jugé | Un contrôle n'alerte que sur ce dont la conséquence est prouvée : « ne rejette jamais », rien d'autre |

Diagnostic final : **une dimension trie** (`jeux`), **six sont des garde-fous**
dont un actif (`factuel`, 44/222 — il attrape les inventions). Les trois
notes « métier » ont déjà fait leur tri en amont, dans la boucle de
réécriture. Leur silence au QA final est le résultat attendu.

## Faux positifs — ce qui n'était PAS un défaut

Deux fois le même jour (30/08), l'audit de contenu a signalé des écarts qui
n'en étaient pas : d'abord le nombre total d'étapes entre jumeaux FR/EN,
puis l'égalité stricte du nombre d'exercices. **Aucune leçon n'a été
modifiée** — le contrôle était faux, pas le contenu. Le français est écrit
NATIVEMENT (règle 10 du dépôt : « généré par langue, jamais traduit ») :
sur « les boucles », dix étapes contre quatorze mais **six exercices dans
les deux cas**, soit 60 % d'interaction contre 43 %. L'invariant n'est pas
« identique », c'est « équivalent à la latitude éditoriale près ».

> **Règle qui en découle** : avant de corriger des données signalées par un
> contrôle, vérifier que le CONTRÔLE dit vrai. J'ai présumé deux fois une
> symétrie que la doctrine du projet rejette explicitement.

## Le piège qui revient — un instrument qui crie sur du sain

Quatre fois en trois jours, un contrôle que je venais d'écrire a signalé
un composant en bon état :

| Instrument | Ce qu'il criait | La réalité |
|---|---|---|
| Calibration du gate | « amplitude 30 < 40 » | 1 go / 9 pivot / 4 kill — il triait |
| Banc d'interface | « 114 cibles trop petites » | 3 réelles ; il comptait les liens de texte |
| Calibration du QA | « écart-type 6,6 < 8 » sur `jeux` | Elle rejetait 12 fois sur 218 |
| Audit de charte | « 112 couleurs en dur » | 5 réelles ; le reste définit les jetons |

> **Règle** : un contrôle n'alerte que sur ce dont la CONSÉQUENCE est
> prouvée — « cette dimension n'a jamais pu changer un verdict », « ce
> bouton est invisible ». Les indicateurs de forme (écart-type, amplitude,
> comptage brut) s'affichent comme information et laissent juger. Un
> instrument qui crie sur du sain se fait désactiver, et ne protège alors
> plus rien.

## Banc émulateur : le bundle ne part pas dans un monorepo (05/09/2026)

**Le piège.** Chantier des étoiles sur PromptLandia. Le banc visuel
(règle 10) a échoué non pas sur le code, mais sur l'outillage :
l'émulateur affichait « Unable to load script », et Metro ne servait
jamais rien.

**La cause.** Trois couches, dans cet ordre :

1. L'APK installé était le **build de RELEASE** des captures store : il
   embarque son bundle et n'écoute aucun bundler. `expo start
   --dev-client` avait beau tourner, l'app affichait l'ANCIENNE version
   sans le dire — le plus dangereux des trois, parce qu'on croit tester.
2. `npx expo run:android` compile bien un debug (10 min) — mais l'app
   n'a pas `expo-dev-client`, donc pas de lanceur : elle demande
   `/index.bundle` à la racine du serveur.
3. Or dans un monorepo pnpm, Expo place la racine du serveur Metro à la
   racine de l'ESPACE DE TRAVAIL. Le bundle vit donc à
   `/apps/expo/index.bundle`, et `/index.bundle` répond 404. L'app
   retombe sur les assets, absents en debug → écran rouge.
   `EXPO_USE_METRO_WORKSPACE_ROOT=0` n'y change rien.

**Ce qui a été validé quand même, et qui vaut mieux que rien :**
`curl "http://localhost:8081/apps/expo/index.bundle?platform=android&dev=true"`
→ **200, 14 Mo**. Le bundle Android SE CONSTRUIT : imports résolus,
syntaxe bonne, modules trouvés — un contrôle que `tsc` ne fait pas
(il ignore la résolution Metro et les modules natifs manquants).
C'est le premier réflexe à avoir avant de lancer un émulateur.

**La règle.** Avant tout banc visuel : (a) vérifier que l'APK installé
est un DEBUG (`adb shell dumpsys package <id> | grep -i debuggable`),
sinon on teste l'ancienne version ; (b) construire le bundle par `curl`
sous `/apps/<app>/index.bundle`, qui attrape tout ce qui n'est pas
visuel ; (c) ne lancer l'émulateur qu'ensuite.

**LA SOLUTION, TROUVÉE LE MÊME JOUR — et elle n'ajoute RIEN.**

Le propriétaire l'a rappelée : sur son téléphone, une mise à jour arrive
en fermant puis rouvrant l'app. C'est `expo-updates`, déjà en place, et
c'est aussi le bon banc :

1. `assembleDebug` avec `debuggableVariants = []` dans le bloc `react`
   de `android/app/build.gradle` — le JS est alors EMBARQUÉ, l'app
   démarre sans bundler, et `expo-updates` (actif même en debug, canal
   `preview`) prend la main. **Modification LOCALE, jamais commitée.**
2. Ensuite, chaque itération passe par `eas update --branch preview` :
   deux fermetures/réouvertures et l'écran est à jour. **Environ deux
   minutes, sans Gradle, sans Metro, sans module ajouté.**

Ce que ce banc a attrapé, que ni `tsc` ni le bundler ne voyaient :
un emoji 🔒 jaune qui ignorait le thème ; un titre qui mordait sur
l'étape suivante ; un palier annonçant le niveau DÉJÀ atteint ; une
étoile grise agrandie au centre d'un écran de félicitations. Quatre
défauts, tous visuels ou logiques, tous invisibles aux contrôles
automatiques.

**La règle.** Avant tout banc visuel : (a) construire le bundle par
`curl` sous `/apps/<app>/index.bundle` — il attrape tout ce qui n'est
pas visuel et ne coûte aucun émulateur ; (b) si du visuel est en jeu,
APK debug à bundle embarqué + `eas update` pour chaque itération ;
(c) ne JAMAIS conclure depuis un APK de release installé : il sert son
propre bundle et affiche l'ancienne version sans le dire.

**Ce qu'il ne faut PAS faire** : ajouter `expo-dev-client` « pour
faciliter le développement ». Je l'avais proposé — à tort. Le mécanisme
de mise à jour existant suffit, et chaque dépendance native de plus est
une contrainte permanente pour toutes les apps du portfolio.

**Le piège DANS le banc OTA** (même journée). Enchaîner les
`adb shell am force-stop` pour « forcer » la mise à jour fait l'inverse :
`expo-updates` télécharge en ARRIÈRE-PLAN et applique au lancement
suivant. Couper l'app pendant le téléchargement l'interrompt, et au bout
de quelques cycles elle retombe sur son bundle EMBARQUÉ — c'est-à-dire
sur la version figée au jour de la compilation de l'APK. On croit alors
constater une régression du code alors qu'on regarde une vieille image.

Le symptôme est reconnaissable : un écran qui redevient conforme à une
version antérieure alors que la source dit autre chose. La vérification
qui tranche, avant toute conclusion :
`adb logcat | grep dev.expo.updates` — sans ligne de téléchargement,
c'est le bundle embarqué qui tourne.

La bonne cadence : relancer UNE fois, laisser l'app ouverte 20 à 30
secondes le temps du téléchargement, puis relancer une seconde fois.

## Un script de remise en état efface ce qu'on vient de faire (06/09/2026)

**Le piège.** Le chemin de PromptLandia affichait des étapes franchies
SANS étoile, alors que le code venait d'être vu fonctionner. Vingt
minutes à chercher un bogue dans le code des étoiles — la remontée par
concept, le cache local, la route `/api/progression`. Le code allait
bien : **la donnée n'existait plus.**

**La cause.** `captures-store.mjs` sauvegarde l'état du profil, pose des
données de démonstration, puis restaure — en supprimant *tout ce qui
n'existait pas au moment de la sauvegarde*. C'est délibéré et c'est bon :
aucune donnée de démonstration ne doit survivre. Mais les deux leçons
jouées au banc quinze minutes plus tôt étaient, elles aussi, « ce qui
n'existait pas au moment de la sauvegarde ».

**Ce qui rend le piège coûteux** : la disparition ressemble trait pour
trait à un bogue d'affichage. Rien ne signale que la donnée a été
effacée — l'écran est simplement *vide au bon endroit*.

**La règle, désormais codée** : le script refuse de tourner sur un profil
qui a terminé une leçon dans le quart d'heure (`--force` pour passer
outre). Les captures durent deux minutes ; personne ne joue « il y a
treize minutes » par hasard sur le profil qu'on met en scène.

**La règle générale, qui vaut au-delà de ce script** : avant de chercher
un bogue dans du code qu'on vient de voir fonctionner, **vérifier que la
donnée est encore là**. Une requête en base coûte trente secondes et
supprime la moitié des pistes.

## « Success » qu'on n'a pas lu, et l'APK qui n'était pas le bon (06/09/2026)

**Le piège.** Deux heures à chercher pourquoi la carte des parcours ne
s'affichait pas : purge du cache expo-updates, suppression du bundle de
développement mis en cache, comptages de chaînes dans le bytecode
Hermes. Le code était bon depuis le début. **L'APK installé sur
l'émulateur n'était pas celui que je venais de construire** — celui de
12h30, pas celui de 22h54.

**La cause.** `adb install -r` avait échoué dans un enchaînement de
commandes. Sa sortie — une trace `Binder.shellCommand` tronquée — était
noyée entre les captures, et j'avais lu la suite comme un succès. Rien
ne s'était plaint : l'ancienne app tournait, correctement, avec
l'ancien code.

**Ce qui l'a tranché en trente secondes, quand j'ai fini par le faire :**
`adb shell pm path <pkg>` → `adb pull` → comparer la TAILLE avec l'APK
construit. 200 520 114 contre 200 526 026. Deux nombres, et deux heures
d'hypothèses tombaient.

**La règle.** Après tout `adb install`, ne jamais se fier au mot
« Success » lu en diagonale dans une sortie longue : **vérifier que
l'APK installé est bien celui du disque** (taille ou empreinte). C'est
la même leçon que la donnée effacée par les captures (plus haut) : avant
de chercher un bogue dans du code qu'on vient de voir juste, vérifier
que c'est bien CE code qui tourne. Une vérification de trente secondes
avant deux heures de diagnostic.

**Sous-produit utile** : `adb shell run-as <pkg>` fonctionne sur un
build debug — on peut lire les fichiers de l'app (cache expo-updates,
bundle de dev, bases SQLite) sans root. Précieux pour savoir CE QUI
tourne, au lieu de le supposer.

## Une cadence « par défaut » fabrique des pannes (07/09/2026)

La veille prêtait 24 h à tout job sans `expected_every_sec`. Le script de
captures store pose volontairement NUL (« une capture n'est pas
périodique ») : chaque matin, e-mail « critique » pour captures-fr/en
« silencieuses depuis 116 h » — pendant que le radar et le gate tournaient
normalement. Le bruit use la confiance dans les vraies alertes. Règle : un
job sans cadence déclarée n'est pas un cron → aucune alerte de silence
(les erreurs restent signalées, la fraîcheur des captures reste lisible sur
/sante et dans « prêt à publier »). Le contrat d'un champ NUL se respecte
partout où il est lu — l'accueil le faisait déjà, pas la veille.

*Consignée d'abord dans un second fichier `docs/LECONS.md`, créé par une
autre session : deux registres, c'est deux vérités qui divergent. Fusionnée
ici, et `verifier.sh` refuse désormais qu'un second registre existe.*

## Un test qui ne se charge pas compte pour zéro (07/09/2026)

**Le piège.** Le banc du cockpit affichait « 16 tests verts » ; mon
nouveau fichier de 14 tests n'en exécutait aucun. Il tombait à l'import —
`pret-a-publier.ts` importe via l'alias `@/`, que vitest ne connaissait
pas — et le résumé disait « 1 failed, 16 passed » sur une ligne que
l'œil lit comme un succès. Le premier banc ne touchait que des modules
sans alias : il passait par chance, pas par construction.

**La règle.** Un fichier de test qui échoue à l'import ne compte pas
zéro test raté : il compte zéro test tout court, et le total reste vert.
Lire « Test Files », pas seulement « Tests ». Et déclarer l'alias des
sources dans `vitest.config.mts` avant d'écrire le premier test qui
touche un vrai module.

## Un audit mécanique n'est pas une preuve (07/09/2026)

**Le piège.** L'audit trame marquait « Charte en tokens » en rouge :
« 112 couleurs hex en dur ». Le garde-fou trieur (`verifier-charte`)
en rend **0 à corriger et 84 légitimes** — définitions de jetons, e-mails
HTML, icônes générées. Le grep comptait les jetons eux-mêmes. Sur cette
base, l'autre session proposait « migrer les 112 hex, 2 à 4 jours » :
faire migrer des jetons vers des jetons.

**La règle.** Quand un compteur mécanique et un garde-fou qui TRIE se
contredisent, c'est le trieur qui a raison — c'est pour ça qu'il existe.
Avant d'ouvrir un chantier sur un chiffre d'audit, demander au garde-fou
correspondant ce qu'il en pense. Ici : trente secondes, contre deux à
quatre jours de travail sans objet.
