import Link from 'next/link';
import { APPS, CONTACT, ENTITE, T } from '@/lib/studio';
import { lien, type Lang } from '@/lib/textes';

// Les pages de contenu, écrites une fois pour les deux langues.

export function Support({ lang }: { lang: Lang }) {
  const t = T(lang).support;
  return (
    <div className="page">
      <h1>{t.titre}</h1>
      <p className="chapeau">{t.chapeau}</p>

      <div className="carte">
        <h3>{t.ecrireTitre}</h3>
        <p>
          <a href={`mailto:${CONTACT}`}>{CONTACT}</a>
        </p>
        <p className="doux">{t.ecrireNote}</p>
      </div>

      <h2>{t.questionsTitre}</h2>
      {t.questions.map((q, i) => (
        <div className="carte" key={q.titre}>
          <h3>{q.titre}</h3>
          <p>
            {q.corps}
            {/* La dernière question renvoie à la page dédiée plutôt que
                de recopier la marche à suivre : deux versions du même
                mode d'emploi finiraient par diverger. */}
            {i === t.questions.length - 1 && (
              <>
                {' '}
                <Link href={lien(lang, '/delete-account')}>{t.suppressionLien}</Link>.
              </>
            )}
          </p>
        </div>
      ))}

      <h2>{t.confidentialiteTitre}</h2>
      <ul className="doux">
        {APPS.map((app) => (
          <li key={app.slug}>
            {app.nom} — <Link href={lien(lang, app.confidentialite)}>{T(lang).suppression.voirPolitique}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Suppression({ lang }: { lang: Lang }) {
  const t = T(lang).suppression;
  return (
    <div className="page">
      <h1>{t.titre}</h1>
      <p className="chapeau">{t.chapeau}</p>

      <h2>{t.dansAppTitre}</h2>
      <div className="carte">
        <p>
          <b>{t.dansAppCorps}</b>
        </p>
        <p className="doux">{t.dansAppNote}</p>
      </div>

      <h2>{t.parMailTitre}</h2>
      <div className="carte">
        <p>
          <a href={`mailto:${CONTACT}?subject=${encodeURIComponent(t.parMailObjet)}`}>{CONTACT}</a>{' '}
          {t.parMailCorps} <b>{t.parMailObjet}</b>.
        </p>
      </div>

      <h2>{t.effaceTitre}</h2>
      <ul>
        {t.efface.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>
      <p>{t.effaceNote}</p>

      <h2>{t.conserveTitre}</h2>
      <ul>
        {t.conserve.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>

      <h2>{t.appsTitre}</h2>
      <ul>
        {APPS.map((app) => (
          <li key={app.slug}>
            {app.nom} — <Link href={lien(lang, app.confidentialite)}>{t.voirPolitique}</Link>
          </li>
        ))}
      </ul>
      <p className="doux">{t.publiePar(ENTITE.denomination)}</p>
    </div>
  );
}

export function SuppressionDonnees({ lang }: { lang: Lang }) {
  const t = T(lang).suppressionDonnees;
  return (
    <div className="page">
      <h1>{t.titre}</h1>
      <p className="chapeau">{t.chapeau}</p>

      <h2>{t.enfantTitre}</h2>
      <div className="carte">
        <p>
          <b>{t.enfantCorps}</b>
        </p>
        <p className="doux">{t.enfantNote}</p>
      </div>
      <ul>
        {t.enfantEfface.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>

      <h2>{t.parMailTitre}</h2>
      <div className="carte">
        <p>
          <a href={`mailto:${CONTACT}?subject=${encodeURIComponent(t.parMailObjet)}`}>{CONTACT}</a>{' '}
          {t.parMailCorps} <b>{t.parMailObjet}</b>.
        </p>
        {t.parMailExemples.map((x) => (
          <p key={x} className="doux">{x}</p>
        ))}
        <p className="doux">{t.parMailDelai}</p>
      </div>

      <h2>{t.conserveTitre}</h2>
      <ul>
        {t.conserve.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>

      <p>
        {t.compteEntier} <Link href={lien(lang, '/delete-account')}>{t.compteEntierLien}</Link>.
      </p>
      <p className="doux">{T(lang).suppression.publiePar(ENTITE.denomination)}</p>
    </div>
  );
}

export function LegalIndex({ lang }: { lang: Lang }) {
  const t = T(lang).legal;
  return (
    <div className="page">
      <h1>{t.titre}</h1>
      <p className="chapeau">{t.chapeau}</p>
      {t.index.map((p) => (
        <Link key={p.href} href={lien(lang, p.href)} className="carte carte-lien">
          <h3>{p.titre}</h3>
          <p className="doux">{p.resume}</p>
        </Link>
      ))}
    </div>
  );
}

/** Une ligne « libellé → valeur » des mentions légales. */
function Ligne({ label, valeur }: { label: string; valeur: string }) {
  return (
    <p className="ligne-legale">
      <span className="doux">{label}</span>
      <span>{valeur}</span>
    </p>
  );
}

export function Mentions({ lang }: { lang: Lang }) {
  const t = T(lang).legal.mentions;
  return (
    <div className="page">
      <h1>{t.titre}</h1>
      <p className="chapeau">{t.chapeau}</p>

      <h2>{t.editeurTitre}</h2>
      <div className="carte">
        <Ligne label="" valeur={ENTITE.denomination} />
        <Ligne label={t.formeLabel} valeur={ENTITE.formeDetaillee[lang]} />
        <Ligne label={t.etatLabel} valeur={ENTITE.etat[lang]} />
        <Ligne label={t.idLabel} valeur={ENTITE.idEtat} />
        <Ligne label={t.depotLabel} valeur={ENTITE.numeroDepot} />
        <Ligne label={t.siegeLabel} valeur={ENTITE.adresse} />
        <Ligne label={t.agentLabel} valeur={ENTITE.agentEnregistre} />
        <p className="ligne-legale">
          <span className="doux">{t.contactLabel}</span>
          <a href={`mailto:${CONTACT}`}>{CONTACT}</a>
        </p>
      </div>

      <h2>{t.publicationTitre}</h2>
      <p>{t.publicationCorps}</p>

      <h2>{t.hebergeurTitre}</h2>
      <p>{t.hebergeurCorps}</p>

      <h2>{t.proprieteTitre}</h2>
      <p>{t.proprieteCorps}</p>
    </div>
  );
}

export function ConfidentialiteSite({ lang }: { lang: Lang }) {
  const t = T(lang).legal.confidentialite;
  return (
    <div className="page">
      <h1>{t.titre}</h1>
      <p className="chapeau">{t.chapeau}</p>

      <h2>{t.siteTitre}</h2>
      {t.siteCorps.map((bloc) => {
        const [tete, ...reste] = bloc.split('. ');
        return (
          <div className="carte" key={bloc}>
            <h3>{tete}.</h3>
            <p className="doux">{reste.join('. ')}</p>
          </div>
        );
      })}

      <h2>{t.appsTitre}</h2>
      <p>{t.appsCorps}</p>
      <ul>
        {APPS.map((app) => (
          <li key={app.slug}>
            {app.nom} — <Link href={lien(lang, app.confidentialite)}>{T(lang).suppression.voirPolitique}</Link>
          </li>
        ))}
      </ul>

      <h2>{t.droitsTitre}</h2>
      <p>{t.droitsCorps}</p>
      <p>
        <Link className="bouton bouton-vide" href={lien(lang, '/delete-account')}>
          {T(lang).nav.suppression}
        </Link>
      </p>
    </div>
  );
}

export function Conditions({ lang }: { lang: Lang }) {
  const t = T(lang).legal.conditions;
  return (
    <div className="page">
      <h1>{t.titre}</h1>
      <p className="chapeau">{t.chapeau}</p>
      {t.sections.map((s) => (
        <div key={s.titre}>
          <h2>{s.titre}</h2>
          <p>{s.corps}</p>
        </div>
      ))}
      <p className="doux" style={{ marginTop: 32 }}>
        {t.maj}
      </p>
    </div>
  );
}
