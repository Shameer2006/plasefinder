export const metadata = {
  title: "Global Leaderboard & ELO Rankings | LostStreet",
  description: "See the top-ranked geography players on LostStreet's global ELO leaderboard. Track competitive 1v1 duel ratings, win streaks, and top scores.",
  alternates: { canonical: "https://www.loststreet.online/leaderboard" },
  openGraph: {
    title: "Global Leaderboard & ELO Rankings | LostStreet",
    description: "See the top-ranked geography players on LostStreet's global ELO leaderboard. Track competitive 1v1 duel ratings, win streaks, and top scores.",
    url: "https://www.loststreet.online/leaderboard",
    type: "website",
    images: [{ url: "/og-image.png", width: 1200, height: 630 }],
  },
};

export default function LeaderboardLayout({ children }) {
  return children;
}
