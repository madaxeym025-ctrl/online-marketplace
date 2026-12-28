import { route } from "@/lib/api";
import { getActor } from "@/lib/auth";

/** `user` is null for a guest. */
export const GET = route(async () => ({ user: await getActor() }));
