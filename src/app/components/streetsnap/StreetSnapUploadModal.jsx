'use client';
import dynamic from 'next/dynamic';
import { useState, useEffect, useRef, useCallback } from 'react';
import {
  STREETSNAP_CATEGORIES,
  compressAndStripExif,
  compressCanvasToWebP,
  fuzzCoordinates,
  generateQuizOptionsForPlace,
  getLocalAnonId,
  reverseGeocodeCoords,
  saveLocalDeleteToken,
} from '@/lib/streetsnap';
import StreetSnapAgreementModal from './StreetSnapAgreementModal';

const LeafletPinPicker = dynamic(() => import('./LeafletPinPicker'), {
  ssr: false,
  loading: () => (
    <div style={{ height: '210px', borderRadius: '14px', background: 'rgba(0,0,0,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.88rem', color: '#e8d9b5' }}>
      Loading map...
    </div>
  ),
});

export default function StreetSnapUploadModal({ isOpen, onClose, onCreated }) {
  // Camera state
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [facingMode, setFacingMode] = useState('environment');
  const [cameraState, setCameraState] = useState('idle'); // idle | starting | active | error
  const [cameraError, setCameraError] = useState('');
  const [shutterFlash, setShutterFlash] = useState(false);

  // Captured photo
  const [imageDataUrl, setImageDataUrl] = useState('');
  const [imageInfo, setImageInfo] = useState('');

  // Auto-generated metadata
  const [caption, setCaption] = useState('');
  const [category, setCategory] = useState('street-corner');
  const [hint, setHint] = useState('');
  const [detectedPlace, setDetectedPlace] = useState('');
  const [locStatus, setLocStatus] = useState('idle'); // idle | locating | ready | denied | error
  const [locMessage, setLocMessage] = useState('');
  const [rawPin, setRawPin] = useState(null);
  const [pin, setPin] = useState(null);
  const [privacyRadiusMeters, setPrivacyRadiusMeters] = useState(250);

  // Mode choice (the user simply picks Choice-based vs Map-pin-based)
  const [guessMode, setGuessMode] = useState('quiz');
  const [quizOptions, setQuizOptions] = useState(['', '', '', '']);
  const [correctOptionIndex, setCorrectOptionIndex] = useState(0);

  // Optional customization & room settings
  const [showCustomize, setShowCustomize] = useState(false);
  const [showMapAdjust, setShowMapAdjust] = useState(false);
  const [visibility, setVisibility] = useState('public');
  const [roomCode, setRoomCode] = useState('');

  // Agreement & submit
  const [showAgreement, setShowAgreement] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraState('idle');
  }, []);

  const startCamera = useCallback(async (mode = 'environment') => {
    stopCamera();
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setCameraState('error');
      setCameraError('Camera is not supported in this browser. Use gallery upload below.');
      return;
    }
    setCameraState('starting');
    setCameraError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: mode },
          width: { ideal: 1280 },
          height: { ideal: 960 },
        },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }
      setCameraState('active');
    } catch (err) {
      setCameraState('error');
      setCameraError(
        err?.name === 'NotAllowedError'
          ? 'Camera permission blocked. Allow camera access or upload a photo below.'
          : 'Could not start camera. You can upload a photo from your device below.'
      );
    }
  }, [stopCamera]);

  const applyAutoLocation = useCallback(async () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setLocStatus('error');
      setLocMessage('Location unavailable — pick a spot on the map below.');
      return;
    }
    setLocStatus('locating');
    setLocMessage('Detecting your area automatically...');
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const rawLat = pos.coords.latitude;
        const rawLng = pos.coords.longitude;
        setRawPin({ lat: rawLat, lng: rawLng });
        const fuzzed = fuzzCoordinates(rawLat, rawLng, privacyRadiusMeters);
        setPin(fuzzed);
        try {
          const info = await reverseGeocodeCoords(rawLat, rawLng);
          setDetectedPlace(info.displayLabel);
          setCaption((prev) => prev || info.captionSuggestion);
          const generated = generateQuizOptionsForPlace(info.displayLabel);
          setQuizOptions(generated.options);
          setCorrectOptionIndex(generated.correctOptionIndex);
          setLocStatus('ready');
          setLocMessage(info.displayLabel);
        } catch {
          const fallbackLabel = `${fuzzed.lat.toFixed(2)}, ${fuzzed.lng.toFixed(2)}`;
          setDetectedPlace(fallbackLabel);
          setCaption((prev) => prev || 'Where in the world was this snap taken?');
          const generated = generateQuizOptionsForPlace(fallbackLabel);
          setQuizOptions(generated.options);
          setCorrectOptionIndex(generated.correctOptionIndex);
          setLocStatus('ready');
          setLocMessage(fallbackLabel);
        }
      },
      (geoErr) => {
        setLocStatus(geoErr?.code === 1 ? 'denied' : 'error');
        setLocMessage(
          geoErr?.code === 1
            ? 'Location permission denied — tap to pick on the map.'
            : 'Could not auto-detect GPS — tap to pick on the map.'
        );
      },
      { enableHighAccuracy: false, timeout: 9000, maximumAge: 60000 }
    );
  }, [privacyRadiusMeters]);

  // Initialize auto-generated fields + start camera when modal opens
  useEffect(() => {
    if (!isOpen) {
      stopCamera();
      return;
    }
    setError('');
    setCaption((prev) => prev || 'Can you guess where this snap was taken?');
    if (!imageDataUrl) {
      startCamera(facingMode);
    }
    if (locStatus === 'idle') {
      applyAutoLocation();
    }
    return () => {
      stopCamera();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  // Keep fuzzed pin in sync when privacy radius changes
  useEffect(() => {
    if (rawPin) {
      setPin(fuzzCoordinates(rawPin.lat, rawPin.lng, privacyRadiusMeters));
    }
  }, [privacyRadiusMeters, rawPin]);

  if (!isOpen) return null;

  // Camera takes over the whole screen while the viewfinder is live
  const fullCam = !imageDataUrl && (cameraState === 'active' || cameraState === 'starting');

  const handleCapture = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;
    setShutterFlash(true);
    setTimeout(() => setShutterFlash(false), 180);

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (facingMode === 'user') {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const webp = compressCanvasToWebP(canvas, 1080, 200 * 1024);
    setImageDataUrl(webp);
    const kb = Math.round((webp.length * 0.75) / 1024);
    setImageInfo(`Photo captured • ${kb} KB WebP (no GPS/EXIF)`);
    stopCamera();
    setError('');
  };

  const handleSwitchCamera = () => {
    const next = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(next);
    startCamera(next);
  };

  const handleRetake = () => {
    setImageDataUrl('');
    setImageInfo('');
    setError('');
    startCamera(facingMode);
  };

  const handleFile = async (e) => {
    setError('');
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please choose a JPG, PNG, or WebP image.');
      return;
    }
    try {
      const webp = await compressAndStripExif(file, 1080, 200 * 1024);
      setImageDataUrl(webp);
      const kb = Math.round((webp.length * 0.75) / 1024);
      setImageInfo(`EXIF/GPS stripped • ${kb} KB WebP`);
      stopCamera();
    } catch (err) {
      setError(err.message || 'Could not process image.');
    }
  };

  const handleShuffleQuizOptions = () => {
    const base = detectedPlace || quizOptions[correctOptionIndex] || 'Mystery City';
    const next = generateQuizOptionsForPlace(base);
    setQuizOptions(next.options);
    setCorrectOptionIndex(next.correctOptionIndex);
  };

  const handleManualPinChange = async (newPin) => {
    setRawPin(newPin);
    setPin(fuzzCoordinates(newPin.lat, newPin.lng, privacyRadiusMeters));
    try {
      const info = await reverseGeocodeCoords(newPin.lat, newPin.lng);
      setDetectedPlace(info.displayLabel);
      setLocStatus('ready');
      setLocMessage(info.displayLabel);
      const gen = generateQuizOptionsForPlace(info.displayLabel);
      setQuizOptions(gen.options);
      setCorrectOptionIndex(gen.correctOptionIndex);
    } catch {
      const label = `${newPin.lat.toFixed(2)}, ${newPin.lng.toFixed(2)}`;
      setDetectedPlace(label);
      setLocStatus('ready');
      setLocMessage(label);
    }
  };

  const validateAndOpenAgreement = (e) => {
    e.preventDefault();
    setError('');
    if (!imageDataUrl) {
      return setError('Click a photo first to post your StreetSnap.');
    }
    if (guessMode === 'quiz') {
      if (quizOptions.some((o) => !o.trim())) {
        // If GPS wasn't available yet, prompt user to allow location or pick on map
        setShowMapAdjust(true);
        return setError('Allow location or tap a spot on the map so we can auto-generate the 4 choices.');
      }
    } else if (!pin) {
      setShowMapAdjust(true);
      return setError('Allow location or tap the map to place the mystery pin.');
    }
    setShowAgreement(true);
  };

  const submitAfterAgreement = async (agreementAcceptedAt) => {
    setShowAgreement(false);
    setSubmitting(true);
    setError('');
    const finalCaption = caption.trim().length >= 3
      ? caption.trim()
      : 'Can you guess where this snap was taken?';

    try {
      const res = await fetch('/api/streetsnap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageDataUrl,
          caption: finalCaption,
          category,
          hint: hint.trim(),
          hintCost: hint.trim() ? 15 : 0,
          guessMode,
          quizOptions: guessMode === 'quiz' ? quizOptions : null,
          correctOptionIndex: guessMode === 'quiz' ? correctOptionIndex : null,
          lat: guessMode === 'map' ? pin.lat : null,
          lng: guessMode === 'map' ? pin.lng : null,
          privacyRadiusMeters,
          visibility,
          roomCode: visibility === 'room' ? roomCode.trim().toUpperCase() : null,
          anonId: getLocalAnonId(),
          agreementAcceptedAt,
        }),
      });
      // The server can answer with an HTML error page (crash, timeout, bad deploy),
      // so never call res.json() blindly.
      const raw = await res.text();
      let data = null;
      try { data = JSON.parse(raw); } catch { data = null; }
      if (!res.ok || !data) {
        console.error('[StreetSnap upload] HTTP', res.status, raw.slice(0, 200));
        throw new Error(
          data?.error ||
          `The server could not save your snap right now (error ${res.status}). Please try again in a few minutes.`
        );
      }
      if (data.snap?.id && data.deleteToken) {
        saveLocalDeleteToken(data.snap.id, data.deleteToken);
      }
      onCreated?.(data);
      // Reset state for next capture
      setImageDataUrl('');
      setImageInfo('');
      setCaption('');
      setHint('');
      setShowCustomize(false);
      setShowMapAdjust(false);
      onClose();
    } catch (err) {
      setError(err.message || 'Could not submit snap.');
    } finally {
      setSubmitting(false);
    }
  };

  const inputStyle = {
    width: '100%',
    padding: '9px 12px',
    borderRadius: '10px',
    border: '1.5px solid rgba(255,255,255,0.2)',
    background: 'rgba(24, 13, 6, 0.72)',
    color: '#fff',
    fontFamily: 'inherit',
    fontSize: '0.88rem',
    boxSizing: 'border-box',
  };

  const handleClose = () => {
    stopCamera();
    onClose();
  };

  return (
    <>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Take a StreetSnap Polaroid"
        onClick={(e) => { if (e.target === e.currentTarget) handleClose(); }}
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 9950,
          background: 'rgba(24, 13, 6, 0.88)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '12px',
          fontFamily: 'Georgia, "Times New Roman", serif',
        }}
      >
        <form
          onSubmit={validateAndOpenAgreement}
          style={{
            width: '100%',
            maxWidth: '490px',
            maxHeight: '94dvh',
            overflowY: 'auto',
            background: 'linear-gradient(180deg, #3a2414 0%, #24160b 100%)',
            border: '2px solid rgba(233, 181, 76, 0.45)',
            borderRadius: '26px',
            padding: '18px',
            color: '#fff',
            boxShadow: '0 24px 64px rgba(0,0,0,0.55)',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
          }}
        >
          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
            <div>
              <h2 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 900, color: '#e9b54c' }}>
                Snap &amp; Post Polaroid
              </h2>
              <p style={{ margin: '2px 0 0', fontSize: '0.78rem', color: '#e8d9b5' }}>
                Just click a photo — location &amp; choices are auto-generated.
              </p>
            </div>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close camera modal"
              style={{ width: '34px', height: '34px', borderRadius: '10px', border: 0, background: 'rgba(255,255,255,0.14)', color: '#fff', fontWeight: 800, cursor: 'pointer', flexShrink: 0 }}
            >
              ×
            </button>
          </div>

          {/* Polaroid Camera Frame */}
          <div
            style={{
              background: '#fffdf8',
              borderRadius: '16px',
              padding: '10px 10px 14px',
              boxShadow: '0 10px 28px rgba(0,0,0,0.35)',
              color: '#3a2412',
            }}
          >
            <div
              style={{
                position: fullCam ? 'fixed' : 'relative',
                ...(fullCam ? { inset: 0, height: '100dvh', zIndex: 10000, borderRadius: 0 } : { aspectRatio: '4 / 3', borderRadius: '10px' }),
                width: '100%',
                overflow: 'hidden',
                background: '#14100a',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {imageDataUrl ? (
                <>
                  <img
                    src={imageDataUrl}
                    alt="Captured StreetSnap"
                    style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                  />
                  <button
                    type="button"
                    onClick={handleRetake}
                    style={{
                      position: 'absolute',
                      top: '10px',
                      right: '10px',
                      padding: '6px 12px',
                      borderRadius: '999px',
                      border: 0,
                      background: 'rgba(24, 13, 6, 0.82)',
                      color: '#fff',
                      fontSize: '0.78rem',
                      fontWeight: 800,
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                    }}
                  >
                    Retake
                  </button>
                </>
              ) : (
                <>
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      transform: facingMode === 'user' ? 'scaleX(-1)' : 'none',
                      display: cameraState === 'active' ? 'block' : 'none',
                    }}
                  />

                  {shutterFlash && (
                    <div style={{ position: 'absolute', inset: 0, background: '#fff', opacity: 0.9, zIndex: 5 }} />
                  )}

                  {cameraState === 'starting' && (
                    <div style={{ color: '#e8d9b5', fontSize: '0.88rem', fontWeight: 700, textAlign: 'center', padding: '16px' }}>
                      Starting camera...
                    </div>
                  )}

                  {cameraState === 'error' && (
                    <div style={{ color: '#e8d9b5', fontSize: '0.84rem', textAlign: 'center', padding: '20px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
                      <span>{cameraError}</span>
                      <button
                        type="button"
                        onClick={() => startCamera(facingMode)}
                        style={{ padding: '7px 14px', borderRadius: '999px', border: '1px solid rgba(233,181,76,0.6)', background: 'rgba(233,181,76,0.18)', color: '#e9b54c', fontWeight: 800, fontSize: '0.8rem', cursor: 'pointer', fontFamily: 'inherit' }}
                      >
                        Retry Camera
                      </button>
                    </div>
                  )}

                  {fullCam && (
                    <>
                      <div aria-hidden="true" style={{ position: 'absolute', inset: 'calc(70px + env(safe-area-inset-top)) 22px calc(130px + env(safe-area-inset-bottom))', pointerEvents: 'none', zIndex: 3,
                        background: 'linear-gradient(#e9b54c,#e9b54c) top left/34px 3px no-repeat, linear-gradient(#e9b54c,#e9b54c) top left/3px 34px no-repeat, linear-gradient(#e9b54c,#e9b54c) top right/34px 3px no-repeat, linear-gradient(#e9b54c,#e9b54c) top right/3px 34px no-repeat, linear-gradient(#e9b54c,#e9b54c) bottom left/34px 3px no-repeat, linear-gradient(#e9b54c,#e9b54c) bottom left/3px 34px no-repeat, linear-gradient(#e9b54c,#e9b54c) bottom right/34px 3px no-repeat, linear-gradient(#e9b54c,#e9b54c) bottom right/3px 34px no-repeat' }} />
                      <div aria-hidden="true" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 2, background: 'radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(20,10,2,0.6) 100%)', mixBlendMode: 'multiply' }} />
                      <button
                        type="button"
                        onClick={handleClose}
                        aria-label="Close camera"
                        style={{ position: 'absolute', top: 'calc(14px + env(safe-area-inset-top))', left: '12px', zIndex: 6, minWidth: '44px', minHeight: '44px', borderRadius: '999px', border: '1px solid rgba(255,255,255,0.35)', background: 'rgba(24, 13, 6, 0.72)', color: '#fff', fontSize: '1.3rem', fontWeight: 800, cursor: 'pointer' }}
                      >
                        ×
                      </button>
                    </>
                  )}

                  {/* Switch camera button */}
                  {cameraState === 'active' && (
                    <button
                      type="button"
                      onClick={handleSwitchCamera}
                      aria-label="Switch front or back camera"
                      style={{
                        position: 'absolute',
                        top: fullCam ? 'calc(14px + env(safe-area-inset-top))' : '10px',
                        right: '12px',
                        zIndex: 6,
                        minHeight: '44px',
                        padding: '6px 16px',
                        borderRadius: '999px',
                        border: '1px solid rgba(255,255,255,0.35)',
                        background: 'rgba(24, 13, 6, 0.72)',
                        color: '#fff',
                        fontSize: '0.74rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        fontFamily: 'inherit',
                      }}
                    >
                      Flip
                    </button>
                  )}

                  {/* Big Shutter Button */}
                  {cameraState === 'active' && (
                    <button
                      type="button"
                      onClick={handleCapture}
                      aria-label="Click Photo"
                      style={{
                        position: 'absolute',
                        bottom: fullCam ? 'calc(28px + env(safe-area-inset-bottom))' : '12px',
                        zIndex: 6,
                        left: '50%',
                        transform: 'translateX(-50%)',
                        width: fullCam ? '78px' : '64px',
                        height: fullCam ? '78px' : '64px',
                        borderRadius: '50%',
                        border: '4px solid #fff',
                        background: '#e9b54c',
                        boxShadow: '0 4px 18px rgba(0,0,0,0.45)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: 0,
                      }}
                    >
                      <span style={{ width: '48px', height: '48px', borderRadius: '50%', border: '2px solid #3a2412', display: 'block' }} />
                    </button>
                  )}
                </>
              )}
            </div>

            {/* Polaroid footer strip showing auto-generated caption */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginTop: '10px', padding: '0 2px' }}>
              <span style={{ fontSize: '0.86rem', fontWeight: 800, color: '#3a2412', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {caption || 'Can you guess where this snap was taken?'}
              </span>
            </div>

            {imageInfo ? (
              <div style={{ marginTop: '4px', fontSize: '0.72rem', color: '#0f766e', fontWeight: 700, padding: '0 2px' }}>
                {imageInfo}
              </div>
            ) : (
              <div style={{ marginTop: '6px', textAlign: 'center' }}>
                <label style={{ fontSize: '0.75rem', color: '#5a3820', fontWeight: 700, textDecoration: 'underline', cursor: 'pointer' }}>
                  <input type="file" accept="image/*" capture="environment" onChange={handleFile} hidden />
                  Or upload a photo from device
                </label>
              </div>
            )}
          </div>

          {/* Auto-Detected Location Status Pill */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '8px',
              padding: '9px 12px',
              borderRadius: '12px',
              background: locStatus === 'ready' ? 'rgba(16, 185, 129, 0.16)' : 'rgba(255,255,255,0.08)',
              border: locStatus === 'ready' ? '1px solid rgba(110, 231, 183, 0.4)' : '1px solid rgba(255,255,255,0.16)',
              fontSize: '0.82rem',
            }}
          >
            <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              <b style={{ color: locStatus === 'ready' ? '#6ee7b7' : '#e9b54c' }}>
                {locStatus === 'ready' ? 'Auto-Location:' : locStatus === 'locating' ? 'Locating...' : 'Location:'}
              </b>{' '}
              <span style={{ color: '#e8d9b5' }}>
                {locStatus === 'ready'
                  ? `${locMessage}${privacyRadiusMeters > 0 ? ` (~${privacyRadiusMeters}m fuzzed)` : ''}`
                  : locMessage || 'Waiting for GPS...'}
              </span>
            </div>
            <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
              {locStatus !== 'ready' && (
                <button
                  type="button"
                  onClick={applyAutoLocation}
                  style={{ padding: '4px 9px', borderRadius: '8px', border: 0, background: 'rgba(233,181,76,0.22)', color: '#e9b54c', fontWeight: 700, fontSize: '0.72rem', cursor: 'pointer', fontFamily: 'inherit' }}
                >
                  Retry GPS
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowMapAdjust((v) => !v)}
                style={{ padding: '4px 9px', borderRadius: '8px', border: 0, background: 'rgba(255,255,255,0.14)', color: '#fff', fontWeight: 700, fontSize: '0.72rem', cursor: 'pointer', fontFamily: 'inherit' }}
              >
                {showMapAdjust ? 'Hide map' : 'Adjust'}
              </button>
            </div>
          </div>

          {showMapAdjust && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.76rem', color: '#e8d9b5' }}>
                <span>Tap map to set or adjust location</span>
                <select
                  value={privacyRadiusMeters}
                  onChange={(e) => setPrivacyRadiusMeters(Number(e.target.value))}
                  style={{ ...inputStyle, width: 'auto', padding: '4px 8px', fontSize: '0.75rem' }}
                >
                  <option value={0}>Exact pin</option>
                  <option value={250}>Privacy: 250 m</option>
                  <option value={500}>Privacy: 500 m</option>
                </select>
              </div>
              <LeafletPinPicker value={pin} onChange={handleManualPinChange} height="200px" />
            </div>
          )}

          {/* Mode Toggle: Choice-based vs Map-pin-based */}
          <div>
            <span style={{ display: 'block', fontSize: '0.76rem', fontWeight: 700, marginBottom: '6px', color: '#e8d9b5' }}>
              Choose game style:
            </span>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              {[
                { id: 'quiz', label: '4-Choice Quiz' },
                { id: 'map', label: 'Pin on the Map' },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setGuessMode(m.id)}
                  style={{
                    minHeight: '42px',
                    borderRadius: '12px',
                    border: guessMode === m.id ? '2px solid #e9b54c' : '1.5px solid rgba(255,255,255,0.2)',
                    background: guessMode === m.id ? 'rgba(233, 181, 76, 0.22)' : 'rgba(0,0,0,0.22)',
                    color: guessMode === m.id ? '#e9b54c' : '#e8d9b5',
                    fontWeight: 800,
                    fontSize: '0.9rem',
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                  }}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* Preview of Auto-Generated 4 Choices (zero typing!) */}
          {guessMode === 'quiz' && quizOptions.every((o) => o.trim()) && (
            <div style={{ background: 'rgba(0,0,0,0.2)', borderRadius: '12px', padding: '10px', border: '1px solid rgba(255,255,255,0.12)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <span style={{ fontSize: '0.74rem', fontWeight: 700, color: '#e8d9b5' }}>Auto-generated choices:</span>
                <button
                  type="button"
                  onClick={handleShuffleQuizOptions}
                  style={{ border: 0, background: 'rgba(255,255,255,0.12)', color: '#e9b54c', borderRadius: '7px', padding: '3px 8px', fontSize: '0.72rem', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}
                >
                  Shuffle
                </button>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                {quizOptions.map((opt, idx) => (
                  <div
                    key={idx}
                    style={{
                      padding: '6px 9px',
                      borderRadius: '8px',
                      fontSize: '0.78rem',
                      fontWeight: 700,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      background: idx === correctOptionIndex ? 'rgba(16, 185, 129, 0.25)' : 'rgba(255,255,255,0.08)',
                      border: idx === correctOptionIndex ? '1px solid rgba(110, 231, 183, 0.55)' : '1px solid rgba(255,255,255,0.1)',
                      color: idx === correctOptionIndex ? '#a7f3d0' : '#e8d9b5',
                    }}
                  >
                    {idx === correctOptionIndex ? '✓ ' : ''}{opt}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Optional Collapsible Customize Section */}
          <button
            type="button"
            onClick={() => setShowCustomize((v) => !v)}
            style={{
              background: 'transparent',
              border: 0,
              color: '#d9bf86',
              fontSize: '0.78rem',
              fontWeight: 700,
              cursor: 'pointer',
              padding: '2px 0',
              textAlign: 'left',
              fontFamily: 'inherit',
            }}
          >
            {showCustomize ? '▾ Hide optional settings' : '▸ Customize caption, category, or private room (optional)'}
          </button>

          {showCustomize && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', background: 'rgba(0,0,0,0.22)', borderRadius: '14px', padding: '12px', border: '1px solid rgba(255,255,255,0.12)' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.74rem', fontWeight: 700, marginBottom: '3px', color: '#e8d9b5' }}>Caption</label>
                <input style={inputStyle} value={caption} onChange={(e) => setCaption(e.target.value)} maxLength={80} placeholder="Auto-generated caption" />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.74rem', fontWeight: 700, marginBottom: '3px', color: '#e8d9b5' }}>Category</label>
                  <select style={inputStyle} value={category} onChange={(e) => setCategory(e.target.value)}>
                    {STREETSNAP_CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>{c.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.74rem', fontWeight: 700, marginBottom: '3px', color: '#e8d9b5' }}>Optional Clue (15 coins)</label>
                  <input style={inputStyle} value={hint} onChange={(e) => setHint(e.target.value)} maxLength={120} placeholder="Yellow awning..." />
                </div>
              </div>

              {guessMode === 'quiz' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <span style={{ fontSize: '0.72rem', color: '#e8d9b5' }}>Edit auto-generated choices (select correct radio):</span>
                  {quizOptions.map((opt, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <input
                        type="radio"
                        name="correctOpt"
                        checked={correctOptionIndex === i}
                        onChange={() => setCorrectOptionIndex(i)}
                        style={{ width: '16px', height: '16px', accentColor: '#15983a', flexShrink: 0 }}
                      />
                      <input
                        style={inputStyle}
                        value={opt}
                        maxLength={48}
                        onChange={(e) => {
                          const next = [...quizOptions];
                          next[i] = e.target.value;
                          setQuizOptions(next);
                        }}
                      />
                    </div>
                  ))}
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => setVisibility('public')}
                  style={{
                    padding: '9px',
                    borderRadius: '10px',
                    border: visibility === 'public' ? '2px solid #c9954a' : '1px solid rgba(255,255,255,0.2)',
                    background: visibility === 'public' ? 'rgba(201,149,74,0.22)' : 'rgba(0,0,0,0.2)',
                    color: '#fff',
                    fontWeight: 700,
                    fontSize: '0.78rem',
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                  }}
                >
                  Public (Street TV)
                </button>
                <button
                  type="button"
                  onClick={() => setVisibility('room')}
                  style={{
                    padding: '9px',
                    borderRadius: '10px',
                    border: visibility === 'room' ? '2px solid #c9954a' : '1px solid rgba(255,255,255,0.2)',
                    background: visibility === 'room' ? 'rgba(201,149,74,0.22)' : 'rgba(0,0,0,0.2)',
                    color: '#fff',
                    fontWeight: 700,
                    fontSize: '0.78rem',
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                  }}
                >
                  Private Room
                </button>
              </div>

              {visibility === 'room' && (
                <input
                  style={inputStyle}
                  value={roomCode}
                  onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                  maxLength={6}
                  placeholder="Optional 6-char room code (auto-created if blank)"
                />
              )}
            </div>
          )}

          {error && (
            <div role="alert" style={{ padding: '9px 12px', borderRadius: '10px', background: 'rgba(220, 38, 38, 0.24)', border: '1px solid rgba(248, 113, 113, 0.5)', color: '#fecaca', fontSize: '0.84rem', fontWeight: 700 }}>
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            style={{
              minHeight: '48px',
              borderRadius: '30px',
              border: 0,
              background: '#e9b54c',
              color: '#3a2412',
              fontSize: '1rem',
              fontWeight: 900,
              cursor: submitting ? 'wait' : 'pointer',
              fontFamily: 'inherit',
              boxShadow: '0 6px 18px rgba(233, 181, 76, 0.3)',
            }}
          >
            {submitting ? 'Posting...' : 'Review Rules & Post Snap'}
          </button>
        </form>
      </div>

      <StreetSnapAgreementModal
        isOpen={showAgreement}
        onCancel={() => setShowAgreement(false)}
        onAccept={submitAfterAgreement}
      />
    </>
  );
}
