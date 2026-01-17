/**
 * Messages API
 * GET /api/messages - List messages for a conversation
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getMessagesSchema, validateSearchParams } from '@/lib/validators';

export async function GET(request: NextRequest) {
    const workspaceId = request.headers.get('x-workspace-id');

    if (!workspaceId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const validation = validateSearchParams(getMessagesSchema, request.nextUrl.searchParams);

        if (!validation.success) {
            return NextResponse.json({ error: validation.error }, { status: 400 });
        }

        const { conversationId, page = 1, limit = 50 } = validation.data!;

        // Verify conversation belongs to workspace
        const conversation = await prisma.conversation.findFirst({
            where: { id: conversationId, workspaceId },
        });

        if (!conversation) {
            return NextResponse.json({ error: 'Conversation not found' }, { status: 404 });
        }

        const skip = (page - 1) * limit;

        const [messages, total] = await Promise.all([
            prisma.message.findMany({
                where: { conversationId },
                orderBy: { createdAt: 'desc' },
                skip,
                take: limit,
            }),
            prisma.message.count({ where: { conversationId } }),
        ]);

        // Return in chronological order
        messages.reverse();

        // Mark as read (reset unread count)
        await prisma.conversation.update({
            where: { id: conversationId },
            data: { unreadCount: 0 },
        });

        return NextResponse.json({
            messages,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        });
    } catch (error) {
        console.error('Error listing messages:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
