import { ImageResponse } from "next/og";

// Icône PWA, DESSINÉE à la construction — aucun binaire au dépôt, et
// rien à réexporter le jour où la couleur change.
export const runtime = "edge";
const TAILLE = 192;

export function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#0f1417",
          backgroundImage:
            "radial-gradient(circle at 30% 20%, #6366f1 0%, transparent 62%)",
        }}
      >
        <div
          style={{
            fontSize: TAILLE * 0.42,
            fontWeight: 800,
            color: "#ffffff",
            letterSpacing: -4,
          }}
        >
          UA
        </div>
      </div>
    ),
    { width: TAILLE, height: TAILLE },
  );
}
