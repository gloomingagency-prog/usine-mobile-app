// LE VOCABULAIRE DE L'USINE, expliqué là où il s'emploie.
//
// Le cockpit dit désormais QUOI FAIRE, mais il le dit dans une langue
// qu'il faut connaître : pivot, archétype, percée, wedge, sherlocking,
// calibration. Ces mots sont justes — les remplacer par des périphrases
// rendrait le cockpit vague — mais après deux semaines sans l'ouvrir, ils
// redeviennent opaques, et un tableau qu'on ne comprend plus est un
// tableau qu'on ne consulte plus.
//
// Une définition tient en une phrase et dit ce que le mot CHANGE pour
// celui qui lit : « un pivot, ce n'est pas un refus » vaut mieux qu'une
// paraphrase de dictionnaire.
//
// Elles vivent ICI, à côté des calculs qui les emploient, pour la même
// raison que le prompt de bannière est déduit et jamais stocké : deux
// définitions du même mot finiraient par diverger.

export type Terme = { mot: string; definition: string };

export const LEXIQUE: Record<string, string> = {
  pivot:
    "Le gate juge l'idée viable À CONDITION de changer un angle précis. Ce n'est pas un refus : c'est une consigne, et écarter reste une réponse valable.",
  kill:
    "Le gate a trouvé un obstacle qui ne se contourne pas. C'est un succès de l'usine, pas un échec : environ quatre semaines de build économisées.",
  go: "Le gate autorise le build. L'argent, lui, reste une décision humaine — un « go » n'a jamais construit une app tout seul.",
  archetype:
    "Le type de pari que représente l'idée (compounding, loterie, service…). Il change les critères de jugement : une loterie ne se juge pas sur la rétention à 30 jours mais sur sa viralité.",
  percee:
    "Potentiel de percée sur 100 : à quel point l'idée peut sortir du lot dans un marché où la plupart des apps ne dépassent jamais mille dollars par mois.",
  wedge:
    "La brèche par laquelle on entre sur un marché occupé : une douleur précise, mal traitée par le leader, sur laquelle on est nettement meilleur.",
  sherlocking:
    "Le risque que la plateforme (Apple, Google) intègre votre fonction dans son système et rende l'app inutile du jour au lendemain.",
  calibration:
    "La version du barème avec lequel un dossier a été jugé. Deux dossiers de calibrations différentes ne sont pas comparables — comme deux notes de professeurs qui ne notent pas pareil.",
  distribution:
    "Le canal par lequel les cent premiers utilisateurs arriveront. C'est la dimension qui bloque le plus souvent : une bonne app sans canal ne se vend pas.",
  duns: "Identifiant international d'entreprise (Dun & Bradstreet). Google et Apple l'exigent pour un compte développeur d'organisation ; il conditionne toute publication.",
  maillon:
    "Une étape du build d'une app, livrée et testée en réel avant de passer à la suivante. On n'avance jamais de deux maillons à la fois.",
  heartbeat:
    "Le signe de vie d'une automatisation. Son silence prolongé vaut panne : un cron mort ne prévient pas.",
  "garde-fou":
    "Un contrôle qui ne trie pas mais attrape l'accident rare. Sa note toujours bonne est le résultat attendu, pas un défaut.",
};

/** Le terme reconnu dans un libellé, s'il y en a un. */
export function termeDe(texte: string): Terme | null {
  const bas = texte.toLowerCase();
  for (const [mot, definition] of Object.entries(LEXIQUE)) {
    // Frontière de mot des DEUX côtés : « go » ne doit pas matcher dans
    // « Google » (leçon « sang » dans « sanglota » — un préfixe attrape
    // toujours plus large que la cible).
    const motif = new RegExp(`(^|[^\\p{L}\\p{N}])${mot}([^\\p{L}\\p{N}]|$)`, "u");
    if (motif.test(bas)) return { mot, definition };
  }
  return null;
}
