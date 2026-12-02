import { NextRequest, NextResponse } from "next/server";
import { verifyStaffInviteToken } from "@/lib/auth/invite-token";

export const dynamic = "force-dynamic";

// Verify Staff Invite Token (GET)
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const token = (searchParams.get("token") || "").trim();
  const result = verifyStaffInviteToken(token);

  if (!result.valid) {
    return NextResponse.json(
      { valid: false, error: result.error || "Invalid invitation link." },
      { status: 400 }
    );
  }

  return NextResponse.json(result);
}
