/**
 * Next.js Middleware
 * Protects routes and enforces tenant access
 */

import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

const JWT_SECRET = new TextEncoder().encode(
    process.env.JWT_SECRET || 'dev-secret-change-in-production'
);

// Public routes that don't require authentication
const publicRoutes = [
    '/',
    '/login',
    '/pricing',
    '/terms',
    '/api/auth',
    '/api/webhooks',
];

// Check if path starts with any public route
function isPublicRoute(pathname: string): boolean {
    // Exact match for root
    if (pathname === '/') return true;
    // Prefix match for other routes
    return publicRoutes.some((route) => route !== '/' && pathname.startsWith(route));
}

export async function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;

    // Allow public routes
    if (isPublicRoute(pathname)) {
        return NextResponse.next();
    }

    // Allow static files and Next.js internals
    if (
        pathname.startsWith('/_next') ||
        pathname.startsWith('/favicon') ||
        pathname.includes('.')
    ) {
        return NextResponse.next();
    }

    // Get session token from cookie
    const token = request.cookies.get('session')?.value;

    if (!token) {
        // Redirect to login if accessing protected page
        if (!pathname.startsWith('/api/')) {
            return NextResponse.redirect(new URL('/login', request.url));
        }
        // Return 401 for API routes
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        // Verify JWT
        const { payload } = await jwtVerify(token, JWT_SECRET);

        // Add user info to headers for API routes
        const requestHeaders = new Headers(request.headers);
        requestHeaders.set('x-user-id', payload.userId as string);
        requestHeaders.set('x-workspace-id', payload.workspaceId as string);
        requestHeaders.set('x-user-email', payload.email as string);

        return NextResponse.next({
            request: {
                headers: requestHeaders,
            },
        });
    } catch (error) {
        console.error('Middleware: JWT verification failed:', error);

        // Clear invalid cookie and redirect
        const response = pathname.startsWith('/api/')
            ? NextResponse.json({ error: 'Invalid session' }, { status: 401 })
            : NextResponse.redirect(new URL('/login', request.url));

        response.cookies.delete('session');
        return response;
    }
}

export const config = {
    matcher: [
        /*
         * Match all request paths except:
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         */
        '/((?!_next/static|_next/image|favicon.ico).*)',
    ],
};
