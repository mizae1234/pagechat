'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import Sidebar from '@/components/layout/Sidebar';

interface Channel {
    id: string;
    type: 'facebook' | 'line' | 'tiktok' | 'instagram';
    name: string;
    pageId?: string;
    channelId?: string;
    isActive: boolean;
    connectedAt: string;
}

interface Integration {
    id: string;
    name: string;
    description: string;
    icon: React.ReactNode;
    color: string;
    link?: string;
    available: boolean;
    connected?: Channel[];
}

export default function IntegrationsPage() {
    const searchParams = useSearchParams();
    const [channels, setChannels] = useState<Channel[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
    const [showLineModal, setShowLineModal] = useState(false);
    // TikTok modal removed - now showing as 'Coming soon'

    useEffect(() => {
        fetchChannels();

        const success = searchParams.get('success');
        const error = searchParams.get('error');

        if (success === 'facebook_connected') {
            setMessage({ type: 'success', text: 'เชื่อมต่อ Facebook Page สำเร็จแล้ว!' });
        } else if (success === 'instagram_connected') {
            setMessage({ type: 'success', text: 'เชื่อมต่อ Instagram สำเร็จแล้ว!' });
        } else if (success === 'line_connected') {
            setMessage({ type: 'success', text: 'เชื่อมต่อ LINE OA สำเร็จแล้ว!' });
        } else if (success === 'tiktok_connected') {
            setMessage({ type: 'success', text: 'เชื่อมต่อ TikTok Chat สำเร็จแล้ว!' });
        } else if (error) {
            const errorMessages: Record<string, string> = {
                facebook_denied: 'คุณปฏิเสธการเชื่อมต่อ Facebook',
                instagram_denied: 'คุณปฏิเสธการเชื่อมต่อ Instagram',
                no_pages: 'ไม่พบ Facebook Page ในบัญชีของคุณ',
                no_instagram_accounts: 'ไม่พบ Instagram Business Account กรุณาเชื่อมต่อ Instagram กับ Facebook Page ก่อน',
                already_connected: 'บัญชีนี้เชื่อมต่อแล้ว',
                callback_failed: 'เกิดข้อผิดพลาดในการเชื่อมต่อ',
            };
            setMessage({ type: 'error', text: errorMessages[error] || 'เกิดข้อผิดพลาด' });
        }
    }, [searchParams]);

    const fetchChannels = async () => {
        try {
            const res = await fetch('/api/channels/list');
            if (res.ok) {
                const data = await res.json();
                setChannels(data.channels);
            }
        } catch (error) {
            console.error('Error fetching channels:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const connectFacebook = async () => {
        try {
            const res = await fetch('/api/channels/facebook/connect');
            if (res.ok) {
                const data = await res.json();
                window.location.href = data.authUrl;
            } else {
                setMessage({ type: 'error', text: 'Facebook App ยังไม่ได้ตั้งค่า กรุณาติดต่อผู้ดูแลระบบ' });
            }
        } catch (error) {
            setMessage({ type: 'error', text: 'เกิดข้อผิดพลาดในการเชื่อมต่อ' });
        }
    };

    const disconnectChannel = async (channelId: string, channelName: string) => {
        if (!confirm(`ยืนยันยกเลิกการเชื่อมต่อ "${channelName}"? ข้อมูลการสนทนาทั้งหมดจะถูกลบ`)) {
            return;
        }

        try {
            const res = await fetch(`/api/channels/${channelId}`, {
                method: 'DELETE',
            });

            if (res.ok) {
                setMessage({ type: 'success', text: `ยกเลิกการเชื่อมต่อ ${channelName} สำเร็จแล้ว` });
                fetchChannels();
            } else {
                throw new Error('Failed to disconnect');
            }
        } catch (error) {
            setMessage({ type: 'error', text: 'เกิดข้อผิดพลาดในการยกเลิกเชื่อมต่อ' });
        }
    };

    const integrations: Integration[] = [
        {
            id: 'facebook',
            name: 'Facebook',
            description: 'ตอบแชท Facebook Messenger และ Comment จาก Inbox',
            icon: (
                <svg className="w-7 h-7 text-white" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
            ),
            color: 'bg-blue-500',
            link: 'business.facebook.com',
            available: true,
            connected: channels.filter(c => c.type === 'facebook'),
        },
        {
            id: 'instagram',
            name: 'Instagram',
            description: 'ตอบแชท Instagram DM และ Comment จาก Inbox',
            icon: (
                <svg className="w-7 h-7 text-white" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
                </svg>
            ),
            color: 'bg-gradient-to-br from-purple-500 via-pink-500 to-orange-400',
            link: 'business.facebook.com',
            available: false,
        },
        {
            id: 'line',
            name: 'LINE Official Account',
            description: 'เชื่อมต่อ LINE OA เพื่อจัดการสนทนาและส่ง Broadcast',
            icon: (
                <svg className="w-7 h-7 text-white" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M19.365 9.863c.349 0 .63.285.63.631 0 .345-.281.63-.63.63H17.61v1.125h1.755c.349 0 .63.283.63.63 0 .344-.281.629-.63.629h-2.386c-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63h2.386c.346 0 .627.285.627.63 0 .349-.281.63-.63.63H17.61v1.125h1.755z" />
                </svg>
            ),
            color: 'bg-green-500',
            link: 'manager.line.biz',
            available: true,
            connected: channels.filter(c => c.type === 'line'),
        },
        {
            id: 'tiktok',
            name: 'TikTok Chat',
            description: 'ตอบแชท TikTok Shop และ Business Message',
            icon: (
                <svg className="w-7 h-7 text-white" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
                </svg>
            ),
            color: 'bg-black',
            link: 'business.tiktok.com',
            available: false,
        },
    ];

    const connectInstagram = async () => {
        try {
            const res = await fetch('/api/channels/instagram/connect');
            if (res.ok) {
                const data = await res.json();
                window.location.href = data.authUrl;
            } else {
                setMessage({ type: 'error', text: 'Instagram/Facebook App ยังไม่ได้ตั้งค่า กรุณาติดต่อผู้ดูแลระบบ' });
            }
        } catch (error) {
            setMessage({ type: 'error', text: 'เกิดข้อผิดพลาดในการเชื่อมต่อ' });
        }
    };

    const handleConnect = (integrationId: string) => {
        if (integrationId === 'facebook') {
            connectFacebook();
        } else if (integrationId === 'instagram') {
            connectInstagram();
        } else if (integrationId === 'line') {
            setShowLineModal(true);
        }
    };

    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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
                <Sidebar />
            </div>

            {/* Main Content */}
            <main className="flex-1 overflow-y-auto">
                {/* Mobile Header */}
                <div className="md:hidden h-14 flex items-center gap-3 px-4 bg-white border-b border-gray-200 sticky top-0 z-10">
                    <button
                        onClick={() => setMobileMenuOpen(true)}
                        className="p-2 -ml-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                        </svg>
                    </button>
                    <h1 className="font-semibold text-gray-900">Integrations</h1>
                </div>

                <div className="max-w-4xl mx-auto px-4 md:px-8 py-6 md:py-8">
                    {/* Header - Hidden on mobile (shown in mobile header above) */}
                    <div className="mb-8 hidden md:block">
                        <h1 className="text-2xl font-bold text-gray-900">Integrations</h1>
                        <p className="text-gray-500 mt-1">เชื่อมต่อช่องทางแชทเพื่อรับข้อความจากลูกค้า</p>
                    </div>

                    {/* Success/Error Message */}
                    {message && (
                        <div className={`mb-6 p-4 rounded-xl flex items-center gap-3 ${message.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'
                            }`}>
                            {message.type === 'success' ? (
                                <svg className="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                </svg>
                            ) : (
                                <svg className="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                                </svg>
                            )}
                            <span className="flex-1">{message.text}</span>
                            <button onClick={() => setMessage(null)} className="p-1 hover:bg-black/5 rounded">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                    )}

                    {/* Integration Cards */}
                    <div className="grid gap-4">
                        {integrations.map((integration) => (
                            <div
                                key={integration.id}
                                className={`bg-white rounded-2xl border border-gray-100 p-6 hover:shadow-lg hover:border-gray-200 transition-all ${!integration.available ? 'opacity-60' : ''
                                    }`}
                            >
                                <div className="flex items-start gap-4">
                                    <div className={`w-14 h-14 ${integration.color} rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg`}>
                                        {integration.icon}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-3">
                                            <h3 className="font-semibold text-gray-900 text-lg">{integration.name}</h3>
                                            {integration.connected && integration.connected.length > 0 && (
                                                <span className="px-2.5 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-full">
                                                    {integration.connected.length} connected
                                                </span>
                                            )}
                                        </div>
                                        {integration.link && (
                                            <a
                                                href={`https://${integration.link}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-sm text-gray-400 hover:text-blue-500 flex items-center gap-1 mt-0.5"
                                            >
                                                {integration.link}
                                                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                                </svg>
                                            </a>
                                        )}
                                        <p className="text-sm text-gray-500 mt-2">{integration.description}</p>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        {integration.available ? (
                                            <button
                                                onClick={() => handleConnect(integration.id)}
                                                className="px-4 py-2 bg-gray-900 text-white rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors flex items-center gap-2"
                                            >
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                                </svg>
                                                Connect
                                            </button>
                                        ) : (
                                            <span className="px-4 py-2 text-sm text-gray-400 font-medium">Coming soon</span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Connected Channels */}
                    {channels.length > 0 && (
                        <div className="mt-8">
                            <h2 className="text-lg font-semibold text-gray-900 mb-4">Connected Channels</h2>
                            <div className="bg-white rounded-2xl border border-gray-100 divide-y divide-gray-100">
                                {channels.map((channel) => (
                                    <div key={channel.id} className="p-4 flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${channel.type === 'facebook' ? 'bg-blue-100' :
                                                channel.type === 'instagram' ? 'bg-gradient-to-br from-purple-100 via-pink-100 to-orange-100' :
                                                    channel.type === 'line' ? 'bg-green-100' : 'bg-gray-100'
                                                }`}>
                                                {channel.type === 'facebook' ? (
                                                    <svg className="w-5 h-5 text-blue-600" fill="currentColor" viewBox="0 0 24 24">
                                                        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                                                    </svg>
                                                ) : channel.type === 'instagram' ? (
                                                    <svg className="w-5 h-5 text-pink-600" fill="currentColor" viewBox="0 0 24 24">
                                                        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
                                                    </svg>
                                                ) : (
                                                    <svg className="w-5 h-5 text-green-600" fill="currentColor" viewBox="0 0 24 24">
                                                        <path d="M19.365 9.863c.349 0 .63.285.63.631 0 .345-.281.63-.63.63H17.61v1.125h1.755c.349 0 .63.283.63.63 0 .344-.281.629-.63.629h-2.386c-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63h2.386c.346 0 .627.285.627.63 0 .349-.281.63-.63.63H17.61v1.125h1.755z" />
                                                    </svg>
                                                )}
                                            </div>
                                            <div>
                                                <p className="font-medium text-gray-900">{channel.name}</p>
                                                <p className="text-sm text-gray-500">
                                                    {channel.type === 'facebook' ? 'Facebook Page' :
                                                        channel.type === 'instagram' ? 'Instagram Account' :
                                                            channel.type === 'line' ? 'LINE OA' : 'Channel'} •
                                                    Connected {new Date(channel.connectedAt).toLocaleDateString('th-TH')}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className={`px-2.5 py-1 text-xs font-medium rounded-full ${channel.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                                                }`}>
                                                {channel.isActive ? 'Active' : 'Inactive'}
                                            </span>
                                            <button
                                                onClick={() => disconnectChannel(channel.id, channel.name)}
                                                className="px-3 py-1.5 text-xs font-medium text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                                            >
                                                Disconnect
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* TikTok Connection - Coming Soon */}
                </div>
            </main>

            {/* LINE Connection Modal */}
            {showLineModal && (
                <LineConnectionModal
                    onClose={() => setShowLineModal(false)}
                    onSuccess={() => {
                        setShowLineModal(false);
                        fetchChannels();
                        setMessage({ type: 'success', text: 'เชื่อมต่อ LINE OA สำเร็จแล้ว!' });
                    }}
                />
            )}
        </div>
    );
}

// LINE Connection Modal Component
function LineConnectionModal({
    onClose,
    onSuccess,
}: {
    onClose: () => void;
    onSuccess: () => void;
}) {
    const [channelSecret, setChannelSecret] = useState('');
    const [accessToken, setAccessToken] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        try {
            const res = await fetch('/api/channels/connect', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    type: 'line',
                    name: 'LINE Official Account',
                    accessToken,
                    channelSecret,
                }),
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || 'Failed to connect channel');
            }

            onSuccess();
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-gray-900">Connect LINE OA</h2>
                    <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Info List */}
                <ul className="space-y-2 mb-6 text-sm text-gray-600">
                    <li className="flex items-start gap-2">
                        <span className="text-gray-400 mt-0.5">•</span>
                        <span>You need to have Administrator role on LINE OA</span>
                    </li>
                    <li className="flex items-start gap-2">
                        <span className="text-gray-400 mt-0.5">•</span>
                        <span>Only new messages will appear after integration</span>
                    </li>
                    <li className="flex items-start gap-2">
                        <span className="text-gray-400 mt-0.5">•</span>
                        <span>Messages sent from LINE app won't appear here</span>
                    </li>
                </ul>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-900 mb-2">
                            Channel Secret
                        </label>
                        <input
                            type="text"
                            value={channelSecret}
                            onChange={(e) => setChannelSecret(e.target.value)}
                            placeholder="e.g. 72f1326a64128be274638ec327"
                            className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-900 mb-2">
                            Channel Access Token (long-lived)
                        </label>
                        <input
                            type="text"
                            value={accessToken}
                            onChange={(e) => setAccessToken(e.target.value)}
                            placeholder="Paste your access token"
                            className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all"
                            required
                        />
                    </div>

                    {error && (
                        <p className="text-sm text-red-600 bg-red-50 p-3 rounded-xl">{error}</p>
                    )}

                    {/* Actions */}
                    <div className="flex items-center justify-between pt-4">
                        <a
                            href="https://developers.line.biz/console/"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1"
                        >
                            View instructions
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                            </svg>
                        </a>
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="px-6 py-2.5 bg-gray-900 text-white rounded-xl text-sm font-medium hover:bg-gray-800 disabled:opacity-50 transition-colors"
                        >
                            {isLoading ? 'Connecting...' : 'Connect'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
