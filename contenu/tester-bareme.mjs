#!/usr/bin/env node
// MESURER L'EFFET D'UN BARÈME AVANT DE L'ADOPTER.
//
// Leçon payée le 01/09 sur le gate de viabilité : réancrer une échelle
// SANS vérifier ce que ça donne fait passer un juge d'un excès à l'autre.
// Là-bas, « refuse tout » était devenu « n'élimine rien » en une seule
// modification de prompt, et il a fallu recalibrer les seuils après coup.
//
// Ce script rejoue le QA — avec et sans barème — sur les MÊMES leçons
// déjà publiées, et met les deux distributions côte à côte. Il n'écrit
// rien : on regarde d'abord, on décide ensuite.
//
// Usage : node contenu/tester-bareme.mjs [--n 8]
import { neon } from "@neondatabase/serverless";
import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { SEUILS_IA, SEUIL_SCORE_IA } from "./regles.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));

function envCockpit(nom) {
  const chemin = process.env.COCKPIT_ENV ?? join(ICI, "..", "cockpit", ".env");
  if (!existsSync(chemin)) return null;
  const l = readFileSync(chemin, "utf8").split("\n").filter((x) => x.startsWith(`${nom}=`));
  return l.length ? l[l.length - 1].slice(nom.length + 1).trim() : null;
}

const DB = process.env.PROMPTLANDIA_DATABASE_URL ?? envCockpit("PROMPTLANDIA_DATABASE_URL");
const KEY = process.env.DEEPSEEK_API_KEY ?? envCockpit("DEEPSEEK_API_KEY");
if (!DB || !KEY) {
  console.error("PROMPTLANDIA_DATABASE_URL ou DEEPSEEK_API_KEY manquant.");
  process.exit(2);
}
const sql = neon(DB);
const N = Number(process.argv[process.argv.indexOf("--n") + 1]) || 8;

const BAREME = `BARÈME — sers-toi de TOUTE l'échelle. Une note haute doit rester rare :
   0-39  Inacceptable. À jeter : erreur factuelle, ton anxiogène, langue mêlée.
  40-59  Défaut sérieux. Réécriture nécessaire sur cette dimension.
  60-74  Passable. Ça tient, mais un enfant le sentirait moyen.
  75-89  Bon. La leçon fait son travail — c'est la note NORMALE d'un contenu correct.
  90-100 Remarquable. Rare : réserve-la à ce qui te surprend vraiment.

Ne mets pas 90 à une leçon simplement correcte : mets 78. Si tu ne peux
citer aucun passage qui justifie 90, la note est trop haute. Et si une
dimension te paraît toujours bonne quelle que soit la leçon, c'est que tu
ne la juges pas — cherche ce qui, précisément, pourrait y clocher.`;

const CONSIGNE = (avecBareme) =>
  `Tu es relecteur QA INDÉPENDANT et exigeant pour du contenu enfant (6-12 ans). Contre-lis cette leçon-jeu et NOTE de 0 à 100 chaque dimension.${
    avecBareme ? `\n\n${BAREME}\n` : ""
  }
Cherche activement : affirmations inventées, vocabulaire trop difficile, ton anxiogène, quiz dont l'explication contredit la réponse, jeux incohérents, passages ENNUYEUX pour un enfant de 8 ans. JSON: {"adapte_6_12_0_100":int,"factuel_0_100":int,"ton_positif_0_100":int,"langue_0_100":int,"interessant_0_100":int,"narration_0_100":int,"jeux_0_100":int}`;

async function noter(system, contenu) {
  const r = await fetch("https://api.deepseek.com/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "deepseek-chat",
      messages: [
        { role: "system", content: system + " Réponds en JSON COMPACT." },
        { role: "user", content: contenu.slice(0, 6000) },
      ],
      // Température BASSE : on compare deux prompts, pas deux tirages.
      // À 0,6 l'écart mesuré serait en partie du hasard.
      temperature: 0.1,
      max_tokens: 700,
      response_format: { type: "json_object" },
    }),
  });
  const j = await r.json();
  try {
    return JSON.parse(j.choices?.[0]?.message?.content ?? "{}");
  } catch {
    return {};
  }
}

// ÉCHANTILLON MIXTE — publiées ET rejetées.
//
// Premier essai fait uniquement sur des leçons PUBLIÉES : elles avaient
// toutes passé le QA, donc elles se ressemblaient par construction. Un
// juge qui leur donne à toutes 85 ne prouve rien — il a raison. Mesurer
// un pouvoir discriminant sur un échantillon homogène ne mesure rien du
// tout, et j'ai failli conclure que le barème était inutile.
//
// Le test qui a du sens : le juge SÉPARE-T-IL ce qui a été publié de ce
// qui a été rejeté ? Si les deux groupes reçoivent les mêmes notes, la
// dimension ne juge pas.
const moitie = Math.max(1, Math.floor(N / 2));
const publiees = await sql`
  select title, steps, 'publiee' as groupe from lesson_drafts
  where status = 'published' and steps is not null
  order by random() limit ${moitie}`;
const rejetees = await sql`
  select title, steps, 'rejetee' as groupe from lesson_drafts
  where status = 'qa_rejected' and steps is not null
  order by random() limit ${N - moitie}`;
const lecons = [...publiees, ...rejetees];

console.log(
  `\nComparaison sur ${publiees.length} leçons PUBLIÉES et ${rejetees.length} REJETÉES (température 0,1)\n`,
);

const avant = {};
const apres = {};
// On garde les notes par GROUPE : c'est l'écart entre publiées et
// rejetées qui dit si le juge sépare, pas la moyenne d'ensemble.
const parGroupe = { publiee: {}, rejetee: {} };
for (const [i, l] of lecons.entries()) {
  const texte = `TITRE: ${l.title}\n` + JSON.stringify(l.steps).slice(0, 5000);
  const [sans, avec] = await Promise.all([
    noter(CONSIGNE(false), texte),
    noter(CONSIGNE(true), texte),
  ]);
  for (const [k, v] of Object.entries(sans)) {
    if (typeof v === "number") (avant[k.replace(/_0_100$/, "")] ??= []).push(v);
  }
  for (const [k, v] of Object.entries(avec)) {
    if (typeof v !== "number") continue;
    const dim = k.replace(/_0_100$/, "");
    (apres[dim] ??= []).push(v);
    (parGroupe[l.groupe][dim] ??= []).push(v);
  }
  process.stdout.write(`  ${i + 1}/${lecons.length}\r`);
}

const stat = (v) => {
  if (!v?.length) return null;
  const m = v.reduce((a, b) => a + b, 0) / v.length;
  const et = Math.sqrt(v.reduce((s, x) => s + (x - m) ** 2, 0) / v.length);
  return { min: Math.min(...v), max: Math.max(...v), m, et };
};

console.log("\n  dimension".padEnd(16) + "  SANS barème".padEnd(26) + "  AVEC barème".padEnd(26) + "seuil  rejets");
for (const dim of Object.keys({ ...avant, ...apres })) {
  const a = stat(avant[dim]);
  const b = stat(apres[dim]);
  const seuil = SEUILS_IA[dim] ?? SEUIL_SCORE_IA;
  const fmt = (s) => (s ? `${s.min}-${s.max} moy ${s.m.toFixed(0)} ET ${s.et.toFixed(1)}` : "—");
  const rejets = b ? apres[dim].filter((v) => v < seuil).length : 0;
  console.log(
    "  " + dim.padEnd(14) + "  " + fmt(a).padEnd(24) + "  " + fmt(b).padEnd(24) +
      String(seuil).padStart(5) + "  " + rejets + "/" + (apres[dim]?.length ?? 0),
  );
}
// LE TEST DÉCISIF : l'écart entre les deux groupes, avec le barème.
console.log("\n  --- avec barème : le juge sépare-t-il publiées et rejetées ? ---");
console.log("  dimension".padEnd(16) + "publiées".padStart(10) + "rejetées".padStart(10) + "   écart");
for (const dim of Object.keys(apres)) {
  const p = stat(parGroupe.publiee[dim]);
  const r = stat(parGroupe.rejetee[dim]);
  if (!p || !r) continue;
  const ecart = p.m - r.m;
  console.log(
    "  " + dim.padEnd(14) + p.m.toFixed(0).padStart(10) + r.m.toFixed(0).padStart(10) +
      ("   " + (ecart >= 0 ? "+" : "") + ecart.toFixed(1)) + (Math.abs(ecart) < 3 ? "  ⚠ ne sépare pas" : ""),
  );
}
console.log(
  "\nUn écart proche de zéro veut dire que la dimension donne la même note à une\n" +
    "leçon publiée et à une leçon rejetée : elle ne juge rien. C'est le seul\n" +
    "test qui compte — l'amplitude seule peut être large sans rien séparer.\n",
);
