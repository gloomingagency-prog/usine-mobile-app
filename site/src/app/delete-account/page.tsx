import type { Metadata } from 'next';
import { APPS, CONTACT, ENTITE } from '@/lib/studio';

// PAGE EXIGÉE PAR GOOGLE PLAY.
//
// Toute app qui permet de créer un compte doit publier une URL de
// suppression de compte, atteignable SANS se connecter et sans
// installer l'app. PromptLandia ne proposait la suppression qu'à
// l'intérieur de l'app : conforme sur le fond, mais l'URL manquait —
// et c'est un motif de rejet à la soumission.
//
// La page dit exactement ce qui est effacé, parce que Google demande
// aussi de distinguer ce qui part de ce qui est conservé.

export const metadata: Metadata = {
  title: 'Delete your account',
  description:
    'How to delete your Marnwell Studio account and all associated data, from inside the app or by email.',
};

export default function DeleteAccount() {
  return (
    <>
      <h1>Delete your account</h1>
      <p className="chapeau">
        You can erase your account and everything attached to it, without asking anyone.
      </p>

      <h2>From inside the app — immediate</h2>
      <div className="carte">
        <p>
          Open <b>Profile → Account settings → Delete my account</b>, and confirm. The deletion
          happens straight away.
        </p>
        <p style={{ color: 'var(--texte-doux)' }}>
          This part of the app is behind a parental check, so a child cannot trigger it by accident.
        </p>
      </div>

      <h2>By email — if you no longer have the app</h2>
      <div className="carte">
        <p>
          Write to <a href={`mailto:${CONTACT}`}>{CONTACT}</a> from the email address of the
          account, with the subject <b>Delete my account</b>. We confirm once it is done.
        </p>
      </div>

      <h2>What is deleted</h2>
      <ul className="engagements">
        <li>The parent account and its sign-in credentials.</li>
        <li>Every child profile: first name, avatar, and all progress.</li>
        <li>Finished lessons, experience points, streaks, badges and rewards.</li>
        <li>Everything your child wrote in the app.</li>
        <li>Daily learning time records.</li>
      </ul>
      <p>Nothing is kept as a copy, and nothing can be restored afterwards.</p>

      <h2>What is not deleted</h2>
      <ul className="engagements">
        <li>
          Anonymous crash reports, which carry no account or profile identifier and are kept at most
          90 days.
        </li>
        <li>
          Purchase records held by Google Play or the App Store. Those belong to the store, not to
          us — deleting your account does not cancel a subscription. Cancel it from the store.
        </li>
      </ul>

      <h2>Which apps this covers</h2>
      <ul className="engagements">
        {APPS.map((app) => (
          <li key={app.slug}>
            {app.nom} — see its <a href={app.confidentialite}>privacy policy</a>.
          </li>
        ))}
      </ul>
      <p style={{ color: 'var(--texte-doux)' }}>
        Published by {ENTITE.denomination}.
      </p>
    </>
  );
}
