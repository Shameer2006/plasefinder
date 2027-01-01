import { adminAuth } from '@/lib/firebaseAdmin';

/**
 * Verifies the Firebase ID token sent as "Authorization: Bearer <token>" and checks
 * that the signed-in Google account is on the ADMIN_EMAILS allow-list
 * (comma-separated env var). Returns { ok, email, status, error }.
 */
export async function verifyAdmin(request) {
  const allow = (process.env.ADMIN_EMAILS || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  if (allow.length === 0) {
    return { ok: false, status: 503, error: 'Admin access is not configured (ADMIN_EMAILS is empty).' };
  }
  if (!adminAuth) {
    return { ok: false, status: 503, error: 'Firebase Admin is not configured.' };
  }
  const header = request.headers.get('authorization') || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) return { ok: false, status: 401, error: 'Sign in required.' };
  try {
    const decoded = await adminAuth.verifyIdToken(token);
    const email = String(decoded.email || '').toLowerCase();
    if (!email || decoded.email_verified !== true || !allow.includes(email)) {
      return { ok: false, status: 403, error: 'This account is not an admin.' };
    }
    return { ok: true, email };
  } catch {
    return { ok: false, status: 401, error: 'Invalid or expired sign-in. Please sign in again.' };
  }
}
