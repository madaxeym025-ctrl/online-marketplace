import { route } from "@/lib/api";
import { deleteSession } from "@/lib/session";

export const POST = route(async () => {
  await deleteSession();
  return { ok: true };
});
