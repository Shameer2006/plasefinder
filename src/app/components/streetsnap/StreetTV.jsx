'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { STARTER_SNAPS } from '@/lib/streetsnap';
import PolaroidCard from './PolaroidCard';

/**
 * Street TV: LostStreet's retro-atlas Polaroid broadcast TV on the homepage.
 * Matches the bright ocean-sky world map hero with warm parchment & gold accents.
 */
export default function StreetTV() {
  const [snaps, setSnaps] = useState(STARTER_SNAPS);
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [flicker, setFlicker] = useState(false);
  const flickerTimer = useRef(null);
  const go = (updater) => {
    setIdx(updater);
    setFlicker(true);
    clearTimeout(flickerTimer.current);
    flickerTimer.current = setTimeout(() => setFlicker(false), 420);
  };
  useEffect(() => () => clearTimeout(flickerTimer.current), []);

  useEffect(() => {
    let active = true;
    fetch('/api/streetsnap?limit=12')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && Array.isArray(data?.snaps) && data.snaps.length > 0) {
          setSnaps(data.snaps);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (paused || snaps.length <= 1) return;
    const t = setInterval(() => {
      go((prev) => (prev + 1) % snaps.length);
    }, 5200);
    return () => clearInterval(t);
  }, [paused, snaps.length]);

  const current = snaps[idx] || snaps[0];
  const prev = (e) => {
    e.preventDefault();
    e.stopPropagation();
    go((i) => (i - 1 + snaps.length) % snaps.length);
  };
  const next = (e) => {
    e.preventDefault();
    e.stopPropagation();
    go((i) => (i + 1) % snaps.length);
  };

  return (
    <section aria-label="Street TV Live Polaroid Showcase" className="vtv">
      <style>{CSS}</style>
      <div className="vtv-inner">
        <div className="vtv-copy">
          <span className="vtv-badge"><i aria-hidden="true" />On air &middot; LostStreet TV</span>
          <h2>
            Real Polaroids.<br />
            <em>Guess the World.</em>
          </h2>
          <p>
            Snap a street corner, tea stall or landmark right through our camera. We
            blur your exact spot, make up an explorer name and the quiz choices, and
            broadcast your Polaroid on <strong>Street TV</strong>.
          </p>
          <ul className="vtv-chips">
            {['Live camera snap', 'Auto-location', '4-choice or map pin', 'No login'].map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
          <div className="vtv-cta">
            <Link href={`/street-snap?snap=${encodeURIComponent(current.id)}`} className="vtv-btn vtv-btn-red">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="5 3 19 12 5 21 5 3" /></svg>
              Watch &amp; Guess
            </Link>
            <Link href="/street-snap?post=1" className="vtv-btn vtv-btn-cream">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                <circle cx="12" cy="13" r="4" />
              </svg>
              Snap a photo
            </Link>
          </div>
        </div>

        <div className="vtv-set" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
          <svg className="vtv-antenna" width="150" height="56" viewBox="0 0 150 56" aria-hidden="true">
            <line x1="75" y1="52" x2="28" y2="6" stroke="#cdb98a" strokeWidth="3.5" strokeLinecap="round" />
            <line x1="75" y1="52" x2="122" y2="6" stroke="#cdb98a" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="28" cy="6" r="4.5" fill="#cdb98a" />
            <circle cx="122" cy="6" r="4.5" fill="#cdb98a" />
            <path d="M52 54 C52 40, 98 40, 98 54 Z" fill="#2b1a0e" />
          </svg>

          <div className="vtv-cabinet">
            <div className="vtv-face">
              <div className="vtv-screen-wrap">
                <div className="vtv-chbar">
                  <span>CH {String(idx + 1).padStart(2, '0')} / {String(snaps.length).padStart(2, '0')}</span>
                  <span>Tap screen to guess</span>
                </div>
                <Link
                  href={`/street-snap?snap=${encodeURIComponent(current.id)}`}
                  aria-label={`Open StreetSnap challenge: ${current.caption}`}
                  className="vtv-screen"
                >
                  <div className="vtv-pic">
                    <PolaroidCard snap={current} tilt={idx % 2 === 0 ? -1.6 : 1.6} compact />
                  </div>
                  <div className={`vtv-static${flicker ? ' on' : ''}`} aria-hidden="true" />
                  <div className="vtv-scan" aria-hidden="true" />
                  <div className="vtv-glass" aria-hidden="true" />
                </Link>
              </div>

              <div className="vtv-panel" aria-label="TV controls">
                <div className="vtv-knob-row">
                  <button type="button" className="vtv-knob" onClick={prev} aria-label="Previous channel">&lsaquo;</button>
                  <button type="button" className="vtv-knob" onClick={next} aria-label="Next channel">&rsaquo;</button>
                </div>
                <div className="vtv-grille" aria-hidden="true">
                  {[...Array(7)].map((_, i) => <span key={i} />)}
                </div>
                <div className="vtv-dots">
                  {snaps.slice(0, 7).map((s, i) => (
                    <button key={s.id} type="button" aria-label={`Tune to channel ${i + 1}`} onClick={() => go(() => i)} className={i === idx ? 'on' : ''} />
                  ))}
                </div>
              </div>
            </div>
          </div>
          <div className="vtv-feet" aria-hidden="true"><span /><span /></div>
        </div>
      </div>
    </section>
  );
}

const CSS = `
.vtv{position:relative;z-index:2;width:100%;overflow:hidden;color:#f3e6c8;padding:clamp(2.6rem,6vw,4.2rem) clamp(1rem,3vw,2rem);
  font-family:Georgia,"Times New Roman",serif;
  background:
    radial-gradient(ellipse at 50% 0%,rgba(255,200,120,.16),transparent 60%),
    repeating-linear-gradient(90deg,rgba(0,0,0,.14) 0 2px,transparent 2px 46px),
    linear-gradient(180deg,#3b2417 0%,#2a190f 100%)}
.vtv-inner{position:relative;max-width:1140px;margin:0 auto;display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:clamp(2rem,4.5vw,3.6rem);align-items:center}
.vtv-copy{display:flex;flex-direction:column;gap:15px}
.vtv-badge{align-self:flex-start;display:inline-flex;align-items:center;gap:8px;border:1.5px dashed #d9b46a;color:#f1cf86;padding:5px 14px;border-radius:4px;
  font-family:"Courier New",ui-monospace,monospace;font-size:.76rem;font-weight:700;letter-spacing:.12em;text-transform:uppercase}
.vtv-badge i{width:9px;height:9px;border-radius:50%;background:#e0533b;box-shadow:0 0 10px #e0533b;animation:vtv-blink 1.6s infinite}
.vtv-copy h2{margin:0;font-size:clamp(2rem,4.2vw,2.9rem);line-height:1.1;font-weight:700;color:#f8ecd0;text-shadow:0 2px 0 rgba(0,0,0,.45)}
.vtv-copy h2 em{color:#e9b54c;font-style:italic}
.vtv-copy p{margin:0;font-size:1.02rem;line-height:1.65;color:#dfcfab;max-width:480px}
.vtv-chips{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:8px}
.vtv-chips li{font-family:"Courier New",ui-monospace,monospace;font-size:.76rem;font-weight:700;color:#f1dfb5;border:1px solid rgba(233,181,76,.55);padding:4px 11px;background:rgba(0,0,0,.25)}
.vtv-cta{display:flex;flex-wrap:wrap;gap:12px;margin-top:6px}
.vtv-btn{display:inline-flex;align-items:center;gap:8px;min-height:46px;padding:12px 22px;border-radius:6px;text-decoration:none;font-weight:700;font-size:.98rem;letter-spacing:.02em}
.vtv-btn-red{background:#b3402a;color:#fff3dc;box-shadow:0 4px 0 #6f2314,0 10px 20px rgba(0,0,0,.35)}
.vtv-btn-cream{background:#f2e2bb;color:#3a2412;box-shadow:0 4px 0 #a98a4a,0 10px 20px rgba(0,0,0,.3)}
.vtv-btn:hover{filter:brightness(1.07)}
.vtv-set{position:relative;max-width:470px;width:100%;margin:0 auto}
.vtv-antenna{display:block;margin:0 auto -8px;position:relative;z-index:1}
.vtv-cabinet{position:relative;z-index:2;border-radius:26px;padding:16px;
  background:
    repeating-linear-gradient(97deg,rgba(255,255,255,.05) 0 2px,transparent 2px 9px),
    repeating-linear-gradient(83deg,rgba(0,0,0,.12) 0 3px,transparent 3px 14px),
    linear-gradient(160deg,#9a5b2c 0%,#6b3a18 55%,#4c2810 100%);
  border:2px solid #2c170a;box-shadow:inset 0 2px 0 rgba(255,220,170,.35),0 9px 0 #2a1608,0 28px 50px rgba(0,0,0,.55)}
.vtv-face{background:#1d1208;border-radius:18px;padding:12px;border:2px solid #2c170a;box-shadow:inset 0 0 14px rgba(0,0,0,.7)}
.vtv-chbar{display:flex;justify-content:space-between;gap:8px;margin:0 4px 8px;font-family:"Courier New",ui-monospace,monospace;font-size:.72rem;font-weight:700;color:#e9b54c;letter-spacing:.08em;text-transform:uppercase}
.vtv-chbar span:last-child{color:#b9a273}
.vtv-screen{position:relative;display:block;text-decoration:none;overflow:hidden;border-radius:42px/34px;background:#14100a;border:3px solid #0a0704;
  box-shadow:inset 0 0 40px rgba(0,0,0,.75),0 0 0 3px #3b2412;aspect-ratio:4/3.5}
.vtv-pic{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:14px;filter:sepia(.42) saturate(.9) contrast(1.05) brightness(.97);
  background:radial-gradient(circle at 50% 40%,#5a4a32 0%,#2b2217 80%)}
.vtv-scan{position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(0deg,rgba(0,0,0,.22) 0 1px,transparent 1px 3px);mix-blend-mode:multiply;animation:vtv-roll 7s linear infinite}
.vtv-glass{position:absolute;inset:0;pointer-events:none;border-radius:inherit;background:radial-gradient(ellipse at 50% 45%,transparent 55%,rgba(0,0,0,.55) 100%),linear-gradient(125deg,rgba(255,255,255,.16) 0%,transparent 28%)}
.vtv-static{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .15s;mix-blend-mode:screen;
  background:repeating-linear-gradient(0deg,rgba(255,255,255,.55) 0 1px,rgba(0,0,0,.6) 1px 3px),repeating-linear-gradient(90deg,rgba(255,255,255,.3) 0 2px,rgba(0,0,0,.5) 2px 5px)}
.vtv-static.on{opacity:.75;animation:vtv-jitter .12s steps(2) infinite}
.vtv-panel{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:12px;padding:0 4px}
.vtv-knob-row{display:flex;gap:10px}
.vtv-knob{width:44px;height:44px;border-radius:50%;border:2px solid #2c170a;cursor:pointer;color:#2c170a;font-size:1.3rem;font-weight:900;line-height:1;
  background:radial-gradient(circle at 35% 30%,#f0d9a0,#b98f45 70%);box-shadow:0 3px 0 #2c170a,inset 0 1px 0 rgba(255,255,255,.5)}
.vtv-knob:active{transform:translateY(2px);box-shadow:0 1px 0 #2c170a}
.vtv-grille{display:flex;gap:4px}
.vtv-grille span{width:4px;height:22px;border-radius:2px;background:#0c0703;box-shadow:0 1px 0 rgba(255,220,170,.18)}
.vtv-dots{display:flex;gap:6px;align-items:center}
.vtv-dots button{width:10px;height:10px;min-width:10px;padding:0;border-radius:50%;border:1px solid #2c170a;background:#7a6a4a;cursor:pointer;position:relative}
.vtv-dots button::after{content:"";position:absolute;inset:-17px -4px}
.vtv-dots button.on{background:#e9b54c;box-shadow:0 0 8px #e9b54c}
.vtv-feet{display:flex;justify-content:space-between;padding:0 48px}
.vtv-feet span{width:30px;height:12px;border-radius:0 0 8px 8px;background:#1d1006}
@keyframes vtv-blink{50%{opacity:.35}}
@keyframes vtv-roll{from{background-position:0 0}to{background-position:0 60px}}
@keyframes vtv-jitter{0%{transform:translateX(-2px)}100%{transform:translateX(2px)}}
@media (prefers-reduced-motion:reduce){.vtv-scan,.vtv-badge i,.vtv-static.on{animation:none}}
`;
