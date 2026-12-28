import { route } from "@/lib/api";
import { Settings } from "@/models";

/** For an uptime monitor: 200 when the site and its database answer. */
export const GET = route(async () => {
  await Settings.exists({ _id: "store" });
  return { ok: true };
});
