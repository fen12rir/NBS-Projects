import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/admin-guard";
import { MOCK_BRANCHES } from "@/lib/auth/demo-admin-data";

function getFallbackStats(admin: any) {
  const branches = MOCK_BRANCHES.map((b, idx) => ({
    code: b.code,
    name: b.name,
    region: b.region,
    totalUsers: idx === 0 ? 5 : (idx % 3) + 1,
    activeUsers: idx === 0 ? 4 : (idx % 2) + 1,
    pendingUsers: idx === 0 ? 1 : idx === 3 ? 1 : idx === 4 ? 1 : 0,
    certifiedUsers: idx === 0 ? 2 : idx === 4 ? 1 : 0,
  }));

  const totalTrainees = branches.reduce((acc, b) => acc + b.totalUsers, 0);
  const activeTrainees = branches.reduce((acc, b) => acc + b.activeUsers, 0);
  const pendingApprovals = branches.reduce((acc, b) => acc + b.pendingUsers, 0);
  const certifiedTrainees = branches.reduce((acc, b) => acc + b.certifiedUsers, 0);

  const recentActivity = [
    {
      id: "act-01",
      userId: "demo-cashier-001",
      fullName: "Maria Santos",
      branchCode: "2438",
      branchName: "NBS SM North Edsa",
      scenarioTitle: "Lesson 8-3 Practice: LNQR Sulit Coins & NBS Gift Card",
      score: 100,
      passed: true,
      timestamp: new Date(Date.now() - 1800000).toISOString(),
    },
    {
      id: "act-02",
      userId: "usr-demo-005",
      fullName: "Joshua Lim",
      branchCode: "2211",
      branchName: "NBS SM Clark",
      scenarioTitle: "Lesson 7-3 Practice: eGC Reloading",
      score: 95,
      passed: true,
      timestamp: new Date(Date.now() - 7200000).toISOString(),
    },
    {
      id: "act-03",
      userId: "usr-demo-002",
      fullName: "Juan Dela Cruz",
      branchCode: "2438",
      branchName: "NBS SM North Edsa",
      scenarioTitle: "Lesson 8-2 Practice: Transaction Discounts",
      score: 88,
      passed: true,
      timestamp: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      id: "act-04",
      userId: "usr-demo-004",
      fullName: "Ana Beatrice Ramos",
      branchCode: "2448",
      branchName: "NBS SM Megamall",
      scenarioTitle: "Lesson 5-1 Practice: Electronic Payments (GCash)",
      score: 70,
      passed: false,
      timestamp: new Date(Date.now() - 86400000 * 2).toISOString(),
    },
  ];

  return {
    admin: {
      id: admin.id,
      fullName: admin.fullName,
      role: admin.role,
      branchCode: admin.branchCode,
      branchName: admin.branchName,
    },
    stats: {
      totalTrainees,
      pendingApprovals,
      activeTrainees,
      deactivatedTrainees: 1,
      certifiedTrainees,
      examAttempts: 8,
      examPassRate: 88,
    },
    branches,
    recentActivity,
    failureAnalytics: {
      topFailingScenarios: [
        {
          scenarioId: "scen-mod-3",
          scenarioTitle: "Module 3 Assessment: Lookup Item Selection & LNC Checkout",
          totalAttempts: 6,
          failedAttempts: 3,
          avgScore: 52,
        },
        {
          scenarioId: "scen-mod-6",
          scenarioTitle: "Module 6 Assessment: Post-Void Audit, SDV & Closing Readings",
          totalAttempts: 5,
          failedAttempts: 2,
          avgScore: 64,
        },
        {
          scenarioId: "scen-les-5-2",
          scenarioTitle: "Lesson 5-2 Practice: Suspend, Recall & Reprint",
          totalAttempts: 4,
          failedAttempts: 1,
          avgScore: 78,
        },
      ],
      topFailingExamCases: [
        {
          title: "End-of-Day Shift Close: SDV, Y & Z Readings",
          failCount: 4,
          avgScore: 58,
        },
        {
          title: "LNQR Sulit Coins Redemption & Cash Balance",
          failCount: 3,
          avgScore: 61,
        },
        {
          title: "Mid-Sale Item Cancellation (Item Void)",
          failCount: 2,
          avgScore: 54,
        },
      ],
    },
  };
}

export async function GET(request: NextRequest) {
  const auth = await requireAdmin({ allowHr: true });
  if (!auth.authorized) return auth.errorResponse!;

  const admin = auth.user!;
  const isSuper = admin.role === "super_admin" || admin.role === "hr";

  // If in demo mode, directly return realistic mock stats
  if (admin.id.startsWith("demo-")) {
    return NextResponse.json(getFallbackStats(admin));
  }

  try {
    const branchFilterSql = isSuper ? "" : " AND u.branch_code = ?";
    const branchFilterParams = isSuper ? [] : [admin.branchCode];

    // Trainee Counts by Status
    const countsQuery = `
      SELECT 
        COUNT(*) AS total_trainees,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending_count,
        SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) AS active_count,
        SUM(CASE WHEN status = 'deactivated' THEN 1 ELSE 0 END) AS deactivated_count
      FROM users u
      WHERE role = 'trainee' ${branchFilterSql}
    `;
    const countRows = await query<any[]>(countsQuery, branchFilterParams);
    const counts = countRows[0] || {
      total_trainees: 0,
      pending_count: 0,
      active_count: 0,
      deactivated_count: 0,
    };

    // Certified Trainees Count
    const certQuery = `
      SELECT COUNT(DISTINCT up.user_id) AS certified_count
      FROM user_progress up
      JOIN users u ON up.user_id = u.id
      WHERE u.role = 'trainee' AND up.certification_completed_at IS NOT NULL ${branchFilterSql}
    `;
    const certRows = await query<any[]>(certQuery, branchFilterParams);
    const certifiedCount = certRows[0]?.certified_count || 0;

    // Exam Pass Rate
    const examQuery = `
      SELECT 
        COUNT(*) AS total_attempts,
        SUM(CASE WHEN sa.passed = 1 THEN 1 ELSE 0 END) AS passed_attempts
      FROM scenario_attempts sa
      JOIN users u ON sa.user_id = u.id
      WHERE u.role = 'trainee' AND sa.scenario_id = 'exam-practical' ${branchFilterSql}
    `;
    const examRows = await query<any[]>(examQuery, branchFilterParams);
    const totalAttempts = examRows[0]?.total_attempts || 0;
    const passedAttempts = examRows[0]?.passed_attempts || 0;
    const passRate = totalAttempts > 0 ? Math.round((passedAttempts / totalAttempts) * 100) : 0;

    // Branch Breakdown
    const branchBreakdownQuery = `
      SELECT 
        b.code,
        b.name,
        b.region,
        COUNT(u.id) AS total_users,
        SUM(CASE WHEN u.status = 'active' THEN 1 ELSE 0 END) AS active_users,
        SUM(CASE WHEN u.status = 'pending' THEN 1 ELSE 0 END) AS pending_users,
        SUM(CASE WHEN up.certification_completed_at IS NOT NULL THEN 1 ELSE 0 END) AS certified_users
      FROM branches b
      LEFT JOIN users u ON b.code = u.branch_code AND u.role = 'trainee'
      LEFT JOIN user_progress up ON u.id = up.user_id
      ${isSuper ? "" : "WHERE b.code = ?"}
      GROUP BY b.code, b.name, b.region
      ORDER BY b.code ASC
    `;
    const branchRows = await query<any[]>(
      branchBreakdownQuery,
      isSuper ? [] : [admin.branchCode]
    );

    // Recent attempts activity
    const recentActivityQuery = `
      SELECT 
        sa.id,
        sa.user_id,
        u.full_name,
        u.branch_code,
        b.name AS branch_name,
        sa.scenario_title,
        sa.score,
        sa.passed,
        sa.timestamp
      FROM scenario_attempts sa
      JOIN users u ON sa.user_id = u.id
      JOIN branches b ON u.branch_code = b.code
      WHERE 1=1 ${branchFilterSql}
      ORDER BY sa.timestamp DESC
      LIMIT 10
    `;
    const recentAttempts = await query<any[]>(recentActivityQuery, branchFilterParams);

    // Top Failing Scenarios
    let topFailingScenarios: Array<{
      scenarioId: string;
      scenarioTitle: string;
      totalAttempts: number;
      failedAttempts: number;
      avgScore: number;
    }> = [];
    try {
      const failScenRows = await query<any[]>(
        `SELECT
          sa.scenario_id,
          sa.scenario_title,
          COUNT(*) AS total_attempts,
          SUM(CASE WHEN sa.passed = 0 THEN 1 ELSE 0 END) AS failed_attempts,
          ROUND(AVG(sa.score), 0) AS avg_score
        FROM scenario_attempts sa
        JOIN users u ON sa.user_id = u.id
        WHERE u.role = 'trainee' ${branchFilterSql}
        GROUP BY sa.scenario_id, sa.scenario_title
        HAVING failed_attempts > 0
        ORDER BY failed_attempts DESC, avg_score ASC
        LIMIT 5`,
        branchFilterParams
      );
      topFailingScenarios = (failScenRows || []).map((r) => ({
        scenarioId: r.scenario_id,
        scenarioTitle: r.scenario_title,
        totalAttempts: Number(r.total_attempts) || 0,
        failedAttempts: Number(r.failed_attempts) || 0,
        avgScore: Number(r.avg_score) || 0,
      }));
    } catch {
      topFailingScenarios = [];
    }

    // Top Failing Practical Exam Cases
    let topFailingExamCases: Array<{
      title: string;
      failCount: number;
      avgScore: number;
    }> = [];
    try {
      const examCaseRows = await query<any[]>(
        `SELECT sa.case_results
        FROM scenario_attempts sa
        JOIN users u ON sa.user_id = u.id
        WHERE u.role = 'trainee'
          AND sa.scenario_id = 'exam-practical'
          AND sa.case_results IS NOT NULL ${branchFilterSql}`,
        branchFilterParams
      );
      const caseMap = new Map<string, { failCount: number; totalScore: number; totalCount: number }>();
      for (const row of examCaseRows || []) {
        let parsed: any[] = [];
        try {
          parsed = typeof row.case_results === "string" ? JSON.parse(row.case_results) : row.case_results;
        } catch {
          parsed = [];
        }
        if (!Array.isArray(parsed)) continue;
        for (const c of parsed) {
          if (!c || !c.title) continue;
          const entry = caseMap.get(c.title) || { failCount: 0, totalScore: 0, totalCount: 0 };
          entry.totalCount += 1;
          entry.totalScore += Number(c.score) || 0;
          if (!c.passed) entry.failCount += 1;
          caseMap.set(c.title, entry);
        }
      }
      topFailingExamCases = Array.from(caseMap.entries())
        .filter(([, v]) => v.failCount > 0)
        .map(([title, v]) => ({
          title,
          failCount: v.failCount,
          avgScore: v.totalCount > 0 ? Math.round(v.totalScore / v.totalCount) : 0,
        }))
        .sort((a, b) => b.failCount - a.failCount || a.avgScore - b.avgScore)
        .slice(0, 5);
    } catch {
      topFailingExamCases = [];
    }

    return NextResponse.json({
      admin: {
        id: admin.id,
        fullName: admin.fullName,
        role: admin.role,
        branchCode: admin.branchCode,
        branchName: admin.branchName,
      },
      stats: {
        totalTrainees: Number(counts.total_trainees) || 0,
        pendingApprovals: Number(counts.pending_count) || 0,
        activeTrainees: Number(counts.active_count) || 0,
        deactivatedTrainees: Number(counts.deactivated_count) || 0,
        certifiedTrainees: Number(certifiedCount) || 0,
        examAttempts: Number(totalAttempts) || 0,
        examPassRate: passRate,
      },
      branches: branchRows.map((b) => ({
        code: b.code,
        name: b.name,
        region: b.region,
        totalUsers: Number(b.total_users) || 0,
        activeUsers: Number(b.active_users) || 0,
        pendingUsers: Number(b.pending_users) || 0,
        certifiedUsers: Number(b.certified_users) || 0,
      })),
      recentActivity: recentAttempts.map((a) => ({
        id: a.id,
        userId: a.user_id,
        fullName: a.full_name,
        branchCode: a.branch_code,
        branchName: a.branch_name,
        scenarioTitle: a.scenario_title,
        score: a.score,
        passed: Boolean(a.passed),
        timestamp: a.timestamp,
      })),
      failureAnalytics: {
        topFailingScenarios,
        topFailingExamCases,
      },
    });
  } catch (error: any) {
    // If DB is offline, provide the realistic mock data
    return NextResponse.json(getFallbackStats(admin));
  }
}
