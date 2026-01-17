# Unified Chat Platform

ระบบ Unified Chat Platform สำหรับร้านค้าออนไลน์ที่รวมข้อความจาก Facebook และ LINE เข้ามาในที่เดียว

## Features

- ✅ **Multi-tenant** - รองรับหลายร้านค้าในระบบเดียว
- ✅ **OAuth Login** - เข้าสู่ระบบด้วย Google, Facebook, LINE
- ✅ **Channel Management** - เชื่อมต่อ Facebook Page และ LINE Official Account
- ✅ **Webhook Handlers** - รับข้อความจาก Facebook และ LINE
- ✅ **Message Queue** - ประมวลผลข้อความด้วย BullMQ
- ✅ **Realtime Updates** - Socket.io สำหรับแสดงข้อความใหม่แบบ realtime
- ✅ **Modern UI** - Dashboard แชทสไตล์ modern white design

## Tech Stack

| Technology | Purpose |
|------------|---------|
| Next.js 14+ | App Router, Server Actions, API Routes |
| Tailwind CSS | Styling |
| Zustand | Client-side State Management |
| Prisma ORM | Database ORM |
| PostgreSQL | Main Database |
| Redis + BullMQ | Message Queue Processing |
| Socket.io | Realtime Messaging |
| JWT | Session Authentication |
| Zod | Request Validation |

## Quick Start

### Prerequisites

- Node.js 18+
- Docker & Docker Compose
- npm or yarn

### Installation

```bash
# 1. Install dependencies
npm install

# 2. Start databases (PostgreSQL + Redis)
docker-compose up -d

# 3. Generate Prisma client
npx prisma generate

# 4. Run database migrations
npx prisma migrate dev --name init

# 5. Seed demo data
npx prisma db seed

# 6. Start development server
npm run dev
```

### Access the app

- **Web App**: http://localhost:3000
- **Prisma Studio**: `npx prisma studio`

## Project Structure

```
├── app/
│   ├── api/
│   │   ├── auth/           # OAuth endpoints (Google, Facebook, LINE)
│   │   ├── channels/       # Channel management
│   │   ├── conversations/  # Conversations API
│   │   ├── messages/       # Messages API
│   │   └── webhooks/       # Webhook handlers (FB, LINE)
│   ├── dashboard/          # Dashboard page
│   └── login/              # Login page
├── components/
│   ├── chat/               # Chat UI components
│   └── layout/             # Layout components
├── hooks/                  # React hooks (Zustand, Socket.io)
├── lib/                    # Utilities (Prisma, Auth, Queue, Socket)
├── prisma/                 # Database schema & migrations
└── server.ts               # Custom server with Socket.io
```

## Environment Variables

Copy `.env.example` to `.env` and configure:

```env
# Database
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/unified_chat"

# Redis
REDIS_URL="redis://localhost:6379"

# JWT Secret
JWT_SECRET="your-secret-key"

# OAuth Providers (leave empty for stub mode)
GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""
FACEBOOK_APP_ID=""
FACEBOOK_APP_SECRET=""
LINE_CHANNEL_ID=""
LINE_CHANNEL_SECRET=""
```

### Stub Mode

If OAuth credentials are not configured, the app runs in **stub mode**:
- Login creates a demo user automatically
- No actual OAuth flow required

## API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/auth/google` | Start Google OAuth |
| GET | `/api/auth/facebook` | Start Facebook OAuth |
| GET | `/api/auth/line` | Start LINE OAuth |
| GET | `/api/auth/me` | Get current user |
| POST | `/api/auth/logout` | Logout |

### Channels
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/channels/connect` | Connect a channel |
| GET | `/api/channels/list` | List channels |

### Messages
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/conversations` | List conversations |
| GET | `/api/messages?conversationId=xxx` | Get messages |
| POST | `/api/messages/reply` | Send reply |

### Webhooks
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET/POST | `/api/webhooks/facebook` | Facebook webhook |
| POST | `/api/webhooks/line` | LINE webhook |

## Testing Webhooks

```bash
# Test Facebook webhook
curl -X POST http://localhost:3000/api/webhooks/facebook \
  -H "Content-Type: application/json" \
  -d '{
    "object": "page",
    "entry": [{
      "messaging": [{
        "sender": {"id": "user123"},
        "recipient": {"id": "demo-page-123"},
        "timestamp": 1234567890,
        "message": {"mid": "msg1", "text": "สวัสดีครับ"}
      }]
    }]
  }'
```

## Development

```bash
# Start dev server
npm run dev

# Database commands
npm run db:migrate    # Run migrations
npm run db:generate   # Generate Prisma client
npm run db:seed       # Seed demo data
npm run db:studio     # Open Prisma Studio
```

## Production

```bash
# Build
npm run build

# Start
npm run start
```

## License

MIT
