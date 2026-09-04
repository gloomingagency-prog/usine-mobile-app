#!/usr/bin/env node
// REJOUER LE VERDICT SUR LES NOTES DÉJÀ STOCKÉES — sans rappeler l'IA.
//
// Quand une RÈGLE change (un seuil, la façon de traiter une décote), les
// notes des critiques ne bougent pas : seule leur interprétation change.
// Rappeler le modèle coûterait une demi-heure d'appels ET ajouterait du
// bruit — on ne saurait plus si un verdict a basculé à cause de la
// nouvelle règle ou d'un tirage différent.
//
// CE QUI L'A RENDU NÉCESSAIRE. Le 03/09/2026, la règle a changé : une
// décote de données maigres ne suffit plus à TUER un dossier quand aucun
// critique n'a levé de fait fatal. Les 32 dossiers déjà jugés gardaient
// pourtant leur ancien verdict — certains kills étaient donc des refus
// rendus pour « je n'ai pas assez regardé », et personne ne l'aurait su.
//
// Par défaut il ne fait que MONTRER. Écrire demande `--appliquer` : un
// script qui modifie des verdicts sans qu'on ait vu l'effet est
// exactement ce qu'on reproche à un juge déréglé.
//
// Usage :
//   node gate/recalculer.mjs              montre ce qui changerait
//   node gate/recalculer.mjs --appliquer  écrit les nouveaux verdicts
import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL ?? "");
if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL manquant.");
  process.exit(2);
}
const APPLIQUER = process.argv.includes("--appliquer");

// LA RÈGLE EST RECOPIÉE ICI, et c'est un doublon assumé : `gate/index.mjs`
// n'exporte rien (il s'exécute au chargement, verrou compris) — l'importer
// lancerait une analyse.
//
// LE RISQUE DE DÉRIVE EST RÉEL, et voici ce qui le borne : sur les
// dossiers dont le verdict ne devrait PAS bouger, les deux
// implémentations doivent tomber d'accord. Si trop peu de dossiers
// restent inchangés, c'est que la règle recopiée a divergé de celle qui
// juge en production — et recalculer sur une règle fantôme serait pire
// que ne rien recalculer. Le script s'arrête alors.
function calculerVerdict(critiques, nbAvis, risquesEnfants = []) {
  const scores = critiques.map((c) => Math.max(0, Math.min(100, Number(c.score) || 0)));
  const kills = critiques.filter((c) => c.kill === true);
  let probabilite = Math.round((scores[0] * 1.5 + scores[1] + scores[2] + scores[3]) / 4.5);
  if (nbAvis < 30) probabilite -= 10;
  if (kills.length === 1) probabilite -= 5;
  // Même pénalité qu'en production : sans elle, ce script « corrigerait »
  // les dossiers pénalisés en leur rendant les points que la règle leur
  // retire. Un recalculateur qui ignore une règle la supprime.
  probabilite -= Math.min(risquesEnfants.length * 8, 16);
  probabilite = Math.max(0, Math.min(100, probabilite));
  const meilleure = Math.max(...scores);

  const probabiliteSansDecote = Math.max(
    0,
    Math.min(
      100,
      Math.round((scores[0] * 1.5 + scores[1] + scores[2] + scores[3]) / 4.5) -
        (kills.length === 1 ? 5 : 0),
    ),
  );
  const tueParLaSeuleDecote =
    probabilite < 45 && probabiliteSansDecote >= 45 && kills.length === 0 && meilleure >= 50;

  let verdict;
  if (tueParLaSeuleDecote) verdict = "pivot";
  else if (kills.length >= 2 || meilleure < 50 || probabilite < 45) verdict = "kill";
  else if (probabilite >= 60 && kills.length === 0 && Math.min(...scores) >= 55) verdict = "go";
  else verdict = "pivot";
  return { probabilite, verdict, tueParLaSeuleDecote };
}

const rows = await sql`
  select i.titre, v.idea_id, v.verdict::text as verdict, v.probability, v.dossier
  from ideas i join viability_reports v on v.idea_id = i.id
  order by v.probability desc`;

const changements = [];
let inchanges = 0;
for (const r of rows) {
  const critiques = r.dossier?.critiques ?? [];
  if (critiques.length !== 4) continue; // dossier incomplet : on n'y touche pas
  const nbAvis = r.dossier?.donnees?.nb_plaintes_analysees ?? 0;
  const calc = calculerVerdict(critiques, nbAvis, r.dossier?.conformite_enfants ?? []);
  if (calc.verdict === r.verdict && calc.probabilite === r.probability) {
    inchanges++;
    continue;
  }
  changements.push({
    id: r.idea_id,
    titre: r.titre,
    avant: `${r.verdict} (p=${r.probability})`,
    apres: `${calc.verdict} (p=${calc.probabilite})`,
    verdict: calc.verdict,
    probabilite: calc.probabilite,
    sauve: calc.tueParLaSeuleDecote,
    scores: critiques.map((c) => c.score).join("/"),
    nbAvis,
  });
}

console.log(`\n${rows.length} dossiers · ${inchanges} inchangés · ${changements.length} à revoir\n`);

// GARDE-FOU DE DÉRIVE. Un changement de règle touche une minorité de
// dossiers ; si la majorité bascule, c'est la règle recopiée ici qui a
// divergé de celle en production, pas les verdicts qui étaient faux.
const partChangee = rows.length ? changements.length / rows.length : 0;
if (partChangee > 0.5) {
  console.error(
    `✗ ${Math.round(partChangee * 100)} % des dossiers changeraient de verdict.\n` +
      "  C'est trop pour un ajustement de règle : la copie de `calculerVerdict`\n" +
      "  dans ce script a probablement divergé de celle de gate/index.mjs.\n" +
      "  Les aligner AVANT de recalculer — sinon on écrit des verdicts rendus\n" +
      "  par une règle qui ne juge plus rien en production.\n",
  );
  process.exit(1);
}
if (!changements.length) {
  console.log("✓ Tous les verdicts correspondent à la règle courante.\n");
  process.exit(0);
}

for (const c of changements) {
  console.log(`  ${c.titre.slice(0, 42).padEnd(43)} ${c.avant.padEnd(18)} → ${c.apres}`);
  console.log(`     notes ${c.scores} · ${c.nbAvis} avis${c.sauve ? " · sauvé de la décote" : ""}`);
}

if (!APPLIQUER) {
  console.log(
    "\nRien n'a été écrit. `--appliquer` pour enregistrer ces verdicts.\n" +
      "Les NOTES ne changent pas : seule leur lecture change, donc aucun appel au modèle.\n",
  );
  // CODE DE SORTIE NON NUL : des verdicts périmés en base sont un défaut,
  // pas une information. Cela permet à `./verifier.sh` de s'en servir tel
  // quel — sans lancer le script deux fois pour lire sa sortie, ce qui
  // était ma première version et coûtait deux requêtes pour rien.
  process.exit(1);
}

for (const c of changements) {
  // On garde la trace du recalcul DANS le dossier : un verdict qui a
  // changé sans nouvelle analyse doit pouvoir s'expliquer six mois plus
  // tard, sinon il ressemble à une correction arbitraire.
  await sql`
    update viability_reports
    set verdict = ${c.verdict},
        probability = ${c.probabilite},
        dossier = jsonb_set(
          dossier,
          '{recalcul}',
          ${JSON.stringify({
            le: new Date().toISOString().slice(0, 10),
            avant: c.avant,
            raison: c.sauve
              ? "décote de données maigres seule — une incertitude n'est pas un refus"
              : "règle de verdict modifiée",
          })}::jsonb
        )
    where idea_id = ${c.id}`;
}
console.log(`\n✔ ${changements.length} verdict(s) recalculés, sans un seul appel au modèle.\n`);
