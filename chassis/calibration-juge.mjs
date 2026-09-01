#!/usr/bin/env node
// UN JUGE AUTOMATIQUE SE JUGE SUR SA CAPACITÉ À SÉPARER.
//
// Brique générique du châssis, applicable à TOUT composant qui fait noter
// par un modèle puis tranche par code : gate de viabilité, QA de contenu,
// scoring d'idées, matching. Deux incidents l'ont rendue nécessaire, et
// ils sont le miroir l'un de l'autre :
//
//   · GATE DE VIABILITÉ (01/09/2026) — 56 notes émises, aucune au-dessus
//     de 42, pour un seuil de feu vert à 55. Zéro `go` en quatorze
//     dossiers, ce qui passait pour de la rigueur : c'était une
//     impossibilité arithmétique.
//
//   · QA DE CONTENU (02/09/2026) — le défaut symétrique. Sur huit
//     dimensions, six notaient entre 85 et 100 pour des seuils à 70-80 :
//     elles ne pouvaient JAMAIS rejeter. Le rapport affichait pourtant
//     huit critères, ce qui donnait l'apparence d'un contrôle
//     multi-critères là où deux dimensions décidaient de tout.
//
// LA CAUSE EST LA MÊME : « note de 0 à 100 » sans dire ce que vaut un
// point. Un correcteur sans barème se cale dans une bande étroite — en
// bas si on lui demande d'être sévère, en haut si on lui demande d'être
// bienveillant. Dans les deux cas il cesse de CLASSER.
//
// Ce script ne juge pas la sévérité : il juge le pouvoir DISCRIMINANT.
// Une dimension qui ne peut pas franchir son propre seuil est décorative,
// et le dire vaut mieux que de l'afficher comme un critère.
//
// Usage :
//   import { analyserJuge, afficher } from './calibration-juge.mjs';
//   const bilan = analyserJuge({ notes, seuils, verdicts });
//   process.exit(afficher('QA de contenu', bilan) ? 0 : 1);

// Écart-type et concentration restent CALCULÉS et AFFICHÉS : ils aident à
// lire un tableau. Ils ne déclenchent plus d'alerte — voir le commentaire
// dans `analyserJuge`.
/**
 * Une dimension DISCRIMINANTE doit avoir franchi son seuil au moins une
 * fois. Sinon elle ne décide de rien : soit elle accepte tout, soit elle
 * refuse tout.
 */
const MIN_FRANCHISSEMENTS = 1;

/**
 * DEUX NATURES DE DIMENSION, et les confondre fait crier l'outil sur des
 * critères parfaitement sains.
 *
 * Mesuré le 02/09/2026 sur le QA de contenu : quatre dimensions ne
 * séparaient pas les leçons publiées des leçons rejetées (écart de moins
 * de 2 points) — âge, factualité, ton, langue. Première lecture : « elles
 * sont décoratives ». Fausse. Ce sont des GARDE-FOUS : le générateur
 * produit systématiquement du contenu adapté et positif, donc leur note
 * est haute — et c'est le résultat attendu, pas une panne. Elles existent
 * pour attraper l'accident rare, pas pour classer.
 *
 * Les trois autres — intérêt, narration, qualité des jeux — séparaient
 * bien (+5 à +9 points entre publiées et rejetées). Celles-là trient.
 *
 * L'outil doit donc savoir ce qu'on attend de chaque dimension. Sans
 * cela, il alerte sur les garde-fous et on cesse de l'écouter — le défaut
 * exact qu'il est censé détecter ailleurs.
 */
export const DISCRIMINANTE = "discriminante";
export const GARDE_FOU = "garde-fou";

/**
 * @param {object} entree
 * @param {Record<string, number[]>} entree.notes   dimension → notes émises
 * @param {Record<string, number>}   entree.seuils  dimension → seuil de passage
 * @param {Record<string, number>}   [entree.verdicts] verdict → effectif
 * @param {Record<string, string>}   [entree.natures] dimension → DISCRIMINANTE
 *   (elle doit trier) ou GARDE_FOU (elle doit rester silencieuse et
 *   n'attraper que l'accident). Par défaut : DISCRIMINANTE.
 */
export function analyserJuge({ notes, seuils, verdicts = {}, natures = {} }) {
  const dimensions = [];

  for (const [dim, valeurs] of Object.entries(notes)) {
    if (!valeurs.length) continue;
    const moyenne = valeurs.reduce((a, b) => a + b, 0) / valeurs.length;
    const ecartType = Math.sqrt(
      valeurs.reduce((s, v) => s + (v - moyenne) ** 2, 0) / valeurs.length,
    );
    const min = Math.min(...valeurs);
    const max = Math.max(...valeurs);
    const seuil = seuils[dim];

    // LE TEST QUI COMPTE : cette dimension a-t-elle déjà fait basculer un
    // verdict ? Une note qui reste toujours du même côté de son seuil
    // n'apporte aucune information — elle coûte des jetons et rassure à
    // tort.
    const sous = seuil === undefined ? null : valeurs.filter((v) => v < seuil).length;
    const dessus = seuil === undefined ? null : valeurs.length - sous;

    const tranches = {};
    for (const v of valeurs) {
      const t = Math.floor(v / 10) * 10;
      tranches[t] = (tranches[t] ?? 0) + 1;
    }
    const partTranche = Math.max(...Object.values(tranches)) / valeurs.length;

    const nature = natures[dim] ?? DISCRIMINANTE;
    const defauts = [];

    if (seuil !== undefined && dessus < MIN_FRANCHISSEMENTS) {
      // Vrai pour les DEUX natures : une dimension qui refuse tout bloque
      // la chaîne, qu'elle soit là pour trier ou pour protéger.
      defauts.push(`n'accepte JAMAIS (max ${max} < seuil ${seuil}) — bloquante`);
    }

    if (nature === DISCRIMINANTE) {
      // UN SEUL DÉFAUT ALERTE, et c'est le seul qui ait une CONSÉQUENCE :
      // la dimension n'a jamais fait basculer un verdict.
      //
      // Les versions précédentes alertaient aussi sur l'écart-type et sur
      // la concentration des notes. Or `jeux` rejette 12 fois sur 218 et
      // sépare les leçons publiées des rejetées de 9 points — elle fait
      // son travail — et se faisait pourtant signaler pour un écart-type
      // de 6,6 contre un minimum de 8 que j'avais fixé au jugé.
      //
      // C'est la TROISIÈME fois en deux jours qu'un seuil arbitraire fait
      // crier un instrument sur un composant sain (après l'amplitude du
      // gate, et les liens de texte comptés comme cibles tactiles). La
      // règle qui en sort : un instrument n'alerte que sur ce dont la
      // conséquence est PROUVÉE. Le reste s'affiche comme information et
      // laisse l'humain juger.
      if (seuil !== undefined && sous < MIN_FRANCHISSEMENTS) {
        defauts.push(`ne rejette JAMAIS (min ${min} ≥ seuil ${seuil}) — ne trie rien`);
      }
    } else if (seuil !== undefined && sous / valeurs.length > 0.25) {
      // Un garde-fou qui se déclenche sur plus d'un quart des cas ne
      // garde plus : il est devenu un critère de tri déguisé, et il
      // rejette du travail correct sans que personne l'ait décidé.
      defauts.push(
        `garde-fou déclenché sur ${Math.round((sous / valeurs.length) * 100)} % des cas — ce n'est plus un accident`,
      );
    }

    dimensions.push({
      dim,
      n: valeurs.length,
      min,
      max,
      moyenne,
      ecartType,
      seuil,
      sous,
      dessus,
      valeursDistinctes: new Set(valeurs).size,
      nature,
      defauts,
    });
  }

  const categories = Object.keys(verdicts).length;
  const defautsGlobaux = [];
  if (categories === 1) {
    defautsGlobaux.push(
      `Un seul verdict rendu (${Object.keys(verdicts)[0]}) : le juge ne trie pas.`,
    );
  }
  // Le juge doit garder au moins UNE dimension qui trie réellement.
  const triantes = dimensions.filter(
    (d) => d.nature === DISCRIMINANTE && !d.defauts.length,
  );
  if (dimensions.length && !triantes.length) {
    defautsGlobaux.push(
      "AUCUNE dimension discriminante en état de marche : le juge ne classe plus rien.",
    );
  }

  return { dimensions, verdicts, defautsGlobaux, utiles: triantes.length };
}

/** Rend `true` si le juge discrimine. Affiche le détail dans tous les cas. */
export function afficher(nom, bilan) {
  console.log(`\n=== Calibration · ${nom} ===\n`);
  if (Object.keys(bilan.verdicts).length) {
    console.log(
      `  verdicts   ${Object.entries(bilan.verdicts).map(([k, v]) => `${k}=${v}`).join(" · ")}\n`,
    );
  }
  console.log(
    "  dimension".padEnd(16) + "n".padStart(5) + "min".padStart(6) + "max".padStart(6) +
      "moy".padStart(7) + "ET".padStart(7) + "seuil".padStart(7) + "  rejets  nature",
  );
  for (const d of bilan.dimensions) {
    const rejets = d.sous === null ? "—" : `${d.sous}/${d.n}`;
    console.log(
      "  " + d.dim.padEnd(14) + String(d.n).padStart(5) + String(d.min).padStart(6) +
        String(d.max).padStart(6) + d.moyenne.toFixed(1).padStart(7) +
        d.ecartType.toFixed(1).padStart(7) + String(d.seuil ?? "—").padStart(7) +
        "  " + rejets.padEnd(8) + (d.nature === GARDE_FOU ? "garde-fou" : "trie") +
        (d.defauts.length ? "  ⚠" : ""),
    );
  }

  const enDefaut = bilan.dimensions.filter((d) => d.defauts.length);
  if (!enDefaut.length && !bilan.defautsGlobaux.length) {
    console.log(`\n✓ Le juge discrimine : ${bilan.utiles} dimension(s) trient réellement.\n`);
    return true;
  }

  console.log("\n✗ CE JUGE NE DISCRIMINE PAS COMME IL LE PRÉTEND\n");
  for (const g of bilan.defautsGlobaux) console.log(`  · ${g}`);
  for (const d of enDefaut) {
    for (const def of d.defauts) console.log(`  · ${d.dim} : ${def}`);
  }
  // TROIS CAUSES POSSIBLES, et elles n'appellent pas le même geste. Les
  // confondre fait perdre du temps : sur le QA de contenu, remonter un
  // seuil aurait rejeté 19 leçons correctes pour en attraper 21 mauvaises.
  console.log(
    "\nTrois causes possibles — vérifier laquelle AVANT de toucher à quoi que ce soit :\n" +
      "  1. L'ÉCHELLE n'est pas ancrée : le modèle note dans une bande étroite parce\n" +
      "     qu'on ne lui a pas dit ce que vaut un point. → donner cinq paliers.\n" +
      "  2. Le SEUIL n'exploite pas une séparation réelle : la dimension distingue\n" +
      "     bien, mais la barre est trop loin. → mesurer l'effet d'un autre seuil sur\n" +
      "     l'historique, en comptant les faux positifs, AVANT de le changer.\n" +
      "  3. La dimension a déjà fait son travail AILLEURS (une boucle en amont l'a\n" +
      "     déjà portée au-dessus du seuil). → ce n'est pas une discriminante, c'est\n" +
      "     un garde-fou : le déclarer, et cesser d'attendre d'elle qu'elle trie.\n",
  );
  return false;
}
