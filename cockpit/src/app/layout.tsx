import type { Metadata, Viewport } from "next";
import { Sora, IBM_Plex_Sans } from "next/font/google";
import { count, eq, and, isNull, inArray } from "drizzle-orm";
import "./globals.css";
import { Chassis } from "./chassis";
import { getDb, schema } from "@/db";

const display = Sora({ subsets: ["latin"], weight: ["600", "700"], variable: "--font-display" });
const body = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-body" });

export const metadata: Metadata = {
  title: "Usine à apps — Cockpit",
  description: "Pilotage du portfolio d'apps mobiles : pipeline, décisions, coûts, docs.",
  // iOS ignore une partie du manifeste : sans ces deux méta, ajouter le
  // cockpit à l'écran d'accueil ouvre un simple onglet Safari, barre
  // d'adresse comprise — soit trois lignes de moins pour lire une
  // valeur à coller.
  appleWebApp: {
    capable: true,
    title: "Cockpit",
    statusBarStyle: "black-translucent",
  },
};

// SANS ceci, un navigateur mobile rend la page en largeur BUREAU puis
// dézoome : tout devient minuscule et les boutons intouchables. Le
// cockpit doit se piloter depuis un téléphone (validation de contenu,
// lien d'installation), c'est donc indispensable.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  // Colore la barre système quand l'app est installée : sans elle, une
  // bande blanche coiffe une interface sombre.
  themeColor: "#0f1417",
};

// Ce qui ATTEND un humain, visible depuis toutes les pages.
async function fetchBadges(): Promise<Record<string, number>> {
  const db = getDb();
  if (!db) return {};
  try {
    const [ideesAAnalyser] = await db
      .select({ n: count() })
      .from(schema.ideas)
      .leftJoin(schema.viabilityReports, eq(schema.viabilityReports.ideaId, schema.ideas.id))
      .where(and(eq(schema.ideas.status, "a_analyser"), isNull(schema.viabilityReports.id)));
    // MÊME RÈGLE QUE L'ACCUEIL : un kill n'attend personne. Le badge
    // annonçait 13 alors que 10 de ces dossiers étaient des kills, donc
    // des décisions déjà prises. Un badge qui ment sur ce qui reste à
    // faire finit par être ignoré, et c'est alors le vrai travail qu'on
    // rate.
    const [dossiers] = await db
      .select({ n: count() })
      .from(schema.ideas)
      .innerJoin(schema.viabilityReports, eq(schema.viabilityReports.ideaId, schema.ideas.id))
      .where(
        and(
          eq(schema.ideas.status, "a_analyser"),
          inArray(schema.viabilityReports.verdict, ["go", "pivot"]),
        ),
      );
    const [decisionsAValider] = await db
      .select({ n: count() })
      .from(schema.decisions)
      .where(eq(schema.decisions.statut, "a_valider"));
    return {
      "/idees": (ideesAAnalyser?.n ?? 0) + (dossiers?.n ?? 0),
      "/decisions": decisionsAValider?.n ?? 0,
    };
  } catch {
    return {};
  }
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const badges = await fetchBadges();
  return (
    <html lang="fr" className={`${display.variable} ${body.variable}`}>
      <body>
        <Chassis badges={badges}>{children}</Chassis>
      </body>
    </html>
  );
}
