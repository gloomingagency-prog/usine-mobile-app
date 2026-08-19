import { T } from '@/lib/studio';
import { meta } from '@/lib/meta';
import { LegalIndex } from '@/vues/pages';

const LANG = 'fr' as const;

export const generateMetadata = () =>
  meta({
    lang: LANG,
    chemin: '/legal',
    titre: T(LANG).legal.metaTitre,
    description: T(LANG).legal.metaDescription,
  });

export default function Page() {
  return <LegalIndex lang={LANG} />;
}
