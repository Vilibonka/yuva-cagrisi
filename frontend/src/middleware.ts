import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Protected routes that require authentication
const protectedRoutes = [
  '/profile',
  '/listings/create',
  '/listings/edit',
  '/my-listings',
  '/my-requests',
  '/messages',
  '/admin',
];

// Auth routes that should not be accessible when logged in
const authRoutes = ['/login', '/register'];

export function middleware(request: NextRequest) {
  const token = request.cookies.get('accessToken')?.value;
  const { pathname } = request.nextUrl;

  // Check if route is protected
  if (protectedRoutes.some(route => pathname.startsWith(route))) {
    if (!token) {
      const url = new URL('/login', request.url);
      url.searchParams.set('callbackUrl', pathname);
      return NextResponse.redirect(url);
    }
  }

  // Check if route is auth route (login/register) and user is already logged in
  if (authRoutes.some(route => pathname.startsWith(route))) {
    if (token) {
      return NextResponse.redirect(new URL('/', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/profile/:path*',
    '/profile',
    '/listings/create',
    '/listings/edit/:path*',
    '/listings/edit',
    '/my-listings/:path*',
    '/my-listings',
    '/my-requests/:path*',
    '/my-requests',
    '/messages/:path*',
    '/messages',
    '/admin/:path*',
    '/admin',
    '/login',
    '/register',
  ],
};
