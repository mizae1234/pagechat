// Update existing LINE channel with correct bot name
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function fetchLineBotInfo(accessToken: string) {
    try {
        const res = await fetch('https://api.line.me/v2/bot/info', {
            headers: {
                'Authorization': `Bearer ${accessToken}`,
            },
        });

        if (res.ok) {
            const data = await res.json();
            return {
                userId: data.userId,
                displayName: data.displayName || data.basicId || 'LINE OA',
            };
        }
        return null;
    } catch (error) {
        return null;
    }
}

async function main() {
    // Get all LINE channels
    const lineChannels = await prisma.channel.findMany({
        where: { type: 'line' }
    });

    console.log('Found', lineChannels.length, 'LINE channels');

    for (const channel of lineChannels) {
        if (channel.accessToken) {
            const botInfo = await fetchLineBotInfo(channel.accessToken);
            if (botInfo) {
                await prisma.channel.update({
                    where: { id: channel.id },
                    data: {
                        name: botInfo.displayName,
                        channelId: botInfo.userId,
                    }
                });
                console.log(`✅ Updated channel "${channel.name}" -> "${botInfo.displayName}"`);
            } else {
                console.log(`❌ Could not fetch bot info for channel: ${channel.name}`);
            }
        }
    }
}

main()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
