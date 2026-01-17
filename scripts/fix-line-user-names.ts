// Fix existing LINE User customer names using LINE Profile API
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function fetchLineProfile(accessToken: string, userId: string) {
    try {
        const res = await fetch(`https://api.line.me/v2/bot/profile/${userId}`, {
            headers: {
                'Authorization': `Bearer ${accessToken}`,
            },
        });

        if (res.ok) {
            const data = await res.json();
            return {
                displayName: data.displayName,
                pictureUrl: data.pictureUrl,
            };
        }
        console.log('Profile fetch failed:', res.status);
        return null;
    } catch (error) {
        console.error('Error:', error);
        return null;
    }
}

async function main() {
    // Find customers with "LINE User" name
    const lineUsers = await prisma.customer.findMany({
        where: {
            platform: 'line',
            name: 'LINE User',
        },
        include: {
            conversations: {
                include: {
                    channel: true,
                }
            }
        }
    });

    console.log('Found', lineUsers.length, 'LINE User customers to fix');

    for (const customer of lineUsers) {
        // Get access token from any conversation's channel
        const channel = customer.conversations[0]?.channel;
        if (!channel?.accessToken) {
            console.log(`❌ No channel found for customer ${customer.id}`);
            continue;
        }

        const profile = await fetchLineProfile(channel.accessToken, customer.platformUserId);
        if (profile?.displayName) {
            await prisma.customer.update({
                where: { id: customer.id },
                data: {
                    name: profile.displayName,
                    avatar: profile.pictureUrl || undefined,
                }
            });
            console.log(`✅ Updated "${customer.name}" -> "${profile.displayName}"`);
        } else {
            console.log(`❌ Could not fetch profile for customer ${customer.id}`);
        }
    }
}

main()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
