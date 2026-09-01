#!/usr/bin/env node
// VÉRIFIER QU'UNE MISE À JOUR EST RÉELLEMENT SERVIE.
//
// Incident 2026-08-19 : `livrer` publiait, annonçait « app → <id> », et
// aucun appareil ne recevait rien — les APK construits localement
// n'embarquaient pas de canal, donc le serveur ne servait aucun
// manifeste. La livraison était verte pendant que l'app restait figée.
//
// Publier n'est pas livrer, exactement comme un push n'est pas une mise
// en ligne. Ce script fait ce que fait l'app au démarrage : il demande
// un manifeste au serveur d'Expo, AVEC les en-têtes d'un vrai appareil,
// et n'accepte que si le manifeste revient. Un manifeste vide est une
// livraison morte, pas un détail.
//
// Usage :
//   node scripts/verifier-ota.mjs                       (canal preview)
//   node scripts/verifier-ota.mjs --canal production
//   node scripts/verifier-ota.mjs --attendu <update-id>
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ICI = dirname(fileURLToPath(import.meta.url));
const RACINE = join(ICI, '..', '..', '..');

const arg = (nom, defaut = null) => {
  const i = process.argv.indexOf(nom);
  return i >= 0 ? (process.argv[i + 1] ?? true) : defaut;
};
const CANAL = arg('--canal', 'preview');
const ATTENDU = arg('--attendu', null);
const PLATEFORME = arg('--plateforme', 'android');

const appJson = JSON.parse(readFileSync(join(RACINE, 'apps', 'expo', 'app.json'), 'utf8')).expo;
const URL_MAJ = appJson.updates?.url;
const VERSION = appJson.version;

// La politique `appVersion` fait de la version de l'app la version
// d'exécution : un manifeste publié pour une AUTRE version ne
// s'appliquera jamais, même si le canal est bon.
const POLITIQUE = appJson.runtimeVersion?.policy ?? null;
const RUNTIME =
  typeof appJson.runtimeVersion === 'string'
    ? appJson.runtimeVersion
    : POLITIQUE === 'appVersion'
      ? VERSION
      : null;

if (!URL_MAJ) {
  console.error('✗ app.json ne déclare aucune URL de mise à jour.');
  process.exit(1);
}
if (!RUNTIME) {
  console.error(
    `✗ Version d'exécution indéterminable (politique « ${POLITIQUE} »). Ce script ne sait vérifier que « appVersion » ou une version figée.`,
  );
  process.exit(1);
}

console.log(`▸ Canal « ${CANAL} » · version d'exécution ${RUNTIME} · ${PLATEFORME}`);

const reponse = await fetch(URL_MAJ, {
  headers: {
    // Exactement ce qu'envoie expo-updates au démarrage. L'en-tête de
    // canal est celui dont l'absence a causé l'incident.
    'expo-channel-name': CANAL,
    'expo-runtime-version': RUNTIME,
    'expo-platform': PLATEFORME,
    'expo-protocol-version': '1',
    'expo-api-version': '1',
    'expo-expect-signature': 'false',
    accept: 'multipart/mixed,application/expo+json,application/json',
  },
});

if (reponse.status === 204 || reponse.headers.get('expo-protocol-version') === null) {
  console.error(
    `✗ Le serveur ne sert AUCUN manifeste pour ce canal (HTTP ${reponse.status}).\n` +
      `  Une app installée resterait sur son bundle embarqué, sans erreur visible.\n` +
      `  Vérifier qu'une mise à jour existe sur la branche liée au canal « ${CANAL} »,\n` +
      `  et que la version d'exécution publiée vaut bien ${RUNTIME}.`,
  );
  process.exit(1);
}

const corps = await reponse.text();

/**
 * Extrait le manifeste de la réponse multipart.
 *
 * Une expression régulière gloutonne échouait ici : elle avalait le
 * manifeste ET les parties suivantes (extensions, limites MIME) en un
 * seul bloc illisible. On compte donc les accolades, en ignorant celles
 * qui vivent à l'intérieur d'une chaîne — c'est la seule lecture qui
 * survit à un contenu arbitraire.
 */
function premierObjetJson(texte, depuis) {
  let profondeur = 0;
  let dansChaine = false;
  let echappe = false;
  for (let i = depuis; i < texte.length; i++) {
    const c = texte[i];
    if (echappe) { echappe = false; continue; }
    if (c === '\\') { echappe = true; continue; }
    if (c === '"') { dansChaine = !dansChaine; continue; }
    if (dansChaine) continue;
    if (c === '{') profondeur++;
    else if (c === '}' && --profondeur === 0) return texte.slice(depuis, i + 1);
  }
  return null;
}

const debut = corps.indexOf('{"id"');
const bloc = debut >= 0 ? premierObjetJson(corps, debut) : null;
if (!bloc) {
  console.error(`✗ Réponse sans manifeste exploitable (HTTP ${reponse.status}).`);
  console.error(corps.slice(0, 400));
  process.exit(1);
}

let manifeste;
try {
  manifeste = JSON.parse(bloc);
} catch {
  console.error('✗ Manifeste illisible.');
  console.error(bloc.slice(0, 400));
  process.exit(1);
}

const servi = manifeste.id;
const runtimeServi = manifeste.runtimeVersion ?? RUNTIME;
console.log(`  manifeste servi : ${servi}`);
console.log(`  version servie  : ${runtimeServi}`);

if (runtimeServi !== RUNTIME) {
  console.error(
    `✗ Le manifeste servi vise la version ${runtimeServi}, l'app installée tourne en ${RUNTIME}.\n` +
      `  Il ne s'appliquera jamais.`,
  );
  process.exit(1);
}

if (ATTENDU && servi !== ATTENDU) {
  console.error(
    `✗ Le serveur sert ${servi}, alors que la publication vient de créer ${ATTENDU}.\n` +
      `  Les appareils recevraient une version PLUS ANCIENNE que celle qu'on croit avoir livrée.`,
  );
  process.exit(1);
}

console.log(`✓ Mise à jour réellement servie sur « ${CANAL} »${ATTENDU ? ' — et c\'est bien celle publiée' : ''}.`);
