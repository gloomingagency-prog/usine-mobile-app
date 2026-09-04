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
  donnees?: { nb_plaintes_analysees?: number };
  critiques?: Critique[];
  proposition_finale?: {
    killer_feature?: string;
    canal_100?: string;
    cible?: string;
    douleur?: string;
  };
  kills?: string[];
};

/**
 * UN PIVOT ACTIONNABLE N'EST PAS UN PIVOT EN VEILLE.
 *
 * Trente pivots sur trente-quatre dossiers : le gate ne tuait presque
 * plus, et la liste était devenue un mur. Aucun n'est pourtant à jeter —
 * un pivot dit « viable À CONDITION de ». La vraie question n'est donc
 * pas « lequel est bon ? » mais « pour lequel la condition est-elle à ma
 * portée ? ».
 *
 * LE TEST EST SIMULABLE, et c'est ce qui le sauve d'être un seuil de
 * plus posé au jugé : on remonte la note la plus basse au niveau des
 * autres, et on rejoue la règle du `go`. Si le dossier passerait, la
 * correction VAUT le coup — on sait exactement quoi reprendre. Sinon,
 * corriger le maillon faible ne suffirait pas : le dossier attend un
 * changement de contexte, pas un effort.
 *
 * Mesuré sur les trente pivots du 04/09/2026 : 6 actionnables, 24 en
 * veille. Mon premier critère — un simple écart de dix points entre la
 * note basse et les autres — en donnait 26 sur 30, c'est-à-dire rien.
 */
export type NaturePivot = "actionnable" | "veille";

/** La règle du `go`, rejouée sur des notes hypothétiques. */
function passeraitGo(scores: number[], nbAvis: number): boolean {
  let p = Math.round((scores[0] * 1.5 + scores[1] + scores[2] + scores[3]) / 4.5);
  if (nbAvis < 30) p -= 10;
  p = Math.max(0, Math.min(100, p));
  return p >= 60 && Math.min(...scores) >= 55;
}

export function naturePivot(
  critiques: Critique[],
  nbAvis: number,
): { nature: NaturePivot; aCorriger?: string; noteActuelle?: number } {
  const notes = critiques.filter((c) => typeof c.score === "number");
  if (notes.length !== 4) return { nature: "veille" };
  const bas = [...notes].sort((a, b) => a.score - b.score)[0];
  const autres = notes.filter((c) => c !== bas).map((c) => c.score);
  const cible = Math.round(autres.reduce((a, b) => a + b, 0) / 3);
  const simule = notes.map((c) => (c === bas ? Math.max(c.score, cible) : c.score));
  return passeraitGo(simule, nbAvis)
    ? { nature: "actionnable", aCorriger: LISIBLE(bas.dimension), noteActuelle: bas.score }
    : { nature: "veille" };
}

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
  /** Pour un pivot : la correction suffirait-elle à passer en go ? */
  nature?: NaturePivot;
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
  const nbAvis = dossier?.donnees?.nb_plaintes_analysees ?? 0;
  const { nature, aCorriger, noteActuelle } = naturePivot(critiques, nbAvis);

  if (nature === "actionnable") {
    return {
      action: `Reprendre ${aCorriger} — ça suffirait à passer en go`,
      parceQue: `Tout le reste tient. ${aCorriger} bloque à ${noteActuelle}/100 : ${
        maillonFaible?.raison.slice(0, 150) ?? ""
      }`,
      maillonFaible,
      atout,
      calibrationPerimee,
      nature,
    };
  }

  return {
    action: "Laisser en veille, ou écarter",
    parceQue: maillonFaible
      ? `Corriger ${maillonFaible.dimension} (${maillonFaible.score}/100) ne suffirait pas : le reste ne porte pas non plus. Ce dossier attend un changement de contexte, pas un effort.`
      : "Viable en théorie, sans point d'appui aujourd'hui.",
    maillonFaible,
    atout,
    calibrationPerimee,
    nature,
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

/**
 * LE BRUIT DU JUGE, mesuré — pas estimé.
 *
 * Trois analyses du MÊME dossier, sans rien changer (04/09/2026,
 * `node gate/index.mjs --variance <id>`) : probabilités 52, 56, 45.
 * Écart-type 4,5 points.
 *
 * CE QUE ÇA CHANGE, ET C'EST BEAUCOUP : deux dossiers séparés par moins
 * de neuf points ne sont pas classés — l'écart tient dans le bruit. Or
 * les deux `go` du portefeuille sont à 64 % et les meilleurs pivots à
 * 60 % : QUATRE points. La frontière entre « le gate autorise » et « le
 * gate demande de reprendre » est donc, pour ces dossiers-là, une
 * question de tirage.
 *
 * On ne masque pas ce fait : afficher « 64 % » à côté de « 60 % » sans
 * le dire laisserait croire à un classement qui n'existe pas. Un chiffre
 * sans sa précision est une fausse précision.
 *
 * À REDATER si la calibration change — cette mesure vaut pour CE juge.
 */
export const BRUIT_DU_GATE = {
  ecartType: 4.5,
  /** En dessous, deux probabilités ne se distinguent pas. */
  ecartSignificatif: 9,
  mesureLe: "2026-09-04",
  passages: 3,
};

/** Deux dossiers sont-ils réellement départagés par leurs probabilités ? */
export function ecartSignificatif(a: number, b: number): boolean {
  return Math.abs(a - b) >= BRUIT_DU_GATE.ecartSignificatif;
}
