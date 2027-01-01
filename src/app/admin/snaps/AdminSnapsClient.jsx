'use client';
import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/lib/AuthContext';

const TABS = [
  ['pending', 'Waiting'],
  ['hidden', 'Reported'],
  ['approved', 'Live'],
  ['rejected', 'Rejected'],
];

export default function AdminSnapsClient() {
  const { user, loading, loginWithGoogle, logout } = useAuth();
  const [tab, setTab] = useState('pending');
  const [snaps, setSnaps] = useState([]);
  const [counts, setCounts] = useState({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const signedIn = !!user && !user.isAnonymous;

  const call = useCallback(async (method, body, status) => {
    const token = await user.getIdToken();
    const res = await fetch(`/api/admin/snaps${method === 'GET' ? `?status=${status}` : ''}`, {
      method,
      headers: { Authorization: `Bearer ${token}`, ...(body ? { 'Content-Type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    const raw = await res.text();
    let data = null;
    try { data = JSON.parse(raw); } catch {}
    if (!res.ok || !data) throw new Error(data?.error || `Server error (${res.status})`);
    return data;
  }, [user]);

  const load = useCallback(async (status) => {
    if (!signedIn) return;
    setBusy(true); setError('');
    try {
      const data = await call('GET', null, status);
      setSnaps(data.snaps || []); setCounts(data.counts || {});
    } catch (e) { setError(e.message); setSnaps([]); }
    setBusy(false);
  }, [signedIn, call]);

  useEffect(() => { load(tab); }, [tab, load]);

  const act = async (snapId, action) => {
    let reason = '';
    if (action === 'reject') {
      reason = window.prompt('Reason shown in the log (e.g. shows a private address):', 'Does not follow the photo rules') || '';
      if (!reason) return;
    }
    if (action === 'delete' && !window.confirm('Delete this snap permanently?')) return;
    setBusy(true);
    try { await call('POST', { snapId, action, reason }); await load(tab); }
    catch (e) { setError(e.message); setBusy(false); }
  };

  const wrap = { minHeight: '100dvh', background: '#0a1a33', color: '#e8f1fb', padding: '20px 14px 60px', fontFamily: 'Outfit, system-ui, sans-serif' };
  const btn = (bg, fg = '#fff') => ({ minHeight: 46, padding: '0 16px', border: 0, borderRadius: 12, background: bg, color: fg, fontWeight: 800, fontSize: '.95rem', cursor: 'pointer', flex: 1 });

  if (loading) return <main style={wrap}>Loading...</main>;
  if (!signedIn) {
    return (
      <main style={wrap}>
        <h1 style={{ fontSize: '1.5rem' }}>StreetSnap review</h1>
        <p>Sign in with an admin Google account to review photos.</p>
        <button style={{ ...btn('#ffc928', '#1b2738'), maxWidth: 320 }} onClick={loginWithGoogle}>Sign in with Google</button>
      </main>
    );
  }

  return (
    <main style={wrap}>
      <div style={{ maxWidth: 760, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
          <h1 style={{ fontSize: '1.4rem', margin: 0 }}>StreetSnap review</h1>
          <button onClick={logout} style={{ ...btn('rgba(255,255,255,.12)'), flex: 'none', minHeight: 40 }}>Sign out</button>
        </div>
        <div style={{ display: 'flex', gap: 8, margin: '16px 0', flexWrap: 'wrap' }}>
          {TABS.map(([key, label]) => (
            <button key={key} onClick={() => setTab(key)} style={{ ...btn(tab === key ? '#ffc928' : 'rgba(255,255,255,.12)', tab === key ? '#1b2738' : '#fff'), flex: '1 1 110px' }}>
              {label} ({counts[key] ?? '-'})
            </button>
          ))}
        </div>
        {error && <p role="alert" style={{ background: '#5b1d2b', padding: 12, borderRadius: 10 }}>{error}</p>}
        {!busy && !error && snaps.length === 0 && <p>Nothing here. You are all caught up.</p>}
        {snaps.map((s) => (
          <article key={s.id} style={{ background: '#10284a', border: '1px solid rgba(255,255,255,.14)', borderRadius: 16, padding: 14, marginBottom: 16 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={s.imageDataUrl} alt={s.caption} style={{ width: '100%', borderRadius: 10, display: 'block', background: '#000' }} />
            <h2 style={{ margin: '10px 0 4px', fontSize: '1.1rem' }}>{s.caption}</h2>
            <p style={{ margin: 0, fontSize: '.85rem', color: '#a9c4e3' }}>
              {s.category || 'Uncategorised'} · {s.guessMode === 'quiz' ? '4-choice quiz' : 'pin on map'} · by {s.authorName || 'anonymous'} · {s.createdAt ? new Date(s.createdAt).toLocaleString() : ''}
            </p>
            {s.guessMode === 'quiz' && Array.isArray(s.quizOptions) && (
              <p style={{ margin: '6px 0 0', fontSize: '.85rem' }}>Answer: <b>{s.quizOptions[s.correctOptionIndex]}</b></p>
            )}
            {s.hint && <p style={{ margin: '4px 0 0', fontSize: '.85rem' }}>Hint: {s.hint}</p>}
            {(s.reportsCount > 0) && <p style={{ margin: '4px 0 0', fontSize: '.85rem', color: '#ffb4b4' }}>Reports: {s.reportsCount}{s.lastReportReason ? ` (${s.lastReportReason})` : ''}</p>}
            {s.rejectionReason && <p style={{ margin: '4px 0 0', fontSize: '.85rem', color: '#ffb4b4' }}>Rejected: {s.rejectionReason}</p>}
            <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
              {(tab === 'pending' || tab === 'rejected') && <button disabled={busy} onClick={() => act(s.id, 'approve')} style={btn('#1f9d55')}>Approve</button>}
              {tab === 'hidden' && <button disabled={busy} onClick={() => act(s.id, 'restore')} style={btn('#1f9d55')}>Restore</button>}
              {tab !== 'rejected' && <button disabled={busy} onClick={() => act(s.id, 'reject')} style={btn('#c2412d')}>Reject</button>}
              <button disabled={busy} onClick={() => act(s.id, 'delete')} style={btn('rgba(255,255,255,.14)')}>Delete</button>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
