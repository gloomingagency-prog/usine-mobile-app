import type { MetadataRoute } from 'next';
import { SITE } from '@/lib/studio';

// Rien à cacher : tout le site est public et destiné à être trouvé.
// Le sitemap est déclaré ici pour que les moteurs le lisent sans qu'on
// ait à le leur soumettre à la main.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/' },
    sitemap: `${SITE}/sitemap.xml`,
    host: SITE,
  };
}
