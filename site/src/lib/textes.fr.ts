import type { Textes } from './textes';

// Le français n'est pas une traduction mot à mot de l'anglais : c'est le
// même propos, écrit dans la langue. Les tournures qui sonnent traduites
// (« Nous construisons des applications d'apprentissage ») sont
// exactement ce qu'un parent francophone repère en trois secondes.
export const FR: Textes = {
  nav: {
    support: 'Aide',
    suppression: 'Supprimer mon compte',
    legal: 'Mentions légales',
    changerLangue: 'English',
  },
  pied: {
    editeur: (marque, denom, forme) => `${marque} est le nom commercial de ${denom}, ${forme}.`,
  },

  accueil: {
    metaTitre: 'Marnwell Studio — des apps qui apprennent à réfléchir',
    metaDescription:
      'Marnwell Studio conçoit de petites applications d’apprentissage pour les enfants de 6 à 12 ans. Sans publicité, sans pistage, sans pièges à attention.',
    sourcil: 'Studio indépendant · Depuis 2026',
    titreDebut: 'Les enfants parlent déjà aux machines.',
    titreMilieu: 'On leur apprend à ',
    titreEclat: 'réfléchir en même temps',
    chapeau: (marque) =>
      `${marque} conçoit de petites applications d’apprentissage pour les 6-12 ans. Celles qu’on donnerait à nos propres enfants — et celles qu’un parent peut accorder sans avoir à lire les petites lignes.`,
    ctaPortfolio: 'Voir ce qu’on fabrique',
    ctaContact: 'Nous écrire',
    atelierTitre: 'Une envie floue devient une demande claire',
    morceaux: ['Dessine un renard', 'avec une écharpe rouge', 'à l’aquarelle', 'au lever du jour'],
    atelierCitation: 'dessine un truc cool',
    atelierNote:
      'à une demande qu’une machine peut vraiment suivre — c’est une compétence de raisonnement. C’est celle autour de laquelle notre première app est construite.',
    vitrineTitre: 'Ce qu’on fabrique',
    vitrineIntro:
      'Une app à la fois, terminée pour de bon. Nous préférons un petit catalogue dont nous sommes fiers à un grand catalogue qu’il faudrait défendre.',
    pour: 'Pour',
    enChantier: 'En atelier',
    surStore: 'Google Play',
    lienConfidentialite: 'Confidentialité',
    lienSupport: 'Aide',
    defiFamille: {
      titre: 'Trois réflexes pour comprendre l’IA en famille, dès 6 ans',
      intro: 'Lisez ces trois questions ensemble. Laissez votre enfant expliquer son choix, puis ouvrez la réponse. Aucune IA, aucun compte ni information à saisir.',
      etapes: [
        {
          titre: '1. Quelle demande est la plus claire : « Donne-moi une idée » ou « Propose trois jeux sans écran, à faire à deux à la maison en dix minutes » ?',
          corps: 'La deuxième. Elle précise le but, le nombre de personnes, le lieu et le temps disponible. Ces détails aident une machine à donner une réponse plus utile.',
        },
        {
          titre: '2. Une machine affirme : « Le Soleil tourne autour de la Terre en 24 heures. » Faut-il la croire ou vérifier ?',
          corps: 'Vérifier ! La Terre tourne sur elle-même, ce qui donne l’impression que le Soleil se déplace dans le ciel. Une machine peut se tromper, même quand elle paraît sûre. Cherchez dans un livre de sciences fiable ou demandez à un adulte de confiance.',
        },
        {
          titre: '3. Pour demander une idée de dessin, faut-il donner son nom complet et le nom de son école à une machine ?',
          corps: 'Non. Décrivez le dessin, pas votre identité. Vous pourriez demander une image d’un renard roux dans la neige sans partager d’informations personnelles.',
        },
      ],
      note: 'Pour les adultes : reprenez ces questions une semaine plus tard. Demandez à votre enfant pourquoi il choisit chaque réponse, et pas seulement s’il s’en souvient.',
      cta: 'Voir PromptLandia sur Google Play',
    },
    refusTitre: 'Ce que nous refusons',
    refusIntro:
      'Une app pour enfants gagne l’essentiel de son argent avec ce que nous refusons de faire. C’est tout le propos : autant l’écrire ici plutôt que de l’enterrer dans une politique.',
    refus: [
      {
        titre: 'Aucune publicité',
        corps:
          'Aucune. Ni bannière, ni vidéo récompensée, ni « offre partenaire ». Rien, dans nos apps, ne cherche à vendre quoi que ce soit à votre enfant.',
      },
      {
        titre: 'Aucun pistage',
        corps:
          'Pas d’identifiant publicitaire, pas de profilage, pas d’outil de mesure tiers. Nous ne vendons ni ne partageons aucune donnée personnelle — et aucun modèle économique ici ne nous pousserait à le faire.',
      },
      {
        titre: 'Aucun piège à attention',
        corps:
          'Une limite quotidienne que le parent fixe, et que nous faisons respecter sur nos propres serveurs. Quand le temps est écoulé, l’app le dit et s’arrête. Elle ne réclame jamais une minute de plus.',
      },
      {
        titre: 'Presque rien sur votre enfant',
        corps:
          'Un prénom et un avatar. Pas de date de naissance, pas d’adresse, pas de photo, pas de numéro. L’enfant n’a pas de compte : son profil vit sous celui d’un parent.',
      },
      {
        titre: 'Aucune IA qui répond à votre enfant',
        corps:
          'Les leçons sont écrites et relues par des humains avant d’être publiées. Aucun modèle n’improvise devant un enfant de six ans.',
      },
      {
        titre: 'Partir tient en un geste',
        corps:
          'Effacez le compte, tous les profils et tout ce qui a été écrit, depuis l’app ou depuis ce site. Immédiatement, sans copie conservée.',
      },
    ],
    refusSuppressionLien: 'depuis ce site',
    contactTitre: 'Parler à quelqu’un',
    contactIntro:
      'Chaque message est lu et répondu par une personne qui a travaillé sur l’app. Pas de numéro de ticket, pas de robot, pas de file d’attente.',
  },

  support: {
    metaTitre: 'Aide',
    metaDescription:
      'Obtenir de l’aide sur une application Marnwell Studio, ou poser une question sur vos données.',
    titre: 'Aide',
    chapeau:
      'Une personne lit chaque message et y répond. Pas de numéro de ticket, pas de robot.',
    ecrireTitre: 'Nous écrire',
    ecrireNote:
      'Préciser quelle app vous utilisez, et ce qui s’est passé juste avant le problème, évite un aller-retour.',
    questionsTitre: 'Questions fréquentes',
    questions: [
      {
        titre: 'La progression de mon enfant a disparu',
        corps:
          'La progression est enregistrée sur nos serveurs et rattachée au compte parent. Il suffit de se reconnecter, sur n’importe quel appareil, pour la retrouver. Si elle manque toujours, écrivez-nous AVANT de créer un nouveau profil : en créer un ne ramène pas l’ancien.',
      },
      {
        titre: 'Comment changer la durée quotidienne ?',
        corps:
          'Le parent la fixe à la création du profil enfant, et peut la modifier à tout moment dans les réglages du compte. La formule gratuite est une vraie durée quotidienne, pas un essai.',
      },
      {
        titre: 'Comment résilier un abonnement ?',
        corps:
          'Les abonnements sont facturés par Google Play ou l’App Store, jamais par nous — nous ne voyons aucune coordonnée bancaire. La résiliation se fait depuis votre compte de la boutique ; l’accès continue jusqu’à la fin de la période déjà payée.',
      },
      {
        titre: 'Comment supprimer mon compte et nos données ?',
        corps: 'Depuis l’application, ou par e-mail.',
      },
    ],
    suppressionLien: 'La marche à suivre complète',
    confidentialiteTitre: 'Confidentialité',
  },

  suppression: {
    metaTitre: 'Supprimer mon compte',
    metaDescription:
      'Comment supprimer votre compte Marnwell Studio et toutes les données associées, depuis l’application ou par e-mail.',
    titre: 'Supprimer votre compte',
    chapeau:
      'Vous pouvez effacer votre compte et tout ce qui s’y rattache, sans demander l’autorisation à personne.',
    dansAppTitre: 'Depuis l’application — immédiat',
    dansAppCorps: 'Ouvrez Profil → Réglages du compte → Supprimer mon compte, puis confirmez.',
    dansAppNote:
      'La suppression est immédiate. Cette partie de l’app est protégée par une vérification parentale : un enfant ne peut pas la déclencher par accident.',
    parMailTitre: 'Par e-mail — si vous n’avez plus l’application',
    parMailCorps: 'depuis l’adresse e-mail du compte, avec pour objet',
    parMailObjet: 'Supprimer mon compte',
    effaceTitre: 'Ce qui est effacé',
    efface: [
      'Le compte parent et ses identifiants de connexion.',
      'Chaque profil enfant : prénom, avatar, et toute la progression.',
      'Les leçons terminées, les points d’expérience, les séries, les badges et les récompenses.',
      'Tout ce que votre enfant a écrit dans l’application.',
      'Les relevés de temps d’apprentissage quotidien.',
    ],
    effaceNote: 'Rien n’est conservé en copie, et rien ne peut être restauré ensuite.',
    conserveTitre: 'Ce qui n’est pas effacé',
    conserve: [
      'Les rapports de plantage anonymes, qui ne portent aucun identifiant de compte ni de profil et sont conservés 90 jours au maximum.',
      'Les enregistrements d’achat détenus par Google Play ou l’App Store. Ils appartiennent à la boutique, pas à nous : supprimer le compte ne résilie pas un abonnement. La résiliation se fait depuis la boutique.',
    ],
    appsTitre: 'Applications concernées',
    voirPolitique: 'politique de confidentialité',
    publiePar: (denom) => `Éditée par ${denom}.`,
  },

  suppressionDonnees: {
    metaTitre: 'Supprimer une partie de mes données',
    metaDescription:
      'Comment supprimer un profil enfant ou une partie de vos données PromptLandia, sans supprimer votre compte Marnwell Studio.',
    titre: 'Supprimer une partie de vos données',
    chapeau:
      'PromptLandia, de Marnwell Studio : vous pouvez effacer une partie de vos données et garder votre compte.',
    enfantTitre: 'Supprimer un profil enfant — depuis l’application, immédiat',
    enfantCorps: 'Ouvrez Profil → Réglages du compte → touchez le profil de l’enfant → Supprimer ce profil, puis confirmez.',
    enfantNote:
      'Protégé par une vérification parentale : un enfant ne peut pas le déclencher. Le compte parent et les autres profils restent intacts.',
    enfantEfface: [
      'Le prénom et l’avatar de l’enfant.',
      'Sa progression : leçons terminées, points d’expérience, séries, badges et récompenses.',
      'Tout ce qu’il a écrit dans l’Atelier.',
      'Ses relevés de temps d’apprentissage quotidien et le rapport parent qui s’y rapporte.',
    ],
    parMailTitre: 'Toute autre donnée — par e-mail',
    parMailCorps: 'depuis l’adresse e-mail du compte, avec pour objet',
    parMailObjet: 'Supprimer une partie de mes données',
    parMailExemples: [
      'Précisez ce que vous voulez effacer, par exemple : les textes écrits dans l’Atelier, ou l’historique du temps d’apprentissage.',
      'Nous confirmons par retour d’e-mail une fois l’effacement fait.',
    ],
    parMailDelai: 'Délai : en général sous deux jours ouvrés, et au plus tard sous un mois.',
    conserveTitre: 'Ce qui n’est pas effacé',
    conserve: [
      'Le compte parent (adresse e-mail et identifiants) : pour l’effacer, il faut supprimer le compte.',
      'Les rapports de plantage anonymes, sans identifiant de compte ni de profil, conservés 90 jours au maximum.',
      'Les enregistrements d’achat détenus par Google Play ou l’App Store, qui appartiennent à la boutique.',
    ],
    compteEntier: 'Pour tout effacer, compte compris :',
    compteEntierLien: 'supprimer votre compte',
  },

  legal: {
    metaTitre: 'Mentions légales',
    metaDescription:
      'Mentions légales, confidentialité du site et conditions d’utilisation de Marnwell Studio.',
    titre: 'Informations légales',
    chapeau:
      'Qui édite ce site, ce qu’il collecte, et les conditions qui s’appliquent. Écrit pour être lu.',
    index: [
      {
        href: '/legal/notice',
        titre: 'Mentions légales',
        resume:
          'La société derrière les applications, ses identifiants d’immatriculation, et l’hébergeur de ce site.',
      },
      {
        href: '/legal/privacy',
        titre: 'Confidentialité du site',
        resume: 'Ce que ce site collecte — et pourquoi la réponse est : presque rien.',
      },
      {
        href: '/legal/terms',
        titre: 'Conditions d’utilisation',
        resume: 'Les conditions qui s’appliquent à ce site et aux applications que nous publions.',
      },
    ],

    mentions: {
      metaTitre: 'Mentions légales',
      titre: 'Mentions légales',
      chapeau: 'Tout ce qui figure sur cette page est vérifiable dans un registre public.',
      editeurTitre: 'Éditeur',
      formeLabel: 'Forme juridique',
      etatLabel: 'État d’immatriculation',
      idLabel: 'Identifiant d’État',
      depotLabel: 'Numéro de dépôt',
      siegeLabel: 'Adresse du siège',
      agentLabel: 'Agent enregistré',
      contactLabel: 'Contact',
      publicationTitre: 'Directeur de la publication',
      publicationCorps:
        'Ce site est édité par la société ci-dessus, qui édite également chacune des applications qui y figurent, et qui est responsable de son contenu.',
      hebergeurTitre: 'Hébergement',
      hebergeurCorps:
        'Ce site est hébergé par Vercel Inc., San Francisco, Californie, États-Unis (vercel.com). Les données des applications sont stockées à Francfort, en Allemagne.',
      proprieteTitre: 'Propriété intellectuelle',
      proprieteCorps:
        'Le nom Marnwell Studio, les noms des applications, leurs contenus, illustrations et code sont la propriété de l’éditeur. Toute reproduction requiert une autorisation écrite — sauf pour la presse, qui peut librement citer nos noms et décrire nos applications.',
    },

    confidentialite: {
      metaTitre: 'Confidentialité du site',
      titre: 'Confidentialité du site',
      chapeau:
        'Cette page concerne le site que vous êtes en train de lire. Chaque application a sa propre politique, en lien plus bas.',
      siteTitre: 'Ce que ce site collecte',
      siteCorps: [
        'Aucun cookie. Ce site n’en dépose aucun — ni de mesure, ni de préférence, ni de publicité. Il n’y a pas de bandeau à faire disparaître parce qu’il n’y a rien à consentir.',
        'Aucune mesure d’audience. Nous n’utilisons ni Google Analytics ni équivalent. Nous ignorons combien vous êtes à lire ceci, et nous nous en accommodons.',
        'Aucun compte, aucun formulaire. Il n’y a rien à créer ici, et aucun champ à remplir. Nous écrire passe par votre propre logiciel de messagerie, et nous ne détenons alors que le message que vous avez choisi d’envoyer.',
        'Journaux techniques. Notre hébergeur enregistre des données de connexion (adresse IP, date, page demandée) pendant une courte durée, pour la sécurité et le bon fonctionnement du service. Elles ne servent à construire aucun profil.',
      ],
      appsTitre: 'Les applications',
      appsCorps:
        'Les applications collectent davantage que ce site — il le faut, pour enregistrer la progression de votre enfant. Chacune publie sa propre politique, et chacune dit exactement ce qu’elle collecte et ce qu’elle refuse :',
      droitsTitre: 'Vos droits',
      droitsCorps:
        'Vous pouvez nous demander ce que nous détenons à votre sujet, en demander la rectification ou l’effacement. Écrivez à l’adresse ci-dessus : une personne vous répond. Vous pouvez aussi tout effacer vous-même, sans rien demander, depuis la page de suppression de compte.',
    },

    conditions: {
      metaTitre: 'Conditions d’utilisation',
      titre: 'Conditions d’utilisation',
      chapeau:
        'Des conditions simples, pour ce site et pour nos applications. Si l’une d’elles vous paraît injuste, dites-le nous : nous préférons la changer que la défendre.',
      sections: [
        {
          titre: 'Qui nous sommes',
          corps:
            'Ce site et les applications qui y figurent sont édités par la société désignée dans nos mentions légales. Les utiliser vaut acceptation des présentes conditions.',
        },
        {
          titre: 'Utiliser nos applications',
          corps:
            'Nos applications sont conçues pour des enfants de 6 à 12 ans, utilisées sous la responsabilité d’un parent ou d’un tuteur. Un adulte ouvre le compte et en garde le contrôle. Toute personne qui ouvre un compte confirme être majeure et être le parent ou le tuteur de l’enfant.',
        },
        {
          titre: 'Ce que vous pouvez faire',
          corps:
            'Vous disposez d’une licence personnelle et non exclusive d’utilisation de nos applications sur les appareils de votre famille, aussi longtemps que vous le souhaitez. Vous ne pouvez pas les revendre, copier leurs contenus, ni les décomposer pour les reconstruire ailleurs.',
        },
        {
          titre: 'Gratuit et payant',
          corps:
            'Une formule gratuite réelle et permanente existe : ce n’est pas un essai. Les abonnements sont facultatifs et facturés par Google Play ou l’App Store selon leurs propres conditions. Nous ne voyons ni ne conservons aucune coordonnée bancaire, et nous ne pouvons ni résilier ni rembourser un abonnement à votre place : cela se fait depuis votre compte de la boutique.',
        },
        {
          titre: 'Ce que votre enfant écrit',
          corps:
            'Ce que votre enfant écrit dans nos applications vous appartient. Nous le conservons pour que l’app puisse le lui montrer, et nous l’effaçons quand vous supprimez le compte. Nous ne le publions pas, ne le vendons pas, et ne l’utilisons pour entraîner quoi que ce soit.',
        },
        {
          titre: 'Ce que nous promettons, et ce que nous ne pouvons pas',
          corps:
            'Nous construisons avec soin et nous testons avant de publier. Nous ne pouvons pas promettre que le service ne sera jamais interrompu, et nous ne répondons pas des dommages indirects. Rien ici ne retire les droits que la loi vous accorde en tant que consommateur : en cas de désaccord entre les deux, c’est la loi qui l’emporte.',
        },
        {
          titre: 'Y mettre fin',
          corps:
            'Vous pouvez arrêter à tout instant en supprimant votre compte, ce qui efface tout. Nous pouvons fermer un compte utilisé pour nuire à autrui, et nous en donnerons la raison.',
        },
        {
          titre: 'Modifications et droit applicable',
          corps:
            'Si ces conditions changent, la date ci-dessous change avec elles, et toute modification réduisant vos droits est annoncée dans l’application avant d’entrer en vigueur. Ces conditions sont régies par le droit de l’État du Nouveau-Mexique, États-Unis, sans préjudice des protections impératives du droit de la consommation de votre pays de résidence.',
        },
      ],
      maj: 'Dernière mise à jour : 19 août 2026',
    },
  },
};
