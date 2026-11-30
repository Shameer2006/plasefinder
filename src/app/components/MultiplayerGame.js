'use client';
import { useEffect, useState, useRef } from 'react';
import { useAuth } from '@/lib/AuthContext';
import { useGameStore } from '@/lib/store';
import { doc, onSnapshot, updateDoc, arrayUnion } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { quitMultiplayerMatch } from '@/lib/matchmaking';
import PanoramaViewer from './PanoramaViewer';
import dynamic from 'next/dynamic';

const GuessingMap = dynamic(() => import('./GuessingMap'), { ssr: false });
const ResultsMap = dynamic(() => import('./ResultsMap'), { ssr: false });
import ResultScreen from './ResultScreen';
import PartyChat from './PartyChat';
import DuelHealthBar from './DuelHealthBar';
import Spinner from './Spinner';
import MultiplayerHUD from './MultiplayerHUD';

// Function to calculate distance between two coordinates in km
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Radius of the earth in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2); 
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)); 
  return R * c; // Distance in km
}

export default function MultiplayerGame({ gameId }) {
  const { userProfile, setUserProfile } = useAuth();
  const { setCurrentLocation, setGameState, addCoins } = useGameStore();
  const [matchData, setMatchData] = useState(null);
  const [lastGuessDistance, setLastGuessDistance] = useState(0);
  const [roundPoints, setRoundPoints] = useState(0);
  const [showMapOnly, setShowMapOnly] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [timeLeft, setTimeLeft] = useState(null);
  const [nextRoundDelay, setNextRoundDelay] = useState(5);
  const [canAdvanceRound, setCanAdvanceRound] = useState(true);
  const [showQuitConfirm, setShowQuitConfirm] = useState(false);
  const [isQuitting, setIsQuitting] = useState(false);
  const isAdvancingRef = useRef(false);
  const isGeneratingFirstLocationRef = useRef(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const difficulty = matchData?.options?.difficulty || 'Medium';
  const isMultipleChoice = difficulty === 'Easy' || (difficulty === 'Medium' && matchData?.round % 2 === 1);
  const isRoundOver = matchData?.players 
    ? Object.values(matchData.players).filter(p => !p.left).every(p => p.ready) 
    : false;

  const handleConfirmQuit = async () => {
    if (isQuitting) return;
    setIsQuitting(true);
    try {
      if (userProfile && matchData) {
        await quitMultiplayerMatch(gameId, userProfile, matchData);
      }
    } catch (err) {
      console.error('Failed to quit multiplayer match:', err);
    }
    setGameState('MENU');
  };

  useEffect(() => {
    if (isRoundOver) {
      setShowMapOnly(true);
      const timer = setTimeout(() => setShowMapOnly(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [isRoundOver]);

  useEffect(() => {
    if (!isRoundOver || showMapOnly) {
      setCanAdvanceRound(true);
      setNextRoundDelay(5);
      isAdvancingRef.current = false;
      return;
    }

    const timer = setInterval(() => {
      setNextRoundDelay((seconds) => {
        if (seconds <= 1) {
          clearInterval(timer);
          return 0;
        }
        return seconds - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isRoundOver, showMapOnly, matchData?.round]);

  useEffect(() => {
    if (!db || !gameId) return;

    const unsub = onSnapshot(doc(db, 'matches', gameId), (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setMatchData(data);
        
        if (data.status === 'abandoned' || (userProfile?.uid && data.players?.[userProfile.uid]?.left)) {
          setGameState('MENU');
          return;
        }

        // If a new location is set for the round, sync it to our store
        if (data.location && data.status === 'playing') {
          setCurrentLocation(data.location);
        }
      } else {
        setGameState('MENU');
      }
    });

    return () => unsub();
  }, [gameId, setCurrentLocation, setGameState, userProfile?.uid]);

  // Host (Player 1) logic: generate location if needed
  useEffect(() => {
    if (!matchData || !userProfile || isGeneratingFirstLocationRef.current) return;
    
    // Check if we are player 1 (host) or playing against a bot
    const playerIdsLocal = Object.keys(matchData.players || {});
    const isHostLocal = matchData.players?.[userProfile.uid]?.host || playerIdsLocal[0] === userProfile.uid || matchData.players?.['bot_opponent'] !== undefined;

    if (isHostLocal && (matchData.status === 'waiting_for_players' || (!matchData.location && matchData.status !== 'finished'))) {
      isGeneratingFirstLocationRef.current = true;
      // Generate first location
      import('@/lib/locationManager').then(({ fetchRandomLocation }) => {
        fetchRandomLocation(matchData.options || {}).then(({ location, options }) => {
          updateDoc(doc(db, 'matches', gameId), {
            location: location,
            locationOptions: options,
            status: 'playing',
            round: 1,
            roundStartTime: Date.now()
          }).catch(err => {
            console.error("Error setting first location:", err);
            isGeneratingFirstLocationRef.current = false;
          });
        }).catch(err => {
          console.error("Error fetching first location:", err);
          isGeneratingFirstLocationRef.current = false;
        });
      }).catch(err => {
        console.error("Error loading locationManager:", err);
        isGeneratingFirstLocationRef.current = false;
      });
    }
  }, [matchData, userProfile, gameId]);

  // Bot opponent simulation
  useEffect(() => {
    if (!matchData || matchData.status !== 'playing' || !db || !gameId) return;

    const botId = Object.keys(matchData.players).find(id => matchData.players[id].isBot);
    if (!botId) return;

    const botData = matchData.players[botId];
    if (botData.ready) return;

    // Simulate bot thinking and making a guess
    const delay = 4000 + Math.random() * 6000; // 4 to 10 seconds delay
    const timer = setTimeout(async () => {
      const difficulty = matchData.options?.difficulty || 'Medium';
      const isMultipleChoice = difficulty === 'Easy' || (difficulty === 'Medium' && matchData.round % 2 === 1);

      if (isMultipleChoice) {
        // 60% chance to be correct
        const isCorrect = Math.random() < 0.6;
        const points = isCorrect ? 5000 : 0;
        
        let chosenOption = matchData.locationOptions?.find(opt => opt.iso === matchData.location.iso);
        if (!isCorrect && matchData.locationOptions) {
          const wrongOpts = matchData.locationOptions.filter(opt => opt.iso !== matchData.location.iso);
          if (wrongOpts.length > 0) {
            chosenOption = wrongOpts[Math.floor(Math.random() * wrongOpts.length)];
          }
        }

        if (!chosenOption && matchData.locationOptions) {
          chosenOption = matchData.locationOptions[0];
        }

        await updateDoc(doc(db, 'matches', gameId), {
          [`players.${botId}.score`]: botData.score + points,
          [`players.${botId}.roundScore`]: points,
          [`players.${botId}.ready`]: true,
          [`players.${botId}.lastGuess`]: {
            lat: matchData.location.lat,
            lng: matchData.location.lng,
            choice: chosenOption ? chosenOption.country : 'Unknown',
            isCorrect
          }
        });
      } else {
        // Map guess: generate random offset near correct location
        // Offset decreases if bot ELO is higher
        const eloFactor = Math.max(0.1, 1 - (botData.elo - 800) / 1000); // lower ELO = larger offset
        const maxOffset = 5 + eloFactor * 25; // max degrees of latitude/longitude offset
        
        const offsetLat = (Math.random() - 0.5) * maxOffset;
        const offsetLng = (Math.random() - 0.5) * maxOffset;
        const botLat = matchData.location.lat + offsetLat;
        const botLng = matchData.location.lng + offsetLng;

        const distance = calculateDistance(botLat, botLng, matchData.location.lat, matchData.location.lng);
        const points = Math.max(0, Math.round(5000 * Math.exp(-distance / 2000)));

        await updateDoc(doc(db, 'matches', gameId), {
          [`players.${botId}.score`]: botData.score + points,
          [`players.${botId}.roundScore`]: points,
          [`players.${botId}.ready`]: true,
          [`players.${botId}.lastGuess`]: { lat: botLat, lng: botLng }
        });
      }
    }, delay);

    return () => clearTimeout(timer);
  }, [matchData?.status, matchData?.round, matchData?.location, gameId]);

  // Round Timer Logic
  useEffect(() => {
    if (!matchData || matchData.status !== 'playing' || isRoundOver || !matchData.roundStartTime || !userProfile) {
      setTimeLeft(null);
      return;
    }

    const timeLimit = matchData.options?.timeLimit;
    // Explicit 0 or null means "No Time Limit"
    if (timeLimit === 0 || timeLimit === null) {
      setTimeLeft(null);
      return;
    }
    
    const limit = timeLimit ?? 60;
    const myData = matchData.players?.[userProfile.uid];
    
    const interval = setInterval(() => {
      const elapsed = (Date.now() - matchData.roundStartTime) / 1000;
      const remaining = Math.max(0, Math.ceil(limit - elapsed));
      setTimeLeft(remaining);
      
      if (remaining <= 0) {
        if (!myData?.ready) {
           updateDoc(doc(db, 'matches', gameId), {
             [`players.${userProfile.uid}.ready`]: true,
             [`players.${userProfile.uid}.score`]: myData?.score || 0,
             [`players.${userProfile.uid}.roundScore`]: 0,
             [`players.${userProfile.uid}.lastGuess`]: { choice: 'Timeout', isCorrect: false, lat: 0, lng: 0 }
           });
        }
        
        setTimeout(() => {
           let needsUpdate = false;
           const updates = {};
           Object.entries(matchData.players).forEach(([uid, pData]) => {
              if (!pData.ready) {
                updates[`players.${uid}.ready`] = true;
                updates[`players.${uid}.roundScore`] = 0;
                updates[`players.${uid}.lastGuess`] = { choice: 'Timeout', isCorrect: false, lat: 0, lng: 0 };
                needsUpdate = true;
             }
           });
           if (needsUpdate && matchData.status === 'playing') {
             updateDoc(doc(db, 'matches', gameId), updates);
           }
        }, 2000);
      }
    }, 1000);
    
    return () => clearInterval(interval);
  }, [matchData?.status, matchData?.round, matchData?.roundStartTime, matchData?.options?.timeLimit, isRoundOver, matchData?.players, gameId, userProfile?.uid]);

  const myData = matchData?.players?.[userProfile?.uid] || {};
  const playerIds = Object.keys(matchData?.players || {});
  const isHost = matchData?.players?.[userProfile?.uid]?.host || playerIds[0] === userProfile?.uid || matchData?.players?.['bot_opponent'] !== undefined;
  
  // Sort active players by score for leaderboards
  const sortedPlayers = Object.entries(matchData?.players || {})
    .filter(([_, data]) => !data.left)
    .map(([uid, data]) => ({ uid, ...data }))
    .sort((a, b) => b.score - a.score);

  const handleMapGuess = async (lat, lng) => {
    if (!matchData || !userProfile || myData.ready || matchData.status !== 'playing') return;
    
    const loc = matchData.location;
    const distance = calculateDistance(lat, lng, loc.lat, loc.lng);
    const points = Math.max(0, Math.round(5000 * Math.exp(-distance / 2000)));

    setLastGuessDistance(Math.round(distance));
    setRoundPoints(points);

    // Record guess in Firestore
    await updateDoc(doc(db, 'matches', gameId), {
      [`players.${userProfile.uid}.score`]: myData.score + points,
      [`players.${userProfile.uid}.roundScore`]: points,
      [`players.${userProfile.uid}.ready`]: true,
      [`players.${userProfile.uid}.lastGuess`]: { lat, lng }
    });
  };

  const handleChoiceGuess = async (iso, countryName) => {
    if (!matchData || !userProfile || myData.ready || matchData.status !== 'playing') return;
    
    const isCorrect = iso === matchData.location.iso;
    const points = isCorrect ? 5000 : 0;
    
    setLastGuessDistance(isCorrect ? 0 : -1);
    setRoundPoints(points);

    await updateDoc(doc(db, 'matches', gameId), {
      [`players.${userProfile.uid}.score`]: myData.score + points,
      [`players.${userProfile.uid}.roundScore`]: points,
      [`players.${userProfile.uid}.ready`]: true,
      [`players.${userProfile.uid}.lastGuess`]: { lat: matchData.location.lat, lng: matchData.location.lng, choice: countryName, isCorrect }
    });
  };

  const startNextRound = async () => {
    if (!userProfile || !matchData || isAdvancingRef.current) return;
    
    if (isHost) {
      isAdvancingRef.current = true;
      const isParty = !!matchData.code;
      const isDuel = matchData.gameType === 'ranked_duel';
      const maxRounds = matchData.options?.rounds || 5;

      let duelKnockout = false;
      let nextHealth = null;
      let nextLives = null;

      if (isDuel && playerIds.length === 2) {
        const p1 = playerIds[0];
        const p2 = playerIds[1];
        const rs1 = matchData.players[p1]?.roundScore || 0;
        const rs2 = matchData.players[p2]?.roundScore || 0;
        const h1 = matchData.health?.[p1] ?? 5000;
        const h2 = matchData.health?.[p2] ?? 5000;

        let nextH1 = h1;
        let nextH2 = h2;
        if (rs1 > rs2) {
          nextH2 = Math.max(0, h2 - (rs1 - rs2));
        } else if (rs2 > rs1) {
          nextH1 = Math.max(0, h1 - (rs2 - rs1));
        }

        nextHealth = { [p1]: nextH1, [p2]: nextH2 };
        if (nextH1 === 0 || nextH2 === 0) duelKnockout = true;
      } else {
        // 5-Heart Survival for Unranked & Party modes: any mistake (<2500 pts) costs 1 heart
        nextLives = {};
        let anyAlive = false;
        let anyBusted = false;
        playerIds.forEach((pid) => {
          const prevHearts = matchData.lives?.[pid] ?? 5;
          const rs = matchData.players[pid]?.roundScore || 0;
          const updatedHearts = rs >= 2500 ? prevHearts : Math.max(0, prevHearts - 1);
          nextLives[pid] = updatedHearts;
          if (updatedHearts > 0) anyAlive = true;
          if (updatedHearts === 0) anyBusted = true;
        });
        if (!anyAlive || (!isParty && anyBusted)) duelKnockout = true;
      }

      if (duelKnockout) {
        // Game Over! Update ELOs in user profiles
        const updates = { status: 'finished' };
        if (nextHealth) updates.health = nextHealth;
        if (nextLives) updates.lives = nextLives;
        await updateDoc(doc(db, 'matches', gameId), updates);
        
        if (!isParty && playerIds.length === 2) {
          // Simple ELO update for 1v1 duel (winner +25, loser -25)
          const opponentId = playerIds.find(id => id !== userProfile.uid);
          const opponentData = matchData.players[opponentId];
          const myScore = matchData.players[userProfile.uid]?.score || 0;
          const opScore = opponentData?.score || 0;
          
          const isWinner = myScore >= opScore;
          const myNewElo = isWinner ? myData.elo + 25 : myData.elo - 25;
          const myUpdates = { elo: Math.max(0, myNewElo) };
          if (isWinner) {
            const currentCoins = userProfile?.coins !== undefined ? userProfile.coins : 50;
            const newCoins = currentCoins + 20;
            myUpdates.coins = newCoins;
            addCoins(20);
            if (setUserProfile) {
              setUserProfile(prev => ({ ...prev, elo: Math.max(0, myNewElo), coins: newCoins }));
            }
          }
          await updateDoc(doc(db, 'users', userProfile.uid), myUpdates);
          
          if (opponentData && !opponentData.isBot) {
            const opNewElo = opScore > myScore ? opponentData.elo + 25 : opponentData.elo - 25;
            await updateDoc(doc(db, 'users', opponentId), { elo: Math.max(0, opNewElo) });
          }
        }
      } else {
        try {
          const { fetchRandomLocation } = await import('@/lib/locationManager');
          const { location, options } = await fetchRandomLocation(matchData.options || {});
          const updates = {
            location: location,
            locationOptions: options,
            status: 'playing',
            round: matchData.round + 1,
            roundStartTime: Date.now()
          };
          if (nextHealth) updates.health = nextHealth;
          if (nextLives) updates.lives = nextLives;
          // Reset ready state for all players
          playerIds.forEach(id => {
            updates[`players.${id}.ready`] = false;
          });
          await updateDoc(doc(db, 'matches', gameId), updates);
        } catch (err) {
          console.error("Error advancing round:", err);
          isAdvancingRef.current = false;
        }
      }
    }
  };

  // Auto-advance round when timer hits 0
  useEffect(() => {
    if (nextRoundDelay === 0 && isRoundOver && !showMapOnly && !isAdvancingRef.current) {
      if (!matchData || !userProfile) return;
      const playerIdsLocal = Object.keys(matchData.players || {});
      const isHostLocal = matchData.players?.[userProfile.uid]?.host || playerIdsLocal[0] === userProfile.uid;
      
      if (isHostLocal) {
        startNextRound();
      }
    }
  }, [nextRoundDelay, isRoundOver, showMapOnly, matchData, userProfile]);

  const renderQuitModal = () => {
    if (!showQuitConfirm) return null;

    const isRanked = matchData?.gameType === 'ranked_duel';
    const isParty = matchData?.gameType === 'party' || !!matchData?.code;

    let title = 'Quit Match?';
    let message = 'Are you sure you want to quit this match? Your current game progress will be lost.';
    let confirmBtnText = 'Yes, Quit';

    if (isRanked) {
      title = 'Forfeit Ranked Match?';
      message = 'Leaving a ranked duel counts as an immediate defeat and will deduct 25 ELO from your rating.';
      confirmBtnText = 'Yes, Forfeit';
    } else if (isParty) {
      title = 'Leave Room Match?';
      message = isHost
        ? 'As the room host, leaving will pass leadership to another player so the room can continue.'
        : 'Are you sure you want to leave this room match? You will be returned to the main menu.';
      confirmBtnText = 'Yes, Leave';
    }

    return (
      <div style={{
        position: 'fixed',
        inset: 0,
        zIndex: 99999,
        background: 'rgba(0,0,0,0.8)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem'
      }}>
        <div style={{
          background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
          border: '1px solid rgba(239, 68, 68, 0.35)',
          borderRadius: '20px',
          padding: '2rem',
          maxWidth: '440px',
          width: '100%',
          boxShadow: '0 25px 60px rgba(0,0,0,0.8)',
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.2rem',
          boxSizing: 'border-box'
        }}>
          <div style={{
            width: '56px',
            height: '56px',
            borderRadius: '50%',
            background: 'rgba(239, 68, 68, 0.15)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto'
          }}>
            <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
          </div>
          
          <h3 style={{ margin: 0, fontSize: '1.4rem', fontWeight: 800, color: 'white' }}>
            {title}
          </h3>

          <p style={{ margin: 0, color: '#9ca3af', fontSize: '0.95rem', lineHeight: 1.5 }}>
            {message}
          </p>

          <div style={{ display: 'flex', gap: '12px', marginTop: '0.5rem' }}>
            <button
              type="button"
              onClick={() => setShowQuitConfirm(false)}
              disabled={isQuitting}
              style={{
                flex: 1,
                padding: '12px',
                borderRadius: '12px',
                background: 'rgba(255,255,255,0.08)',
                border: '1px solid rgba(255,255,255,0.15)',
                color: 'white',
                fontWeight: 700,
                cursor: 'pointer',
                fontSize: '0.95rem'
              }}
            >
              Keep Playing
            </button>
            <button
              type="button"
              onClick={handleConfirmQuit}
              disabled={isQuitting}
              style={{
                flex: 1,
                padding: '12px',
                borderRadius: '12px',
                background: '#ef4444',
                border: 'none',
                color: 'white',
                fontWeight: 800,
                cursor: isQuitting ? 'not-allowed' : 'pointer',
                fontSize: '0.95rem',
                boxShadow: '0 4px 14px rgba(239,68,68,0.4)',
                opacity: isQuitting ? 0.7 : 1
              }}
            >
              {isQuitting ? 'Leaving...' : confirmBtnText}
            </button>
          </div>
        </div>
      </div>
    );
  };

  if (!matchData || !userProfile || matchData.status === 'waiting_for_players' || (!matchData.location && matchData.status !== 'finished')) {
    return (
      <>
        {renderQuitModal()}
        <Spinner text="Preparing Match Arena..." />
      </>
    );
  }

  if (matchData.status === 'finished') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', padding: '2rem' }}>
        <div className="glass-panel modal-content" style={{ textAlign: 'center' }}>
          <h2 className="gradient-text glow-text responsive-title" style={{ marginBottom: '1.5rem' }}>Match Finished!</h2>

          {matchData.forfeitedBy && (
            <div style={{
              margin: '0 auto 1.5rem',
              padding: '12px 20px',
              borderRadius: '12px',
              maxWidth: '450px',
              background: matchData.forfeitedBy === userProfile.uid ? 'rgba(239, 68, 68, 0.15)' : 'rgba(16, 185, 129, 0.15)',
              border: `1px solid ${matchData.forfeitedBy === userProfile.uid ? 'rgba(239, 68, 68, 0.3)' : 'rgba(16, 185, 129, 0.3)'}`,
              color: matchData.forfeitedBy === userProfile.uid ? '#fca5a5' : '#6ee7b7',
              fontWeight: 700,
              fontSize: '1rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px'
            }}>
              <span>{matchData.forfeitedBy === userProfile.uid ? '⚠️ You surrendered this match.' : '🏆 Opponent surrendered! You won by forfeit!'}</span>
            </div>
          )}
          
          {matchData.gameType === 'ranked_duel' && (
            <div style={{ marginBottom: '1rem', padding: '1rem' }}>
              <DuelHealthBar players={matchData.players} health={matchData.health} isMobile={isMobile} />
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', margin: '2rem 0', maxHeight: '300px', overflowY: 'auto' }}>
            {sortedPlayers.map((player, idx) => (
              <div key={player.uid} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', background: 'rgba(0,0,0,0.3)', borderRadius: '8px' }}>
                <span style={{ fontSize: '1.2rem' }}>
                  <span style={{ marginRight: '10px', color: idx === 0 ? '#fbbf24' : '#ccc' }}>#{idx + 1}</span>
                  {player.displayName} {player.uid === userProfile.uid ? '(You)' : ''}
                </span>
                <span style={{ fontSize: '1.2rem', fontWeight: 'bold', color: player.uid === userProfile.uid ? 'var(--primary-color)' : 'white' }}>{player.score}</span>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button 
              className="btn" 
              style={{ 
                background: 'linear-gradient(135deg, #fbbf24, #f59e0b)',
                color: '#000',
                fontWeight: 'bold',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }} 
              onClick={async () => {
                const myScore = matchData.players?.[userProfile.uid]?.score || 0;
                const shareUrl = `https://www.loststreet.online/share/${myScore}`;
                const shareText = `LostStreet Multiplayer Match\nI scored ${myScore.toLocaleString()} pts!\nPlay free → ${shareUrl}`;
                if (navigator.share) {
                  try {
                    await navigator.share({
                      title: 'My LostStreet Multiplayer Score',
                      text: shareText,
                    });
                  } catch (e) {
                    console.error('Error sharing:', e);
                  }
                } else {
                  navigator.clipboard.writeText(shareText);
                  alert('Match result copied to clipboard!');
                }
              }}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line></svg>
              Share Result
            </button>
            <button className="btn" onClick={() => setGameState('MENU')}>Return to Menu</button>
          </div>
        </div>
        <PartyChat gameId={gameId} matchData={matchData} />
      </div>
    );
  }

  // Hook moved to the top level

  if (isRoundOver) {
    if (showMapOnly) {
      return (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9999 }}>
          <ResultsMap location={matchData.location} players={Object.values(matchData.players)} height="100%" />
          <div style={{ position: 'absolute', top: '2rem', left: '50%', transform: 'translateX(-50%)', background: 'rgba(0,0,0,0.8)', padding: '1rem 2rem', borderRadius: '50px', zIndex: 1000 }}>
            <h2 style={{ color: 'white', margin: 0 }}>Reviewing Map...</h2>
          </div>
        </div>
      );
    }

    return (
      <div style={{ position: 'relative', minHeight: '100vh' }}>
        {/* Background Map */}
        <div style={{ position: 'absolute', inset: 0, zIndex: 0, filter: 'brightness(0.4)' }}>
          <ResultsMap location={matchData.location} players={Object.values(matchData.players)} height="100%" />
        </div>
        
        <div style={{ position: 'relative', zIndex: 10, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', padding: '2rem' }}>
          <div className="glass-panel modal-content" style={{ textAlign: 'center', background: 'rgba(26, 26, 46, 0.85)' }}>
            <h2 className="gradient-text glow-text responsive-title" style={{ marginBottom: '1rem' }}>Round {matchData.round} Result</h2>
            
            <div style={{ marginBottom: '1.5rem', background: 'rgba(0,0,0,0.4)', padding: '1.5rem', borderRadius: '12px' }}>
              <p style={{ fontSize: '1.2rem' }}>You earned <strong style={{ color: 'var(--primary-color)' }}>+{roundPoints}</strong> pts</p>
              {isMultipleChoice && (
                 <p style={{ color: '#ccc' }}>{lastGuessDistance === 0 ? 'Correct Choice!' : 'Wrong Choice!'}</p>
              )}
            </div>

            {matchData.gameType === 'ranked_duel' && (
              <div style={{ marginBottom: '1.5rem' }}>
                <DuelHealthBar players={matchData.players} health={matchData.health} isMobile={isMobile} />
                {playerIds.length === 2 && (
                  <div style={{ marginTop: '0.5rem', fontSize: '1.1rem', color: '#ccc' }}>
                    {(() => {
                      const rs1 = matchData.players[playerIds[0]].roundScore || 0;
                      const rs2 = matchData.players[playerIds[1]].roundScore || 0;
                      const dmg = Math.abs(rs1 - rs2);
                      if (dmg === 0) return "Tie round. No damage dealt!";
                      const winnerId = rs1 > rs2 ? playerIds[0] : playerIds[1];
                      const loserId = rs1 > rs2 ? playerIds[1] : playerIds[0];
                      const winnerName = winnerId === userProfile.uid ? "You" : matchData.players[winnerId].displayName;
                      const loserName = loserId === userProfile.uid ? "You" : matchData.players[loserId].displayName;
                      const word = winnerId === userProfile.uid ? "deal" : "deals";
                      return (
                        <span style={{ color: winnerId === userProfile.uid ? '#22c55e' : '#ef4444' }}>
                          <strong>{winnerName}</strong> {word} <strong>{dmg}</strong> damage to {loserName}!
                        </span>
                      );
                    })()}
                  </div>
                )}
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', margin: '1.5rem 0', maxHeight: '200px', overflowY: 'auto', textAlign: 'left' }}>
              {sortedPlayers.map((player, idx) => (
                <div key={player.uid} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', background: 'rgba(0,0,0,0.3)', borderRadius: '8px' }}>
                  <span style={{ fontSize: '1.1rem' }}>
                    <span style={{ marginRight: '10px', color: '#ccc' }}>#{idx + 1}</span>
                    {player.displayName}
                  </span>
                  <span style={{ fontSize: '1.1rem', fontWeight: 'bold' }}>{player.score}</span>
                </div>
              ))}
            </div>
            <div style={{
              padding: '12px',
              color: '#38bdf8',
              marginTop: '1rem',
              background: 'rgba(56, 189, 248, 0.1)',
              border: '1px solid rgba(56, 189, 248, 0.25)',
              borderRadius: '12px',
              fontWeight: 700,
              textAlign: 'center',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px'
            }}>
              <span className="online-pulse-dot" />
              {matchData.round < (matchData.options?.rounds || 5)
                ? (nextRoundDelay > 0 ? `Next round begins in ${nextRoundDelay}s...` : 'Starting next round...')
                : (nextRoundDelay > 0 ? `Game finishes in ${nextRoundDelay}s...` : 'Finishing game...')
              }
            </div>

            <button
              type="button"
              className="btn btn-game-quit"
              onClick={() => setShowQuitConfirm(true)}
              style={{
                marginTop: '0.8rem',
                width: '100%',
                cursor: 'pointer',
                fontWeight: 700,
                fontSize: '0.95rem',
                padding: '10px 18px',
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px'
              }}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
              <span>{matchData.gameType === 'party' || matchData.code ? 'Leave Room' : 'Quit Match'}</span>
            </button>
          </div>
          <PartyChat gameId={gameId} matchData={matchData} />
          {renderQuitModal()}
        </div>
      </div>
    );
  }

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative', overflow: 'hidden' }}>
      {matchData.options?.mode === 'Flag Guesser' ? (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', justifyContent: 'center', alignItems: 'center', background: '#111' }}>
          {matchData.location?.iso && (
            <img 
              src={`https://flagcdn.com/w320/${matchData.location.iso.toLowerCase()}.png`} 
              alt={matchData.location.country || 'Flag'}
              style={{ maxWidth: '80%', maxHeight: '60%', border: '4px solid white', borderRadius: '10px', boxShadow: '0 10px 30px rgba(0,0,0,0.8)' }} 
            />
          )}
        </div>
      ) : (
        <PanoramaViewer />
      )}

      {/* Top HUD: In Ranked Duels show the Duel Health Bar + Round & Timer */}
      {matchData.gameType === 'ranked_duel' && matchData.players && matchData.health ? (
        <div style={{
          position: 'absolute',
          top: isMobile ? '8px' : '16px',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 100,
          width: '95%',
          maxWidth: '850px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '8px',
          pointerEvents: 'auto'
        }}>
          <DuelHealthBar players={matchData.players} health={matchData.health} isMobile={isMobile} />
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
            padding: '6px 16px',
            background: 'rgba(0,0,0,0.7)',
            backdropFilter: 'blur(8px)',
            WebkitBackdropFilter: 'blur(8px)',
            borderRadius: '12px',
            border: '1px solid rgba(255,255,255,0.1)'
          }}>
            <div style={{ fontSize: isMobile ? '0.85rem' : '1rem', fontWeight: 800, color: 'white' }}>
              Round {matchData.round} / {matchData.options?.rounds || 5}
            </div>
            {timeLeft !== null && (
              <div style={{
                fontSize: isMobile ? '0.9rem' : '1.1rem',
                fontWeight: 900,
                color: timeLeft <= 10 ? '#ef4444' : '#fbbf24'
              }}>
                ⏱️ {timeLeft}s
              </div>
            )}
            <button
              type="button"
              className="btn btn-game-quit"
              onClick={() => setShowQuitConfirm(true)}
              style={{ padding: '4px 10px', fontSize: '0.8rem' }}
            >
              Quit
            </button>
          </div>
        </div>
      ) : (
        <MultiplayerHUD 
          matchData={matchData} 
          timeLeft={timeLeft} 
          isMobile={isMobile} 
          sortedPlayers={sortedPlayers} 
          userProfile={userProfile} 
          onQuit={() => setShowQuitConfirm(true)}
        />
      )}

      {isMultipleChoice ? (
        <div 
          className="mc-desktop-panel"
          style={{
            position: 'absolute',
            bottom: isMobile ? '15px' : '2rem',
            left: '50%',
            transform: 'translateX(-50%)',
            width: '95%',
            maxWidth: isMobile ? '500px' : '800px',
            zIndex: 1000
          }}
        >
          <div className="glass-panel" style={{ padding: isMobile ? '10px' : '1.5rem', background: 'rgba(20,20,20,0.85)', borderRadius: '24px' }}>
            {myData.ready ? (
              <h3 style={{ textAlign: 'center', marginBottom: '1rem', fontSize: '1.2rem', color: 'var(--primary-color)' }}>
                Waiting for other players...
              </h3>
            ) : (
              !isMobile && <h3 style={{ textAlign: 'center', marginBottom: '1rem', fontSize: '1.2rem', color: '#ccc' }}>Where are we?</h3>
            )}
            <div style={{
              display: isMobile ? 'grid' : 'flex',
              gridTemplateColumns: isMobile ? '1fr 1fr' : 'none',
              gap: isMobile ? '6px' : '1rem',
              width: '100%'
            }}>
              {matchData.locationOptions?.map((opt, i) => {
                const isSelected = myData.ready;
                const isCorrect = Boolean(matchData.location?.iso && opt.iso === matchData.location.iso);
                const isMyGuess = myData.lastGuess?.choice === opt.country;
                
                let btnStyle = {
                  flex: 1,
                  padding: isMobile ? '10px' : '1.2rem',
                  fontSize: isMobile ? '0.85rem' : '1.1rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  minHeight: isMobile ? '45px' : '60px',
                  background: 'rgba(30, 30, 30, 0.75)',
                  border: '2px solid rgba(255,255,255,0.15)',
                  borderRadius: '12px',
                  color: 'white',
                  backdropFilter: 'blur(5px)',
                  transition: 'all 0.2s ease',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  cursor: isSelected ? 'default' : 'pointer'
                };

                if (isSelected) {
                  if (isCorrect) {
                    btnStyle.background = 'var(--success-color)';
                    btnStyle.borderColor = 'var(--success-color)';
                  } else if (isMyGuess) {
                    btnStyle.background = 'var(--error-color)';
                    btnStyle.borderColor = 'var(--error-color)';
                  } else {
                    btnStyle.opacity = 0.5;
                  }
                }

                return (
                  <button
                    key={i}
                    className="btn"
                    style={btnStyle}
                    onClick={() => handleChoiceGuess(opt.iso, opt.country)}
                    disabled={isSelected}
                  >
                    <img src={`https://flagcdn.com/w40/${opt.iso}.png`} width={isMobile ? "20" : "30"} alt={opt.country} />
                    <span>{opt.country}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        !myData.ready ? (
          <GuessingMap onGuess={handleMapGuess} country={matchData.options?.country} />
        ) : (
          <div style={{ position: 'absolute', bottom: '20px', left: '50%', transform: 'translateX(-50%)', background: 'rgba(0,0,0,0.8)', padding: '15px 30px', borderRadius: '12px', zIndex: 10 }}>
            <h3 style={{ color: 'var(--primary-color)', margin: 0, padding: 0 }}>Waiting for others...</h3>
            <div style={{ fontSize: '0.9rem', color: '#ccc', marginTop: '5px' }}>
              {Object.values(matchData.players).filter(p => p.ready).length} / {Object.keys(matchData.players).length} guessed
            </div>
          </div>
        )
      )}
      
      <PartyChat gameId={gameId} matchData={matchData} />
      {renderQuitModal()}
    </div>
  );
}
