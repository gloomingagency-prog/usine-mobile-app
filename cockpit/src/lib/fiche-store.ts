// LA FICHE GOOGLE PLAY, DÉDUITE DE L'IDENTITÉ DE L'APP.
//
// Même principe que le prompt de bannière, et pour la même raison : ce
// qui est PROPRE À UNE APP se déduit de sa fiche cockpit, jamais recopié
// à la main d'une app à l'autre. Une fiche store rédigée une fois dans un
// document serait fausse à la deuxième app du portfolio.
//
// Rien n'est stocké : tout est recalculé à l'affichage. Changer la
// promesse d'une app change sa fiche store, sans rien à resynchroniser.
//
// Les contraintes de Google sont DURES et vérifiées à la soumission :
// 30 caractères pour le titre, 80 pour la description courte, 4000 pour
// la complète. Les dépasser fait rejeter le formulaire. Les longueurs
// sont donc calculées et affichées à côté de chaque champ, pour qu'on
// voie le problème avant la console, pas pendant.
import type { IdentiteApp } from "./prompt-banniere";

export const LIMITES = { titre: 30, courte: 80, complete: 4000 } as const;

export type ChampFiche = {
  label: string;
  /** Ce que Google appelle ce champ, pour le retrouver dans la console. */
  ou: string;
  valeur: string;
  limite?: number;
  aide?: string;
};

/** Une fiche complète, dans une langue. */
export type FicheStore = {
  langue: "fr-FR" | "en-US";
  champs: ChampFiche[];
};

/**
 * La description complète.
 *
 * Écrite pour un PARENT qui hésite, pas pour un algorithme : ce qu'on
 * refuse de faire est mis en avant, parce que c'est là-dessus que se
 * décide l'installation d'une app pour enfants. La promesse et le public
 * viennent de l'identité ; le reste est le socle commun à toutes les
 * apps du portfolio, et il est VRAI pour chacune (c'est la règle 1 :
 * catégorie Enfants par conception).
 */
function descriptionFr(nom: string, id: IdentiteApp): string {
  return [
    `${nom} apprend aux enfants à parler aux machines — et à ne pas les croire sur parole.`,
    "",
    id.promesse
      ? `Ce que votre enfant y apprend : ${id.promesse}.`
      : "Ce que votre enfant y apprend : à formuler une demande claire, et à vérifier ce qu'on lui répond.",
    "",
    "COMMENT ÇA MARCHE",
    "Des leçons courtes et illustrées, écrites et relues par des humains. Votre enfant y transforme une envie floue en demande précise, puis s'entraîne dans l'Atelier sur des missions qui changent à chaque fois.",
    "",
    "CE QUE NOUS REFUSONS DE FAIRE",
    "• Aucune publicité. Ni bannière, ni vidéo récompensée, ni offre partenaire.",
    "• Aucun pistage. Pas d'identifiant publicitaire, pas de profilage, pas d'outil de mesure tiers.",
    "• Aucune IA ne parle à votre enfant. Les leçons sont écrites à l'avance ; aucun modèle n'improvise devant lui.",
    "• Presque rien sur votre enfant : un prénom et un avatar. Pas de date de naissance, pas d'adresse, pas de photo, pas de numéro.",
    "",
    "VOUS GARDEZ LA MAIN",
    "Vous fixez la durée quotidienne dès la création du profil, et vous la changez quand vous voulez. Quand le temps est écoulé, l'app le dit et s'arrête — elle ne réclame jamais une minute de plus. Un rapport hebdomadaire vous montre ce qui a vraiment été appris.",
    "",
    "GRATUIT, VRAIMENT",
    "Une formule gratuite permanente, pas un essai. L'abonnement famille est facultatif.",
    "",
    "L'enfant n'a pas de compte : son profil vit sous le vôtre, et tout s'efface en un geste.",
  ].join("\n");
}

function descriptionEn(nom: string, id: IdentiteApp): string {
  return [
    `${nom} teaches children to talk to machines — and not to take their word for it.`,
    "",
    "WHAT YOUR CHILD LEARNS",
    "To turn a vague wish into a clear request, and to check the answer that comes back. That small shift is a thinking skill, and it is the one this app is built around.",
    "",
    "HOW IT WORKS",
    "Short, illustrated lessons, written and reviewed by people. Then the Workshop, where your child practises on missions that change every time.",
    "",
    "WHAT WE REFUSE TO DO",
    "• No advertising. Not a banner, not a rewarded video, not a partner offer.",
    "• No tracking. No advertising identifiers, no profiling, no third-party analytics.",
    "• No AI talks to your child. Lessons are written in advance; no model improvises in front of them.",
    "• Almost nothing about your child: a first name and an avatar. No birth date, no address, no photo, no phone number.",
    "",
    "YOU STAY IN CONTROL",
    "You set the daily time limit when the profile is created, and change it whenever you like. When the time is up, the app says so and stops — it never begs for one more minute. A weekly report shows you what was actually learned.",
    "",
    "FREE, REALLY",
    "A permanent free tier, not a trial. The family subscription is optional.",
    "",
    "A child has no account of their own: the profile lives under yours, and everything can be erased in one tap.",
  ].join("\n");
}

/**
 * Construit les deux fiches. `nom` vient de la fiche app ; le reste de
 * `identite`. Les champs absents sont OMIS plutôt que remplacés par une
 * valeur inventée — une fiche incomplète se corrige, une fiche qui ment
 * fait rejeter l'app.
 */
export function fichesStore(nom: string, identite: IdentiteApp = {}): FicheStore[] {
  return [
    {
      langue: "fr-FR",
      champs: [
        {
          label: "Nom de l'application",
          ou: "Fiche Play Store → Nom de l'application",
          valeur: nom,
          limite: LIMITES.titre,
          aide: "Le nom SEUL, sans slogan : Google rejette les titres promotionnels, et la Search Console pénalise les mots-clés empilés.",
        },
        {
          label: "Description courte",
          ou: "Fiche Play Store → Description courte",
          valeur: "Apprendre à parler aux IA, et à vérifier ce qu'elles répondent. Dès 6 ans.",
          limite: LIMITES.courte,
          aide: "C'est la seule ligne visible sans dérouler. Elle doit dire le bénéfice et l'âge.",
        },
        {
          label: "Description complète",
          ou: "Fiche Play Store → Description complète",
          valeur: descriptionFr(nom, identite),
          limite: LIMITES.complete,
        },
      ],
    },
    {
      langue: "en-US",
      champs: [
        {
          label: "App name",
          ou: "Store listing → App name",
          valeur: nom,
          limite: LIMITES.titre,
        },
        {
          label: "Short description",
          ou: "Store listing → Short description",
          valeur: "Learn to ask an AI clearly — and to check what it answers. Ages 6+.",
          limite: LIMITES.courte,
        },
        {
          label: "Full description",
          ou: "Store listing → Full description",
          valeur: descriptionEn(nom, identite),
          limite: LIMITES.complete,
        },
      ],
    },
  ];
}

/**
 * Les réponses au formulaire « Sécurité des données ».
 *
 * Elles ne sont pas un avis : chacune doit correspondre à ce que la
 * politique de confidentialité de l'app affirme, et à ce que le code
 * fait. Une case cochée sans contrepartie écrite est un motif de rejet
 * autonome — c'est le reproche le plus fréquent à la soumission.
 */
export const SECURITE_DONNEES: { question: string; reponse: string; pourquoi: string }[] = [
  {
    question: "Collectez-vous des données utilisateur ?",
    reponse: "Oui",
    pourquoi: "E-mail du parent, prénom et avatar de l'enfant, progression, minutes d'apprentissage, textes écrits dans l'Atelier.",
  },
  {
    question: "Les données sont-elles chiffrées en transit ?",
    reponse: "Oui",
    pourquoi: "HTTPS de bout en bout entre l'app et le serveur.",
  },
  {
    question: "L'utilisateur peut-il demander la suppression de ses données ?",
    reponse: "Oui — https://marnwellstudio.com/delete-account",
    pourquoi: "Suppression intégrée à l'app ET page web publique atteignable sans connexion, comme Google l'exige pour toute app à comptes.",
  },
  {
    question: "Partagez-vous des données avec des tiers ?",
    reponse: "Non",
    pourquoi: "Aucune vente, aucun partage. Les sous-traitants techniques (hébergement, diagnostic de plantage) ne sont pas des « tiers » au sens du formulaire, mais ils sont listés dans la politique.",
  },
  {
    question: "Collectez-vous un identifiant publicitaire ?",
    reponse: "Non",
    pourquoi: "Aucune publicité, aucun profilage, aucun outil de mesure tiers dans l'app.",
  },
  {
    question: "Public cible (Target age)",
    reponse: "Cocher DEUX tranches : « Ages 6-8 » ET « Ages 9-12 »",
    pourquoi:
      "Google autorise le choix multiple — « You can make multiple selections if appropriate » (vérifié le 20/08/2026) — et 6-8 + 9-12 couvre exactement les 6-12 annoncés partout ailleurs. Leur réserve : ne cocher plusieurs tranches que si l'app est réellement conçue et appropriée pour chacune, ce qui est le cas. Ce choix déclenche le programme Familles et ses contrôles ; le déclarer autrement pour éviter l'examen est le meilleur moyen de perdre le compte. À NOTER : Apple, lui, n'accepte qu'UNE tranche (5 et moins / 6-8 / 9-11) — la question ne se posera qu'au moment d'Apple, qui est différé.",
  },
];


/**
 * LA NOTE DE REVUE APPLE — à coller dans « App Review Information ».
 *
 * Pourquoi elle existe. La guideline 1.3 exige qu'une app de la Kids
 * Category n'envoie à AUCUN tiers d'information identifiable ni
 * d'information d'appareil. Or nous envoyons à Sentry le modèle
 * d'appareil et la version de l'app. C'est une ZONE GRISE, arbitrée par
 * l'examinateur — pas une conformité acquise.
 *
 * Ce qui fait basculer un examen dans ces cas-là, ce n'est pas d'avoir
 * raison, c'est que l'examinateur n'ait pas à enquêter. Dix lignes qui
 * citent le fichier et listent ce qui est bridé lui donnent de quoi
 * décider en trente secondes. Sans elles, il applique la règle au pied
 * de la lettre — et il a raison de le faire.
 *
 * Écrite en ANGLAIS : c'est la langue de l'examen.
 */
export const NOTE_REVUE_APPLE = `Kids Category — third-party SDK disclosure

The only third-party SDK embedded in this app is Sentry, used solely for
crash diagnostics. We are disclosing it proactively because guideline 1.3
restricts sending device information to third parties.

What we deliberately strip, in code (apps/expo/app/_layout.tsx):
- the installation ID (sendDefaultPii disabled) — no identifier can follow
  a device over time, so a crash report cannot be tied back to a child;
- the detailed device fingerprint;
- network request URLs;
- breadcrumbs and technical logs;
- session tracking (autoSessionTracking disabled) — the SDK would
  otherwise phone home on every launch, even with no crash.

What remains in a report: the error, its location in our code, the app
version and the device model. Nothing is sent while the app runs normally.

No advertising SDK, no analytics SDK, no attribution SDK is present.
There is no in-app browser and no user-generated content shared between
users. Children provide only a first name and an emoji avatar; the
account belongs to the parent.

Account deletion is available in the app (Profile > Account settings)
and from a public web page that requires no sign-in:
https://marnwellstudio.com/delete-account

Privacy policy: https://marnwellstudio.com/apps/promptlandia/privacy

If Sentry is not acceptable under 1.3 for this category, tell us and we
will remove it from the iOS build rather than argue the point.`;
