import type { NextConfig } from 'next';

// Site PUBLIC du studio : aucune base, aucune authentification, aucune
// dépendance au cockpit. Il doit répondre pendant une vérification
// Google même si tout le reste de l'usine est éteint.
const nextConfig: NextConfig = {};

export default nextConfig;
