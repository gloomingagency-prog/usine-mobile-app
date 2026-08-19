import { T } from '@/lib/studio';
import { meta } from '@/lib/meta';
import { Accueil } from '@/vues/accueil';

const LANG = 'fr' as const;

export const generateMetadata = () =>
  meta({
    lang: LANG,
    chemin: '/',
    titre: T(LANG).accueil.metaTitre,
    description: T(LANG).accueil.metaDescription,
  });

export default function Page() {
  return <Accueil lang={LANG} />;
}
