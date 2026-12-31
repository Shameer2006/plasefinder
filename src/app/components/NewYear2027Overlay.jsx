'use client';
import { useEffect, useRef, useState, useCallback } from 'react';

/**
 * LostStreet New Year 2027 Hero Overlay (Ultra-Light 60 FPS Edition).
 * - Two-row hanging Midnight Navy & Gold swallowtail banner ("HAPPY" / "NEW YEAR 2027")
 *   positioned cleanly below the top navbar (zero clipping).
 * - Standalone larger frosted-navy & gold countdown timer directly underneath.
 * - Bottom-right gold Celebrate button (no speaker/sound button or Web Audio).
 * - Performance-engineered Canvas 2D rocket fireworks:
 *   • Cached dimensions via ResizeObserver (zero per-frame layout reflow)
 *   • DPR capped at 1.5 for crisp low-GPU rendering
 *   • 2 draw calls per spark instead of 16 (≈40x fewer canvas ops)
 *   • Hard particle caps (desktop 220 / mobile 110) + rAF auto-sleep when idle
 *   • Vivid 'source-over' colors with long glowing rocket comet tails
 * - Respects prefers-reduced-motion; auto-expires on 2027-01-08 00:00:00 local time.
 */

const NEW_YEAR_MS = new Date(2027, 0, 1, 0, 0, 0).getTime();
const END_THEME_MS = new Date(2027, 0, 8, 0, 0, 0).getTime();

const BURST_PALETTES = [
  ['#ff1f8f', '#ff69b4', '#ffe14d'], // neon magenta & gold
  ['#00c875', '#00e5ff', '#fff7c2'], // emerald & electric cyan
  ['#ff9100', '#ffe14d', '#ff3b30'], // blazing gold & amber
  ['#7c3aed', '#c026d3', '#ffd54f'], // royal violet & magenta
  ['#ff2e4c', '#ff7b00', '#fff3b0'], // vivid crimson & orange
];

const LAUNCH_SLOTS = [0.16, 0.25, 0.67, 0.77, 0.86, 0.94];

const ROW_TOP = [
  { ch: 'H', y: 0, r: 7, c1: '#1cb849', c2: '#0e7a2e', id: 'g' },
  { ch: 'A', y: 3.5, r: 3.5, c1: '#257df5', c2: '#1049a8', id: 'b' },
  { ch: 'P', y: 5, r: 0, c1: '#f03440', c2: '#ad121d', id: 'r' },
  { ch: 'P', y: 3.5, r: -3.5, c1: '#ff8e24', c2: '#c45604', id: 'o' },
  { ch: 'Y', y: 0, r: -7, c1: '#933df0', c2: '#5c14a6', id: 'p' },
];

const ROW_BOTTOM = [
  { ch: 'N', y: 0, r: 8, c1: '#ff8e24', c2: '#c45604', id: 'o2' },
  { ch: 'E', y: 3.5, r: 5, c1: '#933df0', c2: '#5c14a6', id: 'p2' },
  { ch: 'W', y: 6.5, r: 2.5, c1: '#1cb849', c2: '#0e7a2e', id: 'g2' },
  { ch: null, gap: true },
  { ch: 'Y', y: 7.5, r: 1, c1: '#f03440', c2: '#ad121d', id: 'r2' },
  { ch: 'E', y: 7.5, r: -1, c1: '#257df5', c2: '#1049a8', id: 'b2' },
  { ch: 'A', y: 6.5, r: -2.5, c1: '#f5b922', c2: '#b87b04', id: 'y2' },
  { ch: 'R', y: 3.5, r: -5, c1: '#933df0', c2: '#5c14a6', id: 'p3' },
  { ch: '2027', y: 0, r: -8, wide: true, c1: '#173560', c2: '#0a1932', id: 'yr', goldText: true },
];

function formatCountdown(ms) {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const h = String(Math.floor(totalSec / 3600)).padStart(2, '0');
  const m = String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0');
  const s = String(totalSec % 60).padStart(2, '0');
  return { h, m, s };
}

// Authentic 7-segment digit map (a, b, c, d, e, f, g)
const SEG_MAP = {
  '0': [1, 1, 1, 1, 1, 1, 0],
  '1': [0, 1, 1, 0, 0, 0, 0],
  '2': [1, 1, 0, 1, 1, 0, 1],
  '3': [1, 1, 1, 1, 0, 0, 1],
  '4': [0, 1, 1, 0, 0, 1, 1],
  '5': [1, 0, 1, 1, 0, 1, 1],
  '6': [1, 0, 1, 1, 1, 1, 1],
  '7': [1, 1, 1, 0, 0, 0, 0],
  '8': [1, 1, 1, 1, 1, 1, 1],
  '9': [1, 1, 1, 1, 0, 1, 1],
};

function LcdDigit({ ch }) {
  const on = SEG_MAP[ch] || [0, 0, 0, 0, 0, 0, 0];
  const offColor = 'rgba(18, 26, 22, 0.08)';
  const onColor = '#0f1614';
  const segs = [
    'M5,2 L17,2 L15,5 L7,5 Z',           // a (top)
    'M18,3 L20,5 L19,17 L16,15 L16,6 Z', // b (top-right)
    'M16,19 L19,18 L18,30 L16,32 L14,29 L15,20 Z', // c (bot-right)
    'M6,30 L14,30 L16,33 L4,33 Z',       // d (bottom)
    'M3,18 L6,20 L5,29 L2,32 L1,30 Z',   // e (bot-left)
    'M4,3 L7,6 L6,15 L3,17 L2,5 Z',      // f (top-left)
    'M5,16 L15,16 L17,17.5 L15,19 L5,19 L3,17.5 Z', // g (middle)
  ];
  return (
    <svg width="20" height="32" viewBox="0 0 21 35" aria-hidden="true" style={{ display: 'block' }}>
      {segs.map((d, i) => (
        <path key={i} d={d} fill={on[i] ? onColor : offColor} />
      ))}
    </svg>
  );
}

function LcdColon({ visible }) {
  return (
    <svg width="6" height="32" viewBox="0 0 6 35" aria-hidden="true" style={{ display: 'block' }}>
      <circle cx="3" cy="12" r="1.9" fill={visible ? '#0f1614' : 'rgba(18,26,22,0.1)'} />
      <circle cx="3" cy="23" r="1.9" fill={visible ? '#0f1614' : 'rgba(18,26,22,0.1)'} />
    </svg>
  );
}

function DigitalLcdClock({ remainingMs, is2027 }) {
  const { h, m, s } = formatCountdown(remainingMs);
  const blink = Number(s) % 2 === 0;
  return (
    <div
      className="ny27-clock ny27-no-fire"
      aria-live="polite"
      aria-label={is2027 ? '2027' : `${h}:${m}:${s}`}
    >
      <span className="ny27-clock-btn" aria-hidden="true" />
      <div className="ny27-clock-bezel">
        <div className="ny27-clock-lcd">
          {is2027 ? (
            <>
              <LcdDigit ch="2" />
              <LcdDigit ch="0" />
              <LcdDigit ch="2" />
              <LcdDigit ch="7" />
            </>
          ) : (
            <>
              <LcdDigit ch={h[0]} />
              <LcdDigit ch={h[1]} />
              <LcdColon visible={blink} />
              <LcdDigit ch={m[0]} />
              <LcdDigit ch={m[1]} />
              <LcdColon visible={blink} />
              <LcdDigit ch={s[0]} />
              <LcdDigit ch={s[1]} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function PennantFlag({ ch, wide = false, delay = 0, baseRot = 0, offsetY = 0, boost = false, c1 = '#143058', c2 = '#07152b', gid = 'n', goldText = false }) {
  const w = wide ? 64 : 37;
  const h = 44;
  const gradId = `ny27-fg-${gid}`;
  return (
    <span
      className={`ny27-flag-wrap${boost ? ' is-boost' : ''}`}
      style={{
        width: `${w}px`,
        height: `${h}px`,
        marginTop: `${offsetY}px`,
        '--r': `${baseRot}deg`,
        animationDelay: `${delay}s`,
      }}
      aria-hidden="true"
    >
      <svg viewBox={`0 0 ${w} ${h}`} className="ny27-flag-svg">
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={c1} />
            <stop offset="100%" stopColor={c2} />
          </linearGradient>
          <linearGradient id="ny27-gold-txt" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fff7c2" />
            <stop offset="48%" stopColor="#ffd54f" />
            <stop offset="100%" stopColor="#d99416" />
          </linearGradient>
        </defs>
        <polygon
          points={`1.5,1.5 ${w - 1.5},1.5 ${w - 1.5},${h - 1.5} ${w / 2},${h - 10} 1.5,${h - 1.5}`}
          fill={`url(#${gradId})`}
          stroke={goldText ? '#f5c542' : '#ffffff'}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <polygon
          points={`4.5,4.5 ${w - 4.5},4.5 ${w - 4.5},${h - 5.5} ${w / 2},${h - 12.5} 4.5,${h - 5.5}`}
          fill="none"
          stroke={goldText ? 'rgba(255,219,112,0.85)' : 'rgba(255,255,255,0.48)'}
          strokeWidth="1"
          strokeLinejoin="round"
        />
        <text
          x={w / 2}
          y={wide ? 25 : 26.5}
          textAnchor="middle"
          fill={goldText ? 'url(#ny27-gold-txt)' : '#ffffff'}
          fontSize={wide ? '18' : '22'}
          fontWeight="900"
          fontFamily="Outfit, system-ui, sans-serif"
          letterSpacing={wide ? '-0.4' : '0'}
          style={{ filter: 'drop-shadow(0 1px 1px rgba(0,0,0,0.28))' }}
        >
          {ch}
        </text>
      </svg>
    </span>
  );
}

function RibbonBow({ flip = false }) {
  return (
    <svg
      width="18"
      height="14"
      viewBox="0 0 20 16"
      aria-hidden="true"
      className="ny27-bow"
      style={{ transform: flip ? 'scaleX(-1)' : undefined }}
    >
      <path d="M10,7 C6,1 1,2 2,7 C3,11 7,9 10,8 Z" fill="#0d2240" stroke="#ffd54f" strokeWidth="1.1" />
      <path d="M10,7 C14,1 19,2 18,7 C17,11 13,9 10,8 Z" fill="#0d2240" stroke="#ffd54f" strokeWidth="1.1" />
      <path d="M9,8 L6,15 L9,13 L10,9 Z" fill="#0d2240" stroke="#ffd54f" strokeWidth="0.7" />
      <path d="M11,8 L14,15 L11,13 L10,9 Z" fill="#0d2240" stroke="#ffd54f" strokeWidth="0.7" />
      <circle cx="10" cy="7.5" r="2.2" fill="#ffd54f" />
    </svg>
  );
}

export default function NewYear2027Overlay({ containerRef }) {
  const [mounted, setMounted] = useState(false);
  const [expired, setExpired] = useState(false);
  const [is2027, setIs2027] = useState(false);
  const [remainingMs, setRemainingMs] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [flutterBoost, setFlutterBoost] = useState(false);
  const [fabPos, setFabPos] = useState(null); // { x, y } in px relative to hero once dragged
  const [isDraggingFab, setIsDraggingFab] = useState(false);

  const canvasRef = useRef(null);
  const fabDragRef = useRef({ active: false, moved: false, startX: 0, startY: 0, origX: 0, origY: 0 });
  const sizeRef = useRef({ w: 1200, h: 700 });
  const rocketsRef = useRef([]);
  const embersRef = useRef([]);
  const sparksRef = useRef([]);
  const flashesRef = useRef([]);
  const rafRef = useRef(null);
  const finaleEndRef = useRef(0);
  const lastLaunchRef = useRef(0);
  const autoFiredRef = useRef(false);

  const syncCanvasSize = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const w = Math.max(1, Math.round(canvas.clientWidth));
    const h = Math.max(1, Math.round(canvas.clientHeight));
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    sizeRef.current = { w, h };
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      const ctx = canvas.getContext('2d');
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }, []);

  const explodeAt = useCallback(
    (x, y, palette, small = false) => {
      if (reducedMotion) return;
      const isMobile = sizeRef.current.w < 701;
      const maxSparks = isMobile ? 110 : 220;
      const sparks = sparksRef.current;
      if (sparks.length > maxSparks) {
        sparks.splice(0, sparks.length - maxSparks + 36);
      }

      // Cheap soft flash circle (no radial gradient allocation)
      flashesRef.current.push({ x, y, r: small ? 18 : 34, alpha: 0.72, color: palette[0] });

      const rayCount = small ? (isMobile ? 18 : 26) : (isMobile ? 28 : 44);
      for (let i = 0; i < rayCount; i++) {
        const angle = (Math.PI * 2 * i) / rayCount + (Math.random() - 0.5) * 0.08;
        const speed = (small ? 2.5 : 3.8) + Math.random() * (small ? 2.0 : 3.2);
        sparks.push({
          x,
          y,
          tx: x, // stored tail anchor (lagged smoothly for crisp long ray)
          ty: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: (small ? 0.018 : 0.013) + Math.random() * 0.007,
          width: small ? 2.1 : 2.6,
          gravity: 0.055,
          drag: 0.96,
          color: i % 3 === 0 ? palette[1] : palette[0],
        });
      }

      // Bright inner contrasting core ring
      const innerCount = isMobile ? 10 : 16;
      for (let i = 0; i < innerCount; i++) {
        const angle = (Math.PI * 2 * i) / innerCount;
        const speed = (small ? 1.2 : 1.8) + Math.random() * 1.1;
        sparks.push({
          x,
          y,
          tx: x,
          ty: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: 0.02 + Math.random() * 0.008,
          width: 2.0,
          gravity: 0.038,
          drag: 0.955,
          color: palette[2],
        });
      }
    },
    [reducedMotion]
  );

  const launchRocket = useCallback(
    (startX, startY, targetX, targetY, paletteIdx = null, small = false) => {
      if (reducedMotion) return;
      if (rocketsRef.current.length >= 6) return;
      const palette =
        paletteIdx != null
          ? BURST_PALETTES[paletteIdx % BURST_PALETTES.length]
          : BURST_PALETTES[Math.floor(Math.random() * BURST_PALETTES.length)];
      const frames = small ? 24 : 36 + Math.random() * 8;
      const gravity = 0.095;
      const vx = (targetX - startX) / frames;
      const vy = (targetY - startY - 0.5 * gravity * frames * frames) / frames;

      rocketsRef.current.push({
        x: startX,
        y: startY,
        vx,
        vy,
        gravity,
        life: frames,
        tx: startX,
        ty: startY,
        palette,
        small,
      });
    },
    [reducedMotion]
  );

  const ensureLoop = useCallback(() => {
    if (rafRef.current || reducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const tick = (now) => {
      const { w, h } = sizeRef.current;
      ctx.clearRect(0, 0, w, h);
      ctx.lineCap = 'round';

      const isMobile = w < 701;
      const finaleRunning = now < finaleEndRef.current;

      if (finaleRunning && now - lastLaunchRef.current > (isMobile ? 760 : 520)) {
        lastLaunchRef.current = now;
        const slot = LAUNCH_SLOTS[Math.floor(Math.random() * LAUNCH_SLOTS.length)];
        const sx = w * (slot + (Math.random() - 0.5) * 0.04);
        const sy = h * 0.96;
        const tx = w * Math.min(0.95, Math.max(0.08, slot + (Math.random() - 0.5) * 0.08));
        const ty = h * (0.16 + Math.random() * 0.18);
        launchRocket(sx, sy, tx, ty, null, false);
      }

      // 1. Cheap translucent apex flashes
      const flashes = flashesRef.current;
      for (let i = flashes.length - 1; i >= 0; i--) {
        const f = flashes[i];
        f.alpha -= 0.075;
        f.r += 3.0;
        if (f.alpha <= 0.02) {
          flashes.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = f.alpha * 0.45;
        ctx.fillStyle = f.color;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = f.alpha * 0.7;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r * 0.42, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Shedding mini rocket embers
      const embers = embersRef.current;
      for (let i = embers.length - 1; i >= 0; i--) {
        const e = embers[i];
        e.x += e.vx;
        e.y += e.vy;
        e.vy += 0.06;
        e.alpha -= 0.04;
        if (e.alpha <= 0.04) {
          embers.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = e.alpha;
        ctx.fillStyle = e.color;
        ctx.fillRect(e.x, e.y, e.size, e.size);
      }

      // 3. Ascending rockets with bold 2-pass glowing comet tails (fast & vivid!)
      const rockets = rocketsRef.current;
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        // Smooth lagged tail anchor gives a long sweeping comet curve without storing 28 points!
        r.tx += (r.x - r.tx) * 0.14;
        r.ty += (r.y - r.ty) * 0.14;
        r.x += r.vx;
        r.y += r.vy;
        r.vy += r.gravity;
        r.life -= 1;

        if (embers.length < (isMobile ? 28 : 56) && Math.random() > 0.35) {
          embers.push({
            x: r.x + (Math.random() - 0.5) * 4,
            y: r.y + (Math.random() - 0.5) * 4,
            vx: (Math.random() - 0.5) * 0.8,
            vy: Math.random() * 0.8 + 0.3,
            alpha: 0.95,
            size: 2.5,
            color: Math.random() > 0.45 ? '#ffe14d' : r.palette[0],
          });
        }

        // Wide saturated outer tail
        ctx.globalAlpha = 0.58;
        ctx.strokeStyle = r.palette[0];
        ctx.lineWidth = r.small ? 6.5 : 8.5;
        ctx.beginPath();
        ctx.moveTo(r.tx, r.ty);
        ctx.lineTo(r.x, r.y);
        ctx.stroke();

        // Bright golden/white inner comet core
        ctx.globalAlpha = 0.96;
        ctx.strokeStyle = '#fff5b8';
        ctx.lineWidth = r.small ? 2.4 : 3.4;
        ctx.beginPath();
        ctx.moveTo(r.tx + (r.x - r.tx) * 0.25, r.ty + (r.y - r.ty) * 0.25);
        ctx.lineTo(r.x, r.y);
        ctx.stroke();

        // Crisp glowing rocket head
        ctx.globalAlpha = 1;
        ctx.fillStyle = r.palette[0];
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.small ? 4.2 : 5.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.4, 0, Math.PI * 2);
        ctx.fill();

        if (r.life <= 0 || r.vy >= 0.35) {
          rockets.splice(i, 1);
          explodeAt(r.x, r.y, r.palette, r.small);
        }
      }

      // 4. Starburst sparks (ONLY 1–2 draw calls per spark -> silky 60 FPS!)
      const sparks = sparksRef.current;
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.tx += (s.x - s.tx) * 0.16;
        s.ty += (s.y - s.ty) * 0.16;
        s.x += s.vx;
        s.y += s.vy;
        s.vy += s.gravity;
        s.vx *= s.drag;
        s.vy *= s.drag;
        s.alpha -= s.decay;

        if (s.alpha <= 0.03) {
          sparks.splice(i, 1);
          continue;
        }

        // Bold vivid color streak
        ctx.globalAlpha = s.alpha * 0.94;
        ctx.strokeStyle = s.color;
        ctx.lineWidth = s.width;
        ctx.beginPath();
        ctx.moveTo(s.tx, s.ty);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();

        // Crisp hot-white tip dot
        ctx.globalAlpha = s.alpha;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(s.x - 1.1, s.y - 1.1, 2.2, 2.2);
      }

      ctx.globalAlpha = 1;

      if (finaleRunning || rockets.length > 0 || sparks.length > 0 || flashes.length > 0 || embers.length > 0) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        // Sleep completely when idle — zero background CPU!
        rafRef.current = null;
        ctx.clearRect(0, 0, w, h);
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [explodeAt, launchRocket, reducedMotion]);

  const startFinale = useCallback(() => {
    if (reducedMotion) return;
    syncCanvasSize();
    const { w, h } = sizeRef.current;
    finaleEndRef.current = performance.now() + 9000;
    lastLaunchRef.current = 0;

    launchRocket(w * 0.23, h * 0.96, w * 0.24, h * 0.22, 0, false);
    setTimeout(() => launchRocket(w * 0.68, h * 0.96, w * 0.67, h * 0.2, 1, false), 160);
    setTimeout(() => launchRocket(w * 0.8, h * 0.96, w * 0.78, h * 0.19, 2, false), 320);
    ensureLoop();
  }, [ensureLoop, launchRocket, reducedMotion, syncCanvasSize]);

  // Mount, expiry, reduced-motion, ResizeObserver caching
  useEffect(() => {
    const now = Date.now();
    if (now >= END_THEME_MS) {
      setExpired(true);
      setMounted(true);
      return;
    }
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onMq = (e) => setReducedMotion(e.matches);
    mq.addEventListener?.('change', onMq);

    const diff = NEW_YEAR_MS - now;
    setIs2027(diff <= 0);
    setRemainingMs(Math.max(0, diff));

    // Restore user's saved draggable Celebrate button position
    try {
      const saved = JSON.parse(localStorage.getItem('ls_ny27_fab_pos_v1') || 'null');
      if (saved && typeof saved.x === 'number' && typeof saved.y === 'number') {
        setFabPos(saved);
      }
    } catch {}

    setMounted(true);

    return () => {
      mq.removeEventListener?.('change', onMq);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!mounted || expired) return;
    syncCanvasSize();
    const el = canvasRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => syncCanvasSize());
    ro.observe(el);
    return () => ro.disconnect();
  }, [mounted, expired, syncCanvasSize]);

  // Lightweight ambient timer (sleeps rAF between launches!)
  useEffect(() => {
    if (!mounted || expired || reducedMotion) return;
    const fireAmbient = () => {
      if (document.hidden) return;
      syncCanvasSize();
      const { w, h } = sizeRef.current;
      const slot = LAUNCH_SLOTS[Math.floor(Math.random() * LAUNCH_SLOTS.length)];
      launchRocket(w * slot, h * 0.96, w * (slot + (Math.random() - 0.5) * 0.05), h * (0.16 + Math.random() * 0.15), null, false);
      ensureLoop();
    };
    const t0 = setTimeout(fireAmbient, 400);
    const t1 = setTimeout(fireAmbient, 950);
    const iv = setInterval(fireAmbient, 4200);
    return () => {
      clearTimeout(t0);
      clearTimeout(t1);
      clearInterval(iv);
    };
  }, [mounted, expired, reducedMotion, launchRocket, ensureLoop, syncCanvasSize]);

  // Countdown tick
  useEffect(() => {
    if (!mounted || expired) return;
    const t = setInterval(() => {
      const now = Date.now();
      if (now >= END_THEME_MS) {
        setExpired(true);
        return;
      }
      const diff = NEW_YEAR_MS - now;
      if (diff <= 0) {
        setIs2027(true);
        setRemainingMs(0);
        if (!autoFiredRef.current) {
          autoFiredRef.current = true;
          startFinale();
        }
      } else {
        setIs2027(false);
        setRemainingMs(diff);
      }
    }, 1000);
    return () => clearInterval(t);
  }, [mounted, expired, startFinale]);

  useEffect(() => {
    if (!mounted || expired || reducedMotion) return;
    if (is2027 && !autoFiredRef.current) {
      autoFiredRef.current = true;
      startFinale();
    }
  }, [mounted, expired, is2027, reducedMotion, startFinale]);

  // Tap empty hero space -> shoot a mini-rocket up to your tap!
  useEffect(() => {
    if (!mounted || expired || reducedMotion) return;
    const el = containerRef?.current;
    if (!el) return;
    const onPointerDown = (e) => {
      if (e.target.closest('button, a, input, select, textarea, [role="button"], .ny27-no-fire')) return;
      const rect = el.getBoundingClientRect();
      const tx = e.clientX - rect.left;
      const ty = Math.min(rect.height * 0.62, e.clientY - rect.top);
      syncCanvasSize();
      launchRocket(tx + (Math.random() - 0.5) * 28, rect.height * 0.96, tx, ty, null, true);
      ensureLoop();
    };
    el.addEventListener('pointerdown', onPointerDown);
    return () => el.removeEventListener('pointerdown', onPointerDown);
  }, [mounted, expired, reducedMotion, containerRef, launchRocket, ensureLoop, syncCanvasSize]);

  const handleBannerTap = () => {
    if (!reducedMotion) {
      setFlutterBoost(false);
      requestAnimationFrame(() => setFlutterBoost(true));
      setTimeout(() => setFlutterBoost(false), 1100);
      syncCanvasSize();
      const { w, h } = sizeRef.current;
      launchRocket(w * 0.28, h * 0.96, w * 0.26, h * 0.2, 0, true);
      launchRocket(w * 0.72, h * 0.96, w * 0.74, h * 0.2, 2, true);
      ensureLoop();
    }
  };

  const handleFabPointerDown = (e) => {
    const btn = e.currentTarget;
    const parent = containerRef?.current;
    if (!parent) return;
    const bRect = btn.getBoundingClientRect();
    const pRect = parent.getBoundingClientRect();
    fabDragRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      origX: bRect.left - pRect.left,
      origY: bRect.top - pRect.top,
    };
    setIsDraggingFab(true);
    btn.setPointerCapture?.(e.pointerId);
    e.stopPropagation();
  };

  const handleFabPointerMove = (e) => {
    const d = fabDragRef.current;
    if (!d.active) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (!d.moved && Math.hypot(dx, dy) < 6) return;
    d.moved = true;
    const parent = containerRef?.current;
    const maxW = (parent?.clientWidth || window.innerWidth) - 64;
    const maxH = (parent?.clientHeight || window.innerHeight) - 64;
    const nx = Math.max(8, Math.min(maxW, d.origX + dx));
    const ny = Math.max(66, Math.min(maxH, d.origY + dy));
    setFabPos({ x: nx, y: ny });
  };

  const handleFabPointerUp = (e) => {
    const d = fabDragRef.current;
    if (!d.active) return;
    d.active = false;
    setIsDraggingFab(false);
    e.currentTarget.releasePointerCapture?.(e.pointerId);
    if (d.moved) {
      setFabPos((cur) => {
        if (cur) {
          try { localStorage.setItem('ls_ny27_fab_pos_v1', JSON.stringify(cur)); } catch {}
        }
        return cur;
      });
    } else {
      startFinale();
    }
  };

  if (!mounted || expired) return null;

  const sideBulbsLeft = [
    { x: 5, y: 15, c: '#ffd54f' }, { x: 13, y: 23, c: '#fff3b0' },
    { x: 22, y: 25, c: '#ffd54f' }, { x: 31, y: 18, c: '#ffefc2' },
  ];
  const sideBulbsRight = [
    { x: 69, y: 18, c: '#ffefc2' }, { x: 78, y: 25, c: '#ffd54f' },
    { x: 87, y: 23, c: '#fff3b0' }, { x: 95, y: 15, c: '#ffd54f' },
  ];

  return (
    <>
      <style>{NY_CSS}</style>

      <div className="ny27-garland" aria-hidden="true">
        <svg viewBox="0 0 1000 40" preserveAspectRatio="none" className="ny27-garland-svg">
          <path d="M0,4 Q190,40 368,10" fill="none" stroke="rgba(255,224,130,0.8)" strokeWidth="1.8" />
          <path d="M632,10 Q810,40 1000,4" fill="none" stroke="rgba(255,224,130,0.8)" strokeWidth="1.8" />
        </svg>
        {[...sideBulbsLeft, ...sideBulbsRight].map((b, i) => (
          <span
            key={i}
            className="ny27-gbulb"
            style={{ left: `${b.x}%`, top: `${b.y}px`, '--b': b.c, animationDelay: `${i * 0.28}s` }}
          />
        ))}
      </div>

      <canvas ref={canvasRef} className="ny27-canvas" aria-hidden="true" />

      {/* Retro 7-segment LCD digital clock in the top-right corner (time only) */}
      <DigitalLcdClock remainingMs={remainingMs} is2027={is2027} />

      <div className="ny27-wrap">
        <button
          type="button"
          onClick={handleBannerTap}
          className={`ny27-banner${reducedMotion ? ' is-still' : ''}`}
          aria-label="Happy New Year 2027 — tap to flutter and launch fireworks"
          title="Tap to flutter & fire rockets!"
        >
          <span className="ny27-row ny27-row-top">
            <svg viewBox="0 0 190 16" preserveAspectRatio="none" className="ny27-cord" aria-hidden="true">
              <path d="M6,2 Q95,17 184,2" fill="none" stroke="#ffd54f" strokeWidth="1.8" />
            </svg>
            <RibbonBow />
            <span className="ny27-flags">
              {ROW_TOP.map((f, i) => (
                <PennantFlag
                  key={`t-${i}`}
                  ch={f.ch}
                  offsetY={f.y}
                  baseRot={f.r}
                  delay={i * 0.16}
                  boost={flutterBoost}
                  c1={f.c1}
                  c2={f.c2}
                  gid={f.id}
                />
              ))}
            </span>
            <RibbonBow flip />
          </span>

          <span className="ny27-row ny27-row-bot">
            <svg viewBox="0 0 380 20" preserveAspectRatio="none" className="ny27-cord ny27-cord-bot" aria-hidden="true">
              <path d="M6,2 Q190,21 374,2" fill="none" stroke="#ffd54f" strokeWidth="2.2" />
            </svg>
            <RibbonBow />
            <span className="ny27-flags">
              {ROW_BOTTOM.map((f, i) =>
                f.gap ? (
                  <span key={`b-${i}`} className="ny27-gap" />
                ) : (
                  <PennantFlag
                    key={`b-${i}`}
                    ch={f.ch}
                    wide={f.wide}
                    offsetY={f.y}
                    baseRot={f.r}
                    delay={0.25 + i * 0.11}
                    boost={flutterBoost}
                    c1={f.c1}
                    c2={f.c2}
                    gid={f.id}
                    goldText={f.goldText}
                  />
                )
              )}
            </span>
            <RibbonBow flip />
          </span>
        </button>
      </div>

      {!reducedMotion && (
        <button
          type="button"
          className={`ny27-celebrate-fab ny27-no-fire${isDraggingFab ? ' is-dragging' : ''}`}
          style={
            fabPos
              ? { left: `${fabPos.x}px`, top: `${fabPos.y}px`, right: 'auto', bottom: 'auto' }
              : undefined
          }
          onPointerDown={handleFabPointerDown}
          onPointerMove={handleFabPointerMove}
          onPointerUp={handleFabPointerUp}
          onPointerCancel={handleFabPointerUp}
          aria-label="Celebrate — tap for fireworks, drag to move"
          title="Tap for fireworks • Drag to move anywhere"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
          </svg>
        </button>
      )}
    </>
  );
}

const NY_CSS = `
.ny27-garland{position:absolute;left:0;right:0;top:64px;height:40px;pointer-events:none;z-index:6}
.ny27-garland-svg{width:100%;height:100%;display:block}
.ny27-gbulb{position:absolute;width:8px;height:8px;margin-left:-4px;border-radius:50%;background:var(--b);box-shadow:0 0 9px 2px var(--b);animation:ny27-glow 2.4s ease-in-out infinite alternate}
.ny27-canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:8;will-change:transform}
.ny27-wrap{position:absolute;top:68px;left:50%;transform:translateX(-50%);z-index:12;display:flex;flex-direction:column;align-items:center;gap:8px;pointer-events:none;width:max-content;max-width:96vw}
.ny27-banner{background:none;border:0;padding:0;display:flex;flex-direction:column;align-items:center;gap:0;cursor:pointer;pointer-events:auto;font-family:"Outfit",system-ui,sans-serif}
.ny27-row{position:relative;display:inline-flex;align-items:flex-start;justify-content:center}
.ny27-row-bot{margin-top:-3px}
.ny27-cord{position:absolute;top:1px;left:8px;right:8px;width:calc(100% - 16px);height:14px;pointer-events:none;z-index:1}
.ny27-cord-bot{height:16px}
.ny27-bow{flex-shrink:0;margin-top:0;z-index:3;filter:drop-shadow(0 2px 3px rgba(0,0,0,0.35))}
.ny27-flags{position:relative;z-index:2;display:inline-flex;align-items:flex-start;gap:2.5px;padding:0 2px}
.ny27-gap{display:inline-block;width:8px}
.ny27-flag-wrap{display:inline-block;transform-origin:50% 0;transform:rotate(var(--r));animation:ny27-breeze 4.2s ease-in-out infinite;filter:drop-shadow(0 4px 7px rgba(4,16,38,0.44))}
.ny27-flag-wrap.is-boost{animation:ny27-flutter 0.9s ease-in-out}
.ny27-banner.is-still .ny27-flag-wrap{animation:none}
.ny27-flag-svg{width:100%;height:100%;display:block}
.ny27-clock{position:absolute;top:76px;right:22px;z-index:16;pointer-events:auto;display:flex;flex-direction:column;align-items:center}
.ny27-clock-btn{width:46px;height:4px;border-radius:4px 4px 0 0;background:linear-gradient(180deg,#3d434e,#181b21);box-shadow:0 -1px 2px rgba(255,255,255,.15) inset;margin-bottom:-1px}
.ny27-clock-bezel{padding:7px 9px;border-radius:14px;background:linear-gradient(165deg,#3a3f4a 0%,#16181e 48%,#0a0b0e 100%);border:1.5px solid rgba(255,255,255,.22);box-shadow:0 4px 0 #07080a,0 12px 26px rgba(4,16,38,.44),inset 0 1px 1px rgba(255,255,255,.28)}
.ny27-clock-lcd{display:flex;align-items:center;gap:2px;padding:7px 11px;border-radius:8px;background:linear-gradient(180deg,#e1e8e3 0%,#cfd8d2 100%);border:1.5px solid #2b312d;box-shadow:inset 0 2px 6px rgba(0,0,0,.22),inset 0 -1px 0 rgba(255,255,255,.6)}
.ny27-celebrate-fab{position:absolute;right:24px;bottom:142px;z-index:20;width:54px;height:54px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;padding:0;border:2.5px solid #fff7cc;background:linear-gradient(180deg,#ffe066 0%,#ffaa00 100%);color:#17283d;cursor:grab;touch-action:none;user-select:none;box-shadow:0 4px 0 #b87400,0 10px 24px rgba(4,18,44,.38);transition:transform .12s ease,box-shadow .12s ease;animation:ny27-fab-pulse 3s ease-in-out infinite}
.ny27-celebrate-fab:hover{transform:scale(1.07)}
.ny27-celebrate-fab.is-dragging{cursor:grabbing;animation:none;transform:scale(1.1);box-shadow:0 14px 30px rgba(4,18,44,.45)}
.ny27-celebrate-fab:active{transform:scale(0.95)}
@keyframes ny27-fab-pulse{0%,100%{box-shadow:0 4px 0 #b87400,0 0 0 0 rgba(255,213,79,.45),0 10px 24px rgba(4,18,44,.38)}50%{box-shadow:0 4px 0 #b87400,0 0 0 10px rgba(255,213,79,0),0 10px 24px rgba(4,18,44,.38)}}
@keyframes ny27-breeze{0%,100%{transform:rotate(calc(var(--r) - 1.6deg))}50%{transform:rotate(calc(var(--r) + 1.6deg))}}
@keyframes ny27-flutter{0%{transform:rotate(var(--r))}25%{transform:rotate(calc(var(--r) + 9deg))}55%{transform:rotate(calc(var(--r) - 7deg))}80%{transform:rotate(calc(var(--r) + 3.5deg))}100%{transform:rotate(var(--r))}}
@keyframes ny27-glow{from{opacity:.6;transform:scale(.92)}to{opacity:1;transform:scale(1.1)}}
@media (max-width:700px){
  .ny27-garland{display:none}
  .ny27-wrap{position:absolute;top:56px;left:50%;transform:translateX(-50%);margin:0;z-index:12;gap:0}
  .ny27-banner{transform:scale(0.66);transform-origin:top center;margin-bottom:-14px}
  .ny27-clock{position:absolute;top:60px;right:10px;margin:0;transform:scale(0.56);transform-origin:top right;z-index:14}
  .ny27-celebrate-fab{position:fixed;right:14px;bottom:18px;width:48px;height:48px;z-index:35}
}
@media (prefers-reduced-motion:reduce){
  .ny27-flag-wrap,.ny27-gbulb{animation:none}
}
`;
