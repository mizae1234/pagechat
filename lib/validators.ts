/**
 * Zod Validators
 * Request body validation schemas
 */

import { z } from 'zod';

// ============================================
// CHANNEL VALIDATORS
// ============================================

export const connectChannelSchema = z.object({
    type: z.enum(['facebook', 'line', 'tiktok']),
    name: z.string().min(1).max(100),
    accessToken: z.string().min(1),
    pageId: z.string().optional(),
    channelId: z.string().optional(),
    channelSecret: z.string().optional(),
}).refine(
    (data) => {
        // Only Facebook requires pageId upfront
        // LINE channelId is auto-fetched from API
        if (data.type === 'facebook') return !!data.pageId;
        return true;
    },
    {
        message: 'pageId is required for Facebook',
    }
);

export type ConnectChannelInput = z.infer<typeof connectChannelSchema>;

// ============================================
// MESSAGE VALIDATORS
// ============================================

export const replyMessageSchema = z.object({
    conversationId: z.string().uuid(),
    text: z.string().min(1).max(2000),
});

export type ReplyMessageInput = z.infer<typeof replyMessageSchema>;

export const getMessagesSchema = z.object({
    conversationId: z.string().uuid(),
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().min(1).max(100).default(50),
});

export type GetMessagesInput = z.infer<typeof getMessagesSchema>;

// ============================================
// WEBHOOK VALIDATORS
// ============================================

export const facebookWebhookSchema = z.object({
    object: z.literal('page'),
    entry: z.array(
        z.object({
            id: z.string(),
            time: z.number(),
            messaging: z.array(
                z.object({
                    sender: z.object({ id: z.string() }),
                    recipient: z.object({ id: z.string() }),
                    timestamp: z.number(),
                    message: z
                        .object({
                            mid: z.string().optional(),
                            text: z.string().optional(),
                            attachments: z
                                .array(
                                    z.object({
                                        type: z.string(),
                                        payload: z.record(z.unknown()).optional(),
                                    })
                                )
                                .optional(),
                        })
                        .optional(),
                    // Read receipt event
                    read: z
                        .object({
                            watermark: z.number(),
                            seq: z.number().optional(),
                        })
                        .optional(),
                })
            ),
        })
    ),
});

export type FacebookWebhookPayload = z.infer<typeof facebookWebhookSchema>;

export const lineWebhookSchema = z.object({
    destination: z.string().optional(),
    events: z.array(
        z.object({
            type: z.string(),
            replyToken: z.string().optional(),
            source: z.object({
                type: z.string(),
                userId: z.string().optional(),
                groupId: z.string().optional(),
                roomId: z.string().optional(),
            }),
            timestamp: z.number(),
            message: z
                .object({
                    id: z.string(),
                    type: z.string(),
                    text: z.string().optional(),
                })
                .optional(),
        })
    ),
});

export type LineWebhookPayload = z.infer<typeof lineWebhookSchema>;

// ============================================
// AUTH VALIDATORS
// ============================================

export const oauthCallbackSchema = z.object({
    code: z.string().min(1),
    state: z.string().optional(),
});

export type OAuthCallbackInput = z.infer<typeof oauthCallbackSchema>;

// ============================================
// PAGINATION VALIDATOR
// ============================================

export const paginationSchema = z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type PaginationInput = z.infer<typeof paginationSchema>;

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Validate request body with Zod schema
 */
export function validateBody<T>(schema: z.ZodSchema<T>, data: unknown): {
    success: boolean;
    data?: T;
    error?: string;
} {
    const result = schema.safeParse(data);
    if (result.success) {
        return { success: true, data: result.data };
    }
    return {
        success: false,
        error: result.error.errors.map((e) => e.message).join(', '),
    };
}

/**
 * Validate URL search params
 */
export function validateSearchParams<T>(
    schema: z.ZodSchema<T>,
    searchParams: URLSearchParams
): {
    success: boolean;
    data?: T;
    error?: string;
} {
    const params = Object.fromEntries(searchParams.entries());
    return validateBody(schema, params);
}
