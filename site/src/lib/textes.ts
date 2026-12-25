// TOUS LES TEXTES DU SITE, dans les deux langues.
//
// Pourquoi un dictionnaire plutôt que deux arborescences de pages : les
// vues sont ÉCRITES UNE FOIS et rendues pour chaque langue. Une section
// ajoutée en anglais et oubliée en français devient impossible — le
// type `Textes` fait échouer la compilation tant que la traduction
// manque, exactement comme le dictionnaire de l'app mobile.
//
// L'anglais fait référence : c'est la langue des examinateurs de store
// et du marché principal. Le français existe parce que les leçons
// existent en français, et qu'un parent francophone qui cherche
// l'éditeur d'une app française ne devrait pas tomber sur de l'anglais.

export type Lang = 'en' | 'fr';

export const LANGUES: { code: Lang; libelle: string; racine: string }[] = [
  { code: 'en', libelle: 'English', racine: '' },
  { code: 'fr', libelle: 'Français', racine: '/fr' },
];

/** Préfixe des routes d'une langue. L'anglais vit à la racine. */
export const racine = (lang: Lang) => (lang === 'fr' ? '/fr' : '');

/** Construit un chemin dans la bonne langue : lien('fr', '/support'). */
export const lien = (lang: Lang, chemin: string) => `${racine(lang)}${chemin}` || '/';

type Carte = { titre: string; corps: string };

export type Textes = {
  nav: { support: string; suppression: string; legal: string; changerLangue: string };
  pied: { editeur: (marque: string, denom: string, forme: string) => string };

  accueil: {
    metaTitre: string;
    metaDescription: string;
    sourcil: string;
    titreDebut: string;
    /**
     * Le segment CENTRAL du titre — celui qui relie le constat à la
     * promesse. Il avait disparu au passage en dictionnaire, et la
     * ligne la plus visible du site se lisait « Les enfants parlent
     * déjà aux machines. / réfléchir en même temps ».
     */
    titreMilieu: string;
    titreEclat: string;
    chapeau: (marque: string) => string;
    ctaPortfolio: string;
    ctaContact: string;
    atelierTitre: string;
    morceaux: [string, string, string, string];
    atelierNote: string;
    atelierCitation: string;
    vitrineTitre: string;
    vitrineIntro: string;
    pour: string;
    enChantier: string;
    surStore: string;
    lienConfidentialite: string;
    lienSupport: string;
    defiFamille: {
      titre: string;
      intro: string;
      etapes: [Carte, Carte, Carte];
      note: string;
      cta: string;
    };
    refusTitre: string;
    refusIntro: string;
    refus: Carte[];
    refusSuppressionLien: string;
    contactTitre: string;
    contactIntro: string;
  };

  support: {
    metaTitre: string;
    metaDescription: string;
    titre: string;
    chapeau: string;
    ecrireTitre: string;
    ecrireNote: string;
    questionsTitre: string;
    questions: Carte[];
    suppressionLien: string;
    confidentialiteTitre: string;
  };

  suppression: {
    metaTitre: string;
    metaDescription: string;
    titre: string;
    chapeau: string;
    dansAppTitre: string;
    dansAppCorps: string;
    dansAppNote: string;
    parMailTitre: string;
    parMailCorps: string;
    parMailObjet: string;
    effaceTitre: string;
    efface: string[];
    effaceNote: string;
    conserveTitre: string;
    conserve: string[];
    appsTitre: string;
    voirPolitique: string;
    publiePar: (denom: string) => string;
  };

  /** Supprimer UNE PARTIE de ses données sans supprimer le compte —
   *  l'URL facultative de la section « Sécurité des données » de Google Play. */
  suppressionDonnees: {
    metaTitre: string;
    metaDescription: string;
    titre: string;
    chapeau: string;
    enfantTitre: string;
    enfantCorps: string;
    enfantNote: string;
    enfantEfface: string[];
    parMailTitre: string;
    parMailCorps: string;
    parMailObjet: string;
    parMailExemples: string[];
    parMailDelai: string;
    conserveTitre: string;
    conserve: string[];
    compteEntier: string;
    compteEntierLien: string;
  };

  legal: {
    metaTitre: string;
    metaDescription: string;
    titre: string;
    chapeau: string;
    index: { href: string; titre: string; resume: string }[];
    mentions: {
      metaTitre: string;
      titre: string;
      chapeau: string;
      editeurTitre: string;
      formeLabel: string;
      etatLabel: string;
      idLabel: string;
      depotLabel: string;
      siegeLabel: string;
      agentLabel: string;
      contactLabel: string;
      publicationTitre: string;
      publicationCorps: string;
      hebergeurTitre: string;
      hebergeurCorps: string;
      proprieteTitre: string;
      proprieteCorps: string;
    };
    confidentialite: {
      metaTitre: string;
      titre: string;
      chapeau: string;
      siteTitre: string;
      siteCorps: string[];
      appsTitre: string;
      appsCorps: string;
      droitsTitre: string;
      droitsCorps: string;
    };
    conditions: {
      metaTitre: string;
      titre: string;
      chapeau: string;
      sections: Carte[];
      maj: string;
    };
  };
};
