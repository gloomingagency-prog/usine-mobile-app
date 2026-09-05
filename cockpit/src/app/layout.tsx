import type { Metadata, Viewport } from "next";
import { Sora, IBM_Plex_Sans } from "next/font/google";
import { count, eq, and } from "drizzle-orm";
import "./globals.css";
import { Chassis } from "./chassis";
import { getDb, schema } from "@/db";

const display = Sora({ subsets: ["latin"], weight: ["600", "700"], variable: "--font-display" });
const body = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-body" });

export const metadata: Metadata = {
  title: "Cockpit Mobile Apps",
  description: "Pilotage du portfolio d'apps mobiles : pipeline, décisions, coûts, docs.",
  // iOS ignore une partie du manifeste : sans ces deux méta, ajouter le
  // cockpit à l'écran d'accueil ouvre un simple onglet Safari, barre
  // d'adresse comprise — soit trois lignes de moins pour lire une
  // valeur à coller.
  appleWebApp: {
    capable: true,
    title: "Cockpit Apps",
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
    const [decisionsAValider] = await db
      .select({ n: count() })
      .from(schema.decisions)
      .where(eq(schema.decisions.statut, "a_valider"));
    // LE BADGE COMPTE CE QUI ENGAGE, PAS CE QUI TRAÎNE.
    //
    // Il affichait 22 : un `go` et vingt et un pivots. C'était exact, et
    // c'était illisible — un badge à deux chiffres se lit comme un
    // arriéré, et un arriéré décourage d'ouvrir. Or les deux natures
    // n'appellent pas le même geste : un `go` engage des semaines et de
    // l'argent, il se tranche maintenant ; un pivot est du tri de fond,
    // qui attend sans coûter.
    //
    // On ne compte donc que ce qui engage. Les pivots restent visibles
    // sur la page, avec leur nombre — ils ne sont pas cachés, ils ne
    // crient simplement plus depuis le menu.
    const [gos] = await db
      .select({ n: count() })
      .from(schema.ideas)
      .innerJoin(schema.viabilityReports, eq(schema.viabilityReports.ideaId, schema.ideas.id))
      .where(
        and(
          eq(schema.ideas.status, "a_analyser"),
          eq(schema.viabilityReports.verdict, "go"),
        ),
      );
    return {
      "/idees": gos?.n ?? 0,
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
