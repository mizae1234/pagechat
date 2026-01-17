/**
 * Mark Messages as Seen API
 * Marks conversation as read and sends "seen" indicator to Facebook/LINE
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
    try {
        const { conversationId } = await request.json();
        const workspaceId = request.headers.get('x-workspace-id');

        if (!workspaceId) {
            return NextResponse.json({ error: 'Workspace ID required' }, { status: 401 });
        }

        if (!conversationId) {
            return NextResponse.json({ error: 'Conversation ID required' }, { status: 400 });
        }

        // Get conversation with customer and channel
        const conversation = await prisma.conversation.findUnique({
            where: { id: conversationId },
            include: {
                customer: true,
                channel: true,
            },
        });

        if (!conversation) {
            return NextResponse.json({ error: 'Conversation not found' }, { status: 404 });
        }

        // Verify workspace access
        if (conversation.channel.workspaceId !== workspaceId) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
        }

        // Update unread count in database
        await prisma.conversation.update({
            where: { id: conversationId },
            data: { unreadCount: 0 },
        });

        // Send "mark_seen" to Facebook if it's a Facebook channel
        if (conversation.channel.type === 'facebook') {
            try {
                const accessToken = conversation.channel.accessToken;
                const recipientId = conversation.customer.platformUserId;

                const response = await fetch(
                    `https://graph.facebook.com/v18.0/me/messages?access_token=${accessToken}`,
                    {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            recipient: { id: recipientId },
                            sender_action: 'mark_seen',
                        }),
                    }
                );

                if (response.ok) {
                    console.log('[MarkSeen] Sent to Facebook for customer:', recipientId);
                } else {
                    const error = await response.json();
                    console.error('[MarkSeen] Facebook API error:', error);
                }
            } catch (fbError) {
                console.error('[MarkSeen] Failed to send to Facebook:', fbError);
            }
        }

        // Send "markAsRead" to LINE if it's a LINE channel
        if (conversation.channel.type === 'line') {
            try {
                const accessToken = conversation.channel.accessToken;
                const userId = conversation.customer.platformUserId;

                const response = await fetch(
                    'https://api.line.me/v2/bot/message/markAsRead',
                    {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${accessToken}`,
                        },
                        body: JSON.stringify({
                            chat: {
                                userId: userId,
                            },
                        }),
                    }
                );

                if (response.ok) {
                    console.log('[MarkSeen] Sent to LINE for customer:', userId);
                } else {
                    const error = await response.json();
                    console.error('[MarkSeen] LINE API error:', error);
                }
            } catch (lineError) {
                console.error('[MarkSeen] Failed to send to LINE:', lineError);
            }
        }

        return NextResponse.json({
            success: true,
            conversationId,
            markedSeen: true,
        });
    } catch (error) {
        console.error('[MarkSeen] Error:', error);
        return NextResponse.json({ error: 'Failed to mark as seen' }, { status: 500 });
    }
}
