import "./globals.css";
import { AuthProvider } from "@/lib/AuthContext";
import { ToastProvider } from "@/app/components/Toast";
import { GameToastProvider } from "@/app/components/GameToast";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Analytics } from "@vercel/analytics/next";
import Script from "next/script";
import SiteShell from "@/app/components/SiteShell";
import CookieConsentBanner from "@/app/components/CookieConsentBanner";
import PlaygamaBridgeInit from "@/app/components/PlaygamaBridgeInit";
import { Outfit, Oswald } from "next/font/google";

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["300", "400", "600", "700", "800"],
  display: "swap",
  variable: "--font-outfit",
  adjustFontFallback: true,
  preload: true,
});

const oswald = Oswald({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  display: "swap",
  variable: "--font-oswald",
  adjustFontFallback: true,
  preload: true,
});

export const metadata = {
  title: "LostStreet — Free Street View Geography Game & Map Quiz",
  description: "Play the free GeoGuessr alternative! Drop onto 780,000+ real streets, spot clues, play Flag Guesser & 1v1 duels — no signup.",
  metadataBase: new URL("https://www.loststreet.online"),
  alternates: {
    canonical: "/",
  },
  keywords: [
    "loststreet", "street view guesser", "lost street", "loststreet game", "loststreet online", "play loststreet", "free street view guesser", "street view guesser game", "street view geography guesser", "google street view guesser",
    "world detective game", "free geography guessing game", "street view guessing game", "guess the location game", "guess the country game online", "panorama guessing game", "world geography game online", "guess where game", "random street view game", "location guessing game free",
    "play geography game online free", "play street view game", "online map guessing game", "play world map game", "geography quiz game online", "free online geography game", "multiplayer geography game", "geography game no download",
    "game where you guess your location", "game to guess country from street view", "spawn random location guess game", "AI hint geography game", "blur mode guessing game", "guess the city from photo game", "street view geography quiz", "explore random places online game", "virtual travel guessing game", "daily geography guessing game", "geography challenge game online",
    "geography learning game online", "fun way to learn world map", "educational geography game free", "geography practice game", "learn countries game online", "map skills game online", "geography trivia game free",
    "geography game for mobile", "browser based geography game", "no download geography game", "free to play map game", "lightweight geography web game", "bollard recognition game", "license plate geography quiz", "360 panorama location guesser"
  ],
  openGraph: {
    title: "LostStreet — Fun Free World Detective Game",
    description: "Drop onto random streets around the world! Spot funny clues, guess the country, and duel friends in 1v1 matches. 100% free with no sign-up required.",
    url: "https://www.loststreet.online",
    siteName: "LostStreet",
    type: "website",
    images: [{ url: "/og-image.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "LostStreet — Fun Free World Detective Game",
    description: "Travel the whole planet from your couch! Guess random streets, challenge friends in 1v1 duels, and explore 780,000+ real locations for free.",
    images: ["/og-image.png"],
  },
  icons: {
    icon: [
      { url: '/logo-3d-square.png?v=3' },
      { url: '/icon.png?v=3', sizes: '48x48', type: 'image/png' },
      { url: '/icon.png?v=3', sizes: '96x96', type: 'image/png' },
      { url: '/icon.png?v=3', sizes: '192x192', type: 'image/png' },
      { url: '/icon.png?v=3', sizes: '512x512', type: 'image/png' },
    ],
    shortcut: '/logo-3d-square.png?v=3',
    apple: '/apple-touch-icon.png?v=3'
  },
  verification: {
    google: "google28b6dbf4d718a7b0",
  },
  other: {
    "google-adsense-account": "ca-pub-1006713173738488",
  },
  manifest: "/manifest.json",
};

export const viewport = {
  themeColor: "#0a0d1a",
  width: "device-width",
  initialScale: 1.0,
  maximumScale: 5.0,
  userScalable: true,
  viewportFit: "cover",
};

const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "LostStreet",
    "alternateName": ["Lost Street", "LostStreet Game", "LostStreet World Detective", "Street View Guesser Game"],
    "url": "https://www.loststreet.online",
    "description": "A fun and free world detective game with 780,000+ real street view locations. Travel the planet from home, spot funny clues, guess where you are, and duel friends in real-time 1v1 battles.",
    "applicationCategory": "GameApplication",
    "applicationSubCategory": "Geography Game",
    "genre": ["Geography Game", "Trivia Game", "Educational Game", "Strategy Game"],
    "inLanguage": "en",
    "isAccessibleForFree": true,
    "operatingSystem": "Web",
    "browserRequirements": "Requires a modern web browser",
    "featureList": [
      "780,000+ hand-picked street view locations across 120+ countries and territories",
      "Real-time 1v1 ELO multiplayer duels",
      "Private party room codes to play together with friends",
      "Daily login streak rewards and 3D Gold Coins",
      "World Flag quiz mode",
      "Helpful power-ups including 50/50 and smart clues"
    ],
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "USD"
    }
  },
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "LostStreet",
    "alternateName": ["Lost Street", "LostStreet Game", "LostStreet Online", "LostStreet World Detective Game"],
    "url": "https://www.loststreet.online",
    "potentialAction": {
      "@type": "SearchAction",
      "target": "https://www.loststreet.online/guides?q={search_term_string}",
      "query-input": "required name=search_term_string"
    }
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": "What is LostStreet?",
        "acceptedAnswer": { "@type": "Answer", "text": "LostStreet is a fun, free online world detective game. You are dropped onto a random street anywhere in the world and use visual clues to guess where you are on the map." }
      },
      {
        "@type": "Question",
        "name": "Is LostStreet free to play?",
        "acceptedAnswer": { "@type": "Answer", "text": "Yes! LostStreet is 100% free with no subscriptions, no daily limits, and no credit card required. You can play right away in your browser." }
      },
      {
        "@type": "Question",
        "name": "How do you guess the location in LostStreet?",
        "acceptedAnswer": { "@type": "Answer", "text": "Look around in 360 degrees for clues like road signs, language on buildings, which side of the road cars drive on, license plates, and nature. Then click on the map to make your guess!" }
      },
      {
        "@type": "Question",
        "name": "Can I play LostStreet with friends?",
        "acceptedAnswer": { "@type": "Answer", "text": "Yes! You can play real-time 1v1 duels against players worldwide or create private party rooms to play with up to 20 friends." }
      },
      {
        "@type": "Question",
        "name": "What is the daily challenge in LostStreet?",
        "acceptedAnswer": { "@type": "Answer", "text": "The LostStreet daily challenge is a daily round where players test their street view guessing skills, track consecutive play streaks, and climb the global leaderboards." }
      }
    ]
  },
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "LostStreet",
    "url": "https://www.loststreet.online",
    "logo": "https://www.loststreet.online/icon.png",
    "sameAs": [
      "https://www.reddit.com/r/LostStreet",
      "https://www.instagram.com/loststreet.co"
    ]
  },
  {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "name": "LostStreet Main Navigation",
    "itemListElement": [
      {
        "@type": "SiteNavigationElement",
        "position": 1,
        "name": "Flag Guesser",
        "description": "Test your knowledge of world flags in LostStreet's free flag quiz with 196 national flags.",
        "url": "https://www.loststreet.online/flag-guesser"
      },
      {
        "@type": "SiteNavigationElement",
        "position": 2,
        "name": "Outline Guesser",
        "description": "Identify 166 world countries by their vector border silhouette in LostStreet's free Country Outline Quiz.",
        "url": "https://www.loststreet.online/outline-guesser"
      },
      {
        "@type": "SiteNavigationElement",
        "position": 3,
        "name": "Guides & Strategy",
        "description": "Master street view meta clues, camera generations, road markings, and bollards with pro geography guides.",
        "url": "https://www.loststreet.online/guides"
      },
      {
        "@type": "SiteNavigationElement",
        "position": 4,
        "name": "Leaderboard",
        "description": "View top-ranked street view guesser players on the official LostStreet leaderboard and track competitive ELO.",
        "url": "https://www.loststreet.online/leaderboard"
      },
      {
        "@type": "SiteNavigationElement",
        "position": 5,
        "name": "About Us",
        "description": "Learn about LostStreet — the premier free street view guesser game featuring 780,000+ locations.",
        "url": "https://www.loststreet.online/about"
      },
      {
        "@type": "SiteNavigationElement",
        "position": 6,
        "name": "Community",
        "description": "Connect with the global LostStreet geography community on Reddit and Instagram to share tips and duel.",
        "url": "https://www.loststreet.online/community"
      },
      {
        "@type": "SiteNavigationElement",
        "position": 7,
        "name": "Contact Us",
        "description": "Contact the LostStreet team for player support, feature suggestions, and partnership inquiries.",
        "url": "https://www.loststreet.online/contact"
      }
    ]
  }
];

// GA4 Measurement ID (G-DCGEKHZZHL) is loaded directly via gtag.js below,
// alongside GTM (GTM-5HMDH2F4) and Google Consent Mode v2.

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${outfit.variable} ${oswald.variable}`} suppressHydrationWarning>
      <head>
        {/* Playgama Bridge SDK must be the first script in <head> */}
        {/* eslint-disable-next-line @next/next/no-sync-scripts */}
        <script src="https://bridge.playgama.com/v2/stable/playgama-bridge.js"></script>
        <meta name="theme-color" content="#0a0a0a" />
        <meta name="msvalidate.01" content="3B92B95C23615C35821E1600A4267ABE" />
        {/* hreflang removed — single-language site; was causing conflicts on all sub-pages */}
        <meta name="geo.region" content="001" />
        <meta name="geo.placename" content="Worldwide" />
        <link rel="manifest" href="/manifest.json" />
        
        {/* Resource Hints for Third Parties */}
        <link rel="preconnect" href="https://www.googletagmanager.com" />
        <link rel="preconnect" href="https://pagead2.googlesyndication.com" />
        <link rel="preconnect" href="https://maps.googleapis.com" />
        <link rel="preconnect" href="https://maps.gstatic.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://www.clarity.ms" />
        <link rel="dns-prefetch" href="https://www.google-analytics.com" />

        {/* Google Consent Mode v2 Default (Deny until user accepts) */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('consent', 'default', {
                'ad_storage': 'denied',
                'ad_user_data': 'denied',
                'ad_personalization': 'denied',
                'analytics_storage': 'denied',
                'wait_for_update': 500
              });
            `,
          }}
        />
        {/* Google Analytics 4 (G-DCGEKHZZHL) in <head> for instant tag detection */}
        {/* eslint-disable-next-line @next/next/next-script-for-ga */}
        <script async src="https://www.googletagmanager.com/gtag/js?id=G-DCGEKHZZHL"></script>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){window.dataLayer.push(arguments);}
              window.gtag = window.gtag || gtag;
              gtag('js', new Date());
              gtag('config', 'G-DCGEKHZZHL');
            `,
          }}
        />
        {/* JSON-LD structured data */}
        {jsonLd.map((schema, i) => (
          <script
            key={i}
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
          />
        ))}
        {/* AdSense script is loaded once in the body below — removed duplicate from head */}
      </head>
      <body suppressHydrationWarning={true}>
        {/* GTM noscript fallback */}
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-5HMDH2F4"
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          ></iframe>
        </noscript>

        <a href="#main-content" className="skip-link">Skip to main content</a>
        <AuthProvider>
          <ToastProvider>
            <GameToastProvider>
              <SiteShell>{children}</SiteShell>
              <CookieConsentBanner />
              <PlaygamaBridgeInit />
            </GameToastProvider>
          </ToastProvider>
        </AuthProvider>
        <SpeedInsights />
        <Analytics />


        {/* GTM — afterInteractive prevents SSR/client script-order mismatch */}
        <Script
          id="gtm-script"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','GTM-5HMDH2F4');`,
          }}
        />

        {/* Microsoft Clarity — lazyOnload to prioritize user interaction */}
        <Script
          id="microsoft-clarity"
          strategy="lazyOnload"
          dangerouslySetInnerHTML={{
            __html: `
              (function(c,l,a,r,i,t,y){
                  c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
                  t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
                  y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
              })(window, document, "clarity", "script", "xzld5hwny4");
            `,
          }}
        />

        {/* Google AdSense Verification & Auto Ads */}
        <Script
          id="google-adsense"
          strategy="lazyOnload"
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1006713173738488"
          crossOrigin="anonymous"
        />
      </body>
    </html>
  );
}
