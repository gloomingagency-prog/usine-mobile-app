// Sentry côté navigateur — même règle : inerte sans DSN.
//
// Le DSN client doit être PUBLIC (il part dans le bundle), d'où le
// préfixe `NEXT_PUBLIC_`. Ce n'est pas un secret : un DSN autorise à
// ENVOYER des erreurs, jamais à en lire.
import * as Sentry from "@sentry/nextjs";

const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN_COCKPIT;

if (dsn) {
  Sentry.init({
    dsn,
    tracesSampleRate: 0,
    sendDefaultPii: false,
    environment: process.env.NEXT_PUBLIC_VERCEL_ENV ?? "development",
  });
}

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
