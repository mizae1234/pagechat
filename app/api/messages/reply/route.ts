/**
 * Reply Message
 * POST /api/messages/reply - Send reply to customer
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { replyMessageSchema, validateBody } from '@/lib/validators';
import { emitNewMessage } from '@/lib/socket-server';

/**
 * Send message to Facebook Messenger
 */
async function sendFacebookMessage(
    accessToken: string,
    recipientId: string,
    text?: string,
    attachmentUrl?: string
): Promise<{ success: boolean; error?: string }> {
    try {
        let messagePayload: Record<string, unknown>;

        if (attachmentUrl) {
            // Send image attachment
            messagePayload = {
                attachment: {
                    type: 'image',
                    payload: {
                        url: attachmentUrl,
                        is_reusable: true,
                    },
                },
            };
        } else if (text) {
            // Send text message
            messagePayload = { text };
        } else {
            return { success: false, error: 'No message content' };
        }

        const response = await fetch(
            `https://graph.facebook.com/v18.0/me/messages?access_token=${accessToken}`,
            {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    recipient: { id: recipientId },
                    message: messagePayload,
                }),
            }
        );

        if (response.ok) {
            const data = await response.json();
            console.log('[FB Send] Success:', data);
            return { success: true };
        } else {
            const error = await response.json();
            console.error('[FB Send] Error:', error);
            return { success: false, error: JSON.stringify(error) };
        }
    } catch (error) {
        console.error('[FB Send] Exception:', error);
        return { success: false, error: String(error) };
    }
}

/**
 * Send message to LINE user via Push API
 */
async function sendLineMessage(
    accessToken: string,
    recipientId: string,
    text?: string,
    attachmentUrl?: string
): Promise<{ success: boolean; error?: string }> {
    try {
        let messages: Array<Record<string, unknown>> = [];

        if (text) {
            messages.push({
                type: 'text',
                text: text,
            });
        }

        if (attachmentUrl) {
            messages.push({
                type: 'image',
                originalContentUrl: attachmentUrl,
                previewImageUrl: attachmentUrl,
            });
        }

        if (messages.length === 0) {
            return { success: false, error: 'No message content' };
        }

        const response = await fetch('https://api.line.me/v2/bot/message/push', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${accessToken}`,
            },
            body: JSON.stringify({
                to: recipientId,
                messages: messages,
            }),
        });

        if (response.ok) {
            console.log('[LINE Send] Success to:', recipientId);
            return { success: true };
        } else {
            const error = await response.json();
            console.error('[LINE Send] Error:', error);
            return { success: false, error: JSON.stringify(error) };
        }
    } catch (error) {
        console.error('[LINE Send] Exception:', error);
        return { success: false, error: String(error) };
    }
}

export async function POST(request: NextRequest) {
    const workspaceId = request.headers.get('x-workspace-id');
    const userId = request.headers.get('x-user-id');

    if (!workspaceId || !userId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const body = await request.json();

        // Allow text or attachmentUrl
        const { conversationId, text, attachmentUrl } = body;

        if (!conversationId) {
            return NextResponse.json({ error: 'conversationId required' }, { status: 400 });
        }

        if (!text && !attachmentUrl) {
            return NextResponse.json({ error: 'text or attachmentUrl required' }, { status: 400 });
        }

        // Verify conversation belongs to workspace
        const conversation = await prisma.conversation.findFirst({
            where: { id: conversationId, workspaceId },
            include: {
                channel: true,
                customer: true,
            },
        });

        if (!conversation) {
            return NextResponse.json({ error: 'Conversation not found' }, { status: 404 });
        }

        // Determine message type and content
        const messageType = attachmentUrl ? 'image' : 'text';
        const messageText = text || (attachmentUrl ? '[รูปภาพ]' : '');
        const attachments = attachmentUrl ? [{ type: 'image', url: attachmentUrl }] : undefined;

        // Create message in DB
        const message = await prisma.message.create({
            data: {
                conversationId,
                senderType: 'user',
                senderId: userId,
                messageText,
                messageType,
                attachments: attachments ? JSON.parse(JSON.stringify(attachments)) : undefined,
                status: 'sent',
            },
        });

        // Update conversation
        const previewText = attachmentUrl ? '📷 รูปภาพ' : text!.substring(0, 100);
        await prisma.conversation.update({
            where: { id: conversationId },
            data: {
                lastMessageAt: new Date(),
                lastMessagePreview: previewText,
                status: 'open',
            },
        });

        // Send to platform
        let platformSent = false;
        if (conversation.channel.type === 'facebook') {
            const result = await sendFacebookMessage(
                conversation.channel.accessToken!,
                conversation.customer.platformUserId,
                attachmentUrl ? undefined : text,
                attachmentUrl
            );
            platformSent = result.success;

            if (!result.success) {
                console.error('[Reply] Failed to send to Facebook:', result.error);
            }
        } else if (conversation.channel.type === 'line') {
            const result = await sendLineMessage(
                conversation.channel.accessToken!,
                conversation.customer.platformUserId,
                text,
                attachmentUrl
            );
            platformSent = result.success;

            if (!result.success) {
                console.error('[Reply] Failed to send to LINE:', result.error);
            }
        }

        // Note: Message stays as 'sent' - we don't receive read receipts from LINE/FB
        // To implement ✓✓ properly, would need to listen for read events from platform

        // Emit to Socket.io
        emitNewMessage(workspaceId, {
            conversationId,
            message: {
                id: message.id,
                senderType: 'user',
                messageText: message.messageText || undefined,
                messageType: message.messageType,
                status: message.status,
                createdAt: message.createdAt.toISOString(),
            },
            conversation: {
                id: conversationId,
                customerId: conversation.customerId,
                lastMessageAt: new Date().toISOString(),
                lastMessagePreview: previewText,
            },
        });

        return NextResponse.json({
            message,
            platformSent,
        }, { status: 201 });
    } catch (error) {
        console.error('Error sending reply:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

