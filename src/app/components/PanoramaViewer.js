'use client';
import { useGameStore } from '@/lib/store';
import { useState, useEffect, useRef, useCallback } from 'react';

export default function PanoramaViewer({ onStaticImageReady }) {
  const { currentLocation, circleSearchActive } = useGameStore();
  const [hasLoaded, setHasLoaded] = useState(false);
  const [staticLoaded, setStaticLoaded] = useState(false);
  const staticImgRef = useRef(null);

  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  const lat = currentLocation?.lat;
  const lng = currentLocation?.lng;
  const heading = currentLocation?.heading ?? 210;
  const pitch = currentLocation?.pitch ?? 10;
  const hasCoords = lat != null && lng != null;
  const locationKey = hasCoords ? `${lat}-${lng}-${heading}-${pitch}` : '';
  const embedSrc = hasCoords && apiKey
    ? `https://www.google.com/maps/embed/v1/streetview?key=${apiKey}&location=${lat},${lng}&heading=${heading}&pitch=${pitch}&fov=100`
    : '';
  const staticSrc = hasCoords
    ? `/api/streetview?lat=${lat}&lng=${lng}&heading=${heading}&pitch=${pitch}&fov=100`
    : null;

  // Reset fade-in flags whenever the location changes (never mutate iframe.src,
  // because mutating src after mount pushes an extra Chrome Back history entry!)
  useEffect(() => {
    if (!locationKey) return;
    setHasLoaded(false);
    setStaticLoaded(false);
  }, [locationKey]);

  // Notify parent when static image is ready
  const handleStaticLoad = useCallback(() => {
    setStaticLoaded(true);
    if (onStaticImageReady && staticImgRef.current) {
      onStaticImageReady(staticImgRef.current);
    }
  }, [onStaticImageReady]);

  if (!currentLocation) return null;

  if (!apiKey) {
    return (
      <div style={{ width: '100%', height: '100%', background: '#1a1a2e', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p style={{ color: '#f87171', padding: '2rem', textAlign: 'center' }}>
          Google Maps API Key missing.
        </p>
      </div>
    );
  }

  return (
    <div className="google-anno-skip" style={{ width: '100%', height: '100%', position: 'absolute', inset: 0, backgroundColor: '#1a1a2e', overflow: 'hidden' }}>
      {/* Keyed iframe with initial src: prevents Chrome from pushing extra about:blank -> embed history entries */}
      {embedSrc && (
        <iframe
          key={locationKey}
          src={embedSrc}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100vw',
            height: 'calc(100vh + 300px)',
            transform: 'translateY(-285px)',
            zIndex: 1,
            border: 'none',
            backgroundColor: '#1a1a2e',
            opacity: hasLoaded ? 1 : 0,
            transition: 'opacity 0.5s ease-in-out',
            pointerEvents: circleSearchActive ? 'none' : 'auto',
          }}
          allowFullScreen
          referrerPolicy="no-referrer-when-downgrade"
          onLoad={() => setHasLoaded(true)}
        ></iframe>
      )}

      {/* Same-origin static image — hidden, only used for canvas cropping data */}
      {staticSrc && (
        <img
          ref={staticImgRef}
          src={staticSrc}
          alt=""
          crossOrigin="anonymous"
          onLoad={handleStaticLoad}
          onError={() => setStaticLoaded(false)}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            opacity: 0,
            pointerEvents: 'none',
            zIndex: 0,
          }}
        />
      )}
      
      {/* Block Google logo/links at top and bottom */}
      <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '55px', zIndex: 10, pointerEvents: 'none' }}></div>
      <div style={{ position: 'absolute', bottom: 0, left: 0, width: '100%', height: '55px', zIndex: 10, pointerEvents: 'none' }}></div>
    </div>
  );
}
