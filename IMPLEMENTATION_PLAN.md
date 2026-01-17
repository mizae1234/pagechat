# Unified Chat Platform - แผนการพัฒนาระบบ Multi-Tenant Chat (Single Next.js Monorepo)

## ภาพรวมโปรเจกต์

ระบบ Unified Chat Platform สำหรับร้านค้าออนไลน์ที่รวมข้อความจากหลายแพลตฟอร์ม (Facebook, LINE) เข้ามาในที่เดียว คล้ายกับ Page365, Commerzy หรือ DelightChat

> **สถาปัตยกรรม Single Monorepo**: ใช้ Next.js App Router เพียงตัวเดียว ไม่แยก Backend (NestJS) ออกมา

---

## Tech Stack

| เทคโนโลยี | หน้าที่ |
|-----------|---------|
| **Next.js 14+** | App Router, Server Actions, API Routes |
| **Tailwind CSS** | Styling (Modern White Design) |
| **Zustand** | Client-side State Management |
| **Prisma ORM** | Database ORM |
| **PostgreSQL** | Main Database |
| **Redis + BullMQ** | Message Queue Processing |
| **Socket.io** | Realtime Messaging |
| **JWT** | Session Authentication |
| **Google OAuth** | Login (stub) |
| **Zod** | Request Validation |

---

## Core Features

### 1. Auth & Multi-tenant
- Google OAuth login (stub)
- Auto-create workspace for first login
- JWT session with workspace_id
- Middleware for tenant access control

### 2. Channel Management
- POST /api/channels/connect (dummy token)
- GET /api/channels/list (filter by tenant)

### 3. Webhook Endpoints
- /api/webhooks/facebook
- /api/webhooks/line
- BullMQ queue processing

### 4. Message Storage
- Conversation, Customer, Message models
- Track last_message_at

### 5. Message API
- GET /api/messages (paginate)
- POST /api/messages/reply

### 6. Realtime Socket.io
- Namespace: /ws/chat
- Broadcast new messages to tenant

### 7. Frontend Dashboard
- /login page with Google OAuth
- /dashboard with ConversationList + ChatWindow

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Start databases
docker-compose up -d

# 3. Setup database
npx prisma migrate dev --name init
npx prisma db seed

# 4. Start development
npm run dev

# 5. Open browser
open http://localhost:3000
```

---

## ดู Implementation Plan ฉบับเต็มได้ที่
`/Users/icare/.gemini/antigravity/brain/ed0f8012-d6b6-4f9a-ba63-c3d04265f8a7/implementation_plan.md`
