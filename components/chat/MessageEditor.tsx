'use client';

import { useState, useRef, KeyboardEvent, ClipboardEvent } from 'react';
import { useChatStore } from '@/hooks/useChatStore';

/**
 * Message Editor Component
 * Input for composing and sending messages
 */
export default function MessageEditor() {
    const [text, setText] = useState('');
    const [isSending, setIsSending] = useState(false);
    const [pastedImage, setPastedImage] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const { sendMessage, selectedConversation } = useChatStore();

    // Upload image and return URL
    const uploadImage = async (file: File): Promise<string | null> => {
        try {
            const formData = new FormData();
            formData.append('file', file);

            const res = await fetch('/api/messages/upload', {
                method: 'POST',
                body: formData,
            });

            if (!res.ok) {
                console.error('[Upload] Failed:', await res.text());
                return null;
            }

            const data = await res.json();
            console.log('[Upload] Success:', data);
            return data.fullUrl; // Return the full URL for Facebook
        } catch (error) {
            console.error('[Upload] Error:', error);
            return null;
        }
    };

    const handleSend = async () => {
        console.log('[MessageEditor] handleSend called', {
            text: text.trim(),
            hasImage: !!pastedImage,
            isSending,
            hasConversation: !!selectedConversation
        });

        if ((!text.trim() && !pastedImage) || isSending || !selectedConversation) {
            console.log('[MessageEditor] Early return - conditions not met');
            return;
        }

        const messageText = text.trim();
        const imageToSend = pastedImage;

        // Clear inputs immediately
        setText('');
        setPastedImage(null);
        setImagePreview(null);
        setIsSending(true);

        try {
            // Upload image first if exists
            let attachmentUrl: string | undefined;
            if (imageToSend) {
                console.log('[MessageEditor] Uploading image:', imageToSend.name);
                const uploaded = await uploadImage(imageToSend);
                if (uploaded) {
                    attachmentUrl = uploaded;
                    console.log('[MessageEditor] Image uploaded:', attachmentUrl);
                } else {
                    throw new Error('Failed to upload image');
                }
            }

            // Send message (text and/or image)
            if (attachmentUrl) {
                await sendMessage(undefined, attachmentUrl);
            }
            if (messageText) {
                await sendMessage(messageText);
            }
        } catch (error) {
            console.error('Error sending message:', error);
            setText(messageText); // Restore text on error
        } finally {
            setIsSending(false);
            textareaRef.current?.focus();
        }
    };

    const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    // Handle paste event for images
    const handlePaste = (e: ClipboardEvent<HTMLTextAreaElement>) => {
        const items = e.clipboardData?.items;
        if (!items) return;

        for (const item of Array.from(items)) {
            if (item.type.startsWith('image/')) {
                e.preventDefault();
                const file = item.getAsFile();
                if (file) {
                    setPastedImage(file);
                    const reader = new FileReader();
                    reader.onload = (event) => {
                        setImagePreview(event.target?.result as string);
                    };
                    reader.readAsDataURL(file);
                }
                break;
            }
        }
    };

    const removeImage = () => {
        setPastedImage(null);
        setImagePreview(null);
    };

    // Auto-resize textarea
    const handleInput = () => {
        const textarea = textareaRef.current;
        if (textarea) {
            textarea.style.height = 'auto';
            textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px';
        }
    };

    return (
        <div className="border-t border-gray-200 bg-white p-4">
            {/* Image Preview */}
            {imagePreview && (
                <div className="mb-3 relative inline-block">
                    <img
                        src={imagePreview}
                        alt="Preview"
                        className="max-h-32 rounded-lg border border-gray-200"
                    />
                    <button
                        onClick={removeImage}
                        className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors"
                    >
                        ×
                    </button>
                </div>
            )}

            <div className="flex items-end gap-3">
                {/* Attachment Button (placeholder) */}
                <button
                    type="button"
                    className="flex-shrink-0 p-2.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-xl transition-colors"
                    title="แนบไฟล์ (เร็วๆ นี้)"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                </button>

                {/* Text Input */}
                <div className="flex-1 relative">
                    <textarea
                        ref={textareaRef}
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        onKeyDown={handleKeyDown}
                        onInput={handleInput}
                        onPaste={handlePaste}
                        placeholder="พิมพ์ข้อความ..."
                        rows={1}
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl resize-none focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white focus:border-primary-300 transition-all text-sm text-gray-900 placeholder-gray-400"
                        style={{ maxHeight: '120px' }}
                    />
                </div>

                {/* Send Button */}
                <button
                    onClick={handleSend}
                    disabled={(!text.trim() && !pastedImage) || isSending}
                    className="flex-shrink-0 p-2.5 bg-primary-500 text-white rounded-xl hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                    {isSending ? (
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                        </svg>
                    )}
                </button>
            </div>

            {/* Typing hint */}
            <p className="text-xs text-gray-400 mt-2 text-center">
                กด Enter เพื่อส่ง, Shift+Enter เพื่อขึ้นบรรทัดใหม่ • วางรูปจาก Clipboard ได้
            </p>
        </div>
    );
}

