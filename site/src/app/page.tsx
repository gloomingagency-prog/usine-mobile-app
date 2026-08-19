import Link from 'next/link';
import { APPS, CONTACT, ENTITE } from '@/lib/studio';

/**
 * Les quatre morceaux qui s'assemblent dans le hero.
 *
 * Ce n'est pas une décoration prise au hasard : l'identité du portfolio
 * inscrit « des pièces de puzzle qui s'assemblent en une phrase » parmi
 * ses motifs, et c'est LITTÉRALEMENT ce que l'app enseigne — passer
 * d'une demande vague à une demande précise. On montre donc le
 * savoir-faire au lieu de le raconter.
 *
 * Et on ne dessine JAMAIS une interface de conversation : l'identité
 * l'écarte explicitement, avec les cerveaux et les circuits imprimés.
 */
const MORCEAUX = ['Draw a fox', 'wearing a red scarf', 'in watercolour', 'at sunrise'];

export default function Home() {
  return (
    <>
      <div className="hero">
        <span className="sourcil">Independent studio · Founded 2026</span>
        <h1>
          Children are already talking to machines.
          <br />
          We teach them to <span className="eclat">think while they do it</span>.
        </h1>
        <p className="chapeau">
          {ENTITE.marque} builds small, joyful learning apps for 6 to 12 year olds. The kind we would
          hand to our own children — and the kind we would want a parent to trust without reading
          the fine print.
        </p>
        <div className="actions">
          <a className="bouton bouton-plein" href="#portfolio">
            See what we make
          </a>
          <a className="bouton bouton-vide" href={`mailto:${CONTACT}`}>
            Talk to us
          </a>
        </div>

        <div className="atelier">
          <p className="atelier-titre">A vague wish becomes a clear request</p>
          <div className="morceaux">
            {MORCEAUX.map((m) => (
              <span className="morceau" key={m}>
                {m}
              </span>
            ))}
          </div>
          <p className="atelier-note">
            That small shift — from <i>&ldquo;draw something cool&rdquo;</i> to a request a machine
            can actually follow — is a thinking skill. It is the one our first app is built around.
          </p>
        </div>
      </div>

      <section id="portfolio">
        <h2>What we make</h2>
        <p className="intro-bloc">
          One app at a time, finished properly. We would rather publish a small catalogue we are
          proud of than a large one we have to defend.
        </p>

        <div className="vitrine">
          {APPS.map((app) => (
            <article
              key={app.slug}
              className="app"
              style={{ ['--lueur' as string]: app.lueur }}
            >
              <div className="app-vignette" aria-hidden>
                {app.embleme}
              </div>
              <div className="app-corps">
              <h3>{app.nom}</h3>
              <p>{app.promesse}</p>
              <p className="app-public">For {app.public}</p>
              <p style={{ marginTop: 16 }}>
                {/* Tant que la fiche du store n'existe pas, on le DIT.
                    Annoncer un lien mort est exactement ce qui fait
                    échouer une vérification d'organisation. */}
                {app.store ? (
                  <a className="bouton bouton-vide" href={app.store}>
                    Google Play
                  </a>
                ) : (
                  <span className="badge">In the workshop</span>
                )}
              </p>
              <p className="app-liens">
                <a href={app.confidentialite}>Privacy</a>
                <Link href="/support">Support</Link>
              </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section>
        <h2>What we refuse</h2>
        <p className="intro-bloc">
          A children&apos;s app makes most of its money from the things we will not do. That is the
          whole point, so it is written here rather than buried in a policy.
        </p>

        <div className="promesses">
          <div className="promesse">
            <span className="puce" aria-hidden />
            <h3>No advertising</h3>
            <p>
              None. Not a banner, not a rewarded video, not a &ldquo;partner offer&rdquo;. Nothing in
              our apps is trying to sell your child anything.
            </p>
          </div>
          <div className="promesse">
            <span className="puce" aria-hidden />
            <h3>No tracking</h3>
            <p>
              No advertising identifiers, no profiling, no third-party analytics. We never sell or
              share personal data — there is no business model here that would tempt us to.
            </p>
          </div>
          <div className="promesse">
            <span className="puce" aria-hidden />
            <h3>No attention traps</h3>
            <p>
              A daily time limit that the parent sets, and that we enforce on our own servers. When
              the time is up, the app says so and stops. It never begs for one more minute.
            </p>
          </div>
          <div className="promesse">
            <span className="puce" aria-hidden />
            <h3>Almost nothing about your child</h3>
            <p>
              A first name and an avatar. No birth date, no address, no photo, no phone number. A
              child has no account of their own — the profile lives under a parent&apos;s.
            </p>
          </div>
          <div className="promesse">
            <span className="puce" aria-hidden />
            <h3>No AI answering your child</h3>
            <p>
              Lessons are written and reviewed by people before they ship. No model improvises in
              front of a six year old.
            </p>
          </div>
          <div className="promesse">
            <span className="puce" aria-hidden />
            <h3>Leaving is one tap</h3>
            <p>
              Erase the account, every profile and everything ever written, from inside the app or{' '}
              <Link href="/delete-account">from this site</Link>. Immediately, with no copy kept.
            </p>
          </div>
        </div>
      </section>

      <section>
        <h2>Talk to a person</h2>
        <p className="intro-bloc">
          Every message is read and answered by someone who worked on the app. No ticket number, no
          chatbot, no queue.
        </p>
        <a className="bouton bouton-plein" href={`mailto:${CONTACT}`}>
          {CONTACT}
        </a>
      </section>
    </>
  );
}
