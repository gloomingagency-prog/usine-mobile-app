#!/usr/bin/env node
// BANC DE MESURE DU COCKPIT — on regarde avant de retoucher.
//
// POURQUOI un script et pas un coup d'œil : le cockpit se consulte au
// TÉLÉPHONE, et c'est là qu'il devient illisible. Juger sa clarté sur un
// écran de portable de 15 pouces, c'est juger un autre produit. Ce banc
// rend les deux largeurs, mesure ce qui déborde et ce qui est trop petit
// pour un pouce, et garde les images — donc une correction se PROUVE par
// une seconde capture, au lieu de se décréter.
//
// Il forge un cookie de session signé plutôt que de dérouler la
// connexion par e-mail : le sujet ici est la mise en page, pas
// l'authentification, et faire aller-retour dans une boîte mail à chaque
// mesure garantirait qu'on ne mesure plus jamais.
//
// Usage : node scripts/captures-cockpit.mjs [--base http://localhost:3000]
import { chromium } from 'playwright';
import { readFileSync, mkdirSync, rmSync, existsSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const RACINE = join(dirname(fileURLToPath(import.meta.url)), '..');
const SORTIE = join(RACINE, 'docs', 'captures');

const arg = (nom, defaut) => {
  const i = process.argv.indexOf(`--${nom}`);
  return i > -1 ? process.argv[i + 1] : defaut;
};
const BASE = arg('base', 'http://localhost:3000');

// La DERNIÈRE occurrence fait foi : `.env` s'édite en append-only.
function variable(nom) {
  const lignes = readFileSync(join(RACINE, '.env'), 'utf8')
    .split('\n')
    .filter((l) => l.startsWith(`${nom}=`));
  if (!lignes.length) throw new Error(`${nom} absent de cockpit/.env`);
  return lignes[lignes.length - 1].slice(nom.length + 1).trim();
}

async function jetonSession(secret) {
  const exp = Date.now() + 3600 * 1000;
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(`cockpit:${exp}`));
  const hex = Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return `${exp}.${hex}`;
}

const PAGES = [
  { nom: 'accueil', url: '/' },
  { nom: 'idees', url: '/idees' },
  { nom: 'decisions', url: '/decisions' },
  { nom: 'apps', url: '/apps' },
  { nom: 'fiche-app', url: '/apps/promptlandia' },
  { nom: 'comptes', url: '/comptes' },
  { nom: 'contenu', url: '/contenu' },
  { nom: 'couts', url: '/couts' },
  { nom: 'chemin', url: '/chemin' },
  { nom: 'sante', url: '/sante' },
  { nom: 'statut', url: '/statut' },
  { nom: 'docs', url: '/docs' },
];

const FORMATS = [
  { nom: 'mobile', viewport: { width: 390, height: 844 }, mobile: true },
  { nom: 'bureau', viewport: { width: 1440, height: 900 }, mobile: false },
];

/**
 * Ce qu'on mesure, et pourquoi c'est CELA.
 *
 * - Débordement horizontal : une page qui se balade latéralement sur un
 *   téléphone donne l'impression que l'outil est cassé.
 * - Cibles de moins de 40 px : Apple et Google recommandent 44 px ; en
 *   dessous, on tape à côté, et sur un cockpit ça veut dire valider la
 *   mauvaise décision.
 * - DENSITÉ : le nombre de blocs et de mots au-dessus de la ligne de
 *   flottaison. C'est la mesure qui parle de « pas clair » — une page
 *   qui ouvre sur quarante éléments ne se lit pas, elle se subit.
 */
const MESURES = () => {
  const doc = document.documentElement;
  // ON NE COMPTE QUE LES VRAIES CIBLES. Un lien DANS une phrase n'est
  // pas un bouton : il se lit, et on le suit à l'occasion. Compter sa
  // hauteur de ligne comme un défaut faisait crier « 114 cibles trop
  // petites » sur une page qui n'en avait que trois — et un banc qui
  // crie au loup, on cesse de l'écouter. Un lien affiché en `inline`
  // est du texte ; tout le reste est une cible qu'on vise au pouce.
  const petites = [...document.querySelectorAll('a, button, [role="button"], input, select')]
    .filter((el) => {
      if (el.tagName !== 'A') return true;
      return getComputedStyle(el).display !== 'inline';
    })
    .map((el) => ({ el, r: el.getBoundingClientRect() }))
    .filter(({ r }) => r.width > 0 && r.height > 0 && (r.height < 40 || r.width < 40))
    .map(({ el, r }) => `${el.tagName.toLowerCase()} « ${(el.textContent || '').trim().slice(0, 28)} » ${Math.round(r.width)}×${Math.round(r.height)}`);

  const hauteurEcran = window.innerHeight;
  const visibles = [...document.querySelectorAll('main *')].filter((el) => {
    const r = el.getBoundingClientRect();
    return r.top < hauteurEcran && r.bottom > 0 && r.width > 0 && r.height > 0;
  });
  const texteHaut = [...document.querySelectorAll('main *')]
    .filter((el) => el.children.length === 0 && el.getBoundingClientRect().top < hauteurEcran)
    .map((el) => (el.textContent || '').trim())
    .filter(Boolean)
    .join(' ');

  return {
    debordement: Math.max(0, doc.scrollWidth - doc.clientWidth),
    hauteurTotale: doc.scrollHeight,
    ecrans: +(doc.scrollHeight / hauteurEcran).toFixed(1),
    petitesCibles: petites.slice(0, 8),
    nbPetitesCibles: petites.length,
    blocsAuPremierEcran: visibles.length,
    motsAuPremierEcran: texteHaut.split(/\s+/).filter(Boolean).length,
    titres: [...document.querySelectorAll('main h1, main h2, main h3')]
      .map((h) => `${h.tagName} ${(h.textContent || '').trim().slice(0, 40)}`)
      .slice(0, 12),
  };
};

const secret = variable('AUTH_SECRET');
const jeton = await jetonSession(secret);

if (existsSync(SORTIE)) rmSync(SORTIE, { recursive: true, force: true });
mkdirSync(SORTIE, { recursive: true });

const navigateur = await chromium.launch();
const rapport = [];

for (const format of FORMATS) {
  const contexte = await navigateur.newContext({
    viewport: format.viewport,
    deviceScaleFactor: 2,
    isMobile: format.mobile,
    hasTouch: format.mobile,
  });
  await contexte.addCookies([
    {
      name: 'cockpit_session',
      value: jeton,
      url: BASE,
      httpOnly: true,
      sameSite: 'Lax',
    },
  ]);
  const page = await contexte.newPage();

  for (const p of PAGES) {
    const reponse = await page.goto(`${BASE}${p.url}`, { waitUntil: 'networkidle', timeout: 60000 });
    const statut = reponse?.status() ?? 0;
    if (statut !== 200) {
      rapport.push({ page: p.nom, format: format.nom, erreur: `HTTP ${statut}` });
      console.log(`  ✗ ${p.nom} [${format.nom}] — HTTP ${statut}`);
      continue;
    }
    // Laisser les polices se poser : capturer avant fausse la mesure de
    // densité autant que l'image.
    await page.waitForTimeout(600);
    const m = await page.evaluate(MESURES);
    const fichier = join(SORTIE, `${format.nom}-${p.nom}.png`);
    await page.screenshot({ path: fichier, fullPage: false });
    rapport.push({ page: p.nom, format: format.nom, ...m });
    const alerte = m.debordement > 0 ? ` ⚠ déborde de ${m.debordement}px` : '';
    console.log(
      `  ✓ ${p.nom} [${format.nom}] — ${m.ecrans} écrans, ` +
        `${m.blocsAuPremierEcran} blocs / ${m.motsAuPremierEcran} mots au 1er écran, ` +
        `${m.nbPetitesCibles} cibles < 40px${alerte}`,
    );
  }
  await contexte.close();
}

await navigateur.close();
writeFileSync(join(SORTIE, 'mesures.json'), JSON.stringify(rapport, null, 2));
console.log(`\n✔ Captures et mesures dans cockpit/docs/captures/`);
