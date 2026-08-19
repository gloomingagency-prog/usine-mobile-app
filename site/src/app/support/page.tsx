import type { Metadata } from 'next';
import Link from 'next/link';
import { APPS, CONTACT } from '@/lib/studio';

// Page de SUPPORT du portfolio.
//
// Google Play exige une URL de support par app. Tant que le portfolio
// tient sur une page, une seule suffit — et elle vaut mieux qu'une
// page par app à moitié remplie. Elle se scindera quand le catalogue
// l'imposera, pas avant.

export const metadata: Metadata = {
  title: 'Support',
  description: 'Get help with a Marnwell Studio app, or ask a question about your data.',
};

export default function Support() {
  return (
    <>
      <h1>Support</h1>
      <p className="chapeau">
        A person reads every message, and answers. There is no ticket number and no chatbot.
      </p>

      <div className="carte">
        <h3>Write to us</h3>
        <p>
          <a href={`mailto:${CONTACT}`}>{CONTACT}</a>
        </p>
        <p style={{ color: 'var(--texte-doux)' }}>
          Telling us which app you use, and what happened just before the problem, saves a round
          trip.
        </p>
      </div>

      <h2>Common questions</h2>

      <div className="carte">
        <h3>My child&apos;s progress disappeared</h3>
        <p>
          Progress is stored on our servers and tied to the parent account. Signing back in on any
          device restores it. If it is still missing, write to us before creating a new profile —
          creating one does not bring the old one back.
        </p>
      </div>

      <div className="carte">
        <h3>How do I change the daily time limit?</h3>
        <p>
          A parent sets it when the child profile is created, and can change it at any time in
          Account settings. The free plan is a real daily allowance, not a trial.
        </p>
      </div>

      <div className="carte">
        <h3>How do I cancel a subscription?</h3>
        <p>
          Subscriptions are billed by Google Play or the App Store, never by us — we never see your
          payment details. Cancel from your store account; access continues until the end of the
          period you already paid for.
        </p>
      </div>

      <div className="carte">
        <h3>How do I delete my account and our data?</h3>
        <p>
          From inside the app, or by email. <Link href="/delete-account">Full instructions here</Link>
          .
        </p>
      </div>

      <h2>Privacy</h2>
      <ul className="engagements">
        {APPS.map((app) => (
          <li key={app.slug}>
            {app.nom} — <a href={app.confidentialite}>privacy policy</a>
          </li>
        ))}
      </ul>
    </>
  );
}
