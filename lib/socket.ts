/**
 * Socket.io Client
 * Client-side socket connection for realtime updates
 */

import { io, Socket } from 'socket.io-client';

// Socket instance singleton
let socket: Socket | null = null;

/**
 * Get or create socket connection
 */
export function getSocket(): Socket {
    if (!socket) {
        const url = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:3000';
        socket = io(url, {
            path: '/ws',
            transports: ['websocket', 'polling'],
            autoConnect: false,
            withCredentials: true,
        });

        socket.on('connect', () => {
            console.log('[Socket.io Client] Connected:', socket?.id);
        });

        socket.on('disconnect', (reason) => {
            console.log('[Socket.io Client] Disconnected:', reason);
        });

        socket.on('connect_error', (error) => {
            console.error('[Socket.io Client] Connection error:', error);
        });
    }

    return socket;
}

/**
 * Connect to socket server
 */
export function connectSocket(): void {
    const s = getSocket();
    if (!s.connected) {
        s.connect();
    }
}

/**
 * Disconnect from socket server
 */
export function disconnectSocket(): void {
    if (socket?.connected) {
        socket.disconnect();
    }
}

/**
 * Join workspace room
 */
export function joinWorkspace(workspaceId: string): void {
    const s = getSocket();
    s.emit('join_workspace', workspaceId);
}

/**
 * Leave workspace room
 */
export function leaveWorkspace(workspaceId: string): void {
    const s = getSocket();
    s.emit('leave_workspace', workspaceId);
}

/**
 * Send typing indicator
 */
export function sendTyping(workspaceId: string, conversationId: string, isTyping: boolean): void {
    const s = getSocket();
    s.emit('typing', { workspaceId, conversationId, isTyping });
}

/**
 * Message types for socket events
 */
export interface NewMessageEvent {
    conversationId: string;
    message: {
        id: string;
        senderType: 'user' | 'customer';
        messageText?: string;
        messageType: string;
        createdAt: string;
    };
    conversation: {
        id: string;
        customerId: string;
        lastMessageAt: string;
        lastMessagePreview?: string;
    };
}

export interface TypingEvent {
    workspaceId: string;
    conversationId: string;
    isTyping: boolean;
}

export interface ConversationUpdateEvent {
    id: string;
    status: string;
    lastMessageAt: string;
    lastMessagePreview?: string;
    unreadCount: number;
}
