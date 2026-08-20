import Link from 'next/link';
import { ENTITE, CONTACT, TELEPHONE, T } from '@/lib/studio';
import { lien, type Lang } from '@/lib/textes';
import { Renard } from './renard';

// L'ossature commune aux deux langues : bandeau, décor, pied.
//
// Elle est écrite UNE FOIS. Ajouter un lien de navigation le fait donc
// exister dans les deux langues, ou dans aucune — jamais dans une
// seule, ce qui est la façon habituelle dont un site bilingue se met à
// mentir sur la moitié de ses pages.

export function Aurore() {
  return (
    <div className="aurore" aria-hidden>
      <span />
      <span />
      <span />
    </div>
  );
}

export function Bandeau({ lang }: { lang: Lang }) {
  const t = T(lang);
  // La bascule pointe vers la MÊME page dans l'autre langue quand elle
  // existe. Sur l'accueil c'est trivial ; ailleurs, le lien de secours
  // est l'accueil de l'autre langue plutôt qu'une page 404.
  const autre: Lang = lang === 'fr' ? 'en' : 'fr';

  return (
    <header className="enveloppe bandeau">
      <Link href={lien(lang, '/')} className="marque">
        <Renard />
        {ENTITE.marque}
      </Link>
      <nav>
        <Link href={lien(lang, '/support')}>{t.nav.support}</Link>
        <Link href={lien(lang, '/delete-account')}>{t.nav.suppression}</Link>
        <Link href={lien(lang, '/legal')}>{t.nav.legal}</Link>
        <Link href={lien(autre, '/')} className="langue" hrefLang={autre} lang={autre}>
          {t.nav.changerLangue}
        </Link>
      </nav>
    </header>
  );
}

export function Pied({ lang }: { lang: Lang }) {
  const t = T(lang);
  return (
    <footer className="pied">
      <div className="enveloppe">
        <div className="pied-haut">
          <span className="marque" style={{ opacity: 0.9 }}>
            <Renard taille={22} />
            {ENTITE.marque}
          </span>
          <nav>
            <Link href={lien(lang, '/support')}>{t.nav.support}</Link>
            <Link href={lien(lang, '/delete-account')}>{t.nav.suppression}</Link>
            <Link href={lien(lang, '/legal')}>{t.nav.legal}</Link>
            <a href={`mailto:${CONTACT}`}>{CONTACT}</a>
          </nav>
        </div>

        {/* La dénomination LÉGALE et l'adresse, sur CHAQUE page. C'est
            Marnwell LLC que Google et Apple vérifient, pas la marque —
            et un examinateur peut arriver par un lien direct, sans
            jamais voir l'accueil. */}
        <div className="pied-legal">
          <p>{t.pied.editeur(ENTITE.marque, ENTITE.denomination, ENTITE.forme[lang])}</p>
          <p>{ENTITE.adresse}</p>
          {/* Le téléphone figure sur CHAQUE page, comme l'adresse :
              COPPA l'exige dans la notice, et un examinateur peut
              arriver par un lien direct. */}
          <p>
            <a href={`tel:${TELEPHONE.replace(/\s/g, '')}`}>{TELEPHONE}</a> ·{' '}
            <a href={`mailto:${CONTACT}`}>{CONTACT}</a>
          </p>
        </div>
      </div>
    </footer>
  );
}

/**
 * Données structurées de l'organisation.
 *
 * Elles disent à Google, en lecture machine, ce que le pied de page dit
 * en toutes lettres : quelle société édite ce site, où elle siège,
 * comment la joindre. C'est du référencement, mais c'est surtout un
 * signal de plus qui concorde au moment de la vérification — tout ce
 * qui concorde est une question d'examen en moins.
 */
export function DonneesStructurees({ lang }: { lang: Lang }) {
  const json = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: ENTITE.marque,
    legalName: ENTITE.denomination,
    url: 'https://marnwellstudio.com',
    email: CONTACT,
    telephone: TELEPHONE,
    foundingDate: '2026',
    address: {
      '@type': 'PostalAddress',
      streetAddress: '15442 Ventura Blvd, Ste 201-2828',
      addressLocality: 'Sherman Oaks',
      addressRegion: 'CA',
      postalCode: '91403',
      addressCountry: 'US',
    },
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer support',
      email: CONTACT,
      telephone: TELEPHONE,
      availableLanguage: ['en', 'fr'],
    },
    description: T(lang).accueil.metaDescription,
  };
  return (
    <script
      type="application/ld+json"
      // Contenu entièrement littéral, écrit par nous : aucune donnée
      // extérieure n'entre ici.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(json) }}
    />
  );
}
