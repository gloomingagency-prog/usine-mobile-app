import Link from "next/link";
import { desc } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { santeDuGate, ceQuiEstCasse, ageLisible } from "@/lib/tableau-bord";
import { Terme } from "@/components/terme";
import { BRUIT_DU_GATE } from "@/lib/que-faire";

export const dynamic = "force-dynamic";

// SANTÉ DE L'USINE — les instruments au même endroit.
//
// Ils existaient tous, éparpillés : la calibration du gate dans un
// terminal, celle du QA dans un autre, la fraîcheur des captures sur la
// fiche d'une app, les automatisations sur /statut. Personne ne les
// consulte tous, donc personne ne sait si l'usine mesure encore juste.
//
// La question à laquelle cette page répond tient en une phrase : EST-CE
// QUE LES JUGES TRIENT ENCORE ? C'est la seule panne qui ne se voit pas
// toute seule — un gate cassé rend des verdicts d'apparence normale, et
// il a fallu quatorze dossiers pour s'en apercevoir.
//
// Ce qui NE peut pas être calculé ici est dit comme tel plutôt que
// deviné : la calibration du QA vit dans une autre base et se lance en
// ligne de commande. Un tableau qui invente ce qu'il ne sait pas est
// pire qu'un tableau incomplet.

type Etat = "ok" | "alerte" | "inconnu";

function Pastille({ etat }: { etat: Etat }) {
  const signe = etat === "ok" ? "✓" : etat === "alerte" ? "✗" : "?";
  return (
    <span className={`pastille ${etat}`} aria-hidden>
      {signe}
    </span>
  );
}

export default async function SantePage() {
  const db = getDb();
  const [gate, pannes] = await Promise.all([santeDuGate(), ceQuiEstCasse()]);

  const traces = db
    ? (
        await db
          .select()
          .from(schema.cronHeartbeats)
          .orderBy(desc(schema.cronHeartbeats.startedAt))
          .limit(300)
      ).filter((h) => h.job.startsWith("captures-"))
    : [];

  return (
    <>
      <p className="eyebrow">Santé de l&apos;usine · les instruments</p>
      <h1>Est-ce que ça mesure encore juste ?</h1>
      <p className="meta">
        Une panne d&apos;automatisation se voit : le travail s&apos;arrête. Une panne de
        JUGEMENT ne se voit pas — un juge déréglé rend des verdicts d&apos;apparence
        normale. Il a fallu quatorze dossiers pour s&apos;en apercevoir une fois.
      </p>
      {/* CHAQUE MESURE PORTE SA DATE. Un « ✓ il sépare » calculé sur des
          dossiers vieux de trois semaines ne dit rien de ce matin : on
          lirait une photo en croyant regarder par la fenêtre. */}
      <p className="meta">
        Mesures calculées à l&apos;affichage, sur les données ci-dessous. Ce qui les
        date, c&apos;est l&apos;âge des dossiers — pas celui de la page.
      </p>

      <h2>Les juges</h2>
      <ul className="sante">
        <li>
          <Pastille etat={!gate ? "inconnu" : gate.discrimine ? "ok" : "alerte"} />
          <span>
            <b>
              Gate de viabilité — <Terme mot="calibration">calibration</Terme>
            </b>
            {gate ? (
              <em>
                {gate.dossiers} dossiers · note la plus haute {gate.noteMax}/100 ·
                amplitude {gate.amplitude} · {Math.round(gate.partGo * 100)} % de{" "}
                <Terme mot="go">go</Terme>
                {gate.discrimine
                  ? " — il sépare."
                  : " — il ne sépare plus : réancrer l’échelle, pas déplacer le seuil."}
                {gate.dernierDossier && (
                  <>
                    {" "}
                    Dernier dossier jugé {ageLisible(gate.dernierDossier)}
                    {Date.now() - gate.dernierDossier.getTime() > 3 * 86400000
                      ? " — la mesure vieillit : elle ne dit plus rien de ce matin."
                      : "."}
                  </>
                )}
              </em>
            ) : (
              <em>Pas assez de dossiers pour juger la calibration.</em>
            )}
          </span>
        </li>
        <li>
          {/* LE BRUIT DU JUGE — la mesure qui manquait le plus.
              Un verdict affiché à l'unité près suggère une précision que
              trois passages du même dossier démentent. Sans ce chiffre,
              on classe des idées sur du hasard en croyant les comparer. */}
          <Pastille etat={BRUIT_DU_GATE.ecartType <= 6 ? "ok" : "alerte"} />
          <span>
            <b>Gate de viabilité — bruit de mesure</b>
            <em>
              Écart-type <b>{BRUIT_DU_GATE.ecartType} points</b> sur{" "}
              {BRUIT_DU_GATE.passages} analyses du même dossier (mesuré le{" "}
              {BRUIT_DU_GATE.mesureLe}, <code>--variance</code>). Deux dossiers séparés
              par moins de {BRUIT_DU_GATE.ecartSignificatif} points ne sont PAS classés.
              Les deux <Terme mot="go">go</Terme> à 64 % et les meilleurs pivots à 60 %
              tiennent dans cet écart : leur différence est une question de tirage.
            </em>
          </span>
        </li>
        <li>
          {/* PAS DE FAUSSE CERTITUDE : le QA note dans la base de l'app,
              pas dans celle du cockpit, et son verdict dépend de natures
              déclarées en code. Le calculer ici demanderait de dupliquer
              cette déclaration — donc de la faire diverger. */}
          <Pastille etat="inconnu" />
          <span>
            <b>QA de contenu — calibration</b>
            <em>
              Mesuré hors du cockpit : <code>node contenu/calibration.mjs</code>.
              Dernier relevé le <b>02/09/2026</b> — une dimension trie (
              <code>jeux</code>), six sont des{" "}
              <Terme mot="garde-fou">garde-fous</Terme> dont un actif. Cette date est
              écrite à la main : elle vieillit toute seule, et c&apos;est voulu — un
              constat non redaté cesse d&apos;être un constat.
            </em>
          </span>
        </li>
      </ul>

      <h2>Les automatisations</h2>
      <ul className="sante">
        {pannes.length === 0 ? (
          <li>
            <Pastille etat="ok" />
            <span>
              <b>Aucune automatisation muette</b>
              <em>
                Le détail par tâche est sur <Link href="/statut">la page de statut</Link>.
              </em>
            </span>
          </li>
        ) : (
          pannes.map((p) => (
            <li key={p.quoi}>
              <Pastille etat="alerte" />
              <span>
                <b>{p.quoi}</b>
                <em>
                  {p.gravite === "erreur" ? "en erreur" : "aucun signe de vie"}, {p.depuis}
                </em>
              </span>
            </li>
          ))
        )}
      </ul>

      <h2>Les artefacts</h2>
      <ul className="sante">
        {traces.length === 0 ? (
          <li>
            <Pastille etat="inconnu" />
            <span>
              <b>Captures de fiche</b>
              <em>Jamais tracées — elles s’enregistrent à chaque série réussie.</em>
            </span>
          </li>
        ) : (
          traces.map((t) => (
            <li key={t.id}>
              <Pastille etat="ok" />
              <span>
                <b>Captures {t.job.replace("captures-", "").toUpperCase()}</b>
                <em>
                  {t.note} · {ageLisible(t.finishedAt ?? t.startedAt)}
                </em>
              </span>
            </li>
          ))
        )}
      </ul>

      <p className="meta">
        Les garde-fous du dépôt se lancent en une commande :{" "}
        <code>./verifier.sh --tout</code>. Ils tournent aussi à chaque{" "}
        <code>git push</code>, pour la partie qui n&apos;interroge aucun service.
      </p>
    </>
  );
}
