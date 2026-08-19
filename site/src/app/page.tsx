import Link from 'next/link';
import { APPS, ENTITE } from '@/lib/studio';

export default function Home() {
  return (
    <>
      <h1>Apps that teach children to think.</h1>
      <p className="chapeau">
        {ENTITE.marque} builds small, playful learning apps for families. We make the kind of app
        we would hand to our own children.
      </p>

      <h2>What we publish</h2>
      {APPS.map((app) => (
        <article key={app.slug} className="carte">
          <p className="embleme" aria-hidden>
            {app.embleme}
          </p>
          <h3>{app.nom}</h3>
          <p>{app.promesse}</p>
          <p style={{ color: 'var(--texte-doux)', fontSize: 15 }}>For {app.public}</p>
          {/* Tant que la fiche du store n'existe pas, on le DIT. Annoncer
              un lien qui n'existe pas est exactement ce qui fait échouer
              une vérification d'organisation. */}
          {app.store ? (
            <p>
              <a href={app.store}>View on Google Play</a>
            </p>
          ) : (
            <p className="etiquette">Coming soon</p>
          )}
          <p style={{ marginTop: 14 }}>
            <a href={app.confidentialite}>Privacy policy</a> · <Link href="/support">Support</Link>
          </p>
        </article>
      ))}

      <h2>How we work</h2>
      <ul className="engagements">
        <li>No advertising, of any kind, in any of our apps.</li>
        <li>No advertising identifiers, no profiling, no third-party analytics.</li>
        <li>We never sell or share personal data.</li>
        <li>
          We ask children for as little as possible — a first name and an avatar, never an address,
          a photo, or a phone number.
        </li>
        <li>Parents keep control, and can delete everything at any time.</li>
      </ul>

      <h2>Contact</h2>
      <p>
        Questions about an app, a privacy request, or a partnership — write to us and a person
        answers. See the details at the bottom of this page.
      </p>
    </>
  );
}
