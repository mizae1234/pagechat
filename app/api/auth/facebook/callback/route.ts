/**
 * Facebook OAuth Callback
 * GET /api/auth/facebook/callback
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { createJWT, setSessionCookie } from '@/lib/auth';

export async function GET(request: NextRequest) {
    const searchParams = request.nextUrl.searchParams;
    const code = searchParams.get('code');

    if (!code) {
        const baseUrl = process.env.NEXT_PUBLIC_APP_URL || request.nextUrl.origin;
        return NextResponse.redirect(new URL('/login?error=no_code', baseUrl));
    }

    try {
        let userInfo: { id: string; email: string; name: string; picture?: string };

        // Check if this is demo/stub mode
        if (code === 'demo-fb-auth-code' || !process.env.FACEBOOK_APP_ID) {
            userInfo = {
                id: 'facebook-demo-' + Date.now(),
                email: `fb-demo-${Date.now()}@example.com`,
                name: 'Facebook Demo User',
                picture: 'https://i.pravatar.cc/150?u=fb' + Date.now(),
            };
        } else {
            // Real OAuth flow
            const tokenResponse = await fetch(
                `https://graph.facebook.com/v18.0/oauth/access_token?` +
                `client_id=${process.env.FACEBOOK_APP_ID}&` +
                `client_secret=${process.env.FACEBOOK_APP_SECRET}&` +
                `redirect_uri=${encodeURIComponent(process.env.FACEBOOK_REDIRECT_URI!)}&` +
                `code=${code}`
            );

            if (!tokenResponse.ok) {
                console.error('FB token exchange failed:', await tokenResponse.text());
                const baseUrl = process.env.NEXT_PUBLIC_APP_URL || request.nextUrl.origin;
                return NextResponse.redirect(new URL('/login?error=token_exchange', baseUrl));
            }

            const tokens = await tokenResponse.json();

            // Get user info
            const userInfoResponse = await fetch(
                `https://graph.facebook.com/me?fields=id,name,email,picture&access_token=${tokens.access_token}`
            );

            if (!userInfoResponse.ok) {
                const baseUrl = process.env.NEXT_PUBLIC_APP_URL || request.nextUrl.origin;
                return NextResponse.redirect(new URL('/login?error=user_info', baseUrl));
            }

            const fbUser = await userInfoResponse.json();
            userInfo = {
                id: fbUser.id,
                email: fbUser.email || `fb-${fbUser.id}@facebook.local`,
                name: fbUser.name,
                picture: fbUser.picture?.data?.url,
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
                    provider: 'facebook',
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
            const baseUrl = process.env.NEXT_PUBLIC_APP_URL || request.nextUrl.origin;
            return NextResponse.redirect(new URL('/login?error=no_workspace', baseUrl));
        }

        const token = await createJWT({
            userId: user.id,
            email: user.email,
            workspaceId: membership.workspaceId,
            workspaceName: membership.workspace.name,
            role: membership.role,
        });

        await setSessionCookie(token);
        const baseUrl = process.env.NEXT_PUBLIC_APP_URL || request.nextUrl.origin;
        return NextResponse.redirect(new URL('/dashboard', baseUrl));
    } catch (error) {
        console.error('FB OAuth callback error:', error);
        const baseUrl = process.env.NEXT_PUBLIC_APP_URL || request.nextUrl.origin;
        return NextResponse.redirect(new URL('/login?error=callback_failed', baseUrl));
    }
}
