"use client";

const CODE_KEY = "tulgatour_admin_code";

export function getStoredAdminCode(): string | null {
  if (typeof window === "undefined") return null;
  // Migrate legacy sessionStorage value so old sessions survive the upgrade.
  const legacy = sessionStorage.getItem(CODE_KEY);
  if (legacy) {
    sessionStorage.removeItem(CODE_KEY);
    localStorage.setItem(CODE_KEY, legacy);
    return legacy;
  }
  return localStorage.getItem(CODE_KEY);
}

export function storeAdminCode(code: string): void {
  localStorage.setItem(CODE_KEY, code);
}

export function clearAdminCode(): void {
  localStorage.removeItem(CODE_KEY);
  sessionStorage.removeItem(CODE_KEY);
}

export class AdminAuthError extends Error {
  constructor() {
    super("Нэвтрэх код буруу эсвэл сесс дууссан. Дахин нэвтэрнэ үү.");
    this.name = "AdminAuthError";
  }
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
    throw new AdminAuthError();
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
