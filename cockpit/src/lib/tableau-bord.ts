import { desc, eq, and, isNull, isNotNull, count, gte } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { PROCEDURES, type EtapeProcedure } from "@/lib/procedures-seed";
import { CALIBRATION_COURANTE } from "@/lib/que-faire";

// CE QUE LE COCKPIT DOIT RÉPONDRE, ET DANS CET ORDRE :
//
//   1. Qu'est-ce qui m'attend ?
//   2. Qu'est-ce qui est cassé ?
//   3. Où en est-on ?
//
// L'accueil répondait à une quatrième question que personne ne pose en
// ouvrant un cockpit : « quelle est la thèse stratégique du projet ? ».
// Six écrans de cadrage daté du 10 août, sur un outil qui se consulte au
// téléphone — et pas une seule donnée vivante, hormis un total de coûts
// tout en bas. Le texte n'est pas perdu pour autant : les documents
// complets vivent dans docs/planning/ et sont rendus par la rubrique
// Docs, en plus détaillé. L'accueil en était un doublon figé.
//
// Ce module CALCULE les réponses ; il n'affiche rien. Séparation utile :
// « ce qui attend un humain » est une règle métier, pas une question de
// mise en page, et elle doit pouvoir servir ailleurs — un futur rappel
// hebdomadaire, par exemple.

export type Attente = {
  /** Ce qu'il y a à faire, formulé comme un ordre à soi-même. */
  quoi: string;
  /** Le détail qui permet de décider s'il faut y aller maintenant. */
  precision?: string;
  combien: number;
  lien: string;
};

export type Panne = {
  quoi: string;
  depuis: string;
  gravite: "erreur" | "silence";
};

export type Reperes = {
  appsEnCours: number;
  ideesEnFile: number;
  dossiersJuges: number;
  coutTotalCents: number;
  dernierRadar: Date | null;
  dernierGate: Date | null;
};

function age(d: Date | null): string {
  if (!d) return "jamais";
  const min = Math.round((Date.now() - d.getTime()) / 60000);
  if (min < 60) return `il y a ${min} min`;
  const h = Math.round(min / 60);
  if (h < 48) return `il y a ${h} h`;
  return `il y a ${Math.round(h / 24)} j`;
}

/**
 * Ce qui attend une décision humaine, du plus engageant au moins engageant.
 *
 * L'ordre n'est pas cosmétique : trancher un dossier de viabilité engage
 * des semaines de build, cocher une étape administrative engage dix
 * minutes. Présenter les deux au même niveau, c'est laisser le hasard
 * décider par quoi commencer.
 */
export async function ceQuiAttend(): Promise<Attente[]> {
  const db = getDb();
  if (!db) return [];
  const attentes: Attente[] = [];

  try {
    // UN KILL N'ATTEND RIEN. Le compteur historique additionnait tous
    // les dossiers jugés et annonçait « 13 à trancher » alors que DIX
    // étaient des kills — c'est-à-dire des décisions déjà prises, et des
    // semaines de build économisées. Un cockpit qui gonfle sa propre
    // charge de travail pousse à ouvrir la page pour rien, puis à ne
    // plus l'ouvrir du tout. Seuls un `go` (à valider) et un `pivot` (à
    // reformuler ou à écarter) demandent un humain.
    const juges = await db
      .select({ verdict: schema.viabilityReports.verdict })
      .from(schema.ideas)
      .innerJoin(
        schema.viabilityReports,
        eq(schema.viabilityReports.ideaId, schema.ideas.id),
      )
      .where(eq(schema.ideas.status, "a_analyser"));
    const gos = juges.filter((d) => d.verdict === "go").length;
    const pivots = juges.filter((d) => d.verdict === "pivot").length;
    if (gos) {
      attentes.push({
        quoi: gos === 1 ? "Un GO à valider" : `${gos} GO à valider`,
        precision: "Le gate autorise le build — il manque ton accord sur l'argent.",
        combien: gos,
        lien: "/idees",
      });
    }
    if (pivots) {
      attentes.push({
        quoi: "Pivots à reformuler ou à écarter",
        precision: "Viables à condition de changer l'angle — sinon, écarter est une réponse.",
        combien: pivots,
        lien: "/idees",
      });
    }

    // UN DOSSIER JUGÉ PAR UN ANCIEN GATE N'EST PAS COMPARABLE AUX AUTRES.
    // Le gate a changé de calibration le 01/09 — l'ancienne ne pouvait
    // arithmétiquement pas produire un « go ». Laisser ces dossiers dans
    // la liste sans le dire, c'est inviter à comparer des notes rendues
    // avec deux barèmes différents.
    const tousJuges = await db
      .select({ dossier: schema.viabilityReports.dossier })
      .from(schema.viabilityReports);
    const perimes = tousJuges.filter(
      (d) =>
        ((d.dossier as { calibration?: string } | null)?.calibration ?? "v0") !==
        CALIBRATION_COURANTE,
    ).length;
    if (perimes) {
      attentes.push({
        quoi: "Dossiers à faire rejuger",
        precision: "Jugés par une version antérieure du gate — verdicts non comparables.",
        combien: perimes,
        lien: "/idees",
      });
    }

    const [aValider] = await db
      .select({ n: count() })
      .from(schema.decisions)
      .where(eq(schema.decisions.statut, "a_valider"));
    if (aValider?.n) {
      attentes.push({
        quoi: "Décisions à valider",
        combien: aValider.n,
        lien: "/decisions",
      });
    }

    // Les démarches administratives : on ne remonte que la PROCHAINE
    // étape de chaque procédure, jamais la liste entière. Une procédure
    // se fait dans l'ordre ; afficher ses quinze étapes à venir ne dit
    // pas quoi faire, ça dit qu'il y en a beaucoup.
    const enBase = await db.select().from(schema.procedures);
    const avancement = new Map(
      enBase.map((p) => [p.id, (p.etapes ?? []) as EtapeProcedure[]]),
    );
    const prochaines: string[] = [];
    for (const proc of PROCEDURES) {
      const suivi = avancement.get(proc.id) ?? [];
      // Déjà correct ici — c'est la PAGE des comptes qui prenait la
      // première étape non faite quelle que soit sa nature, et annonçait
      // « rien à faire » devant une action disponible (03/09/2026).
      const prochaine = proc.etapes.find(
        (e) => e.qui === "humain" && !suivi.find((s) => s.code === e.code)?.fait,
      );
      if (prochaine) prochaines.push(`${proc.titre} — ${prochaine.titre}`);
    }
    if (prochaines.length) {
      attentes.push({
        quoi: "Démarches administratives",
        precision: prochaines.slice(0, 2).join(" · "),
        combien: prochaines.length,
        lien: "/comptes",
      });
    }

    // Les idées jamais regardées ferment la marche : elles n'attendent
    // rien de personne tant que le gate ne les a pas jugées. Les compter
    // ici entretenait l'illusion d'un arriéré à traiter à la main.
    const [aTrier] = await db
      .select({ n: count() })
      .from(schema.ideas)
      .leftJoin(
        schema.viabilityReports,
        eq(schema.viabilityReports.ideaId, schema.ideas.id),
      )
      .where(
        and(eq(schema.ideas.status, "a_analyser"), isNull(schema.viabilityReports.id)),
      );
    if (aTrier?.n) {
      attentes.push({
        quoi: "Idées promues, en attente du gate",
        precision: "Rien à faire : le gate tourne toutes les heures.",
        combien: aTrier.n,
        lien: "/idees",
      });
    }
  } catch {
    return attentes;
  }
  return attentes;
}

/**
 * Ce qui est cassé — et rien d'autre.
 *
 * Un cron qui tourne bien n'a pas sa place sur un accueil : le silence
 * doit valoir « tout va bien ». La page /statut reste là pour qui veut
 * la vue complète.
 */
export async function ceQuiEstCasse(): Promise<Panne[]> {
  const db = getDb();
  if (!db) return [];
  try {
    const rows = await db
      .select()
      .from(schema.cronHeartbeats)
      .orderBy(desc(schema.cronHeartbeats.startedAt))
      .limit(500);

    const dernier = new Map<string, (typeof rows)[number]>();
    for (const r of rows) if (!dernier.has(r.job)) dernier.set(r.job, r);

    const pannes: Panne[] = [];
    for (const r of dernier.values()) {
      const quand = r.finishedAt ?? r.startedAt;
      if (r.status === "error") {
        pannes.push({ quoi: r.job, depuis: age(quand), gravite: "erreur" });
        continue;
      }
      // SILENCE = PANNE. Un cron qui ne s'est pas manifesté depuis plus
      // de deux fois sa cadence n'est pas « en retard » : il est mort, et
      // personne ne le saura tant qu'on n'ira pas voir. Le facteur deux
      // absorbe un décalage d'ordonnanceur sans absorber une panne.
      if (r.expectedEverySec) {
        const limite = r.expectedEverySec * 2 * 1000;
        if (Date.now() - quand.getTime() > limite) {
          pannes.push({ quoi: r.job, depuis: age(quand), gravite: "silence" });
        }
      }
    }
    return pannes;
  } catch {
    return [];
  }
}

/** Où en est le portefeuille — quatre chiffres, pas un de plus. */
export async function reperes(): Promise<Reperes | null> {
  const db = getDb();
  if (!db) return null;
  try {
    const [apps] = await db.select({ n: count() }).from(schema.apps);
    const [file] = await db
      .select({ n: count() })
      .from(schema.ideas)
      .where(eq(schema.ideas.status, "nouvelle"));
    const [juges] = await db
      .select({ n: count() })
      .from(schema.viabilityReports)
      .where(isNotNull(schema.viabilityReports.verdict));
    const couts = await db.select({ c: schema.costs.amountCents }).from(schema.costs);
    const rows = await db
      .select()
      .from(schema.cronHeartbeats)
      .orderBy(desc(schema.cronHeartbeats.startedAt))
      .limit(300);
    const dernierDe = (prefixe: string) =>
      rows.find((r) => r.job.startsWith(prefixe))?.startedAt ?? null;

    return {
      appsEnCours: apps?.n ?? 0,
      ideesEnFile: file?.n ?? 0,
      dossiersJuges: juges?.n ?? 0,
      coutTotalCents: couts.reduce((s, r) => s + r.c, 0),
      dernierRadar: dernierDe("radar"),
      dernierGate: dernierDe("gate"),
    };
  } catch {
    return null;
  }
}

/**
 * SANTÉ DU GATE — est-ce qu'il sépare encore ?
 *
 * Ce n'est pas un indicateur de confort. Pendant quatorze dossiers, le
 * gate a rendu zéro « go », et personne ne l'a vu : on regardait les
 * verdicts, jamais la façon dont ils étaient produits. Or aucune note
 * n'y dépassait 42 pour un seuil fixé à 55 — le résultat était acquis
 * d'avance, et les notes tassées dans dix points ne classaient plus rien.
 *
 * Trois chiffres suffisent à le voir : l'amplitude des notes, la note la
 * plus haute jamais atteinte, et la part des dossiers qui passent. Un
 * gate qui ne laisse jamais passer et un gate qui laisse tout passer sont
 * malades de la même façon — ils ne discriminent pas.
 */
export type SanteGate = {
  amplitude: number;
  noteMax: number;
  partGo: number;
  dossiers: number;
  discrimine: boolean;
  /**
   * DATE DU DOSSIER LE PLUS RÉCENT — l'âge de la mesure, pas celui de
   * la page. Un juge sain hier peut avoir dérivé ce matin ; et à
   * l'inverse, un verdict rassurant calculé sur des dossiers vieux de
   * trois semaines ne dit rien de l'état actuel. Sans cette date, on
   * lit une photo en croyant regarder par la fenêtre.
   */
  dernierDossier: Date | null;
};

export async function santeDuGate(): Promise<SanteGate | null> {
  const db = getDb();
  if (!db) return null;
  try {
    const rows = await db
      .select({
        verdict: schema.viabilityReports.verdict,
        dossier: schema.viabilityReports.dossier,
        createdAt: schema.viabilityReports.createdAt,
      })
      .from(schema.viabilityReports);
    if (rows.length < 4) return null;
    const notes: number[] = [];
    for (const r of rows) {
      const cs = (r.dossier as { critiques?: { score?: number }[] } | null)?.critiques ?? [];
      for (const c of cs) if (typeof c.score === "number") notes.push(c.score);
    }
    if (!notes.length) return null;
    const max = Math.max(...notes);
    const amplitude = max - Math.min(...notes);
    const gos = rows.filter((r) => r.verdict === "go").length;
    const partGo = gos / rows.length;
    const categories = new Set(rows.map((r) => r.verdict)).size;
    const dates = rows.map((r) => r.createdAt).filter(Boolean) as Date[];
    return {
      amplitude,
      noteMax: max,
      partGo,
      dossiers: rows.length,
      dernierDossier: dates.length
        ? new Date(Math.max(...dates.map((d) => d.getTime())))
        : null,
      // LES MÊMES CRITÈRES QUE gate/calibration.mjs, et pas un de plus.
      // L'amplitude figurait ici comme condition : elle a été retirée des
      // deux côtés le 01/09, parce qu'elle criait sur un gate qui rendait
      // pourtant 1 go, 9 pivots et 4 kills. Ce qui compte est qu'un « go »
      // reste atteignable, et que plusieurs verdicts coexistent.
      discrimine: max >= 55 && categories >= 2 && partGo <= 0.5,
    };
  } catch {
    return null;
  }
}

/**
 * CE QUI AVANCE TOUT SEUL — l'écran du jour où rien n'attend.
 *
 * L'état vide affichait un paragraphe gris : « rien n'attend de décision
 * humaine, revenez quand le gate aura rendu un verdict ». C'est le moment
 * où le cockpit devrait être le PLUS utile — il sait exactement ce qui
 * tourne, à quelle cadence, et ce qui va tomber. Un outil qui se contente
 * de dire « vide » quand tout va bien enseigne qu'il n'y a rien à y
 * chercher, et on cesse de l'ouvrir.
 *
 * On répond donc à deux questions : qu'est-ce qui travaille pendant que
 * je ne fais rien, et quand vaut-il la peine de revenir.
 */
export type Automatisme = {
  quoi: string;
  quand: string;
  reste?: string;
};

export async function ceQuiAvanceSeul(): Promise<Automatisme[]> {
  const db = getDb();
  if (!db) return [];
  try {
    const rows = await db
      .select()
      .from(schema.cronHeartbeats)
      .orderBy(desc(schema.cronHeartbeats.startedAt))
      .limit(300);
    const dernier = new Map<string, (typeof rows)[number]>();
    for (const r of rows) if (!dernier.has(r.job)) dernier.set(r.job, r);

    const auto: Automatisme[] = [];

    // Ce qui reste à juger dit combien de temps la file tiendra : c'est
    // la seule projection honnête qu'on puisse afficher, puisque le gate
    // avance d'un dossier par heure.
    const [enFile] = await db
      .select({ n: count() })
      .from(schema.ideas)
      .where(and(eq(schema.ideas.status, "nouvelle"), gte(schema.ideas.score, 40)));
    const gate = dernier.get("gate-viabilite");
    if (gate) {
      auto.push({
        quoi: "Le gate juge un dossier par heure",
        quand: `dernier passage ${age(gate.finishedAt ?? gate.startedAt)}`,
        reste: enFile?.n
          ? `${enFile.n} idée${enFile.n > 1 ? "s" : ""} au-dessus du seuil — environ ${enFile.n} h de file`
          : "plus rien au-dessus du seuil : il attend le radar",
      });
    }

    const radar = dernier.get("radar");
    if (radar) {
      auto.push({
        quoi: "Le radar ramène de nouvelles idées",
        quand: `chaque matin · dernier passage ${age(radar.finishedAt ?? radar.startedAt)}`,
      });
    }

    const veille = dernier.get("veille");
    if (veille) {
      auto.push({
        quoi: "La veille surveille les règles des stores",
        quand: `dernier passage ${age(veille.finishedAt ?? veille.startedAt)}`,
      });
    }
    return auto;
  } catch {
    return [];
  }
}

/**
 * LES DÉCISIONS PRISES CONTRE LE GATE, À RELIRE À FROID.
 *
 * Retenir un dossier malgré son verdict est légitime — le gate argumente,
 * l'humain valide l'argent. Mais une intuition ne devient un
 * APPRENTISSAGE que si on revient dessus : sans rappel, on ne saura
 * jamais si elle valait mieux que la mesure, et la prochaine décision se
 * prendra avec la même incertitude que celle-ci.
 *
 * Trente jours : assez pour que quelque chose se soit passé (l'app a
 * avancé, ou pas), trop peu pour que la raison soit oubliée.
 */
export type DecisionARelire = {
  id: string;
  titre: string;
  raison: string;
  jours: number;
};

export async function decisionsARelire(): Promise<DecisionARelire[]> {
  const db = getDb();
  if (!db) return [];
  try {
    const rows = await db
      .select({ id: schema.ideas.id, titre: schema.ideas.titre, metrics: schema.ideas.metrics })
      .from(schema.ideas)
      .where(eq(schema.ideas.status, "retenue"));
    const sortie: DecisionARelire[] = [];
    for (const r of rows) {
      const d = (r.metrics as { retenue_malgre_verdict?: { raison: string; le: string } } | null)
        ?.retenue_malgre_verdict;
      if (!d?.le) continue;
      const jours = Math.floor((Date.now() - new Date(d.le).getTime()) / 86400000);
      if (jours >= 30) sortie.push({ id: r.id, titre: r.titre, raison: d.raison, jours });
    }
    return sortie;
  } catch {
    return [];
  }
}

export const ageLisible = age;
