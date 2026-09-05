import { demanderLien, verifierLeCode } from "./actions";

export const dynamic = "force-dynamic";

// CONNEXION PAR LIEN ENVOYÉ À UNE ADRESSE AUTORISÉE.
//
// Remplace le couple identifiant/mot de passe, qui vivait dans des
// variables d'environnement : il se partageait par copier-coller et ne
// se révoquait jamais. Une liste d'adresses se modifie ; un lien expire
// tout seul au bout de dix minutes.
export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ erreur?: string; envoye?: string; connecte?: string; email?: string }>;
}) {
  const { erreur, envoye, connecte, email } = await searchParams;
  const attenteCode = envoye === "1" || erreur === "code";
  return (
    <div style={{ display: "grid", placeItems: "center", minHeight: "60vh" }}>
      <div className="card" style={{ width: "min(24rem, 92vw)" }}>
        <p className="eyebrow" style={{ marginTop: 0 }}>Cockpit · Mobile Apps</p>
        <h1 style={{ fontSize: "1.3rem" }}>Connexion</h1>

        {/* LE MÊME MESSAGE pour une adresse autorisée et pour une adresse
            inconnue. Sans cela, ce formulaire devient un oracle : on tape
            des adresses jusqu'à découvrir qui administre le cockpit. */}
        {/* CONNEXION FAITE. Le lien s'ouvre depuis une messagerie, donc
            très souvent dans un navigateur INTÉGRÉ à l'application de
            mail — une fenêtre sans onglets, dont on ne peut pas
            « revenir » vers le cockpit installé. Y afficher tout le
            tableau de bord serait à la fois inutilisable et trompeur.
            On confirme donc, et on donne le seul geste qui remet dans
            la bonne fenêtre : rouvrir l'app depuis l'écran d'accueil.
            La session est déjà posée — le cookie est partagé avec la
            PWA, il n'y aura rien à refaire. */}
        {connecte === "1" && (
          <>
            <div className="toast ok" role="status">
              Connexion réussie. Vous pouvez fermer cet onglet.
            </div>
            <p className="meta">
              Rouvrez <b>Cockpit</b> depuis votre écran d&apos;accueil : vous y serez déjà
              identifié.
            </p>
            <p>
              <a className="primary" href="/" style={{ display: "inline-block", textDecoration: "none" }}>
                Ou continuer ici →
              </a>
            </p>
          </>
        )}

        {envoye === "1" && (
          <div className="toast" role="status">
            Si cette adresse est autorisée, un <b>code</b> et un lien viennent d&apos;y être
            envoyés. Les deux valent dix minutes.
          </div>
        )}
        {erreur === "code" && (
          <div className="toast err" role="alert">Code incorrect ou expiré.</div>
        )}

        {/* LA SAISIE DU CODE, offerte dès l'envoi.
            C'est la voie qui règle le vrai problème : la session posée
            dans le navigateur de la messagerie ne suivait pas jusqu'à
            l'app installée. Ici elle naît là où l'on travaille. Le champ
            est en `numeric` avec `one-time-code` : le téléphone propose
            alors le code directement au-dessus du clavier, sans passer
            par la boîte mail. */}
        {attenteCode && (
          <form
            action={verifierLeCode}
            className="costform"
            style={{ flexDirection: "column", alignItems: "stretch", marginTop: "0.4rem" }}
          >
            <input type="hidden" name="email" value={email ?? ""} />
            <label>
              Code reçu par e-mail
              <input
                name="code"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]*"
                maxLength={6}
                required
                autoFocus
                placeholder="123456"
                style={{ fontSize: "1.5rem", letterSpacing: "0.4rem", textAlign: "center" }}
              />
            </label>
            <button className="primary" type="submit">Entrer</button>
          </form>
        )}
        {erreur === "lien" && (
          <div className="toast err" role="alert">
            Ce lien n&apos;est plus valable. Demandez-en un nouveau.
          </div>
        )}
        {erreur === "config" && (
          <div className="toast err" role="alert">
            Cockpit non configuré (AUTH_SECRET, ADMIN_EMAILS, RESEND_API_KEY).
          </div>
        )}

        {!attenteCode && (
        <form
          action={demanderLien}
          className="costform"
          style={{ flexDirection: "column", alignItems: "stretch" }}
        >
          <label>
            Adresse e-mail
            <input
              name="email"
              type="email"
              required
              autoComplete="email"
              inputMode="email"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="vous@exemple.com"
            />
          </label>
          <button className="primary" type="submit">
            Recevoir un code
          </button>
        </form>
        )}

        <p className="meta" style={{ marginBottom: 0 }}>
          Aucun mot de passe. Un code arrive par e-mail et expire de lui-même ;
          seules les adresses autorisées en reçoivent un.
        </p>
      </div>
    </div>
  );
}
