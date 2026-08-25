import { NextRequest } from "next/server";
import { getSupabaseAdmin, isAdminAuthorized } from "@/lib/supabase-admin";
import { mapSettings } from "@/lib/db";

export const dynamic = "force-dynamic";

// Accepts both camelCase (from client) and snake_case keys
const FIELD_MAP: Record<string, string> = {
  phone: "phone",
  email: "email",
  address: "address",
  facebook: "facebook",
  instagram: "instagram",
  tiktok: "tiktok",
  workingHours: "working_hours",
  working_hours: "working_hours",
  bankName: "bank_name",
  bank_name: "bank_name",
  bankAccountName: "bank_account_name",
  bank_account_name: "bank_account_name",
  bankAccountNumber: "bank_account_number",
  bank_account_number: "bank_account_number",
  bankIban: "bank_iban",
  bank_iban: "bank_iban",
};

export async function GET(request: NextRequest) {
  if (!isAdminAuthorized(request)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("site_settings")
    .select("*")
    .eq("id", 1)
    .maybeSingle();
  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
  return Response.json({ settings: data ? mapSettings(data) : null });
}

export async function PUT(request: NextRequest) {
  if (!isAdminAuthorized(request)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid body" }, { status: 400 });
  }

  const update: Record<string, unknown> = { updated_at: new Date().toISOString() };
  for (const [key, column] of Object.entries(FIELD_MAP)) {
    if (typeof body[key] === "string") {
      update[column] = body[key];
    }
  }
  if (Array.isArray(body.heroTourIds)) {
    update.hero_tour_ids = [
      ...new Set(
        body.heroTourIds
          .map((v: unknown) => Number(v))
          .filter((v: number) => Number.isFinite(v) && v > 0)
      ),
    ].slice(0, 3);
  }
  if (Array.isArray(body.services)) {
    update.services = body.services;
  }

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("site_settings")
    .upsert({ id: 1, ...update })
    .select("*")
    .single();
  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
  return Response.json({ settings: mapSettings(data) });
}
