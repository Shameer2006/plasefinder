import Link from 'next/link';
import { PageShell } from '@/app/components/SiteShell';

const SITE = 'https://www.loststreet.online';

/**
 * Shared metadata builder for static blog articles.
 */
export function articleMetadata({ slug, title, description, datePublished, keywords = [] }) {
  const url = `${SITE}/blog/${slug}`;
  return {
    title,
    description,
    keywords,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      type: 'article',
      publishedTime: datePublished,
      authors: ['Shameer'],
      images: [{ url: '/og-image.png', width: 1200, height: 630 }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ['/og-image.png'],
    },
  };
}

const headingStyle = {
  fontSize: 'clamp(1.5rem, 3.6vw, 2rem)',
  fontWeight: 800,
  color: '#111827',
  marginTop: 'clamp(2.5rem, 5vw, 3.5rem)',
  marginBottom: 'clamp(0.9rem, 2vw, 1.3rem)',
  fontFamily: '"Merriweather", "Georgia", serif',
  lineHeight: 1.35,
};

const subHeadingStyle = {
  fontSize: 'clamp(1.15rem, 2.4vw, 1.4rem)',
  fontWeight: 700,
  color: '#1f2937',
  marginTop: 'clamp(1.6rem, 3vw, 2.2rem)',
  marginBottom: '0.75rem',
  fontFamily: '"Merriweather", "Georgia", serif',
  lineHeight: 1.4,
};

export const H2 = ({ children, id }) => <h2 id={id} style={headingStyle}>{children}</h2>;
export const H3 = ({ children }) => <h3 style={subHeadingStyle}>{children}</h3>;
export const P = ({ children }) => <p style={{ marginBottom: '1.25rem' }}>{children}</p>;

export const UL = ({ children }) => (
  <ul style={{ paddingLeft: '1.5rem', marginBottom: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
    {children}
  </ul>
);

export const OL = ({ children }) => (
  <ol style={{ paddingLeft: '1.5rem', marginBottom: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
    {children}
  </ol>
);

export const Code = ({ children }) => (
  <code style={{ background: '#f3f4f6', border: '1px solid #e5e7eb', borderRadius: '6px', padding: '0.1em 0.4em', fontSize: '0.92em', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}>
    {children}
  </code>
);

export const Formula = ({ children }) => (
  <div style={{
    background: '#f0fdf4',
    border: '1px solid #bbf7d0',
    borderRadius: '12px',
    padding: '1.1rem 1.25rem',
    margin: '1.5rem 0',
    textAlign: 'center',
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
    fontSize: 'clamp(1rem, 2.6vw, 1.25rem)',
    fontWeight: 700,
    color: '#064e3b',
    overflowX: 'auto',
  }}>
    {children}
  </div>
);

export const Callout = ({ title, children }) => (
  <aside style={{
    background: '#f9fafb',
    borderLeft: '4px solid #10b981',
    borderRadius: '8px',
    padding: '1rem 1.25rem',
    margin: '1.75rem 0',
    fontFamily: '"Inter", system-ui, sans-serif',
    fontSize: '0.98rem',
    lineHeight: 1.7,
  }}>
    {title && <div style={{ fontWeight: 800, color: '#111827', marginBottom: '0.35rem' }}>{title}</div>}
    {children}
  </aside>
);

export function DataTable({ caption, headers, rows }) {
  return (
    <div style={{ margin: '1.75rem 0', overflowX: 'auto', fontFamily: '"Inter", system-ui, sans-serif' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.95rem', minWidth: '420px' }}>
        {caption && (
          <caption style={{ captionSide: 'bottom', textAlign: 'left', color: '#6b7280', fontSize: '0.85rem', paddingTop: '0.6rem' }}>
            {caption}
          </caption>
        )}
        <thead>
          <tr>
            {headers.map((h) => (
              <th key={h} style={{ textAlign: 'left', padding: '0.65rem 0.8rem', background: '#f3f4f6', borderBottom: '2px solid #e5e7eb', color: '#111827', fontWeight: 700 }}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {row.map((cell, j) => (
                <td key={j} style={{ padding: '0.6rem 0.8rem', borderBottom: '1px solid #e5e7eb', color: '#374151', fontWeight: j === 0 ? 600 : 400 }}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export const inlineLinkStyle = {
  color: '#059669',
  textDecoration: 'none',
  fontWeight: 600,
  borderBottom: '1px solid rgba(16,185,129,0.35)',
};

export const A = ({ href, children }) => (
  <Link href={href} style={inlineLinkStyle}>{children}</Link>
);

/**
 * Layout for a long-form LostStreet article.
 * Props: slug, title, lede, datePublished (ISO), displayDate, readTime, related [{href,title}], faq [{q,a}]
 */
export default function BlogArticle({ slug, title, lede, datePublished, displayDate, readTime, related = [], faq = [], children }) {
  const url = `${SITE}/blog/${slug}`;

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: title,
    description: lede,
    datePublished,
    dateModified: datePublished,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    image: `${SITE}/og-image.png`,
    author: { '@type': 'Person', name: 'Shameer', url: `${SITE}/about`, jobTitle: 'Creator of LostStreet' },
    publisher: {
      '@type': 'Organization',
      name: 'LostStreet',
      url: SITE,
      logo: { '@type': 'ImageObject', url: `${SITE}/icon.png` },
    },
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE}/blog` },
      { '@type': 'ListItem', position: 3, name: title, item: url },
    ],
  };

  const faqJsonLd = faq.length
    ? {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faq.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      }
    : null;

  return (
    <PageShell breadcrumb={`Blog / ${title}`} badgeText="LostStreet Articles" badgeColor="green">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      {faqJsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />}

      <main style={{ background: 'transparent', minHeight: '100vh', fontFamily: '"Inter", sans-serif', paddingBottom: '6rem' }}>
        <section style={{ background: '#ffffff', borderBottom: '1px solid #e5e7eb', padding: '4rem clamp(1rem, 3vw, 2.5rem)', marginBottom: '3rem' }}>
          <div style={{ maxWidth: '800px', margin: '0 auto' }}>
            <Link href="/blog" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: '#6b7280', textDecoration: 'none', fontWeight: 600, fontSize: '0.9rem', marginBottom: '2rem' }}>
              ← Back to Blog
            </Link>
            <h1 style={{ fontSize: 'clamp(2rem, 5vw, 3.2rem)', fontWeight: 900, color: '#111827', lineHeight: 1.15, marginBottom: '1.5rem', fontFamily: '"Outfit", sans-serif', letterSpacing: '-0.03em' }}>
              {title}
            </h1>
            <p style={{ fontSize: 'clamp(1.1rem, 2.5vw, 1.25rem)', color: '#4b5563', lineHeight: 1.6, marginBottom: '2rem' }}>
              {lede}
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <img src="/logo-3d-square.png" alt="LostStreet logo" width={48} height={48} style={{ width: '48px', height: '48px', borderRadius: '50%', background: '#fff', border: '1px solid #e5e7eb' }} />
              <div>
                <div style={{ fontWeight: 700, color: '#111827', fontSize: '0.95rem' }}>
                  By <Link href="/about" style={{ color: '#111827', textDecoration: 'underline', textUnderlineOffset: '3px' }}>Shameer</Link>, creator of LostStreet
                </div>
                <div style={{ color: '#6b7280', fontSize: '0.85rem' }}>{displayDate} · {readTime}</div>
              </div>
            </div>
          </div>
        </section>

        <article
          style={{
            maxWidth: '800px',
            margin: '0 auto',
            padding: '0 clamp(1rem, 3vw, 2.5rem) 3rem',
            fontSize: 'clamp(1.05rem, 2vw, 1.15rem)',
            lineHeight: 1.8,
            color: '#374151',
            boxSizing: 'border-box',
          }}
        >
          {children}

          {faq.length > 0 && (
            <>
              <H2>Frequently asked questions</H2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                {faq.map((f) => (
                  <details key={f.q} style={{ background: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: '12px' }}>
                    <summary style={{ padding: '0.9rem 1.1rem', cursor: 'pointer', fontWeight: 700, color: '#111827', fontFamily: '"Inter", system-ui, sans-serif', fontSize: '1rem' }}>{f.q}</summary>
                    <div style={{ padding: '0 1.1rem 1rem', color: '#4b5563', fontSize: '0.98rem', lineHeight: 1.7 }}>{f.a}</div>
                  </details>
                ))}
              </div>
            </>
          )}

          {related.length > 0 && (
            <div style={{ marginTop: '3.5rem', borderTop: '1px solid #e5e7eb', paddingTop: '2rem' }}>
              <h2 style={{ ...subHeadingStyle, marginTop: 0 }}>Keep reading</h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' }}>
                {related.map((r) => (
                  <Link key={r.href} href={r.href} style={{ padding: '1rem', border: '1px solid #e5e7eb', borderRadius: '10px', textDecoration: 'none', color: '#111827', fontWeight: 700, background: '#fff', display: 'block', fontFamily: '"Inter", system-ui, sans-serif' }}>
                    {r.title} →
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div style={{ marginTop: '2.5rem', padding: '1.5rem', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '14px', textAlign: 'center', fontFamily: '"Inter", system-ui, sans-serif' }}>
            <div style={{ fontWeight: 800, color: '#064e3b', fontSize: '1.15rem', marginBottom: '0.4rem' }}>See it in action</div>
            <p style={{ margin: '0 0 1rem', color: '#065f46', fontSize: '0.98rem', lineHeight: 1.6 }}>
              Everything in this article describes the live game. It is free and needs no sign-up.
            </p>
            <Link href="/" style={{ display: 'inline-block', background: '#10b981', color: '#fff', padding: '12px 26px', borderRadius: '10px', textDecoration: 'none', fontWeight: 700 }}>
              Play LostStreet
            </Link>
          </div>
        </article>
      </main>
    </PageShell>
  );
}
