/**
 * Custom Next.js Server
 * Integrates Socket.io with Next.js + Redis Pub/Sub
 */

import { createServer } from 'http';
import { parse } from 'url';
import next from 'next';
import { initSocketServer, emitNewMessage, emitMessageRead } from './lib/socket-server';
import { startWorker } from './lib/worker';
import { subscribeToNewMessages, subscribeToMessageReads } from './lib/redis-pubsub';

const dev = process.env.NODE_ENV !== 'production';
const hostname = 'localhost';
const port = parseInt(process.env.PORT || '3000', 10);

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

app.prepare().then(() => {
    const httpServer = createServer((req, res) => {
        try {
            const parsedUrl = parse(req.url!, true);
            handle(req, res, parsedUrl);
        } catch (err) {
            console.error('Error handling request:', err);
            res.statusCode = 500;
            res.end('Internal Server Error');
        }
    });

    // Initialize Socket.io
    initSocketServer(httpServer);
    console.log('✅ Socket.io server initialized');

    // Subscribe to Redis Pub/Sub for new messages
    subscribeToNewMessages((data) => {
        console.log('[Redis->Socket] Forwarding message to clients:', data.conversationId);
        emitNewMessage(data.workspaceId, {
            conversationId: data.conversationId,
            message: data.message,
            conversation: data.conversation,
        });
    });

    // Subscribe to message read events
    subscribeToMessageReads((data) => {
        console.log('[Redis->Socket] Forwarding read receipt to clients:', data.conversationId);
        emitMessageRead(data.workspaceId, {
            conversationId: data.conversationId,
            readAt: data.readAt,
        });
    });
    console.log('✅ Redis Pub/Sub subscription active');

    // Start BullMQ worker (embedded - also run separately with npm run worker)
    startWorker();
    console.log('✅ BullMQ worker started');

    httpServer.listen(port, () => {
        console.log(`
🚀 Unified Chat Platform is running!
   
   - Local:    http://${hostname}:${port}
   - Mode:     ${dev ? 'Development' : 'Production'}
   - Socket:   ws://${hostname}:${port}/ws
   
📝 To get started:
   1. Make sure Docker is running (docker-compose up -d)
   2. Run migrations (npx prisma migrate dev)
   3. Seed the database (npx prisma db seed)
    `);
    });

    // Graceful shutdown
    const shutdown = async () => {
        console.log('\n🛑 Shutting down...');
        httpServer.close();
        process.exit(0);
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
});
