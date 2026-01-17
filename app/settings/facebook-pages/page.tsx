'use client';

import { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Header from '@/components/layout/Header';

interface Page {
    id: string;
    name: string;
    picture?: string;
    accessToken: string;
}

export default function SelectPagePage() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const [pages, setPages] = useState<Page[]>([]);
    const [selectedPage, setSelectedPage] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        const pagesParam = searchParams.get('pages');
        if (pagesParam) {
            try {
                const decoded = JSON.parse(Buffer.from(pagesParam, 'base64').toString());
                setPages(decoded);
            } catch (e) {
                console.error('Failed to parse pages:', e);
                router.push('/settings/integrations?error=invalid_pages');
            }
        } else {
            router.push('/settings/integrations');
        }
    }, [searchParams, router]);

    const handleConnect = async () => {
        if (!selectedPage) return;

        const page = pages.find(p => p.id === selectedPage);
        if (!page) return;

        setIsLoading(true);
        setError('');

        try {
            const res = await fetch('/api/channels/facebook/save', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    pageId: page.id,
                    pageName: page.name,
                    accessToken: page.accessToken,
                }),
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || 'Failed to connect page');
            }

            router.push('/settings/integrations?success=facebook_connected');
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <Header />

            <main className="max-w-lg mx-auto py-12 px-4">
                <div className="bg-white rounded-2xl shadow-soft p-8">
                    <div className="text-center mb-8">
                        <div className="w-16 h-16 mx-auto mb-4 bg-blue-100 rounded-full flex items-center justify-center">
                            <svg className="w-8 h-8 text-blue-600" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                            </svg>
                        </div>
                        <h1 className="text-xl font-bold text-gray-900">เลือก Facebook Page</h1>
                        <p className="text-gray-500 mt-2">เลือก Page ที่ต้องการเชื่อมต่อ</p>
                    </div>

                    {error && (
                        <div className="mb-6 p-4 bg-red-50 text-red-700 rounded-xl text-sm">
                            {error}
                        </div>
                    )}

                    <div className="space-y-3 mb-6">
                        {pages.map((page) => (
                            <button
                                key={page.id}
                                onClick={() => setSelectedPage(page.id)}
                                className={`w-full p-4 rounded-xl border-2 transition-all text-left flex items-center gap-4 ${selectedPage === page.id
                                    ? 'border-blue-500 bg-blue-50'
                                    : 'border-gray-200 hover:border-gray-300'
                                    }`}
                            >
                                {page.picture ? (
                                    <img
                                        src={page.picture}
                                        alt={page.name}
                                        className="w-12 h-12 rounded-full object-cover"
                                    />
                                ) : (
                                    <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center">
                                        <span className="text-gray-600 font-medium">
                                            {page.name.charAt(0)}
                                        </span>
                                    </div>
                                )}
                                <div>
                                    <p className="font-medium text-gray-900">{page.name}</p>
                                    <p className="text-sm text-gray-500">Page ID: {page.id}</p>
                                </div>
                                {selectedPage === page.id && (
                                    <svg className="w-6 h-6 text-blue-500 ml-auto" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                    </svg>
                                )}
                            </button>
                        ))}
                    </div>

                    <div className="flex gap-3">
                        <a
                            href="/settings/integrations"
                            className="flex-1 px-4 py-3 border border-gray-200 rounded-xl text-center text-gray-700 hover:bg-gray-50"
                        >
                            ยกเลิก
                        </a>
                        <button
                            onClick={handleConnect}
                            disabled={!selectedPage || isLoading}
                            className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isLoading ? 'กำลังเชื่อมต่อ...' : 'เชื่อมต่อ'}
                        </button>
                    </div>
                </div>
            </main>
        </div>
    );
}
