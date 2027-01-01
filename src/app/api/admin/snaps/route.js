import { NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebaseAdmin';
import { verifyAdmin } from '@/lib/adminAuth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const STATUSES = ['pending', 'hidden', 'approved', 'rejected'];
const HIDDEN_KEYS = /token|iphash|ip_hash/i;

function clean(doc) {
  const out = { id: doc.id };
  for (const [k, v] of Object.entries(doc.data())) {
    if (!HIDDEN_KEYS.test(k)) out[k] = v;
  }
  return out;
}

export async function GET(request) {
  const auth = await verifyAdmin(request);
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });
  if (!adminDb) return NextResponse.json({ error: 'Database not configured.' }, { status: 503 });

  const status = new URL(request.url).searchParams.get('status') || 'pending';
  if (!STATUSES.includes(status)) return NextResponse.json({ error: 'Bad status.' }, { status: 400 });

  try {
    const snap = await adminDb.collection('streetSnaps').where('status', '==', status).limit(60).get();
    const snaps = snap.docs.map(clean).sort((a, b) => String(a.createdAt || '').localeCompare(String(b.createdAt || '')));
    // Counts for the tab badges
    const counts = {};
    await Promise.all(
      STATUSES.map(async (s) => {
        const c = await adminDb.collection('streetSnaps').where('status', '==', s).count().get();
        counts[s] = c.data().count;
      })
    );
    return NextResponse.json({ snaps, counts });
  } catch (err) {
    console.error('[admin snaps GET]', err?.message);
    return NextResponse.json({ error: 'Could not load snaps.' }, { status: 500 });
  }
}

export async function POST(request) {
  const auth = await verifyAdmin(request);
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });
  if (!adminDb) return NextResponse.json({ error: 'Database not configured.' }, { status: 503 });

  let body;
  try { body = await request.json(); } catch { return NextResponse.json({ error: 'Bad request.' }, { status: 400 }); }
  const { snapId, action, reason } = body || {};
  if (!/^snap_[a-f0-9]{10}$/.test(String(snapId || ''))) {
    return NextResponse.json({ error: 'Bad snap id.' }, { status: 400 });
  }

  const ref = adminDb.collection('streetSnaps').doc(snapId);
  const doc = await ref.get();
  if (!doc.exists) return NextResponse.json({ error: 'Snap not found.' }, { status: 404 });

  const audit = { moderatedBy: auth.email, moderatedAt: new Date().toISOString() };
  try {
    if (action === 'approve' || action === 'restore') {
      await ref.update({ ...audit, status: 'approved', reportsCount: 0, rejectionReason: null });
    } else if (action === 'reject') {
      await ref.update({ ...audit, status: 'rejected', rejectionReason: String(reason || 'Not approved').slice(0, 140) });
    } else if (action === 'delete') {
      await ref.delete();
    } else {
      return NextResponse.json({ error: 'Unknown action.' }, { status: 400 });
    }
    await adminDb.collection('streetSnapModerationLog').add({
      snapId, action, reason: String(reason || '').slice(0, 140), by: auth.email, at: audit.moderatedAt,
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[admin snaps POST]', err?.message);
    return NextResponse.json({ error: 'Action failed.' }, { status: 500 });
  }
}
