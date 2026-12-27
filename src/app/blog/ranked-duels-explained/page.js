import BlogArticle, { articleMetadata, H2, H3, P, UL, Callout, DataTable, A } from '@/app/components/BlogArticle';

const SLUG = 'ranked-duels-explained';
const TITLE = 'Ranked Duels Explained: HP, Damage, Matchmaking and Rating';
const LEDE =
  'Ranked duels are a different game from solo play. Your opponent\u2019s score matters more than your own, one disastrous round can end the match, and the queue has a few rules worth knowing. This is how it all works.';

export const metadata = articleMetadata({
  slug: SLUG,
  title: TITLE,
  description:
    'How LostStreet ranked duels work: 5,000 HP, damage from the score difference, matchmaking range, the bot fallback, rating changes, and how unranked and party modes differ.',
  datePublished: '2026-12-27T00:00:00.000Z',
  keywords: ['geoguessr duels', 'ranked duels street view', 'loststreet ranked', 'geography game multiplayer', 'duel hp damage'],
});

const faq = [
  {
    q: 'How many rounds does a ranked duel last?',
    a: 'There is no fixed number of rounds. A ranked duel continues until one player\u2019s HP reaches zero. Every round the loser of that round takes damage equal to the score difference, so most duels are decided within a handful of rounds.',
  },
  {
    q: 'What happens if both players score the same in a round?',
    a: 'Nobody takes damage. Damage is the difference between the two round scores, and the difference is zero.',
  },
  {
    q: 'Can I be matched with a bot?',
    a: 'Yes. If nobody suitable joins the ranked queue within 20 seconds, the game places you in a match against a computer-controlled opponent with a rating close to yours, so you are never left waiting. Bot ratings are not changed by the result.',
  },
  {
    q: 'How much rating do I win or lose?',
    a: 'A ranked duel result moves your rating by a flat 25 points: +25 for the winner, \u221225 for the loser. Ratings start at 1,000 and cannot fall below zero. Winning a ranked duel also earns 20 coins.',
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
      readTime="8 min read"
      faq={faq}
      related={[
        { href: '/blog/how-loststreet-scoring-works', title: 'How LostStreet Scoring Works' },
        { href: '/guides/how-to-improve-at-geography-games', title: 'How to Improve at Geography Games' },
        { href: '/blog/loststreet-coin-economy', title: 'The LostStreet Coin Economy, Explained' },
      ]}
    >
      <P>
        In a solo game you are chasing a high score. In a ranked duel nobody cares about your score on its own. What counts is the gap between your round score and your opponent&apos;s, because that gap is the damage you deal or take. That one design choice changes what a good strategy looks like.
      </P>

      <H2>The basics: two players, 5,000 HP each</H2>
      <P>
        Both players start a ranked duel with 5,000 HP. Each round plays like a normal Street View round: you get the panorama, place a pin on the map, and receive a score from 0 to 5,000 using the <A href="/blog/how-loststreet-scoring-works">standard distance formula</A>. Ranked duels use a 60-second timer per round and the Hard difficulty setting.
      </P>
      <P>
        When both guesses are in, the game compares the two round scores. The higher score wins the round, and the other player loses HP equal to the difference.
      </P>
      <DataTable
        headers={['Your round', 'Opponent round', 'Result']}
        rows={[
          ['4,500', '3,200', 'Opponent loses 1,300 HP'],
          ['2,000', '4,900', 'You lose 2,900 HP'],
          ['4,100', '4,100', 'No damage'],
          ['4,950', '0', 'Opponent loses 4,950 HP'],
        ]}
        caption="Damage is always the absolute difference between the two round scores. It is applied to the lower scorer only."
      />
      <P>
        The duel ends the moment either player reaches 0 HP. There is no fixed round count: as long as both players have HP, another location is loaded and the next round begins.
      </P>

      <H2>Why strategy changes</H2>
      <H3>Disasters are the real threat</H3>
      <P>
        Because damage equals the score gap, the biggest swings come from one player having a terrible round while the other has a good one. A round where you misjudge the continent and score a few hundred points, against an opponent who scores 4,000, hands over around 3,500 damage in one go. That is more than two thirds of your total HP.
      </P>
      <P>
        Compare that with the difference between a 4,700 round and a 4,900 round: 200 HP. Trying to squeeze out a perfect pin is worth far less than making sure you never produce a round that is wildly worse than your opponent&apos;s. In duels, a reliable &quot;good enough&quot; guess beats a gamble.
      </P>
      <H3>Commit under pressure</H3>
      <P>
        Sixty seconds is short. The most effective habit is a fixed order of questions: which side of the road, what script is on the signs, what does the vegetation and terrain say, and only then the fine position. The <A href="/guides/geography-clues-guide">geography clues guide</A> turns that order into a checklist.
      </P>
      <H3>Read the damage as a scoreboard</H3>
      <P>
        Your HP bar is a running record of how you are doing relative to your opponent. If you are ahead, a safe, region-level guess protects the lead. If you are behind with plenty of HP, you can afford more daring bets on a distinctive clue, because a modest loss costs you little.
      </P>

      <H2>Matchmaking, step by step</H2>
      <UL>
        <li><strong>Join the queue.</strong> Your current rating is attached to your queue entry. Everyone starts at 1,000.</li>
        <li><strong>Look for a close match.</strong> The game first looks for a waiting player within 100 rating points of yours.</li>
        <li><strong>The range widens.</strong> Every 5 seconds the acceptable gap grows by another 100 points, up to a maximum of 500.</li>
        <li><strong>The bot fallback.</strong> If no human has been matched after 20 seconds, you are paired with a bot whose rating is within about 50 points of yours, so you can start playing instead of waiting.</li>
      </UL>
      <Callout title="About the bots">
        Bot opponents are part of the game, not a secret. They exist so that ranked play is available at any hour, even when few players are online. A bot&apos;s rating is never changed, and a win against one is a real win for you.
      </Callout>

      <H2>Rating and rewards</H2>
      <P>
        When a ranked duel ends, the player with the higher total score is the winner. Winners gain 25 rating points and 20 coins. Losers lose 25 rating points, with a floor of zero. The change is the same whether you beat a stronger or a weaker opponent, which keeps the system easy to understand: each win is worth exactly one loss.
      </P>
      <P>
        Your rating is shown on your profile and drives your position on the <A href="/leaderboard">global leaderboard</A>. Coins can be spent on lifelines in other modes; <A href="/blog/loststreet-coin-economy">the coin guide</A> lists every source and cost.
      </P>

      <H2>The other multiplayer modes</H2>
      <P>
        Not every multiplayer game uses HP. Unranked 1v1 and party lobbies use a simpler survival rule instead.
      </P>
      <UL>
        <li><strong>Five hearts.</strong> Each player starts with five hearts. A round score below 2,500 costs one heart; 2,500 or higher keeps all of them.</li>
        <li><strong>Unranked 1v1</strong> ends as soon as either player runs out of hearts, and does not affect your rating.</li>
        <li><strong>Party lobbies</strong> hold up to 20 players, join by a 6-character code, and include live chat. The host picks the time limit: 15, 30, 60, 90 or 120 seconds, or no limit. A five-second review pause between rounds lets everyone see the results together.</li>
      </UL>

      <H2>A simple plan for your first ten duels</H2>
      <UL>
        <li>Spend the first 15 seconds of every round on country-level clues only.</li>
        <li>Place a rough pin early, then improve it if time remains. A pin on the map is always better than none.</li>
        <li>When you are unsure between two distant places, commit to one rather than splitting the difference.</li>
        <li>After each duel, replay the round you lost the most HP in, and ask which clue you missed.</li>
      </UL>
    </BlogArticle>
  );
}
