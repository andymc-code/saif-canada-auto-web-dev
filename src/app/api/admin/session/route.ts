import { NextRequest, NextResponse } from 'next/server';
import {
  createAdminSessionCookie,
  getSessionCookieOptions,
  SESSION_COOKIE_NAME,
  verifyAdminRequest,
} from '@/lib/auth/session';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const session = await verifyAdminRequest(request);
  if (!session) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
  return NextResponse.json({ authenticated: true, user: session }, { status: 200 });
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { idToken?: unknown };
    const idToken = typeof body?.idToken === 'string' ? body.idToken.trim() : '';

    if (!idToken) {
      return NextResponse.json(
        { error: 'Missing Firebase ID token.' },
        { status: 400 }
      );
    }

    const { cookieValue, session } = await createAdminSessionCookie(idToken);
    const response = NextResponse.json(
      { ok: true, user: session },
      { status: 200 }
    );
    response.cookies.set({
      ...getSessionCookieOptions(),
      value: cookieValue,
    });
    return response;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Authentication failed';
    if (message === 'FIREBASE_NOT_CONFIGURED') {
      return NextResponse.json(
        {
          error:
            'Production Firebase Admin credentials are not configured in Vercel environment variables yet.',
        },
        { status: 503 }
      );
    }
    if (message === 'FORBIDDEN_ADMIN_ACCOUNT') {
      return NextResponse.json(
        {
          error:
            'This account is not authorized to access the Saif Canada Auto admin panel.',
        },
        { status: 403 }
      );
    }
    return NextResponse.json(
      { error: 'Invalid or expired sign-in token. Please sign in again.' },
      { status: 401 }
    );
  }
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true }, { status: 200 });
  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: '',
    httpOnly: true,
    path: '/',
    maxAge: 0,
  });
  return response;
}
