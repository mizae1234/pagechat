'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { useState, useEffect } from 'react';

interface SidebarProps {
    unreadCount?: number; // Optional prop, will use fetched data if not provided
}

interface ConversationData {
    id: string;
    unreadCount: number;
    channel: {
        type: 'facebook' | 'line' | 'tiktok';
    };
}

export default function Sidebar({ unreadCount: propUnreadCount }: SidebarProps) {
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const [user, setUser] = useState<{ name: string } | null>(null);
    const [showUserMenu, setShowUserMenu] = useState(false);
    const [conversations, setConversations] = useState<ConversationData[]>([]);

    // Fetch user info
    useEffect(() => {
        fetch('/api/auth/me')
            .then(res => res.json())
            .then(data => {
                if (data.user) setUser(data.user);
            });
    }, []);

    // Fetch conversations for unread counts
    useEffect(() => {
        const fetchConversations = async () => {
            try {
                const res = await fetch('/api/conversations');
                if (res.ok) {
                    const data = await res.json();
                    setConversations(data.conversations || []);
                }
            } catch (error) {
                console.error('Error fetching conversations:', error);
            }
        };

        fetchConversations();

        // Refresh every 30 seconds
        const interval = setInterval(fetchConversations, 30000);
        return () => clearInterval(interval);
    }, []);

    // Compute unread counts per channel type
    const totalUnread = conversations.filter(c => c.unreadCount > 0).length;
    const facebookUnread = conversations.filter(c => c.unreadCount > 0 && c.channel?.type === 'facebook').length;
    const lineUnread = conversations.filter(c => c.unreadCount > 0 && c.channel?.type === 'line').length;
    const tiktokUnread = conversations.filter(c => c.unreadCount > 0 && c.channel?.type === 'tiktok').length;

    // Use prop if provided, otherwise use computed value
    const unreadCount = propUnreadCount !== undefined ? propUnreadCount : totalUnread;

    // Check if channel filter is active
    const currentChannel = searchParams.get('channel');

    const isActive = (path: string, channel?: string) => {
        if (channel) {
            return pathname === '/dashboard' && currentChannel === channel;
        }
        return pathname === path && !currentChannel;
    };

    const menuItems = [
        {
            section: 'Inbox',
            items: [
                {
                    name: 'ทั้งหมด',
                    path: '/dashboard',
                    icon: (
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                        </svg>
                    ),
                    badge: unreadCount,
                },
                {
                    name: 'Facebook',
                    path: '/dashboard?channel=facebook',
                    channel: 'facebook',
                    indent: true,
                    icon: (
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                        </svg>
                    ),
                    badge: facebookUnread,
                    color: 'text-blue-600',
                },
                {
                    name: 'LINE',
                    path: '/dashboard?channel=line',
                    channel: 'line',
                    indent: true,
                    icon: (
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M19.365 9.863c.349 0 .63.285.63.631 0 .345-.281.63-.63.63H17.61v1.125h1.755c.349 0 .63.283.63.63 0 .344-.281.629-.63.629h-2.386c-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63h2.386c.346 0 .627.285.627.63 0 .349-.281.63-.63.63H17.61v1.125h1.755zm-3.855 3.016c0 .27-.174.51-.432.596-.064.021-.133.031-.199.031-.211 0-.391-.09-.51-.25l-2.443-3.317v2.94c0 .344-.279.629-.631.629-.346 0-.626-.285-.626-.629V8.108c0-.27.173-.51.43-.595.06-.023.136-.033.194-.033.195 0 .375.104.495.254l2.462 3.33V8.108c0-.345.282-.63.63-.63.345 0 .63.285.63.63v4.771zm-5.741 0c0 .344-.282.629-.631.629-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63.346 0 .628.285.628.63v4.771zm-2.466.629H4.917c-.345 0-.63-.285-.63-.629V8.108c0-.345.285-.63.63-.63.348 0 .63.285.63.63v4.141h1.756c.348 0 .629.283.629.63 0 .344-.282.629-.629.629M24 10.314C24 4.943 18.615.572 12 .572S0 4.943 0 10.314c0 4.811 4.27 8.842 10.035 9.608.391.082.923.258 1.058.59.12.301.079.766.038 1.08l-.164 1.02c-.045.301-.24 1.186 1.049.645 1.291-.539 6.916-4.078 9.436-6.975C23.176 14.393 24 12.458 24 10.314" />
                        </svg>
                    ),
                    badge: lineUnread,
                    color: 'text-green-500',
                },
                {
                    name: 'TikTok',
                    path: '/dashboard?channel=tiktok',
                    channel: 'tiktok',
                    indent: true,
                    icon: (
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
                        </svg>
                    ),
                    badge: tiktokUnread,
                    color: 'text-black',
                },
            ],
        },
        {
            section: 'Workspace',
            items: [
                {
                    name: 'Integrations',
                    path: '/settings/integrations',
                    icon: (
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                        </svg>
                    ),
                },
            ],
        },
    ];

    return (
        <aside className="w-64 bg-gray-50 border-r border-gray-200 flex flex-col h-full">
            {/* Logo */}
            <div className="h-16 flex items-center px-5 border-b border-gray-100">
                <Link href="/dashboard" className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-gradient-to-br from-green-400 to-green-500 rounded-xl flex items-center justify-center shadow-lg shadow-green-500/20">
                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                        </svg>
                    </div>
                    <span className="font-bold text-gray-900 text-lg">PageChat</span>
                </Link>
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-3 py-4 overflow-y-auto">
                {menuItems.map((section, idx) => (
                    <div key={section.section} className={idx > 0 ? 'mt-6' : ''}>
                        <p className="px-3 mb-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                            {section.section}
                        </p>
                        <div className="space-y-1">
                            {section.items.map((item) => (
                                <Link
                                    key={item.path}
                                    href={item.path}
                                    className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${(item as any).indent ? 'ml-4 text-sm' : ''} ${isActive(item.path, (item as any).channel)
                                        ? 'bg-green-100 text-green-700 font-semibold border-l-4 border-green-500'
                                        : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                                        }`}
                                >
                                    <div className={`relative ${(item as any).color || ''}`}>
                                        {item.icon}
                                        {(item as any).badge > 0 && (
                                            <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-medium">
                                                {(item as any).badge > 9 ? '9+' : (item as any).badge}
                                            </span>
                                        )}
                                    </div>
                                    <span className="font-medium">{item.name}</span>
                                </Link>
                            ))}
                        </div>
                    </div>
                ))}
            </nav>

            {/* User Section */}
            <div className="p-3 border-t border-gray-100">
                <div
                    className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                    onClick={() => setShowUserMenu(!showUserMenu)}
                >
                    <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-medium text-sm">
                        {user?.name?.[0]?.toUpperCase() || 'U'}
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">{user?.name || 'User'}</p>
                        <p className="text-xs text-gray-400">Online</p>
                    </div>
                    <svg className={`w-4 h-4 text-gray-400 transition-transform ${showUserMenu ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                </div>

                {showUserMenu && (
                    <div className="mt-2 bg-white border border-gray-100 rounded-lg shadow-lg overflow-hidden">
                        <Link href="/settings" className="block px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50">
                            Profile Settings
                        </Link>
                        <button
                            onClick={() => {
                                fetch('/api/auth/logout', { method: 'POST' })
                                    .then(() => window.location.href = '/login');
                            }}
                            className="w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50"
                        >
                            Logout
                        </button>
                    </div>
                )}
            </div>
        </aside>
    );
}
