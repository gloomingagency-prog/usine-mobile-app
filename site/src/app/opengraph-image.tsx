import { ImageResponse } from 'next/og';
import { ENTITE } from '@/lib/studio';

// IMAGE DE PARTAGE — celle qui s'affiche quand le lien est collé dans
// une conversation, un message ou un dossier de vérification.
//
// Elle est DESSINÉE à la construction, dans les couleurs du portfolio :
// aucun visuel à produire à la main, et rien à re-exporter le jour où le
// nom ou la promesse changent.
export const alt = 'Marnwell Studio';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OG() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '0 84px',
          background: '#05050b',
          backgroundImage:
            'radial-gradient(circle at 12% 8%, #6366f1 0%, transparent 42%),' +
            'radial-gradient(circle at 92% 22%, #ec4899 0%, transparent 40%),' +
            'radial-gradient(circle at 62% 108%, #8b5cf6 0%, transparent 46%)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, marginBottom: 34 }}>
          <svg width="52" height="52" viewBox="0 0 32 32" fill="none">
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
          <span style={{ fontSize: 34, fontWeight: 700, color: '#f7f6fb' }}>{ENTITE.marque}</span>
        </div>

        <div
          style={{
            fontSize: 74,
            lineHeight: 1.05,
            fontWeight: 700,
            color: '#ffffff',
            letterSpacing: -2,
          }}
        >
          Joyful learning apps
        </div>
        <div
          style={{
            fontSize: 74,
            lineHeight: 1.05,
            fontWeight: 700,
            color: '#c7b6ff',
            letterSpacing: -2,
          }}
        >
          for children.
        </div>

        <div style={{ fontSize: 30, color: '#b6b3c6', marginTop: 34 }}>
          No ads · No tracking · No attention traps
        </div>
      </div>
    ),
    { ...size },
  );
}
