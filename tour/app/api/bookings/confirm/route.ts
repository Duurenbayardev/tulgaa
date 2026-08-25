import { NextRequest } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { sendAdminNewOrderEmail } from "@/lib/mailer";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid body" }, { status: 400 });
  }

  const reference = typeof body.reference === "string" ? body.reference.trim() : "";
  if (!reference) {
    return Response.json({ error: "reference required" }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();
  const { data: booking, error } = await supabase
    .from("bookings")
    .select("*")
    .eq("booking_reference", reference)
    .maybeSingle();

  if (error || !booking) {
    return Response.json({ error: "Захиалга олдсонгүй" }, { status: 404 });
  }

  try {
    const result = await sendAdminNewOrderEmail({
      tourId: booking.tour_id ?? 0,
      departureIndex: 0,
      firstName: booking.first_name ?? "",
      lastName: booking.last_name ?? "",
      email: booking.email ?? "",
      phone: booking.phone ?? "",
      registerNumber: booking.register_number ?? "",
      birthDate: booking.birth_date ?? "",
      passportNumber: booking.passport_number ?? "",
      passportExpiry: booking.passport_expiry ?? "",
      adults: booking.adults ?? 1,
      children: booking.children ?? 0,
      totalPrice: booking.total_price ?? 0,
      reference: booking.booking_reference,
      tourTitle: booking.tour_title,
      departureDate: booking.departure_date,
    });
    if (!result.sent && result.skippedReason) {
      console.warn(`[confirm] email skipped: ${result.skippedReason}`);
    }
  } catch (err) {
    console.error("[confirm] email failed:", err);
  }

  return Response.json({ ok: true });
}
