/**
 * Facebook Page Connect - OAuth Callback
 * GET /api/channels/facebook/callback
 * 
 * Handles OAuth callback, exchanges code for token, fetches user's Pages
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// Helper: Sync existing conversations from Facebook (runs async)
async function syncExistingConversations(
    workspaceId: string,
    channelId: string,
    pageId: string,
    accessToken: string
) {
    try {
        console.log(`[Sync] Starting sync for page ${pageId}...`);

        const conversationsRes = await fetch(
            `https://graph.facebook.com/v18.0/${pageId}/conversations?fields=id,participants,updated_time&limit=50&access_token=${accessToken}`
        );

        if (!conversationsRes.ok) return;

        const { data: fbConversations = [] } = await conversationsRes.json();
        console.log(`[Sync] Found ${fbConversations.length} conversations`);

        for (const fbConv of fbConversations) {
            const customerParticipant = fbConv.participants?.data?.find((p: any) => p.id !== pageId);
            if (!customerParticipant) continue;

            const customer = await prisma.customer.upsert({
                where: {
                    workspaceId_platformUserId_platform: {
                        workspaceId,
                        platformUserId: customerParticipant.id,
                        platform: 'facebook',
                    },
                },
                update: { name: customerParticipant.name || null },
                create: {
                    workspaceId,
                    platformUserId: customerParticipant.id,
                    platform: 'facebook',
                    name: customerParticipant.name || null,
                },
            });

            const conversation = await prisma.conversation.upsert({
                where: { channelId_customerId: { channelId, customerId: customer.id } },
                update: { lastMessageAt: fbConv.updated_time ? new Date(fbConv.updated_time) : new Date() },
                create: {
                    workspaceId,
                    channelId,
                    customerId: customer.id,
                    status: 'open',
                    lastMessageAt: fbConv.updated_time ? new Date(fbConv.updated_time) : new Date(),
                },
            });

            const messagesRes = await fetch(
                `https://graph.facebook.com/v18.0/${fbConv.id}/messages?fields=id,message,from,created_time&limit=20&access_token=${accessToken}`
            );

            if (messagesRes.ok) {
                const { data: fbMessages = [] } = await messagesRes.json();
                for (const fbMsg of [...fbMessages].reverse()) {
                    const exists = await prisma.message.findFirst({ where: { platformMsgId: fbMsg.id } });
                    if (exists) continue;

                    await prisma.message.create({
                        data: {
                            conversationId: conversation.id,
                            senderType: fbMsg.from.id === customerParticipant.id ? 'customer' : 'user',
                            messageText: fbMsg.message || '',
                            messageType: 'text',
                            platformMsgId: fbMsg.id,
                            createdAt: new Date(fbMsg.created_time),
                            status: 'delivered',
                        },
                    });
                }

                if (fbMessages.length > 0) {
                    const lastMsg = fbMessages[0]; // Most recent
                    await prisma.conversation.update({
                        where: { id: conversation.id },
                        data: { lastMessagePreview: lastMsg.message?.substring(0, 100) || '' },
                    });
                }
            }
        }
        console.log(`[Sync] Completed sync for page ${pageId}`);
    } catch (error) {
        console.error('[Sync] Error:', error);
    }
}

export async function GET(request: NextRequest) {
    const searchParams = request.nextUrl.searchParams;
    const code = searchParams.get('code');
    const stateParam = searchParams.get('state');
    const error = searchParams.get('error');

    // Handle OAuth errors
    if (error) {
        console.error('Facebook OAuth error:', error);
        return NextResponse.redirect(
            new URL('/settings/integrations?error=facebook_denied', process.env.NEXT_PUBLIC_APP_URL || request.nextUrl.origin)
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

        // Exchange code for access token using Business App
        const tokenResponse = await fetch(
            `https://graph.facebook.com/v18.0/oauth/access_token?` +
            `client_id=${businessAppId}&` +
            `client_secret=${businessAppSecret}&` +
            `redirect_uri=${encodeURIComponent(`${baseUrl}/api/channels/facebook/callback`)}&` +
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

        // Get user's Facebook Pages
        const pagesResponse = await fetch(
            `https://graph.facebook.com/v18.0/me/accounts?` +
            `fields=id,name,access_token,picture&` +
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

        if (pages.length === 0) {
            return NextResponse.redirect(
                new URL('/settings/integrations?error=no_pages', baseUrl)
            );
        }

        // Store pages temporarily in session for user to select
        // For simplicity, if there's only one page, connect it directly
        if (pages.length === 1) {
            const page = pages[0];

            // Check if already connected
            const existing = await prisma.channel.findFirst({
                where: { workspaceId, pageId: page.id },
            });

            if (existing) {
                return NextResponse.redirect(
                    new URL('/settings/integrations?error=already_connected', baseUrl)
                );
            }

            // Create channel
            const channel = await prisma.channel.create({
                data: {
                    workspaceId,
                    type: 'facebook',
                    name: page.name,
                    accessToken: page.access_token,
                    pageId: page.id,
                    isActive: true,
                },
            });

            // Subscribe to webhooks (optional - needs app review)
            try {
                await fetch(
                    `https://graph.facebook.com/v18.0/${page.id}/subscribed_apps`,
                    {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            subscribed_fields: ['messages', 'messaging_postbacks'],
                            access_token: page.access_token,
                        }),
                    }
                );
                console.log(`Subscribed to webhooks for page ${page.id}`);
            } catch (err) {
                console.warn('Failed to subscribe to webhooks:', err);
            }

            // Sync existing conversations (async - don't wait for redirect)
            syncExistingConversations(workspaceId, channel.id, page.id, page.access_token);

            return NextResponse.redirect(
                new URL('/settings/integrations?success=facebook_connected', baseUrl)
            );
        }

        // Multiple pages - redirect to selection page
        const pagesParam = Buffer.from(JSON.stringify(
            pages.map((p: any) => ({
                id: p.id,
                name: p.name,
                picture: p.picture?.data?.url,
                accessToken: p.access_token,
            }))
        )).toString('base64');

        const selectUrl = new URL('/settings/facebook-pages', baseUrl);
        selectUrl.searchParams.set('pages', pagesParam);
        selectUrl.searchParams.set('workspaceId', workspaceId);

        return NextResponse.redirect(selectUrl);
    } catch (error) {
        console.error('Facebook callback error:', error);
        return NextResponse.redirect(
            new URL('/settings/integrations?error=callback_failed', process.env.NEXT_PUBLIC_APP_URL || request.nextUrl.origin)
        );
    }
}
