/**
 * Image Upload API
 * Handles image uploads for chat attachments
 */

import { NextRequest, NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

// Allowed image types
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
const MAX_SIZE = 10 * 1024 * 1024; // 10MB

export async function POST(request: NextRequest) {
    try {
        const formData = await request.formData();
        const file = formData.get('file') as File | null;
        const workspaceId = request.headers.get('x-workspace-id');

        if (!workspaceId) {
            return NextResponse.json({ error: 'Workspace ID required' }, { status: 401 });
        }

        if (!file) {
            return NextResponse.json({ error: 'No file provided' }, { status: 400 });
        }

        // Validate file type
        if (!ALLOWED_TYPES.includes(file.type)) {
            return NextResponse.json({
                error: 'Invalid file type. Allowed: JPEG, PNG, GIF, WebP'
            }, { status: 400 });
        }

        // Validate file size
        if (file.size > MAX_SIZE) {
            return NextResponse.json({
                error: 'File too large. Maximum size: 10MB'
            }, { status: 400 });
        }

        // Generate unique filename
        const ext = file.name.split('.').pop() || 'png';
        const filename = `${uuidv4()}.${ext}`;

        // Ensure upload directory exists
        const uploadDir = path.join(process.cwd(), 'public', 'uploads', workspaceId);
        if (!existsSync(uploadDir)) {
            await mkdir(uploadDir, { recursive: true });
        }

        // Save file
        const filepath = path.join(uploadDir, filename);
        const bytes = await file.arrayBuffer();
        await writeFile(filepath, Buffer.from(bytes));

        // Generate public URL
        const publicUrl = `/uploads/${workspaceId}/${filename}`;

        // For external access (via ngrok), construct full URL
        const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
        const fullUrl = `${appUrl}${publicUrl}`;

        console.log('[Upload] File saved:', { filename, publicUrl, fullUrl });

        return NextResponse.json({
            success: true,
            filename,
            url: publicUrl,
            fullUrl,
            size: file.size,
            type: file.type,
        });
    } catch (error) {
        console.error('[Upload] Error:', error);
        return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
    }
}
