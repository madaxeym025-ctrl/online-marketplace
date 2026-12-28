import { route } from "@/lib/api";
import { requireRole } from "@/lib/auth";
import { signUpload } from "@/lib/cloudinary";
import { HttpError } from "@/lib/errors";
import { rateLimit } from "@/lib/rate-limit";

/** Permission for one browser to upload a product photo to Cloudinary. */
export const POST = route(async () => {
  const actor = await requireRole("SUPER_ADMIN", "SUB_ADMIN");
  await rateLimit(`upload:${actor.id}`, 200, 3600);
  const signed = signUpload(`marketplace/${actor.branchId ?? "platform"}`);
  if (!signed) throw new HttpError(503, "Photo uploads are not set up yet. Add a link instead.");
  return signed;
});
