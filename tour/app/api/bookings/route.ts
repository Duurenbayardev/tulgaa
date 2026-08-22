import { NextRequest } from "next/server";
import { createBookingRpc, type CreateBookingInput } from "@/lib/db";
import { sendAdminNewOrderEmail, type AdminOrderEmailPayload } from "@/lib/mailer";

export const dynamic = "force-dynamic";

function str(v: unknown): string {
  return typeof v === "string" ? v.trim() : "";
}

function num(v: unknown, fallback = 0): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

export async function POST(request: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid body" }, { status: 400 });
  }

  const input: CreateBookingInput = {
    tourId: num(body.tourId, NaN),
    departureIndex: num(body.departureIndex, -1),
    firstName: str(body.firstName),
    lastName: str(body.lastName),
    email: str(body.email),
    phone: str(body.phone),
    registerNumber: str(body.registerNumber),
    birthDate: str(body.birthDate),
    passportNumber: str(body.passportNumber),
    passportExpiry: str(body.passportExpiry),
    adults: num(body.adults),
    children: num(body.children),
    totalPrice: num(body.totalPrice),
  };

  if (!Number.isFinite(input.tourId) || input.departureIndex < 0) {
    return Response.json({ error: "Аялал эсвэл огноо сонгогдоогүй байна" }, { status: 400 });
  }
  if (!input.firstName || !input.lastName || !input.email || !input.phone) {
    return Response.json({ error: "Зорчигчийн мэдээлэл дутуу байна" }, { status: 400 });
  }
  if (input.adults < 1) {
    return Response.json({ error: "Хамгийн багадаа 1 том хүн байх ёстой" }, { status: 400 });
  }

  // Create the booking atomically (also decrements remaining seats)
  const { reference } = await createBookingRpc(input);

  // Notify the admin — best effort, never blocks/fails the booking
  try {
    const payload: AdminOrderEmailPayload = { ...input, reference };
    const result = await sendAdminNewOrderEmail(payload);
    if (!result.sent && result.skippedReason) {
      console.warn(`[bookings] admin email skipped: ${result.skippedReason}`);
    }
  } catch (err) {
    console.error("[bookings] admin email failed:", err);
  }

  return Response.json({ reference });
}
