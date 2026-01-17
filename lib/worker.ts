/**
 * BullMQ Worker
 * Processes incoming messages from webhooks
 */

import { Worker, Job } from 'bullmq';
import { prisma } from './prisma';
import { QUEUE_NAMES, IncomingMessageJobData } from './queue';
import { publishNewMessage } from './redis-pubsub';

let worker: Worker | null = null;

// Connection config for BullMQ worker
const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
const connectionConfig = {
    host: 'localhost',
    port: 6379,
    maxRetriesPerRequest: null as null,
};

// Parse Redis URL if provided
if (redisUrl.startsWith('redis://')) {
    try {
        const url = new URL(redisUrl);
        connectionConfig.host = url.hostname;
        connectionConfig.port = parseInt(url.port || '6379');
    } catch (e) {
        console.error('Invalid REDIS_URL, using defaults');
    }
}

/**
 * Fetch LINE user profile using access token
 */
async function fetchLineProfile(
    accessToken: string,
    userId: string
): Promise<{ displayName?: string; pictureUrl?: string } | null> {
    try {
        const res = await fetch(`https://api.line.me/v2/bot/profile/${userId}`, {
            headers: {
                'Authorization': `Bearer ${accessToken}`,
            },
        });

        if (res.ok) {
            const data = await res.json() as { displayName?: string; pictureUrl?: string };
            console.log('[LINE] User profile:', data.displayName);
            return {
                displayName: data.displayName,
                pictureUrl: data.pictureUrl,
            };
        } else {
            console.error('[LINE] Failed to fetch profile:', res.status);
            return null;
        }
    } catch (error) {
        console.error('[LINE] Error fetching profile:', error);
        return null;
    }
}

/**
 * Start the incoming message worker
 */
export function startWorker(): Worker {
    if (worker) {
        return worker;
    }

    worker = new Worker<IncomingMessageJobData>(
        QUEUE_NAMES.INCOMING_MESSAGE,
        async (job: Job<IncomingMessageJobData>) => {
            console.log(`[Worker] Processing job ${job.id}:`, job.data.type);

            try {
                await processIncomingMessage(job.data);
                console.log(`[Worker] Job ${job.id} completed successfully`);
            } catch (error) {
                console.error(`[Worker] Job ${job.id} failed:`, error);
                throw error;
            }
        },
        {
            connection: connectionConfig,
            concurrency: 5,
            removeOnComplete: { count: 100 },
            removeOnFail: { count: 50 },
        }
    );

    worker.on('completed', (job) => {
        console.log(`[Worker] Job ${job?.id} completed`);
    });

    worker.on('failed', (job, err) => {
        console.error(`[Worker] Job ${job?.id} failed:`, err.message);
    });

    worker.on('error', (err) => {
        console.error('[Worker] Error:', err);
    });

    console.log('[Worker] Started incoming message worker');
    return worker;
}

/**
 * Process a single incoming message
 */
async function processIncomingMessage(data: IncomingMessageJobData): Promise<void> {
    const {
        type,
        channelPageId,
        senderId,
        senderName,
        senderAvatar,
        messageText,
        messageType,
        attachments,
        platformMsgId,
    } = data;

    // 1. Find channel by pageId/channelId
    const channel = await prisma.channel.findFirst({
        where: type === 'facebook'
            ? { type: 'facebook', pageId: channelPageId, isActive: true }
            : { type: 'line', channelId: channelPageId, isActive: true },
        include: { workspace: true },
    });

    if (!channel) {
        console.warn(`[Worker] Channel not found for ${type}:${channelPageId}`);
        return;
    }

    // For LINE: Always try to fetch user profile
    let customerName = senderName;
    let customerAvatar = senderAvatar;

    if (type === 'line' && channel.accessToken) {
        console.log('[LINE] Fetching profile for:', senderId);
        const profile = await fetchLineProfile(channel.accessToken, senderId);
        if (profile) {
            customerName = profile.displayName;
            customerAvatar = profile.pictureUrl;
            console.log('[LINE] Got profile:', customerName);
        }
    }

    // Check if customer exists and has default name
    const existingCustomer = await prisma.customer.findUnique({
        where: {
            workspaceId_platformUserId_platform: {
                workspaceId: channel.workspaceId,
                platformUserId: senderId,
                platform: type,
            },
        },
    });

    // Force update if existing customer has default "LINE User" name
    const shouldForceUpdate = existingCustomer &&
        existingCustomer.name === 'LINE User' &&
        customerName &&
        customerName !== 'LINE User';

    // 2. Upsert customer
    const customer = await prisma.customer.upsert({
        where: {
            workspaceId_platformUserId_platform: {
                workspaceId: channel.workspaceId,
                platformUserId: senderId,
                platform: type,
            },
        },
        update: {
            name: shouldForceUpdate ? customerName : (customerName || undefined),
            avatar: customerAvatar || undefined,
            updatedAt: new Date(),
        },
        create: {
            workspaceId: channel.workspaceId,
            platformUserId: senderId,
            platform: type,
            name: customerName || `${type === 'facebook' ? 'FB' : 'LINE'} User`,
            avatar: customerAvatar,
        },
    });

    // 3. Get or create conversation
    const conversation = await prisma.conversation.upsert({
        where: {
            channelId_customerId: {
                channelId: channel.id,
                customerId: customer.id,
            },
        },
        update: {
            lastMessageAt: new Date(),
            lastMessagePreview: messageText?.substring(0, 100) || `[${messageType}]`,
            unreadCount: { increment: 1 },
            status: 'open',
        },
        create: {
            workspaceId: channel.workspaceId,
            channelId: channel.id,
            customerId: customer.id,
            lastMessagePreview: messageText?.substring(0, 100) || `[${messageType}]`,
            unreadCount: 1,
        },
    });

    // 4. Check for duplicate message
    if (platformMsgId) {
        const existingMessage = await prisma.message.findFirst({
            where: { platformMsgId },
        });
        if (existingMessage) {
            console.log(`[Worker] Duplicate message ${platformMsgId}, skipping`);
            return;
        }
    }

    // 5. Create message
    const message = await prisma.message.create({
        data: {
            conversationId: conversation.id,
            senderType: 'customer',
            messageText,
            messageType: messageType as any,
            attachments: attachments ? JSON.parse(JSON.stringify(attachments)) : undefined,
            platformMsgId,
            status: 'delivered',
        },
    });

    // 6. Publish to Redis (server will emit to Socket.io)
    publishNewMessage({
        workspaceId: channel.workspaceId,
        conversationId: conversation.id,
        message: {
            id: message.id,
            senderType: 'customer',
            messageText: message.messageText || undefined,
            messageType: message.messageType,
            createdAt: message.createdAt.toISOString(),
        },
        conversation: {
            lastMessageAt: conversation.lastMessageAt.toISOString(),
            lastMessagePreview: conversation.lastMessagePreview || null,
            unreadCount: conversation.unreadCount,
        },
    });

    console.log(`[Worker] Created message ${message.id} for conversation ${conversation.id}`);
}

/**
 * Stop the worker
 */
export async function stopWorker(): Promise<void> {
    if (worker) {
        await worker.close();
        worker = null;
        console.log('[Worker] Stopped');
    }
}

// Auto-start when run directly
if (require.main === module) {
    console.log('=================================');
    console.log('Starting Queue Worker...');
    console.log('=================================');

    startWorker();

    // Keep process alive
    process.on('SIGINT', async () => {
        console.log('\n[Worker] Shutting down...');
        await stopWorker();
        process.exit(0);
    });

    process.on('SIGTERM', async () => {
        console.log('\n[Worker] Shutting down...');
        await stopWorker();
        process.exit(0);
    });
}
