import { Suspense } from 'react';
import Link from 'next/link';
import StreetSnapClient from '@/app/components/streetsnap/StreetSnapClient';
import { SiteFooter } from '@/app/components/SiteShell';

export const metadata = {
  // Hidden from search until StreetSnap moderation has been running for a while
  robots: { index: false, follow: true },
  title: 'StreetSnap — Guess the Location from Real Polaroid Photos | LostStreet',
  description:
    'Explore real Polaroid snapshots on Street TV, guess the location by 4-choice quiz or map pin, and share your own street corner with friends — free and login-free on LostStreet.',
  alternates: { canonical: 'https://www.loststreet.online/street-snap' },
  keywords: [
    'guess the location from photo',
    'photo geography game',
    'street snap',
    'real world photo quiz',
    'custom location guessing game',
    'where is this photo taken game',
  ],
  openGraph: {
    title: 'StreetSnap & Street TV — Real Photo Geography Game | LostStreet',
    description:
      'Flip through Polaroid snaps on Street TV, guess the location, and post your own corner of the world with zero login required.',
    url: 'https://www.loststreet.online/street-snap',
  },
};

const FAQ_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'Do I need an account to play StreetSnap?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'No. Browsing Street TV, guessing Polaroid snaps, liking, and even posting new snaps work without creating an account. EXIF/GPS metadata is stripped automatically in your browser before upload.',
      },
    },
    {
      '@type': 'Question',
      name: 'How does guessing work on StreetSnap?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'The uploader chooses the challenge mode for each Polaroid: either a fast 4-Choice Quiz or a Map Pin drop scored using LostStreet’s distance formula.',
      },
    },
    {
      '@type': 'Question',
      name: 'How does LostStreet keep user-uploaded photos safe?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'All public submissions go through a review queue before appearing on Street TV, GPS metadata is stripped on upload, uploaders can set a privacy radius (250 m or 500 m), and every snap includes a Report button and self-delete option.',
      },
    },
  ],
};

export default function StreetSnapPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_SCHEMA) }}
      />
      <Suspense
        fallback={
          <div
            style={{
              minHeight: '100dvh',
              background: 'linear-gradient(180deg, #3ba8f2 0%, #0e4a8c 100%)',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: '"Outfit", system-ui, sans-serif',
              fontWeight: 800,
            }}
          >
            Tuning into LostStreet Snap TV...
          </div>
        }
      >
        <StreetSnapClient />
      </Suspense>

      {/* Warm Atlas-Parchment Guide Section Below the Fold */}
      <section
        style={{
          background: 'linear-gradient(180deg, #fffdf4 0%, #f9eed4 100%)',
          color: '#142642',
          padding: '3.2rem clamp(1rem, 3vw, 2rem)',
          fontFamily: '"Outfit", system-ui, sans-serif',
          borderTop: '4px solid #f0b45a',
        }}
      >
        <div style={{ maxWidth: '900px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div>
            <span
              style={{
                display: 'inline-block',
                background: '#e5f2fc',
                color: '#0c3e62',
                fontWeight: 800,
                fontSize: '0.76rem',
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                padding: '4px 12px',
                borderRadius: '999px',
                marginBottom: '8px',
              }}
            >
              LostStreet Field Guide
            </span>
            <h1 style={{ margin: 0, fontSize: 'clamp(1.75rem, 4vw, 2.35rem)', fontWeight: 900, color: '#0c3e62' }}>
              StreetSnap &amp; Street TV — Real Photo Geography Game
            </h1>
          </div>

          <p style={{ margin: 0, lineHeight: 1.7, color: '#334155', fontSize: '1rem' }}>
            Google Street View only shows where a camera car can drive. <strong>StreetSnap</strong> lets explorers click Polaroid snapshots of real street corners, tea stalls, campuses, viewpoints, and landmarks straight from their browser — with auto-generated explorer usernames, fuzzed locations, and quiz choices.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
            {[
              { title: '1. Tune into Street TV', body: 'Browse approved Polaroids cycling on the LostStreet homepage and tap any card to jump directly into its guessing challenge.', accent: '#1d7ed6' },
              { title: '2. Click & Auto-Generate', body: 'Open the live camera, click a photo, and pick 4-Choice Quiz or Map Pin — we handle the username, fuzzed location, and choices automatically.', accent: '#15983a' },
              { title: '3. Play Login-Free & Safe', body: 'No account needed. EXIF/GPS metadata is stripped before upload, public snaps enter moderation review, and every post has Report and Delete controls.', accent: '#e03e2d' },
            ].map((item) => (
              <div
                key={item.title}
                style={{
                  background: '#fffdf8',
                  border: '2px solid #ecd6a8',
                  borderTop: `5px solid ${item.accent}`,
                  borderRadius: '18px',
                  padding: '18px',
                  boxShadow: '0 4px 14px rgba(12, 62, 98, 0.06)',
                }}
              >
                <h2 style={{ margin: '0 0 6px', fontSize: '1.05rem', fontWeight: 800, color: '#0c3e62' }}>
                  {item.title}
                </h2>
                <p style={{ margin: 0, fontSize: '0.9rem', lineHeight: 1.55, color: '#475569' }}>
                  {item.body}
                </p>
              </div>
            ))}
          </div>

          <p style={{ margin: 0, fontSize: '0.88rem', color: '#475569' }}>
            Read our{' '}
            <Link href="/privacy" style={{ color: '#1462e0', fontWeight: 700 }}>Privacy Policy</Link>
            {' '}and{' '}
            <Link href="/terms" style={{ color: '#1462e0', fontWeight: 700 }}>Terms of Service</Link>
            {' '}for StreetSnap upload rules, copyright/DMCA takedown instructions, and self-service deletion details.
          </p>
        </div>
      </section>

      <SiteFooter />
    </>
  );
}
