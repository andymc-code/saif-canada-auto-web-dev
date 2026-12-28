import { cookies } from 'next/headers';
import type { NextRequest } from 'next/server';
import type { DecodedIdToken } from 'firebase-admin/auth';
import {
  getAdminAuth,
  getAdminFirestore,
  isEmulatorMode,
  isFirebaseAdminConfigured,
} from '@/lib/firebase/admin';

/**
 * Firebase Hosting and App Hosting only forward cookies named `__session`.
 */
export const SESSION_COOKIE_NAME = '__session';
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 5; // 5 days

export interface AdminSession {
  uid: string;
  email: string;
  name?: string;
}

function getAllowedAdminEmails(): Set<string> {
  const raw = process.env.ADMIN_ALLOWED_EMAILS || '';
  return new Set(
    raw
      .split(',')
      .map((entry) => entry.trim().toLowerCase())
      .filter(Boolean)
  );
}

async function isAuthorizedDealerAdmin(decoded: DecodedIdToken): Promise<boolean> {
  if (decoded.admin === true) {
    return true;
  }

  const email = decoded.email?.toLowerCase();
  const allowedEmails = getAllowedAdminEmails();
  if (email && allowedEmails.has(email)) {
    // In production, require verified email if relying on email allowlist
    if (!isEmulatorMode() && decoded.email_verified === false) {
      return false;
    }
    return true;
  }

  // Fallback check against server-managed `admins/{uid}` collection
  try {
    const adminDoc = await getAdminFirestore()
      .collection('admins')
      .doc(decoded.uid)
      .get();
    if (adminDoc.exists && adminDoc.data()?.active === true) {
      return true;
    }
  } catch (error) {
    console.error('Failed to verify admin document:', error);
  }

  return false;
}

function toAdminSession(decoded: DecodedIdToken): AdminSession {
  return {
    uid: decoded.uid,
    email: decoded.email || decoded.uid,
    name: typeof decoded.name === 'string' ? decoded.name : undefined,
  };
}

/**
 * Verifies a Firebase ID token and mints an HTTP-only session cookie.
 */
export async function createAdminSessionCookie(idToken: string): Promise<{
  cookieValue: string;
  session: AdminSession;
}> {
  if (!isFirebaseAdminConfigured()) {
    throw new Error('FIREBASE_NOT_CONFIGURED');
  }
  const auth = getAdminAuth();
  const decoded = await auth.verifyIdToken(idToken, true);

  const authorized = await isAuthorizedDealerAdmin(decoded);
  if (!authorized) {
    throw new Error('FORBIDDEN_ADMIN_ACCOUNT');
  }

  try {
    const sessionCookie = await auth.createSessionCookie(idToken, {
      expiresIn: SESSION_MAX_AGE_SECONDS * 1000,
    });
    return { cookieValue: sessionCookie, session: toAdminSession(decoded) };
  } catch (error) {
    // Auth Emulator may reject createSessionCookie depending on CLI version.
    // Never fall back outside explicit local emulator mode.
    if (isEmulatorMode()) {
      return { cookieValue: idToken, session: toAdminSession(decoded) };
    }
    throw error;
  }
}

async function verifySessionTokenValue(
  tokenValue: string
): Promise<AdminSession | null> {
  if (!tokenValue || !isFirebaseAdminConfigured()) return null;
  const auth = getAdminAuth();

  try {
    const decoded = await auth.verifySessionCookie(tokenValue, true);
    if (await isAuthorizedDealerAdmin(decoded)) {
      return toAdminSession(decoded);
    }
    return null;
  } catch {
    // Allow emulator fallback verification for ID tokens stored in __session
    if (isEmulatorMode()) {
      try {
        const decoded = await auth.verifyIdToken(tokenValue);
        if (await isAuthorizedDealerAdmin(decoded)) {
          return toAdminSession(decoded);
        }
      } catch {
        return null;
      }
    }
    return null;
  }
}

/**
 * Server Component & Server Action guard: verifies the HTTP-only `__session` cookie.
 */
export async function getVerifiedAdminSession(): Promise<AdminSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionTokenValue(token);
}

/**
 * Route Handler guard for `/api/admin/*`.
 * Accepts either the verified HTTP-only `__session` cookie OR an `Authorization: Bearer <idToken>` header.
 */
export async function verifyAdminRequest(
  request: NextRequest
): Promise<AdminSession | null> {
  if (!isFirebaseAdminConfigured()) return null;
  const authHeader = request.headers.get('authorization');
  if (authHeader?.toLowerCase().startsWith('bearer ')) {
    const bearerToken = authHeader.slice(7).trim();
    if (bearerToken) {
      try {
        const decoded = await getAdminAuth().verifyIdToken(
          bearerToken,
          !isEmulatorMode()
        );
        if (await isAuthorizedDealerAdmin(decoded)) {
          return toAdminSession(decoded);
        }
        return null;
      } catch {
        return null;
      }
    }
  }

  const cookieToken = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (!cookieToken) return null;
  return verifySessionTokenValue(cookieToken);
}

export function getSessionCookieOptions() {
  return {
    name: SESSION_COOKIE_NAME,
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production' && !isEmulatorMode(),
    sameSite: 'lax' as const,
    path: '/',
    maxAge: SESSION_MAX_AGE_SECONDS,
  };
}
