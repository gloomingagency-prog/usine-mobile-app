// DÉMARCHES ADMINISTRATIVES de l'usine — le contenu de référence.
//
// Écrit ici plutôt que saisi à la main en base : ces procédures se
// corrigent au fil de l'expérience (une exigence Google qui change, un
// piège découvert), et une correction doit arriver par le code, revue,
// pas par une saisie qu'on ne retrouve plus.
//
// AVERTISSEMENT ASSUMÉ : les règles des boutiques changent sans
// préavis. Chaque étape dit ce qu'on sait au moment où on l'écrit ; ce
// qui compte, c'est l'ORDRE et les pièges, pas la copie exacte d'un
// formulaire. Vérifier l'écran réel prime toujours sur ce texte.
//
// RÈGLE SUR LES LIENS : n'en écrire aucun sans l'avoir OUVERT.
// Un lien deviné vers la documentation Google a été publié ici et
// répondait 404 (2026-08-18) — l'utilisateur l'a découvert à ma place.
// Une adresse plausible n'est pas une adresse vérifiée ; les trois
// liens présents ont été testés et répondent 200.


// ENTITÉ JURIDIQUE de l'usine — celle qui encaisse.
//
// Ces informations sont recopiées dans des formulaires (Dun &
// Bradstreet, Play Console, profil de paiement) où la moindre variation
// fait échouer une vérification. Elles vivent donc ici, à un seul
// endroit, telles qu'elles figurent sur les documents officiels.
//
// CE QUI N'Y FIGURE PAS, VOLONTAIREMENT : le numéro fiscal fédéral
// (EIN) une fois obtenu. C'est un identifiant fiscal ; sa place est un
// gestionnaire de mots de passe, pas une base de données applicative
// derrière une simple authentification. Le cockpit rappelle qu'il
// existe et où le chercher, il ne le stocke pas.
export const ENTITE = {
  nom: "MARNWELL LLC",
  forme: "Single-member LLC (société à responsabilité limitée à associé unique)",
  etat: "New Mexico, États-Unis",
  idEtat: "0008118714",
  numeroDepot: "3273477",
  dateConstitution: "23 juillet 2026",
  adresse: "15442 Ventura Blvd, Ste 201-2828, Sherman Oaks, CA 91403, USA",
  agentEnregistre:
    "Registered Agents Inc — 1209 Mountain Road Pl NE, Ste R, Albuquerque, NM 87110",
  associe: "Mehdi Faid — 100 %",
  activiteDeclaree: "Digital Services",
  exerciceComptable: "clôture en décembre · déclaration au 15 avril",
  rapportAnnuel: "aucun (le Nouveau-Mexique n'en exige pas pour une LLC)",
  einStatut:
    "OBTENU — confirmation reçue le 09/09/2026 (SS-4 et 8821 déposés le 18/08). " +
    "Le NUMÉRO ne figure ni ici ni dans aucun dépôt : c'est un identifiant fiscal, " +
    "sa place est un gestionnaire de mots de passe (et la base du projet e-commerce, " +
    "qui porte déjà son contrôle de forme et sa procédure de confirmation 147C). " +
    "Ce qu'il débloque, d'un coup : le compte bancaire, le profil de paiement Google " +
    "et Shopify Payments US.",
  /**
   * La marque affichée sur les stores. DISTINCTE de la dénomination
   * légale, et c'est permis — mais elle la contient volontairement.
   *
   * Chaque étape à venir recoupe des noms entre eux : Dun & Bradstreet,
   * Google, Apple, profil de paiement. Un nom développeur qui porte la
   * dénomination légale fait raconter la même histoire à tous, et c'est
   * la première cause de friction en moins.
   *
   * « Stark App Studio » avait été envisagé et ÉCARTÉ le 19/08/2026 :
   * un studio d'apps homonyme existe déjà (starkappstudio.com,
   * enregistré le 03/06/2026, site en ligne, « Apps and support pages
   * by Stark App Studio ») — même métier, et le domaine correspondant
   * était donc indisponible, c'est-à-dire précisément le site que
   * Google réclame.
   */
  marque: "Marnwell Studio",
  siteWeb: "https://marnwellstudio.com",
  /**
   * LE DOMAINE DE L'ENTITÉ — corrigé le 09/09/2026.
   *
   * Il avait été noté ici comme « réservé, inutilisé, n'apparaît nulle
   * part ». C'était FAUX : la conclusion venait de n'avoir regardé qu'un
   * seul dépôt. `marnwell.com` est validé et réservé de longue date dans
   * le projet e-commerce (`ecom/docs/planning/ENTITE_FISCALITE.md`), et
   * MARNWELL LLC y porte déjà la boutique Croscel — publique depuis le
   * 27/08/2026, déclarée aux États-Unis à l'adresse de la LLC.
   *
   * CE QUE ÇA CHANGE. L'entité n'est pas « un studio d'apps » : c'est une
   * société qui exploite des propriétés numériques — des boutiques en
   * ligne ET des applications mobiles. Les trois domaines ont donc trois
   * rôles distincts, et les confondre coûte cher :
   *   · marnwell.com       → l'ENTITÉ (banque, KYB, corporate)
   *   · marnwellstudio.com → la marque APPS (profil Google Play, politiques)
   *   · croscel.com        → la boutique
   */
  domaineEntite: "marnwell.com",
  boutiques: ["croscel.com"],
  /**
   * L'adresse de contact PUBLIQUE — la même sur les quatre surfaces :
   * profil développeur Google Play, site du studio, politique de
   * confidentialité de chaque app, et l'app elle-même. Un écart entre
   * elles est une question d'examen offerte au store.
   */
  contactPublic: "contact@marnwellstudio.com",
  suppressionCompte: "https://marnwellstudio.com/delete-account",
} as const;

export type EtapeProcedure = {
  code: string;
  titre: string;
  /** Ce qu'il faut faire concrètement, sans jargon. */
  detail: string;
  /** 'humain' = le propriétaire agit ; 'attente' = un tiers travaille. */
  qui: "humain" | "attente";
  /** Piège coûteux, écrit AVANT qu'on tombe dedans. */
  attention?: string;
  lien?: string;
  fait?: boolean;
};

export type ValeurCopiable = {
  label: string;
  valeur: string;
  /** Où cette valeur se colle, et pourquoi elle compte. */
  aide?: string;
  /** Pas encore disponible : affichée sans bouton de copie. */
  alerte?: boolean;
};

export type ProcedureSeed = {
  id: string;
  titre: string;
  pourquoi: string;
  rang: number;
  etapes: EtapeProcedure[];
  /** Ce qu'il faudra coller dans les formulaires de cette démarche. */
  valeurs?: ValeurCopiable[];
};

export const PROCEDURES: ProcedureSeed[] = [
  {
    id: "google-play-organisation",
    titre: "Compte Google Play — organisation",
    pourquoi:
      "Chemin critique vers le store : rien ne se publie sans lui. Le compte ORGANISATION est obligatoire ici (décision D2) — un compte personnel neuf subit un test fermé de 12 testeurs pendant 14 jours continus avant toute publication ; l'organisation en est exemptée. C'est plusieurs semaines gagnées, et la seule raison pour laquelle on accepte la lourdeur du D-U-N-S.",
    rang: 1,
    valeurs: [
      { label: "Legal business name", valeur: "MARNWELL LLC",
        aide: "Dun & Bradstreet ET Play Console. Sans article, sans point, en majuscules comme au registre." },
      { label: "Business street address", valeur: "15442 Ventura Blvd, Ste 201-2828",
        aide: "La suite « 201-2828 » fait partie de l'adresse : l'omettre fait échouer le recoupement." },
      { label: "City", valeur: "Sherman Oaks" },
      { label: "State", valeur: "California (CA)" },
      { label: "ZIP", valeur: "91403" },
      { label: "Country", valeur: "United States" },
      { label: "State of incorporation", valeur: "New Mexico",
        aide: "L'État de CONSTITUTION diffère de l'adresse : la LLC est du Nouveau-Mexique, son adresse est en Californie. Les deux sont exacts." },
      { label: "Entity type", valeur: "Limited Liability Company (LLC)" },
      { label: "Date of incorporation", valeur: "07/23/2026",
        aide: "Format américain mois/jour/année." },
      { label: "State file number", valeur: "3273477" },
      { label: "State ID number", valeur: "0008118714" },
      { label: "Authorized representative", valeur: "Mehdi Faid",
        aide: "Associé unique, 100 % — c'est vous qui avez autorité pour créer le compte." },
      { label: "Recherche D&B (nom à taper)", valeur: "MARNWELL",
        aide: "VOLONTAIREMENT court, sans « LLC » ni « Studio ». Le moteur de D&B est littéral : chercher « Marnwell Studio » ne trouverait pas une fiche enregistrée « MARNWELL LLC », et on conclurait à tort qu'il n'y a pas de doublon." },
      { label: "Company website", valeur: "https://marnwellstudio.com",
        aide: "En ligne et vérifié. Le même dans D&B, dans la Play Console et chez Apple." },
      { label: "Business email", valeur: "contact@marnwellstudio.com",
        aide: "La MÊME adresse partout : site, D&B, profil développeur public. Un écart est une question d'examen offerte." },
      { label: "SIC code / Business description", valeur: "7372",
        aide: "« Prepackaged Software » — le code des ÉDITEURS de logiciels : on développe et publie son propre produit. Cohérent avec l'activité déclarée à la constitution (« Digital Services »), et c'est ce que Google recoupera. NE PAS prendre 7371 (Computer Programming Services = prestation sur mesure pour des clients, ce qu'on ne fait pas) ni 8299 (Schools & Educational Services = organisme de formation, ce qu'on n'est pas — se déclarer école ouvre des questions de conformité hors sujet)." },
      { label: "Year business started", valeur: "2026" },
      { label: "Number of employees", valeur: "1",
        aide: "L'associé unique se compte lui-même. Zéro ferait douter de l'activité réelle." },
      { label: "Numéro fiscal fédéral (EIN)", valeur: "OBTENU — confirmation IRS reçue le 09/09/2026 (voir la fiche de l'entité)",
        aide: "Ne bloque plus rien : il conditionnait le PROFIL DE PAIEMENT, pas la création du compte. Le numéro ne figure dans aucun dépôt (identifiant fiscal) — il vit dans le gestionnaire de mots de passe et la base du projet e-commerce." },
      { label: "Doing Business As (D&B)", valeur: "LAISSER VIDE", alerte: true,
        aide: "Le formulaire l'exige : « Must have DBA Certificate registered with the state or county ». Aucun DBA n'a été déposé. Y écrire « Marnwell Studio » serait une déclaration inexacte sur un formulaire recoupé. Et c'est inutile : Google Play n'exige PAS de DBA pour afficher un nom développeur différent de la dénomination légale — « Marnwell Studio » se saisit dans la Play Console, pas chez D&B." },
      { label: "Business Structure (D&B)", valeur: "Corporation/LLC",
        aide: "JAMAIS « Sole Proprietor » : Marnwell LLC est une single-member LLC, structure juridiquement distincte. Le mauvais parcours enregistre la mauvaise forme, et Google recoupe ensuite « Limited Liability Company » contre ce que D&B lui répond." },
      { label: "Principal Title (D&B)", valeur: "Managing Member",
        aide: "Le menu réel (relevé le 19/08/2026) propose : Administrator, CEO, Chairman of the Board, Executive Director, Managing Member, Member, President. « Owner » n'y est PAS. « Managing Member » est le bon : associé unique qui gère lui-même — il dit à la fois la détention ET l'autorité d'agir, que Google recoupera pour le représentant habilité. « Member » seul décrirait un associé passif et appellerait la question « qui dirige alors ? ». Les autres sont des titres de société par actions, absents de l'Operating Agreement." },
      { label: "Principal Name (D&B)", valeur: "nom légal complet, orthographe des statuts", alerte: true,
        aide: "À saisir exactement comme sur l'Operating Agreement et la pièce d'identité — même orthographe, même ordre. C'est ce champ que Google recoupera avec le représentant habilité du compte. Il alimente le dossier d'entreprise D&B, PAS une page web : rien à voir avec le site, d'où aucun nom de personne n'apparaît." },
      { label: "Téléphone public de l'entreprise", valeur: "+1 (818) 721-0412",
        aide: "Numéro HUSHED obtenu le 20/08/2026, indicatif 818 — la zone de Sherman Oaks, cohérent avec l'adresse. RESTE À VÉRIFIER qu'il reçoit les SMS (s'envoyer un message, puis Monitor → Logs → Messaging) : c'est ce qui conditionne la vérification du compte Play. Configurer aussi le renvoi d'appel vers le numéro personnel — D&B comme Google peuvent appeler, et un appel de vérification qui sonne dans le vide bloque le dossier." },
      { label: "D-U-N-S Number", valeur: "14-992-1364",
        aide: "ATTRIBUÉ le 02/09/2026. Le MÊME numéro sert pour Google ET pour Apple — ne jamais en redemander un second : deux D-U-N-S pour une même entité créent un doublon que Dun & Bradstreet met des semaines à fusionner, et les deux plateformes recoupent le numéro avec la dénomination légale. Certains formulaires le veulent SANS tirets (149921364) : les deux écritures désignent le même identifiant." },
      { label: "« À propos de vous » — réponse à coller (FR)", valeur:
        "Je développe des applications mobiles avec React Native et Expo, et je crée ici le compte développeur de Marnwell LLC pour publier mes applications sur Google Play. " +
        "J'ai utilisé la Google Play Console dans le cadre de cette inscription : renseigner le profil développeur, la vérification de l'organisation (D-U-N-S) et les informations de paiement, puis préparer la fiche de l'application. " +
        "J'ai aussi une expérience concrète de développement Android : mes applications sont construites, installées et testées sur émulateur et sur téléphone réel avant publication, avec les étapes de signature et de versionnage que cela implique. " +
        "Mes impressions : la Play Console centralise bien l'état d'une application (versions, appareils, mises en production progressives), ce qui rend le suivi lisible ; en revanche l'inscription et la vérification d'organisation sont exigeantes et demandent de la rigueur, notamment la correspondance exacte entre le registre (D-U-N-S), le site et les informations saisies. " +
        "Je publie des applications éducatives destinées au grand public.",
        aide: "Question de la Play Console « À propos de vous » (0/5000). Rédigée sur les faits du projet — à RELIRE et ajuster avec tes impressions réelles avant de coller : c'est un questionnaire anti-abus, une réponse doit rester vraie." },
      { label: "« About you » — answer to paste (EN)", valeur:
        "I develop mobile applications with React Native and Expo, and I am creating the developer account for Marnwell LLC to publish apps on Google Play. " +
        "I have used the Google Play Console as part of this enrollment: completing the developer profile, organization verification (D-U-N-S) and payment details, and preparing the store listing. " +
        "I also have hands-on Android development experience: my apps are built, installed and tested on emulator and on a physical device before release, including signing and versioning. " +
        "Impressions: the Play Console is good at centralizing an app's status (releases, devices, staged rollouts), which makes monitoring clear; the enrollment and organization verification, however, are demanding and require precision, especially exact consistency between the registry (D-U-N-S), the website and the details entered. " +
        "I publish educational apps for a general audience.",
        aide: "Version anglaise si le formulaire s'affiche en anglais. Même règle : vraie avant tout." },
      { label: "« Autres comptes Google » (derniers 6 mois)", valeur: "Non — si et seulement si marnwellstudio@gmail.com est le SEUL compte ayant ouvert la Play Console",
        aide: "La question couvre tout autre compte Google utilisé pour ACCÉDER à la Play Console (créer un compte développeur, se connecter comme membre d'une équipe, usage personnel). Répondre « Non » si aucun autre compte n'a ouvert play.google.com/console ; « Oui » et pouvoir le nommer si un compte personnel/pro a déjà ouvert la console, même une fois. Créer un compte Google bloqué sur contact@marnwellstudio.com n'est PAS un accès Play Console : ça ne compte pas à soi seul. Une réponse fausse est recoupée (appareil, adresse, historique) et peut suspendre le compte définitivement ; une réponse vraie n'entraîne au pire qu'une vérification en plus." },
    ],
    etapes: [
      {
        code: "ss4",
        titre: "Déposer les formulaires SS-4 et 8821",
        detail:
          "Fait le 18/08/2026. Le SS-4 demande le numéro fiscal fédéral (EIN), le 8821 autorise le prestataire à le récupérer auprès de l'IRS. Sans EIN, le profil de PAIEMENT de Google Play ne peut pas être créé — donc aucun abonnement ne peut être encaissé, même app publiée.",
        qui: "humain",
        attention:
          "L'associé est déclaré « FOREIGN/NON-DOMESTIC » (sans numéro fiscal américain) : l'EIN ne pouvait donc pas être obtenu en ligne, il passe par l'IRS en fax ou par téléphone. C'est la démarche la plus longue de toutes — d'où l'intérêt de mener le D-U-N-S EN PARALLÈLE plutôt qu'à la suite.",
      },
      {
        code: "ein-attente",
        titre: "EIN reçu le 09/09/2026 — il ne bloque plus rien",
        detail:
          "REÇU : l'IRS a renvoyé le numéro au prestataire désigné (formulaire 8821), confirmé le 09/09/2026 (fiche de l'entité). Le profil de paiement Google et l'ouverture bancaire sont désormais débloqués — voir la procédure « Compte bancaire ».\n\n" +
          "CE QU'IL BLOQUE, ET CE QU'IL NE BLOQUE PAS — c'est la confusion qui coûte le plus de temps ici :\n" +
          "· Il NE bloque PAS la création du compte développeur (25 $) : celle-ci demande le D-U-N-S, obtenu.\n" +
          "· Il NE bloque PAS la publication d'une app GRATUITE.\n" +
          "· Il bloque le PROFIL DE PAIEMENT — c'est-à-dire vendre : abonnements, achats intégrés, publicité. Google demande alors les informations fiscales de l'entité américaine.\n\n" +
          "Autrement dit : on peut créer le compte, le faire vérifier et publier PromptLandia en gratuit pendant que l'EIN arrive. La monétisation vient après, sans rien recommencer.\n\n" +
          "RESTE UNE INCERTITUDE HONNÊTE : je n'ai pas vérifié sur pièce si le formulaire d'inscription réclame un identifiant fiscal DÈS l'inscription pour une entité américaine. La démarche elle-même tranche en dix minutes — commencer l'inscription, et regarder. Si l'EIN est demandé, on le saura tout de suite ; s'il ne l'est pas, on aura gagné plusieurs semaines.",
        qui: "attente",
        attention:
          "Le conserver dans un gestionnaire de mots de passe — il ne sera jamais stocké dans le cockpit.",
      },
      {
        code: "duns-demande",
        titre: "Demander le numéro D-U-N-S",
        detail:
          "Gratuit, auprès de Dun & Bradstreet. La Play Console affiche aussi un lien de demande DANS son formulaire d'inscription, à l'étape D-U-N-S : le prendre de préférence, il est rattaché à votre demande Google. Le cheminement complet du formulaire est à l'étape suivante, et TOUTES les valeurs à coller sont dans la fiche ci-dessus — ne rien retaper à la main.",
        qui: "humain",
        lien: "https://www.dnb.com/duns-number/get-a-duns.html",
        attention:
          "Marnwell LLC a été constituée en juillet 2026 : Dun & Bradstreet n'en a probablement aucune trace, la demande part donc de zéro. Vérifier quand même dans son outil de recherche — un doublon bloque la vérification. Attendez-vous aussi à ce que Google demande des justificatifs supplémentaires : une société récente, à une adresse de domiciliation, attire l'examen.",
      },
      {
        code: "duns-formulaire",
        titre: "Le formulaire D&B, écran par écran",
        detail:
          "1. « Get a D-U-N-S Number » → région : AMERICAS, puis United States. Le critère est le pays d'IMMATRICULATION de la société, pas votre lieu de résidence : Marnwell LLC est américaine. " +
          "2. « Select Your Business » → « I'm a Google developer ». D&B propose ce choix distinct : la demande est rattachée au parcours développeur Google plutôt qu'à la file générique. CORRECTION du 19/08/2026 : il était écrit ici que ce parcours bénéficiait d'un « traitement prioritaire ». Aucune source ne l'établit — c'était une déduction transformée en fait, exactement ce que la règle du dépôt interdit. Le choix reste le bon (rattachement explicite), mais NE COMPTEZ PAS dessus pour aller plus vite. " +
          "3. Écran de recherche → ZIP 91403, et pour le nom taper seulement MARNWELL. " +
          "4. Aucun résultat (attendu) → poursuivre vers la création, et remplir avec les valeurs ci-dessus, dans l'ordre où elles y figurent.",
        qui: "humain",
        attention:
          "Le champ « Business Name » attend la DÉNOMINATION LÉGALE — « MARNWELL LLC » —, jamais la marque « Marnwell Studio », qui n'existe dans aucun registre et se saisira plus tard dans la Play Console. Un nom qui ne correspond à rien crée un dossier fantôme, et un doublon est long à faire fusionner pendant que Google refuse. Vérifier aussi l'orthographe : MARNWELL prend un N après le R (piège vécu le 19/08/2026, « Marwell » saisi à la main).",
      },
      {
        code: "duns-type-entite",
        titre: "Vérifier le TYPE D'ENTITÉ à chaque écran du formulaire",
        detail:
          "Le parcours D&B affiche par endroits « Provide the information that best represents you as a Sole Proprietor ». Marnwell LLC n'en est PAS une : c'est une single-member LLC, structure juridiquement distincte. Le type d'entité doit être « Limited Liability Company » partout où il se choisit. Si un écran ne propose que « Sole Proprietor », c'est le mauvais parcours — revenir en arrière.",
        qui: "humain",
        attention:
          "Une fiche D&B enregistrée en entreprise individuelle porte la mauvaise forme juridique. Google recoupe ensuite « Limited Liability Company » contre ce que D&B lui répond : l'écart fait échouer la vérification d'organisation APRÈS des semaines d'attente, et la corriger chez D&B en ajoute d'autres. C'est le champ le plus coûteux à se tromper de tout le formulaire.",
      },
      {
        code: "duns-express",
        titre: "NE PAS payer l'option accélérée",
        detail:
          "D&B propose deux vitesses : gratuit en « jusqu'à 30 jours ouvrés », ou payant en « jusqu'à 8 jours ouvrés ». CONCLUSION VÉRIFIÉE le 19/08/2026 : prendre la GRATUITE. La page D-U-N-S d'Apple, première main et gros volumes, écrit « please allow up to 5 business days to receive your number from D&B » puis « Expediting your D-U-N-S Number creation process will not shorten this waiting period ». Les 30 jours de D&B sont un plafond contractuel, pas le délai observé — et payer ne l'améliore pas.",
        qui: "humain",
        attention:
          "CORRECTION d'une recommandation antérieure : il était écrit ici de prendre l'option payante en dessous de ~250 $, sur la foi du plafond des 30 jours ouvrés. La déclaration d'Apple la contredit, et elle n'avait pas été vérifiée. Deux décisions restent INDÉPENDANTES et se confondent souvent : par quel lien on arrive (Apple, Google, D&B en direct) n'a aucun effet sur le prix, et le service choisi n'a aucun effet sur le parcours. Enfin, rien ne presse : la phase 1 de la décision D10 et la fiche store ne sont pas terminées — le D-U-N-S n'est pas le chemin critique.",
      },
      {
        code: "justificatifs",
        titre: "Préparer les justificatifs AVANT qu'on les demande",
        detail:
          "Marnwell LLC a moins d'un mois et son adresse est une domiciliation PARTAGÉE avec BusinessRocket Inc, la société qui l'a constituée — même immeuble, 15442 Ventura Blvd (Ste 101 pour eux, Ste 201-2828 pour nous). C'est le profil type qui déclenche un examen manuel, chez D&B comme chez Google. Les pièces sont déjà au dépôt, dans docs/Marnwell LLC/ : articles of organization déposés au Nouveau-Mexique, Operating Agreement, minutes, checklist de conformité.",
        qui: "humain",
        attention:
          "Les fournir DÈS la demande plutôt qu'attendre qu'on les réclame : chaque aller-retour ajoute des jours ouvrés au délai, et c'est exactement ce que l'option accélérée cherche à éviter.",
      },
      {
        code: "duns-attente",
        titre: "Attendre l'attribution",
        detail:
          "Compter plusieurs jours ouvrés, parfois davantage. C'est du temps d'attente pur : rien à faire côté D-U-N-S, mais la phase 1 de la décision D10 tourne en parallèle — c'est tout l'objet du découpage.",
        qui: "attente",
      },
      {
        code: "compte-google-proprietaire",
        titre: "AVANT tout : choisir le compte Google qui sera propriétaire",
        detail:
          "ÉTAT AU 12/09/2026 : le chemin direct (« utiliser mon adresse actuelle ») s'est révélé BLOQUÉ ou indisponible pour contact@marnwellstudio.com. Ce n'est pas un accroc nouveau — c'est exactement le cas que ce texte anticipait plus bas (« SI CE LIEN N'APPARAÎT PAS »). Bascule sur le repli prévu : un Gmail DÉDIÉ, neuf, qui ne sert à rien d'autre, avec marnwellstudio.com posé en adresse de RÉCUPÉRATION et en CONTACT PUBLIC Play Console. GMAIL RETENU le 14/09/2026 (le chemin direct sur l'adresse du domaine restant bloqué) : **marnwellstudio@gmail.com** — neuf, dédié au studio, ne sert à rien d'autre ; marnwellstudio.com posé en adresse de RÉCUPÉRATION et contact@marnwellstudio.com en contact PUBLIC Play Console. Jamais gloomingagency@gmail.com (compte personnel généraliste, voir raison n° 2 ci-dessous).\n\n" +
          "RÉPONSE DE PRINCIPE, inchangée : contact@marnwellstudio.com — PAS gloomingagency@gmail.com.\n\n" +
          "LA RAISON QUI TRANCHE, ET ELLE EST SIMPLE : on POSSÈDE marnwellstudio.com, on ne possède pas un gmail. " +
          "Si l'accès au compte propriétaire se perd, la récupération passe par l'adresse de secours. Avec une adresse du domaine, cette adresse se recrée depuis le panneau du bureau d'enregistrement, en cinq minutes, parce qu'on est propriétaire du domaine. Avec un gmail, Google est seul juge — et un compte Google suspendu ou perdu emporte AVEC LUI le compte développeur, donc tout le portefeuille. Google ne rend pas un compte développeur sur simple demande.\n\n" +
          "TROIS RAISONS QUI S'ADDITIONNENT :\n" +
          "1. LE COMPTE EST UN ACTIF, pas un accès personnel. La qualité de propriétaire ne se transfère pas d'un clic : Google impose une procédure de transfert vérifiée des deux côtés, qui prend des semaines. S'inscrire depuis une adresse personnelle attache le portefeuille à une personne — ce qui gêne le jour où l'on cède une app, où l'on prend un associé, ou simplement où l'on sépare le studio de soi.\n" +
          "2. LE RAYON D'EXPLOSION. Une adresse « utilisée un peu partout » porte un historique : autres services Google, autres inscriptions, autres litiges possibles. Or Google bannit PAR ASSOCIATION (décision D2). Un problème sans rapport sur cette identité peut atteindre le compte développeur. Une identité dédiée limite les dégâts à ce qu'elle contient.\n" +
          "3. LA COHÉRENCE AU CONTRÔLE. Le D-U-N-S, le site, la fiche D&B et le profil développeur portent tous marnwellstudio.com. Une adresse au même domaine ferme une question d'examen avant qu'elle ne soit posée ; un gmail personnel en ouvre une.\n\n" +
          "CE QUE ÇA DEMANDE CONCRÈTEMENT. Le domaine est hébergé chez IONOS, pas chez Google Workspace : contact@marnwellstudio.com N'EST donc PAS encore un compte Google. Et c'est là que Google pousse à payer.\n\n" +
          "GOOGLE POUSSE VERS WORKSPACE, MAIS NE L'EXIGE PAS. Quand on saisit une adresse à son propre domaine, l'inscription propose Workspace (~7 €/mois). L'option gratuite « utiliser mon adresse actuelle » EXISTE toujours, mais Google l'a rendue difficile à trouver et ne l'affiche pas dans tous les parcours. Ce n'est pas un bogue : c'est le parcours de vente.\n\n" +
          "LE CHEMIN GRATUIT, À ESSAYER D'ABORD (10 min) :\n" +
          "1. Fenêtre de navigation PRIVÉE, déconnecté de tout compte Google — connecté, le parcours change et l'option disparaît.\n" +
          "2. accounts.google.com/signup → « Pour mon usage personnel ».\n" +
          "3. À l'étape où Google demande de CHOISIR une adresse Gmail, chercher le lien « Utiliser mon adresse e-mail actuelle » (sous le champ, en petit). C'est LUI qu'il faut, et lui seul.\n" +
          "4. Saisir contact@marnwellstudio.com. Google envoie un code dans la boîte IONOS.\n\n" +
          "SI CE LIEN N'APPARAÎT PAS — et c'est fréquent — NE PAS PAYER WORKSPACE POUR AUTANT. Le repli coûte 0 € et garde l'essentiel :\n" +
          "· créer un compte GMAIL DÉDIÉ au studio, neuf, qui ne servira à rien d'autre (ex. marnwellstudio.apps@gmail.com) ;\n" +
          "· mettre contact@marnwellstudio.com en ADRESSE DE RÉCUPÉRATION — c'est là que se joue tout l'argument : la récupération s'ancre sur un domaine qu'on possède ;\n" +
          "· mettre contact@marnwellstudio.com comme e-mail de contact PUBLIC dans la Play Console (champ distinct du compte de connexion).\n\n" +
          "CE QUE CE REPLI CONSERVE : l'identité dédiée (donc le rayon d'explosion limité), la récupération ancrée sur le domaine, et la cohérence publique avec le D-U-N-S. CE QU'IL PERD : l'adresse de CONNEXION n'est pas au domaine. C'est cosmétique — personne ne la voit.\n\n" +
          "QUAND WORKSPACE SE JUSTIFIE VRAIMENT, et ce n'est pas pour le prestige : il permet de TRANSFÉRER le compte à un autre utilisateur du domaine, et à un administrateur de récupérer un accès perdu. Le jour où le portefeuille se vend ou s'associe, cela vaut 7 €/mois. Pas avant la première publication.",
        qui: "humain",
        attention:
          "Ce choix se fait à l'écran de connexion, AVANT le formulaire : une fois l'inscription commencée, changer de compte veut dire tout recommencer.\n\n" +
          "QUATRE CONDITIONS, toutes obligatoires — sans elles, l'adresse du domaine devient plus fragile qu'un gmail :\n" +
          "· RENOUVELLEMENT AUTOMATIQUE DU DOMAINE activé chez IONOS. Domaine expiré = adresse perdue = récupération impossible. C'est le seul vrai risque de cette option, et il se supprime en un clic.\n" +
          "· LA BOÎTE SE RELÈVE. Sans Gmail, les messages de Google arrivent chez IONOS. Play envoie ses avertissements — retrait d'app, non-conformité — avec un délai de réponse. Une boîte jamais ouverte, c'est une app retirée sans l'avoir su. Mettre un renvoi vers l'adresse lue tous les jours.\n" +
          "· VALIDATION EN DEUX ÉTAPES activée AVANT l'inscription, avec les codes de secours imprimés et rangés hors de l'ordinateur. Google l'exige pour les comptes développeurs.\n" +
          "· CE COMPTE NE SERT À RIEN D'AUTRE. Pas de YouTube, pas d'achats, pas de second compte développeur. C'est ce qui donne son sens à la raison n° 2.",
      },
      {
        code: "compte-creation",
        titre: "Créer le compte développeur ORGANISATION",
        detail:
          "Le D-U-N-S est attribué (14-992-1364) : c'est la démarche qui débloque tout le portefeuille. Frais uniques de 25 $, non remboursables.\n\nCE QUE GOOGLE DEMANDE, par nature — toutes les valeurs sont dans la fiche de l'entité ci-dessus, à COLLER, jamais à retaper :\n" +
          "· Type de compte → ORGANISATION.\n" +
          "· Identité légale → dénomination (MARNWELL LLC), adresse du siège, pays d'immatriculation.\n" +
          "· D-U-N-S → 14-992-1364 (certains champs le veulent sans tirets : 149921364).\n" +
          "· Site web de l'organisation → https://marnwellstudio.com — il doit citer la dénomination légale ET l'adresse, sinon le recoupement échoue.\n" +
          "· Contact PUBLIC (affiché sur chaque fiche d'app) → contact@marnwellstudio.com, +1 (818) 721-0412.\n" +
          "· Contact PRIVÉ (alertes Google, jamais affiché) → l'adresse personnelle relevée souvent.\n" +
          "· Nom développeur, visible du public → « Marnwell Studio ».\n\n" +
          "L'ORDRE EXACT DES ÉCRANS n'est pas décrit ici, et c'est délibéré : il change au fil des versions de la Play Console, et un cheminement inventé coûte plus cher qu'un cheminement absent — on suit des étapes qui n'existent pas au lieu de lire celles qui s'affichent. Relever le cheminement réel EN LE FAISANT, et le noter ici pour la prochaine app.",
        qui: "humain",
        lien: "https://play.google.com/console/signup",
        attention:
          "Le type de compte ne se change pas après coup : il faudrait en recréer un, donc racheter les 25 $ et refaire toute la vérification. Et la dénomination légale se colle au caractère près — « Marwell Studio » saisi de travers chez D&B le 19/08 a suffi à ouvrir un dossier parasite.",
      },
      {
        code: "play-parcours-reel",
        titre: "Relever le parcours réel de l'inscription (écrans dans l'ordre)",
        detail:
          "La procédure ne décrit volontairement PAS l'ordre des écrans : il change au fil des versions de la Play Console, et un cheminement inventé fait suivre des étapes qui n'existent pas. On le relève EN LE FAISANT, ici.\n\n" +
          "RELEVÉ du 14/09/2026 — après le choix de l'organisation, la console ouvre une section « À propos de vous » :\n" +
          "1. « Votre expérience avec la Play Console et Android » — texte libre 0/5000. Réponse prête dans les valeurs ci-dessus, à RELIRE avec tes impressions réelles.\n" +
          "2. « Autres comptes Google » — avez-vous utilisé un autre compte Google pour accéder à la Play Console ces 6 derniers mois ? Critère exact dans les valeurs ci-dessus ; répondre VRAI.\n\n" +
          "COMPLÉTER cet ordre à chaque nouvel écran rencontré : c'est ce relevé qui fera gagner du temps à la prochaine app, puis à Apple.",
        qui: "humain",
        attention:
          "La question « Autres comptes Google » est recoupée (appareil, adresse, historique) : une réponse fausse peut suspendre le compte définitivement. Créer un compte Google bloqué n'est PAS un accès Play Console.",
      },
      {
        code: "compte-verification",
        titre: "Passer la vérification d'identité et d'entreprise",
        detail:
          "Deux vérifications distinctes, qui n'arrivent pas forcément en même temps :\n" +
          "· L'ORGANISATION — Google recoupe dénomination, adresse et D-U-N-S auprès de Dun & Bradstreet. Si le dossier D&B est encore en cours de création, le recoupement peut échouer : c'est un délai, pas un refus.\n" +
          "· LE REPRÉSENTANT — pièce d'identité officielle du représentant habilité (Managing Member), au nom exact déclaré chez D&B.\n\n" +
          "Le téléphone public doit RÉPONDRE, et recevoir les SMS. Un appel de vérification qui sonne dans le vide bloque le dossier.",
        qui: "humain",
        attention:
          "Toute variation d'orthographe entre le dossier D&B et le formulaire Google fait échouer le recoupement — y compris une abréviation (« LLC » contre « L.L.C. ») ou une virgule. Coller depuis la fiche, ne jamais retaper. En cas de rejet, corriger la source qui a tort plutôt que d'aligner Google sur une faute : c'est D&B que les deux plateformes interrogeront.",
      },
      {
        code: "profil-public",
        titre: "Choisir l'adresse e-mail et le téléphone PUBLICS",
        detail:
          "Le profil développeur est affiché sur Google Play, visible de tous : nom, e-mail et téléphone — et l'ADRESSE pour un compte organisation. Nom développeur retenu : « Marnwell Studio ». Prévoir une adresse dédiée (contact@marnwellstudio.com) et un numéro qu'on accepte de rendre public.",
        qui: "humain",
        attention:
          "Ne PAS mettre un numéro personnel ni une adresse privée : ils resteront affichés publiquement sur la fiche de chaque app du portfolio. C'est le genre de choix qu'on ne peut pas défaire discrètement.",
      },
      {
        code: "telephone",
        titre: "Obtenir le numéro de téléphone PUBLIC de l'entreprise",
        detail:
          "Exigé mot pour mot par COPPA (16 CFR 312.4) : la notice doit porter « the name, address, telephone number, and email address » de l'éditeur. Il manque aujourd'hui aux deux politiques de confidentialité. Prendre un indicatif de la région de l'ADRESSE : 818 ou 747 pour Sherman Oaks. Éviter un numéro d'un lot attribué en masse — dans une liste, les préfixes qui reviennent deux à deux en sont la signature ; préférer un préfixe unique, qui se dicte sans faire répéter.",
        qui: "humain",
        attention:
          "AVANT DE PAYER, poser UNE question à l'opérateur : « Does this number support inbound SMS, including from short codes ? ». Beaucoup vendent du renvoi d'appel seul — la voix passe, le SMS non, ou en option. La Play Console fait vérifier ce numéro par code SMS APRÈS la création du compte : un numéro voix seule bloque le dossier une fois payé et le D-U-N-S déjà obtenu. Les codes courts sont le second piège : certains reçoivent les SMS ordinaires mais pas ceux des plateformes. — TROIS autres pièges. (1) Ni numéro PERSONNEL ni numéro ÉTRANGER : un +971 sur une LLC domiciliée en Californie garantit l'examen manuel, et un numéro personnel restera affiché sous chaque app du portfolio sans pouvoir être retiré discrètement. (2) Il doit RECEVOIR SMS et appels : la Play Console le fait vérifier par code APRÈS la création du compte, et un numéro muet bloque le dossier à mi-parcours. (3) Une offre gratuite finit : le jour où l'abonnement s'arrête, le numéro publié sur le store et dans les politiques devient mort — un contact qui ne répond pas est pire qu'un contact absent. Porter la reconduction dans les coûts de l'usine.",
      },
      {
        code: "telephone-kyc",
        titre: "Fournir les pièces KYC de l'opérateur téléphonique",
        detail:
          "Un opérateur américain exige des justificatifs avant d'attribuer un numéro professionnel. Tout est déjà disponible : « Company Registration » → les articles of organization du Nouveau-Mexique, dans docs/Marnwell LLC/ ; « Company Website Link and Matching Corporate Email » → https://www.marnwellstudio.com et contact@marnwellstudio.com, sur le MÊME domaine — c'est exactement pourquoi le site et la boîte ont été faits en premier ; « Company phone number » → un numéro de rappel, le numéro personnel convient, il reste privé ; « Service Usage Description » → assistance client d'un éditeur d'applications mobiles pour enfants.",
        qui: "humain",
        attention:
          "UN SEUL CRITÈRE BLOQUANT : le numéro doit RECEVOIR LES SMS, codes courts compris — la Play Console le vérifie par code APRÈS la création du compte, et un numéro voix seule arrête le dossier là. Le reste se répare : perdre un numéro coûte TROIS modifications (profil Play Console, deux politiques de confidentialité, mentions légales du site), pas un désastre. CORRECTION du 20/08/2026 : il était écrit ici de traiter ce numéro « comme un nom de domaine », donc de le choisir sur sa portabilité. C'était disproportionné et ça a fait perdre du temps en comparaisons de conditions générales. La portabilité est un confort, pas un critère de sélection. — CHOIX DU FOURNISSEUR, principe : à service équivalent, préférer celui qui détient DÉJÀ vos papiers. BusinessRocket a constitué la LLC et détient donc pièce d'identité, adresse et statuts : y prendre le numéro n'expose rien de nouveau. Chaque nouveau prestataire est un dépositaire de plus d'un selfie avec pièce d'identité — le document même qui sert aux usurpations. Si un autre opérateur est retenu (United World Telecom L.C., Floride, domaine de 2002, société réelle et identifiable, mais AUCUNE politique publiée de conservation des pièces d'identité) : demander par écrit la durée de conservation et le mode de suppression, demander si statuts + justificatif d'adresse suffisent à la place du selfie, filigraner l'image (« pour vérification X uniquement, date »), et passer par le formulaire HTTPS jamais par e-mail. — Le lien du site doit RÉPONDRE au moment où ils le vérifient : les deux formes ont été testées le 19/08/2026, avec et sans www, toutes deux en 200. Le selfie avec pièce d'identité est une donnée personnelle sensible — noter qui la détient et sous quel régime, c'est le genre d'envoi qu'on ne retrace plus six mois plus tard.",
      },
      {
        code: "telephone-etat",
        titre: "Téléphone — Hushed, en place",
        fait: true,
        detail:
          "RETENU ET VALIDÉ le 20/08/2026 : Hushed (+1 818 721-0412), édité par AffinityClick, Canada, 7 $/mois. Testé par le propriétaire : fonctionne, application bonne, inscription très simple, indicatif cohérent avec l'adresse. C'est la solution en place. — EN ATTENTE : Twilio, profil d'entreprise en cours de validation, 20 $ de crédit déjà chargés et conservés. Le crédit ne se perd pas ; Twilio reste l'option de repli si Hushed déçoit, et l'enregistrement A2P n'y sera de toute façon nécessaire que pour ENVOYER.",
        qui: "humain",
        attention:
          "CE QU'IL FAUT SAVOIR SUR HUSHED, et qui n'est pas rédhibitoire mais se vérifie : c'est une application de numéros JETABLES, positionnée sur la confidentialité. Deux conséquences. (1) La réception des SMS de CODES COURTS n'est annoncée nulle part sur leur site — or c'est exactement le mécanisme de vérification de la Play Console. À TESTER AVANT de payer les 25 $ et de consommer l'attente du D-U-N-S : demander un code de vérification Google sur ce numéro (ajout d'un téléphone à un compte Google). C'est gratuit, ça prend cinq minutes, et c'est le même mécanisme. (2) Les numéros de ce type expirent s'ils ne sont pas renouvelés. Ce n'est pas dramatique — perdre un numéro coûte trois modifications — mais il ne faut pas laisser l'abonnement s'arrêter tant qu'il est publié sur le store.",
      },
      {
        code: "telephone-choix",
        titre: "Où prendre le numéro — décision",
        detail:
          "1. ÉCRIRE À BUSINESSROCKET — UN SEUL e-mail, DEUX questions : (a) « Où en est le SS-4 ? Avez-vous un numéro de suivi et un délai annoncé ? » ; (b) « Do you offer a US business phone number that receives SMS ? ». Ils ont déjà toutes les pièces KYC puisqu'ils ont constitué la LLC, et une offre de deux mois offerts avait été évoquée. C'est la SEULE piste qui ne demande ni EIN ni nouveau selfie. " +
          "2. TWILIO — L'ENREGISTREMENT A2P NE CONCERNE QUE L'ENVOI, DONC ON PASSE OUTRE. Documentation Twilio, vérifiée le 20/08/2026 : « Anyone SENDING SMS/MMS messages over a 10DLC number from an application to the US must register for A2P 10DLC » — aucune exigence pour la RÉCEPTION, et l'enregistrement ne conditionne que les routes opérateur, le filtrage et le débit en sortie. Le formulaire « Direct customer / ISV + business identifier + EIN » est CET enregistrement : l'abandonner. On ne fait que recevoir. Acheter le numéro directement : Phone Numbers → Buy a number → United States → capacité SMS cochée, 1,15 $/mois, SMS entrant 0,0083 $. Twilio peut réclamer une ADRESSE pour attribuer un numéro américain — celle de Sherman Oaks convient, c'est une adresse, pas un identifiant fiscal. Tarifs relevés le 20/08/2026 : numéro local américain 1,15 $/mois, SMS entrant 0,0083 $, aucun frais de mise en service. MAIS, constaté sur le formulaire le même jour, Twilio exige une vérification d'identité ET un « business identifier » qui, pour une société américaine, est l'EIN — l'indication sous le champ dit « the country-specific tax identification number ». Correction d'une consigne antérieure qui affirmait qu'aucune pièce d'identité n'était demandée : c'était faux, affirmé sans avoir vu le formulaire. Ne PAS saisir le numéro de dépôt du Nouveau-Mexique à la place : ce n'est pas un identifiant fiscal, la vérification partirait en examen manuel ou échouerait, après envoi des pièces. " +
          "3. Si un vrai combiné avec application mobile est souhaité : OpenPhone, de l'ordre de 15 $/mois.",
        qui: "humain",
        attention:
          "TESTER LE NUMÉRO SOI-MÊME, tout de suite après l'achat : envoyer un SMS depuis son téléphone vers ce numéro, et vérifier qu'il apparaît dans Monitor → Logs → Messaging. Un test à 1,15 $ tranche la question définitivement, sans dépendre d'aucune documentation ni d'aucun conseil — y compris les miens : trois affirmations non vérifiées ont été faites sur ce sujet le 20/08/2026, dont une qui a coûté un rechargement de 20 $ et un aller-retour. — L'EIN reste nécessaire au profil de PAIEMENT Google, mais NE BLOQUE PLUS le téléphone. Il n'était nécessaire qu'au profil de PAIEMENT Google ; il bloque aussi, depuis le 20/08/2026, la vérification d'entreprise de Twilio. C'est la démarche la plus longue (associé déclaré FOREIGN/NON-DOMESTIC, donc IRS par fax ou téléphone) : la relancer est l'action qui débloque le plus de portes. — NE PAS SUR-OPTIMISER ce choix. Un numéro se change, et l'entreprise déménagera de toute façon un jour — adresse comprise. Prendre la première option qui reçoit les SMS et avancer : le D-U-N-S, la fiche store et la phase 1 de la décision D10 sont le vrai chemin critique.",
      },
      {
        code: "contact-google",
        titre: "Préparer le contact PRIVÉ pour Google",
        detail:
          "Une seconde adresse e-mail et un second numéro, qui ne servent qu'à Google et ne sont jamais affichés. Ils peuvent être personnels, eux.",
        qui: "humain",
        attention:
          "C'est par cette adresse qu'arriveront les avertissements de conformité et les alertes de suspension. La relever régulièrement : un message manqué peut coûter le compte.",
      },
      {
        code: "site-studio",
        titre: "Ouvrir le site du studio (marnwellstudio.com)",
        detail:
          "FAIT le 19/08/2026 : https://marnwellstudio.com est en ligne (accueil, support, suppression de compte). Il nomme Marnwell LLC et porte son adresse sur CHAQUE page — c'est l'entité que Google vérifie, pas la marque.",
        qui: "humain",
        fait: true,
        attention:
          "La vérification porte sur MARNWELL LLC, pas sur la marque : le site peut être signé « Marnwell Studio », il doit citer la dénomination légale et l'adresse. Et l'URL du serveur d'une app ne peut pas en tenir lieu — c'est le studio qu'on vérifie, pas un produit. Il porte aussi la page PUBLIQUE de suppression de compte, que Google exige de toute app gérant des comptes : elle doit s'ouvrir sans connexion.",
      },
      {
        code: "paiement",
        titre: "Prévoir le moyen de paiement (25 $ une fois)",
        detail:
          "Frais d'inscription unique, en dollars, par carte. À enregistrer ensuite dans les coûts de l'usine.",
        qui: "humain",
      },
      {
        code: "creation",
        titre: "Créer le compte dans la Play Console",
        detail:
          "Choisir « organisation », renseigner le D-U-N-S, les deux jeux de contacts, payer. Vérifier l'adresse e-mail quand le message arrive.",
        qui: "humain",
        lien: "https://play.google.com/console/signup",
        attention:
          "Ne JAMAIS créer un second compte développeur, même « pour tester ». Google associe les comptes entre eux : la sanction d'un compte tombe sur tous les autres, et c'est irréversible.",
      },
      {
        code: "duns-documents",
        titre: "Les DEUX documents à joindre chez D&B",
        fait: true,
        detail:
          "D&B en exige au moins DEUX, aux nom et adresse de la société. Ils existent déjà, et ils étaient dans UN SEUL fichier — ce qui n'en aurait compté qu'un. Le fichier a été découpé le 20/08/2026, les deux PDF sont dans docs/Marnwell LLC/ : (1) « MARNWELL LLC - Certificate of Organization (NM Secretary of State).pdf » → répond à « Secretary of State Approved Business Registration », scellé et signé par la Secretary of State ; (2) « MARNWELL LLC - Articles of Organization FILED (NM SOS 3273477).pdf », 3 pages → répond à « Articles of Incorporation » et à « Secretary of State Certificate of Filing », tamponné -FILED- le 23/07/2026.",
        qui: "humain",
        attention:
          "NE PAS ENVOYER LE SS-4. C'est la DEMANDE d'EIN, pas la lettre de confirmation que D&B accepte — et ce formulaire comporte un champ de numéro fiscal personnel, précisément ce que D&B demande de ne pas transmettre. L'Operating Agreement, les minutes et la checklist de conformité ne figurent pas non plus dans la liste des types acceptés : les joindre n'ajoute rien et expose des informations internes.",
      },
      {
        code: "document",
        titre: "Fournir le document officiel demandé",
        detail:
          "Google recoupe ce que Dun & Bradstreet lui répond avec un document officiel de l'entreprise (avis d'immatriculation ou équivalent). Le fournir dès la demande pour ne pas rallonger le délai.",
        qui: "humain",
      },
      {
        code: "verif-tel",
        titre: "Vérifier le numéro de téléphone",
        detail:
          "Demandé APRÈS la création du compte, pas pendant. Tant que ce n'est pas fait, le compte reste incomplet.",
        qui: "humain",
      },
      {
        code: "verif-google",
        titre: "Attendre la vérification par Google",
        detail:
          "Google valide l'identité de l'organisation. Compter plusieurs jours. Rien à faire, sinon surveiller l'adresse de contact privée.",
        qui: "attente",
      },
    ],
  },
  {
    id: "premiere-publication",
    titre: "Première publication — PromptLandia",
    pourquoi:
      "Ce qui s'enchaîne dès que le compte existe. Tout le contenu de la fiche est déjà prêt dans le dépôt de l'app (docs/planning/DOSSIER_STORE.md) : textes français, réponses au formulaire de sécurité des données avec leur source de vérification, captures régénérables en une commande.",
    rang: 2,
    valeurs: [
      { label: "Nom de l'application", valeur: "PromptLandia" },
      { label: "Nom du package", valeur: "com.gloomingagency.promptlandia",
        aide: "DÉFINITIF : il ne peut plus changer après la première publication." },
      { label: "Politique de confidentialité (URL)", valeur: "https://promptlandia-bff.vercel.app/privacy",
        aide: "Doit rester accessible SANS compte : Google la vérifie." },
      { label: "Catégorie", valeur: "Éducation" },
      { label: "Public cible", valeur: "6-8 ans et 9-12 ans",
        aide: "Ces deux tranches, et aucune autre : cela fait basculer l'app sous la politique Familles." },
      { label: "E-mail de contact", valeur: "gloomingagency@gmail.com" },
      { label: "Abonnement mensuel — référence", valeur: "promptlandia_famille_mensuel",
        aide: "6,99 €. La référence doit correspondre au caractère près à celle attendue par l'app." },
      { label: "Abonnement annuel — référence", valeur: "promptlandia_famille_annuel",
        aide: "44,99 €. Même exigence." },
    ],
    etapes: [
      {
        code: "app-console",
        titre: "Créer l'application dans la console",
        detail:
          "Nom, langue par défaut, catégorie Éducation, application gratuite avec achats intégrés.",
        qui: "humain",
        attention:
          "Le choix « gratuite » est DÉFINITIF : une app gratuite ne peut jamais devenir payante. C'est bien ce qu'on veut ici — le modèle est gratuit avec un abonnement.",
      },
      {
        code: "public-cible",
        titre: "Déclarer le public cible : 6-8 et 9-12 ans",
        detail:
          "Ces deux tranches, et aucune autre. Cela fait basculer l'app sous la politique Familles, avec des contrôles renforcés et des délais d'examen plus longs.",
        qui: "humain",
      },
      {
        code: "securite-donnees",
        titre: "Remplir le formulaire « Sécurité des données »",
        detail:
          "Les réponses sont prêtes et chacune est adossée à un endroit précis du code. Déclarer les journaux de plantage et les diagnostics : ils ne sont PAS exemptés.",
        qui: "humain",
        attention:
          "Une déclaration inexacte est un motif de suspension, pas un simple avertissement. Ne cocher que ce qui est vérifiable.",
      },
      {
        code: "sentry-cgu",
        titre: "Vérifier les conditions d'utilisation de Sentry",
        detail:
          "La politique Familles interdit tout composant tiers dont les conditions excluent les services destinés aux enfants. Lire cette clause AVANT de soumettre : c'est le seul blocage qu'aucun réglage ne contourne. Si elle existe, il faut retirer l'outil de diagnostic.",
        qui: "humain",
      },
      {
        code: "visuels",
        titre: "Déposer les visuels",
        detail:
          "Icône 512 × 512 et bannière 1024 × 500 (le prompt de la bannière est sur la fiche de l'app, avec un bouton copier). Les captures d'écran sont déjà faites : six par langue, dans le dépôt de l'app, sous docs/store/captures/fr/ et docs/store/captures/en/. Elles se téléversent DANS L'ORDRE DES NOMS DE FICHIER — la numérotation n'est pas décorative, elle porte l'argumentaire.",
        qui: "humain",
        attention:
          "L'ordre compte plus qu'on ne croit : sur la fiche, seules les deux ou trois premières captures se voient sans faire défiler. C'est pourquoi le rapport parent est en DEUXIÈME — celui qui installe et qui paie, c'est le parent, et c'est la seule image qui réponde à « est-ce que je garde le contrôle ? ». Ne pas la reléguer en fin de série.",
      },
      {
        code: "visuels-refaire",
        titre: "Refaire les captures après un changement d'écran",
        detail:
          "Rien à faire soi-même : c'est une commande, et elle est du ressort de l'agent. Pour mémoire, dans le dépôt de l'app : pnpm captures --locale fr puis pnpm captures --locale en. Le script bascule la langue, franchit la barrière parentale, remplit l'atelier, purge l'ancien dossier et refuse de produire une image dont il a constaté qu'elle serait mauvaise.",
        qui: "attente",
        attention:
          "À refaire dès qu'un écran de la série change d'allure. Des captures périmées sur la fiche donnent à un parent une raison de plus de ne pas installer, et personne ne le signalera jamais.",
      },
      {
        code: "achats",
        titre: "Déclarer les deux abonnements",
        detail:
          "Références exactes : promptlandia_famille_mensuel (6,99 €) et promptlandia_famille_annuel (44,99 €). C'est ce qui débloque le branchement de l'achat dans l'app — tout le reste de la chaîne de paiement est déjà en place et testé.",
        qui: "humain",
      },
      {
        code: "test-interne",
        titre: "Publier en test interne — le jour même où le compte existe",
        detail:
          "Sur un compte ORGANISATION, le test interne est immédiat : pas de quota de testeurs, pas de délai de 14 jours, pas d'examen préalable. C'est la première chose à faire le jour où le compte est vérifié.\n\n" +
          "POURQUOI SI TÔT, et pas « quand tout sera prêt » : installer l'app depuis le STORE, sur un vrai téléphone, apprend en une soirée ce que trois semaines de préparation ne montrent pas — un lien de politique qui tombe, une icône qui passe mal en petit, un écran qui ne s'ouvre pas au premier lancement. Aucune de ces choses ne se voit sur un APK installé à la main.\n\n" +
          "CE QU'IL FAUT SOUS LA MAIN (tout est prêt) :\n" +
          "· l'AAB signé — `pnpm livrer` dans le dépôt de l'app ;\n" +
          "· les six captures par langue — déjà faites, docs/store/captures/ ;\n" +
          "· les textes de fiche FR et EN — sur la fiche de l'app, avec bouton copier ;\n" +
          "· les réponses au formulaire Sécurité des données — même endroit ;\n" +
          "· l'URL de politique de confidentialité et celle de suppression de compte — testées, elles répondent.",
        qui: "humain",
        attention:
          "Le test interne n'engage PAS la réputation du compte : il n'y a pas d'examen. Le passage en production, lui, en engage une — et reste une décision humaine séparée. Ne pas confondre les deux, et ne pas attendre d'être « prêt pour la production » pour faire le test interne.",
      },
    ],
  },
  {
    id: "devis-livre-conteur",
    titre: "Devis imprimeur — le livre du Conteur",
    pourquoi:
      "Le livre imprimé est le deuxième levier de revenu du Conteur, et le seul dont la marge dépend d'un tiers. Les tarifs publics relevés (3,80-4,50 $ pour un 32 pages relié) concernent des TIRAGES ; un livre personnalisé à l'unité est un autre métier, sans économie d'échelle. Tant que ce chiffre n'est pas confirmé, le levier repose sur une estimation — et un plan bâti sur une estimation se découvre trop tard.",
    rang: 40,
    valeurs: [
      {
        label: "Objet du message",
        valeur: "Demande de devis — livre personnalisé à l'unité, impression à la demande",
      },
      {
        label: "Corps du message (à coller tel quel)",
        valeur:
          "Bonjour,\n\nJe prépare une application pour enfants dont chaque utilisateur pourra commander un livre UNIQUE, imprimé à l'unité (contenu différent à chaque exemplaire).\n\nCaractéristiques :\n- 32 pages intérieures couleur\n- couverture rigide, personnalisée (prénom et illustration)\n- format carré ~21 x 21 cm\n- volumes attendus : 20 à 100 exemplaires par mois la première année, chacun différent\n- expédition directe au client final (France, Europe, Amérique du Nord)\n\nPourriez-vous m'indiquer :\n1. le prix unitaire de production à ces volumes,\n2. les frais d'expédition par destination,\n3. le délai entre commande et expédition,\n4. si une API permet de transmettre le PDF et l'adresse automatiquement ?\n\nMerci d'avance.",
        aide:
          "Les quatre questions sont dans l'ordre de ce qui décide : sans le point 4, chaque commande demanderait une manipulation à la main — et un levier de revenu qui exige un geste humain par vente n'en est pas un.",
      },
      {
        label: "À qui écrire",
        valeur: "gelato.com · peecho.com · lulu.com (API Print) · un imprimeur local",
        aide:
          "En demander DEUX ou TROIS, pas un seul : le premier prix reçu paraît toujours raisonnable faute de comparaison. Un imprimeur local peut battre les plateformes sur l'Europe.",
      },
    ],
    etapes: [
      {
        code: "devis-envoi",
        titre: "Envoyer la demande à deux ou trois imprimeurs",
        detail:
          "Le texte est prêt ci-dessus, à coller tel quel. Compter deux à cinq jours ouvrés de réponse.",
        qui: "humain",
      },
      {
        code: "devis-reponse",
        titre: "Attendre les réponses",
        detail: "Rien à faire pendant ce temps — le reste du Conteur avance sans ce chiffre.",
        qui: "attente",
      },
      {
        code: "devis-verdict",
        titre: "Confronter au chiffre estimé (~9 € livré, ~20 € de marge à 29 €)",
        detail:
          "Si la marge réelle descend sous 12 €, le levier passe derrière les autres : il demande de la logistique pour un gain qui ne le justifie plus. Si elle tient au-dessus de 18 €, il remonte — il rapporterait alors plus que l'abonnement dès 1 % d'acheteurs.",
        qui: "humain",
        attention:
          "Ne pas se contenter du prix unitaire : un tarif attractif assorti d'une expédition à 12 € détruit la marge sans qu'on le voie sur la première ligne du devis.",
      },
    ],
  },
  {
    id: "identites-adresses",
    titre: "Une adresse par identité — la règle qui évite de se poser la question à chaque fois",
    pourquoi:
      "La question « quelle adresse ? » revient à chaque formulaire, et y répondre au cas par cas produit exactement ce qu'on veut éviter : une identité qui varie d'un registre à l'autre. Une règle en une phrase la referme pour toutes les démarches à venir.",
    rang: 2,
    valeurs: [
      { label: "Administratif et argent", valeur: "contact@marnwell.com",
        aide: "Banque, IRS, agent enregistré, Payoneer, Shopify Payments, tout contrat signé par la société. On s'y présente comme MARNWELL LLC." },
      { label: "Boutiques et applications", valeur: "contact@marnwellstudio.com",
        aide: "Profil développeur Google Play, politiques de confidentialité des apps, support. On s'y présente comme Marnwell Studio, l'éditeur." },
      { label: "À NE PAS TOUCHER pour l'instant", valeur: "l'e-mail déclaré chez Dun & Bradstreet", alerte: true,
        aide: "D&B porte contact@marnwellstudio.com. Google recoupe la fiche D&B pendant la vérification du compte développeur : la modifier maintenant ferait diverger deux registres au pire moment. Elle se change APRÈS la validation du compte Play, si on le juge utile — ou jamais." },
    ],
    etapes: [
      {
        code: "identites-regle",
        titre: "La règle : l'adresse suit l'identité qu'on présente",
        detail:
          "RÉPONSE À LA QUESTION POSÉE : oui, c'est bien ça — et la formulation exacte compte.\n\n" +
          "Ce n'est pas « administratif contre technique », c'est QUI PARLE :\n" +
          "· On se présente comme MARNWELL LLC, la société → contact@marnwell.com. Banque, fisc, agent enregistré, prestataires de paiement, contrats. Le site donné dans ces formulaires est marnwell.com : même domaine pour le site et l'e-mail, la banque n'a pas deux histoires à recoller.\n" +
          "· On se présente comme Marnwell Studio, l'éditeur d'applications → contact@marnwellstudio.com. Profil Google Play, politiques de confidentialité, support des apps. Le site donné là est marnwellstudio.com.\n\n" +
          "POURQUOI CETTE COUPURE TIENT. Un vérificateur ne compare pas les domaines entre eux : il vérifie que CE qu'on lui montre est cohérent avec CE qu'on lui déclare. Une société qui a un domaine corporate et une marque produit est banale ; ce qui alerte, c'est un dossier où le site parle d'une activité et les flux d'une autre.\n\n" +
          "CE QUE CETTE RÈGLE CORRIGE. Cette fiche a d'abord indiqué contact@marnwellstudio.com pour la banque, alors que le site donné au même formulaire était marnwell.com. Incohérent, et corrigé.",
        qui: "humain",
        attention:
          "AVANT d'écrire contact@marnwell.com dans un formulaire : vérifier que la boîte EXISTE et qu'elle est relevée. Le domaine est chez IONOS et la boîte n'a peut-être jamais été créée. Une adresse administrative qui rebondit, c'est un dossier bancaire refusé sans explication — et un avertissement fiscal qu'on ne voit jamais. S'envoyer un message et vérifier la réception avant tout.",
      },
    ],
  },
  {
    id: "compte-bancaire",
    titre: "Compte bancaire — quelle adresse, et faut-il en ouvrir deux ?",
    pourquoi:
      "Le compte bancaire n'est pas une démarche isolée : c'est un maillon de la CHAÎNE D'ENCAISSEMENT. EIN → compte bancaire → profil de paiement Google → une vente peut être encaissée. Tant qu'un maillon manque, une app publiée ne rapporte rien — et la doctrine dit de ne jamais retarder une vente. L'EIN n'est plus le goulot : reçu le 09/09/2026, il a débloqué l'ouverture, et les comptes sont ouverts. Ce qui reste sur la chaîne est le PROFIL DE PAIEMENT Google.",
    rang: 3,
    valeurs: [
      { label: "Nom du compte (obligatoire, à l'identique)", valeur: "MARNWELL LLC",
        aide: "Le compte s'ouvre au nom LÉGAL, jamais à la marque. « Marnwell Studio » n'est pas déposé en DBA : l'écrire ici ferait échouer la vérification, et aucun versement Google n'arriverait sur un titulaire qui ne correspond pas." },
      { label: "Site web de l'entreprise (champ « website »)", valeur: "https://marnwell.com",
        aide: "PAS marnwellstudio.com. La banque clique ce lien pour comprendre CE QUE L'ENTREPRISE FAIT, et confrontera ensuite les mouvements du compte à ce qu'elle y a lu. Or ce compte recevra des règlements Shopify (Croscel) ET des versements Google Play : un site qui ne parle que d'applications mobiles créerait un écart entre l'activité déclarée et les flux réels — c'est exactement ce qui déclenche un contrôle de conformité, puis un gel." },
      { label: "Industry (menu déroulant)", valeur: "Ecommerce > Shopify",
        aide: "C'est un menu à choix UNIQUE : on y met l'activité PRINCIPALE, pas toutes. Aujourd'hui la boutique Croscel est en ligne et les apps ne sont pas publiées — le e-commerce est donc la première activité, et c'est de lui que viendront les premiers règlements. Choisir « Software » ferait l'inverse du but recherché : des règlements Shopify sur un compte déclaré éditeur de logiciels, c'est précisément l'écart qui déclenche un contrôle." },
      { label: "Company description (champ libre) — texte à coller", valeur: "Marnwell LLC operates direct-to-consumer e-commerce stores and publishes mobile applications. Our store Croscel (croscel.com) sells home and everyday goods; our apps are published as Marnwell Studio. Revenue comes from Shopify Payments settlements and app store payouts.",
        aide: "270 caractères — le formulaire en autorise 299. C'EST ICI que les deux activités se déclarent : le menu Industry n'en accepte qu'une, ce champ les accepte toutes. Il nomme les deux propriétés et surtout les DEUX SOURCES DE RÈGLEMENT (Shopify Payments et les stores) : c'est la partie à ne jamais couper si le texte doit être raccourci, car c'est elle qui évite qu'un versement Google surprenne la banque six mois plus tard." },
      { label: "Major investors", valeur: "LAISSER VIDE", alerte: true,
        aide: "Champ optionnel, destiné aux sociétés financées par des fonds. Société à associé unique autofinancée : le laisser vide est la réponse exacte et attendue. Y écrire quoi que ce soit serait une déclaration inexacte sur un formulaire de vérification." },
      { label: "Adresse e-mail à utiliser", valeur: "contact@marnwell.com",
        aide: "CORRIGÉ le 09/09/2026 : cette fiche disait contact@marnwellstudio.com. C'était incohérent avec le site donné au même formulaire (marnwell.com). Devant la banque on se présente comme L'ENTITÉ : même domaine pour le site et pour l'e-mail. Voir l'étape « une adresse par identité »." },
      { label: "Adresse de l'entité", valeur: "15442 Ventura Blvd, Ste 201-2828, Sherman Oaks, CA 91403, USA",
        aide: "La même que chez D&B et Google. La suite « 201-2828 » fait partie de l'adresse." },
      { label: "État de constitution", valeur: "New Mexico" },
      { label: "Numéro fiscal fédéral (EIN)", valeur: "OBTENU — ne bloque plus l'ouverture (voir la fiche de l'entité)",
        aide: "Il conditionnait l'ouverture (aucune banque d'affaires n'ouvre sans EIN), désormais reçu. Le numéro ne figure dans aucun dépôt : gestionnaire de mots de passe et base du projet e-commerce." },
      { label: "Role — 1er choix si « Other » accepte du texte", valeur: "Managing Member",
        aide: "Le menu Mercury (CEO, COO, CTO, CFO, Founder, President, General Partner, Finance Team, Other) ne propose PAS le terme d'une LLC. Si « Other » ouvre un champ libre, y écrire « Managing Member » : c'est le titre exact de l'Operating Agreement ET celui déclaré à Dun & Bradstreet. Deux registres qui disent la même chose, c'est une question de moins." },
      { label: "Role — sinon", valeur: "CEO",
        aide: "Le seul de la liste qui dise l'AUTORITÉ DE DIRIGER, cohérent avec la question suivante du formulaire (« qui contrôle et dirige la société ? »). Usuel et accepté pour un associé unique qui gère lui-même." },
      { label: "Role — ce qu'il ne faut PAS choisir", valeur: "General Partner, Founder, Finance Team", alerte: true,
        aide: "GENERAL PARTNER décrit une société de personnes, pas une LLC : il contredit le type d'entité déclaré deux champs plus haut. FOUNDER dit qui a créé, jamais qui dirige — il laisse la question du contrôle ouverte. FINANCE TEAM désigne un collaborateur, pas un dirigeant. COO/CTO/CFO sous-entendent que d'autres dirigeants existent : dans une société à associé unique, ils appellent « et qui sont les autres ? »." },
      { label: "Ownership percentage", valeur: "100",
        aide: "Associé unique. Au-delà de 25 %, la réglementation américaine impose de déclarer la personne comme bénéficiaire effectif : à 100 %, c'est automatique et attendu." },
      { label: "Personne qui contrôle et dirige la société", valeur: "Mehdi Faid — soi-même",
        aide: "Question réglementaire (bénéficiaire effectif et personne de contrôle). Dans une LLC à associé unique qui se gère elle-même, la même personne est les deux. La réponse doit correspondre à l'Operating Agreement : y désigner quelqu'un d'autre serait une fausse déclaration." },
      { label: "Nom légal — à recopier du PASSEPORT", valeur: "orthographe exacte du document", alerte: true,
        aide: "Prénom, deuxième prénom et nom doivent correspondre AU CARACTÈRE PRÈS à la pièce d'identité téléversée ensuite. Un deuxième prénom présent sur le passeport et omis du formulaire fait échouer la vérification automatique, et le dossier part en examen manuel de plusieurs jours." },
      { label: "Documents à avoir sous la main", valeur: "Certificate of Organization + Operating Agreement + passeport",
        aide: "Les trois sont demandés à l'ouverture, en plus de l'EIN. Les avoir scannés à l'avance évite une session interrompue au milieu." },
    ],
    etapes: [
      {
        code: "banque-attendre-ein",
        titre: "EIN reçu — l'ouverture était conditionnée, elle est faite",
        detail:
          "Aucune banque d'affaires américaine (ni Mercury, ni Relay, ni Wise Business) n'ouvre un compte au nom d'une LLC sans son numéro fiscal fédéral : c'était une vérification réglementaire, pas une préférence.\n\n" +
          "ÉTAT : EIN reçu le 09/09/2026, compte(s) ouvert(s). Ce qui reste sur la chaîne d'encaissement n'est plus bancaire : c'est le PROFIL DE PAIEMENT Google, qui exige le compte (voir « Les voies d'encaissement »).",
        qui: "attente",
      },
      {
        code: "banque-quelle-adresse",
        titre: "Quelle adresse : marnwellstudio.com, pas marnwell.com",
        detail:
          "RÉPONSE : contact@marnwellstudio.com.\n\n" +
          "CE QUE LA BANQUE VÉRIFIE, ET CE QU'ELLE NE VÉRIFIE PAS. Le contrôle porte sur l'ENTITÉ : dénomination légale (MARNWELL LLC), EIN, statuts, adresse enregistrée, pièce d'identité de l'associé. L'adresse e-mail n'est PAS un élément d'identité — c'est un identifiant de connexion et un canal de contact. Choisir marnwell.com ne rendrait pas le dossier « plus légal », et choisir marnwellstudio.com ne l'affaiblit pas.\n\n" +
          "CE QUI TRANCHE, DONC, C'EST LA COHÉRENCE. Le D-U-N-S, le site, le profil développeur Google et les politiques de confidentialité portent TOUS marnwellstudio.com. Une banque qui vérifie l'existence de l'entité sur le web trouve marnwellstudio.com et retrouve la même histoire partout. Une adresse à marnwell.com, qui n'apparaît nulle part ailleurs, n'apporte rien et ouvre une question — petite, mais gratuite à éviter.\n\n" +
          "LE SEUL ARGUMENT POUR marnwell.com serait qu'il ressemble davantage au nom légal. Il ne tient pas : le compte s'ouvre au nom MARNWELL LLC quel que soit le domaine de l'e-mail. Le domaine ne change pas le titulaire.\n\n" +
          "QUE FAIRE DE marnwell.com ALORS : le GARDER, renouvellement automatique activé. Il est plus court, il porte le nom légal, et c'est un actif réel — il pourra devenir le domaine « corporate » le jour où le portefeuille aura plusieurs marques. Aujourd'hui, l'utiliser créerait une seconde identité à réconcilier partout (D&B, Google, site, politiques) pour zéro bénéfice.",
        qui: "humain",
        attention:
          "Ne PAS ouvrir le compte avec une adresse personnelle (gmail). Même raison que pour le compte Google Play : on possède le domaine, donc on possède l'adresse de récupération. Un e-mail perdu, c'est un accès bancaire perdu.",
      },
      {
        code: "banque-site-entite",
        titre: "L'URL à donner : marnwell.com — et il faut qu'il existe",
        detail:
          "RÉPONSE : https://marnwell.com, avec une vraie page. Pas marnwellstudio.com, pas « je n'ai pas de site ».\n\n" +
          "POURQUOI PAS marnwellstudio.com, alors que c'est lui qu'on donne partout ailleurs. Parce que la question n'est pas la même. Google Play demande le site de l'ÉDITEUR D'APPS : marnwellstudio.com est la bonne réponse, et le restera. La banque, elle, demande ce que fait L'ENTREPRISE — pour confronter ensuite les mouvements du compte à ce qu'elle a lu.\n\n" +
          "OR CE COMPTE VERRA DEUX FLUX : les règlements Shopify de Croscel (boutique publique depuis le 27/08, portée par MARNWELL LLC, déclarée aux États-Unis) et, plus tard, les versements Google Play. Un site qui ne parle que d'applications mobiles pendant que des règlements de commerce en ligne arrivent, c'est un écart entre l'activité déclarée et les flux réels. C'est le motif de contrôle de conformité le plus banal chez une néobanque — et le contrôle finit parfois en gel.\n\n" +
          "CE QUE LA PAGE DOIT CONTENIR, et rien de plus :\n" +
          "· MARNWELL LLC, la dénomination légale exacte ;\n" +
          "· ce que fait l'entreprise, en une phrase qui couvre les DEUX activités ;\n" +
          "· les propriétés, avec leurs liens : Croscel (croscel.com) et Marnwell Studio (marnwellstudio.com) ;\n" +
          "· l'adresse de l'entité et contact@marnwellstudio.com ;\n" +
          "· l'État de constitution.\n\n" +
          "PAS de promesses commerciales, PAS de chiffres inventés, PAS de mentions d'équipe qui n'existe pas. Une page de vérification se juge sur sa cohérence avec les registres, jamais sur son ambition.",
        qui: "humain",
        attention:
          "SITE COMPLET ET EN LIGNE : https://marnwell.com — logo, métadonnées, page Privacy Policy, page Terms of Use, robots.txt et sitemap.xml. Les deux pages légales sont ce qu'un examinateur bancaire clique EN PREMIER sur un site d'entreprise ; leur absence est un motif de rejet à elle seule, indépendamment de tout ce que dit la page principale.\n\n" +
          "Le code vit dans le dépôt de l'usine, dossier `site-entite/`.",
      },
      {
        code: "banque-choisir",
        titre: "Choisir l'établissement — ce qui compte pour une LLC à associé étranger",
        detail:
          "Trois candidats servent régulièrement les LLC détenues par un non-résident. LEURS POLITIQUES CHANGENT SANS PRÉAVIS : vérifier l'éligibilité au moment de l'ouverture, ce texte dit quoi comparer, pas ce qui est vrai aujourd'hui.\n\n" +
          "· MERCURY — le plus courant pour ce profil, ouverture en ligne, sous-comptes inclus, sans frais de tenue.\n" +
          "· RELAY — même principe, connu pour un grand nombre de sous-comptes, utile si l'on veut une enveloppe par app.\n" +
          "· WISE BUSINESS — pas une banque au sens strict mais fournit des coordonnées bancaires américaines ; sa marge de change est affichée séparément et nettement plus basse que celle des acteurs qui l'intègrent au taux.\n· PAYONEER — proposé par l'agence qui a constitué l'entité. Bon en SECOURS, mauvais en principal : voir l'étape dédiée, il ne satisfait pas l'exigence de compte bancaire de Shopify Payments US.\n\n" +
          "LE CRITÈRE QUI COMPTE VRAIMENT ICI : que l'établissement accepte explicitement une LLC détenue à 100 % par un non-résident, et qu'il verse sans friction depuis Google. Le reste (interface, cartes) est secondaire tant qu'il n'y a qu'un flux entrant.",
        qui: "humain",
      },
      {
        code: "banque-payoneer",
        titre: "Payoneer : bon en secours, mauvais en principal — et ce n'est pas neutre",
        detail:
          "CE QUE PAYONEER EST, ET N'EST PAS. Ce n'est PAS un compte bancaire : c'est un prestataire de paiement qui fournit des « comptes de réception » — des coordonnées bancaires virtuelles ouvertes chez ses banques partenaires, au nom de Payoneer avec une référence à vous. La distinction est technique, mais elle décide de tout ce qui suit.\n\n" +
          "POURQUOI ELLE DÉCIDE DE TOUT. Shopify Payments US exige un VRAI compte bancaire d'affaires au nom de l'entité. Des coordonnées de réception y sont couramment refusées. Or Shopify Payments US est précisément la raison d'être de la LLC dans ce projet : il supprime la pénalité de 2 % que le plan Basic applique à toute passerelle tierce (`docs/planning/STRATEGIE.md`). Prendre Payoneer comme compte principal, c'est renoncer à ce pour quoi l'entité a été créée.\n\n" +
          "LE CALCUL QU'IL FAUT POSER, parce qu'il inverse l'intuition :\n" +
          "· Voie Shopify Payments US (compte bancaire réel) : pas de pénalité de 2 %.\n" +
          "· Voie de repli (passerelle tierce + Payoneer) : 2 % de pénalité Basic + de l'ordre de 2 % de marge de change Payoneer sur chaque conversion.\n" +
          "Soit environ QUATRE points de marge d'écart. Sur une boutique, quatre points, c'est souvent toute la marge nette.\n\n" +
          "LÀ OÙ PAYONEER EST RÉELLEMENT BON, et il l'est : encaisser depuis des places de marché et des plateformes, et accepter sans difficulté une entité américaine détenue par un non-résident — c'est son marché. Comme SECOURS si Shopify Payments US bloque sur le SSN du représentant (le scénario déjà identifié dans le projet e-commerce), c'est le bon outil.\n\n" +
          "LE POINT QUI NE SE DIT PAS TOUT SEUL. Payoneer est « partenaire de l'agence qui a créé l'entité ». Les agences qui constituent des LLC pour non-résidents perçoivent très généralement une commission d'apport sur ces inscriptions. Cela ne rend pas l'outil mauvais — mais la recommandation n'est pas neutre, et personne n'a intérêt à mettre en avant la marge de change. La vérifier soi-même n'est pas de la méfiance, c'est de la diligence.",
        qui: "humain",
        attention:
          "AUCUN CHIFFRE DE FRAIS N'EST GARANTI ICI. Les grilles changent, et celle en vigueur au moment de l'inscription est la seule qui compte. Les ordres de grandeur ci-dessus servent à POSER LA QUESTION, pas à décider à sa place : ce qu'il faut lire sur la grille du jour est listé à l'étape suivante.",
      },
      {
        code: "banque-payoneer-frais",
        titre: "Les quatre lignes à lire sur la grille Payoneer — pas les autres",
        detail:
          "Une grille tarifaire est longue et la plupart des lignes ne s'appliquent jamais. Quatre seulement décident du coût réel ici :\n\n" +
          "1. LA MARGE DE CHANGE. C'est de loin la première dépense, et la plus discrète : elle ne s'affiche pas comme un « frais » mais comme un taux légèrement défavorable. La mesure honnête : demander une conversion de 1 000 € et comparer le montant reçu au taux du marché du moment (celui d'un comparateur public). L'écart en pourcentage EST le prix. À comparer avec Wise, qui affiche sa marge séparément et se situe nettement en dessous.\n" +
          "   Ce point pèse particulièrement ici : la boutique Croscel est en EUR sur un compte américain — il y aura conversion sur chaque versement.\n\n" +
          "2. LA RÉCEPTION. Gratuite depuis une place de marché partenaire, facturée en pourcentage depuis un virement bancaire ordinaire. Vérifier dans quelle catégorie tombent un versement Shopify et un versement Google Play : la réponse change le coût du tout au tout.\n\n" +
          "3. LE RETRAIT VERS UN AUTRE COMPTE. Frais fixe si la devise est identique, marge de change sinon (voir point 1). Un retrait mensuel coûte douze fois moins qu'un retrait hebdomadaire à frais fixe.\n\n" +
          "4. LES FRAIS DORMANTS : cotisation annuelle de carte, et surtout frais d'INACTIVITÉ au-delà de plusieurs mois sans mouvement. Un compte de secours ouvert « au cas où » et jamais utilisé se met à coûter tout seul — c'est le piège classique d'un second compte ouvert trop tôt.",
        qui: "humain",
        attention:
          "Demander la grille APPLICABLE À L'ENTITÉ (LLC américaine détenue par un résident des Émirats), pas la grille grand public affichée sur le site. Les conditions diffèrent selon le pays du titulaire, et c'est celle du dossier qui s'appliquera.",
      },
      {
        code: "banque-reserve-impots",
        titre: "La réserve d'impôts : des SOUS-COMPTES, pas un second établissement",
        detail:
          "Le besoin réel derrière « faut-il deux comptes ? » est souvent celui-ci : ne pas dépenser l'argent qui appartient au fisc. Il se règle SANS second établissement.\n\n" +
          "Mercury comme Relay offrent des sous-comptes gratuits à l'intérieur du même compte : un pour l'exploitation, un pour la réserve fiscale, un par app si le portefeuille grandit. C'est un virement interne instantané, pas une seconde relation bancaire à entretenir.\n\n" +
          "Le POURCENTAGE à mettre de côté se fixe avec le comptable qui prépare la déclaration : il dépend du régime de la LLC et de la situation personnelle de l'associé. Ne pas le deviner ici.",
        qui: "humain",
      },
      {
        code: "banque-second-compte",
        titre: "Deux comptes : OUI, mais pas maintenant — et le déclencheur est écrit",
        detail:
          "RÉPONSE COURTE : un seul compte aujourd'hui, un second le jour où de l'argent arrive vraiment.\n\n" +
          "LA BONNE RAISON D'EN AVOIR DEUX, ET ELLE EST SÉRIEUSE : une LLC détenue par un non-résident, chez une néobanque, peut voir son compte gelé ou fermé sur un simple changement de politique interne — sans faute, sans préavis, et les fonds sont immobilisés plusieurs semaines. Si tout le revenu du portefeuille arrive sur un compte unique, l'activité s'arrête ce jour-là.\n\n" +
          "LES MAUVAISES RAISONS : séparer les impôts (les sous-comptes le font, gratuitement) et séparer les apps (les sous-comptes aussi).\n\n" +
          "POURQUOI PAS MAINTENANT : ouvrir un second compte demande une seconde vérification d'identité complète, et protège… zéro euro. Le portefeuille n'a rien encaissé. C'est du travail contre un risque qui n'existe pas encore.\n\n" +
          "LE DÉCLENCHEUR, ÉCRIT POUR NE PAS ÊTRE OUBLIÉ : ouvrir le second compte à la RÉCEPTION DU PREMIER VERSEMENT GOOGLE. C'est un événement observable, il ne demande aucun jugement, et c'est exactement le moment où un gel commencerait à coûter cher.\n\n" +
          "UN DÉTAIL QUI ANNULERAIT LE BÉNÉFICE : deux néobanques peuvent s'appuyer sur la MÊME banque partenaire. Deux comptes derrière un seul établissement réel ne protègent de rien. Vérifier que le second repose sur un partenaire différent — sinon prendre une structure différente (une banque traditionnelle, ou Wise).",
        qui: "humain",
        attention:
          "Ne pas ouvrir deux comptes le même jour « pour être tranquille » : deux dossiers KYC simultanés au nom de la même entité, depuis la même adresse IP, déclenchent des contrôles supplémentaires chez les deux établissements.",
      },
    ],
  },
  {
    id: "voies-encaissement",
    titre: "Les voies d'encaissement — et le SSN, qui décide de laquelle",
    pourquoi:
      "L'EIN est arrivé : le compte bancaire, le profil de paiement Google et Shopify Payments US sont désormais atteignables. Reste UNE question, et elle vaut plusieurs points de marge : le représentant de la société n'a pas de SSN américain. Selon la réponse de Shopify, la boutique encaisse par la voie la moins chère ou par la plus chère — et l'écart, sur une boutique, c'est souvent toute la marge nette.\n\n" +
      "CONFIRMÉ CÔTÉ E-COMMERCE le 09/09/2026, et ça vaut aussi pour les apps : UNE SEULE entité porte les deux activités — même EIN, même compte bancaire, même dossier D-U-N-S. Aucune raison d'ouvrir une seconde LLC pour les applications : ça multiplierait les déclarations fiscales (une Form 5472 par entité) et les agents enregistrés, pour zéro bénéfice. Séparer n'aurait de sens que le jour où l'on revend une des deux activités.",
    rang: 4,
    valeurs: [
      { label: "SSN — ce que c'est", valeur: "Social Security Number",
        aide: "Le numéro d'identité fiscale et sociale d'une PERSONNE aux États-Unis (9 chiffres). Délivré aux citoyens, résidents et travailleurs autorisés. Un non-résident n'en a pas, et n'en obtient pas sans motif de résidence ou de travail." },
      { label: "EIN — à ne pas confondre", valeur: "Employer Identification Number",
        aide: "Le numéro fiscal de la SOCIÉTÉ, celui qui vient d'arriver. EIN ≠ SSN : l'un identifie MARNWELL LLC, l'autre identifierait Mehdi Faid en tant que personne aux États-Unis. Avoir l'EIN ne répond donc PAS à la question du SSN — c'est la confusion la plus coûteuse ici, parce qu'elle fait croire que tout est débloqué." },
      { label: "Adresse du représentant (à ne jamais falsifier)", valeur: "le domicile RÉEL à Dubaï", alerte: true,
        aide: "Jamais l'adresse de l'agent en Californie. C'est l'adresse d'une SOCIÉTÉ, pas d'une personne : l'écrire comme domicile du représentant est une fausse déclaration sur un formulaire de vérification d'identité." },
      { label: "Formulaire fiscal pour Google Play / Apple", valeur: "W-8BEN-E — jamais W-9",
        aide: "TROUVÉ le 09/09/2026 (dossier e-commerce, même contrainte) : le W-9 déclare une US person et demande un SSN — impossible sans SSN. Le W-8BEN-E est celui d'une entité étrangère, au nom de MARNWELL LLC, avec l'EIN comme identifiant. C'est ce que les deux stores demanderont avant le premier versement — le savoir avant d'être devant le formulaire évite une recherche dans l'urgence." },
    ],
    etapes: [
      {
        code: "encaissement-ssn-test",
        titre: "TESTER LA QUESTION DU SSN MAINTENANT — avant de bâtir dessus",
        detail:
          "C'est l'action la plus rentable du moment : elle coûte dix minutes et décide de plusieurs points de marge.\n\n" +
          "Ouvrir le formulaire d'activation de Shopify Payments sur la boutique, aller jusqu'à la section « représentant de l'entreprise », et REGARDER si le champ SSN est exigé — ou si un passeport, un ITIN ou une pièce d'identité étrangère sont acceptés à la place.\n\n" +
          "NE PAS SOUMETTRE le dossier à ce stade : on regarde ce qui est demandé, on note, on ressort. Un dossier soumis puis refusé laisse une trace sur le compte marchand ; un formulaire simplement ouvert n'en laisse aucune.\n\n" +
          "POURQUOI MAINTENANT ET PAS PLUS TARD : toute la stratégie e-commerce repose sur « la LLC rend Shopify Payments US accessible, ce qui supprime la pénalité de 2 % du plan Basic ». Si le SSN bloque, cette prémisse tombe — et il vaut mieux le savoir avant d'avoir ouvert un compte bancaire, configuré un profil de paiement et lancé une seconde boutique sur une hypothèse fausse.",
        qui: "humain",
      },
      {
        code: "encaissement-tableau",
        titre: "Le coût réel de chaque voie — additions faites",
        detail:
          "Les coûts ne se voient qu'ADDITIONNÉS : chaque ligne prise isolément paraît raisonnable, c'est le cumul qui décide.\n\n" +
          "VOIE A — Shopify Payments US (si le SSN ne bloque pas)\n" +
          "· pénalité passerelle tierce du plan Basic : AUCUNE\n" +
          "· commission carte : celle de Shopify Payments\n" +
          "· versement : vers le compte bancaire américain, en USD\n" +
          "· change : seulement si la devise de vente diffère du compte\n" +
          "→ la voie la moins chère, et la seule qui justifie la création de la LLC.\n\n" +
          "VOIE B — passerelle tierce (Stripe, 2Checkout) + compte bancaire\n" +
          "· pénalité passerelle tierce du plan Basic : ~2 % du chiffre d'affaires\n" +
          "· commission carte : celle de la passerelle\n" +
          "→ environ deux points de plus que la voie A, sans autre bénéfice.\n\n" +
          "VOIE C — passerelle tierce + Payoneer\n" +
          "· pénalité passerelle tierce : ~2 %\n" +
          "· marge de change Payoneer : de l'ordre de 2 % à chaque conversion\n" +
          "· frais dormants si le compte reste inactif entre deux versements\n" +
          "→ environ quatre points de plus que la voie A. À réserver au cas où A ET B sont fermées.\n\n" +
          "CE QUE CE TABLEAU N'EST PAS : une grille tarifaire. Les pourcentages de commission carte changent par pays et par plan ; ils se lisent sur les grilles du jour. Ce qui est stable, et ce que ce tableau retient, c'est l'ÉCART ENTRE LES VOIES — c'est lui qui décide.",
        qui: "humain",
        attention:
          "La voie C cumule deux prélèvements qui ne se voient pas au même endroit : la pénalité apparaît sur la facture Shopify, la marge de change n'apparaît nulle part — elle est déjà déduite du montant reçu. C'est précisément pour cela qu'on l'oublie dans les calculs.",
      },
      {
        code: "encaissement-si-bloque",
        titre: "Si le SSN bloque : les issues, dans l'ordre où les essayer",
        detail:
          "1. VÉRIFIER QU'IL S'AGIT BIEN D'UN BLOCAGE. Certains formulaires demandent le SSN mais acceptent un passeport ou un ITIN en alternative, parfois derrière un lien discret « je n'ai pas de SSN ». Chercher cette porte avant de conclure.\n\n" +
          "2. L'ITIN (Individual Taxpayer Identification Number) — l'équivalent du SSN pour qui n'y a pas droit. Il s'obtient auprès de l'IRS, et c'est long. À n'engager que si la voie A en dépend vraiment et que le volume le justifie.\n\n" +
          "3. LA VOIE B (passerelle tierce + compte bancaire réel) : ~2 points, encaissement immédiat, aucune démarche supplémentaire. C'est le repli raisonnable.\n\n" +
          "4. LA VOIE C (Payoneer) en dernier, et seulement si B est fermée aussi.\n\n" +
          "CE QU'IL NE FAUT PAS FAIRE : déclarer un représentant qui aurait un SSN sans en être un réellement, ou donner l'adresse américaine de l'agent comme domicile personnel. Une vérification d'identité qui se révèle fausse ferme le compte marchand ET expose l'entité — pour économiser deux points.",
        qui: "humain",
      },
    ],
  },
  {
    id: "sentry-cockpit",
    titre: "Sentry du cockpit — voir les erreurs au lieu de les subir",
    pourquoi:
      "Les crons ont leur heartbeat et leur alerte de veille ; les PAGES du cockpit n'avaient rien. Une page de pilotage qui plante en production n'était vue que si on tombait dessus — et une décision qui ne se prend pas parce qu'un écran est cassé ne laisse aucune trace. Le code est POSÉ et attend son DSN : tant qu'il est absent, rien ne s'initialise et le cockpit fonctionne exactement comme avant.",
    rang: 6,
    valeurs: [
      { label: "Nom du projet Sentry", valeur: "usine-cockpit",
        aide: "Distinct de celui de l'app. Mélanger les deux flux rendrait la première question devant une erreur — « laquelle des deux ? » — sans réponse." },
      { label: "Plateforme à choisir", valeur: "Next.js" },
      { label: "Variable à poser (serveur)", valeur: "SENTRY_DSN_COCKPIT",
        aide: "Le DSN donné par Sentry après création du projet. À poser dans les variables Vercel du projet `usine-apps-mobile` (Production ET Preview), puis en APPEND dans cockpit/.env pour le local." },
      { label: "Variable à poser (navigateur)", valeur: "NEXT_PUBLIC_SENTRY_DSN_COCKPIT",
        aide: "MÊME valeur que ci-dessus. Le préfixe NEXT_PUBLIC_ la rend visible dans le bundle : c'est normal et sans risque — un DSN autorise à ENVOYER une erreur, jamais à en lire une." },
      { label: "Quota gratuit", valeur: "5 000 erreurs / mois",
        aide: "Largement au-dessus de ce qu'un cockpit à un utilisateur produit. Les traces de performance sont désactivées dans le code (`tracesSampleRate: 0`) : on cherche des erreurs, pas des mesures de vitesse." },
    ],
    etapes: [
      {
        code: "sentry-projet",
        titre: "Créer le projet Sentry",
        detail:
          "sentry.io → Projects → Create Project → plateforme « Next.js » → nom `usine-cockpit`.\n\n" +
          "Le compte Sentry existe déjà (l'app PromptLandia y envoie ses erreurs) : il s'agit d'ajouter un SECOND projet dans la même organisation, pas d'un nouveau compte.",
        qui: "humain",
        attention:
          "Ne PAS réutiliser le DSN de PromptLandia. Les deux produits n'ont ni le même public, ni le même rythme, ni les mêmes erreurs : un flux commun rendrait les deux illisibles.",
      },
      {
        code: "sentry-variables",
        titre: "Poser les deux variables sur Vercel",
        detail:
          "Projet Vercel `usine-apps-mobile` (nom trompeur : c'est bien le cockpit) → Settings → Environment Variables.\n\n" +
          "Poser SENTRY_DSN_COCKPIT et NEXT_PUBLIC_SENTRY_DSN_COCKPIT à la MÊME valeur, sur Production et Preview.\n\n" +
          "Puis en local, en APPEND à la fin de cockpit/.env (la dernière occurrence fait foi).",
        qui: "humain",
        attention:
          "Un redéploiement est nécessaire pour que les variables prennent effet : `./livrer.sh` s'en charge et vérifie les routes derrière.",
      },
      {
        code: "sentry-preuve",
        titre: "Prouver que ça remonte — ne pas croire sur parole",
        detail:
          "Une surveillance qu'on n'a pas vue fonctionner ne surveille rien (c'est la leçon du 19/08/2026 sur les mises à jour : « publier n'est pas livrer »).\n\n" +
          "Ouvrir une page du cockpit avec une adresse volontairement fausse (ex. /viabilite/inexistant), puis vérifier que l'erreur apparaît dans Sentry en moins d'une minute.",
        qui: "humain",
      },
    ],
  },
  {
    id: "apple-developer",
    titre: "Compte Apple Developer — organisation",
    pourquoi:
      "Différé volontairement (décision D2) : Google d'abord, Apple ensuite, pour ne pas payer deux abonnements avant d'avoir vendu quoi que ce soit. À lancer quand la première app est publiée sur Google Play — le châssis est déjà multiplateforme, la sortie iOS sera une build et une fiche, pas un chantier.",
    rang: 3,
    valeurs: [
      { label: "Legal entity name", valeur: "MARNWELL LLC",
        aide: "Identique à Google : Apple recoupe avec Dun & Bradstreet." },
      { label: "D-U-N-S Number", valeur: "à reporter une fois attribué", alerte: true,
        aide: "LE MÊME que celui obtenu pour Google — rien à redemander." },
      { label: "Headquarters address", valeur: "15442 Ventura Blvd, Ste 201-2828, Sherman Oaks, CA 91403, United States" },
      { label: "Website", valeur: "https://marnwellstudio.com",
        aide: "En ligne depuis le 19/08/2026. Le même site que pour Google : un seul site de studio sert les deux plateformes, et l'URL du BFF d'une app ne peut pas en tenir lieu." },
    ],
    etapes: [
      {
        code: "apple-cout",
        titre: "Accepter le coût : 99 $ PAR AN",
        detail:
          "Contrairement à Google (25 $ une fois), Apple facture un abonnement annuel reconductible. C'est un coût fixe de l'usine, à porter dans les coûts avant de s'engager.",
        qui: "humain",
        attention:
          "Ne pas le prendre « pour être prêt ». Tant qu'aucune app n'est en état de sortir sur iOS, l'abonnement court pour rien — et il se reconduit tout seul.",
      },
      {
        code: "apple-duns",
        titre: "Réutiliser le D-U-N-S de Marnwell LLC",
        detail:
          "Apple exige lui aussi un D-U-N-S pour un compte organisation. C'est le MÊME numéro que celui obtenu pour Google : rien à redemander. Voilà pourquoi la démarche Google doit être faite en premier.",
        qui: "humain",
      },
      {
        code: "apple-identifiant",
        titre: "Créer l'identifiant Apple de l'entreprise",
        detail:
          "Un identifiant Apple dédié à Marnwell LLC, avec l'adresse e-mail professionnelle, jamais un compte personnel existant. Authentification à deux facteurs obligatoire.",
        qui: "humain",
        attention:
          "Ce compte détiendra toutes les apps du portfolio sur iOS. Le rattacher à une adresse personnelle, c'est lier le patrimoine de l'usine à une boîte mail privée — et rendre toute cession impossible.",
      },
      {
        code: "apple-inscription",
        titre: "S'inscrire au Apple Developer Program",
        detail:
          "Choisir « Organization ». Apple demande la dénomination légale, le D-U-N-S, l'adresse et un site web de l'entreprise.",
        qui: "humain",
        lien: "https://developer.apple.com/programs/enroll/",
        attention:
          "Apple vérifie souvent par un APPEL TÉLÉPHONIQUE à un numéro qu'il trouve lui-même dans les registres publics, pas celui qu'on déclare. Vérifier que le numéro rattaché à Marnwell LLC chez Dun & Bradstreet est bien joignable, sinon la vérification échoue sans explication.",
      },
      {
        code: "apple-verif",
        titre: "Attendre la vérification d'Apple",
        detail:
          "Compter plusieurs jours, parfois davantage pour une société récente.",
        qui: "attente",
      },
      {
        code: "apple-43",
        titre: "Relire la règle 4.3 avant toute soumission",
        detail:
          "Apple refuse les apps qui se ressemblent trop entre elles, et sanctionne le COMPTE, pas seulement l'app. Une usine qui publie plusieurs apps y est exposée par construction : chaque app doit avoir une raison d'exister distincte, visible dès la fiche.",
        qui: "humain",
        attention:
          "C'est le risque fatal du portfolio (règle 5 du dépôt). Un flot d'apps similaires met le compte entier en danger, et un bannissement Apple est définitif.",
      },
    ],
  },
  {
    id: "mettre-une-app-en-ligne",
    titre: "Mettre une app en ligne — l'adresse et l'APK",
    pourquoi:
      "Une app déployée dont le cockpit ne connaît pas l'adresse est une app qu'on ne peut pas montrer : le jour où quelqu'un demande « c'est où ? », il faut retourner fouiller dans la console de l'hébergeur. Les deux liens qui comptent — l'adresse web qu'on envoie à un ami, l'APK qu'on installe — vivent donc sur la fiche de l'app, à portée de pouce.",
    rang: 7,
    valeurs: [
      { label: "Adresse de la fiche app", valeur: "https://usine-cockpit.vercel.app/apps/<id>",
        aide: "Remplacer <id> par l'identifiant de l'app (ex. `promptlandia`, `pronos-potes`). C'est là que se collent l'adresse publique et que s'affiche le bouton d'installation." },
      { label: "Variable du webhook EAS", valeur: "EAS_WEBHOOK_SECRET",
        aide: "Déjà posée sur Vercel. C'est elle qui signe les appels d'EAS (HMAC-SHA1, en-tête `expo-signature`) : sans elle, le cockpit répond 503 et l'APK n'arrive jamais." },
      { label: "Point d'entrée du webhook", valeur: "https://usine-cockpit.vercel.app/api/eas-webhook",
        aide: "À déclarer une fois par projet EAS : `eas webhook:create --event BUILD --url <cette adresse> --secret <EAS_WEBHOOK_SECRET>`." },
    ],
    etapes: [
      {
        code: "en-ligne-fiche",
        titre: "D'abord : l'app a-t-elle une fiche ?",
        detail:
          "Ouvrir /apps et vérifier que l'app y figure. Sans fiche, ni l'adresse ni l'APK n'ont d'endroit où vivre — et le webhook EAS jette son appel en silence.\n\n" +
          "L'identifiant de la fiche est celui qu'on retrouvera partout ensuite : le choisir court, en minuscules, avec des tirets (ex. `pronos-potes`).",
        qui: "humain",
        attention:
          "L'identifiant de la fiche doit être EXACTEMENT le nom du projet EAS (`projectName` dans app.json). Le webhook retrouve l'app par ce nom : s'ils diffèrent d'un caractère, le build se termine, l'e-mail arrive, et l'APK n'apparaît sur aucune fiche — sans la moindre erreur visible.",
      },
      {
        code: "en-ligne-web",
        titre: "Déployer, puis coller l'adresse dans la fiche",
        detail:
          "Après le déploiement, copier l'adresse de PRODUCTION (pas une adresse de prévisualisation, qui change à chaque build), puis sur /apps/<id> → « Enregistrer l'adresse publique » → coller → Enregistrer.\n\n" +
          "L'adresse s'affiche ensuite avec un bouton « copier » : c'est ce qu'on envoie à un ami pour qu'il essaie l'app.",
        qui: "humain",
        attention:
          "https uniquement : le champ refuse tout le reste, parce que cette valeur finit dans un lien cliquable. Vider le champ retire l'adresse.",
      },
      {
        code: "en-ligne-apk",
        titre: "L'APK Android : rien à coller",
        detail:
          "Il arrive tout seul à la fin d'un build EAS, par le webhook : la fiche affiche alors « Installer l'app (APK Android) », et un e-mail part en même temps.\n\n" +
          "Si le bouton n'apparaît pas après un build réussi, l'ordre de vérification est : le webhook est-il déclaré sur CE projet EAS (`eas webhook:list`) ; le nom du projet est-il identique à l'identifiant de la fiche ; le build est-il bien « finished ».",
        qui: "attente",
      },
      {
        code: "en-ligne-preuve",
        titre: "Ouvrir les deux liens depuis le téléphone",
        detail:
          "Un lien qu'on n'a pas ouvert n'est pas un lien livré. Depuis le téléphone : ouvrir l'adresse publique (l'app doit se charger), puis appuyer sur le bouton d'installation (le téléchargement de l'APK doit démarrer).",
        qui: "humain",
        attention:
          "C'est la même règle que pour tout déploiement du cockpit : un push n'est jamais une mise en ligne, et une URL affichée n'est pas une URL qui répond.",
      },
    ],
  },
  {
    id: "confier-mascotte-illustrateur",
    titre: "Confier la mascotte d'une app à un illustrateur",
    pourquoi:
      "Une identité posée par l'agent est une DIRECTION : un tracé géométrique propre, pas encore une marque. Ce qui rend une app reconnaissable dans un groupe WhatsApp — la chèvre de Mon Petit Prono, le hibou de Duolingo — c'est un trait d'auteur. Première app concernée : pronos-potes, son hibou aux yeux-ballons.",
    rang: 8,
    valeurs: [
      { label: "Brief à joindre (pronos-potes)", valeur: "docs/planning/BRIEF_ILLUSTRATEUR.md",
        aide: "Dans le dépôt usine-apps/pronos-potes. Cinq livrables (hibou, trois humeurs, monogramme 16 px, vignette de verdict, deux scènes vides), couleurs fixées, aucun élément NBA, aucun texte." },
      { label: "Titre de l'annonce", valeur: "Mascotte d'app mobile : un hibou aux yeux-ballons de basket (5 livrables SVG)",
        aide: "À coller tel quel sur Malt ou Fiverr Pro." },
      { label: "Clause de droits", valeur: "Cession exclusive des droits patrimoniaux d'exploitation (reproduction, représentation, adaptation), tous supports, monde entier, durée légale de protection, fichiers sources inclus.",
        aide: "À faire figurer dans le devis ACCEPTÉ, pas seulement dans le message : sans cession écrite, l'illustrateur reste propriétaire de la mascotte." },
    ],
    etapes: [
      {
        code: "mascotte-direction",
        titre: "D'abord : valider la direction de l'app",
        detail:
          "Pour pronos-potes, la décision D18 (« Les oiseaux de nuit ») doit être tranchée sur /decisions. Commander un trait avant d'avoir validé la direction, c'est payer deux fois.",
        qui: "humain",
        attention:
          "Le NOM (D17) peut attendre : le brief interdit tout texte dans le dessin, justement pour que le hibou survive à un changement de nom.",
      },
      {
        code: "mascotte-annonce",
        titre: "Publier l'annonce et retenir trois portfolios",
        detail:
          "Malt (France, facture propre) ou Fiverr Pro. Coller le titre ci-dessus, joindre le brief. Retenir trois profils dont le portfolio montre des MASCOTTES expressives en peu de traits — pas seulement de belles illustrations.\n\n" +
          "Ordre de grandeur constaté sur ces plateformes pour ce périmètre : quelques centaines d'euros. C'est une estimation, pas un devis : demander un prix ferme aux trois.",
        qui: "humain",
        attention:
          "Refuser tout portfolio qui contient des logos NBA ou des maillots d'équipe : c'est le signe qu'il en remettra dans notre hibou, et c'est un risque juridique pour l'app.",
      },
      {
        code: "mascotte-esquisses",
        titre: "Choisir sur esquisses, avec le test à 16 px",
        detail:
          "Demander 2 à 3 pistes en noir et blanc AVANT la couleur. Les regarder réduites à la taille d'un favicon et en miniature WhatsApp : on doit reconnaître un hibou aux yeux-ballons et voir s'il fête ou s'il dort.",
        qui: "attente",
      },
      {
        code: "mascotte-livraison",
        titre: "Recevoir les sources et les confier à l'agent",
        detail:
          "Vérifier la présence des SVG avec les formes nommées (oeil-gauche, aile-droite…) et de la cession de droits signée. Déposer les fichiers dans une session : l'agent remplace le tracé provisoire (components/marque.tsx, monogramme, icônes, vignette) et rejoue les captures.",
        qui: "humain",
        attention:
          "Un PNG seul ne suffit pas : les humeurs s'animent en CSS, il faut le vectoriel avec des formes séparées.",
      },
    ],
  },
];
