/**
 * Connect Channel
 * POST /api/channels/connect
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { connectChannelSchema, validateBody } from '@/lib/validators';

// Fetch LINE Bot info to get User ID and display name
async function fetchLineBotInfo(accessToken: string): Promise<{ userId: string; displayName: string } | null> {
    try {
        const res = await fetch('https://api.line.me/v2/bot/info', {
            headers: {
                'Authorization': `Bearer ${accessToken}`,
            },
        });

        if (!res.ok) {
            console.error('[LINE] Failed to fetch bot info:', res.status);
            return null;
        }

        const data = await res.json();
        console.log('[LINE] Bot info:', data);
        return {
            userId: data.userId,
            displayName: data.displayName || data.basicId || 'LINE OA',
        };
    } catch (error) {
        console.error('[LINE] Error fetching bot info:', error);
        return null;
    }
}

export async function POST(request: NextRequest) {
    const workspaceId = request.headers.get('x-workspace-id');

    if (!workspaceId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const body = await request.json();
        const validation = validateBody(connectChannelSchema, body);

        if (!validation.success) {
            return NextResponse.json({ error: validation.error }, { status: 400 });
        }

        let { type, name, accessToken, pageId, channelId } = validation.data!;

        // For LINE: Auto-fetch Bot User ID and display name from API
        if (type === 'line' && accessToken) {
            const botInfo = await fetchLineBotInfo(accessToken);
            if (botInfo) {
                channelId = botInfo.userId;
                name = botInfo.displayName; // Use bot display name as channel name
                console.log(`[LINE] Auto-detected Bot: ${name} (${channelId})`);
            } else if (!channelId) {
                return NextResponse.json(
                    { error: 'ไม่สามารถดึง Bot User ID ได้ กรุณาตรวจสอบ Access Token' },
                    { status: 400 }
                );
            }
        }

        // Check if channel already exists
        const existingChannel = await prisma.channel.findFirst({
            where: {
                workspaceId,
                type,
                OR: [
                    { pageId: pageId || undefined },
                    { channelId: channelId || undefined },
                ],
            },
        });

        if (existingChannel) {
            return NextResponse.json(
                { error: 'Channel already connected' },
                { status: 409 }
            );
        }

        // Create channel
        const channel = await prisma.channel.create({
            data: {
                workspaceId,
                type,
                name,
                accessToken,
                pageId: type === 'facebook' ? pageId : null,
                channelId: type !== 'facebook' ? channelId : null,
            },
        });

        console.log(`[Channels] Connected ${type} channel: ${name} for workspace ${workspaceId}`);

        return NextResponse.json({ channel }, { status: 201 });
    } catch (error) {
        console.error('Error connecting channel:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
