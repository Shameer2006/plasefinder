'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { STARTER_SNAPS } from '@/lib/streetsnap';
import PolaroidCard from './PolaroidCard';

/**
 * Street TV: LostStreet's retro-atlas Polaroid broadcast TV on the homepage.
 * Matches the bright ocean-sky world map hero with warm parchment & gold accents.
 */
export default function StreetTV() {
  const [snaps, setSnaps] = useState(STARTER_SNAPS);
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/api/streetsnap?limit=12')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && Array.isArray(data?.snaps) && data.snaps.length > 0) {
          setSnaps(data.snaps);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (paused || snaps.length <= 1) return;
    const t = setInterval(() => {
      setIdx((prev) => (prev + 1) % snaps.length);
    }, 5200);
    return () => clearInterval(t);
  }, [paused, snaps.length]);

  const current = snaps[idx] || snaps[0];
  const prev = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIdx((i) => (i - 1 + snaps.length) % snaps.length);
  };
  const next = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIdx((i) => (i + 1) % snaps.length);
  };

  return (
    <section
      aria-label="Street TV Live Polaroid Showcase"
      style={{
        width: '100%',
        background: 'linear-gradient(180deg, #1b78cc 0%, #10559c 55%, #0c3e6f 100%)',
        padding: 'clamp(2.6rem, 6vw, 4.2rem) clamp(1rem, 3vw, 2rem)',
        fontFamily: '"Outfit", system-ui, sans-serif',
        color: '#fff',
        position: 'relative',
        overflow: 'hidden',
        zIndex: 2,
      }}
    >
      {/* Subtle ocean map grid overlay */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.06) 1.5px, transparent 1.5px), linear-gradient(90deg, rgba(255,255,255,0.06) 1.5px, transparent 1.5px)',
          backgroundSize: '42px 42px',
          pointerEvents: 'none',
        }}
      />

      {/* Soft sky/cloud glow */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: '-120px',
          right: '-80px',
          width: '420px',
          height: '420px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(120,216,255,0.28) 0%, transparent 70%)',
          pointerEvents: 'none',
        }}
      />

      <div
        style={{
          maxWidth: '1140px',
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: 'clamp(2rem, 4.5vw, 3.6rem)',
          alignItems: 'center',
          position: 'relative',
          zIndex: 2,
        }}
      >
        {/* Left: Explorer Story & Chunky 3D CTAs */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              alignSelf: 'flex-start',
              background: '#fffdf8',
              color: '#b91c1c',
              border: '2px solid #f0b45a',
              padding: '5px 14px',
              borderRadius: '999px',
              fontSize: '0.78rem',
              fontWeight: 900,
              letterSpacing: '0.07em',
              textTransform: 'uppercase',
              boxShadow: '0 3px 0 rgba(201,132,36,0.45)',
            }}
          >
            <span
              style={{
                width: '9px',
                height: '9px',
                borderRadius: '50%',
                background: '#ef4444',
                boxShadow: '0 0 10px #ef4444',
              }}
            />
            On Air &bull; LostStreet TV
          </div>

          <h2
            style={{
              margin: 0,
              fontSize: 'clamp(2rem, 4.2vw, 2.85rem)',
              fontWeight: 900,
              lineHeight: 1.07,
              letterSpacing: '-0.02em',
              textShadow: '0 3px 0 rgba(6, 32, 66, 0.35)',
            }}
          >
            Real Polaroids.<br />
            <span style={{ color: '#ffc928' }}>Guess the World!</span>
          </h2>

          <p
            style={{
              margin: 0,
              fontSize: '1.02rem',
              lineHeight: 1.6,
              color: '#e6f3ff',
              maxWidth: '470px',
            }}
          >
            Snap a street corner, cafe, or landmark right through our camera. We
            auto-generate your explorer username, fuzzed location, and quiz choices —
            then broadcast your Polaroid on <strong>Street TV</strong>.
          </p>

          {/* Feature Pills */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '2px' }}>
            {['Live Camera Snap', 'Auto-Location', '4-Choice or Map Pin', 'No Login'].map(
              (chip) => (
                <span
                  key={chip}
                  style={{
                    background: 'rgba(8, 42, 78, 0.5)',
                    border: '1.5px solid rgba(255,255,255,0.28)',
                    color: '#fff',
                    padding: '5px 12px',
                    borderRadius: '999px',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                  }}
                >
                  {chip}
                </span>
              )
            )}
          </div>

          {/* Chunky LostStreet Buttons */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '8px' }}>
            <Link
              href={`/street-snap?snap=${encodeURIComponent(current.id)}`}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                background: 'linear-gradient(180deg, #34d97c 0%, #1db95f 100%)',
                color: '#053118',
                fontWeight: 900,
                fontSize: '0.98rem',
                padding: '13px 24px',
                borderRadius: '18px',
                textDecoration: 'none',
                boxShadow: '0 5px 0 #108441, 0 10px 22px rgba(0,0,0,0.25)',
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <polygon points="5 3 19 12 5 21 5 3" />
              </svg>
              Watch &amp; Guess
            </Link>

            <Link
              href="/street-snap?post=1"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                background: 'linear-gradient(180deg, #ffd54f 0%, #ffb703 100%)',
                color: '#1b2738',
                fontWeight: 900,
                fontSize: '0.96rem',
                padding: '13px 22px',
                borderRadius: '18px',
                textDecoration: 'none',
                boxShadow: '0 5px 0 #c98600, 0 10px 22px rgba(0,0,0,0.22)',
              }}
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                <circle cx="12" cy="13" r="4" />
              </svg>
              Snap a Photo
            </Link>
          </div>
        </div>

        {/* Right: Retro-Atlas Explorer TV Set */}
        <div
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          style={{ position: 'relative', maxWidth: '460px', width: '100%', margin: '0 auto' }}
        >
          {/* TV Antennas */}
          <svg
            width="120"
            height="42"
            viewBox="0 0 120 42"
            aria-hidden="true"
            style={{ display: 'block', margin: '0 auto -6px', position: 'relative', zIndex: 1 }}
          >
            <line x1="60" y1="38" x2="26" y2="8" stroke="#ffc928" strokeWidth="4" strokeLinecap="round" />
            <line x1="60" y1="38" x2="94" y2="8" stroke="#ffc928" strokeWidth="4" strokeLinecap="round" />
            <circle cx="24" cy="7" r="6" fill="#ff6b57" stroke="#fff" strokeWidth="2" />
            <circle cx="96" cy="7" r="6" fill="#34d97c" stroke="#fff" strokeWidth="2" />
            <path d="M44 40 C44 30, 76 30, 76 40 Z" fill="#c98424" />
          </svg>

          {/* Outer TV Cabinet (Warm Explorer Gold/Parchment Trim) */}
          <div
            style={{
              background: 'linear-gradient(165deg, #ffe299 0%, #f0b45a 100%)',
              border: '3px solid #fffdf8',
              borderRadius: '30px',
              padding: '14px 14px 16px',
              boxShadow: '0 8px 0 #b8741b, 0 26px 54px rgba(4, 24, 52, 0.5)',
              position: 'relative',
              zIndex: 2,
            }}
          >
            {/* Inner Dark Bezel */}
            <div
              style={{
                background: 'linear-gradient(180deg, #0b335c 0%, #07203c 100%)',
                borderRadius: '22px',
                padding: '12px 12px 14px',
                border: '2px solid rgba(255,255,255,0.18)',
              }}
            >
              {/* TV Top Status Bar */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '10px',
                  padding: '0 4px',
                }}
              >
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    background: 'rgba(255,201,40,0.18)',
                    border: '1px solid rgba(255,201,40,0.5)',
                    color: '#ffc928',
                    padding: '3px 10px',
                    borderRadius: '999px',
                    fontWeight: 900,
                    fontSize: '0.75rem',
                    letterSpacing: '0.08em',
                  }}
                >
                  CH {String(idx + 1).padStart(2, '0')} / {String(snaps.length).padStart(2, '0')}
                </span>
                <span style={{ fontSize: '0.74rem', fontWeight: 700, color: '#cfe6ff' }}>
                  Tap screen to guess
                </span>
              </div>

              {/* TV Glass Screen */}
              <Link
                href={`/street-snap?snap=${encodeURIComponent(current.id)}`}
                aria-label={`Open StreetSnap challenge: ${current.caption}`}
                style={{
                  display: 'block',
                  textDecoration: 'none',
                  background: 'radial-gradient(circle at 50% 35%, #5bc2ff 0%, #1c7ed6 60%, #0e4a8c 100%)',
                  borderRadius: '18px',
                  padding: '24px 14px 20px',
                  position: 'relative',
                  overflow: 'hidden',
                  border: '2.5px solid rgba(255,255,255,0.32)',
                  boxShadow: 'inset 0 6px 20px rgba(6, 30, 62, 0.38)',
                }}
              >
                {/* Faint grid inside TV screen */}
                <div
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    inset: 0,
                    backgroundImage:
                      'linear-gradient(rgba(255,255,255,0.14) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.14) 1px, transparent 1px)',
                    backgroundSize: '26px 26px',
                    pointerEvents: 'none',
                  }}
                />
                <div style={{ position: 'relative', zIndex: 2 }}>
                  <PolaroidCard snap={current} tilt={idx % 2 === 0 ? -1.8 : 1.8} compact />
                </div>
              </Link>

              {/* TV Control Deck */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginTop: '12px',
                  padding: '0 4px',
                  gap: '10px',
                }}
              >
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    type="button"
                    onClick={prev}
                    aria-label="Previous channel"
                    style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '12px',
                      border: '1.5px solid rgba(255,255,255,0.28)',
                      background: 'rgba(255,255,255,0.12)',
                      color: '#fff',
                      fontWeight: 900,
                      fontSize: '1rem',
                      cursor: 'pointer',
                    }}
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    onClick={next}
                    aria-label="Next channel"
                    style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '12px',
                      border: '1.5px solid rgba(255,255,255,0.28)',
                      background: 'rgba(255,255,255,0.12)',
                      color: '#fff',
                      fontWeight: 900,
                      fontSize: '1rem',
                      cursor: 'pointer',
                    }}
                  >
                    ›
                  </button>
                </div>

                {/* Channel Indicator Dots */}
                <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                  {snaps.slice(0, 7).map((s, i) => (
                    <button
                      key={s.id}
                      type="button"
                      aria-label={`Tune to channel ${i + 1}`}
                      onClick={() => setIdx(i)}
                      style={{
                        width: i === idx ? '22px' : '9px',
                        height: '9px',
                        borderRadius: '99px',
                        border: 0,
                        background: i === idx ? '#ffc928' : 'rgba(255,255,255,0.34)',
                        cursor: 'pointer',
                        transition: 'width 0.2s ease',
                      }}
                    />
                  ))}
                </div>

                {/* Little speaker grille accent */}
                <div aria-hidden="true" style={{ display: 'flex', gap: '4px' }}>
                  <span style={{ width: '4px', height: '16px', borderRadius: '4px', background: 'rgba(255,255,255,0.22)' }} />
                  <span style={{ width: '4px', height: '16px', borderRadius: '4px', background: 'rgba(255,255,255,0.22)' }} />
                  <span style={{ width: '4px', height: '16px', borderRadius: '4px', background: 'rgba(255,255,255,0.22)' }} />
                </div>
              </div>
            </div>
          </div>

          {/* TV Feet */}
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0 44px', marginTop: '4px' }} aria-hidden="true">
            <span style={{ width: '28px', height: '10px', borderRadius: '0 0 8px 8px', background: '#9c5e0f' }} />
            <span style={{ width: '28px', height: '10px', borderRadius: '0 0 8px 8px', background: '#9c5e0f' }} />
          </div>
        </div>
      </div>
    </section>
  );
}
