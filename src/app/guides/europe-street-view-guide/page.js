import Link from 'next/link';
import { H2 as XH2, H3 as XH3, P as XP, UL as XUL, DataTable as XTable, Callout as XCallout } from '@/app/components/BlogArticle';

export const metadata = {
  title: 'Identify European Countries in Street View | LostStreet',
  description: 'Tell European countries apart in geography games using road signs, bollards, license plates & architecture for Western, Eastern & Nordic Europe.',
  alternates: { canonical: 'https://www.loststreet.online/guides/europe-street-view-guide' },
  keywords: ['europe street view', 'hardest country to guess in europe', 'european countries geography game', 'identify european countries', 'europe bollards street view', 'loststreet europe guide'],
  openGraph: {
    title: 'How to Identify European Countries in Street View (2026)',
    description: 'Country-specific road signs, bollards, license plates & architecture for European geography games.',
    url: 'https://www.loststreet.online/guides/europe-street-view-guide',
    type: 'article',
    images: [{ url: '/og-image.png', width: 1200, height: 630 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'How to Identify European Countries in Street View (2026)',
    description: 'Tell European countries apart in geography games. Country-specific road signs, bollards, license plates & architecture.',
    images: ['/og-image.png'],
  },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline: 'How to Identify European Countries in Street View (2026)',
  description: 'A complete visual clue guide to identifying European countries in geography guessing games.',
  author: { '@type': 'Organization', name: 'LostStreet', url: 'https://www.loststreet.online/about' },
  publisher: { '@type': 'Organization', name: 'LostStreet', url: 'https://www.loststreet.online', logo: { '@type': 'ImageObject', url: 'https://www.loststreet.online/icon.png' } },
  datePublished: '2026-07-20T00:00:00.000Z',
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
              How to Identify European Countries in Street View
            </h1>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', color: '#6b7280', fontSize: '0.88rem', marginTop: '1rem', flexWrap: 'wrap' }}>
              <span>Published: September 10, 2026</span>
              <span>•</span>
              <span>10 min read</span>
            </div>
          </header>

          <article style={{ fontSize: 'clamp(1rem, 1.8vw, 1.125rem)', color: '#374151', wordBreak: 'break-word', lineHeight: 1.8 }}>

            <p style={{ fontSize: 'clamp(1.05rem, 2vw, 1.22rem)', color: '#4b5563', lineHeight: 1.75, marginBottom: '2rem' }}>
              Europe is one of the most challenging continents in geography guessing games because many countries share similar landscapes, architecture, and even languages. This guide breaks Europe into sub-regions and gives you the specific clues to distinguish between countries that look almost identical.
            </p>

            <hr style={{ border: 'none', borderTop: '1px solid #e5e7eb', margin: '2.5rem 0' }} />

            <h2 style={headingStyle}>General European Clues</h2>
            <ul style={listStyle}>
              <li>Most of Europe drives on the right, except the UK, Ireland, Malta, and Cyprus.</li>
              <li>EU member states have blue highway signs with white text.</li>
              <li>EU license plates have a blue strip on the left with the country code and EU stars.</li>
              <li>Speed limits are in km/h everywhere except the UK.</li>
              <li>Most Western European countries have underground power cables, so fewer visible poles.</li>
            </ul>

            <h2 style={headingStyle}>Western Europe</h2>
            <h3 style={subHeadingStyle}>France</h3>
            <ul style={listStyle}>
              <li>White bollards with a red top band and red reflector — one of the most reliable France clues.</li>
              <li>French language on signs (look for accents: é, è, ê, ç).</li>
              <li>Blue and white road signs with specific French formatting.</li>
              <li>Distinctive French architecture: shuttered windows, mansard roofs in cities.</li>
            </ul>

            <h3 style={subHeadingStyle}>Germany</h3>
            <ul style={listStyle}>
              <li>German language — look for compound words (very long words) and the letter ß (Eszett).</li>
              <li>Very well-maintained roads and infrastructure.</li>
              <li>Distinctive yellow post boxes (Deutsche Post).</li>
              <li>Autobahn signs are blue with white text.</li>
            </ul>

            <h3 style={subHeadingStyle}>United Kingdom</h3>
            <ul style={listStyle}>
              <li>Left-hand traffic — the most immediate clue.</li>
              <li>English language but with British spelling and terminology.</li>
              <li>Speed limits in mph (miles per hour).</li>
              <li>Red post boxes and red telephone boxes.</li>
              <li>Green highway signs (not blue like EU countries).</li>
              <li>Yellow rear license plates (front plates are white).</li>
            </ul>

            <h2 style={headingStyle}>Northern Europe (Scandinavia)</h2>
            <h3 style={subHeadingStyle}>Sweden vs Norway vs Finland</h3>
            <ul style={listStyle}>
              <li><strong>Sweden:</strong> Swedish language (uses å, ä, ö). Blue and yellow flag. Very flat in the south, forested in the north.</li>
              <li><strong>Norway:</strong> Norwegian language (similar to Swedish but uses æ, ø, å). Red, white, blue cross flag. Very mountainous with fjords.</li>
              <li><strong>Finland:</strong> Finnish language (uses double vowels: aa, ee, ii, oo, uu). Blue and white flag. Very flat, dense birch and pine forests, many lakes.</li>
              <li><strong>Denmark:</strong> Danish language. Red and white flag (Dannebrog). Very flat terrain — no mountains.</li>
            </ul>

            <h2 style={headingStyle}>Eastern Europe</h2>
            <p>Eastern Europe is defined by Soviet-era architecture and Cyrillic or Latin scripts with diacritical marks.</p>
            <ul style={listStyle}>
              <li><strong>Poland:</strong> Latin script with ą, ę, ó, ś, ź, ż, ć, ń. Red and white flag. Well-maintained roads. Distinctive yellow road signs.</li>
              <li><strong>Czech Republic:</strong> Latin script with ř (unique letter). White, red, blue flag. Medieval architecture in town centres.</li>
              <li><strong>Hungary:</strong> Latin script with ő and ű (double acute accent — unique to Hungarian). Red, white, green flag.</li>
              <li><strong>Romania:</strong> Latin script. Blue, yellow, red flag (similar to Chad — look for Romanian text to confirm). Carpathian mountains visible.</li>
              <li><strong>Bulgaria:</strong> Cyrillic script. White, green, red flag. More Mediterranean feel in the south.</li>
            </ul>

            <h2 style={headingStyle}>Southern Europe</h2>
            <ul style={listStyle}>
              <li><strong>Spain:</strong> Spanish language. Red and yellow flag. Dry, arid landscape in the interior. Olive trees and vineyards.</li>
              <li><strong>Portugal:</strong> Portuguese language (look for ã, õ, ç). Green and red flag with a coat of arms. Atlantic coastline. Azulejo (blue tile) architecture.</li>
              <li><strong>Italy:</strong> Italian language. Green, white, red flag. Roman ruins and Renaissance architecture. Cypress trees in Tuscany.</li>
              <li><strong>Greece:</strong> Greek script (unique alphabet). Blue and white flag. White-washed buildings with blue domes. Mediterranean vegetation.</li>
            </ul>

            
            
            <hr style={{ border: 'none', borderTop: '1px solid #e5e7eb', margin: '2.5rem 0' }} />

            <XH2>Step 1: driving side and alphabet</XH2>
            <XP>
              Almost all of Europe drives on the right. The exceptions are the United Kingdom, Ireland, Malta and Cyprus, which drive on the left. If you see left-hand traffic in a European scene, you have already cut the list to four countries.
            </XP>
            <XP>
              The alphabet is the next filter. Most of Europe uses Latin letters. Cyrillic appears in Russia, Ukraine, Belarus, Bulgaria, Serbia, North Macedonia, and in parts of Bosnia and Montenegro. Greek letters point to Greece and Cyprus.
            </XP>

            <XH2>Step 2: language families</XH2>
            <XUL>
              <li><strong>Romance</strong> (French, Italian, Spanish, Portuguese, Romanian): words ending in -o, -a and -ción or -zione.</li>
              <li><strong>Germanic</strong> (German, Dutch, Swedish, Danish, Norwegian): long compound words, and endings like -straße, -straat, -gatan, -vej.</li>
              <li><strong>Slavic</strong> (Polish, Czech, Slovak, Slovenian, Croatian, Serbian, Bulgarian, Russian): many consonant clusters, and the hooked letters č, š and ž.</li>
              <li><strong>Uralic</strong> (Finnish, Estonian, Hungarian): double vowels and consonants such as kk and aa, and no resemblance to neighbouring languages.</li>
              <li><strong>Baltic</strong> (Lithuanian, Latvian): endings in -s and -is, with accents such as ė, ų and ā.</li>
            </XUL>

            <XH2>Special letters cheat sheet</XH2>
            <XTable
              headers={['Letter', 'Where it points']}
              rows={[
                ['ß', 'German (Germany, Austria)'],
                ['å', 'Swedish, Norwegian, Danish, Finnish'],
                ['ø', 'Norwegian, Danish'],
                ['ä and ö', 'German, Swedish, Finnish, Estonian'],
                ['ü', 'German, Hungarian, Estonian'],
                ['ñ', 'Spanish'],
                ['ç', 'French, Portuguese'],
                ['ã and õ', 'Portuguese'],
                ['ł', 'Polish'],
                ['ő and ű', 'Hungarian'],
                ['ě, ř and ů', 'Czech'],
                ['ș and ț', 'Romanian'],
                ['ð and þ', 'Icelandic'],
              ]}
              caption="One special letter is often enough to settle a whole region."
            />

            <XH2>Step 3: licence plates</XH2>
            <XP>
              Most EU countries use plates with a blue strip on the left carrying the circle of stars and a country code, such as D for Germany, F for France, PL for Poland or NL for the Netherlands. Dutch plates are yellow. The United Kingdom uses its own format, with a white front plate and a yellow rear plate. Switzerland and Russia do not use the EU blue strip.
            </XP>

            <XH2>Look-alike groups and how to separate them</XH2>
            <XH3>Germany, Austria and Switzerland</XH3>
            <XP>
              All three use German. Switzerland is the odd one: multilingual signage (German, French, Italian), the CH code, and extremely tidy roadsides. Austria has more mountain scenery with German-language signs, and Germany is the largest and most varied.
            </XP>
            <XH3>Netherlands and Belgium</XH3>
            <XP>
              Dutch appears in both countries. French or German signs next to the Dutch mean Belgium. Dense cycling infrastructure, flat polders and yellow plates point to the Netherlands.
            </XP>
            <XH3>Czechia and Slovakia</XH3>
            <XP>
              The languages are close. Czech uses ě, ř and ů; Slovak uses ô, ä and ĺ. Slovakia is generally more mountainous and rural.
            </XP>
            <XH3>Sweden, Norway and Denmark</XH3>
            <XP>
              Danish and Norwegian use ø, while Swedish uses ö. Street names also differ: <em>gatan</em> and <em>vägen</em> in Sweden, <em>gata</em> and <em>veien</em> in Norway, <em>gade</em> and <em>vej</em> in Denmark. Denmark is flat and heavily farmed, Norway is mountainous with fjords, and Sweden has vast forests.
            </XP>
            <XH3>Russia, Ukraine and Belarus</XH3>
            <XP>
              All three use Cyrillic. Ukrainian has the letters і, ї, є and ґ, while Russian uses ы, э and ъ. Belarusian shares features of both, and signs may appear in two languages.
            </XP>
            <XH3>Serbia, Croatia and Bosnia</XH3>
            <XP>
              Croatia uses only the Latin alphabet. Serbia mixes Latin and Cyrillic, often on the same sign. Bosnia and Herzegovina also shows both alphabets, depending on the region.
            </XP>

            <XCallout title="Europe rewards precision">
              Distances in Europe are short, so a correct country is worth almost the maximum score. With a modest effort on language and alphabet, you can regularly reach 4,500 points or more on a European round.
            </XCallout>

            <XH2>Practice routine</XH2>
            <XUL>
              <li>Play a Europe-only game and name the language of every sign before placing the pin.</li>
              <li>Memorise one pair of look-alike countries per day, such as Czechia and Slovakia.</li>
              <li>Learn the special letters table until you can name a country from a single character.</li>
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
                Test Your Europe Knowledge!
              </h3>
              <p style={{ color: '#4b5563', marginBottom: '1.75rem', fontSize: 'clamp(0.95rem, 2vw, 1.08rem)', lineHeight: 1.6 }}>
                Play LostStreet and see how many European countries you can correctly identify.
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
