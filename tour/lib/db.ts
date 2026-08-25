import { getSupabase } from "./supabase";
import type {
  Booking,
  ContactMessage,
  ServiceItem,
  SiteSettings,
  Tour,
} from "./types";
import { DEFAULT_SITE_SETTINGS } from "./types";

export { isSupabaseConfigured } from "./supabase";

// ---------------------------------------------------------------
// Row <-> object mapping (snake_case in Postgres, camelCase in UI)
// ---------------------------------------------------------------

type TourRow = Record<string, unknown>;

function num(value: unknown, fallback = 0): number {
  if (typeof value === "number") return value;
  if (typeof value === "string" && value !== "" && !isNaN(Number(value))) {
    return Number(value);
  }
  return fallback;
}

export function mapTour(row: TourRow): Tour {
  return {
    id: num(row.id),
    destination: (row.destination as string) ?? "",
    title: (row.title as string) ?? "",
    date: (row.date as string) ?? "",
    price: num(row.price),
    priceDisplay: (row.price_display as string) ?? "",
    childPrice: num(row.child_price),
    days: num(row.days),
    daysDisplay: (row.days_display as string) ?? "",
    nights: num(row.nights),
    tag: (row.tag as string | null) ?? null,
    type: (row.type as string) ?? "Дотоод аялал",
    subcategory: (row.subcategory as string) ?? "",
    month: (row.month as string) ?? "",
    country: (row.country as string) ?? "",
    description: (row.description as string) ?? "",
    location: (row.location as string) ?? "",
    rating: num(row.rating, 4.5),
    reviews: num(row.reviews),
    images: Array.isArray(row.images) ? (row.images as string[]) : [],
    departureDates: Array.isArray(row.departure_dates)
      ? (row.departure_dates as Tour["departureDates"])
      : [],
    itinerary: Array.isArray(row.itinerary)
      ? (row.itinerary as Tour["itinerary"])
      : [],
    included: Array.isArray(row.included) ? (row.included as string[]) : [],
    additionalInfo: Array.isArray(row.additional_info)
      ? (row.additional_info as string[])
      : [],
  };
}

export function tourToRow(tour: Omit<Tour, "id">): Record<string, unknown> {
  return {
    destination: tour.destination,
    title: tour.title,
    date: tour.date,
    price: tour.price,
    price_display: tour.priceDisplay,
    child_price: tour.childPrice,
    days: tour.days,
    days_display: tour.daysDisplay,
    nights: tour.nights,
    tag: tour.tag,
    type: tour.type,
    subcategory: tour.subcategory ?? "",
    month: tour.month,
    country: tour.country,
    description: tour.description,
    location: tour.location,
    rating: tour.rating,
    reviews: tour.reviews,
    images: tour.images ?? [],
    departure_dates: tour.departureDates ?? [],
    itinerary: tour.itinerary ?? [],
    included: tour.included ?? [],
    additional_info: tour.additionalInfo ?? [],
  };
}

type BookingRow = Record<string, unknown>;

export function mapBooking(row: BookingRow): Booking {
  return {
    id: row.id as string,
    bookingReference: (row.booking_reference as string) ?? "",
    tourId: row.tour_id == null ? null : num(row.tour_id),
    tourTitle: (row.tour_title as string) ?? "",
    departureDate: (row.departure_date as string) ?? "",
    firstName: (row.first_name as string) ?? "",
    lastName: (row.last_name as string) ?? "",
    email: (row.email as string) ?? "",
    phone: (row.phone as string) ?? "",
    registerNumber: (row.register_number as string) ?? "",
    birthDate: (row.birth_date as string) ?? "",
    passportNumber: (row.passport_number as string) ?? "",
    passportExpiry: (row.passport_expiry as string) ?? "",
    adults: num(row.adults, 1),
    children: num(row.children),
    totalPrice: num(row.total_price),
    status: ((row.status as string) ?? "pending") as Booking["status"],
    createdAt: (row.created_at as string) ?? "",
  };
}

type MessageRow = Record<string, unknown>;

export function mapMessage(row: MessageRow): ContactMessage {
  return {
    id: row.id as string,
    name: (row.name as string) ?? "",
    phone: (row.phone as string) ?? "",
    email: (row.email as string) ?? "",
    message: (row.message as string) ?? "",
    isRead: Boolean(row.is_read),
    createdAt: (row.created_at as string) ?? "",
  };
}

export function mapSettings(row: MessageRow): SiteSettings {
  const rawHero = row.hero_tour_ids;
  const heroIds = Array.isArray(rawHero)
    ? rawHero.map((v) => Number(v)).filter((v) => Number.isFinite(v))
    : [];
  const rawServices = row.services;
  const services: ServiceItem[] = Array.isArray(rawServices)
    ? (rawServices as ServiceItem[])
    : DEFAULT_SITE_SETTINGS.services;
  return {
    phone: (row.phone as string) ?? DEFAULT_SITE_SETTINGS.phone,
    email: (row.email as string) ?? DEFAULT_SITE_SETTINGS.email,
    address: (row.address as string) ?? DEFAULT_SITE_SETTINGS.address,
    facebook: (row.facebook as string) ?? DEFAULT_SITE_SETTINGS.facebook,
    instagram: (row.instagram as string) ?? DEFAULT_SITE_SETTINGS.instagram,
    tiktok: (row.tiktok as string) ?? "",
    workingHours:
      (row.working_hours as string) ?? DEFAULT_SITE_SETTINGS.workingHours,
    heroTourIds: heroIds,
    services,
    bankName: (row.bank_name as string) ?? DEFAULT_SITE_SETTINGS.bankName,
    bankAccountName: (row.bank_account_name as string) ?? DEFAULT_SITE_SETTINGS.bankAccountName,
    bankAccountNumber: (row.bank_account_number as string) ?? DEFAULT_SITE_SETTINGS.bankAccountNumber,
    bankIban: (row.bank_iban as string) ?? DEFAULT_SITE_SETTINGS.bankIban,
  };
}

// ---------------------------------------------------------------
// Public read access (anon key, protected by RLS)
// ---------------------------------------------------------------

export async function fetchTours(): Promise<Tour[]> {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("tours")
    .select("*")
    .order("id", { ascending: true });
  if (error) throw error;
  return (data ?? []).map(mapTour);
}

export async function fetchTourById(id: number): Promise<Tour | null> {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("tours")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data ? mapTour(data) : null;
}

export async function fetchSiteSettings(): Promise<SiteSettings> {
  try {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from("site_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle();
    if (error || !data) return DEFAULT_SITE_SETTINGS;
    return mapSettings(data);
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}

// ---------------------------------------------------------------
// Public booking creation — atomic RPC (inserts booking + decrements seats)
// ---------------------------------------------------------------

export interface CreateBookingInput {
  tourId: number;
  departureIndex: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  registerNumber?: string;
  birthDate?: string;
  passportNumber?: string;
  passportExpiry?: string;
  adults: number;
  children: number;
  totalPrice: number;
}

// Server-side booking creation (used by /api/bookings route).
export async function createBookingRpc(
  input: CreateBookingInput
): Promise<{ reference: string }> {
  const supabase = getSupabase();
  const { data, error } = await supabase.rpc("create_booking", {
    p_tour_id: input.tourId,
    p_departure_index: input.departureIndex,
    p_first_name: input.firstName,
    p_last_name: input.lastName,
    p_email: input.email,
    p_phone: input.phone,
    p_register_number: input.registerNumber ?? "",
    p_birth_date: input.birthDate ?? "",
    p_passport_number: input.passportNumber ?? "",
    p_passport_expiry: input.passportExpiry ?? "",
    p_adults: input.adults,
    p_children: input.children,
    p_total_price: input.totalPrice,
  });
  if (error) throw new Error(error.message);
  const reference = (data as { reference?: string })?.reference;
  if (!reference) throw new Error("Захиалга үүсгэж чадсангүй");
  return { reference };
}

// Client-side helper — posts to the API route so the server
// can also notify the admin by email.
export async function createBooking(
  input: CreateBookingInput
): Promise<{ reference: string }> {
  const res = await fetch("/api/bookings", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const json = (await res.json().catch(() => ({}))) as {
    reference?: string;
    error?: string;
  };
  if (!res.ok || !json.reference) {
    throw new Error(json.error ?? "Захиалга үүсгэж чадсангүй");
  }
  return { reference: json.reference };
}

// ---------------------------------------------------------------
// Public contact message insert
// ---------------------------------------------------------------

export interface CreateMessageInput {
  name: string;
  phone: string;
  email: string;
  message: string;
}

export async function createContactMessage(
  input: CreateMessageInput
): Promise<void> {
  const supabase = getSupabase();
  const { error } = await supabase.from("contact_messages").insert({
    name: input.name,
    phone: input.phone,
    email: input.email,
    message: input.message,
  });
  if (error) throw error;
}
