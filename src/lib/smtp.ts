import "server-only";
import nodemailer, { type Transporter } from "nodemailer";
import { escapeHtml, singleLine } from "./utils";

export class SmtpNotConfiguredError extends Error {}

function smtpConfig() {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_SECURE, FROM_EMAIL } = process.env;
  if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASS || !FROM_EMAIL) {
    throw new SmtpNotConfiguredError("Email delivery is not configured.");
  }
  return {
    host: SMTP_HOST,
    port: Number(SMTP_PORT),
    secure: SMTP_SECURE === "true" || Number(SMTP_PORT) === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
    from: FROM_EMAIL,
    to: process.env.APPOINTMENT_TO_EMAIL || "signings@vonwoodventuresllc.com",
  };
}

let transporter: Transporter | null = null;

export type AppointmentEmail = {
  fullName: string;
  email: string;
  phone: string;
  serviceTitle: string;
  divisionLabel: string;
  details: string;
  businessName: string;
};

export async function sendAppointmentEmail(a: AppointmentEmail) {
  const cfg = smtpConfig();
  transporter ??= nodemailer.createTransport({
    host: cfg.host,
    port: cfg.port,
    secure: cfg.secure,
    auth: cfg.auth,
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
  });

  const submitted = new Intl.DateTimeFormat("en-US", {
    dateStyle: "full",
    timeStyle: "short",
    timeZone: "America/New_York",
  }).format(new Date());

  const rows: [string, string][] = [
    ["Customer name", a.fullName],
    ["Customer email", a.email],
    ["Phone number", a.phone],
    ["Selected service", a.serviceTitle],
    ["Service division", a.divisionLabel],
    ["Submitted", `${submitted} (Eastern)`],
  ];

  const html = `<!doctype html><html><body style="margin:0;background:#F8F4EA;font-family:Arial,Helvetica,sans-serif;color:#111">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F8F4EA;padding:28px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#FFFCF7;border:1px solid #E6DED2;border-radius:14px;overflow:hidden">
<tr><td style="background:#234735;padding:26px 30px;border-bottom:3px solid #C5A047">
<div style="font-family:Georgia,serif;font-size:22px;color:#fff">${escapeHtml(a.businessName)}</div>
<div style="font-size:13px;color:#E8B8C4;letter-spacing:.12em;text-transform:uppercase;margin-top:6px">New appointment request</div></td></tr>
<tr><td style="padding:26px 30px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:15px">
${rows
  .map(
    ([k, v]) =>
      `<tr><td style="padding:10px 0;border-bottom:1px solid #E6DED2;color:#60665F;width:40%;vertical-align:top">${k}</td><td style="padding:10px 0;border-bottom:1px solid #E6DED2;color:#173528;font-weight:bold">${escapeHtml(v)}</td></tr>`
  )
  .join("")}
</table>
<div style="margin-top:22px;font-size:13px;color:#60665F;text-transform:uppercase;letter-spacing:.1em">Additional details</div>
<div style="margin-top:8px;padding:14px 16px;background:#F9EAEE;border-radius:10px;font-size:15px;line-height:1.6;white-space:pre-wrap">${a.details ? escapeHtml(a.details) : "None provided."}</div>
<p style="margin-top:22px;font-size:13px;color:#60665F">Reply to this email to respond directly to ${escapeHtml(a.fullName)}.</p>
</td></tr></table></td></tr></table></body></html>`;

  const text = [
    "New Appointment Request",
    "",
    ...rows.map(([k, v]) => `${k}: ${v}`),
    "",
    "Additional details:",
    a.details || "None provided.",
  ].join("\n");

  await transporter.sendMail({
    from: { name: singleLine(a.businessName), address: cfg.from },
    to: cfg.to,
    replyTo: { name: singleLine(a.fullName), address: singleLine(a.email) },
    subject: `New Appointment Request — ${singleLine(a.businessName)}`,
    text,
    html,
  });
}
