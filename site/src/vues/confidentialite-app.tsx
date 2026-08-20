import Link from 'next/link';
import { CONTACT, TELEPHONE, ENTITE } from '@/lib/studio';
import { lien, type Lang } from '@/lib/textes';
import { SECTIONS, TITRES, MAJ } from '@/lib/confidentialite-app';

// La politique de confidentialité de PromptLandia, rendue depuis les
// mêmes données dans les deux langues — donc structurellement identique
// d'une langue à l'autre, par construction.
export function ConfidentialiteApp({ lang }: { lang: Lang }) {
  const t = TITRES[lang];
  return (
    <div className="page">
      <h1>{t.titre}</h1>
      <p className="doux">
        {t.maj} : {MAJ[lang]}
      </p>
      <p className="chapeau">{t.chapeau}</p>

      {SECTIONS[lang].map((s, i) => (
        <section key={s.ancre} id={s.ancre}>
          <h2>
            {i + 1}. {s.titre}
          </h2>
          {s.blocs.map((b) => (
            <p key={b}>{b}</p>
          ))}
        </section>
      ))}

      {/* Le trio nom / adresse / téléphone / e-mail EXIGÉ par COPPA
          (16 CFR 312.4) — c'est la mention dont l'absence se constate
          en dix secondes. */}
      <section id="editeur">
        <h2>{lang === 'fr' ? 'Éditeur' : 'Publisher'}</h2>
        <p>
          <b>{ENTITE.denomination}</b>, {ENTITE.forme[lang]}
          <br />
          {ENTITE.adresse}
          <br />
          <a href={`tel:${TELEPHONE.replace(/\s/g, '')}`}>{TELEPHONE}</a>
          {' · '}
          <a href={`mailto:${CONTACT}`}>{CONTACT}</a>
        </p>
        <p>
          <Link className="bouton bouton-vide" href={lien(lang, '/delete-account')}>
            {lang === 'fr' ? 'Supprimer mon compte' : 'Delete your account'}
          </Link>
        </p>
      </section>
    </div>
  );
}
