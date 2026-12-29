import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebaseAdmin';
import { STARTER_SNAPS } from '@/lib/streetsnap';

function hashValue(val) {
  return crypto.createHash('sha256').update(String(val)).digest('hex');
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { snapId, action, reason, deleteToken, delta } = body || {};

    if (!snapId || !action) {
      return NextResponse.json({ error: 'Missing snapId or action' }, { status: 400 });
    }

    const isStarter = STARTER_SNAPS.some((s) => s.id === snapId);

    if (action === 'like') {
      if (isStarter || !adminDb) {
        return NextResponse.json({ ok: true, localOnly: true });
      }
      const ref = adminDb.collection('streetSnaps').doc(snapId);
      const doc = await ref.get();
      if (!doc.exists) return NextResponse.json({ error: 'Snap not found' }, { status: 404 });
      const step = delta === -1 ? -1 : 1;
      const next = Math.max(0, (doc.data().likesCount || 0) + step);
      await ref.update({ likesCount: next });
      return NextResponse.json({ ok: true, likesCount: next });
    }

    if (action === 'report') {
      if (isStarter || !adminDb) {
        return NextResponse.json({ ok: true, message: 'Report recorded for review.' });
      }
      const ref = adminDb.collection('streetSnaps').doc(snapId);
      const doc = await ref.get();
      if (!doc.exists) return NextResponse.json({ error: 'Snap not found' }, { status: 404 });
      const reportsCount = (doc.data().reportsCount || 0) + 1;
      const updates = { reportsCount, lastReportReason: String(reason || 'Other').slice(0, 80) };
      if (reportsCount >= 3) {
        updates.status = 'hidden';
      }
      await ref.update(updates);
      return NextResponse.json({
        ok: true,
        hidden: reportsCount >= 3,
        message: 'Thanks — this snap has been flagged for moderator review.',
      });
    }

    if (action === 'delete') {
      if (isStarter) {
        return NextResponse.json({ error: 'Starter snaps cannot be deleted.' }, { status: 403 });
      }
      if (!deleteToken) {
        return NextResponse.json({ error: 'Missing delete token.' }, { status: 403 });
      }
      if (!adminDb) {
        return NextResponse.json({ ok: true });
      }
      const ref = adminDb.collection('streetSnaps').doc(snapId);
      const doc = await ref.get();
      if (!doc.exists) return NextResponse.json({ error: 'Snap not found' }, { status: 404 });
      if (doc.data().deleteTokenHash !== hashValue(deleteToken)) {
        return NextResponse.json({ error: 'Invalid delete token.' }, { status: 403 });
      }
      await ref.delete();
      return NextResponse.json({ ok: true, message: 'Snap permanently deleted.' });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    console.error('StreetSnap action error:', error);
    return NextResponse.json({ error: 'Action failed' }, { status: 500 });
  }
}
