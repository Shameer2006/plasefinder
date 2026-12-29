'use client';
import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

/**
 * Lightweight Leaflet map picker for StreetSnap (both guessing and uploading).
 * Uses dynamic import from parent (ssr: false).
 */
export default function LeafletPinPicker({
  value,
  onChange,
  revealAnswer,
  height = '300px',
  readOnly = false,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const guessMarkerRef = useRef(null);
  const answerMarkerRef = useRef(null);
  const lineRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: value ? [value.lat, value.lng] : [20, 15],
      zoom: value ? 4 : 2,
      worldCopyJump: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map);

    if (!readOnly) {
      map.on('click', (e) => {
        onChange?.({ lat: e.latlng.lat, lng: e.latlng.lng });
      });
    }

    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (value) {
      const icon = L.divIcon({
        className: 'ss-pin-guess',
        html: '<div style="width:18px;height:18px;border-radius:50%;background:#f4581c;border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,0.45)"></div>',
        iconSize: [18, 18],
        iconAnchor: [9, 9],
      });
      if (!guessMarkerRef.current) {
        guessMarkerRef.current = L.marker([value.lat, value.lng], { icon }).addTo(map);
      } else {
        guessMarkerRef.current.setLatLng([value.lat, value.lng]);
      }
    } else if (guessMarkerRef.current) {
      guessMarkerRef.current.remove();
      guessMarkerRef.current = null;
    }

    if (revealAnswer && typeof revealAnswer.lat === 'number') {
      const ansIcon = L.divIcon({
        className: 'ss-pin-ans',
        html: '<div style="width:20px;height:20px;border-radius:50%;background:#15983a;border:3px solid #fff;box-shadow:0 2px 10px rgba(0,0,0,0.5)"></div>',
        iconSize: [20, 20],
        iconAnchor: [10, 10],
      });
      if (answerMarkerRef.current) answerMarkerRef.current.remove();
      answerMarkerRef.current = L.marker([revealAnswer.lat, revealAnswer.lng], { icon: ansIcon }).addTo(map);

      if (lineRef.current) lineRef.current.remove();
      if (value) {
        lineRef.current = L.polyline(
          [[value.lat, value.lng], [revealAnswer.lat, revealAnswer.lng]],
          { color: '#ffc928', weight: 3, dashArray: '6 6' }
        ).addTo(map);
        map.fitBounds(lineRef.current.getBounds(), { padding: [36, 36], maxZoom: 12 });
      }
    }
  }, [value, revealAnswer]);

  return (
    <div
      ref={containerRef}
      style={{
        width: '100%',
        height,
        borderRadius: '14px',
        overflow: 'hidden',
        border: '2px solid rgba(255,255,255,0.2)',
      }}
    />
  );
}
