"use client";

import { usePathname } from "next/navigation";
import { NavLinks } from "./nav-links";

// LE CHÂSSIS — barre latérale et contenu.
//
// Il est client pour UNE raison : la page de connexion ne doit pas
// afficher la navigation. Montrer neuf liens vers des pages
// inaccessibles à quelqu'un qui n'est pas encore identifié n'a aucun
// sens — ça donne à voir une porte fermée, et ça laisse croire que
// l'application est cassée quand on clique.
//
// La mise en page reste rendue côté serveur ; seul ce choix d'affichage
// vit ici, et il tient en une comparaison de chemin.
export function Chassis({
  badges,
  children,
}: {
  badges: Record<string, number>;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const surConnexion = pathname.startsWith("/login");

  if (surConnexion) {
    // Pleine largeur, sans barre : la page de connexion se suffit.
    return <main className="shell shell-nu">{children}</main>;
  }

  return (
    <div className="layout">
      <aside className="side">
        <div className="brand">
          Cockpit<span>·</span>Mobile Apps
        </div>
        <NavLinks badges={badges} />
        <div className="foot">
          L&apos;IA argumente, le CODE tranche,
          <br />
          l&apos;HUMAIN valide l&apos;argent.
        </div>
      </aside>
      <main className="shell">{children}</main>
    </div>
  );
}
