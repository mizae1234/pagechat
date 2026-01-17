---
description: Implement TikTok OAuth Login integration
---

# TikTok OAuth Integration

เมื่อ TikTok อนุมัติ Developer App แล้ว ให้ทำตามขั้นตอนนี้:

## Prerequisites
1. ได้รับ `Client Key` และ `Client Secret` จาก TikTok แล้ว
2. ตั้งค่า Redirect URI ใน TikTok Developer Portal แล้ว

## Steps

1. เพิ่ม Environment Variables ใน `.env`:
   ```
   TIKTOK_CLIENT_KEY=your_client_key
   TIKTOK_CLIENT_SECRET=your_client_secret
   ```

2. สร้าง OAuth Connect Route: `app/api/channels/tiktok/connect/route.ts`
   - Generate state token
   - Redirect ไป TikTok OAuth URL
   - Scopes: `user.info.basic`, `biz.msg.manage`

3. สร้าง OAuth Callback Route: `app/api/channels/tiktok/callback/route.ts`
   - Exchange code for token
   - Fetch user/shop info
   - Create Channel in DB

4. แก้ไข `app/settings/integrations/page.tsx`:
   - เปลี่ยน TikTok จาก Modal เป็น OAuth redirect
   - ลบ TikTokConnectionModal

5. (Optional) สร้าง Webhook: `app/api/webhooks/tiktok/route.ts`

## Reference
ดู Plan เต็มได้ที่: `docs/tiktok-oauth-plan.md`
