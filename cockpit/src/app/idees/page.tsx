import { desc, eq } from "drizzle-orm";
import Link from "next/link";
import { getDb, schema } from "@/db";
import { ajouterIdee, trierIdee, retenirMalgreLeVerdict } from "./actions";
import { queFaire, naturePivot, CALIBRATION_COURANTE, BRUIT_DU_GATE, type DossierGate, type Verdict } from "@/lib/que-faire";
import { Terme } from "@/components/terme";

export const dynamic = "force-dynamic";

type Metrics = {
  installs?: number;
  note?: number;
  avis?: number;
  genre?: string;
  pays?: string;
  manuelle?: boolean;
  ecartee?: { motif: string; le: string };
  retenue_malgre_verdict?: { raison: string; le: string };
  plaintes?: { note: number; extrait: string }[];
};

type Idea = typeof schema.ideas.$inferSelect;
type Report = typeof schema.viabilityReports.$inferSelect;
type Row = { idea: Idea; report: Report | null };

const STATUT_LABEL: Record<string, string> = {
  nouvelle: "Nouvelle",
  a_analyser: "À analyser",
  ecartee: "Écartée",
  retenue: "Retenue",
};
const BADGE_CLASS: Record<string, string> = {
  nouvelle: "a_valider",
  a_analyser: "a_valider",
  ecartee: "refusee",
  retenue: "validee",
};

/**
 * @param compact Retire le résumé long et les plaintes dépliables.
 *   Réservé aux PIVOTS : ils demandent bien une décision — donc ils
 *   gardent leur consigne et leurs boutons — mais ils sont neuf, et neuf
 *   cartes pleines rendaient de nouveau la page longue de huit écrans.
 *   Le détail complet est à un tap, dans le dossier.
 */
function IdeaCard({ idea, report, compact }: Row & { compact?: boolean }) {
  const m = idea.metrics as Metrics;
  const dossier = report?.dossier as
    | (DossierGate & { archetype?: { archetype?: string; potentiel_percee_0_100?: number } })
    | undefined;
  const archetype = dossier?.archetype;
  // LA CONSIGNE, PAS SEULEMENT LE VERDICT. « PIVOT 33% » est un jugement
  // sans suite : il dit où en est le dossier, jamais ce qu'on en fait.
  const consigne = report
    ? queFaire(report.verdict as Verdict, dossier, CALIBRATION_COURANTE)
    : null;
  return (
    <div className="card decision">
      <div className="head">
        <span className="badge decidee">{m.manuelle ? "manuelle" : idea.score}</span>
        {m.manuelle ? (
          <b>{idea.titre}</b>
        ) : (
          <b>
            <a
              href={`https://play.google.com/store/apps/details?id=${idea.appRef}`}
              target="_blank"
              rel="noreferrer"
            >
              {idea.titre}
            </a>
          </b>
        )}
        <span className="id">{idea.categorie}</span>
        <span className={`badge ${BADGE_CLASS[idea.status]}`}>{STATUT_LABEL[idea.status]}</span>
        {report && (
          <Link href={`/viabilite/${encodeURIComponent(idea.id)}`}>
            <span
              className={`badge ${
                report.verdict === "go" ? "validee" : report.verdict === "kill" ? "refusee" : "a_valider"
              }`}
            >
              {/* LA MARGE COLLE AU CHIFFRE, et pas seulement en tête de
                  page : un avertissement se lit une fois puis s'oublie,
                  alors qu'un « ±5 » accolé rappelle à chaque lecture que
                  60 et 64 ne se départagent pas. */}
              dossier : {report.verdict.toUpperCase()} {report.probability}
              <span className="marge"> ±{BRUIT_DU_GATE.ecartType}</span>
            </span>
          </Link>
        )}
        {archetype?.archetype && (
          <span className="id">
            {archetype.archetype} · percée {archetype.potentiel_percee_0_100 ?? "?"}/100
          </span>
        )}
        {report && consigne?.calibrationPerimee && (
          <span className="badge a_valider">
            <Terme mot="calibration">calibration</Terme> périmée
          </span>
        )}
        {!report && idea.status === "a_analyser" && (
          <span className="id">analyse en attente (cron horaire)</span>
        )}
      </div>
      {(idea.metrics as Metrics)?.retenue_malgre_verdict && (
        <div className="retenue">
          <b>Retenu par décision humaine, malgré le verdict</b>
          <span>« {(idea.metrics as Metrics).retenue_malgre_verdict!.raison} »</span>
          <em>le {(idea.metrics as Metrics).retenue_malgre_verdict!.le}</em>
        </div>
      )}
      {consigne && (
        <div className="consigne">
          <b>{consigne.action}</b>
          <span>{consigne.parceQue}</span>
          {consigne.atout && !consigne.calibrationPerimee && (
            <em>
              Point fort : {consigne.atout.dimension} à {consigne.atout.score}/100
            </em>
          )}
          {/* LE GESTE QUE LA CONSIGNE NOMME, à portée de pouce.
              « Reprendre la distribution, ou écarter » nommait l'action
              mais obligeait à ouvrir le dossier pour l'exécuter : la
              boucle restait ouverte là où la décision se prend.
              PAS pour un « go » : retenir une idée engage des semaines et
              de l'argent, et cela mérite d'ouvrir le dossier — la règle
              du dépôt veut que l'humain valide l'argent, pas qu'il tape
              dessus au passage. */}
          {/* PASSER OUTRE — offert sur un pivot, jamais sur un kill.
              Un kill s'appuie sur un fait bloquant prouvé (règle de store
              violée, marché mort) : passer outre reviendrait à ignorer un
              fait. Un pivot dit « viable À CONDITION DE » — c'est un
              jugement sur un angle, et le propriétaire peut avoir raison
              contre lui : il connaît des atouts que le dossier ignore. */}
          {report?.verdict === "pivot" && !consigne.calibrationPerimee && (
            <details className="passer-outre">
              <summary>J&apos;y crois quand même — retenir ce dossier</summary>
              <p className="hint">
                Le gate argumente, vous validez l&apos;argent. La raison est
                obligatoire : dans six mois, face à une app qui marche ou qui échoue,
                c&apos;est la seule chose qui dira si l&apos;intuition valait mieux que
                la mesure.
              </p>
              <form action={retenirMalgreLeVerdict} className="costform">
                <label>
                  Pourquoi vous y croyez
                  <input
                    name="raison"
                    required
                    minLength={10}
                    maxLength={600}
                    placeholder="ex. le besoin existe, je le vis moi-même ; je sais activer le canal"
                  />
                </label>
                <button className="primary" type="submit">
                  Retenir malgré le verdict
                </button>
              </form>
            </details>
          )}
          {report?.verdict === "pivot" && !consigne.calibrationPerimee && (
            <form action={trierIdee} className="geste">
              <input type="hidden" name="id" value={idea.id} />
              {/* LE MOTIF EST PRÉ-REMPLI par ce que le dossier a déjà
                  trouvé : le maillon le plus faible. Un champ vide serait
                  laissé vide neuf fois sur dix — et c'est justement dans
                  trois mois, quand une idée voisine remontera au radar,
                  qu'on voudra savoir pourquoi celle-ci a été écartée. */}
              <input
                name="motif"
                maxLength={300}
                defaultValue={
                  consigne.maillonFaible
                    ? `${consigne.maillonFaible.dimension} à ${consigne.maillonFaible.score}/100`
                    : ""
                }
                aria-label="Pourquoi on écarte"
                placeholder="Pourquoi on écarte"
              />
              <button className="subtle" name="statut" value="ecartee" type="submit">
                Écarter
              </button>
              <Link href={`/viabilite/${encodeURIComponent(idea.id)}`}>
                Lire ce qui bloque →
              </Link>
            </form>
          )}
        </div>
      )}
      {!compact && (
      <p className="detail">
        {idea.resume} {m.genre ? `· ${m.genre}` : ""}
        {m.manuelle ? "" : ` · marché ${m.pays ?? "?"}`}
      </p>
      )}
      {!compact && (m.plaintes ?? []).length > 0 && (
        <details>
          <summary>Plaintes récentes (avis 1-3★, extraits)</summary>
          <ul>
            {(m.plaintes ?? []).map((p, i) => (
              <li key={i}>
                <span className="id">{p.note}★</span> {p.extrait}
              </li>
            ))}
          </ul>
        </details>
      )}
      <form action={trierIdee}>
        <input type="hidden" name="id" value={idea.id} />
        {idea.status !== "a_analyser" && idea.status !== "retenue" && (
          <button className="primary" name="statut" value="a_analyser" type="submit">
            → Gate de viabilité
          </button>
        )}
        {idea.status !== "ecartee" && (
          <button className="subtle" name="statut" value="ecartee" type="submit">
            Écarter
          </button>
        )}
        {idea.status !== "nouvelle" && (
          <button name="statut" value="nouvelle" type="submit">
            Remettre en file
          </button>
        )}
      </form>
    </div>
  );
}

/**
 * LA FILE DU RADAR SE LIT EN LIGNES, PAS EN CARTES.
 *
 * Mesuré le 31/08 : la page faisait 35 ÉCRANS de haut sur un téléphone,
 * parce que 98 idées jamais triées s'y affichaient en cartes pleines —
 * badges, résumé, plaintes dépliables, trois boutons chacune. Or ces
 * idées n'attendent RIEN de personne : le gate les juge tout seul,
 * toutes les heures. Leur donner la même surface qu'un dossier prêt à
 * trancher, c'est noyer la seule chose qui demandait une décision.
 *
 * Une ligne suffit à ce qu'on en fait vraiment : reconnaître un titre,
 * lire un score, et parfois pousser une idée devant le gate.
 */
function LigneIdee({ idea }: { idea: Idea }) {
  const m = idea.metrics as Metrics;
  const ecartee = m.ecartee;
  return (
    <li className="ligne-idee">
      <span className="sc">{m.manuelle ? "·" : idea.score}</span>
      <span className="ti">
        {m.manuelle ? (
          idea.titre
        ) : (
          <a
            href={`https://play.google.com/store/apps/details?id=${idea.appRef}`}
            target="_blank"
            rel="noreferrer"
          >
            {idea.titre}
          </a>
        )}
        <em>
          {idea.categorie}
          {/* Le motif là où la question se pose : en relisant la liste
              des écartées, six mois plus tard. */}
          {ecartee?.motif && ` · écartée le ${ecartee.le} — ${ecartee.motif}`}
        </em>
      </span>
      <form action={trierIdee}>
        <input type="hidden" name="id" value={idea.id} />
        <button className="primary" name="statut" value="a_analyser" type="submit" title="Envoyer au gate de viabilité">
          → Gate
        </button>
      </form>
    </li>
  );
}

export default async function IdeesPage({
  searchParams,
}: {
  searchParams: Promise<{ fait?: string }>;
}) {
  const { fait } = await searchParams;
  const db = getDb();
  const raw = db
    ? await db
        .select()
        .from(schema.ideas)
        .leftJoin(schema.viabilityReports, eq(schema.viabilityReports.ideaId, schema.ideas.id))
        .orderBy(desc(schema.ideas.score))
        .limit(150)
    : null;

  const rows: Row[] = (raw ?? []).map((r) => ({ idea: r.ideas, report: r.viability_reports }));
  const actives = rows.filter((r) => r.idea.status !== "ecartee");
  const percee = (r: Row) =>
    ((r.report?.dossier as { archetype?: { potentiel_percee_0_100?: number } } | undefined)
      ?.archetype?.potentiel_percee_0_100 ?? 0);
  // GO en tête (triés par potentiel de percée — la fonction objectif),
  // puis pivots, puis la file au gate, puis les nouvelles par score.
  const gos = actives.filter((r) => r.report?.verdict === "go").sort((a, b) => percee(b) - percee(a));
  // DEUX FAMILLES DE PIVOTS, et les mélanger rendait la liste illisible :
  // trente dossiers « à reprendre ou écarter » ne se traitent pas, ils se
  // subissent. Le test est simulable — si on remontait la note la plus
  // basse au niveau des autres, le dossier passerait-il go ? Six oui,
  // vingt-quatre non.
  const tousPivots = actives.filter((r) => r.report?.verdict === "pivot");
  const estActionnable = (r: Row) =>
    naturePivot(
      (r.report?.dossier as DossierGate | undefined)?.critiques ?? [],
      (r.report?.dossier as DossierGate | undefined)?.donnees?.nb_plaintes_analysees ?? 0,
    ).nature === "actionnable";
  const pivots = tousPivots.filter(estActionnable).sort((a, b) => percee(b) - percee(a));
  const enVeille = tousPivots
    .filter((r) => !estActionnable(r))
    .sort((a, b) => (b.report?.probability ?? 0) - (a.report?.probability ?? 0));
  const auGate = actives.filter((r) => !r.report && r.idea.status === "a_analyser");
  const kills = actives.filter((r) => r.report?.verdict === "kill");
  const nouvelles = actives.filter((r) => !r.report && r.idea.status !== "a_analyser");
  const ecartees = rows.filter((r) => r.idea.status === "ecartee");

  return (
    <>
      <p className="eyebrow">Étage 0 · Radar</p>
      <h1>Idées</h1>
      <p className="meta">
        Détections du radar (scoring par code) et intuitions manuelles — même file, même
        gate. Aucune app ne se construit sans verdict <Terme mot="go"><code>go</code></Terme>{" "}
        retenu par un humain. Un <Terme mot="pivot">pivot</Terme> dit ce qui manque ; un{" "}
        <Terme mot="kill">kill</Terme> est un succès.
      </p>

      {fait === "ajout" && <div className="toast ok" role="status">Idée ajoutée à la file.</div>}
      {fait === "relance" && (
        <div className="toast ok" role="status">Analyse relancée — nouveau dossier dans l&apos;heure.</div>
      )}
      {fait && fait !== "ajout" && fait !== "relance" && (
        <div className="toast ok" role="status">Idée triée.</div>
      )}

      <details className="card manual-idea">
        <summary>+ Ajouter une idée à la main</summary>
        <form action={ajouterIdee} className="costform">
          <label>
            Titre
            <input name="titre" required maxLength={120} placeholder="ex. App de révision du Code pour ados" />
          </label>
          <label>
            Catégorie
            <input name="categorie" maxLength={40} placeholder="EDUCATION, JEU, FORMATION…" />
          </label>
          <label>
            Pourquoi (notes)
            <input name="notes" maxLength={600} placeholder="l'intuition, la douleur observée…" />
          </label>
          <button className="primary" type="submit">Ajouter à la file</button>
        </form>
      </details>

      {/* LE POURCENTAGE A UNE MARGE, et le taire serait mentir par
          omission. Trois analyses du même dossier ont rendu 52, 56 et 45 :
          afficher « 64 % » à côté de « 60 % » sans le dire laisserait
          croire à un classement qui n'existe pas. */}
      <p className="hint">
        Les pourcentages portent une marge de ±{BRUIT_DU_GATE.ecartType} points (mesurée
        sur {BRUIT_DU_GATE.passages} analyses du même dossier). Deux dossiers séparés par
        moins de {BRUIT_DU_GATE.ecartSignificatif} points ne sont pas départagés — les
        comparer serait lire du hasard.
      </p>

      {raw === null && (
        <div className="notice">Base non configurée (<code>DATABASE_URL</code> absent).</div>
      )}

      {gos.length > 0 && (
        <>
          <h2 className="group-title">
            🟢 <Terme mot="go">GO</Terme> — prêts pour ta décision{" "}
            <span className="count">({gos.length})</span>
          </h2>
          {gos.map((r) => <IdeaCard key={r.idea.id} {...r} />)}
        </>
      )}

      {pivots.length > 0 && (
        <>
          <h2 className="group-title">
            À <Terme mot="pivot">pivoter</Terme> — une seule chose à corriger{" "}
            <span className="count">({pivots.length})</span>
          </h2>
          {/* LES CINQ MEILLEURS EN CARTES, le reste replié.
              Mesuré le 02/09 : le gate a produit 19 pivots en une nuit et
              la page est repassée à douze écrans de téléphone. Plus le
              gate travaillait, moins on pouvait le lire — un comble.
              Dix-neuf pivots ne se traitent pas dans la journée : c'est un
              stock, pas une file. On montre ceux qui ont le plus de
              chances d'aboutir (tri par potentiel de percée), et le reste
              reste à un tap. */}
          {/* Plus besoin de borner à cinq : le tri actionnable/veille a
              ramené ce groupe de trente à six. C'est le bon nombre — on
              peut les lire tous, et chacun dit ce qu'il faut corriger. */}
          {pivots.map((r) => <IdeaCard key={r.idea.id} {...r} compact />)}
        </>
      )}

      {enVeille.length > 0 && (
        <details className="folded">
          <summary>
            En veille ({enVeille.length}) — corriger le point faible ne suffirait pas
          </summary>
          <p className="hint">
            Ces dossiers ne sont pas mauvais : ils n&apos;ont simplement pas de point
            d&apos;appui aujourd&apos;hui. Remonter leur note la plus basse au niveau des
            autres ne les ferait pas passer en <Terme mot="go">go</Terme> — ils attendent
            un changement de contexte, pas un effort.
          </p>
          <ul className="lignes-idees">
            {enVeille.map((r) => <LigneIdee key={r.idea.id} idea={r.idea} />)}
          </ul>
        </details>
      )}

      {auGate.length > 0 && (
        <>
          <h2 className="group-title">
            Au gate <span className="count">({auGate.length} — une analyse par heure)</span>
          </h2>
          {auGate.map((r) => <IdeaCard key={r.idea.id} {...r} />)}
        </>
      )}

      {/* REPLIÉE PAR DÉFAUT. Ce n'est pas de la coquetterie : rien
          là-dedans n'attend un humain, et c'est ce qui rendait la page
          illisible. Le compte reste visible sans l'ouvrir. */}
      {raw !== null && nouvelles.length === 0 ? (
        <>
          <h2 className="group-title">File du radar <span className="count">(0)</span></h2>
          <p className="empty">File vide — le radar réapprovisionne chaque matin (05:30 UTC).</p>
        </>
      ) : (
        <details className="folded">
          <summary>
            File du radar ({nouvelles.length}) — le gate en juge une par heure, rien à faire
          </summary>
          <ul className="lignes-idees">
            {nouvelles.map((r) => <LigneIdee key={r.idea.id} idea={r.idea} />)}
          </ul>
        </details>
      )}

      {kills.length > 0 && (
        <details className="folded">
          <summary>Kills du gate ({kills.length}) — 4 semaines économisées à chaque fois</summary>
          {kills.map((r) => <IdeaCard key={r.idea.id} {...r} />)}
        </details>
      )}
      {ecartees.length > 0 && (
        <details className="folded">
          <summary>Écartées à la main ({ecartees.length})</summary>
          <ul className="lignes-idees">
            {ecartees.map((r) => <LigneIdee key={r.idea.id} idea={r.idea} />)}
          </ul>
        </details>
      )}
    </>
  );
}
