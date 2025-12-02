# Emergency Health Profile Website

เว็บไซต์สำหรับแสดงข้อมูลสุขภาพส่วนบุคคลสำหรับกรณีฉุกเฉิน โดยใช้ Next.js และ React พร้อมระบบ Server-Side Rendering (SSR) เพื่อให้สามารถเข้าถึงข้อมูลได้อย่างรวดเร็วและปลอดภัย

## ✨ ความสามารถหลัก

### 📋 ข้อมูลทั่วไป (ไม่ต้อง PIN)
- ชื่อ-นามสกุล
- อายุ
- วัน เดือน ปี เกิด
- เบอร์โทรฉุกเฉิน (รองรับสูงสุด 3 เบอร์ พร้อมชื่อ/ความสัมพันธ์)
- รูปภาพโปรไฟล์

### 🔒 ข้อมูลด้านสุขภาพ (ต้องใช้ PIN)
- หมู่เลือด
- โรคประจำตัว
- สิทธิ์การรักษา
- โรงพยาบาลที่ทำการรักษา
- ยาที่รับประทานอยู่ (ชื่อยา, ปริมาณ, ขนาดที่กิน)

### 🔐 ความปลอดภัย
- ข้อมูลสุขภาพถูกปกป้องด้วย PIN ที่ถูก hash ด้วย PBKDF2 (SHA-256)
- Session token สำหรับการยืนยันตัวตน
- HTTP-only cookies เพื่อป้องกัน XSS attacks
- Timing-safe comparison เพื่อป้องกัน timing attacks

## 🛠️ เทคโนโลยีที่ใช้

- **Framework**: Next.js 16.0.6 (App Router)
- **UI Library**: React 19.2.0
- **Language**: TypeScript
- **Styling**: CSS Modules + Global CSS
- **Data Source**: JSON file (พร้อมรองรับการย้ายไป Firebase Realtime Database ในอนาคต)
- **Authentication**: Custom PIN-based authentication with PBKDF2 hashing

## 📦 วิธีติดตั้ง (Setup)

### 1. Clone repository

```bash
git clone <repository-url>
cd family-health
```

### 2. ติดตั้ง dependencies

```bash
# ใช้ pnpm (แนะนำ)
pnpm install

# หรือใช้ npm
npm install

# หรือใช้ yarn
yarn install
```

### 3. สร้างไฟล์ `.env.local`

สร้างไฟล์ `.env.local` ใน root directory ของโปรเจกต์:

```bash
touch .env.local
```

### 4. สร้าง PIN hash

ใช้ script ที่มีอยู่เพื่อสร้าง PIN hash จาก plain text PIN:

```bash
pnpm tsx scripts/generate-pin-hash.ts <your-pin>
```

ตัวอย่าง:
```bash
pnpm tsx scripts/generate-pin-hash.ts 1234
```

คัดลอก hash ที่ได้ไปใส่ใน `.env.local`

### 5. ตั้งค่า Environment Variables

เพิ่มค่าต่อไปนี้ในไฟล์ `.env.local`:

```env
# PIN hash สำหรับเข้าถึงข้อมูลสุขภาพ (สร้างจาก script generate-pin-hash.ts)
EMERGENCY_HEALTH_PIN_HASH=<hash-from-script>

# Secret key สำหรับ session token (ใช้ random string ยาวๆ)
HEALTH_SESSION_SECRET=your-random-secret-key-here-minimum-32-characters
```

**ตัวอย่าง `.env.local`:**
```env
EMERGENCY_HEALTH_PIN_HASH=a1b2c3d4e5f6...:9f8e7d6c5b4a3...
HEALTH_SESSION_SECRET=my-super-secret-key-for-health-session-token-generation
```

## 🚀 วิธีรันโปรเจกต์

### Development Mode

```bash
pnpm dev
```

เว็บไซต์จะรันที่ `http://localhost:3000`

### Production Build

```bash
# Build
pnpm build

# Start production server
pnpm start
```

### Linting

```bash
pnpm lint
```

## 📁 โครงสร้างโปรเจกต์

```
family-health/
├── src/
│   ├── app/
│   │   ├── [memberUsername]/
│   │   │   └── health/
│   │   │       ├── page.tsx              # หน้าแสดงข้อมูลสุขภาพ
│   │   │       └── ProtectedHealthSection.tsx  # Component สำหรับข้อมูลที่ต้อง PIN
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   │   └── pin/
│   │   │   │       └── route.ts         # API สำหรับยืนยัน PIN
│   │   │   └── members/
│   │   │       └── [memberUsername]/
│   │   │           ├── public/
│   │   │           │   └── route.ts     # API สำหรับข้อมูลทั่วไป
│   │   │           └── health/
│   │   │               └── route.ts     # API สำหรับข้อมูลสุขภาพ
│   │   ├── globals.css                   # Global styles
│   │   ├── layout.tsx                    # Root layout
│   │   └── page.tsx                     # Home page
│   ├── data/
│   │   └── health-members.json          # ข้อมูลสมาชิก (data source)
│   └── lib/
│       ├── authSession.ts               # Session management
│       ├── healthData.ts                 # Data access layer
│       └── pinHash.ts                   # PIN hashing utilities
├── scripts/
│   └── generate-pin-hash.ts            # Script สำหรับสร้าง PIN hash
├── package.json
├── tsconfig.json
└── README.md
```

## 📝 วิธีใช้งาน

### 1. เพิ่มข้อมูลสมาชิก

แก้ไขไฟล์ `src/data/health-members.json` เพื่อเพิ่มหรือแก้ไขข้อมูลสมาชิก:

```json
{
  "members": [
    {
      "username": "sitthinon",
      "firstName": "ศิทธินนท์",
      "lastName": "ตัวอย่าง",
      "birthDate": "1993-05-12",
      "age": 32,
      "emergencyContacts": [
        {
          "name": "คุณแม่",
          "phone": "+66-8Y-YYY-YYYY"
        }
      ],
      "avatarUrl": "/avatar-sitthinon.png",
      "health": {
        "chronicDiseases": ["หอบหืด"],
        "coverage": "สิทธิ์บัตรทอง",
        "hospital": "โรงพยาบาลศูนย์",
        "bloodType": "A+",
        "medications": [
          {
            "name": "พาราเซตามอล",
            "dosage": "500mg",
            "frequency": "วันละ 2 ครั้ง"
          }
        ]
      }
    }
  ]
}
```

### 2. เข้าถึงข้อมูลสุขภาพ

เปิดเบราว์เซอร์และไปที่ URL:

```
http://localhost:3000/<username>/health
```

ตัวอย่าง:
```
http://localhost:3000/sitthinon/health
```

### 3. ดูข้อมูลสุขภาพที่ต้อง PIN

1. คลิกปุ่ม "แสดงข้อมูลด้านสุขภาพ"
2. กรอก PIN ที่ตั้งค่าไว้
3. ระบบจะแสดงข้อมูลสุขภาพทั้งหมด

## 🔒 ความปลอดภัย

### PIN Hashing
- PIN ถูก hash ด้วย **PBKDF2** (SHA-256, 10,000 iterations)
- แต่ละ hash มี salt แยกกัน
- PIN ไม่ถูกเก็บเป็น plain text

### Session Management
- Session token ถูก sign ด้วย HMAC-SHA256
- Token เก็บใน HTTP-only cookie
- Session หมดอายุใน 12 ชั่วโมง

### API Security
- ข้อมูลสุขภาพเข้าถึงได้ผ่าน API เท่านั้น
- Frontend ไม่สามารถอ่านไฟล์ JSON โดยตรง
- ทุก API request ที่ sensitive ต้องมี valid session token

## 🌐 URL Structure

```
/<username>/health
```

ตัวอย่าง:
- `http://localhost:3000/sitthinon/health`
- `http://localhost:3000/mother/health`

**หมายเหตุ**: เหมาะสำหรับใช้กับ subdomain เพื่อป้องกันความซ้ำซ้อนของ username

## 🔮 การพัฒนาต่อในอนาคต

- [ ] ย้าย data source จาก JSON ไป Firebase Realtime Database
- [ ] เพิ่มระบบ QR code สำหรับแชร์ข้อมูลสุขภาพ
- [ ] เพิ่มการรองรับหลายภาษา
- [ ] เพิ่มระบบแจ้งเตือนฉุกเฉิน
- [ ] เพิ่มการ backup ข้อมูลอัตโนมัติ
- [ ] เพิ่มระบบ logging และ monitoring

## 📄 License

Private project - All rights reserved

## 👥 ผู้พัฒนา

สร้างด้วย Next.js และ React สำหรับใช้ในกรณีฉุกเฉิน

---

**หมายเหตุสำคัญ**: 
- เก็บ PIN และ secret keys เป็นความลับ
- ไม่ควร commit `.env.local` ลง git
- ใน production ควรใช้ environment variables จาก hosting platform
- พิจารณาใช้ฐานข้อมูลที่ปลอดภัยกว่า JSON file สำหรับข้อมูลจริง
