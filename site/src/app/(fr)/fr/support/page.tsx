import { T } from '@/lib/studio';
import { meta } from '@/lib/meta';
import { Support } from '@/vues/pages';

const LANG = 'fr' as const;

export const generateMetadata = () =>
  meta({
    lang: LANG,
    chemin: '/support',
    titre: T(LANG).support.metaTitre,
    description: T(LANG).support.metaDescription,
  });

export default function Page() {
  return <Support lang={LANG} />;
}
