import Link from 'next/link';
import { H2 as XH2, H3 as XH3, P as XP, UL as XUL, DataTable as XTable, Callout as XCallout } from '@/app/components/BlogArticle';

export const metadata = {
  title: 'African Countries with Street View: Full Guide (2026)',
  description: 'Which African countries have Street View? Spot Kenya, Senegal, Ghana, Nigeria, Botswana & South Africa with pro visual clues.',
  alternates: { canonical: 'https://www.loststreet.online/guides/africa-street-view-guide' },
  keywords: ['africa street view', 'african countries with street view', 'hardest country to guess in africa', 'african countries geography game', 'kenya snorkel geoguessr', 'ghana tape geoguessr', 'senegal street view', 'identify african countries', 'loststreet africa guide'],
  openGraph: {
    title: 'How to Identify African Countries in Street View (2026)',
    description: 'Region-by-region breakdown of visual clues for Africa in geography games.',
    url: 'https://www.loststreet.online/guides/africa-street-view-guide',
    type: 'article',
    images: [{ url: '/og-image.png', width: 1200, height: 630 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'How to Identify African Countries in Street View (2026)',
    description: 'Which African countries have Street View? Master visual clues for Kenya, Senegal, Ghana, Nigeria, Botswana, South Africa & more.',
    images: ['/og-image.png'],
  },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline: 'How to Identify African Countries in Street View (2026)',
  description: 'A complete visual clue guide to identifying African countries in geography guessing games.',
  author: { '@type': 'Organization', name: 'LostStreet', url: 'https://www.loststreet.online/about' },
  publisher: { '@type': 'Organization', name: 'LostStreet', url: 'https://www.loststreet.online', logo: { '@type': 'ImageObject', url: 'https://www.loststreet.online/icon.png' } },
  datePublished: '2026-07-15T00:00:00.000Z',
  dateModified: '2026-11-25T00:00:00.000Z',
  image: 'https://www.loststreet.online/og-image.png',
};

const breadcrumbJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.loststreet.online' },
    { '@type': 'ListItem', position: 2, name: 'Guides', item: 'https://www.loststreet.online/guides' },
    { '@type': 'ListItem', position: 3, name: 'Africa Street View Guide', item: 'https://www.loststreet.online/guides/africa-street-view-guide' },
  ],
};

const faqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    { '@type': 'Question', name: 'Which African countries have official Google Street View?', acceptedAnswer: { '@type': 'Answer', text: 'Major African Street View countries include South Africa, Botswana, Eswatini, Lesotho, Kenya, Uganda, Ghana, Nigeria, Senegal, Rwanda, Tunisia, and Madagascar.' } },
    { '@type': 'Question', name: 'How do you recognize Kenya vs Ghana in Street View?', acceptedAnswer: { '@type': 'Answer', text: 'Kenya features a distinctive black snorkel on the front-right of the Google car, while Ghana has black tape wrapped around one of its roof rack bars.' } },
  ],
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
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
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
              How to Identify African Countries in Street View
            </h1>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', color: '#6b7280', fontSize: '0.88rem', marginTop: '1rem', flexWrap: 'wrap' }}>
              <span>Published: September 5, 2026</span>
              <span>•</span>
              <span>10 min read</span>
            </div>
          </header>

          <article style={{ fontSize: 'clamp(1rem, 1.8vw, 1.125rem)', color: '#374151', wordBreak: 'break-word', lineHeight: 1.8 }}>

            <p style={{ fontSize: 'clamp(1.05rem, 2vw, 1.22rem)', color: '#4b5563', lineHeight: 1.75, marginBottom: '2rem' }}>
              Africa is the most diverse continent on Earth, yet many geography game players treat it as a single, undifferentiated region. This guide breaks Africa into its distinct sub-regions and gives you the specific visual clues to identify each country with confidence in <strong>LostStreet</strong> and similar games.
            </p>

            <hr style={{ border: 'none', borderTop: '1px solid #e5e7eb', margin: '2.5rem 0' }} />

            <h2 style={headingStyle}>First: Is It Africa?</h2>
            <p>Before identifying the country, confirm you are in Africa. Key continental clues:</p>
            <ul style={listStyle}>
              <li>Red or orange laterite soil on unpaved roads.</li>
              <li>Acacia trees (flat-topped, umbrella-shaped) in savanna regions.</li>
              <li>Corrugated iron roofs on houses.</li>
              <li>Older Japanese or Chinese vehicles (Toyota Land Cruisers, Isuzu trucks).</li>
              <li>Hand-painted shop signs with bright colours.</li>
              <li>The sun is high in the sky and shadows are short (equatorial region).</li>
            </ul>

            <h2 style={headingStyle}>West Africa</h2>
            <p><strong>Countries with official coverage:</strong> Nigeria, Ghana and Senegal. Ivory Coast, Cameroon, Togo and Benin are included here for general identification only, because official coverage there is limited or absent.</p>
            <p><strong>Language clues:</strong> English (Nigeria, Ghana), French (Senegal, Ivory Coast, Cameroon, Togo, Benin).</p>
            <ul style={listStyle}>
              <li><strong>Ghana:</strong> The Google car has distinctive black tape on the roof rack. English signage. Green, gold, and red flag with a black star.</li>
              <li><strong>Nigeria:</strong> English signage. Very dense urban areas. References to specific Nigerian states on signs. Green and white flag.</li>
              <li><strong>Senegal:</strong> French signage. More Sahel-like landscape (drier, sandier). Green, yellow, red flag with a green star.</li>
              <li><strong>Ivory Coast (Côte d'Ivoire):</strong> French signage. Orange, white, green flag. More tropical vegetation than Senegal.</li>
            </ul>

            <h2 style={headingStyle}>East Africa</h2>
            <p><strong>Countries with official coverage:</strong> Kenya, Uganda and Rwanda. Tanzania and Ethiopia are included for general identification only.</p>
            <ul style={listStyle}>
              <li><strong>Kenya:</strong> Left-hand traffic. The Google car has a black snorkel on the front right. English and Swahili signage. Red, green, black, and white flag.</li>
              <li><strong>Tanzania:</strong> Left-hand traffic. Similar to Kenya but generally less developed road infrastructure. Blue, black, green flag with yellow stripes.</li>
              <li><strong>Ethiopia:</strong> Unique Ge'ez (Ethiopic) script on signs — completely unlike any other African country. Green, yellow, red flag with a blue circle.</li>
              <li><strong>Rwanda:</strong> Very hilly, green landscape. French and English signage. Blue, yellow, green flag with a sun symbol.</li>
            </ul>

            <h2 style={headingStyle}>Southern Africa</h2>
            <p><strong>Countries with official coverage:</strong> South Africa, Botswana, Lesotho, Eswatini, Namibia (more recent coverage) and Madagascar. Zimbabwe and Mozambique are included for general identification only.</p>
            <ul style={listStyle}>
              <li><strong>South Africa:</strong> Left-hand traffic. English signage (plus Afrikaans, Zulu, Xhosa). Very modern road infrastructure. Yellow and black chevron bollards. Distinctive green highway signs.</li>
              <li><strong>Botswana:</strong> Left-hand traffic. Very flat, dry Kalahari landscape. English signage. Light blue, black, white flag.</li>
              <li><strong>Namibia:</strong> Left-hand traffic. German place names survive from the colonial era, alongside English signage. Very arid, desert landscape. Red, blue, green flag with a sun.</li>
              <li><strong>Madagascar:</strong> Right-hand traffic. French signage. Unique red laterite roads. Distinctive baobab trees. Red and white flag.</li>
            </ul>

            <h2 style={headingStyle}>North Africa</h2>
            <p><strong>Countries with official coverage:</strong> Tunisia. Morocco and Egypt are included for general identification only, and appear in games only when unofficial imagery is allowed.</p>
            <ul style={listStyle}>
              <li><strong>Morocco:</strong> Arabic and French signage. Red flag with a green star. Distinctive Islamic architecture. Atlas Mountains visible in background.</li>
              <li><strong>Tunisia:</strong> Arabic and French signage. Red and white flag with crescent and star. More Mediterranean feel than Morocco.</li>
              <li><strong>Egypt:</strong> Arabic signage. Red, white, black flag with an eagle. Nile Delta vegetation or desert landscape. Ancient monuments occasionally visible.</li>
            </ul>

            
            
            <hr style={{ border: 'none', borderTop: '1px solid #e5e7eb', margin: '2.5rem 0' }} />

            <XH2>Which African countries have official coverage?</XH2>
            <XP>
              Official Street View coverage in Africa is much thinner than in Europe or the Americas. That is good news for a player: the list of likely answers is short. In most geography games you will only meet the countries in the table below. Others can appear only when a game deliberately includes unofficial photo spheres, so read the rules of the mode you are playing.
            </XP>
            <XTable
              headers={['Region', 'Countries with official coverage', 'Traffic']}
              rows={[
                ['Southern Africa', 'South Africa, Botswana, Lesotho, Eswatini, Namibia (newer coverage)', 'Left'],
                ['East Africa', 'Kenya, Uganda', 'Left'],
                ['East Africa', 'Rwanda', 'Right'],
                ['West Africa', 'Ghana, Nigeria, Senegal', 'Right'],
                ['North Africa', 'Tunisia', 'Right'],
                ['Indian Ocean and islands', 'Madagascar (limited), São Tomé and Príncipe (limited)', 'Right'],
              ]}
              caption="Based on publicly documented Street View coverage. Google adds and refreshes coverage over time."
            />

            <XH2>Step 1: use the driving side</XH2>
            <XP>
              Traffic direction splits the list almost in half. In the continent&apos;s official coverage, Kenya, Uganda, South Africa, Botswana, Namibia, Lesotho and Eswatini drive on the left. Ghana, Nigeria, Senegal, Tunisia, Rwanda and Madagascar drive on the right. Combine that with the language on signs and you can often narrow the answer to two countries in a few seconds.
            </XP>
            <XTable
              headers={['If you see…', 'Think first of…']}
              rows={[
                ['Left-hand traffic, English signs, red dust and green hills', 'Kenya or Uganda'],
                ['Left-hand traffic, flat dry scrub or desert', 'Botswana or Namibia'],
                ['Left-hand traffic, well-maintained roads, mixed languages', 'South Africa'],
                ['Left-hand traffic, high mountains and grassland', 'Lesotho'],
                ['Right-hand traffic, English signs', 'Ghana or Nigeria'],
                ['Right-hand traffic, French signs, sandy and dry', 'Senegal'],
                ['Right-hand traffic, French and Arabic signs', 'Tunisia'],
                ['Right-hand traffic, steep green hills, very tidy roadsides', 'Rwanda'],
              ]}
            />

            <XH2>Step 2: look at the camera car</XH2>
            <XP>
              Several African countries are easy to recognise from the vehicle that carried the camera, because the car or its roof rack is visible at the edge of the picture.
            </XP>
            <XUL>
              <li><strong>Kenya:</strong> older coverage shows a snorkel on the front of the car. Newer coverage, collected since 2022, uses a different vehicle, and the snorkel and antenna may or may not appear, so a missing snorkel does not rule Kenya out.</li>
              <li><strong>Ghana:</strong> black tape on the roof rack is the classic marker.</li>
              <li><strong>Nigeria:</strong> a follow car or escort vehicle is visible in many locations, and the car itself comes in several variants.</li>
              <li><strong>South Africa:</strong> newer coverage shows a sky-blue car, while older coverage shows the typical older camera.</li>
            </XUL>
            <XCallout title="Treat camera clues as evidence, not proof">
              Camera cars change with every collection year. Use these details to confirm a guess you already have from traffic side, language and landscape, not to make one from nothing.
            </XCallout>

            <XH2>Telling look-alike neighbours apart</XH2>
            <XH3>Kenya or Uganda</XH3>
            <XP>
              Both drive on the left and share red soil and highland farmland. Swahili words such as <em>duka</em> (shop) and <em>polisi</em> (police) are more common in Kenya. Check the vehicle too: the Kenya snorkel is a strong hint, while Uganda&apos;s coverage has its own recognisable look.
            </XP>
            <XH3>Ghana or Nigeria</XH3>
            <XP>
              Both use English signs and drive on the right. Look for the Ghana roof-rack tape, then for escort vehicles and very dense urban traffic, which point towards Nigeria. In a southern forest landscape without other clues, Ghana is often the safer guess, since Nigeria&apos;s coverage is more limited and concentrated on major roads and cities.
            </XP>
            <XH3>Botswana or Namibia</XH3>
            <XP>
              Both are left-hand, dry and sparsely populated. German-sounding place names and street names are a strong sign of Namibia. Without them, the odds favour Botswana because its coverage is far more extensive.
            </XP>
            <XH3>Lesotho or Eswatini</XH3>
            <XP>
              Lesotho is high, treeless and mountainous throughout, with grassland, stone houses and blankets worn by herders. Eswatini is lower, greener and more wooded, with more varied lowland scenery.
            </XP>
            <XH3>Senegal or Tunisia</XH3>
            <XP>
              Both show French on signs. Arabic script beside the French means Tunisia, with olive groves and Mediterranean towns. A sandy, flat Sahel landscape with baobab trees and Wolof words points to Senegal.
            </XP>

            <XH2>Common mistakes</XH2>
            <XUL>
              <li><strong>Treating the whole continent as desert.</strong> Much of the covered area is green highland, savanna or forest.</li>
              <li><strong>Guessing countries without coverage.</strong> A pin in Egypt or Morocco will rarely be right in a game limited to official imagery.</li>
              <li><strong>Relying on red soil alone.</strong> Red laterite appears across East, West and Southern Africa.</li>
              <li><strong>Placing a hedge pin in the middle of the continent.</strong> When unsure, commit to the country with the most coverage that fits the clues. South Africa has by far the most extensive road coverage, so an unmarked southern-African scene is most often South Africa.</li>
            </XUL>

            <XH2>A five-minute practice routine</XH2>
            <XUL>
              <li>Play one Classic game with the Africa filter and, before every pin, say aloud the traffic side, the language and the landscape.</li>
              <li>After each round, look at the true location and write down the one clue you missed.</li>
              <li>Repeat until traffic side and language become automatic, then add camera-car clues.</li>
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
                Test Your Africa Knowledge!
              </h3>
              <p style={{ color: '#4b5563', marginBottom: '1.75rem', fontSize: 'clamp(0.95rem, 2vw, 1.08rem)', lineHeight: 1.6 }}>
                Play LostStreet and see how many African countries you can correctly identify.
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
