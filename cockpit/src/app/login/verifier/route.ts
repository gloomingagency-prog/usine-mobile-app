import { NextResponse, type NextRequest } from "next/server";
import { createSessionToken, SESSION_COOKIE } from "@/lib/session";
import { verifierJeton } from "@/lib/lien-magique";

// L'ARRIVÉE DU LIEN — un ROUTE HANDLER, pas une page.
//
// C'était une page, et ça plantait en production : Next 15 interdit de
// poser un cookie depuis un composant serveur de page. Seules une Server
// Action et un Route Handler peuvent écrire dans l'en-tête de réponse.
// L'erreur ne se voit ni au build ni en développement sur cette
// route — uniquement à l'exécution, sous la forme d'une « server-side
// exception » opaque. D'où ce commentaire : la contrainte n'est pas
// devinable en relisant le code.
export async function GET(req: NextRequest) {
  const base = req.nextUrl.origin;
  const secret = process.env.AUTH_SECRET || process.env.CRON_SECRET;
  if (!secret) return NextResponse.redirect(`${base}/login?erreur=config`);

  const jeton = req.nextUrl.searchParams.get("jeton") ?? undefined;
  const email = await verifierJeton(secret, jeton);

  // Un lien expiré, modifié, ou émis pour quelqu'un qui n'est plus
  // administrateur : MÊME message, aucune précision. Dire « expiré »
  // plutôt qu'« invalide » renseignerait sur ce qui a échoué.
  if (!email) return NextResponse.redirect(`${base}/login?erreur=lien`);

  const { token, exp } = await createSessionToken(secret);
  // On atterrit sur une page de confirmation plutôt que sur l'accueil :
  // le lien s'ouvre depuis une messagerie, donc souvent dans un
  // navigateur intégré. Y afficher tout le cockpit serait inutilisable ;
  // mieux vaut dire que c'est fait et inviter à revenir dans l'app.
  const res = NextResponse.redirect(`${base}/login?connecte=1`);
  res.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    expires: new Date(exp),
    path: "/",
  });
  return res;
}
