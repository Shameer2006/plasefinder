import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebaseAdmin';
import { STARTER_SNAPS, TARGET_FEED_SIZE, stripAnswerFields } from '@/lib/streetsnap';

export const runtime = 'nodejs';
export const maxDuration = 30;

function hashValue(val) {
  return crypto.createHash('sha256').update(String(val)).digest('hex');
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const roomCode = (searchParams.get('room') || '').trim().toUpperCase();
    const limitParam = Math.min(30, Math.max(1, Number(searchParams.get('limit')) || 20));

    // Direct link to one snap (used when a friend opens a shared challenge link).
    // Works for snaps still waiting in the review queue, so a poster can send it
    // to friends right away. Rejected or removed snaps are never returned.
    const singleId = (searchParams.get('snap') || '').trim();
    if (singleId && /^snap_[a-f0-9]{10}$/.test(singleId) && adminDb) {
      try {
        const doc = await adminDb.collection('streetSnaps').doc(singleId).get();
        const data = doc.exists ? doc.data() : null;
        if (data && ['approved', 'room', 'pending'].includes(data.status)) {
          return NextResponse.json({ snaps: [stripAnswerFields({ id: doc.id, ...data })], count: 1 });
        }
      } catch (err) {
        console.warn('[streetsnap GET] single snap lookup skipped:', err?.message);
      }
      return NextResponse.json({ snaps: [], count: 0 });
    }

    let firestoreSnaps = [];

    if (adminDb) {
      try {
        let queryRef = adminDb.collection('streetSnaps');
        if (roomCode) {
          queryRef = queryRef.where('roomCode', '==', roomCode).where('status', 'in', ['approved', 'room']);
        } else {
          queryRef = queryRef.where('status', '==', 'approved').where('visibility', '==', 'public');
        }
        const snap = await queryRef.limit(limitParam).get();
        firestoreSnaps = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
        firestoreSnaps.sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
      } catch (err) {
        console.warn('[streetsnap GET] Firestore read skipped:', err?.message);
      }
    }

    let combined = roomCode ? firestoreSnaps : firestoreSnaps;

    if (!roomCode) {
      // Gradual phase-out: real approved snaps always come first, and starter
      // dummy snaps shrink one-for-one until TARGET_FEED_SIZE is met by real snaps.
      const dummyNeeded = Math.max(0, TARGET_FEED_SIZE - firestoreSnaps.length);
      let activeStarters = STARTER_SNAPS.slice(0, dummyNeeded);

      // Merge accumulated anonymous guess stats (numbers only) for starter snaps
      if (adminDb && activeStarters.length > 0) {
        try {
          const statsSnap = await adminDb.collection('streetSnapStats').get();
          const statsMap = {};
          statsSnap.forEach((d) => { statsMap[d.id] = d.data(); });
          activeStarters = activeStarters.map((s) => {
            const extra = statsMap[s.id];
            if (!extra) return s;
            return {
              ...s,
              correctCount: (s.correctCount || 0) + Number(extra.correctCount || 0),
              wrongCount: (s.wrongCount || 0) + Number(extra.wrongCount || 0),
              playsCount: (s.playsCount || 0) + Number(extra.playsCount || 0),
              likesCount: (s.likesCount || 0) + Number(extra.likesCount || 0),
            };
          });
        } catch (statsErr) {
          console.warn('[streetsnap GET] starter stats skipped:', statsErr?.message);
        }
      }

      combined = [...firestoreSnaps, ...activeStarters];
    }

    return NextResponse.json({
      snaps: combined.map(stripAnswerFields),
      count: combined.length,
      meta: {
        realCount: firestoreSnaps.length,
        starterCount: Math.max(0, combined.length - firestoreSnaps.length),
        targetFeedSize: TARGET_FEED_SIZE,
      },
    });
  } catch (error) {
    console.error('StreetSnap GET error:', error);
    return NextResponse.json({ error: 'Failed to load StreetSnaps' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const {
      imageDataUrl,
      caption,
      category,
      hint,
      hintCost,
      guessMode,
      quizOptions,
      correctOptionIndex,
      lat,
      lng,
      privacyRadiusMeters,
      visibility,
      roomCode,
      authorName,
      anonId,
      agreementAcceptedAt,
    } = body || {};

    if (!agreementAcceptedAt) {
      return NextResponse.json({ error: 'You must accept the upload & privacy agreement.' }, { status: 400 });
    }
    if (!imageDataUrl || typeof imageDataUrl !== 'string' || !imageDataUrl.startsWith('data:image/')) {
      return NextResponse.json({ error: 'A valid compressed image is required.' }, { status: 400 });
    }
    // Enforce ~280 KB data-URL safety cap (~200 KB binary)
    if (imageDataUrl.length > 380000) {
      return NextResponse.json({ error: 'Image is too large. Please keep it under 200 KB WebP.' }, { status: 400 });
    }
    const cleanCaption = String(caption || '').trim().slice(0, 80);
    if (cleanCaption.length < 3) {
      return NextResponse.json({ error: 'Caption must be at least 3 characters.' }, { status: 400 });
    }

    const mode = guessMode === 'quiz' ? 'quiz' : 'map';
    if (mode === 'quiz') {
      if (!Array.isArray(quizOptions) || quizOptions.length !== 4 || quizOptions.some((o) => !String(o || '').trim())) {
        return NextResponse.json({ error: 'Please provide all 4 quiz choices.' }, { status: 400 });
      }
      if (typeof correctOptionIndex !== 'number' || correctOptionIndex < 0 || correctOptionIndex > 3) {
        return NextResponse.json({ error: 'Please pick which choice is correct.' }, { status: 400 });
      }
    } else {
      if (typeof lat !== 'number' || typeof lng !== 'number' || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
        return NextResponse.json({ error: 'Please drop a valid pin on the map.' }, { status: 400 });
      }
    }

    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
    const ipHash = hashValue(ip);
    const cleanVisibility = visibility === 'room' ? 'room' : 'public';
    const cleanRoomCode = cleanVisibility === 'room'
      ? String(roomCode || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6) || Math.random().toString(36).slice(2, 8).toUpperCase()
      : null;

    const deleteToken = crypto.randomBytes(18).toString('hex');
    const deleteTokenHash = hashValue(deleteToken);
    const id = 'snap_' + crypto.randomBytes(5).toString('hex');

    const record = {
      id,
      uid: String(anonId || 'anon').slice(0, 64),
      imageUrl: imageDataUrl,
      caption: cleanCaption,
      category: String(category || 'street-corner').slice(0, 32),
      hint: String(hint || '').trim().slice(0, 120) || null,
      hintCost: hint ? Math.min(50, Math.max(0, Number(hintCost) || 15)) : 0,
      guessMode: mode,
      quizOptions: mode === 'quiz' ? quizOptions.map((o) => String(o).trim().slice(0, 48)) : null,
      correctOptionIndex: mode === 'quiz' ? correctOptionIndex : null,
      lat: mode === 'map' ? Number(lat.toFixed(5)) : null,
      lng: mode === 'map' ? Number(lng.toFixed(5)) : null,
      privacyRadiusMeters: [0, 250, 500].includes(Number(privacyRadiusMeters)) ? Number(privacyRadiusMeters) : 250,
      visibility: cleanVisibility,
      roomCode: cleanRoomCode,
      // Public anonymous/user uploads ALWAYS start in pending moderation queue
      status: cleanVisibility === 'room' ? 'room' : 'pending',
      likesCount: 0,
      playsCount: 0,
      correctCount: 0,
      wrongCount: 0,
      reportsCount: 0,
      agreementAcceptedAt,
      deleteTokenHash,
      ipHash,
      createdAt: new Date().toISOString(),
    };

    if (adminDb) {
      // Rate-limit: max 5 uploads per 24h per IP hash
      try {
        const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
        const recent = await adminDb
          .collection('streetSnaps')
          .where('ipHash', '==', ipHash)
          .where('createdAt', '>=', dayAgo)
          .get();
        if (recent.size >= 5) {
          return NextResponse.json({ error: 'Daily upload limit reached (5 snaps / 24h). Please try again tomorrow.' }, { status: 429 });
        }
      } catch (rlErr) {
        console.warn('[streetsnap POST] rate-limit query skipped:', rlErr?.message);
      }
      try {
        await adminDb.collection('streetSnaps').doc(id).set(record);
      } catch (writeErr) {
        console.error('[streetsnap POST] Firestore write failed:', writeErr?.message);
        return NextResponse.json(
          { error: 'Snap storage is not available right now. Please try again later.' },
          { status: 503 }
        );
      }
    } else {
      console.error('[streetsnap POST] Firebase Admin is not configured (FIREBASE_SERVICE_ACCOUNT_KEY missing).');
      return NextResponse.json(
        { error: 'Snap storage is not available right now. Please try again later.' },
        { status: 503 }
      );
    }

    return NextResponse.json({
      snap: stripAnswerFields(record),
      deleteToken,
      message: cleanVisibility === 'room'
        ? `Posted to private room ${cleanRoomCode}!`
        : 'Submitted! Public snaps appear on Street TV after quick review.',
    }, { status: 201 });
  } catch (error) {
    console.error('StreetSnap POST error:', error);
    return NextResponse.json({ error: 'Failed to submit snap.' }, { status: 500 });
  }
}
