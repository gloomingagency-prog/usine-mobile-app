import { ImageResponse } from 'next/og';

// FAVICON — le renard du studio, DESSINÉ à la construction.
//
// Aucun .ico à maintenir, aucun fichier binaire dans le dépôt : l'icône
// est le même tracé que la marque du bandeau, donc les deux ne peuvent
// pas diverger.
export const size = { width: 32, height: 32 };
export const contentType = 'image/png';

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#05050b',
        }}
      >
        <svg width="28" height="28" viewBox="0 0 32 32" fill="none">
          <defs>
            <linearGradient id="p" x1="0" y1="0" x2="0.8" y2="1">
              <stop offset="0%" stopColor="#fb923c" />
              <stop offset="55%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#ec4899" />
            </linearGradient>
          </defs>
          <path d="M6.6 5.4 L13 9.2 L8.4 13.4 Z" fill="url(#p)" />
          <path d="M25.4 5.4 L19 9.2 L23.6 13.4 Z" fill="url(#p)" />
          <path
            d="M16 8.4c5.4 0 9.6 3 9.6 7.3 0 5.3-4.6 10.2-9.6 12.1-5-1.9-9.6-6.8-9.6-12.1 0-4.3 4.2-7.3 9.6-7.3Z"
            fill="url(#p)"
          />
          <path
            d="M16 18.8c2.4 0 4.3 1.4 4.3 3 0 2.4-2.4 4.8-4.3 5.8-1.9-1-4.3-3.4-4.3-5.8 0-1.6 1.9-3 4.3-3Z"
            fill="#fff7ed"
          />
          <circle cx="12.1" cy="15.4" r="1.5" fill="#3b1f16" />
          <circle cx="19.9" cy="15.4" r="1.5" fill="#3b1f16" />
          <circle cx="16" cy="21.2" r="1.35" fill="#3b1f16" />
        </svg>
      </div>
    ),
    { ...size },
  );
}
