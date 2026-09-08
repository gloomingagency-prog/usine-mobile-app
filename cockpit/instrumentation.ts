// Point d'entrée d'instrumentation de Next.js — appelé une fois au
// démarrage de chaque environnement d'exécution.
import * as Sentry from "@sentry/nextjs";

export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    await import("./sentry.server.config");
  }
  if (process.env.NEXT_RUNTIME === "edge") {
    await import("./sentry.edge.config");
  }
}

// Les erreurs levées PENDANT le rendu d'une page serveur ne remontent pas
// d'elles-mêmes : sans ce branchement, une page qui plante affiche son
// écran d'erreur et Sentry ne voit rien. C'est justement le cas qu'on
// cherche à couvrir.
export const onRequestError = Sentry.captureRequestError;
