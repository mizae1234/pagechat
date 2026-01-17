/**
 * Instagram Connect - OAuth Callback
 * GET /api/channels/instagram/callback
 * 
 * Handles OAuth callback, exchanges code for token, fetches user's Instagram accounts
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
    const searchParams = request.nextUrl.searchParams;
    const code = searchParams.get('code');
    const stateParam = searchParams.get('state');
    const error = searchParams.get('error');

    // Handle OAuth errors
    if (error) {
        console.error('Instagram OAuth error:', error);
        return NextResponse.redirect(
            new URL('/settings/integrations?error=instagram_denied', process.env.NEXT_PUBLIC_APP_URL || request.nextUrl.origin)
        );
    }

    if (!code || !stateParam) {
        return NextResponse.redirect(
            new URL('/settings/integrations?error=no_code', process.env.NEXT_PUBLIC_APP_URL || request.nextUrl.origin)
        );
    }

    try {
        // Decode state to get workspace ID
        const state = JSON.parse(Buffer.from(stateParam, 'base64').toString());
        const workspaceId = state.workspaceId;

        if (!workspaceId) {
            return NextResponse.redirect(
                new URL('/settings/integrations?error=invalid_state', process.env.NEXT_PUBLIC_APP_URL || request.nextUrl.origin)
            );
        }

        // Use Business App credentials for token exchange
        const businessAppId = process.env.FACEBOOK_BUSINESS_APP_ID || process.env.FACEBOOK_APP_ID;
        const businessAppSecret = process.env.FACEBOOK_BUSINESS_APP_SECRET || process.env.FACEBOOK_APP_SECRET;
        const baseUrl = process.env.NEXT_PUBLIC_APP_URL || request.nextUrl.origin;

        // Exchange code for access token
        const tokenResponse = await fetch(
            `https://graph.facebook.com/v18.0/oauth/access_token?` +
            `client_id=${businessAppId}&` +
            `client_secret=${businessAppSecret}&` +
            `redirect_uri=${encodeURIComponent(`${baseUrl}/api/channels/instagram/callback`)}&` +
            `code=${code}`
        );

        if (!tokenResponse.ok) {
            console.error('Token exchange failed:', await tokenResponse.text());
            return NextResponse.redirect(
                new URL('/settings/integrations?error=token_failed', baseUrl)
            );
        }

        const tokenData = await tokenResponse.json();
        const userAccessToken = tokenData.access_token;

        // Get Facebook Pages that have Instagram Business accounts connected
        const pagesResponse = await fetch(
            `https://graph.facebook.com/v18.0/me/accounts?` +
            `fields=id,name,access_token,instagram_business_account{id,username,profile_picture_url}&` +
            `access_token=${userAccessToken}`
        );

        if (!pagesResponse.ok) {
            console.error('Failed to fetch pages:', await pagesResponse.text());
            return NextResponse.redirect(
                new URL('/settings/integrations?error=pages_failed', baseUrl)
            );
        }

        const pagesData = await pagesResponse.json();
        const pages = pagesData.data || [];

        // Debug: Log what we got from Facebook
        console.log('[Instagram Connect] Pages received:', JSON.stringify(pages, null, 2));
        console.log('[Instagram Connect] Total pages:', pages.length);

        // Filter pages that have Instagram Business accounts
        const pagesWithInstagram = pages.filter((p: any) => p.instagram_business_account);
        console.log('[Instagram Connect] Pages with Instagram:', pagesWithInstagram.length);

        if (pagesWithInstagram.length === 0) {
            console.log('[Instagram Connect] No Instagram Business accounts found on any page');
            return NextResponse.redirect(
                new URL('/settings/integrations?error=no_instagram_accounts', baseUrl)
            );
        }

        // For simplicity, connect the first Instagram account found
        // (In a production app, you might want to show a selection UI)
        const page = pagesWithInstagram[0];
        const igAccount = page.instagram_business_account;

        // Check if already connected
        const existing = await prisma.channel.findFirst({
            where: {
                workspaceId,
                channelId: igAccount.id,
                type: 'instagram',
            },
        });

        if (existing) {
            return NextResponse.redirect(
                new URL('/settings/integrations?error=already_connected', baseUrl)
            );
        }

        // Create channel for Instagram
        await prisma.channel.create({
            data: {
                workspaceId,
                type: 'instagram',
                name: igAccount.username || `Instagram @${igAccount.id}`,
                accessToken: page.access_token, // Use page access token for Instagram API
                channelId: igAccount.id,
                pageId: page.id, // Store the Facebook Page ID as well
                isActive: true,
            },
        });

        // Subscribe to webhooks for Instagram messages (requires App Review)
        try {
            await fetch(
                `https://graph.facebook.com/v18.0/${page.id}/subscribed_apps`,
                {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        subscribed_fields: ['instagram_manage_messages'],
                        access_token: page.access_token,
                    }),
                }
            );
            console.log(`Subscribed to Instagram webhooks for page ${page.id}`);
        } catch (err) {
            console.warn('Failed to subscribe to Instagram webhooks:', err);
        }

        return NextResponse.redirect(
            new URL('/settings/integrations?success=instagram_connected', baseUrl)
        );
    } catch (error) {
        console.error('Instagram callback error:', error);
        return NextResponse.redirect(
            new URL('/settings/integrations?error=callback_failed', process.env.NEXT_PUBLIC_APP_URL || request.nextUrl.origin)
        );
    }
}
