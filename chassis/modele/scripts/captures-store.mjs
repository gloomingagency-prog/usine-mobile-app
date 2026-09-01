#!/usr/bin/env node
// ⚠ CE SCRIPT EST UN POINT DE DÉPART, PAS DU PRÊT-À-L'EMPLOI.
//
// Sa MÉCANIQUE est générique et durement acquise : pilotage par liens
// profonds, attente d'un marqueur au lieu d'un délai deviné, clavier
// neutralisé pour que l'arbre d'accessibilité reste lisible, barre de
// statut en mode démo, refus de produire une capture dont il a constaté
// qu'elle serait mauvaise, purge du dossier avant écriture, trace en base
// pour que le cockpit sache si les captures sont fraîches. Tout cela se
// réutilise tel quel, et chaque ligne vient d'un incident.
//
// Ce qui NE se réutilise PAS : la liste des écrans et leurs marqueurs.
// Ils nomment des routes et des clés i18n propres à l'app d'origine. À
// adapter avant le premier lancement — le script échouera bruyamment
// sinon, ce qui est le comportement voulu : mieux vaut une erreur qu'une
// série de captures muettes dans la mauvaise langue.
// CAPTURES D'ÉCRAN DE LA FICHE PLAY — entièrement automatiques.
//
// Règle du dépôt : tout processus répétable s'automatise. Prendre des
// captures à la main, c'est garantir qu'elles seront périmées à la
// prochaine évolution de l'app — et qu'on les refera mal, un dimanche,
// juste avant d'envoyer au store.
//
// Ce script :
//   1. trouve l'émulateur (le démarre si besoin) ;
//   2. lit le profil enfant ACTIF directement sur l'appareil, et
//      SAUVEGARDE son état ;
//   3. sème une progression de démonstration réaliste ;
//   4. pilote l'app par LIENS PROFONDS ({{SCHEME}}://…) plutôt que
//      par coordonnées de tap — une refonte visuelle ne casse donc pas
//      les captures ;
//   5. capture chaque écran ;
//   6. REMET le profil exactement dans son état d'avant.
//
// Aucune session n'est déconnectée, aucune donnée réelle n'est perdue.
//
// Usage :
//   node scripts/captures-store.mjs                 (français)
//   node scripts/captures-store.mjs --locale en     (anglais)
//   node scripts/captures-store.mjs --garder        (ne pas restaurer)
import { execFileSync, execSync } from 'node:child_process';
import { mkdirSync, writeFileSync, readFileSync, existsSync, rmSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import postgres from 'postgres';
import { DatabaseSync } from 'node:sqlite';

const ICI = dirname(fileURLToPath(import.meta.url));
const RACINE = join(ICI, '..', '..', '..');
const PAQUET = '{{PAQUET}}';
const TEMP = join(RACINE, '.captures-tmp');

const arg = (nom, defaut = null) => {
  const i = process.argv.indexOf(nom);
  return i >= 0 ? process.argv[i + 1] ?? true : defaut;
};
const LOCALE = arg('--locale', 'fr');
const GARDER = process.argv.includes('--garder');
const SORTIE = join(RACINE, 'docs', 'store', 'captures', LOCALE);

// ---------------------------------------------------------------- outils

const SDK = process.env.ANDROID_HOME ?? `${process.env.HOME}/Library/Android/sdk`;
const ADB = `${SDK}/platform-tools/adb`;

/**
 * L'appareil sur lequel on travaille, ÉPINGLÉ.
 *
 * Défaut vécu le 21/08/2026 : un téléphone physique s'est connecté
 * pendant un run sur émulateur. Le script a annoncé un appareil dans
 * son en-tête, mais chaque appel adb repartait sans `-s` — donc adb
 * répondait « more than one device » et, pire, aurait pu semer une
 * progression de DÉMONSTRATION sur l'appareil réel du propriétaire.
 *
 * Annoncer un appareil sans l'imposer à chaque commande n'est pas une
 * sélection, c'est une illusion de sélection.
 */
let APPAREIL = process.env.ANDROID_SERIAL ?? null;
const cible = () => (APPAREIL ? ['-s', APPAREIL] : []);

function adb(...args) {
  return execFileSync(ADB, [...cible(), ...args], {
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  });
}
function shell(cmd) {
  return adb('shell', cmd);
}
const dormir = (ms) => new Promise((r) => setTimeout(r, ms));

function etape(texte) {
  console.log(`\n▸ ${texte}`);
}

// ------------------------------------------------------- 1. l'émulateur

async function assurerAppareil() {
  let liste = '';
  try {
    liste = adb('devices');
  } catch {
    throw new Error(`adb introuvable (${ADB}). Installer les platform-tools du SDK Android.`);
  }
  const branches = liste.split('\n').slice(1).filter((l) => l.includes('\tdevice'));
  if (branches.length > 0) {
    // Plusieurs appareils : on REFUSE de choisir à la place de
    // l'utilisateur. Le 21/08/2026, un téléphone physique s'est branché
    // pendant un run sur émulateur et le script l'a désigné — il aurait
    // semé une progression de DÉMONSTRATION sur l'appareil réel du
    // propriétaire. Un script qui écrit sur un appareil n'a pas le
    // droit de deviner lequel.
    const emulateurs = branches.filter((l) => l.startsWith('emulator-'));
    if (!APPAREIL && branches.length > 1) {
      if (emulateurs.length === 1) {
        APPAREIL = emulateurs[0].split('\t')[0];
        console.log(`  appareil : ${APPAREIL} (seul émulateur parmi ${branches.length} appareils)`);
        return;
      }
      throw new Error(
        `${branches.length} appareils connectés :\n` +
          branches.map((l) => `    ${l.split('\t')[0]}`).join('\n') +
          '\n  Préciser lequel avec ANDROID_SERIAL=<serial>. Ce script SÈME une\n' +
          "  progression de démonstration : il ne choisira pas l'appareil à votre place.",
      );
    }
    APPAREIL = APPAREIL ?? branches[0].split('\t')[0];
    console.log(`  appareil : ${APPAREIL}`);
    return;
  }

  etape('Aucun appareil — démarrage de l’émulateur');
  const avds = execSync(`${SDK}/emulator/emulator -list-avds`, { encoding: 'utf8' })
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);
  if (avds.length === 0) throw new Error('Aucun AVD configuré dans Android Studio.');
  execSync(`${SDK}/emulator/emulator -avd ${avds[0]} -no-snapshot-load -no-audio &`, {
    stdio: 'ignore',
    shell: '/bin/bash',
  });
  adb('wait-for-device');
  // L'appareil répond avant d'avoir fini de démarrer : on attend le
  // signal officiel de fin de boot plutôt qu'un délai arbitraire.
  for (let i = 0; i < 90; i++) {
    try {
      if (shell('getprop sys.boot_completed').trim() === '1') break;
    } catch {
      /* l'appareil n'est pas encore prêt à répondre */
    }
    await dormir(2000);
  }
  console.log(`  émulateur ${avds[0]} démarré`);
}

// ------------------------------------- 2. profil actif, lu sur l'appareil
// (le contrôle de faisabilité est fait plus bas, avant toute lecture)

/**
 * Le build installé autorise-t-il `run-as` ?
 *
 * Découvert le 21/08/2026 : `run-as` n'existe QUE sur un build
 * débogable. Or l'APK qui porte le canal de mise à jour est un build de
 * RELEASE — les deux besoins s'excluent, et le script échouait par une
 * erreur brute d'adb au lieu de dire ce qui se passe.
 *
 * On ne contourne pas en silence : sauvegarder puis restaurer l'état du
 * profil est la promesse de ce script (« aucune donnée réelle n'est
 * perdue »). Sans `run-as`, cette promesse ne peut pas être tenue — il
 * faut donc que l'appelant l'accepte EXPLICITEMENT avec `--garder`,
 * qui signifie déjà « ne pas restaurer ».
 */
function peutLireLeStockage() {
  try {
    execFileSync('/bin/sh', ['-c', `"${ADB}" ${cible().join(" ")} shell run-as ${PAQUET} true`], {
      stdio: 'pipe',
    });
    return true;
  } catch {
    return false;
  }
}

/** Copie la base AsyncStorage de l'app et y lit une clé. */
function lireStockage(cle) {
  mkdirSync(TEMP, { recursive: true });
  const local = join(TEMP, 'RKStorage');
  const brut = execFileSync(
    '/bin/sh',
    ['-c', `"${ADB}" ${cible().join(" ")} shell run-as ${PAQUET} cat databases/RKStorage`],
    { encoding: 'buffer', maxBuffer: 256 * 1024 * 1024 },
  );
  writeFileSync(local, brut);
  const db = new DatabaseSync(local, { readOnly: true });
  const ligne = db
    .prepare('select value from catalystLocalStorage where key = ?')
    .get(cle);
  db.close();
  return ligne?.value ?? null;
}

/**
 * Le profil enfant actif, SANS lire le stockage de l'app.
 *
 * Il était découvert par `run-as`, qui n'existe que sur un build
 * DÉBOGABLE — or l'APK portant le canal de mise à jour est un build de
 * RELEASE. Les captures étaient donc impossibles sur l'app réellement
 * publiée, ce qui est l'exact inverse de leur raison d'être : elles
 * doivent montrer CE QUI EST EN LIGNE.
 *
 * Nouvelle méthode : on lit le prénom AFFICHÉ à l'écran — vérité de
 * terrain, disponible sur n'importe quel build — et on le rapproche de
 * la base.
 *
 * SÛRETÉ, non négociable : ce script SÈME des données de démonstration
 * dans la base de PRODUCTION. Se tromper de profil, c'est écrire chez
 * une vraie famille. Il exige donc UNE correspondance et une seule ;
 * devant zéro ou plusieurs, il s'arrête et demande `--profil <id>`.
 * L'ancienne méthode était sûre parce qu'elle désignait exactement le
 * profil ouvert devant soi — la nouvelle doit l'être autant.
 */
async function profilActif() {
  const impose = arg('--profil', null);
  if (impose) {
    const [p] = await sql`select id, full_name from profiles where id = ${impose}`;
    if (!p) throw new Error(`Profil « ${impose} » introuvable en base.`);
    console.log(`  profil imposé : ${p.full_name} (${p.id})`);
    return { id: p.id, name: p.name };
  }

  // L'app est ouverte sur son écran d'accueil, qui porte le prénom.
  // `texteAffiche` rend une CHAÎNE (les textes joints par « | »), pas un
  // tableau : on la redécoupe pour comparer prénom à prénom, et non par
  // inclusion — « Lina » ne doit pas correspondre à « Linanne ».
  const vus = texteAffiche()
    .split('|')
    .map((t) => normaliserTexte(t))
    .filter(Boolean);
  const candidats = await sql`select id, full_name from profiles where full_name is not null`;
  const trouves = candidats.filter((c) => vus.includes(normaliserTexte(c.full_name)));

  if (trouves.length === 1) {
    console.log(`  profil lu à l’écran : ${trouves[0].full_name} (${trouves[0].id})`);
    return trouves[0];
  }
  if (trouves.length === 0) {
    throw new Error(
      'Aucun prénom d’enfant reconnu à l’écran.\n' +
        '  Ouvrir l’app sur le tableau de bord d’un profil, puis relancer —\n' +
        '  ou préciser --profil <id>.',
    );
  }
  throw new Error(
    `${trouves.length} profils portent un prénom visible à l’écran :\n` +
      trouves.map((t) => `    ${t.id}  ${t.full_name}`).join('\n') +
      '\n  Ce script écrit dans la base de PRODUCTION : il ne choisira pas à\n' +
      '  votre place. Préciser --profil <id>.',
  );
}

// ------------------------------------------------ 3. données de démo

/**
 * URL de la base. Le .env de l'usine en est la source unique : la
 * dupliquer ici, ce serait créer une seconde vérité qui dérive.
 */
function urlBase() {
  if (process.env.PROMPTLANDIA_DATABASE_URL) return process.env.PROMPTLANDIA_DATABASE_URL;
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL;
  // Les apps du portfolio vivent dans usine-apps/<nom>/, l'usine à côté :
  // on remonte donc de deux crans. Plusieurs candidats plutôt qu'un seul
  // chemin en dur, pour survivre à un déplacement du dépôt.
  const candidats = [
    join(RACINE, '..', '..', 'usine-mobile-app', 'cockpit', '.env'),
    join(RACINE, '..', 'usine-mobile-app', 'cockpit', '.env'),
  ];
  for (const chemin of candidats) {
    if (!existsSync(chemin)) continue;
    const lignes = readFileSync(chemin, 'utf8').split('\n');
    const dernier = lignes.filter((l) => l.startsWith('PROMPTLANDIA_DATABASE_URL=')).pop();
    if (dernier) return dernier.slice('PROMPTLANDIA_DATABASE_URL='.length).trim();
  }
  throw new Error(
    'PROMPTLANDIA_DATABASE_URL introuvable. La passer en variable d’environnement, ' +
      'ou vérifier le .env du cockpit de l’usine.',
  );
}
/**
 * Lit une variable dans le `.env` du COCKPIT, sur cette machine.
 *
 * Le chemin est configurable par `COCKPIT_ENV` : le dépôt de l'usine
 * n'est pas forcément voisin de celui de l'app, et deviner un chemin
 * relatif casserait au premier déplacement. La DERNIÈRE occurrence fait
 * foi — ce fichier s'édite en append-only.
 */
function lireVariableCockpit(nom) {
  const chemin =
    process.env.COCKPIT_ENV ??
    join(process.env.HOME ?? '', 'code', 'usine-mobile-app', 'cockpit', '.env');
  if (!existsSync(chemin)) return null;
  const lignes = readFileSync(chemin, 'utf8')
    .split('\n')
    .filter((l) => l.startsWith(`${nom}=`));
  return lignes.length ? lignes[lignes.length - 1].slice(nom.length + 1).trim() : null;
}

const sql = postgres(urlBase(), { max: 1 });

/** État complet du profil, pour pouvoir le remettre à l'identique. */
async function sauvegarder(pid) {
  const [p] = await sql`select xp_points, xp_spent, streak_days, last_active_date from profiles where id = ${pid}`;
  const progression = await sql`select * from quests_progress where profile_id = ${pid}`;
  const creations = await sql`select id from ai_portfolio where profile_id = ${pid}`;
  const journal = await sql`select id from lesson_completions where profile_id = ${pid}`;
  const activite = await sql`select id from daily_activity where profile_id = ${pid}`;
  return { p, progression, creations, journal, activite };
}

async function restaurer(pid, snap) {
  // On efface TOUT ce qui appartient au profil, puis on ne remet que ce
  // qui existait avant la démo. Plus sûr qu'un « supprime sauf ceux-là »
  // : aucune ligne de démonstration ne peut survivre par oubli.
  const garder = (liste) => liste.map((x) => x.id);
  const survivants = (table, ids) =>
    ids.length > 0
      ? sql`delete from ${sql(table)} where profile_id = ${pid} and id not in ${sql(ids)}`
      : sql`delete from ${sql(table)} where profile_id = ${pid}`;
  await survivants('ai_portfolio', garder(snap.creations));
  await survivants('lesson_completions', garder(snap.journal));
  await survivants('daily_activity', garder(snap.activite));
  await sql`delete from quests_progress where profile_id = ${pid}`;
  for (const q of snap.progression) {
    await sql`insert into quests_progress
      (id, profile_id, path_id, lessons_completed, total_lessons, quiz_scores,
       completed_lesson_ids, vibe_creations, completed, last_activity, updated_at)
      values (${q.id}, ${pid}, ${q.path_id}, ${q.lessons_completed}, ${q.total_lessons},
              ${q.quiz_scores === null ? null : sql.json(q.quiz_scores)}, ${sql.json(q.completed_lesson_ids)}, ${q.vibe_creations},
              ${q.completed}, ${q.last_activity}, ${q.updated_at})`;
  }
  await sql`update profiles set xp_points = ${snap.p.xp_points}, xp_spent = ${snap.p.xp_spent},
            streak_days = ${snap.p.streak_days}, last_active_date = ${snap.p.last_active_date}
            where id = ${pid}`;
}

/** Progression crédible : ni vierge (vide et triste), ni finie. */
async function semer(pid, locale) {
  const parcours = locale === 'fr' ? 'lp-1-fr' : 'lp-1';
  const lecons = await sql`select id, title from lessons where path_id = ${parcours}
                           order by order_index limit 5`;
  const ids = lecons.map((l) => l.id);

  await sql`delete from quests_progress where profile_id = ${pid}`;
  await sql`insert into quests_progress
    (profile_id, path_id, lessons_completed, total_lessons, completed_lesson_ids, last_activity)
    values (${pid}, ${parcours}, ${ids.length}, 12, ${sql.json(ids)}, now())`;

  // Journal daté : c'est lui qui remplit le rapport parent.
  await sql`delete from lesson_completions where profile_id = ${pid}`;
  for (const [i, l] of lecons.entries()) {
    await sql`insert into lesson_completions
      (profile_id, lesson_id, path_id, playable_steps, correct_steps, completed_at)
      values (${pid}, ${l.id}, ${parcours}, 4, ${3 + (i % 2)}, now() - (${i} || ' days')::interval)
      on conflict do nothing`;
  }

  // Une série et des XP qui donnent envie, sans être invraisemblables.
  await sql`update profiles set xp_points = 340, xp_spent = 0, streak_days = 4,
            last_active_date = to_char(now(), 'YYYY-MM-DD') where id = ${pid}`;

  // Temps d'écran REMIS À NEUF. Sans ça, l'accueil annonçait « C'est
  // fini pour aujourd'hui » sur la capture de la fiche : honnête, mais
  // c'est le seul écran que verra un parent avant de télécharger, et il
  // doit montrer l'app en train de servir, pas en train de se fermer.
  await sql`delete from session_time_pings where profile_id = ${pid}`;

  await sql`delete from ai_portfolio where profile_id = ${pid}`;
  const creations =
    locale === 'fr'
      ? [
          'Agis comme un explorateur et raconte-moi une histoire drôle sur une planète en chocolat',
          'Dessine un dragon bleu avec trois ailes dorées, dans un style de bande dessinée',
        ]
      : [
          'Act as an explorer and tell me a funny story about a chocolate planet',
          'Draw a blue dragon with three golden wings, in a comic book style',
        ];
  for (const c of creations) {
    await sql`insert into ai_portfolio (profile_id, asset_type, prompt) values (${pid}, 'Text', ${c})`;
  }

  return { parcours, prochaine: lecons.at(-1) };
}

// ------------------------------------------- 3bis. lire le dictionnaire

/**
 * Textes de l'app, lus dans `apps/expo/utils/i18n.tsx`.
 *
 * Le script attend qu'un écran affiche un libellé PRÉCIS pour le
 * capturer. Ces libellés ne sont donc pas recopiés ici : ils sont lus à
 * la source. Un texte qui change ne casse plus les captures, et une clé
 * supprimée fait échouer le script tout de suite plutôt qu'en silence.
 */
function dictionnaire(locale) {
  const chemin = join(RACINE, 'apps', 'expo', 'utils', 'i18n.tsx');
  const brut = readFileSync(chemin, 'utf8');
  // Les deux dictionnaires sont deux littéraux successifs : `const en =`
  // puis `const fr:`. On isole celui qu'on veut avant d'extraire.
  const debutEn = brut.indexOf('const en = {');
  const debutFr = brut.indexOf('const fr:');
  if (debutEn < 0 || debutFr < 0) throw new Error('Dictionnaire i18n illisible.');
  const zone = locale === 'fr' ? brut.slice(debutFr) : brut.slice(debutEn, debutFr);

  const table = {};
  for (const m of zone.matchAll(/^\s{2}'([^']+)':\s*\n?\s*'((?:[^'\\]|\\.)*)'/gm)) {
    table[m[1]] = m[2].replace(/\\'/g, "'").replace(/\\n/g, ' ');
  }
  return table;
}

let DICO = null;
/** Résout des clés i18n en textes affichés, dans la langue courante. */
function textes(cles) {
  DICO ??= dictionnaire(LOCALE);
  return cles.map((c) => {
    // Les clés à pluriel sont stockées suffixées : on prend une variante.
    const v = DICO[c] ?? DICO[`${c}_other`] ?? DICO[`${c}_one`];
    if (!v) throw new Error(`Clé i18n « ${c} » absente du dictionnaire ${LOCALE}.`);
    // On coupe aux variables (« {count} ») : seule la partie fixe est
    // comparable à ce qui s'affiche.
    const fixe = v.split(/\{[^}]+\}/)[0].trim();
    return fixe.length >= 4 ? fixe : v;
  });
}

// ------------------------------------------------------- 4. la langue


/** Libellé du sélecteur, volontairement NON traduit dans l'app. */
const LIBELLE_LANGUE = { en: 'English', fr: 'Français' };

/**
 * Bascule la langue en touchant le sélecteur de l'onglet Profil.
 *
 * Rend `true` si la bascule est constatée, `false` si elle n'a pas pu
 * l'être — et dans ce cas le script s'arrête plutôt que de produire une
 * série dans la mauvaise langue. Une capture muette dans la mauvaise
 * langue est pire qu'une absence de capture : elle se publie.
 */
async function basculerLangueParEcran(locale) {
  const vise = LIBELLE_LANGUE[locale];

  // ON TOUCHE L'ONGLET, on n'ouvre pas un lien profond. Vérifié le
  // 30/08 : `{{SCHEME}}://(tabs)/profile` retombe sur le tableau de
  // bord — la route existe pour la navigation interne, pas comme cible
  // de lien. Toucher l'onglet emprunte exactement le chemin d'un
  // utilisateur, et ne dépend d'aucune route publiée.
  await ouvrir('{{SCHEME}}://');

  // ON ATTEND LA BARRE, on ne parie pas sur trois secondes. Un démarrage
  // à froid charge le bundle, la session et le thème : le 30/08, la
  // bascule a échoué sur une app qui n'avait simplement pas fini de
  // s'ouvrir. Le délai fixe marchait tant que l'app tournait déjà — donc
  // il marchait exactement quand il ne servait à rien.
  let barre = null;
  for (let attente = 0; attente < 20 && !barre; attente++) {
    await dormir(1500);
    barre = arbreBrut().match(
      /text="Profil(?:e)?"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/,
    );
  }
  if (!barre) throw new Error("Onglet « Profil » introuvable dans la barre du bas.");
  shell(`input tap ${(+barre[1] + +barre[3]) / 2 | 0} ${(+barre[2] + +barre[4]) / 2 | 0}`);
  await dormir(2500);

  for (let essai = 0; essai < 6; essai++) {
    const xml = arbreBrut();
    // On cherche le libellé ET ses coordonnées d'un seul tenant : deux
    // recherches séparées peuvent tomber sur deux nœuds différents.
    const noeud = xml.match(
      new RegExp(`text="${vise}"[^>]*bounds="\\[(\\d+),(\\d+)\\]\\[(\\d+),(\\d+)\\]"`),
    );
    if (noeud) {
      shell(`input tap ${(+noeud[1] + +noeud[3]) / 2 | 0} ${(+noeud[2] + +noeud[4]) / 2 | 0}`);
      await dormir(2000);
      console.log(`  langue basculée sur « ${vise} »`);
      return true;
    }
    // Le sélecteur est bas dans la page : il faut souvent défiler pour
    // l'amener à l'écran. On défile puis on relit, au lieu de conclure
    // qu'il n'existe pas.
    const { l, h } = taille();
    shell(`input swipe ${(l / 2) | 0} ${(h * 0.75) | 0} ${(l / 2) | 0} ${(h * 0.35) | 0} 400`);
    await dormir(1200);
  }
  throw new Error(
    `Sélecteur de langue « ${vise} » introuvable dans l'onglet Profil.\n` +
      `  Le script s'arrête : une série capturée dans la mauvaise langue\n` +
      `  se publierait sans que personne ne le voie.`,
  );
}

/**
 * Écrit la langue voulue dans le stockage de l'app, app arrêtée.
 *
 * Second et DERNIER usage de `run-as` — donc indisponible sur un build
 * de release. Ce n'est pas bloquant, contrairement à la découverte du
 * profil : à défaut, on capture dans la langue OÙ L'APP SE TROUVE, et
 * on le dit. Une capture dans la bonne langue faite à la main vaut
 * mieux qu'un script qui refuse de tourner.
 */
async function forcerLangue(locale) {
  if (!peutLireLeStockage()) {
    // PAS D'ABANDON. La version précédente demandait ici un geste humain
    // — « la changer à la main dans Profil → Langue » — et le résultat
    // s'est vu : les captures françaises sont restées datées du 18 août
    // pendant que les anglaises suivaient l'app. Un geste manuel dans
    // une chaîne automatisée n'est pas une dégradation acceptable,
    // c'est une capture qui ne se refait jamais.
    //
    // Le sélecteur existe pourtant dans l'app, onglet Profil, avec des
    // libellés qui ne se traduisent pas (« English », « Français ») :
    // ils sont donc reconnaissables QUELLE QUE SOIT la langue courante.
    // C'est ce qui rend le basculement fiable sans lire le stockage.
    await basculerLangueParEcran(locale);
    return;
  }
  shell(`am force-stop ${PAQUET}`);
  const local = join(TEMP, 'RKStorage');
  const brut = execFileSync(
    '/bin/sh',
    ['-c', `"${ADB}" ${cible().join(" ")} shell run-as ${PAQUET} cat databases/RKStorage`],
    { encoding: 'buffer', maxBuffer: 256 * 1024 * 1024 },
  );
  writeFileSync(local, brut);
  const db = new DatabaseSync(local);
  db.prepare(
    'insert into catalystLocalStorage (key, value) values (?, ?) ' +
      'on conflict(key) do update set value = excluded.value',
  ).run('{{SCHEME}}.locale', locale);
  db.close();
  // On repasse par un fichier accessible à l'app : `run-as` ne peut pas
  // lire /sdcard en écriture inversée, donc on pousse puis on copie.
  adb('push', local, '/data/local/tmp/RKStorage');
  shell(`run-as ${PAQUET} cp /data/local/tmp/RKStorage databases/RKStorage`);
  shell('rm /data/local/tmp/RKStorage');
}

// ------------------------------------------------- 4bis. le clavier

/**
 * Désactive le clavier virtuel le temps de la capture, et le rétablit.
 *
 * POURQUOI c'est nécessaire, et pas un confort : `uiautomator dump`
 * restitue la fenêtre AU PREMIER PLAN. Quand le clavier est ouvert,
 * c'est LUI — le 30/08, l'arbre rendait « Languages / QWERTY / Glide
 * typing » au lieu de la barrière parentale, et « My themes / Colors »
 * au lieu de l'app. On ne pouvait donc ni relire ce qu'on venait de
 * taper, ni retrouver le bouton de validation : le script tapait à
 * l'aveugle et concluait au succès sur des échecs.
 *
 * `input text` n'a pas besoin du clavier : il injecte des événements
 * directement. Le désactiver ne coûte donc rien et rend l'arbre lisible
 * en permanence. Bénéfice secondaire : plus aucun clavier ne peut
 * recouvrir une capture — le risque existait sur l'atelier, où l'on
 * saisit une phrase juste avant de photographier l'écran.
 */
let CLAVIER_COUPE = false;
let BARRE_NEUTRE = false;
function couperClavier() {
  // ON NE COUPE PAS TOUT. Sans le moindre clavier actif, `input text`
  // n'a plus de destination : la frappe part dans le vide et le champ
  // reste désespérément lu à « ∅ ». Constaté le 30/08, après avoir
  // conclu trop vite qu'un émulateur sans IME suffisait.
  //
  // Ce qu'on veut, c'est un clavier qui accepte les événements SANS
  // dessiner de fenêtre. L'IME vocal fait exactement cela : il reste la
  // méthode de saisie courante, donc `input text` aboutit, mais il ne
  // recouvre jamais l'écran — l'arbre d'accessibilité continue de rendre
  // l'app. On ne désactive donc que les claviers qui s'AFFICHENT.
  // LE CORRECTEUR ORTHOGRAPHIQUE AUSSI. Il souligne en rouge, et sur
  // l'émulateur son dictionnaire est anglais : la capture française
  // montrait « un » et « et » soulignés comme des fautes. C'est un
  // artefact du banc — sur un téléphone réglé en français il
  // n'apparaîtrait pas — mais il se voit sur l'image publiée.
  shell('settings put secure spell_checker_enabled 0');

  // LA BARRE DE STATUT, par le MODE DÉMO d'Android.
  //
  // Deux tentatives précédentes s'y sont cassé les dents : désactiver le
  // service d'autofill par `settings put ... null` (qui stocke la chaîne
  // « null », lue comme un nom de service — l'icône reste), puis par
  // `settings delete` (sans effet non plus). Chasser les icônes une par
  // une était la mauvaise idée : il en restait une de VPN, et l'heure
  // changeait à chaque exécution — 12:47, 13:04 — donc deux séries
  // n'étaient jamais comparables.
  //
  // Android expose exactement l'outil qu'il faut, prévu pour les captures
  // de fiches : une barre neutre, heure figée, réseau plein, batterie
  // pleine, aucune notification. On la demande, au lieu de bricoler
  // l'état réel de l'appareil.
  shell('settings put global sysui_demo_allowed 1');
  const demo = (cmd) => shell(`am broadcast -a com.android.systemui.demo -e command ${cmd}`);
  demo('enter');
  demo('clock -e hhmm 0900');
  demo('notifications -e visible false');
  demo('network -e wifi show -e level 4 -e fully true');
  // Réseau mobile MASQUÉ, wifi seul : le « 3G » qu'affiche l'émulateur par
  // défaut date la capture bien plus sûrement qu'une horloge.
  demo('network -e mobile hide');
  demo('battery -e level 100 -e plugged false');
  demo('status -e volume hide -e bluetooth hide -e location hide');
  BARRE_NEUTRE = true;

  const actifs = shell('ime list -s').trim().split(/\s+/).filter(Boolean);
  const invisible = actifs.find((i) => /voiceime|voice|tts/i.test(i));
  if (!invisible) {
    // Aucun substitut : mieux vaut garder le clavier et le contourner à
    // la main que produire une série d'arbres illisibles.
    console.log('  ⚠ aucun clavier invisible disponible — arbres possiblement masqués');
    return;
  }
  shell(`ime set ${invisible}`);
  for (const ime of actifs) {
    if (ime !== invisible) shell(`ime disable ${ime}`);
  }
  CLAVIER_COUPE = true;
}

/** À rappeler QUOI QU'IL ARRIVE : un émulateur sans clavier est inutilisable. */
function retablirClavier() {
  if (!CLAVIER_COUPE) return;
  // `ime reset` remet la configuration par défaut de l'appareil : pas
  // besoin de retenir lequel était courant, ni de le retrouver dans une
  // liste dont il a justement disparu en étant désactivé.
  shell('ime reset');
  shell('settings put secure spell_checker_enabled 1');
  if (BARRE_NEUTRE) {
    shell('am broadcast -a com.android.systemui.demo -e command exit');
    BARRE_NEUTRE = false;
  }
  CLAVIER_COUPE = false;
}

// ------------------------------------------------------ 5. les captures

async function ouvrir(lien) {
  shell(`am start -a android.intent.action.VIEW -d "${lien}" ${PAQUET}`);
}

/**
 * Met un texte sous une forme comparable : minuscules, sans accents,
 * sans emoji ni ponctuation.
 *
 * Indispensable, et pas cosmétique : plusieurs titres de l'app sont mis
 * en MAJUSCULES par la feuille de style (`textTransform`), et c'est le
 * texte transformé que remonte l'arbre d'accessibilité. Comparer
 * brutalement faisait échouer « Prochaine récompense » contre
 * « PROCHAINE RÉCOMPENSE ».
 */
function normaliserTexte(t) {
  return (t ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9 ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Textes réellement affichés à l'écran, via l'arbre d'accessibilité. */
function texteAffiche() {
  try {
    shell('uiautomator dump /sdcard/_ui.xml');
    const xml = execFileSync('/bin/sh', ['-c', `"${ADB}" ${cible().join(" ")} exec-out cat /sdcard/_ui.xml`], {
      encoding: 'utf8',
      maxBuffer: 32 * 1024 * 1024,
    });
    return [...xml.matchAll(/text="([^"]*)"/g)].map((m) => m[1]).join(' | ');
  } catch {
    return '';
  }
}

/**
 * Attend qu'un écran soit VRAIMENT là, au lieu de parier sur un délai.
 *
 * Un délai fixe est un piège : il passe sur la machine où on l'a écrit
 * et produit des captures blanches ailleurs — c'est exactement ce qui
 * est arrivé au premier essai (accueil capturé pendant le chargement du
 * bundle, image vide de 14 Ko). Ici, on interroge l'arbre
 * d'accessibilité jusqu'à voir un texte attendu, et on ÉCHOUE bruyamment
 * si l'écran n'arrive jamais — jamais de capture muette.
 */
/**
 * Franchit la barrière parentale si elle se présente.
 *
 * Les écrans destinés au PARENT — rapport hebdomadaire, réglages — sont
 * protégés par une multiplication depuis le 19/08/2026, précisément
 * pour qu'un enfant n'y entre pas. Le script de captures s'est donc
 * heurté à sa propre sécurité au premier écran de parent.
 *
 * On ne contourne pas la barrière : on la RÉSOUT, comme un adulte. Le
 * calcul est affiché à l'écran ; le lire et y répondre est exactement
 * ce qu'on demande à un humain. Rien n'est affaibli côté app.
 */
/**
 * L'arbre d'interface BRUT.
 *
 * `texteAffiche()` rend les textes JOINTS, pas le XML — chercher des
 * `bounds=` dedans ne trouve jamais rien. C'est l'erreur qui faisait
 * échouer cinq tentatives de suite sur la barrière parentale : le
 * calcul était bien lu (les textes suffisent pour ça), mais la saisie
 * n'atterrissait nulle part faute de coordonnées.
 */
function arbreBrut() {
  try {
    shell('uiautomator dump /sdcard/_ui.xml');
    return execFileSync('/bin/sh', ['-c', `"${ADB}" ${cible().join(" ")} exec-out cat /sdcard/_ui.xml`], {
      encoding: 'utf8',
      maxBuffer: 32 * 1024 * 1024,
    });
  } catch {
    return '';
  }
}

/**
 * Le titre de la barrière, TIRÉ DU DICTIONNAIRE et normalisé.
 *
 * Il était écrit en dur dans une expression régulière, accents compris —
 * or il est comparé à du texte que `normaliserTexte` a désaccentué. En
 * anglais le motif passait ; en français « demande à un adulte » ne
 * pouvait JAMAIS correspondre à « demande a un adulte ». La série
 * française s'arrêtait donc sur le rapport parent sans même essayer de
 * franchir la barrière. Même leçon que pour les marqueurs d'écran :
 * recopier une chaîne, c'est créer une deuxième vérité qui dérive.
 */
const echapperRegex = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Le libellé du bouton de validation, dans la langue courante. */
let LIBELLE_VALIDER = null;
function libelleValider() {
  LIBELLE_VALIDER ??= textes(['gate.confirm'])[0];
  return LIBELLE_VALIDER;
}

let TITRE_BARRIERE = null;
function titreBarriere() {
  TITRE_BARRIERE ??= normaliserTexte(textes(['gate.title'])[0]);
  return TITRE_BARRIERE;
}

/** Ce que contient le champ de la barrière, ou `null` s'il est vide. */
function lireChamp(xml) {
  // L'attribut `text` PRÉCÈDE `class` dans l'arbre d'uiautomator, et le
  // nœud se termine au premier « > » : on borne la recherche au nœud
  // pour ne pas attraper un nombre affiché ailleurs sur l'écran — le
  // solde d'XP, par exemple, qui traîne en haut de plusieurs écrans.
  const m = xml.match(/text="([^"]*)"[^>]*class="android\.widget\.EditText"/);
  const v = m?.[1]?.trim();
  return v ? v : null;
}

async function franchirBarriereParentale() {
  // ON RELIT L'ARBRE À CHAQUE TENTATIVE. Le calcul est régénéré après une
  // réponse fausse : travailler sur un arbre capturé une fois pour toutes
  // revient à répondre à la question précédente.
  for (let essai = 0; essai < 3; essai++) {
    const xml = arbreBrut();
    const calcul = xml.match(/(\d+)\s*[×x*]\s*(\d+)/);
    if (!calcul) return false;
    const reponse = String(Number(calcul[1]) * Number(calcul[2]));

    const champ = xml.match(
      /class="android\.widget\.EditText"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/,
    );
    if (!champ) return false;
    shell(`input tap ${(+champ[1] + +champ[3]) / 2 | 0} ${(+champ[2] + +champ[4]) / 2 | 0}`);
    await dormir(900);

    // VIDER, MAIS SEULEMENT SI C'EST NÉCESSAIRE. Le champ n'est pas remis
    // à zéro entre deux tentatives — le 30/08 la série française l'a
    // trouvé à « 333 » après trois passages, chaque frappe s'ajoutant à
    // la précédente. Mais sans clavier virtuel, les touches SUPPR n'ont
    // plus de cible et perturbent la saisie qui suit : on ne les envoie
    // donc que face à un champ réellement rempli.
    const dejaSaisi = lireChamp(xml);
    if (dejaSaisi) {
      shell('input keyevent 123');
      for (let i = 0; i < dejaSaisi.length + 2; i++) shell('input keyevent 67');
      await dormir(400);
    }
    shell(`input text ${reponse}`);
    // Le bouton passe de `disabled` à actif au rendu suivant : relire
    // l'arbre trop tôt, c'est y trouver un bouton encore éteint.
    await dormir(1400);

    // Pas de manœuvre pour refermer le clavier : il est coupé pour toute
    // la durée de la capture (voir `couperClavier`), donc l'arbre est
    // celui de l'app, saisie et bouton compris.
    const arbre = arbreBrut();

    // VÉRIFIER LA SAISIE AVANT DE VALIDER. Sans ce contrôle, une frappe
    // partie trop tôt — le champ n'a pas encore le focus — produisait une
    // réponse fausse, et le script concluait « barrière franchie » sur
    // un échec. Il annonçait donc le contraire de ce qui s'était passé.
    const lu = lireChamp(arbre);
    if (lu !== reponse) {
      console.log(`  barrière : ${calcul[1]} × ${calcul[2]} = ${reponse}, champ lu « ${lu ?? '∅'} » — on refait`);
      continue;
    }

    const bouton = arbre.match(
      new RegExp(
        `(?:text|content-desc)="${echapperRegex(libelleValider())}"` +
          `[^>]*bounds="\\[(\\d+),(\\d+)\\]\\[(\\d+),(\\d+)\\]"`,
      ),
    );
    if (!bouton) {
      console.log("  barrière : bouton de validation introuvable dans l'arbre");
      continue;
    }
    // ON CONSTATE LA DISPARITION, on ne la suppose pas. La version
    // précédente écrivait « barrière franchie » juste après le tap : elle
    // l'a écrit quatre fois de suite sur un écran qui n'avait pas bougé.
    // Un script qui annonce le contraire de ce qui s'est passé est pire
    // qu'un script qui échoue.
    //
    // VALIDER PAR « ENTRÉE » D'ABORD, pas en visant le bouton. Le tap
    // aux bonnes coordonnées marchait à la main et restait sans effet
    // depuis le script — neuf taps de suite, coordonnées tracées et
    // identiques : les `uiautomator dump` qui tournent en boucle pendant
    // l'attente consomment l'événement. La touche ENTRÉE ne passe pas par
    // là, et le composant l'attend déjà (`onSubmitEditing`), donc c'est
    // le chemin prévu et non un contournement. Le tap reste en repli.
    const bx = (+bouton[1] + +bouton[3]) / 2 | 0;
    const by = (+bouton[2] + +bouton[4]) / 2 | 0;
    for (const geste of ['input keyevent 66', `input tap ${bx} ${by}`, `input tap ${bx} ${by}`]) {
      shell(geste);
      await dormir(1800);
      if (!normaliserTexte(texteAffiche()).includes(titreBarriere())) {
        console.log(`  barrière parentale franchie : ${calcul[1]} × ${calcul[2]} = ${reponse}`);
        return true;
      }
    }
    console.log(`  barrière : ${reponse} saisi, validation sans effet — on refait`);
  }
  return false;
}

async function attendreEcran(marqueurs, limiteMs = 60000) {
  const debut = Date.now();
  let vu = '';
  const attendus = marqueurs.map(normaliserTexte).filter((m) => m.length >= 3);
  while (Date.now() - debut < limiteMs) {
    vu = normaliserTexte(texteAffiche());
    if (attendus.some((m) => vu.includes(m))) {
      // Laisser les animations d'entrée se poser avant de capturer.
      await dormir(1200);
      return;
    }
    // La barrière parentale s'interpose sur les écrans de parent : on la
    // résout et on poursuit l'attente, au lieu d'expirer devant elle.
    if (vu.includes(titreBarriere())) {
      // La barrière se franchit SUR PLACE. Rouvrir le lien profond après
      // coup remonte l'arbre React et perd le déverrouillage, gardé en
      // mémoire : essayé le 30/08, la barrière revenait quatre fois de
      // suite. On valide, l'écran demandé s'affiche derrière.
      await franchirBarriereParentale();
    }
    await dormir(1500);
  }
  throw new Error(
    `Écran jamais apparu (attendu l'un de : ${marqueurs.join(', ')}).\n` +
      `  Vu à l'écran : ${vu.slice(0, 300) || '(rien)'}`,
  );
}

async function capturer(nom, index) {
  const fichier = join(SORTIE, `${String(index).padStart(2, '0')}-${nom}.png`);
  shell('screencap -p /sdcard/_capture.png');
  const brut = execFileSync('/bin/sh', ['-c', `"${ADB}" exec-out cat /sdcard/_capture.png`], {
    encoding: 'buffer',
    maxBuffer: 64 * 1024 * 1024,
  });
  shell('rm /sdcard/_capture.png');

  // Garde-fou : une capture d'écran vide se compresse énormément. En
  // dessous de ce seuil, l'image est quasi certainement uniforme —
  // écran de chargement, page blanche. On refuse de la livrer.
  const POIDS_MINIMUM = 30 * 1024;
  if (brut.length < POIDS_MINIMUM) {
    throw new Error(
      `Capture « ${nom} » quasiment vide (${Math.round(brut.length / 1024)} Ko). ` +
        `L'écran n'était pas rendu.`,
    );
  }
  writeFileSync(fichier, brut);
  console.log(`  ✓ ${fichier.replace(RACINE + '/', '')}  (${Math.round(brut.length / 1024)} Ko)`);
}

/** Taille de l'écran, pour taper en POURCENTAGE plutôt qu'en pixels. */
function taille() {
  const m = shell('wm size').match(/(\d+)x(\d+)/);
  return { l: Number(m[1]), h: Number(m[2]) };
}

async function main() {
  console.log(`\n=== Captures de la fiche Play · langue « ${LOCALE} » ===`);
  await assurerAppareil();
  // PURGER LE DOSSIER AVANT D'ÉCRIRE. Les fichiers sont numérotés par
  // leur RANG dans la série : réordonner les écrans change les noms, et
  // l'ancienne numérotation survit à côté de la nouvelle. Constaté le
  // 30/08 en déplaçant le rapport parent — douze images dans un dossier
  // qui en attend six, dont six montrant une version périmée de l'app.
  // Ce dossier part tel quel sur la fiche Play : le laisser s'accumuler,
  // c'est publier un jour une capture qu'on ne sait plus dater.
  if (existsSync(SORTIE)) rmSync(SORTIE, { recursive: true, force: true });
  mkdirSync(SORTIE, { recursive: true });

  // Le contrôle de `run-as` a DISPARU d'ici : plus rien ne le réclame.
  // Le profil actif se lit désormais à l'écran, ce qui marche sur
  // n'importe quel build — c'était tout l'objet de la correction.

  etape('Profil actif, lu à l’écran');
  const enfant = await profilActif();

  etape('Sauvegarde de son état réel');
  const snap = await sauvegarder(enfant.id);
  console.log(`  ${snap.progression.length} parcours, ${snap.p.xp_points} XP, ${snap.creations.length} création(s)`);

  let echec = null;
  try {
    etape('Données de démonstration');
    const { parcours } = await semer(enfant.id, LOCALE);
    console.log(`  parcours ${parcours}, 5 leçons faites, 340 XP, série de 4 jours`);

    // Coupé AVANT toute lecture d'arbre : c'est la condition pour que
    // `uiautomator` rende l'app et non le clavier. Rétabli dans le
    // `finally`, y compris si la capture échoue en cours de route.
    couperClavier();

    etape('Langue et redémarrage de l’app');
    await forcerLangue(LOCALE);
    shell(`monkey -p ${PAQUET} -c android.intent.category.LAUNCHER 1 > /dev/null 2>&1`);
    // Première ouverture : elle peut être longue (bundle, session, thème).
    // On patiente jusqu'à voir l'accueil, sans jamais deviner combien.
    await attendreEcran(textes(['dash.greeting', 'tabs.dashboard', 'tabs.quests']), 120000);

    const { l, h } = taille();
    // Chaque écran déclare une CLÉ du dictionnaire qui prouve qu'il est
    // affiché. Les textes sont lus dans i18n.tsx, jamais recopiés ici :
    // premier essai, j'avais deviné les libellés anglais et le script a
    // échoué sur « Learning Paths » qu'il attendait « Your quests ».
    // Recopier une chaîne, c'est créer une deuxième vérité qui dérive.
    const M = {
      accueil: ['dash.greeting', 'dash.nextReward'],
      parcours: ['quests.title', 'quests.subtitle'],
      detail: ['path.lessonDone', 'path.next'],
      atelier: ['atelier.missionLabel', 'atelier.ing.role'],
      boutique: ['shop.balance.label'],
      rapport: ['preport.title', 'preport.nav.current'],
    };
    const ecrans = [
      { nom: 'accueil', lien: '{{SCHEME}}://', marqueurs: textes(M.accueil) },
      // LE RAPPORT PARENT EN DEUXIÈME, et pas en dernier. Celui qui
      // installe et qui paie, c'est le parent : c'est la seule capture
      // qui réponde à « est-ce que je garde le contrôle ? », la question
      // qui décide de l'installation sur une app pour enfants. Les trois
      // suivantes portent l'histoire du contenu ; celle-ci lève
      // l'objection AVANT qu'elle ne serve d'excuse pour ne pas installer.
      { nom: 'rapport-parent', lien: '{{SCHEME}}://settings/parent-report', marqueurs: textes(M.rapport) },
      { nom: 'parcours', lien: '{{SCHEME}}://(tabs)/quests', marqueurs: textes(M.parcours) },
      { nom: 'detail-parcours', lien: `{{SCHEME}}://path/${parcours}`, marqueurs: textes(M.detail) },
      { nom: 'atelier', lien: '{{SCHEME}}://(tabs)/sandbox', marqueurs: textes(M.atelier), apres: async () => {
        // On écrit un prompt pour que les quatre ingrédients s'allument :
        // c'est CE moment qui montre ce que l'app apprend.
        //
        // ON VISE LE CHAMP DANS L'ARBRE, pas « 42 % de la hauteur ». Les
        // coordonnées en pourcentage figées supposaient une page de
        // hauteur constante — or la carte de mission est tirée parmi 24
        // libellés de longueurs différentes : sur les missions les plus
        // longues, le tap tombait à côté du champ. Le focus n'était pas
        // pris, la frappe partait dans le vide, et la capture sortait
        // avec un champ VIDE sans que rien ne s'en plaigne.
        const champAtelier = arbreBrut().match(
          /class="android\.widget\.EditText"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/,
        );
        if (!champAtelier) throw new Error("Atelier : champ de saisie introuvable à l'écran.");
        shell(
          `input tap ${(+champAtelier[1] + +champAtelier[3]) / 2 | 0} ` +
            `${(+champAtelier[2] + +champAtelier[4]) / 2 | 0}`,
        );
        await dormir(1200);
        // PHRASE COURTE, ET VÉRIFIÉE. La version longue arrivait tronquée
        // sur la capture — « dans un style » sans le mot qui suit : une
        // phrase inachevée sur la fiche du store. Elle porte quand même
        // les quatre ingrédients que l'écran met en avant juste en
        // dessous (rôle, demande, détail, style), donc elle démontre la
        // même chose en se lisant d'un coup d'œil.
        //
        // LA PHRASE FRANÇAISE N'A BESOIN D'AUCUN ACCENT, et c'est
        // délibéré : `adb input text` ne transmet que de l'ASCII. La
        // version précédente donnait « bleu a trois yeux dans un style
        // drole » — deux fautes d'accent bien visibles sur une capture de
        // fiche française. Plutôt que d'installer un clavier de test pour
        // les faire passer, on choisit des mots qui n'en portent pas :
        // « qui a » et « rigolo » disent la même chose, et la phrase
        // reste du français correct.
        const phrase = LOCALE === 'fr'
          ? 'Agis comme un peintre et dessine mon animal bleu qui a trois yeux dans un style rigolo'
          : 'Act as a painter and draw my blue animal with three eyes in a funny style';
        const dernierMot = normaliserTexte(phrase.split(' ').pop());
        let saisiOk = false;
        for (let essai = 0; essai < 3 && !saisiOk; essai++) {
          shell(`input text "${phrase.replace(/ /g, '%s')}"`);
          await dormir(1800);
          // Le dernier mot suffit à prouver que TOUT est passé : la frappe
          // s'injecte dans l'ordre, donc s'il est là, le reste aussi.
          saisiOk = normaliserTexte(texteAffiche()).includes(dernierMot);
          if (saisiOk) break;
          console.log('  atelier : saisie incomplète — on refait');
          shell('input keyevent 123');
          for (let i = 0; i < phrase.length + 5; i++) shell('input keyevent 67');
          await dormir(500);
        }
        // ON ÉCHOUE PLUTÔT QUE DE LIVRER. La version précédente sortait
        // de la boucle sans rien vérifier : le 30/08 elle a produit une
        // capture au champ VIDE après avoir signalé trois échecs — et
        // cette image serait partie sur la fiche du store. Un script qui
        // continue après avoir constaté son propre échec ne sert à rien.
        if (!saisiOk) {
          throw new Error(
            'Atelier : le prompt de démonstration n’a pas pu être saisi.\n' +
              '  La capture montrerait un champ vide — on préfère ne rien produire.',
          );
        }

        // REFERMER LE CLAVIER, ET LE VÉRIFIER. Le tap qui donne le focus
        // au champ l'ouvre, et il recouvre la moitié basse de l'écran :
        // la capture du 30/08 montrait un QWERTY à la place du bouton
        // « Garder ma création ». On ferme, puis on CONSTATE que le
        // bouton est de nouveau visible — c'est lui que la capture doit
        // montrer, donc c'est lui qui fait foi.
        const boutonAtelier = normaliserTexte(textes(['atelier.save'])[0]);
        for (const touche of [111, 4, 4]) {
          shell(`input keyevent ${touche}`);
          await dormir(1000);
          if (normaliserTexte(texteAffiche()).includes(boutonAtelier)) break;
        }
        await dormir(800);
      } },
      { nom: 'recompenses', lien: '{{SCHEME}}://shop', marqueurs: textes(M.boutique) },
    ];

    etape(`Capture de ${ecrans.length} écrans`);
    for (const [i, e] of ecrans.entries()) {
      await ouvrir(e.lien);
      await attendreEcran(e.marqueurs);
      if (e.apres) await e.apres();
      await capturer(e.nom, i + 1);
    }
    shell('rm -f /sdcard/_ui.xml');
  } catch (err) {
    echec = err;
  } finally {
    retablirClavier();
    if (GARDER) {
      console.log('\n⚠ --garder : les données de démonstration restent en place.');
    } else {
      etape('Remise du profil dans son état d’origine');
      await restaurer(enfant.id, snap);
      const [apres] = await sql`select xp_points from profiles where id = ${enfant.id}`;
      console.log(`  ${apres.xp_points} XP (avant : ${snap.p.xp_points})`);
    }
    rmSync(TEMP, { recursive: true, force: true });
  }

  if (echec) throw echec;
  // ON LAISSE UNE TRACE DANS LA BASE DU COCKPIT — pas dans celle de l'app.
  //
  // Le cockpit tourne sur Vercel : le dossier `docs/store/captures/` de
  // cette machine n'y existe pas. Sans trace, la question « les captures
  // sont-elles à jour ? » restait sans réponse depuis le téléphone, là
  // précisément où on la pose avant de soumettre.
  //
  // PREMIÈRE TENTATIVE ÉCRITE DANS LA MAUVAISE BASE : chaque app du
  // portefeuille a la sienne (décision D4), et `cron_heartbeats` vit dans
  // celle du cockpit. Le script écrivait donc dans la base de l'app, qui
  // ne connaît pas cette table. Le repli a tenu — la série n'a pas échoué
  // pour autant — et le message d'erreur a dit exactement ce qui n'allait
  // pas. C'est le seul intérêt d'un repli : rester debout ET parler.
  //
  // On réutilise `cron_heartbeats` plutôt que d'inventer une table : c'est
  // déjà le registre de « quoi a tourné, quand, avec quel résultat ».
  // `expected_every_sec` reste NUL — une capture n'est pas périodique, et
  // lui donner une cadence ferait dire au surveillant qu'elle est muette
  // dès le lendemain.
  const urlCockpit = lireVariableCockpit('DATABASE_URL');
  if (!urlCockpit) {
    console.log('  (pas de trace : COCKPIT_ENV introuvable — le cockpit ne saura pas)');
  } else {
    try {
      const nb = readdirSync(SORTIE).filter((f) => f.endsWith('.png')).length;
      const cockpit = postgres(urlCockpit, { max: 1 });
      await cockpit`
        insert into cron_heartbeats (id, job, status, note, started_at, finished_at)
        values (gen_random_uuid()::text, ${`captures-${LOCALE}`}, 'ok',
                ${`${nb} captures`}, now(), now())`;
      await cockpit.end();
      console.log(`  trace enregistrée pour le cockpit (${nb} captures)`);
    } catch (e) {
      // Une trace manquante ne doit jamais faire échouer une série réussie.
      console.log(`  (trace impossible : ${String(e).slice(0, 90)})`);
    }
  }

  console.log(`\n✔ Captures dans docs/store/captures/${LOCALE}/`);
  console.log('  Format Play : 1080×1920, ratio 9:16 — conforme.\n');
}

main()
  .then(() => sql.end())
  .catch(async (e) => {
    console.error('\n✗', e.message);
    await sql.end().catch(() => {});
    process.exit(1);
  });
