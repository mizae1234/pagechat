/**
 * Facebook Webhook
 * GET /api/webhooks/facebook - Verification
 * POST /api/webhooks/facebook - Receive messages
 */

import { NextRequest, NextResponse } from 'next/server';
import { addIncomingMessageJob } from '@/lib/queue';
import { facebookWebhookSchema, validateBody } from '@/lib/validators';
import { prisma } from '@/lib/prisma';
import { publishMessageRead } from '@/lib/redis-pubsub';

// Webhook verification
export async function GET(request: NextRequest) {
    const searchParams = request.nextUrl.searchParams;
    const mode = searchParams.get('hub.mode');
    const token = searchParams.get('hub.verify_token');
    const challenge = searchParams.get('hub.challenge');

    // Stub: accept any verify token in development
    const verifyToken = process.env.FB_VERIFY_TOKEN || 'dev-verify-token';

    if (mode === 'subscribe' && (token === verifyToken || process.env.NODE_ENV === 'development')) {
        console.log('[Webhook] Facebook webhook verified');
        return new NextResponse(challenge, { status: 200 });
    }

    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
}

/**
 * Handle message_reads event from Facebook
 */
async function handleMessageRead(pageId: string, senderId: string, watermark: number) {
    try {
        // Find the customer by platformUserId
        const customer = await prisma.customer.findFirst({
            where: { platformUserId: senderId },
            include: {
                conversations: {
                    include: { channel: true },
                    orderBy: { lastMessageAt: 'desc' },
                    take: 1,
                },
            },
        });

        if (!customer || customer.conversations.length === 0) {
            console.log('[Webhook] No customer/conversation found for read receipt:', senderId);
            return;
        }

        const conversation = customer.conversations[0];
        const readAt = new Date(watermark);

        // Update all unread messages from user to this customer before watermark
        const result = await prisma.message.updateMany({
            where: {
                conversationId: conversation.id,
                senderType: 'user',
                status: { not: 'read' },
                createdAt: { lte: readAt },
            },
            data: { status: 'read' },
        });

        console.log(`[Webhook] Marked ${result.count} messages as read for conversation ${conversation.id}`);

        // Publish read event for realtime update
        if (result.count > 0) {
            await publishMessageRead(conversation.channel.workspaceId, {
                conversationId: conversation.id,
                readAt: readAt.toISOString(),
            });
        }
    } catch (error) {
        console.error('[Webhook] Error handling read receipt:', error);
    }
}

// Receive messages
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        console.log('[Webhook] Facebook event received:', JSON.stringify(body, null, 2));

        const validation = validateBody(facebookWebhookSchema, body);

        if (!validation.success) {
            console.warn('[Webhook] Invalid Facebook payload:', validation.error);
            // Still return 200 to acknowledge receipt
            return NextResponse.json({ status: 'ignored' });
        }

        const payload = validation.data!;

        // Process each entry
        for (const entry of payload.entry) {
            for (const messaging of entry.messaging) {
                // Handle message_reads event
                if (messaging.read) {
                    const pageId = messaging.recipient.id;
                    const senderId = messaging.sender.id;
                    const watermark = messaging.read.watermark;
                    console.log(`[Webhook] Read receipt from ${senderId} at ${new Date(watermark).toISOString()}`);
                    await handleMessageRead(pageId, senderId, watermark);
                    continue;
                }

                // Handle regular messages
                if (!messaging.message) continue;

                const pageId = messaging.recipient.id;
                const senderId = messaging.sender.id;
                const messageText = messaging.message.text;
                const attachments = messaging.message.attachments;

                // Add to queue for processing
                await addIncomingMessageJob({
                    type: 'facebook',
                    channelPageId: pageId,
                    senderId,
                    messageText,
                    messageType: attachments ? 'image' : 'text',
                    attachments: attachments?.map((a) => ({
                        type: a.type,
                        payload: a.payload,
                    })),
                    platformMsgId: messaging.message.mid,
                    timestamp: messaging.timestamp,
                    rawPayload: messaging,
                });

                console.log(`[Webhook] Queued FB message from ${senderId} to page ${pageId}`);
            }
        }

        return NextResponse.json({ status: 'ok' });
    } catch (error) {
        console.error('[Webhook] Error processing Facebook webhook:', error);
        return NextResponse.json({ status: 'error' }, { status: 200 });
    }
}

