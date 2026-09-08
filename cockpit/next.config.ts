import type { NextConfig } from "next";
import path from "node:path";
import { withSentryConfig } from "@sentry/nextjs";

const nextConfig: NextConfig = {
  // La rubrique Docs lit les markdown du repo (../docs) à la requête :
  // les inclure dans le bundle serverless déployé sur Vercel.
  outputFileTracingIncludes: {
    "/docs/[[...slug]]": [path.join(__dirname, "../docs/**/*.md")],
  },
};

// SENTRY ENVELOPPE LA CONFIGURATION, mais ne s'active qu'avec un DSN
// (voir sentry.server.config.ts). L'enveloppe elle-même est sans effet
// visible : elle sert au téléversement des sources, qui n'a lieu que si
// un jeton d'organisation est présent. Sans lui, le build est identique
// à ce qu'il était — on n'a pas ajouté d'étape qui peut échouer.
export default withSentryConfig(nextConfig, {
  silent: true,
  // Ces deux valeurs ne viennent qu'avec le projet Sentry, créé à la main
  // (démarche décrite dans le cockpit). Absentes, le téléversement des
  // sources est simplement sauté.
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT_COCKPIT,
  // Les cartes de sources ne partent QUE si un jeton existe : sans cela,
  // chaque build tenterait un envoi, échouerait, et on prendrait
  // l'habitude d'ignorer un avertissement de build.
  authToken: process.env.SENTRY_AUTH_TOKEN,
  disableLogger: true,
});
