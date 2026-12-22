# TenseLab — ฝึกไวยากรณ์ภาษาอังกฤษ

เว็บแอปฝึกไวยากรณ์ภาษาอังกฤษสำหรับผู้เรียนชาวไทย เน้นการแยก **V2 vs V3** และการเรียง **โครงสร้างประโยค (Tense)** ด้วยระบบสีประจำหน้าที่คำที่เข้าใจง่าย รองรับทั้ง **Guest Mode** และ **Supabase Cloud Sync**

## ฟีเจอร์หลัก

- **นักสืบ V2 vs V3 (`/detective`)**: ฝึกวิเคราะห์รูปกริยาและ Tense จากประโยคจริง พร้อมตัวเน้นคำใบ้แบบ word boundary, ตัวกรอง Tense, ตัวเลือกจำนวนข้อ, และคีย์ลัด (`1-4`, `Enter`, `H`)
- **เรียงบล็อกโครงสร้าง (`/builder`)**: ฝึกเรียงประโยคจากโจทย์ภาษาไทยด้วยบล็อกคำที่สุ่มลำดับและลงสีตามหน้าที่ทางไวยากรณ์จริง
- **สรุปสูตร 8 Tense (`/guide`)**: รวมสูตรโครงสร้าง คำบอกเวลา กฎสำคัญ ข้อควรระวัง และตัวอย่างประโยค พร้อมปุ่มลัดเข้าฝึกแต่ละ Tense
- **สถิติ & Daily Streak (`/progress`)**: ติดตามความแม่นยำรวม ความแม่นยำแยกตาม Tense สถิติการฝึกต่อเนื่องรายวัน และโหมดทบทวนข้อที่เคยตอบผิด
- **Dark Mode**: สลับโหมดสว่าง/มืดได้ทันทีโดยไม่มีหน้าจอกระพริบ (anti-FOUC)
- **Guest Mode + Supabase Sync**: ใช้งานได้ทันทีผ่าน `localStorage` และเมื่อเชื่อม Supabase จะซิงค์ประวัติการฝึกและ Streak ข้ามอุปกรณ์ พร้อมรวมประวัติจาก Guest อัตโนมัติ

## เทคโนโลยีที่ใช้

- **Next.js 16** (App Router, Turbopack, Cache Components)
- **React 19** + **TypeScript**
- **Tailwind CSS v4**
- **Supabase** (`@supabase/ssr`, `@supabase/supabase-js`)
- **Zod** สำหรับตรวจสอบข้อมูลแบบฟอร์มและ `localStorage`
- **Lucide React**

## การเริ่มใช้งานในเครื่อง

1. ติดตั้ง dependencies:
   ```bash
   npm install
   ```

2. ตั้งค่า environment variables (ไม่บังคับ — หากไม่ตั้งค่าจะทำงานใน Guest Mode เต็มรูปแบบ):
   คัดลอก `.env.example` เป็น `.env.local` แล้วกรอกค่าจากโปรเจกต์ Supabase ของคุณ:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   ```

3. สร้างตารางและ RLS Policies ใน Supabase SQL Editor ด้วยไฟล์ [`supabase/schema.sql`](./supabase/schema.sql)

4. รันเซิร์ฟเวอร์พัฒนา:
   ```bash
   npm run dev
   ```

## คำสั่งที่มีประโยชน์

```bash
npm run dev      # รันโหมดพัฒนา
npm run lint     # ตรวจสอบโค้ดด้วย ESLint
npm run build    # Build สำหรับ production
npm run start    # รัน production server
```
