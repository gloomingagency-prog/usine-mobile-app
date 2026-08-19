import type { Metadata, Viewport } from 'next';
import Link from 'next/link';
import { ENTITE, CONTACT, SITE } from '@/lib/studio';
import { Renard } from '@/components/renard';
import './globals.css';

// Le site est écrit en ANGLAIS : son lectorat est celui des stores —
// examinateurs Google et Apple, parents anglophones — pas le
// propriétaire. Les commentaires du code restent en français, comme
// partout dans le dépôt.

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: {
    default: `${ENTITE.marque} — joyful learning apps for children`,
    template: `%s — ${ENTITE.marque}`,
  },
  description:
    'Marnwell Studio builds small, joyful learning apps for children aged 6 to 12. No ads, no tracking, no dark patterns.',
  openGraph: {
    type: 'website',
    siteName: ENTITE.marque,
    url: SITE,
    title: `${ENTITE.marque} — joyful learning apps for children`,
    description:
      'Small, joyful learning apps for children aged 6 to 12. No ads, no tracking, no dark patterns.',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#05050b',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {/* Décor pur : trois halos qui dérivent, aucune image chargée. */}
        <div className="aurore" aria-hidden>
          <span />
          <span />
          <span />
        </div>

        <header className="enveloppe bandeau">
          <Link href="/" className="marque">
            <Renard />
            {ENTITE.marque}
          </Link>
          <nav>
            <Link href="/support">Support</Link>
            <Link href="/delete-account">Delete account</Link>
          </nav>
        </header>

        <div className="enveloppe">{children}</div>

        <footer className="pied">
          <div className="enveloppe">
            <div className="pied-haut">
              <span className="marque" style={{ opacity: 0.9 }}>
                <Renard taille={22} />
                {ENTITE.marque}
              </span>
              <nav>
                <Link href="/support">Support</Link>
                <Link href="/delete-account">Delete account</Link>
                <a href={`mailto:${CONTACT}`}>{CONTACT}</a>
              </nav>
            </div>

            {/* La dénomination LÉGALE et l'adresse, sur CHAQUE page.
                C'est Marnwell LLC que Google et Apple vérifient, pas la
                marque — et un examinateur peut arriver par un lien
                direct, sans jamais voir l'accueil. */}
            <div className="pied-legal">
              <p>
                {ENTITE.marque} is a trading name of <b>{ENTITE.denomination}</b>, {ENTITE.forme}.
              </p>
              <p>{ENTITE.adresse}</p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
