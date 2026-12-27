import BlogArticle, { articleMetadata, H2, H3, P, UL, Callout, DataTable, A } from '@/app/components/BlogArticle';

const SLUG = 'loststreet-coin-economy';
const TITLE = 'The LostStreet Coin Economy: Every Way to Earn and Spend Coins';
const LEDE =
  'Coins in LostStreet are earned by playing and spent on lifelines. Nothing is sold for real money. Here is the full list of sources and costs, with a few worked examples so you can plan ahead.';

export const metadata = articleMetadata({
  slug: SLUG,
  title: TITLE,
  description:
    'A complete guide to LostStreet coins: the starting balance, game rewards, level-up bonuses, the 7-day login calendar, and the cost of each lifeline.',
  datePublished: '2026-12-27T00:00:00.000Z',
  keywords: ['loststreet coins', 'geography game coins', 'daily login reward', 'street view game lifelines', 'free geography game'],
});

const faq = [
  {
    q: 'Can I buy coins?',
    a: 'No. LostStreet is free to play, and coins are earned through gameplay, level-ups and the daily login calendar.',
  },
  {
    q: 'What happens if I miss a day in the login calendar?',
    a: 'The streak resets and your next claim starts again at Day 1. Claiming on consecutive days moves you forward, and after Day 7 the cycle repeats.',
  },
  {
    q: 'Do coin costs get checked on the server?',
    a: 'Yes. The game checks your balance in the browser for a fast response, and the server checks it again before taking any coins, so a lifeline can only be used if you can really afford it.',
  },
  {
    q: 'How many coins do I start with?',
    a: 'Every new profile starts with 50 coins.',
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
      readTime="6 min read"
      faq={faq}
      related={[
        { href: '/blog/ranked-duels-explained', title: 'Ranked Duels Explained' },
        { href: '/blog/how-loststreet-scoring-works', title: 'How LostStreet Scoring Works' },
        { href: '/blog/what-is-loststreet', title: 'What Is LostStreet?' },
      ]}
    >
      <P>
        Most free games hold back their best features behind a purchase. LostStreet takes a different approach. There is nothing to buy, so coins are a pacing tool: a small reward for playing well and playing regularly, and a way to get a little help when a round is genuinely hard.
      </P>

      <H2>Starting balance</H2>
      <P>Every new profile begins with 50 coins, enough to try a couple of lifelines straight away.</P>

      <H2>Ways to earn coins</H2>
      <DataTable
        headers={['Source', 'Coins', 'Notes']}
        rows={[
          ['Finishing a game', '1 per 1,000 points, minimum 5', 'A 20,000-point Classic game pays 20 coins; a very poor game still pays 5.'],
          ['Bullseye finish', '+5', 'Awarded when the final round of the game scores 4,950 or more.'],
          ['Leveling up', '+25 per level gained', 'Level comes from XP, which is your total score divided by ten.'],
          ['Winning a ranked duel', '+20', 'See the ranked duels guide for how duels work.'],
          ['Correct answer in Outline Guesser', '+5', 'Each correctly identified country outline pays out.'],
          ['Daily login calendar', '20 to 150', 'Seven days of rewards that repeat; see below.'],
        ]}
        caption="Reward values are taken from the game&apos;s current rules and may be tuned over time."
      />

      <H3>The 7-day login calendar</H3>
      <P>
        Opening the game on consecutive days builds a streak. The reward grows each day and Day 7 includes a rare avatar frame.
      </P>
      <DataTable
        headers={['Day', 'Reward']}
        rows={[
          ['Day 1', '20 coins'],
          ['Day 2', '30 coins'],
          ['Day 3', '40 coins'],
          ['Day 4', '60 coins'],
          ['Day 5', '80 coins'],
          ['Day 6', '100 coins'],
          ['Day 7', '150 coins + rare avatar frame'],
        ]}
        caption="A full week adds up to 480 coins. Missing a day sends you back to Day 1."
      />

      <H2>Ways to spend coins</H2>
      <P>Coins buy three lifelines, each designed to rescue a round without playing it for you.</P>
      <DataTable
        headers={['Lifeline', 'Cost', 'What it does']}
        rows={[
          ['Country Clue', '15 coins', 'Reveals a contextual hint about the culture, terrain or geography of the answer.'],
          ['50/50 Eliminator', '20 coins', 'Removes two wrong options in a multiple-choice round.'],
          ['Round Skip', '25 coins', 'Skips a panorama that is impossible to read, without scoring zero or breaking your streak.'],
        ]}
        caption="In Outline Guesser, the lifelines are priced separately: continent reveal 10, flag reveal 15, 50/50 20."
      />

      <H2>Worked examples</H2>
      <UL>
        <li><strong>A first-day player</strong> has 50 coins, claims Day 1 (+20) and plays one 15,000-point game (+15). That is 85 coins, enough for a Country Clue and a 50/50 with 50 left over.</li>
        <li><strong>A week-long streak</strong> earns 480 coins from the calendar alone, before counting any gameplay rewards.</li>
        <li><strong>A level-up</strong> is worth 25 coins, which on its own covers a Country Clue and leaves 10 spare.</li>
      </UL>

      <Callout title="Why coins exist at all">
        Lifelines make hard rounds less frustrating for newer players, and a small reward loop gives regular players a reason to come back. Because nothing can be bought, a coin balance always reflects time spent playing.
      </Callout>

      <H2>Getting the most from your coins</H2>
      <UL>
        <li>Save lifelines for rounds where you have no usable clue. If you can see a script, a bollard or a road marking, you can usually reason it out yourself.</li>
        <li>Use Round Skip on genuinely unreadable locations, such as a featureless desert road, rather than on merely hard ones.</li>
        <li>Claim your daily reward before you start a game. The bonus grows with the streak, so a missed day costs far more than the coins on that day.</li>
        <li>Learning the basics from the <A href="/guides/geography-clues-guide">geography clues guide</A> will make you less dependent on lifelines over time.</li>
      </UL>
    </BlogArticle>
  );
}
