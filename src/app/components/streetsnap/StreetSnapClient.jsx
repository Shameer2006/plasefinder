'use client';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useEffect, useState, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  STARTER_SNAPS,
  formatDistance,
  getLocalDeleteTokens,
  getLocalLikes,
  removeLocalDeleteToken,
  setLocalLike,
} from '@/lib/streetsnap';
import { useGameStore } from '@/lib/store';
import PolaroidCard from './PolaroidCard';
import StreetSnapUploadModal from './StreetSnapUploadModal';

const LeafletPinPicker = dynamic(() => import('./LeafletPinPicker'), {
  ssr: false,
  loading: () => (
    <div style={{ height: '260px', borderRadius: '14px', background: 'rgba(0,0,0,0.22)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#e6f3ff' }}>
      Loading map...
    </div>
  ),
});

const SHARE_TEXT = 'Can you guess where this photo was taken? Play it on LostStreet - no login needed.';

function buildShareUrl(id, roomCode) {
  const room = roomCode ? `&room=${encodeURIComponent(String(roomCode).toUpperCase())}` : '';
  return `${window.location.origin}/street-snap?snap=${encodeURIComponent(id)}${room}`;
}

export default function StreetSnapClient() {
  const searchParams = useSearchParams();
  const initialSnapId = searchParams?.get('snap');
  const openPostParam = searchParams?.get('post') === '1';
  const roomParam = (searchParams?.get('room') || '').toUpperCase();

  const coins = useGameStore((s) => s.coins);
  const addCoins = useGameStore((s) => s.addCoins);

  const [snaps, setSnaps] = useState(STARTER_SNAPS);
  const [filterMode, setFilterMode] = useState('all'); // all | quiz | map
  const [idx, setIdx] = useState(0);
  const [likedMap, setLikedMap] = useState({});
  const [deleteTokens, setDeleteTokens] = useState({});
  const [showGuessModal, setShowGuessModal] = useState(false);
  const [showUpload, setShowUpload] = useState(openPostParam);
  const [guessPin, setGuessPin] = useState(null);
  const [guessResult, setGuessResult] = useState(null);
  const [hintRevealed, setHintRevealed] = useState(false);
  const [toast, setToast] = useState('');
  const [postedSnap, setPostedSnap] = useState(null);
  const [submittingGuess, setSubmittingGuess] = useState(false);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  useEffect(() => {
    setLikedMap(getLocalLikes());
    setDeleteTokens(getLocalDeleteTokens());
    const qs = roomParam ? `?room=${encodeURIComponent(roomParam)}` : '?limit=25';
    fetch(`/api/streetsnap${qs}`)
      .then((r) => (r.ok ? r.json() : null))
      .then(async (data) => {
        let list = Array.isArray(data?.snaps) ? data.snaps : [];
        // A shared link may point at a snap that is not in the public feed yet
        // (new post, or a private room snap), so fetch it directly.
        if (initialSnapId && /^snap_[a-f0-9]{10}$/.test(initialSnapId) && !list.some((s) => s.id === initialSnapId)) {
          try {
            const one = await fetch(`/api/streetsnap?snap=${encodeURIComponent(initialSnapId)}`).then((r) => (r.ok ? r.json() : null));
            if (Array.isArray(one?.snaps) && one.snaps.length > 0) list = [one.snaps[0], ...list];
          } catch {}
        }
        if (list.length > 0) {
          setSnaps(list);
          if (initialSnapId) {
            const found = list.findIndex((s) => s.id === initialSnapId);
            if (found >= 0) setIdx(found);
          }
        }
      })
      .catch(() => {});
  }, [initialSnapId, roomParam]);

  const visibleSnaps = useMemo(() => {
    if (filterMode === 'all') return snaps;
    return snaps.filter((s) => s.guessMode === filterMode);
  }, [snaps, filterMode]);

  const safeIdx = visibleSnaps.length > 0 ? idx % visibleSnaps.length : 0;
  const current = visibleSnaps[safeIdx] || null;
  const isLiked = current ? !!likedMap[current.id] : false;
  const canDelete = current ? !!deleteTokens[current.id] : false;

  const selectIndex = (nextIdx) => {
    setGuessPin(null);
    setGuessResult(null);
    setHintRevealed(false);
    setShowGuessModal(false);
    setIdx(nextIdx);
  };

  const go = (delta) => {
    if (visibleSnaps.length === 0) return;
    selectIndex((safeIdx + delta + visibleSnaps.length) % visibleSnaps.length);
  };

  const handleFilterChange = (mode) => {
    setFilterMode(mode);
    setIdx(0);
    setGuessPin(null);
    setGuessResult(null);
    setHintRevealed(false);
  };

  const handleLike = async () => {
    if (!current) return;
    const nextLiked = !isLiked;
    const step = nextLiked ? 1 : -1;
    setLocalLike(current.id, nextLiked);
    setLikedMap((prev) => ({ ...prev, [current.id]: nextLiked }));
    setSnaps((prev) =>
      prev.map((s) =>
        s.id === current.id ? { ...s, likesCount: Math.max(0, (s.likesCount || 0) + step) } : s
      )
    );
    fetch('/api/streetsnap/action', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ snapId: current.id, action: 'like', delta: step }),
    }).catch(() => {});
  };

  const handleRevealHint = () => {
    if (!current?.hint || hintRevealed) return;
    const cost = current.hintCost || 15;
    if ((coins || 0) < cost) {
      return showToast(`Need ${cost} coins to unlock this clue.`);
    }
    if (typeof addCoins === 'function') addCoins(-cost);
    setHintRevealed(true);
    showToast(`Clue unlocked (-${cost} coins)!`);
  };

  const submitGuess = async (quizIndex) => {
    if (!current || submittingGuess) return;
    setSubmittingGuess(true);
    try {
      const payload =
        current.guessMode === 'quiz'
          ? { snapId: current.id, guessOptionIndex: quizIndex }
          : { snapId: current.id, guessLat: guessPin?.lat, guessLng: guessPin?.lng };
      const res = await fetch('/api/streetsnap/guess', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not score guess.');
      setGuessResult(data);
      if (typeof data.correctCount === 'number' || typeof data.wrongCount === 'number') {
        setSnaps((prev) =>
          prev.map((s) =>
            s.id === current.id
              ? {
                  ...s,
                  correctCount: typeof data.correctCount === 'number' ? data.correctCount : (s.correctCount || 0),
                  wrongCount: typeof data.wrongCount === 'number' ? data.wrongCount : (s.wrongCount || 0),
                }
              : s
          )
        );
      }
      if (typeof addCoins === 'function' && data.coinsEarned) {
        addCoins(data.coinsEarned);
      }
    } catch (err) {
      showToast(err.message || 'Guess failed.');
    } finally {
      setSubmittingGuess(false);
    }
  };

  const handleReport = async () => {
    if (!current) return;
    const res = await fetch('/api/streetsnap/action', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ snapId: current.id, action: 'report', reason: 'User flag' }),
    });
    const data = await res.json();
    showToast(data.message || 'Reported for review.');
  };

  const handleDelete = async () => {
    if (!current || !canDelete) return;
    const res = await fetch('/api/streetsnap/action', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        snapId: current.id,
        action: 'delete',
        deleteToken: deleteTokens[current.id],
      }),
    });
    if (res.ok) {
      removeLocalDeleteToken(current.id);
      setDeleteTokens(getLocalDeleteTokens());
      setSnaps((prev) => prev.filter((s) => s.id !== current.id));
      setIdx(0);
      showToast('Snap permanently deleted.');
    }
  };

  const handleShare = () => {
    if (!current) return;
    const url = buildShareUrl(current.id, current.roomCode || roomParam);
    if (navigator.share) {
      navigator.share({ title: 'Guess where this photo was taken', text: SHARE_TEXT, url }).catch(() => {});
      return;
    }
    if (navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(url)
        .then(() => showToast('Challenge link copied!'))
        .catch(() => showToast(url));
    } else {
      showToast(url);
    }
  };

  return (
    <div
      style={{
        minHeight: '100dvh',
        background: 'linear-gradient(180deg, #3ba8f2 0%, #1d7ed6 48%, #0e4a8c 100%)',
        color: '#fff',
        fontFamily: '"Outfit", system-ui, sans-serif',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Subtle ocean map grid */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.08) 1.5px, transparent 1.5px), linear-gradient(90deg, rgba(255,255,255,0.08) 1.5px, transparent 1.5px)',
          backgroundSize: '40px 40px',
          pointerEvents: 'none',
        }}
      />

      {/* LostStreet Ocean-Glass Top Header */}
      <header
        style={{
          position: 'relative',
          zIndex: 10,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '12px clamp(1rem, 3vw, 2rem)',
          background: 'rgba(10, 44, 82, 0.72)',
          backdropFilter: 'blur(12px)',
          borderBottom: '2px solid rgba(255,255,255,0.18)',
          gap: '10px',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Link
            href="/"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              background: 'rgba(255,255,255,0.14)',
              border: '1.5px solid rgba(255,255,255,0.28)',
              color: '#fff',
              textDecoration: 'none',
              padding: '7px 14px',
              borderRadius: '14px',
              fontWeight: 800,
              fontSize: '0.85rem',
            }}
          >
            ‹ Home
          </Link>
          <div>
            <div style={{ fontWeight: 900, fontSize: '1.22rem', lineHeight: 1.05, letterSpacing: '-0.01em' }}>
              LostStreet <span style={{ color: '#ffc928' }}>Snap TV</span>
            </div>
            <div style={{ fontSize: '0.72rem', color: '#cde6ff', fontWeight: 600 }}>
              {roomParam ? `Private Room ${roomParam}` : 'Real Polaroids • Zero Login'}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span
            style={{
              background: 'rgba(8, 30, 58, 0.65)',
              border: '1.5px solid rgba(255, 201, 40, 0.45)',
              padding: '6px 13px',
              borderRadius: '999px',
              fontSize: '0.84rem',
              fontWeight: 800,
              color: '#ffc928',
            }}
          >
            {coins ?? 0} coins
          </span>
          <button
            type="button"
            onClick={() => setShowUpload(true)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              background: 'linear-gradient(180deg, #ffd54f 0%, #ffb703 100%)',
              color: '#17283d',
              border: 0,
              padding: '9px 18px',
              borderRadius: '16px',
              fontWeight: 900,
              fontSize: '0.88rem',
              cursor: 'pointer',
              fontFamily: 'inherit',
              boxShadow: '0 4px 0 #c98600',
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
              <circle cx="12" cy="13" r="4" />
            </svg>
            Snap Photo
          </button>
        </div>
      </header>

      {/* Main Stage */}
      <main
        style={{
          position: 'relative',
          zIndex: 5,
          flex: 1,
          maxWidth: '900px',
          width: '100%',
          margin: '0 auto',
          padding: '18px 16px 38px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '16px',
        }}
      >
        {toast && (
          <div
            role="status"
            style={{
              position: 'fixed',
              top: '76px',
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 10050,
              background: '#ffc928',
              color: '#142642',
              padding: '9px 18px',
              borderRadius: '999px',
              fontWeight: 900,
              fontSize: '0.88rem',
              boxShadow: '0 4px 0 #c98600, 0 10px 24px rgba(0,0,0,0.32)',
            }}
          >
            {toast}
          </div>
        )}

        {/* Mode Filter Pills + Meta Actions */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
            maxWidth: '580px',
            gap: '8px',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', gap: '6px', background: 'rgba(8, 42, 78, 0.5)', padding: '4px', borderRadius: '999px', border: '1.5px solid rgba(255,255,255,0.2)' }}>
            {[
              { id: 'all', label: 'All' },
              { id: 'quiz', label: '4-Choice' },
              { id: 'map', label: 'Map Pin' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => handleFilterChange(f.id)}
                style={{
                  border: 0,
                  borderRadius: '999px',
                  padding: '5px 12px',
                  fontSize: '0.78rem',
                  fontWeight: 800,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                  background: filterMode === f.id ? '#fffdf8' : 'transparent',
                  color: filterMode === f.id ? '#0c3e62' : '#e6f3ff',
                }}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '10px', alignItems: 'center', fontSize: '0.8rem', fontWeight: 700 }}>
            <span style={{ color: '#e6f3ff' }}>
              {visibleSnaps.length > 0 ? `${safeIdx + 1} / ${visibleSnaps.length}` : '0 / 0'}
            </span>
            <button type="button" onClick={handleShare} style={{ background: 'none', border: 0, color: '#ffe07d', fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit' }}>
              Share
            </button>
            <button type="button" onClick={handleReport} style={{ background: 'none', border: 0, color: '#fecaca', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>
              Report
            </button>
            {canDelete && (
              <button type="button" onClick={handleDelete} style={{ background: 'none', border: 0, color: '#fca5a5', fontWeight: 900, cursor: 'pointer', fontFamily: 'inherit' }}>
                Delete
              </button>
            )}
          </div>
        </div>

        {/* Explorer TV Frame around the Active Polaroid */}
        {current ? (
          <div style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px' }}>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous Polaroid"
              style={{
                flexShrink: 0,
                width: '44px',
                height: '44px',
                borderRadius: '14px',
                border: '2px solid rgba(255,255,255,0.45)',
                background: 'rgba(10, 44, 82, 0.72)',
                color: '#fff',
                fontWeight: 900,
                fontSize: '1.35rem',
                cursor: 'pointer',
                boxShadow: '0 4px 0 rgba(6, 26, 52, 0.6)',
              }}
            >
              ‹
            </button>

            <div style={{ flex: 1, maxWidth: '470px', padding: '10px 0' }}>
              <PolaroidCard
                snap={current}
                tilt={safeIdx % 2 === 0 ? -1.4 : 1.4}
                onClick={() => setShowGuessModal(true)}
              />
            </div>

            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next Polaroid"
              style={{
                flexShrink: 0,
                width: '44px',
                height: '44px',
                borderRadius: '14px',
                border: '2px solid rgba(255,255,255,0.45)',
                background: 'rgba(10, 44, 82, 0.72)',
                color: '#fff',
                fontWeight: 900,
                fontSize: '1.35rem',
                cursor: 'pointer',
                boxShadow: '0 4px 0 rgba(6, 26, 52, 0.6)',
              }}
            >
              ›
            </button>
          </div>
        ) : (
          <div style={{ background: 'rgba(10, 44, 82, 0.6)', border: '2px dashed rgba(255,255,255,0.35)', borderRadius: '20px', padding: '32px', textAlign: 'center', maxWidth: '440px' }}>
            <p style={{ margin: '0 0 12px', fontWeight: 700 }}>No snaps in this filter yet.</p>
            <button
              type="button"
              onClick={() => setShowUpload(true)}
              style={{ background: '#ffc928', color: '#142642', border: 0, padding: '10px 20px', borderRadius: '16px', fontWeight: 900, cursor: 'pointer', fontFamily: 'inherit' }}
            >
              Snap the First Polaroid
            </button>
          </div>
        )}

        {/* Hint Strip */}
        {current?.hint && (
          <div style={{ width: '100%', maxWidth: '470px', textAlign: 'center' }}>
            {hintRevealed ? (
              <div
                style={{
                  background: '#fffdf8',
                  color: '#142642',
                  border: '2px solid #f0b45a',
                  borderRadius: '14px',
                  padding: '9px 14px',
                  fontSize: '0.88rem',
                  fontWeight: 700,
                  boxShadow: '0 3px 0 rgba(201,132,36,0.4)',
                }}
              >
                <strong style={{ color: '#c98424' }}>Clue:</strong> {current.hint}
              </div>
            ) : (
              <button
                type="button"
                onClick={handleRevealHint}
                style={{
                  background: 'rgba(10, 44, 82, 0.58)',
                  border: '1.5px dashed rgba(255, 201, 40, 0.75)',
                  color: '#ffe07d',
                  padding: '7px 15px',
                  borderRadius: '999px',
                  fontSize: '0.82rem',
                  fontWeight: 800,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
              >
                Unlock Clue (-{current.hintCost || 15} coins)
              </button>
            )}
          </div>
        )}

        {/* Bottom Like & Guess Bar (Chunky 3D Buttons) */}
        {current && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              width: '100%',
              maxWidth: '470px',
              background: 'rgba(8, 42, 78, 0.72)',
              backdropFilter: 'blur(8px)',
              border: '2px solid rgba(255,255,255,0.28)',
              borderRadius: '24px',
              padding: '9px',
              boxShadow: '0 12px 30px rgba(4, 24, 52, 0.35)',
            }}
          >
            <button
              type="button"
              onClick={handleLike}
              aria-pressed={isLiked}
              style={{
                flex: 1,
                minHeight: '48px',
                borderRadius: '16px',
                border: isLiked ? '2px solid #ff7a6b' : '2px solid rgba(255,255,255,0.26)',
                background: isLiked
                  ? 'linear-gradient(180deg, #ff7a6b 0%, #e03e2d 100%)'
                  : 'rgba(255,255,255,0.12)',
                color: '#fff',
                fontWeight: 900,
                fontSize: '0.94rem',
                cursor: 'pointer',
                fontFamily: 'inherit',
                boxShadow: isLiked ? '0 4px 0 #9f2216' : 'none',
              }}
            >
              {isLiked ? 'Liked' : 'Like'} ({current.likesCount || 0})
            </button>

            <button
              type="button"
              onClick={() => {
                setGuessResult(null);
                setShowGuessModal(true);
              }}
              style={{
                flex: 1.5,
                minHeight: '48px',
                borderRadius: '16px',
                border: 0,
                background: 'linear-gradient(180deg, #34d97c 0%, #1db95f 100%)',
                color: '#053118',
                fontWeight: 900,
                fontSize: '1rem',
                cursor: 'pointer',
                fontFamily: 'inherit',
                boxShadow: '0 4px 0 #108441',
              }}
            >
              Guess ({current.guessMode === 'quiz' ? '4 Choices' : 'Map Pin'})
            </button>
          </div>
        )}

        {/* Polaroid Filmstrip Switcher */}
        {visibleSnaps.length > 1 && (
          <div
            aria-label="Browse all snaps"
            style={{
              display: 'flex',
              gap: '10px',
              overflowX: 'auto',
              maxWidth: '580px',
              width: '100%',
              padding: '6px 4px 4px',
              justifyContent: visibleSnaps.length <= 5 ? 'center' : 'flex-start',
            }}
          >
            {visibleSnaps.map((s, i) => {
              const active = i === safeIdx;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => selectIndex(i)}
                  aria-label={`View snap: ${s.caption}`}
                  style={{
                    flexShrink: 0,
                    width: '68px',
                    padding: '4px 4px 8px',
                    borderRadius: '7px',
                    border: active ? '2.5px solid #ffc928' : '2px solid rgba(255,255,255,0.45)',
                    background: '#fffdf8',
                    cursor: 'pointer',
                    transform: active ? 'scale(1.08) translateY(-2px)' : 'none',
                    opacity: active ? 1 : 0.78,
                    transition: 'all 0.2s ease',
                    boxShadow: active ? '0 8px 18px rgba(0,0,0,0.35)' : '0 3px 8px rgba(0,0,0,0.2)',
                  }}
                >
                  <img
                    src={s.imageUrl}
                    alt=""
                    style={{ width: '100%', aspectRatio: '4/3', objectFit: 'cover', borderRadius: '4px', display: 'block' }}
                  />
                </button>
              );
            })}
          </div>
        )}
      </main>

      {/* Guess Modal (Parchment & Ocean-Atlas Style) */}
      {showGuessModal && current && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Submit your guess"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowGuessModal(false);
          }}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9900,
            background: 'rgba(6, 28, 56, 0.82)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '14px',
          }}
        >
          <div
            style={{
              width: '100%',
              maxWidth: '520px',
              maxHeight: '90dvh',
              overflowY: 'auto',
              background: 'linear-gradient(170deg, #fffdf6 0%, #ffefc7 100%)',
              color: '#142642',
              border: '3px solid #f0b45a',
              borderRadius: '26px',
              padding: '22px',
              boxShadow: '0 6px 0 #c98424, 0 24px 60px rgba(0,0,0,0.45)',
              display: 'flex',
              flexDirection: 'column',
              gap: '14px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 900, color: '#0c3e62' }}>
                {current.guessMode === 'quiz' ? 'Pick the Right Place' : 'Drop a Pin on the Map'}
              </h2>
              <button
                type="button"
                onClick={() => setShowGuessModal(false)}
                aria-label="Close guess modal"
                style={{ width: '34px', height: '34px', borderRadius: '10px', border: '1.5px solid #e2cfa2', background: '#fff', color: '#0c3e62', fontWeight: 900, cursor: 'pointer' }}
              >
                ×
              </button>
            </div>

            {current.guessMode === 'quiz' ? (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '9px' }}>
                {(current.quizOptions || []).map((opt, i) => {
                  const isCorrectOpt = guessResult && guessResult.answer?.correctOptionIndex === i;
                  const letter = ['A', 'B', 'C', 'D'][i] || String(i + 1);
                  return (
                    <button
                      key={i}
                      type="button"
                      disabled={!!guessResult || submittingGuess}
                      onClick={() => submitGuess(i)}
                      style={{
                        minHeight: '50px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        textAlign: 'left',
                        padding: '10px 14px',
                        borderRadius: '14px',
                        border: isCorrectOpt ? '2px solid #15983a' : '2px solid #e5d2a7',
                        background: isCorrectOpt ? '#dff8e9' : '#fff',
                        color: '#142642',
                        fontWeight: 800,
                        fontSize: '0.96rem',
                        cursor: guessResult ? 'default' : 'pointer',
                        fontFamily: 'inherit',
                        boxShadow: isCorrectOpt ? '0 3px 0 #15983a' : '0 3px 0 #e5d2a7',
                      }}
                    >
                      <span
                        style={{
                          width: '28px',
                          height: '28px',
                          borderRadius: '9px',
                          background: isCorrectOpt ? '#15983a' : '#e5f2fc',
                          color: isCorrectOpt ? '#fff' : '#0c3e62',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 900,
                          fontSize: '0.84rem',
                          flexShrink: 0,
                        }}
                      >
                        {letter}
                      </span>
                      {opt}
                    </button>
                  );
                })}
              </div>
            ) : (
              <>
                <div style={{ borderRadius: '14px', overflow: 'hidden', border: '2px solid #e5d2a7' }}>
                  <LeafletPinPicker
                    value={guessPin}
                    onChange={guessResult ? undefined : setGuessPin}
                    revealAnswer={guessResult?.answer}
                    readOnly={!!guessResult}
                    height="270px"
                  />
                </div>
                {!guessResult && (
                  <button
                    type="button"
                    disabled={!guessPin || submittingGuess}
                    onClick={() => submitGuess()}
                    style={{
                      minHeight: '48px',
                      borderRadius: '18px',
                      border: 0,
                      background: guessPin ? 'linear-gradient(180deg, #34d97c 0%, #1db95f 100%)' : '#cbd5e1',
                      color: guessPin ? '#053118' : '#475569',
                      fontWeight: 900,
                      fontSize: '1rem',
                      cursor: guessPin ? 'pointer' : 'not-allowed',
                      fontFamily: 'inherit',
                      boxShadow: guessPin ? '0 4px 0 #108441' : 'none',
                    }}
                  >
                    {submittingGuess ? 'Scoring...' : 'Lock In Guess'}
                  </button>
                )}
              </>
            )}

            {guessResult && (
              <div
                style={{
                  padding: '15px',
                  borderRadius: '16px',
                  background: guessResult.correct ? '#dff8e9' : '#ffe8e3',
                  border: `2px solid ${guessResult.correct ? '#15983a' : '#e03e2d'}`,
                  textAlign: 'center',
                  color: '#142642',
                }}
              >
                <div style={{ fontSize: '1.25rem', fontWeight: 900 }}>
                  {guessResult.correct ? 'Spot On!' : 'Good Try!'} &bull; {guessResult.score} pts
                </div>
                {guessResult.distanceMeters != null && (
                  <div style={{ fontSize: '0.88rem', color: '#334155', marginTop: '4px' }}>
                    Distance error: <strong>{formatDistance(guessResult.distanceMeters)}</strong>
                  </div>
                )}
                <div style={{ fontSize: '0.86rem', color: '#b45309', fontWeight: 800, marginTop: '4px' }}>
                  +{guessResult.coinsEarned} coins earned
                </div>
                {(typeof guessResult.correctCount === 'number' || typeof guessResult.wrongCount === 'number') && (
                  <div style={{ marginTop: '8px', display: 'flex', justifyContent: 'center', gap: '8px', fontSize: '0.8rem', fontWeight: 800 }}>
                    <span style={{ color: '#0b6b3a', background: '#fff', border: '1px solid #86efac', padding: '3px 10px', borderRadius: '99px' }}>
                      ✓ {guessResult.correctCount ?? 0} Correct
                    </span>
                    <span style={{ color: '#b91c1c', background: '#fff', border: '1px solid #fca5a5', padding: '3px 10px', borderRadius: '99px' }}>
                      ✕ {guessResult.wrongCount ?? 0} Wrong
                    </span>
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => go(1)}
                  style={{
                    marginTop: '12px',
                    padding: '10px 22px',
                    borderRadius: '16px',
                    border: 0,
                    background: 'linear-gradient(180deg, #ffd54f 0%, #ffb703 100%)',
                    color: '#142642',
                    fontWeight: 900,
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                    boxShadow: '0 4px 0 #c98600',
                  }}
                >
                  Next Polaroid ›
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {postedSnap && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Share your snap with friends"
          onClick={(e) => { if (e.target === e.currentTarget) setPostedSnap(null); }}
          style={{ position: 'fixed', inset: 0, zIndex: 9960, background: 'rgba(4,18,38,0.86)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '14px' }}
        >
          <div style={{ width: '100%', maxWidth: '420px', background: 'linear-gradient(180deg, #0e4675 0%, #082f57 100%)', border: '2px solid rgba(255,201,40,0.45)', borderRadius: '24px', padding: '22px 20px', textAlign: 'center', boxShadow: '0 24px 64px rgba(0,0,0,0.55)', fontFamily: 'inherit' }}>
            <h2 style={{ margin: 0, fontSize: '1.35rem', fontWeight: 900, color: '#ffc928' }}>Your snap is posted!</h2>
            <p style={{ margin: '8px 0 14px', fontSize: '0.9rem', lineHeight: 1.5, color: '#cde2f5' }}>
              Send this link to your friends so they can guess where it was taken. They do not need to log in.
              {postedSnap.visibility !== 'room' && ' Your snap joins the public Street TV after a quick review, but your link works right now.'}
              {postedSnap.roomCode && ` Private room code: ${postedSnap.roomCode}.`}
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <button
                type="button"
                onClick={() => {
                  const url = buildShareUrl(postedSnap.id, postedSnap.roomCode);
                  if (navigator.share) {
                    navigator.share({ title: 'Guess where this photo was taken', text: SHARE_TEXT, url }).catch(() => {});
                  } else {
                    navigator.clipboard?.writeText(url).then(() => showToast('Challenge link copied!')).catch(() => showToast(url));
                  }
                }}
                style={{ minHeight: '48px', borderRadius: '16px', border: 0, background: 'linear-gradient(180deg, #ffd54f 0%, #ffb703 100%)', color: '#1b2738', fontWeight: 900, fontSize: '1rem', cursor: 'pointer', boxShadow: '0 4px 0 #c98600', fontFamily: 'inherit' }}
              >
                Share with friends
              </button>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(SHARE_TEXT + ' ' + buildShareUrl(postedSnap.id, postedSnap.roomCode))}`}
                target="_blank"
                rel="noopener noreferrer"
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '48px', borderRadius: '16px', background: '#25d366', color: '#053118', fontWeight: 900, textDecoration: 'none', boxShadow: '0 4px 0 #128a43' }}
              >
                Send on WhatsApp
              </a>
              <button
                type="button"
                onClick={() => navigator.clipboard?.writeText(buildShareUrl(postedSnap.id, postedSnap.roomCode)).then(() => showToast('Challenge link copied!')).catch(() => showToast(buildShareUrl(postedSnap.id, postedSnap.roomCode)))}
                style={{ minHeight: '46px', borderRadius: '16px', border: '1.5px solid rgba(255,255,255,0.35)', background: 'rgba(255,255,255,0.1)', color: '#fff', fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit' }}
              >
                Copy link
              </button>
              <button
                type="button"
                onClick={() => setPostedSnap(null)}
                style={{ minHeight: '44px', border: 0, background: 'none', color: '#cde2f5', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      <StreetSnapUploadModal
        isOpen={showUpload}
        onClose={() => setShowUpload(false)}
        onCreated={(data) => {
          showToast(data.message || 'Snap submitted!');
          if (data.snap?.id) {
            setPostedSnap({ id: data.snap.id, roomCode: data.snap.roomCode || null, visibility: data.snap.visibility });
          }
          if (data.snap?.visibility === 'room' && data.snap?.roomCode) {
            setSnaps((prev) => [data.snap, ...prev]);
            setIdx(0);
          }
        }}
      />
    </div>
  );
}
