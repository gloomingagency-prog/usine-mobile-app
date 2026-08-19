import type { Metadata } from 'next';
import { SITE, ENTITE } from './studio';
import { racine, type Lang } from './textes';

// FABRIQUE DE MÉTADONNÉES.
//
// Écrites à la main page par page, elles finissent toujours par
// diverger : une canonique oubliée ici, un `hreflang` qui pointe vers
// une page qui n'existe pas là. Une seule fonction les construit donc,
// à partir du chemin NEUTRE (celui sans préfixe de langue).
//
// `hreflang` compte vraiment ici : sans lui, Google traite les deux
// versions comme du contenu dupliqué et n'en indexe qu'une — celle qu'il
// choisit, pas celle qu'on voudrait servir à un parent francophone.

export function meta({
  lang,
  chemin,
  titre,
  description,
}: {
  lang: Lang;
  /** Chemin sans préfixe de langue : '/', '/support', '/legal/terms'. */
  chemin: string;
  titre: string;
  description: string;
}): Metadata {
  const url = `${SITE}${racine(lang)}${chemin === '/' ? '' : chemin}` || SITE;

  return {
    title: titre,
    description,
    alternates: {
      canonical: url,
      languages: {
        // `x-default` désigne la version servie à qui n'a pas de
        // préférence : l'anglais, langue du marché principal.
        'x-default': `${SITE}${chemin === '/' ? '' : chemin}`,
        en: `${SITE}${chemin === '/' ? '' : chemin}`,
        fr: `${SITE}/fr${chemin === '/' ? '' : chemin}`,
      },
    },
    openGraph: {
      // L'image est déclarée EXPLICITEMENT. La convention de fichier
      // `opengraph-image.tsx` ne remonte pas jusqu'ici : les pages
      // vivent dans des groupes de routes, et le fichier est au-dessus
      // d'eux. Vérifié en production — sans cette ligne, aucune balise
      // og:image n'était émise et un lien partagé restait nu.
      images: [{ url: `${SITE}/opengraph-image`, width: 1200, height: 630, alt: ENTITE.marque }],
      type: 'website',
      siteName: ENTITE.marque,
      locale: lang === 'fr' ? 'fr_FR' : 'en_US',
      alternateLocale: lang === 'fr' ? 'en_US' : 'fr_FR',
      url,
      title: titre,
      description,
    },
    twitter: {
      card: 'summary_large_image',
      title: titre,
      description,
      images: [`${SITE}/opengraph-image`],
    },
  };
}
