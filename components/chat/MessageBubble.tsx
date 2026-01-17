'use client';

import { formatTime } from '@/lib/utils';

interface Message {
    id: string;
    senderType: 'user' | 'customer';
    senderId?: string;
    messageText?: string;
    messageType: string;
    attachments?: unknown;
    createdAt: string;
    status?: 'sent' | 'delivered' | 'read';
}

interface MessageBubbleProps {
    message: Message;
}

/**
 * Status Checkmarks Component
 */
function MessageStatus({ status }: { status?: string }) {
    if (!status) {
        // Default to single check for sent
        return <span className="text-gray-400">✓</span>;
    }

    switch (status) {
        case 'read':
            // Blue double check - customer read the message
            return <span className="text-blue-500 font-medium">✓✓</span>;
        case 'delivered':
            // Gray double check - delivered but not read
            return <span className="text-gray-400">✓✓</span>;
        case 'sent':
        default:
            // Single check - sent
            return <span className="text-gray-400">✓</span>;
    }
}

/**
 * Message Bubble Component
 * Renders a single message with appropriate styling based on sender
 */
export default function MessageBubble({ message }: MessageBubbleProps) {
    const isUser = message.senderType === 'user';

    return (
        <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} message-animate`}>
            <div className={`max-w-[70%] ${isUser ? 'order-2' : 'order-1'}`}>
                {/* Bubble */}
                <div
                    className={`px-4 py-2.5 rounded-2xl ${isUser
                        ? 'bg-primary-500 text-white rounded-br-md'
                        : 'bg-white text-gray-900 rounded-bl-md shadow-sm border border-gray-100'
                        }`}
                >
                    {message.messageType === 'text' && message.messageText ? (
                        <p className="text-sm whitespace-pre-wrap break-words">
                            {message.messageText}
                        </p>
                    ) : message.messageType === 'image' ? (
                        <div className="space-y-2">
                            <div className="w-48 h-48 bg-gray-100 rounded-lg flex items-center justify-center">
                                <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                            </div>
                            {message.messageText && (
                                <p className="text-sm">{message.messageText}</p>
                            )}
                        </div>
                    ) : message.messageType === 'sticker' ? (
                        <div className="w-24 h-24 flex items-center justify-center">
                            <span className="text-4xl">😊</span>
                        </div>
                    ) : (
                        <p className="text-sm italic opacity-70">
                            [{message.messageType}]
                        </p>
                    )}
                </div>

                {/* Time and Status */}
                <p className={`text-xs text-gray-400 mt-1 flex items-center gap-1 ${isUser ? 'justify-end' : 'justify-start'}`}>
                    <span>{formatTime(new Date(message.createdAt))}</span>
                    {isUser && <MessageStatus status={message.status} />}
                </p>
            </div>
        </div>
    );
}

