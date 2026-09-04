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
      "À TRANCHER AVANT le maillon M5, pas après. Trois options, et elles n'engagent pas le même travail :\n\n" +
      "A · Voix de synthèse seule — aucune donnée personnelle, aucun arbitrage juridique, aucun différenciateur. C'est le repli sûr.\n" +
      "B · Voix du parent, traitée SUR L'APPAREIL — rien ne sort du téléphone. Juridiquement le plus simple (pas de transfert, pas de conservation serveur), techniquement le plus lourd, et la qualité dépend de l'appareil.\n" +
      "C · Voix du parent, traitée sur serveur — la meilleure qualité, et le modèle du concurrent. Exige : consentement explicite et séparé de l'adulte, information sur la conservation, suppression sur demande effective, et un prestataire dont les conditions couvrent ce traitement. RGPD article 9 : la voix est une donnée biométrique dès qu'elle sert à identifier.\n\n" +
      "Ce qui NE change pas selon l'option : jamais la voix de l'enfant, jamais de micro qui l'enregistre.",
    statut: "a_valider",
    commentaire:
      "Recommandation : B si la qualité sur appareil est acceptable — elle offre le différenciateur sans ouvrir un dossier de conformité. Sinon C, mais alors le consentement et la suppression se construisent AVANT la fonctionnalité, pas après. Le levier vaut l'arbitrage : c'est le seul argument que le concurrent juge digne de sa première capture.",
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
