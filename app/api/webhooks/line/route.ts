/**
 * LINE Webhook
 * POST /api/webhooks/line - Receive messages
 */

import { NextRequest, NextResponse } from 'next/server';
import { addIncomingMessageJob } from '@/lib/queue';
import { lineWebhookSchema, validateBody } from '@/lib/validators';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        console.log('[Webhook] LINE event received:', JSON.stringify(body, null, 2));

        const validation = validateBody(lineWebhookSchema, body);

        if (!validation.success) {
            console.warn('[Webhook] Invalid LINE payload:', validation.error);
            return NextResponse.json({ status: 'ignored' });
        }

        const payload = validation.data!;
        const destination = payload.destination; // LINE Channel ID

        for (const event of payload.events) {
            // Only process message events
            if (event.type !== 'message') continue;
            if (!event.source.userId) continue;
            if (!event.message) continue;

            const senderId = event.source.userId;
            const messageText = event.message.text;
            const messageType = event.message.type as 'text' | 'image' | 'sticker' | 'location' | 'audio' | 'video' | 'file';

            // Add to queue for processing
            await addIncomingMessageJob({
                type: 'line',
                channelPageId: destination || '',
                senderId,
                messageText,
                messageType,
                platformMsgId: event.message.id,
                timestamp: event.timestamp,
                rawPayload: event,
            });

            console.log(`[Webhook] Queued LINE message from ${senderId}`);
        }

        return NextResponse.json({ status: 'ok' });
    } catch (error) {
        console.error('[Webhook] Error processing LINE webhook:', error);
        return NextResponse.json({ status: 'error' }, { status: 200 });
    }
}
