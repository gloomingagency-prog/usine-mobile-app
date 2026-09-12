import { notFound } from "next/navigation";
import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { getDb, schema } from "@/db";

export const dynamic = "force-dynamic";

import { STATUS_LABEL, statusBadgeClass } from "@/lib/app-status";
import { basculerMaillon, enregistrerUrlWeb } from "./actions";
import { BlocBanniere } from "./banniere";
import { promptBanniere, manquesIdentite, type IdentiteApp } from "@/lib/prompt-banniere";
import { fichesStore, SECURITE_DONNEES, NOTE_REVUE_APPLE } from "@/lib/fiche-store";
import { verifierPublication, bloquants, urlsAVerifier, testerUrls } from "@/lib/pret-a-publier";
import { BlocCopiable, Copiable } from "@/components/copiable";

type Maillon = { code: string; titre: string; fait: boolean };
type Attente = { texte: string; qui: string; fait?: boolean };
type LastBuild = {
  platform?: string;
  status?: string;
  url?: string;
  artifact?: string;
  at?: string;
  erreur?: string | null;
};
type Meta = {
  repoUrl?: string;
  ideaId?: string;
  maillons?: Maillon[];
  attentes?: Attente[];
  lastBuild?: LastBuild;
  /** Identité éditoriale et visuelle — nourrit le prompt de bannière. */
  identite?: IdentiteApp;
  /** Ce qu'on a délibérément refusé de construire, et pourquoi. */
  ligneRouge?: string;
  /** L'adresse publique de l'app déployée — celle qu'on envoie à quelqu'un. */
  urlWeb?: string;
  origine?: string;
};

export default async function AppFichePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = getDb();
  if (!db) notFound();
  const rows = await db.select().from(schema.apps).where(eq(schema.apps.id, id)).limit(1);
  if (rows.length === 0) notFound();
  const app = rows[0];
  const meta = (app.meta ?? {}) as Meta;
  const events = await db
    .select()
    .from(schema.appEvents)
    .where(eq(schema.appEvents.appId, id))
    .orderBy(desc(schema.appEvents.at))
    .limit(50);
  const maillons = meta.maillons ?? [];
  const faits = maillons.filter((m) => m.fait).length;
  // Le prompt de bannière est RECALCULÉ à chaque affichage, jamais
  // stocké : changer la promesse d'une app change son prompt, sans
  // rien à resynchroniser nulle part.
  const prompt = promptBanniere(app.name, meta.identite);
  // La fiche store aussi est DÉDUITE, jamais stockée : deux apps du
  // portfolio n'auront pas la même, et la recopier à la main serait
  // fausse dès la deuxième.
  const fiches = fichesStore(app.name, meta.identite);
  const manques = manquesIdentite(meta.identite);

  // L'app peut être née d'un dossier retenu CONTRE le gate : la fiche
  // doit le rappeler, sinon l'information se perd au moment où elle
  // compte le plus — quand on juge le résultat.
  const [ideeSource] = meta.ideaId
    ? await db
        .select({ metrics: schema.ideas.metrics })
        .from(schema.ideas)
        .where(eq(schema.ideas.id, meta.ideaId))
    : [];
  const origine = (
    ideeSource?.metrics as { retenue_malgre_verdict?: { raison: string; le: string } } | undefined
  )?.retenue_malgre_verdict;

  // PRÊT À SOUMETTRE ? La question se vérifie sur des preuves. Ce qui
  // manque avant une soumission est toujours petit — une capture périmée,
  // un texte trop long de trois caractères — donc assez petit pour qu'on
  // croie l'avoir fait. Chaque aller-retour avec Google coûte deux jours.
  const traces = (
    await db
      .select()
      .from(schema.cronHeartbeats)
      .orderBy(desc(schema.cronHeartbeats.startedAt))
      .limit(200)
  )
    .filter((h) => h.job.startsWith("captures-"))
    .map((h) => ({ job: h.job, quand: h.finishedAt ?? h.startedAt, note: h.note }));
  const urls = urlsAVerifier(id);
  const etatsUrl = await testerUrls(urls);
  const controles = verifierPublication(app.name, meta.identite, traces, urls, etatsUrl);
  const bloqueurs = bloquants(controles);

  return (
    <>
      <p className="meta">
        <Link href="/apps">← Portfolio</Link>
        {" · "}
        {/* Le blocage d'une app n'est pas toujours dans son code : sans
            compte développeur, rien ne sort. Le lien évite de chercher. */}
        <Link href="/comptes">Entité &amp; comptes développeur</Link>
      </p>
      <p className="eyebrow">Fiche app · pipeline vivant</p>
      <h1>
        {app.name}{" "}
        <span className={`badge ${statusBadgeClass(app.status)}`}>
          {STATUS_LABEL[app.status] ?? app.status}
        </span>
      </h1>
      <p className="meta">
        Créée le {app.createdAt.toISOString().slice(0, 10)}
        {meta.repoUrl && (
          <>
            {" · "}
            <a href={meta.repoUrl} target="_blank" rel="noreferrer">
              Repo GitHub
            </a>
            {" · "}
            <a href={`${meta.repoUrl}/blob/main/docs/planning/CADRAGE.md`} target="_blank" rel="noreferrer">
              Cadrage
            </a>
            {" · "}
            <a
              href={`${meta.repoUrl}/blob/main/docs/planning/AUDIT_PRE_IMPLEMENTATION.md`}
              target="_blank"
              rel="noreferrer"
            >
              Audit
            </a>
          </>
        )}
        {meta.ideaId && (
          <>
            {" · "}
            <Link href={`/viabilite/${encodeURIComponent(meta.ideaId)}`}>Dossier de viabilité</Link>
          </>
        )}
      </p>

      {/* ── OÙ EST L'APP ──────────────────────────────────────────────
          Les deux liens qu'on cherche depuis un téléphone : l'adresse web
          (celle qu'on envoie à quelqu'un) et l'APK (celle qu'on installe).
          L'APK arrive TOUT SEUL par le webhook EAS ; l'URL web se colle à
          la main, parce qu'aucune machine ne sait laquelle des adresses
          d'un projet est celle qu'on assume publiquement. */}
      <h2>Où est l&apos;app</h2>
      {meta.urlWeb ? (
        <>
          <Copiable
            label="Adresse publique"
            valeur={meta.urlWeb}
            aide="Le lien qu'on envoie à quelqu'un pour qu'il essaie l'app."
          />
          <p className="detail">
            <a href={meta.urlWeb} target="_blank" rel="noreferrer">
              Ouvrir l&apos;app
            </a>
          </p>
        </>
      ) : (
        <p className="meta">
          Aucune adresse publique enregistrée. Après le déploiement, coller
          l&apos;URL ici — sinon elle se cherche dans la console de l&apos;hébergeur
          le jour où quelqu&apos;un la demande.
        </p>
      )}

      {meta.lastBuild?.artifact && meta.lastBuild.status === "finished" ? (
        <a className="primary bouton-installer" href={meta.lastBuild.artifact}>
          📲 Installer l&apos;app (APK Android)
        </a>
      ) : (
        <p className="meta">
          Aucun APK disponible. Il arrive tout seul à la fin d&apos;un build EAS
          (webhook <code>/api/eas-webhook</code>) — rien à coller à la main.
        </p>
      )}

      <details className="pourquoi">
        <summary>{meta.urlWeb ? "Changer l'adresse publique" : "Enregistrer l'adresse publique"}</summary>
        <form action={enregistrerUrlWeb} className="ligne-actions">
          <input type="hidden" name="appId" value={id} />
          <input
            type="url"
            name="urlWeb"
            placeholder="https://…"
            defaultValue={meta.urlWeb ?? ""}
            style={{ flex: "1 1 16rem", minWidth: 0 }}
          />
          <button className="primary" type="submit">
            Enregistrer
          </button>
          <span className="src">https uniquement · vider le champ pour retirer</span>
        </form>
      </details>

      {meta.lastBuild && (
        <div className="card decision">
          <div className="head">
            <b>Dernier build</b>
            <span className="id">{meta.lastBuild.platform}</span>
            <span
              className={`badge ${
                meta.lastBuild.status === "finished"
                  ? "validee"
                  : meta.lastBuild.status === "errored"
                    ? "refusee"
                    : "a_valider"
              }`}
            >
              {meta.lastBuild.status}
            </span>
            {meta.lastBuild.at && <span className="id">{meta.lastBuild.at.slice(0, 16).replace("T", " ")} UTC</span>}
          </div>
          <p className="detail">
            {meta.lastBuild.url && (
              <a href={meta.lastBuild.url} target="_blank" rel="noreferrer">
                page du build
              </a>
            )}
            {meta.lastBuild.erreur && <span className="danger"> {meta.lastBuild.erreur}</span>}
          </p>
        </div>
      )}

      {maillons.length > 0 && (
        <>
          <h2>
            Maillons <span className="count">({faits}/{maillons.length})</span>
          </h2>
          <div className="meter" role="img" aria-label={`${faits} maillons sur ${maillons.length}`}>
            <div
              className={`fill ${faits === maillons.length ? "ok-bg" : "warn-bg"}`}
              style={{ width: `${Math.max((faits / maillons.length) * 100, 4)}%` }}
            />
          </div>
          <div className="tablewrap">
            <table>
              <tbody>
                {maillons.map((m) => (
                  <tr key={m.code}>
                    <td style={{ width: "3.5rem" }}>
                      <b>{m.code}</b>
                    </td>
                    <td>{m.titre}</td>
                    <td style={{ width: "10rem" }}>
                      <form action={basculerMaillon} style={{ display: "inline" }}>
                        <input type="hidden" name="appId" value={app.id} />
                        <input type="hidden" name="code" value={m.code} />
                        {m.fait ? (
                          <>
                            <span className="badge validee">fait</span>{" "}
                            <button type="submit">rouvrir</button>
                          </>
                        ) : (
                          <button className="primary" type="submit">
                            marquer fait
                          </button>
                        )}
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {(meta.attentes ?? []).length > 0 && (
        <>
          <h2>Qui-fait-quoi — actions attendues</h2>
          <div className="tablewrap">
            <table>
              <tbody>
                {(meta.attentes ?? []).map((a, i) => (
                  <tr key={i}>
                    <td>{a.texte}</td>
                    <td style={{ width: "8rem" }}>
                      <span className={`badge ${a.fait ? "validee" : a.qui === "toi" ? "a_valider" : "decidee"}`}>
                        {a.fait ? "reçu ✓" : a.qui}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <BlocBanniere prompt={prompt} manques={manques} />

      {/* LA FICHE STORE, prête à coller. Repliée : on l'ouvre le
          formulaire de la console déjà à l'écran, pas pour la lire. */}
      {/* LA LIGNE ROUGE — ce qu'on a refusé de construire, et pourquoi.
          Le gate a proposé une fonctionnalité qui aurait violé COPPA et
          la politique Familles ; le dire ici évite qu'elle revienne au
          détour d'une réanalyse, six mois plus tard, quand personne ne se
          souviendra qu'elle avait été écartée. */}
      {meta.ligneRouge && (
        <div className="ligne-rouge">
          <b>Ligne rouge — ce qu&apos;on ne construira pas</b>
          <p>{meta.ligneRouge}</p>
        </div>
      )}

      {/* D'OÙ VIENT CETTE APP. Le jour du bilan, la question sera
          « avais-je raison contre le gate ? » — et il faut qu'elle se
          pose d'elle-même, pas qu'on doive aller la chercher. */}
      {origine && (
        <div className="retenue" style={{ marginTop: 24 }}>
          <b>Retenue par décision humaine, contre le verdict du gate</b>
          <span>« {origine.raison} »</span>
          <em>le {origine.le} — le gate demandait de reprendre l&apos;angle.</em>
        </div>
      )}

      <section className="carte" style={{ marginTop: 24 }}>
        <h2>Prêt à soumettre ?</h2>
        <p className="meta">
          Vérifié sur des preuves, pas de mémoire. Ce qui n&apos;est pas vérifiable
          d&apos;ici est marqué comme tel plutôt que supposé bon.
        </p>
        {bloqueurs.length > 0 && (
          <div className="alerte" role="alert">
            <b>
              {bloqueurs.length === 1
                ? "Un point bloque la soumission"
                : `${bloqueurs.length} points bloquent la soumission`}
            </b>
            <ul>
              {bloqueurs.map((c) => (
                <li key={c.quoi}>
                  {c.quoi} — bloque : {c.bloque}
                </li>
              ))}
            </ul>
          </div>
        )}
        <ul className="controles">
          {controles.map((c) => (
            <li key={c.quoi} className={c.etat}>
              <span className="marque" aria-hidden>
                {c.etat === "ok" ? "✓" : c.etat === "manque" ? "✗" : "?"}
              </span>
              <span>
                <b>{c.quoi}</b>
                <em>{c.detail}</em>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="carte" style={{ marginTop: 24 }}>
        <h2>Fiche Google Play</h2>
        <p className="meta">
          Déduite de l&apos;identité de l&apos;app, recalculée à chaque affichage. Les longueurs
          sont vérifiées ici : Google refuse le formulaire au-delà des limites, et on le
          découvre sinon dans la console.
        </p>
        {fiches.map((f) => (
          <details key={f.langue} style={{ marginTop: 12 }}>
            <summary style={{ cursor: "pointer", fontWeight: 700, padding: "8px 0" }}>
              {f.langue === "fr-FR" ? "🇫🇷 Français (fr-FR)" : "🇺🇸 Anglais (en-US)"}
            </summary>
            <BlocCopiable
              titre=""
              intro="Chaque champ tel qu'il se colle dans la console."
              valeurs={f.champs.map((c) => ({
                label: `${c.label} — ${c.valeur.length}${c.limite ? `/${c.limite}` : ""}`,
                valeur: c.valeur,
                alerte: c.limite ? c.valeur.length > c.limite : false,
                aide: [c.ou, c.aide].filter(Boolean).join(" · "),
              }))}
            />
          </details>
        ))}

        {/* La note de revue Apple : dix lignes qui évitent un rejet en
            catégorie Enfants. Repliée — elle ne sert qu'au moment de la
            soumission iOS, différée. */}
        <details style={{ marginTop: 12 }}>
          <summary style={{ cursor: "pointer", fontWeight: 700, padding: "8px 0" }}>
            🍎 Note de revue Apple (guideline 1.3)
          </summary>
          <BlocCopiable
            titre=""
            intro="À coller dans App Store Connect → App Review Information → Notes. En anglais : c'est la langue de l'examen."
            valeurs={[
              {
                label: "App Review Notes",
                valeur: NOTE_REVUE_APPLE,
                aide:
                  "Sentry envoie le modèle d'appareil — zone grise au regard de la guideline 1.3, arbitrée par l'examinateur. Ce qui fait basculer un examen, ce n'est pas d'avoir raison, c'est que l'examinateur n'ait pas à enquêter.",
              },
            ]}
          />
        </details>

        <details style={{ marginTop: 12 }}>
          <summary style={{ cursor: "pointer", fontWeight: 700, padding: "8px 0" }}>
            🔒 Formulaire « Sécurité des données » ({SECURITE_DONNEES.length} réponses)
          </summary>
          <p className="meta" style={{ marginTop: 8 }}>
            Chaque réponse doit correspondre à ce que la politique de confidentialité affirme
            ET à ce que le code fait. Une case cochée sans contrepartie écrite est un motif de
            rejet à elle seule.
          </p>
          <ul style={{ paddingLeft: 18, margin: 0 }}>
            {SECURITE_DONNEES.map((q) => (
              <li key={q.question} style={{ marginBottom: 10 }}>
                <strong>{q.question}</strong>
                <br />
                <span style={{ color: "var(--go)" }}>{q.reponse}</span>
                <p className="meta" style={{ margin: "2px 0 0" }}>{q.pourquoi}</p>
              </li>
            ))}
          </ul>
        </details>
      </section>

      <h2>Historique d&apos;états</h2>
      {events.length === 0 && <p className="empty">Aucun événement.</p>}
      {events.length > 0 && (
        <div className="tablewrap">
          <table>
            <thead>
              <tr>
                <th>Date (UTC)</th>
                <th>Transition</th>
                <th>Acteur</th>
              </tr>
            </thead>
            <tbody>
              {events.map((e) => (
                <tr key={e.id}>
                  <td>{e.at.toISOString().slice(0, 16).replace("T", " ")}</td>
                  <td>
                    {e.fromStatus ? `${STATUS_LABEL[e.fromStatus] ?? e.fromStatus} → ` : ""}
                    <b>{STATUS_LABEL[e.toStatus] ?? e.toStatus}</b>
                  </td>
                  <td className="src">{e.actor}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
