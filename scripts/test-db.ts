import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    // Get Facebook conversations specifically
    const conversations = await prisma.conversation.findMany({
        where: {
            channel: { type: 'facebook' }
        },
        take: 20,
        include: {
            customer: { select: { id: true, name: true, platform: true } },
            channel: { select: { id: true, name: true, type: true, workspaceId: true } },
            _count: { select: { messages: true } }
        },
        orderBy: { lastMessageAt: 'desc' }
    });

    console.log('Facebook Conversations:', conversations.length);
    console.log('');
    for (const c of conversations) {
        console.log(`- ${c.customer.name || 'Unknown'} (${c._count.messages} messages)`);
        console.log(`  Channel: ${c.channel.name}`);
        console.log(`  Workspace: ${c.channel.workspaceId}`);
        console.log(`  Preview: ${c.lastMessagePreview?.substring(0, 50)}...`);
        console.log('');
    }
}

main().catch(console.error).finally(() => prisma.$disconnect());
