/**
 * Facebook Page Connect - Initiate OAuth
 * GET /api/channels/facebook/connect
 * 
 * Uses Business App (pageconnect) to get permissions for managing user's Facebook Pages
 * Flow: User logged in with Consumer App → Connect Pages with Business App
 */

import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';

export async function GET(request: NextRequest) {
    const workspaceId = request.headers.get('x-workspace-id');

    // Use Business App for Pages OAuth (separate from Consumer Login App)
    const businessAppId = process.env.FACEBOOK_BUSINESS_APP_ID || process.env.FACEBOOK_APP_ID;

    if (!businessAppId) {
        return NextResponse.json(
            { error: 'Facebook Business App not configured' },
            { status: 500 }
        );
    }

    // Generate state with workspace ID for callback
    const state = Buffer.from(JSON.stringify({
        workspaceId,
        nonce: crypto.randomBytes(16).toString('hex'),
        app: 'business', // Mark this as Business App OAuth
    })).toString('base64');

    // Facebook OAuth URL with Page permissions using Business App
    const params = new URLSearchParams({
        client_id: businessAppId,
        redirect_uri: `${process.env.NEXT_PUBLIC_APP_URL}/api/channels/facebook/callback`,
        scope: 'pages_show_list,pages_messaging,pages_read_engagement,pages_manage_metadata',
        response_type: 'code',
        state,
    });

    const authUrl = `https://www.facebook.com/v18.0/dialog/oauth?${params.toString()}`;

    // Set state in cookie for verification
    const response = NextResponse.json({ authUrl });
    response.cookies.set('fb_connect_state', state, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 10, // 10 minutes
    });

    return response;
}

