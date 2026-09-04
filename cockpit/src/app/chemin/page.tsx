import Link from "next/link";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { PROCEDURES, type EtapeProcedure } from "@/lib/procedures-seed";
import { verifierPublication, bloquants, urlsAVerifier, testerUrls } from "@/lib/pret-a-publier";
import type { IdentiteApp } from "@/lib/prompt-banniere";

export const dynamic = "force-dynamic";

// LE CHEMIN CRITIQUE — ce qui empêche la première app de sortir, dans l'ordre.
//
// La question « c'est quoi la prochaine étape ? » a été posée deux fois.
// La réponse existait, mais éparpillée : l'état des démarches sur une
// page, les contrôles de publication sur une autre, les décisions sur une
// troisième. Il fallait les croiser pour savoir par quoi commencer — et
// personne ne croise trois pages sur un téléphone.
//
// CE QUI EST MONTRÉ ICI EST UNE CHAÎNE, pas une liste : chaque maillon
// bloque les suivants. Le premier non franchi est la seule chose qui
// compte aujourd'hui ; tout ce qui vient après est du travail qu'on ne
// peut pas encore faire, et le dire évite de s'y disperser.

type Maillon = {
  titre: string;
  etat: "fait" | "en-cours" | "bloque" | "attente";
  detail: string;
  lien?: string;
  lienTexte?: string;
};

export default async function CheminPage() {
  const db = getDb();
  const maillons: Maillon[] = [];

  // 1 · L'app existe-t-elle ?
  const apps = db ? await db.select().from(schema.apps) : [];
  const app = apps[0];
  maillons.push({
    titre: "Une app construite",
    etat: app ? "fait" : "bloque",
    detail: app
      ? `${app.name} — contenu écrit, testée sur appareil réel.`
      : "Aucune app au portefeuille.",
    lien: app ? `/apps/${app.id}` : "/idees",
    lienTexte: app ? "Voir la fiche" : "Choisir une idée",
  });

  // 2 · Les artefacts de la fiche store.
  let controles: ReturnType<typeof verifierPublication> = [];
  if (app) {
    const traces = db
      ? (await db.select().from(schema.cronHeartbeats))
          .filter((h) => h.job.startsWith("captures-"))
          .map((h) => ({ job: h.job, quand: h.finishedAt ?? h.startedAt, note: h.note }))
      : [];
    const urls = urlsAVerifier(app.id);
    const etatsUrl = await testerUrls(urls);
    const meta = (app.meta ?? {}) as { identite?: IdentiteApp };
    controles = verifierPublication(app.name, meta.identite, traces, urls, etatsUrl);
    // On ne compte QUE ce qui dépend de l'app : le compte développeur est
    // un maillon à part, plus bas — le mélanger ici ferait croire que la
    // fiche est en cause alors qu'elle est prête.
    const bloqueurs = bloquants(controles).filter((c) => !c.quoi.includes("Google Play"));
    maillons.push({
      titre: "La fiche du store, prête",
      etat: bloqueurs.length ? "bloque" : "fait",
      detail: bloqueurs.length
        ? bloqueurs.map((b) => b.quoi).join(" · ")
        : "Textes, captures et pages légales vérifiés.",
      lien: `/apps/${app.id}`,
      lienTexte: "Voir les contrôles",
    });
  }

  // 3 · Le compte développeur — le maillon qui bloque tout le reste.
  const enBase = db ? await db.select().from(schema.procedures) : [];
  const avancement = new Map(
    enBase.map((p) => [p.id, (p.etapes ?? []) as EtapeProcedure[]]),
  );
  const google = PROCEDURES.find((p) => p.id === "google-play-organisation");
  if (google) {
    const suivi = avancement.get(google.id) ?? [];
    const fait = (code: string) => suivi.find((s) => s.code === code)?.fait ?? false;
    const prochaine = google.etapes.find((e) => e.qui === "humain" && !fait(e.code));
    const faites = google.etapes.filter((e) => fait(e.code)).length;
    maillons.push({
      titre: "Le compte développeur Google Play",
      etat: prochaine ? "bloque" : "fait",
      detail: prochaine
        ? `${prochaine.titre} — ${faites}/${google.etapes.length} étapes faites.`
        : "Compte créé et vérifié.",
      lien: "/comptes",
      lienTexte: "Ouvrir la démarche",
    });
  }

  // 4 · La publication elle-même.
  const publication = PROCEDURES.find((p) => p.id === "premiere-publication");
  if (publication) {
    const suivi = avancement.get(publication.id) ?? [];
    const faites = publication.etapes.filter(
      (e) => suivi.find((s) => s.code === e.code)?.fait,
    ).length;
    maillons.push({
      titre: "La première publication",
      etat: faites ? "en-cours" : "attente",
      detail: faites
        ? `${faites}/${publication.etapes.length} étapes faites.`
        : "Rien ne peut commencer avant que le compte existe.",
      lien: "/comptes",
      lienTexte: "Voir les étapes",
    });
  }

  // 5 · Ce qui vient après, et qu'on ne peut pas précipiter.
  const gos = db
    ? await db
        .select({ titre: schema.ideas.titre })
        .from(schema.ideas)
        .innerJoin(
          schema.viabilityReports,
          eq(schema.viabilityReports.ideaId, schema.ideas.id),
        )
        .where(eq(schema.viabilityReports.verdict, "go"))
    : [];
  maillons.push({
    titre: "La deuxième app",
    etat: "attente",
    detail: gos.length
      ? `${gos.length} dossier(s) autorisés par le gate — mais publier la première d'abord : c'est elle qui apprend ce qui marche.`
      : "Aucun dossier autorisé pour l'instant.",
    lien: "/idees",
    lienTexte: "Voir les dossiers",
  });

  const premierBloquant = maillons.findIndex((m) => m.etat === "bloque");

  return (
    <>
      <p className="eyebrow">Chemin critique · ce qui empêche de sortir</p>
      <h1>Par quoi commencer</h1>
      <p className="meta">
        Une chaîne, pas une liste : chaque maillon bloque les suivants. Le premier
        non franchi est la seule chose qui compte aujourd&apos;hui — le reste est du
        travail qu&apos;on ne peut pas encore faire.
      </p>

      <ol className="chaine">
        {maillons.map((m, i) => (
          <li key={m.titre} className={`${m.etat}${i === premierBloquant ? " ici" : ""}`}>
            <span className="pion" aria-hidden>
              {m.etat === "fait" ? "✓" : i === premierBloquant ? "→" : "·"}
            </span>
            <span className="corps">
              <b>{m.titre}</b>
              <em>{m.detail}</em>
              {i === premierBloquant && <span className="ici-label">C&apos;est ici.</span>}
              {m.lien && (
                <Link href={m.lien} className="aller">
                  {m.lienTexte} →
                </Link>
              )}
            </span>
          </li>
        ))}
      </ol>

      {premierBloquant === -1 && (
        <p className="meta">
          Rien ne bloque : tous les maillons sont franchis ou en attente d&apos;un tiers.
        </p>
      )}
    </>
  );
}
