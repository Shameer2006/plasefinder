'use client';
import Link from 'next/link';
import { useState } from 'react';

/**
 * Mandatory upload agreement checklist shown before a player submits a
 * StreetSnap Polaroid (works for both anonymous and Google-signed-in users).
 */
export default function StreetSnapAgreementModal({ isOpen, onCancel, onAccept }) {
  const [checks, setChecks] = useState({
    ownPhoto: false,
    noPrivateInfo: false,
    moderationConsent: false,
    license: false,
  });

  if (!isOpen) return null;

  const allChecked = Object.values(checks).every(Boolean);
  const toggle = (k) => setChecks((prev) => ({ ...prev, [k]: !prev[k] }));

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 10000,
        background: 'rgba(24, 13, 6, 0.82)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        fontFamily: 'Georgia, "Times New Roman", serif',
      }}
      role="dialog"
      aria-modal="true"
      aria-label="StreetSnap Upload & Privacy Agreement"
      onClick={(e) => { if (e.target === e.currentTarget) onCancel(); }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '500px',
          maxHeight: '90dvh',
          overflowY: 'auto',
          background: '#fffdf8',
          color: '#3a2412',
          borderRadius: '22px',
          border: '3px solid #5a3820',
          boxShadow: '0 22px 60px rgba(0,0,0,0.55)',
          padding: '22px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
          <h2 style={{ margin: 0, fontSize: '1.35rem', fontWeight: 800, color: '#5a3820' }}>
            Upload &amp; Privacy Agreement
          </h2>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close agreement"
            style={{ background: '#e8d9b5', border: 0, borderRadius: '10px', width: '34px', height: '34px', fontSize: '1.1rem', fontWeight: 800, color: '#5a3820', cursor: 'pointer' }}
          >
            x
          </button>
        </div>

        <p style={{ margin: '0 0 14px', fontSize: '0.88rem', lineHeight: 1.5, color: '#6b4a2c' }}>
          Before posting your Polaroid to <strong>StreetSnap</strong> or <strong>Street TV</strong>, please confirm all four safety rules:
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '16px' }}>
          {[
            {
              key: 'ownPhoto',
              text: 'I took this photo myself (or have permission) and it is NOT copied from Google Street View, Maps, or the web.',
            },
            {
              key: 'noPrivateInfo',
              text: 'This photo contains NO home addresses, house numbers, private bedrooms, license plates, IDs, or identifiable faces of minors without consent.',
            },
            {
              key: 'moderationConsent',
              text: 'I understand GPS/EXIF metadata is stripped automatically, and public snaps are reviewed before appearing on Street TV.',
            },
            {
              key: 'license',
              text: 'I grant LostStreet a revocable license to frame and display this photo. I can delete it anytime using my Delete button.',
            },
          ].map((item) => (
            <label
              key={item.key}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '10px',
                padding: '10px 12px',
                borderRadius: '12px',
                background: checks[item.key] ? '#efe6c6' : '#f6ecd2',
                border: `1.5px solid ${checks[item.key] ? '#15983a' : '#e2d2aa'}`,
                cursor: 'pointer',
                fontSize: '0.85rem',
                lineHeight: 1.4,
                fontWeight: 600,
              }}
            >
              <input
                type="checkbox"
                checked={checks[item.key]}
                onChange={() => toggle(item.key)}
                style={{ width: '18px', height: '18px', marginTop: '2px', accentColor: '#15983a', flexShrink: 0 }}
              />
              <span>{item.text}</span>
            </label>
          ))}
        </div>

        <p style={{ margin: '0 0 16px', fontSize: '0.78rem', color: '#7d5b38' }}>
          Read our full{' '}
          <Link href="/privacy" style={{ color: '#b3402a', fontWeight: 700, textDecoration: 'underline' }}>Privacy Policy</Link>
          {' '}and{' '}
          <Link href="/terms" style={{ color: '#b3402a', fontWeight: 700, textDecoration: 'underline' }}>Terms of Service</Link>
          . Copyright or takedown issues can be emailed to{' '}
          <a href="mailto:legal@loststreet.online" style={{ color: '#b3402a', fontWeight: 700 }}>legal@loststreet.online</a>.
        </p>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            type="button"
            onClick={onCancel}
            style={{
              flex: 1,
              minHeight: '44px',
              borderRadius: '12px',
              border: '1.5px solid #d3bf8d',
              background: '#fff',
              color: '#5a3d22',
              fontWeight: 700,
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!allChecked}
            onClick={() => onAccept(new Date().toISOString())}
            style={{
              flex: 1.5,
              minHeight: '44px',
              borderRadius: '12px',
              border: 0,
              background: allChecked ? '#15983a' : '#c4ac76',
              color: '#fff',
              fontWeight: 800,
              cursor: allChecked ? 'pointer' : 'not-allowed',
              fontFamily: 'inherit',
            }}
          >
            I Agree &amp; Continue
          </button>
        </div>
      </div>
    </div>
  );
}
