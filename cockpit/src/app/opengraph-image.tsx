import { ImageResponse } from "next/og";

/**
 * L'IMAGE DE PARTAGE du cockpit.
 *
 * L'outil est privé (tout passe par l'authentification), mais son lien
 * circule quand même — dans une note, un message à soi-même, un signet. Un
 * lien sans vignette ne dit pas de quel outil il s'agit ; celui-ci le dit en
 * un coup d'œil.
 *
 * Les couleurs sont écrites en dur ici, et ce n'est pas une entorse : cette
 * image est rendue en PNG côté serveur, hors de toute feuille de style — une
 * variable CSS n'y existe pas. Elles recopient `identite.css`.
 */

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Cockpit — usine à apps mobiles";

export default function ImageDePartage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 80,
          background: "#0f1417",
          color: "#e6eae8",
        }}
      >
        {/* La signature de l'outil : des pastilles de catégorie en rangée. */}
        <div style={{ display: "flex", gap: 16, marginBottom: 32 }}>
          {["#0e7a6e", "#5b7fbf", "#6b5b95", "#96660f", "#b23629"].map((couleur) => (
            <div
              key={couleur}
              style={{ width: 28, height: 28, borderRadius: 999, background: couleur }}
            />
          ))}
        </div>

        <div style={{ fontSize: 82, fontWeight: 700, letterSpacing: -2 }}>
          Cockpit
        </div>
        <div style={{ fontSize: 38, marginTop: 16, color: "#97a3aa", maxWidth: 900 }}>
          L&apos;usine à apps mobiles : le radar trouve, le gate juge, l&apos;humain valide
          l&apos;argent.
        </div>
      </div>
    ),
    size,
  );
}
