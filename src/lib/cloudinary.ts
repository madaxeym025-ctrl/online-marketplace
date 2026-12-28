import "server-only";
import { createHash } from "node:crypto";

/** From CLOUDINARY_URL, as the Cloudinary dashboard shows it. null = uploads are not set up. */
function config() {
  const value = process.env.CLOUDINARY_URL?.trim();
  if (!value || !URL.canParse(value)) return null;
  const { protocol, username, password, hostname } = new URL(value);
  if (protocol !== "cloudinary:" || !username || !password || !hostname) return null;
  return { cloud: hostname, key: decodeURIComponent(username), secret: decodeURIComponent(password) };
}
export const uploadsEnabled = () => config() !== null;

/**
 * Lets one browser upload straight to Cloudinary for an hour. The signature covers every field
 * below, so the browser cannot change the folder, the formats or the size limit.
 */
export function signUpload(folder: string) {
  const c = config();
  if (!c) return null;
  const signed: Record<string, string> = {
    allowed_formats: "jpg,png,webp",
    folder,
    timestamp: String(Math.floor(Date.now() / 1000)),
    transformation: "c_limit,w_1600,h_1600",
  };
  const text = Object.keys(signed).sort().map((k) => `${k}=${signed[k]}`).join("&");
  const signature = createHash("sha256").update(text + c.secret).digest("hex");
  return { url: `https://api.cloudinary.com/v1_1/${c.cloud}/image/upload`, fields: { ...signed, api_key: c.key, signature } };
}
