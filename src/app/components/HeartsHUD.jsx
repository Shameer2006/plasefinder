'use client';

/**
 * Shared 5-Heart Survival Life Meter (Zero-emoji inline SVGs)
 * @param {number} lives - Current remaining hearts (0..5)
 * @param {number} maxLives - Total hearts (default 5)
 * @param {'dark'|'light'} variant - HUD surface theme
 */
export default function HeartsHUD({ lives = 5, maxLives = 5, variant = 'dark' }) {
  const isLight = variant === 'light';

  return (
    <div
      aria-label={`${lives} of ${maxLives} hearts remaining`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '4px',
        padding: '4px 9px',
        borderRadius: '9999px',
        background: isLight ? 'rgba(255, 255, 255, 0.92)' : 'rgba(15, 23, 42, 0.72)',
        border: isLight ? '1px solid rgba(220, 38, 38, 0.25)' : '1px solid rgba(248, 113, 113, 0.35)',
        backdropFilter: 'blur(8px)',
        flexShrink: 0,
      }}
    >
      {Array.from({ length: maxLives }).map((_, i) => {
        const active = i < lives;
        return (
          <svg
            key={i}
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill={active ? '#ef4444' : isLight ? '#d1d5db' : 'rgba(255,255,255,0.2)'}
            style={{
              transition: 'transform 0.25s ease, opacity 0.25s ease',
              transform: active ? 'scale(1)' : 'scale(0.82)',
              opacity: active ? 1 : 0.45,
              flexShrink: 0,
            }}
          >
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          </svg>
        );
      })}
    </div>
  );
}
