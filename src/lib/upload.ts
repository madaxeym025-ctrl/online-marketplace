"use client";

import { send } from "./request";

export const PHOTO_TYPES = "image/jpeg,image/png,image/webp";
const MAX_MB = 10;

/** Sends one photo to Cloudinary and returns its link. */
export async function uploadPhoto(file: File): Promise<{ url: string } | { error: string }> {
  if (!PHOTO_TYPES.split(",").includes(file.type)) return { error: `${file.name} is not a JPG, PNG or WebP photo.` };
  if (file.size > MAX_MB * 1024 * 1024) return { error: `${file.name} is larger than ${MAX_MB} MB.` };
  const signed = await send<{ url: string; fields: Record<string, string> }>("POST", "/api/admin/uploads");
  if (!signed.ok) return { error: signed.error };
  const form = new FormData();
  for (const [k, v] of Object.entries(signed.data.fields)) form.append(k, v);
  form.append("file", file);
  try {
    const response = await fetch(signed.data.url, { method: "POST", body: form });
    const data = await response.json();
    if (response.ok && typeof data.secure_url === "string") return { url: data.secure_url };
    return { error: `${file.name} was not accepted. ${data.error?.message ?? ""}`.trim() };
  } catch {
    return { error: `${file.name} did not upload. Check your internet and try again.` };
  }
}
