import Link from "next/link";
import HardCountryMiniQuiz from "@/app/components/HardCountryMiniQuiz";

export const metadata = {
  title: "Hardest Countries to Guess: Top 10 Ranked List (2026)",
  description: "The hardest country to guess is Russia, followed by Canada and Mongolia. See all 10 ranked, why each one is so hard, and the clues that give them away.",
  alternates: { canonical: "https://www.loststreet.online/guides/hardest-countries-to-guess" },
  keywords: [
    "hardest countries to guess", "hardest country to guess", "hard countries to guess",
    "hardest countries to guess in street view", "hardest countries geoguessr",
    "top 10 hardest country to guess", "most hardest country to guess", "what is the hardest country to guess", "hardest country to guess in the world", "hard to guess countries",
    "difficult countries to guess", "hardest country to find on a map",
    "street view guesser tips", "geography guessing game guide", "loststreet guide"
  ],
  openGraph: {
    title: "Top 10 Hardest Countries to Guess (Can You Spot #1?)",
    description: "Think you know #1? Explore the 10 hardest countries to guess, visual lookalike traps, and test your skills free.",
    url: "https://www.loststreet.online/guides/hardest-countries-to-guess",
    type: "article",
    images: [{ url: "/og-image.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Top 10 Hardest Countries to Guess (Can You Spot #1?)",
    description: "These 10 countries stump even expert geography players. See the full ranked list and visual clues inside.",
    images: ["/og-image.png"],
  },
};

const articleJsonLd = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: "The 10 Hardest Countries to Guess in Street View (2026)",
  description: "From Russia to Argentina — discover the 10 countries that stump even expert GeoGuessr players.",
  author: { "@type": "Organization", name: "LostStreet", url: "https://www.loststreet.online/about" },
  publisher: { "@type": "Organization", name: "LostStreet", url: "https://www.loststreet.online", logo: { "@type": "ImageObject", url: "https://www.loststreet.online/icon.png" } },
  datePublished: "2026-07-10T00:00:00.000Z",
  dateModified: "2026-12-27T00:00:00.000Z",
  image: "https://www.loststreet.online/og-image.png",
  mainEntityOfPage: { "@type": "WebPage", "@id": "https://www.loststreet.online/guides/hardest-countries-to-guess" }
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: "https://www.loststreet.online" },
    { "@type": "ListItem", position: 2, name: "Guides", item: "https://www.loststreet.online/guides" },
    { "@type": "ListItem", position: 3, name: "Hardest Countries to Guess", item: "https://www.loststreet.online/guides/hardest-countries-to-guess" }
  ]
};

const itemListJsonLd = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "Top 10 Hardest Countries to Guess",
  numberOfItems: 10,
  itemListOrder: "https://schema.org/ItemListOrderDescending",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Russia" },
    { "@type": "ListItem", position: 2, name: "Canada" },
    { "@type": "ListItem", position: 3, name: "Mongolia" },
    { "@type": "ListItem", position: 4, name: "Australia" },
    { "@type": "ListItem", position: 5, name: "Botswana" },
    { "@type": "ListItem", position: 6, name: "Indonesia" },
    { "@type": "ListItem", position: 7, name: "Brazil" },
    { "@type": "ListItem", position: 8, name: "Kazakhstan" },
    { "@type": "ListItem", position: 9, name: "New Zealand" },
    { "@type": "ListItem", position: 10, name: "Argentina" }
  ]
};

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    { "@type": "Question", name: "What is the hardest country to guess in street view?", acceptedAnswer: { "@type": "Answer", text: "Russia is widely considered the single hardest country. Its 17.1 million square kilometers of identical birch and pine forests make every road look the same, and Cyrillic text is the only reliable confirming clue." } },
    { "@type": "Question", name: "What makes a country hard to guess in geography games?", acceptedAnswer: { "@type": "Answer", text: "The hardest countries to guess are massive nations with repetitive landscapes, sparse signage, and biomes that look identical to neighboring countries across borders. Read the full Top 10 ranking and visual clues on this page." } },
    { "@type": "Question", name: "How can I get better at guessing hard countries?", acceptedAnswer: { "@type": "Answer", text: "Focus on the subtle differences between lookalike clusters: road line colors, bollard shapes, utility pole designs, vegetation patterns, and language scripts. Practice regularly on LostStreet." } },
    { "@type": "Question", name: "How do I tell Russia from Canada in street view?", acceptedAnswer: { "@type": "Answer", text: "Text is the most reliable clue. Cyrillic script means Russia. Canada uses English and French. Road sign color schemes also differ significantly." } },
    { "@type": "Question", name: "What is the hardest country to guess in Africa?", acceptedAnswer: { "@type": "Answer", text: "Botswana is widely considered the hardest country to guess in Africa. Its flat, dry savanna is nearly identical to neighboring Namibia, Zimbabwe, and South Africa. The key clue is utility pole design and road surface texture." } },
    { "@type": "Question", name: "What is the hardest country to guess in Asia?", acceptedAnswer: { "@type": "Answer", text: "Mongolia and Kazakhstan are the hardest countries to guess in Asia. Both are vast, nearly empty steppe nations with minimal road infrastructure. In Southeast Asia, Indonesia is the most difficult, with 17,000 islands of identical tropical jungle." } }
  ]
};

const figStyle = { margin: "clamp(1.5rem, 3vw, 2.5rem) 0", textAlign: "center" };
const imgStyle = { width: "100%", maxHeight: "480px", objectFit: "cover", borderRadius: "12px", border: "1px solid #e5e7eb", display: "block" };
const captionStyle = { marginTop: "0.65rem", fontSize: "0.85rem", color: "#6b7280", fontFamily: '"Inter", system-ui, sans-serif' };
const hrStyle = { border: "none", borderTop: "1px solid #e5e7eb", margin: "2.5rem 0" };

const headingStyle = {
  fontSize: "clamp(1.35rem, 3.5vw, 1.85rem)",
  fontWeight: 800,
  color: "#111827",
  marginTop: "clamp(2.2rem, 4.5vw, 3.5rem)",
  marginBottom: "clamp(0.75rem, 2vw, 1.2rem)",
  fontFamily: '"Merriweather", "Georgia", serif',
  lineHeight: 1.35,
  wordBreak: "break-word",
};

export default function ArticlePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }} />
      <div style={{ minHeight: "100vh", background: "#fafafa", color: "#111827", fontFamily: '"Merriweather", "Georgia", serif', lineHeight: 1.8 }}>

        {/* ── BREADCRUMB SUB-NAV BAR ─────────────────────────────────────── */}
        <div style={{
          background: "#ffffff",
          borderBottom: "1px solid #e5e7eb",
          padding: "0.75rem clamp(1rem, 3vw, 2.5rem)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "0.75rem",
          fontFamily: '"Inter", system-ui, -apple-system, sans-serif'
        }}>
          <Link href="/guides" style={{
            color: "#4b5563",
            textDecoration: "none",
            fontWeight: "600",
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            fontSize: "0.88rem",
            padding: "4px 8px",
            borderRadius: "6px",
            transition: "color 0.2s",
          }}>
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
            <span>Back to Guides</span>
          </Link>
          <div style={{ color: "#111827", fontSize: "1rem", fontWeight: 800, letterSpacing: "-0.02em" }}>
            LostStreet <span style={{ color: "#10b981" }}>Academy</span>
          </div>
        </div>

        <main style={{ padding: "clamp(1.5rem, 4vw, 3.5rem) clamp(1rem, 3vw, 1.5rem)", maxWidth: "760px", margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
          <header className="article-header" style={{ marginBottom: "clamp(1.5rem, 4vw, 2.75rem)", textAlign: "center", fontFamily: '"Inter", system-ui, -apple-system, sans-serif' }}>
            <span style={{ color: "#10b981", fontWeight: 800, fontSize: "0.85rem", letterSpacing: "0.06em", textTransform: "uppercase", display: "inline-block" }}>
              Street View Meta
            </span>
            <h1 style={{
              fontSize: "clamp(1.65rem, 4.5vw, 2.75rem)",
              fontWeight: 900,
              lineHeight: 1.22,
              margin: "0.85rem 0",
              color: "#111827",
              fontFamily: '"Merriweather", "Georgia", serif',
              wordBreak: "break-word",
            }}>
              The 10 Hardest Countries to Guess in Street View
            </h1>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "12px", color: "#6b7280", fontSize: "0.88rem", marginTop: "1rem", flexWrap: "wrap" }}>
              <span>Updated: December 2026</span><span>•</span><span>8 min read</span>
            </div>
          </header>

          <article style={{ fontSize: "clamp(1rem, 1.8vw, 1.125rem)", color: "#374151", wordBreak: "break-word", lineHeight: 1.8 }}>

            {/* ── FEATURED SNIPPET TARGET ─────────────────────────── */}
            <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: "12px", padding: "clamp(1rem, 3vw, 1.5rem)", marginBottom: "2rem" }}>
              <h2 style={{ fontSize: "clamp(1.1rem, 2.5vw, 1.3rem)", fontWeight: 800, color: "#064e3b", marginTop: 0, marginBottom: "0.75rem", fontFamily: '"Inter", system-ui, sans-serif' }}>
                What Is the Hardest Country to Guess in Street View?
              </h2>
              <p style={{ margin: 0, color: "#065f46", lineHeight: 1.7, fontSize: "clamp(0.95rem, 2vw, 1.05rem)" }}>
                <strong>Russia</strong> is the hardest country to guess in street view. Its 17.1 million km² of identical birch forests and Cyrillic-only road signs make it nearly impossible without knowing the script. The <strong>top 10 hardest countries to guess</strong> are: Russia, Canada, Mongolia, Australia, Botswana, Indonesia, Brazil, Kazakhstan, New Zealand, and Argentina — ranked by how often they fool expert players.
              </p>
            </div>

            <p style={{ fontSize: "clamp(1.05rem, 2vw, 1.22rem)", color: "#4b5563", lineHeight: 1.75, marginBottom: "2rem" }}>
              Every player of world guessing games like GeoGuessr knows the feeling. You spawn on a flat, empty road with no signs, no people, and a horizon that could easily belong to three different continents. The panic sets in as the timer ticks down.
            </p>
            <p>While some locations offer immediate clues — like a Parisian café or a New York yellow cab — others are notoriously designed to make you lose points. According to top players, the hardest countries to guess aren&apos;t always the most obscure. Often, they are the massive, sprawling nations that share &quot;lookalike&quot; biomes with their neighbors.</p>
            <p>Here are the 10 hardest countries to guess in Street View geography games, and the visual traps that make them so difficult.</p>

            <nav aria-label="Quick list" style={{ background: "#ffffff", border: "1px solid #e5e7eb", borderRadius: "12px", padding: "1rem 1.25rem", margin: "0 0 2rem", fontFamily: '"Inter", system-ui, sans-serif' }}>
              <div style={{ fontWeight: 800, color: "#111827", marginBottom: "0.5rem" }}>The list at a glance</div>
              <ol style={{ margin: 0, paddingLeft: "1.4rem", columns: 2, columnGap: "2rem", lineHeight: 1.9 }}>
                <li>Russia</li><li>Canada</li><li>Mongolia</li><li>Australia</li><li>Botswana</li>
                <li>Indonesia</li><li>Brazil</li><li>Kazakhstan</li><li>New Zealand</li><li>Argentina</li>
              </ol>
              <p style={{ margin: "0.75rem 0 0", fontSize: "0.9rem", color: "#4b5563", lineHeight: 1.6 }}>
                Want to practise instead of read? Try the <Link href="/outline-guesser" style={{ color: "#059669", fontWeight: 700 }}>country outline quiz</Link>, the <Link href="/flag-guesser" style={{ color: "#059669", fontWeight: 700 }}>flag guesser</Link>, or learn the <Link href="/guides/street-view-camera-generations-guide" style={{ color: "#059669", fontWeight: 700 }}>camera generation</Link> trick that narrows down any country.
              </p>
            </nav>

            <HardCountryMiniQuiz />

            <hr style={hrStyle} />
            <h2 style={headingStyle}>#1 — Russia: The Endless Birch</h2>
            <p>Russia is widely considered the single hardest country in the game. Covering 17.1 million square kilometers, it is the largest country on Earth, and vast stretches of its landscape look entirely identical. If you are dropped on a snowy road surrounded by birch and pine trees, you could be in Siberia, but you could just as easily be in Scandinavia or Canada. The only reliable way to confirm Russia is to spot Cyrillic text.</p>

            <hr style={hrStyle} />
            <h2 style={headingStyle}>#2 — Canada: The Boreal Twin</h2>
            <p>As the second-largest country on the planet, Canada&apos;s massive boreal forests are a dead ringer for Russia. Further south, the flat Canadian Prairies seamlessly blend into the American Midwest. Players frequently ruin perfect games by confidently clicking the wrong northern country when spawned on an endless, tree-lined highway.</p>

            <hr style={hrStyle} />
            <h2 style={headingStyle}>#3 — Mongolia: The Empty Steppe</h2>
            <p>Mongolia fools players because its vast steppe is almost roadless, incredibly empty, and thinly mapped. Long stretches of gameplay consist of following a dirt track with nothing but grass, sky, and the occasional herd of livestock. With almost zero human infrastructure or signage, you are left looking for subtle camera generation clues or the Google car&apos;s camping gear to save you.</p>
            <figure style={figStyle}>
              <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "1rem 1.25rem", textAlign: "left", fontFamily: '"Inter", system-ui, sans-serif' }}>
                <div style={{ fontWeight: 800, color: "#0f172a", fontSize: "0.92rem", marginBottom: "4px" }}>Quick Spotter Clue: Mongolian Steppe</div>
                <div style={{ color: "#475569", fontSize: "0.9rem", lineHeight: 1.55 }}>Look down at the Google Street View vehicle for roof-rack straps, spare tires, or camping gear — one of the fastest ways to separate Mongolia from Kazakhstan.</div>
              </div>

            </figure>

            <hr style={hrStyle} />
            <h2 style={headingStyle}>#4 — Australia: The Generic Outback</h2>
            <p>The sheer size of Australia means you can drive for hours in Street View without seeing a single defining landmark. The red dirt and dry brush of the Outback are iconic, but they can easily trick players into guessing South Africa or even parts of South America if they aren&apos;t paying close attention to road lines and driving sides.</p>

            <hr style={hrStyle} />
            <h2 style={headingStyle}>#5 — Botswana: The Southern Africa Puzzle</h2>
            <p>Southern Africa is a notoriously difficult region for geography games. Botswana is particularly tough because its flat, dry savanna blends seamlessly into neighboring Namibia, Zimbabwe, and South Africa. Players often realize they are in southern Africa based on the golden grass and thorny scrub, but end up clicking the wrong side of a border.</p>
            <figure style={figStyle}>
              <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "1rem 1.25rem", textAlign: "left", fontFamily: '"Inter", system-ui, sans-serif' }}>
                <div style={{ fontWeight: 800, color: "#0f172a", fontSize: "0.92rem", marginBottom: "4px" }}>Quick Spotter Clue: Southern Africa Lookalikes</div>
                <div style={{ color: "#475569", fontSize: "0.9rem", lineHeight: 1.55 }}>Check driving side (left), yellow outer road lines, and whether the terrain is flat thorny savanna (Botswana) or high terraced stone plateaus (Lesotho).</div>
              </div>

            </figure>

            <hr style={hrStyle} />
            <h2 style={headingStyle}>#6 — Indonesia: The Island Maze</h2>
            <p>Indonesia is scattered across roughly 17,000 islands, making region-guessing an absolute nightmare. The country is a repetition of tropical jungle, palm trees, and dense foliage. Its lush, tropical roads heavily resemble those of Malaysia, Thailand, and the Philippines, forcing players to rely on subtle architectural clues or pole designs.</p>

            <hr style={hrStyle} />
            <h2 style={headingStyle}>#7 — Brazil: The South American Giant</h2>
            <p>Brazil ranges from the dense Amazon rainforest to the dry sertão plains and temperate southern regions. Because of this massive ecological diversity, one Brazilian road rarely looks like the next. It is very easy to confuse a dusty Brazilian road with nearby countries unless you spot Portuguese text.</p>
            <figure style={figStyle}>
              <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "1rem 1.25rem", textAlign: "left", fontFamily: '"Inter", system-ui, sans-serif' }}>
                <div style={{ fontWeight: 800, color: "#0f172a", fontSize: "0.92rem", marginBottom: "4px" }}>Quick Spotter Clue: Brazil vs. Spanish Neighbors</div>
                <div style={{ color: "#475569", fontSize: "0.9rem", lineHeight: 1.55 }}>Look for Portuguese suffixes like <em>-ção</em>, <em>-ões</em>, and <em>Rua</em>, plus black-painted sign backs and ladder-style concrete utility poles.</div>
              </div>

            </figure>

            <hr style={hrStyle} />
            <h2 style={headingStyle}>#8 — Kazakhstan: The Second Steppe Trap</h2>
            <p>Kazakhstan is the ninth-largest country in the world, and much of it consists of flat, desolate steppe that perfectly mirrors both Russia and Mongolia. Empty highways under enormous skies give almost no geographical clues away. This creates a classic &quot;somewhere in the middle of Asia&quot; panic.</p>
            <figure style={figStyle}>
              <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "1rem 1.25rem", textAlign: "left", fontFamily: '"Inter", system-ui, sans-serif' }}>
                <div style={{ fontWeight: 800, color: "#0f172a", fontSize: "0.92rem", marginBottom: "4px" }}>Quick Spotter Clue: Kazakhstan &amp; Central Asia</div>
                <div style={{ color: "#475569", fontSize: "0.9rem", lineHeight: 1.55 }}>Separate Kazakhstan from Russia and Kyrgyzstan by checking for wide open steppe horizons, Soviet-era concrete bus stops, and local Cyrillic/Kazakh lettering.</div>
              </div>

            </figure>

            <hr style={hrStyle} />
            <h2 style={headingStyle}>#9 — New Zealand: The Australia Mixup</h2>
            <p>New Zealand&apos;s rolling green hills and temperate climate often cause players to reflexively click the UK, Ireland, or Australia. The visual trap is strong, and if you can&apos;t spot the distinctive tree ferns or the majestic mountains of the South Island, it&apos;s very easy to assume you are in a completely different hemisphere.</p>

            <hr style={hrStyle} />
            <h2 style={headingStyle}>#10 — Argentina: The Featureless Pampas</h2>
            <p>Argentina rounds out the list thanks to the Pampas — a vast, flat, and fenced grassland that is almost entirely featureless. Long stretches of rural Argentina look exactly like Uruguay or rural Chile. The lack of prominent landmarks leaves players leaning on incredibly small details, like a specific type of wooden fence post or the color of a license plate.</p>

            <hr style={hrStyle} />

            {/* ── REGIONAL BREAKDOWN ──────────────────────── */}
            <h2 style={headingStyle}>Hardest Countries to Guess by Region</h2>
            <p>Knowing which <em>region</em> causes the most confusion can sharpen your guessing instincts. Here is a quick-reference breakdown of the hardest countries to guess in each major area of the world.</p>

            <h3 style={{ fontSize: "clamp(1.1rem, 2.5vw, 1.4rem)", fontWeight: 800, color: "#111827", marginTop: "1.75rem", marginBottom: "0.65rem" }}>Hardest Countries to Guess in Africa</h3>
            <p><strong>Botswana</strong> tops the list, with its flat dry savanna blending into Namibia, Zimbabwe, and South Africa. Close behind: <strong>Namibia</strong> (red sand dunes that mirror parts of Australia), <strong>Ghana</strong> (tropical roads similar to Cameroon), and <strong>Senegal</strong> (dusty Sahel roads indistinguishable from Mali or Niger at a glance). The key clue across southern Africa is road surface texture and the shape of utility poles.</p>

            <h3 style={{ fontSize: "clamp(1.1rem, 2.5vw, 1.4rem)", fontWeight: 800, color: "#111827", marginTop: "1.75rem", marginBottom: "0.65rem" }}>Hardest Countries to Guess in Asia</h3>
            <p><strong>Mongolia</strong> and <strong>Kazakhstan</strong> are the worst offenders — both are vast, grassy steppe nations with minimal road infrastructure. <strong>Indonesia</strong> is the hardest in Southeast Asia: 17,000 islands of identical tropical jungle that mirrors Malaysia, the Philippines, and Thailand. Camera generation metadata and pole design are your only lifelines.</p>

            <h3 style={{ fontSize: "clamp(1.1rem, 2.5vw, 1.4rem)", fontWeight: 800, color: "#111827", marginTop: "1.75rem", marginBottom: "0.65rem" }}>Hardest Countries to Guess in Europe</h3>
            <p>Europe is deceptively hard in its eastern corridor. <strong>Bulgaria</strong>, <strong>Romania</strong>, and <strong>Serbia</strong> share identical communist-era architecture and road infrastructure. The Balkans cause consistent mis-clicks. <strong>Finland</strong> and <strong>Estonia</strong> are nearly indistinguishable in forested countryside. Even experienced players confuse <strong>Slovenia vs. Croatia</strong> in rural areas.</p>

            <hr style={hrStyle} />
            <h2 style={headingStyle}>Conclusion</h2>
            <p>Improving your score in GeoGuessr or other Street View guessing games isn&apos;t about memorizing every flag in the world — it&apos;s about learning to separate the lookalike clusters. If you can learn the subtle differences that separate Russia from Canada, or Botswana from South Africa, your average score will skyrocket. The next time you spawn on an empty dirt road, don&apos;t panic. Just look a little closer at the dirt, the trees, and the poles.</p>

            <hr style={hrStyle} />
            <h2 style={headingStyle}>Frequently Asked Questions</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
              {faqJsonLd.mainEntity.map((faq) => (
                <details key={faq.name} style={{ background: "#f9fafb", border: "1px solid #e5e7eb", borderRadius: "12px", padding: "0" }}>
                  <summary style={{ padding: "0.9rem 1.1rem", cursor: "pointer", fontWeight: 700, color: "#111827", fontFamily: '"Inter", system-ui, sans-serif', fontSize: "clamp(0.95rem, 2vw, 1.05rem)" }}>{faq.name}</summary>
                  <div style={{ padding: "0 1.1rem 1rem", color: "#4b5563", fontSize: "0.95rem", lineHeight: 1.65 }}>{faq.acceptedAnswer.text}</div>
                </details>
              ))}
            </div>

            
            {/* ── RELATED GUIDES ─────────────────────────────────────────── */}
            <div style={{ marginTop: '3rem', borderTop: '1px solid #e5e7eb', paddingTop: '2rem', paddingBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#111827', marginBottom: '1.25rem' }}>Continue Learning</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
                <Link href="/guides/how-to-guess-locations-from-street-view" style={{ padding: '1rem', border: '1px solid #e5e7eb', borderRadius: '10px', textDecoration: 'none', color: '#111827', fontWeight: 700, transition: 'border-color 0.2s', display: 'block' }}>Guess Countries from Road Signs & Language Clues →</Link>
                <Link href="/guides/best-free-geoguessr-alternatives" style={{ padding: '1rem', border: '1px solid #e5e7eb', borderRadius: '10px', textDecoration: 'none', color: '#111827', fontWeight: 700, transition: 'border-color 0.2s', display: 'block' }}>Best Free GeoGuessr Alternatives (No Paywall) →</Link>
                <Link href="/flag-guesser" style={{ padding: '1rem', border: '1px solid #e5e7eb', borderRadius: '10px', textDecoration: 'none', color: '#111827', fontWeight: 700, transition: 'border-color 0.2s', display: 'block' }}>Play Free World Flag Guesser Quiz →</Link>
                <Link href="/guides/25-pro-street-view-geoguessr-secrets" style={{ padding: '1rem', border: '1px solid #e5e7eb', borderRadius: '10px', textDecoration: 'none', color: '#111827', fontWeight: 700, transition: 'border-color 0.2s', display: 'block' }}>25 Pro Street View Secrets Most Players Miss →</Link>
              </div>
            </div>

            {/* ── CTA CALLOUT ────────────────────────────────────────────── */}
            <div style={{
              marginTop: "clamp(2.5rem, 5vw, 4rem)",
              padding: "clamp(1.5rem, 4vw, 3rem) clamp(1rem, 3vw, 2rem)",
              background: "#f9fafb",
              border: "1px solid #e5e7eb",
              borderRadius: "16px",
              textAlign: "center",
              fontFamily: '"Inter", system-ui, sans-serif'
            }}>
              <h3 style={{ fontSize: "clamp(1.25rem, 3vw, 1.6rem)", color: "#111827", margin: "0 0 12px 0", fontWeight: 800 }}>Test Yourself on These Tricky Locations</h3>
              <p style={{ color: "#4b5563", marginBottom: "1.75rem", fontSize: "clamp(0.95rem, 2vw, 1.08rem)", lineHeight: 1.6 }}>Play LostStreet and see if you can identify these difficult countries — 100% free, no sign-up required.</p>
              <Link href="/" style={{
                background: "#10b981",
                color: "#fff",
                padding: "13px 28px",
                borderRadius: "10px",
                textDecoration: "none",
                fontWeight: 700,
                fontSize: "0.98rem",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                minHeight: "46px",
                transition: "background 0.2s ease",
                touchAction: "manipulation",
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
