import Link from "next/link";
import { ceQuiAttend, ceQuiEstCasse, reperes, santeDuGate, ceQuiAvanceSeul, decisionsARelire, ageLisible } from "@/lib/tableau-bord";
import { termeDe } from "@/lib/lexique";
import { Terme } from "@/components/terme";

export const dynamic = "force-dynamic";

// L'ACCUEIL RÉPOND À TROIS QUESTIONS, DANS CET ORDRE :
// qu'est-ce qui m'attend, qu'est-ce qui est cassé, où en est-on.
//
// Il en posait une quatrième — « quelle est la thèse stratégique du
// projet ? » — et y répondait sur six écrans de téléphone, datés du
// 10 août, sans une donnée vivante hormis un total de coûts en bas de
// page. Ce texte n'est pas perdu : les documents complets vivent dans
// docs/planning/ et sont rendus par la rubrique Docs, en plus détaillé.
// L'accueil en était un doublon figé, que personne ne relit et que
// personne ne met à jour.
//
// RÈGLE TENUE ICI : le silence vaut « rien à faire ». Une section qui
// n'a rien à dire ne s'affiche pas. Un accueil qui montre toujours les
// mêmes huit blocs n'apprend rien à celui qui l'ouvre trois fois par
// jour — et c'est très exactement ce qui le rend illisible.

function euros(cents: number) {
  return (cents / 100).toLocaleString("fr-FR", { style: "currency", currency: "EUR" });
}

export default async function AccueilPage() {
  const [attentes, pannes, r, gate, automatismes] = await Promise.all([
    ceQuiAttend(),
    ceQuiEstCasse(),
    reperes(),
    santeDuGate(),
    ceQuiAvanceSeul(),
  ]);
  const aRelire = await decisionsARelire();

  return (
    <>
      <p className="eyebrow">Cockpit · pilotage du portefeuille</p>
      <h1>Ce qui attend</h1>

      {/* CE QUI EST CASSÉ PASSE DEVANT LE RESTE. Une panne de cron ne
          se rattrape pas : les heures perdues le sont. Elle ne s'affiche
          que s'il y en a une — sinon la section disparaît, et son
          absence est l'information. */}
      {pannes.length > 0 && (
        <div className="alerte" role="alert">
          <b>
            {pannes.length === 1 ? "Une automatisation muette" : `${pannes.length} automatisations en défaut`}
          </b>
          <ul>
            {pannes.map((p) => (
              <li key={p.quoi}>
                <code>{p.quoi}</code> —{" "}
                {p.gravite === "erreur" ? "en erreur" : "aucun signe de vie"}, {p.depuis}
              </li>
            ))}
          </ul>
          <Link href="/statut">Voir le détail →</Link>
        </div>
      )}

      {/* RIEN À FAIRE N'EST PAS RIEN À DIRE.
          L'état vide affichait un paragraphe gris. C'est pourtant le
          moment où le cockpit en sait le plus : ce qui tourne, à quelle
          cadence, combien de temps la file tiendra. Un outil qui répond
          « vide » quand tout va bien apprend qu'il n'y a rien à y
          chercher — et on cesse de l'ouvrir. */}
      {/* LES DÉCISIONS PRISES CONTRE LE GATE reviennent au bout d'un mois.
          Une intuition ne devient un apprentissage que si on la relit à
          froid : sans ce retour, la prochaine décision se prendra avec la
          même incertitude que celle-ci. */}
      {aRelire.map((d) => (
        <div key={d.id} className="a-relire">
          <b>Décision prise il y a {d.jours} jours — où en est-on ?</b>
          <span>{d.titre}</span>
          <em>« {d.raison.slice(0, 220)} »</em>
          <Link href="/idees">Revoir le dossier →</Link>
        </div>
      ))}

      {attentes.length === 0 ? (
        <div className="au-repos">
          <p className="titre">Rien n&apos;attend de décision.</p>
          <p className="meta">
            Ce n&apos;est pas un creux : c&apos;est l&apos;usine qui travaille sans vous.
          </p>
          {automatismes.length > 0 && (
            <ul>
              {automatismes.map((a) => (
                <li key={a.quoi}>
                  <b>{a.quoi}</b>
                  <span>{a.quand}</span>
                  {a.reste && <em>{a.reste}</em>}
                </li>
              ))}
            </ul>
          )}
          <p className="meta">
            Revenez quand le gate aura rendu un <Terme mot="go">go</Terme> — ou plus tôt
            si une <Link href="/statut">automatisation</Link> se tait.
          </p>
        </div>
      ) : (
        <ul className="attentes">
          {attentes.map((a) => (
            <li key={a.quoi}>
              <Link href={a.lien}>
                <span className="nb">{a.combien}</span>
                <span className="txt">
                  {/* Le libellé porte souvent un mot de métier — « pivot »,
                      « go », « calibration ». La définition arrive au
                      survol, sans transformer la ligne en leçon. */}
                  <b title={termeDe(a.quoi)?.definition}>{a.quoi}</b>
                  {a.precision && <em>{a.precision}</em>}
                </span>
                <span className="fleche" aria-hidden>
                  →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {/* OÙ EN EST-ON — quatre chiffres, pas un de plus. Un repère sert à
          se situer d'un regard ; au-delà de quatre, on ne les lit plus,
          on les survole. */}
      {r && (
        <>
          <h2>Où en est-on</h2>
          <div className="reperes">
            <div>
              <b>{r.appsEnCours}</b>
              <span>app{r.appsEnCours > 1 ? "s" : ""} au portefeuille</span>
            </div>
            <div>
              <b>{r.dossiersJuges}</b>
              <span>dossiers jugés par le gate</span>
            </div>
            <div>
              <b>{r.ideesEnFile}</b>
              <span>idées en file au radar</span>
            </div>
            <div>
              <b>{euros(r.coutTotalCents)}</b>
              <span>dépensé depuis le début</span>
            </div>
          </div>
          {/* LA SANTÉ DU GATE, et pas seulement ses verdicts. Il a rendu
              zéro « go » sur quatorze dossiers sans que rien ne le
              signale, parce qu'on ne regardait que les résultats. Un gate
              qui ne laisse jamais passer et un gate qui laisse tout
              passer sont malades pareil : ils ne séparent rien. */}
          {gate && !gate.discrimine && (
            <div className="alerte" role="alert">
              <b>Le gate ne discrimine plus</b>
              <ul>
                <li>
                  {gate.dossiers} dossiers · note la plus haute {gate.noteMax}/100 ·
                  amplitude {gate.amplitude} · {Math.round(gate.partGo * 100)} % de go
                </li>
              </ul>
              Réancrer l&apos;échelle dans <code>gate/index.mjs</code>, pas déplacer le
              seuil : baisser la barre fait dire oui au hasard.
            </div>
          )}
          <p className="meta">
            Radar {ageLisible(r.dernierRadar)} · gate {ageLisible(r.dernierGate)} ·{" "}
            <Link href="/docs">le cadrage, l&apos;analyse de marché et l&apos;architecture</Link>{" "}
            sont dans les docs.
          </p>
        </>
      )}

      <p className="principle">
        L&apos;IA argumente, le CODE tranche, l&apos;HUMAIN valide l&apos;argent.
      </p>
    </>
  );
}
