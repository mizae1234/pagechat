/**
 * LINE OAuth Callback
 * GET /api/auth/line/callback
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { createJWT, setSessionCookie } from '@/lib/auth';

export async function GET(request: NextRequest) {
    const searchParams = request.nextUrl.searchParams;
    const code = searchParams.get('code');

    if (!code) {
        return NextResponse.redirect(new URL('/login?error=no_code', request.url));
    }

    try {
        let userInfo: { id: string; email: string; name: string; picture?: string };

        // Check if this is demo/stub mode
        if (code === 'demo-line-auth-code' || !process.env.LINE_CHANNEL_ID) {
            userInfo = {
                id: 'line-demo-' + Date.now(),
                email: `line-demo-${Date.now()}@example.com`,
                name: 'LINE Demo User',
                picture: 'https://i.pravatar.cc/150?u=line' + Date.now(),
            };
        } else {
            // Real OAuth flow
            const tokenResponse = await fetch('https://api.line.me/oauth2/v2.1/token', {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: new URLSearchParams({
                    grant_type: 'authorization_code',
                    code,
                    redirect_uri: process.env.LINE_REDIRECT_URI!,
                    client_id: process.env.LINE_CHANNEL_ID!,
                    client_secret: process.env.LINE_CHANNEL_SECRET!,
                }),
            });

            if (!tokenResponse.ok) {
                console.error('LINE token exchange failed:', await tokenResponse.text());
                return NextResponse.redirect(new URL('/login?error=token_exchange', request.url));
            }

            const tokens = await tokenResponse.json();

            // Get user profile
            const profileResponse = await fetch('https://api.line.me/v2/profile', {
                headers: { Authorization: `Bearer ${tokens.access_token}` },
            });

            if (!profileResponse.ok) {
                return NextResponse.redirect(new URL('/login?error=user_info', request.url));
            }

            const lineProfile = await profileResponse.json();
            userInfo = {
                id: lineProfile.userId,
                email: `line-${lineProfile.userId}@line.local`,
                name: lineProfile.displayName,
                picture: lineProfile.pictureUrl,
            };
        }

        // Upsert user in database
        let user = await prisma.user.findUnique({
            where: { email: userInfo.email },
            include: { workspaceMemberships: { include: { workspace: true } } },
        });

        if (!user) {
            const workspaceName = userInfo.name ? `${userInfo.name}'s Workspace` : 'My Workspace';
            const workspaceSlug = `workspace-${Date.now()}`;

            user = await prisma.user.create({
                data: {
                    email: userInfo.email,
                    name: userInfo.name,
                    avatar: userInfo.picture,
                    provider: 'line',
                    providerId: userInfo.id,
                    workspaceMemberships: {
                        create: {
                            role: 'owner',
                            workspace: {
                                create: {
                                    name: workspaceName,
                                    slug: workspaceSlug,
                                },
                            },
                        },
                    },
                },
                include: { workspaceMemberships: { include: { workspace: true } } },
            });
        } else {
            user = await prisma.user.update({
                where: { id: user.id },
                data: { name: userInfo.name, avatar: userInfo.picture },
                include: { workspaceMemberships: { include: { workspace: true } } },
            });
        }

        const membership = user.workspaceMemberships[0];
        if (!membership) {
            return NextResponse.redirect(new URL('/login?error=no_workspace', request.url));
        }

        const token = await createJWT({
            userId: user.id,
            email: user.email,
            workspaceId: membership.workspaceId,
            workspaceName: membership.workspace.name,
            role: membership.role,
        });

        await setSessionCookie(token);
        return NextResponse.redirect(new URL('/dashboard', request.url));
    } catch (error) {
        console.error('LINE OAuth callback error:', error);
        return NextResponse.redirect(new URL('/login?error=callback_failed', request.url));
    }
}
