/**
 * Redis Pub/Sub Client
 * Enables cross-process messaging between worker and server
 */

import Redis from 'ioredis';

const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';

// Channel names
export const CHANNELS = {
    NEW_MESSAGE: 'new_message',
    CONVERSATION_UPDATE: 'conversation_update',
    MESSAGE_READ: 'message_read',
};

// Pub/Sub message types
export interface PubSubNewMessage {
    workspaceId: string;
    conversationId: string;
    message: {
        id: string;
        senderType: 'user' | 'customer';
        senderId?: string;
        messageText?: string;
        messageType: string;
        createdAt: string;
    };
    conversation: {
        lastMessageAt: string;
        lastMessagePreview: string | null;
        unreadCount: number;
    };
}

export interface PubSubMessageRead {
    workspaceId: string;
    conversationId: string;
    readAt: string;
}

// Publisher client (for worker)
let publisher: Redis | null = null;

export function getPublisher(): Redis {
    if (!publisher) {
        publisher = new Redis(REDIS_URL, {
            maxRetriesPerRequest: null,
        });
        console.log('[Redis Pub] Publisher connected');
    }
    return publisher;
}

// Subscriber client (for server)
let subscriber: Redis | null = null;

export function getSubscriber(): Redis {
    if (!subscriber) {
        subscriber = new Redis(REDIS_URL, {
            maxRetriesPerRequest: null,
        });
        console.log('[Redis Sub] Subscriber connected');
    }
    return subscriber;
}

/**
 * Publish a new message event (called from worker)
 */
export function publishNewMessage(data: PubSubNewMessage): void {
    const pub = getPublisher();
    pub.publish(CHANNELS.NEW_MESSAGE, JSON.stringify(data));
    console.log(`[Redis Pub] Published new_message for workspace ${data.workspaceId}`);
}

/**
 * Publish a message read event (called from webhook)
 */
export async function publishMessageRead(workspaceId: string, data: { conversationId: string; readAt: string }): Promise<void> {
    const pub = getPublisher();
    const payload: PubSubMessageRead = { workspaceId, ...data };
    await pub.publish(CHANNELS.MESSAGE_READ, JSON.stringify(payload));
    console.log(`[Redis Pub] Published message_read for workspace ${workspaceId}`);
}

/**
 * Subscribe to new message events (called from server)
 */
export function subscribeToNewMessages(
    callback: (data: PubSubNewMessage) => void
): void {
    const sub = getSubscriber();

    sub.subscribe(CHANNELS.NEW_MESSAGE, (err, count) => {
        if (err) {
            console.error('[Redis Sub] Failed to subscribe:', err);
            return;
        }
        console.log(`[Redis Sub] Subscribed to ${count} channel(s)`);
    });

    sub.on('message', (channel, message) => {
        if (channel === CHANNELS.NEW_MESSAGE) {
            try {
                const data = JSON.parse(message) as PubSubNewMessage;
                callback(data);
            } catch (error) {
                console.error('[Redis Sub] Failed to parse message:', error);
            }
        }
    });
}

/**
 * Subscribe to message read events (called from server)
 */
export function subscribeToMessageReads(
    callback: (data: PubSubMessageRead) => void
): void {
    const sub = getSubscriber();

    sub.subscribe(CHANNELS.MESSAGE_READ, (err, count) => {
        if (err) {
            console.error('[Redis Sub] Failed to subscribe to message_read:', err);
            return;
        }
        console.log(`[Redis Sub] Subscribed to message_read (${count} channel(s))`);
    });

    sub.on('message', (channel, message) => {
        if (channel === CHANNELS.MESSAGE_READ) {
            try {
                const data = JSON.parse(message) as PubSubMessageRead;
                callback(data);
            } catch (error) {
                console.error('[Redis Sub] Failed to parse message_read:', error);
            }
        }
    });
}

/**
 * Cleanup connections
 */
export async function closeRedisConnections(): Promise<void> {
    if (publisher) {
        await publisher.quit();
        publisher = null;
    }
    if (subscriber) {
        await subscriber.quit();
        subscriber = null;
    }
    console.log('[Redis] Connections closed');
}
