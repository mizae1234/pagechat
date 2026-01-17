// Update the specific LINE Official Account channel
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    const lineDestination = 'Ua20a685d2cf90dfebeed0e16ba24c38b';
    const channelId = '818f3434-f54d-4ab8-a811-e0ba34d34986';

    const updated = await prisma.channel.update({
        where: { id: channelId },
        data: { channelId: lineDestination }
    });

    console.log('✅ Updated LINE channel!');
    console.log(`   ID: ${updated.id}`);
    console.log(`   Name: ${updated.name}`);
    console.log(`   channelId: ${updated.channelId}`);
}

main()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
