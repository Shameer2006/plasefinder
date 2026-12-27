import Link from 'next/link';
import { H2 as XH2, H3 as XH3, P as XP, UL as XUL, DataTable as XTable, Callout as XCallout } from '@/app/components/BlogArticle';

export const metadata = {
  title: 'Identify Asian Countries in Street View (2026) | LostStreet',
  description: 'Master Asian countries in Street View games across East, SE, South & Central Asia with scripts, utility poles, architecture & driving side tips.',
  alternates: { canonical: 'https://www.loststreet.online/guides/asia-street-view-guide' },
  keywords: ['asia street view', 'hardest country to guess in asia', 'asian countries geography game', 'southeast asia street view clues', 'mongolia street view meta', 'indonesia street view meta', 'identify asian countries', 'loststreet asia guide'],
  openGraph: {
    title: 'How to Identify Asian Countries in Street View (2026)',
    description: 'Visual clues for identifying Asian countries in geography guessing games.',
    url: 'https://www.loststreet.online/guides/asia-street-view-guide',
    type: 'article',
    images: [{ url: '/og-image.png', width: 1200, height: 630 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'How to Identify Asian Countries in Street View (2026)',
    description: 'Master Asian countries in Street View games. Scripts, utility poles, architecture & driving side tips for East, SE, South & Central Asia.',
    images: ['/og-image.png'],
  },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline: 'How to Identify Asian Countries in Street View (2026)',
  description: 'A complete visual clue guide to identifying Asian countries in geography guessing games.',
  author: { '@type': 'Organization', name: 'LostStreet', url: 'https://www.loststreet.online/about' },
  publisher: { '@type': 'Organization', name: 'LostStreet', url: 'https://www.loststreet.online', logo: { '@type': 'ImageObject', url: 'https://www.loststreet.online/icon.png' } },
  datePublished: '2026-07-18T00:00:00.000Z',
  dateModified: '2026-11-04T00:00:00.000Z',
  image: 'https://www.loststreet.online/og-image.png',
};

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

const subHeadingStyle = {
  fontSize: 'clamp(1.1rem, 2.5vw, 1.35rem)',
  fontWeight: 700,
  color: '#1f2937',
  marginTop: 'clamp(1.5rem, 3vw, 2.2rem)',
  marginBottom: '0.65rem',
  fontFamily: '"Inter", system-ui, sans-serif',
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
              Continent Guides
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
              How to Identify Asian Countries in Street View
            </h1>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', color: '#6b7280', fontSize: '0.88rem', marginTop: '1rem', flexWrap: 'wrap' }}>
              <span>Published: September 8, 2026</span>
              <span>•</span>
              <span>11 min read</span>
            </div>
          </header>

          <article style={{ fontSize: 'clamp(1rem, 1.8vw, 1.125rem)', color: '#374151', wordBreak: 'break-word', lineHeight: 1.8 }}>

            <p style={{ fontSize: 'clamp(1.05rem, 2vw, 1.22rem)', color: '#4b5563', lineHeight: 1.75, marginBottom: '2rem' }}>
              Asia is the largest and most populous continent, covering an enormous range of climates, cultures, and landscapes. From the frozen tundra of Siberia to the tropical beaches of Thailand, identifying Asian countries in <strong>LostStreet</strong> requires a solid understanding of each sub-region's unique visual signatures.
            </p>

            <hr style={{ border: 'none', borderTop: '1px solid #e5e7eb', margin: '2.5rem 0' }} />

            <h2 style={headingStyle}>East Asia</h2>
            <h3 style={subHeadingStyle}>Japan</h3>
            <p>Japan is one of the most recognisable countries in street view games. Key clues:</p>
            <ul style={listStyle}>
              <li>Left-hand traffic.</li>
              <li>Extremely dense clusters of power lines and cables on wooden poles — unlike anywhere else in the world.</li>
              <li>Japanese script (Hiragana, Katakana, Kanji) on signs.</li>
              <li>Vending machines on almost every street corner.</li>
              <li>Distinctive red torii gates near Shinto shrines.</li>
              <li>Very clean, well-maintained roads and infrastructure.</li>
            </ul>

            <h3 style={subHeadingStyle}>South Korea</h3>
            <ul style={listStyle}>
              <li>Right-hand traffic.</li>
              <li>Hangul script — blocky characters with circles and lines, unique to Korea.</li>
              <li>Korean flag (Taegukgi) — white with a red and blue yin-yang symbol and black trigrams.</li>
              <li>Modern, dense urban areas with distinctive apartment block clusters.</li>
              <li>Mountains visible in the background in most locations.</li>
            </ul>

            <h3 style={subHeadingStyle}>China</h3>
            <ul style={listStyle}>
              <li>Right-hand traffic.</li>
              <li>Simplified Chinese characters on all signs.</li>
              <li>Red flags with yellow stars (Chinese national flag) on government buildings.</li>
              <li>Very wide roads in urban areas.</li>
              <li>Green electric vehicle license plates are increasingly common.</li>
            </ul>

            <h2 style={headingStyle}>Southeast Asia</h2>
            <h3 style={subHeadingStyle}>Thailand</h3>
            <ul style={listStyle}>
              <li>Left-hand traffic.</li>
              <li>Thai script — very distinctive circular, flowing letters unlike any other script.</li>
              <li>Buddhist temples (wats) with golden spires.</li>
              <li>Red, white, and blue striped flag.</li>
              <li>Motorbikes and tuk-tuks everywhere.</li>
            </ul>

            <h3 style={subHeadingStyle}>Vietnam</h3>
            <ul style={listStyle}>
              <li>Right-hand traffic.</li>
              <li>Latin script with extensive diacritical marks (Vietnamese uses a modified Latin alphabet).</li>
              <li>Red flag with a yellow star.</li>
              <li>Extremely dense motorbike traffic in cities.</li>
              <li>Narrow shophouse buildings (tube houses) in urban areas.</li>
              <li>Terraced rice fields in northern mountainous regions.</li>
            </ul>

            <h3 style={subHeadingStyle}>Indonesia</h3>
            <ul style={listStyle}>
              <li>Left-hand traffic.</li>
              <li>Latin script (Indonesian uses standard Latin alphabet).</li>
              <li>Red and white flag (simple bicolour).</li>
              <li>Tropical vegetation — palm trees, dense jungle.</li>
              <li>The Google camera is sometimes mounted on a motorbike.</li>
              <li>Distinctive Indonesian mosque architecture (domed mosques with minarets).</li>
            </ul>

            <h2 style={headingStyle}>South Asia</h2>
            <h3 style={subHeadingStyle}>India</h3>
            <ul style={listStyle}>
              <li>Left-hand traffic.</li>
              <li>Multiple scripts visible — Devanagari (Hindi), Tamil, Telugu, Bengali depending on region.</li>
              <li>Saffron, white, and green tricolour flag with blue Ashoka Chakra.</li>
              <li>Auto-rickshaws (tuk-tuks) are ubiquitous.</li>
              <li>Colourful hand-painted signs and advertisements.</li>
              <li>Cows on the road in many areas.</li>
            </ul>

            <h2 style={headingStyle}>Central Asia</h2>
            <p>Kazakhstan, Kyrgyzstan and Tajikistan all use Cyrillic script and share Soviet-era infrastructure, while Uzbekistan now uses a mix of Latin and Cyrillic. Of the Central Asian countries, Kazakhstan (full coverage added in 2024) and Kyrgyzstan have official Street View. Key differentiators:</p>
            <ul style={listStyle}>
              <li><strong>Kazakhstan:</strong> Flatter terrain, more industrialised, better road quality due to oil wealth.</li>
              <li><strong>Kyrgyzstan:</strong> Very mountainous — dramatic peaks visible in the background.</li>
              <li><strong>Uzbekistan:</strong> More desert landscape, distinctive Islamic architecture (blue-tiled mosques and madrasas).</li>
            </ul>

            
            
            <hr style={{ border: 'none', borderTop: '1px solid #e5e7eb', margin: '2.5rem 0' }} />

            <XH2>Where Asia has official coverage</XH2>
            <XP>
              Asia is the least evenly covered continent in Street View. Some countries are mapped almost completely, some only in cities and tourist sites, and some not at all. Knowing which is which keeps you from placing pins where a game can never send you.
            </XP>
            <XTable
              headers={['Region', 'Main official coverage', 'Traffic']}
              rows={[
                ['East Asia', 'Japan, South Korea, Taiwan, Hong Kong, Macau', 'Japan, Hong Kong, Macau left; South Korea, Taiwan right'],
                ['Southeast Asia', 'Thailand, Malaysia, Singapore, Indonesia, Philippines, Cambodia, Laos', 'Thailand, Malaysia, Singapore, Indonesia left; Philippines, Cambodia, Laos right'],
                ['South Asia', 'India, Bangladesh, Sri Lanka, Bhutan', 'All left'],
                ['Central and North Asia', 'Mongolia, Kyrgyzstan, Kazakhstan, Russia', 'All right'],
                ['West Asia', 'Israel, Jordan, Lebanon, United Arab Emirates, Turkey', 'All right'],
              ]}
              caption="Mainland China has official imagery only at selected tourist sites, so it rarely appears in road-based games."
            />

            <XH2>Step 1: the script on the signs</XH2>
            <XP>
              Asia has more writing systems than any other continent, which makes script the fastest filter. Learn to recognise these at a glance.
            </XP>
            <XTable
              headers={['Script', 'Where you will see it', 'How to spot it']}
              rows={[
                ['Japanese (kanji and kana)', 'Japan', 'Chinese-style characters mixed with simple curved and angular syllable signs'],
                ['Hangul', 'South Korea', 'Neat circles, short lines and boxes stacked into square blocks'],
                ['Traditional Chinese', 'Taiwan, Hong Kong, Macau', 'Dense characters with no kana mixed in'],
                ['Thai', 'Thailand', 'Rounded letters with many loops and small heads'],
                ['Khmer', 'Cambodia', 'Ornate, with stacked and subscript forms'],
                ['Lao', 'Laos', 'Related to Thai but simpler and more rounded'],
                ['Devanagari', 'India (Hindi), Nepal', 'A continuous horizontal line along the top of the letters'],
                ['Bengali', 'Bangladesh, eastern India', 'Similar to Devanagari but with a curved top line and different shapes'],
                ['Sinhala and Tamil', 'Sri Lanka', 'Round Sinhala letters beside angular Tamil'],
                ['Cyrillic', 'Mongolia, Kyrgyzstan, Kazakhstan, Russia', 'Letters like И, Я, Ж and Ш'],
                ['Latin with local words', 'Indonesia, Malaysia, Philippines, Singapore', 'Ordinary letters; the language tells you the country'],
                ['Hebrew and Arabic', 'Israel, Jordan, Lebanon, UAE', 'Right-to-left lines; Hebrew has square letters, Arabic is joined and flowing'],
              ]}
            />

            <XH2>Step 2: the driving side</XH2>
            <XP>
              Within Southeast Asia in particular, traffic side separates countries that look alike. Thailand, Malaysia, Singapore and Indonesia drive on the left; Cambodia, Laos, the Philippines, Taiwan and South Korea drive on the right. Across South Asia every country in the table drives on the left, and across Central Asia and Russia they all drive on the right.
            </XP>

            <XH2>Look-alike groups and how to separate them</XH2>
            <XH3>Thailand, Cambodia and Laos</XH3>
            <XP>
              Check the script first, then the traffic side. Thailand drives on the left, while Cambodia and Laos drive on the right. Laos is the most rural and mountainous of the three, with quieter roads and less commercial signage.
            </XP>
            <XH3>Malaysia and Indonesia</XH3>
            <XP>
              The languages are close, and both drive on the left. Fuel brands help: Petronas is a Malaysian company, and Pertamina is Indonesian. Heavy motorbike traffic, narrow village roads and the sheer density of people point to Indonesia, while Malaysian highways and tolled expressways are generally more developed.
            </XP>
            <XH3>Japan and South Korea</XH3>
            <XP>
              Japan drives on the left and South Korea on the right. Korean blocks of Hangul look geometric and spaced out compared with the mixed look of Japanese text.
            </XP>
            <XH3>Mongolia, Kyrgyzstan and Kazakhstan</XH3>
            <XP>
              All three use Cyrillic and drive on the right, so terrain decides. Mongolia is open steppe with very few buildings, herds of animals and ger tents. Kyrgyzstan has steep mountains close to the road. Kazakhstan is the flattest and most spread out, with long straight highways and signs often in both Kazakh and Russian.
            </XP>
            <XH3>India, Bangladesh and Sri Lanka</XH3>
            <XP>
              All drive on the left. Devanagari and Tamil point towards India, Bengali towards Bangladesh (or eastern India), and the combination of Sinhala and Tamil is the signature of Sri Lanka. Lush green flat deltas and many rivers are typical of Bangladesh.
            </XP>

            <XCallout title="Hedging in Asia">
              Distances are large and countries are widely spread, so a wrong country can cost thousands of points. If you can only narrow a scene down to a region, such as the Indian subcontinent or mainland Southeast Asia, place your pin in the most densely covered part of that region rather than the geographic centre.
            </XCallout>

            <XH2>Practice routine</XH2>
            <XUL>
              <li>Spend one session on script recognition only: ignore everything else and name the script in each round.</li>
              <li>Add traffic side as a second filter in your next session.</li>
              <li>Finish with a Southeast Asia game and write down which pair you confused most often.</li>
            </XUL>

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
                Test Your Asia Knowledge!
              </h3>
              <p style={{ color: '#4b5563', marginBottom: '1.75rem', fontSize: 'clamp(0.95rem, 2vw, 1.08rem)', lineHeight: 1.6 }}>
                Play LostStreet and practice identifying Asian countries from street view clues.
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
