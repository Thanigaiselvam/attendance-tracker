const API_BASE = "/api";

function getToken(role: "admin" | "employee"): string | null {
  return localStorage.getItem(`${role}_token`);
}

export function setToken(role: "admin" | "employee", token: string) {
  localStorage.setItem(`${role}_token`, token);
}

export function clearToken(role: "admin" | "employee") {
  localStorage.removeItem(`${role}_token`);
  localStorage.removeItem(`${role}_user`);
}

export function setUser(role: "admin" | "employee", user: object) {
  localStorage.setItem(`${role}_user`, JSON.stringify(user));
}

export function getUser<T>(role: "admin" | "employee"): T | null {
  const raw = localStorage.getItem(`${role}_user`);
  return raw ? (JSON.parse(raw) as T) : null;
}

export async function api<T>(
  path: string,
  options: RequestInit & { role?: "admin" | "employee" } = {}
): Promise<T> {
  const { role, ...init } = options;
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(init.headers as Record<string, string>),
  };

  if (role) {
    const token = getToken(role);
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, { ...init, headers });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || "Request failed");
  }

  return res.json() as Promise<T>;
}
