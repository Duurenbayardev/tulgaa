"use client";

const CODE_KEY = "tulgatour_admin_code";

export function getStoredAdminCode(): string | null {
  if (typeof window === "undefined") return null;
  return sessionStorage.getItem(CODE_KEY);
}

export function storeAdminCode(code: string): void {
  sessionStorage.setItem(CODE_KEY, code);
}

export function clearAdminCode(): void {
  sessionStorage.removeItem(CODE_KEY);
}

// Fetch wrapper that attaches the stored admin code to every
// /api/admin request and normalizes error handling.
export async function adminFetch<T>(url: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  if (init?.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  const code = getStoredAdminCode();
  if (code) {
    headers.set("x-admin-code", code);
  }

  const res = await fetch(url, { ...init, headers });

  if (res.status === 401) {
    clearAdminCode();
    throw new Error("Нэвтрэх код буруу эсвэл сесс дууссан. Дахин нэвтэрнэ үү.");
  }

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const message =
      data && typeof data === "object" && "error" in data
        ? String((data as { error: unknown }).error)
        : `Үйлдэл амжилтгүй боллоо (${res.status})`;
    throw new Error(message);
  }
  return data as T;
}
