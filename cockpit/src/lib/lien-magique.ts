// LIEN MAGIQUE — connexion au cockpit par e-mail.
//
// Pourquoi remplacer le couple identifiant/mot de passe : il vivait dans
// des variables d'environnement, donc il se partageait par copier-coller
// et ne se révoquait jamais. Une liste d'adresses autorisées se modifie,
// et un lien expire tout seul.
//
// DEUX PROPRIÉTÉS DE SÛRETÉ, tenues ici et vérifiables :
//
// 1. AUCUNE ÉNUMÉRATION. Le formulaire répond la MÊME chose à une
//    adresse autorisée et à une adresse inconnue. Sans cela, il devient
//    un oracle : on tape des adresses jusqu'à trouver qui administre le
//    cockpit. L'e-mail n'est envoyé que si l'adresse est dans la liste,
//    mais le message affiché ne le dit pas.
//
// 2. LE JETON NE PORTE PAS LA CONFIANCE. Il est signé (HMAC) et lié à
//    l'adresse ET à une expiration courte. Un lien intercepté après dix
//    minutes ne vaut rien.
//
// LIMITE ASSUMÉE : le jeton n'est pas à usage unique — il n'existe pas
// de table pour le consommer, et en créer une pour un outil interne à un
// seul utilisateur serait disproportionné. La fenêtre de dix minutes est
// la contrepartie. Si un jour plusieurs personnes administrent le
// cockpit, il faudra une table de jetons consommés : c'est écrit ici
// pour que la décision soit reprise, pas redécouverte.

const TTL_MS = 10 * 60 * 1000;

async function hmacHex(secret: string, payload: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payload));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/** Comparaison à durée constante : une comparaison naïve fuit par le temps. */
function egal(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/** Les adresses autorisées, normalisées. Une seule source : l'environnement. */
export function adminsAutorises(): string[] {
  return (process.env.ADMIN_EMAILS ?? "")
    .split(/[,;\s]+/)
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export function estAdmin(email: string): boolean {
  const e = email.trim().toLowerCase();
  return adminsAutorises().some((a) => egal(a, e));
}

export async function creerJeton(secret: string, email: string) {
  const exp = Date.now() + TTL_MS;
  const e = email.trim().toLowerCase();
  const sig = await hmacHex(secret, `magique:${e}:${exp}`);
  // L'adresse voyage encodée : elle fait partie du message signé, donc
  // la modifier invalide la signature.
  return { jeton: `${btoa(e)}.${exp}.${sig}`, exp };
}

/** Rend l'adresse si le jeton est valide, non expiré, et toujours admin. */
export async function verifierJeton(
  secret: string,
  jeton: string | undefined,
): Promise<string | null> {
  if (!jeton) return null;
  const [emailB64, expStr, sig] = jeton.split(".");
  if (!emailB64 || !expStr || !sig) return null;
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || Date.now() > exp) return null;
  let email: string;
  try {
    email = atob(emailB64);
  } catch {
    return null;
  }
  const attendu = await hmacHex(secret, `magique:${email}:${exp}`);
  if (!egal(attendu, sig)) return null;
  // RE-VÉRIFIÉ à l'usage, pas seulement à l'envoi : retirer quelqu'un de
  // la liste doit invalider un lien déjà parti dans sa boîte.
  if (!estAdmin(email)) return null;
  return email;
}

/**
 * Envoie le lien. Rend `true` seulement si l'e-mail est parti — mais
 * l'appelant ne doit PAS répercuter cette information à l'écran, sous
 * peine de rétablir l'oracle que tout ce fichier cherche à éviter.
 */
export async function envoyerLien(email: string, url: string): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM ?? "Usine Cockpit <onboarding@resend.dev>";
  if (!key) return false;
  const html = `
  <div style="font-family:'Avenir Next','Segoe UI',system-ui,sans-serif;max-width:560px;margin:0 auto;padding:24px;color:#1B2126">
    <div style="font-weight:700;font-size:18px;margin-bottom:4px">Usine<span style="color:#0E7A6E">·</span>Cockpit</div>
    <div style="border-top:3px solid #0E7A6E;padding-top:16px">
      <p>Voici votre lien de connexion au cockpit. Il est valable <b>dix minutes</b>.</p>
      <p style="margin:24px 0">
        <a href="${url}" style="background:#0E7A6E;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:600">
          Ouvrir le cockpit
        </a>
      </p>
      <p style="color:#59636C;font-size:13px">
        Si vous n'avez pas demandé ce lien, ignorez ce message : il ne donne accès à rien tant
        qu'il n'est pas ouvert, et il expirera de lui-même.
      </p>
    </div>
  </div>`;
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from,
      to: [email],
      subject: "Votre lien de connexion au cockpit",
      html,
    }),
  });
  return r.ok;
}
