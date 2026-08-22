import { NextRequest } from "next/server";

// Basic in-memory brute-force protection (per IP).
const attempts = new Map<string, { count: number; firstAt: number }>();
const WINDOW_MS = 60_000;
const MAX_ATTEMPTS = 5;

function isRateLimited(key: string): boolean {
  const now = Date.now();
  const entry = attempts.get(key);
  if (!entry || now - entry.firstAt > WINDOW_MS) {
    attempts.set(key, { count: 1, firstAt: now });
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_ATTEMPTS;
}

export async function POST(request: NextRequest) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";

  if (isRateLimited(ip)) {
    return Response.json(
      { ok: false, error: "Хэт олон оролдлоо. 1 минут хүлээнэ үү." },
      { status: 429 }
    );
  }

  let body: { code?: string };
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Invalid body" }, { status: 400 });
  }

  const expected = process.env.ADMIN_ACCESS_CODE;
  if (!expected) {
    return Response.json(
      { ok: false, error: "Admin access is not configured" },
      { status: 500 }
    );
  }

  // Constant-time-ish comparison to avoid trivial timing leaks
  const given = Buffer.from(body.code ?? "");
  const want = Buffer.from(expected);
  const match =
    given.length === want.length && timingSafeEqual(given, want);

  if (!match) {
    return Response.json({ ok: false, error: "Код буруу байна" }, { status: 401 });
  }

  return Response.json({ ok: true });
}

function timingSafeEqual(a: Buffer, b: Buffer): boolean {
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}
