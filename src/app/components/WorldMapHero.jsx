'use client';
import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import NewYear2027Overlay from './NewYear2027Overlay';
import { isNewYearThemeActive } from '@/lib/newYear2027';

/**
 * Interactive world-map home hero built from the clean illustrated map artwork
 * (/hero-art-1.jpeg) with crisp HTML/CSS overlays for the title, 6 mode pins,
 * live Quick Stats card, Settings/Help buttons, and Ready-to-explore banner.
 * The real header, auth, CoinHUD, notifications, and modals live in page.js.
 */

const DESK_W = 1282;
const DESK_H = 862;

const ICONS = {
  flag: (
    <path d="M5 2h2v20H5zM7 4c4-2 6 2 12 0v10c-6 2-8-2-12 0zm2 2v5.5c3-.5 5 1.5 8 1V6.5c-3 .5-5-1.5-8-.5z" fillRule="evenodd" fill="currentColor" stroke="none" />
  ),
  globe: (
    <g fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="12" cy="12" r="9.5" />
      <ellipse cx="12" cy="12" rx="4.5" ry="9.5" />
      <path d="M3 9h18M3 15h18" />
    </g>
  ),
  street: (
    <path d="M3 4h18v16H3zM5.5 17.5h13l-4.5-7-3 4.5-2-2.5zM8 7a2 2 0 100 4 2 2 0 000-4z" fillRule="evenodd" fill="currentColor" stroke="none" />
  ),
  people: (
    <g fill="currentColor" stroke="none">
      <circle cx="12" cy="7" r="4" />
      <circle cx="4.5" cy="10" r="2.5" />
      <circle cx="19.5" cy="10" r="2.5" />
      <path d="M5.5 20c0-9 13-9 13 0zM0 18c0-5 4-6 6-4-2 1-2.5 3-2.5 4zM24 18c0-5-4-6-6-4 2 1 2.5 3 2.5 4z" />
    </g>
  ),
  trophy: (
    <path d="M6 3h12v2h4c0 5-2 7-5 7a6 6 0 01-3.5 3v3H17v3H7v-3h3.5v-3A6 6 0 017 12c-3 0-5-2-5-7h4zM4 7c0 2 1 3 2 3V7zm14 0v3c1 0 2-1 2-3z" fill="currentColor" stroke="none" />
  ),
  star: (
    <path d="M12 2l3 6.5 7 .8-5.2 4.8 1.5 7L12 17.5 5.7 21l1.5-7L2 9.3l7-.8z" fill="currentColor" stroke="none" />
  ),
  bars: (
    <g fill="currentColor" stroke="none">
      <rect x="2" y="12" width="5" height="10" rx="1" />
      <rect x="9.5" y="7" width="5" height="15" rx="1" />
      <rect x="17" y="2" width="5" height="20" rx="1" />
    </g>
  ),
  map: <path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15" />,
  pennant: <path d="M6 21V4l12 4-12 5" />,
  shield: <path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM9 12l2 2 4-4" />,
  gear: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3" />
    </>
  ),
  help: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="M9 9a3 3 0 115 2.5c-1.5 1-2 1.5-2 2.5M12 18v.1" />
    </>
  ),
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

const Icon = ({ name, size = 22, strokeWidth = 2.3 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {ICONS[name]}
  </svg>
);

// Exact pin geometry from html.html on the 1282 x 862 desktop canvas.
const DESK_PINS = [
  { key: 'flag', label: 'Flag Guesser', sub: 'Name the flag', icon: 'flag', c: '#15983a', bg: '#f3f8ee', drop: { x: 365, y: 228 }, lab: { x: 340, y: 307, w: 128, h: 42 } },
  { key: 'outline', label: 'Outline Guesser', sub: 'Spot the shape', icon: 'globe', c: '#1462e0', bg: '#eaf2ff', drop: { x: 716, y: 195 }, lab: { x: 678.5, y: 273, w: 153, h: 43 } },
  { key: 'single', label: 'Singleplayer', sub: 'Street View rounds', icon: 'street', c: '#e01f2b', bg: '#fff0ee', drop: { x: 1027, y: 225 }, lab: { x: 1001.5, y: 304, w: 129, h: 42 } },
  { key: 'multi', label: 'Multiplayer', sub: 'Duels & matches', icon: 'people', c: '#f4780f', bg: '#fff4e6', drop: { x: 451, y: 434 }, lab: { x: 431, y: 510, w: 118, h: 41 } },
  { key: 'daily', label: 'Daily Challenge', sub: 'New every day', icon: 'trophy', c: '#cd9408', bg: '#fdf2cf', drop: { x: 749, y: 408 }, lab: { x: 718.5, y: 485, w: 139, h: 42 } },
  { key: 'endless', label: 'Endless Mode', sub: 'Keep the streak', icon: 'star', c: '#7a25d4', bg: '#f4ecff', drop: { x: 1149, y: 477 }, lab: { x: 1124, y: 547, w: 128, h: 42 } },
];

// Exact mobile canvas constants & pin geometry from html.html (337 × 843)
const MOB_W = 337;
const MOB_BASE_H = 843;
const MOB_T = 270;

const MOB_PINS = [
  { key: 'flag', label: 'Flag\nGuesser', sub: 'Name the flag', icon: 'flag', c: '#15983a', bg: '#f3f8ee', drop: { x: 31.7, y: 285.7 }, lab: { x: 17.2, y: 340.7, w: 85, h: 45 } },
  { key: 'outline', label: 'Outline\nGuesser', sub: 'Spot the shape', icon: 'globe', c: '#1462e0', bg: '#eaf2ff', drop: { x: 220.7, y: 271.0 }, lab: { x: 207.2, y: 322.7, w: 83, h: 44 } },
  { key: 'single', label: 'Singleplayer', sub: 'Street View rounds', icon: 'street', c: '#e01f2b', bg: '#fff0ee', drop: { x: 265.3, y: 378.0 }, lab: { x: 249.3, y: 431.3, w: 88, h: 29 } },
  { key: 'multi', label: 'Multiplayer', sub: 'Duels & matches', icon: 'people', c: '#f4780f', bg: '#fff4e6', drop: { x: 38.7, y: 433.3 }, lab: { x: 20.7, y: 486.7, w: 92, h: 30 } },
  { key: 'daily', label: 'Daily\nChallenge', sub: 'New every day', icon: 'trophy', c: '#cd9408', bg: '#fdf2cf', drop: { x: 156.3, y: 433.3 }, lab: { x: 137.3, y: 488.0, w: 94, h: 46 } },
  { key: 'endless', label: 'Endless\nMode', sub: 'Keep the streak', icon: 'star', c: '#7a25d4', bg: '#f4ecff', drop: { x: 260.7, y: 521.7 }, lab: { x: 246.7, y: 574.7, w: 84, h: 44 } },
];

export default function WorldMapHero({
  handlers, playedToday, streak, isQueuing, stats, onSettings, notificationsPanel,
  newYearChallengeAvailable = false,
}) {
  const wrapRef = useRef(null);
  const [layout, setLayout] = useState({ scale: 1, W: DESK_W, H: DESK_H });
  const [mobLayout, setMobLayout] = useState({ k: 1, H: MOB_BASE_H, f: 1, left: 0 });
  const [nyActive, setNyActive] = useState(false);

  useEffect(() => {
    setNyActive(isNewYearThemeActive());
    const t = setInterval(() => setNyActive(isNewYearThemeActive()), 60000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const update = () => {
      const el = wrapRef.current;
      if (!el) return;
      const vw = el.clientWidth || window.innerWidth;
      const vh = window.innerHeight;
      if (vw < 701) {
        const k = Math.min(vw, 500) / MOB_W;
        const H = vh / k;
        const f = Math.min(1, Math.max(0.76, (H - MOB_T) / (MOB_BASE_H - MOB_T)));
        const left = (vw - MOB_W * k) / 2;
        setMobLayout({ k, H, f, left });
        return;
      }
      const deskVh = el.clientHeight || vh;
      const k = Math.min(vw / DESK_W, deskVh / DESK_H);
      setLayout({ scale: k, W: vw / k, H: deskVh / k });
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  const act = {
    flag: handlers.onFlagGuesser,
    outline: handlers.onOutlineQuiz,
    single: handlers.onSingleplayer,
    multi: isQueuing ? handlers.cancelMatchmaking : handlers.onFindMatchClick,
    daily: handlers.onDailyChallenge,
    endless: handlers.onEndlessMode,
  };

  const pinSub = (p) => {
    if (p.key === 'daily') {
      if (playedToday) return 'Played today';
      if (newYearChallengeAvailable) return 'Around the World';
      return streak > 0 ? `${streak} day streak` : p.sub;
    }
    if (p.key === 'multi' && isQueuing) return 'Searching... tap to cancel';
    return p.sub;
  };
  const pinLabel = (p) => p.key === 'daily' && newYearChallengeAvailable
    ? 'New Year 2027'
    : p.label;
  const pinDisabled = (p) => p.key === 'daily' && playedToday;

  const { scale, W, H } = layout;

  const posPin = (p, target) => {
    const ax = p.drop.x + 39;
    const ay = p.drop.y + 39;
    const dx = ax * (W / DESK_W - 1);
    const dy = ay * (H / DESK_H - 1);
    return {
      left: `${target.x + dx}px`,
      top: `${target.y + dy}px`,
    };
  };

  return (
    <section className="wmh-root" ref={wrapRef} aria-label="LostStreet World Map">
      <style>{CSS}</style>
      <NewYear2027Overlay containerRef={wrapRef} />

      {/* ── Desktop Interactive Stage (1282×862 coordinate system over clean /hero-art-1.jpeg) ── */}
      <div className="wmh-desk-wrap" aria-hidden={false}>
        <div
          id="wmh-desk"
          style={{
            width: `${W}px`,
            height: `${H}px`,
            transform: `scale(${scale})`,
          }}
        >
          <img className="wmh-art" src="/hero-art-1.jpeg" alt="Illustrated world map" />

          {/* Tilted parchment title inside the mascot's scroll */}
          <div
            className="wmh-title"
            style={{
              left: `${34 + (34 + 119) * (W / DESK_W - 1) * 0.08}px`,
              top: `${349 + (349 + 47.5) * (H / DESK_H - 1)}px`,
              width: '238px',
              height: '95px',
              transform: 'rotate(-3deg)',
            }}
          >
            <h1>LostStreet</h1>
            <p>Explore the World<br />One Guess at a Time!</p>
          </div>

          {/* 6 Interactive Teardrop Map Pins */}
          {DESK_PINS.map((p) => {
            const disabled = pinDisabled(p);
            return (
              <button
                key={p.key}
                type="button"
                className={`wmh-pin${disabled ? ' is-disabled' : ''}`}
                style={{ '--c': p.c, '--bg': p.bg }}
                onClick={disabled ? undefined : act[p.key]}
                aria-disabled={disabled || undefined}
                aria-label={`${pinLabel(p)}: ${pinSub(p)}`}
                title={`${pinLabel(p)} — ${pinSub(p)}`}
              >
                <span
                  className="wmh-drop"
                  style={{ ...posPin(p, p.drop), width: '78px', height: '78px' }}
                >
                  <Icon name={p.icon} size={42} />
                </span>
                <span
                  className="wmh-lab"
                  style={{ ...posPin(p, p.lab), width: `${p.lab.w}px`, height: `${p.lab.h}px` }}
                >
                  {pinLabel(p)}
                </span>
                {p.key === 'daily' && nyActive && (
                  <span
                    className="wmh-ny-daily ny27-no-fire"
                    style={{ ...posPin(p, { x: 686, y: 530 }) }}
                  >
                    <strong>NEW YEAR AROUND THE WORLD</strong>
                    <small>Sydney &bull; Dubai &bull; Times Square &bull; Chennai Marina</small>
                  </span>
                )}
              </button>
            );
          })}

          {/* Glassmorphic Quick Stats Card (live user/store data) */}
          <div
            className="wmh-glass wmh-stats ny27-no-fire"
            style={{
              left: '24px',
              top: `${(nyActive ? 482 : 496) + ((nyActive ? 482 : 496) + 74) * (H / DESK_H - 1)}px`,
              width: '259px',
              height: nyActive ? '144px' : '165px',
              padding: nyActive ? '13px 19px' : '17px 21px',
            }}
          >
            <h3 style={{ marginBottom: nyActive ? '6px' : '11px' }}>
              <span style={{ color: '#ffc228', display: 'inline-flex' }}>
                <Icon name="bars" size={nyActive ? 22 : 25} />
              </span>
              Quick Stats
            </h3>
            <div className="wmh-row" style={{ lineHeight: nyActive ? '27px' : '32px' }}>
              <Icon name="map" size={16} />
              <span>Games Played</span>
              <b>{stats.gamesPlayed}</b>
            </div>
            <div className="wmh-row" style={{ lineHeight: nyActive ? '27px' : '32px' }}>
              <Icon name="pennant" size={16} />
              <span>Day Streak</span>
              <b>{stats.streak}</b>
            </div>
            <div className="wmh-row" style={{ lineHeight: nyActive ? '27px' : '32px' }}>
              <Icon name="shield" size={16} />
              <span>Coins</span>
              <b>{stats.coins}</b>
            </div>
          </div>

          {/* Compact parchment My Goal for 2027 card tucked under Quick Stats */}
          {nyActive && (
            <div
              className="wmh-ny-goal ny27-no-fire"
              style={{
                left: '24px',
                top: `${636 + (636 + 40) * (H / DESK_H - 1)}px`,
                width: '259px',
              }}
            >
              <div className="wmh-ny-goal-h">🎯 My Goal for 2027</div>
              <div className="wmh-ny-goal-r">
                <span>• Guess 100 places</span>
                <b>[{Math.min(100, stats.gamesPlayed || 0)}/100]</b>
              </div>
              <div className="wmh-ny-goal-r">
                <span>• Reach level 10</span>
                <b>[Lv {Math.max(1, Math.floor((stats.gamesPlayed || 0) / 5) + 1)}]</b>
              </div>
            </div>
          )}

          {/* Bottom-left Settings & Help glass buttons */}
          <button
            type="button"
            className="wmh-glass wmh-btn"
            style={{
              left: '36px',
              top: `${732 + (H - DESK_H)}px`,
              width: '127px',
              height: '50px',
            }}
            onClick={onSettings}
          >
            <Icon name="gear" size={22} />
            Settings
          </button>

          <Link
            href="/guides"
            className="wmh-glass wmh-btn"
            style={{
              left: '173px',
              top: `${732 + (H - DESK_H)}px`,
              width: '99px',
              height: '50px',
            }}
          >
            <Icon name="help" size={22} />
            Help
          </Link>

          {/* Bottom-center Ready to explore banner */}
          <div
            className="wmh-glass wmh-banner"
            style={{
              left: `${476 + (W - DESK_W) / 2}px`,
              top: `${716 + (H - DESK_H)}px`,
              width: '432px',
              height: '74px',
            }}
          >
            <div className="wmh-banner-title">
              <span style={{ color: '#ffc928' }}>♛</span> Ready to explore?
            </div>
            <div className="wmh-banner-sub">Choose a mode from the world map!</div>
          </div>

          {/* Bottom-right Party pills */}
          <div
            className="wmh-party-row"
            style={{
              left: `${W - 310}px`,
              top: `${732 + (H - DESK_H)}px`,
            }}
          >
            <button type="button" className="wmh-glass wmh-btn wmh-btn-sm" onClick={handlers.onCreateParty}>
              <Icon name="party" size={18} />
              Create Party
            </button>
            <button type="button" className="wmh-glass wmh-btn wmh-btn-sm" onClick={handlers.onJoinParty}>
              <Icon name="people" size={18} />
              Join Party
            </button>
          </div>
        </div>
      </div>

      {/* ── Mobile Hero (<= 700px) — Exact portrait map layout from html.html ── */}
      {(() => {
        const baseDelta = (652 + 28 - MOB_T) * (mobLayout.f - 1);
        const statsTop = Math.max(
          Math.min(652 + baseDelta, mobLayout.H - 12 - 112 - 46),
          MOB_T + (619 - MOB_T) * mobLayout.f + 6
        );
        const partyTop = statsTop + 112 + 8;
        const mobStageH = Math.max(mobLayout.H, MOB_T + (MOB_BASE_H - MOB_T) * mobLayout.f, partyTop + 48);
        return (
          <div className="wmh-mob" style={{ height: `${mobStageH * mobLayout.k}px` }}>
            <div
              className="wmh-mob-stage"
              style={{
                width: `${MOB_W}px`,
                height: `${mobStageH}px`,
                transform: `scale(${mobLayout.k})`,
                left: `${mobLayout.left}px`,
              }}
            >
              {/* Top slice (0 -> 270px): unscaled mascot & scroll */}
              <div
                className="wmh-mob-slice"
                style={{
                  top: 0,
                  height: `${MOB_T + 1}px`,
                  backgroundImage: 'url(/hero-art-mobile.jpg)',
                  backgroundSize: `${MOB_W}px ${MOB_BASE_H}px`,
                }}
              />
              {/* Bottom slice (270 -> 843px): smoothly compressed map area */}
              <div
                className="wmh-mob-slice"
                style={{
                  top: `${MOB_T}px`,
                  height: `${(MOB_BASE_H - MOB_T) * mobLayout.f}px`,
                  backgroundImage: 'url(/hero-art-mobile.jpg)',
                  backgroundSize: `${MOB_W}px ${MOB_BASE_H * mobLayout.f}px`,
                  backgroundPosition: `0 ${-MOB_T * mobLayout.f}px`,
                }}
              />

              {/* Title inside parchment scroll */}
              <div className="wmh-mob-title" style={{ left: '30px', top: '188px', width: '276px', height: '62px' }}>
                <h1>LostStreet</h1>
                <p>Explore. Guess. Discover.</p>
              </div>

              {/* 6 Interactive Teardrop Map Pins on the portrait world map */}
              {MOB_PINS.map((p) => {
                const disabled = pinDisabled(p);
                const deltaY = (p.drop.y + 28 - MOB_T) * (mobLayout.f - 1);
                const displayLabel = p.key === 'daily' && newYearChallengeAvailable ? 'New Year\n2027' : p.label;
                return (
                  <button
                    key={p.key}
                    type="button"
                    className={`wmh-mob-pin${disabled ? ' is-disabled' : ''}`}
                    style={{ '--c': p.c, '--bg': p.bg }}
                    onClick={disabled ? undefined : act[p.key]}
                    aria-disabled={disabled || undefined}
                    aria-label={`${displayLabel.replace('\n', ' ')}: ${pinSub(p)}`}
                  >
                    <span
                      className="wmh-mob-drop"
                      style={{ left: `${p.drop.x}px`, top: `${p.drop.y + deltaY}px`, width: '56px', height: '56px' }}
                    >
                      <Icon name={p.icon} size={28} />
                    </span>
                    <span
                      className="wmh-mob-lab"
                      style={{ left: `${p.lab.x}px`, top: `${p.lab.y + deltaY}px`, width: `${p.lab.w}px`, height: `${p.lab.h}px` }}
                    >
                      {displayLabel.split('\n').map((line, i) => (
                        <span key={i}>{line}{i === 0 && displayLabel.includes('\n') ? <br /> : null}</span>
                      ))}
                    </span>
                  </button>
                );
              })}

              {/* Glassmorphic Quick Stats Card (live user/store data) */}
              <div
                className="wmh-glass wmh-mob-stats ny27-no-fire"
                style={{ left: '27px', top: `${statsTop}px`, width: '283px', height: '112px' }}
              >
                <h3>
                  <span style={{ color: '#ffc228', display: 'inline-flex' }}>
                    <Icon name="bars" size={20} />
                  </span>
                  Quick Stats
                </h3>
                <div className="wmh-mob-row"><Icon name="map" size={13} /><span>Games Played</span><b>{stats.gamesPlayed}</b></div>
                <div className="wmh-mob-row"><Icon name="pennant" size={13} /><span>Day Streak</span><b>{stats.streak}</b></div>
                <div className="wmh-mob-row"><Icon name="shield" size={13} /><span>Coins</span><b>{stats.coins}</b></div>
              </div>

              {/* Mobile Create Party & Join Party pill row */}
              <div
                className="wmh-mob-party ny27-no-fire"
                style={{ left: '27px', top: `${partyTop}px`, width: '283px' }}
              >
                <button type="button" onClick={handlers.onCreateParty}>
                  <Icon name="party" size={15} />
                  Create Party
                </button>
                <button type="button" onClick={handlers.onJoinParty}>
                  <Icon name="people" size={15} />
                  Join Party
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {notificationsPanel}
    </section>
  );
}

const CSS = `
.wmh-root{position:relative;z-index:2;width:100%;height:100dvh;min-height:600px;background:#25a9e8;overflow:hidden;color:#fff;font-family:"Outfit",system-ui,sans-serif;pointer-events:auto}
.wmh-desk-wrap{position:absolute;inset:0;overflow:hidden}
#wmh-desk{position:absolute;left:0;top:0;transform-origin:0 0;overflow:hidden}
.wmh-art{display:block;width:100%;height:100%;object-fit:fill;user-select:none;-webkit-user-drag:none}
.wmh-glass{position:absolute;background:rgba(12,62,98,.82);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);border-radius:22px;border:1px solid rgba(255,255,255,.16);box-shadow:0 8px 24px rgba(6,28,58,.28)}
.wmh-title{position:absolute;text-align:center;color:#0d0d0f;font-weight:600;pointer-events:none}
.wmh-title h1{margin:0;font-weight:700;font-size:40px;line-height:46px;letter-spacing:-.01em}
.wmh-title p{margin:0;font-size:16.5px;line-height:21px;font-weight:600}
.wmh-pin{position:static;background:none;border:0;padding:0;color:#141418;cursor:pointer;font:inherit}
.wmh-drop{position:absolute;display:flex;align-items:center;justify-content:center;background:var(--c);color:#fff;border:5px solid #fff;border-radius:50% 50% 0 50%;transform:rotate(45deg);z-index:2;filter:drop-shadow(0 3px 3px #0005);transition:translate .2s ease,transform .2s ease}
.wmh-drop svg{transform:rotate(-45deg)}
.wmh-lab{position:absolute;display:flex;align-items:center;justify-content:center;text-align:center;background:var(--bg);color:#141418;border-radius:24px;font-weight:700;font-size:17px;line-height:1.05;box-shadow:0 3px 8px #0004;z-index:3;transition:translate .2s ease;white-space:nowrap;border:1.5px solid var(--c)}
.wmh-pin:hover .wmh-drop,.wmh-pin:hover .wmh-lab,.wmh-pin:focus-visible .wmh-drop,.wmh-pin:focus-visible .wmh-lab{translate:0 -6px}
.wmh-pin:focus-visible .wmh-drop{outline:3px solid #ffc928;outline-offset:4px}
.wmh-pin.is-disabled{cursor:not-allowed;opacity:.68}
.wmh-stats{padding:17px 21px}
.wmh-stats h3{margin:0 0 11px;display:flex;gap:11px;align-items:center;font-size:18px;font-weight:700;color:#fff}
.wmh-row{display:flex;align-items:center;gap:9px;font-size:14.5px;line-height:32px;font-weight:500;color:#fff}
.wmh-row b{margin-left:auto;font-size:16px;font-weight:700}
.wmh-btn{display:flex;align-items:center;justify-content:center;gap:9px;font-weight:600;font-size:16px;border-radius:30px;color:#fff;cursor:pointer;text-decoration:none;transition:background .15s,translate .15s;font-family:inherit}
.wmh-btn:hover{background:rgba(16,80,126,.94);translate:0 -2px}
.wmh-btn-sm{position:static;height:46px;padding:0 16px;font-size:14px;white-space:nowrap}
.wmh-party-row{position:absolute;display:flex;gap:10px;align-items:center;z-index:4}
.wmh-banner{text-align:center;padding-top:11px;color:#fff}
.wmh-banner-title{font-weight:700;font-size:23px;line-height:30px}
.wmh-banner-sub{font-weight:500;font-size:15px}
.wmh-ny-daily{position:absolute;width:204px;padding:5px 8px 6px;border-radius:10px;background:linear-gradient(180deg,#fffaf0,#f7e4b5);border:1.5px solid #d49a3a;color:#3d2606;text-align:center;box-shadow:0 4px 10px rgba(8,28,58,.26);z-index:4;pointer-events:none;line-height:1.15}
.wmh-ny-daily strong{display:block;font-size:9.8px;font-weight:900;letter-spacing:.04em}
.wmh-ny-daily small{display:block;font-size:8.2px;font-weight:700;color:#6e4b16;margin-top:1px}
.wmh-ny-goal{position:absolute;padding:9px 14px;border-radius:16px;background:linear-gradient(180deg,#fffdf6,#f9ebc6);border:2px solid #e0a94b;color:#1f2f46;box-shadow:0 6px 16px rgba(6,28,58,.28);z-index:5}
.wmh-ny-goal-h{font-size:13.5px;font-weight:900;color:#123863;margin-bottom:4px}
.wmh-ny-goal-r{display:flex;justify-content:space-between;align-items:center;font-size:12px;font-weight:700;line-height:19px;color:#334155}
.wmh-ny-goal-r b{color:#0c3e62;font-weight:800;font-variant-numeric:tabular-nums}
.wmh-mob{display:none}
@media (max-width:700px){
  .wmh-root{height:auto;min-height:100dvh;padding:0;background:linear-gradient(180deg,#1a8ee2 0%,#1a8ee2 35%,#3f9a4c 100%);overflow-x:hidden;overflow-y:visible}
  .wmh-desk-wrap{display:none}
  .wmh-mob{display:block;position:relative;width:100%;overflow:hidden}
  .wmh-mob-stage{position:absolute;top:0;transform-origin:0 0;overflow:hidden}
  .wmh-mob-slice{position:absolute;left:0;width:337px;background-repeat:no-repeat;pointer-events:none}
  .wmh-mob-title{position:absolute;text-align:center;color:#0d0d0f;pointer-events:none;z-index:2}
  .wmh-mob-title h1{margin:0;font-weight:700;font-size:34px;line-height:38px;letter-spacing:-.01em}
  .wmh-mob-title p{margin:0;font-size:13px;font-weight:600}
  .wmh-mob-pin{position:static;background:none;border:0;padding:0;color:#141418;cursor:pointer;font:inherit}
  .wmh-mob-pin.is-disabled{opacity:.68;cursor:not-allowed}
  .wmh-mob-drop{position:absolute;display:flex;align-items:center;justify-content:center;background:var(--c);color:#fff;border:3.5px solid #fff;border-radius:50% 50% 0 50%;transform:rotate(45deg);z-index:2;filter:drop-shadow(0 3px 3px #0005);transition:translate .18s ease}
  .wmh-mob-drop svg{transform:rotate(-45deg)}
  .wmh-mob-lab{position:absolute;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;background:var(--bg);color:#141418;border:1.5px solid var(--c);border-radius:24px;font-weight:700;font-size:13px;line-height:1.08;padding:2px 6px;box-shadow:0 3px 8px #0004;z-index:3;transition:translate .18s ease;white-space:nowrap}
  .wmh-mob-pin:active .wmh-mob-drop,.wmh-mob-pin:active .wmh-mob-lab{translate:0 -4px}
  .wmh-mob-stats{position:absolute;padding:10px 19px;border-radius:20px;background:rgba(14,70,96,.86);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,.16);z-index:4}
  .wmh-mob-stats h3{margin:0 0 6px;display:flex;align-items:center;gap:8px;font-size:16px;font-weight:700;color:#fff}
  .wmh-mob-row{display:flex;align-items:center;gap:7px;font-size:12.5px;line-height:20px;font-weight:500;color:#fff}
  .wmh-mob-row b{margin-left:auto;font-weight:700;font-size:13.5px}
  .wmh-mob-party{position:absolute;display:grid;grid-template-columns:1fr 1fr;gap:8px;z-index:4}
  .wmh-mob-party button{display:flex;align-items:center;justify-content:center;gap:6px;height:36px;border-radius:999px;border:1px solid rgba(255,255,255,.24);background:rgba(12,62,98,.88);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);color:#fff;font-family:inherit;font-weight:700;font-size:12.5px;cursor:pointer;box-shadow:0 4px 12px rgba(6,28,58,.28)}
  .wmh-mob-party button:active{transform:scale(0.97)}
}
@media (prefers-reduced-motion:reduce){.wmh-drop,.wmh-lab,.wmh-btn{transition:none}}
`;
