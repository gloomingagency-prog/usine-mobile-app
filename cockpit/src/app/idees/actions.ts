"use server";

import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";

const STATUTS = ["nouvelle", "a_analyser", "ecartee", "retenue"] as const;

export async function ajouterIdee(formData: FormData) {
  const titre = String(formData.get("titre") ?? "").trim().slice(0, 120);
  const categorie = String(formData.get("categorie") ?? "").trim().slice(0, 40) || "MANUELLE";
  const notes = String(formData.get("notes") ?? "").trim().slice(0, 600);
  if (!titre) redirect("/idees?erreur=titre");
  const db = getDb();
  if (!db) redirect("/idees");
  const slug = titre.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
  // Les intuitions humaines suivent le MÊME circuit que les détections du
  // radar : même file, même gate de viabilité. Score neutre 50 (le gate
  // tranche, pas le score).
  await db
    .insert(schema.ideas)
    .values({
      id: `MANUELLE:${slug}`,
      categorie: categorie.toUpperCase(),
      appRef: "",
      titre,
      resume: notes || "Idée ajoutée à la main — à instruire au gate de viabilité.",
      metrics: { manuelle: true, notes },
      score: 50,
      status: "nouvelle",
    })
    .onConflictDoNothing();
  redirect("/idees?fait=ajout");
}

export async function relancerAnalyse(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  const db = getDb();
  if (!db) return;
  // Supprimer le dossier remet l'idée dans la file du gate (cron horaire).
  await db.delete(schema.viabilityReports).where(eq(schema.viabilityReports.ideaId, id));
  await db.update(schema.ideas).set({ status: "a_analyser" }).where(eq(schema.ideas.id, id));
  redirect(`/idees?fait=relance`);
}

/**
 * RETENIR UN DOSSIER MALGRÉ LE VERDICT — le gate argumente, l'humain
 * valide l'argent.
 *
 * La doctrine du projet est explicite : « les seuils de viabilité
 * choisissent OÙ investir l'effort de lancement ; ils ne refusent JAMAIS
 * une vente rentable ». Un gate qui INTERDIT au propriétaire de retenir
 * une idée à laquelle il croit inverse le rapport — c'est l'outil qui
 * déciderait de l'argent.
 *
 * CE QUI EST EXIGÉ EN ÉCHANGE : une raison ÉCRITE. Pas pour la forme —
 * dans six mois, face à une app qui marche ou qui échoue, c'est la seule
 * chose qui permettra de savoir si l'intuition valait mieux que la
 * mesure, ou l'inverse. Sans elle, on ne peut rien apprendre de la
 * décision : ni la refaire, ni l'éviter.
 *
 * CE QUI RESTE PROTÉGÉ : la règle 5 du dépôt existe pour le COMPTE
 * développeur, qu'Apple sanctionne sur un FLOT d'apps similaires
 * (guideline 4.3 durcie en juin 2026). Une app retenue délibérément,
 * une à la fois, avec sa raison écrite, n'est pas ce flot-là. Passer
 * outre reste tracé et visible — ce n'est pas un contournement
 * silencieux.
 */
export async function retenirMalgreLeVerdict(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  const raison = String(formData.get("raison") ?? "").trim().slice(0, 600);
  if (!id || raison.length < 10) return;
  const db = getDb();
  if (!db) return;
  const [avant] = await db
    .select({ metrics: schema.ideas.metrics })
    .from(schema.ideas)
    .where(eq(schema.ideas.id, id));
  const metrics = {
    ...((avant?.metrics ?? {}) as Record<string, unknown>),
    retenue_malgre_verdict: { raison, le: new Date().toISOString().slice(0, 10) },
  };
  await db
    .update(schema.ideas)
    .set({ status: "retenue", metrics })
    .where(eq(schema.ideas.id, id));
  redirect(`/idees?fait=${encodeURIComponent(id)}`);
}

export async function trierIdee(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  const statut = String(formData.get("statut") ?? "");
  if (!id || !(STATUTS as readonly string[]).includes(statut)) return;
  const db = getDb();
  if (!db) return;

  // POURQUOI ON A ÉCARTÉ, et pas seulement qu'on a écarté.
  //
  // Le radar ramène des apps voisines mois après mois. Sans motif, une
  // idée proche remonte et rien ne dit qu'on l'a déjà jugée : on refait
  // le même détour, ou pire, on la promeut une seconde fois au gate.
  //
  // Le motif est stocké dans `metrics` plutôt que dans une colonne : il
  // est rare, facultatif, et une migration pour un champ de texte libre
  // ne se justifie pas. La date l'accompagne — « distribution
  // insuffisante » ne vaut pas la même chose il y a trois jours ou il y
  // a huit mois, les marchés bougent.
  const motif = String(formData.get("motif") ?? "").trim().slice(0, 300);
  if (statut === "ecartee" && motif) {
    const [avant] = await db
      .select({ metrics: schema.ideas.metrics })
      .from(schema.ideas)
      .where(eq(schema.ideas.id, id));
    const metrics = {
      ...((avant?.metrics ?? {}) as Record<string, unknown>),
      ecartee: { motif, le: new Date().toISOString().slice(0, 10) },
    };
    await db
      .update(schema.ideas)
      .set({ status: statut as (typeof STATUTS)[number], metrics })
      .where(eq(schema.ideas.id, id));
    redirect(`/idees?fait=${encodeURIComponent(id)}`);
  }

  await db
    .update(schema.ideas)
    .set({ status: statut as (typeof STATUTS)[number] })
    .where(eq(schema.ideas.id, id));
  redirect(`/idees?fait=${encodeURIComponent(id)}`);
}
