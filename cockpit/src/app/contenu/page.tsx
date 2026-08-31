import { getPromptlandiaDb, type LessonDraft, type LessonStep, type QaReport } from "@/db/promptlandia";
import { approuverDraft, approuverTousQaOk, publierApprouves, rejeterDraft } from "./actions";

export const dynamic = "force-dynamic";

// Validation HUMAINE du contenu généré (pipeline contenu/ — l'IA rédige
// en amont, le QA automatique trie, l'humain approuve ICI, la publication
// insère dans `lessons`). Jamais de contenu non validé chez l'enfant.

const STATUT_LABEL: Record<LessonDraft["status"], string> = {
  draft: "Brouillon",
  qa_ok: "QA OK",
  qa_rejected: "QA rejeté",
  approved: "Approuvé",
  published: "Publié",
};
const BADGE_CLASS: Record<LessonDraft["status"], string> = {
  draft: "a_valider",
  qa_ok: "a_valider",
  qa_rejected: "refusee",
  approved: "validee",
  published: "decidee",
};

function StepPreview({ step }: { step: LessonStep }) {
  if (step.type === "text") {
    return (
      <li>
        <span className="id">text</span> {step.content}
      </li>
    );
  }
  if (step.type === "quiz") {
    return (
      <li>
        <span className="id">quiz</span> {step.question}
        <ul>
          {step.options.map((o, i) => (
            <li key={i}>
              {i === step.correct_index ? <b>✓ {o}</b> : o}
            </li>
          ))}
          <li className="detail">↳ {step.explanation}</li>
        </ul>
      </li>
    );
  }
  if (step.type === "tap_reveal") {
    return (
      <li>
        <span className="id">tap_reveal</span> {step.prompt} → {step.reveal}
      </li>
    );
  }
  if (step.type === "build_prompt") {
    return (
      <li>
        <span className="id">build_prompt ({step.mode})</span> {step.instruction}
        <ul>
          <li>chips : {step.chips.join(" · ")}</li>
          <li>
            <b>✓ solution : {step.correct_indices.map((i) => step.chips[i]).join(" ")}</b>
          </li>
          <li className="detail">↳ {step.explanation}</li>
        </ul>
      </li>
    );
  }
  if (step.type === "sort_order") {
    return (
      <li>
        <span className="id">sort_order</span> {step.instruction}
        <ul>
          <li>affiché : {step.items.join(" · ")}</li>
          <li>
            <b>✓ ordre : {step.correct_order.map((i) => step.items[i]).join(" → ")}</b>
          </li>
        </ul>
      </li>
    );
  }
  if (step.type === "fill_blank") {
    return (
      <li>
        <span className="id">fill_blank</span> {step.sentence}
        <ul>
          {step.options.map((o, i) => (
            <li key={i}>{i === step.correct_index ? <b>✓ {o}</b> : o}</li>
          ))}
          <li className="detail">↳ {step.explanation}</li>
        </ul>
      </li>
    );
  }
  return (
    <li>
      <span className="id">try_it</span> {step.instruction}
      {step.example ? <span className="detail"> — exemple : {step.example}</span> : null}
    </li>
  );
}

function QaBadge({ report }: { report: QaReport | null }) {
  const ia = report?.qa_ia;
  if (!ia) return null;
  // v2 (leçons riches) : 7 dimensions, seuil relevé à 80 ; v1 : 4 et 70.
  const v2 = (report?.version ?? 1) >= 2;
  const scores = (v2
    ? [ia.adapte_6_12, ia.factuel, ia.ton_positif, ia.anglais, ia.interessant, ia.narration, ia.jeux]
    : [ia.adapte_6_12, ia.factuel, ia.ton_positif, ia.anglais]
  ).map((n) => Number(n) || 0);
  const min = Math.min(...scores);
  const seuil = v2 ? 80 : 70;
  return (
    <span className={`badge ${min >= seuil ? "validee" : "refusee"}`}>
      QA IA min {min}/100 (seuil {seuil})
    </span>
  );
}

const ETAT_LABEL: Record<string, string> = {
  publie: "jouable",
  attente: "à enrichir",
  rejete: "rejeté",
  absent: "manquante",
};
const ETAT_CLASSE: Record<string, string> = {
  publie: "ok",
  attente: "a_valider",
  rejete: "kill",
  absent: "kill",
};

function DraftCard({ draft, pathTitle }: { draft: LessonDraft; pathTitle: string }) {
  const report = draft.qa_report;
  const ia = report?.qa_ia;
  return (
    <div className="card decision">
      <div className="head">
        <b>{draft.title}</b>
        <span className="id">
          {draft.path_id} · {pathTitle}
        </span>
        <span className="badge" title="Langue du contenu">
          {draft.locale === "fr" ? "🇫🇷 français" : "🇬🇧 anglais"}
        </span>
        <span className={`badge ${BADGE_CLASS[draft.status]}`}>{STATUT_LABEL[draft.status]}</span>
        <QaBadge report={report} />
        <span className="id">source : {draft.source}</span>
        {draft.enriches_lesson_id && (
          <span className="badge a_valider">
            ENRICHIT <code>{draft.enriches_lesson_id.slice(0, 8)}…</code> — la publication REMPLACE
            ses steps
          </span>
        )}
      </div>
      {ia && (
        <p className="detail">
          adapté 6-12 : {ia.adapte_6_12 ?? "?"} · factuel : {ia.factuel ?? "?"} · ton :{" "}
          {ia.ton_positif ?? "?"} · anglais : {ia.anglais ?? "?"}
          {ia.interessant != null &&
            ` · intéressant : ${ia.interessant} · narration : ${ia.narration ?? "?"} · jeux : ${ia.jeux ?? "?"}`}
          {report?.seuils ? ` — ${report.seuils}` : ""}
        </p>
      )}
      {report?.critique_adversariale && (
        <p className="detail">
          Boucle adversariale : intéressant {report.critique_adversariale.interessant ?? "?"} · jeux{" "}
          {report.critique_adversariale.jeux ?? "?"} · narration{" "}
          {report.critique_adversariale.narration ?? "?"}
          {report.critique_adversariale.revise ? " — leçon RÉVISÉE après critique" : " — pas de révision nécessaire"}
        </p>
      )}
      {(report?.regles_code?.erreurs ?? []).length > 0 && (
        <p className="detail danger">
          Règles code : {(report?.regles_code?.erreurs ?? []).join(" ; ")}
        </p>
      )}
      {(ia?.problemes ?? []).length > 0 && (
        <p className="detail">Relecture IA : {(ia?.problemes ?? []).join(" ; ")}</p>
      )}
      <details>
        <summary>Aperçu des {draft.steps.length} étapes</summary>
        <ol>
          {draft.steps.map((s, i) => (
            <StepPreview key={i} step={s} />
          ))}
        </ol>
      </details>
      {(draft.status === "qa_ok" || draft.status === "approved") && (
        <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.5rem", flexWrap: "wrap" }}>
          {draft.status === "qa_ok" && (
            <form action={approuverDraft}>
              <input type="hidden" name="id" value={draft.id} />
              <button className="primary" type="submit">
                Approuver
              </button>
            </form>
          )}
          <form action={rejeterDraft}>
            <input type="hidden" name="id" value={draft.id} />
            <button className="subtle" type="submit">
              Rejeter
            </button>
          </form>
        </div>
      )}
      {draft.status === "published" && draft.published_lesson_id && (
        <p className="detail">
          leçon publiée : <code>{draft.published_lesson_id}</code>
        </p>
      )}
    </div>
  );
}

export default async function ContenuPage({
  searchParams,
}: {
  searchParams: Promise<{ fait?: string; n?: string }>;
}) {
  const { fait, n } = await searchParams;
  const sql = getPromptlandiaDb();
  const drafts = sql
    ? ((await sql`
        select id, path_id, title, order_index, steps, status, qa_report,
               source, published_lesson_id, enriches_lesson_id, locale, concept_key, created_at
        from lesson_drafts
        order by created_at desc`) as unknown as LessonDraft[])
    : null;
  const paths = sql
    ? ((await sql`select id, title from learning_paths`) as unknown as { id: string; title: string }[])
    : [];
  const titreParcours = new Map(paths.map((p) => [p.id, p.title]));

  // PARITÉ DES LANGUES — une leçon existe par CONCEPT, dans chaque
  // langue. Cette vue dit, concept par concept, ce qui est publié, ce
  // qui attend, et ce qui manque : c'est elle qui permet de dire « cette
  // leçon-là est à refaire » sans gérer deux catalogues séparés.
  type LigneParite = {
    concept: string;
    titre: string;
    parcours: string;
    langues: Record<string, "publie" | "attente" | "rejete" | null>;
  };
  const lecons = sql
    ? ((await sql`
        select concept_key, locale, title, path_id,
               jsonb_array_length(coalesce(steps, '[]'::jsonb)) as n_steps,
               (select count(*) from jsonb_array_elements(coalesce(steps, '[]'::jsonb)) e
                 where e->>'type' in ('build_prompt','sort_order','fill_blank')) as n_jeux
        from lessons where concept_key is not null
        order by concept_key`) as unknown as {
        concept_key: string; locale: string; title: string; path_id: string;
        n_steps: number; n_jeux: number;
      }[])
    : [];

  const parite = new Map<string, LigneParite>();
  for (const l of lecons) {
    const ligne = parite.get(l.concept_key) ?? {
      concept: l.concept_key,
      titre: l.title,
      parcours: l.path_id.replace(/-fr$/, ""),
      langues: {},
    };
    // Le titre de référence est l'anglais (langue source du catalogue).
    if (l.locale === "en") ligne.titre = l.title;
    // Une leçon publiée SANS mini-jeu reste à enrichir : on ne la compte
    // pas comme faite, sinon la parité mentirait.
    ligne.langues[l.locale] = Number(l.n_jeux) >= 2 ? "publie" : "attente";
    parite.set(l.concept_key, ligne);
  }
  for (const d of (drafts ?? []).filter((x) => x.concept_key)) {
    const ligne = parite.get(d.concept_key!);
    if (!ligne) continue;
    if (ligne.langues[d.locale] === "publie") continue;
    ligne.langues[d.locale] =
      d.status === "qa_rejected" ? "rejete" : d.status === "published" ? "publie" : "attente";
  }
  const lignesParite = [...parite.values()].sort((a, b) => a.concept.localeCompare(b.concept));
  // « En défaut » = une langue absente, ou publiée sans mini-jeu. C'est
  // la seule chose sur laquelle un humain peut agir dans ce tableau.
  const enDefaut = lignesParite.filter(
    (l) => (l.langues.en ?? "absent") !== "publie" || (l.langues.fr ?? "absent") !== "publie",
  );
  const completes = lignesParite.filter(
    (l) => l.langues.en === "publie" && l.langues.fr === "publie",
  ).length;

  const rows = drafts ?? [];
  const aValider = rows.filter((d) => d.status === "qa_ok");
  const approuves = rows.filter((d) => d.status === "approved");
  const rejetes = rows.filter((d) => d.status === "qa_rejected");
  const publies = rows.filter((d) => d.status === "published");

  return (
    <>
      <p className="eyebrow">Pipeline contenu · PromptLandia</p>
      <h1>Contenu généré</h1>
      <p className="meta">
        L&apos;IA rédige EN AMONT (<code>contenu/</code>), le QA automatique trie (règles code +
        contre-lecture IA, verdict par code), <b>tu valides ici</b> — la publication insère dans{" "}
        <code>lessons</code>. Jamais de contenu non validé chez l&apos;enfant.
      </p>

      {fait === "approuve" && <div className="toast ok" role="status">Brouillon approuvé — publiable.</div>}
      {fait === "rejete" && <div className="toast ok" role="status">Brouillon rejeté.</div>}
      {fait === "approuve_lot" && (
        <div className="toast ok" role="status">{n ?? "0"} brouillon(s) approuvé(s) — publiables.</div>
      )}
      {fait === "publie" && (
        <div className="toast ok" role="status">
          {n ?? "0"} leçon(s) publiée(s) dans PromptLandia.
        </div>
      )}

      {drafts === null && (
        <div className="notice">
          Base PromptLandia non configurée (<code>PROMPTLANDIA_DATABASE_URL</code> absent).
        </div>
      )}

      {lignesParite.length > 0 && (
        <>
          <h2 className="group-title">
            Parité des langues{" "}
            <span className="count">
              ({completes}/{lignesParite.length} concepts complets EN + FR)
            </span>
          </h2>
          <p className="hint">
            Une leçon = un concept, deux langues. « à enrichir » = publiée mais
            sans mini-jeux. Corriger un concept, c&apos;est corriger la paire.
          </p>
          {/* SEULS LES CONCEPTS EN DÉFAUT S'AFFICHENT.
              Les cinquante s'affichaient d'affilée, tous « jouable ·
              jouable » : cinquante cartes qui répètent que tout va bien,
              et dix écrans de téléphone à traverser pour s'en assurer.
              Ici comme sur l'accueil, le silence vaut « rien à
              signaler » — et le jour où une paire se casse, elle est
              seule à l'écran au lieu d'être noyée dans les autres. */}
          {enDefaut.length === 0 ? (
            <p className="empty">
              Les {lignesParite.length} concepts sont complets et jouables dans les deux
              langues. Rien à corriger.
            </p>
          ) : (
            <div className="table-parite">
              {enDefaut.map((l) => (
                <div className="ligne-parite" key={l.concept}>
                  <code className="id">{l.concept}</code>
                  <b>{l.titre}</b>
                  {(["en", "fr"] as const).map((lang) => (
                    <span key={lang} className={`badge ${ETAT_CLASSE[l.langues[lang] ?? "absent"]}`}>
                      {lang.toUpperCase()} · {ETAT_LABEL[l.langues[lang] ?? "absent"]}
                    </span>
                  ))}
                </div>
              ))}
            </div>
          )}
          {enDefaut.length > 0 && (
            <details className="folded">
              <summary>Les {lignesParite.length - enDefaut.length} concepts complets</summary>
              <div className="table-parite">
                {lignesParite
                  .filter((l) => !enDefaut.includes(l))
                  .map((l) => (
                    <div className="ligne-parite" key={l.concept}>
                      <code className="id">{l.concept}</code>
                      <b>{l.titre}</b>
                    </div>
                  ))}
              </div>
            </details>
          )}
        </>
      )}

      {approuves.length > 0 && (
        <>
          <h2 className="group-title">
            Approuvés — prêts à publier <span className="count">({approuves.length})</span>
          </h2>
          <form action={publierApprouves}>
            <button className="primary" type="submit">
              Publier les approuvés ({approuves.length})
            </button>
          </form>
          {approuves.map((d) => (
            <DraftCard key={d.id} draft={d} pathTitle={titreParcours.get(d.path_id) ?? "?"} />
          ))}
        </>
      )}

      <h2 className="group-title">
        QA OK — à valider <span className="count">({aValider.length})</span>
      </h2>
      {aValider.length > 1 && (
        <form action={approuverTousQaOk} className="ligne-actions">
          <button className="primary" type="submit">
            Tout approuver ({aValider.length})
          </button>
          <span className="id">
            n&apos;approuve que des brouillons DÉJÀ passés par le QA automatique
          </span>
        </form>
      )}

      {drafts !== null && aValider.length === 0 && (
        <p className="empty">
          Rien à valider — générer : <code>node contenu/index.mjs --path lp-X --count N</code>.
        </p>
      )}
      {aValider.map((d) => (
        <DraftCard key={d.id} draft={d} pathTitle={titreParcours.get(d.path_id) ?? "?"} />
      ))}

      {rejetes.length > 0 && (
        <details className="folded">
          <summary>Rejetés par le QA ou l&apos;humain ({rejetes.length})</summary>
          {rejetes.map((d) => (
            <DraftCard key={d.id} draft={d} pathTitle={titreParcours.get(d.path_id) ?? "?"} />
          ))}
        </details>
      )}
      {publies.length > 0 && (
        <details className="folded">
          <summary>Publiés ({publies.length})</summary>
          {publies.map((d) => (
            <DraftCard key={d.id} draft={d} pathTitle={titreParcours.get(d.path_id) ?? "?"} />
          ))}
        </details>
      )}
    </>
  );
}
