import { NextResponse } from "next/server";
import { testDbConnection } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/admin-guard";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdmin({ requireSuperAdmin: true });
  if (!auth.authorized) return auth.errorResponse!;

  const result = await testDbConnection();
  return NextResponse.json({
    database: "MariaDB",
    ...result,
  });
}
