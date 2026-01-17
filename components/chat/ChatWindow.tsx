'use client';

import { useEffect, useRef } from 'react';
import { useChatStore } from '@/hooks/useChatStore';
import MessageBubble from './MessageBubble';
import MessageEditor from './MessageEditor';

interface ChatWindowProps {
    onBack?: () => void;
}

/**
 * Chat Window Component
 * Shows messages for the selected conversation
 */
export default function ChatWindow({ onBack }: ChatWindowProps) {
    const {
        selectedConversation,
        messages,
        fetchMessages,
        isLoading
    } = useChatStore();

    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Fetch messages when conversation changes
    useEffect(() => {
        if (selectedConversation) {
            fetchMessages(selectedConversation.id);
        }
    }, [selectedConversation, fetchMessages]);

    // Scroll to bottom when messages change
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    if (!selectedConversation) {
        return null;
    }

    return (
        <div className="flex-1 flex flex-col bg-white h-full overflow-hidden">
            {/* Header - Fixed */}
            <div className="h-16 border-b border-gray-200 flex items-center px-4 gap-3 flex-shrink-0 bg-white">
                {/* Mobile Back Button */}
                {onBack && (
                    <button
                        onClick={onBack}
                        className="md:hidden p-2 -ml-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                    </button>
                )}

                {/* Customer Avatar */}
                {selectedConversation.customer.avatar ? (
                    <img
                        src={selectedConversation.customer.avatar}
                        alt={selectedConversation.customer.name || 'Customer'}
                        className="w-10 h-10 rounded-full object-cover"
                    />
                ) : (
                    <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                        <span className="text-gray-600 font-medium">
                            {selectedConversation.customer.name?.charAt(0) || '?'}
                        </span>
                    </div>
                )}

                {/* Customer Info */}
                <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900 truncate">
                        {selectedConversation.customer.name || 'ไม่ระบุชื่อ'}
                    </h3>
                    <div className="flex items-center gap-2">
                        <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full ${selectedConversation.channel.type === 'facebook'
                            ? 'bg-blue-100 text-blue-700'
                            : 'bg-green-100 text-green-700'
                            }`}>
                            {selectedConversation.channel.type === 'facebook' ? 'Facebook' : 'LINE'}
                        </span>
                        <span className="text-xs text-gray-500 hidden sm:inline">
                            {selectedConversation.channel.name}
                        </span>
                    </div>
                </div>

                {/* Actions */}
                <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                    </svg>
                </button>
            </div>

            {/* Messages - Scrollable */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
                {isLoading ? (
                    <div className="flex items-center justify-center h-full">
                        <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                    </div>
                ) : messages.length === 0 ? (
                    <div className="flex items-center justify-center h-full">
                        <p className="text-gray-500">ยังไม่มีข้อความ</p>
                    </div>
                ) : (
                    messages.map((message) => (
                        <MessageBubble key={message.id} message={message} />
                    ))
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Message Editor */}
            <MessageEditor />
        </div>
    );
}

