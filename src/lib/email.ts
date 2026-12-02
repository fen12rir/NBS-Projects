import nodemailer from "nodemailer";

export interface EmailResult {
  sent: boolean;
  skipped?: boolean;
  error?: string;
}

export function isEmailConfigured(): boolean {
  return Boolean(
    process.env.SMTP_HOST &&
      process.env.SMTP_USER &&
      process.env.SMTP_PASS
  );
}

function createTransporter() {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT) || 587;
  const secure =
    process.env.SMTP_SECURE === "true" ||
    process.env.SMTP_SECURE === "1" ||
    port === 465;

  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

function getFromAddress(): string {
  return (
    process.env.SMTP_FROM ||
    `"National Book Store POS Training" <${process.env.SMTP_USER || "noreply@nbs.com.ph"}>`
  );
}

function getPortalLoginUrl(): string {
  const base = (process.env.NEXT_PUBLIC_APP_URL || "").replace(/\/+$/, "");
  return base ? `${base}/login` : "";
}

export async function sendAccountApprovalEmail(params: {
  to: string;
  fullName: string;
  branchName?: string;
  accessDays?: number | null;
  isUnlimited?: boolean;
}): Promise<EmailResult> {
  if (!isEmailConfigured()) {
    console.info(
      `[Email] SMTP not configured. Skipping approval email to ${params.to}.`
    );
    return { sent: false, skipped: true };
  }

  try {
    const transporter = createTransporter();
    const loginUrl = getPortalLoginUrl();
    const accessLabel = params.isUnlimited
      ? "Unlimited access"
      : `${params.accessDays || 30} days`;

    const subject = "Approved: Your NBS POS Training Account is Ready";
    const text = [
      `Hello ${params.fullName},`,
      "",
      "Good news! Your National Book Store POS Training Portal account has been APPROVED by your administrator.",
      "",
      `Branch: ${params.branchName || "National Book Store"}`,
      `Training Access Duration: ${accessLabel}`,
      "",
      loginUrl
        ? `You can now sign in and start your cashier training modules here:\n${loginUrl}`
        : "You can now sign in to the NBS POS Training Portal using your registered email and password to start your cashier training modules.",
      "",
      "Best regards,",
      "National Book Store POS Training Team",
    ].join("\n");

    const html = `
      <div style="font-family: Arial, Helvetica, sans-serif; max-width: 560px; margin: 0 auto; color: #0f172a; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;">
        <div style="background: #0f172a; padding: 20px 24px; display: flex; align-items: center;">
          <span style="background: #E4002B; color: #ffffff; font-weight: 800; font-size: 18px; padding: 4px 10px; letter-spacing: -0.5px; display: inline-block; margin-right: 12px;">NBS</span>
          <span style="color: #ffffff; font-weight: 700; font-size: 15px;">POS Training Portal</span>
        </div>
        <div style="padding: 24px;">
          <div style="display: inline-block; background: #ecfdf5; color: #047857; border: 1px solid #a7f3d0; font-size: 11px; font-weight: 700; text-transform: uppercase; padding: 4px 10px; margin-bottom: 14px;">
            Account Approved
          </div>
          <h2 style="margin: 0 0 12px 0; font-size: 20px; color: #0f172a;">Welcome, ${params.fullName}!</h2>
          <p style="margin: 0 0 16px 0; font-size: 14px; line-height: 1.6; color: #334155;">
            Your National Book Store Cashier POS Training account has been <strong>approved</strong>. You can now sign in to complete your training modules and practice on the POS simulator.
          </p>
          <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 14px 16px; margin-bottom: 20px; font-size: 13px; color: #334155;">
            <div style="margin-bottom: 6px;"><strong>Assigned Branch:</strong> ${params.branchName || "National Book Store"}</div>
            <div><strong>Training Access:</strong> ${accessLabel}</div>
          </div>
          ${
            loginUrl
              ? `<div style="margin-bottom: 20px;">
                  <a href="${loginUrl}" style="display: inline-block; background: #E4002B; color: #ffffff; text-decoration: none; font-weight: 700; font-size: 14px; padding: 11px 22px; border-radius: 8px;">
                    Sign In to Training Portal
                  </a>
                </div>`
              : ""
          }
          <p style="margin: 0; font-size: 12px; color: #64748b;">
            Use the email address and password you created during sign-up.
          </p>
        </div>
        <div style="background: #f8fafc; border-top: 1px solid #e2e8f0; padding: 14px 24px; font-size: 11px; color: #64748b;">
          National Book Store • Cashier POS Training &amp; Practice Portal
        </div>
      </div>
    `;

    await transporter.sendMail({
      from: getFromAddress(),
      to: params.to,
      subject,
      text,
      html,
    });

    return { sent: true };
  } catch (err: any) {
    console.error("[Email] Failed to send approval email:", err?.message || err);
    return { sent: false, error: err?.message || "Email send failed" };
  }
}

export async function sendPosCredentialsEmail(params: {
  to: string;
  fullName: string;
  branchCode: string;
  branchName?: string;
  posUsername: string;
  posPassword: string;
}): Promise<EmailResult> {
  if (!isEmailConfigured()) {
    console.info(
      `[Email] SMTP not configured. Skipping POS credentials email to ${params.to}.`
    );
    return { sent: false, skipped: true };
  }

  try {
    const transporter = createTransporter();
    const base = (process.env.NEXT_PUBLIC_APP_URL || "").replace(/\/+$/, "");
    const simulatorUrl = base ? `${base}/simulator` : "";
    const storeDisplay = params.branchName
      ? `${params.branchCode} (${params.branchName})`
      : params.branchCode;

    const subject = "POS Simulator Credentials: Your Unique NBS Terminal Login";
    const text = [
      `Hello ${params.fullName},`,
      "",
      "Here are your unique POS Terminal Simulator login credentials. Use these whenever the NBS POS Simulator displays the green USER LOGIN screen:",
      "",
      `POS UserName (Clerk ID): ${params.posUsername}`,
      `POS Password: ${params.posPassword}`,
      "",
      "Terminal Header Details:",
      `- Clerk Name: ${params.fullName}`,
      `- Store No. (Str No.): ${storeDisplay}`,
      `- Register No. (Reg No.): 0004`,
      "",
      simulatorUrl
        ? `Open the POS Terminal Simulator:\n${simulatorUrl}`
        : "Sign in to the NBS POS Training Portal and launch any practice lesson or the Practical Exam to use your POS terminal credentials.",
      "",
      "Keep these credentials handy for your Lesson 2-2 Sign-On practice and the Final Practical Certification Exam.",
      "",
      "Best regards,",
      "National Book Store POS Training Team",
    ].join("\n");

    const html = `
      <div style="font-family: Arial, Helvetica, sans-serif; max-width: 560px; margin: 0 auto; color: #0f172a; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;">
        <div style="background: #0f172a; padding: 20px 24px; display: flex; align-items: center;">
          <span style="background: #E4002B; color: #ffffff; font-weight: 800; font-size: 18px; padding: 4px 10px; letter-spacing: -0.5px; display: inline-block; margin-right: 12px;">NBS</span>
          <span style="color: #ffffff; font-weight: 700; font-size: 15px;">POS Terminal Simulator Credentials</span>
        </div>
        <div style="padding: 24px;">
          <div style="display: inline-block; background: #eff6ff; color: #1d4ed8; border: 1px solid #bfdbfe; font-size: 11px; font-weight: 700; text-transform: uppercase; padding: 4px 10px; margin-bottom: 14px;">
            POS Terminal Access
          </div>
          <h2 style="margin: 0 0 12px 0; font-size: 20px; color: #0f172a;">Your Unique POS Register Login</h2>
          <p style="margin: 0 0 16px 0; font-size: 14px; line-height: 1.6; color: #334155;">
            Hello <strong>${params.fullName}</strong>, use the credentials below whenever you sign on to the <strong>USER LOGIN</strong> screen inside the NBS POS Simulator (including Lesson 2-2 and the Practical Exam):
          </p>
          <div style="background: #1e293b; color: #f8fafc; border-radius: 10px; padding: 18px 20px; margin-bottom: 18px; font-family: 'Courier New', Courier, monospace;">
            <div style="font-size: 11px; text-transform: uppercase; letter-spacing: 1px; color: #94a3b8; margin-bottom: 10px;">
              POS USER LOGIN CREDENTIALS
            </div>
            <div style="margin-bottom: 8px; font-size: 15px;">
              <span style="color: #94a3b8;">UserName:</span>
              <strong style="color: #4ade80; font-size: 18px; margin-left: 8px;">${params.posUsername}</strong>
            </div>
            <div style="font-size: 15px;">
              <span style="color: #94a3b8;">Password:</span>
              <strong style="color: #facc15; font-size: 18px; margin-left: 8px;">${params.posPassword}</strong>
            </div>
          </div>
          <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 14px 16px; margin-bottom: 20px; font-size: 13px; color: #334155;">
            <div style="font-weight: 700; margin-bottom: 8px; color: #0f172a;">Assigned POS Terminal Header Data:</div>
            <div style="margin-bottom: 4px;"><strong>Clerk:</strong> ${params.fullName}</div>
            <div style="margin-bottom: 4px;"><strong>Str No.:</strong> ${storeDisplay}</div>
            <div><strong>Reg No.:</strong> 0004</div>
          </div>
          ${
            simulatorUrl
              ? `<div style="margin-bottom: 18px;">
                  <a href="${simulatorUrl}" style="display: inline-block; background: #16a34a; color: #ffffff; text-decoration: none; font-weight: 700; font-size: 14px; padding: 11px 22px; border-radius: 8px;">
                    Launch POS Terminal Simulator
                  </a>
                </div>`
              : ""
          }
          <p style="margin: 0; font-size: 12px; color: #64748b;">
            Note: Your Portal Sign-In uses your registered email and password. The POS UserName and Password above are specifically for the cash register login screen inside the simulator.
          </p>
        </div>
        <div style="background: #f8fafc; border-top: 1px solid #e2e8f0; padding: 14px 24px; font-size: 11px; color: #64748b;">
          National Book Store • Cashier POS Training &amp; Practice Portal
        </div>
      </div>
    `;

    await transporter.sendMail({
      from: getFromAddress(),
      to: params.to,
      subject,
      text,
      html,
    });

    return { sent: true };
  } catch (err: any) {
    console.error("[Email] Failed to send POS credentials email:", err?.message || err);
    return { sent: false, error: err?.message || "Email send failed" };
  }
}

export async function sendAccountRejectionEmail(params: {
  to: string;
  fullName: string;
  branchName?: string;
  reason?: string;
}): Promise<EmailResult> {
  if (!isEmailConfigured()) {
    console.info(
      `[Email] SMTP not configured. Skipping rejection email to ${params.to}.`
    );
    return { sent: false, skipped: true };
  }

  try {
    const transporter = createTransporter();
    const reasonText =
      params.reason?.trim() || "Registration declined by administrator.";

    const subject = "Update on Your NBS POS Training Account Registration";
    const text = [
      `Hello ${params.fullName},`,
      "",
      "We regret to inform you that your National Book Store POS Training Portal registration was not approved at this time.",
      "",
      `Branch: ${params.branchName || "National Book Store"}`,
      `Reason: ${reasonText}`,
      "",
      "If you believe this was a mistake or need assistance, please coordinate with your branch supervisor or store manager.",
      "",
      "Best regards,",
      "National Book Store POS Training Team",
    ].join("\n");

    const html = `
      <div style="font-family: Arial, Helvetica, sans-serif; max-width: 560px; margin: 0 auto; color: #0f172a; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;">
        <div style="background: #0f172a; padding: 20px 24px; display: flex; align-items: center;">
          <span style="background: #E4002B; color: #ffffff; font-weight: 800; font-size: 18px; padding: 4px 10px; letter-spacing: -0.5px; display: inline-block; margin-right: 12px;">NBS</span>
          <span style="color: #ffffff; font-weight: 700; font-size: 15px;">POS Training Portal</span>
        </div>
        <div style="padding: 24px;">
          <div style="display: inline-block; background: #fff1f2; color: #be123c; border: 1px solid #fecdd3; font-size: 11px; font-weight: 700; text-transform: uppercase; padding: 4px 10px; margin-bottom: 14px;">
            Registration Declined
          </div>
          <h2 style="margin: 0 0 12px 0; font-size: 20px; color: #0f172a;">Hello, ${params.fullName}</h2>
          <p style="margin: 0 0 16px 0; font-size: 14px; line-height: 1.6; color: #334155;">
            Your registration for the National Book Store Cashier POS Training Portal was not approved at this time.
          </p>
          <div style="background: #fff1f2; border: 1px solid #fecdd3; border-radius: 8px; padding: 14px 16px; margin-bottom: 20px; font-size: 13px; color: #881337;">
            <div style="margin-bottom: 6px;"><strong>Branch:</strong> ${params.branchName || "National Book Store"}</div>
            <div><strong>Reason:</strong> ${reasonText}</div>
          </div>
          <p style="margin: 0; font-size: 13px; line-height: 1.6; color: #475569;">
            Please contact your branch supervisor or store manager if you need clarification or wish to re-apply.
          </p>
        </div>
        <div style="background: #f8fafc; border-top: 1px solid #e2e8f0; padding: 14px 24px; font-size: 11px; color: #64748b;">
          National Book Store • Cashier POS Training &amp; Practice Portal
        </div>
      </div>
    `;

    await transporter.sendMail({
      from: getFromAddress(),
      to: params.to,
      subject,
      text,
      html,
    });

    return { sent: true };
  } catch (err: any) {
    console.error("[Email] Failed to send rejection email:", err?.message || err);
    return { sent: false, error: err?.message || "Email send failed" };
  }
}

export interface HrExamReportRow {
  participantName: string;
  branchAssigned: string;
  dateDisplay: string;
  timeDisplay: string;
  scoreDisplay: string;
  ratingDisplay: string;
  passed: boolean;
  trainorName: string;
}

export interface SendHrExamReportParams {
  to: string[];
  cc?: string[];
  reportDateFormatted: string;
  reportDateIso: string;
  greeting: string;
  customNote?: string;
  rows: HrExamReportRow[];
  signatureName: string;
  signatureTitle: string;
  attachCsv?: boolean;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function csvCell(value: string, forceText = false): string {
  const safe = value.replace(/"/g, '""');
  return forceText ? `"=""${safe}"""` : `"${safe}"`;
}

export function buildHrExamReportCsv(rows: HrExamReportRow[]): string {
  const headers = [
    "PARTICIPANTS",
    "BRANCH ASSIGNED",
    "DATE",
    "TIME",
    "SCORE",
    "RATING",
    "STATUS",
    "TRAINOR",
  ];
  const lines = [headers.join(",")];
  for (const r of rows) {
    lines.push(
      [
        csvCell(r.participantName),
        csvCell(r.branchAssigned),
        csvCell(r.dateDisplay, true),
        csvCell(r.timeDisplay),
        csvCell(r.scoreDisplay, true),
        csvCell(r.ratingDisplay),
        csvCell(r.passed ? "PASSED" : "FAILED"),
        csvCell(r.trainorName),
      ].join(",")
    );
  }
  return "\uFEFF" + lines.join("\r\n");
}

export function buildHrExamSummaryLine(rows: HrExamReportRow[]): string {
  const total = rows.length;
  const passedCount = rows.filter((r) => r.passed).length;
  const failedCount = total - passedCount;
  if (total > 0 && failedCount === 0) {
    return "All trainees successfully passed the exam.";
  }
  if (passedCount === 0) {
    return `0 out of ${total} trainee${total === 1 ? "" : "s"} passed the exam (${failedCount} did not pass).`;
  }
  return `${passedCount} out of ${total} trainee${total === 1 ? "" : "s"} successfully passed the exam (${failedCount} did not pass).`;
}

export async function sendHrExamReportEmail(
  params: SendHrExamReportParams
): Promise<EmailResult> {
  if (!isEmailConfigured()) {
    console.info(
      `[Email] SMTP not configured. Skipping HR exam report email to ${params.to.join(", ")}.`
    );
    return { sent: false, skipped: true, error: "SMTP is not configured on this server." };
  }

  try {
    const transporter = createTransporter();
    const subject = `POS Cashier Newbie Training Result ${params.reportDateFormatted}`;
    const summaryLine = buildHrExamSummaryLine(params.rows);
    const trimmedNote = params.customNote?.trim() || "";
    const referenceLine = params.attachCsv
      ? "Please see the summary table below and the attached CSV file for your reference."
      : "Please see the summary table below for your reference.";

    const textRows = params.rows.map(
      (r) =>
        `- ${r.participantName} | ${r.branchAssigned} | ${r.dateDisplay} | ${r.timeDisplay} | ${r.scoreDisplay} | ${r.ratingDisplay} | ${r.passed ? "PASSED" : "FAILED"} | ${r.trainorName}`
    );

    const text = [
      params.greeting,
      "",
      `Here are the results of the POS Cashier Newbie Exam conducted on ${params.reportDateFormatted}.`,
      "",
      summaryLine,
      ...(trimmedNote ? ["", trimmedNote] : []),
      "",
      referenceLine,
      "",
      "If you have any questions or concerns, please feel free to reach out.",
      "",
      "Thank you!",
      "",
      ...textRows,
      "",
      "Kind Regards,",
      params.signatureName,
      ...(params.signatureTitle ? [params.signatureTitle] : []),
    ].join("\n");

    const tableRowsHtml = params.rows
      .map(
        (r) => `
          <tr class="hr-row">
            <td class="hr-cell" style="border: 1px solid #475569; padding: 6px 8px; font-size: 12px; color: #0f172a; word-break: break-word;"><span class="m-lbl" style="display: none; mso-hide: all;">Participant: </span>${escapeHtml(r.participantName)}</td>
            <td class="hr-cell" style="border: 1px solid #475569; padding: 6px 8px; font-size: 12px; color: #0f172a; word-break: break-word;"><span class="m-lbl" style="display: none; mso-hide: all;">Branch: </span>${escapeHtml(r.branchAssigned)}</td>
            <td class="hr-cell hr-center" style="border: 1px solid #475569; padding: 6px 8px; font-size: 12px; color: #0f172a; text-align: center;"><span class="m-lbl" style="display: none; mso-hide: all;">Date: </span>${escapeHtml(r.dateDisplay)}</td>
            <td class="hr-cell hr-center" style="border: 1px solid #475569; padding: 6px 8px; font-size: 12px; color: #0f172a; text-align: center;"><span class="m-lbl" style="display: none; mso-hide: all;">Time: </span>${escapeHtml(r.timeDisplay)}</td>
            <td class="hr-cell hr-right" style="border: 1px solid #475569; padding: 6px 8px; font-size: 12px; color: #0f172a; text-align: right;"><span class="m-lbl" style="display: none; mso-hide: all;">Score: </span>${escapeHtml(r.scoreDisplay)}</td>
            <td class="hr-cell hr-right" style="border: 1px solid #475569; padding: 6px 8px; font-size: 12px; color: #0f172a; text-align: right;"><span class="m-lbl" style="display: none; mso-hide: all;">Rating: </span>${escapeHtml(r.ratingDisplay)}</td>
            <td class="hr-cell hr-center" style="border: 1px solid #475569; padding: 6px 8px; font-size: 12px; font-weight: 700; text-align: center; color: ${r.passed ? "#1d4ed8" : "#dc2626"};"><span class="m-lbl" style="display: none; mso-hide: all; color: #0f172a;">Status: </span>${r.passed ? "PASSED" : "FAILED"}</td>
            <td class="hr-cell hr-center" style="border: 1px solid #475569; padding: 6px 8px; font-size: 12px; color: #0f172a; text-align: center;"><span class="m-lbl" style="display: none; mso-hide: all;">Trainor: </span>${escapeHtml(r.trainorName)}</td>
          </tr>`
      )
      .join("");

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <style>
          @media only screen and (max-width: 640px) {
            .hr-table, .hr-table tbody { display: block !important; width: 100% !important; }
            .hr-table thead { display: none !important; }
            .hr-row {
              display: block !important;
              width: 100% !important;
              margin-bottom: 12px !important;
              border: 1px solid #94a3b8 !important;
              border-radius: 6px !important;
              background-color: #f8fafc !important;
              overflow: hidden !important;
            }
            .hr-cell {
              display: block !important;
              width: auto !important;
              border: none !important;
              border-bottom: 1px solid #e2e8f0 !important;
              text-align: left !important;
              padding: 6px 10px !important;
              font-size: 13px !important;
            }
            .hr-cell:last-child { border-bottom: none !important; }
            .m-lbl { display: inline !important; font-weight: 700 !important; color: #475569 !important; }
          }
        </style>
      </head>
      <body style="margin: 0; padding: 0;">
      <div style="font-family: Arial, Helvetica, sans-serif; color: #1e293b; font-size: 14px; line-height: 1.6; max-width: 920px;">
        <p style="margin: 0 0 16px 0;">${escapeHtml(params.greeting)}</p>
        <p style="margin: 0 0 16px 0;">
          Here are the results of the POS Cashier Newbie Exam conducted on <strong>${escapeHtml(params.reportDateFormatted)}</strong>.
        </p>
        <p style="margin: 0 0 16px 0;">${escapeHtml(summaryLine)}</p>
        ${trimmedNote ? `<p style="margin: 0 0 16px 0;">${escapeHtml(trimmedNote)}</p>` : ""}
        <p style="margin: 0 0 16px 0;">${escapeHtml(referenceLine)}</p>
        <p style="margin: 0 0 16px 0;">If you have any questions or concerns, please feel free to reach out.</p>
        <p style="margin: 0 0 12px 0;">Thank you!</p>

        <div style="width: 100%; overflow-x: auto; -webkit-overflow-scrolling: touch; margin: 0 0 24px 0;">
          <table class="hr-table" cellpadding="0" cellspacing="0" style="border-collapse: collapse; width: 100%; font-family: Arial, Helvetica, sans-serif;">
            <thead>
              <tr style="background-color: #cbd5e1;">
                <th style="border: 1px solid #475569; padding: 7px 8px; font-size: 11px; font-weight: 700; color: #0f172a; text-align: center; text-transform: uppercase;">PARTICIPANTS</th>
                <th style="border: 1px solid #475569; padding: 7px 8px; font-size: 11px; font-weight: 700; color: #0f172a; text-align: center; text-transform: uppercase;">BRANCH ASSIGNED</th>
                <th style="border: 1px solid #475569; padding: 7px 8px; font-size: 11px; font-weight: 700; color: #0f172a; text-align: center; text-transform: uppercase;">DATE</th>
                <th style="border: 1px solid #475569; padding: 7px 8px; font-size: 11px; font-weight: 700; color: #0f172a; text-align: center; text-transform: uppercase;">TIME</th>
                <th style="border: 1px solid #475569; padding: 7px 8px; font-size: 11px; font-weight: 700; color: #0f172a; text-align: center; text-transform: uppercase;">SCORE</th>
                <th style="border: 1px solid #475569; padding: 7px 8px; font-size: 11px; font-weight: 700; color: #0f172a; text-align: center; text-transform: uppercase;">RATING</th>
                <th style="border: 1px solid #475569; padding: 7px 8px; font-size: 11px; font-weight: 700; color: #0f172a; text-align: center; text-transform: uppercase;">STATUS</th>
                <th style="border: 1px solid #475569; padding: 7px 8px; font-size: 11px; font-weight: 700; color: #0f172a; text-align: center; text-transform: uppercase;">TRAINOR</th>
              </tr>
            </thead>
            <tbody>
              ${tableRowsHtml}
            </tbody>
          </table>
        </div>

        <p style="margin: 0;">Kind Regards,</p>
        <p style="margin: 2px 0 0 0; font-weight: 700; color: #0f172a;">${escapeHtml(params.signatureName)}</p>
        ${params.signatureTitle ? `<p style="margin: 0; color: #334155; font-size: 13px;">${escapeHtml(params.signatureTitle)}</p>` : ""}
      </div>
      </body>
      </html>
    `;

    const attachments = params.attachCsv
      ? [
          {
            filename: `pos-exam-results-${params.reportDateIso}.csv`,
            content: buildHrExamReportCsv(params.rows),
            contentType: "text/csv; charset=utf-8",
          },
        ]
      : undefined;

    await transporter.sendMail({
      from: getFromAddress(),
      to: params.to.join(", "),
      ...(params.cc && params.cc.length > 0 ? { cc: params.cc.join(", ") } : {}),
      subject,
      text,
      html,
      attachments,
    });

    return { sent: true };
  } catch (err: any) {
    console.error("[Email] Failed to send HR exam report:", err?.message || err);
    return { sent: false, error: err?.message || "Email send failed" };
  }
}
