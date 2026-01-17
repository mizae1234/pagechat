# TikTok OAuth Login Integration

เพิ่มระบบ OAuth Login สำหรับ TikTok แบบเดียวกับ Facebook เพื่อให้ผู้ใช้สามารถเชื่อมต่อ TikTok Shop ได้ด้วยการกดปุ่มเดียว

## ⏳ Status: รอ TikTok อนุมัติ

**วันที่สร้าง:** 2026-01-11

---

## ขั้นตอนก่อนเริ่มทำ

1. ✅ ลงทะเบียน TikTok Developer App ที่ [developers.tiktok.com](https://developers.tiktok.com/)
2. ⏳ ขอเปิดใช้ **Login Kit** และ **Business Messaging API**
3. ⏳ ตั้งค่า Redirect URI เป็น: `https://your-domain.com/api/channels/tiktok/callback`
4. ⏳ รอ TikTok Review อนุมัติ (1-7 วัน)

---

## Environment Variables ที่ต้องเพิ่ม

```env
TIKTOK_CLIENT_KEY=your_client_key
TIKTOK_CLIENT_SECRET=your_client_secret
```

---

## Files ที่ต้องสร้างใหม่

1. `app/api/channels/tiktok/connect/route.ts` - OAuth initiation
2. `app/api/channels/tiktok/callback/route.ts` - OAuth callback  
3. `app/api/webhooks/tiktok/route.ts` - Webhook handler (Optional)

---

## Files ที่ต้องแก้ไข

1. `app/settings/integrations/page.tsx` - เปลี่ยนจาก Modal เป็น OAuth redirect

---

## OAuth Flow

```
User → Click "Connect TikTok"
     → Redirect to TikTok OAuth
     → User Login & Authorize
     → Callback with code
     → Exchange code for token
     → Create Channel in DB
     → Redirect to Success
```

---

## วิธีเรียกใช้ Plan นี้

เมื่อ TikTok อนุมัติแล้ว ให้พิมพ์:

```
ทำ TikTok OAuth ตาม plan ใน docs/tiktok-oauth-plan.md
```

หรือ

```
/tiktok-oauth
```
