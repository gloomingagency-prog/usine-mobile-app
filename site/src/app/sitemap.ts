import type { MetadataRoute } from 'next';
import { SITE } from '@/lib/studio';

// SITEMAP — dérivé d'UNE liste de chemins neutres.
//
// Écrire les quatorze URL à la main garantissait d'en oublier une le
// jour où une page s'ajoute. Ici, ajouter un chemin déclare les deux
// langues d'un coup, avec leurs alternances.
const CHEMINS = [
  { chemin: '', priorite: 1 },
  { chemin: '/support', priorite: 0.8 },
  { chemin: '/delete-account', priorite: 0.8 },
  { chemin: '/delete-data', priorite: 0.6 },
  { chemin: '/legal', priorite: 0.4 },
  { chemin: '/legal/notice', priorite: 0.3 },
  { chemin: '/legal/privacy', priorite: 0.3 },
  { chemin: '/legal/terms', priorite: 0.3 },
  // La politique PROPRE à chaque app : c'est l'adresse déclarée dans la
  // Play Console, que l'examen de Google ouvre — elle doit être connue.
  { chemin: '/apps/promptlandia/privacy', priorite: 0.5 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  return CHEMINS.flatMap(({ chemin, priorite }) => {
    const en = `${SITE}${chemin}`;
    const fr = `${SITE}/fr${chemin}`;
    const alternates = { languages: { en, fr } };
    return [
      { url: en, priority: priorite, changeFrequency: 'monthly' as const, alternates },
      { url: fr, priority: priorite, changeFrequency: 'monthly' as const, alternates },
    ];
  });
}
