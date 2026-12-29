'use client';
import { CATEGORY_LABEL } from '@/lib/streetsnap';

/**
 * Classic Polaroid-cut postcard matching LostStreet's bright ocean-atlas theme.
 */
export default function PolaroidCard({
  snap,
  tilt = -1.5,
  compact = false,
  onClick,
}) {
  const isQuiz = snap.guessMode === 'quiz';
  const modeLabel = isQuiz ? '4-Choice Quiz' : 'Map Pin';
  const modeBg = isQuiz
    ? 'linear-gradient(135deg, #2589ff 0%, #1462e0 100%)'
    : 'linear-gradient(135deg, #ff7a59 0%, #e03e2d 100%)';
  const catLabel = CATEGORY_LABEL[snap.category] || 'Street Corner';

  return (
    <div
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      style={{
        position: 'relative',
        background: 'linear-gradient(170deg, #ffffff 0%, #fff7e6 100%)',
        color: '#142642',
        borderRadius: compact ? '12px' : '16px',
        padding: compact ? '10px 10px 13px' : '14px 14px 18px',
        border: '2px solid rgba(240, 180, 90, 0.55)',
        boxShadow:
          '0 18px 36px rgba(6, 32, 66, 0.42), 0 4px 0 rgba(201, 132, 36, 0.35)',
        transform: `rotate(${tilt}deg)`,
        transition:
          'transform 0.25s cubic-bezier(.34,1.56,.64,1), box-shadow 0.25s ease',
        cursor: onClick ? 'pointer' : 'default',
        width: '100%',
        maxWidth: compact ? '345px' : '470px',
        margin: '0 auto',
        fontFamily: '"Outfit", system-ui, sans-serif',
      }}
    >
      {/* Masking tape strip */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: compact ? '-9px' : '-11px',
          left: '50%',
          transform: 'translateX(-50%) rotate(-1.5deg)',
          width: compact ? '72px' : '94px',
          height: compact ? '18px' : '22px',
          background: 'rgba(255, 224, 122, 0.9)',
          border: '1px solid rgba(214, 138, 0, 0.35)',
          borderRadius: '4px',
          boxShadow: '0 2px 6px rgba(0,0,0,0.16)',
          zIndex: 3,
        }}
      />

      {/* Red Map-Pin corner stamp */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: compact ? '-6px' : '-8px',
          right: compact ? '12px' : '16px',
          width: compact ? '20px' : '24px',
          height: compact ? '20px' : '24px',
          borderRadius: '50%',
          background: 'radial-gradient(circle at 35% 30%, #ff7a7a, #d92626)',
          boxShadow: '0 3px 6px rgba(0,0,0,0.32)',
          border: '2px solid #fff',
          zIndex: 4,
        }}
      />

      {/* Photo window */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          aspectRatio: '4 / 3',
          overflow: 'hidden',
          borderRadius: compact ? '8px' : '10px',
          background: '#0c3e62',
          border: '1.5px solid rgba(20, 38, 66, 0.12)',
        }}
      >
        <img
          src={snap.imageUrl}
          alt={snap.caption || 'StreetSnap Polaroid photo'}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: 'block',
          }}
        />
        {/* Mode badge */}
        <span
          style={{
            position: 'absolute',
            top: '9px',
            left: '9px',
            background: modeBg,
            color: '#fff',
            fontSize: compact ? '0.67rem' : '0.73rem',
            fontWeight: 800,
            padding: '4px 10px',
            borderRadius: '99px',
            letterSpacing: '0.02em',
            border: '1.5px solid rgba(255,255,255,0.45)',
            boxShadow: '0 4px 10px rgba(0,0,0,0.32)',
          }}
        >
          {modeLabel}
        </span>
        {/* Category pill */}
        <span
          style={{
            position: 'absolute',
            top: '9px',
            right: '9px',
            background: 'rgba(10, 44, 82, 0.82)',
            backdropFilter: 'blur(4px)',
            color: '#fff',
            fontSize: compact ? '0.65rem' : '0.7rem',
            fontWeight: 700,
            padding: '4px 9px',
            borderRadius: '99px',
            border: '1px solid rgba(255,255,255,0.28)',
          }}
        >
          {catLabel}
        </span>
      </div>

      {/* Polaroid chin */}
      <div style={{ paddingTop: compact ? '10px' : '13px', textAlign: 'left' }}>
        <p
          style={{
            margin: 0,
            fontSize: compact ? '0.92rem' : '1.08rem',
            fontWeight: 800,
            lineHeight: 1.25,
            color: '#142642',
            overflow: 'hidden',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
          }}
        >
          {snap.caption}
        </p>
        <div
          style={{
            marginTop: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '6px',
            flexWrap: 'wrap',
          }}
        >
          {/* Anonymous numeric guess counters (no guesser names) */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            <span
              title="Correct guesses"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '3px',
                fontSize: compact ? '0.7rem' : '0.76rem',
                fontWeight: 800,
                color: '#0b6b3a',
                background: '#dcfce7',
                border: '1px solid #86efac',
                padding: '2px 8px',
                borderRadius: '99px',
              }}
            >
              ✓ {snap.correctCount || 0}
            </span>
            <span
              title="Wrong guesses"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '3px',
                fontSize: compact ? '0.7rem' : '0.76rem',
                fontWeight: 800,
                color: '#b91c1c',
                background: '#fee2e2',
                border: '1px solid #fca5a5',
                padding: '2px 8px',
                borderRadius: '99px',
              }}
            >
              ✕ {snap.wrongCount || 0}
            </span>
          </div>

          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              color: '#dc2626',
              fontWeight: 800,
              fontSize: compact ? '0.76rem' : '0.84rem',
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
            {snap.likesCount || 0}
          </span>
        </div>
      </div>
    </div>
  );
}
