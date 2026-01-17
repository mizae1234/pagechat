/**
 * Get Channels API
 * GET /api/channels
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
                isActive: true
            },
            select: {
                id: true,
                name: true,
                type: true,
                pageId: true,
                channelId: true,
                connectedAt: true,
            },
            orderBy: { connectedAt: 'desc' },
        });

        return NextResponse.json({ channels });
    } catch (error) {
        console.error('Error fetching channels:', error);
        return NextResponse.json(
            { error: 'Failed to fetch channels' },
            { status: 500 }
        );
    }
}
