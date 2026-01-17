'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import Header from '@/components/layout/Header';

interface Channel {
    id: string;
    type: 'facebook' | 'line';
    name: string;
    pageId?: string;
    channelId?: string;
    isActive: boolean;
    connectedAt: string;
    _count?: { conversations: number };
}

export default function SettingsPage() {
    const searchParams = useSearchParams();
    const [channels, setChannels] = useState<Channel[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showConnectModal, setShowConnectModal] = useState(false);
    const [connectType, setConnectType] = useState<'facebook' | 'line' | 'instagram' | null>(null);
    const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    useEffect(() => {
        fetchChannels();

        // Check URL params for success/error messages
        const success = searchParams.get('success');
        const error = searchParams.get('error');

        if (success === 'facebook_connected') {
            setMessage({ type: 'success', text: 'เชื่อมต่อ Facebook Page สำเร็จแล้ว!' });
        } else if (error) {
            const errorMessages: Record<string, string> = {
                facebook_denied: 'คุณปฏิเสธการเชื่อมต่อ Facebook',
                no_pages: 'ไม่พบ Facebook Page ในบัญชีของคุณ',
                already_connected: 'Page นี้เชื่อมต่อแล้ว',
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
                // Redirect to Facebook OAuth
                window.location.href = data.authUrl;
            } else {
                setMessage({ type: 'error', text: 'Facebook App ยังไม่ได้ตั้งค่า กรุณาติดต่อผู้ดูแลระบบ' });
            }
        } catch (error) {
            console.error('Error connecting Facebook:', error);
            setMessage({ type: 'error', text: 'เกิดข้อผิดพลาดในการเชื่อมต่อ' });
        }
    };

    const openConnectModal = (type: 'facebook' | 'line' | 'instagram') => {
        if (type === 'facebook') {
            connectFacebook();
            return;
        }
        setConnectType(type);
        setShowConnectModal(true);
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <Header />

            <main className="max-w-4xl mx-auto py-8 px-4">
                {/* Page Title */}
                <div className="mb-8">
                    <h1 className="text-2xl font-bold text-gray-900">ตั้งค่า</h1>
                    <p className="text-gray-500 mt-1">เชื่อมต่อช่องทางแชทและจัดการ workspace</p>
                </div>

                {/* Success/Error Message */}
                {message && (
                    <div className={`mb-6 p-4 rounded-xl flex items-center gap-3 ${message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
                        }`}>
                        {message.type === 'success' ? (
                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                            </svg>
                        ) : (
                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                            </svg>
                        )}
                        <span>{message.text}</span>
                        <button onClick={() => setMessage(null)} className="ml-auto">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                )}

                {/* Connected Channels */}
                <section className="bg-white rounded-2xl shadow-soft p-6 mb-6">
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h2 className="text-lg font-semibold text-gray-900">ช่องทางที่เชื่อมต่อแล้ว</h2>
                            <p className="text-sm text-gray-500">ช่องทางที่รับข้อความจากลูกค้า</p>
                        </div>
                    </div>

                    {isLoading ? (
                        <div className="flex justify-center py-8">
                            <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                        </div>
                    ) : channels.length > 0 ? (
                        <div className="space-y-3">
                            {channels.map((channel) => (
                                <div
                                    key={channel.id}
                                    className="flex items-center justify-between p-4 bg-gray-50 rounded-xl"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${channel.type === 'facebook' ? 'bg-blue-100' : 'bg-green-100'
                                            }`}>
                                            {channel.type === 'facebook' ? (
                                                <svg className="w-5 h-5 text-blue-600" fill="currentColor" viewBox="0 0 24 24">
                                                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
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
                                                {channel.type === 'facebook' ? 'Facebook Page' : 'LINE Official Account'}
                                                {channel._count && ` • ${channel._count.conversations} การสนทนา`}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className={`px-2 py-1 text-xs rounded-full ${channel.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                                            }`}>
                                            {channel.isActive ? 'เชื่อมต่อแล้ว' : 'ไม่ได้ใช้งาน'}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-8">
                            <p className="text-gray-500">ยังไม่มีช่องทางที่เชื่อมต่อ</p>
                        </div>
                    )}
                </section>

                {/* Add Channel */}
                <section className="bg-white rounded-2xl shadow-soft p-6">
                    <h2 className="text-lg font-semibold text-gray-900 mb-6">เพิ่มช่องทางใหม่</h2>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {/* Facebook */}
                        <button
                            onClick={() => openConnectModal('facebook')}
                            className="p-6 border-2 border-dashed border-gray-200 rounded-xl hover:border-blue-300 hover:bg-blue-50/50 transition-all group"
                        >
                            <div className="w-12 h-12 mx-auto mb-3 bg-blue-100 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                                <svg className="w-6 h-6 text-blue-600" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                                </svg>
                            </div>
                            <p className="font-medium text-gray-900">Facebook Page</p>
                            <p className="text-sm text-gray-500 mt-1">เชื่อมต่อ Messenger</p>
                        </button>

                        {/* LINE */}
                        <button
                            onClick={() => openConnectModal('line')}
                            className="p-6 border-2 border-dashed border-gray-200 rounded-xl hover:border-green-300 hover:bg-green-50/50 transition-all group"
                        >
                            <div className="w-12 h-12 mx-auto mb-3 bg-green-100 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                                <svg className="w-6 h-6 text-green-600" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M19.365 9.863c.349 0 .63.285.63.631 0 .345-.281.63-.63.63H17.61v1.125h1.755c.349 0 .63.283.63.63 0 .344-.281.629-.63.629h-2.386c-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63h2.386c.346 0 .627.285.627.63 0 .349-.281.63-.63.63H17.61v1.125h1.755zm-3.855 3.016c0 .27-.174.51-.432.596-.064.021-.133.031-.199.031-.211 0-.391-.09-.51-.25l-2.443-3.317v2.94c0 .344-.279.629-.631.629-.346 0-.626-.285-.626-.629V8.108c0-.27.173-.51.43-.595.06-.023.136-.033.194-.033.195 0 .375.104.495.254l2.462 3.33V8.108c0-.345.282-.63.63-.63.345 0 .63.285.63.63v4.771z" />
                                </svg>
                            </div>
                            <p className="font-medium text-gray-900">LINE Official Account</p>
                            <p className="text-sm text-gray-500 mt-1">เชื่อมต่อ LINE OA</p>
                        </button>

                        {/* Instagram */}
                        <button
                            onClick={() => openConnectModal('instagram')}
                            className="p-6 border-2 border-dashed border-gray-200 rounded-xl hover:border-pink-300 hover:bg-pink-50/50 transition-all group"
                        >
                            <div className="w-12 h-12 mx-auto mb-3 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                                <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                                </svg>
                            </div>
                            <p className="font-medium text-gray-900">Instagram</p>
                            <p className="text-sm text-gray-500 mt-1">เชื่อมต่อ Instagram DM</p>
                            <span className="inline-block mt-2 px-2 py-0.5 text-xs bg-gray-100 text-gray-500 rounded">เร็วๆ นี้</span>
                        </button>
                    </div>
                </section>

                {/* Navigation */}
                <div className="mt-6 flex justify-between">
                    <a
                        href="/dashboard"
                        className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                        </svg>
                        กลับไปหน้าแชท
                    </a>
                </div>
            </main>

            {/* Connect Modal */}
            {showConnectModal && connectType && (
                <ConnectChannelModal
                    type={connectType}
                    onClose={() => {
                        setShowConnectModal(false);
                        setConnectType(null);
                    }}
                    onSuccess={() => {
                        setShowConnectModal(false);
                        setConnectType(null);
                        fetchChannels();
                    }}
                />
            )}
        </div>
    );
}

function ConnectChannelModal({
    type,
    onClose,
    onSuccess,
}: {
    type: 'facebook' | 'line' | 'instagram';
    onClose: () => void;
    onSuccess: () => void;
}) {
    const [step, setStep] = useState(1);
    const [name, setName] = useState('');
    const [accessToken, setAccessToken] = useState('');
    const [channelId, setChannelId] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [copied, setCopied] = useState(false);

    const webhookUrl = typeof window !== 'undefined'
        ? `${window.location.origin}/api/webhooks/line`
        : 'https://your-domain.com/api/webhooks/line';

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
                    name,
                    accessToken,
                    channelId,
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

    const copyWebhookUrl = () => {
        navigator.clipboard.writeText(webhookUrl);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    // LINE-specific UI with step-by-step guide
    if (type === 'line') {
        return (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                <div className="bg-white rounded-2xl w-full max-w-lg p-6 animate-fade-in max-h-[90vh] overflow-y-auto">
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                                <svg className="w-5 h-5 text-green-600" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M19.365 9.863c.349 0 .63.285.63.631 0 .345-.281.63-.63.63H17.61v1.125h1.755c.349 0 .63.283.63.63 0 .344-.281.629-.63.629h-2.386c-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63h2.386c.346 0 .627.285.627.63 0 .349-.281.63-.63.63H17.61v1.125h1.755z" />
                                </svg>
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold text-gray-900">เชื่อมต่อ LINE OA</h3>
                                <p className="text-sm text-gray-500">ขั้นตอนที่ {step} จาก 3</p>
                            </div>
                        </div>
                        <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>

                    {/* Step Indicator */}
                    <div className="flex items-center gap-2 mb-6">
                        {[1, 2, 3].map((s) => (
                            <div key={s} className="flex-1 flex items-center">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${s === step ? 'bg-green-500 text-white' :
                                    s < step ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'
                                    }`}>
                                    {s < step ? '✓' : s}
                                </div>
                                {s < 3 && <div className={`flex-1 h-1 mx-2 ${s < step ? 'bg-green-200' : 'bg-gray-100'}`} />}
                            </div>
                        ))}
                    </div>

                    {/* Step 1: Go to LINE Developers */}
                    {step === 1 && (
                        <div className="space-y-4">
                            <div className="bg-green-50 rounded-xl p-4">
                                <h4 className="font-medium text-green-900 mb-2">📱 ไปที่ LINE Developers Console</h4>
                                <ol className="text-sm text-green-800 space-y-2 list-decimal list-inside">
                                    <li>ไปที่ LINE Developers Console</li>
                                    <li>เลือก Provider ของคุณ</li>
                                    <li>เลือก Channel (Messaging API)</li>
                                </ol>
                            </div>

                            <a
                                href="https://developers.line.biz/console/"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="block w-full px-4 py-3 bg-green-500 text-white rounded-xl text-center hover:bg-green-600 transition-colors"
                            >
                                เปิด LINE Developers Console →
                            </a>

                            <button
                                onClick={() => setStep(2)}
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl text-gray-700 hover:bg-gray-50"
                            >
                                ถัดไป
                            </button>
                        </div>
                    )}

                    {/* Step 2: Copy Webhook URL */}
                    {step === 2 && (
                        <div className="space-y-4">
                            <div className="bg-green-50 rounded-xl p-4">
                                <h4 className="font-medium text-green-900 mb-2">🔗 ตั้งค่า Webhook URL</h4>
                                <ol className="text-sm text-green-800 space-y-2 list-decimal list-inside">
                                    <li>ไปที่แท็บ <strong>Messaging API</strong></li>
                                    <li>เลื่อนลงไปที่ <strong>Webhook settings</strong></li>
                                    <li>วาง URL ด้านล่างลงในช่อง <strong>Webhook URL</strong></li>
                                    <li>เปิด <strong>Use webhook</strong> = ON</li>
                                </ol>
                            </div>

                            <div className="relative">
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Webhook URL (คัดลอกไปวาง)
                                </label>
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        value={webhookUrl}
                                        readOnly
                                        className="flex-1 px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm"
                                    />
                                    <button
                                        onClick={copyWebhookUrl}
                                        className={`px-4 py-2 rounded-lg whitespace-nowrap ${copied ? 'bg-green-500 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                            }`}
                                    >
                                        {copied ? '✓ คัดลอกแล้ว' : 'คัดลอก'}
                                    </button>
                                </div>
                            </div>

                            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-3">
                                <p className="text-sm text-yellow-800">
                                    ⚠️ <strong>สำคัญ:</strong> ไปที่ LINE Official Account Manager แล้วปิด ข้อความตอบกลับอัตโนมัติ ด้วย
                                </p>
                            </div>

                            <div className="flex gap-3">
                                <button
                                    onClick={() => setStep(1)}
                                    className="flex-1 px-4 py-3 border border-gray-200 rounded-xl text-gray-700 hover:bg-gray-50"
                                >
                                    ย้อนกลับ
                                </button>
                                <button
                                    onClick={() => setStep(3)}
                                    className="flex-1 px-4 py-3 bg-green-500 text-white rounded-xl hover:bg-green-600"
                                >
                                    ถัดไป
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Step 3: Enter Credentials */}
                    {step === 3 && (
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="bg-green-50 rounded-xl p-4">
                                <h4 className="font-medium text-green-900 mb-2">🔑 กรอกข้อมูล Channel</h4>
                                <p className="text-sm text-green-800">
                                    ไปที่แท็บ <strong>Basic settings</strong> และ <strong>Messaging API</strong> เพื่อหาข้อมูลเหล่านี้
                                </p>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    ชื่อที่แสดง
                                </label>
                                <input
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="เช่น ร้านค้าของฉัน"
                                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Channel ID <span className="text-gray-400">(Basic settings)</span>
                                </label>
                                <input
                                    type="text"
                                    value={channelId}
                                    onChange={(e) => setChannelId(e.target.value)}
                                    placeholder="เช่น 1234567890"
                                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Channel Access Token <span className="text-gray-400">(Messaging API → กด Issue)</span>
                                </label>
                                <textarea
                                    value={accessToken}
                                    onChange={(e) => setAccessToken(e.target.value)}
                                    placeholder="วาง Channel Access Token (long-lived) ที่นี่"
                                    rows={3}
                                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 text-sm"
                                    required
                                />
                            </div>

                            {error && (
                                <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">{error}</p>
                            )}

                            <div className="flex gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setStep(2)}
                                    className="flex-1 px-4 py-3 border border-gray-200 rounded-xl text-gray-700 hover:bg-gray-50"
                                >
                                    ย้อนกลับ
                                </button>
                                <button
                                    type="submit"
                                    disabled={isLoading}
                                    className="flex-1 px-4 py-3 bg-green-500 text-white rounded-xl hover:bg-green-600 disabled:opacity-50"
                                >
                                    {isLoading ? 'กำลังเชื่อมต่อ...' : 'เชื่อมต่อ LINE OA'}
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        );
    }

    // Instagram - coming soon
    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl w-full max-w-md p-6 animate-fade-in">
                <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-semibold text-gray-900">เชื่อมต่อ Instagram</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <div className="text-center py-8 text-gray-500">
                    <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                        <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069z" />
                        </svg>
                    </div>
                    <p className="font-medium">เร็วๆ นี้!</p>
                    <p className="text-sm mt-2">ฟีเจอร์ Instagram DM กำลังพัฒนา</p>
                </div>

                <button
                    onClick={onClose}
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                    ปิด
                </button>
            </div>
        </div>
    );
}

