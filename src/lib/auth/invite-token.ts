import crypto from "crypto";

export type StaffInviteRole = "branch_admin" | "hr" | "super_admin";

const ALLOWED_ROLES = new Set<StaffInviteRole>([
  "branch_admin",
  "hr",
  "super_admin",
]);

function getInviteSecret(): string {
  return (
    process.env.INVITE_SECRET ||
    process.env.SESSION_SECRET ||
    process.env.DB_PASSWORD ||
    "nbs-pos-staff-invite-key"
  );
}

export function getStaffRoleLabel(role: StaffInviteRole): string {
  switch (role) {
    case "super_admin":
      return "Super Admin";
    case "hr":
      return "HR Partner";
    default:
      return "Branch Admin";
  }
}

export function createStaffInviteToken(
  role: StaffInviteRole,
  ttlDays = 7
): { token: string; expiresAt: string } {
  const exp = Date.now() + ttlDays * 24 * 60 * 60 * 1000;
  const payload = Buffer.from(JSON.stringify({ role, exp })).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getInviteSecret())
    .update(payload)
    .digest("base64url");
  return {
    token: `${payload}.${sig}`,
    expiresAt: new Date(exp).toISOString(),
  };
}

export function verifyStaffInviteToken(token: string): {
  valid: boolean;
  role?: StaffInviteRole;
  roleLabel?: string;
  expiresAt?: string;
  error?: string;
} {
  if (!token || !token.includes(".")) {
    return { valid: false, error: "Invalid invitation link." };
  }

  const [payload, sig] = token.split(".");
  if (!payload || !sig) {
    return { valid: false, error: "Invalid invitation link." };
  }

  const expectedSig = crypto
    .createHmac("sha256", getInviteSecret())
    .update(payload)
    .digest("base64url");

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return { valid: false, error: "Invitation link signature is invalid." };
  }

  try {
    const decoded = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    );
    if (!ALLOWED_ROLES.has(decoded.role)) {
      return { valid: false, error: "Invalid role in invitation link." };
    }
    if (typeof decoded.exp !== "number" || Date.now() > decoded.exp) {
      return { valid: false, error: "This invitation link has expired. Please request a new link from your Super Admin." };
    }
    return {
      valid: true,
      role: decoded.role,
      roleLabel: getStaffRoleLabel(decoded.role),
      expiresAt: new Date(decoded.exp).toISOString(),
    };
  } catch {
    return { valid: false, error: "Invitation link could not be decoded." };
  }
}
