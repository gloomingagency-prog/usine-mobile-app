// Gate de viabilité v1 — étage 1 de l'usine. Cron horaire sur le VPS.
// Traite UNE idée `a_analyser` sans dossier par passe : enrichit les
// données (avis réels, teardown des similaires), fait argumenter l'IA
// (wedge → 3 tours adversariaux → 4 critiques indépendants), puis le
// CODE calcule probabilité et verdict go/pivot/kill. L'humain garde le
// gate final dans le cockpit. Méthode : skill product-wedge-analysis.

import { neon } from "@neondatabase/serverless";
import gplay from "google-play-scraper";

const sql = neon(process.env.DATABASE_URL ?? "");
const DEEPSEEK_KEY = process.env.DEEPSEEK_API_KEY ?? "";
if (!process.env.DATABASE_URL || !DEEPSEEK_KEY) {
  console.error("DATABASE_URL ou DEEPSEEK_API_KEY manquant");
  process.exit(1);
}

// LA RÉANALYSE A SON PROPRE VERROU.
//
// Elle partageait celui du gate de production. Une reprise de treize
// dossiers dure une vingtaine de minutes : pendant tout ce temps, la
// passe horaire s'abstenait — proprement, mais elle s'abstenait. Une
// opération de maintenance ne doit pas suspendre la chaîne qu'elle sert.
//
// Les deux ne peuvent pas se marcher dessus : le gate normal ne prend
// que les idées SANS dossier, la réanalyse que celles qui en ont un.
//
// `expected_every_sec` reste NUL pour la réanalyse : elle n'est pas
// périodique, et lui donner une cadence ferait dire au surveillant
// qu'elle est « muette » dès le lendemain — une fausse alerte de plus,
// sur un tableau de bord qui vient d'en perdre une.
const MODE_REANALYSE = process.argv.includes("--reanalyser");
const JOB = MODE_REANALYSE ? "gate-reanalyse" : "gate-viabilite";
const CADENCE_SEC = 3600;
const MODELE = "deepseek-chat";
const dodo = (ms) => new Promise((r) => setTimeout(r, ms));

// --- Verrou + heartbeat (même pattern que le radar) -------------------
async function poserVerrou() {
  await sql`update cron_heartbeats set status = 'error',
    note = 'verrou libéré automatiquement (running > 2× cadence = crash)', finished_at = now()
    where job = ${JOB} and status = 'running'
      and started_at < now() - make_interval(secs => ${2 * CADENCE_SEC})`;
  const rows = await sql`
    insert into cron_heartbeats (id, job, status, expected_every_sec)
    select gen_random_uuid()::text, ${JOB}, 'running', ${MODE_REANALYSE ? null : CADENCE_SEC}
    where not exists (select 1 from cron_heartbeats where job = ${JOB} and status = 'running')
    returning id`;
  return rows[0]?.id ?? null;
}
const fermerVerrou = (id, status, note) =>
  sql`update cron_heartbeats set status = ${status}, note = ${note}, finished_at = now() where id = ${id}`;

// --- LLM : une tâche = une sortie JSON contrainte, parsée défensivement.
// Incident réel (2026-08-11) : réponse tronquée par max_tokens → JSON
// invalide. D'où : consigne de compacité, détection finish_reason=length,
// et UNE re-tentative plus contrainte avant d'échouer.
async function appelBrut(system, user, maxTokens) {
  const r = await fetch("https://api.deepseek.com/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${DEEPSEEK_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: MODELE,
      messages: [
        { role: "system", content: system + " Réponds en JSON COMPACT : strings courtes, jamais plus de 6 éléments par tableau." },
        { role: "user", content: user },
      ],
      response_format: { type: "json_object" },
      max_tokens: maxTokens,
      temperature: 0.4,
    }),
  });
  if (!r.ok) throw new Error(`DeepSeek ${r.status}: ${(await r.text()).slice(0, 200)}`);
  const d = await r.json();
  return { txt: d.choices?.[0]?.message?.content ?? "{}", fini: d.choices?.[0]?.finish_reason };
}

async function ia(system, user, maxTokens = 3000) {
  for (let essai = 1; essai <= 2; essai++) {
    const { txt, fini } = await appelBrut(
      essai === 1 ? system : system + " IMPÉRATIF : citations ≤ 140 caractères, 4 éléments max par tableau.",
      user,
      essai === 1 ? maxTokens : maxTokens + 1500,
    );
    let t = txt;
    const a = t.indexOf("{");
    const b = t.lastIndexOf("}");
    if (a >= 0 && b > a) t = t.slice(a, b + 1); // parse défensif (fences)
    try {
      if (fini === "length") throw new Error("tronqué");
      return JSON.parse(t);
    } catch (e) {
      if (essai === 2) throw e;
      await dodo(500);
    }
  }
}

// --- Check sherlocking PAR CODE (liste de capacités natives OS) -------
const NATIFS = [
  ["lampe|flashlight", "Lampe torche native"],
  ["scanner|scan pdf|qr code", "Scanner de documents/QR natif (Appareil photo/Fichiers)"],
  ["minuteur|timer|chrono", "Minuteurs natifs (Horloge)"],
  ["suivi colis|package track", "Suivi de colis natif (Wallet iOS 26)"],
  ["suivi vol|flight track", "Suivi de vols natif (iOS 26 — cas Flighty)"],
  ["filtrage appel|call screen|spam call", "Filtrage d'appels natif (Call Screening)"],
  ["mot de passe|password", "Gestionnaire de mots de passe natif"],
  ["fond d'écran|wallpaper", "Fonds d'écran natifs — catégorie 4.3(b) refusée par Apple"],
  ["enregistr(ement|eur) (vocal|audio)|voice memo", "Dictaphone natif"],
  ["sommeil|sleep track", "Suivi du sommeil natif (Santé/Watch)"],
  ["podomètre|step count", "Podomètre natif (Santé/Fit)"],
  ["traduc", "Traduction native (Apple/Google Translate intégrés)"],
  // AJOUTÉ le 2026-08-20. La liste ne couvrait que les utilitaires
  // classiques — or ce qui se fait absorber par l'OS aujourd'hui, ce
  // sont précisément les fonctions d'IA. Apple Intelligence et Gemini
  // sur Android résument, réécrivent, transcrivent et extraient au
  // niveau du système, gratuitement et hors ligne. Un « tier pro
  // propulsé par l'IA » est donc la cible de sherlocking la plus
  // exposée du moment, pas un différenciateur défendable.
  ["résum(é|er)|summari[sz]", "Résumé natif (Apple Intelligence / Gemini)"],
  ["réécri|reformul|rewrite|proofread", "Réécriture native (Outils d'écriture)"],
  ["transcri|speech.to.text|dictée", "Transcription native (Notes / Enregistreur)"],
  ["extrai|extraction de (texte|données)|ocr", "OCR et extraction natifs (Live Text / Lens)"],
  ["génér(er|ation) d'image|image gen", "Génération d'images native (Image Playground)"],
  ["chatbot|assistant ia|ai assistant", "Assistant natif (Siri / Gemini) — préinstallé, gratuit"],
];
function checkSherlocking(texte) {
  const t = texte.toLowerCase();
  return NATIFS.filter(([re]) => new RegExp(re).test(t)).map(([, label]) => label);
}

// --- CONFORMITÉ ENFANTS, par code ------------------------------------
//
// POURQUOI ce bloc existe. Le 04/09/2026, le stratège a proposé comme
// killer feature : « l'IA crée une vidéo avec le VISAGE et la VOIX de
// l'enfant, partageable en 1 tap ». Aucun des quatre critiques n'a
// bronché — ils jugent distribution, produit, économie et durabilité,
// pas le droit. La proposition a traversé trois tours adversariaux
// intacte, et c'est une lecture humaine qui l'a arrêtée.
//
// Ce qui était en jeu : du traitement BIOMÉTRIQUE DE MINEURS. COPPA
// (16 CFR 312), RGPD article 9, et les politiques Familles des deux
// stores. Sur un compte développeur neuf, ce n'est pas l'app qu'on perd,
// c'est le COMPTE — et avec lui tout le portefeuille.
//
// Un contrôle par CODE, pas par IA : on ne demande pas à un modèle de
// se surveiller lui-même sur le sujet où il vient d'échouer. Chaque
// motif décrit une pratique, pas un mot isolé — « voix » seul serait un
// faux positif permanent sur une app de lecture.
const RISQUES_ENFANTS = [
  [
    "(visage|selfie|photo de l.?enfant|caméra|reconnaissance faciale|avatar réaliste)",
    "IMAGE DE L'ENFANT — donnée biométrique (RGPD art. 9, COPPA). Interdite sans consentement parental vérifiable, et refusée par la politique Familles pour un partage public.",
  ],
  [
    "(voix de l.?enfant|enregistre sa voix|clonage vocal|empreinte vocale|sa propre voix)",
    "VOIX DE L'ENFANT — donnée biométrique au même titre que le visage. Un enregistrement qui sort de l'appareil demande un consentement vérifiable.",
  ],
  [
    "(chat|messagerie|discuter avec d.autres|salon|forum|communauté d.enfants)",
    "COMMUNICATION ENTRE MINEURS — exige modération humaine, signalement et blocage. Coût structurel, et motif de rejet fréquent en catégorie Familles.",
  ],
  [
    "(géolocalis|position de l.?enfant|carte des utilisateurs|à proximité)",
    "GÉOLOCALISATION DE MINEUR — interdite en collecte précise dans la politique Familles.",
  ],
  [
    "(profil public|classement public|partage entre enfants|réseau social)",
    "EXPOSITION PUBLIQUE D'UN MINEUR — un profil ou un classement visible expose l'enfant à des inconnus.",
  ],
  [
    "(publicité ciblée|remarketing|identifiant publicitaire|personnalis\\w* la publicité)",
    "PUBLICITÉ CIBLÉE SUR MINEUR — interdite : seule la publicité contextuelle est admise en catégorie Familles.",
  ],
];

/**
 * Rend les risques de conformité détectés dans une proposition.
 *
 * Ne s'applique QU'AUX apps visant les enfants : « visage » dans une app
 * de retouche photo pour adultes n'est pas un problème, et faire crier
 * l'outil là-dessus le ferait ignorer là où il compte.
 */
function checkConformiteEnfants(texte, categorie) {
  const cible = `${texte} ${categorie ?? ""}`.toLowerCase();
  const viseEnfants =
    /(enfant|kid|child|famille|family|junior|maternelle|6-12|4-8|3-8|éducatif|educat)/.test(cible);
  if (!viseEnfants) return [];

  // LA NÉGATION COMPTE — sinon le contrôle punit la conformité.
  //
  // Mesuré le 04/09/2026, une heure après l'avoir écrit : un dossier
  // reformulé pour EXCLURE la biométrie disait « pas de visage, pas
  // d'enregistrement de sa voix, pas de caméra ». Le détecteur y a lu
  // trois risques et a retiré huit points. Écrire noir sur blanc qu'on
  // respecte la règle faisait donc baisser la note — l'exact inverse de
  // ce qu'un garde-fou doit produire.
  //
  // Cinquième instrument de la semaine à crier sur du sain. Un détecteur
  // de motifs sur du texte libre DOIT gérer la négation : sans cela il
  // ne mesure pas une pratique, il compte des mots.
  const NEGATIONS = /(?:pas de|pas d.|aucun[e]?|jamais de|jamais d.|sans|ni|exclut|interdit|refuse|zéro)\s+(?:\w+\s+){0,3}$/;

  return RISQUES_ENFANTS.filter(([re]) => {
    const m = new RegExp(re).exec(cible);
    if (!m) return false;
    // Ce qui précède immédiatement le motif : une négation dans les trois
    // mots qui précèdent annule la détection.
    const avant = cible.slice(Math.max(0, m.index - 40), m.index);
    return !NEGATIONS.test(avant);
  }).map(([, label]) => label);
}

// --- Revenus PUBLICITAIRES ------------------------------------------
//
// POURQUOI ce bloc existe : sur treize dossiers, DOUZE ont été modélisés
// en « freemium » — y compris des lecteurs de PDF et des jeux casual,
// dont l'économie réelle est publicitaire. Le gate leur appliquait une
// conversion vers l'abonnement, évidemment intenable, et les jugeait
// non rentables. Il ne les tuait pas parce qu'elles étaient mauvaises,
// mais parce qu'il leur prêtait une économie qui n'est pas la leur.
//
// eCPM SOURCÉS, relevés le 2026-08-20 (Business of Apps, RevenueFlex,
// Playwire — benchmarks 2026, Android, marchés nord-américains). Ce
// sont les MEILLEURS marchés : hors Amérique du Nord, diviser par deux
// à quatre. Aucun de ces chiffres n'est estimé de mémoire.
const ECPM_ANDROID_US = {
  banniere: 0.68,
  interstitiel: 9.7,
  video_recompensee: 16.49,
};

// CONTRAINTE DU PROPRIÉTAIRE, encodée : publicité NON INTRUSIVE
// seulement. Donc bannière ancrée et vidéo récompensée — mais AUCUN
// interstitiel, qui interrompt une action en cours.
//
// Contre-intuitif et pourtant vrai : la vidéo récompensée est la MOINS
// intrusive des trois (l'utilisateur choisit de la lancer, elle
// n'interrompt jamais rien) ET la mieux payée — vingt-quatre fois la
// bannière. La contrainte du propriétaire ne coûte donc pas ce qu'on
// croit : elle écarte l'interstitiel, pas la valeur.
//
// HYPOTHÈSES D'EXPOSITION, volontairement BASSES (critère : en cas
// d'incertitude, le chiffre qui dessert l'idée). Une bannière ancrée se
// rafraîchit toutes les 30 à 60 s ; on compte 6 impressions par
// utilisateur actif et par jour, soit environ 3 à 5 minutes d'usage. La
// vidéo récompensée n'est vue que par ceux qui la déclenchent : 0,15
// visionnage par utilisateur actif et par jour.
const EXPOSITION = { banniere_par_dau: 6, video_par_dau: 0.15 };

/**
 * Revenu publicitaire mensuel NET pour une audience donnée.
 *
 * Il ne dépend pas des installs mais des utilisateurs ACTIFS : c'est la
 * différence majeure avec l'abonnement, et c'est ce qui rend la
 * rétention décisive pour une app financée par la publicité.
 */
function revenuPubMensuel(dau, { videoRecompensee = true } = {}) {
  const parMois = 30;
  const banniere =
    (dau * EXPOSITION.banniere_par_dau * parMois * ECPM_ANDROID_US.banniere) / 1000;
  const video = videoRecompensee
    ? (dau * EXPOSITION.video_par_dau * parMois * ECPM_ANDROID_US.video_recompensee) / 1000
    : 0;
  // Les régies prélèvent leur part avant reversement ; 30 % est une
  // hypothèse prudente pour une médiation simple.
  return Math.round((banniere + video) * 0.7);
}

/**
 * Business plan d'une app financée par la PUBLICITÉ, éventuellement
 * doublée d'un achat unique pour la retirer — le modèle le plus
 * réaliste ici, et le plus cohérent : ceux que la publicité gêne
 * paient pour ne plus la voir.
 */
function calculerBusinessPlanPub(m) {
  const COUTS_FIXES = 10;
  const avecAchat = m.modele === "hybride_pub";
  // Taux d'achat de la suppression de publicité : 1,5 % des actifs, soit
  // le bas de la fourchette communément observée pour un achat unique.
  // Non sourcé précisément — donc pris au plus bas, et étiqueté.
  const TAUX_SUPPRESSION = 0.015;
  const prixAchat = Math.min(Math.max(Number(m.prix_achat_unique_usd) || 3.99, 0.99), 19.99);

  const scenarios = [["prudent", 500], ["median", 3000], ["optimiste", 15000]].map(
    ([nom, dau]) => {
      const pub = revenuPubMensuel(dau);
      // L'achat unique ne se répète pas : on ne compte que les NOUVEAUX
      // acheteurs du mois, approximés par le taux appliqué à la
      // croissance, pas au stock. Prudent, et honnête sur ce qu'on ignore.
      const achats = avecAchat ? Math.round(dau * TAUX_SUPPRESSION) : 0;
      const revenuAchat = Math.round(achats * prixAchat * 0.85);
      const net = pub + revenuAchat;
      return {
        scenario: nom,
        utilisateurs_actifs_jour: dau,
        revenu_pub_usd: pub,
        acheteurs_sans_pub_mois: achats,
        revenu_achat_usd: revenuAchat,
        mrr_net_usd: net,
        profit_mois_usd: net - COUTS_FIXES,
      };
    },
  );

  // Combien d'utilisateurs actifs pour couvrir les coûts fixes, puis
  // pour atteindre 500 $/mois — l'objectif réel du propriétaire, qui
  // vise cinq apps à ce niveau plutôt qu'un gros succès.
  const parDau = revenuPubMensuel(1000) / 1000;
  return {
    modele: m.modele,
    fonctions_ia: Boolean(m.fonctions_ia),
    prix_achat_unique_usd: avecAchat ? prixAchat : null,
    ecpm_utilises: ECPM_ANDROID_US,
    hypotheses: {
      ...EXPOSITION,
      part_regie: "30 %",
      taux_achat_suppression: avecAchat ? "1,5 % (borne basse, non sourcée)" : null,
      avertissement:
        "eCPM nord-américains — hors de ces marchés, diviser par deux à quatre. Aucun interstitiel : contrainte de non-intrusion.",
    },
    seuil_rentabilite_dau: Math.ceil(COUTS_FIXES / parDau),
    dau_pour_500_usd: Math.ceil(500 / parDau),
    scenarios,
  };
}

// --- Business plan : l'IA choisit le MODÈLE, le CODE calcule TOUT -----
// Benchmarks encodés (sources datées dans docs/planning/ANALYSE_MARCHE.md) :
// conversion download→payant médiane 2026 : freemium ~2,1 %, paywall dur
// ~10,7 % (RevenueCat) ; commission stores 15 % (< 1 M$/an) ; coûts fixes
// ~10 $/mois/app. V1 volontairement simple : revenu d'une cohorte
// mensuelle d'installs, sans churn cumulé — étiqueté comme tel.
/**
 * Coût mensuel d'exploitation d'une app.
 *
 * Les 10 $/mois d'origine décrivent un hébergement et rien d'autre.
 * C'est vrai d'une app qui sert du contenu écrit à l'avance — ce n'est
 * PLUS vrai d'une app dont le tier payant appelle un modèle : chaque
 * usage coûte, et le coût suit les utilisateurs au lieu de rester plat.
 *
 * C'est l'hypothèse qui fonde toute l'économie de l'usine (« nos coûts
 * de maintenance sont quasi nuls »). Une app à fonctions d'IA la casse,
 * et le gate doit le voir AVANT qu'on la construise, pas après la
 * première facture.
 */
function coutsMensuels(m, abonnes) {
  const HEBERGEMENT = 10;
  if (!m.fonctions_ia) return HEBERGEMENT;
  // CORRIGÉ le 2026-08-20 après vérification des tarifs. La valeur
  // précédente (0,50 $/abonné) avait été posée à vue et surestimait
  // d'un facteur trois à dix.
  //
  // DeepSeek V4-Flash, relevé ce jour : 0,22 $/M en entrée et 0,66 $/M
  // en sortie hors pointe (0,44 / 1,32 aux heures de pointe, 01:00-04:00
  // et 06:00-10:00 UTC ; cache atteint facturé cinquante fois moins).
  // Un résumé de document — 10 000 jetons en entrée, 1 000 en sortie —
  // revient à 0,0029 $. Cinquante opérations par mois et par abonné
  // coûtent donc 0,15 $.
  //
  // Ce que cela signifie, et qu'il faut dire au lieu de le masquer
  // derrière une marge de prudence : sur du TEXTE, l'IA ne menace pas
  // l'économie de l'usine. À cinquante abonnés à 9,99 $, la marge reste
  // à 98 %. Le vrai risque n'est pas le coût moyen, c'est la QUEUE —
  // un utilisateur qui traite mille documents, ou une fonction qui
  // manipule de l'image ou de l'audio, où les tarifs n'ont rien à voir.
  // D'où la règle qui suit, qui est une règle de PRODUIT et pas de
  // calcul : toute fonction d'IA doit porter un quota. Sans quota,
  // c'est un engagement de dépense illimité.
  const PAR_ABONNE = 0.15;
  return HEBERGEMENT + Math.round(abonnes * PAR_ABONNE);
}

function calculerBusinessPlan(m) {
  // Un modèle publicitaire n'a rien à faire dans un calcul de
  // conversion vers l'abonnement : c'est l'erreur qui a fait juger
  // douze dossiers sur treize avec la mauvaise économie.
  if (m.modele === "publicite" || m.modele === "hybride_pub") return calculerBusinessPlanPub(m);
  const paywallDur = m.paywall === "dur";
  const conv = paywallDur
    ? { prudent: 0.04, median: 0.107, optimiste: 0.15 }
    : { prudent: 0.01, median: 0.021, optimiste: 0.04 };
  const prixMois = Math.min(Math.max(Number(m.prix_mensuel_usd) || 9.99, 0.99), 49.99);
  const COMMISSION = 0.15;
  const COUTS_FIXES = 10;
  const scenarios = [
    ["prudent", 1000],
    ["median", 5000],
    ["optimiste", 20000],
  ].map(([nom, installs]) => {
    const abonnes = Math.round(installs * conv[nom]);
    const mrrNet = Math.round(abonnes * prixMois * (1 - COMMISSION));
    return {
      scenario: nom,
      installs_mois: installs,
      conversion_pct: +(conv[nom] * 100).toFixed(1),
      abonnes_mois: abonnes,
      mrr_net_usd: mrrNet,
      profit_mois_usd: mrrNet - coutsMensuels(m, abonnes),
    };
  });
  const seuil = Math.ceil(COUTS_FIXES / (conv.median * prixMois * (1 - COMMISSION)));
  const prixRef = Number(m.prix_reference_concurrents_usd) || null;
  const sousCotePct = prixRef ? Math.round((1 - prixMois / prixRef) * 100) : null;
  return {
    modele: m.modele,
    // Exposé au dossier : un paramètre qui change le calcul et qu'on ne
    // peut pas relire est un paramètre qu'on ne peut pas contester.
    fonctions_ia: Boolean(m.fonctions_ia),
    prix_reference_concurrents_usd: prixRef,
    sous_cote_pct: sousCotePct,
    paywall: paywallDur ? "dur (onboarding)" : "freemium",
    prix_mensuel_usd: prixMois,
    prix_annuel_usd: Number(m.prix_annuel_usd) || Math.round(prixMois * 12 * 0.6),
    sources_revenus: m.sources_revenus ?? [],
    justification: m.justification ?? "",
    commission_stores: "15 % (programmes small business, < 1 M$/an)",
    couts_fixes_mois_usd: COUTS_FIXES,
    scenarios,
    seuil_rentabilite_installs_mois: seuil,
    objectifs: {
      d1_pct: 30,
      d7_pct: 15,
      d30_pct: 8,
      note: "cibles rétention = top quartile (Adjust 2026) ; objectif J+90 : tenir le scénario prudent 3 mois consécutifs",
    },
    methode:
      "calculs PAR CODE — conversion par type de paywall (RevenueCat 2026 : freemium ~2,1 %, paywall dur ~10,7 % médian), commission 15 %, coûts fixes ~10 $/mois/app ; revenu de cohorte mensuelle SANS churn cumulé (v1 prudente)",
  };
}

// --- ÉCHELLE DE NOTATION ANCRÉE ------------------------------------
//
// CE QUI A ÉTÉ MESURÉ le 01/09/2026, sur les 56 notes des 14 premiers
// dossiers : aucune ne dépassait 42. Le modèle n'utilisait que dix
// valeurs — 12, 15, 18, 22, 25, 28, 32, 35, 38, 42 — et 66 % d'entre
// elles tombaient dans la seule tranche 30-39.
//
// DEUX CONSÉQUENCES, et la seconde est la pire :
//
// 1. Le `go` demande p >= 55. Avec un plafond empirique à 42, la
//    moyenne pondérée de quatre notes ne peut PAS atteindre 55. Le gate
//    était arithmétiquement incapable de dire oui. Zéro go en quatorze
//    dossiers n'était pas de la prudence : c'était une impossibilité.
//
// 2. Tassées dans dix points, les notes ne CLASSENT plus rien.
//    PromptLandia — une app réellement construite, au contenu écrit et
//    qui tourne — obtenait 37 ; Hole.io, piochée au radar, 33. Quatre
//    points d'écart. Un gate qui ne sépare pas ces deux-là ne sert à
//    rien, quel que soit son seuil.
//
// LA CAUSE n'est pas la sévérité, c'est l'ABSENCE D'ANCRAGE. On disait
// au modèle « sois pessimiste, en cas de doute note bas » sans jamais
// lui dire ce que valait un point. Un correcteur sans barème se réfugie
// dans la moyenne basse — c'est vrai des humains aussi.
//
// BAISSER LE SEUIL AURAIT ÉTÉ LA MAUVAISE RÉPONSE : le gate aurait dit
// oui à tout ce qui traîne à 38-42, c'est-à-dire au hasard. On répare
// l'instrument de mesure, pas la graduation qu'on lit dessus.
// La CALIBRATION est versionnée et écrite dans chaque dossier. Sans
// elle, on compare des verdicts rendus par des gates différents : ceux
// du 11 août ignoraient le modèle publicitaire, la détection de
// sherlocking et l'échelle ancrée. Un verdict sans sa calibration est
// une note sans son barème.
const CALIBRATION = "v4-seuils-alignes-2026-09-01";

const GRILLE_NOTATION = `BARÈME — utilise TOUTE l'échelle de 0 à 100. Une note haute doit rester rare, mais elle doit rester POSSIBLE : si rien ne peut jamais dépasser 45, tu ne classes plus rien.

  0-19  Rédhibitoire. Un fait connu condamne cette dimension.
 20-39  Faible. Problème sérieux, sans solution crédible proposée.
 40-59  Moyen. Ça peut marcher, mais rien ne le prouve encore.
 60-79  Solide. Un mécanisme précis et vérifiable est décrit, avec un
        précédent comparable qui a fonctionné.
 80-100 Exceptionnel. Avantage structurel difficile à copier.

Ancre-toi sur des faits du dossier, pas sur une impression. Note 65 si
le mécanisme est réellement décrit et plausible ; ne descends à 35 que
si tu peux nommer ce qui manque. Un dossier moyen mérite 50, pas 35.`;

// --- Verdict PAR CODE (seuils explicites, décote données maigres) -----
// Calibration v2 (2026-08-11, après 12/12 kills) : le kill mono-critique
// déclenché sur du doute ne discrimine plus rien. Désormais : il faut
// DEUX kills concordants (ou p < 30) pour tuer — un kill isolé pèse sur
// le score mais laisse le dossier en pivot, relisible par l'humain.
function calculerVerdict(critiques, nbAvis, risquesEnfants = []) {
  const scores = critiques.map((c) => Math.max(0, Math.min(100, Number(c.score) || 0)));
  const kills = critiques.filter((c) => c.kill === true);
  let probabilite = Math.round(
    (scores[0] * 1.5 + scores[1] + scores[2] + scores[3]) / 4.5, // distribution pèse 1,5×
  );
  if (nbAvis < 30) probabilite -= 10; // décote : données maigres
  if (kills.length === 1) probabilite -= 5; // un kill isolé pèse, sans tuer

  // CONFORMITÉ ENFANTS : le CODE tranche, il ne demande pas au modèle.
  //
  // Le contrôle a d'abord été injecté dans le contexte des critiques, en
  // leur demandant d'en tenir compte. Mesuré le 04/09 : le risque « voix
  // de l'enfant » était bien détecté, le stratège continuait de proposer
  // la fonctionnalité, et le critique durabilité ne la citait même pas.
  // Demander à un modèle de se surveiller sur le sujet où il vient
  // d'échouer ne marche pas.
  //
  // Huit points par risque, plafonnés à seize : assez pour pousser un
  // dossier vers le pivot — donc pour qu'il soit REPRIS sans la
  // fonctionnalité — sans le tuer. Un risque de conformité se corrige :
  // ce n'est pas un marché mort, c'est une feature à retirer.
  const penaliteEnfants = Math.min(risquesEnfants.length * 8, 16);
  probabilite -= penaliteEnfants;
  probabilite = Math.max(0, Math.min(100, probabilite));
  // SEUILS ALIGNÉS SUR LA GRILLE, et non sur l'ancienne échelle écrasée.
  //
  // Réancrer la notation sans toucher aux seuils aurait déplacé le défaut
  // au lieu de le corriger. Mesuré sur les 14 dossiers rejugés le
  // 01/09 : avec p>=55 et min>=40, le gate rendait 5 go, 9 pivots et
  // ZÉRO kill. Il laissait passer « Brainrot Playground » — économie
  // notée 42 — et ne tuait plus rien, pas même un dossier à 45/42/42/45.
  // Il était passé de « refuse tout » à « n'élimine rien » : deux façons
  // de ne pas discriminer.
  //
  // Les seuils se lisent maintenant sur GRILLE_NOTATION :
  //
  //   go   : « solide » en moyenne (>= 60) et AUCUNE dimension sous 55.
  //          Un go engage des semaines de build et de l'argent ; le
  //          tolérer avec une dimension à 42 contredirait la première
  //          condition du cadrage — jamais d'app sans wedge PROUVÉ.
  //   kill : rien de solide NULLE PART (meilleure note < 50), ou une
  //          moyenne qui reste dans le « faible » (< 45).
  //
  // Effet mesuré sur les mêmes 14 dossiers : 1 go, 9 pivots, 4 kills.
  // Un go sur quatorze, dans un marché où 81 % des apps à abonnement ne
  // dépassent jamais 1 000 $/mois, n'est pas de la timidité.
  const meilleure = Math.max(...scores);

  // UNE INCERTITUDE N'EST PAS UN REFUS — corrigé le 03/09/2026.
  //
  // Le gate contredisait sa propre doctrine. Il dit aux critiques que le
  // drapeau kill est « RÉSERVÉ à un risque FATAL prouvé par un FAIT »,
  // puis tuait lui-même sur un seuil arithmétique — y compris quand
  // AUCUN critique n'avait trouvé le moindre fait fatal.
  //
  // Cas vécu : une idée manuelle notée 42/72/45/38, aucun kill levé,
  // moyenne pondérée 48 — donc un pivot. La décote de données maigres
  // (-10, faute d'avis à miner) la faisait tomber à 38, sous le seuil de
  // kill. Le verdict rendu n'était pas « cette idée ne tient pas », mais
  // « je n'ai pas assez regardé » — et il fermait le dossier.
  //
  // C'est particulièrement injuste pour les idées MANUELLES : elles sont
  // minées sur une app VOISINE choisie à la main, et le nombre d'avis
  // récupérés dépend du scraper, pas de la valeur de l'intuition.
  //
  // Règle : la décote pèse sur la probabilité — elle doit — mais elle ne
  // suffit jamais à TUER. Sans elle, un dossier qui reste au-dessus du
  // seuil part en pivot, avec la mention « à revoir sur plus de données ».
  const probabiliteSansDecote = Math.max(
    0,
    Math.min(100, Math.round((scores[0] * 1.5 + scores[1] + scores[2] + scores[3]) / 4.5) - (kills.length === 1 ? 5 : 0)),
  );
  const tueParLaSeuleDecote =
    probabilite < 45 && probabiliteSansDecote >= 45 && kills.length === 0 && meilleure >= 50;

  let verdict;
  if (tueParLaSeuleDecote) verdict = "pivot";
  else if (kills.length >= 2 || meilleure < 50 || probabilite < 45) verdict = "kill";
  else if (probabilite >= 60 && kills.length === 0 && Math.min(...scores) >= 55) verdict = "go";
  else verdict = "pivot";
  return {
    probabilite,
    verdict,
    // On DIT quand le verdict tient au manque de données : sinon
    // l'opérateur lit « pivot » sans savoir que le dossier mérite d'être
    // rejugé sur une meilleure référence.
    donneesInsuffisantes: nbAvis < 30,
    tueParLaSeuleDecote,
    penaliteEnfants,
    kills: kills.map((k) => (k.fait_fatal ? `${k.raison} [fait : ${k.fait_fatal}]` : k.raison)),
  };
}

// --- Enrichissement AVANT de générer (sources pauvres → IA invente) ---
async function enrichir(idee) {
  const manuelle = !idee.app_ref;
  let plaintes = [];
  let similaires = [];
  let nbAvis = 0;
  if (!manuelle) {
    try {
      const r = await gplay.reviews({ appId: idee.app_ref, country: "us", sort: gplay.sort.NEWEST, num: 150 });
      plaintes = (r.data ?? [])
        .filter((a) => a.score <= 3 && (a.text ?? "").length > 25)
        .slice(0, 40)
        .map((a) => `${a.score}★ ${a.text.slice(0, 220)}`);
      nbAvis = plaintes.length;
    } catch { /* app régionale : le dossier le signalera */ }
    try {
      const sim = await gplay.similar({ appId: idee.app_ref, country: "us" });
      for (const s of sim.slice(0, 8)) {
        await dodo(300);
        try {
          const d = await gplay.app({ appId: s.appId, country: "us" });
          similaires.push({ titre: d.title, note: Math.round(d.score * 100) / 100, avis: d.ratings, installs: d.minInstalls });
        } catch { /* ignorer */ }
      }
    } catch { /* idem */ }
  }
  // Incident vécu (NeoMind, 2026-08-11) : app_ref invalide → 0 plainte
  // minée → les critiques ont jugé « demande latente » SANS données.
  // Une référence attachée qui ne rend rien est SUSPECTE, jamais avalée.
  let refSuspecte = false;
  if (!manuelle || idee.app_ref) {
    if (idee.app_ref && plaintes.length === 0 && similaires.length === 0) {
      refSuspecte = true;
      try {
        await gplay.app({ appId: idee.app_ref, country: "us" });
        refSuspecte = false; // l'app existe : juste pauvre en avis récents
      } catch {
        /* app_ref introuvable : refSuspecte reste true */
      }
    }
  }
  return { manuelle, plaintes, similaires, nbAvis, refSuspecte };
}

async function analyser(idee) {
  const { manuelle, plaintes, similaires, nbAvis, refSuspecte } = await enrichir(idee);
  if (refSuspecte) {
    throw new Error(
      `app_ref « ${idee.app_ref} » introuvable sur le store — corriger la référence avant d'analyser (aucun dossier produit sans données)`,
    );
  }
  // LES ATOUTS DU PORTEUR — un même dossier ne vaut pas la même chose
  // selon qui l'exécute.
  //
  // Le gate jugeait hors sol : il notait « distribution 45 · canal non
  // prouvé » sans savoir si celui qui construira dispose déjà d'une
  // audience, d'un budget d'influence ou d'une compétence rare. Or c'est
  // précisément ce qui sépare un canal théorique d'un canal réel.
  //
  // DEUX GARDE-FOUS, sans quoi ce champ deviendrait un bouton « monte ma
  // note » :
  // · il ne se déclare que sur une idée MANUELLE — le radar ne sait rien
  //   de qui exécutera ;
  // · le critique doit le CITER pour s'en servir, et ne relever la note
  //   que si l'atout couvre précisément le canal proposé. Un atout hors
  //   sujet ne vaut rien, et le dire évite qu'on écrive n'importe quoi
  //   pour faire monter un dossier.
  const atouts = idee.metrics?.atouts_porteur;
  const blocAtouts = atouts
    ? `\nATOUTS VÉRIFIÉS DU PORTEUR (déclarés par le propriétaire, à prendre comme des FAITS) : ${String(atouts).slice(0, 600)}`
    : "";

  const contexte = `IDÉE: ${idee.titre} (catégorie ${idee.categorie})
RÉSUMÉ: ${idee.resume}${blocAtouts}
MÉTRIQUES: ${JSON.stringify(idee.metrics).slice(0, 800)}
PLAINTES RÉELLES (avis 1-3★ récents${manuelle ? " — AUCUNE, idée manuelle" : ""}):
${plaintes.join("\n").slice(0, 6000) || "(aucune donnée)"}
CONCURRENTS SIMILAIRES: ${JSON.stringify(similaires)}`;

  // 1 · Thèmes de plaintes (l'IA CLASSE, elle n'invente pas)
  const themes = await ia(
    "Tu es analyste marché. Classe les plaintes RÉELLES fournies en 6 thèmes MAX. N'invente RIEN : chaque thème cite 2 extraits fournis, tronqués à 140 caractères. JSON: {\"themes\":[{\"theme\":str,\"frequence\":int,\"citations\":[str,str]}]}",
    contexte,
  );

  // 2 · Proposition de wedge, puis 3 tours adversariaux
  // Garde amont = garde aval (leçon 37) : les critiques refusent
  // systématiquement les canaux institutionnels (écoles, partenariats,
  // licences B2B2C) — trop lents, non répétables. Le prompt les interdit
  // donc EN AMONT au lieu de laisser la boucle tourner à vide.
  // UNE IDÉE MANUELLE PORTE UNE INTENTION — le gate doit la JUGER, pas la
  // remplacer.
  //
  // Constaté le 03/09/2026 : le propriétaire décrit une app d'histoires
  // avec export vidéo vertical et code d'invitation ; le gate rend un
  // dossier sur un « jeu de rôle vocal » diffusé par Discord. Les
  // critiques ont donc noté une proposition que PERSONNE n'avait
  // proposée, et le verdict ne disait rien de l'intuition soumise.
  //
  // Pour une idée du radar, inventer l'angle est le travail du gate : il
  // part d'un incumbent faible et cherche la brèche. Pour une idée
  // MANUELLE, l'angle est déjà là — l'écraser fait perdre la seule chose
  // qu'on voulait mettre à l'épreuve. Le stratège doit alors partir de
  // l'intention et la durcir, pas en changer.
  const consigneIntention = manuelle
    ? " CETTE IDÉE EST MANUELLE : son RÉSUMÉ décrit une intention précise du propriétaire. Tu dois PARTIR DE CETTE INTENTION et la durcir — reprendre sa killer feature et sa cible telles qu'il les décrit, en les précisant. Tu peux corriger le CANAL s'il est faible, et signaler ce qui manque, mais tu ne remplaces pas son idée par une autre : ce qu'on met à l'épreuve, c'est la sienne."
    : "";
  let proposition = await ia(
    "Tu es stratège produit mobile." + consigneIntention + " Propose UN wedge pour battre cet incumbent faible : la douleur #1 (ancrée dans les plaintes), UNE killer feature (grosse, pas une micro-amélioration, avec critères d'acceptance testables), le canal des 100 premiers utilisateurs, la cible précise. INTERDIT comme canal des 100 premiers : « les stores » seuls, et TOUT canal institutionnel (écoles, académies, partenariats, licences B2B2C — trop lents et non répétables pour démarrer). Le canal doit être DIRECT et actionnable seul en semaine 1 : ASO de niche, communautés existantes (Reddit/Facebook groups/Discord), contenu TikTok/UGC, product-led viral. JSON: {\"douleur\":str,\"killer_feature\":str,\"acceptance\":[str],\"canal_100\":str,\"cible\":str}",
    contexte + "\nTHÈMES: " + JSON.stringify(themes),
  );
  const toursAdversariaux = [];
  for (let tour = 1; tour <= 3; tour++) {
    const critique = await ia(
      "Tu es un critique PESSIMISTE. Attaque cette proposition sans complaisance : distribution, copiabilité, sherlocking, churn, réalisme. JSON: {\"faiblesses\":[str],\"should_pivot\":bool,\"attaque_principale\":str}",
      `PROPOSITION: ${JSON.stringify(proposition)}\nCONTEXTE: ${contexte.slice(0, 3000)}`,
    );
    toursAdversariaux.push({ tour, critique });
    proposition = await ia(
      "Tu es le stratège. Révise ta proposition pour répondre à la critique — durcis, précise, ou change d'angle si l'attaque est structurelle." +
        (manuelle
          ? " RAPPEL : l'idée est MANUELLE. Tu durcis l'intention du propriétaire, tu ne la remplaces pas — sa killer feature et sa cible restent les siennes."
          : "") +
        " CONTRAINTE MAINTENUE À CHAQUE RÉVISION : le canal des 100 premiers reste DIRECT et actionnable en semaine 1 (ASO de niche, communautés existantes, TikTok/UGC, product-led viral) — jamais d'écoles, partenariats, licences ou institutions. Même format JSON que la proposition initiale, plus {\"reponse_critique\":str}.",
      `PROPOSITION: ${JSON.stringify(proposition)}\nCRITIQUE: ${JSON.stringify(critique)}`,
    );
    await dodo(300);
  }

  // 3bis · CONFORMITÉ ENFANTS, par code.
  //
  // Le résultat n'est PAS décoratif : il entre dans le contexte des
  // critiques, et il fait chuter la durabilité. Un dossier qui met le
  // compte développeur en danger n'est pas « un peu moins durable » — il
  // est le seul risque qu'on ne peut pas rattraper, puisqu'on perd alors
  // tout le portefeuille et pas une app.
  const risquesEnfants = checkConformiteEnfants(
    `${idee.titre} ${idee.resume ?? ""} ${proposition.killer_feature ?? ""} ${(proposition.acceptance ?? []).join(" ")}`,
    idee.categorie,
  );
  if (risquesEnfants.length) {
    console.log(`  ⚠ conformité enfants : ${risquesEnfants.length} risque(s) détecté(s)`);
  }

  // 3 · Sherlocking par code (sur titre + genre + douleur + feature)
  const sherlocking = checkSherlocking(
    `${idee.titre} ${idee.metrics?.genre ?? ""} ${proposition.douleur ?? ""} ${proposition.killer_feature ?? ""}`,
  );

  // 3bis · La PROPOSITION DE VALEUR : les features que NOUS apportons.
  // Chaque feature est ancrée dans une douleur réelle des plaintes — c'est
  // ce qui se lit côté administration et se vend derrière.
  const featuresRep = await ia(
    "Tu es product manager mobile. Liste les features DIFFÉRENCIANTES que NOTRE app apporterait face aux concurrents. Max 6, la première est la killer feature. Chaque feature DOIT répondre à une douleur présente dans les plaintes/thèmes fournis — n'invente pas de besoin. JSON: {\"features\":[{\"feature\":str,\"type\":\"killer\"|\"differenciante\"|\"support\",\"douleur\":str,\"pourquoi_absent_chez_eux\":str,\"effort\":\"S\"|\"M\"|\"L\",\"argument_vente\":str}]}",
    `PROPOSITION FINALE: ${JSON.stringify(proposition)}\nTHÈMES DE PLAINTES: ${JSON.stringify(themes).slice(0, 2500)}\nCONCURRENTS: ${JSON.stringify(similaires)}`,
  );
  const features = featuresRep.features ?? [];

  // 3ter · Archétype du pari + potentiel de percée (doctrine portefeuille :
  // l'objectif est de faire PERCER une app, pas de maximiser le MRR).
  const archetype = await ia(
    "Classe cette opportunité dans UN archétype de pari : 'compounding' (rétention/communauté, revenu moyen-long terme), 'cash' (utilitaire à conversion rapide), 'loterie' (novelty/viral à forte variance — attention au risque de review store). Estime le POTENTIEL DE PERCÉE (audience atteignable, boucle virale/communauté, profondeur de la douleur), pas la rentabilité. JSON: {\"archetype\":\"compounding\"|\"cash\"|\"loterie\",\"potentiel_percee_0_100\":int,\"raison\":str}",
    `PROPOSITION: ${JSON.stringify(proposition)}\nCATÉGORIE: ${idee.categorie}\nMÉTRIQUES: ${JSON.stringify(idee.metrics).slice(0, 500)}`,
  );

  // 3quater · Modèle de monétisation : l'IA choisit et justifie, le code
  // calcule les projections. DOCTRINE PRIX (décision utilisateur) :
  // faire MIEUX pour MOINS CHER — nos coûts ≈ 0 permettent de sous-coter.
  const bpChoix = await ia(
    "Tu es analyste business mobile. CHOISIS LE MODÈLE QUI CORRESPOND VRAIMENT À CETTE CATÉGORIE, pas celui qu'on préférerait : \"publicite\" (financée par la pub seule), \"hybride_pub\" (pub + achat unique pour la retirer), \"freemium\" ou \"paywall dur\" (abonnement). Un utilitaire grand public, un lecteur de fichiers ou un jeu casual se monétise par la PUBLICITÉ — lui prêter un abonnement mensuel est une erreur d'analyse, pas une ambition. DÉCLARE fonctions_ia=true si le tier payant appelle un modèle d'IA. Sur du texte le coût reste marginal (marge ~98 % à 9,99 \\$) ; le risque est la QUEUE — traitement massif, image ou audio — donc toute fonction d'IA doit porter un QUOTA. Le vrai danger n'est PAS le coût mais le SHERLOCKING : résumé, réécriture, transcription et extraction sont désormais natifs dans iOS et Android, gratuits, souvent hors ligne. Une fonction d'IA que l'OS fait déjà n'est pas un différenciateur. CONTRAINTE ABSOLUE de l'éditeur : publicité NON INTRUSIVE seulement — bannière ancrée et vidéo récompensée (que l'utilisateur déclenche), JAMAIS d'interstitiel. Et aucune régie diffusant des contenus contraires aux valeurs islamiques (jeux d'argent, alcool, rencontres, contenu suggestif, finance à intérêt) : les catégories se bloquent au niveau de la régie. DOCTRINE PRIX : nos coûts de maintenance sont quasi nuls — propose un PRIX D'ATTAQUE ~30-50 % SOUS la référence des concurrents, TOUT en livrant plus de valeur (les features fournies). Monétisation honnête : le gratuit livre un vrai basique, le payant résout une vraie douleur, jamais de tier sans valeur. Le prix bas achète du volume et des avis (le moat des stores) ; le MIEUX reste le différenciateur, le prix n'est que l'accélérateur. JSON: {\"modele\":\"publicite\"|\"hybride_pub\"|\"freemium\"|\"paywall dur\",\"paywall\":\"dur\"|\"freemium\",\"fonctions_ia\":boolean,\"prix_achat_unique_usd\":number,\"prix_mensuel_usd\":number,\"prix_annuel_usd\":number,\"prix_reference_concurrents_usd\":number,\"sources_revenus\":[str],\"justification\":str}",
    `PROPOSITION: ${JSON.stringify(proposition)}\nARCHÉTYPE: ${JSON.stringify(archetype)}\nFEATURES: ${JSON.stringify(features)}\nPRIX DES CONCURRENTS: ${JSON.stringify(similaires)}\nREPÈRES MARCHÉ: point de prix le plus fréquent 9,99 $/mois ; l'hebdo pèse 55 % du revenu abo ; annuel médian ~40-100 $.`,
  );
  // Le détecteur de sherlocking tournait AVANT que les features
  // n'existent : il ne voyait que le titre et la douleur. Or c'est
  // précisément dans les features proposées que se cache le risque —
  // le lecteur de PDF du 20/08/2026 promettait « OCR + extraction de
  // tableaux », que Live Text et Google Lens font nativement, et le
  // détecteur n'a rien signalé. On le repasse donc sur ce que NOUS
  // proposons de construire, pas seulement sur ce qui existe.
  const sherlockingFeatures = checkSherlocking(
    features.map((f) => `${f.feature ?? ""} ${f.argument_vente ?? ""}`).join(" "),
  );
  for (const x of sherlockingFeatures) if (!sherlocking.includes(x)) sherlocking.push(x);

  // `fonctions_ia` était laissé à la déclaration du modèle, qui l'a
  // simplement omis sur une app d'extraction par IA. On le DÉDUIT du
  // texte : une déclaration facultative n'est pas une donnée.
  if (!bpChoix.fonctions_ia) {
    const t = `${proposition.killer_feature ?? ""} ${features.map((f) => f.feature ?? "").join(" ")}`.toLowerCase();
    bpChoix.fonctions_ia = /\b(ia|ai|intelligence artificielle|gpt|llm|résum|summari|génér|transcri|ocr)\b/.test(t);
  }

  const businessPlan = calculerBusinessPlan(bpChoix);

  // 4 · Quatre critiques INDÉPENDANTS (une dimension chacun)
  // Les critères s'adaptent à l'archétype (doctrine : une loterie ne se
  // juge pas sur le D30 — elle se juge sur le viral et le risque store).
  const estLoterie = archetype.archetype === "loterie";
  const dims = [
    // Le critique distribution est le seul concerné : un atout de canal ne
    // rend pas un produit meilleur ni une économie plus solide.
    ["distribution", (atouts
      ? "ATOUT DÉCLARÉ à prendre en compte — cite-le explicitement dans ta raison, et ne relève ta note QUE s'il couvre précisément le canal proposé (une audience sur un autre public, ou un budget sans canal identifié, ne comptent pas). S'il ne s'applique pas, dis-le et note comme s'il n'existait pas. "
      : "") + (estLoterie
      ? "La boucle VIRALE est-elle réelle (partage naturel, presse, meme-abilité) ? Sans viralité, une loterie est morte."
      : "Le canal des 100 premiers utilisateurs est-il crédible et répétable ? Une app à 0 avis peut-elle exister face à ce moat d'avis ?")],
    ["produit", estLoterie
      ? "L'app a-t-elle une fonctionnalité RÉELLE (guideline 4.2 minimum functionality) ? Un gimmick vide sera rejeté par la review 2026."
      : "La killer feature justifie-t-elle un switch ? Est-elle copiable en un sprint par l'incumbent ? Le prix d'attaque sous-coté accélère-t-il vraiment le switch ?"],
    ["economie", "Le business plan (prix d'attaque sous-coté, doctrine mieux-pour-moins-cher) tient-il ? LTV vs acquisition organique réaliste ? Commission stores intégrée ?"],
    ["durabilite", estLoterie
      ? "Risque pour le COMPTE développeur (4.3 spam, purge 2026 des apps sans traction) ? Le pic de curiosité passé, l'app est-elle un passif ?"
      : "Besoin récurrent (pas one-shot) ? conscient (pas latent) ? durable (pas un pic) ? Risque sherlocking ?"],
  ];
  const critiques = [];
  for (const [dim, question] of dims) {
    const c = await ia(
      `Tu es un critique indépendant et EXIGEANT, dimension « ${dim} ».

${GRILLE_NOTATION}

Le drapeau kill est RÉSERVÉ à un risque FATAL prouvé par un FAIT que tu cites (règle de store violée, marché structurellement mort, canal matériellement impossible). Un doute, un risque gérable ou une exécution difficile = score bas SANS kill (leçon terrain : seuls des FAITS bloquent). JSON: {"score":int_0_100,"kill":bool,"fait_fatal":str|null,"raison":str,"risques":[str]}`,
      `${question}${
        risquesEnfants.length
          ? `\n\n⚠ RISQUES DE CONFORMITÉ ENFANTS DÉTECTÉS PAR CODE — à traiter comme des FAITS, pas des opinions :\n${risquesEnfants.map((r) => `· ${r}`).join("\n")}\nSi ta dimension est « durabilite », ces risques pèsent sur le COMPTE développeur, pas seulement sur l'app : note en conséquence et cite-les. Une proposition qui repose sur l'un d'eux doit être signalée comme à refaire.`
          : ""
      }\nSHERLOCKING DÉTECTÉ PAR CODE: ${JSON.stringify(sherlocking)}\nPROPOSITION FINALE: ${JSON.stringify(proposition)}\nFEATURES DIFFÉRENCIANTES PROPOSÉES: ${JSON.stringify(features)}\nBUSINESS PLAN (projections calculées par code): ${JSON.stringify({ modele: businessPlan.modele, prix: businessPlan.prix_mensuel_usd, seuil_rentabilite: businessPlan.seuil_rentabilite_installs_mois, scenarios: businessPlan.scenarios })}\nCONTEXTE: ${contexte.slice(0, 2000)}`,
    );
    critiques.push({ dimension: dim, ...c });
    await dodo(300);
  }

  // 5 · Verdict PAR CODE
  //
  // NOTE : quand le résultat tombe près d'un seuil, l'appelant relance
  // l'analyse (voir `analyserAvecCertitude`). Le bruit du juge a été
  // mesuré à 4,5 points d'écart-type — un dossier à 58 ou 62 peut donc
  // basculer d'un passage à l'autre, et trancher sur un seul tirage
  // reviendrait à tirer au sort.
  const { probabilite, verdict, kills, donneesInsuffisantes, tueParLaSeuleDecote, penaliteEnfants } =
    calculerVerdict(critiques, nbAvis, risquesEnfants);

  return {
    verdict,
    probabilite,
    dossier: {
      donnees: { nb_plaintes_analysees: nbAvis, manuelle, similaires, donnees_maigres: nbAvis < 10 },
      themes: themes.themes ?? [],
      proposition_finale: proposition,
      features_differenciantes: features,
      archetype,
      business_plan: businessPlan,
      tours_adversariaux: toursAdversariaux,
      sherlocking,
      conformite_enfants: risquesEnfants,
      penalite_conformite: penaliteEnfants,
      critiques,
      kills,
      calibration: CALIBRATION,
      donnees_insuffisantes: donneesInsuffisantes,
      sauve_de_la_decote: tueParLaSeuleDecote,
      methode: `product-wedge-analysis ${CALIBRATION} — verdict calculé par code (distribution ×1,5 ; kill si 2 kills, meilleure note<50 ou p<45 ; go si p≥60, aucun kill et min≥55 ; décote -10 si <30 avis)`,
    },
  };
}

// --- main : une idée par passe ---------------------------------------
// TROIS ANALYSES QUAND LE RÉSULTAT EST PRÈS D'UN SEUIL.
//
// Le bruit du juge a été mesuré le 04/09/2026 : trois passages du même
// dossier ont rendu 52, 56 et 45, soit un écart-type de 4,5 points. Un
// dossier qui tombe à 58 ou à 62 peut donc basculer d'un côté ou de
// l'autre du seuil de `go` selon le tirage — et trancher sur un seul
// passage revient à tirer au sort là où l'enjeu est de plusieurs
// semaines de travail.
//
// ON NE REFAIT PAS TOUT : analyser trois fois chaque dossier
// triplerait le coût pour rien. Loin d'un seuil, un passage suffit — le
// bruit ne change pas le verdict. La dépense va donc exactement là où
// elle achète quelque chose.
//
// La MÉDIANE, pas la moyenne : elle résiste à un passage aberrant, et
// c'est précisément contre l'aberration qu'on relance.
const SEUILS_VERDICT = [45, 60]; // kill/pivot, puis pivot/go
const ZONE_INCERTAINE = 5; // ≈ un écart-type mesuré

function pres(probabilite) {
  return SEUILS_VERDICT.some((s) => Math.abs(probabilite - s) <= ZONE_INCERTAINE);
}

async function analyserAvecCertitude(idee) {
  const premier = await analyser(idee);
  if (!pres(premier.probabilite)) return premier;

  console.log(
    `  p=${premier.probabilite} près d'un seuil — deux analyses de plus (bruit mesuré : ±4,5)`,
  );
  const suivants = [await analyser(idee), await analyser(idee)];
  const tous = [premier, ...suivants];
  const tries = [...tous].sort((a, b) => a.probabilite - b.probabilite);
  const median = tries[1];
  const ps = tous.map((x) => x.probabilite);
  console.log(
    `  passages : ${ps.join(", ")} → médiane ${median.probabilite} (${median.verdict})`,
  );

  // On garde le dossier MÉDIAN — c'est celui dont les notes et les
  // arguments correspondent à la probabilité retenue. Prendre la médiane
  // des probabilités mais le dossier d'un autre passage produirait un
  // document qui ne s'explique pas lui-même.
  return {
    ...median,
    dossier: {
      ...median.dossier,
      passages_multiples: {
        raison: "probabilité proche d'un seuil de verdict",
        probabilites: ps,
        retenu: "médiane",
      },
    },
  };
}

// MESURER LA VARIANCE DU JUGE — combien de bruit dans un verdict ?
//
// Six passages de la même idée manuelle ont rendu 37, 41, 49, 55, 42 et
// 45. Une partie s'expliquait (l'intention respectée, les atouts
// déclarés), le reste non. Sans ce chiffre, personne ne sait si un écart
// de dix points entre deux dossiers est du signal ou du hasard — et on
// classe alors des idées sur du bruit.
//
// Le mode analyse N fois LA MÊME idée, sans rien changer et SANS RIEN
// ÉCRIRE : c'est une mesure de l'instrument, elle n'a pas à laisser de
// trace dans les dossiers. Il réutilise `analyser()` plutôt qu'une copie,
// pour mesurer le code qui juge vraiment.
//
//   node gate/index.mjs --variance <idee_id> [--fois 3]
if (process.argv.includes("--variance")) {
  const id = process.argv[process.argv.indexOf("--variance") + 1];
  const fois = Number(process.argv[process.argv.indexOf("--fois") + 1]) || 3;
  const [idee] = await sql`select * from ideas where id = ${id}`;
  if (!idee) {
    console.error(`Idée « ${id} » introuvable.`);
    process.exit(2);
  }
  console.log(`\nVariance du gate — ${fois} analyses de « ${idee.titre.slice(0, 50)} »`);
  console.log("Aucune écriture en base : c'est l'instrument qu'on mesure.\n");
  const passages = [];
  for (let i = 1; i <= fois; i++) {
    const r = await analyser(idee);
    const notes = (r.dossier.critiques ?? []).map((c) => c.score);
    passages.push({ p: r.probabilite, verdict: r.verdict, notes });
    console.log(`  passage ${i} : ${r.verdict.padEnd(5)} p=${String(r.probabilite).padStart(3)} · notes ${notes.join("/")}`);
  }
  const ps = passages.map((x) => x.p);
  const moy = ps.reduce((a, b) => a + b, 0) / ps.length;
  const et = Math.sqrt(ps.reduce((s, v) => s + (v - moy) ** 2, 0) / ps.length);
  const verdicts = [...new Set(passages.map((x) => x.verdict))];
  console.log(`\n  probabilité : ${Math.min(...ps)} à ${Math.max(...ps)} · moyenne ${moy.toFixed(1)} · écart-type ${et.toFixed(1)}`);
  console.log(`  verdicts rendus : ${verdicts.join(", ")}`);
  // CE QUE LE CHIFFRE VEUT DIRE, dit ici plutôt que laissé à
  // l'interprétation : un écart-type de 5 points signifie qu'un
  // classement à moins de 10 points ne distingue rien.
  const seuilLisible = Math.round(et * 2);
  console.log(
    `\n  → Deux dossiers séparés par moins de ${seuilLisible} points ne sont PAS classés :\n` +
      `    l'écart tient dans le bruit du juge. Au-delà, l'écart veut dire quelque chose.`,
  );
  if (verdicts.length > 1) {
    console.log(
      `\n  ⚠ Le VERDICT lui-même change d'un passage à l'autre (${verdicts.join(" / ")}).\n` +
        "    Un dossier proche d'un seuil doit être analysé plusieurs fois avant de trancher.",
    );
  }
  console.log();
  process.exit(0);
}

const verrou = await poserVerrou();
if (!verrou) {
  console.log("run déjà en cours — abandon");
  process.exit(0);
}
// RÉANALYSE — parce qu'un gate qui s'améliore doit pouvoir revenir sur
// ce qu'il a jugé avec ses anciens yeux.
//
// `on conflict do nothing` protégeait les dossiers existants, et la
// requête ignorait les idées déjà jugées : ensemble, les deux rendaient
// toute réévaluation IMPOSSIBLE. Le portefeuille accumulait donc des
// verdicts rendus par des versions différentes du gate, présentés côte
// à côte comme s'ils étaient comparables.
//
// `--reanalyser` reprend les dossiers dont la calibration n'est plus la
// courante. Rien n'est écrasé au hasard : on ne rejuge que ce qui a été
// jugé autrement.
const REANALYSER = MODE_REANALYSE;

// UNE RÉANALYSE NE TOUCHE JAMAIS AU STATUT D'UNE IDÉE RETENUE.
//
// Constaté le 04/09/2026 : à force de rejuger la même idée, son statut
// `retenue` — c'est-à-dire la DÉCISION du propriétaire de la construire
// malgré le verdict — a été repassé à `a_analyser`. L'app avait alors
// disparu de la liste des dossiers constructibles, sans qu'aucune
// décision humaine ne l'ait retirée.
//
// La raison écrite était toujours en base : seule l'étiquette avait
// sauté. Mais une décision qu'un traitement technique peut effacer sans
// bruit n'est pas une décision — c'est une préférence.
async function protegerDecisionHumaine(id) {
  const [idee] = await sql`
    select status::text as statut, metrics ? 'retenue_malgre_verdict' as retenue
    from ideas where id = ${id}`;
  if (idee?.retenue && idee.statut !== "retenue") {
    await sql`update ideas set status = 'retenue' where id = ${id}`;
    console.log("  statut « retenue » rétabli — une décision humaine ne s'efface pas par une analyse");
  }
}

// RECALCULER ≠ RÉANALYSER.
//
// Changer un SEUIL ne change pas ce que les critiques ont observé : les
// quatre notes restent les mêmes, seule la règle qui les lit change.
// Rappeler le modèle pour rejouer une comparaison arithmétique coûterait
// une demi-heure et quatorze analyses — et introduirait du bruit, puisque
// deux passages du même modèle ne rendent pas exactement les mêmes notes.
// On ne pourrait alors plus dire si un verdict a bougé à cause du seuil
// ou à cause du hasard.
//
// `--recalculer` rejoue donc UNIQUEMENT `calculerVerdict` sur les notes
// déjà stockées. C'est fidèle au principe : l'IA a argumenté une fois, le
// code tranche autant de fois qu'il le faut.
if (process.argv.includes("--recalculer")) {
  const rows = await sql`select idea_id, verdict::text v, dossier from viability_reports`;
  let bouges = 0;
  for (const r of rows) {
    const critiques = r.dossier?.critiques ?? [];
    if (critiques.length !== 4) continue;
    const avis = r.dossier?.donnees?.nb_plaintes_analysees ?? 0;
    const { verdict, probabilite } = calculerVerdict(critiques, avis);
    const dossier = { ...r.dossier, calibration: CALIBRATION };
    await sql`
      update viability_reports
      set verdict = ${verdict}, probability = ${probabilite}, dossier = ${JSON.stringify(dossier)}
      where idea_id = ${r.idea_id}`;
    if (verdict !== r.v) {
      bouges++;
      console.log(`  ${r.idea_id}: ${r.v} → ${verdict} (p=${probabilite})`);
    }
  }
  console.log(`OK — ${rows.length} dossiers recalculés, ${bouges} verdicts changés`);
  process.exit(0);
}
const LIMITE = Number(process.argv[process.argv.indexOf("--limite") + 1]) || 1;

try {
  let idees = REANALYSER
    ? await sql`
        select i.* from ideas i
        join viability_reports v on v.idea_id = i.id
        where coalesce(v.dossier->>'calibration', 'v0') <> ${CALIBRATION}
        order by v.probability desc limit ${LIMITE}`
    : await sql`
        select i.* from ideas i
        left join viability_reports v on v.idea_id = i.id
        where i.status = 'a_analyser' and v.id is null
        order by i.score desc limit 1`;

  // LE MAILLON QUI MANQUAIT — mesuré le 01/09/2026.
  //
  // 99 idées attendaient dans la file du radar, et ZÉRO devant le gate.
  // Celui-ci tournait toutes les heures depuis des jours pour écrire
  // « aucune idée en attente ». L'usine avait un tapis roulant à
  // l'étage 0, un juge à l'étage 1, et RIEN entre les deux : il fallait
  // qu'un humain ouvre le cockpit et clique « → Gate » sur chaque idée.
  // Personne ne l'a fait — c'est le genre de geste qu'on ne fait jamais
  // quatre-vingt-dix-neuf fois.
  //
  // Une chaîne qui exige un clic humain à chaque maillon n'est pas une
  // usine, c'est une liste de tâches. Le gate se sert donc lui-même
  // quand sa file est vide.
  //
  // POURQUOI C'EST LÉGITIME, et pourquoi ça ne contredit pas la règle 5 :
  // celle-ci interdit de CONSTRUIRE une app sans « go » et sans accord
  // humain. Promouvoir une idée vers l'analyse n'engage ni build ni
  // argent — environ un centime d'appels au modèle. C'est très
  // exactement le genre de décision que le code doit prendre, avec un
  // seuil explicite, pour que l'humain garde les siennes : les « go ».
  //
  // Le seuil vaut 40 sur les scores du radar. Mesure du jour : 17 idées
  // le franchissent sur 99, et la médiane est à 33. On analyse donc le
  // sixième supérieur de la file, pas la file entière — analyser du
  // bruit coûterait de l'argent pour produire des kills prévisibles.
  const SEUIL_PROMOTION = 40;
  if (!REANALYSER && idees.length === 0) {
    const [candidate] = await sql`
      select * from ideas
      where status = 'nouvelle' and score >= ${SEUIL_PROMOTION}
      order by score desc limit 1`;
    if (candidate) {
      await sql`
        update ideas
        set status = 'a_analyser',
            metrics = coalesce(metrics, '{}'::jsonb) || '{"promue_auto":true}'::jsonb
        where id = ${candidate.id}`;
      console.log(`promotion auto: ${candidate.id} (score ${candidate.score})`);
      idees.push(candidate);
    }
  }
  if (idees.length === 0) {
    await fermerVerrou(verrou, "ok", REANALYSER ? "toutes les calibrations sont à jour" : "aucune idée en attente");
    console.log(REANALYSER ? "OK — toutes les calibrations sont à jour" : "OK — rien à analyser");
    process.exit(0);
  }
  const resume = [];
  for (const idee of idees) {
    console.log("analyse:", idee.id, REANALYSER ? "(réanalyse)" : "");
    const { verdict, probabilite, dossier } = await analyserAvecCertitude(idee);
    if (REANALYSER) {
      await sql`
        update viability_reports
        set verdict = ${verdict}, probability = ${probabilite},
            dossier = ${JSON.stringify(dossier)}, model = ${MODELE}, created_at = now()
        where idea_id = ${idee.id}`;
    } else {
      await sql`
        insert into viability_reports (id, idea_id, verdict, probability, dossier, model)
        values (${`vr:${idee.id}`}, ${idee.id}, ${verdict}, ${probabilite}, ${JSON.stringify(dossier)}, ${MODELE})
        on conflict (idea_id) do nothing`;
    }
    await protegerDecisionHumaine(idee.id);
    resume.push(`${idee.id}: ${verdict} (p=${probabilite})`);
    console.log(`OK — ${idee.id}: ${verdict} (p=${probabilite})`);
  }
  await fermerVerrou(verrou, "ok", resume.join(" · ").slice(0, 500));
} catch (e) {
  await fermerVerrou(verrou, "error", String(e).slice(0, 500));
  console.error("ÉCHEC:", e);
  process.exit(1);
}
