/**
 * Instagram Connect - Initiate OAuth
 * GET /api/channels/instagram/connect
 * 
 * Uses Facebook Business App with Instagram permissions to get access to Instagram accounts
 * Instagram API requires Facebook Login with instagram_basic and instagram_manage_messages scopes
 */

import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';

export async function GET(request: NextRequest) {
    const workspaceId = request.headers.get('x-workspace-id');

    // Instagram uses Facebook OAuth - use Business App for Instagram API access
    const businessAppId = process.env.FACEBOOK_BUSINESS_APP_ID || process.env.FACEBOOK_APP_ID;

    if (!businessAppId) {
        return NextResponse.json(
            { error: 'Facebook/Instagram App not configured' },
            { status: 500 }
        );
    }

    // Generate state with workspace ID for callback
    const state = Buffer.from(JSON.stringify({
        workspaceId,
        nonce: crypto.randomBytes(16).toString('hex'),
        app: 'instagram', // Mark this as Instagram OAuth
    })).toString('base64');

    // Instagram via Facebook Login - use page permissions only
    // The instagram_business_* scopes require "Instagram Login" flow (different endpoint)
    // With page permissions, we can still access instagram_business_account if linked to a Page
    const params = new URLSearchParams({
        client_id: businessAppId,
        redirect_uri: `${process.env.NEXT_PUBLIC_APP_URL}/api/channels/instagram/callback`,
        scope: 'pages_show_list,pages_read_engagement,pages_manage_metadata',
        response_type: 'code',
        state,
    });

    const authUrl = `https://www.facebook.com/v18.0/dialog/oauth?${params.toString()}`;

    // Set state in cookie for verification
    const response = NextResponse.json({ authUrl });
    response.cookies.set('ig_connect_state', state, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 10, // 10 minutes
    });

    return response;
}
