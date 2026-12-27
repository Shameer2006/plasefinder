import BlogArticle, { articleMetadata, H2, H3, P, UL, Callout, DataTable, A, Code } from '@/app/components/BlogArticle';

const SLUG = 'building-loststreet-engineering';
const TITLE = 'Building LostStreet: How a 785,000-Location Game Stays Fast';
const LEDE =
  'A look under the hood: how the location database was split into chunks, how rounds load instantly, why the sound effects use no audio files, and the bugs that taught me the most.';

export const metadata = articleMetadata({
  slug: SLUG,
  title: TITLE,
  description:
    'The engineering story behind LostStreet: chunked location data, location prefetching, country-isolated pools, procedural sound with the Web Audio API, and the lessons learned building a Street View game with Next.js.',
  datePublished: '2026-12-27T00:00:00.000Z',
  keywords: ['street view game development', 'next.js game', 'geoguessr clone engineering', 'web audio api sound effects', 'leaflet next.js ssr'],
});

const faq = [
  {
    q: 'What is LostStreet built with?',
    a: 'The front end uses Next.js with React, state is managed with Zustand, the interactive map uses Leaflet, panoramas come from the Google Maps JavaScript API, and Firebase handles sign-in, profiles and real-time multiplayer.',
  },
  {
    q: 'Why not use audio files for sounds?',
    a: 'Every sound is synthesized in the browser with the Web Audio API. That removes download size, decoding delay and cross-origin loading errors, and the tones are tiny enough to generate on demand.',
  },
  {
    q: 'How many locations does the game use?',
    a: 'The dataset holds about 785,000 curated Street View locations across more than 120 countries and territories.',
  },
];

export default function Page() {
  return (
    <BlogArticle
      slug={SLUG}
      title={TITLE}
      lede={LEDE}
      datePublished="2026-12-27T00:00:00.000Z"
      displayDate="December 27, 2026"
      readTime="9 min read"
      faq={faq}
      related={[
        { href: '/blog/what-is-loststreet', title: 'What Is LostStreet?' },
        { href: '/blog/ranked-duels-explained', title: 'Ranked Duels Explained' },
        { href: '/about', title: 'About LostStreet' },
      ]}
    >
      <P>
        LostStreet started as a small prototype and grew into a full game with accounts, multiplayer and hundreds of thousands of locations, which meant several parts had to be reorganized along the way. This article covers the technical decisions that mattered most. If you play the game, it explains why a new round appears almost instantly. If you build things, it may save you from a few common mistakes.
      </P>

      <H2>The stack in one table</H2>
      <DataTable
        headers={['Part', 'Technology', 'Why']}
        rows={[
          ['Framework', 'Next.js (App Router) and React', 'Server-rendered pages for articles and guides, client components for the game.'],
          ['Panoramas', 'Google Maps JavaScript API', 'The Street View panorama viewer, with every default control turned off.'],
          ['Guessing map', 'Leaflet and React-Leaflet', 'Light, flexible and easy to restyle for pins, lines and result maps.'],
          ['Game state', 'Zustand', 'A small store that models the round-by-round state machine.'],
          ['Accounts and multiplayer', 'Firebase (Auth and Firestore)', 'Sign-in, profiles, queues and live lobbies through real-time snapshots.'],
          ['Sound', 'Web Audio API', 'Synthesized effects with no audio files.'],
        ]}
      />

      <H2>Problem 1: a database too big to load</H2>
      <P>
        The first version kept every location in one JSON file of roughly 96 MB. On a development laptop that felt fine. In production it was a disaster: slow cold starts, memory spikes on the server, and long waits before the first round.
      </P>
      <H3>The fix: continent chunks</H3>
      <P>
        The data was split into one file per continent, plus a small index that says which countries belong where. The location API now reads the index first and loads only the chunk it needs, caching it in memory afterwards. A game that only asks for locations in Europe never touches the other chunks.
      </P>
      <H3>Making rounds varied</H3>
      <P>
        Pure random picking can produce five locations in the same country. The picker for worldwide games therefore guarantees that a five-location set covers at least three continents, retrying up to 50 times if a draw falls short. It also skips any coordinate already chosen in the same set.
      </P>

      <H2>Problem 2: the wait between rounds</H2>
      <P>
        Players hate staring at a spinner between rounds. The client keeps a small pool of upcoming locations and refills it in the background while you play the current round, so the next round is usually ready when you click through. A short memory of recently used coordinates, about the last 50, prevents repeats within one session.
      </P>
      <P>
        Not every location has a working panorama. If Street View cannot find one near a coordinate, the game quietly retries with another location instead of freezing. Early versions froze at this point, so the retry loop was added to fix it.
      </P>

      <H2>Problem 3: country-only games kept showing the wrong countries</H2>
      <P>
        When country-specific games such as India Only were added, the prefetch pool was shared with worldwide games, so a player choosing India could receive a location from Brazil that had been queued earlier. The fix was to key every pool by its filter, for example <Code>WORLDWIDE</Code>, <Code>IN</Code> or <Code>US</Code>, so each kind of game only draws from its own pool. It was a small change, and it removed a whole class of confusing bugs.
      </P>

      <H2>Problem 4: sounds without files</H2>
      <P>
        Audio files add download weight, decoding delay and, on some hosts, cross-origin errors. The game instead generates its tones at the moment they are needed using the Web Audio API: short oscillator bursts for clicks and timer ticks, a rising two-note chime for correct answers, a low buzz for wrong ones, and a quick arpeggio for level-ups. The whole sound system is a single small module and adds no assets to the page.
      </P>

      <H2>Smaller lessons from the codebase</H2>
      <UL>
        <li><strong>Leaflet and server rendering do not mix.</strong> Leaflet touches the browser <Code>window</Code> object on import, so every map component is loaded dynamically with server rendering switched off.</li>
        <li><strong>Persist less state than you think.</strong> The store saves settings, coins and history to local storage, but not the current round. Persisting the live game trapped people in broken matches after a refresh.</li>
        <li><strong>Hooks must run in the same order every render.</strong> A conditional hook inside a multiplayer screen produced React errors until every hook was moved to the top of the component.</li>
        <li><strong>Mobile logins need a fallback.</strong> Pop-up sign-in is often blocked on phones, so the game falls back to a redirect flow automatically.</li>
        <li><strong>Multiplayer changes must be transactions.</strong> Joining a lobby or starting a match changes shared data, so the status is re-checked inside a transaction before anything is written. That prevents two players being placed in the same slot.</li>
      </UL>

      <Callout title="A lesson for anyone building a game">
        Put scoring and rating rules in one tested module from day one. When the same rules are repeated in several places, keeping them consistent takes more effort than writing them in the first place.
      </Callout>

      <H2>Where the data comes from</H2>
      <P>
        The game stores curated coordinates only. The panoramas themselves are loaded live from Google&apos;s Street View service at play time rather than being stored on the site. For how the game itself works, see <A href="/blog/what-is-loststreet">What Is LostStreet?</A>, and for the person behind it, visit the <A href="/about">About page</A>.
      </P>
    </BlogArticle>
  );
}
