import { T } from '@/lib/studio';
import { meta } from '@/lib/meta';
import { Suppression } from '@/vues/pages';

const LANG = 'fr' as const;

export const generateMetadata = () =>
  meta({
    lang: LANG,
    chemin: '/delete-account',
    titre: T(LANG).suppression.metaTitre,
    description: T(LANG).suppression.metaDescription,
  });

export default function Page() {
  return <Suppression lang={LANG} />;
}
