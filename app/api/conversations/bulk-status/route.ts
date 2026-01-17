import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { ConversationStatus } from '@prisma/client';

/**
 * Bulk Update Conversation Status API
 * POST /api/conversations/bulk-status
 */
export async function POST(request: NextRequest) {
    const workspaceId = request.headers.get('x-workspace-id');

    if (!workspaceId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const body = await request.json();
        const { conversationIds, status, isUnread } = body;

        if (!conversationIds || !Array.isArray(conversationIds) || conversationIds.length === 0) {
            return NextResponse.json({ error: 'conversationIds is required' }, { status: 400 });
        }

        const validStatuses: ConversationStatus[] = ['open', 'closed', 'archived'];
        if (!status || !validStatuses.includes(status)) {
            return NextResponse.json({ error: 'Invalid status. Must be: open, closed, or archived' }, { status: 400 });
        }

        // Prepare update data
        const updateData: any = { status: status as ConversationStatus };

        // Handle read/unread status
        if (status === 'open') {
            if (isUnread) {
                updateData.unreadCount = 1; // Mark as unread
            } else {
                updateData.unreadCount = 0; // Mark as read
            }
        }

        // Update all selected conversations
        const result = await prisma.conversation.updateMany({
            where: {
                id: { in: conversationIds },
                workspaceId: workspaceId,
            },
            data: updateData,
        });

        console.log(`[BulkStatus] Updated ${result.count} conversations to ${status}`);

        return NextResponse.json({
            success: true,
            updated: result.count,
        });
    } catch (error) {
        console.error('Error in bulk status update:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

