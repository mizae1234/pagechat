/**
 * Google OAuth Callback
 * GET /api/auth/google/callback
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { createJWT, setSessionCookie } from '@/lib/auth';

export async function GET(request: NextRequest) {
    const searchParams = request.nextUrl.searchParams;
    const code = searchParams.get('code');
    // const state = searchParams.get('state');

    if (!code) {
        return NextResponse.redirect(new URL('/login?error=no_code', request.url));
    }

    try {
        let userInfo: { id: string; email: string; name: string; picture?: string };

        // Check if this is demo/stub mode
        if (code === 'demo-auth-code' || !process.env.GOOGLE_CLIENT_ID) {
            // Stub mode: create demo user
            userInfo = {
                id: 'google-demo-' + Date.now(),
                email: `demo-${Date.now()}@example.com`,
                name: 'Demo User',
                picture: 'https://i.pravatar.cc/150?u=' + Date.now(),
            };
        } else {
            // Real OAuth: exchange code for tokens
            const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: new URLSearchParams({
                    code,
                    client_id: process.env.GOOGLE_CLIENT_ID!,
                    client_secret: process.env.GOOGLE_CLIENT_SECRET!,
                    redirect_uri: process.env.GOOGLE_REDIRECT_URI!,
                    grant_type: 'authorization_code',
                }),
            });

            if (!tokenResponse.ok) {
                console.error('Token exchange failed:', await tokenResponse.text());
                return NextResponse.redirect(new URL('/login?error=token_exchange', request.url));
            }

            const tokens = await tokenResponse.json();

            // Get user info
            const userInfoResponse = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
                headers: { Authorization: `Bearer ${tokens.access_token}` },
            });

            if (!userInfoResponse.ok) {
                console.error('User info fetch failed:', await userInfoResponse.text());
                return NextResponse.redirect(new URL('/login?error=user_info', request.url));
            }

            userInfo = await userInfoResponse.json();
        }

        // Upsert user in database
        let user = await prisma.user.findUnique({
            where: { email: userInfo.email },
            include: { workspaceMemberships: { include: { workspace: true } } },
        });

        if (!user) {
            // Create new user with a workspace
            const workspaceName = userInfo.name ? `${userInfo.name}'s Workspace` : 'My Workspace';
            const workspaceSlug = `workspace-${Date.now()}`;

            user = await prisma.user.create({
                data: {
                    email: userInfo.email,
                    name: userInfo.name,
                    avatar: userInfo.picture,
                    provider: 'google',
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

            console.log(`Created new user: ${user.email} with workspace: ${workspaceName}`);
        } else {
            // Update existing user
            user = await prisma.user.update({
                where: { id: user.id },
                data: {
                    name: userInfo.name,
                    avatar: userInfo.picture,
                },
                include: { workspaceMemberships: { include: { workspace: true } } },
            });
        }

        // Get first workspace (users belong to exactly one workspace for now)
        const membership = user.workspaceMemberships[0];
        if (!membership) {
            return NextResponse.redirect(new URL('/login?error=no_workspace', request.url));
        }

        // Create JWT token
        const token = await createJWT({
            userId: user.id,
            email: user.email,
            workspaceId: membership.workspaceId,
            workspaceName: membership.workspace.name,
            role: membership.role,
        });

        // Set session cookie and redirect to dashboard
        await setSessionCookie(token);

        return NextResponse.redirect(new URL('/dashboard', request.url));
    } catch (error) {
        console.error('OAuth callback error:', error);
        return NextResponse.redirect(new URL('/login?error=callback_failed', request.url));
    }
}
