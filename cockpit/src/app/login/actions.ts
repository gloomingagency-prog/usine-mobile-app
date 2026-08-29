"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { createSessionToken, SESSION_COOKIE } from "@/lib/session";
import { creerCode, creerJeton, envoyerLien, estAdmin, verifierCode } from "@/lib/lien-magique";

/**
 * Demande un lien de connexion.
 *
 * RÉPOND TOUJOURS LA MÊME CHOSE, que l'adresse soit autorisée ou non.
 * Un message différent ferait de ce formulaire un oracle : on taperait
 * des adresses jusqu'à découvrir qui administre le cockpit. L'e-mail
 * n'est envoyé qu'aux adresses de la liste — mais l'écran ne le dit pas,
 * et c'est délibéré.
 */
export async function demanderLien(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const secret = process.env.AUTH_SECRET || process.env.CRON_SECRET;
  if (!secret) redirect("/login?erreur=config");

  if (email && estAdmin(email)) {
    const { jeton } = await creerJeton(secret, email);
    const code = await creerCode(secret, email);
    const h = await headers();
    // L'hôte vient de la requête : le lien doit pointer vers le domaine
    // réellement utilisé, pas vers une URL écrite en dur qui serait
    // fausse en préproduction.
    const hote = h.get("x-forwarded-host") ?? h.get("host") ?? "usine-cockpit.vercel.app";
    await envoyerLien(email, `https://${hote}/login/verifier?jeton=${encodeURIComponent(jeton)}`, code);
  }

  // On garde l'adresse dans l'URL pour préremplir le champ du code :
  // la retaper sur un téléphone, après avoir basculé sur sa messagerie,
  // est exactement le genre de friction qui fait abandonner.
  redirect(`/login?envoye=1&email=${encodeURIComponent(email)}`);
}


/**
 * Connexion par CODE, saisi dans l'app installée.
 *
 * C'est la voie qui règle le vrai problème : la session posée dans le
 * navigateur de la messagerie ne suivait pas jusqu'à la PWA. Ici, elle
 * naît là où l'on travaille.
 */
export async function verifierLeCode(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const code = String(formData.get("code") ?? "");
  const secret = process.env.AUTH_SECRET || process.env.CRON_SECRET;
  if (!secret) redirect("/login?erreur=config");

  const ok = await verifierCode(secret, email, code);
  // Un code faux et une adresse inconnue donnent la MÊME réponse : sans
  // cela, l'écran redevient l'oracle que tout le reste évite.
  if (!ok) redirect(`/login?erreur=code&email=${encodeURIComponent(email)}`);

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
