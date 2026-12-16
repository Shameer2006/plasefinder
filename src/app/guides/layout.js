export const metadata = {
  title: "Street View & Geography Strategy Guides | LostStreet",
  description: "Master Street View meta clues, bollards, camera generations, utility poles, and flag identification with LostStreet's free pro geography guides.",
  alternates: { canonical: "https://www.loststreet.online/guides" },
  openGraph: {
    title: "Street View & Geography Strategy Guides | LostStreet",
    description: "Master Street View meta clues, bollards, camera generations, utility poles, and flag identification with LostStreet's free pro geography guides.",
    url: "https://www.loststreet.online/guides",
    type: "website",
    images: [{ url: "/og-image.png", width: 1200, height: 630 }],
  },
};

export default function GuidesLayout({ children }) {
  return children;
}
