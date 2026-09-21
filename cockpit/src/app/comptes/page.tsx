import Link from "next/link";
import { asc } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { PROCEDURES, ENTITE, type EtapeProcedure } from "@/lib/procedures-seed";
import { BlocCopiable } from "@/components/copiable";
import { Etape } from "@/components/etape";
import { basculerEtape } from "./actions";

export const dynamic = "force-dynamic";

// COMPTES ET DÉMARCHES — ce qui bloque le portfolio entier.
//
// Ces démarches ne sont propres à aucune app : elles se font une fois et
// conditionnent toutes les sorties. Elles vivent ici, cochables depuis
// le téléphone, au moment où l'étape est faite — pas le soir dans un
// fichier qu'on oublie de tenir à jour.
//
// La page distingue deux natures d'étape, parce que la confusion entre
// les deux fait perdre des semaines : ce sur quoi on peut AGIR, et ce
// qu'on ne peut qu'ATTENDRE. Un délai administratif n'est pas une tâche
// en retard ; le confondre pousse à relancer inutilement, ou pire, à
// croire qu'on avance alors qu'on patiente.

export default async function ComptesPage() {
  const db = getDb();
  const enBase = db
    ? await db.select().from(schema.procedures).orderBy(asc(schema.procedures.rang))
    : [];

  // Le contenu de référence vit dans le code ; la base ne porte que
  // l'AVANCEMENT. Une procédure absente de la base s'affiche quand même,
  // avec ses cases vides : on ne cache jamais une démarche parce que la
  // graine n'a pas encore été semée.
  const avancement = new Map(
    enBase.map((p) => [p.id, ((p.etapes ?? []) as EtapeProcedure[])]),
  );

  const procedures = PROCEDURES.map((ref) => {
    const suivi = avancement.get(ref.id) ?? [];
    const etapes = ref.etapes.map((e) => ({
      ...e,
      fait: suivi.find((s) => s.code === e.code)?.fait ?? false,
    }));
    return { ...ref, etapes };
  });

  return (
    <>
      <p className="eyebrow">Comptes et démarches · une fois pour tout le portfolio</p>
      <h1>Comptes développeur</h1>
      <p className="meta">
        Ces démarches ne dépendent d&apos;aucune app. Tant qu&apos;elles ne sont pas
        faites, rien ne se publie — quel que soit l&apos;état du code.
      </p>

      {/* LES TROIS ADRESSES, EN TÊTE ET EN CINQ LIGNES.
          Retour du propriétaire, 09/09/2026 : « je ne sais pas où placer
          tout ça », « tes infos ne sont pas claires ». Il avait raison :
          la réponse existait, mais noyée dans trois procédures de mille
          mots. Une question qui revient à chaque formulaire mérite une
          carte qu'on lit en cinq secondes, AVANT le raisonnement — le
          raisonnement reste dessous pour qui le cherche. */}
      <div className="card" style={{ marginBottom: 20 }}>
        <h3 style={{ marginBottom: 10 }}>Quelle adresse, pour quoi</h3>
        <table style={{ width: "100%", fontSize: 14 }}>
          <tbody>
            <tr>
              <td style={{ paddingBottom: 8, whiteSpace: "nowrap" }}><strong>marnwell.com</strong></td>
              <td style={{ paddingBottom: 8, paddingLeft: 14 }}>
                la société — banque, fisc, agent, prestataires de paiement
                <br />
                <code>contact@marnwell.com</code>
              </td>
            </tr>
            <tr>
              <td style={{ paddingBottom: 8, whiteSpace: "nowrap" }}><strong>marnwellstudio.com</strong></td>
              <td style={{ paddingBottom: 8, paddingLeft: 14 }}>
                les applications — Google Play, politiques, support
                <br />
                <code>contact@marnwellstudio.com</code>
              </td>
            </tr>
            <tr>
              <td style={{ whiteSpace: "nowrap" }}><strong>croscel.com</strong></td>
              <td style={{ paddingLeft: 14 }}>la boutique</td>
            </tr>
          </tbody>
        </table>
        <p className="meta" style={{ marginTop: 12 }}>
          La règle tient en une phrase : <strong>l&apos;adresse suit l&apos;identité
          qu&apos;on présente</strong>. Société → marnwell.com. Éditeur d&apos;apps →
          marnwellstudio.com. Rien d&apos;autre à décider.
        </p>
      </div>

      {/* Sommaire : la page est longue, et l'identité de l'entité s'y
          perdait entre les listes d'étapes. */}
      {/* SOMMAIRE EN PASTILLES, pas en liens de texte. Mesurés à 18px de
          haut, ces liens étaient sous la moitié de la cible tactile
          recommandée : sur un téléphone on vise la ligne du dessous. */}
      <nav className="sommaire" aria-label="Sections de la page">
        {procedures.map((p) => {
          const faites = p.etapes.filter((e) => e.fait).length;
          const total = p.etapes.length;
          const complet = total > 0 && faites === total;
          return (
            <a
              key={p.id}
              href={`#${p.id}`}
              aria-label={`${p.titre} — ${faites}/${total} étapes faites`}
            >
              {p.titre.split(" — ")[0]}{" "}
              <span
                className="id"
                title={`${faites}/${total} étapes faites`}
                style={{ color: complet ? "var(--go)" : undefined }}
              >
                {complet ? "✓" : `${faites}/${total}`}
              </span>
            </a>
          );
        })}
        <a href="#entite-fold">Fiche de l&apos;entité</a>
        <Link href="/apps/promptlandia">Fiche de l&apos;app →</Link>
      </nav>

      {procedures.map((p) => {
        const faites = p.etapes.filter((e) => e.fait).length;
        const total = p.etapes.length;
        // LA PROCHAINE ACTION EST CE QU'ON PEUT FAIRE, pas ce qui vient
    // ensuite dans la liste.
    //
    // Défaut mesuré le 03/09/2026 : le D-U-N-S venait d'être attribué et
    // la page annonçait « En attente de l'EIN — rien à faire de votre
    // côté », parce que cette étape d'attente précède dans l'ordre. Or
    // l'EIN ne conditionne QUE le profil de paiement : rien n'empêchait
    // de créer le compte développeur. Le cockpit disait « patientez »
    // devant une action disponible — c'est le genre de silence qui coûte
    // des semaines, et c'est précisément ce que cette page existe pour
    // éviter.
    //
    // On montre donc la première étape ACTIONNABLE, et l'attente à côté :
    // les deux informations sont utiles, mais elles ne se remplacent pas.
    const prochaine = p.etapes.find((e) => !e.fait && e.qui === "humain");
    const enAttente = p.etapes.find((e) => !e.fait && e.qui === "attente");
        return (
          <section key={p.id} id={p.id} className="carte" style={{ marginTop: 24, scrollMarginTop: 16 }}>
            <h2>{p.titre}</h2>
            {/* LE « POURQUOI » SE REPLIE. Sept lignes de justification
                avant la première chose à faire : on les lit une fois, et
                on les traverse ensuite à chaque visite. La raison d'être
                d'une démarche mérite d'être écrite ; elle ne mérite pas
                de repousser l'action hors de l'écran. */}
            {p.pourquoi && (
              <details className="pourquoi">
                <summary>Pourquoi cette démarche</summary>
                <p className="meta">{p.pourquoi}</p>
              </details>
            )}

            <div style={{ display: "flex", alignItems: "center", gap: 12, margin: "16px 0" }}>
              <div
                style={{
                  flex: 1,
                  height: 8,
                  borderRadius: 99,
                  background: "var(--line)",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${total > 0 ? (faites / total) * 100 : 0}%`,
                    height: "100%",
                    background: faites === total ? "var(--go)" : "var(--accent)",
                  }}
                />
              </div>
              <span className="id">
                {faites}/{total}
              </span>
            </div>

            {/* Dire CE QU'IL FAUT FAIRE MAINTENANT, une seule chose. Une
                liste de dix étapes sans point d'entrée se lit comme un
                mur et ne se commence jamais. */}
            {/* BLOQUÉ, OU PAS ? La question se posait à chaque visite, et
                il fallait lire vingt étapes pour y répondre. L'opérateur a
                envoyé son D-U-N-S sans savoir quoi en faire, parce que la
                page mêlait ce qui l'attendait, ce qu'un tiers devait
                fournir, et ce qui était déjà fait.
                Le bandeau tranche en une phrase, avant tout le reste. */}
            <div className={`etat-demarche ${prochaine ? "agir" : enAttente ? "patienter" : "fini"}`}>
              {prochaine ? (
                <>
                  <b>Rien ne vous bloque — voici l&apos;action</b>
                  <span>{prochaine.titre}</span>
                  {enAttente && (
                    <em>
                      En parallèle on attend « {enAttente.titre.toLowerCase()} », mais cela
                      ne retient pas ce qui précède.
                    </em>
                  )}
                </>
              ) : enAttente ? (
                <>
                  <b>Vous êtes vraiment en attente</b>
                  <span>{enAttente.titre}</span>
                  <em>Tout ce qui dépend de vous est fait. Il n&apos;y a rien à forcer.</em>
                </>
              ) : (
                <>
                  <b>Démarche terminée</b>
                  <span>Toutes les étapes sont cochées.</span>
                </>
              )}
            </div>

            {/* Les valeurs AVANT les étapes : on ouvre cette page le
                formulaire déjà à l'écran, pour coller — pas pour lire. */}
            {/* Les valeurs se REPLIENT : dix-sept lignes copiables
                dépliées repoussaient les étapes hors de l'écran, alors
                qu'on ne les ouvre que le formulaire déjà affiché à
                côté. Ouvertes en un tap, jamais imposées. */}
            {p.valeurs && p.valeurs.length > 0 && (
              <details style={{ marginBottom: 18 }}>
                <summary style={{ cursor: "pointer", fontWeight: 700, padding: "8px 0" }}>
                  📋 Valeurs à coller ({p.valeurs.length})
                </summary>
                <BlocCopiable
                  titre=""
                  intro="Chaque valeur telle qu'elle doit être saisie, vérifiée sur les documents officiels."
                  valeurs={p.valeurs}
                />
              </details>
            )}

            {/* SEUL CE QUI RESTE À FAIRE S'AFFICHE.
                Vingt et une étapes déroulées d'un bloc, faites comprises
                et barrées : la page mesurait presque huit écrans de
                téléphone pour une seule action en cours. Une étape faite
                est une trace, pas une tâche — elle reste consultable
                d'un tap, et le compteur au-dessus dit déjà combien. */}
            {faites > 0 && (
              <details className="folded" style={{ marginBottom: 12 }}>
                <summary>
                  {faites} étape{faites > 1 ? "s" : ""} déjà faite{faites > 1 ? "s" : ""}
                </summary>
                <ol style={{ padding: 0, margin: "0.6rem 0 0", display: "grid", gap: 12 }}>
                  {p.etapes.map((e, i) =>
                    e.fait ? (
                      <Etape key={e.code} procedureId={p.id} etape={e} numero={i + 1} courante={false} />
                    ) : null,
                  )}
                </ol>
              </details>
            )}
            <ol style={{ padding: 0, margin: 0, display: "grid", gap: 12 }}>
              {p.etapes.map((e, i) =>
                e.fait ? null : (
                  <Etape
                    key={e.code}
                    procedureId={p.id}
                    etape={e}
                    numero={i + 1}
                    courante={e.code === prochaine?.code}
                  />
                ),
              )}
            </ol>
          </section>
        );
      })}

      <p className="meta" style={{ marginTop: 24 }}>
        Les règles des boutiques changent sans préavis. Ces étapes disent l&apos;ordre et
        les pièges ; l&apos;écran réel de la console prime toujours sur ce texte.
      </p>
      {/* LA FICHE D'ENTITÉ PASSE À LA FIN, ET REPLIÉE.
          Elle ouvrait la page : dix-sept valeurs de référence avant la
          première chose à faire. Or on ne vient pas ici pour lire une
          identité, on vient pour savoir quelle démarche est en cours —
          la fiche, on l'ouvre quand un formulaire réclame un champ
          précis. La reléguer ne la cache pas : le sommaire en haut y
          mène toujours d'un tap. */}
      <details className="folded" id="entite-fold" style={{ marginTop: 28 }}>
        <summary>Fiche de l&apos;entité — les valeurs à recopier ({ENTITE.nom})</summary>
        <section id="entite" style={{ scrollMarginTop: 16 }}>
        <BlocCopiable
          titre={`Entité qui encaisse · ${ENTITE.nom}`}
          intro="À recopier au caractère près dans chaque formulaire. Une variation, même minuscule, fait échouer une vérification et coûte des jours."
          valeurs={[
            { label: "Dénomination légale", valeur: ENTITE.nom },
            { label: "Forme", valeur: ENTITE.forme },
            { label: "État de constitution", valeur: ENTITE.etat },
            { label: "Identifiant d'État", valeur: ENTITE.idEtat },
            { label: "Numéro de dépôt", valeur: ENTITE.numeroDepot },
            { label: "Date de constitution", valeur: ENTITE.dateConstitution },
            { label: "Adresse (siège et courrier)", valeur: ENTITE.adresse },
            { label: "Agent enregistré", valeur: ENTITE.agentEnregistre },
            { label: "Associé", valeur: ENTITE.associe },
            { label: "Activité déclarée", valeur: ENTITE.activiteDeclaree },
            { label: "Exercice comptable", valeur: ENTITE.exerciceComptable },
            { label: "Rapport annuel", valeur: ENTITE.rapportAnnuel },
            { label: "Numéro fiscal fédéral (EIN)", valeur: ENTITE.einStatut, alerte: true },
            {
              label: "Nom développeur (marque publique)",
              valeur: ENTITE.marque,
              aide:
                "Affiché sous chaque app des stores. Distinct de la dénomination légale — et c'est permis. Il la contient exprès : Dun & Bradstreet, Google, Apple et le profil de paiement recoupent tous des noms entre eux.",
            },
            {
              label: "Site du studio",
              valeur: ENTITE.siteWeb,
              aide:
                "En ligne. Réclamé par les DEUX plateformes. Il cite Marnwell LLC et son adresse sur chaque page : c'est l'entité qu'on vérifie, pas la marque.",
            },
            {
              label: "E-mail de contact PUBLIC",
              valeur: ENTITE.contactPublic,
              aide:
                "À coller tel quel dans le profil développeur. La même adresse figure déjà sur le site, dans la politique de confidentialité et dans l'app — ne jamais en saisir une autre ici.",
            },
            {
              label: "URL de suppression de compte",
              valeur: ENTITE.suppressionCompte,
              aide:
                "Exigée par Google pour toute app permettant de créer un compte. À déclarer dans la fiche Play de chaque app, section Sécurité des données.",
            },
          ]}
        />
      </section>

      </details>

    </>
  );
}
