import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/session";

// Le cockpit prend des décisions : jamais exposé sans authentification.
// Auth par COOKIE de session signé (les Server Actions passent par
// fetch(), qui ne rattache pas Basic Auth selon les navigateurs —
// incident « les boutons ne font rien », 2026-08-11). Basic Auth reste
// accepté en ALTERNATIVE pour les scripts/curl.
export async function middleware(req: NextRequest) {
  const user = process.env.ADMIN_USER;
  const password = process.env.ADMIN_PASSWORD;
  const secret = process.env.AUTH_SECRET || process.env.CRON_SECRET || "";
  // Fail-closed sur ce qui est VRAIMENT nécessaire depuis le passage au
  // lien magique : le secret qui signe sessions et jetons. Exiger encore
  // ADMIN_USER/ADMIN_PASSWORD ferait tomber tout le cockpit en 503 le
  // jour où on les retire — alors qu'ils ne servent plus qu'aux scripts.
  if (!secret) {
    return new NextResponse("Cockpit non configuré (AUTH_SECRET manquant).", {
      status: 503,
    });
  }

  // 1 · Cookie de session valide ?
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  if (await verifySessionToken(secret, token)) return NextResponse.next();

  // 2 · Basic Auth valide (scripts, curl) ?
  // Accepté pour les scripts, jamais annoncé aux humains — et seulement
  // si le couple est effectivement configuré.
  const header = req.headers.get("authorization") ?? "";
  if (user && password && header.startsWith("Basic ")) {
    const decoded = atob(header.slice(6));
    const idx = decoded.indexOf(":");
    if (decoded.slice(0, idx) === user && decoded.slice(idx + 1) === password) {
      return NextResponse.next();
    }
  }

  // 3 · Sinon : page de connexion pour le navigateur, 401 pour le reste.
  const accepteHtml = (req.headers.get("accept") ?? "").includes("text/html");
  if (accepteHtml && req.method === "GET") {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    return NextResponse.redirect(url);
  }
  // PLUS D'EN-TÊTE `WWW-Authenticate`.
  //
  // C'est LUI qui faisait apparaître l'invite « utilisateur / mot de
  // passe » du navigateur — une boîte de dialogue native, affichée AVANT
  // qu'on atteigne la page de connexion, et qui rendait le lien magique
  // invisible. Le propriétaire a signalé le 21/08/2026 qu'on lui
  // demandait encore un mot de passe : c'était ça, pas la page.
  //
  // Le 401 reste, pour les scripts et curl. Basic Auth continue d'être
  // ACCEPTÉ à l'étape 2 — mais il n'est plus ANNONCÉ, donc plus jamais
  // proposé à un humain.
  return new NextResponse("Authentification requise — ouvrir /login dans un navigateur.", {
    status: 401,
  });
}

export const config = {
  // Public : statut (lecture seule), veille (CRON_SECRET), idee-action
  // (signature HMAC), login (le point d'entrée), assets Next.
  // /api/eas-webhook est protégé par signature HMAC-SHA1 (expo-signature).
  matcher: [
    // AJOUTÉ le 21/08/2026 : manifest.webmanifest et les icônes PWA.
    // Derrière l'authentification, le navigateur ne peut pas lire le
    // manifeste au moment de proposer l'installation — et l'échec est
    // SILENCIEUX, aucun message, le bouton « installer » n'apparaît
    // simplement jamais. Ces trois fichiers ne contiennent qu'un nom,
    // des couleurs et des URL d'icônes : aucune donnée à protéger.
    "/((?!_next/static|_next/image|favicon.ico|icon.svg|manifest.webmanifest|pwa-192.png|pwa-512.png|statut|login|api/veille|api/idee-action|api/eas-webhook).*)",
  ],
};
