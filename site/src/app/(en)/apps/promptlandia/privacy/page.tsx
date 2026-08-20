import { meta } from '@/lib/meta';
import { TITRES } from '@/lib/confidentialite-app';
import { ConfidentialiteApp } from '@/vues/confidentialite-app';

const LANG = 'en' as const;

export const generateMetadata = () =>
  meta({
    lang: LANG,
    chemin: '/apps/promptlandia/privacy',
    titre: TITRES[LANG].titre,
    description: TITRES[LANG].chapeau.slice(0, 160),
  });

export default function Page() {
  return <ConfidentialiteApp lang={LANG} />;
}
