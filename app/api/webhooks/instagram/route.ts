/**
 * Instagram Webhook
 * GET /api/webhooks/instagram - Verification
 * POST /api/webhooks/instagram - Receive messages
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// Webhook verification
export async function GET(request: NextRequest) {
    const searchParams = request.nextUrl.searchParams;
    const mode = searchParams.get('hub.mode');
    const token = searchParams.get('hub.verify_token');
    const challenge = searchParams.get('hub.challenge');

    // Use same verify token as Facebook
    const verifyToken = process.env.FB_VERIFY_TOKEN || 'dev-verify-token';

    console.log('[Instagram Webhook] Verification attempt:', { mode, token, challenge });

    if (mode === 'subscribe' && (token === verifyToken || process.env.NODE_ENV === 'development')) {
        console.log('[Instagram Webhook] Verified successfully');
        return new NextResponse(challenge, { status: 200 });
    }

    console.log('[Instagram Webhook] Verification failed');
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
}

// Receive Instagram messages
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        console.log('[Instagram Webhook] Event received:', JSON.stringify(body, null, 2));

        // Check if this is an Instagram messaging event
        if (body.object !== 'instagram') {
            console.log('[Instagram Webhook] Not an Instagram event, ignoring');
            return NextResponse.json({ status: 'ignored' });
        }

        // Process each entry
        for (const entry of body.entry || []) {
            const instagramId = entry.id;

            // Handle messaging events
            for (const messaging of entry.messaging || []) {
                const senderId = messaging.sender?.id;
                const recipientId = messaging.recipient?.id;
                const message = messaging.message;

                if (!message) continue;

                console.log('[Instagram Webhook] Message from:', senderId, 'to:', recipientId);
                console.log('[Instagram Webhook] Message content:', message.text || '[attachment]');

                // Find the channel by Instagram account ID
                const channel = await prisma.channel.findFirst({
                    where: {
                        type: 'instagram',
                        channelId: recipientId,
                        isActive: true,
                    },
                });

                if (!channel) {
                    console.log('[Instagram Webhook] No channel found for Instagram ID:', recipientId);
                    continue;
                }

                // Upsert customer
                const customer = await prisma.customer.upsert({
                    where: {
                        workspaceId_platformUserId_platform: {
                            workspaceId: channel.workspaceId,
                            platformUserId: senderId,
                            platform: 'instagram',
                        },
                    },
                    update: {},
                    create: {
                        workspaceId: channel.workspaceId,
                        platformUserId: senderId,
                        platform: 'instagram',
                        name: null,
                    },
                });

                // Upsert conversation
                const conversation = await prisma.conversation.upsert({
                    where: {
                        channelId_customerId: {
                            channelId: channel.id,
                            customerId: customer.id,
                        },
                    },
                    update: {
                        lastMessageAt: new Date(),
                        lastMessagePreview: message.text?.substring(0, 100) || '[attachment]',
                        unreadCount: { increment: 1 },
                    },
                    create: {
                        workspaceId: channel.workspaceId,
                        channelId: channel.id,
                        customerId: customer.id,
                        status: 'open',
                        lastMessageAt: new Date(),
                        lastMessagePreview: message.text?.substring(0, 100) || '[attachment]',
                        unreadCount: 1,
                    },
                });

                // Create message
                await prisma.message.create({
                    data: {
                        conversationId: conversation.id,
                        senderType: 'customer',
                        messageText: message.text || '',
                        messageType: message.attachments ? 'image' : 'text',
                        platformMsgId: message.mid,
                        status: 'delivered',
                    },
                });

                console.log('[Instagram Webhook] Message saved for conversation:', conversation.id);
            }
        }

        return NextResponse.json({ status: 'ok' });
    } catch (error) {
        console.error('[Instagram Webhook] Error:', error);
        return NextResponse.json({ status: 'error' }, { status: 200 });
    }
}
