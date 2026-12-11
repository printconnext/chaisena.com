# ชัยเสนา Property (`chaisena.com`)

เว็บไซต์นายหน้าอสังหาริมทรัพย์ ที่ดินริมทะเล พูลวิลล่า และบ้านพักตากอากาศ พัฒนาด้วย Next.js 16 + Tailwind CSS v4 + Supabase

- **เบอร์โทรติดต่อ:** `099-596-5456` (`0995965456`)
- **LINE Official:** `@0995965456`

## การใช้งานเบื้องต้น

```bash
npm install
npm run dev
```

เปิดดูได้ที่ [http://localhost:3000](http://localhost:3000)

> เว็บไซต์มีรายการทรัพย์ตัวอย่างและค่าเริ่มต้นในตัว สามารถเปิดใช้งานได้ทันทีแม้ยังไม่ได้ตั้งค่าฐานข้อมูล

## การเชื่อมต่อ Supabase (สำหรับใช้งานระบบ Admin `/admin`)

1. สร้างโปรเจกต์ใหม่ที่ [supabase.com](https://supabase.com)
2. เปิด **SQL Editor** แล้วรันสคริปต์ในไฟล์ `supabase-schema.sql`
3. คัดลอก `.env.example` เป็น `.env.local` แล้วกรอกค่า:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_ADMIN_PASSWORD` (ค่าเริ่มต้น: `0995965456`)
4. เข้าจัดการประกาศทรัพย์ กล่องข้อความลูกค้า และตั้งค่าหน้าแรกได้ที่ `/admin`
