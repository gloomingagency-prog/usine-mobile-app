import Link from 'next/link';
import { APPS, CONTACT, ENTITE, T } from '@/lib/studio';
import { lien, type Lang } from '@/lib/textes';

/**
 * L'accueil, écrit une fois pour les deux langues.
 *
 * Le hero montre le savoir-faire au lieu de le raconter : quatre
 * morceaux s'assemblent en une demande précise. Ce n'est pas une
 * décoration prise au hasard — l'identité du portfolio inscrit « des
 * pièces de puzzle qui s'assemblent en une phrase » parmi ses motifs, et
 * c'est LITTÉRALEMENT ce que la première app enseigne.
 *
 * Et on ne dessine JAMAIS une interface de conversation : l'identité
 * l'écarte explicitement, avec les cerveaux et les circuits imprimés.
 */
export function Accueil({ lang }: { lang: Lang }) {
  const t = T(lang).accueil;
  const promptlandia = APPS.find((app) => app.slug === 'promptlandia');

  return (
    <>
      <div className="hero">
        <span className="sourcil">{t.sourcil}</span>
        <h1>
          {t.titreDebut}
          <br />
          {t.titreMilieu}
          <span className="eclat">{t.titreEclat}</span>.
        </h1>
        <p className="chapeau">{t.chapeau(ENTITE.marque)}</p>
        <div className="actions">
          <a className="bouton bouton-plein" href="#portfolio">
            {t.ctaPortfolio}
          </a>
          <a className="bouton bouton-vide" href={`mailto:${CONTACT}`}>
            {t.ctaContact}
          </a>
        </div>

        <div className="atelier">
          <p className="atelier-titre">{t.atelierTitre}</p>
          <div className="morceaux">
            {t.morceaux.map((m) => (
              <span className="morceau" key={m}>
                {m}
              </span>
            ))}
          </div>
          <p className="atelier-note">
            <i>&ldquo;{t.atelierCitation}&rdquo;</i> {t.atelierNote}
          </p>
        </div>
      </div>

      <section id="portfolio">
        <h2>{t.vitrineTitre}</h2>
        <p className="intro-bloc">{t.vitrineIntro}</p>

        <div className="vitrine">
          {APPS.map((app) => (
            <article key={app.slug} className="app" style={{ ['--lueur' as string]: app.lueur }}>
              <div className="app-vignette" aria-hidden>
                {app.embleme}
              </div>
              <div className="app-corps">
                <h3>{app.nom}</h3>
                <p>{app.promesse[lang]}</p>
                <p className="app-public">
                  {t.pour} {app.public[lang]}
                </p>
                <p style={{ marginTop: 16 }}>
                  {/* Tant que la fiche du store n'existe pas, on le DIT.
                      Annoncer un lien mort est exactement ce qui fait
                      échouer une vérification d'organisation. */}
                  {app.store ? (
                    <a className="bouton bouton-vide" href={app.store}>
                      {t.surStore}
                    </a>
                  ) : (
                    <span className="badge">{t.enChantier}</span>
                  )}
                </p>
                <p className="app-liens">
                  <Link href={lien(lang, app.confidentialite)}>{t.lienConfidentialite}</Link>
                  <Link href={lien(lang, '/support')}>{t.lienSupport}</Link>
                </p>
              </div>
            </article>
          ))}
        </div>

        {promptlandia?.store && (
          <div className="atelier" id="defi-famille">
            <h3>{t.defiFamille.titre}</h3>
            <p className="intro-bloc">{t.defiFamille.intro}</p>
            {t.defiFamille.etapes.map((etape) => (
              <details key={etape.titre} className="carte">
                <summary>{etape.titre}</summary>
                <p className="doux">{etape.corps}</p>
              </details>
            ))}
            <p className="atelier-note">{t.defiFamille.note}</p>
            <p>
              <a className="bouton bouton-vide" href={promptlandia.store}>
                {t.defiFamille.cta}
              </a>
            </p>
          </div>
        )}
      </section>

      <section>
        <h2>{t.refusTitre}</h2>
        <p className="intro-bloc">{t.refusIntro}</p>

        <div className="promesses">
          {t.refus.map((r, i) => (
            <div className="promesse" key={r.titre}>
              <span className="puce" aria-hidden />
              <h3>{r.titre}</h3>
              <p>
                {/* La dernière carte porte le lien vers la page de
                    suppression : la promesse « partir tient en un
                    geste » doit être cliquable, pas seulement écrite. */}
                {i === t.refus.length - 1 ? (
                  <>
                    {r.corps.split(t.refusSuppressionLien)[0]}
                    <Link href={lien(lang, '/delete-account')}>{t.refusSuppressionLien}</Link>
                    {r.corps.split(t.refusSuppressionLien)[1]}
                  </>
                ) : (
                  r.corps
                )}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2>{t.contactTitre}</h2>
        <p className="intro-bloc">{t.contactIntro}</p>
        <a className="bouton bouton-plein" href={`mailto:${CONTACT}`}>
          {CONTACT}
        </a>
      </section>
    </>
  );
}
