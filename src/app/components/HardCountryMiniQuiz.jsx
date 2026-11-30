'use client';

import { useState } from 'react';
import Link from 'next/link';

const CHALLENGES = [
  {
    clue: 'Endless white birch and pine forest on a flat road — no readable signs yet, but you spot a Cyrillic shop banner in the distance.',
    options: ['Canada', 'Russia', 'Finland', 'Estonia'],
    answer: 'Russia',
    explain: 'Birch forests look identical to Canada and Scandinavia, so Cyrillic lettering is the fastest tiebreaker for Russia.',
  },
  {
    clue: 'Flat, golden-grass savanna on a two-lane paved road with left-hand driving and yellow outer road lines.',
    options: ['Australia', 'Botswana', 'Brazil', 'Kazakhstan'],
    answer: 'Botswana',
    explain: 'Botswana drives on the left with yellow outer lines across flat southern African savanna — easy to confuse with Namibia or Australia.',
  },
  {
    clue: 'Treeless dirt track across rolling green steppe. Looking down, you see roof-rack straps and a spare tire on the Street View vehicle.',
    options: ['Mongolia', 'Argentina', 'Ukraine', 'New Zealand'],
    answer: 'Mongolia',
    explain: 'Mongolia’s steppe has almost zero road signs, so the roof-rack gear on the Google car is the #1 instant tell.',
  },
  {
    clue: 'Dense tropical palm trees, humid asphalt road, and a billboard featuring the suffix "-ção" and black-backed road signs.',
    options: ['Indonesia', 'Malaysia', 'Brazil', 'Philippines'],
    answer: 'Brazil',
    explain: 'Portuguese "-ção" endings and black-painted sign backs immediately separate Brazil from Southeast Asian lookalikes.',
  },
  {
    clue: 'Flat, fenced grassland stretching to the horizon with wooden fence posts and white/black kilometer markers.',
    options: ['Argentina', 'Mongolia', 'Kazakhstan', 'Canada'],
    answer: 'Argentina',
    explain: 'The Argentine Pampas looks just like Uruguay or rural Australia — license plate color and fence style break the tie.',
  },
];

export default function HardCountryMiniQuiz() {
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const current = CHALLENGES[idx];

  const handlePick = (opt) => {
    if (picked !== null) return;
    setPicked(opt);
    if (opt === current.answer) setScore((s) => s + 1);
  };

  const handleNext = () => {
    if (idx + 1 >= CHALLENGES.length) {
      setFinished(true);
    } else {
      setIdx((i) => i + 1);
      setPicked(null);
    }
  };

  const handleReset = () => {
    setIdx(0);
    setPicked(null);
    setScore(0);
    setFinished(false);
  };

  return (
    <section
      aria-label="Interactive Hard Country Clue Challenge"
      style={{
        margin: '1.75rem 0 2.25rem',
        padding: 'clamp(1rem, 3vw, 1.5rem)',
        background: '#ffffff',
        border: '2px solid #10b981',
        borderRadius: '16px',
        boxShadow: '0 8px 24px rgba(16, 185, 129, 0.08)',
        fontFamily: '"Inter", system-ui, -apple-system, sans-serif',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '0.75rem' }}>
        <span style={{ fontSize: '0.75rem', fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#059669', background: '#ecfdf5', padding: '4px 10px', borderRadius: '9999px' }}>
          Interactive Challenge · {finished ? 'Complete' : `Round ${idx + 1} / ${CHALLENGES.length}`}
        </span>
        <span style={{ fontSize: '0.85rem', fontWeight: 800, color: '#111827' }}>
          Score: {score} / {CHALLENGES.length}
        </span>
      </div>

      {!finished ? (
        <>
          <h3 style={{ fontSize: 'clamp(1.02rem, 2.5vw, 1.18rem)', fontWeight: 800, color: '#111827', margin: '0 0 0.65rem', lineHeight: 1.4 }}>
            Can You Spot This Hard Country From One Clue?
          </h3>
          <p style={{ margin: '0 0 1rem', padding: '0.85rem 1rem', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', color: '#334155', fontSize: '0.94rem', lineHeight: 1.55 }}>
            {current.clue}
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(140px, 100%), 1fr))', gap: '8px', marginBottom: '0.85rem' }}>
            {current.options.map((opt) => {
              const isCorrect = opt === current.answer;
              const isSelected = picked === opt;
              let bg = '#ffffff';
              let border = '#cbd5e1';
              let color = '#1e293b';
              if (picked !== null) {
                if (isCorrect) {
                  bg = '#ecfdf5';
                  border = '#059669';
                  color = '#065f46';
                } else if (isSelected) {
                  bg = '#fef2f2';
                  border = '#dc2626';
                  color = '#991b1b';
                }
              }
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handlePick(opt)}
                  disabled={picked !== null}
                  style={{
                    minHeight: '44px',
                    padding: '8px 12px',
                    borderRadius: '10px',
                    border: `1.5px solid ${border}`,
                    background: bg,
                    color,
                    fontWeight: 700,
                    fontSize: '0.9rem',
                    cursor: picked === null ? 'pointer' : 'default',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {picked !== null && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '0.85rem 1rem' }}>
              <div style={{ fontSize: '0.9rem', color: '#1e293b', lineHeight: 1.5 }}>
                <strong>{picked === current.answer ? 'Correct!' : `Answer: ${current.answer}.`}</strong> {current.explain}
              </div>
              <button
                type="button"
                onClick={handleNext}
                style={{
                  alignSelf: 'flex-start',
                  minHeight: '42px',
                  padding: '8px 18px',
                  borderRadius: '8px',
                  border: 'none',
                  background: '#059669',
                  color: '#ffffff',
                  fontWeight: 700,
                  fontSize: '0.88rem',
                  cursor: 'pointer',
                }}
              >
                {idx + 1 >= CHALLENGES.length ? 'See Final Score' : 'Next Clue →'}
              </button>
            </div>
          )}
        </>
      ) : (
        <div style={{ textAlign: 'center', padding: '0.5rem 0' }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#111827', margin: '0 0 6px' }}>
            You Scored {score} / {CHALLENGES.length}!
          </h3>
          <p style={{ fontSize: '0.92rem', color: '#4b5563', margin: '0 0 1rem' }}>
            Ready for real 360° Street View roads or border silhouettes? Play free with zero sign-up.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'center' }}>
            <Link href="/" style={{ minHeight: '44px', padding: '10px 18px', borderRadius: '10px', background: '#059669', color: '#fff', fontWeight: 700, fontSize: '0.88rem', textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }}>
              Play Street View Free
            </Link>
            <Link href="/outline-guesser" style={{ minHeight: '44px', padding: '10px 18px', borderRadius: '10px', background: '#1e293b', color: '#fff', fontWeight: 700, fontSize: '0.88rem', textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }}>
              Try Outline Guesser
            </Link>
            <button type="button" onClick={handleReset} style={{ minHeight: '44px', padding: '10px 16px', borderRadius: '10px', background: '#f1f5f9', color: '#334155', border: '1px solid #cbd5e1', fontWeight: 700, fontSize: '0.88rem', cursor: 'pointer' }}>
              Retry Challenge
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
