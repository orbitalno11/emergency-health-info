import fs from "node:fs/promises";
import path from "node:path";

export type EmergencyContact = {
  name: string; // ชื่อหรือความสัมพันธ์ เช่น "คุณแม่", "น้องชาย", "เพื่อน"
  phone: string;
};

export type Medication = {
  name: string; // ชื่อยา เช่น "พาราเซตามอล"
  dosage: string; // ปริมาณตัวยา เช่น "500mg"
  frequency: string; // ขนาดที่กิน เช่น "วันละ 2 ครั้ง หลังอาหาร เช้า เย็น"
};

export type MemberHealth = {
  chronicDiseases: string[];
  coverage: string;
  hospital: string;
  bloodType?: string; // หมู่เลือด เช่น "A", "B", "AB", "O", "A+", "O-" (ต้อง PIN)
  medications?: Medication[]; // รายการยาที่รับประทานอยู่ (optional เพื่อรองรับข้อมูลเก่า)
};

export type Member = {
  username: string;
  firstName: string;
  lastName: string;
  birthDate: string;
  age: number;
  emergencyContacts: EmergencyContact[]; // สูงสุด 3 เบอร์
  avatarUrl?: string;
  health: MemberHealth;
};

type MembersFile = {
  members: Member[];
};

let cachedMembers: MembersFile | null = null;

async function loadMembersFile(): Promise<MembersFile> {
  // ใน development mode ให้ reload file ทุกครั้งเพื่อให้เห็นการเปลี่ยนแปลงทันที
  // ใน production สามารถใช้ cache ได้
  const isDevelopment = process.env.NODE_ENV === "development";
  
  if (cachedMembers && !isDevelopment) {
    return cachedMembers;
  }

  const filePath = path.join(
    process.cwd(),
    "src",
    "data",
    "health-members.json",
  );

  const fileContent = await fs.readFile(filePath, "utf8");
  const parsed = JSON.parse(fileContent) as MembersFile;

  cachedMembers = parsed;
  return parsed;
}

export async function getAllMembers(): Promise<Member[]> {
  const data = await loadMembersFile();
  return data.members;
}

export async function getMemberByUsername(
  username: string,
): Promise<Member | null> {
  const data = await loadMembersFile();
  const member = data.members.find((m) => m.username === username);
  return member ?? null;
}

export type PublicMember = Omit<Member, "health">;

export async function getPublicMemberByUsername(
  username: string,
): Promise<PublicMember | null> {
  const member = await getMemberByUsername(username);
  if (!member) return null;
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { health, ...publicMember } = member;
  return publicMember;
}

export async function getMemberHealth(
  username: string,
): Promise<MemberHealth | null> {
  const member = await getMemberByUsername(username);
  return member?.health ?? null;
}


