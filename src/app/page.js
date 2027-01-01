'use client';
import { useState, useEffect, useRef, useCallback, useSyncExternalStore } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useAuth } from '@/lib/AuthContext';
import { useGameStore } from '@/lib/store';
import { updateDailyChallengeStreak } from '@/lib/userProfile';
import { getCountFromServer, collection, doc, setDoc, deleteDoc, query, where } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import dynamic from 'next/dynamic';
import Spinner from './components/Spinner';
import { useToast } from './components/Toast';
import { useGameToast } from './components/GameToast';
import { sounds } from '@/lib/sounds';
import HeroPanorama from './components/HeroPanorama';
import WorldMapHero from './components/WorldMapHero';
import CoinHUD from './components/CoinHUD';
import { getUnreadCount } from '@/lib/notifications';
import { prefetchLocations } from '@/lib/locationManager';
import HomeEducationalSection from './components/HomeEducationalSection';
import StreetTV from './components/streetsnap/StreetTV';
import { SiteFooter } from './components/SiteShell';
import { isNewYearChallengeActive } from '@/lib/newYear2027';

const subscribeToNewYearChallenge = (notify) => {
  const timer = setInterval(notify, 60000);
  return () => clearInterval(timer);
};
const getNewYearChallengeSnapshot = () => isNewYearChallengeActive();
const getNewYearChallengeServerSnapshot = () => false;

const Game = dynamic(() => import('./components/Game'), { ssr: false, loading: () => <Spinner text="Loading game..." /> });
const FlagGame = dynamic(() => import('./components/FlagGame'), { ssr: false, loading: () => <Spinner text="Loading game..." /> });
const OutlineGame = dynamic(() => import('./components/OutlineGame'), { ssr: false, loading: () => <Spinner text="Loading game..." /> });
const MultiplayerGame = dynamic(() => import('./components/MultiplayerGame'), { ssr: false });
const PartyLobby = dynamic(() => import('./components/PartyLobby'), { ssr: false });
const ProfileModal = dynamic(() => import('./components/ProfileModal'), { ssr: false });
const OnboardingModal = dynamic(() => import('./components/OnboardingModal'), { ssr: false });
const DailyRewardOverlay = dynamic(() => import('./components/DailyRewardOverlay'), { ssr: false });
const NotificationsPanel = dynamic(() => import('./components/NotificationsPanel'), { ssr: false });
const LoginRequiredModal = dynamic(() => import('./components/LoginRequiredModal'), { ssr: false });

export default function Home() {
  const { user, userProfile, setUserProfile, loading, loginWithGoogle, logout } = useAuth();
  const {
    gameState, setGameState, setDifficulty, setGameMode, setIsDailyChallenge, setIsNewYearChallenge,
    soundEnabled, setSoundEnabled, initSounds, units, setUnits, mapType, setMapType,
    emotesEnabled, setEmotesEnabled, showDailyRewardOverlay, setShowDailyRewardOverlay
  } = useGameStore();
  const storeCoins = useGameStore((s) => s.coins);
  const storeHistoryLen = useGameStore((s) => s.gameHistory?.length || 0);
  const [statsMounted, setStatsMounted] = useState(false);
  useEffect(() => { setStatsMounted(true); }, []);
  const [isQueuing, setIsQueuing] = useState(false);
  const [queueSub, setQueueSub] = useState(null);
  const [queueType, setQueueType] = useState('unranked');
  const [queueElapsed, setQueueElapsed] = useState(0);
  const [queueEloRange, setQueueEloRange] = useState(100);
  const [showSettings, setShowSettings] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showDifficulty, setShowDifficulty] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [showObjectives, setShowObjectives] = useState(false);
  const [showMatchmaking, setShowMatchmaking] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [joinCode, setJoinCode] = useState('');
  const [joinError, setJoinError] = useState('');
  const [isJoining, setIsJoining] = useState(false);
  const [partyStartedModal, setPartyStartedModal] = useState(null);
  const [loginModal, setLoginModal] = useState({ isOpen: false, feature: 'find_match' });

  const openLoginModal = (feature) => setLoginModal({ isOpen: true, feature });
  const closeLoginModal = () => setLoginModal(prev => ({ ...prev, isOpen: false }));

  useEffect(() => {
    setUnreadNotifications(getUnreadCount());
  }, [showNotifications]);
  const [streak, setStreak] = useState(0);
  const [playedToday, setPlayedToday] = useState(false);
  const newYearChallengeAvailable = useSyncExternalStore(
    subscribeToNewYearChallenge,
    getNewYearChallengeSnapshot,
    getNewYearChallengeServerSnapshot
  );
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [matchFoundData, setMatchFoundData] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [pendingMode, setPendingMode] = useState('CLASSIC');
  const [flagDifficulty, setFlagDifficulty] = useState('EASY');
  const toast = useToast();
  const gameToast = useGameToast();

  // Queue elapsed timer
  useEffect(() => {
    if (!isQueuing) { setQueueElapsed(0); setQueueEloRange(100); return; }
    const start = Date.now();
    const tick = setInterval(() => {
      const secs = Math.floor((Date.now() - start) / 1000);
      setQueueElapsed(secs);
      // mirror ELO widening: +100 every 5s, max 500
      if (queueType === 'ranked') setQueueEloRange(Math.min(100 + Math.floor(secs / 5) * 100, 500));
      // Queue progress notifications
      if (secs === 15) {
        gameToast?.searching?.(
          '⏳ Still searching...',
          'Expanding ELO range to find you a match faster.'
        );
      }
      if (secs === 45) {
        gameToast?.warning?.(
          '🤖 Taking a while...',
          'If no player is found soon, a bot opponent will join.'
        );
      }
    }, 1000);
    return () => clearInterval(tick);
  }, [isQueuing, queueType]);

  // Refs to keep browser history 1-click-back to Home (prevents infinite #LOADING/#EXPLORING Back loop)
  const handlingPopStateRef = useRef(false);
  const prevGameStateRef = useRef('MENU');

  // Always reset to MENU on fresh page load/launch, or launch FLAG_GAME / OUTLINE_GAME if requested
  useEffect(() => {
    const params = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
    const initialHash = typeof window !== 'undefined' ? window.location.hash.replace('#', '') : '';

    const isFlagDirect = initialHash === 'FLAG_GAME' || params?.get('play') === 'flag' || params?.get('mode') === 'flag';
    const isOutlineDirect = initialHash === 'OUTLINE_GAME' || params?.get('play') === 'outline' || params?.get('mode') === 'outline';

    if (isFlagDirect) {
      prevGameStateRef.current = 'FLAG_GAME';
      setGameState('FLAG_GAME');
    } else if (isOutlineDirect) {
      prevGameStateRef.current = 'OUTLINE_GAME';
      setGameState('OUTLINE_GAME');
    } else {
      prevGameStateRef.current = 'MENU';
      setGameState('MENU');
      if (typeof window !== 'undefined' && window.location.hash) {
        window.history.replaceState({ gameState: 'MENU' }, '', window.location.pathname + window.location.search);
      }
    }

    const handlePopState = () => {
      handlingPopStateRef.current = true;
      const hash = window.location.hash.replace('#', '');
      // Clicking Back from an active game always returns cleanly to Home (MENU),
      // never trapping the user inside internal #LOADING / #EXPLORING / #RESULT states.
      if (hash === 'FLAG_GAME' || hash === 'OUTLINE_GAME') {
        setGameState(hash);
      } else {
        setGameState('MENU');
        if (window.location.hash) {
          window.history.replaceState({ gameState: 'MENU' }, '', window.location.pathname + window.location.search);
        }
      }
    };
    window.addEventListener('popstate', handlePopState);

    // Only prefetch Street View locations when user is on the main Street View menu
    if (!isFlagDirect && !isOutlineDirect) {
      if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
        window.requestIdleCallback(() => prefetchLocations());
      } else {
        setTimeout(() => prefetchLocations(), 500);
      }
    }

    return () => window.removeEventListener('popstate', handlePopState);
  }, [setGameState]);

  useEffect(() => {
    const prev = prevGameStateRef.current;
    prevGameStateRef.current = gameState;

    // Never re-push history when reacting to Chrome Back/Forward (popstate)
    if (handlingPopStateRef.current) {
      handlingPopStateRef.current = false;
      return;
    }

    if (typeof window === 'undefined') return;

    const cleanUrl = window.location.pathname + window.location.search;
    if (gameState !== 'MENU') {
      if (prev === 'MENU') {
        // Entering a game from Home: push exactly ONE history entry so Back goes straight home
        window.history.pushState({ gameState }, '', `${cleanUrl}#${gameState}`);
      } else {
        // Internal round transitions (LOADING -> EXPLORING -> RESULT): replace, never pile up!
        window.history.replaceState({ gameState }, '', `${cleanUrl}#${gameState}`);
      }
    } else if (window.location.hash) {
      // Returning to Home via in-app button: clear hash cleanly without stacking entries
      window.history.replaceState({ gameState: 'MENU' }, '', cleanUrl);
    }
  }, [gameState]);

  // Handle party invite links (?party=CODE or #party=CODE)
  const handledPartyCodeRef = useRef(null);
  const promptedPartyCodeRef = useRef(null);
  useEffect(() => {
    if (typeof window === 'undefined' || loading) return;

    const urlParams = new URLSearchParams(window.location.search);
    let partyCode = urlParams.get('party');
    if (!partyCode && window.location.hash.startsWith('#party=')) {
      partyCode = window.location.hash.replace('#party=', '');
    }

    if (partyCode) {
      const cleanCode = partyCode.trim().toUpperCase();

      if (!user || user.isAnonymous) {
        if (promptedPartyCodeRef.current !== cleanCode) {
          promptedPartyCodeRef.current = cleanCode;
          toast.info("Please log in to join the party!");
          setLoginModal({ isOpen: true, feature: 'join_party' });
        }
        return;
      }

      if (!userProfile || userProfile.uid !== user.uid) {
        return;
      }

      if (handledPartyCodeRef.current !== cleanCode) {
        handledPartyCodeRef.current = cleanCode;

        const joinFromInviteLink = async () => {
          try {
            toast.info(`Joining party ${cleanCode}...`);
            const { joinParty } = await import('@/lib/matchmaking');
            const result = await joinParty(userProfile, cleanCode);
            const gameId = typeof result === 'object' ? result.gameId : result;
            const status = typeof result === 'object' ? result.status : 'waiting_for_players';

            if (gameId) {
              window.history.replaceState({}, '', window.location.pathname);
              if (status === 'playing') {
                setGameState(`MULTIPLAYER_${gameId}`);
                toast.success("Rejoined Active Match!");
              } else {
                setGameState(`PARTY_LOBBY_${gameId}`);
                toast.success("Joined Party Lobby!");
              }
            }
          } catch (err) {
            console.error("Invite join error:", err);
            window.history.replaceState({}, '', window.location.pathname);
            if (err.code === 'PARTY_ALREADY_STARTED') {
              setPartyStartedModal(err.partyDetails || { code: cleanCode, round: 1, totalRounds: 5 });
            } else {
              toast.error(err.message || "Failed to join party from link.");
            }
          }
        };

        joinFromInviteLink();
      }
    }
  }, [userProfile, user, loading, setGameState, toast]);

  // Handle Friend invite links (?friend=UID or ?invite=UID)
  const handledFriendInviteRef = useRef(null);
  const promptedFriendInviteRef = useRef(null);
  useEffect(() => {
    if (typeof window === 'undefined' || loading) return;

    const urlParams = new URLSearchParams(window.location.search);
    let friendUid = urlParams.get('friend') || urlParams.get('invite');
    if (!friendUid && (window.location.hash.startsWith('#friend=') || window.location.hash.startsWith('#invite='))) {
      friendUid = window.location.hash.split('=')[1];
    }

    if (!friendUid) return;

    if (!user || user.isAnonymous) {
      if (promptedFriendInviteRef.current !== friendUid) {
        promptedFriendInviteRef.current = friendUid;
        toast.info("Please log in to add friend!");
        setLoginModal({ isOpen: true, feature: 'add_friend' });
      }
      return;
    }

    if (!userProfile || userProfile.uid !== user.uid) {
      return;
    }

    if (userProfile && userProfile.uid && userProfile.uid !== friendUid) {
      if (handledFriendInviteRef.current !== friendUid) {
        handledFriendInviteRef.current = friendUid;

        const processFriendInvite = async () => {
          try {
            const { connectViaInviteUid } = await import('@/lib/friends');
            const inviter = await connectViaInviteUid(userProfile, friendUid);
            window.history.replaceState({}, '', window.location.pathname);
            if (inviter) {
              toast.success(`Connected with ${inviter.displayName || inviter.username || 'friend'} as in-game friends!`);
            }
          } catch (err) {
            console.error("Friend connect error:", err);
            window.history.replaceState({}, '', window.location.pathname);
          }
        };

        processFriendInvite();
      }
    }
  }, [userProfile, user, loading, toast]);
  useEffect(() => {
    if (userProfile && gameState === 'MENU') {
      const hasShownToast = sessionStorage.getItem('friendScoreToastShown');
      if (!hasShownToast && Math.random() < 0.4) {
        setTimeout(() => {
          const names = ['Alex99', 'Globetrotter', 'MapMaster', 'ExplorerJane'];
          const randomName = names[Math.floor(Math.random() * names.length)];
          const randomScore = Math.floor(Math.random() * 5000) + 18000;
          toast.info(`⚡ ${randomName} just scored ${randomScore.toLocaleString()} pts — can you beat it?`);
          sessionStorage.setItem('friendScoreToastShown', 'true');
        }, 1500);
      }
    }
  }, [userProfile, gameState]);

  useEffect(() => {
    initSounds();
  }, [initSounds]);

  useEffect(() => {
    if (!userProfile) {
      setStreak(0);
      setPlayedToday(false);
      return;
    }

    const lastPlayed = userProfile.lastDailyChallengeDate;
    const currentStreak = userProfile.dailyChallengeStreak || 0;
    const today = new Date().toDateString();

    if (lastPlayed) {
      const lastDate = new Date(lastPlayed);
      const todayDate = new Date(today);
      const diffTime = Math.abs(todayDate - lastDate);
      const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays === 0) {
        setPlayedToday(true);
        setStreak(currentStreak);
      } else if (diffDays === 1) {
        setStreak(currentStreak);
      } else {
        setStreak(0);
        if (currentStreak > 0) {
          updateDailyChallengeStreak(userProfile.uid, 0, lastPlayed);
        }
      }
    } else {
      setStreak(currentStreak);
    }
  }, [userProfile]);

  if (loading && !userProfile) return <Spinner text="Loading LostStreet..." />;

  if (matchFoundData) {
    const opp = matchFoundData.opponentData;
    const oppName = opp?.displayName || 'Opponent';
    const oppElo = opp?.elo;
    const oppCountry = opp?.countryCode;
    const oppAvatarColor = opp?.avatarColor || 'ef4444';
    const oppAvatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(oppName)}&background=${oppAvatarColor}&color=fff&size=120&bold=true&rounded=true`;
    const flagEmoji = (cc) => {
      if (!cc || cc.length !== 2) return null;
      return String.fromCodePoint(...[...cc.toUpperCase()].map(c => 0x1F1E6 - 65 + c.charCodeAt(0)));
    };
    return (
      <div style={{ position: 'fixed', inset: 0, zIndex: 10000, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'rgba(10, 10, 26, 0.97)', backdropFilter: 'blur(20px)' }}>
        <style>{`
          @keyframes clash-left {
            0% { transform: translateX(-100vw) rotate(-10deg); opacity: 0; }
            100% { transform: translateX(0) rotate(0deg); opacity: 1; }
          }
          @keyframes clash-right {
            0% { transform: translateX(100vw) rotate(10deg); opacity: 0; }
            100% { transform: translateX(0) rotate(0deg); opacity: 1; }
          }
          @keyframes vs-pop {
            0% { transform: scale(0.1) rotate(-20deg); opacity: 0; }
            50% { transform: scale(1.5) rotate(10deg); opacity: 1; }
            100% { transform: scale(1) rotate(0deg); opacity: 1; }
          }
          @keyframes vs-glow { 0%,100% { text-shadow: 0 0 20px #fbbf24; } 50% { text-shadow: 0 0 50px #f59e0b, 0 0 80px #fbbf24; } }
          @keyframes badge-slide { 0% { opacity:0; transform: translateY(-10px); } 100% { opacity:1; transform: translateY(0); } }
        `}</style>
        {/* Match type badge */}
        <div style={{ animation: 'badge-slide 0.4s ease forwards', marginBottom: '2rem', padding: '6px 18px', borderRadius: '20px', background: matchFoundData.type === 'ranked' ? 'linear-gradient(135deg,#f59e0b,#dc2626)' : 'linear-gradient(135deg,#3b82f6,#6366f1)', fontSize: '0.75rem', fontWeight: 900, letterSpacing: '2px', color: 'white', textTransform: 'uppercase' }}>
          {matchFoundData.type === 'ranked' ? '★ Ranked Duel' : 'Unranked Match'}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'clamp(1.5rem, 5vw, 4rem)', margin: '0 auto', maxWidth: '800px', flexWrap: 'wrap', justifyContent: 'center' }} className="vs-match-screen">
          {/* Player card */}
          <div style={{ animation: 'clash-left 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards', textAlign: 'center' }}>
            <div style={{ position: 'relative', display: 'inline-block' }}>
              <img src={user.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.displayName || 'Me')}&background=3b82f6&color=fff&size=120&bold=true&rounded=true`} className="vs-avatar" style={{ width: '110px', height: '110px', borderRadius: '50%', border: '4px solid #3b82f6', boxShadow: '0 0 25px rgba(59,130,246,0.6), 0 0 60px rgba(59,130,246,0.2)', display: 'block' }} />
              {userProfile?.countryCode && <span style={{ position: 'absolute', bottom: 4, right: 4, fontSize: '1.4rem', filter: 'drop-shadow(0 1px 2px #000)' }}>{flagEmoji(userProfile.countryCode)}</span>}
            </div>
            <h3 style={{ fontSize: 'clamp(0.9rem, 2.5vw, 1.3rem)', marginTop: '0.75rem', color: 'white', fontWeight: 800 }}>{user.displayName}</h3>
            {userProfile?.elo && <p style={{ fontSize: '0.78rem', color: '#93c5fd', margin: '2px 0 0', fontWeight: 700 }}>ELO {userProfile.elo}</p>}
            <p style={{ fontSize: '0.7rem', color: '#60a5fa', marginTop: 2, fontWeight: 600, letterSpacing: '1px' }}>YOU</p>
          </div>
          {/* VS */}
          <div style={{ animation: 'vs-pop 0.6s cubic-bezier(0.175,0.885,0.32,1.275) forwards 0.3s, vs-glow 2s ease-in-out infinite 1s', opacity: 0, fontSize: 'clamp(2.5rem, 7vw, 4.5rem)', fontWeight: 900, fontStyle: 'italic', background: 'linear-gradient(to bottom, #fbbf24, #f59e0b)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            VS
          </div>
          {/* Opponent card */}
          <div style={{ animation: 'clash-right 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards', textAlign: 'center' }}>
            <div style={{ position: 'relative', display: 'inline-block' }}>
              {opp ? (
                <img src={oppAvatarUrl} style={{ width: '110px', height: '110px', borderRadius: '50%', border: `4px solid #${oppAvatarColor}`, boxShadow: `0 0 25px rgba(239,68,68,0.6), 0 0 60px rgba(239,68,68,0.2)`, display: 'block' }} alt={oppName} />
              ) : (
                <div style={{ width: '110px', height: '110px', borderRadius: '50%', border: '4px solid #ef4444', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(239,68,68,0.15)', boxShadow: '0 0 25px rgba(239,68,68,0.5)' }}>
                  <span style={{ fontSize: '3rem' }}>?</span>
                </div>
              )}
              {oppCountry && <span style={{ position: 'absolute', bottom: 4, right: 4, fontSize: '1.4rem', filter: 'drop-shadow(0 1px 2px #000)' }}>{flagEmoji(oppCountry)}</span>}
            </div>
            <h3 style={{ fontSize: 'clamp(0.9rem, 2.5vw, 1.3rem)', marginTop: '0.75rem', color: 'white', fontWeight: 800 }}>{oppName}</h3>
            {oppElo && <p style={{ fontSize: '0.78rem', color: '#fca5a5', margin: '2px 0 0', fontWeight: 700 }}>ELO {oppElo}</p>}
            {opp?.isBot && <p style={{ fontSize: '0.7rem', color: '#f87171', marginTop: 2, fontWeight: 600, letterSpacing: '1px' }}>AI BOT</p>}
          </div>
        </div>
        <h2 style={{ animation: 'badge-slide 0.5s ease forwards 1s', opacity: 0, marginTop: '2.5rem', color: '#9ca3af', fontSize: 'clamp(0.8rem, 2vw, 1rem)', letterSpacing: '3px', fontWeight: 700 }}>PREPARING MATCH...</h2>
      </div>
    );
  }

  if (gameState.startsWith('MULTIPLAYER_')) {
    const gameId = gameState.replace('MULTIPLAYER_', '');
    return <div className="game-area"><MultiplayerGame gameId={gameId} /></div>;
  }

  if (gameState.startsWith('PARTY_LOBBY_')) {
    const gameId = gameState.replace('PARTY_LOBBY_', '');
    return <div className="party-lobby-area"><PartyLobby gameId={gameId} /></div>;
  }

  if (gameState === 'FLAG_GAME') {
    return <div className="game-area"><FlagGame initialDifficulty={flagDifficulty} onReturnToMenu={() => setGameState('MENU')} /></div>;
  }

  if (gameState === 'OUTLINE_GAME') {
    return <div className="game-area"><OutlineGame onReturnToMenu={() => setGameState('MENU')} /></div>;
  }

  if (gameState !== 'MENU') {
    return <div className="game-area"><Game /></div>;
  }

  const handleStart = (mode, { dailyChallenge = false, newYearChallenge = false } = {}) => {
    setGameMode('CLASSIC');
    setDifficulty(mode);
    setIsDailyChallenge(dailyChallenge);
    setIsNewYearChallenge(newYearChallenge);
    setGameState('LOADING');
  };

  const handleEndlessMode = (mode) => {
    setIsDailyChallenge(false);
    setIsNewYearChallenge(false);
    setGameMode('ENDLESS');
    useGameStore.getState().setCurrentEndlessStreak(0);
    useGameStore.getState().setMaxRounds(Infinity);
    setDifficulty(mode);
    setGameState('LOADING');
  };

  const handleGuides = () => {
    try {
      if (typeof sounds?.playClick === 'function') sounds.playClick();
    } catch { }
    window.location.href = '/guides';
  };

  const startMatchmaking = async (type = 'unranked') => {
    if (!user || user.isAnonymous) {
      openLoginModal('find_match');
      return;
    }

    const { joinRankedQueue, leaveRankedQueue, joinUnrankedQueue, leaveUnrankedQueue } = await import('@/lib/matchmaking');
    const { getDoc, doc: fsDoc } = await import('firebase/firestore');
    setQueueType(type);
    setIsQueuing(true);

    // Notify what mode they selected
    if (type === 'ranked') {
      gameToast?.rank?.(
        '⚔️ Ranked Match Selected',
        'Your ELO rating is on the line. Play your best!'
      );
    } else {
      gameToast?.info?.(
        '😊 Casual Match Selected',
        'Relax — no ELO is at stake. Just have fun!'
      );
    }

    const joinQueue = type === 'ranked' ? joinRankedQueue : joinUnrankedQueue;
    const leaveQueue = type === 'ranked' ? leaveRankedQueue : leaveUnrankedQueue;

    const result = await joinQueue(userProfile, async (gameId) => {
      setIsQueuing(false);
      try { sounds.playMatchFound(); } catch { }

      // Fetch match doc to get real opponent data
      let opponentData = null;
      try {
        const snap = await getDoc(fsDoc(db, 'matches', gameId));
        if (snap.exists()) {
          const players = snap.data().players || {};
          const oppEntry = Object.entries(players).find(([uid]) => uid !== userProfile.uid);
          if (oppEntry) opponentData = { uid: oppEntry[0], ...oppEntry[1] };
        }
      } catch (e) { console.warn('Could not fetch opponent data:', e); }

      // Match found notification
      const oppName = opponentData?.displayName || 'an opponent';
      gameToast?.match?.(
        '✅ Opponent Found!',
        `You are matched against ${oppName}. Preparing the arena...`
      );

      setMatchFoundData({ gameId, type, opponentData });
      setTimeout(() => {
        setMatchFoundData(null);
        setGameState(`MULTIPLAYER_${gameId}`);
      }, 2800);
    });

    if (result && result.unsubscribe) {
      setQueueSub(() => () => {
        result.unsubscribe();
        leaveQueue(userProfile.uid);
      });
    }
  };

  const cancelMatchmaking = () => {
    if (queueSub) {
      queueSub();
      setQueueSub(null);
    }
    setIsQueuing(false);
    toast.info("Matchmaking cancelled.");
    gameToast?.warning?.('❌ Search Cancelled', 'You have left the matchmaking queue.');
  };

  const handleCreateParty = async () => {
    if (!user || user.isAnonymous) {
      openLoginModal('create_party');
      return;
    }
    const { createParty } = await import('@/lib/matchmaking');
    try {
      const gameId = await createParty(userProfile);
      if (gameId) {
        setGameState(`PARTY_LOBBY_${gameId}`);
        gameToast?.room?.(
          '🎉 Party Room Created!',
          'Share the room code with friends to invite them.'
        );
      }
    } catch (e) {
      console.error(e);
      toast.error("Failed to create party.");
      gameToast?.error?.('💥 Room Creation Failed', 'Could not create the party. Please try again.');
    }
  };

  const handleJoinPartySubmit = async (e) => {
    e.preventDefault();
    if (!user || user.isAnonymous) {
      setShowJoinModal(false);
      openLoginModal('join_party');
      return;
    }
    const cleanCode = joinCode.trim().toUpperCase();
    if (cleanCode.length !== 6) {
      setJoinError('Code must be 6 characters');
      return;
    }

    setIsJoining(true);
    setJoinError('');
    const { joinParty } = await import('@/lib/matchmaking');
    try {
      const result = await joinParty(userProfile, cleanCode);
      const gameId = typeof result === 'object' ? result.gameId : result;
      const status = typeof result === 'object' ? result.status : 'waiting_for_players';
      if (gameId) {
        setShowJoinModal(false);
        if (status === 'playing') {
          setGameState(`MULTIPLAYER_${gameId}`);
          toast.success("Rejoined Active Match!");
        } else {
          setGameState(`PARTY_LOBBY_${gameId}`);
          toast.success("Joined Party Lobby!");
        }
      }
    } catch (e) {
      console.error(e);
      if (e.code === 'PARTY_ALREADY_STARTED') {
        setShowJoinModal(false);
        setPartyStartedModal(e.partyDetails || { code: cleanCode, round: 1, totalRounds: 5 });
      } else {
        setJoinError(e.message || 'Failed to join party.');
      }
    } finally {
      setIsJoining(false);
    }
  };

  const handleDailyChallenge = async () => {
    if (!userProfile) {
      toast.error("You must sign in to play the Daily Challenge!");
      return;
    }
    if (playedToday) {
      toast.warning("You already played the daily challenge today! Come back tomorrow.");
      return;
    }

    const today = new Date().toDateString();
    const newStreak = streak + 1;

    setStreak(newStreak);
    setPlayedToday(true);
    await updateDailyChallengeStreak(userProfile.uid, newStreak, today);

    const newYearChallenge = isNewYearChallengeActive();
    handleStart('HARD', { dailyChallenge: true, newYearChallenge });
  };

  return (
    <main id="main-content" className="home-page" style={{
      minHeight: '100dvh',
      width: '100%',
      overflowX: 'clip',
      overflowY: 'visible',
      position: 'relative',
      color: 'white',
      backgroundColor: '#0a0d1a'
    }}>
      <noscript>
        <section style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto' }}>
          <h1>LostStreet — Free World Geography Game</h1>
          <p>LostStreet drops you onto random streets worldwide. Spot clues, guess the country, and compete with friends. 780,000+ locations, 100% free.</p>
          <p>Please enable JavaScript to play LostStreet.</p>
        </section>
      </noscript>
      {/* Live 360° Panorama Background Viewer */}
      {(showSettings || showDifficulty || showMatchmaking) && <HeroPanorama />}

      {/* Searching overlay — shown while queue is active */}
      {isQueuing && !matchFoundData && (
        <SearchingOverlay
          queueType={queueType}
          elapsed={queueElapsed}
          eloRange={queueEloRange}
          onCancel={cancelMatchmaking}
          userElo={userProfile?.elo || 1000}
        />
      )}


      {/* ── Homepage Header Bar ── */}
      <header className="home-header" style={{
        position: 'absolute', top: 0, left: 0, right: 0, zIndex: 10,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '12px clamp(1rem, 3vw, 2rem)',
        background: !(showSettings || showDifficulty || showMatchmaking)
          ? 'rgba(12, 62, 98, 0.82)'
          : 'rgba(12, 16, 28, 0.75)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderBottom: !(showSettings || showDifficulty || showMatchmaking)
          ? '1px solid rgba(255, 255, 255, 0.18)'
          : '1px solid rgba(255, 255, 255, 0.1)',
        pointerEvents: 'auto',
      }}>
        {/* Logo & Tagline */}
        <Link href="/" aria-label="LostStreet Homepage" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none', color: 'white', flexShrink: 0 }}>
          <img src="/logo-3d-square.png" alt="LostStreet" style={{ width: '34px', height: '34px', objectFit: 'contain', flexShrink: 0, filter: 'drop-shadow(0 2px 8px rgba(0,0,0,0.4))' }} />
          <div>
            <div style={{ fontWeight: 800, fontSize: '1.15rem', fontFamily: '"Outfit", sans-serif', letterSpacing: '0.01em', lineHeight: 1.1, whiteSpace: 'nowrap' }}>LostStreet</div>
            <div className="home-header-tagline" style={{ fontSize: '0.72rem', color: '#9ca3af', fontWeight: 600, whiteSpace: 'nowrap' }}>Explore. Guess. Discover.</div>
          </div>
        </Link>

        {/* Center Nav Links (Desktop Only) */}
        <nav aria-label="Main Navigation" style={{ display: 'flex', alignItems: 'center', gap: 'clamp(10px, 1.4vw, 18px)' }} className="home-header-nav">
          <Link href="/blog" style={{ color: '#e5e7eb', fontSize: '0.88rem', fontWeight: 600, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '6px', fontFamily: '"Outfit", sans-serif', transition: 'color 0.2s' }}>
            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#60a5fa" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
            Blog
          </Link>
          <Link href="/guides" style={{ color: '#e5e7eb', fontSize: '0.88rem', fontWeight: 600, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '6px', fontFamily: '"Outfit", sans-serif', transition: 'color 0.2s' }}>
            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
            Guides
          </Link>
          <button
            onClick={() => {
              if (!user || user.isAnonymous) { openLoginModal('leaderboard'); return; }
              window.location.href = '/leaderboard';
            }}
            style={{ background: 'none', border: 'none', color: '#e5e7eb', fontSize: '0.88rem', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontFamily: '"Outfit", sans-serif', transition: 'color 0.2s', padding: 0 }}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"></path><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"></path><path d="M4 22h16"></path><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"></path><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"></path><path d="M18 2H6v7a6 6 0 0 0 12 0V2z"></path></svg>
            Leaderboard
          </button>
          <Link href="/about" style={{ color: '#e5e7eb', fontSize: '0.88rem', fontWeight: 600, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '6px', fontFamily: '"Outfit", sans-serif', transition: 'color 0.2s' }}>
            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
            About
          </Link>
          <Link href="/community" style={{ color: '#e5e7eb', fontSize: '0.88rem', fontWeight: 600, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '6px', fontFamily: '"Outfit", sans-serif', transition: 'color 0.2s' }}>
            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#a855f7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
            Community
          </Link>
          <Link href="/contact" style={{ color: '#e5e7eb', fontSize: '0.88rem', fontWeight: 600, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '6px', fontFamily: '"Outfit", sans-serif', transition: 'color 0.2s' }}>
            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#ec4899" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
            Contact
          </Link>
        </nav>

        {/* Right Status Pill, Coin HUD, Notification Bell, Settings Button, User Avatar & Mobile Menu Toggle */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          {(!user || user.isAnonymous) ? (
            <>
              {/* Hide CoinHUD on mobile if logged out so we have room for the Login button */}
              <div className="home-header-auth">
                <CoinHUD onOpenDailyReward={() => setShowDailyRewardOverlay(true)} />
              </div>

              {/* Login button - visible everywhere when logged out */}
              <button
                style={{
                  background: 'linear-gradient(135deg, #10b981, #059669)',
                  border: 'none',
                  color: 'white',
                  padding: '6px 14px',
                  borderRadius: '10px',
                  fontSize: '0.85rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  fontFamily: '"Outfit", sans-serif',
                  boxShadow: '0 4px 12px rgba(16,185,129,0.3)',
                  whiteSpace: 'nowrap'
                }}
                onClick={loginWithGoogle}
              >
                Login
              </button>
            </>
          ) : (
            <CoinHUD onOpenDailyReward={() => setShowDailyRewardOverlay(true)} />
          )}

          {/* Notification Bell with unread counter */}
          <button
            onClick={() => setShowNotifications(prev => !prev)}
            aria-label="Toggle Notifications"
            title="Notifications & Updates"
            style={{
              background: showNotifications ? 'rgba(239, 68, 68, 0.18)' : 'rgba(18, 24, 38, 0.85)',
              border: showNotifications ? '1px solid rgba(239, 68, 68, 0.45)' : '1px solid rgba(255, 255, 255, 0.15)',
              color: 'white',
              padding: '6px 10px',
              borderRadius: '10px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              minHeight: '34px',
              position: 'relative',
              boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
              transition: 'all 0.2s ease',
              flexShrink: 0,
            }}
          >
            <span style={{ fontSize: '1rem' }}>🔔</span>
            {unreadNotifications > 0 && (
              <span style={{
                position: 'absolute',
                top: '-4px',
                right: '-4px',
                background: '#ef4444',
                color: '#fff',
                borderRadius: '10px',
                fontSize: '0.6rem',
                fontWeight: 900,
                padding: '1px 4px',
                border: '2px solid #0a0d1a',
                boxShadow: '0 0 8px rgba(239, 68, 68, 0.7)',
                fontFamily: '"Outfit", sans-serif',
              }}>
                {unreadNotifications}
              </span>
            )}
          </button>

          {/* Settings — icon-only on mobile, icon+text on desktop */}
          <button
            onClick={() => setShowSettings(true)}
            className="home-header-settings-btn"
            style={{
              background: 'rgba(18, 24, 38, 0.85)',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              color: 'white',
              padding: '6px 10px',
              borderRadius: '10px',
              fontSize: '0.85rem',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              cursor: 'pointer',
              fontFamily: '"Outfit", sans-serif',
              boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
              transition: 'all 0.2s ease',
              flexShrink: 0,
              minHeight: '34px',
            }}
            aria-label="Settings"
            title="Open Settings"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
            <span className="home-header-settings-text">Settings</span>
          </button>

          {/* User Avatar — hidden on mobile, accessible via hamburger */}
          <div className="home-header-auth">
            {(!user || user.isAnonymous) ? null : (
              <button onClick={() => setShowProfile(true)} style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }} aria-label="Open profile">
                {user.photoURL ? (
                  <img src={user.photoURL} referrerPolicy="no-referrer" alt="Profile" style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover', display: 'block', border: '2px solid rgba(255,255,255,0.3)' }} />
                ) : (
                  <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#e05a2b', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.9rem', color: 'white', border: '2px solid rgba(255,255,255,0.3)' }}>
                    {(userProfile?.username || user.displayName || 'U')[0].toUpperCase()}
                  </div>
                )}
              </button>
            )}
          </div>

          {/* Mobile Hamburger Menu Toggle Button */}
          <button
            className="mobile-menu-toggle"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle Navigation Menu"
            title="Menu"
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '10px',
              background: mobileMenuOpen ? 'rgba(99,102,241,0.25)' : 'rgba(18, 24, 38, 0.85)',
              border: mobileMenuOpen ? '1px solid rgba(99,102,241,0.5)' : '1px solid rgba(255,255,255,0.15)',
              color: 'white',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              flexShrink: 0,
              touchAction: 'manipulation',
              WebkitTapHighlightColor: 'transparent',
              transition: 'all 0.2s ease',
            }}
          >
            {mobileMenuOpen ? (
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
            )}
          </button>
        </div>

        {/* Mobile Dropdown Navigation Drawer */}
        {mobileMenuOpen && (
          <nav aria-label="Mobile Navigation" className="mobile-dropdown-menu">
            {/* Auth row at top */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '10px', borderBottom: '1px solid rgba(255,255,255,0.1)', gap: '10px' }}>
              {(!user || user.isAnonymous) ? (
                <button
                  onClick={() => { setMobileMenuOpen(false); loginWithGoogle(); }}
                  style={{ background: 'linear-gradient(135deg, #10b981, #059669)', border: 'none', color: 'white', padding: '8px 16px', borderRadius: '8px', fontSize: '0.88rem', fontWeight: 700, cursor: 'pointer', fontFamily: '"Outfit", sans-serif', flex: 1 }}
                >
                  🚀 Sign in with Google
                </button>
              ) : (
                <button onClick={() => { setMobileMenuOpen(false); setShowProfile(true); }} style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', color: 'white', padding: '6px 12px', borderRadius: '8px', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer', fontFamily: '"Outfit", sans-serif', display: 'flex', alignItems: 'center', gap: '8px', flex: 1 }}>
                  {user.photoURL
                    ? <img src={user.photoURL} referrerPolicy="no-referrer" alt="" style={{ width: '24px', height: '24px', borderRadius: '50%', objectFit: 'cover' }} />
                    : <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: '#e05a2b', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.75rem', color: 'white' }}>{(userProfile?.username || user.displayName || 'U')[0].toUpperCase()}</div>
                  }
                  {userProfile?.username || user.displayName || 'Profile'}
                </button>
              )}
              <button
                onClick={() => { setMobileMenuOpen(false); setShowSettings(true); }}
                style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.15)', color: 'white', padding: '8px 12px', borderRadius: '8px', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer', fontFamily: '"Outfit", sans-serif', display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
                Settings
              </button>
            </div>
            <Link href="/flag-guesser" onClick={() => setMobileMenuOpen(false)} style={{ textDecoration: 'none', color: '#e5e7eb', fontSize: '0.95rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 0', fontFamily: '"Outfit", sans-serif' }}>
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#60a5fa" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"></path><line x1="4" y1="22" x2="4" y2="15"></line></svg>
              Flag Guesser
            </Link>
            <Link href="/guides" onClick={() => setMobileMenuOpen(false)} style={{ textDecoration: 'none', color: '#e5e7eb', fontSize: '0.95rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 0', fontFamily: '"Outfit", sans-serif' }}>
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
              Guides & Strategy
            </Link>
            <Link href="/leaderboard" onClick={() => setMobileMenuOpen(false)} style={{ textDecoration: 'none', color: '#e5e7eb', fontSize: '0.95rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 0', fontFamily: '"Outfit", sans-serif' }}>
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"></path><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"></path><path d="M4 22h16"></path><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"></path><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"></path><path d="M18 2H6v7a6 6 0 0 0 12 0V2z"></path></svg>
              Leaderboard
            </Link>
            <Link href="/about" onClick={() => setMobileMenuOpen(false)} style={{ textDecoration: 'none', color: '#e5e7eb', fontSize: '0.95rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 0', fontFamily: '"Outfit", sans-serif' }}>
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
              About LostStreet
            </Link>
            <Link href="/community" onClick={() => setMobileMenuOpen(false)} style={{ textDecoration: 'none', color: '#e5e7eb', fontSize: '0.95rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 0', fontFamily: '"Outfit", sans-serif' }}>
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#a855f7" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
              Community
            </Link>
            <Link href="/contact" onClick={() => setMobileMenuOpen(false)} style={{ textDecoration: 'none', color: '#e5e7eb', fontSize: '0.95rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 0', fontFamily: '"Outfit", sans-serif' }}>
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ec4899" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
              Contact Us
            </Link>
          </nav>
        )}
      </header>

      {/* Main Content Area */}
      <section className={(showSettings || showDifficulty || showMatchmaking) ? 'container-padding home-content' : 'home-content'} style={{ position: 'relative', zIndex: 2, minHeight: 'calc(100dvh - 56px)', paddingTop: (showSettings || showDifficulty || showMatchmaking) ? '74px' : 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', pointerEvents: 'none' }}>

        {!(showSettings || showDifficulty || showMatchmaking) ? (
          <WorldMapHero
            handlers={{
              onSingleplayer: () => { setPendingMode('CLASSIC'); setShowDifficulty(true); },
              onEndlessMode: () => { setPendingMode('ENDLESS'); setShowDifficulty(true); },
              onFlagGuesser: () => { setPendingMode('FLAG_GAME'); setShowDifficulty(true); },
              onOutlineQuiz: () => setGameState('OUTLINE_GAME'),
              onDailyChallenge: handleDailyChallenge,
              onFindMatchClick: () => {
                if (!user || user.isAnonymous) { openLoginModal('find_match'); return; }
                setShowMatchmaking(true);
              },
              cancelMatchmaking,
              onCreateParty: () => {
                if (!user || user.isAnonymous) { openLoginModal('create_party'); return; }
                handleCreateParty();
              },
              onJoinParty: () => {
                if (!user || user.isAnonymous) { openLoginModal('join_party'); return; }
                setShowJoinModal(true);
              },
              onLeaderboard: () => {
                if (!user || user.isAnonymous) { openLoginModal('leaderboard'); return; }
                window.location.href = '/leaderboard';
              },
              onGuides: handleGuides,
            }}
            playedToday={playedToday}
            streak={streak}
            isQueuing={isQueuing}
            newYearChallengeAvailable={newYearChallengeAvailable}
            onSettings={() => setShowSettings(true)}
            stats={{
              gamesPlayed: statsMounted ? Math.max(userProfile?.gamesPlayed || 0, storeHistoryLen) : 0,
              streak: statsMounted ? Math.max(streak || 0, userProfile?.loginStreak || 0) : 0,
              coins: statsMounted ? (storeCoins ?? 0) : 0,
            }}
            notificationsPanel={showNotifications ? (
              <div style={{ position: 'absolute', top: 70, right: 16, width: 'min(420px, calc(100vw - 32px))', zIndex: 20, color: 'white' }}>
                <NotificationsPanel
                  onClose={() => setShowNotifications(false)}
                  onOpenDailyRewards={() => setShowDailyRewardOverlay(true)}
                  onNavigate={(url) => window.location.href = url}
                />
              </div>
            ) : null}
          />
        ) : (
        <div className="home-main-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '20px', flex: 1, pointerEvents: 'none' }}>

          {/* Left Column Menu */}
          <div className="left-menu-container" style={{ zIndex: 5, pointerEvents: 'auto' }}>
            {showSettings ? (
              <SettingsMenu onBack={() => setShowSettings(false)} units={units} setUnits={setUnits} mapType={mapType} setMapType={setMapType} emotesEnabled={emotesEnabled} setEmotesEnabled={setEmotesEnabled} soundEnabled={soundEnabled} setSoundEnabled={setSoundEnabled} />
            ) : showDifficulty ? (
              <DifficultyMenu onBack={() => setShowDifficulty(false)} onSelect={(diff) => {
                setShowDifficulty(false);
                if (pendingMode === 'ENDLESS') {
                  handleEndlessMode(diff);
                } else if (pendingMode === 'FLAG_GAME') {
                  setFlagDifficulty(diff);
                  setGameState('FLAG_GAME');
                } else {
                  handleStart(diff);
                }
              }} />
            ) : showMatchmaking ? (
              <MatchmakingMenu onBack={() => setShowMatchmaking(false)} onSelect={(type) => { setShowMatchmaking(false); startMatchmaking(type); }} />
            ) : (
              <>
                {showOnboarding && (
                  <OnboardingTooltip onDismiss={() => setShowOnboarding(false)} />
                )}
                <MainMenu
                  onQuickPlay={() => handleStart('EASY')}
                  onSingleplayer={() => { setPendingMode('CLASSIC'); setShowDifficulty(true); }}
                  onEndlessMode={() => { setPendingMode('ENDLESS'); setShowDifficulty(true); }}
                  onGuides={handleGuides}
                  onFindMatchClick={() => {
                    if (!user || user.isAnonymous) { openLoginModal('find_match'); return; }
                    setShowMatchmaking(true);
                  }}
                  isQueuing={isQueuing}
                  cancelMatchmaking={cancelMatchmaking}
                  onDailyChallenge={handleDailyChallenge}
                  streak={streak}
                  playedToday={playedToday}
                  onCreateParty={() => {
                    if (!user || user.isAnonymous) { openLoginModal('create_party'); return; }
                    handleCreateParty();
                  }}
                  onJoinParty={() => {
                    if (!user || user.isAnonymous) { openLoginModal('join_party'); return; }
                    setShowJoinModal(true);
                  }}
                  onLeaderboard={() => {
                    if (!user || user.isAnonymous) { openLoginModal('leaderboard'); return; }
                    window.location.href = '/leaderboard';
                  }}
                  onAbout={() => window.location.href = '/about'}
                  onFlagGuesser={() => { setPendingMode('FLAG_GAME'); setShowDifficulty(true); }}
                  onOutlineQuiz={() => setGameState('OUTLINE_GAME')}
                />
              </>
            )}
          </div>

          {/* Right Column: Notifications & Updates Panel OR Mini Map Widget */}
          {!showSettings && !showProfile && !showDifficulty && !showMatchmaking && (
            <aside style={{ maxWidth: '680px', width: '100%', flex: 1, display: 'flex', flexDirection: 'column', gap: '14px', zIndex: 5, pointerEvents: 'auto' }} className="desktop-only">
              {showNotifications ? (
                <NotificationsPanel
                  onClose={() => setShowNotifications(false)}
                  onOpenDailyRewards={() => setShowDailyRewardOverlay(true)}
                  onNavigate={(url) => window.location.href = url}
                />
              ) : (
                <div style={{ maxWidth: '340px', width: '100%', display: 'flex', flexDirection: 'column', gap: '14px', marginLeft: 'auto' }}>
                  {/* Mini Map Preview Widget */}
                  <div style={{
                    width: '100%',
                    height: '95px',
                    borderRadius: '16px',
                    background: 'rgba(18, 24, 38, 0.85)',
                    backdropFilter: 'blur(16px)',
                    WebkitBackdropFilter: 'blur(16px)',
                    border: '1px solid rgba(255,255,255,0.15)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
                    position: 'relative',
                    overflow: 'hidden'
                  }}>
                    <svg width="240" height="85" viewBox="0 0 200 100" fill="none" opacity="0.4">
                      <path d="M30 40 Q40 20 60 30 T90 40 T120 20 T150 50 T180 40" stroke="white" strokeWidth="1.5" strokeDasharray="3,3" />
                      <circle cx="120" cy="35" r="4" fill="#ef4444" />
                      <circle cx="120" cy="35" r="8" fill="#ef4444" opacity="0.3" />
                    </svg>
                    <div style={{ position: 'absolute', bottom: '6px', fontSize: '0.65rem', color: '#9ca3af', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px' }}>World View</div>
                  </div>

                  {/* Mascot Banner & Quick Play Button */}
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%', gap: '12px' }}>
                    <div
                      style={{
                        position: 'relative',
                        width: '100%',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        cursor: 'pointer'
                      }}
                      onClick={() => handleStart('EASY')}
                      title="Quick Play - start a game instantly"
                    >
                      <Image
                        src="/cheerful-mascot.png"
                        alt="LostStreet Explorer Mascot"
                        width={340}
                        height={340}
                        priority
                        className="mascot-interactive"
                        style={{
                          width: '100%',
                          maxWidth: '320px',
                          height: 'auto',
                          objectFit: 'contain',
                          userSelect: 'none',
                          filter: 'drop-shadow(0 16px 32px rgba(0,0,0,0.55)) drop-shadow(0 4px 12px rgba(0,0,0,0.35))',
                          transition: 'transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), filter 0.3s ease'
                        }}
                      />
                    </div>

                    <button
                      className="highway-quickplay-btn"
                      onClick={() => handleStart('EASY')}
                      aria-label="Quick Play - start a game instantly"
                      style={{
                        width: '100%',
                        padding: '15px 28px',
                        fontSize: '1.2rem',
                        fontWeight: 900,
                        letterSpacing: '1px',
                        borderRadius: '16px',
                        boxShadow: '0 8px 24px rgba(245, 158, 11, 0.45), 0 2px 10px rgba(0,0,0,0.3)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '10px',
                        cursor: 'pointer'
                      }}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                        <polygon points="5 3 19 12 5 21 5 3"></polygon>
                      </svg>
                      QUICK PLAY
                    </button>
                  </div>
                </div>
              )}
            </aside>
          )}
        </div>
        )}

      </section>

      {/* Street TV: Community Polaroid Photo Showcase (Login-Free) */}
      <StreetTV />

      {/* Crawlable Educational Geography Hub & Masterclasses for AdSense & SEO */}
      <HomeEducationalSection />

      {/* Global Site Footer with Essential Legal, Trust & Navigation Links for AdSense Compliance */}
      <SiteFooter />

      {partyStartedModal && (
        <FocusTrapModal onClose={() => setPartyStartedModal(null)}>
          <div
            className="glass-panel modal-content"
            role="dialog"
            aria-modal="true"
            aria-label="Party Already Started"
            style={{
              maxWidth: '520px',
              width: '92%',
              padding: '2rem',
              textAlign: 'center',
              borderRadius: '24px',
              boxShadow: '0 25px 60px rgba(0,0,0,0.8), 0 0 40px rgba(245, 158, 11, 0.15)',
              border: '1px solid rgba(245, 158, 11, 0.35)',
              background: 'linear-gradient(180deg, rgba(26, 31, 46, 0.95) 0%, rgba(15, 23, 42, 0.98) 100%)'
            }}
          >
            {/* Animated Icon Badge */}
            <div style={{
              width: '64px',
              height: '64px',
              margin: '0 auto 1.25rem',
              borderRadius: '20px',
              background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.2), rgba(239, 68, 68, 0.2))',
              border: '1px solid rgba(245, 158, 11, 0.5)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fbbf24',
              boxShadow: '0 8px 24px rgba(245, 158, 11, 0.25)'
            }}>
              <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="5 3 19 12 5 21 5 3"></polygon>
              </svg>
            </div>

            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              background: 'rgba(245, 158, 11, 0.15)',
              border: '1px solid rgba(245, 158, 11, 0.3)',
              color: '#fbbf24',
              padding: '4px 12px',
              borderRadius: '20px',
              fontSize: '0.75rem',
              fontWeight: 800,
              letterSpacing: '1px',
              textTransform: 'uppercase',
              marginBottom: '0.75rem'
            }}>
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#fbbf24', boxShadow: '0 0 8px #fbbf24' }} />
              Match In Progress
            </div>

            <h2 style={{
              fontSize: '1.6rem',
              fontWeight: 900,
              margin: '0 0 0.5rem 0',
              letterSpacing: '-0.02em',
              color: '#ffffff'
            }}>
              Party Has Started!
            </h2>

            <p style={{
              fontSize: '0.9rem',
              color: '#9ca3af',
              margin: '0 0 1.5rem 0',
              lineHeight: 1.5
            }}>
              The host has already launched this match. New players cannot join mid-game, but you can wait for the next room or ask the host to invite you when finished!
            </p>

            {/* Room summary stats card */}
            <div style={{
              background: 'rgba(0, 0, 0, 0.35)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '16px',
              padding: '1rem',
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '8px',
              marginBottom: '1.5rem'
            }}>
              <div style={{ padding: '4px' }}>
                <div style={{ fontSize: '0.7rem', color: '#9ca3af', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.5px' }}>Room Code</div>
                <div style={{ fontSize: '1.1rem', fontWeight: 900, color: '#fef08a', fontFamily: 'monospace', marginTop: '2px' }}>{partyStartedModal.code || '------'}</div>
              </div>
              <div style={{ padding: '4px', borderLeft: '1px solid rgba(255,255,255,0.08)', borderRight: '1px solid rgba(255,255,255,0.08)' }}>
                <div style={{ fontSize: '0.7rem', color: '#9ca3af', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.5px' }}>Progress</div>
                <div style={{ fontSize: '1rem', fontWeight: 900, color: '#38bdf8', marginTop: '2px' }}>Round {partyStartedModal.round || 1}/{partyStartedModal.totalRounds || 5}</div>
              </div>
              <div style={{ padding: '4px' }}>
                <div style={{ fontSize: '0.7rem', color: '#9ca3af', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.5px' }}>Host</div>
                <div style={{ fontSize: '0.95rem', fontWeight: 800, color: '#ffffff', marginTop: '2px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{partyStartedModal.hostName || 'Host'}</div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                type="button"
                className="btn"
                style={{
                  flex: 1,
                  background: 'rgba(255, 255, 255, 0.08)',
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  color: '#e5e7eb',
                  fontWeight: 700,
                  borderRadius: '12px',
                  padding: '12px'
                }}
                onClick={() => setPartyStartedModal(null)}
              >
                Return to Menu
              </button>
              <button
                type="button"
                className="btn"
                style={{
                  flex: 1,
                  background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                  color: 'white',
                  fontWeight: 800,
                  borderRadius: '12px',
                  padding: '12px',
                  boxShadow: '0 4px 15px rgba(245, 158, 11, 0.35)'
                }}
                onClick={() => {
                  if (partyStartedModal?.code) {
                    setJoinCode(partyStartedModal.code);
                    setPartyStartedModal(null);
                    setShowJoinModal(true);
                  } else {
                    setPartyStartedModal(null);
                  }
                }}
              >
                Check Again
              </button>
            </div>
          </div>
        </FocusTrapModal>
      )}

      {showJoinModal && (
        <FocusTrapModal onClose={() => setShowJoinModal(false)}>
          <div className="glass-panel modal-content" role="dialog" aria-modal="true" aria-label="Join Party">
            <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem', fontWeight: 'bold' }}>Join Party</h2>
            <form onSubmit={handleJoinPartySubmit}>
              <input
                type="text"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                placeholder="Enter 6-digit code"
                maxLength={6}
                aria-label="Party code"
                style={{ width: '100%', padding: '10px', fontSize: '1.2rem', textTransform: 'uppercase', textAlign: 'center', letterSpacing: '4px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.2)', color: 'white', borderRadius: '8px', marginBottom: '1rem' }}
              />
              {joinError && <div role="alert" style={{ color: '#f87171', marginBottom: '1rem', textAlign: 'center' }}>{joinError}</div>}

              <div style={{ display: 'flex', gap: '1rem' }}>
                <button type="button" className="btn" style={{ flex: 1, background: 'rgba(255,255,255,0.1)' }} onClick={() => setShowJoinModal(false)}>Cancel</button>
                <button type="submit" className="btn" style={{ flex: 1 }} disabled={isJoining}>{isJoining ? 'Joining...' : 'Join'}</button>
              </div>
            </form>
          </div>
        </FocusTrapModal>
      )}

      {showObjectives && (
        <FocusTrapModal onClose={() => setShowObjectives(false)}>
          <div className="glass-panel modal-content" role="dialog" aria-modal="true" aria-label="Objectives of the Game" style={{ maxWidth: '600px', width: '90%', padding: '2rem' }}>
            <h2 style={{ fontSize: '1.8rem', marginBottom: '1.5rem', fontWeight: 'bold', borderBottom: '2px solid rgba(255,255,255,0.2)', paddingBottom: '0.5rem' }}>Objectives of the Game</h2>
            <div style={{ fontSize: '1.1rem', lineHeight: '1.6', marginBottom: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem', color: '#e5e7eb' }}>
              <p>The main objective is to guess your location as accurately as possible.</p>
              <p>Drop a pin on the map where you think you are! The closer you are to the actual location, the more points you get.</p>
              <p>Compete in multiplayer mode, create parties with friends, or challenge yourself daily to climb the ranks!</p>
            </div>
            <button className="btn" style={{ width: '100%', background: 'rgba(255,255,255,0.1)' }} onClick={() => setShowObjectives(false)}>Close</button>
          </div>
        </FocusTrapModal>
      )}

      {userProfile && !userProfile.onboardingComplete && (
        <OnboardingModal
          user={user}
          onComplete={(updates) => {
            // Profile is refreshed automatically if listening, or we can force reload.
            // But AuthContext updates the profile object when we write to Firestore in onboarding.
            // Wait, we exposed setUserProfile in AuthContext. Let's just use it? No, page doesn't have setUserProfile.
            // It will update on next snapshot fetch or we can do nothing since AuthContext handles it.
            window.location.reload(); // Simple solution to force full refresh of stats
          }}
        />
      )}

      {showProfile && (
        <ProfileModal
          userProfile={userProfile}
          user={user}
          onClose={() => setShowProfile(false)}
          onLogout={logout}
          onProfileUpdate={(updates) => {
            setUserProfile(prev => ({ ...(prev || {}), ...updates }));
          }}
        />
      )}

      {/* Daily Reward Modal Overlay */}
      <DailyRewardOverlay
        forceOpen={showDailyRewardOverlay}
        onClose={() => setShowDailyRewardOverlay(false)}
      />

      {/* Mobile Notifications Modal Overlay */}
      {showNotifications && (
        <div className="mobile-only" style={{
          position: 'fixed',
          inset: 0,
          zIndex: 9990,
          background: 'rgba(6, 9, 18, 0.85)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '16px',
        }}>
          <NotificationsPanel
            onClose={() => setShowNotifications(false)}
            onOpenDailyRewards={() => { setShowNotifications(false); setShowDailyRewardOverlay(true); }}
            onNavigate={(url) => { setShowNotifications(false); window.location.href = url; }}
          />
        </div>
      )}
      {/* Login Required Modal — full-screen prompt for auth-gated features */}
      <LoginRequiredModal
        isOpen={loginModal.isOpen}
        feature={loginModal.feature}
        onClose={closeLoginModal}
      />



    </main>
  );
}

function FocusTrapModal({ onClose, children }) {
  const modalRef = useRef(null);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key === 'Tab' && modalRef.current) {
        const focusable = modalRef.current.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    const timer = setTimeout(() => {
      const focusable = modalRef.current?.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (focusable && focusable.length > 0) focusable[0].focus();
    }, 100);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      clearTimeout(timer);
    };
  }, [onClose]);

  return (
    <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }} ref={modalRef} tabIndex={-1}>
      {children}
    </div>
  );
}

const OnboardingTooltip = ({ onDismiss }) => (
  <div className="onboarding-tooltip" style={{ marginBottom: '1rem' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem' }}>
      <div>
        <p style={{ fontWeight: 'bold', fontSize: '1.1rem', marginBottom: '0.5rem', color: 'var(--primary-color)' }}>Welcome to LostStreet!</p>
        <p style={{ fontSize: '0.95rem', color: '#d1d5db', lineHeight: 1.5 }}>
          Pick a game mode below. In <strong>Singleplayer</strong>, guess locations from street views.
          In <strong>Multiplayer</strong>, compete against other players. You can also create a <strong>Party</strong> to play with friends!
        </p>
      </div>
      <button
        onClick={onDismiss}
        style={{ background: 'none', border: 'none', color: '#9ca3af', cursor: 'pointer', fontSize: '1.2rem', padding: '4px', flexShrink: 0 }}
        aria-label="Dismiss tutorial"
      >
        ✕
      </button>
    </div>
  </div>
);

const HeroMenuButton = ({ title, subtitle, iconClass, svgIcon, onClick, badge, badgeStyle, extraRight, disabled }) => (
  <button onClick={onClick} disabled={disabled} className={`hero-menu-btn ${iconClass}`} style={{ opacity: disabled ? 0.65 : 1, cursor: disabled ? 'not-allowed' : 'pointer' }}>
    <div className="hero-menu-btn-content">
      <div className="hero-menu-icon-wrap">
        {svgIcon}
      </div>
      <div style={{ textAlign: 'left', display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ fontSize: '0.95rem', fontWeight: '900', letterSpacing: '0.04em' }}>{title}</span>
          {badge && (
            <span style={{
              background: '#ffffff',
              color: '#111827',
              fontSize: '0.6rem',
              padding: '1px 6px',
              borderRadius: '4px',
              fontWeight: '900',
              letterSpacing: '0.5px',
              ...badgeStyle
            }}>
              {badge}
            </span>
          )}
        </div>
        {subtitle && <span style={{ fontSize: '0.75rem', opacity: 0.88, fontWeight: '500' }}>{subtitle}</span>}
      </div>
    </div>
    {extraRight || (
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.8 }}><polyline points="9 18 15 12 9 6"></polyline></svg>
    )}
  </button>
);

const MainMenu = ({ onQuickPlay, onSingleplayer, onEndlessMode, onGuides, onFindMatchClick, isQueuing, cancelMatchmaking, onDailyChallenge, streak, playedToday, onCreateParty, onJoinParty, onLeaderboard, onAbout, onFlagGuesser, onOutlineQuiz }) => {
  const CategoryHeader = ({ title }) => (
    <div style={{ fontSize: '0.75rem', fontWeight: '800', color: '#9ca3af', marginTop: '12px', marginBottom: '-2px', textTransform: 'uppercase', letterSpacing: '1.5px', paddingLeft: '6px' }}>
      {title}
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxWidth: '340px', width: '100%' }}>
      <CategoryHeader title="Solo" />
      <HeroMenuButton
        title="SINGLEPLAYER"
        subtitle="Play solo and explore"
        iconClass="icon-red"
        onClick={onSingleplayer}
        svgIcon={
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10"></circle>
            <circle cx="12" cy="12" r="6"></circle>
            <circle cx="12" cy="12" r="2"></circle>
          </svg>
        }
      />

      <HeroMenuButton
        title="FLAG GUESSER"
        subtitle="Guess the flag, earn points"
        iconClass="icon-orange"
        onClick={onFlagGuesser}
        svgIcon={
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"></path>
            <line x1="4" y1="22" x2="4" y2="15"></line>
          </svg>
        }
      />

      <HeroMenuButton
        title="OUTLINE QUIZ"
        subtitle="Identify country by map shape"
        iconClass="icon-teal"
        onClick={onOutlineQuiz}
        svgIcon={
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"></polygon>
            <line x1="8" y1="2" x2="8" y2="18"></line>
            <line x1="16" y1="6" x2="16" y2="22"></line>
          </svg>
        }
      />

      <HeroMenuButton
        title="ENDLESS MODE"
        subtitle="How far can you go?"
        iconClass="icon-rose"
        onClick={onEndlessMode}
        svgIcon={
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline>
            <polyline points="17 6 23 6 23 12"></polyline>
          </svg>
        }
      />

      <HeroMenuButton
        title="DAILY CHALLENGE"
        subtitle={playedToday ? "Played today" : (streak > 0 ? `Don't lose your ${streak} day streak!` : "New challenge every day")}
        iconClass="icon-rose"
        onClick={onDailyChallenge}
        disabled={playedToday}
        svgIcon={
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
            <line x1="16" y1="2" x2="16" y2="6"></line>
            <line x1="8" y1="2" x2="8" y2="6"></line>
            <line x1="3" y1="10" x2="21" y2="10"></line>
          </svg>
        }
        extraRight={
          <span style={{ background: '#f97316', color: 'white', padding: '3px 8px', borderRadius: '8px', fontSize: '0.7rem', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '4px', boxShadow: '0 2px 8px rgba(249, 115, 22, 0.4)' }}>
            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"></circle>
              <polyline points="12 6 12 12 16 14"></polyline>
            </svg>
            12:45:30
          </span>
        }
      />

      <CategoryHeader title="Compete" />
      <HeroMenuButton
        title={isQueuing ? "CANCEL SEARCH..." : "FIND A MATCH"}
        subtitle="Play with random players"
        iconClass="icon-green"
        onClick={isQueuing ? cancelMatchmaking : onFindMatchClick}
        svgIcon={
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
        }
      />

      <HeroMenuButton
        title="LEADERBOARD"
        subtitle="See top players"
        iconClass="icon-teal"
        onClick={onLeaderboard}
        svgIcon={
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"></path>
            <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"></path>
            <path d="M4 22h16"></path>
            <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"></path>
            <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"></path>
            <path d="M18 2H6v7a6 6 0 0 0 12 0V2z"></path>
          </svg>
        }
      />

      <CategoryHeader title="Together" />
      <HeroMenuButton
        title="CREATE PARTY"
        subtitle="Create your own party"
        iconClass="icon-blue"
        onClick={onCreateParty}
        svgIcon={
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
            <circle cx="9" cy="7" r="4"></circle>
            <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
            <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
          </svg>
        }
      />

      <HeroMenuButton
        title="JOIN PARTY"
        subtitle="Join your friends"
        iconClass="icon-purple"
        onClick={onJoinParty}
        svgIcon={
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
            <circle cx="8.5" cy="7" r="4"></circle>
            <line x1="20" y1="8" x2="20" y2="14"></line>
            <line x1="23" y1="11" x2="17" y2="11"></line>
          </svg>
        }
      />

      <CategoryHeader title="Extras" />
      <HeroMenuButton
        title="GUIDES & STRATEGY"
        subtitle="13 Pro Masterclasses & Meta"
        iconClass="icon-gold"
        onClick={onGuides}
        badge="13 GUIDES"
        badgeStyle={{ background: 'linear-gradient(135deg, #10b981, #059669)', color: '#ffffff', fontSize: '0.58rem', padding: '1.5px 6px', borderRadius: '4px', fontWeight: '900', letterSpacing: '0.5px', boxShadow: '0 2px 6px rgba(16, 185, 129, 0.35)' }}
        svgIcon={
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
            <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
          </svg>
        }
      />
    </div>
  );
};

const SettingsMenu = ({ onBack, units, setUnits, mapType, setMapType, emotesEnabled, setEmotesEnabled, soundEnabled, setSoundEnabled }) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <h1 className="responsive-subtitle" style={{ fontWeight: 'bold', marginBottom: '0.2rem' }}>Settings</h1>
      <div style={{ height: '2px', background: 'white', width: '100%', marginBottom: '0.5rem' }}></div>

      <button style={{ color: '#fca5a5', fontSize: '1.2rem', cursor: 'pointer', fontWeight: '600', marginBottom: '1rem', background: 'none', border: 'none', font: 'inherit', padding: 0, textAlign: 'left' }} onClick={onBack}>
        Back
      </button>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', fontSize: '1.1rem', fontWeight: 'bold' }}>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <span className="settings-row-label" style={{ width: '180px', flexShrink: 0 }}>Units:</span>
          <select value={units} onChange={(e) => setUnits(e.target.value)} style={{ padding: '4px', borderRadius: '4px', color: 'black', width: '150px' }}>
            <option value="metric">Metric (km)</option>
            <option value="imperial">Imperial (mi)</option>
          </select>
        </div>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <span className="settings-row-label" style={{ width: '180px', flexShrink: 0 }}>Map Type:</span>
          <select value={mapType} onChange={(e) => setMapType(e.target.value)} style={{ padding: '4px', borderRadius: '4px', color: 'black', width: '150px' }}>
            <option value="normal">Normal</option>
            <option value="satellite">Satellite</option>
          </select>
        </div>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <span className="settings-row-label" style={{ width: '180px', flexShrink: 0 }}>Sound Effects:</span>
          <input
            type="checkbox"
            checked={soundEnabled}
            onChange={(e) => setSoundEnabled(e.target.checked)}
            style={{ transform: 'scale(1.2)' }}
          />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '4px' }}>
          <span className="settings-row-label" style={{ width: '300px', flexShrink: 0 }}>Multiplayer emote reactions</span>
          <input type="checkbox" checked={emotesEnabled} onChange={(e) => setEmotesEnabled(e.target.checked)} style={{ transform: 'scale(1.2)' }} />
        </div>
      </div>
    </div>
  );
};

const ProfileMenu = ({ onBack, userProfile, logout }) => {
  if (!userProfile) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <h1 className="responsive-subtitle" style={{ fontWeight: 'bold', marginBottom: '0.2rem' }}>Account Profile</h1>
        <div style={{ height: '2px', background: 'white', width: '100%', marginBottom: '0.5rem' }}></div>
        <button style={{ color: '#fca5a5', fontSize: '1.2rem', cursor: 'pointer', fontWeight: '600', marginBottom: '1rem', background: 'none', border: 'none', font: 'inherit', padding: 0, textAlign: 'left' }} onClick={onBack}>
          Back
        </button>
        <div style={{ fontSize: '1.2rem', textAlign: 'center', marginTop: '2rem', background: 'rgba(0,0,0,0.5)', padding: '2rem', borderRadius: '12px' }}>
          You must be logged in to view your profile!
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <h1 className="responsive-subtitle" style={{ fontWeight: 'bold', marginBottom: '0.2rem' }}>{userProfile.displayName}'s Profile</h1>
      <div style={{ height: '2px', background: 'white', width: '100%', marginBottom: '0.5rem' }}></div>

      <button style={{ color: '#fca5a5', fontSize: '1.2rem', cursor: 'pointer', fontWeight: '600', marginBottom: '1rem', background: 'none', border: 'none', font: 'inherit', padding: 0, textAlign: 'left' }} onClick={onBack}>
        Back
      </button>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
        gap: '1rem',
        background: 'rgba(0,0,0,0.4)',
        padding: '1rem',
        borderRadius: '16px',
        border: '1px solid rgba(255,255,255,0.1)'
      }}>
        <ProfileStat
          label={<><svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '4px' }}><circle cx="12" cy="8" r="7"></circle><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"></polyline></svg> ELO Rating</>}
          value={userProfile.elo}
        />
        <ProfileStat
          label={<><svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '4px' }}><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg> Total XP</>}
          value={userProfile.totalXp}
        />
        <ProfileStat
          label={<><svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '4px' }}><path d="M14.5 4h5v5"></path><polyline points="19.5 4 12 11.5 8 7.5 2 13.5"></polyline></svg> Duels Won</>}
          value={userProfile.duels_wins}
        />
        <ProfileStat
          label={<><svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '4px' }}><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg> Duels Lost</>}
          value={userProfile.duels_losses}
        />
        <ProfileStat
          label={<><svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '4px' }}><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"></path></svg> Daily Streak</>}
          value={userProfile.dailyChallengeStreak || 0}
        />
        <ProfileStat
          label={<><svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '4px' }}><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg> Joined</>}
          value={new Date(userProfile.createdAt).toLocaleDateString()}
        />
      </div>

      <button className="btn" style={{ background: '#b91c1c', marginTop: '1rem', padding: '12px', borderRadius: '8px', fontSize: '1.1rem', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }} onClick={logout}>
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
        Log Out
      </button>
    </div>
  );
};

const ProfileStat = ({ label, value }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem', background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '8px' }}>
    <span style={{ fontSize: '0.9rem', color: '#9ca3af', display: 'flex', alignItems: 'center' }}>{label}</span>
    <span style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{value}</span>
  </div>
);

const MenuItem = ({ text, onClick, badge }) => (
  <button onClick={onClick} className="signpost-btn">
    {text}
    {badge && <span style={{ marginLeft: '10px', background: '#ef4444', color: 'white', fontSize: '0.65rem', padding: '2px 6px', borderRadius: '6px', fontWeight: 'bold', letterSpacing: '1px', boxShadow: '0 0 8px rgba(239, 68, 68, 0.5)' }}>{badge}</span>}
  </button>
);

const IconButton = ({ icon, color, onClick }) => (
  <button onClick={onClick} aria-label="Settings" style={{
    width: '40px', height: '40px',
    borderRadius: '8px',
    background: color,
    border: 'none',
    display: 'flex', justifyContent: 'center', alignItems: 'center',
    fontSize: '1.2rem', cursor: 'pointer', color: 'white'
  }} className="btn">
    {icon}
  </button>
);

const DifficultyMenu = ({ onBack, onSelect }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 'clamp(0.3rem, 1vh, 0.6rem)' }}>

    <h1 className="responsive-title" style={{ fontWeight: 800, marginBottom: '0.1rem' }}>Select Difficulty</h1>

    <button className="signpost-back-btn" onClick={onBack}>← Back</button>

    <div className="diff-signpost-menu">
      <button className="diff-sign diff-sign-easy" onClick={() => onSelect('EASY')}>
        <span className="diff-sign-name">Easy</span>
        <span className="diff-sign-sub">Multiple Choice — pick from 4 options</span>
      </button>
      <button className="diff-sign diff-sign-medium" onClick={() => onSelect('MEDIUM')}>
        <span className="diff-sign-name">Medium</span>
        <span className="diff-sign-sub">Mixed — choice + map pinning</span>
      </button>
      <button className="diff-sign diff-sign-hard" onClick={() => onSelect('HARD')}>
        <span className="diff-sign-name">Hard</span>
        <span className="diff-sign-sub">Map Pinning — drop a pin to guess</span>
      </button>
    </div>
  </div>
);

const MatchmakingMenu = ({ onBack, onSelect }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 'clamp(0.3rem, 1vh, 0.6rem)' }}>

    <h1 className="responsive-title" style={{ fontWeight: 800, marginBottom: '0.1rem' }}>Find a Match</h1>

    <button className="signpost-back-btn" onClick={onBack}>← Back</button>

    <div className="diff-signpost-menu">
      <button className="diff-sign diff-sign-easy" onClick={() => onSelect('unranked')}>
        <span className="diff-sign-name">Unranked</span>
        <span className="diff-sign-sub">Casual match — no ELO changes</span>
      </button>
      <button className="diff-sign diff-sign-hard" onClick={() => onSelect('ranked')}>
        <span className="diff-sign-name">Ranked Duel</span>
        <span className="diff-sign-sub">Compete for ELO &amp; climb the leaderboard</span>
      </button>
    </div>
  </div>
);

const QUEUE_TIPS = [
  'A bot will join automatically if no player is found in time.',
  'Ranked matches affect your ELO rating — play your best!',
  'Drop your pin quickly for maximum points.',
  'Look for road signs, car plates, and sun angle for clues.',
  'Pro tip: bollard colors can reveal the country instantly.',
  'Unranked matches are great for practicing new strategies.',
];

const SearchingOverlay = ({ queueType, elapsed, eloRange, onCancel, userElo }) => {
  const [tipIndex, setTipIndex] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setTipIndex(i => (i + 1) % QUEUE_TIPS.length), 4000);
    return () => clearInterval(t);
  }, []);

  const mins = String(Math.floor(elapsed / 60)).padStart(2, '0');
  const secs = String(elapsed % 60).padStart(2, '0');

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 9000,
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      background: 'rgba(8, 10, 22, 0.96)', backdropFilter: 'blur(24px)',
      color: 'white', textAlign: 'center', padding: '2rem',
    }}>
      <style>{`
        @keyframes sonar-ring {
          0% { transform: scale(0.3); opacity: 0.75; }
          100% { transform: scale(2.8); opacity: 0; }
        }
        @keyframes sonar-center-pulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(99,102,241,0.7); }
          50% { box-shadow: 0 0 0 16px rgba(99,102,241,0); }
        }
        @keyframes tip-fade {
          0% { opacity: 0; transform: translateY(6px); }
          15% { opacity: 1; transform: translateY(0); }
          85% { opacity: 1; transform: translateY(0); }
          100% { opacity: 0; transform: translateY(-6px); }
        }
        @keyframes elo-bar-fill { from { width: 0; } to { width: var(--bar-w); } }
      `}</style>

      {/* Sonar pulse rings */}
      <div style={{ position: 'relative', width: '140px', height: '140px', marginBottom: '2.5rem', flexShrink: 0 }}>
        {[0, 0.7, 1.4].map((delay, i) => (
          <div key={i} style={{
            position: 'absolute', inset: 0, borderRadius: '50%',
            border: `2px solid ${queueType === 'ranked' ? '#f59e0b' : '#6366f1'}`,
            animation: `sonar-ring 2.1s ease-out ${delay}s infinite`,
          }} />
        ))}
        {/* Center icon */}
        <div style={{
          position: 'absolute', inset: '25%', borderRadius: '50%',
          background: queueType === 'ranked' ? 'linear-gradient(135deg,#f59e0b,#dc2626)' : 'linear-gradient(135deg,#6366f1,#3b82f6)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          animation: 'sonar-center-pulse 2s ease-in-out infinite',
        }}>
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
        </div>
      </div>

      {/* Queue type badge */}
      <div style={{
        padding: '5px 16px', borderRadius: '20px', marginBottom: '1rem',
        background: queueType === 'ranked' ? 'linear-gradient(135deg,#f59e0b,#dc2626)' : 'linear-gradient(135deg,#6366f1,#3b82f6)',
        fontSize: '0.7rem', fontWeight: 900, letterSpacing: '2px', textTransform: 'uppercase',
      }}>
        {queueType === 'ranked' ? '★ Ranked Duel' : 'Unranked Match'}
      </div>

      {/* Headline */}
      <h2 style={{ fontSize: 'clamp(1.2rem, 4vw, 1.8rem)', fontWeight: 800, marginBottom: '0.4rem', letterSpacing: '-0.02em' }}>
        Searching for an Opponent...
      </h2>

      {/* Elapsed timer */}
      <p style={{ fontSize: 'clamp(2rem, 6vw, 3rem)', fontWeight: 900, fontVariantNumeric: 'tabular-nums', color: queueType === 'ranked' ? '#fbbf24' : '#818cf8', margin: '0.5rem 0 1.2rem', letterSpacing: '0.05em' }}>
        {mins}:{secs}
      </p>

      {/* ELO range indicator (ranked only) */}
      {queueType === 'ranked' && (
        <div style={{ width: '100%', maxWidth: '280px', marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: '#9ca3af', marginBottom: '6px', fontWeight: 600 }}>
            <span>ELO Range</span>
            <span style={{ color: '#fbbf24' }}>±{eloRange} ({Math.max(400, userElo - eloRange)} – {userElo + eloRange})</span>
          </div>
          <div style={{ height: '6px', borderRadius: '3px', background: 'rgba(255,255,255,0.1)', overflow: 'hidden' }}>
            <div style={{
              height: '100%', borderRadius: '3px',
              background: 'linear-gradient(90deg,#f59e0b,#dc2626)',
              width: `${(eloRange / 500) * 100}%`,
              transition: 'width 0.8s ease',
            }} />
          </div>
          <p style={{ fontSize: '0.68rem', color: '#6b7280', marginTop: '5px' }}>Range widens every 5 seconds until a match is found</p>
        </div>
      )}

      {/* Rotating tip */}
      <div style={{ minHeight: '2.5rem', maxWidth: '320px', marginBottom: '2rem', position: 'relative' }}>
        <p key={tipIndex} style={{
          animation: 'tip-fade 4s ease forwards',
          fontSize: '0.8rem', color: '#9ca3af', lineHeight: 1.6, margin: 0,
        }}>
          <span style={{ color: queueType === 'ranked' ? '#fbbf24' : '#818cf8', fontWeight: 700 }}>TIP: </span>
          {QUEUE_TIPS[tipIndex]}
        </p>
      </div>

      {/* Cancel button */}
      <button onClick={onCancel} style={{
        padding: '12px 32px', borderRadius: '10px', border: '2px solid rgba(239,68,68,0.5)',
        background: 'rgba(239,68,68,0.1)', color: '#f87171', cursor: 'pointer',
        fontSize: '0.875rem', fontWeight: 700, letterSpacing: '0.05em',
        transition: 'all 0.2s',
      }}
        onMouseEnter={e => { e.currentTarget.style.background = 'rgba(239,68,68,0.25)'; e.currentTarget.style.borderColor = '#ef4444'; }}
        onMouseLeave={e => { e.currentTarget.style.background = 'rgba(239,68,68,0.1)'; e.currentTarget.style.borderColor = 'rgba(239,68,68,0.5)'; }}
      >
        Cancel Search
      </button>
    </div>
  );
};

