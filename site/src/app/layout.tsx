import type { Metadata, Viewport } from 'next';
import Link from 'next/link';
import { ENTITE, CONTACT } from '@/lib/studio';
import './globals.css';

// Le site est écrit en ANGLAIS, alors que l'usine se pilote en français :
// son lectorat est celui des stores (examinateurs Google et Apple,
// parents anglophones), pas le propriétaire. Les commentaires du code
// restent en français, comme partout dans le dépôt.

export const metadata: Metadata = {
  title: {
    default: `${ENTITE.marque} — apps that teach`,
    template: `%s — ${ENTITE.marque}`,
  },
  description:
    'Marnwell Studio builds playful learning apps for children, with no ads and no third-party tracking.',
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="bandeau">
          <Link href="/" className="marque">
            <span aria-hidden>◆</span> {ENTITE.marque}
          </Link>
          <nav>
            <Link href="/support">Support</Link>
            <Link href="/delete-account">Delete account</Link>
          </nav>
        </header>

        <main>{children}</main>

        {/* Le pied de page porte la dénomination LÉGALE et l'adresse.
            C'est Marnwell LLC que Google et Apple vérifient, pas la
            marque : un site signé seulement « Marnwell Studio » ne
            prouverait rien, et il figure sur CHAQUE page pour qu'un
            examinateur arrivé par un lien direct le trouve aussi. */}
        <footer className="pied">
          <p>
            {ENTITE.marque} is a trading name of <b>{ENTITE.denomination}</b>, {ENTITE.forme}.
          </p>
          <p>{ENTITE.adresse}</p>
          <p>
            <a href={`mailto:${CONTACT}`}>{CONTACT}</a>
          </p>
        </footer>
      </body>
    </html>
  );
}
