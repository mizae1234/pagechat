/**
 * Sync Facebook Conversations
 * POST /api/channels/facebook/sync
 * 
 * Fetches existing conversations and messages from Facebook Page
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

interface FacebookConversation {
    id: string;
    participants?: { data: { id: string; name?: string }[] };
    updated_time?: string;
}

interface FacebookMessage {
    id: string;
    message?: string;
    from: { id: string; name?: string };
    to?: { data: { id: string; name?: string }[] };
    created_time: string;
}

export async function POST(request: NextRequest) {
    const workspaceId = request.headers.get('x-workspace-id');

    if (!workspaceId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const { channelId } = await request.json();

        if (!channelId) {
            return NextResponse.json({ error: 'channelId is required' }, { status: 400 });
        }

        // Get channel with access token
        const channel = await prisma.channel.findFirst({
            where: { id: channelId, workspaceId },
        });

        if (!channel || !channel.accessToken || !channel.pageId) {
            return NextResponse.json({ error: 'Channel not found or invalid' }, { status: 404 });
        }

        const pageAccessToken = channel.accessToken;
        const pageId = channel.pageId;

        // 1. Fetch conversations from Facebook
        const conversationsRes = await fetch(
            `https://graph.facebook.com/v18.0/${pageId}/conversations?fields=id,participants,updated_time&limit=50&access_token=${pageAccessToken}`
        );

        if (!conversationsRes.ok) {
            const error = await conversationsRes.text();
            console.error('[Sync] Failed to fetch conversations:', error);
            return NextResponse.json({ error: 'Failed to fetch conversations from Facebook' }, { status: 500 });
        }

        const conversationsData = await conversationsRes.json();
        const fbConversations: FacebookConversation[] = conversationsData.data || [];

        console.log(`[Sync] Found ${fbConversations.length} conversations`);

        let syncedCount = 0;
        let messagesCount = 0;

        for (const fbConv of fbConversations) {
            // Find the customer (non-page participant)
            const customerParticipant = fbConv.participants?.data?.find(p => p.id !== pageId);
            if (!customerParticipant) continue;

            // 2. Create or find customer
            const customer = await prisma.customer.upsert({
                where: {
                    workspaceId_platformUserId_platform: {
                        workspaceId,
                        platformUserId: customerParticipant.id,
                        platform: 'facebook',
                    },
                },
                update: {
                    name: customerParticipant.name || null,
                },
                create: {
                    workspaceId,
                    platformUserId: customerParticipant.id,
                    platform: 'facebook',
                    name: customerParticipant.name || null,
                },
            });

            // 3. Create or find conversation
            const conversation = await prisma.conversation.upsert({
                where: {
                    channelId_customerId: {
                        channelId: channel.id,
                        customerId: customer.id,
                    },
                },
                update: {
                    lastMessageAt: fbConv.updated_time ? new Date(fbConv.updated_time) : new Date(),
                },
                create: {
                    workspaceId,
                    channelId: channel.id,
                    customerId: customer.id,
                    status: 'open',
                    lastMessageAt: fbConv.updated_time ? new Date(fbConv.updated_time) : new Date(),
                },
            });

            // 4. Fetch messages for this conversation (limit 20)
            const messagesRes = await fetch(
                `https://graph.facebook.com/v18.0/${fbConv.id}/messages?fields=id,message,from,to,created_time&limit=20&access_token=${pageAccessToken}`
            );

            if (messagesRes.ok) {
                const messagesData = await messagesRes.json();
                const fbMessages: FacebookMessage[] = messagesData.data || [];

                // Process messages (oldest first)
                const sortedMessages = fbMessages.reverse();

                for (const fbMsg of sortedMessages) {
                    // Check if message already exists
                    const existing = await prisma.message.findFirst({
                        where: { platformMsgId: fbMsg.id },
                    });

                    if (existing) continue;

                    // Determine sender type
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

                    messagesCount++;
                }

                // Update conversation preview
                if (sortedMessages.length > 0) {
                    const lastMsg = sortedMessages[sortedMessages.length - 1];
                    await prisma.conversation.update({
                        where: { id: conversation.id },
                        data: {
                            lastMessagePreview: lastMsg.message?.substring(0, 100) || '',
                            lastMessageAt: new Date(lastMsg.created_time),
                        },
                    });
                }
            }

            syncedCount++;
        }

        console.log(`[Sync] Synced ${syncedCount} conversations, ${messagesCount} messages`);

        return NextResponse.json({
            success: true,
            synced: {
                conversations: syncedCount,
                messages: messagesCount,
            },
        });
    } catch (error) {
        console.error('[Sync] Error:', error);
        return NextResponse.json({ error: 'Sync failed' }, { status: 500 });
    }
}
