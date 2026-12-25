import type { NextConfig } from 'next';

// Site PUBLIC du studio : aucune base, aucune authentification, aucune
// dépendance au cockpit. Il doit répondre pendant une vérification
// Google même si tout le reste de l'usine est éteint.
const nextConfig: NextConfig = {
  // UNE SEULE ADRESSE PAR PAGE — ajouté le 23/09/2026.
  // `www.marnwellstudio.com` servait les mêmes pages en 200, avec une
  // canonique vers l'adresse sans www : Google les rangeait en « Autre page
  // avec balise canonique correcte » et l'annonçait par e-mail comme un
  // motif de non-indexation. Une redirection permanente dit la même chose
  // sans ambiguïté, et Google cesse d'explorer les doublons.
  async redirects() {
    return [
      {
        source: '/:chemin*',
        has: [{ type: 'host', value: 'www.marnwellstudio.com' }],
        destination: 'https://marnwellstudio.com/:chemin*',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
