import { T } from '@/lib/studio';
import { meta } from '@/lib/meta';
import { ConfidentialiteSite } from '@/vues/pages';

const LANG = 'fr' as const;

export const generateMetadata = () =>
  meta({
    lang: LANG,
    chemin: '/legal/privacy',
    titre: T(LANG).legal.confidentialite.metaTitre,
    description: T(LANG).legal.metaDescription,
  });

export default function Page() {
  return <ConfidentialiteSite lang={LANG} />;
}
