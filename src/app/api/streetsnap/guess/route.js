import { NextResponse } from 'next/server';
import { FieldValue } from 'firebase-admin/firestore';
import { adminDb } from '@/lib/firebaseAdmin';
import { STARTER_SNAPS, haversineMeters, scoreMapGuess } from '@/lib/streetsnap';

export async function POST(request) {
  try {
    const body = await request.json();
    const { snapId, guessOptionIndex, guessLat, guessLng } = body || {};

    if (!snapId || typeof snapId !== 'string') {
      return NextResponse.json({ error: 'Missing snapId' }, { status: 400 });
    }

    const starter = STARTER_SNAPS.find((s) => s.id === snapId) || null;
    let snap = starter;
    let docRef = null;

    if (!snap && adminDb) {
      docRef = adminDb.collection('streetSnaps').doc(snapId);
      const doc = await docRef.get();
      if (doc.exists) snap = { id: doc.id, ...doc.data() };
    }

    if (!snap) {
      return NextResponse.json({ error: 'Snap not found' }, { status: 404 });
    }

    let score = 0;
    let correct = false;
    let distanceMeters = null;
    let answer = {};

    if (snap.guessMode === 'quiz') {
      correct = Number(guessOptionIndex) === Number(snap.correctOptionIndex);
      score = correct ? 1000 : 0;
      answer = {
        correctOptionIndex: snap.correctOptionIndex,
        correctLabel: snap.quizOptions?.[snap.correctOptionIndex] || '',
      };
    } else {
      if (typeof guessLat !== 'number' || typeof guessLng !== 'number') {
        return NextResponse.json({ error: 'Please drop a pin on the map.' }, { status: 400 });
      }
      distanceMeters = haversineMeters(guessLat, guessLng, snap.lat, snap.lng);
      score = scoreMapGuess(distanceMeters, snap.privacyRadiusMeters);
      correct = score >= 3500;
      answer = {
        lat: snap.lat,
        lng: snap.lng,
        privacyRadiusMeters: snap.privacyRadiusMeters || 0,
      };
    }

    const coinsEarned = score >= 4000 ? 25 : score >= 1000 ? 15 : 5;
    let correctCount = Number(snap.correctCount || 0) + (correct ? 1 : 0);
    let wrongCount = Number(snap.wrongCount || 0) + (correct ? 0 : 1);

    if (adminDb) {
      try {
        if (docRef) {
          await docRef.update({
            playsCount: FieldValue.increment(1),
            correctCount: FieldValue.increment(correct ? 1 : 0),
            wrongCount: FieldValue.increment(correct ? 0 : 1),
          });
        } else if (starter) {
          const statsRef = adminDb.collection('streetSnapStats').doc(snapId);
          await statsRef.set(
            {
              playsCount: FieldValue.increment(1),
              correctCount: FieldValue.increment(correct ? 1 : 0),
              wrongCount: FieldValue.increment(correct ? 0 : 1),
            },
            { merge: true }
          );
          const updated = await statsRef.get();
          const d = updated.data() || {};
          correctCount = Number(starter.correctCount || 0) + Number(d.correctCount || 0);
          wrongCount = Number(starter.wrongCount || 0) + Number(d.wrongCount || 0);
        }
      } catch (e) {
        console.warn('[streetsnap guess] count update skipped:', e?.message);
      }
    }

    return NextResponse.json({
      score,
      correct,
      distanceMeters,
      coinsEarned,
      correctCount,
      wrongCount,
      answer,
    });
  } catch (error) {
    console.error('StreetSnap guess error:', error);
    return NextResponse.json({ error: 'Failed to score guess' }, { status: 500 });
  }
}
