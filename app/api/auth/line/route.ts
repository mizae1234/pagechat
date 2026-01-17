/**
 * LINE OAuth - Initiate Login
 * GET /api/auth/line
 */

import { NextRequest, NextResponse } from 'next/server';
import { buildOAuthUrl } from '@/lib/auth';
import crypto from 'crypto';

export async function GET(request: NextRequest) {
    // Check if LINE OAuth is configured
    if (!process.env.LINE_CHANNEL_ID) {
        // Stub mode: redirect directly to callback with demo code
        const baseUrl = request.nextUrl.origin;
        const callbackUrl = `${baseUrl}/api/auth/line/callback?code=demo-line-auth-code&state=demo-state`;
        return NextResponse.redirect(callbackUrl);
    }

    // Generate state for CSRF protection
    const state = crypto.randomBytes(16).toString('hex');

    // Build OAuth URL
    const authUrl = buildOAuthUrl('line', state);

    // Set state in cookie for verification
    const response = NextResponse.redirect(authUrl);
    response.cookies.set('oauth_state', state, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 10,
    });

    return response;
}

