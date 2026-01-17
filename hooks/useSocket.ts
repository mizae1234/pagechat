'use client';

import { useEffect, useRef, useCallback } from 'react';
import { getSocket, connectSocket, disconnectSocket, joinWorkspace } from '@/lib/socket';
import { useChatStore } from './useChatStore';
import type { NewMessageEvent } from '@/lib/socket';

interface MessageReadEvent {
    conversationId: string;
    readAt: string;
}

/**
 * Socket.io Hook
 * Manages socket connection and event handling
 */
export function useSocket() {
    const socketRef = useRef<ReturnType<typeof getSocket> | null>(null);
    const workspaceIdRef = useRef<string | null>(null);
    const handleNewMessage = useChatStore((state) => state.handleNewMessage);
    const handleMessageRead = useChatStore((state) => state.handleMessageRead);

    // Fetch workspace ID from API
    const fetchWorkspaceId = useCallback(async () => {
        try {
            const res = await fetch('/api/auth/me');
            if (res.ok) {
                const data = await res.json();
                return data.currentWorkspace?.id;
            }
        } catch (error) {
            console.error('Error fetching workspace:', error);
        }
        return null;
    }, []);

    useEffect(() => {
        let mounted = true;

        const initSocket = async () => {
            const workspaceId = await fetchWorkspaceId();
            if (!workspaceId || !mounted) return;

            workspaceIdRef.current = workspaceId;

            // Connect socket
            connectSocket();
            socketRef.current = getSocket();

            // Join workspace room
            socketRef.current.on('connect', () => {
                if (workspaceIdRef.current) {
                    joinWorkspace(workspaceIdRef.current);
                }
            });

            // Handle new messages
            socketRef.current.on('new_message', (data: NewMessageEvent) => {
                console.log('[Socket] New message received:', data);
                handleNewMessage(data);
            });

            // Handle conversation updates
            socketRef.current.on('conversation_update', (data: unknown) => {
                console.log('[Socket] Conversation update:', data);
                // Could trigger a refresh or update specific conversation
            });

            // Handle message read receipts
            socketRef.current.on('message_read', (data: MessageReadEvent) => {
                console.log('[Socket] Message read:', data);
                handleMessageRead(data);
            });

            // If already connected, join now
            if (socketRef.current.connected && workspaceIdRef.current) {
                joinWorkspace(workspaceIdRef.current);
            }
        };

        initSocket();

        return () => {
            mounted = false;
            if (socketRef.current) {
                socketRef.current.off('new_message');
                socketRef.current.off('conversation_update');
                socketRef.current.off('message_read');
                disconnectSocket();
            }
        };
    }, [fetchWorkspaceId, handleNewMessage, handleMessageRead]);

    return socketRef.current;
}

