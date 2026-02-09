import { NextRequest, NextResponse } from 'next/server';

// Protect routes that require authentication
export function middleware(request: NextRequest) {
  // Allow access to auth pages if user is already authenticated
  if (request.nextUrl.pathname === '/login' ||
      request.nextUrl.pathname === '/signup' ||
      request.nextUrl.pathname === '/auth' ||
      request.nextUrl.pathname.startsWith('/auth/')) {
    // Check for the presence of the access token in cookies
    const token = request.cookies.get('accessToken')?.value;
    if (token) {
      // If user is already logged in, redirect to dashboard
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }
    return NextResponse.next();
  }

  // Allow access to public assets and API routes
  if (request.nextUrl.pathname.startsWith('/_next') ||
      request.nextUrl.pathname.startsWith('/api/') ||
      request.nextUrl.pathname === '/') {
    return NextResponse.next();
  }

  // For protected routes, check if user has a token in cookies
  const token = request.cookies.get('accessToken')?.value;

  if (!token) {
    // Redirect to login if not authenticated
    return NextResponse.redirect(new URL('/auth', request.url));
  }

  // If authenticated, allow access to protected routes
  return NextResponse.next();
}

// Apply middleware to all routes except public ones
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes) - handled separately
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - login, signup, or auth pages (handled separately)
     */
    {
      source: '/((?!api|_next/static|_next/image|favicon.ico|login|signup|auth).*)',
      missing: [
        { type: 'header', key: 'next-router-prefetch' },
        { type: 'header', key: 'purpose', value: 'prefetch' },
      ],
    },
  ],
};