import { NextRequest, NextResponse } from "next/server";
import { getMemberHealth } from "@/lib/healthData";
import { SESSION_COOKIE_NAME, isAuthorizedForMember } from "@/lib/authSession";

type RouteContext = {
  params: Promise<{
    memberUsername: string;
  }>;
};

export async function GET(req: NextRequest, context: RouteContext) {
  const { memberUsername } = await context.params;

  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  const allowed = isAuthorizedForMember(token, memberUsername);

  if (!allowed) {
    return NextResponse.json(
      { error: "ไม่อนุญาตให้เข้าถึงข้อมูลด้านสุขภาพ" },
      { status: 401 },
    );
  }

  const health = await getMemberHealth(memberUsername);
  if (!health) {
    return NextResponse.json(
      { error: "ไม่พบข้อมูลด้านสุขภาพของผู้ใช้ที่ร้องขอ" },
      { status: 404 },
    );
  }

  return NextResponse.json(health);
}


