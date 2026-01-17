/**
 * Conversations API
 * GET /api/conversations - List conversations
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { paginationSchema, validateSearchParams } from '@/lib/validators';

export async function GET(request: NextRequest) {
    const workspaceId = request.headers.get('x-workspace-id');

    if (!workspaceId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const validation = validateSearchParams(paginationSchema, request.nextUrl.searchParams);
        const { page = 1, limit = 20 } = validation.data || {};

        // Optional channel filter
        const channelId = request.nextUrl.searchParams.get('channelId');
        const whereClause: any = { workspaceId };
        if (channelId) {
            whereClause.channelId = channelId;
        }

        const [conversations, total] = await Promise.all([
            prisma.conversation.findMany({
                where: whereClause,
                select: {
                    id: true,
                    status: true,
                    lastMessageAt: true,
                    lastMessagePreview: true,
                    unreadCount: true,
                    customer: {
                        select: {
                            id: true,
                            name: true,
                            avatar: true,
                            platform: true,
                            platformUserId: true,
                        },
                    },
                    channel: {
                        select: {
                            id: true,
                            name: true,
                            type: true,
                        },
                    },
                },
                orderBy: { lastMessageAt: 'desc' },
                skip: (page - 1) * limit,
                take: limit,
            }),
            prisma.conversation.count({ where: whereClause }),
        ]);

        return NextResponse.json({
            conversations,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        });
    } catch (error) {
        console.error('Error listing conversations:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
