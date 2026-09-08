// SENTRY — CÔTÉ « EDGE » DU COCKPIT (middleware).
//
// POURQUOI. Une erreur de production sur le cockpit n'était vue que si le
// propriétaire tombait dessus. Les crons, eux, ont leur heartbeat et leur
// alerte de veille ; les PAGES n'avaient rien. Un audit qui plante en
// silence, c'est une décision qui ne se prend pas — et personne ne sait
// pourquoi.
//
// INERTE SANS DSN, ET C'EST VOULU. Tant que le projet Sentry du cockpit
// n'existe pas (geste humain, décrit dans les démarches du cockpit),
// `SENTRY_DSN_COCKPIT` est absent et rien ne s'initialise. Le cockpit
// fonctionne exactement comme avant : on n'ajoute pas une panne possible
// en installant un outil de surveillance.
//
// DSN PROPRE AU COCKPIT, jamais celui de l'app. `SENTRY_DSN_PROMPTLANDIA`
// existe déjà dans le même fichier d'environnement : le réutiliser
// mélangerait les erreurs de deux produits dans un seul flux, et la
// première question posée devant une erreur — « laquelle des deux ? » —
// n'aurait plus de réponse.
import * as Sentry from "@sentry/nextjs";

const dsn = process.env.SENTRY_DSN_COCKPIT;

if (dsn) {
  Sentry.init({
    dsn,
    // Traces désactivées : on cherche des ERREURS, pas de la performance.
    // Une trace sur dix sur un cockpit à un utilisateur ne dirait rien et
    // consommerait le quota gratuit.
    tracesSampleRate: 0,
    // Le cockpit affiche des données de pilotage : rien de ce qui est
    // envoyé ne doit contenir de corps de requête ni d'en-tête.
    sendDefaultPii: false,
    environment: process.env.VERCEL_ENV ?? "development",
  });
}
