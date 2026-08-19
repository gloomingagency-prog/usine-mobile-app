import { T } from '@/lib/studio';
import { meta } from '@/lib/meta';
import { Conditions } from '@/vues/pages';

const LANG = 'en' as const;

export const generateMetadata = () =>
  meta({
    lang: LANG,
    chemin: '/legal/terms',
    titre: T(LANG).legal.conditions.metaTitre,
    description: T(LANG).legal.metaDescription,
  });

export default function Page() {
  return <Conditions lang={LANG} />;
}
