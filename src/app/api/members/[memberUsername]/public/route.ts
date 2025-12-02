import { NextRequest, NextResponse } from "next/server";
import { getPublicMemberByUsername } from "@/lib/healthData";

type RouteContext = {
  params: Promise<{
    memberUsername: string;
  }>;
};

export async function GET(_req: NextRequest, context: RouteContext) {
  const { memberUsername } = await context.params;
  const member = await getPublicMemberByUsername(memberUsername);

  if (!member) {
    return NextResponse.json(
      { error: "ไม่พบข้อมูลผู้ใช้ที่ร้องขอ" },
      { status: 404 },
    );
  }

  return NextResponse.json(member);
}


