#!/usr/bin/env node
// PUBLIER LE RÉSULTAT DES GARDE-FOUS DANS LE COCKPIT.
//
// `verifier.sh` rend son verdict dans un terminal que le propriétaire ne
// lit pas. Le cockpit, lui, se consulte au téléphone. Chaque contrôle
// devient donc un heartbeat (`garde-fou:<nom>`), avec CE QU'IL PROTÈGE en
// note — c'est ce qui se comprend six mois plus tard, pas le nom.
//
// SANS CADENCE (`expected_every_sec` NULL) : un garde-fou se lance à la
// main avant une livraison, ce n'est pas un cron. Lui prêter une cadence
// fabriquerait une « panne » chaque jour sans livraison — exactement le
// faux positif corrigé sur les captures le 07/09/2026.
//
// NE FAIT JAMAIS ÉCHOUER LA VÉRIFICATION : sans base joignable, on se
// tait. Un garde-fou qui tombe parce que sa remontée a échoué est un
// garde-fou qu'on apprend à ignorer.
//
// Entrée (stdin, JSON) : [{ nom, protege, etat: "ok"|"echec"|"ignore", detail? }]
//
// Pilote : `@neondatabase/serverless`, celui du cockpit — pas `postgres`,
// qui n'y est pas installé. Un script qui importe une dépendance absente
// se tait par construction ici (voir ci-dessus)… et ne remonte alors
// jamais rien, sans que personne ne le sache. Vérifié le 07/09/2026.
import { neon } from "@neondatabase/serverless";

const url = process.env.DATABASE_URL;
if (!url) process.exit(0);

let resultats = [];
try {
  resultats = JSON.parse(await new Promise((r) => {
    let d = ""; process.stdin.on("data", (c) => (d += c)).on("end", () => r(d || "[]"));
  }));
} catch { process.exit(0); }

const sql = neon(url);
try {
  for (const r of resultats) {
    const id = `garde-fou:${r.nom}:${Date.now()}`;
    const status = r.etat === "echec" ? "error" : "ok";
    const note = `${r.etat === "ignore" ? "non lancé · " : ""}protège de : ${r.protege}${r.detail ? ` · ${r.detail}` : ""}`;
    await sql`
      insert into cron_heartbeats (id, job, status, expected_every_sec, started_at, finished_at, note)
      values (${id}, ${"garde-fou:" + r.nom}, ${status}, null, now(), now(), ${note})`;
  }
  // On garde les 10 derniers passages par garde-fou. À 3, la page Statut
  // ne pouvait presque jamais montrer un échec passé : trois livraisons
  // suffisaient à l'effacer, et « ✓ passe » se lisait alors comme « ça a
  // toujours passé ». Dix couvre une journée de travail sans faire gonfler
  // le journal.
  await sql`
    delete from cron_heartbeats h
    where h.job like 'garde-fou:%'
      and h.id not in (
        select id from (
          select id, row_number() over (partition by job order by started_at desc) as rn
          from cron_heartbeats where job like 'garde-fou:%'
        ) t where t.rn <= 10
      )`;
} catch {
  // Silence voulu — voir l'en-tête.
}
