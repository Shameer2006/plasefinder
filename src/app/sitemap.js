import { getAllPostSlugs } from '@/lib/wordpress';

const GUIDE_SLUGS = [
  '25-pro-street-view-geoguessr-secrets',
  'street-view-camera-generations-guide',
  'latin-america-street-view-guide',
  'best-free-geoguessr-alternatives',
  'how-to-guess-locations-from-street-view',
  'hardest-countries-to-guess',
  'how-to-improve-at-geography-games',
  'geography-clues-guide',
  'africa-street-view-guide',
  'asia-street-view-guide',
  'europe-street-view-guide',
  'flag-identification-guide',
  'multiplayer-geography-tips',
];

const BASELINE_BLOG_SLUGS = [
  'is-geoguessr-free',
  'what-is-loststreet',
  'flag-guesser-journey',
  'how-loststreet-scoring-works',
  'ranked-duels-explained',
  'loststreet-coin-economy',
  'building-loststreet-engineering',
];

export default async function sitemap() {
  const now = new Date();

  const baseRoutes = [
    { url: 'https://www.loststreet.online', lastModified: now, changeFrequency: 'daily', priority: 1.0 },
    { url: 'https://www.loststreet.online/guides', lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: 'https://www.loststreet.online/blog', lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: 'https://www.loststreet.online/flag-guesser', lastModified: now, changeFrequency: 'weekly', priority: 0.85 },
    { url: 'https://www.loststreet.online/outline-guesser', lastModified: now, changeFrequency: 'weekly', priority: 0.85 },
    { url: 'https://www.loststreet.online/street-snap', lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: 'https://www.loststreet.online/leaderboard', lastModified: now, changeFrequency: 'daily', priority: 0.85 },
    { url: 'https://www.loststreet.online/about', lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: 'https://www.loststreet.online/community', lastModified: now, changeFrequency: 'weekly', priority: 0.75 },
    { url: 'https://www.loststreet.online/contact', lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: 'https://www.loststreet.online/privacy', lastModified: now, changeFrequency: 'yearly', priority: 0.4 },
    { url: 'https://www.loststreet.online/terms', lastModified: now, changeFrequency: 'yearly', priority: 0.4 },
    { url: 'https://www.loststreet.online/cookies', lastModified: now, changeFrequency: 'yearly', priority: 0.4 },
    { url: 'https://www.loststreet.online/disclaimer', lastModified: now, changeFrequency: 'yearly', priority: 0.4 },
  ];

  const guideRoutes = GUIDE_SLUGS.map(slug => ({
    url: `https://www.loststreet.online/guides/${slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.85,
  }));

  // Fetch dynamic slugs from headless WordPress
  let wpSlugs = [];
  try {
    wpSlugs = await getAllPostSlugs();
  } catch (err) {
    console.warn('[sitemap] Failed to fetch WordPress slugs:', err);
  }

  // Deduplicate baseline posts and WordPress posts
  const allBlogSlugs = Array.from(new Set([...BASELINE_BLOG_SLUGS, ...wpSlugs]));

  const blogRoutes = allBlogSlugs.map(slug => ({
    url: `https://www.loststreet.online/blog/${slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.85,
  }));

  return [...baseRoutes, ...guideRoutes, ...blogRoutes];
}
