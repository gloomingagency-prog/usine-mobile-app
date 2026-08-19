import { T } from '@/lib/studio';
import { meta } from '@/lib/meta';
import { Mentions } from '@/vues/pages';

const LANG = 'en' as const;

export const generateMetadata = () =>
  meta({
    lang: LANG,
    chemin: '/legal/notice',
    titre: T(LANG).legal.mentions.metaTitre,
    description: T(LANG).legal.metaDescription,
  });

export default function Page() {
  return <Mentions lang={LANG} />;
}
