import type { IdentiteApp } from "@/lib/prompt-banniere";
import { manquesIdentite } from "@/lib/prompt-banniere";
import { fichesStore } from "@/lib/fiche-store";

// PRÊT À PUBLIER ? — la question se VÉRIFIE, elle ne se répond pas de tête.
//
// Une soumission bloquée coûte des jours : Google répond sous 24 à 48 h,
// et chaque aller-retour repart de zéro dans la file d'examen. Or ce qui
// manque est toujours petit — une capture périmée, une URL de suppression
// de compte absente, un texte trop long de trois caractères. Assez petit
// pour qu'on croie l'avoir fait.
//
// Ce module regarde les fichiers et la base, et ne dit « prêt » que sur
// des preuves. Il est délibérément PESSIMISTE : ce qu'il ne peut pas
// vérifier, il le déclare non vérifié plutôt que de le supposer bon. Un
// tableau vert obtenu par optimisme est pire qu'aucun tableau — c'est
// celui qu'on croit.

export type Verification = {
  quoi: string;
  etat: "ok" | "manque" | "inconnu";
  detail: string;
  /** Ce que ça bloque si ce n'est pas fait. Vide si simplement conseillé. */
  bloque?: string;
};

export type TraceCapture = { job: string; quand: Date; note: string | null };

/** Les pages que Google exige, et leur adresse réelle. */
export function urlsAVerifier(id: string): [string, string][] {
  return [
    ["Politique de confidentialité (EN)", `https://marnwellstudio.com/apps/${id}/privacy`],
    ["Politique de confidentialité (FR)", `https://marnwellstudio.com/fr/apps/${id}/privacy`],
    ["Suppression de compte", "https://marnwellstudio.com/delete-account"],
  ];
}

/**
 * Teste les URL. Séparé du reste parce que c'est la seule partie qui
 * fait des entrées-sorties : une page peut être lente, et le tableau de
 * contrôle ne doit pas attendre indéfiniment pour afficher ce qu'il sait
 * déjà. Un délai dépassé rend `undefined` — donc « non testée », jamais
 * « en panne » : accuser une page à tort ferait perdre du temps à la
 * chercher.
 */
export async function testerUrls(
  urls: [string, string][],
): Promise<Map<string, boolean | undefined>> {
  const resultats = new Map<string, boolean | undefined>();
  await Promise.all(
    urls.map(async ([, url]) => {
      try {
        const r = await fetch(url, {
          redirect: "follow",
          signal: AbortSignal.timeout(5000),
          cache: "no-store",
        });
        resultats.set(url, r.ok);
      } catch {
        resultats.set(url, undefined);
      }
    }),
  );
  return resultats;
}

export function verifierPublication(
  nom: string,
  identite: IdentiteApp | null | undefined,
  traces: TraceCapture[],
  urls: [string, string][],
  etatsUrl: Map<string, boolean | undefined>,
): Verification[] {
  const v: Verification[] = [];

  // 1 · L'IDENTITÉ ÉDITORIALE — tout le reste en découle.
  const manques = identite ? manquesIdentite(identite) : ["identité absente"];
  v.push({
    quoi: "Identité éditoriale (promesse, public, ton, couleurs)",
    etat: manques.length ? "manque" : "ok",
    detail: manques.length
      ? `Incomplète : ${manques.join(", ")}.`
      : "Complète — la fiche et le prompt de bannière en sont déduits.",
    bloque: manques.length ? "La fiche du store et le prompt de bannière" : undefined,
  });

  // 2 · LES TEXTES DE LA FICHE, avec les limites de Google.
  // Un titre à 31 caractères fait échouer la soumission, et l'erreur ne
  // se voit qu'une fois dans la console.
  try {
    const fiches = identite ? fichesStore(nom, identite) : [];
    const trop = fiches.flatMap((f) =>
      (f.champs ?? [])
        .filter((c) => c.limite && c.valeur.length > c.limite)
        .map((c) => `${f.langue} · ${c.label} (${c.valeur.length}/${c.limite})`),
    );
    v.push({
      quoi: "Textes de la fiche Play (FR + EN, longueurs)",
      etat: !fiches.length ? "manque" : trop.length ? "manque" : "ok",
      detail: !fiches.length
        ? "Non générables sans identité."
        : trop.length
          ? `Trop longs : ${trop.join(" · ")}`
          : `${fiches.length} langue(s), toutes les longueurs dans les limites.`,
      bloque: trop.length ? "La soumission (Google refuse à la saisie)" : undefined,
    });
  } catch {
    v.push({
      quoi: "Textes de la fiche Play",
      etat: "inconnu",
      detail: "Génération impossible — à vérifier à la main.",
    });
  }

  // 3 · LES CAPTURES, et surtout leur FRAÎCHEUR.
  //
  // Une capture périmée ne bloque aucune soumission : elle passe, et elle
  // montre au parent une version de l'app qui n'existe plus. C'est le
  // défaut le plus coûteux du lot, parce que rien ne le signale.
  //
  // L'INFORMATION VIENT DE LA BASE, pas du disque. Première version de ce
  // module : elle lisait ~/code/usine-apps/<id>/docs/store/captures. Or
  // le cockpit tourne sur Vercel, où ce dossier n'existe pas — les trois
  // lignes seraient restées « inconnu » précisément là où la question se
  // pose, sur le téléphone, avant de soumettre. Le script de capture
  // laisse donc une trace dans `cron_heartbeats` à chaque série réussie.
  for (const langue of ["fr", "en"]) {
    const trace = traces.find((t) => t.job === `captures-${langue}`);
    const jours = trace
      ? Math.round((Date.now() - trace.quand.getTime()) / 86400000)
      : null;
    const nb = Number(/(\d+) captures/.exec(trace?.note ?? "")?.[1] ?? 0);
    v.push({
      quoi: `Captures ${langue.toUpperCase()}`,
      // Google exige au moins deux captures téléphone.
      etat: !trace ? "inconnu" : nb >= 2 ? "ok" : "manque",
      detail: !trace
        ? "Jamais tracées — lancer `pnpm captures --locale " + langue + "` les enregistrera."
        : `${nb} captures, refaites ${jours === 0 ? "aujourd’hui" : `il y a ${jours} j`}.`,
      bloque: trace && nb < 2 ? "La soumission (2 captures téléphone minimum)" : undefined,
    });
  }

  // 4 · LES URL EXIGÉES PAR GOOGLE — TESTÉES, pas supposées.
  //
  // Première version : ce contrôle rendait « inconnu » avec la mention
  // « à re-tester avant soumission ». C'est-à-dire qu'il déléguait à
  // quelqu'un une vérification que la machine sait faire en trois
  // requêtes. Un tableau de contrôle qui dit « vérifie toi-même » ne
  // contrôle rien : il déplace le travail, et personne ne le fait.
  //
  // Google refuse la soumission si la politique de confidentialité est
  // injoignable, et exige une URL de suppression de compte pour toute app
  // permettant d'en créer un. Ces pages vivent sur un site déployé
  // séparément : elles peuvent tomber sans que le dépôt de l'app bouge.
  for (const [quoi, url] of urls) {
    const ok = etatsUrl.get(url);
    v.push({
      quoi,
      etat: ok === true ? "ok" : ok === false ? "manque" : "inconnu",
      detail:
        ok === true
          ? `${url} répond.`
          : ok === false
            ? `${url} ne répond pas — Google refusera la soumission.`
            : `${url} non testée.`,
      bloque: ok === false ? "La soumission (Google exige ces pages)" : undefined,
    });
  }

  // 5 · LE COMPTE. Il conditionne tout et ne dépend pas de l'app.
  //
  // ÉTAT FIGÉ DANS LE CODE, et c'est une limite assumée : le cockpit ne
  // peut pas interroger la Play Console. Il faut donc penser à corriger
  // cette ligne le jour où le compte existe — une case qui ment dans
  // l'autre sens (« prêt » alors qu'il manque le compte) coûterait un
  // aller-retour de soumission.
  //
  // Le D-U-N-S a été attribué le 02/09/2026 (14-992-1364) : le blocage
  // n'est plus une ATTENTE, c'est une démarche à faire.
  v.push({
    quoi: "Compte Google Play (organisation)",
    etat: "manque",
    detail:
      "D-U-N-S obtenu (14-992-1364) — il reste à créer le compte et à le faire vérifier. Rien ne se publie tant qu’il n’existe pas.",
    bloque: "TOUTE publication, quelle que soit l’app",
  });

  return v;
}

/** Ce qui bloque réellement, par ordre d'apparition. */
export function bloquants(v: Verification[]): Verification[] {
  return v.filter((x) => x.etat === "manque" && x.bloque);
}
