import nodemailer from "nodemailer";
import type { CreateBookingInput } from "@/lib/db";

export interface AdminOrderEmailPayload extends CreateBookingInput {
  reference: string;
  tourTitle?: string;
  departureDate?: string;
}

function buildHtml(p: AdminOrderEmailPayload): string {
  const row = (label: string, value: string | number) =>
    `<tr><td style="padding:6px 12px;color:#2a6f97;font-size:13px;">${label}</td><td style="padding:6px 12px;color:#014f86;font-size:13px;font-weight:600;">${value}</td></tr>`;
  return `
  <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;border:1px solid #dbeaf5;border-radius:12px;overflow:hidden;">
    <div style="background:#014f86;padding:16px 24px;">
      <h2 style="color:#ffffff;margin:0;font-size:18px;">Шинэ захиалга ирлээ — ${p.reference}</h2>
    </div>
    <table style="width:100%;border-collapse:collapse;background:#f7fbfd;">
      ${row("Аялал", p.tourTitle ?? `#${p.tourId}`)}
      ${row("Явах огноо", p.departureDate ?? "-")}
      ${row("Том хүн", p.adults)}
      ${row("Хүүхэд", p.children)}
      ${row("Нийт дүн", `${p.totalPrice.toLocaleString()}₮`)}
    </table>
    <table style="width:100%;border-collapse:collapse;background:#ffffff;border-top:1px solid #dbeaf5;">
      ${row("Зорчигч", `${p.lastName} ${p.firstName}`)}
      ${row("Утас", p.phone)}
      ${row("И-мэйл", p.email)}
      ${p.registerNumber ? row("Регистр", p.registerNumber) : ""}
      ${p.passportNumber ? row("Паспорт", p.passportNumber) : ""}
    </table>
    <div style="padding:12px 24px;background:#f2f8fc;color:#2a6f97;font-size:12px;">
      Захиалгыг админ панелаас баталгаажуулна уу.
    </div>
  </div>`;
}

function buildText(p: AdminOrderEmailPayload): string {
  return [
    `Шинэ захиалга — ${p.reference}`,
    `Аялал: ${p.tourTitle ?? "#" + p.tourId}`,
    `Огноо: ${p.departureDate ?? "-"}`,
    `Том хүн: ${p.adults}, Хүүхэд: ${p.children}`,
    `Нийт дүн: ${p.totalPrice.toLocaleString()}₮`,
    `Зорчигч: ${p.lastName} ${p.firstName}`,
    `Утас: ${p.phone}`,
    `И-мэйл: ${p.email}`,
  ].join("\n");
}

/**
 * Sends a "new order" notification to ADMIN_MAIL.
 * Requires SMTP_HOST / SMTP_PORT / SMTP_USER / SMTP_PASS in .env.local.
 * Never throws — email failure must not break the booking flow.
 */
export async function sendAdminNewOrderEmail(
  payload: AdminOrderEmailPayload
): Promise<{ sent: boolean; skippedReason?: string }> {
  const adminMail = process.env.ADMIN_MAIL;
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const port = Number(process.env.SMTP_PORT ?? "587");

  if (!adminMail) return { sent: false, skippedReason: "ADMIN_MAIL not set" };
  if (!host || !user || !pass) {
    return { sent: false, skippedReason: "SMTP_HOST/SMTP_USER/SMTP_PASS not set" };
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });

  await transporter.sendMail({
    from: process.env.MAIL_FROM ?? `"Тулга Тур Вебсайт" <${user}>`,
    to: adminMail,
    subject: `Шинэ захиалга ${payload.reference} — ${payload.tourTitle ?? ""} (${payload.totalPrice.toLocaleString()}₮)`,
    text: buildText(payload),
    html: buildHtml(payload),
  });
  return { sent: true };
}
