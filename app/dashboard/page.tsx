'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useChatStore } from '@/hooks/useChatStore';
import { useSocket } from '@/hooks/useSocket';
import Sidebar from '@/components/layout/Sidebar';
import ConversationList from '@/components/chat/ConversationList';
import ChatWindow from '@/components/chat/ChatWindow';

type FilterType = 'all' | 'unread' | 'resolved';

/**
 * Dashboard Page - Modern Inbox (Mobile-First)
 */
export default function DashboardPage() {
    const searchParams = useSearchParams();
    const channelFilter = searchParams.get('channel'); // 'facebook' | 'line' | null

    const [filter, setFilter] = useState<FilterType>('all');
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [selectionMode, setSelectionMode] = useState(false);
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
    const [statusDropdownOpen, setStatusDropdownOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    const {
        fetchConversations,
        fetchChannels,
        selectedConversation,
        setSelectedConversation,
        conversations,
        channels,
        selectedChannelId,
        setSelectedChannelId,
        isLoading
    } = useChatStore();

    // Initialize socket connection
    useSocket();

    // Fetch channels and conversations on mount
    useEffect(() => {
        fetchChannels();
        fetchConversations();
    }, [fetchChannels, fetchConversations]);

    // Re-fetch conversations when channel filter changes
    useEffect(() => {
        fetchConversations(selectedChannelId);
    }, [selectedChannelId, fetchConversations]);

    // Filter by channel type first for header counts
    const channelConversations = channelFilter
        ? conversations.filter(c => c.channel?.type === channelFilter)
        : conversations;

    const unreadCount = channelConversations.filter(c => c.unreadCount > 0).length;
    const resolvedCount = channelConversations.filter(c => c.status === 'closed').length;

    // Filter conversations based on selected filter, channel, and search query
    const filteredConversations = conversations.filter(c => {
        // Filter by channel type (from sidebar selection)
        if (channelFilter && c.channel?.type !== channelFilter) return false;

        // Filter by status/type
        if (filter === 'unread' && c.unreadCount === 0) return false;
        if (filter === 'resolved' && c.status !== 'closed') return false;

        // Search filter
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            const name = c.customer.name?.toLowerCase() || '';
            const message = c.lastMessagePreview?.toLowerCase() || '';
            return name.includes(query) || message.includes(query);
        }

        return true;
    });

    // Mobile: go back to conversation list
    const handleBackToList = () => {
        setSelectedConversation(null);
    };

    // Toggle selection for a conversation
    const handleToggleSelect = (id: string) => {
        setSelectedIds(prev => {
            const newSet = new Set(prev);
            if (newSet.has(id)) {
                newSet.delete(id);
            } else {
                newSet.add(id);
            }
            return newSet;
        });
    };

    // Select/deselect all visible
    const handleToggleAll = () => {
        if (selectedIds.size === filteredConversations.length) {
            setSelectedIds(new Set());
        } else {
            setSelectedIds(new Set(filteredConversations.map(c => c.id)));
        }
    };

    // Bulk status change
    const handleBulkStatusChange = async (status: string, isUnread: boolean = false) => {
        if (selectedIds.size === 0) return;

        try {
            const res = await fetch('/api/conversations/bulk-status', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    conversationIds: Array.from(selectedIds),
                    status,
                    isUnread,
                }),
            });

            if (res.ok) {
                // Refresh conversations
                fetchConversations(selectedChannelId);
                // Clear selection
                setSelectedIds(new Set());
                setSelectionMode(false);
            }
        } catch (error) {
            console.error('Error updating status:', error);
        }
        setStatusDropdownOpen(false);
    };

    return (
        <div className="h-screen flex bg-gray-50">
            {/* Mobile Menu Overlay */}
            {mobileMenuOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-40 md:hidden"
                    onClick={() => setMobileMenuOpen(false)}
                />
            )}

            {/* Sidebar - Hidden on mobile, slide-out drawer when hamburger clicked */}
            <div className={`
                fixed md:relative inset-y-0 left-0 z-50 md:z-auto
                transform transition-transform duration-300 ease-in-out
                ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
                md:flex
            `}>
                <Sidebar unreadCount={unreadCount} />
            </div>

            {/* Conversation List - Full width on mobile, fixed width on desktop */}
            {/* Hide when conversation selected on mobile */}
            <aside className={`
                ${selectedConversation ? 'hidden md:flex' : 'flex'}
                w-full md:w-80 border-r border-gray-200 bg-white flex-col
            `}>
                {/* Mobile Header with menu */}
                <div className="h-16 flex items-center justify-between px-4 border-b border-gray-100">
                    <div className="flex items-center gap-3">
                        {/* Mobile menu button */}
                        <button
                            onClick={() => setMobileMenuOpen(true)}
                            className="md:hidden p-2 -ml-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                            </svg>
                        </button>
                        <div>
                            <h2 className="font-semibold text-gray-900">Conversations</h2>
                            <p className="text-xs text-gray-500">{conversations.length} total</p>
                        </div>
                    </div>
                    <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                        </svg>
                    </button>
                </div>

                {/* Search */}
                <div className="p-3 border-b border-gray-100">
                    <div className="relative">
                        <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                        <input
                            type="text"
                            placeholder="ค้นหาบทสนทนา..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 bg-gray-50 rounded-xl text-sm text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-500 focus:bg-white transition-all"
                        />
                    </div>
                </div>

                {/* Page Selector - Filter by channel type */}
                {(() => {
                    const filteredChannels = channelFilter
                        ? channels.filter(c => c.type === channelFilter)
                        : channels;

                    if (filteredChannels.length === 0) return null;

                    return (
                        <div className="px-3 py-2 border-b border-gray-100">
                            <select
                                value={selectedChannelId || ''}
                                onChange={(e) => setSelectedChannelId(e.target.value || null)}
                                className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-sm text-gray-900 font-medium focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent cursor-pointer"
                            >
                                <option value="">
                                    {channelFilter === 'line' ? '💬 LINE ทั้งหมด' : channelFilter === 'facebook' ? '👤 Facebook ทั้งหมด' : channelFilter === 'tiktok' ? '🎵 TikTok ทั้งหมด' : '📋 All Pages'}
                                </option>
                                {filteredChannels.map((channel) => (
                                    <option key={channel.id} value={channel.id}>
                                        {channel.type === 'facebook' ? '👤' : channel.type === 'tiktok' ? '🎵' : '💬'} {channel.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                    );
                })()}

                {/* Tabs and Bulk Actions */}
                <div className="border-b border-gray-100">
                    {/* Selection Mode Toggle */}
                    <div className="flex items-center gap-2 px-3 py-2">
                        <button
                            onClick={() => {
                                setSelectionMode(!selectionMode);
                                setSelectedIds(new Set());
                            }}
                            title="เลือกหลายรายการ"
                            className={`p-2 rounded-lg transition-colors ${selectionMode
                                ? 'bg-green-100 text-green-700'
                                : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'
                                }`}
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </button>

                        {selectionMode && (
                            <>
                                {/* Select All */}
                                <button
                                    onClick={handleToggleAll}
                                    className="flex items-center gap-2 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 rounded-lg"
                                >
                                    <div className={`w-4 h-4 rounded border-2 flex items-center justify-center ${selectedIds.size === filteredConversations.length && filteredConversations.length > 0
                                        ? 'bg-green-500 border-green-500'
                                        : 'border-gray-300'
                                        }`}>
                                        {selectedIds.size === filteredConversations.length && filteredConversations.length > 0 && (
                                            <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                            </svg>
                                        )}
                                    </div>
                                    <span>{selectedIds.size > 0 ? `เลือกแล้ว ${selectedIds.size}` : 'เลือกทั้งหมด'}</span>
                                </button>

                                {/* Status Dropdown */}
                                <div className="relative ml-auto">
                                    <button
                                        onClick={() => setStatusDropdownOpen(!statusDropdownOpen)}
                                        disabled={selectedIds.size === 0}
                                        className={`flex items-center gap-2 px-3 py-1.5 text-sm rounded-lg transition-colors ${selectedIds.size > 0
                                            ? 'bg-green-500 text-white hover:bg-green-600'
                                            : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                            }`}
                                    >
                                        เปลี่ยนสถานะ
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                        </svg>
                                    </button>

                                    {statusDropdownOpen && (
                                        <div className="absolute right-0 top-full mt-1 w-48 bg-white border border-gray-200 rounded-xl shadow-lg z-20">
                                            <button
                                                onClick={() => handleBulkStatusChange('closed')}
                                                className="w-full px-4 py-2.5 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                                            >
                                                <span className="w-2 h-2 rounded-full bg-green-500"></span>
                                                เสร็จแล้ว
                                            </button>
                                            <button
                                                onClick={() => handleBulkStatusChange('open', false)}
                                                className="w-full px-4 py-2.5 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                                            >
                                                <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                                                อ่านแล้ว
                                            </button>
                                            <button
                                                onClick={() => handleBulkStatusChange('open', true)}
                                                className="w-full px-4 py-2.5 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                                            >
                                                <span className="w-2 h-2 rounded-full border border-blue-500 bg-white"></span>
                                                ยังไม่อ่าน
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </>
                        )}
                    </div>

                    {/* Filter Tabs */}
                    <div className="flex">
                        <button
                            onClick={() => setFilter('all')}
                            className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${filter === 'all'
                                ? 'text-green-600 border-b-2 border-green-500 bg-green-50/50'
                                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                                }`}
                        >
                            {channelFilter === 'line' ? 'LINE' : channelFilter === 'facebook' ? 'Facebook' : 'ทั้งหมด'} ({channelConversations.length})
                        </button>
                        <button
                            onClick={() => setFilter('unread')}
                            className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${filter === 'unread'
                                ? 'text-blue-600 border-b-2 border-blue-500 bg-blue-50/50'
                                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                                }`}
                        >
                            ยังไม่อ่าน ({unreadCount})
                        </button>
                        <button
                            onClick={() => setFilter('resolved')}
                            className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${filter === 'resolved'
                                ? 'text-gray-700 border-b-2 border-gray-500 bg-gray-50'
                                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                                }`}
                        >
                            เสร็จแล้ว ({resolvedCount})
                        </button>
                    </div>
                </div>

                {/* Conversation List */}
                <ConversationList
                    conversations={filteredConversations}
                    selectionMode={selectionMode}
                    selectedIds={selectedIds}
                    onToggleSelect={handleToggleSelect}
                />
            </aside>

            {/* Chat Window - Full screen on mobile when conversation selected */}
            <main className={`
                ${selectedConversation ? 'flex' : 'hidden md:flex'}
                flex-1 flex-col bg-white
                fixed md:relative inset-0 z-40 md:z-auto
            `}>
                {selectedConversation ? (
                    <ChatWindow onBack={handleBackToList} />
                ) : (
                    <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-gray-50 to-white">
                        <div className="text-center max-w-md px-4">
                            <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-gray-100 to-gray-50 rounded-2xl flex items-center justify-center">
                                <svg className="w-10 h-10 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                                </svg>
                            </div>
                            <h3 className="text-xl font-semibold text-gray-900 mb-2">
                                Select a conversation
                            </h3>
                            <p className="text-gray-500 mb-6">
                                Choose a chat from the list to start messaging
                            </p>
                            {conversations.length === 0 && (
                                <Link
                                    href="/settings/integrations"
                                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-green-500 text-white rounded-xl hover:bg-green-600 transition-colors font-medium shadow-lg shadow-green-500/20"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                    </svg>
                                    Connect a channel
                                </Link>
                            )}
                        </div>
                    </div>
                )}
            </main>

            {/* Loading Overlay */}
            {isLoading && (
                <div className="fixed inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center z-50">
                    <div className="flex items-center gap-3 bg-white px-6 py-4 rounded-2xl shadow-xl">
                        <div className="w-6 h-6 border-3 border-green-500 border-t-transparent rounded-full animate-spin" />
                        <span className="text-gray-600 font-medium">Loading...</span>
                    </div>
                </div>
            )}
        </div>
    );
}

