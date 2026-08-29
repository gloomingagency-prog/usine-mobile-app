import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createSessionToken, SESSION_COOKIE } from "@/lib/session";
import { verifierJeton } from "@/lib/lien-magique";

// L'ARRIVÉE DU LIEN. Le jeton est vérifié ici, puis échangé contre une
// session — il ne subsiste jamais dans l'URL de navigation ensuite.
export default async function Verifier({
  searchParams,
}: {
  searchParams: Promise<{ jeton?: string }>;
}) {
  const { jeton } = await searchParams;
  const secret = process.env.AUTH_SECRET || process.env.CRON_SECRET;
  if (!secret) redirect("/login?erreur=config");

  const email = await verifierJeton(secret, jeton);
  // Un lien expiré, modifié, ou émis pour quelqu'un qui n'est plus
  // administrateur : MÊME message, aucune précision. Dire « expiré »
  // plutôt que « invalide » renseignerait sur ce qui a échoué.
  if (!email) redirect("/login?erreur=lien");

  const { token, exp } = await createSessionToken(secret);
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    expires: new Date(exp),
    path: "/",
  });
  redirect("/");
}
