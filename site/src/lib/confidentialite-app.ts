import type { Lang } from './textes';

// LA POLITIQUE DE CONFIDENTIALITÉ DE PROMPTLANDIA — les deux langues.
//
// Pourquoi elle DÉMÉNAGE ici. Elle vivait sur le serveur de l'app
// (promptlandia-bff.vercel.app/privacy) et n'existait qu'en FRANÇAIS,
// alors que le marché déclaré est américain. Trois conséquences, toutes
// bloquantes :
//   - Google Play Families : l'URL déclarée doit être compréhensible
//     par l'audience visée ; une politique en français pour un public
//     américain est un motif de rejet ;
//   - COPPA §312.4(a) : la notice doit être « clearly and
//     understandably written » — donc dans la langue du parent ;
//   - un site marnwellstudio.com qui renvoie la politique de son
//     produit vers un domaine *.vercel.app casse la chaîne de
//     concordance qu'on soigne partout ailleurs.
//
// Elle est ici, PAS dupliquée : l'ancienne adresse redirige.
//
// Règle de rédaction, inchangée depuis la première version : chaque
// phrase doit être vérifiable dans le code. Ce qui a été ajouté par
// rapport à elle vient de l'audit du 2026-08-19 — bases légales, durées
// chiffrées, transferts hors UE, droit de réclamation, sécurité.

export const MAJ: Record<Lang, string> = {
  fr: '20 août 2026',
  en: '20 August 2026',
};

export type Section = { ancre: string; titre: string; blocs: string[] };

const FR: Section[] = [
  {
    ancre: 'collecte',
    titre: 'Ce que nous collectons',
    blocs: [
      "Du parent : une adresse e-mail et un mot de passe, qui servent uniquement à ouvrir le compte et à s'y reconnecter.",
      "De l'enfant : un prénom (ou un surnom) et un avatar choisi parmi une liste d'emojis. Rien d'autre. Pas de date de naissance, pas d'adresse, pas de photo, pas de numéro de téléphone, pas d'e-mail. L'enfant n'a pas de compte : son profil vit sous celui de son parent.",
      "De l'usage : les leçons terminées, les points d'expérience, la série de jours consécutifs et le nombre de minutes d'apprentissage par jour. Ces informations existent pour que l'enfant reprenne où il s'est arrêté, pour que la limite quotidienne fonctionne, et pour que le parent voie ce qui a été appris.",
      "Ce que l'enfant écrit dans l'Atelier. Ces textes lui sont montrés à lui et à son parent, et à personne d'autre. Les zones de texte servent à formuler une demande, pas à se présenter : rappelez à votre enfant de ne pas y écrire son nom de famille, son adresse ou son école. Si cela arrive, écrivez-nous et nous effaçons le passage.",
    ],
  },
  {
    ancre: 'jamais',
    titre: 'Ce que nous ne faisons pas',
    blocs: [
      "Aucune publicité, d'aucune sorte.",
      "Aucun identifiant publicitaire, aucun profilage, aucun outil de mesure d'audience. Le seul composant tiers embarqué dans l'application est l'outil de diagnostic de plantage décrit plus bas.",
      "Aucune vente ni partage de données à des tiers.",
      "Aucune conversation en direct avec une intelligence artificielle : les leçons sont écrites et relues avant publication, et l'espace où une IA répondrait est désactivé côté serveur. Le jour où nous l'ouvrirons, ce sera annoncé dans l'application avant, pas après.",
      "Aucune demande d'information personnelle adressée à l'enfant.",
    ],
  },
  {
    ancre: 'bases',
    titre: 'Sur quoi nous nous appuyons',
    blocs: [
      "Le compte, les profils et la progression sont traités pour exécuter le service que vous nous demandez — le contrat conclu avec vous, parent (article 6.1.b du RGPD). C'est vous qui ouvrez le compte, et vous qui autorisez le traitement des données de votre enfant.",
      "Les rapports de plantage reposent sur notre intérêt légitime à corriger ce qui casse (article 6.1.f).",
      "Nous ne demandons pas de consentement publicitaire, parce qu'il n'y a pas de publicité.",
    ],
  },
  {
    ancre: 'plantages',
    titre: 'Les rapports de plantage',
    blocs: [
      "Quand l'application rencontre une erreur, un rapport technique automatique est envoyé à Sentry (Functional Software, Inc.), sur des serveurs situés en Allemagne. Il contient l'erreur, l'endroit du code où elle survient, la version de l'application et le modèle d'appareil.",
      "Cet outil, laissé à ses réglages d'usine, en enverrait bien davantage. Nous le bridons donc dans le code : nous retirons de chaque rapport l'identifiant d'installation (un numéro qui suivrait l'appareil dans le temps), l'empreinte détaillée de l'appareil, les adresses des requêtes réseau et les journaux techniques. Nous avons aussi désactivé les statistiques de stabilité, qui auraient communiqué à chaque ouverture. Résultat : rien ne part tant que l'application fonctionne, et un rapport de plantage ne peut pas être rattaché à votre enfant.",
      "Nous écrivons ceci parce que c'est vérifiable, pas parce que c'est flatteur : un identifiant, même sans nom, reste une donnée personnelle au sens du RGPD — c'est justement pour cela que nous l'enlevons.",
    ],
  },
  {
    ancre: 'prestataires',
    titre: 'Les prestataires',
    blocs: [
      "Quatre entreprises interviennent techniquement, et aucune ne reçoit de données à des fins publicitaires :",
      "Neon (Francfort, Allemagne) héberge la base de données : le compte parent, les profils enfants et la progression.",
      "Vercel opère les serveurs qui répondent à l'application.",
      "Expo distribue les mises à jour de l'application. Elle interroge ses serveurs à chaque démarrage pour savoir s'il en existe une nouvelle ; cette requête ne transporte ni compte, ni profil, ni progression.",
      "RevenueCat traite l'état de l'abonnement familial. Il sait qu'un compte est abonné ou non ; il ne reçoit ni prénom d'enfant, ni progression, ni texte écrit dans l'application.",
    ],
  },
  {
    ancre: 'ou',
    titre: 'Où vivent les données',
    blocs: [
      "Les données de votre famille sont stockées en Europe, à Francfort. Les rapports de plantage partent eux aussi vers la région européenne de Sentry.",
      "Nos prestataires et nous-mêmes sommes établis aux États-Unis. Quand un accès depuis les États-Unis est techniquement nécessaire, il est encadré par les clauses contractuelles types adoptées par la Commission européenne. Le RGPD s'applique à l'ensemble.",
    ],
  },
  {
    ancre: 'securite',
    titre: 'Comment c’est protégé',
    blocs: [
      "Tout ce qui circule entre l'appareil et nos serveurs est chiffré (HTTPS). Les mots de passe ne sont jamais stockés en clair. L'accès à la base est limité aux serveurs de l'application, par des identifiants qui ne quittent pas nos machines.",
      "Nous n'écrivons pas ici que rien ne peut arriver — nous écrivons ce que nous faisons pour que ce soit peu probable.",
    ],
  },
  {
    ancre: 'durees',
    titre: 'Combien de temps',
    blocs: [
      "Le compte, les profils et la progression : tant que le compte existe. À sa suppression, tout est effacé.",
      "Les rapports de plantage, dont nous retirons tout identifiant avant l'envoi : 90 jours au maximum.",
      "Un e-mail que vous nous écrivez : le temps de traiter votre demande, puis 12 mois au maximum, afin de garder trace de ce que nous vous avons répondu.",
      "Rien n'est conservé « au cas où ».",
    ],
  },
  {
    ancre: 'droits',
    titre: 'Vos droits',
    blocs: [
      "Vous pouvez nous demander ce que nous détenons, en obtenir une copie, la faire rectifier ou effacer, en limiter le traitement, ou vous opposer à un traitement fondé sur notre intérêt légitime.",
      "Vous pouvez aussi tout effacer vous-même, sans rien demander : depuis Profil → Réglages du compte → Supprimer mon compte dans l'application, ou depuis notre page de suppression de compte si vous l'avez désinstallée. L'effacement de nos bases actives est immédiat.",
      "Une personne lit chaque message et y répond, en général sous deux jours ouvrés, et au plus tard sous un mois pour une demande portant sur vos données.",
    ],
  },
  {
    ancre: 'reclamation',
    titre: 'Si notre réponse ne vous convient pas',
    blocs: [
      "Vous pouvez déposer une réclamation auprès de l'autorité de protection des données de votre pays. En France, c'est la CNIL (cnil.fr). Vous n'avez pas à nous en demander l'autorisation, ni même à nous prévenir — mais si vous nous prévenez, nous essaierons d'abord de régler la chose nous-mêmes.",
    ],
  },
  {
    ancre: 'achats',
    titre: 'Achats',
    blocs: [
      "L'application propose un abonnement famille facultatif. Les paiements sont traités par la boutique d'applications (Google Play ou App Store) : nous ne recevons ni ne stockons aucune coordonnée bancaire. La partie gratuite reste utilisable sans limite de durée.",
    ],
  },
  {
    ancre: 'modifications',
    titre: 'Modifications',
    blocs: [
      "Si cette politique change, la date en haut de page change avec elle. Un changement qui élargirait la collecte de données serait annoncé dans l'application avant d'entrer en vigueur.",
    ],
  },
];

const EN: Section[] = [
  {
    ancre: 'collecte',
    titre: 'What we collect',
    blocs: [
      'From the parent: an email address and a password, used only to open the account and sign back into it.',
      'From the child: a first name (or a nickname) and an avatar chosen from a list of emoji. Nothing else. No date of birth, no address, no photo, no phone number, no email. The child has no account: their profile lives under their parent’s.',
      'From usage: finished lessons, experience points, the streak of consecutive days, and the number of learning minutes per day. This exists so the child can pick up where they left off, so the daily limit works, and so the parent can see what was learned.',
      'What the child writes in the Workshop. Those texts are shown to them and to their parent, and to nobody else. The text boxes are for phrasing a request, not for introducing yourself: remind your child not to type their surname, address or school there. If it happens, write to us and we will erase the passage.',
    ],
  },
  {
    ancre: 'jamais',
    titre: 'What we do not do',
    blocs: [
      'No advertising, of any kind.',
      'No advertising identifiers, no profiling, no analytics. The only third-party component embedded in the app is the crash diagnostic tool described below.',
      'We never sell or share data with third parties.',
      'No live conversation with an artificial intelligence: lessons are written and reviewed before release, and the space where an AI would answer is disabled on our servers. If we ever open it, we will say so in the app beforehand, not afterwards.',
      'We never ask a child for personal information.',
    ],
  },
  {
    ancre: 'bases',
    titre: 'What we rely on',
    blocs: [
      'The account, profiles and progress are processed to deliver the service you asked for — the contract with you, the parent (Article 6(1)(b) GDPR). You open the account, and you authorise the processing of your child’s data.',
      'Crash reports rest on our legitimate interest in fixing what breaks (Article 6(1)(f)).',
      'We ask for no advertising consent, because there is no advertising.',
    ],
  },
  {
    ancre: 'plantages',
    titre: 'Crash reports',
    blocs: [
      'When the app hits an error, an automatic technical report is sent to Sentry (Functional Software, Inc.), on servers located in Germany. It contains the error, where in the code it happened, the app version and the device model.',
      'Left at its factory settings, that tool would send far more. So we restrain it in code: we strip the installation identifier (a number that would follow the device over time), the detailed device fingerprint, network request URLs and technical logs from every report. We also turned off stability statistics, which would have phoned home on every launch. The result: nothing leaves while the app is working, and a crash report cannot be tied back to your child.',
      'We write this because it is verifiable, not because it is flattering: an identifier, even without a name, is still personal data under the GDPR — which is precisely why we remove it.',
    ],
  },
  {
    ancre: 'prestataires',
    titre: 'Our providers',
    blocs: [
      'Four companies are involved technically, and none of them receives data for advertising purposes:',
      'Neon (Frankfurt, Germany) hosts the database: the parent account, child profiles and progress.',
      'Vercel runs the servers that answer the app.',
      'Expo distributes app updates. The app asks its servers on each launch whether a new one exists; that request carries no account, no profile and no progress.',
      'RevenueCat handles the family subscription status. It knows whether an account is subscribed; it receives no child’s first name, no progress, and nothing written in the app.',
    ],
  },
  {
    ancre: 'ou',
    titre: 'Where the data lives',
    blocs: [
      'Your family’s data is stored in Europe, in Frankfurt. Crash reports also go to Sentry’s European region.',
      'Our providers and we are based in the United States. Where access from the United States is technically necessary, it is covered by the standard contractual clauses adopted by the European Commission. The GDPR applies throughout.',
    ],
  },
  {
    ancre: 'securite',
    titre: 'How it is protected',
    blocs: [
      'Everything travelling between the device and our servers is encrypted (HTTPS). Passwords are never stored in readable form. Access to the database is limited to the application servers, through credentials that never leave our machines.',
      'We are not writing here that nothing can go wrong — we are writing what we do to make it unlikely.',
    ],
  },
  {
    ancre: 'durees',
    titre: 'For how long',
    blocs: [
      'The account, profiles and progress: for as long as the account exists. When it is deleted, all of it is erased.',
      'Crash reports, from which we strip every identifier before sending: 90 days at most.',
      'An email you write to us: for as long as it takes to handle your request, then 12 months at most, so we keep a record of what we told you.',
      'Nothing is kept “just in case”.',
    ],
  },
  {
    ancre: 'droits',
    titre: 'Your rights',
    blocs: [
      'You can ask what we hold, obtain a copy, have it corrected or erased, restrict its processing, or object to processing based on our legitimate interest.',
      'You can also erase everything yourself, without asking: from Profile → Account settings → Delete my account in the app, or from our account deletion page if you have uninstalled it. Deletion from our live databases is immediate.',
      'A person reads every message and answers — usually within two working days, and within one month at the latest for a request about your data.',
    ],
  },
  {
    ancre: 'reclamation',
    titre: 'If our answer does not satisfy you',
    blocs: [
      'You can lodge a complaint with the data protection authority of your country. In France, that is the CNIL (cnil.fr). You do not need our permission, or even to tell us — but if you do tell us, we will try to put it right ourselves first.',
    ],
  },
  {
    ancre: 'achats',
    titre: 'Purchases',
    blocs: [
      'The app offers an optional family subscription. Payments are handled by the app store (Google Play or the App Store): we never receive or store any payment details. The free tier remains usable with no time limit.',
    ],
  },
  {
    ancre: 'modifications',
    titre: 'Changes',
    blocs: [
      'If this policy changes, the date at the top of the page changes with it. A change that widened data collection would be announced in the app before taking effect.',
    ],
  },
];

export const SECTIONS: Record<Lang, Section[]> = { fr: FR, en: EN };

export const TITRES: Record<Lang, { titre: string; chapeau: string; maj: string }> = {
  fr: {
    titre: 'Confidentialité — PromptLandia',
    chapeau:
      "PromptLandia est une application d'apprentissage destinée aux enfants de 6 à 12 ans, utilisée sous la responsabilité d'un parent. Cette page décrit exactement ce qu'elle collecte et ce qu'elle ne collecte pas. Elle est écrite pour être lue, pas pour se protéger.",
    maj: 'Dernière mise à jour',
  },
  en: {
    titre: 'Privacy — PromptLandia',
    chapeau:
      'PromptLandia is a learning app for children aged 6 to 12, used under a parent’s responsibility. This page describes exactly what it collects and what it does not. It is written to be read, not to protect us.',
    maj: 'Last updated',
  },
};
