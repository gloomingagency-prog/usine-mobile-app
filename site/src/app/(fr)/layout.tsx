import type { Viewport } from 'next';
import { SITE } from '@/lib/studio';
import { Aurore, Bandeau, Pied, DonneesStructurees } from '@/components/coque';
import type { Metadata } from 'next';
import '../globals.css';

// MISE EN PAGE RACINE — une par langue.
//
// Next autorise plusieurs mises en page racines via les groupes de
// routes, et c'est exactement ce qu'il faut ici : `<html lang>` doit
// dire la vérité. Une seule racine forcerait un `lang="en"` sur les
// pages françaises — un lecteur d'écran prononcerait alors le français
// avec une phonétique anglaise, ce qui le rend inintelligible.

export const metadata: Metadata = { metadataBase: new URL(SITE) };

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#05050b',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>
        <DonneesStructurees lang="fr" />
        <Aurore />
        <Bandeau lang="fr" />
        <div className="enveloppe">{children}</div>
        <Pied lang="fr" />
      </body>
    </html>
  );
}
