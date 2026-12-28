import { NextRequest, NextResponse } from 'next/server';

const SESSION_COOKIE_NAME = '__session';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow login page without session cookie, always applying noindex headers
  if (pathname === '/admin/login') {
    const response = NextResponse.next();
    response.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
    return response;
  }

  // Gate all `/admin/*` UI routes at the edge when no session cookie exists.
  // Full cryptographic verification runs in the Server Component & API handlers.
  if (pathname.startsWith('/admin')) {
    const hasSession = Boolean(request.cookies.get(SESSION_COOKIE_NAME)?.value);
    if (!hasSession) {
      const loginUrl = new URL('/admin/login', request.url);
      loginUrl.searchParams.set('next', pathname);
      const redirectResponse = NextResponse.redirect(loginUrl);
      redirectResponse.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
      return redirectResponse;
    }
    const response = NextResponse.next();
    response.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
    return response;
  }

  // Ensure all admin API endpoints carry noindex headers
  if (pathname.startsWith('/api/admin')) {
    const response = NextResponse.next();
    response.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/api/admin/:path*'],
};
