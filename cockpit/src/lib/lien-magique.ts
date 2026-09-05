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
export async function envoyerLien(email: string, url: string, code: string): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM ?? "Cockpit Mobile Apps <onboarding@resend.dev>";
  if (!key) return false;
  const html = `
  <div style="font-family:'Avenir Next','Segoe UI',system-ui,sans-serif;max-width:560px;margin:0 auto;padding:24px;color:#1B2126">
    <div style="font-weight:700;font-size:18px;margin-bottom:4px">Cockpit<span style="color:#0E7A6E">·</span>Mobile Apps</div>
    <div style="border-top:3px solid #0E7A6E;padding-top:16px">
      <p>Deux façons d'entrer, au choix. Les deux valent <b>dix minutes</b>.</p>
      <p style="margin:20px 0 8px;font-weight:600">Depuis l'app installée — recopiez ce code :</p>
      <p style="font-size:34px;font-weight:700;letter-spacing:8px;margin:0 0 24px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace">${code}</p>
      <p style="margin:0 0 8px;color:#59636C;font-size:13px">Ou ouvrez directement dans ce navigateur :</p>
      <p style="margin:0 0 24px">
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
      subject: `Cockpit — votre code ${code}`,
      html,
    }),
  });
  return r.ok;
}


// ---------------------------------------------------------------- OTP
//
// POURQUOI un code EN PLUS du lien.
//
// Le lien s'ouvre dans le navigateur de la messagerie. Sur Android, la
// session posée là ne suit pas toujours jusqu'à la PWA installée — le
// propriétaire a dû se reconnecter puis réinstaller l'app. Un code à
// six chiffres supprime le problème à la racine : on ouvre le cockpit
// installé, on recopie le code, la session naît DANS l'app. Rien ne
// transite d'une fenêtre à l'autre.
//
// Il est calculé, jamais stocké : HMAC de l'adresse et d'une fenêtre de
// temps, comme un TOTP. Aucune table, et rien à nettoyer.
//
// LIMITE ASSUMÉE : six chiffres, c'est un million de possibilités, et
// rien ici ne compte les tentatives — il n'y a pas de stockage pour le
// faire. Deux choses le rendent proportionné : il faut d'abord CONNAÎTRE
// une adresse autorisée, et la fenêtre ne dure que dix minutes. Le jour
// où le cockpit s'ouvrira à plusieurs, il faudra un compteur d'essais :
// c'est écrit pour que la décision soit reprise, pas redécouverte.

const FENETRE_MS = 10 * 60 * 1000;

async function codePourFenetre(secret: string, email: string, fenetre: number) {
  const hex = await hmacHex(secret, `otp:${email}:${fenetre}`);
  // Six chiffres tirés du condensat — pas de troncature naïve du texte,
  // qui donnerait des codes non uniformes.
  const n = parseInt(hex.slice(0, 8), 16) % 1_000_000;
  return String(n).padStart(6, "0");
}

/** Le code courant pour cette adresse. */
export async function creerCode(secret: string, email: string): Promise<string> {
  const e = email.trim().toLowerCase();
  return codePourFenetre(secret, e, Math.floor(Date.now() / FENETRE_MS));
}

/**
 * Vérifie un code. La fenêtre PRÉCÉDENTE est acceptée aussi : sans
 * cela, un code reçu à la 599e seconde serait refusé pendant qu'on le
 * recopie, ce qui se vit comme une panne.
 */
export async function verifierCode(
  secret: string,
  email: string,
  saisi: string,
): Promise<boolean> {
  const e = email.trim().toLowerCase();
  if (!estAdmin(e)) return false;
  const propre = saisi.replace(/\D/g, "");
  if (propre.length !== 6) return false;
  const maintenant = Math.floor(Date.now() / FENETRE_MS);
  for (const f of [maintenant, maintenant - 1]) {
    if (egal(await codePourFenetre(secret, e, f), propre)) return true;
  }
  return false;
}
