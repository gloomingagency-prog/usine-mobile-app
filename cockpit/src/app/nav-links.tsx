"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

// NAVIGATION — groupée par ce qu'on VIENT Y FAIRE.
//
// Avant : neuf liens à plat, sans hiérarchie. « Comptes » ne disait pas
// qu'on y trouvait l'entité juridique, et il fallait demander où était
// l'information — le signe qu'une navigation ne fait pas son travail.
//
// Trois groupes, dans l'ordre du travail réel : ce qu'on décide, ce
// qu'on produit, ce qui encadre. Chaque lien porte une phrase qui dit à
// quoi sert la page ; elle s'affiche au survol sur ordinateur et sert de
// libellé d'accessibilité partout.

type Lien = { href: string; label: string; quoi: string };

const GROUPES: { titre: string; liens: Lien[] }[] = [
  {
    titre: "Piloter",
    liens: [
      { href: "/", label: "Synthèse", quoi: "Ce qui attend une décision, tout de suite" },
      { href: "/chemin", label: "Chemin critique", quoi: "Par quoi commencer — ce qui empêche la première app de sortir" },
      { href: "/sante", label: "Santé", quoi: "Les juges trient-ils encore ? calibrations et instruments" },
      { href: "/statut", label: "Statut", quoi: "Santé des automatismes et des crons" },
    ],
  },
  {
    titre: "Décider",
    liens: [
      { href: "/idees", label: "Idées", quoi: "Opportunités détectées et dossiers de viabilité" },
      { href: "/decisions", label: "Décisions", quoi: "Arbitrages actés, et ceux qui attendent" },
    ],
  },
  {
    titre: "Produire",
    liens: [
      { href: "/apps", label: "Portfolio", quoi: "Les apps, leur avancement, leurs fiches" },
      { href: "/contenu", label: "Contenu", quoi: "Leçons à valider avant publication" },
    ],
  },
  {
    titre: "Encadrer",
    liens: [
      {
        href: "/comptes",
        label: "Entité & comptes",
        quoi: "Marnwell LLC, comptes développeur Google et Apple",
      },
      { href: "/couts", label: "Coûts", quoi: "Dépenses réelles, par app et pour l'usine" },
      { href: "/docs", label: "Docs", quoi: "Cadrage, architecture, analyse de marché" },
    ],
  },
];

export function NavLinks({ badges = {} }: { badges?: Record<string, number> }) {
  const pathname = usePathname();
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  // MENU BURGER SUR TÉLÉPHONE.
  //
  // Les neuf liens se repliaient en pastilles qui débordaient sur deux
  // ou trois lignes, intitulés de groupes masqués faute de place : une
  // navigation qu'on parcourt des yeux au lieu de la lire. Sur mobile
  // elle est donc FERMÉE par défaut, et s'ouvre en pleine largeur avec
  // ses groupes — c'est là qu'ils servent le plus.
  //
  // L'état vit ici et pas dans du CSS seul : il faut refermer le menu à
  // la navigation, sinon on change de page et le menu reste ouvert
  // par-dessus.
  const [ouvert, setOuvert] = useState(false);
  useEffect(() => setOuvert(false), [pathname]);

  // La touche Échap ferme : c'est attendu de tout panneau qui recouvre.
  useEffect(() => {
    if (!ouvert) return;
    const surTouche = (e: KeyboardEvent) => e.key === "Escape" && setOuvert(false);
    window.addEventListener("keydown", surTouche);
    return () => window.removeEventListener("keydown", surTouche);
  }, [ouvert]);

  const totalBadges = Object.values(badges).reduce((n, v) => n + (v ?? 0), 0);

  return (
    <>
      <button
        type="button"
        className="burger"
        aria-expanded={ouvert}
        aria-controls="nav-principale"
        aria-label={ouvert ? "Fermer le menu" : "Ouvrir le menu"}
        onClick={() => setOuvert((o) => !o)}
      >
        <span aria-hidden>{ouvert ? "✕" : "☰"}</span>
        <span>Menu</span>
        {/* Le total de ce qui attend une décision reste visible MENU
            FERMÉ : sinon replier la navigation ferait disparaître la
            seule alerte de l'interface. */}
        {!ouvert && totalBadges > 0 && <span className="navbadge">{totalBadges}</span>}
      </button>

    {/* LE VOILE. Il assombrit la page derrière le tiroir et le ferme au
        toucher — c'est le geste qu'on tente en premier pour sortir d'un
        panneau, avant même de chercher une croix. Sans lui, on ne sait
        pas si le menu recouvre la page ou l'a remplacée. */}
    <div
      className={`voile${ouvert ? " visible" : ""}`}
      onClick={() => setOuvert(false)}
      aria-hidden
    />

    <nav
      id="nav-principale"
      className={`main${ouvert ? " ouverte" : ""}`}
      aria-label="Navigation principale"
      // Fermé, le tiroir sort du champ : ni tabulation ni lecteur
      // d'écran ne doivent atteindre des liens invisibles.
      aria-hidden={ouvert ? undefined : true}
    >
      {GROUPES.map((g) => (
        <div key={g.titre} className="navgroupe">
          <div className="navtitre">{g.titre}</div>
          {g.liens.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              title={item.quoi}
              aria-label={`${item.label} — ${item.quoi}`}
              aria-current={isActive(item.href) ? "page" : undefined}
            >
              {item.label}
              {(badges[item.href] ?? 0) > 0 && (
                <span className="navbadge">{badges[item.href]}</span>
              )}
            </Link>
          ))}
        </div>
      ))}
    </nav>
    </>
  );
}
