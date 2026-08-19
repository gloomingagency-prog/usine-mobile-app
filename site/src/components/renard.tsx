// LE RENARD DU STUDIO.
//
// L'identité du portfolio nomme « un petit renard complice » parmi ses
// motifs, et l'app le porte déjà comme avatar. Il devient la marque du
// studio : géométrique, aucune image à charger.
//
// PREMIÈRE VERSION RATÉE, vue à l'écran le 19/08/2026 : oreilles
// pointues et pelage violet, il lisait comme un petit DIABLE — l'exact
// contraire de « complice » sur un site destiné à des parents. Deux
// causes, corrigées ici :
//   - la couleur. Le spectre indigo→rose est celui du portfolio, mais
//     appliqué à un museau il devient inquiétant. Le renard est donc
//     CHAUD (orange → ambre → rose), ce qui le rattache quand même à la
//     palette par sa dernière teinte, et le détache du fond nocturne ;
//   - la forme. Oreilles plus courtes et arrondies, museau clair, joues
//     larges : ce sont les traits qu'on lit comme amicaux.
//
// Il est DÉCORATIF — le nom du studio est écrit à côté, en texte. Il est
// donc masqué aux lecteurs d'écran plutôt que décrit deux fois.
export function Renard({ taille = 28 }: { taille?: number }) {
  return (
    <svg
      width={taille}
      height={taille}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden
      focusable="false"
    >
      <defs>
        <linearGradient id="pelage" x1="0" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor="#fb923c" />
          <stop offset="55%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#ec4899" />
        </linearGradient>
      </defs>

      {/* Oreilles — courtes, arrondies, inclinées vers l'extérieur. */}
      <path
        d="M6.6 5.4 L13 9.2 L8.4 13.4 Z"
        fill="url(#pelage)"
        strokeLinejoin="round"
        stroke="url(#pelage)"
        strokeWidth="2.4"
      />
      <path
        d="M25.4 5.4 L19 9.2 L23.6 13.4 Z"
        fill="url(#pelage)"
        strokeLinejoin="round"
        stroke="url(#pelage)"
        strokeWidth="2.4"
      />

      {/* Tête — large en haut, effilée vers un menton arrondi. */}
      <path
        d="M16 8.4c5.4 0 9.6 3 9.6 7.3 0 5.3-4.6 10.2-9.6 12.1-5-1.9-9.6-6.8-9.6-12.1 0-4.3 4.2-7.3 9.6-7.3Z"
        fill="url(#pelage)"
      />

      {/* Museau clair : c'est lui qui rend la tête amicale. */}
      <path
        d="M16 18.8c2.4 0 4.3 1.4 4.3 3 0 2.4-2.4 4.8-4.3 5.8-1.9-1-4.3-3.4-4.3-5.8 0-1.6 1.9-3 4.3-3Z"
        fill="#fff7ed"
      />

      {/* Yeux et truffe. */}
      <circle cx="12.1" cy="15.4" r="1.5" fill="#3b1f16" />
      <circle cx="19.9" cy="15.4" r="1.5" fill="#3b1f16" />
      <circle cx="16" cy="21.2" r="1.35" fill="#3b1f16" />
    </svg>
  );
}
