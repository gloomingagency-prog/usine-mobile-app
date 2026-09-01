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
const AMPLITUDE_MIN = 40; // max - min sur l'ensemble des notes
const ECART_TYPE_MIN = 10; // en dessous, tout se ressemble
const PLAFOND_MIN = 55; // il faut qu'une note puisse porter un `go`
const TRANCHE_MAX = 0.5; // pas plus de la moitié des notes dans 10 points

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
console.log(`  amplitude      ${amplitude} (min attendu ${AMPLITUDE_MIN})`);
console.log(`  écart-type     ${ecartType.toFixed(1)} (min attendu ${ECART_TYPE_MIN})`);
console.log(`  tranche ${trancheHaute}-${+trancheHaute + 9}    ${effectif}/${notes.length} notes (max attendu ${Math.round(TRANCHE_MAX * 100)} %)`);

for (const t of Object.keys(tranches).sort((a, b) => a - b)) {
  console.log(`    ${String(t).padStart(3)}-${+t + 9}  ${"#".repeat(tranches[t])} ${tranches[t]}`);
}

const alertes = [];
if (amplitude < AMPLITUDE_MIN)
  alertes.push(`Amplitude ${amplitude} < ${AMPLITUDE_MIN} : les notes ne s'écartent pas assez pour classer.`);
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
