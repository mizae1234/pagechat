'use client';

import { create } from 'zustand';

/**
 * Chat Store Types
 */
interface Customer {
    id: string;
    name: string | null;
    avatar: string | null;
    platform: 'facebook' | 'line' | 'tiktok';
    platformUserId: string;
}

interface Channel {
    id: string;
    name: string;
    type: 'facebook' | 'line' | 'tiktok';
}

export interface Conversation {
    id: string;
    status: string;
    lastMessageAt: string;
    lastMessagePreview: string | null;
    unreadCount: number;
    customer: Customer;
    channel: Channel;
}

export interface Message {
    id: string;
    senderType: 'user' | 'customer';
    senderId?: string;
    messageText?: string;
    messageType: string;
    attachments?: unknown;
    createdAt: string;
    status?: 'sent' | 'delivered' | 'read';
}

interface ChatState {
    // State
    conversations: Conversation[];
    selectedConversation: Conversation | null;
    messages: Message[];
    isLoading: boolean;
    error: string | null;
    channels: Channel[];
    selectedChannelId: string | null;

    // Actions
    setConversations: (conversations: Conversation[]) => void;
    setSelectedConversation: (conversation: Conversation | null) => void;
    setMessages: (messages: Message[]) => void;
    addMessage: (message: Message) => void;
    setIsLoading: (loading: boolean) => void;
    setError: (error: string | null) => void;
    setChannels: (channels: Channel[]) => void;
    setSelectedChannelId: (channelId: string | null) => void;

    // Async Actions
    fetchConversations: (channelId?: string | null) => Promise<void>;
    fetchChannels: () => Promise<void>;
    selectConversation: (conversation: Conversation) => void;
    fetchMessages: (conversationId: string) => Promise<void>;
    sendMessage: (text?: string, attachmentUrl?: string) => Promise<void>;

    // Socket handlers
    handleNewMessage: (data: { conversationId: string; message: Message; conversation: Partial<Conversation> }) => void;
    handleMessageRead: (data: { conversationId: string; readAt: string }) => void;
}

/**
 * Zustand Chat Store
 */
export const useChatStore = create<ChatState>((set, get) => ({
    // Initial state
    conversations: [],
    selectedConversation: null,
    messages: [],
    isLoading: false,
    error: null,
    channels: [],
    selectedChannelId: null,

    // Setters
    setConversations: (conversations) => set({ conversations }),
    setSelectedConversation: (conversation) => set({ selectedConversation: conversation }),
    setMessages: (messages) => set({ messages }),
    addMessage: (message) => set((state) => ({ messages: [...state.messages, message] })),
    setIsLoading: (loading) => set({ isLoading: loading }),
    setError: (error) => set({ error }),
    setChannels: (channels) => set({ channels }),
    setSelectedChannelId: (channelId) => set({ selectedChannelId: channelId }),

    // Fetch all conversations (optionally filtered by channel)
    fetchConversations: async (channelId?: string | null) => {
        set({ isLoading: true, error: null });
        try {
            const url = channelId
                ? `/api/conversations?channelId=${channelId}`
                : '/api/conversations';
            const res = await fetch(url);
            if (!res.ok) throw new Error('Failed to fetch conversations');
            const data = await res.json();
            set({ conversations: data.conversations, isLoading: false });
        } catch (error) {
            console.error('Error fetching conversations:', error);
            set({ error: 'Failed to load conversations', isLoading: false });
        }
    },

    // Fetch all channels
    fetchChannels: async () => {
        try {
            const res = await fetch('/api/channels');
            if (!res.ok) throw new Error('Failed to fetch channels');
            const data = await res.json();
            set({ channels: data.channels || [] });
        } catch (error) {
            console.error('Error fetching channels:', error);
        }
    },

    // Select a conversation and mark as read
    selectConversation: (conversation) => {
        set({ selectedConversation: conversation, messages: [] });

        // Mark as read by resetting unread count locally
        set((state) => ({
            conversations: state.conversations.map((c) =>
                c.id === conversation.id ? { ...c, unreadCount: 0 } : c
            ),
        }));

        // Call mark-seen API to update DB and send to Facebook
        fetch('/api/messages/mark-seen', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ conversationId: conversation.id }),
        })
            .then(res => res.json())
            .then(data => {
                if (data.success) {
                    console.log('[Store] Marked conversation as seen:', conversation.id);
                }
            })
            .catch(err => {
                console.error('[Store] Failed to mark as seen:', err);
            });
    },

    // Fetch messages for a conversation
    fetchMessages: async (conversationId) => {
        set({ isLoading: true, error: null });
        try {
            const res = await fetch(`/api/messages?conversationId=${conversationId}`);
            if (!res.ok) throw new Error('Failed to fetch messages');
            const data = await res.json();
            set({ messages: data.messages, isLoading: false });
        } catch (error) {
            console.error('Error fetching messages:', error);
            set({ error: 'Failed to load messages', isLoading: false });
        }
    },

    // Send a message (text and/or image)
    sendMessage: async (text, attachmentUrl) => {
        const { selectedConversation } = get();
        if (!selectedConversation) return;

        try {
            const res = await fetch('/api/messages/reply', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    conversationId: selectedConversation.id,
                    text: text || undefined,
                    attachmentUrl: attachmentUrl || undefined,
                }),
            });

            if (!res.ok) throw new Error('Failed to send message');

            const data = await res.json();
            const previewText = attachmentUrl ? '📷 รูปภาพ' : text?.substring(0, 100) || '';

            // Add message to state
            set((state) => ({
                messages: [...state.messages, data.message],
                // Update conversation preview
                conversations: state.conversations.map((c) =>
                    c.id === selectedConversation.id
                        ? {
                            ...c,
                            lastMessageAt: new Date().toISOString(),
                            lastMessagePreview: previewText,
                        }
                        : c
                ),
            }));
        } catch (error) {
            console.error('Error sending message:', error);
            throw error;
        }
    },

    // Handle incoming message from socket
    handleNewMessage: (data) => {
        const { selectedConversation, conversations, fetchConversations } = get();

        // Check if conversation exists in list
        const existingConversation = conversations.find(c => c.id === data.conversationId);

        if (existingConversation) {
            // Update existing conversation
            set((state) => {
                const updatedConversations = state.conversations.map((c) => {
                    if (c.id === data.conversationId) {
                        return {
                            ...c,
                            lastMessageAt: data.conversation.lastMessageAt || c.lastMessageAt,
                            lastMessagePreview: data.conversation.lastMessagePreview || c.lastMessagePreview,
                            unreadCount: selectedConversation?.id === c.id ? 0 : c.unreadCount + 1,
                        };
                    }
                    return c;
                });

                // Re-sort conversations by lastMessageAt
                updatedConversations.sort((a, b) =>
                    new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime()
                );

                return { conversations: updatedConversations };
            });
        } else {
            // New conversation - re-fetch to get full data
            console.log('[Store] New conversation detected, re-fetching list...');
            fetchConversations();
        }

        // Add message if currently viewing this conversation
        if (selectedConversation?.id === data.conversationId) {
            set((state) => ({
                messages: [...state.messages, data.message],
            }));
        }
    },

    // Handle message read receipt from socket
    handleMessageRead: (data) => {
        const { selectedConversation } = get();

        // Update messages if currently viewing this conversation
        if (selectedConversation?.id === data.conversationId) {
            set((state) => ({
                messages: state.messages.map((msg) =>
                    msg.senderType === 'user' && msg.status !== 'read'
                        ? { ...msg, status: 'read' as const }
                        : msg
                ),
            }));
            console.log('[Store] Marked messages as read in conversation:', data.conversationId);
        }
    },
}));

