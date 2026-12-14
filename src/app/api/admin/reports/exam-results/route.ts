import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/admin-guard";
import { MOCK_TRAINEES } from "@/lib/auth/demo-admin-data";
import {
  isEmailConfigured,
  sendHrExamReportEmail,
  HrExamReportRow,
} from "@/lib/email";

export const dynamic = "force-dynamic";

interface HrReportDefaults {
  recipients: string;
  cc: string;
  greeting: string;
  trainorName: string;
  signatureName: string;
  signatureTitle: string;
}

// Demo Settings Store
const globalForHrSettings = globalThis as unknown as {
  hrReportDefaults?: Partial<HrReportDefaults>;
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getManilaTodayIso(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Manila",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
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

function formatSlashDate(dateIso: string): string {
  const [yyyy, mm, dd] = dateIso.split("-");
  if (!yyyy || !mm || !dd) return dateIso;
  return `${Number(mm)}/${Number(dd)}/${yyyy}`;
}

function formatLongDate(dateIso: string): string {
  const [yyyy, mm, dd] = dateIso.split("-").map(Number);
  if (!yyyy || !mm || !dd) return dateIso;
  const d = new Date(Date.UTC(yyyy, mm - 1, dd, 4, 0, 0));
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Manila",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(d);
}

function formatManilaTime(val: Date | string): string {
  const d = val instanceof Date ? val : new Date(val);
  if (isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Manila",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(d);
}

function parseEmailList(raw: unknown): string[] {
  if (!raw) return [];
  const list = Array.isArray(raw) ? raw.join(",") : String(raw);
  return Array.from(
    new Set(
      list
        .split(/[,;\n]+/)
        .map((s) => s.trim())
        .filter(Boolean)
    )
  );
}

async function loadHrReportDefaults(adminName: string): Promise<HrReportDefaults> {
  const fallbackTrainor = adminName.split(" ")[0] || "Admin";
  const defaults: HrReportDefaults = {
    recipients: "",
    cc: "",
    greeting: "Good day, Ms. Hya and Team!",
    trainorName: fallbackTrainor,
    signatureName: adminName,
    signatureTitle: "IT Training & LMS Consultant",
  };

  try {
    const rows = await query<Array<{ setting_key: string; setting_value: string }>>(
      `SELECT setting_key, setting_value
       FROM app_settings
       WHERE setting_key IN (
         'hr_report_recipients',
         'hr_report_cc',
         'hr_report_greeting',
         'hr_report_trainor',
         'hr_report_signature_name',
         'hr_report_signature_title'
       )`
    );
    const map = new Map((rows || []).map((r) => [r.setting_key, r.setting_value]));
    return {
      recipients: map.get("hr_report_recipients") ?? defaults.recipients,
      cc: map.get("hr_report_cc") ?? defaults.cc,
      greeting: map.get("hr_report_greeting") || defaults.greeting,
      trainorName: map.get("hr_report_trainor") || defaults.trainorName,
      signatureName: map.get("hr_report_signature_name") || defaults.signatureName,
      signatureTitle: map.get("hr_report_signature_title") ?? defaults.signatureTitle,
    };
  } catch {
    return {
      ...defaults,
      ...(globalForHrSettings.hrReportDefaults || {}),
    };
  }
}

async function saveHrReportDefaults(
  values: Partial<HrReportDefaults>,
  isDemo: boolean
): Promise<void> {
  globalForHrSettings.hrReportDefaults = {
    ...(globalForHrSettings.hrReportDefaults || {}),
    ...values,
  };

  if (isDemo) return;

  const entries: Array<[string, string | undefined]> = [
    ["hr_report_recipients", values.recipients],
    ["hr_report_cc", values.cc],
    ["hr_report_greeting", values.greeting],
    ["hr_report_trainor", values.trainorName],
    ["hr_report_signature_name", values.signatureName],
    ["hr_report_signature_title", values.signatureTitle],
  ];

  for (const [key, val] of entries) {
    if (val === undefined) continue;
    await query(
      `INSERT INTO app_settings (setting_key, setting_value)
       VALUES (?, ?)
       ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
      [key, val]
    );
  }
}

function computeScoreDisplay(row: {
  case_results?: string | null;
  steps_completed?: number;
  total_steps?: number;
}): string {
  if (row.case_results) {
    try {
      const parsed =
        typeof row.case_results === "string"
          ? JSON.parse(row.case_results)
          : row.case_results;
      if (Array.isArray(parsed) && parsed.length > 0) {
        const passedCases = parsed.filter((c: any) => Boolean(c?.passed)).length;
        return `${passedCases} / ${parsed.length}`;
      }
    } catch {}
  }
  const completed = Number(row.steps_completed) || 0;
  const total = Number(row.total_steps) || 7;
  return `${completed} / ${total}`;
}

function formatDateRangeLong(dateFrom: string, dateTo: string): string {
  if (dateFrom === dateTo) return formatLongDate(dateFrom);
  return `${formatLongDate(dateFrom)} - ${formatLongDate(dateTo)}`;
}

function getDateRangeKey(dateFrom: string, dateTo: string): string {
  return dateFrom === dateTo ? dateFrom : `${dateFrom}_to_${dateTo}`;
}

// Report Preview & History (GET)
export async function GET(request: NextRequest) {
  const auth = await requireAdmin({ allowHr: true });
  if (!auth.authorized) return auth.errorResponse!;

  const admin = auth.user!;
  const hasGlobalScope = admin.role === "super_admin" || admin.role === "hr";
  const isDemo = admin.id.startsWith("demo-");

  const { searchParams } = new URL(request.url);
  const legacyDate = (searchParams.get("date") || "").trim();
  const rawFrom = (searchParams.get("dateFrom") || legacyDate || "").trim();
  const rawTo = (searchParams.get("dateTo") || rawFrom || "").trim();
  const todayIso = getManilaTodayIso();

  let dateFrom = /^\d{4}-\d{2}-\d{2}$/.test(rawFrom) ? rawFrom : todayIso;
  let dateTo = /^\d{4}-\d{2}-\d{2}$/.test(rawTo) ? rawTo : dateFrom;
  if (dateFrom > dateTo) {
    [dateFrom, dateTo] = [dateTo, dateFrom];
  }

  const mode = searchParams.get("mode") || "best";
  const branch = searchParams.get("branch") || "";
  const branchesParam = searchParams.get("branches") || "";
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

  const dateFormatted = formatDateRangeLong(dateFrom, dateTo);
  const dateRangeKey = getDateRangeKey(dateFrom, dateTo);
  const defaults = await loadHrReportDefaults(admin.fullName);
  const smtpConfigured = isEmailConfigured();

  // Demo Mode Data
  if (isDemo) {
    const allowedBranches = new Set(branchCodes);
    const demoCandidates = MOCK_TRAINEES.filter((t) => {
      if (!hasGlobalScope && t.branchCode !== admin.branchCode) return false;
      if (hasGlobalScope && branchCodes.length > 0 && !allowedBranches.has(t.branchCode)) return false;
      return t.examScore !== null && t.examScore !== undefined;
    });

    const participants = demoCandidates.map((t, idx) => {
      const score = Number(t.examScore) || 0;
      const passedCases = t.examPassed ? (score >= 95 ? 7 : 6) : 4;
      const rowDateIso = idx % 2 === 0 ? dateFrom : dateTo;
      return {
        attemptId: `demo-att-${t.id}-${rowDateIso}`,
        userId: t.id,
        participantName: t.fullName,
        email: t.email,
        branchCode: t.branchCode,
        branchName: t.branchName,
        branchAssigned: `${t.branchCode} - ${t.branchName}`,
        dateDisplay: formatSlashDate(rowDateIso),
        attemptTimeDisplay: `${1 + (idx % 2)}:${idx % 2 === 0 ? "15" : "40"} PM`,
        scoreDisplay: `${passedCases} / 7`,
        ratingDisplay: `${score.toFixed(2)}%`,
        score,
        passed: Boolean(t.examPassed),
        scenarioTitle: "Comprehensive Practical Cashier Certification Exam",
      };
    });

    return NextResponse.json({
      dateFrom,
      dateTo,
      dateIso: dateRangeKey,
      dateFormatted,
      smtpConfigured,
      isDemo: true,
      defaults,
      lastSentReport: null,
      availableDates: [todayIso],
      participants,
    });
  }

  try {
    const conditions: string[] = [
      "sa.scenario_id = 'exam-practical'",
      "sa.timestamp >= DATE_SUB(?, INTERVAL 1 DAY)",
      "sa.timestamp < DATE_ADD(?, INTERVAL 2 DAY)",
    ];
    const params: any[] = [dateFrom, dateTo];

    if (!hasGlobalScope) {
      conditions.push("u.branch_code = ?");
      params.push(admin.branchCode);
    } else if (branchCodes.length > 0) {
      conditions.push(`u.branch_code IN (${branchCodes.map(() => "?").join(", ")})`);
      params.push(...branchCodes);
    }

    const rawAttempts = await query<any[]>(
      `SELECT
         sa.id AS attempt_id,
         sa.user_id,
         sa.scenario_id,
         sa.scenario_title,
         sa.score,
         sa.passed,
         sa.steps_completed,
         sa.total_steps,
         sa.case_results,
         sa.timestamp,
         u.full_name,
         u.email,
         u.branch_code,
         b.name AS branch_name
       FROM scenario_attempts sa
       JOIN users u ON sa.user_id = u.id
       JOIN branches b ON u.branch_code = b.code
       WHERE ${conditions.join(" AND ")}
       ORDER BY sa.timestamp DESC`,
      params
    );

    // Manila Date Range Filter
    const matchingDateAttempts = (rawAttempts || []).filter((r) => {
      const attemptIso = toManilaDateIso(r.timestamp);
      return Boolean(attemptIso && attemptIso >= dateFrom && attemptIso <= dateTo);
    });

    // Attempt Deduplication
    let selectedRows = matchingDateAttempts;
    if (mode === "best") {
      const bestByUser = new Map<string, any>();
      for (const r of matchingDateAttempts) {
        const existing = bestByUser.get(r.user_id);
        if (!existing) {
          bestByUser.set(r.user_id, r);
          continue;
        }
        const rPassed = Number(r.passed) || 0;
        const ePassed = Number(existing.passed) || 0;
        const rScore = Number(r.score) || 0;
        const eScore = Number(existing.score) || 0;
        if (
          rPassed > ePassed ||
          (rPassed === ePassed && rScore > eScore) ||
          (rPassed === ePassed &&
            rScore === eScore &&
            new Date(r.timestamp).getTime() > new Date(existing.timestamp).getTime())
        ) {
          bestByUser.set(r.user_id, r);
        }
      }
      selectedRows = Array.from(bestByUser.values());
    } else if (mode === "latest") {
      const latestByUser = new Map<string, any>();
      for (const r of matchingDateAttempts) {
        if (!latestByUser.has(r.user_id)) {
          latestByUser.set(r.user_id, r);
        }
      }
      selectedRows = Array.from(latestByUser.values());
    }

    // Chronological Sort
    selectedRows.sort(
      (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    );

    const participants = selectedRows.map((r) => {
      const score = Number(r.score) || 0;
      const attemptIso = toManilaDateIso(r.timestamp) || dateFrom;
      return {
        attemptId: r.attempt_id,
        userId: r.user_id,
        participantName: r.full_name,
        email: r.email,
        branchCode: r.branch_code,
        branchName: r.branch_name,
        branchAssigned: `${r.branch_code} - ${r.branch_name}`,
        dateDisplay: formatSlashDate(attemptIso),
        attemptTimeDisplay: formatManilaTime(r.timestamp),
        scoreDisplay: computeScoreDisplay(r),
        ratingDisplay: `${score.toFixed(2)}%`,
        score,
        passed: Boolean(r.passed),
        scenarioTitle: r.scenario_title,
      };
    });

    // Recent Exam Dates Lookup
    const branchFilterSql = !hasGlobalScope
      ? "AND u.branch_code = ?"
      : branchCodes.length > 0
      ? `AND u.branch_code IN (${branchCodes.map(() => "?").join(", ")})`
      : "";
    const branchFilterParams = !hasGlobalScope
      ? [admin.branchCode]
      : branchCodes.length > 0
      ? branchCodes
      : [];

    const recentTimestamps = await query<Array<{ timestamp: Date }>>(
      `SELECT sa.timestamp
       FROM scenario_attempts sa
       JOIN users u ON sa.user_id = u.id
       WHERE sa.scenario_id = 'exam-practical' ${branchFilterSql}
       ORDER BY sa.timestamp DESC
       LIMIT 200`,
      branchFilterParams
    );

    const availableDates = Array.from(
      new Set(
        (recentTimestamps || [])
          .map((r) => toManilaDateIso(r.timestamp))
          .filter(Boolean)
      )
    ).slice(0, 15);

    // Last Sent Audit Check
    let lastSentReport: {
      sentAt: string;
      actorName: string;
      recipientCount: number;
      traineeCount: number;
    } | null = null;

    try {
      const auditRows = await query<any[]>(
        `SELECT al.created_at, al.details, u.full_name AS actor_name
         FROM audit_log al
         LEFT JOIN users u ON al.actor_id = u.id
         WHERE al.action = 'hr_exam_report_sent'
         ORDER BY al.created_at DESC
         LIMIT 25`
      );
      for (const log of auditRows || []) {
        try {
          const details = log.details ? JSON.parse(log.details) : null;
          if (
            details?.dateRangeKey === dateRangeKey ||
            (dateFrom === dateTo && details?.dateIso === dateFrom)
          ) {
            lastSentReport = {
              sentAt: new Date(log.created_at).toISOString(),
              actorName: log.actor_name || details.actorName || "Administrator",
              recipientCount: Number(details.recipientCount) || 0,
              traineeCount: Number(details.traineeCount) || 0,
            };
            break;
          }
        } catch {}
      }
    } catch {}

    return NextResponse.json({
      dateFrom,
      dateTo,
      dateIso: dateRangeKey,
      dateFormatted,
      smtpConfigured,
      isDemo: false,
      defaults,
      lastSentReport,
      availableDates,
      participants,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Failed to load exam results for date range." },
      { status: 500 }
    );
  }
}

// Save Default HR Report Settings (PUT)
export async function PUT(request: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.authorized) return auth.errorResponse!;

  const admin = auth.user!;
  const isDemo = admin.id.startsWith("demo-");

  try {
    const body = await request.json();
    const recipientsList = parseEmailList(body.recipients);
    const ccList = parseEmailList(body.cc);

    for (const email of [...recipientsList, ...ccList]) {
      if (!EMAIL_REGEX.test(email)) {
        return NextResponse.json(
          { error: `Invalid email address: ${email}` },
          { status: 400 }
        );
      }
    }

    await saveHrReportDefaults(
      {
        recipients: recipientsList.join(", "),
        cc: ccList.join(", "),
        greeting: String(body.greeting || "").trim() || "Good day, Ms. Hya and Team!",
        trainorName: String(body.trainorName || "").trim(),
        signatureName: String(body.signatureName || "").trim() || admin.fullName,
        signatureTitle: String(body.signatureTitle || "").trim(),
      },
      isDemo
    );

    return NextResponse.json({
      success: true,
      message: "Default HR report settings saved.",
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Failed to save HR report settings." },
      { status: 500 }
    );
  }
}

// Send HR Exam Report Email (POST)
export async function POST(request: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.authorized) return auth.errorResponse!;

  const admin = auth.user!;
  const isDemo = admin.id.startsWith("demo-");

  try {
    const body = await request.json();
    const rawFrom = String(body.dateFrom || body.dateIso || "").trim();
    const rawTo = String(body.dateTo || rawFrom || "").trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(rawFrom) || !/^\d{4}-\d{2}-\d{2}$/.test(rawTo)) {
      return NextResponse.json(
        { error: "Please select a valid training date range." },
        { status: 400 }
      );
    }

    const dateFrom = rawFrom <= rawTo ? rawFrom : rawTo;
    const dateTo = rawFrom <= rawTo ? rawTo : rawFrom;
    const rawReportDate = String(body.reportDate || "").trim();
    const hasCustomReportDate = /^\d{4}-\d{2}-\d{2}$/.test(rawReportDate);
    const dateRangeKey = hasCustomReportDate
      ? rawReportDate
      : getDateRangeKey(dateFrom, dateTo);
    const dateFormatted = hasCustomReportDate
      ? formatDateRangeLong(rawReportDate, rawReportDate)
      : formatDateRangeLong(dateFrom, dateTo);

    const toList = parseEmailList(body.recipients);
    const ccList = parseEmailList(body.cc);

    if (toList.length === 0) {
      return NextResponse.json(
        { error: "Please enter at least one HR recipient email address." },
        { status: 400 }
      );
    }

    for (const email of [...toList, ...ccList]) {
      if (!EMAIL_REGEX.test(email)) {
        return NextResponse.json(
          { error: `Invalid email address: ${email}` },
          { status: 400 }
        );
      }
    }

    const inputRows = Array.isArray(body.rows) ? body.rows : [];
    if (inputRows.length === 0) {
      return NextResponse.json(
        { error: "Please select at least one trainee result to include in the report." },
        { status: 400 }
      );
    }

    const timeSlot = String(body.timeSlot || "").trim() || "1PM-3PM";
    const trainorName =
      String(body.trainorName || "").trim() ||
      admin.fullName.split(" ")[0] ||
      "Admin";
    const greeting =
      String(body.greeting || "").trim() || "Good day, Ms. Hya and Team!";
    const customNote = String(body.customNote || "").trim();
    const signatureName =
      String(body.signatureName || "").trim() || admin.fullName;
    const signatureTitle = String(body.signatureTitle || "").trim();
    const attachCsv = body.attachCsv !== false;
    const saveDefaults = Boolean(body.saveDefaults);

    const formattedRows: HrExamReportRow[] = inputRows.map((r: any) => ({
      participantName: String(r.participantName || ""),
      branchAssigned: String(r.branchAssigned || ""),
      dateDisplay: String(r.dateDisplay || formatSlashDate(dateFrom)),
      timeDisplay: String(r.timeDisplay || timeSlot),
      scoreDisplay: String(r.scoreDisplay || ""),
      ratingDisplay: String(r.ratingDisplay || ""),
      passed: Boolean(r.passed),
      trainorName: String(r.trainorName || trainorName),
    }));

    if (saveDefaults) {
      await saveHrReportDefaults(
        {
          recipients: toList.join(", "),
          cc: ccList.join(", "),
          greeting,
          trainorName,
          signatureName,
          signatureTitle,
        },
        isDemo
      );
    }

    if (isDemo) {
      return NextResponse.json({
        success: true,
        sent: true,
        isDemo: true,
        message: `Demo Mode: Simulated sending HR exam report (${formattedRows.length} trainee${formattedRows.length === 1 ? "" : "s"}) to ${toList.join(", ")}.`,
      });
    }

    const emailResult = await sendHrExamReportEmail({
      to: toList,
      cc: ccList,
      reportDateFormatted: dateFormatted,
      reportDateIso: dateRangeKey,
      greeting,
      customNote,
      rows: formattedRows,
      signatureName,
      signatureTitle,
      attachCsv,
    });

    if (!emailResult.sent) {
      return NextResponse.json(
        {
          error:
            emailResult.error ||
            "Failed to send email. Verify SMTP settings in your server environment.",
        },
        { status: 500 }
      );
    }

    // Audit Log Entry
    try {
      await query(
        `INSERT INTO audit_log (actor_id, action, details)
         VALUES (?, 'hr_exam_report_sent', ?)`,
        [
          admin.id,
          JSON.stringify({
            actorName: admin.fullName,
            dateFrom,
            dateTo,
            reportDate: hasCustomReportDate ? rawReportDate : null,
            dateRangeKey,
            dateIso: dateFrom,
            recipients: toList,
            cc: ccList,
            recipientCount: toList.length + ccList.length,
            traineeCount: formattedRows.length,
            passedCount: formattedRows.filter((r) => r.passed).length,
            failedCount: formattedRows.filter((r) => !r.passed).length,
            timeSlot,
            trainorName,
          }),
        ]
      );
    } catch {}

    return NextResponse.json({
      success: true,
      sent: true,
      recipientCount: toList.length + ccList.length,
      traineeCount: formattedRows.length,
      message: `HR exam report for ${dateFormatted} sent to ${toList.length} recipient${toList.length === 1 ? "" : "s"}.`,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Failed to send HR exam report." },
      { status: 500 }
    );
  }
}
