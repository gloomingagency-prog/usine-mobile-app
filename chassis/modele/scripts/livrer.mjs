#!/usr/bin/env node
// LIVRER — toute la chaîne de mise en ligne, en une commande.
//
// Pourquoi elle existe : la livraison se faisait en quatre gestes
// séparés (vérifier les types, déployer le serveur, publier la mise à
// jour de l'app, régénérer les captures de la fiche). Quatre gestes,
// c'est quatre occasions d'en oublier un — et l'oubli ne se voit pas :
// un serveur déployé sans son app, des captures qui montrent une
// version qui n'existe plus.
//
// L'ORDRE compte et il est imposé ici :
//   1. les types d'abord — on ne déploie pas ce qui ne compile pas ;
//   2. le SERVEUR avant l'app : une app qui demande une donnée que le
//      serveur ne sait pas encore servir est cassée, l'inverse non ;
//   3. la mise à jour de l'app ;
//   4. les captures EN DERNIER, sur l'app telle qu'elle vient d'être
//      publiée — c'est ce qui garantit qu'elles ne mentent jamais.
//
// Usage :
//   pnpm livrer -m "ce qui change"
//   pnpm livrer -m "…" --sans-captures   (si aucun émulateur sous la main)
import { execFileSync, execSync, spawnSync } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ICI = dirname(fileURLToPath(import.meta.url));
const RACINE = join(ICI, '..', '..', '..');
const EXPO = join(RACINE, 'apps', 'expo');

const arg = (nom, defaut = null) => {
  const i = process.argv.indexOf(nom);
  return i >= 0 ? (process.argv[i + 1] ?? true) : defaut;
};
const MESSAGE = arg('-m') ?? arg('--message') ?? 'mise a jour';
const SANS_CAPTURES = process.argv.includes('--sans-captures');

let etapeCourante = '';
function etape(t) {
  etapeCourante = t;
  console.log(`\n▸ ${t}`);
}
/**
 * Lance une commande et rend TOUT ce qu'elle a dit.
 *
 * `stdout` seul ne suffit pas : Vercel et EAS écrivent leurs lignes
 * utiles — l'URL de production, l'identifiant de mise à jour — sur la
 * sortie d'ERREUR, parce qu'ils la réservent aux messages de progression.
 * Ne lire que stdout faisait échouer la livraison juste après un
 * déploiement pourtant réussi.
 */
function courir(cmd, args, options = {}) {
  const r = spawnSync(cmd, args, {
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
    ...options,
  });
  if (r.error) throw r.error;
  const tout = `${r.stdout ?? ''}\n${r.stderr ?? ''}`;
  if (r.status !== 0) {
    throw new Error(`${cmd} a échoué (code ${r.status})\n${tout.trim().split('\n').slice(-8).join('\n')}`);
  }
  return tout;
}

/**
 * Lit un secret dans le .env du cockpit de l'usine.
 *
 * Le jeton Expo se posait à la main à chaque publication — un geste de
 * plus à ne pas oublier, et la livraison échouait juste après un
 * déploiement réussi quand on l'oubliait. Le .env de l'usine est la
 * source unique ; on l'y lit plutôt que de le dupliquer ici.
 */
function secretUsine(nom) {
  if (process.env[nom]) return process.env[nom];
  const candidats = [
    join(RACINE, '..', '..', 'usine-mobile-app', 'cockpit', '.env'),
    join(RACINE, '..', 'usine-mobile-app', 'cockpit', '.env'),
  ];
  for (const chemin of candidats) {
    if (!existsSync(chemin)) continue;
    const ligne = readFileSync(chemin, 'utf8')
      .split('\n')
      .filter((l) => l.startsWith(`${nom}=`))
      .pop();
    if (ligne) return ligne.slice(nom.length + 1).trim();
  }
  return null;
}

const debut = Date.now();
const fait = [];

try {
  // ---------------------------------------------------------- 1. types
  etape('Vérification des types');
  execFileSync('npx', ['tsc', '--noEmit'], { cwd: EXPO, stdio: 'inherit' });
  try {
    execFileSync('npx', ['tsc', '--noEmit', '-p', 'apps/next/tsconfig.json'], {
      cwd: RACINE, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024,
    });
  } catch (e) {
    // Le projet Next signale l'import de globals.css, qui n'est pas une
    // erreur de code : on ne bloque une livraison que sur du vrai.
    const sortie = String(e.stdout ?? '');
    const vraies = sortie.split('\n').filter((l) => l.includes('error') && !l.includes('globals.css'));
    if (vraies.length > 0) throw new Error(`Types du serveur :\n${vraies.join('\n')}`);
  }
  console.log('  ✓ mobile et serveur compilent');
  fait.push('types vérifiés');

  // -------------------------------------------------------- 2. serveur
  etape('Déploiement du serveur (Vercel, production)');
  const sortieVercel = courir('npx', ['vercel', '--prod', '--yes'], { cwd: RACINE });
  const alias = sortieVercel.match(/Aliased:\s*(\S+)/)?.[1];
  if (!alias) throw new Error('Vercel n’a pas renvoyé d’URL de production.');
  console.log(`  ✓ ${alias}`);
  fait.push(`serveur → ${alias}`);

  // Un déploiement n'est pas une mise en ligne (règle 9 de l'usine) :
  // on vérifie que les routes répondent AVANT de publier l'app dessus.
  etape('Vérification des routes en production');
  for (const [route, attendu] of [
    // La politique a déménagé sur le domaine du studio le 20/08/2026 :
    // cette URL doit désormais REDIRIGER, pas répondre. Un 200 ici
    // signifierait qu'une seconde politique est réapparue — donc deux
    // vérités qui divergeront.
    ['/privacy', 308],
    ['/api/dashboard?locale=fr', 401],
    ['/api/quests?locale=fr', 401],
  ]) {
    const code = execSync(
      `curl -s -o /dev/null -w '%{http_code}' "${alias}${route}"`,
      { encoding: 'utf8' },
    ).trim();
    if (Number(code) !== attendu) {
      throw new Error(`${route} répond ${code}, attendu ${attendu}.`);
    }
    console.log(`  ✓ ${route} → ${code}`);
  }

  // La politique vit maintenant ailleurs : une redirection vers une page
  // morte serait pire que pas de redirection du tout.
  for (const url of [
    'https://marnwellstudio.com/apps/{{NOM}}/privacy',
    'https://marnwellstudio.com/fr/apps/{{NOM}}/privacy',
    'https://marnwellstudio.com/delete-account',
  ]) {
    const code = execSync(`curl -s -o /dev/null -w '%{http_code}' "${url}"`, {
      encoding: 'utf8',
    }).trim();
    if (Number(code) !== 200) {
      throw new Error(`${url} répond ${code}, attendu 200 — la politique déclarée aux stores est morte.`);
    }
    console.log(`  ✓ ${url.replace('https://', '')} → ${code}`);
  }
  fait.push('routes vérifiées');

  // ------------------------------------------------------------ 3. app
  etape('Publication de la mise à jour de l’app');
  const jeton = secretUsine('EXPO_TOKEN');
  if (!jeton) {
    throw new Error(
      'EXPO_TOKEN introuvable (ni en variable d’environnement, ni dans le .env du cockpit).',
    );
  }
  const sortieEas = courir(
    'npx',
    ['eas-cli@latest', 'update', '--branch', 'preview', '--platform', 'android',
      '--message', MESSAGE, '--non-interactive'],
    { cwd: EXPO, env: { ...process.env, EXPO_TOKEN: jeton } },
  );
  const idMaj = sortieEas.match(/Android update ID\s+(\S+)/)?.[1];
  if (!idMaj) throw new Error('La publication n’a pas renvoyé d’identifiant.');
  console.log(`  ✓ ${idMaj}`);
  fait.push(`app → ${idMaj}`);

  // ------------------------------------------ 3bis. la mise à jour arrive-t-elle ?
  //
  // Publier n'est pas livrer. Le 2026-08-19, cette étape annonçait un
  // identifiant pendant que l'app installée restait figée : le serveur
  // ne servait rien pour le canal demandé, et rien ne le disait. On
  // interroge donc le serveur comme le ferait un appareil au démarrage,
  // et on exige que le manifeste servi soit CELUI qu'on vient de publier.
  etape('Vérification que la mise à jour est réellement servie');
  courir('node', [join(ICI, 'verifier-ota.mjs'), '--canal', 'preview', '--attendu', idMaj], {
    stdio: 'inherit',
  });
  fait.push('OTA vérifiée');

  // ------------------------------------------------------- 4. captures
  if (SANS_CAPTURES) {
    console.log('\n⚠ --sans-captures : les images de la fiche ne sont pas régénérées.');
  } else {
    etape('Captures de la fiche, sur la version qui vient d’être publiée');
    for (const langue of ['fr', 'en']) {
      execFileSync('node', [join(ICI, 'captures-store.mjs'), '--locale', langue], {
        cwd: join(RACINE, 'packages', 'db'),
        stdio: 'inherit',
      });
    }
    fait.push('captures fr + en');
  }
} catch (err) {
  console.error(`\n✗ Échec à l’étape « ${etapeCourante} »`);
  console.error(`  ${err.message.split('\n').slice(0, 6).join('\n  ')}`);
  if (fait.length > 0) console.error(`\n  Déjà fait : ${fait.join(' · ')}`);
  process.exit(1);
}

const minutes = ((Date.now() - debut) / 60000).toFixed(1);
console.log(`\n✔ Livré en ${minutes} min — ${fait.join(' · ')}\n`);
