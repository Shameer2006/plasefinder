'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';

/**
 * Illustrated world-map home hero. Each mode is a pin placed on a continent.
 * All behaviour is passed in from the home page so the existing mode wiring
 * (login gating, difficulty picker, matchmaking, etc.) is untouched.
 */

const ICONS = {
  flag: (
    <>
      <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
      <line x1="4" y1="22" x2="4" y2="15" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="10" />
      <line x1="2" y1="12" x2="22" y2="12" />
      <path d="M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20" />
    </>
  ),
  street: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <circle cx="8.5" cy="8.5" r="1.5" />
      <polyline points="21 15 16 10 5 21" />
    </>
  ),
  people: (
    <>
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
    </>
  ),
  trophy: (
    <>
      <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16" />
      <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
      <path d="M18 2H6v7a6 6 0 0 0 12 0V2z" />
    </>
  ),
  star: <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />,
  party: (
    <>
      <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="8.5" cy="7" r="4" />
      <line x1="20" y1="8" x2="20" y2="14" />
      <line x1="23" y1="11" x2="17" y2="11" />
    </>
  ),
  book: (
    <>
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
    </>
  ),
  gear: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h0a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h0a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v0a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </>
  ),
  help: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3M12 17h.01" />
    </>
  ),
  home: <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM9 22V12h6v10" />,
  chat: <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />,
  info: (
    <>
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="16" x2="12" y2="12" />
      <line x1="12" y1="8" x2="12.01" y2="8" />
    </>
  ),
};

const Icon = ({ name, size = 22 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {ICONS[name]}
  </svg>
);

// Continents: simplified hand-drawn shapes on a 1000 x 520 canvas.
const CONTINENTS = [
  { id: 'na', fill: '#58c26a', dark: '#3c9a4e', d: 'M62 92 L96 60 L150 46 L206 50 L232 36 L290 44 L322 66 L340 100 L316 112 L300 140 L270 160 L282 184 L262 206 L286 232 L270 244 L246 232 L222 206 L190 192 L160 170 L128 150 L96 138 L72 118Z' },
  { id: 'gl', fill: '#8fd9a0', dark: '#6cbb80', d: 'M350 24 L400 16 L424 34 L396 70 L366 62Z' },
  { id: 'sa', fill: '#ff9a3c', dark: '#e07a1c', d: 'M262 262 L300 254 L340 270 L372 296 L366 330 L340 360 L324 404 L308 452 L296 484 L286 450 L276 396 L262 340 L248 296Z' },
  { id: 'eu', fill: '#4f9bff', dark: '#2f78e0', d: 'M452 120 L470 84 L506 66 L540 60 L572 72 L592 92 L584 120 L596 140 L566 158 L540 150 L520 168 L492 160 L470 150Z' },
  { id: 'sc', fill: '#4f9bff', dark: '#2f78e0', d: 'M520 40 L548 28 L572 46 L550 64Z' },
  { id: 'af', fill: '#ffd23f', dark: '#e0b11c', d: 'M470 196 L520 178 L570 184 L610 206 L636 214 L622 256 L600 290 L592 332 L572 372 L548 408 L526 400 L512 360 L500 316 L482 272 L456 244 L450 218Z' },
  { id: 'mg', fill: '#ffd23f', dark: '#e0b11c', d: 'M642 330 L656 322 L658 360 L646 368Z' },
  { id: 'as', fill: '#ff5c5c', dark: '#dc3c3c', d: 'M606 78 L660 52 L730 40 L810 38 L890 56 L940 92 L930 132 L900 160 L880 196 L846 210 L822 190 L800 226 L772 250 L744 232 L720 200 L690 210 L660 186 L630 190 L612 150 L600 110Z' },
  { id: 'oc', fill: '#a76bff', dark: '#8647e0', d: 'M786 338 L840 322 L896 330 L934 350 L918 388 L878 410 L830 408 L796 382Z' },
  { id: 'nz', fill: '#a76bff', dark: '#8647e0', d: 'M950 410 L964 400 L968 430 L954 438Z' },
];

// Pin positions are percentages of the map box (x, y).
const PINS = [
  { key: 'flag', label: 'Flag Guesser', sub: 'Name the flag', icon: 'flag', color: '#22b36b', x: 21, y: 30 },
  { key: 'outline', label: 'Outline Quiz', sub: 'Spot the shape', icon: 'globe', color: '#2f7cf6', x: 54, y: 27 },
  { key: 'single', label: 'Singleplayer', sub: 'Street View rounds', icon: 'street', color: '#ef4444', x: 80, y: 33 },
  { key: 'multi', label: 'Multiplayer', sub: 'Duels and matches', icon: 'people', color: '#f97316', x: 31, y: 70 },
  { key: 'daily', label: 'Daily Challenge', sub: 'New every day', icon: 'trophy', color: '#e6a400', x: 54, y: 62 },
  { key: 'endless', label: 'Endless Mode', sub: 'Keep the streak', icon: 'star', color: '#8b5cf6', x: 84, y: 71 },
];

const HOTSPOTS = {
  flag: { left: 26.52, top: 18.42, width: 10.14, height: 16.05 },
  outline: { left: 52.81, top: 13.67, width: 12.48, height: 16.05 },
  single: { left: 77.22, top: 17.91, width: 11.7, height: 16.05 },
  multi: { left: 32.76, top: 44.22, width: 10.92, height: 16.05 },
  daily: { left: 56.01, top: 41.01, width: 10.92, height: 16.05 },
  endless: { left: 87.13, top: 50.0, width: 10.92, height: 16.05 },
};

export default function WorldMapHero({
  handlers, playedToday, streak, isQueuing, stats, onSettings, notificationsPanel,
}) {
  const [hover, setHover] = useState(null);
  const act = {
    flag: handlers.onFlagGuesser,
    outline: handlers.onOutlineQuiz,
    single: handlers.onSingleplayer,
    multi: isQueuing ? handlers.cancelMatchmaking : handlers.onFindMatchClick,
    daily: handlers.onDailyChallenge,
    endless: handlers.onEndlessMode,
  };
  const pinSub = (p) => {
    if (p.key === 'daily') return playedToday ? 'Played today' : (streak > 0 ? `${streak} day streak` : p.sub);
    if (p.key === 'multi' && isQueuing) return 'Searching... tap to cancel';
    return p.sub;
  };
  const pinDisabled = (p) => p.key === 'daily' && playedToday;

  return (
    <div className="wmh-root">
      <style>{CSS}</style>

      {/* Sky, clouds, ocean */}
      <div className="wmh-sky" aria-hidden="true">
        <span className="wmh-cloud" style={{ top: '8%', left: '6%', width: 120 }} />
        <span className="wmh-cloud" style={{ top: '16%', left: '64%', width: 150 }} />
        <span className="wmh-cloud" style={{ top: '60%', left: '2%', width: 100 }} />
      </div>

      {/* Illustrated artwork hero (tablet / desktop). Pins are invisible hotspots over the artwork. */}
      <div className="imh">
        <div className="imh-stage">
          <Image src="/home-hero-map.webp" alt="Illustrated world map with the LostStreet mascot. Choose a game mode from the pins." width={1282} height={779} priority sizes="(max-width: 1320px) 100vw, 1282px" className="imh-art" />
          <h1 className="sr-only">LostStreet: explore the world one guess at a time</h1>
          {PINS.map((p) => (
            <button
              key={p.key}
              type="button"
              className={`imh-hot${pinDisabled(p) ? ' is-disabled' : ''}`}
              style={{ left: `${HOTSPOTS[p.key].left}%`, top: `${HOTSPOTS[p.key].top}%`, width: `${HOTSPOTS[p.key].width}%`, height: `${HOTSPOTS[p.key].height}%` }}
              onClick={pinDisabled(p) ? undefined : act[p.key]}
              aria-disabled={pinDisabled(p) || undefined}
              aria-label={`${p.label}: ${pinSub(p)}`}
              title={`${p.label} - ${pinSub(p)}`}
            />
          ))}
          <div className="imh-stats" role="group" aria-label="Quick stats">
            <div className="imh-stats-title"><Icon name="star" size={18} />Quick Stats</div>
            <div className="imh-row"><span>Games Played</span><b>{stats.gamesPlayed}</b></div>
            <div className="imh-row"><span>Day Streak</span><b>{stats.streak}</b></div>
            <div className="imh-row"><span>Coins</span><b>{stats.coins}</b></div>
          </div>
          <button type="button" className="imh-hot imh-hot-sm" style={{ left: '3.6%', top: '83%', width: '8.6%', height: '6.2%' }} onClick={onSettings} aria-label="Settings" title="Settings" />
          <Link href="/guides" className="imh-hot imh-hot-sm" style={{ left: '13%', top: '83%', width: '8.6%', height: '6.2%' }} aria-label="Help" title="Help" />
        </div>
        <div className="wmh-extras imh-extras">
          <button type="button" onClick={handlers.onCreateParty}><Icon name="party" size={18} />Create Party</button>
          <button type="button" onClick={handlers.onJoinParty}><Icon name="people" size={18} />Join Party</button>
          <button type="button" onClick={handlers.onLeaderboard}><Icon name="trophy" size={18} />Leaderboard</button>
          <button type="button" onClick={handlers.onGuides}><Icon name="book" size={18} />Guides</button>
        </div>
      </div>

      <div className="wmh-inner wmh-phone">
        {/* Title board + mascot */}
        <div className="wmh-title-row">
          <div className="wmh-mascot">
            <Image src="/cheerful-mascot.png" alt="LostStreet explorer mascot" width={260} height={260} priority sizes="(max-width: 700px) 110px, 190px" />
          </div>
          <div className="wmh-sign">
            <h1>LostStreet</h1>
            <p>Explore the World One Guess at a Time!</p>
          </div>
        </div>

        {/* Map with pins (desktop / tablet) */}
        <div className="wmh-map" role="group" aria-label="Choose a game mode on the world map">
          <svg viewBox="0 0 1000 520" className="wmh-svg" aria-hidden="true" focusable="false">
            <defs>
              <linearGradient id="wmh-ocean" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#bfe6ff" />
                <stop offset="1" stopColor="#8ccfff" />
              </linearGradient>
            </defs>
            <rect x="0" y="0" width="1000" height="520" fill="url(#wmh-ocean)" />
            {[...Array(9)].map((_, i) => (
              <line key={`v${i}`} x1={100 + i * 100} y1="0" x2={100 + i * 100} y2="520" stroke="#ffffff" strokeOpacity="0.28" strokeWidth="1.5" strokeDasharray="3 9" />
            ))}
            {[...Array(4)].map((_, i) => (
              <line key={`h${i}`} x1="0" y1={104 + i * 104} x2="1000" y2={104 + i * 104} stroke="#ffffff" strokeOpacity="0.28" strokeWidth="1.5" strokeDasharray="3 9" />
            ))}
            {CONTINENTS.map((c) => (
              <g key={c.id}>
                <path d={c.d} fill={c.dark} transform="translate(0 8)" />
                <path d={c.d} fill={c.fill} stroke="#ffffff" strokeWidth="5" strokeLinejoin="round" />
              </g>
            ))}
          </svg>

          {PINS.map((p) => (
            <button
              key={p.key}
              type="button"
              className={`wmh-pin${hover === p.key ? ' is-hover' : ''}${pinDisabled(p) ? ' is-disabled' : ''}`}
              style={{ left: `${p.x}%`, top: `${p.y}%`, '--pin': p.color }}
              onClick={pinDisabled(p) ? undefined : act[p.key]}
              aria-disabled={pinDisabled(p) || undefined}
              onMouseEnter={() => setHover(p.key)}
              onMouseLeave={() => setHover(null)}
              onFocus={() => setHover(p.key)}
              onBlur={() => setHover(null)}
              aria-label={`${p.label}: ${pinSub(p)}`}
            >
              <span className="wmh-pin-bubble"><Icon name={p.icon} /></span>
              <span className="wmh-pin-label">{p.label}</span>
              <span className="wmh-pin-sub">{pinSub(p)}</span>
            </button>
          ))}
        </div>

        {/* Mobile-first grid of the same six modes */}
        <div className="wmh-grid" aria-label="Game modes">
          {PINS.map((p) => (
            <button
              key={p.key}
              type="button"
              className={`wmh-card${pinDisabled(p) ? ' is-disabled' : ''}`}
              style={{ '--pin': p.color }}
              onClick={pinDisabled(p) ? undefined : act[p.key]}
              aria-disabled={pinDisabled(p) || undefined}
            >
              <span className="wmh-pin-bubble"><Icon name={p.icon} size={20} /></span>
              <span className="wmh-card-text">
                <strong>{p.label}</strong>
                <small>{pinSub(p)}</small>
              </span>
            </button>
          ))}
        </div>

        {/* Quick stats + extra modes + banner */}
        <div className="wmh-bottom">
          <div className="wmh-stats" aria-label="Quick stats">
            <h2>Quick Stats</h2>
            <dl>
              <div><dt>Games Played</dt><dd>{stats.gamesPlayed}</dd></div>
              <div><dt>Day Streak</dt><dd>{stats.streak}</dd></div>
              <div><dt>Coins</dt><dd>{stats.coins}</dd></div>
            </dl>
          </div>

          <div className="wmh-banner">
            <span className="wmh-banner-pin"><Icon name="globe" size={22} /></span>
            <div>
              <strong>Ready to explore?</strong>
              <span>Choose a mode from the world map!</span>
            </div>
          </div>

          <div className="wmh-extras">
            <button type="button" onClick={handlers.onCreateParty}><Icon name="party" size={18} />Create Party</button>
            <button type="button" onClick={handlers.onJoinParty}><Icon name="people" size={18} />Join Party</button>
            <button type="button" onClick={handlers.onLeaderboard}><Icon name="trophy" size={18} />Leaderboard</button>
            <button type="button" onClick={handlers.onGuides}><Icon name="book" size={18} />Guides</button>
            <button type="button" onClick={onSettings}><Icon name="gear" size={18} />Settings</button>
            <Link href="/guides"><Icon name="help" size={18} />Help</Link>
          </div>
        </div>
      </div>

      {notificationsPanel}

      {/* Mobile bottom navigation */}
      <nav className="wmh-bottom-nav" aria-label="Quick navigation">
        <Link href="/" aria-current="page"><Icon name="home" size={20} />Home</Link>
        <button type="button" onClick={handlers.onLeaderboard}><Icon name="trophy" size={20} />Leaderboard</button>
        <Link href="/about"><Icon name="info" size={20} />About</Link>
        <Link href="/community"><Icon name="chat" size={20} />Community</Link>
      </nav>
    </div>
  );
}

const CSS = `
.wmh-root{position:relative;z-index:2;width:100%;min-height:100dvh;padding:68px clamp(12px,3vw,40px) 28px;color:#173050;
  background:linear-gradient(180deg,#8fd3ff 0%,#c9ecff 55%,#e9f7ff 100%);overflow:hidden;font-family:"Outfit",system-ui,sans-serif}
.wmh-sky{position:absolute;inset:0;pointer-events:none}
.wmh-cloud{position:absolute;height:38px;background:#fff;border-radius:40px;opacity:.85;box-shadow:30px -12px 0 -4px #fff,64px 2px 0 -2px #fff}
.wmh-inner{position:relative;max-width:1180px;margin:0 auto;display:flex;flex-direction:column;gap:14px}
.wmh-title-row{display:flex;align-items:center;gap:clamp(8px,2vw,22px);min-height:100px}
.wmh-mascot{flex:0 0 auto;width:clamp(96px,11vw,150px);filter:drop-shadow(0 10px 14px rgba(20,50,90,.35))}
.wmh-mascot img{width:100%;height:auto;display:block}
.wmh-sign{background:#fff7e0;border:3px solid #c9a15a;border-radius:14px;padding:12px clamp(14px,3vw,34px);box-shadow:0 6px 0 #b98a3e,0 14px 24px rgba(20,50,90,.25);transform:rotate(-1.2deg);max-width:560px}
.wmh-sign h1{margin:0;font-size:clamp(1.5rem,4vw,2.6rem);line-height:1.05;font-weight:900;color:#c62f2f;letter-spacing:.01em}
.wmh-sign p{margin:4px 0 0;font-size:clamp(.85rem,1.8vw,1.15rem);font-weight:700;color:#5a3d12}
.wmh-map{position:relative;aspect-ratio:1000/520;border-radius:32px;overflow:visible;box-shadow:0 16px 40px rgba(20,60,110,.35);border:4px solid #fff;background:#8ccfff;margin:0 auto;width:min(100%,calc((100dvh - 230px)*1.92))}
.wmh-svg{border-radius:28px}
.wmh-svg{position:absolute;inset:0;width:100%;height:100%;display:block}
.wmh-pin{position:absolute;transform:translate(-50%,-100%);display:flex;flex-direction:column;align-items:center;gap:3px;background:none;border:0;padding:0;cursor:pointer;color:#173050;font:inherit;min-width:44px;min-height:44px;transition:transform .2s cubic-bezier(.34,1.56,.64,1)}
.wmh-pin:hover,.wmh-pin.is-hover,.wmh-pin:focus-visible{transform:translate(-50%,-108%) scale(1.06);outline:none}
.wmh-pin:focus-visible .wmh-pin-bubble{outline:3px solid #173050;outline-offset:3px}
.wmh-pin-bubble{display:inline-flex;align-items:center;justify-content:center;width:46px;height:46px;border-radius:50% 50% 50% 8%;transform:rotate(-45deg);background:var(--pin);color:#fff;border:3px solid #fff;box-shadow:0 6px 12px rgba(0,0,0,.3);flex:0 0 auto}
.wmh-pin-bubble svg{transform:rotate(45deg)}
.wmh-pin-label{background:#fff;border-radius:10px;padding:3px 10px;font-weight:800;font-size:clamp(.7rem,1.2vw,.92rem);white-space:nowrap;box-shadow:0 3px 8px rgba(0,0,0,.2);border:2px solid var(--pin)}
.wmh-pin-sub{font-size:clamp(.6rem,.95vw,.74rem);font-weight:700;color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.6);white-space:nowrap}
.wmh-pin.is-disabled,.wmh-card.is-disabled{opacity:.7;cursor:not-allowed}
.wmh-grid{display:none}
.wmh-bottom{display:grid;grid-template-columns:260px 1fr;grid-template-areas:"stats banner" "stats extras";gap:12px 16px;align-items:stretch}
.wmh-stats{grid-area:stats;background:#173a73;color:#fff;border-radius:18px;padding:14px 18px;box-shadow:0 8px 20px rgba(10,30,70,.35)}
.wmh-stats h2{margin:0 0 8px;font-size:1rem;font-weight:800;color:#ffd23f}
.wmh-stats dl{margin:0;display:grid;gap:6px}
.wmh-stats dl div{display:flex;justify-content:space-between;gap:10px;font-weight:600;font-size:.9rem}
.wmh-stats dd{margin:0;font-weight:900}
.wmh-banner{grid-area:banner;display:flex;align-items:center;gap:12px;background:#fff;border-radius:18px;padding:12px 18px;box-shadow:0 8px 20px rgba(10,30,70,.2)}
.wmh-banner strong{display:block;font-size:1.05rem;font-weight:900}
.wmh-banner span{font-size:.9rem;font-weight:600;color:#44628a}
.wmh-banner-pin{width:40px;height:40px;border-radius:50%;background:#2f7cf6;color:#fff;display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto}
.wmh-banner-pin+div span{display:block}
.wmh-extras{grid-area:extras;display:flex;flex-wrap:wrap;gap:8px}
.wmh-extras button,.wmh-extras a{display:inline-flex;align-items:center;gap:7px;min-height:44px;padding:8px 16px;border-radius:14px;border:0;background:#173a73;color:#fff;font:inherit;font-weight:800;font-size:.88rem;text-decoration:none;cursor:pointer;box-shadow:0 4px 0 #0e2552}
.wmh-extras button:hover,.wmh-extras a:hover{background:#1f4c99}
.wmh-bottom-nav{display:none}
@media (max-width:700px){
  .wmh-root{padding:68px 12px 92px}
  .wmh-title-row{min-height:0}
  .wmh-map{display:none}
  .wmh-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
  .wmh-card{display:flex;align-items:center;gap:10px;min-height:64px;padding:10px;border-radius:16px;border:3px solid var(--pin);background:#fff;color:#173050;font:inherit;text-align:left;cursor:pointer;box-shadow:0 5px 0 rgba(23,48,80,.18)}
  .wmh-card .wmh-pin-bubble{width:38px;height:38px}
  .wmh-card-text{display:flex;flex-direction:column;min-width:0}
  .wmh-card-text strong{font-size:.86rem;font-weight:900;line-height:1.15}
  .wmh-card-text small{font-size:.68rem;font-weight:700;color:#5a7396}
  .wmh-bottom{grid-template-columns:1fr;grid-template-areas:"banner" "stats" "extras"}
  .wmh-extras button,.wmh-extras a{flex:1 1 44%;justify-content:center;padding:8px 10px}
  .wmh-bottom-nav{display:flex;position:fixed;left:10px;right:10px;bottom:10px;z-index:30;background:#173a73;border-radius:20px;padding:6px;box-shadow:0 10px 24px rgba(10,30,70,.5)}
  .wmh-bottom-nav a,.wmh-bottom-nav button{flex:1;display:flex;flex-direction:column;align-items:center;gap:2px;min-height:48px;justify-content:center;background:none;border:0;color:#cfe0ff;font:inherit;font-size:.68rem;font-weight:800;text-decoration:none;border-radius:14px;cursor:pointer}
  .wmh-bottom-nav a[aria-current="page"]{background:#2f7cf6;color:#fff}
}

.sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap}
.imh{display:none}
.imh-stage{position:relative;max-width:1282px;margin:0 auto;border-radius:28px;overflow:hidden;box-shadow:0 18px 44px rgba(10,40,90,.45);container-type:inline-size;line-height:0}
.imh-art{width:100%;height:auto;display:block}
.imh-hot{position:absolute;background:transparent;border:0;border-radius:24px;cursor:pointer;padding:0;transform:translate(0,0)}
.imh-hot-sm{min-height:44px;display:block}
.imh-hot:hover{background:rgba(255,255,255,.14);box-shadow:0 0 0 3px rgba(255,255,255,.65)}
.imh-hot:focus-visible{outline:4px solid #fff;outline-offset:2px;background:rgba(255,255,255,.18)}
.imh-hot.is-disabled{cursor:not-allowed;background:rgba(10,30,70,.35)}
.imh-stats{position:absolute;left:1.4%;top:51.6%;width:21.2%;height:22.8%;box-sizing:border-box;padding:1.2cqw 1.6cqw;border-radius:2cqw;color:#fff;line-height:1.3;
  background:linear-gradient(160deg,#2a63a9,#194281);border:1px solid rgba(255,255,255,.25);box-shadow:0 8px 20px rgba(10,30,70,.35);display:flex;flex-direction:column;justify-content:space-evenly;font-size:1.25cqw}
.imh-stats-title{display:flex;align-items:center;gap:.6cqw;font-weight:800;font-size:1.45cqw;color:#ffd23f}
.imh-row{display:flex;justify-content:space-between;font-weight:600}
.imh-row b{font-weight:900}
.imh-pill{position:absolute;transform:translate(-50%,-50%);display:inline-flex;align-items:center;gap:.6cqw;min-height:44px;padding:0 1.6cqw;border-radius:99px;border:1px solid rgba(255,255,255,.35);background:rgba(20,58,115,.95);color:#fff;font:inherit;font-weight:800;font-size:max(13px,1.25cqw);text-decoration:none;cursor:pointer;line-height:1;white-space:nowrap}
.imh-pill:hover{background:#1f4c99}
.imh-extras{max-width:1282px;margin:14px auto 0;justify-content:center}
@media (min-width:701px){
  .imh{display:block}
  .wmh-phone,.wmh-bottom-nav{display:none}
  .wmh-root{background:linear-gradient(180deg,#0f3b78 0%,#1d6fc2 100%);min-height:0;padding-bottom:36px}
  .wmh-sky{display:none}
}
@media (prefers-reduced-motion:reduce){.wmh-pin{transition:none}}
`;
