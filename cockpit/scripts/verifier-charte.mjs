#!/usr/bin/env node
// LES COULEURS EN DUR NE DOIVENT PAS REVENIR — mais toutes ne sont pas
// des défauts, et un contrôle qui ne fait pas le tri est un contrôle
// qu'on désactive au bout de deux jours.
//
// CE QUI A ÉTÉ PAYÉ (19/08/2026) : un bouton « copier » écrit en
// `rgba(255,255,255,0.65)`, hérité d'une maquette sombre, devenu
// littéralement invisible sur le fond clair du cockpit. Ce bouton EST la
// raison d'être de sa page — les valeurs y sont pour être collées dans
// des formulaires officiels. Un bouton qu'on ne voit pas, c'est une
// valeur qu'on retape à la main : c'est ainsi qu'une dénomination légale
// est partie de travers dans le moteur de Dun & Bradstreet, sur le
// formulaire qui commande toute la chaîne du store.
//
// POURQUOI UN CONTRÔLE QUI TRIE. Le premier comptage donnait « 78
// couleurs en dur » et invitait à tout purger. Or la quasi-totalité était
// légitime : les jetons se DÉFINISSENT bien par une valeur, un e-mail
// HTML ne peut pas lire les variables CSS d'une page, et une icône
// générée n'a pas de thème. Le défaut réel se comptait sur les doigts
// d'une main — deux, précisément.
//
// Un instrument qui crie sur du sain finit ignoré. C'est la quatrième
// fois en trois jours que ce piège se présente (l'amplitude du gate, les
// liens comptés comme cibles tactiles, l'écart-type d'une dimension qui
// triait pourtant) : un contrôle n'alerte que sur ce dont la conséquence
// est prouvée.
//
// Usage : node scripts/verifier-charte.mjs   (code 1 si défaut)
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, dirname, relative, extname } from "node:path";
import { fileURLToPath } from "node:url";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = join(RACINE, "src");

const COULEUR = /(#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\))/g;

/**
 * Les usages LÉGITIMES d'une couleur littérale. Chacun s'explique, et
 * l'explication est le seul rempart contre la tentation d'élargir cette
 * liste jusqu'à ce que le contrôle ne serve plus à rien.
 */
const EXEMPTIONS = [
  {
    quoi: "définition des jetons du thème",
    // C'est le seul endroit où une couleur DOIT être écrite en clair :
    // `--accent: #0e7a6e`. Interdire ici reviendrait à interdire d'avoir
    // une charte.
    //
    // DEUX fichiers, depuis le 13/09/2026 : la recette IDENTITE_PROJET sépare
    // la MATIÈRE (globals.css, partagée entre projets) de la CHARTE
    // (identite.css, jamais copiée). Ne reconnaître que globals.css rendait
    // rouge la séparation que la trame demande — un contrôle qui interdit la
    // bonne pratique se fait désactiver, et emporte les neuf autres.
    test: (fichier, ligne) =>
      /(globals|identite)\.css$/.test(fichier) && /--[a-z0-9-]+\s*:/.test(ligne),
  },
  {
    quoi: "e-mail HTML",
    // Un client de messagerie ne lit ni les variables CSS ni la feuille
    // de style de l'application : les couleurs y sont forcément en clair.
    test: (fichier, _l, contenu) =>
      /resend\.com|<html|<div style=|role="status"/i.test(contenu) &&
      /email|mail|lien-magique|veille|webhook|idee-action/i.test(fichier),
  },
  {
    quoi: "image ou icône générée",
    // Rendues hors du document (ImageResponse, SVG, manifeste) : aucun
    // thème ne s'y applique.
    test: (fichier) =>
      /icon|pwa-|opengraph|manifest|\.svg$/i.test(fichier),
  },
  {
    quoi: "couleur de barre système",
    // `themeColor` est lu par le système d'exploitation, pas par la page.
    test: (_f, ligne) => /themeColor|theme-color/.test(ligne),
  },
];

function fichiers(dossier) {
  const sortie = [];
  for (const entree of readdirSync(dossier)) {
    const chemin = join(dossier, entree);
    if (statSync(chemin).isDirectory()) {
      sortie.push(...fichiers(chemin));
    } else if ([".ts", ".tsx", ".css", ".svg"].includes(extname(chemin))) {
      sortie.push(chemin);
    }
  }
  return sortie;
}

const defauts = [];
let exemptes = 0;

for (const chemin of fichiers(SRC)) {
  const contenu = readFileSync(chemin, "utf8");
  const court = relative(RACINE, chemin);
  contenu.split("\n").forEach((ligne, i) => {
    const trouvees = ligne.match(COULEUR);
    if (!trouvees) return;
    // Un commentaire qui CITE une couleur (« le repli était #23232b »)
    // documente un incident : le signaler ferait supprimer l'explication.
    if (/^\s*(\/\/|\*|\/\*|<!--)/.test(ligne)) return;
    const exempte = EXEMPTIONS.find((e) => e.test(court, ligne, contenu));
    if (exempte) {
      exemptes += trouvees.length;
      return;
    }
    for (const couleur of trouvees) {
      defauts.push({ fichier: court, ligne: i + 1, couleur, texte: ligne.trim().slice(0, 90) });
    }
  });
}

console.log(
  `\nCharte : ${defauts.length} couleur(s) en dur à corriger · ${exemptes} usage(s) légitime(s) ignoré(s)\n`,
);
if (!defauts.length) {
  console.log("✓ Toutes les couleurs d'interface passent par les jetons du thème.\n");
  process.exit(0);
}
for (const d of defauts) {
  console.log(`  ${d.fichier}:${d.ligne}  ${d.couleur}`);
  console.log(`     ${d.texte}`);
}
console.log(
  "\nUtiliser un jeton : var(--accent), var(--go), var(--danger), var(--muted)…\n" +
    "Une couleur écrite en clair dans un composant ne suit ni le thème sombre ni\n" +
    "un changement de charte — et c'est ainsi qu'un bouton devient invisible.\n",
);
process.exit(1);
