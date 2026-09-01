#!/usr/bin/env node
// LE GATE SE JUGE LUI-MÊME — sur sa capacité à SÉPARER, pas à être sévère.
//
// CE QUI S'EST PASSÉ, et qu'aucun garde-fou n'a vu venir. Pendant
// quatorze dossiers, le gate a rendu zéro `go`. Cela passait pour de la
// rigueur. C'était une impossibilité arithmétique : sur 56 notes émises,
// AUCUNE ne dépassait 42, et la règle du `go` exigeait une moyenne
// pondérée d'au moins 55. Le verdict était donc décidé d'avance.
//
// Le pire n'était pas là. Avec 66 % des notes tassées entre 30 et 39, le
// gate ne CLASSAIT plus rien : PromptLandia — une app réellement
// construite, au contenu écrit, qui tourne — obtenait 37 ; Hole.io,
// piochée au radar, 33. Quatre points d'écart entre du travail réel et
// un tirage au sort.
//
// Un gate qui ne sépare pas n'est pas prudent : il est décoratif. Et
// rien ne le signalait, parce qu'on ne mesurait que les verdicts — jamais
// la façon dont ils étaient produits.
//
// Ce script mesure l'instrument. Il rend un code de sortie non nul quand
// le gate cesse de discriminer, de sorte que la panne se voie AVANT
// d'avoir gâché quatorze dossiers de plus.
//
// Usage : DATABASE_URL=... node gate/calibration.mjs
import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL ?? "");
if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL manquant.");
  process.exit(2);
}

// SEUILS, et pourquoi ceux-là.
//
// Ils décrivent une échelle utilisée, pas une échelle généreuse. On
// n'exige jamais un `go` : on exige qu'un `go` reste ATTEIGNABLE, et que
// deux dossiers de qualités différentes reçoivent des notes différentes.
//
// CORRECTION DE CET INSTRUMENT, le 01/09/2026, quelques heures après
// l'avoir écrit. Il alertait sur une amplitude de 30 (notes de 42 à 72)
// alors que le gate venait de rendre 1 go, 9 pivots et 4 kills — trois
// catégories réellement peuplées, écart-type de 10,8. L'amplitude brute
// n'est PAS le pouvoir discriminant : un correcteur qui n'utilise jamais
// le bas de l'échelle peut très bien continuer à séparer les dossiers.
//
// Ce qui compte tient en deux questions : un `go` est-il atteignable, et
// les verdicts se répartissent-ils ? On les mesure directement plutôt que
// par un intermédiaire. L'amplitude et le plancher restent AFFICHÉS,
// comme information — ils ne déclenchent plus d'alerte.
//
// Ajuster un indicateur parce qu'il crie est exactement le réflexe que ce
// fichier dénonce. La différence ici : une mesure INDÉPENDANTE — la
// répartition des verdicts — contredisait l'alerte. On ne fait pas taire
// le témoin, on corrige une spécification fausse.
const ECART_TYPE_MIN = 8; // en dessous, tout se ressemble vraiment
const PLAFOND_MIN = 55; // il faut qu'une note puisse porter un `go`
const TRANCHE_MAX = 0.6; // pas plus de 60 % des notes dans 10 points
const PART_GO_MAX = 0.5; // un gate qui laisse passer la moitié ne filtre plus

const rows = await sql`select verdict::text v, probability p, dossier from viability_reports`;
if (rows.length < 4) {
  console.log(`Seulement ${rows.length} dossier(s) — trop peu pour juger la calibration.`);
  process.exit(0);
}

const notes = [];
const calibrations = new Map();
for (const r of rows) {
  for (const c of r.dossier?.critiques ?? []) {
    if (typeof c.score === "number") notes.push(c.score);
  }
  const cal = r.dossier?.calibration ?? "v0";
  calibrations.set(cal, (calibrations.get(cal) ?? 0) + 1);
}

const moyenne = notes.reduce((a, b) => a + b, 0) / notes.length;
const ecartType = Math.sqrt(
  notes.reduce((s, v) => s + (v - moyenne) ** 2, 0) / notes.length,
);
const min = Math.min(...notes);
const max = Math.max(...notes);
const amplitude = max - min;

// La tranche de dix points la plus peuplée : c'est elle qui révèle
// l'écrasement, mieux qu'une moyenne.
const tranches = {};
for (const n of notes) {
  const t = Math.floor(n / 10) * 10;
  tranches[t] = (tranches[t] ?? 0) + 1;
}
const [trancheHaute, effectif] = Object.entries(tranches).sort((a, b) => b[1] - a[1])[0];
const partTranche = effectif / notes.length;

const verdicts = {};
for (const r of rows) verdicts[r.v] = (verdicts[r.v] ?? 0) + 1;

console.log(`\n=== Calibration du gate · ${rows.length} dossiers, ${notes.length} notes ===\n`);
console.log(`  verdicts       ${Object.entries(verdicts).map(([k, v]) => `${k}=${v}`).join(" · ")}`);
console.log(`  calibrations   ${[...calibrations].map(([k, v]) => `${k}=${v}`).join(" · ")}`);
console.log(`  notes          min ${min} · max ${max} · moyenne ${moyenne.toFixed(1)}`);
console.log(`  amplitude      ${amplitude} (information : le bas de l'échelle reste peu utilisé)`);
console.log(`  écart-type     ${ecartType.toFixed(1)} (min attendu ${ECART_TYPE_MIN})`);
console.log(`  tranche ${trancheHaute}-${+trancheHaute + 9}    ${effectif}/${notes.length} notes (max attendu ${Math.round(TRANCHE_MAX * 100)} %)`);

for (const t of Object.keys(tranches).sort((a, b) => a - b)) {
  console.log(`    ${String(t).padStart(3)}-${+t + 9}  ${"#".repeat(tranches[t])} ${tranches[t]}`);
}

const alertes = [];

// LA MESURE DÉCISIVE : le gate produit-il plusieurs verdicts ?
// C'est la seule qui répond directement à « est-ce qu'il sépare ». Un
// gate qui ne rend qu'un seul type de verdict ne trie rien, qu'il refuse
// tout (le défaut du 01/09 au matin) ou qu'il accepte tout (celui du
// même jour à midi, une fois l'échelle réancrée sans toucher aux seuils).
const categories = Object.keys(verdicts).length;
if (categories < 2)
  alertes.push(
    `Un seul verdict rendu sur ${rows.length} dossiers (${Object.keys(verdicts)[0]}) : le gate ne trie pas.`,
  );
const partGo = (verdicts.go ?? 0) / rows.length;
if (partGo > PART_GO_MAX)
  alertes.push(
    `${Math.round(partGo * 100)} % de « go » : au-delà de ${Math.round(PART_GO_MAX * 100)} %, le gate n'est plus un filtre.`,
  );
if (ecartType < ECART_TYPE_MIN)
  alertes.push(`Écart-type ${ecartType.toFixed(1)} < ${ECART_TYPE_MIN} : tous les dossiers se ressemblent.`);
if (max < PLAFOND_MIN)
  alertes.push(
    `Plafond ${max} < ${PLAFOND_MIN} : aucune note ne peut porter un « go ». Le verdict est décidé d'avance — c'est le défaut exact du 01/09/2026.`,
  );
if (partTranche > TRANCHE_MAX)
  alertes.push(
    `${Math.round(partTranche * 100)} % des notes dans la tranche ${trancheHaute}-${+trancheHaute + 9} : l'échelle est écrasée.`,
  );

if (!alertes.length) {
  console.log("\n✓ Le gate discrimine : l'échelle est utilisée et un « go » reste atteignable.\n");
  process.exit(0);
}
console.log("\n✗ LE GATE NE DISCRIMINE PLUS\n");
for (const a of alertes) console.log(`  · ${a}`);
console.log(
  "\nCe n'est PAS un réglage de seuil : baisser la barre ferait dire oui au hasard.\n" +
    "C'est l'échelle de notation qu'il faut réancrer (GRILLE_NOTATION dans gate/index.mjs).\n",
);
process.exit(1);
