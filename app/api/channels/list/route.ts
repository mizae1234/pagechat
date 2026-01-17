/**
 * List Channels
 * GET /api/channels/list
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
    const workspaceId = request.headers.get('x-workspace-id');

    if (!workspaceId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const channels = await prisma.channel.findMany({
            where: {
                workspaceId,
            },
            select: {
                id: true,
                type: true,
                name: true,
                pageId: true,
                channelId: true,
                isActive: true,
                connectedAt: true,
                refreshedAt: true,
                _count: {
                    select: { conversations: true },
                },
            },
            orderBy: {
                connectedAt: 'desc',
            },
        });

        return NextResponse.json({ channels });
    } catch (error) {
        console.error('Error listing channels:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
