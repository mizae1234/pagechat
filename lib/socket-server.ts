/**
 * Socket.io Server Singleton
 * Manages WebSocket connections for realtime messaging
 */

import { Server as SocketIOServer } from 'socket.io';
import type { Server as HTTPServer } from 'http';

// Global Socket.io instance
let io: SocketIOServer | null = null;

/**
 * Initialize Socket.io server
 */
export function initSocketServer(httpServer: HTTPServer): SocketIOServer {
    if (io) {
        return io;
    }

    io = new SocketIOServer(httpServer, {
        path: '/ws',
        cors: {
            origin: ['http://localhost:3000', 'http://127.0.0.1:3000', process.env.NEXT_PUBLIC_APP_URL || '*'],
            methods: ['GET', 'POST'],
            credentials: true,
        },
        transports: ['websocket', 'polling'],
        pingTimeout: 60000,
        pingInterval: 25000,
    });

    // Connection handling
    io.on('connection', (socket) => {
        console.log(`[Socket.io] Client connected: ${socket.id}`);

        // Join workspace room
        socket.on('join_workspace', (workspaceId: string) => {
            socket.join(`workspace:${workspaceId}`);
            console.log(`[Socket.io] ${socket.id} joined workspace:${workspaceId}`);
        });

        // Leave workspace room
        socket.on('leave_workspace', (workspaceId: string) => {
            socket.leave(`workspace:${workspaceId}`);
            console.log(`[Socket.io] ${socket.id} left workspace:${workspaceId}`);
        });

        // Typing indicator
        socket.on('typing', (data: { workspaceId: string; conversationId: string; isTyping: boolean }) => {
            socket.to(`workspace:${data.workspaceId}`).emit('typing', data);
        });

        // Disconnect
        socket.on('disconnect', (reason) => {
            console.log(`[Socket.io] Client disconnected: ${socket.id}, reason: ${reason}`);
        });
    });

    console.log('[Socket.io] Server initialized');
    return io;
}

/**
 * Get Socket.io server instance
 */
export function getSocketServer(): SocketIOServer | null {
    return io;
}

/**
 * Emit new message to workspace
 */
export function emitNewMessage(
    workspaceId: string,
    data: {
        conversationId: string;
        message: {
            id: string;
            senderType: 'user' | 'customer';
            messageText?: string;
            messageType: string;
            status?: string;
            createdAt: string;
        };
        conversation: {
            id?: string;
            customerId?: string;
            lastMessageAt: string;
            lastMessagePreview?: string | null;
            unreadCount?: number;
        };
    }
): void {
    if (!io) {
        console.warn('[Socket.io] Server not initialized, cannot emit message');
        return;
    }

    io.to(`workspace:${workspaceId}`).emit('new_message', data);
    console.log(`[Socket.io] Emitted new_message to workspace:${workspaceId}`);
}

/**
 * Emit conversation update to workspace
 */
export function emitConversationUpdate(
    workspaceId: string,
    conversation: {
        id: string;
        status: string;
        lastMessageAt: string;
        lastMessagePreview?: string;
        unreadCount: number;
    }
): void {
    if (!io) {
        console.warn('[Socket.io] Server not initialized, cannot emit update');
        return;
    }

    io.to(`workspace:${workspaceId}`).emit('conversation_update', conversation);
}

/**
 * Emit message read event to workspace
 */
export function emitMessageRead(
    workspaceId: string,
    data: {
        conversationId: string;
        readAt: string;
    }
): void {
    if (!io) {
        console.warn('[Socket.io] Server not initialized, cannot emit read');
        return;
    }

    io.to(`workspace:${workspaceId}`).emit('message_read', data);
    console.log(`[Socket.io] Emitted message_read to workspace:${workspaceId}`);
}
