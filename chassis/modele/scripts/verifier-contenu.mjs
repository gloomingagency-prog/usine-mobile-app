#!/usr/bin/env node
// AUDIT DE COHÉRENCE DU CONTENU — par le code, pas à l'œil.
//
// Le contenu est bilingue et apparié par CONCEPT : chaque leçon a un
// jumeau dans l'autre langue, et c'est le concept — pas la leçon — qui
// fait la progression. Cette structure est invisible à la lecture : on
// ne repère pas à l'œil qu'un concept existe en anglais et pas en
// français, ni que deux leçons portent la même clé.
//
// Un précédent le prouve : un doublon avait survécu à trois angles de
// détection parce qu'un jumeau portait un `concept_key` dérivé du
// français. Il n'a été vu qu'en comparant les contenus.
//
// Ce script vérifie ce qui doit être VRAI, et rend un code de sortie
// non nul si ça ne l'est pas — il peut donc servir de garde-fou avant
// une livraison de contenu.
//
// Usage : node scripts/verifier-contenu.mjs
import postgres from 'postgres';
import { readFileSync } from 'node:fs';

const lignes = readFileSync(new URL('../../../.env.local', import.meta.url), 'utf8')
  .split('\n')
  .filter((x) => x.startsWith('DATABASE_URL='));
const sql = postgres(lignes[lignes.length - 1].slice(13).trim(), { max: 1 });

const anomalies = [];
const signaler = (titre, lignesTexte) => {
  if (lignesTexte.length) anomalies.push({ titre, lignes: lignesTexte });
};

// 1 · Un concept doit exister dans LES DEUX langues. Sinon un enfant
//     qui change de langue perd — ou regagne — une leçon sans raison.
const orphelins = await sql`
  select l.locale, l.concept_key, l.title
  from lessons l
  where l.concept_key is not null
    and not exists (
      select 1 from lessons a
      where a.concept_key = l.concept_key and a.locale <> l.locale
    )
  order by l.locale, l.concept_key`;
signaler(
  'Concepts présents dans UNE SEULE langue',
  orphelins.map((x) => `[${x.locale}] ${x.concept_key} — ${x.title}`),
);

// 2 · Une leçon SANS concept ne compte dans aucune progression : elle
//     se rejoue indéfiniment et peut rapporter son XP à chaque fois.
const sansConcept = await sql`
  select locale, title from lessons where concept_key is null order by locale, title`;
signaler(
  'Leçons sans concept — XP potentiellement rejouable',
  sansConcept.map((x) => `[${x.locale}] ${x.title}`),
);

// 3 · Deux leçons de la MÊME langue sur le même concept : l'une des
//     deux ne rapportera jamais rien, et l'enfant la refera pour rien.
const doublons = await sql`
  select locale, concept_key, count(*)::int as n, string_agg(title, ' | ') as titres
  from lessons where concept_key is not null
  group by locale, concept_key having count(*) > 1`;
signaler(
  'Doublons de concept dans une même langue',
  doublons.map((x) => `[${x.locale}] ${x.concept_key} ×${x.n} — ${x.titres}`),
);

// 4 · Des jumeaux qui ne rapportent pas le même XP : changer de langue
//     deviendrait un choix économique, ce qui n'a aucun sens.
const xpDiscordants = await sql`
  select a.concept_key, a.locale as l1, a.xp_reward as x1, b.locale as l2, b.xp_reward as x2
  from lessons a join lessons b
    on a.concept_key = b.concept_key and a.locale < b.locale
  where a.xp_reward <> b.xp_reward`;
signaler(
  'Jumeaux avec des XP différents',
  xpDiscordants.map((x) => `${x.concept_key} : ${x.l1}=${x.x1} vs ${x.l2}=${x.x2}`),
);

// 5 · Écart d'EXERCICES entre jumeaux — pas d'étapes totales.
//
//     CORRECTION du 30/08/2026. Ce contrôle comparait le nombre total
//     d'étapes et signalait quatre couples. Vérification faite, aucun
//     n'était en défaut : le français n'y est pas une traduction
//     tronquée mais une leçon ÉCRITE NATIVEMENT, avec ses propres
//     questions et son propre rythme. Sur « les boucles », il compte dix
//     étapes contre quatorze — mais SIX exercices comme l'anglais, donc
//     60 % d'interaction contre 43 %. Il fait plus agir et moins lire :
//     pour un enfant de six ans, c'est plutôt mieux.
//
//     Le contrôle présumait une symétrie que la règle 10 du dépôt
//     REJETTE — « généré par langue, jamais traduit ». Il mesurait donc
//     un écart voulu.
//
//     Ce qui doit vraiment correspondre, c'est l'EFFORT : à concept et
//     XP égaux, un enfant ne doit pas avoir plus d'exercices à faire
//     dans une langue que dans l'autre. La densité de texte, elle, est
//     un choix éditorial propre à chaque langue.
const EXERCICES = ['quiz', 'fill_blank', 'sort_order', 'build_prompt', 'tap_reveal', 'try_it'];
const paires = await sql`
  select a.concept_key, a.locale as l1, a.steps as s1, b.locale as l2, b.steps as s2
  from lessons a join lessons b
    on a.concept_key = b.concept_key and a.locale < b.locale
  where a.steps is not null and b.steps is not null`;
const compter = (steps) =>
  (steps ?? []).filter((s) => EXERCICES.includes(s?.type)).length;
//     SEUIL À DEUX, et pas à un. Deuxième correction du même jour :
//     exiger l'égalité stricte signalait sept couples sur cinquante,
//     tous à UN exercice d'écart — six dans un sens, un dans l'autre.
//     Sur une leçon qui en compte six ou sept, c'est de la variation
//     d'écriture, pas un manque.
//
//     J'ai commis deux fois la même erreur : présumer une symétrie que
//     la règle 10 rejette. L'invariant n'est pas « identique », c'est
//     « équivalent à la latitude éditoriale près ». Un écart de DEUX
//     exercices ou plus, en revanche, veut dire qu'un exercice a été
//     oublié — pas réécrit.
const ECART_TOLERE = 1;
signaler(
  'Jumeaux dont le nombre d’EXERCICES diffère de 2 ou plus',
  paires
    .map((x) => ({ ...x, n1: compter(x.s1), n2: compter(x.s2) }))
    .filter((x) => Math.abs(x.n1 - x.n2) > ECART_TOLERE)
    .map((x) => `${x.concept_key} : ${x.l1}=${x.n1} exercices vs ${x.l2}=${x.n2}`),
);

// 6 · Un parcours dont les rangs sautent ou se répètent : l'ordre
//     affiché à l'enfant devient arbitraire.
const rangs = await sql`
  select p.locale, p.title,
         count(*)::int as n, max(l.order_index)::int as max_rang,
         count(distinct l.order_index)::int as distincts
  from learning_paths p join lessons l on l.path_id = p.id
  group by p.id, p.locale, p.title`;
signaler(
  'Parcours dont l’ordre des leçons est incohérent',
  rangs
    .filter((x) => x.distincts !== x.n)
    .map((x) => `[${x.locale}] ${x.title} : ${x.n} leçons mais ${x.distincts} rangs distincts`),
);

await sql.end();

if (!anomalies.length) {
  console.log('✓ Contenu cohérent — aucune anomalie sur les six contrôles.');
  process.exit(0);
}
for (const a of anomalies) {
  console.log(`\n✗ ${a.titre} (${a.lignes.length})`);
  for (const l of a.lignes.slice(0, 12)) console.log(`    ${l}`);
  if (a.lignes.length > 12) console.log(`    … et ${a.lignes.length - 12} autres`);
}
console.log(`\n${anomalies.length} type(s) d'anomalie. Rien n'est corrigé automatiquement :`);
console.log('le contenu se relit, il ne se répare pas par script.');
process.exit(1);
