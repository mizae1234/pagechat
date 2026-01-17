'use client';

import { useChatStore, Conversation } from '@/hooks/useChatStore';
import { formatDistanceToNow } from '@/lib/utils';

interface ConversationListProps {
    conversations?: Conversation[];
    selectionMode?: boolean;
    selectedIds?: Set<string>;
    onToggleSelect?: (id: string) => void;
}

/**
 * Conversation List Component
 * Shows all conversations with customer info and last message preview
 */
export default function ConversationList({
    conversations: propConversations,
    selectionMode = false,
    selectedIds,
    onToggleSelect,
}: ConversationListProps) {
    const {
        conversations: storeConversations,
        selectedConversation,
        selectConversation,
        isLoading
    } = useChatStore();

    // Use prop conversations if provided, else use store
    const conversations = propConversations ?? storeConversations;

    if (isLoading && conversations.length === 0) {
        return (
            <div className="flex-1 flex items-center justify-center">
                <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    if (conversations.length === 0) {
        return (
            <div className="flex-1 flex items-center justify-center p-4">
                <div className="text-center">
                    <div className="w-12 h-12 mx-auto mb-3 bg-gray-100 rounded-full flex items-center justify-center">
                        <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                        </svg>
                    </div>
                    <p className="text-sm text-gray-500">ยังไม่มีการสนทนา</p>
                </div>
            </div>
        );
    }

    return (
        <div className="flex-1 overflow-y-auto bg-white">
            {conversations.map((conversation) => {
                const isUnread = conversation.unreadCount > 0;
                const isSelected = selectedConversation?.id === conversation.id;
                const isChecked = selectedIds?.has(conversation.id) ?? false;

                const handleClick = () => {
                    if (selectionMode && onToggleSelect) {
                        onToggleSelect(conversation.id);
                    } else {
                        selectConversation(conversation);
                    }
                };

                return (
                    <button
                        key={conversation.id}
                        onClick={handleClick}
                        className={`w-full p-4 flex items-start gap-3 transition-colors border-b border-gray-100 text-left
                        ${isSelected && !selectionMode ? 'bg-green-50 border-l-4 border-l-green-500' : 'hover:bg-gray-50'}
                        ${isUnread && !isSelected ? 'bg-blue-50/50' : ''}
                        ${isChecked ? 'bg-green-50' : ''}
                    `}
                    >
                        {/* Checkbox */}
                        {selectionMode && (
                            <div className="flex-shrink-0 pt-1">
                                <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors
                                    ${isChecked ? 'bg-green-500 border-green-500' : 'border-gray-300 bg-white'}
                                `}>
                                    {isChecked && (
                                        <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                        </svg>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Avatar */}
                        <div className="relative flex-shrink-0">
                            {conversation.customer.avatar ? (
                                <img
                                    src={conversation.customer.avatar}
                                    alt={conversation.customer.name || 'Customer'}
                                    className="w-12 h-12 rounded-full object-cover"
                                />
                            ) : (
                                <div className={`w-12 h-12 rounded-full flex items-center justify-center ${isUnread ? 'bg-blue-100' : 'bg-gray-200'}`}>
                                    <span className={`font-medium ${isUnread ? 'text-blue-700' : 'text-gray-600'}`}>
                                        {conversation.customer.name?.charAt(0) || '?'}
                                    </span>
                                </div>
                            )}
                            {/* Platform Badge */}
                            <div className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center ${conversation.channel.type === 'facebook' ? 'badge-facebook' : 'badge-line'
                                }`}>
                                {conversation.channel.type === 'facebook' ? (
                                    <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 24 24">
                                        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                                    </svg>
                                ) : (
                                    <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 24 24">
                                        <path d="M19.365 9.863c.349 0 .63.285.63.631 0 .345-.281.63-.63.63H17.61v1.125h1.755c.349 0 .63.283.63.63 0 .344-.281.629-.63.629h-2.386c-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63h2.386c.346 0 .627.285.627.63 0 .349-.281.63-.63.63H17.61v1.125h1.755z" />
                                    </svg>
                                )}
                            </div>
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between mb-0.5">
                                <span className={`truncate text-sm ${isUnread ? 'font-bold text-gray-900' : 'font-medium text-gray-700'}`}>
                                    {conversation.customer.name || 'ไม่ระบุชื่อ'}
                                </span>
                                <span className={`text-xs whitespace-nowrap ml-2 ${isUnread ? 'text-blue-600 font-medium' : 'text-gray-400'}`}>
                                    {formatDistanceToNow(new Date(conversation.lastMessageAt))}
                                </span>
                            </div>

                            {/* Page Name Badge */}
                            <div className="flex items-center gap-1 mb-1">
                                <span className={`text-[10px] px-1.5 py-0.5 rounded-full border ${conversation.channel.type === 'facebook'
                                    ? 'bg-blue-50 text-blue-600 border-blue-100'
                                    : 'bg-green-50 text-green-600 border-green-100'
                                    }`}>
                                    {conversation.channel.type === 'facebook' ? 'FB' : 'LINE'}:{conversation.channel.name}
                                </span>
                            </div>

                            <p className={`text-sm truncate ${isUnread ? 'text-gray-800 font-medium' : 'text-gray-500'}`}>
                                {conversation.lastMessagePreview || 'ไม่มีข้อความ'}
                            </p>
                        </div>

                        {/* Unread Badge */}
                        {isUnread && !selectionMode && (
                            <div className="flex-shrink-0">
                                <span className="inline-flex items-center justify-center min-w-[22px] h-[22px] px-1.5 text-xs font-bold text-white bg-blue-500 rounded-full shadow-sm">
                                    {conversation.unreadCount > 9 ? '9+' : conversation.unreadCount}
                                </span>
                            </div>
                        )}
                    </button>
                );
            })}
        </div>
    );
}

