/**
 * Disconnect Channel
 * DELETE /api/channels/[id]
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function DELETE(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    const workspaceId = request.headers.get('x-workspace-id');

    if (!workspaceId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const channelId = params.id;

        // Verify channel belongs to workspace
        const channel = await prisma.channel.findFirst({
            where: { id: channelId, workspaceId },
        });

        if (!channel) {
            return NextResponse.json({ error: 'Channel not found' }, { status: 404 });
        }

        // Delete related data
        // 1. Delete messages in conversations of this channel
        await prisma.message.deleteMany({
            where: {
                conversation: {
                    channelId,
                },
            },
        });

        // 2. Delete conversations
        await prisma.conversation.deleteMany({
            where: { channelId },
        });

        // 3. Delete the channel
        await prisma.channel.delete({
            where: { id: channelId },
        });

        console.log(`[Disconnect] Deleted channel ${channelId} (${channel.name})`);

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('[Disconnect] Error:', error);
        return NextResponse.json({ error: 'Failed to disconnect' }, { status: 500 });
    }
}
