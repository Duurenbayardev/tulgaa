import { NextRequest } from "next/server";
import { getSupabaseAdmin, isAdminAuthorized } from "@/lib/supabase-admin";
import { mapTour, tourToRow } from "@/lib/db";
import type { Tour } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  if (!isAdminAuthorized(request)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("tours")
    .select("*")
    .order("id", { ascending: true });
  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
  return Response.json({ tours: (data ?? []).map(mapTour) });
}

export async function POST(request: NextRequest) {
  if (!isAdminAuthorized(request)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  let tour: Tour;
  try {
    tour = (await request.json()) as Tour;
  } catch {
    return Response.json({ error: "Invalid body" }, { status: 400 });
  }
  const { id: _ignored, ...rest } = tour as Tour & { id?: number };
  void _ignored;

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("tours")
    .insert(tourToRow(rest))
    .select("*")
    .single();
  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
  return Response.json({ tour: mapTour(data) }, { status: 201 });
}
