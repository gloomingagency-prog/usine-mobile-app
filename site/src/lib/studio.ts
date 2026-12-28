// SOURCE UNIQUE du site public de Marnwell Studio.
//
// Pourquoi ce fichier, et pas un appel au cockpit : ce site est vérifié
// par Google et par Apple. Il doit répondre même si le cockpit est en
// panne, même si la base est éteinte. Il n'a donc AUCUNE dépendance
// interne — pas de base, pas d'authentification, pas d'API.
//
// Ce n'est pas une duplication du cockpit : le cockpit porte la
// viabilité, les coûts, les décisions. Ce fichier ne porte que la FACE
// PUBLIQUE, qui n'existe nulle part ailleurs.
import { EN } from './textes.en';
import { FR } from './textes.fr';
import type { Lang, Textes } from './textes';

/** Le dictionnaire de la langue demandée. */
export const T = (lang: Lang): Textes => (lang === 'fr' ? FR : EN);

/** Une valeur qui existe dans les deux langues. */
export type Bilingue = Record<Lang, string>;

/**
 * L'entité juridique. Elle est écrite ici PARCE QUE c'est elle qu'on
 * vérifie : Google et Apple recoupent ce site avec ce que Dun &
 * Bradstreet leur répond sur Marnwell LLC. Un site signé seulement
 * « Marnwell Studio » ne prouverait rien.
 *
 * Les identifiants d'État y figurent en clair : ils sont publics au
 * registre du Nouveau-Mexique, et les donner épargne une question à
 * l'examen.
 *
 * Le nom de l'associé gérant, LUI, n'y figure PAS — retiré le
 * 19/08/2026. Je l'avais publié en invoquant l'obligation française de
 * nommer un directeur de la publication : elle ne s'applique pas à une
 * société américaine, et surtout ce n'était pas à moi d'exposer une
 * donnée personnelle sans la demander. Ni Google ni Apple ne réclament
 * un nom de personne sur le site : ils vérifient une ENTREPRISE.
 * Règle qui en découle : aucune donnée personnelle ne part sur une
 * surface publique sans que le propriétaire l'ait explicitement voulu.
 */
export const ENTITE = {
  marque: 'Marnwell Studio',
  denomination: 'Marnwell LLC',
  forme: {
    en: 'a limited liability company registered in New Mexico, United States',
    fr: 'société à responsabilité limitée de droit du Nouveau-Mexique, États-Unis',
  } as Bilingue,
  formeDetaillee: {
    en: 'Single-member limited liability company (LLC)',
    fr: 'Société à responsabilité limitée à associé unique (LLC)',
  } as Bilingue,
  etat: {
    en: 'New Mexico, United States',
    fr: 'Nouveau-Mexique, États-Unis',
  } as Bilingue,
  idEtat: '0008118714',
  numeroDepot: '3273477',
  adresse: '15442 Ventura Blvd, Ste 201-2828, Sherman Oaks, CA 91403, United States',
  agentEnregistre: 'Registered Agents Inc — 1209 Mountain Road Pl NE, Ste R, Albuquerque, NM 87110',
} as const;

/**
 * L'adresse de contact PUBLIQUE.
 *
 * Elle doit être IDENTIQUE à celle du profil développeur Google Play :
 * un écart entre les deux est une question d'examen gratuite. Une seule
 * constante, donc, pour toutes les pages.
 *
 * Basculée le 19/08/2026, après vérification que le domaine était
 * enregistré ET que la messagerie répondait (MX ionos.fr et SPF publiés).
 * On ne l'avait pas posée avant : une adresse qui rebondit pendant la
 * vérification coûte plus cher qu'une adresse modeste qui répond.
 */
export const CONTACT = 'contact@marnwellstudio.com';

/**
 * Le téléphone PUBLIC de l'entreprise.
 *
 * Il n'est pas là pour faire sérieux : COPPA l'EXIGE, mot pour mot —
 * 16 CFR 312.4 impose que la notice porte « the name, address,
 * telephone number, and email address » de l'éditeur. Il manquait, et
 * c'est le manquement le plus facile à constater pour un examinateur
 * Apple ou une autorité : il se voit en dix secondes.
 *
 * Format international, parce qu'un parent français qui appelle depuis
 * son téléphone doit pouvoir composer ce qu'il lit.
 */
export const TELEPHONE = '+1 818 721 0412';

/** L'adresse du site, telle qu'elle est déclarée aux deux stores. */
export const SITE = 'https://marnwellstudio.com';

export type App = {
  slug: string;
  nom: string;
  promesse: Bilingue;
  public: Bilingue;
  /** Emoji tenant lieu d'icône : aucun fichier externe à charger. */
  embleme: string;
  /**
   * Couleur dominante de l'app, reprise de son identité au cockpit.
   * Elle teinte sa carte : deux apps ne se ressemblent pas, et aucune
   * couleur n'est écrite en dur dans la feuille de style.
   */
  lueur: string;
  /** Politique de confidentialité PROPRE À L'APP, servie par son BFF. */
  confidentialite: string;
  /** Fiche du store — null tant que l'app n'est pas publiée. */
  store: string | null;
};

/**
 * Le portfolio, tel que le public le voit.
 *
 * Une app n'apparaît ici qu'à partir du moment où elle est réelle :
 * annoncer un catalogue qui n'existe pas est exactement ce qui fait
 * échouer une vérification d'organisation.
 */
export const APPS: App[] = [
  {
    slug: 'promptlandia',
    nom: 'PromptLandia',
    promesse: {
      en: 'Playful lessons that teach children how to ask an AI for what they actually want — and how to doubt the answer it gives back.',
      fr: 'Des leçons ludiques qui apprennent aux enfants à demander à une IA ce qu’ils veulent vraiment — et à douter de ce qu’elle répond.',
    },
    public: {
      en: 'children aged 6 to 12, alongside a parent',
      fr: 'les enfants de 6 à 12 ans, accompagnés d’un parent',
    },
    embleme: '✨',
    // #6366f1 — la primaire consignée dans meta.identite de l'app.
    lueur: '#6366f1',
    // Servie par CE site, dans les deux langues, depuis le 20/08/2026.
    // L'ancienne adresse sur le serveur de l'app redirige ici.
    confidentialite: '/apps/promptlandia/privacy',
    store: 'https://play.google.com/store/apps/details?id=com.marnwellstudio.promptlandia',
  },
];

export type { Lang, Textes };
