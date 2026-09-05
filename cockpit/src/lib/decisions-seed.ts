// Seed des décisions de cadrage (source : docs/planning/CADRAGE_USINE.md).
// À l'initialisation de la base, ces lignes sont upsertées par id ; le
// statut en base fait ensuite foi (les décisions se prennent au cockpit).

export type DecisionSeed = {
  id: string;
  titre: string;
  detail: string;
  proposition: string;
  statut: "a_valider" | "validee" | "refusee" | "decidee";
  commentaire?: string;
};

export const DECISIONS_SEED: DecisionSeed[] = [
  {
    id: "D1",
    titre: "Modèle business",
    detail:
      "Portfolio d'apps propres, usine-service pour clients, ou usine-produit SaaS ?",
    proposition:
      "Portfolio propre d'abord — chaque app est une hypothèse ; l'usine-service (V2) est de toute façon contrainte par Apple 4.2.6 (chaque client publie sous son propre compte).",
    statut: "a_valider",
  },
  {
    id: "D2",
    titre: "Comptes développeur",
    detail:
      "Ordre et nature des comptes stores. Un compte Google organisation (D-U-N-S) échappe à la règle des 12 testeurs/14 jours.",
    proposition:
      "Google d'abord (organisation + D-U-N-S), Apple dans un second temps. Première app Android d'abord. Jamais de comptes multiples (ban par association).",
    statut: "decidee",
    commentaire: "Décidé par l'utilisateur le 2026-08-10.",
  },
  {
    id: "D3",
    titre: "Structure de code",
    detail: "Monorepo usine et repos d'apps.",
    proposition:
      "Monorepo usine (cockpit + châssis + packages partagés) ; un repo par app généré depuis le châssis — une app reste jetable/vendable individuellement.",
    statut: "a_valider",
  },
  {
    id: "D4",
    titre: "Backend des apps",
    detail: "Où vivent les données produit de chaque app du portfolio.",
    proposition:
      "Local-first sans backend par défaut (coût ≈ 0, offline parfait) ; sinon un backend isolé par app (Neon : 100 projets en free). Jamais le backend de l'usine.",
    statut: "decidee",
    commentaire: "Cohérent avec le choix Neon — tranché au cadrage 2026-08-10.",
  },
  {
    id: "D4bis",
    titre: "Stack du cockpit",
    detail: "Framework et base du dashboard d'administration.",
    proposition: "Next.js + Neon, déployé sur Vercel ; base accédée uniquement côté serveur.",
    statut: "decidee",
    commentaire: "Décidé par l'utilisateur le 2026-08-10.",
  },
  {
    id: "D4ter",
    titre: "Framework des apps",
    detail: "React Native/Expo, Flutter, ou émergents (veille du 2026-08-10 dans ANALYSE_MARCHE.md).",
    proposition:
      "React Native + Expo : codegen IA supérieur en TS, OTA conforme Apple 3.3.1(B), EAS multi-projets, expo-updates self-hostable. Réserve : Flutter + Shorebird.",
    statut: "decidee",
    commentaire: "Choix délégué par l'utilisateur, tranché sur veille.",
  },
  {
    id: "D5",
    titre: "Orchestrateur des workflows",
    detail: "Moteur des pipelines longs (retries, gates humains).",
    proposition:
      "n8n seul d'abord (VPS existant, gates via les files « À traiter » en base) ; Inngest seulement si les pipelines longs le réclament — commencer au niveau le plus bas qui marche.",
    statut: "a_valider",
  },
  {
    id: "D6",
    titre: "Périmètre du radar",
    detail:
      "Directive utilisateur (2026-08-11) : ne PAS se limiter aux niches utilitaires — jeux, applis d'apprentissage, formations, éducation ludique, tout est ouvert. Le radar mine large, le gate de viabilité filtre.",
    proposition:
      "Radar v1 sur un spectre large (éducation, jeux éducatifs/casual, santé-habitudes, parentalité, productivité verticale…) ; la short-list documentée sortira des données du radar, pas d'une intuition.",
    statut: "validee",
    commentaire: "Validée par l'utilisateur le 2026-08-11 : spectre large confirmé.",
  },
  {
    id: "D9",
    titre: "Composition du portefeuille",
    detail:
      "Doctrine du 2026-08-11 (DOCTRINE_PORTEFEUILLE.md) : objectif = faire percer une app ; archétypes compounding / cash / loterie avec critères de gate adaptés.",
    proposition:
      "~70 % compounding · ~20 % cash · ~10 % loterie, révisable sur données. Premières apps du compte : jamais une loterie.",
    statut: "validee",
    commentaire: "Confiance déléguée par l'utilisateur (2026-08-11).",
  },
  {
    id: "D10",
    titre: "Conformité : ce qui bloque le store, et ce qui tourne en parallèle",
    detail:
      "Un audit juridique du 2026-08-19 a listé une quinzaine de manques (RGPD art. 13 et 27, COPPA, Kids Category Apple, Data safety Google). Tout traiter avant de publier repousse le lancement de plusieurs semaines pour un studio d'une personne, sans revenus et sans utilisateurs.",
    proposition:
      "DÉCOUPER, et non reporter — le reste tourne en parallèle après la mise en ligne, sinon l'app n'atteint jamais le store. PHASE 1, bloquante, parce que l'examinateur la vérifie AVANT publication : téléphone d'entreprise (exigé mot pour mot par COPPA), politique de confidentialité en anglais servie sur marnwellstudio.com, cohérence formulaire Data safety ↔ politique, décision de tranche d'âge Apple (la Kids Category s'arrête à 11 ans, pas 12), retrait de PostHog et du code Stripe mort, fermeture de /api/health, note de revue Apple sur Sentry. PHASE 2, déclenchée par un ÉVÉNEMENT et jamais par une date : premier euro encaissé → représentant UE (art. 27) ; première demande d'un parent sur ses données OU 1 000 utilisateurs UE → AIPD ; avant toute réactivation d'un espace où une IA répond → avocat, non négociable ; deuxième app publiée → relecture complète.",
    statut: "decidee",
    commentaire:
      "Décidé par l'utilisateur le 2026-08-19. Le raisonnement qui tranche : ce ne sont pas les mêmes contrôleurs ni le même calendrier. Un régulateur met en demeure avec un délai ; un store SUSPEND le compte, et un compte organisation non transférable, avec sa vérification D&B derrière, ne se refait pas. Réserve maintenue : les données d'ENFANTS sont la seule catégorie où les régulateurs ne font pas de proportionnalité et où la plainte d'un seul parent suffit — d'où le déclencheur « première demande d'un parent » en plus du seuil de volume.",
  },
  {
    id: "D11",
    titre: "Comptes personnels d'abord, puis transfert ? — ÉCARTÉ",
    detail:
      "Proposition examinée le 2026-08-19 : ouvrir un compte Google Play PERSONNEL et un compte Apple INDIVIDUAL tout de suite, publier, encaisser, puis créer les comptes organisation et transférer les apps — pour éviter d'attendre le D-U-N-S et de payer l'option accélérée.",
    proposition:
      "ÉCARTÉE. Règle vérifiée sur la page officielle de Google : « Developers with personal accounts created after November 13, 2023, must run a closed test for their app with a minimum of 12 testers who have been opted in continuously for at least 14 days » — et elle ne vise PAS les comptes organisation. Un compte personnel neuf ne peut donc pas publier, et trouver 12 testeurs inscrits sans interruption pendant 14 jours prend plus longtemps que d'attendre le D-U-N-S, alors que le canal des 100 premiers parents manque encore. S'y ajoutent : 25 $ + 99 $/an pour des comptes destinés à l'abandon, des revenus qui tomberaient sur un profil de paiement PERSONNEL alors que la LLC existe précisément pour encaisser, et deux comptes développeur sous une même identité — le seul risque vraiment irréversible du dossier. La prémisse « l'app est déjà prête » est fausse : phase 1 de conformité inachevée, aucune fiche store, pipeline de contenu en construction.",
    statut: "decidee",
    commentaire:
      "Ce qui SURVIT de la proposition : ne pas payer l'accélération. La page D-U-N-S d'Apple écrit « please allow up to 5 business days » puis « Expediting your D-U-N-S Number creation process will not shorten this waiting period ». Les 30 jours ouvrés de D&B sont un plafond contractuel, pas le délai observé. La recommandation antérieure de payer sous ~250 $ reposait sur ce plafond et n'avait pas été vérifiée : elle est retirée (voir procédure google-play-organisation, étape duns-express).",
  },
  {
    id: "D12",
    titre: "Voix d'un PROCHE dans le Conteur — le levier qui fait payer",
    detail:
      "Le concurrent à 1 M d'installs (Bedtime Stories: Story Time AI) ne met en avant qu'UN seul argument sur sa fiche : « your own cloned voice ». Pas l'IA, pas le catalogue — la voix. Ce qu'un parent achète n'est pas une histoire : c'est ÊTRE LÀ quand il n'y est pas (travail de nuit, déplacement, grand-parent éloigné, hospitalisation). La disposition à payer y est sans commune mesure avec celle d'un catalogue de contes, et le segment vend jusqu'à 99,99 $ par article.\n\nLA LIGNE ROUGE TIENT : il s'agit de la voix d'un ADULTE qui consent pour lui-même, jamais de celle de l'enfant. Ce n'est pas de la biométrie de mineur, et cela ne relève ni de COPPA ni de l'interdiction Familles qui vise les données des enfants.",
    proposition:
      "À TRANCHER AVANT le maillon M2, pas M5 : le choix change l'architecture dès la création (format audio, stockage, modèle embarqué ou non).\n\n" +
      "A · VOIX DE SYNTHÈSE seule — aucune donnée personnelle, aucun arbitrage juridique, aucun différenciateur. Le repli sûr.\n\n" +
      "B · CLONAGE SUR L'APPAREIL — ÉCARTÉE, faute d'exister. Vérifié le 04/09/2026 : l'écosystème React Native / Expo offre la synthèse système et la reconnaissance vocale, PAS le clonage de voix. Aucune bibliothèque ne le fait localement. C'était ma recommandation ; elle était fausse, et le vérifier a pris dix minutes contre les semaines qu'aurait coûté la découverte en cours de route.\n\n" +
      "C · CLONAGE SUR SERVEUR — le modèle exact du concurrent à 1 M d'installs. Meilleure qualité. Exige : consentement explicite et séparé de l'adulte, information sur la conservation, suppression effective, et un prestataire dont les conditions couvrent ce traitement. RGPD article 9 : une voix est une donnée biométrique dès qu'elle sert à identifier.\n\n" +
      "D · ENREGISTREMENT SIMPLE DU PARENT, sans aucune IA — apparue en écartant B, et probablement la meilleure. L'histoire est générée d'abord ; le parent la lit UNE FOIS, l'enregistrement est attaché à cette histoire et rejoué à volonté. Aucun clonage, aucun modèle, aucun transfert si le fichier reste sur l'appareil.\n" +
      "Ce qu'elle donne : très exactement la valeur recherchée — « papa m'a lu cette histoire », et l'enfant la réécoute quand papa n'est pas là.\n" +
      "Ce qu'elle coûte : le parent doit lire une fois par histoire (là où un clone lit tout, y compris ce qu'il n'a jamais dit).\n" +
      "Ce qu'elle évite : tout le dossier de conformité, et le malaise d'une voix synthétique qui prononce des phrases que le parent n'a pas prononcées.\n\n" +
      "Ce qui NE change pas selon l'option : jamais la voix de l'enfant, jamais de micro qui l'enregistre.",
    statut: "a_valider",
    commentaire:
      "Recommandation révisée : D. Elle donne le différenciateur sans ouvrir de dossier de conformité, elle est faisable immédiatement, et l'effort demandé au parent — lire une histoire à son enfant — n'est pas une corvée : c'est le geste même que l'app célèbre. C se garde pour plus tard, si l'usage montre que lire chaque histoire freine trop. Ma recommandation précédente (B) reposait sur une capacité technique que je n'avais pas vérifiée.",
  },
  {
    id: "D13",
    titre: "PromptLandia : un chemin plutôt qu'un catalogue",
    detail:
      "Proposition du propriétaire (05/09/2026) : « un parcours avec un cheminement, comme Candy Crush, où l'objectif est d'atteindre la dernière étape ».\n\n" +
      "CE QUE L'IDÉE TOUCHE JUSTE. L'écran actuel est un CATALOGUE : six cartes empilées avec leurs barres de progression. Un enfant de huit ans y lit « voici six choses à faire », jamais « voilà où je vais ». Et le chemin EXISTE DÉJÀ en base — `order_index` sur chaque leçon : c'est sa représentation qui manque, pas la donnée.\n\n" +
      "L'argument le plus fort n'est pas produit, il est COMMERCIAL. La distribution passe par des créateurs et par les captures du store : une carte avec un chemin se montre, une liste de cartes grises ne se montre pas.\n\n" +
      "CE QUE JE CHALLENGE : la référence. Candy Crush ne marche pas grâce à sa carte, mais grâce à quatre leviers dont elle n'est que le décor — vies limitées, récompense variable, échec fréquent suivi d'un retry, amis visibles. Aucun n'est utilisable sur une app 6-12 ans : ce sont des mécaniques d'anxiété, et les deux plateformes ont durci sur les « manipulative patterns » en catégorie Familles. La bonne référence est DUOLINGO, qui a résolu le même problème pour le même public sans vies punitives.\n\n" +
      "L'OBSTACLE QUE LA PROPOSITION NE VOIT PAS ENCORE : Candy Crush a UN chemin et UNE fin. PromptLandia a SIX parcours indépendants de 5 à 12 leçons, en deux langues. « Atteindre la dernière étape » suppose une destination unique — il faut donc choisir.",
    proposition:
      "A · SIX CHEMINS SÉPARÉS — chaque parcours devient un serpentin. On garde le choix et la structure ; six fins au lieu d'une. Aucune donnée à migrer. 3 à 4 jours. Maquette : docs/maquettes/chemin.png dans le dépôt de l'app.\n\n" +
      "B · UN CHEMIN UNIQUE — les 100 leçons en une seule route. Un vrai « atteindre le bout », mais on perd le choix du sujet, et cela contredit la progression par CONCEPT qui apparie les leçons entre langues. 1 à 2 semaines et une refonte du modèle.\n\n" +
      "C · UNE CARTE-MONDE — six îles reliées, une île finale qui s'ouvre quand les six sont faites. La vraie forme « Candy Crush », la plus vendeuse en capture. 2 à 3 semaines, dont l'essentiel en illustration.",
    statut: "a_valider",
    commentaire:
      "Recommandation : A maintenant, C plus tard — et l'arbitrage porte sur le MOMENT.\n\n" +
      "A est presque gratuit (la donnée existe, seul l'écran de détail change) et donne déjà la capture qui manque. C est le bon objectif, mais il coûte surtout de l'illustration, et on ne sait pas encore si les enfants décrochent par manque d'orientation ou pour une autre raison : le construire maintenant, c'est parier trois semaines sur une hypothèse non mesurée.\n\n" +
      "CE QUI EST À TRANCHER : faut-il faire A AVANT la publication ? L'app est prête à 7 contrôles sur 8, bloquée uniquement par le compte développeur. Quatre jours de retard contre un écran qui se montre — défendable puisque le canal est l'influence, mais c'est un arbitrage, pas une évidence.\n\n" +
      "QUELLE QUE SOIT L'OPTION, on ne fera pas : vies ou énergie qui se rechargent, série présentée comme une perte, classement entre enfants, ni étape verrouillée derrière un achat AU MILIEU d'un chemin commencé — le paywall se pose entre deux parcours.\n\n" +
      "COMMENT ON SAURA : après publication, une seule mesure décide. Si l'abandon se produit au CHOIX du parcours, le problème est l'orientation et C se justifie. S'il se produit au milieu d'un parcours, le problème est le contenu, et aucune carte n'y changera rien.",
  },
  {
    id: "D14",
    titre: "PromptLandia : franchir une étape, et savoir qu'on l'a réussie",
    detail:
      "Recadrage du propriétaire (05/09/2026) : il ne parlait pas des mécaniques de Candy Crush mais du CHEMINEMENT PAR ÉTAPES — « je fais un niveau, j'ai réussi, je passe au niveau deux » — avec une carte qui montre où on en est. Il ajoute que les points et récompenses existent « mais il faut peut-être améliorer ça ».\n\n" +
      "CE QUE J'AI TROUVÉ EN RELISANT LE CODE. La machinerie de progression est DÉJÀ là : `order_index` sur les 100 leçons, XP par leçon, niveaux avec titre, table `achievements`, boutique de récompenses, série de jours. Il ne manque donc pas des récompenses.\n\n" +
      "IL MANQUE DEUX CHOSES, ET LA PREMIÈRE N'EST PAS VISUELLE.\n\n" +
      "1 · ON NE PEUT PAS ÉCHOUER, DONC ON NE PEUT PAS RÉUSSIR. `LessonPlayer.tsx` le dit trois fois : « JAMAIS bloquant : une réponse donnée suffit à avancer ». C'est un bon choix pédagogique — un enfant de six ans qu'on bloque abandonne l'app, pas la question. Mais la conséquence est que « j'ai réussi le niveau » N'EXISTE PAS : répondre au hasard donne le même résultat que comprendre. Sans exploit, pas de fierté ; sans fierté, pas d'envie de recommencer. C'est le manque principal, et c'est exactement ce que le recadrage pointe.\n\n" +
      "2 · RIEN N'EST VERROUILLÉ, DONC RIEN NE SE DÉBLOQUE. Le seul verrou de l'app est le paywall (`plan === 'free' && !p.is_free`). À l'intérieur d'un parcours, les douze leçons sont ouvertes d'emblée : l'app ne dit jamais « voilà LA prochaine, et elle s'ouvre parce que tu as fini l'autre ».",
    proposition:
      "LES ÉTOILES, PAS LE VERROU — 1 à 3 étoiles par leçon selon les réponses justes DU PREMIER COUP. Le barème se compte EN ERREURS, pas en pourcentage : sans faute → 3, une erreur → 2, plus d'une → 1.\n\n" +
      "CE QUE LA MESURE A CORRIGÉ. J'avais écrit des seuils en pourcentage (100 % et 60 %). Comptées sur les 100 leçons publiées : 79 ont 4 étapes jouables, 21 en ont 5, et aucune autre longueur. Or à 60 %, une leçon de 5 étapes pardonnait DEUX erreurs quand celle de 4 n'en pardonnait qu'UNE — la note dépendait de la longueur de la leçon, que l'enfant ne choisit pas. Deux enfants aussi bons repartaient avec des notes différentes, sur la TOTALITÉ du contenu.\n\n" +
      "· La réussite existe enfin : trois étoiles, c'est « j'ai compris », pas « j'ai fini ». Répondre au hasard ne les donne pas.\n" +
      "· Rien ne bloque : on termine toujours, le choix pédagogique est préservé.\n" +
      "· Il y a enfin une raison de REVENIR : aujourd'hui une leçon terminée n'a plus aucun intérêt.\n" +
      "· Le chemin devient lisible : les étoiles se voient sur chaque étape, et « tout le parcours en trois étoiles » devient un but.\n\n" +
      "LE DÉBLOCAGE SÉQUENTIEL, OUI — MAIS SUR « TERMINÉ », PAS SUR « RÉUSSI ». La leçon suivante s'ouvre quand la précédente est finie, quelle que soit sa note : on obtient le « je passe au niveau deux » sans jamais enfermer un enfant devant une question qu'il ne comprend pas. Le choix reste entier ENTRE les six parcours ; l'ordre ne s'impose qu'à l'intérieur, là où il est pédagogiquement fondé.\n\n" +
      "CE QUE ÇA CHANGE AUX POINTS. L'XP monte aujourd'hui sans palier visible. Deux ajustements : (a) afficher le prochain palier de NIVEAU, exprimé en leçons et non en XP — « encore 2 étapes avant Détective des prompts ». L'accueil le fait déjà pour la récompense suivante, et dans cette unité exprès : le code porte l'argument en clair, « encore 50 XP ne dit rien à un enfant, environ 1 leçon lui dit quoi faire ». Il n'y a donc qu'à l'étendre au niveau ; (b) compter les étoiles SÉPARÉMENT de l'XP, parce que l'XP mesure l'assiduité et les étoiles la maîtrise : les confondre reviendrait à payer pareil celui qui comprend et celui qui clique.\n\n" +
      "COÛT : étoiles 2-3 j · déblocage + chemin visuel (option A de D13) 3-4 j · palier de niveau 1 j.",
    statut: "a_valider",
    commentaire:
      "Recommandation : les étoiles D'ABORD, avant même le chemin de D13. Le chemin sans les étoiles n'a rien à montrer sur chaque étape ; les étoiles sans le chemin restent utiles. Les deux ensemble donnent le « je veux avancer » demandé.\n\n" +
      "CE QU'ON NE FERA PAS : pas de blocage sur échec (seule ligne rouge — cela transformerait un outil d'apprentissage en obstacle) ; pas d'étoile perdue ni de régression, une étoile acquise reste acquise ; pas de comparaison entre enfants, les étoiles servent à se mesurer à soi-même.\n\n" +
      "L'ARBITRAGE PORTE SUR LE MOMENT, comme pour D13 : l'app est prête à 7 contrôles sur 8, bloquée par le seul compte développeur. Une semaine de travail avant publication, ou après les premiers utilisateurs ?\n\n" +
      "Analyse complète : docs/planning/PROGRESSION.md dans le dépôt de l'app.",
  },
  {
    id: "D15",
    titre: "PromptLandia : les univers du chemin — gratuits, ou gagnés ?",
    detail:
      "Proposition du propriétaire (05/09/2026) : « on pourrait faire plusieurs cartes pour le trajet, puis choisir un thème — le thème Star Wars, le thème Pirates des Caraïbes, le thème football ».\n\n" +
      "L'IDÉE EST JUSTE, ET ELLE EST LA SUITE LOGIQUE DU CHEMIN. Un chemin unique reste un chemin : l'enfant le regarde deux semaines puis ne le voit plus. Lui laisser CHOISIR son décor change la nature de l'écran — il devient le sien, et un enfant qui a choisi revient pour voir son univers avancer.\n\n" +
      "CE QUI NE PEUT PAS SE FAIRE, ET POURQUOI CE N'EST PAS NÉGOCIABLE. Star Wars et Pirates des Caraïbes appartiennent à Disney. Les utiliser ne ferait pas seulement rejeter l'app : en catégorie FAMILLES, la sanction porte sur le COMPTE développeur. Ce serait le D-U-N-S, le compte Google organisation et la totalité du portfolio à venir — pour un décor. Le rapport risque/gain n'existe pas.\n\n" +
      "CE QUI SE FAIT SANS AUCUN RISQUE : le GENRE ne se protège pas. L'espace, les pirates, le football n'appartiennent à personne, et produisent exactement la même envie chez un enfant de huit ans. On perd la notoriété empruntée ; on gagne un ACTIF — ces univers sont à nous, réutilisables sur toutes les apps de l'usine, et personne ne peut nous les retirer.\n\n" +
      "DÉJÀ EN PLACE (livré le 05/09/2026) : quatre univers — Classique, Espace 🚀, Pirates 🏴‍☠️, Football ⚽. Chacun change la teinte du trajet, les jalons semés le long du chemin et le trésor au bout. Aucun ne change la progression, les étoiles, ni ce qui est ouvert : un décor qui modifierait la difficulté ferait d'un choix esthétique un choix de jeu, et le premier enfant à s'en apercevoir prendrait le plus facile.",
    proposition:
      "A · TOUS GRATUITS, choix libre dès la première ouverture. C'est ce qui est en place aujourd'hui. Zéro friction, l'enfant s'approprie l'écran tout de suite. Aucun revenu, mais aussi aucun enfant déçu.\n\n" +
      "B · UN GRATUIT, LES AUTRES GAGNÉS EN XP (comme les avatars de la boutique, 0 et 150 XP). L'XP devient une monnaie qui achète quelque chose qu'on VOIT en permanence, pas seulement un avatar. C'est le levier de rétention le plus direct dont dispose l'app.\n\n" +
      "C · UN GRATUIT, LES AUTRES DANS L'ABONNEMENT FAMILLE. Revenu direct, mais on met un mur devant un enfant qui a déjà choisi son univers — le pire moment pour lui dire non.",
    statut: "a_valider",
    commentaire:
      "Recommandation : B. L'XP existe, la boutique existe, et les univers sont exactement ce qui manquait à cette monnaie — un avatar se regarde deux secondes, un univers de chemin se voit à chaque leçon. C'est aussi le seul des trois qui récompense l'assiduité au lieu de la facturer.\n\n" +
      "CE QUE B DEMANDE : la vérité de l'univers équipé passe au SERVEUR (aujourd'hui elle est locale à l'appareil), comme pour le thème d'accent. Environ une journée. Tant que ce n'est pas tranché, les quatre univers restent gratuits — c'est le choix le moins coûteux à défaire.\n\n" +
      "CE QU'ON NE FERA PAS, quelle que soit l'option : aucune marque déposée, aucun personnage reconnaissable, aucune arme ni crâne dans l'univers Pirates (la charte douceur de l'app vaut aussi pour le décor).\n\n" +
      "COMMENT ON SAURA : après publication, une seule mesure décide — la part d'enfants qui CHANGENT d'univers au moins une fois. Si elle est faible, le décor n'intéresse pas et B ne rapportera rien ; si elle est forte, il y a une monnaie à faire tourner.",
  },
  {
    id: "D7",
    titre: "Budget",
    detail: "Plafond de dépenses par app et pour l'usine.",
    proposition:
      "Première app ≤ 50-100 $ hors comptes développeur ; marketing uniquement sur dossier chiffré validé (gate argent). Tokens IA suivis par app dans le cockpit.",
    statut: "decidee",
    commentaire: "Décidé par l'utilisateur le 2026-08-10.",
  },
  {
    id: "D8",
    titre: "Appareil de référence",
    detail:
      "Le téléphone bas de gamme sur lequel chaque maillon est testé en réel (le simulateur ment).",
    proposition: "Un Android ~200 € (+ un iPhone quand le compte Apple arrivera).",
    statut: "a_valider",
  },
];
