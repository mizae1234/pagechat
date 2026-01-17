/**
 * Authentication Utilities
 * JWT creation, verification, and session management
 */

import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { NextRequest } from 'next/server';

// JWT payload structure
export interface JWTPayload {
    userId: string;
    email: string;
    workspaceId: string;
    workspaceName: string;
    role: string;
    exp?: number;
    iat?: number;
}

// Session cookie name
const SESSION_COOKIE = 'session';
const JWT_SECRET = new TextEncoder().encode(
    process.env.JWT_SECRET || 'dev-secret-change-in-production'
);

// JWT expiration (7 days)
const JWT_EXPIRATION = '7d';

/**
 * Create a signed JWT token
 */
export async function createJWT(payload: Omit<JWTPayload, 'exp' | 'iat'>): Promise<string> {
    const token = await new SignJWT(payload as Record<string, unknown>)
        .setProtectedHeader({ alg: 'HS256' })
        .setIssuedAt()
        .setExpirationTime(JWT_EXPIRATION)
        .sign(JWT_SECRET);

    return token;
}

/**
 * Verify and decode a JWT token
 */
export async function verifyJWT(token: string): Promise<JWTPayload | null> {
    try {
        const { payload } = await jwtVerify(token, JWT_SECRET);
        return payload as unknown as JWTPayload;
    } catch (error) {
        console.error('JWT verification failed:', error);
        return null;
    }
}

/**
 * Get session from cookies (for Server Components)
 */
export async function getSession(): Promise<JWTPayload | null> {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE)?.value;

    if (!token) {
        return null;
    }

    return verifyJWT(token);
}

/**
 * Get session from request (for API Routes)
 */
export async function getSessionFromRequest(request: NextRequest): Promise<JWTPayload | null> {
    const token = request.cookies.get(SESSION_COOKIE)?.value;

    if (!token) {
        return null;
    }

    return verifyJWT(token);
}

/**
 * Set session cookie
 */
export async function setSessionCookie(token: string): Promise<void> {
    const cookieStore = await cookies();
    cookieStore.set(SESSION_COOKIE, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 7, // 7 days
        path: '/',
    });
}

/**
 * Clear session cookie
 */
export async function clearSessionCookie(): Promise<void> {
    const cookieStore = await cookies();
    cookieStore.delete(SESSION_COOKIE);
}

/**
 * OAuth provider configurations
 */
export const oauthProviders = {
    google: {
        authUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
        tokenUrl: 'https://oauth2.googleapis.com/token',
        userInfoUrl: 'https://www.googleapis.com/oauth2/v2/userinfo',
        scopes: ['openid', 'email', 'profile'],
    },
    facebook: {
        authUrl: 'https://www.facebook.com/v18.0/dialog/oauth',
        tokenUrl: 'https://graph.facebook.com/v18.0/oauth/access_token',
        userInfoUrl: 'https://graph.facebook.com/me?fields=id,name,picture',
        scopes: ['public_profile'],
    },
    line: {
        authUrl: 'https://access.line.me/oauth2/v2.1/authorize',
        tokenUrl: 'https://api.line.me/oauth2/v2.1/token',
        userInfoUrl: 'https://api.line.me/v2/profile',
        scopes: ['profile', 'openid', 'email'],
    },
};

/**
 * Build OAuth authorization URL
 */
export function buildOAuthUrl(
    provider: 'google' | 'facebook' | 'line',
    state: string
): string {
    const config = oauthProviders[provider];

    const clientId = {
        google: process.env.GOOGLE_CLIENT_ID,
        facebook: process.env.FACEBOOK_APP_ID,
        line: process.env.LINE_CHANNEL_ID,
    }[provider];

    const redirectUri = {
        google: process.env.GOOGLE_REDIRECT_URI,
        facebook: process.env.FACEBOOK_REDIRECT_URI,
        line: process.env.LINE_REDIRECT_URI,
    }[provider];

    const params = new URLSearchParams({
        client_id: clientId || '',
        redirect_uri: redirectUri || '',
        response_type: 'code',
        scope: config.scopes.join(' '),
        state,
    });

    return `${config.authUrl}?${params.toString()}`;
}
