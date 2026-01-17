/**
 * Save Selected Facebook Page
 * POST /api/channels/facebook/save
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// Helper: Sync existing conversations from Facebook (runs async, doesn't block)
async function syncExistingConversations(
    workspaceId: string,
    channelId: string,
    pageId: string,
    accessToken: string
) {
    try {
        console.log(`[Sync] Starting sync for page ${pageId}...`);

        // Fetch conversations from Facebook
        const conversationsRes = await fetch(
            `https://graph.facebook.com/v18.0/${pageId}/conversations?fields=id,participants,updated_time&limit=50&access_token=${accessToken}`
        );

        if (!conversationsRes.ok) {
            console.error('[Sync] Failed to fetch conversations');
            return;
        }

        const { data: fbConversations = [] } = await conversationsRes.json();
        console.log(`[Sync] Found ${fbConversations.length} conversations`);

        for (const fbConv of fbConversations) {
            const customerParticipant = fbConv.participants?.data?.find((p: any) => p.id !== pageId);
            if (!customerParticipant) continue;

            // Upsert customer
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

            // Upsert conversation
            const conversation = await prisma.conversation.upsert({
                where: {
                    channelId_customerId: { channelId, customerId: customer.id },
                },
                update: {
                    lastMessageAt: fbConv.updated_time ? new Date(fbConv.updated_time) : new Date(),
                },
                create: {
                    workspaceId,
                    channelId,
                    customerId: customer.id,
                    status: 'open',
                    lastMessageAt: fbConv.updated_time ? new Date(fbConv.updated_time) : new Date(),
                },
            });

            // Fetch messages
            const messagesRes = await fetch(
                `https://graph.facebook.com/v18.0/${fbConv.id}/messages?fields=id,message,from,created_time&limit=20&access_token=${accessToken}`
            );

            if (messagesRes.ok) {
                const { data: fbMessages = [] } = await messagesRes.json();
                const sorted = [...fbMessages].reverse();

                for (const fbMsg of sorted) {
                    const exists = await prisma.message.findFirst({ where: { platformMsgId: fbMsg.id } });
                    if (exists) continue;

                    const isFromCustomer = fbMsg.from.id === customerParticipant.id;

                    await prisma.message.create({
                        data: {
                            conversationId: conversation.id,
                            senderType: isFromCustomer ? 'customer' : 'user',
                            messageText: fbMsg.message || '',
                            messageType: 'text',
                            platformMsgId: fbMsg.id,
                            createdAt: new Date(fbMsg.created_time),
                            status: 'delivered',
                        },
                    });
                }

                if (sorted.length > 0) {
                    const lastMsg = sorted[sorted.length - 1];
                    await prisma.conversation.update({
                        where: { id: conversation.id },
                        data: {
                            lastMessagePreview: lastMsg.message?.substring(0, 100) || '',
                            lastMessageAt: new Date(lastMsg.created_time),
                        },
                    });
                }
            }
        }

        console.log(`[Sync] Completed sync for page ${pageId}`);
    } catch (error) {
        console.error('[Sync] Error:', error);
    }
}

export async function POST(request: NextRequest) {
    const workspaceId = request.headers.get('x-workspace-id');

    if (!workspaceId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const { pageId, pageName, accessToken } = await request.json();

        if (!pageId || !pageName || !accessToken) {
            return NextResponse.json(
                { error: 'Missing required fields' },
                { status: 400 }
            );
        }

        // Check if already connected
        const existing = await prisma.channel.findFirst({
            where: { workspaceId, pageId },
        });

        if (existing) {
            return NextResponse.json(
                { error: 'Page already connected' },
                { status: 409 }
            );
        }

        // Create channel
        const channel = await prisma.channel.create({
            data: {
                workspaceId,
                type: 'facebook',
                name: pageName,
                accessToken,
                pageId,
                isActive: true,
            },
        });

        // Subscribe to webhooks
        try {
            await fetch(
                `https://graph.facebook.com/v18.0/${pageId}/subscribed_apps`,
                {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        subscribed_fields: ['messages', 'messaging_postbacks'],
                        access_token: accessToken,
                    }),
                }
            );
            console.log(`[Save] Subscribed to webhooks for page ${pageId}`);
        } catch (err) {
            console.warn('[Save] Failed to subscribe to webhooks:', err);
        }

        // Sync existing conversations (async - don't wait)
        syncExistingConversations(workspaceId, channel.id, pageId, accessToken);

        return NextResponse.json({ channel }, { status: 201 });
    } catch (error) {
        console.error('Error saving Facebook page:', error);
        return NextResponse.json(
            { error: 'Failed to save page' },
            { status: 500 }
        );
    }
}
