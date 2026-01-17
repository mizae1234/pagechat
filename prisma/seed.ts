import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Starting database seed...');

    // Create demo workspace
    const workspace = await prisma.workspace.upsert({
        where: { slug: 'demo-shop' },
        update: {},
        create: {
            name: 'Demo Shop',
            slug: 'demo-shop',
        },
    });
    console.log('✅ Created workspace:', workspace.name);

    // Create demo user
    const user = await prisma.user.upsert({
        where: { email: 'demo@example.com' },
        update: {},
        create: {
            email: 'demo@example.com',
            name: 'Demo User',
            provider: 'google',
            providerId: 'demo-google-id',
        },
    });
    console.log('✅ Created user:', user.email);

    // Link user to workspace
    await prisma.workspaceMember.upsert({
        where: {
            userId_workspaceId: {
                userId: user.id,
                workspaceId: workspace.id,
            },
        },
        update: {},
        create: {
            userId: user.id,
            workspaceId: workspace.id,
            role: 'owner',
        },
    });
    console.log('✅ Linked user to workspace as owner');

    // Create demo Facebook channel
    const fbChannel = await prisma.channel.upsert({
        where: { id: 'demo-fb-channel' },
        update: {},
        create: {
            id: 'demo-fb-channel',
            workspaceId: workspace.id,
            type: 'facebook',
            name: 'Demo Facebook Page',
            accessToken: 'demo-fb-token',
            pageId: 'demo-page-123',
        },
    });
    console.log('✅ Created Facebook channel:', fbChannel.name);

    // Create demo LINE channel
    const lineChannel = await prisma.channel.upsert({
        where: { id: 'demo-line-channel' },
        update: {},
        create: {
            id: 'demo-line-channel',
            workspaceId: workspace.id,
            type: 'line',
            name: 'Demo LINE OA',
            accessToken: 'demo-line-token',
            channelId: 'demo-line-123',
        },
    });
    console.log('✅ Created LINE channel:', lineChannel.name);

    // Create demo customers
    const customer1 = await prisma.customer.upsert({
        where: {
            workspaceId_platformUserId_platform: {
                workspaceId: workspace.id,
                platformUserId: 'fb-user-001',
                platform: 'facebook',
            },
        },
        update: {},
        create: {
            workspaceId: workspace.id,
            platformUserId: 'fb-user-001',
            platform: 'facebook',
            name: 'สมชาย ใจดี',
            avatar: 'https://i.pravatar.cc/150?u=customer1',
        },
    });

    const customer2 = await prisma.customer.upsert({
        where: {
            workspaceId_platformUserId_platform: {
                workspaceId: workspace.id,
                platformUserId: 'line-user-001',
                platform: 'line',
            },
        },
        update: {},
        create: {
            workspaceId: workspace.id,
            platformUserId: 'line-user-001',
            platform: 'line',
            name: 'สมหญิง รักช้อป',
            avatar: 'https://i.pravatar.cc/150?u=customer2',
        },
    });

    const customer3 = await prisma.customer.upsert({
        where: {
            workspaceId_platformUserId_platform: {
                workspaceId: workspace.id,
                platformUserId: 'fb-user-002',
                platform: 'facebook',
            },
        },
        update: {},
        create: {
            workspaceId: workspace.id,
            platformUserId: 'fb-user-002',
            platform: 'facebook',
            name: 'วิชัย ชอบซื้อ',
            avatar: 'https://i.pravatar.cc/150?u=customer3',
        },
    });
    console.log('✅ Created demo customers');

    // Create demo conversations
    const conversation1 = await prisma.conversation.upsert({
        where: {
            channelId_customerId: {
                channelId: fbChannel.id,
                customerId: customer1.id,
            },
        },
        update: {},
        create: {
            workspaceId: workspace.id,
            channelId: fbChannel.id,
            customerId: customer1.id,
            lastMessagePreview: 'สนใจสินค้าครับ ราคาเท่าไหร่?',
        },
    });

    const conversation2 = await prisma.conversation.upsert({
        where: {
            channelId_customerId: {
                channelId: lineChannel.id,
                customerId: customer2.id,
            },
        },
        update: {},
        create: {
            workspaceId: workspace.id,
            channelId: lineChannel.id,
            customerId: customer2.id,
            lastMessagePreview: 'มีส่งฟรีไหมคะ?',
        },
    });

    const conversation3 = await prisma.conversation.upsert({
        where: {
            channelId_customerId: {
                channelId: fbChannel.id,
                customerId: customer3.id,
            },
        },
        update: {},
        create: {
            workspaceId: workspace.id,
            channelId: fbChannel.id,
            customerId: customer3.id,
            lastMessagePreview: 'ขอบคุณครับ ได้รับของแล้ว',
            status: 'closed',
        },
    });
    console.log('✅ Created demo conversations');

    // Create demo messages for conversation 1
    await prisma.message.createMany({
        data: [
            {
                conversationId: conversation1.id,
                senderType: 'customer',
                messageText: 'สวัสดีครับ สนใจร้านคุณครับ',
                createdAt: new Date(Date.now() - 3600000 * 3), // 3 hours ago
            },
            {
                conversationId: conversation1.id,
                senderType: 'user',
                senderId: user.id,
                messageText: 'สวัสดีค่ะ ยินดีต้อนรับค่ะ มีอะไรให้ช่วยไหมคะ?',
                createdAt: new Date(Date.now() - 3600000 * 2.5),
            },
            {
                conversationId: conversation1.id,
                senderType: 'customer',
                messageText: 'สนใจสินค้าครับ ราคาเท่าไหร่?',
                createdAt: new Date(Date.now() - 3600000 * 2),
            },
        ],
    });

    // Create demo messages for conversation 2
    await prisma.message.createMany({
        data: [
            {
                conversationId: conversation2.id,
                senderType: 'customer',
                messageText: 'สวัสดีค่ะ',
                createdAt: new Date(Date.now() - 3600000 * 1),
            },
            {
                conversationId: conversation2.id,
                senderType: 'user',
                senderId: user.id,
                messageText: 'สวัสดีค่ะ มีอะไรให้ช่วยไหมคะ?',
                createdAt: new Date(Date.now() - 3600000 * 0.8),
            },
            {
                conversationId: conversation2.id,
                senderType: 'customer',
                messageText: 'มีส่งฟรีไหมคะ?',
                createdAt: new Date(Date.now() - 3600000 * 0.5),
            },
        ],
    });

    // Create demo messages for conversation 3
    await prisma.message.createMany({
        data: [
            {
                conversationId: conversation3.id,
                senderType: 'customer',
                messageText: 'สั่งของมาครับ',
                createdAt: new Date(Date.now() - 86400000 * 2), // 2 days ago
            },
            {
                conversationId: conversation3.id,
                senderType: 'user',
                senderId: user.id,
                messageText: 'รับทราบค่ะ จัดส่งให้แล้วนะคะ',
                createdAt: new Date(Date.now() - 86400000 * 1.5),
            },
            {
                conversationId: conversation3.id,
                senderType: 'customer',
                messageText: 'ขอบคุณครับ ได้รับของแล้ว',
                createdAt: new Date(Date.now() - 86400000 * 1),
            },
        ],
    });
    console.log('✅ Created demo messages');

    console.log('🎉 Database seed completed!');
}

main()
    .catch((e) => {
        console.error('❌ Seed error:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
