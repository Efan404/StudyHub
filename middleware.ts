/**
 * Next.js Middleware
 *
 * Applies security headers, rate limiting, and authentication checks
 */

import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { auth } from '@/lib/auth';
import { checkRateLimit, authLimiter, apiLimiter, getRateLimitIdentifier } from '@/lib/rate-limit';
import { securityHeaders } from '@/lib/security';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Get session
  const session = await auth();

  // Apply rate limiting based on route
  let rateLimitResult;
  const identifier = getRateLimitIdentifier(request, session?.user?.id);

  // Stricter rate limiting for auth routes
  if (pathname.startsWith('/api/auth/signup') || pathname.startsWith('/api/auth/signin')) {
    rateLimitResult = await checkRateLimit(identifier, authLimiter);
  }
  // General API rate limiting
  else if (pathname.startsWith('/api/')) {
    rateLimitResult = await checkRateLimit(identifier, apiLimiter);
  }

  // If rate limit exceeded, return 429
  if (rateLimitResult && !rateLimitResult.success) {
    return NextResponse.json(
      {
        error: 'Too many requests',
        retryAfter: rateLimitResult.reset,
      },
      {
        status: 429,
        headers: {
          'Retry-After': String(rateLimitResult.reset || 60),
          'X-RateLimit-Limit': String(rateLimitResult.limit || 0),
          'X-RateLimit-Remaining': String(rateLimitResult.remaining || 0),
          'X-RateLimit-Reset': String(rateLimitResult.reset || 0),
        },
      },
    );
  }

  // Protected routes that require authentication
  const protectedRoutes = ['/dashboard', '/courses', '/settings', '/onboarding'];
  const isProtectedRoute = protectedRoutes.some((route) => pathname.startsWith(route));

  if (isProtectedRoute && !session) {
    const url = request.nextUrl.clone();
    url.pathname = '/auth/signin';
    url.searchParams.set('callbackUrl', pathname);
    return NextResponse.redirect(url);
  }

  // Redirect authenticated users away from auth pages
  const authPages = ['/auth/signin', '/auth/signup'];
  const isAuthPage = authPages.some((page) => pathname.startsWith(page));

  if (isAuthPage && session) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  // Create response
  const response = NextResponse.next();

  // Add security headers to all responses
  Object.entries(securityHeaders).forEach(([key, value]) => {
    response.headers.set(key, value);
  });

  // Add rate limit headers if available
  if (rateLimitResult) {
    response.headers.set('X-RateLimit-Limit', String(rateLimitResult.limit || 0));
    response.headers.set('X-RateLimit-Remaining', String(rateLimitResult.remaining || 0));
    if (rateLimitResult.reset) {
      response.headers.set('X-RateLimit-Reset', String(rateLimitResult.reset));
    }
  }

  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public files (public directory)
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
