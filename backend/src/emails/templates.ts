import { baseEmailLayout } from "./layout.js";

export function invoiceReminderEmail(input: {
  transactionId: string;
  amount: number;
  currency: string;
  dueDate: string;
  stage: "reminder_1" | "reminder_2" | "final_notice";
  dashboardUrl?: string;
}) {
  const stageLabels = {
    reminder_1: "Payment Reminder",
    reminder_2: "Second Payment Reminder",
    final_notice: "Final Notice Before Escalation"
  };

  const introByStage = {
    reminder_1:
      "This is a reminder that your protected invoice is overdue.",
    reminder_2:
      "Your protected invoice remains unpaid. Please settle it promptly to avoid further escalation.",
    final_notice:
      "This is the final notice before escalation is initiated through the protected transaction system."
  };

  const bodyHtml = `
    <p style="margin:0 0 16px;">${introByStage[input.stage]}</p>

    <div style="background:#f9fafb; border:1px solid #e5e7eb; border-radius:14px; padding:16px; margin:18px 0;">
      <p style="margin:0 0 8px;"><strong>Transaction ID:</strong> ${input.transactionId}</p>
      <p style="margin:0 0 8px;"><strong>Amount:</strong> ${input.currency} ${input.amount.toFixed(2)}</p>
      <p style="margin:0;"><strong>Due Date:</strong> ${input.dueDate}</p>
    </div>

    <p style="margin:0;">Please resolve this payment promptly to avoid enforcement action.</p>
  `;

  return {
    subject: `${stageLabels[input.stage]} — ${input.transactionId}`,
    html: baseEmailLayout({
      eyebrow: "Payment Enforcement",
      title: stageLabels[input.stage],
      bodyHtml,
      ctaLabel: input.dashboardUrl ? "View Transaction" : undefined,
      ctaUrl: input.dashboardUrl,
      footerNote: "This notification is part of your protected transaction workflow."
    })
  };
}

export function partnerAssignmentEmail(input: {
  transactionId: string;
  jurisdiction?: string | null;
  dashboardUrl?: string;
}) {
  const bodyHtml = `
    <p style="margin:0 0 16px;">You have been assigned a new escalation matter.</p>
    <div style="background:#f9fafb; border:1px solid #e5e7eb; border-radius:14px; padding:16px; margin:18px 0;">
      <p style="margin:0 0 8px;"><strong>Transaction ID:</strong> ${input.transactionId}</p>
      <p style="margin:0;"><strong>Jurisdiction:</strong> ${input.jurisdiction ?? "Unspecified"}</p>
    </div>
  `;

  return {
    subject: `New assignment — ${input.transactionId}`,
    html: baseEmailLayout({
      eyebrow: "Partner Assignment",
      title: "New Escalation Assigned",
      bodyHtml,
      ctaLabel: input.dashboardUrl ? "Open Assignment" : undefined,
      ctaUrl: input.dashboardUrl
    })
  };
}

export function slaBreachEmail(input: {
  transactionId: string;
  dashboardUrl?: string;
}) {
  const bodyHtml = `
    <p style="margin:0 0 16px;">Your assigned matter has exceeded the acceptance SLA.</p>
    <div style="background:#fef2f2; border:1px solid #fecaca; border-radius:14px; padding:16px; margin:18px 0;">
      <p style="margin:0;"><strong>Transaction ID:</strong> ${input.transactionId}</p>
    </div>
    <p style="margin:0;">Please respond immediately or the matter may be reassigned.</p>
  `;

  return {
    subject: `SLA breach warning — ${input.transactionId}`,
    html: baseEmailLayout({
      eyebrow: "Partner SLA",
      title: "Assignment Requires Attention",
      bodyHtml,
      ctaLabel: input.dashboardUrl ? "Review Assignment" : undefined,
      ctaUrl: input.dashboardUrl
    })
  };
}
