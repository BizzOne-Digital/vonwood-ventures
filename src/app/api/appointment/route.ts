import { NextResponse } from "next/server";
import { appointmentSchema } from "@/lib/validations";
import { getActiveServices, getSettings } from "@/lib/content";
import { DIVISION_LABELS, GENERAL_INQUIRY } from "@/lib/defaults";
import { rateLimit } from "@/lib/rate-limit";
import { clientKey, isSameOrigin } from "@/lib/request";
import { sendAppointmentEmail, SmtpNotConfiguredError } from "@/lib/smtp";

const json = (status: number, body: Record<string, unknown>) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(request: Request) {
  if (!(await isSameOrigin())) return json(403, { success: false, message: "Request blocked." });

  const raw = await request.text();
  if (raw.length > 10_000) return json(413, { success: false, message: "Your request is too large." });

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return json(400, { success: false, message: "Invalid request." });
  }

  // Honeypot: pretend success to bots without validating or sending anything.
  if (body && typeof body === "object" && typeof (body as { company?: unknown }).company === "string" && (body as { company: string }).company.trim()) {
    return json(200, { success: true });
  }

  const parsed = appointmentSchema.safeParse(body);
  if (!parsed.success) {
    return json(422, { success: false, message: "Please check the highlighted fields.", errors: parsed.error.flatten().fieldErrors });
  }
  const data = parsed.data;

  const limit = await rateLimit("appointment", await clientKey(), 5, 600);
  if (!limit.ok) {
    return json(429, { success: false, message: "Too many requests. Please wait a few minutes or call us directly." });
  }

  const [services, settings] = await Promise.all([getActiveServices(), getSettings()]);
  let serviceTitle: string;
  let divisionLabel: string;
  if (data.service === GENERAL_INQUIRY.slug) {
    serviceTitle = GENERAL_INQUIRY.title;
    divisionLabel = "General";
  } else {
    const svc = services.find((s) => s.slug === data.service);
    if (!svc) return json(422, { success: false, message: "Please select a valid service.", errors: { service: ["Please select a valid service."] } });
    serviceTitle = svc.title;
    divisionLabel = DIVISION_LABELS[svc.division];
  }

  try {
    await sendAppointmentEmail({
      fullName: data.fullName,
      email: data.email,
      phone: data.phone,
      details: data.details ?? "",
      serviceTitle,
      divisionLabel,
      businessName: settings.brand.businessName,
    });
  } catch (err) {
    if (err instanceof SmtpNotConfiguredError) {
      console.error("[appointment] SMTP is not configured.");
      return json(503, {
        success: false,
        message: `Online requests are temporarily unavailable. Please call ${settings.contact.phone} or email ${settings.contact.email}.`,
      });
    }
    console.error("[appointment] email delivery failed:", (err as Error).message);
    return json(502, {
      success: false,
      message: `We could not send your request right now. Please try again, or call ${settings.contact.phone}.`,
    });
  }

  return json(200, { success: true });
}
