"use client";

export type Result<T> =
  | { ok: true; data: T }
  | { ok: false; status: number; error: string; fields: Record<string, string> };

export async function send<T = unknown>(method: string, url: string, body?: unknown): Promise<Result<T>> {
  try {
    const response = await fetch(url, {
      method,
      ...(body !== undefined && { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }),
    });
    const data = await response.json();
    if (response.ok) return { ok: true, data };
    return { ok: false, status: response.status, error: data.error, fields: data.fields ?? {} };
  } catch {
    return { ok: false, status: 0, error: "No connection. Check your internet and try again.", fields: {} };
  }
}
