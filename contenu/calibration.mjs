#!/usr/bin/env node
// Le QA de contenu se juge lui-même — sur sa capacité à REJETER.
//
// Il affiche huit dimensions notées, ce qui donne l'apparence d'un
// contrôle multi-critères. Mesure du 02/09/2026 sur 222 leçons : six
// d'entre elles notaient entre 85 et 100 pour des seuils à 70-80. Elles
// n'ont JAMAIS pu rejeter quoi que ce soit. Deux dimensions décidaient
// de tout — et personne ne le savait, parce qu'on regardait les verdicts,
// jamais la façon dont ils étaient produits.
//
// Usage : node contenu/calibration.mjs
import { neon } from "@neondatabase/serverless";
import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { analyserJuge, afficher, DISCRIMINANTE, GARDE_FOU } from "../chassis/calibration-juge.mjs";
import { SEUILS_IA, SEUIL_SCORE_IA } from "./regles.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));

/** La DERNIÈRE occurrence fait foi : `.env` s'édite en append-only. */
function variable(nom) {
  const chemin =
    process.env.COCKPIT_ENV ?? join(ICI, "..", "cockpit", ".env");
  if (!existsSync(chemin)) return null;
  const lignes = readFileSync(chemin, "utf8")
    .split("\n")
    .filter((l) => l.startsWith(`${nom}=`));
  return lignes.length ? lignes[lignes.length - 1].slice(nom.length + 1).trim() : null;
}

const url = process.env.PROMPTLANDIA_DATABASE_URL ?? variable("PROMPTLANDIA_DATABASE_URL");
if (!url) {
  console.error("PROMPTLANDIA_DATABASE_URL introuvable.");
  process.exit(2);
}
const sql = neon(url);

const rows = await sql`select status::text s, qa_report from lesson_drafts where qa_report is not null`;
if (rows.length < 10) {
  console.log(`Seulement ${rows.length} rapport(s) — trop peu pour juger la calibration.`);
  process.exit(0);
}

// Les rapports anciens portent `anglais`, les récents `langue` : on
// fusionne, sans quoi une dimension renommée paraîtrait deux fois
// sous-alimentée.
const ALIAS = { anglais: "langue" };

const notes = {};
const verdicts = {};
for (const r of rows) {
  verdicts[r.s] = (verdicts[r.s] ?? 0) + 1;
  const q = r.qa_report?.qa_ia ?? {};
  for (const [cle, valeur] of Object.entries(q)) {
    if (typeof valeur !== "number") continue;
    const dim = ALIAS[cle] ?? cle;
    (notes[dim] ??= []).push(valeur);
  }
}

const seuils = {};
for (const dim of Object.keys(notes)) seuils[dim] = SEUILS_IA[dim] ?? SEUIL_SCORE_IA;

// NATURES, établies par la MESURE du 02/09/2026 — pas par intuition.
//
// Test : le juge sépare-t-il les leçons publiées des leçons rejetées ?
// Écart de note entre les deux groupes, sur échantillon mixte —
//
//   jeux         +9,4   |  adapte_6_12   0,0
//   interessant  +5,0   |  factuel       0,0
//   narration    +5,0   |  ton_positif   0,0
//                       |  langue       +1,6
//
// Les trois de gauche TRIENT : elles font la différence entre une leçon
// bonne et une leçon moyenne. Les quatre de droite ne trient pas — et
// c'est normal : le générateur produit systématiquement du contenu adapté
// et positif. Ce sont des GARDE-FOUS, là pour attraper l'accident rare,
// et leur silence est le résultat attendu.
//
// Les déclarer évite que l'outil ne crie sur des critères sains : un
// instrument qui alerte à tort finit ignoré, et c'est exactement le
// défaut qu'il est censé détecter ailleurs.
//
// PRÉCISION APPORTÉE PAR LA MESURE SUIVANTE — et qui change le diagnostic.
// `narration` et `interessant` ne rejettent jamais au QA final (min 75
// pour un seuil à 70). Tentation : remonter le seuil pour exploiter leur
// séparation. Effet calculé sur les 218 rapports : à 78, on attraperait
// 21 leçons rejetées de plus, au prix de 19 leçons PUBLIÉES qui
// tomberaient — un rapport de 1,1, inutilisable.
//
// L'explication est en amont : ces trois notes viennent d'abord du
// CRITIQUE DE RÉÉCRITURE, qui exige 90 et fait réécrire tant qu'il ne
// l'obtient pas. Quand une leçon arrive au QA final, ce tri a déjà eu
// lieu — d'où des notes toutes au-dessus de 75. Leur travail se fait
// avant, pas ici.
//
// Elles restent donc au QA final comme garde-fous : elles n'ont pas à
// trier une deuxième fois. Seule `jeux` conserve un pouvoir de rejet
// propre (12 sur 218), parce que la cohérence d'un mini-jeu se juge sur
// la structure finale, après réparation mécanique.
const NATURES = {
  jeux: DISCRIMINANTE,
  interessant: GARDE_FOU,
  narration: GARDE_FOU,
  adapte_6_12: GARDE_FOU,
  factuel: GARDE_FOU,
  ton_positif: GARDE_FOU,
  langue: GARDE_FOU,
};

const bilan = analyserJuge({ notes, seuils, verdicts, natures: NATURES });
process.exit(afficher("QA de contenu · PromptLandia", bilan) ? 0 : 1);
