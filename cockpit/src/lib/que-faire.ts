// QUE FAIRE DE CETTE IDÉE — la question que le cockpit ne répondait pas.
//
// Le dossier du gate contient déjà tout : la cible, la douleur, le canal
// des cent premiers, la killer feature, et quatre notes argumentées. Rien
// de tout cela n'arrivait à l'écran. La liste des idées affichait
// « dossier : PIVOT 33% » — un verdict et un pourcentage, c'est-à-dire un
// jugement sans consigne. D'où la remarque de l'opérateur : « il y a
// plusieurs idées mais on ne sait pas trop quoi en faire. »
//
// Ce module ne réinterprète rien et n'appelle aucun modèle : il LIT le
// dossier et en tire le geste qui suit. C'est du code, donc c'est
// reproductible, et ça se corrige — conformément au principe de l'usine,
// l'IA argumente et le code tranche.

export type Verdict = "go" | "pivot" | "kill";

type Critique = { dimension: string; score: number; kill?: boolean; raison?: string };

export type DossierGate = {
  calibration?: string;
  critiques?: Critique[];
  proposition_finale?: {
    killer_feature?: string;
    canal_100?: string;
    cible?: string;
    douleur?: string;
  };
  kills?: string[];
};

export type Consigne = {
  /** Le geste, à l'impératif. Ce qu'on fait en fermant le cockpit. */
  action: string;
  /** Ce qui décide, nommé — jamais « le score est bas ». */
  parceQue: string;
  /** Le point le plus faible, à traiter en premier s'il y a un pivot. */
  maillonFaible?: { dimension: string; score: number; raison: string };
  /** Ce que le dossier a de plus solide : ce sur quoi un pivot s'appuie. */
  atout?: { dimension: string; score: number };
  /** Vrai si le dossier a été jugé par une calibration périmée. */
  calibrationPerimee: boolean;
};

/** Nom lisible d'une dimension — « durabilite » ne se lit pas. */
const NOM: Record<string, string> = {
  distribution: "la distribution",
  produit: "le produit",
  economie: "l'économie",
  durabilite: "la durabilité",
};

const LISIBLE = (d: string) => NOM[d] ?? d;

/**
 * @param calibrationCourante La version du gate en service. Un dossier
 *   jugé par une version antérieure n'est pas faux, il est INCOMPARABLE
 *   aux autres — et le dire vaut mieux que de l'afficher comme s'il
 *   l'était.
 */
export function queFaire(
  verdict: Verdict,
  dossier: DossierGate | null | undefined,
  calibrationCourante: string,
): Consigne {
  const critiques = dossier?.critiques ?? [];
  const calibrationPerimee = (dossier?.calibration ?? "v0") !== calibrationCourante;

  const triees = [...critiques].sort((a, b) => a.score - b.score);
  const bas = triees[0];
  const haut = triees[triees.length - 1];
  const maillonFaible = bas
    ? { dimension: LISIBLE(bas.dimension), score: bas.score, raison: bas.raison ?? "" }
    : undefined;
  const atout = haut ? { dimension: LISIBLE(haut.dimension), score: haut.score } : undefined;

  if (calibrationPerimee) {
    return {
      // ON NE DEMANDE PAS DE DÉCIDER SUR UN DOSSIER PÉRIMÉ. Le premier
      // geste est de le refaire juger : trancher sur un verdict rendu par
      // une version antérieure du gate, c'est décider d'après un barème
      // qui n'existe plus.
      action: "Faire rejuger ce dossier avant toute décision",
      parceQue:
        "Il a été jugé par une version antérieure du gate — son verdict n'est pas comparable aux autres.",
      maillonFaible,
      atout,
      calibrationPerimee,
    };
  }

  if (verdict === "go") {
    return {
      action: "Décider si on construit — et engager l'argent, ou pas",
      parceQue: dossier?.proposition_finale?.killer_feature
        ? `Le gate retient : ${dossier.proposition_finale.killer_feature}`
        : "Le gate autorise le build ; l'engagement financier reste humain.",
      maillonFaible,
      atout,
      calibrationPerimee,
    };
  }

  if (verdict === "kill") {
    const fait = dossier?.kills?.[0];
    return {
      // UN KILL NE DEMANDE RIEN. Le dire explicitement évite de rouvrir
      // dix fois un dossier clos en croyant qu'il attend quelque chose.
      action: "Rien à faire — classé, et c'est un succès",
      parceQue: fait
        ? `Fait bloquant : ${fait}`
        : `Le dossier ne tient pas, ${maillonFaible ? `${maillonFaible.dimension} à ${maillonFaible.score}/100` : "toutes dimensions confondues"}. Quatre semaines de build économisées.`,
      maillonFaible,
      atout,
      calibrationPerimee,
    };
  }

  // PIVOT — le cas où l'opérateur restait le plus démuni, parce que
  // « pivot » nomme un état sans nommer de geste. Le dossier sait pourtant
  // exactement ce qui cloche : c'est la dimension la plus basse.
  return {
    action: maillonFaible
      ? `Reprendre ${maillonFaible.dimension}, ou écarter`
      : "Reprendre l'angle, ou écarter",
    parceQue: maillonFaible
      ? `${maillonFaible.dimension} bloque à ${maillonFaible.score}/100 : ${maillonFaible.raison.slice(0, 160)}`
      : "Viable à condition de changer l'angle.",
    maillonFaible,
    atout,
    calibrationPerimee,
  };
}

/**
 * La calibration en service, côté cockpit.
 *
 * Elle est recopiée du gate — et c'est un DOUBLON assumé, faute de code
 * partagé entre le VPS et le cockpit. Le risque est réel : si le gate
 * change de version sans qu'on touche ici, le cockpit croira tous les
 * dossiers périmés. Il criera donc trop, jamais trop peu — c'est le sens
 * d'erreur le moins dangereux des deux.
 */
export const CALIBRATION_COURANTE = "v4-seuils-alignes-2026-09-01";
