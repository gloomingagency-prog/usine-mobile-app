"use client";

import { useState } from "react";

// VALEUR COPIABLE — le geste de base du cockpit sur téléphone.
//
// Tout ce qui figure ici finit recopié dans un formulaire tiers (Dun &
// Bradstreet, Play Console, App Store Connect, profil de paiement) où
// une variation d'un seul caractère fait échouer une vérification et
// coûte des jours d'attente. Sélectionner du texte au doigt sur un
// téléphone, c'est se garantir une faute de frappe ou une troncature.
//
// Le bouton n'est donc pas un confort : c'est ce qui rend la valeur
// utilisable là où elle sert.

export function Copiable({
  label,
  valeur,
  aide,
  alerte = false,
}: {
  label: string;
  valeur: string;
  /** Où et pourquoi cette valeur se colle. */
  aide?: string;
  /** Valeur pas encore disponible : on l'affiche sans bouton. */
  alerte?: boolean;
}) {
  const [copie, setCopie] = useState(false);

  const copier = async () => {
    try {
      await navigator.clipboard.writeText(valeur);
      setCopie(true);
      setTimeout(() => setCopie(false), 2000);
    } catch {
      // Presse-papiers refusé (contexte non sécurisé) : la valeur reste
      // affichée en clair, la sélection manuelle demeure possible.
    }
  };

  // COULEURS DU THÈME, PAS DES BLANCS EN DUR. Ce composant était écrit
  // pour un fond sombre : bouton en rgba(255,255,255,0.65) sur bordure
  // rgba(255,255,255,0.16). Le cockpit s'affiche en clair — le bouton
  // « copier » était donc littéralement INVISIBLE, blanc sur blanc.
  //
  // Ce n'est pas un défaut d'apparence. Ce bouton EST la raison d'être
  // de la page : les valeurs sont là pour être collées dans les
  // formulaires de Dun & Bradstreet, Google et Apple. Un bouton qu'on ne
  // voit pas, c'est une valeur qu'on retape à la main — et c'est très
  // exactement ce qui a produit « Marwell Studio » saisi de travers dans
  // le moteur de D&B le 19 août, sur le formulaire qui commande toute la
  // chaîne du store.
  return (
    <div className="kv">
      <div style={{ minWidth: 0, flex: 1 }}>
        <div className="id" style={{ marginBottom: 2 }}>
          {label}
        </div>
        <div
          style={{
            wordBreak: "break-word",
            color: alerte ? "var(--warn)" : undefined,
            fontWeight: alerte ? 600 : undefined,
          }}
        >
          {valeur}
        </div>
        {aide && (
          <div className="meta" style={{ fontSize: 12, marginTop: 2 }}>
            {aide}
          </div>
        )}
      </div>
      {!alerte && (
        <button
          type="button"
          onClick={copier}
          aria-label={`Copier ${label}`}
          className={`kv-copier${copie ? " fait" : ""}`}
        >
          {copie ? "copié ✓" : "copier"}
        </button>
      )}
    </div>
  );
}

/** Bloc de valeurs copiables, avec un titre et une explication. */
export function BlocCopiable({
  titre,
  intro,
  valeurs,
}: {
  titre: string;
  intro?: string;
  valeurs: { label: string; valeur: string; aide?: string; alerte?: boolean }[];
}) {
  const [toutCopie, setToutCopie] = useState(false);

  // Copier TOUT le bloc d'un geste : sur un formulaire qui enchaîne dix
  // champs (D&B, Play, paiement), on colle plusieurs valeurs de suite.
  // Un aller-retour par champ sur un téléphone, c'est dix gestes — et
  // chaque aller-retour est une occasion de se tromper de champ.
  const copierTout = async () => {
    try {
      await navigator.clipboard.writeText(
        valeurs.map((v) => `${v.label} : ${v.valeur}`).join("\n"),
      );
      setToutCopie(true);
      setTimeout(() => setToutCopie(false), 2000);
    } catch {
      // Presse-papiers refusé : les valeurs restent copiables une à une.
    }
  };

  return (
    <div style={{ marginTop: 18 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
        <h3 style={{ fontSize: "0.95rem", margin: 0 }}>{titre}</h3>
        {valeurs.length > 1 && (
          <button
            type="button"
            onClick={copierTout}
            aria-label="Copier toutes les valeurs du bloc"
            className={`kv-copier${toutCopie ? " fait" : ""}`}
          >
            {toutCopie ? "copié ✓" : `copier les ${valeurs.length}`}
          </button>
        )}
      </div>
      {intro && (
        <p className="meta" style={{ marginTop: 0, marginBottom: 12 }}>
          {intro}
        </p>
      )}
      <div style={{ display: "grid", gap: 10 }}>
        {valeurs.map((v) => (
          <Copiable key={v.label} {...v} />
        ))}
      </div>
    </div>
  );
}
