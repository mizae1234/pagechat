/**
 * BullMQ Queue Configuration
 * Message queue for processing incoming webhooks
 */

import { Queue, Worker, Job } from 'bullmq';
import IORedis from 'ioredis';

// Redis connection for BullMQ (use URL string approach)
const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';

// Create connection config
const connectionConfig = {
    host: 'localhost',
    port: 6379,
    maxRetriesPerRequest: null as null,
};

// Parse Redis URL if provided
if (redisUrl.startsWith('redis://')) {
    const url = new URL(redisUrl);
    connectionConfig.host = url.hostname;
    connectionConfig.port = parseInt(url.port || '6379');
}

// Queue names
export const QUEUE_NAMES = {
    INCOMING_MESSAGE: 'incoming_message',
    OUTBOUND_MESSAGE: 'outbound_message',
} as const;

// Queue instances (lazy loaded)
let incomingMessageQueue: Queue | null = null;
let outboundMessageQueue: Queue | null = null;

/**
 * Get incoming message queue instance
 */
export function getIncomingMessageQueue(): Queue {
    if (!incomingMessageQueue) {
        incomingMessageQueue = new Queue(QUEUE_NAMES.INCOMING_MESSAGE, {
            connection: connectionConfig,
            defaultJobOptions: {
                attempts: 3,
                backoff: {
                    type: 'exponential',
                    delay: 1000,
                },
                removeOnComplete: 100, // Keep last 100 completed jobs
                removeOnFail: 50, // Keep last 50 failed jobs
            },
        });
    }
    return incomingMessageQueue;
}

/**
 * Get outbound message queue instance
 */
export function getOutboundMessageQueue(): Queue {
    if (!outboundMessageQueue) {
        outboundMessageQueue = new Queue(QUEUE_NAMES.OUTBOUND_MESSAGE, {
            connection: connectionConfig,
            defaultJobOptions: {
                attempts: 3,
                backoff: {
                    type: 'exponential',
                    delay: 1000,
                },
                removeOnComplete: 100,
                removeOnFail: 50,
            },
        });
    }
    return outboundMessageQueue;
}

/**
 * Job data types
 */
export interface IncomingMessageJobData {
    type: 'facebook' | 'line';
    channelPageId: string; // pageId for FB, channelId for LINE
    senderId: string;
    senderName?: string;
    senderAvatar?: string;
    messageText?: string;
    messageType: 'text' | 'image' | 'file' | 'sticker' | 'location' | 'audio' | 'video';
    attachments?: Array<{
        type: string;
        url?: string;
        payload?: unknown;
    }>;
    platformMsgId?: string;
    timestamp: number;
    rawPayload: unknown;
}

export interface OutboundMessageJobData {
    channelId: string;
    channelType: 'facebook' | 'line';
    recipientId: string;
    messageText: string;
    accessToken: string;
    conversationId: string;
    messageId: string;
}

/**
 * Add job to incoming message queue
 */
export async function addIncomingMessageJob(
    data: IncomingMessageJobData
): Promise<Job<IncomingMessageJobData>> {
    const queue = getIncomingMessageQueue();
    return queue.add('process-message', data, {
        jobId: `${data.type}-${data.platformMsgId || Date.now()}`,
    });
}

/**
 * Add job to outbound message queue
 */
export async function addOutboundMessageJob(
    data: OutboundMessageJobData
): Promise<Job<OutboundMessageJobData>> {
    const queue = getOutboundMessageQueue();
    return queue.add('send-message', data, {
        jobId: `outbound-${data.messageId}`,
    });
}
