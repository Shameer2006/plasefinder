import Link from 'next/link';
import { H2 as XH2, H3 as XH3, P as XP, UL as XUL, DataTable as XTable, Callout as XCallout } from '@/app/components/BlogArticle';

export const metadata = {
  title: 'World Flag Guide — Identify Any Country Flag | LostStreet',
  description: 'Learn to identify every country flag by color, pattern & region: tricolours, crescents, crosses, stars, and commonly confused flag pairs.',
  alternates: { canonical: 'https://www.loststreet.online/guides/flag-identification-guide' },
  keywords: ['identify flag', 'country flag identifier', 'flag identification', 'world flags quiz', 'flag guesser', 'country flag quiz', 'flags of the world identifier'],
  openGraph: {
    title: 'World Flag Guide — Identify Any Country Flag (2026)',
    description: 'World flags grouped by visual pattern. Tricolours, crescents, crosses, stars & confused flag pairs.',
    url: 'https://www.loststreet.online/guides/flag-identification-guide',
    type: 'article',
    images: [{ url: '/og-image.png', width: 1200, height: 630 }],
  },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline: 'World Flag Identification Guide (2026)',
  description: 'A complete guide to world flags grouped by region and visual pattern for geography games.',
  author: { '@type': 'Organization', name: 'LostStreet', url: 'https://www.loststreet.online/about' },
  publisher: { '@type': 'Organization', name: 'LostStreet', url: 'https://www.loststreet.online', logo: { '@type': 'ImageObject', url: 'https://www.loststreet.online/icon.png' } },
  datePublished: '2026-07-22T00:00:00.000Z',
  dateModified: '2026-08-06T00:00:00.000Z',
  image: 'https://www.loststreet.online/og-image.png',
};

const flagGroups = [
  {
    title: 'Tricolour Flags (Three Horizontal Stripes)',
    desc: 'Many countries use three horizontal stripes. The colours are the key differentiator.',
    flags: [
      { country: 'Germany', desc: 'Black, red, gold (top to bottom).' },
      { country: 'Russia', desc: 'White, blue, red.' },
      { country: 'France', desc: 'Blue, white, red (vertical stripes, not horizontal).' },
      { country: 'India', desc: 'Saffron, white, green with blue Ashoka Chakra in the centre.' },
      { country: 'Italy', desc: 'Green, white, red (vertical stripes).' },
      { country: 'Hungary', desc: 'Red, white, green (horizontal).' },
      { country: 'Netherlands', desc: 'Red, white, blue (horizontal).' },
    ],
  },
  {
    title: 'Flags with Crosses',
    desc: 'Nordic countries and several others use cross designs.',
    flags: [
      { country: 'Denmark', desc: 'Red with a white Nordic cross — the oldest national flag still in use.' },
      { country: 'Sweden', desc: 'Blue with a yellow Nordic cross.' },
      { country: 'Norway', desc: 'Red with a blue and white Nordic cross.' },
      { country: 'Finland', desc: 'White with a blue Nordic cross.' },
      { country: 'Iceland', desc: 'Blue with a red and white Nordic cross.' },
      { country: 'Switzerland', desc: 'Red with a white plus sign (square flag).' },
      { country: 'United Kingdom', desc: 'Union Jack — combination of English, Scottish, and Irish crosses.' },
    ],
  },
  {
    title: 'Flags with Stars',
    desc: 'Stars are one of the most common flag symbols.',
    flags: [
      { country: 'USA', desc: '50 white stars on a blue canton, 13 red and white stripes.' },
      { country: 'China', desc: 'Red with one large yellow star and four smaller yellow stars.' },
      { country: 'Vietnam', desc: 'Red with a single yellow star in the centre.' },
      { country: 'Ghana', desc: 'Red, gold, green with a black star in the centre.' },
      { country: 'Australia', desc: 'Blue with the Union Jack, a large seven-pointed star, and the Southern Cross.' },
      { country: 'New Zealand', desc: 'Blue with the Union Jack and four red stars of the Southern Cross.' },
      { country: 'Brazil', desc: 'Green with a yellow diamond, blue circle, and 27 white stars.' },
    ],
  },
  {
    title: 'Flags with Crescents',
    desc: 'The crescent moon is associated with Islamic countries.',
    flags: [
      { country: 'Turkey', desc: 'Red with a white crescent and star.' },
      { country: 'Pakistan', desc: 'Green with a white crescent and star, white stripe on the left.' },
      { country: 'Malaysia', desc: 'Red and white stripes with a blue canton containing a yellow crescent and star.' },
      { country: 'Tunisia', desc: 'Red with a white circle containing a red crescent and star.' },
      { country: 'Algeria', desc: 'Green and white with a red crescent and star.' },
    ],
  },
  {
    title: 'Easily Confused Flag Pairs',
    desc: 'These flags are frequently mixed up — learn the differences.',
    flags: [
      { country: 'Chad vs Romania', desc: 'Nearly identical blue, yellow, red vertical tricolours. Chad\'s blue is slightly darker.' },
      { country: 'Indonesia vs Monaco', desc: 'Both are red over white horizontal bicolours. Monaco\'s proportions are different.' },
      { country: 'Ireland vs Ivory Coast', desc: 'Both are green, white, orange vertical tricolours — but mirrored. Ireland has green on the left.' },
      { country: 'New Zealand vs Australia', desc: 'Both have the Union Jack and Southern Cross. New Zealand\'s stars are red with white borders; Australia\'s are white.' },
      { country: 'Colombia vs Ecuador vs Venezuela', desc: 'All three have yellow, blue, red horizontal stripes. Ecuador has a coat of arms in the centre.' },
    ],
  },
];

const headingStyle = {
  fontSize: 'clamp(1.35rem, 3.5vw, 1.85rem)',
  fontWeight: 800,
  color: '#111827',
  marginTop: 'clamp(2.2rem, 4.5vw, 3.5rem)',
  marginBottom: 'clamp(0.75rem, 2vw, 1.2rem)',
  fontFamily: '"Merriweather", "Georgia", serif',
  lineHeight: 1.35,
  wordBreak: 'break-word',
};

const listStyle = {
  listStyleType: 'disc',
  paddingLeft: 'clamp(1.2rem, 3vw, 1.8rem)',
  display: 'flex',
  flexDirection: 'column',
  gap: '0.65rem',
  marginBottom: '1.8rem',
  color: '#374151',
  lineHeight: 1.75,
};

export default function ArticlePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div style={{
        minHeight: '100vh',
        background: '#fafafa',
        color: '#111827',
        fontFamily: '"Merriweather", "Georgia", serif',
        lineHeight: 1.8
      }}>
        {/* ── BREADCRUMB SUB-NAV BAR ─────────────────────────────────────── */}
        <div style={{
          background: '#ffffff',
          borderBottom: '1px solid #e5e7eb',
          padding: '0.75rem clamp(1rem, 3vw, 2.5rem)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.75rem',
          fontFamily: '"Inter", system-ui, -apple-system, sans-serif'
        }}>
          <Link href="/guides" style={{
            color: '#4b5563',
            textDecoration: 'none',
            fontWeight: '600',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '0.88rem',
            padding: '4px 8px',
            borderRadius: '6px',
            transition: 'color 0.2s',
          }}>
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
            <span>Back to Guides</span>
          </Link>

          <div style={{ color: '#111827', fontSize: '1rem', fontWeight: 800, letterSpacing: '-0.02em' }}>
            LostStreet <span style={{ color: '#10b981' }}>Academy</span>
          </div>
        </div>

        {/* ── ARTICLE CONTAINER ────────────────────────────────────────── */}
        <main style={{ padding: 'clamp(1.5rem, 4vw, 3.5rem) clamp(1rem, 3vw, 1.5rem)', maxWidth: '760px', margin: '0 auto', width: '100%', boxSizing: 'border-box' }}>

          <header className="article-header" style={{ marginBottom: 'clamp(1.5rem, 4vw, 2.75rem)', textAlign: 'center', fontFamily: '"Inter", system-ui, -apple-system, sans-serif' }}>
            <span style={{ color: '#10b981', fontWeight: 800, fontSize: '0.85rem', letterSpacing: '0.06em', textTransform: 'uppercase', display: 'inline-block' }}>
              Flag &amp; Strategy
            </span>
            <h1 style={{
              fontSize: 'clamp(1.65rem, 4.5vw, 2.75rem)',
              fontWeight: 900,
              lineHeight: 1.22,
              margin: '0.85rem 0',
              color: '#111827',
              fontFamily: '"Merriweather", "Georgia", serif',
              wordBreak: 'break-word',
            }}>
              How to Identify Every Country by Its Flag
            </h1>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', color: '#6b7280', fontSize: '0.88rem', marginTop: '1rem', flexWrap: 'wrap' }}>
              <span>Published: September 12, 2026</span>
              <span>•</span>
              <span>9 min read</span>
            </div>
          </header>

          <article style={{ fontSize: 'clamp(1rem, 1.8vw, 1.125rem)', color: '#374151', wordBreak: 'break-word', lineHeight: 1.8 }}>

            <p style={{ fontSize: 'clamp(1.05rem, 2vw, 1.22rem)', color: '#4b5563', lineHeight: 1.75, marginBottom: '2rem' }}>
              Flags appear everywhere in street view games — on government buildings, vehicles, storefronts, and public spaces. Being able to instantly recognise a flag eliminates all ambiguity about which country you are in. This guide groups world flags by visual pattern to make them easier to learn and remember.
            </p>
            <p>
              You can also practice flag identification directly in <strong>LostStreet's Flag Guesser mode</strong>, which tests you on all 196 sovereign flags.
            </p>

            <hr style={{ border: 'none', borderTop: '1px solid #e5e7eb', margin: '2.5rem 0' }} />

            {flagGroups.map((group) => (
              <div key={group.title}>
                <h2 style={headingStyle}>{group.title}</h2>
                <p style={{ marginBottom: '1rem' }}>{group.desc}</p>
                <ul style={listStyle}>
                  {group.flags.map((f) => (
                    <li key={f.country}><strong>{f.country}:</strong> {f.desc}</li>
                  ))}
                </ul>
              </div>
            ))}

            <h2 style={headingStyle}>Tips for Memorising Flags</h2>
            <ul style={listStyle}>
              <li>Group flags by region — neighbouring countries often share colour schemes.</li>
              <li>Learn the unique flags first (Nepal&apos;s double pennant, Switzerland&apos;s square, Vatican&apos;s vertical bicolour).</li>
              <li>Focus on the easily confused pairs — these are the ones that cost points in games.</li>
              <li>Use LostStreet&apos;s Flag Guesser mode for daily practice — 5 minutes a day builds recognition quickly.</li>
              <li>Associate flags with their country&apos;s history — the story behind a flag makes it memorable.</li>
            </ul>

            <h2 style={headingStyle}>How Flag Colors &amp; Symbols Reveal Geography</h2>
            <p>
              When you spot a flag on a storefront or municipal pole during a Street View round, even partial visibility is often enough to narrow the continent:
            </p>
            <ul style={listStyle}>
              <li><strong>Nordic Crosses (Scandinavia):</strong> Off-center crosses point immediately to Denmark, Norway, Sweden, Finland, or Iceland. Look at the background color: blue for Sweden, white for Finland, red for Denmark and Norway.</li>
              <li><strong>Pan-African Colors (Red, Yellow, Green, Black):</strong> Widely used across Sub-Saharan Africa — including Ghana, Senegal, Kenya, Cameroon, and Ethiopia. Check star placement and stripe orientation to separate them quickly.</li>
              <li><strong>Pan-Slavic Tricolors (White, Blue, Red):</strong> Common across Eastern Europe and the Balkans (Russia, Serbia, Slovakia, Slovenia, Croatia). Small coats of arms or shields are the fastest tiebreakers.</li>
              <li><strong>Central American Blue-White-Blue Stripes:</strong> Honduras, El Salvador, Nicaragua, and Guatemala all descend from the Federal Republic of Central America flag, differing mainly by their central emblem or stripe angle.</li>
              <li><strong>Union Jack Cantons (Oceania &amp; Commonwealth):</strong> Australia, New Zealand, Fiji, and Tuvalu place the Union Jack in the upper-left corner paired with Southern Cross stars or national crests.</li>
            </ul>

            <h2 style={headingStyle}>Practicing Flag Recognition on LostStreet</h2>
            <p>
              Memorizing flashcards is slow compared to active recall. Inside <Link href="/flag-guesser" style={{ color: '#059669', fontWeight: 700 }}>LostStreet Flag Guesser</Link>, you can train across three progressive tiers: <strong>Easy Mode</strong> (4-option multiple choice), <strong>Medium Mode</strong> (alternating choices and world map pin drops), and <strong>Hard Mode</strong> (pure world map pinning with zero hints). Mastering flag-to-country mapping directly boosts your speed in 1v1 Street View duels whenever a national flag appears on a passing truck, embassy, or gas station.
            </p>

            
            
            <hr style={{ border: 'none', borderTop: '1px solid #e5e7eb', margin: '2.5rem 0' }} />

            <XH2>Flag families: patterns that repeat</XH2>
            <XP>
              Flags are easier to learn once you notice that countries borrow designs from each other. Group them by family and you only have to learn the differences.
            </XP>
            <XUL>
              <li><strong>Nordic cross:</strong> Denmark (white cross on red), Sweden (yellow cross on blue), Norway (blue cross with white edge on red), Finland (blue cross on white) and Iceland (red cross with white edge on blue).</li>
              <li><strong>Pan-African colours:</strong> green, yellow and red appear in Senegal, Mali, Guinea, Ghana, Cameroon and others.</li>
              <li><strong>Pan-Arab colours:</strong> red, white, black and green appear in Egypt, Iraq, Syria, Jordan, Sudan, Yemen and others.</li>
              <li><strong>Pan-Slavic colours:</strong> white, blue and red appear in Russia, Slovakia, Slovenia, Serbia and Croatia.</li>
              <li><strong>Gran Colombia:</strong> yellow, blue and red horizontal stripes in Colombia, Ecuador and Venezuela.</li>
            </XUL>

            <XH2>The look-alike pairs that trip everyone up</XH2>
            <XTable
              headers={['Pair', 'How to tell them apart']}
              rows={[
                ['Romania and Chad', 'Both are vertical blue, yellow and red. Chad\u2019s blue is slightly darker than Romania\u2019s.'],
                ['Ireland and Ivory Coast', 'Both are green, white and orange verticals, but in mirror order. Ireland has green at the hoist, Ivory Coast has orange.'],
                ['Indonesia and Monaco', 'Both are red over white. Indonesia\u2019s flag is longer (2:3); Monaco\u2019s is nearly square (4:5).'],
                ['Australia and New Zealand', 'New Zealand has four red stars with white borders; Australia has six white stars, including a large Commonwealth star.'],
                ['Colombia, Ecuador and Venezuela', 'Colombia has no emblem; Ecuador has a coat of arms in the centre; Venezuela has an arc of stars.'],
                ['Mali and Guinea', 'Both are green, yellow and red verticals, in opposite order. Mali is green at the hoist; Guinea is red.'],
                ['Senegal and Mali', 'Senegal adds a green star in the yellow band; Mali has no emblem.'],
                ['Netherlands and Luxembourg', 'Luxembourg\u2019s blue is lighter and its flag is longer.'],
                ['Chad, Romania and Andorra', 'Andorra adds a coat of arms in the centre of the yellow band.'],
              ]}
            />

            <XH2>Three tricks for remembering</XH2>
            <XH3>1. Learn in small regional groups</XH3>
            <XP>
              Study ten flags at a time from one region instead of all 196 together. Neighbouring countries share colour families, so contrast within a group is what you actually need.
            </XP>
            <XH3>2. Attach a hook to each flag</XH3>
            <XP>
              Give every flag one memorable detail: Nepal is the only non-rectangular national flag, Canada has a maple leaf, Mexico an eagle on a cactus, Cyprus a map of the island, and Brazil a blue globe with a motto. One hook is usually enough.
            </XP>
            <XH3>3. Use spaced repetition</XH3>
            <XP>
              Revisit flags you got wrong after a day, then three days, then a week. Short and frequent beats long and rare. A ten-minute Flag Guesser session each day does more than one long session a week.
            </XP>

            <XH2>Which Flag Guesser mode should you use?</XH2>
            <XTable
              headers={['Mode', 'Best for']}
              rows={[
                ['Easy (four choices)', 'Learning new flags and building a first mental catalogue'],
                ['Medium (choices, then map pin)', 'Linking each flag to a location in the world'],
                ['Hard (map pin only)', 'Checking that you can recall flag and place without any hints'],
              ]}
            />

            {/* ── RELATED GUIDES ─────────────────────────────────────────── */}
            <div style={{ marginTop: '3rem', borderTop: '1px solid #e5e7eb', paddingTop: '2rem', paddingBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#111827', marginBottom: '1.25rem' }}>Continue Learning</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
                <Link href="/guides/how-to-guess-locations-from-street-view" style={{ padding: '1rem', border: '1px solid #e5e7eb', borderRadius: '10px', textDecoration: 'none', color: '#111827', fontWeight: 700, transition: 'border-color 0.2s', display: 'block' }}>Guess Countries from Road Signs & Language Clues →</Link>
                <Link href="/guides/hardest-countries-to-guess" style={{ padding: '1rem', border: '1px solid #e5e7eb', borderRadius: '10px', textDecoration: 'none', color: '#111827', fontWeight: 700, transition: 'border-color 0.2s', display: 'block' }}>The 10 Hardest Countries to Guess in Street View →</Link>
                <Link href="/guides/25-pro-street-view-geoguessr-secrets" style={{ padding: '1rem', border: '1px solid #e5e7eb', borderRadius: '10px', textDecoration: 'none', color: '#111827', fontWeight: 700, transition: 'border-color 0.2s', display: 'block' }}>25 Pro Street View Secrets Most Players Miss →</Link>
              </div>
            </div>

            {/* ── CTA CALLOUT ────────────────────────────────────────────── */}
            <div style={{
              marginTop: 'clamp(2.5rem, 5vw, 4rem)',
              padding: 'clamp(1.5rem, 4vw, 3rem) clamp(1rem, 3vw, 2rem)',
              background: '#f9fafb',
              border: '1px solid #e5e7eb',
              borderRadius: '16px',
              textAlign: 'center',
              fontFamily: '"Inter", system-ui, sans-serif'
            }}>
              <h3 style={{ fontSize: 'clamp(1.25rem, 3vw, 1.6rem)', color: '#111827', margin: '0 0 12px 0', fontWeight: 800 }}>
                Practice with Flag Guesser
              </h3>
              <p style={{ color: '#4b5563', marginBottom: '1.75rem', fontSize: 'clamp(0.95rem, 2vw, 1.08rem)', lineHeight: 1.6 }}>
                Test your flag knowledge with LostStreet's built-in Flag Guesser mode — all 196 sovereign flags, completely free.
              </p>
              <Link href="/" style={{
                background: '#10b981',
                color: '#fff',
                padding: '13px 28px',
                borderRadius: '10px',
                textDecoration: 'none',
                fontWeight: 700,
                fontSize: '0.98rem',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                minHeight: '46px',
                transition: 'background 0.2s ease',
                touchAction: 'manipulation',
              }}>
                Play LostStreet Free
              </Link>
            </div>
          </article>
        </main>
      </div>
    </>
  );
}
