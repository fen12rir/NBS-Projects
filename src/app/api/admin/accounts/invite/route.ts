import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/admin-guard";
import {
  createStaffInviteToken,
  getStaffRoleLabel,
  StaffInviteRole,
} from "@/lib/auth/invite-token";

// Generate Staff Invite Link (POST)
export async function POST(request: NextRequest) {
  const auth = await requireAdmin({ requireSuperAdmin: true });
  if (!auth.authorized) return auth.errorResponse!;

  try {
    const body = await request.json().catch(() => ({}));
    const rawRole = String(body.role || "branch_admin");
    const role: StaffInviteRole =
      rawRole === "super_admin"
        ? "super_admin"
        : rawRole === "hr"
        ? "hr"
        : "branch_admin";

    const { token, expiresAt } = createStaffInviteToken(role, 7);
    const path = `/signup?invite=${encodeURIComponent(token)}`;

    return NextResponse.json({
      success: true,
      role,
      roleLabel: getStaffRoleLabel(role),
      token,
      path,
      expiresAt,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Failed to generate invite link." },
      { status: 500 }
    );
  }
}
