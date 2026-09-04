#!/usr/bin/env node
// CRÉATION D'UNE APP DU PORTEFEUILLE.
//
// Ce script ne fabrique pas une app : il pose le socle qui a coûté cher
// et qu'on ne doit pas réécrire — la chaîne de livraison vérifiée, la
// capture de fiche automatisée, la structure du monorepo. Les écrans
// restent à écrire ; ce sont eux qui portent la valeur, et eux seuls.
//
// IL REFUSE DE TOURNER SANS « GO » DU GATE.
//
// Ce n'est pas une formalité. La règle 5 du dépôt existe parce qu'Apple a
// durci la guideline 4.3 en juin 2026 : retrait rétroactif des apps sans
// traction, exclusion du Developer Program pour soumissions répétées
// d'apps « low-effort ». Ce qui est en jeu n'est pas l'app qu'on crée,
// c'est le COMPTE qui porte tout le portefeuille. Un garde-fou qu'on peut
// contourner d'un `--force` ne garde rien : il n'y en a pas.
//
// Usage :
//   node chassis/create-app.mjs --nom mon-app --titre "Mon App" --scheme monapp
//   node chassis/create-app.mjs --lister-go     (voir ce que le gate autorise)
import { neon } from '@neondatabase/serverless';
import { readFileSync, writeFileSync, mkdirSync, existsSync, cpSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ICI = dirname(fileURLToPath(import.meta.url));
const RACINE_USINE = join(ICI, '..');
const DESTINATION_PORTEFEUILLE = join(process.env.HOME, 'code', 'usine-apps');

const arg = (nom) => {
  const i = process.argv.indexOf(`--${nom}`);
  return i > -1 ? process.argv[i + 1] : null;
};
const drapeau = (nom) => process.argv.includes(`--${nom}`);

// La DERNIÈRE occurrence fait foi : `.env` s'édite en append-only.
function variable(nom) {
  const chemin = join(RACINE_USINE, 'cockpit', '.env');
  const lignes = readFileSync(chemin, 'utf8')
    .split('\n')
    .filter((l) => l.startsWith(`${nom}=`));
  if (!lignes.length) throw new Error(`${nom} absent de cockpit/.env`);
  return lignes[lignes.length - 1].slice(nom.length + 1).trim();
}

const sql = neon(variable('DATABASE_URL'));

/**
 * Les dossiers qu'on a le droit de construire.
 *
 * DEUX VOIES, et la seconde n'est pas une faille — c'est la doctrine du
 * projet : « les seuils de viabilité choisissent OÙ investir l'effort de
 * lancement ; ils ne refusent JAMAIS une vente rentable ». Un gate qui
 * interdirait au propriétaire de construire ce à quoi il croit
 * inverserait le rapport : ce serait l'outil qui déciderait de l'argent,
 * alors que le principe du dépôt dit l'inverse.
 *
 *   · verdict `go` — le gate autorise ;
 *   · statut `retenue` AVEC une raison écrite — l'humain a tranché
 *     contre le verdict, et sa raison est enregistrée.
 *
 * Ce qui reste interdit : construire sur un `kill` (un fait bloquant
 * prouvé), ou sur un pivot qu'on n'a pas explicitement retenu. Et la
 * raison écrite n'est pas décorative : dans six mois, face à une app qui
 * marche ou qui échoue, c'est la seule trace qui dira si l'intuition
 * valait mieux que la mesure.
 */
async function dossiersConstructibles() {
  return sql`
    select i.id, i.titre, i.status::text as statut, v.probability p, v.dossier,
           i.metrics->'retenue_malgre_verdict'->>'raison' as raison_humaine
    from ideas i join viability_reports v on v.idea_id = i.id
    where v.verdict = 'go'
       or (i.status = 'retenue' and i.metrics ? 'retenue_malgre_verdict')
    order by v.probability desc`;
}

if (drapeau('lister-go')) {
  const gos = await dossiersConstructibles();
  if (!gos.length) {
    console.log('\nAucun dossier « go ». Rien ne peut être construit.\n');
    console.log('Ce n’est pas un blocage : c’est le gate qui fait son travail.');
    console.log('Voir les pivots dans le cockpit — un pivot dit ce qui manque.\n');
    process.exit(0);
  }
  console.log(`\n${gos.length} dossier(s) constructible(s) :\n`);
  for (const g of gos) {
    const pf = g.dossier?.proposition_finale ?? {};
    const voie = g.raison_humaine
      ? "RETENU par décision humaine, contre le verdict"
      : "autorisé par le gate";
    console.log(`  ${g.titre}  (p=${g.p} % · ${voie})`);
    if (g.raison_humaine) console.log(`    raison  ${g.raison_humaine.slice(0, 150)}`);
    console.log(`    id      ${g.id}`);
    console.log(`    cible   ${(pf.cible ?? '?').slice(0, 90)}`);
    console.log(`    killer  ${(pf.killer_feature ?? '?').slice(0, 90)}`);
    console.log(`    canal   ${(pf.canal_100 ?? '?').slice(0, 90)}\n`);
  }
  process.exit(0);
}

const nom = arg('nom');
const titre = arg('titre');
const scheme = arg('scheme') ?? nom;
const idee = arg('idee');

if (!nom || !titre) {
  console.error('Usage : --nom <slug> --titre "<Titre>" [--scheme <scheme>] [--idee <id>]');
  console.error('        --lister-go pour voir ce que le gate autorise.');
  process.exit(2);
}
if (!/^[a-z][a-z0-9-]*$/.test(nom)) {
  console.error(`« ${nom} » : le slug doit être en minuscules, chiffres et tirets.`);
  process.exit(2);
}

// LE GARDE-FOU. On exige un dossier « go », et on exige qu'il soit
// DÉSIGNÉ : construire « la première app go qui traîne » serait laisser
// le hasard choisir où partent les semaines de travail.
const gos = await dossiersConstructibles();
if (!gos.length) {
  console.error("\n✗ Aucun dossier constructible : aucune app ne peut être créée.\n");
  console.error('  Le gate n’autorise rien pour l’instant. C’est un résultat, pas une panne.');
  console.error('  `--lister-go` le confirmera, et le cockpit dit ce qui manque à chaque pivot.\n');
  process.exit(1);
}
// ON EXIGE TOUJOURS LA DÉSIGNATION, même quand un seul « go » existe.
// Le raccourci « s'il n'y en a qu'un, prends-le » paraît commode : il
// signifie qu'un `create-app --nom X --titre Y` lancé sans y penser
// rattache des semaines de travail au dossier qui se trouvait là. Sur
// une décision de cette taille, avoir à écrire l'identifiant est le
// dernier moment où l'on peut se raviser.
const retenu = idee ? gos.find((g) => g.id === idee) : null;
if (!retenu) {
  console.error('\n✗ Il faut DÉSIGNER le dossier à construire (--idee <id>).\n');
  console.error('  Dossiers « go » disponibles :');
  for (const g of gos) console.error(`    ${g.id}   ${g.titre} (p=${g.p} %)`);
  console.error('');
  process.exit(1);
}

const cible = join(DESTINATION_PORTEFEUILLE, nom);
if (existsSync(cible)) {
  console.error(`✗ ${cible} existe déjà — on n’écrase jamais une app.`);
  process.exit(1);
}

console.log(`\nCréation de « ${titre} » depuis le dossier ${retenu.id} (p=${retenu.p} %)`);

const remplacements = {
  '{{NOM}}': nom,
  '{{TITRE}}': titre,
  '{{SCHEME}}': scheme,
  '{{PAQUET}}': `com.gloomingagency.${nom.replace(/-/g, '')}`,
};

function copierEnSubstituant(source, destination) {
  cpSync(source, destination, { recursive: true });
}

mkdirSync(cible, { recursive: true });
copierEnSubstituant(join(ICI, 'modele'), cible);

// Substitution dans tous les fichiers texte du modèle.
import { readdirSync, statSync } from 'node:fs';
function parcourir(dossier) {
  for (const entree of readdirSync(dossier)) {
    const chemin = join(dossier, entree);
    if (statSync(chemin).isDirectory()) {
      parcourir(chemin);
      continue;
    }
    let contenu;
    try {
      contenu = readFileSync(chemin, 'utf8');
    } catch {
      continue; // binaire : rien à substituer
    }
    let modifie = contenu;
    for (const [jeton, valeur] of Object.entries(remplacements)) {
      modifie = modifie.split(jeton).join(valeur);
    }
    if (modifie !== contenu) writeFileSync(chemin, modifie);
  }
}
parcourir(cible);

// `chassis.json` retient les paramètres : une mise à jour du châssis peut
// être rejouée plus tard sans avoir à les redemander — et sans risquer
// qu'on en saisisse une variante.
writeFileSync(
  join(cible, 'chassis.json'),
  JSON.stringify(
    {
      nom,
      titre,
      scheme,
      paquet: remplacements['{{PAQUET}}'],
      ideeGate: retenu.id,
      probabiliteGate: retenu.p,
      creeLe: new Date().toISOString().slice(0, 10),
    },
    null,
    2,
  ) + '\n',
);

console.log(`✔ ${cible}\n`);
console.log('Ce qui est posé : structure du monorepo, chaîne de livraison vérifiée,');
console.log('capture de fiche automatisée, audit de contenu.');
console.log('Ce qui reste à écrire : les écrans et le modèle de données — c’est là');
console.log('qu’est la valeur, et c’est justement ce qui ne se recopie pas.\n');
