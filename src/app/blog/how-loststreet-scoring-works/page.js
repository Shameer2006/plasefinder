import BlogArticle, { articleMetadata, H2, H3, P, UL, Formula, Callout, DataTable, A, Code } from '@/app/components/BlogArticle';

const SLUG = 'how-loststreet-scoring-works';
const TITLE = 'How LostStreet Scoring Works: The Math Behind a 5,000-Point Guess';
const LEDE =
  'Every round ends with a number between 0 and 5,000. Here is the exact formula behind it, what the curve means for your strategy, and why splitting the difference between two guesses is usually a mistake.';

export const metadata = articleMetadata({
  slug: SLUG,
  title: TITLE,
  description:
    'A plain-English breakdown of LostStreet scoring: the distance-to-points formula, a full lookup table, a curve chart, and what the math says about when to commit to a guess.',
  datePublished: '2026-12-26T00:00:00.000Z',
  keywords: ['street view guesser scoring', 'geoguessr score formula', 'how is distance scored', 'loststreet scoring', 'geography game strategy'],
});

const score = (km) => Math.round(5000 * Math.exp(-km / 2000));

function ScoreCurve() {
  const W = 640;
  const H = 300;
  const pad = { l: 58, r: 18, t: 18, b: 46 };
  const maxD = 10000;
  const x = (d) => pad.l + (d / maxD) * (W - pad.l - pad.r);
  const y = (s) => pad.t + (1 - s / 5000) * (H - pad.t - pad.b);

  const pts = [];
  for (let d = 0; d <= maxD; d += 100) pts.push(`${x(d).toFixed(1)},${y(5000 * Math.exp(-d / 2000)).toFixed(1)}`);

  const yTicks = [0, 1000, 2000, 3000, 4000, 5000];
  const xTicks = [0, 2000, 4000, 6000, 8000, 10000];
  const marks = [500, 2000, 5000];

  return (
    <figure style={{ margin: '2rem 0' }}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label="Line chart showing points falling from 5,000 at 0 km to about 410 at 5,000 km and near zero at 10,000 km."
        style={{ width: '100%', height: 'auto', display: 'block', background: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '12px' }}
      >
        {yTicks.map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} stroke="#e5e7eb" strokeWidth="1" />
            <text x={pad.l - 8} y={y(t) + 4} textAnchor="end" fontSize="12" fill="#6b7280">{t.toLocaleString('en-US')}</text>
          </g>
        ))}
        {xTicks.map((t) => (
          <g key={t}>
            <line x1={x(t)} x2={x(t)} y1={H - pad.b} y2={H - pad.b + 5} stroke="#9ca3af" strokeWidth="1" />
            <text x={x(t)} y={H - pad.b + 20} textAnchor="middle" fontSize="12" fill="#6b7280">{t.toLocaleString('en-US')}</text>
          </g>
        ))}
        <text x={(pad.l + W - pad.r) / 2} y={H - 8} textAnchor="middle" fontSize="12" fill="#374151">Distance from the true location (km)</text>
        <text transform={`translate(14 ${(pad.t + H - pad.b) / 2}) rotate(-90)`} textAnchor="middle" fontSize="12" fill="#374151">Points</text>
        <polyline points={pts.join(' ')} fill="none" stroke="#10b981" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
        {marks.map((d) => (
          <g key={d}>
            <circle cx={x(d)} cy={y(score(d))} r="5" fill="#059669" stroke="#fff" strokeWidth="2" />
            <text x={x(d) + 9} y={y(score(d)) - 9} fontSize="12" fontWeight="700" fill="#065f46">
              {d.toLocaleString('en-US')} km → {score(d).toLocaleString('en-US')}
            </text>
          </g>
        ))}
      </svg>
      <figcaption style={{ marginTop: '0.6rem', fontSize: '0.88rem', color: '#6b7280', fontFamily: '"Inter", system-ui, sans-serif' }}>
        The scoring curve for a Street View round. Every point on the line comes from <Code>5000 × e^(−distance / 2000)</Code>.
      </figcaption>
    </figure>
  );
}

const tableDistances = [0, 1, 10, 25, 50, 100, 250, 500, 750, 1000, 1500, 2000, 3000, 5000, 8000, 12000];

const faq = [
  {
    q: 'What is the maximum score for one round?',
    a: 'A single round is worth at most 5,000 points. A five-round Classic game therefore tops out at 25,000.',
  },
  {
    q: 'Is there a "perfect guess" radius in Street View rounds?',
    a: 'No. Street View rounds apply the curve at every distance, so a pin 25 km from the target scores 4,938 rather than a flat 5,000. Only Flag Guesser map rounds use a 25 km full-score zone.',
  },
  {
    q: 'How is distance measured?',
    a: 'LostStreet measures the great-circle distance between your pin and the real location, using the haversine formula, and reports it in kilometres.',
  },
  {
    q: 'How does score turn into XP?',
    a: 'At the end of a game, XP is your total score divided by ten, rounded down. Your level is the square root of (XP ÷ 100), rounded down, plus one.',
  },
];

export default function Page() {
  return (
    <BlogArticle
      slug={SLUG}
      title={TITLE}
      lede={LEDE}
      datePublished="2026-12-26T00:00:00.000Z"
      displayDate="December 26, 2026"
      readTime="9 min read"
      faq={faq}
      related={[
        { href: '/blog/ranked-duels-explained', title: 'Ranked Duels Explained: HP, Damage and Rating' },
        { href: '/guides/how-to-improve-at-geography-games', title: 'How to Improve at Geography Games' },
        { href: '/guides/geography-clues-guide', title: 'The Complete Geography Clues Guide' },
      ]}
    >
      <P>
        Every LostStreet round ends the same way: you drop a pin, the real location appears, and a number between 0 and 5,000 lands on screen. It feels intuitive, close is good and far is bad, but the exact shape of that relationship decides how you should play. Once you know the formula you can make better calls about when to keep investigating and when to commit.
      </P>
      <P>
        This article walks through the scoring rule used in the game&apos;s Street View rounds, shows what it implies in practice, and explains one result that surprises most players: when you are torn between two places, the &quot;safe&quot; pin in the middle is usually the worst choice.
      </P>

      <H2>The formula</H2>
      <P>For a Street View round, the points you earn depend only on the distance <em>d</em> (in kilometres) between your pin and the true location:</P>
      <Formula>points = round( 5000 × e<sup>−d / 2000</sup> )</Formula>
      <P>
        At <em>d</em> = 0 the exponent is zero, so you get the full 5,000. As the distance grows, the score shrinks by the same proportion for every extra 2,000 km. After 2,000 km you keep about 37% of the maximum (1,839 points). After 4,000 km you keep about 13.5% (677 points). After 6,000 km you are down to roughly 5% (249 points). The number 2,000 is the &quot;scale&quot; of the game: it sets how quickly patience for a bad guess runs out.
      </P>
      <P>
        There is no hard cut-off and no bonus zone around the target. Even a pin 25 km away scores 4,938, because the curve is applied smoothly from the very first kilometre.
      </P>

      <H2>Distance to points, at a glance</H2>
      <DataTable
        headers={['Distance off', 'Points', 'Share of maximum']}
        rows={tableDistances.map((d) => {
          const s = score(d);
          return [`${d.toLocaleString('en-US')} km`, s.toLocaleString('en-US'), `${((s / 5000) * 100).toFixed(1)}%`];
        })}
        caption="Calculated directly from the in-game formula and rounded to the nearest point."
      />
      <ScoreCurve />

      <H2>What the curve tells you</H2>
      <H3>1. Small misses are cheap</H3>
      <P>
        A pin 10 km off costs 25 points. At 100 km you still keep 95% of the maximum (4,756 points), and at 250 km you keep 88%. Players often burn the last twenty seconds of a round trying to move a pin from 80 km to 40 km, which is worth roughly 100 points. That time is almost always better spent on a bigger question.
      </P>
      <H3>2. The big question is region, not position</H3>
      <P>
        Compare two typical mistakes. Choosing the right country but the wrong part of it, 400 km away, still earns about 4,094 points. Choosing the wrong continent, 5,000 km away, earns about 410. The gap between those outcomes is more than 3,600 points, which is roughly the difference between a good game and a bad one. Spend your thinking time on confirming the country and the broad region; refine the exact spot only after that.
      </P>
      <H3>3. Each extra stretch of distance hurts less than the last</H3>
      <P>
        Look at what each additional 500 km costs. The first 500 km take away 1,106 points (5,000 to 3,894). The next 500 km take away 861. The next take away 671, and the 500 km after that take away 523. The curve is steepest right next to the target and flattens as you move away. That shape is what makes the hedging question below interesting.
      </P>

      <H2>Should you hedge between two candidates?</H2>
      <P>
        Suppose the clues leave you split between two places and you think each is equally likely. You can pin one of them, or place a pin halfway between to guarantee a mid-sized miss either way. It feels like the cautious option, but the math says otherwise. The scoring curve is steep near zero and flat far away. A pin at the midpoint is guaranteed to land on a medium miss, and a medium miss is still expensive. Pinning one candidate gives you a near-full score half of the time and a long miss the other half, and because the far end of the curve is flat, that long miss hurts less than you might expect. Averaged out, the single pin comes out ahead.
      </P>
      <DataTable
        headers={['Candidates are…', 'Pick one (average)', 'Pin the midpoint']}
        rows={[
          ['1,000 km apart', '4,016', '3,894'],
          ['2,000 km apart', '3,420', '3,033'],
          ['3,000 km apart', '3,058', '2,362'],
          ['4,000 km apart', '2,838', '1,839'],
        ]}
        caption="Expected points when each candidate is equally likely. The pick-one column averages a full-score hit with a miss equal to the gap between the two places."
      />
      <P>
        Picking one wins every time, and the further apart the candidates are, the bigger the advantage. The practical rule is simple: if your doubt is between two distinct places, commit to the one with even a slight edge.
      </P>
      <Callout title="One important exception">
        This rule is about two separate candidate places. If your uncertainty is spread across one large region, for example somewhere in a big steppe country, the best pin is in the densest part of that region, where roads and coverage are concentrated, rather than at its exact geometric centre.
      </Callout>

      <H2>How scoring differs by mode</H2>
      <UL>
        <li><strong>Classic, Endless and Daily Challenge:</strong> single-player Street View rounds use the curve above. A five-round Classic game is worth at most 25,000 points.</li>
        <li><strong>Choice-based rounds:</strong> when you answer by picking from options instead of placing a pin, the round is all-or-nothing: 5,000 for the correct answer, 0 for a wrong one.</li>
        <li><strong>Flag Guesser (map rounds):</strong> uses the same curve, with one difference. A pin within 25 km of the target earns the full 5,000.</li>
        <li><strong>Ranked duels:</strong> the round scores are not added up. Instead, the <em>difference</em> between the two scores becomes damage. See our guide to <A href="/blog/ranked-duels-explained">ranked duels, HP and rating</A>.</li>
        <li><strong>Unranked 1v1 and party games:</strong> a round scoring below 2,500 costs one of your five hearts. The same article covers these rules.</li>
      </UL>

      <H2>From points to XP and levels</H2>
      <P>
        When a game finishes, your XP gain is your total score divided by ten, rounded down. Your level is then <Code>floor( √(XP ÷ 100) ) + 1</Code>. Because of the square root, early levels arrive quickly and later levels need much more play.
      </P>
      <DataTable
        headers={['Level', 'Total XP needed', 'Equivalent total score']}
        rows={[
          ['2', '100', '1,000'],
          ['5', '1,600', '16,000'],
          ['10', '8,100', '81,000'],
          ['20', '36,100', '361,000'],
          ['30', '84,100', '841,000'],
        ]}
        caption="A strong 20,000-point Classic game is worth 2,000 XP."
      />

      <H2>Five takeaways for your next game</H2>
      <UL>
        <li><strong>Lock in the continent first.</strong> That is where thousands of points are won or lost.</li>
        <li><strong>Do not polish forever.</strong> Moving a pin 10 km is worth about 25 points.</li>
        <li><strong>Commit instead of hedging</strong> when two distant places are in the running.</li>
        <li><strong>In a huge country, aim for the busy part,</strong> not the empty middle.</li>
        <li><strong>Use the timer for the hard question,</strong> not the easy refinements. The clue guides cover the hard questions: start with <A href="/guides/geography-clues-guide">the geography clues guide</A>.</li>
      </UL>
    </BlogArticle>
  );
}
