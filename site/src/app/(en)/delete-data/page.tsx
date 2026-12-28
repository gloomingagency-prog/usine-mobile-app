import { T } from '@/lib/studio';
import { meta } from '@/lib/meta';
import { SuppressionDonnees } from '@/vues/pages';

const LANG = 'en' as const;

export const generateMetadata = () =>
  meta({
    lang: LANG,
    chemin: '/delete-data',
    titre: T(LANG).suppressionDonnees.metaTitre,
    description: T(LANG).suppressionDonnees.metaDescription,
  });

export default function Page() {
  return <SuppressionDonnees lang={LANG} />;
}
