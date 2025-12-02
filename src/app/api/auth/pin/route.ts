import { NextRequest, NextResponse } from "next/server";
import {
  SESSION_COOKIE_NAME,
  issueSessionForMember,
  DEFAULT_SESSION_TTL_SECONDS,
} from "@/lib/authSession";
import { verifyPin, getPinHashFromEnv } from "@/lib/pinHash";

type PinRequestBody = {
  pin?: string;
  memberUsername?: string;
};

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => ({}))) as PinRequestBody;
  const { pin, memberUsername } = body;

  if (!pin) {
    return NextResponse.json(
      { success: false, error: "กรุณากรอกรหัส PIN" },
      { status: 400 },
    );
  }

  if (!memberUsername) {
    return NextResponse.json(
      { success: false, error: "ไม่พบข้อมูลผู้ใช้ที่ต้องการยืนยัน" },
      { status: 400 },
    );
  }

  const storedHash = getPinHashFromEnv();
  if (!storedHash) {
    return NextResponse.json(
      {
        success: false,
        error:
          "ระบบยังไม่ได้ตั้งค่า PIN hash (โปรดตั้งค่า EMERGENCY_HEALTH_PIN_HASH ใน environment)",
      },
      { status: 500 },
    );
  }

  const isValid = verifyPin(pin, storedHash);
  if (!isValid) {
    return NextResponse.json(
      { success: false, error: "รหัส PIN ไม่ถูกต้อง" },
      { status: 401 },
    );
  }

  const existingToken = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  const { token, maxAge } = issueSessionForMember(memberUsername, existingToken);

  const res = NextResponse.json({ success: true });

  res.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: token,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: maxAge ?? DEFAULT_SESSION_TTL_SECONDS,
  });

  return res;
}


