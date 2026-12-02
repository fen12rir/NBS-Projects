import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/admin-guard";
import { MOCK_TRAINEES } from "@/lib/auth/demo-admin-data";

const TOTAL_LESSONS_COUNT = 19;

function csvEscape(val: string) {
  return `"${val.replace(/"/g, '""')}"`;
}

// Forces Excel to treat a value as literal text (prevents scientific notation on phone numbers
// and prevents auto-date conversion on fractions/codes)
function csvExcelText(val: string) {
  const safe = val.replace(/"/g, '""');
  return `"=""${safe}"""`;
}

function toManilaDateIso(val: Date | string): string {
  const d = val instanceof Date ? val : new Date(val);
  if (isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Manila",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
}

function formatTraineesCsv(trainees: any[]) {
  const headers = [
    "Full Name",
    "Email",
    "Contact No",
    "Branch Code",
    "Branch Name",
    "Status",
    "Completed Lessons",
    "Progress %",
    "Exam Passed",
    "Exam Score",
    "Exam Date",
    "Certified",
    "Access Expiry",
    "Last Login",
    "Registered At",
  ];

  const csvRows = [headers.join(",")];

  for (const t of trainees) {
    const values = [
      csvEscape(t.fullName || ""),
      csvEscape(t.email || ""),
      t.contactNo ? csvExcelText(String(t.contactNo)) : '""',
      t.branchCode ? csvExcelText(String(t.branchCode)) : '""',
      csvEscape(t.branchName || ""),
      t.status === "deactivated" ? "archived" : t.status,
      csvEscape(`${t.completedLessonsCount} of ${t.totalLessonsCount}`),
      `${t.progressPercent}%`,
      t.examPassed ? "YES" : "NO",
      t.examScore !== null && t.examScore !== undefined ? t.examScore : "N/A",
      t.latestExamAt ? csvExcelText(toManilaDateIso(t.latestExamAt)) : '""',
      t.isCertified ? "YES" : "NO",
      t.accessExpiresAt ? new Date(t.accessExpiresAt).toISOString().split("T")[0] : "None",
      t.lastLoginAt ? new Date(t.lastLoginAt).toISOString().split("T")[0] : "Never",
      new Date(t.createdAt).toISOString().split("T")[0],
    ];
    csvRows.push(values.join(","));
  }

  // UTF-8 BOM Header
  const csvContent = "\uFEFF" + csvRows.join("\r\n");
  return new NextResponse(csvContent, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="nbs-trainees-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}

function filterMockTrainees(
  admin: any,
  search: string,
  branchCodes: string[],
  status: string | null,
  examFrom: string,
  examTo: string
) {
  let list = [...MOCK_TRAINEES];
  const hasGlobalScope = admin.role === "super_admin" || admin.role === "hr";

  if (!hasGlobalScope) {
    list = list.filter((t) => t.branchCode === admin.branchCode);
  } else if (branchCodes.length > 0) {
    const allowed = new Set(branchCodes);
    list = list.filter((t) => allowed.has(t.branchCode));
  }

  if (examFrom || examTo) {
    list = list.filter((t) => t.examScore !== null && t.examScore !== undefined);
  }

  if (status && status !== "all") {
    if (status === "expired") {
      list = list.filter((t) => t.isExpired);
    } else if (status === "expiring_soon") {
      list = list.filter((t) => t.isExpiringSoon);
    } else {
      list = list.filter((t) => t.status === status);
    }
  }

  if (search) {
    const q = search.toLowerCase();
    list = list.filter(
      (t) =>
        t.fullName.toLowerCase().includes(q) ||
        t.email.toLowerCase().includes(q) ||
        t.contactNo.includes(q)
    );
  }

  return list;
}

export async function GET(request: NextRequest) {
  const auth = await requireAdmin({ allowHr: true });
  if (!auth.authorized) return auth.errorResponse!;

  const admin = auth.user!;
  const hasGlobalScope = admin.role === "super_admin" || admin.role === "hr";

  const { searchParams } = new URL(request.url);
  const search = (searchParams.get("search") || "").trim();
  const branch = searchParams.get("branch");
  const branchesParam = searchParams.get("branches");
  const status = searchParams.get("status");
  const examFromRaw = (searchParams.get("examFrom") || "").trim();
  const examToRaw = (searchParams.get("examTo") || "").trim();
  const examFrom = /^\d{4}-\d{2}-\d{2}$/.test(examFromRaw) ? examFromRaw : "";
  const examTo = /^\d{4}-\d{2}-\d{2}$/.test(examToRaw) ? examToRaw : "";
  const isCsvExport = searchParams.get("export") === "csv";

  const branchCodes = Array.from(
    new Set(
      [
        ...(branchesParam ? branchesParam.split(",") : []),
        ...(branch && branch !== "all" ? [branch] : []),
      ]
        .map((c) => c.trim())
        .filter((c) => c && c !== "all")
    )
  );

  if (admin.id.startsWith("demo-")) {
    const filtered = filterMockTrainees(admin, search, branchCodes, status, examFrom, examTo);
    if (isCsvExport) {
      return formatTraineesCsv(filtered);
    }
    return NextResponse.json({ totalCount: filtered.length, trainees: filtered });
  }

  try {
    const conditions: string[] = ["u.role = 'trainee'"];
    const params: any[] = [];

    // Branch Scoping
    if (!hasGlobalScope) {
      conditions.push("u.branch_code = ?");
      params.push(admin.branchCode);
    } else if (branchCodes.length > 0) {
      conditions.push(`u.branch_code IN (${branchCodes.map(() => "?").join(", ")})`);
      params.push(...branchCodes);
    }

    // Exam Date Range Filter
    if (examFrom || examTo) {
      const rangeConds: string[] = ["sa.scenario_id = 'exam-practical'"];
      const rangeParams: any[] = [];
      if (examFrom) {
        rangeConds.push("sa.timestamp >= DATE_SUB(?, INTERVAL 1 DAY)");
        rangeParams.push(examFrom);
      }
      if (examTo) {
        rangeConds.push("sa.timestamp < DATE_ADD(?, INTERVAL 2 DAY)");
        rangeParams.push(examTo);
      }
      const rangeRows = await query<Array<{ user_id: string; timestamp: Date }>>(
        `SELECT sa.user_id, sa.timestamp FROM scenario_attempts sa WHERE ${rangeConds.join(" AND ")}`,
        rangeParams
      );
      const matchingUserIds = Array.from(
        new Set(
          (rangeRows || [])
            .filter((r) => {
              const d = toManilaDateIso(r.timestamp);
              if (!d) return false;
              if (examFrom && d < examFrom) return false;
              if (examTo && d > examTo) return false;
              return true;
            })
            .map((r) => r.user_id)
        )
      );
      if (matchingUserIds.length === 0) {
        if (isCsvExport) return formatTraineesCsv([]);
        return NextResponse.json({ totalCount: 0, trainees: [] });
      }
      conditions.push(`u.id IN (${matchingUserIds.map(() => "?").join(", ")})`);
      params.push(...matchingUserIds);
    }

    // Status Filtering
    if (status && status !== "all") {
      if (status === "expired") {
        conditions.push("u.access_expires_at IS NOT NULL AND u.access_expires_at < NOW()");
      } else if (status === "expiring_soon") {
        conditions.push("u.access_expires_at IS NOT NULL AND u.access_expires_at >= NOW() AND u.access_expires_at <= DATE_ADD(NOW(), INTERVAL 7 DAY)");
      } else {
        conditions.push("u.status = ?");
        params.push(status);
      }
    }

    // Search Query
    if (search) {
      conditions.push("(u.full_name LIKE ? OR u.email LIKE ? OR u.contact_no LIKE ?)");
      const searchWildcard = `%${search}%`;
      params.push(searchWildcard, searchWildcard, searchWildcard);
    }

    const whereClause = conditions.length > 0 ? "WHERE " + conditions.join(" AND ") : "";

    const traineesQuery = `
      SELECT 
        u.id,
        u.full_name,
        u.email,
        u.contact_no,
        u.branch_code,
        b.name AS branch_name,
        b.region AS branch_region,
        u.status,
        u.employee_id,
        u.access_expires_at,
        u.last_login_at,
        u.created_at,
        up.certification_completed_at,
        up.certificate_id,
        up.completed_lessons,
        (SELECT COUNT(*) FROM lesson_completions lc WHERE lc.user_id = u.id) AS completions_count,
        (SELECT MAX(sa.score) FROM scenario_attempts sa WHERE sa.user_id = u.id AND sa.scenario_id = 'exam-practical') AS exam_score,
        (SELECT MAX(sa.passed) FROM scenario_attempts sa WHERE sa.user_id = u.id AND sa.scenario_id = 'exam-practical') AS exam_passed,
        (SELECT MAX(sa.timestamp) FROM scenario_attempts sa WHERE sa.user_id = u.id AND sa.scenario_id = 'exam-practical') AS latest_exam_at
      FROM users u
      JOIN branches b ON u.branch_code = b.code
      LEFT JOIN user_progress up ON u.id = up.user_id
      ${whereClause}
      ORDER BY u.created_at DESC
    `;

    const rows = await query<any[]>(traineesQuery, params);

    const now = new Date();

    const trainees = (rows || []).map((r) => {
      let completedLessonsCount = Number(r.completions_count) || 0;
      if (completedLessonsCount === 0 && r.completed_lessons) {
        try {
          const parsed = JSON.parse(r.completed_lessons);
          if (Array.isArray(parsed)) completedLessonsCount = parsed.length;
        } catch {}
      }

      const progressPercent = Math.min(
        100,
        Math.round((completedLessonsCount / TOTAL_LESSONS_COUNT) * 100)
      );

      const isExpired = r.access_expires_at && new Date(r.access_expires_at) < now;
      const isExpiringSoon =
        r.access_expires_at &&
        new Date(r.access_expires_at) >= now &&
        new Date(r.access_expires_at).getTime() - now.getTime() <= 7 * 86400000;

      return {
        id: r.id,
        fullName: r.full_name,
        email: r.email,
        contactNo: r.contact_no,
        branchCode: r.branch_code,
        branchName: r.branch_name,
        branchRegion: r.branch_region,
        status: r.status,
        employeeId: r.employee_id,
        accessExpiresAt: r.access_expires_at,
        isExpired: Boolean(isExpired),
        isExpiringSoon: Boolean(isExpiringSoon),
        lastLoginAt: r.last_login_at,
        createdAt: r.created_at,
        completedLessonsCount,
        totalLessonsCount: TOTAL_LESSONS_COUNT,
        progressPercent,
        isCertified: Boolean(r.certification_completed_at),
        certificateId: r.certificate_id,
        examScore: r.exam_score !== null ? Number(r.exam_score) : null,
        examPassed: Boolean(r.exam_passed),
        latestExamAt: r.latest_exam_at ? new Date(r.latest_exam_at).toISOString() : null,
      };
    });

    if (isCsvExport) {
      return formatTraineesCsv(trainees);
    }

    return NextResponse.json({
      totalCount: trainees.length,
      trainees,
    });
  } catch (error: any) {
    const filtered = filterMockTrainees(admin, search, branchCodes, status, examFrom, examTo);
    if (isCsvExport) {
      return formatTraineesCsv(filtered);
    }
    return NextResponse.json({ totalCount: filtered.length, trainees: filtered });
  }
}
