import Link from 'next/link';
import { PageShell } from '@/app/components/SiteShell';
import { getAllPosts } from '@/lib/wordpress';

export const metadata = {
  title: 'LostStreet Blog — Strategy Guides & Geography Articles',
  description: 'Read news, updates, and geography strategy articles from LostStreet. Learn street view tips, world detective clues, and flag guessing tactics.',
  keywords: ['loststreet blog', 'geography game news', 'street view guesser updates', 'geography articles', 'flag guesser news', 'world detective game blog'],
  alternates: { canonical: 'https://www.loststreet.online/blog' },
  openGraph: {
    title: 'LostStreet Blog — News & Geography Articles',
    description: 'Read the latest news, updates, and geography articles from the LostStreet editorial team.',
    url: 'https://www.loststreet.online/blog',
    type: 'website',
    images: [{ url: '/og-image.png', width: 1200, height: 630 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'LostStreet Blog — News & Geography Articles',
    description: 'Read the latest news, updates, and geography articles from the LostStreet editorial team.',
    images: ['/og-image.png'],
  },
};

const BASELINE_POSTS = [
  {
    title: "Is GeoGuessr Free in 2026? What You Get Without Paying, and Free Alternatives",
    slug: "is-geoguessr-free",
    desc: "What the GeoGuessr free tier covers, current Pro pricing, party play with a Pro friend, and free Street View alternatives.",
    date: "December 27, 2026",
    readTime: "6 min read",
    image: "/blog-loststreet-logo.png"
  },
  {
    title: "How LostStreet Scoring Works: The Math Behind a 5,000-Point Guess",
    slug: "how-loststreet-scoring-works",
    desc: "The exact distance-to-points formula, a full lookup table, and what the scoring curve says about when to commit to a guess.",
    date: "December 26, 2026",
    readTime: "9 min read",
    image: "/blog-loststreet-logo.png"
  },
  {
    title: "Ranked Duels Explained: HP, Damage, Matchmaking and Rating",
    slug: "ranked-duels-explained",
    desc: "How 5,000 HP duels work, why the score difference is damage, how the queue and bot fallback behave, and how rating changes.",
    date: "December 27, 2026",
    readTime: "8 min read",
    image: "/blog-loststreet-logo.png"
  },
  {
    title: "The LostStreet Coin Economy: Every Way to Earn and Spend Coins",
    slug: "loststreet-coin-economy",
    desc: "Every coin source and lifeline cost in the game, the 7-day login calendar, and worked examples for planning your balance.",
    date: "December 27, 2026",
    readTime: "6 min read",
    image: "/blog-loststreet-logo.png"
  },
  {
    title: "Building LostStreet: How a 785,000-Location Game Stays Fast",
    slug: "building-loststreet-engineering",
    desc: "Chunked location data, background prefetching, country-isolated pools and procedural sound: the engineering behind the game.",
    date: "December 27, 2026",
    readTime: "9 min read",
    image: "/blog-loststreet-logo.png"
  },
  {
    title: "Flag Guesser: A Fast-Paced Journey Through the World’s Flags",
    slug: "flag-guesser-journey",
    desc: "LostStreet’s Flag Guesser turns this everyday geography skill into a quick, competitive, and educational online game covering 196 sovereign flags.",
    date: "September 24, 2026",
    readTime: "4 min read",
    image: "/blog-flag-guesser-logo.png"
  },
  {
    title: "What Is LostStreet? The Online Game That Turns the World Into a Detective Puzzle",
    slug: "what-is-loststreet",
    desc: "Explore how LostStreet turns Google Street View into a global detective puzzle. Learn the mechanics, modes, and educational value of this free alternative.",
    date: "September 24, 2026",
    readTime: "8 min read",
    image: "/blog-loststreet-logo.png"
  }
];

export default async function BlogIndex() {
  const wpPosts = await getAllPosts();

  // Merge WordPress posts first, then baseline posts (excluding duplicate slugs)
  const wpSlugs = new Set(wpPosts.map(p => p.slug));
  const posts = [
    ...wpPosts,
    ...BASELINE_POSTS.filter(p => !wpSlugs.has(p.slug))
  ];

  return (
    <>
      <style>{`
        .blog-card > div {
          transition: transform 0.2s, box-shadow 0.2s, border-color 0.2s !important;
        }
        .blog-card:hover > div {
          transform: translateY(-4px) !important;
          box-shadow: 0 12px 25px rgba(0,0,0,0.06) !important;
          border-color: #10b981 !important;
        }
      `}</style>
      <PageShell breadcrumb="Blog" badgeText="LostStreet Articles" badgeColor="green">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'CollectionPage',
              name: 'LostStreet Blog',
              url: 'https://www.loststreet.online/blog',
              description: 'News, strategy guides, and geography articles from the LostStreet editorial team.',
            }),
          }}
        />
        <main style={{
          background: 'transparent',
          minHeight: '100vh',
          fontFamily: '"Inter", system-ui, sans-serif'
        }}>
          <section style={{
            padding: 'clamp(3rem, 6vw, 5rem) clamp(1rem, 3vw, 2.5rem)',
            maxWidth: '1200px',
            margin: '0 auto',
            textAlign: 'center'
          }}>
            <h1 style={{
              fontSize: 'clamp(2.5rem, 5vw, 3.8rem)',
              fontWeight: 900,
              color: '#111827',
              marginBottom: '1rem',
              fontFamily: '"Outfit", sans-serif',
              letterSpacing: '-0.02em'
            }}>
              The LostStreet <span style={{ color: '#10b981' }}>Blog</span>
            </h1>
            <p style={{
              fontSize: 'clamp(1.1rem, 2vw, 1.25rem)',
              color: '#4b5563',
              maxWidth: '650px',
              margin: '0 auto',
              lineHeight: 1.6
            }}>
              News, game updates, and feature articles about geography exploration.
            </p>
          </section>

          <section style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 clamp(1rem, 3vw, 2.5rem) 4rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(320px, 100%), 1fr))', gap: '2rem' }}>
              {posts.map((post) => (
                <Link 
                  key={post.slug} 
                  href={`/blog/${post.slug}`}
                  style={{ textDecoration: 'none' }}
                  className="blog-card"
                >
                  <div style={{
                    background: '#ffffff',
                    borderRadius: '16px',
                    border: '1px solid #e5e7eb',
                    boxShadow: '0 4px 15px rgba(0,0,0,0.03)',
                    height: '100%',
                    transition: 'transform 0.2s, box-shadow 0.2s, border-color 0.2s',
                    display: 'flex',
                    flexDirection: 'column',
                    overflow: 'hidden'
                  }}>
                    <div style={{
                      width: '100%',
                      height: '200px',
                      backgroundImage: `url(${post.image})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      borderBottom: '1px solid #f3f4f6',
                      backgroundRepeat: 'no-repeat',
                      backgroundColor: '#fafafa'
                    }} />
                    <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
                      <h2 
                        style={{ fontSize: '1.25rem', fontWeight: 800, color: '#111827', marginBottom: '0.75rem', lineHeight: 1.4 }}
                        dangerouslySetInnerHTML={{ __html: post.title }}
                      />
                      <p style={{ color: '#4b5563', fontSize: '0.95rem', lineHeight: 1.6, marginBottom: '1.5rem', flexGrow: 1 }}>
                        {post.desc}
                      </p>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: '#6b7280', fontSize: '0.85rem', fontWeight: 500, paddingTop: '1rem', borderTop: '1px solid #f3f4f6' }}>
                        <span>{post.date}</span>
                        <span>{post.readTime}</span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        </main>
      </PageShell>
    </>
  );
}
