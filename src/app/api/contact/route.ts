import { z } from "zod";
import { email, readBody, route, text } from "@/lib/api";
import { CONTACT_TOPICS } from "@/lib/constants";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { ContactMessage } from "@/models";

/** These four fields only. Anything else in the request is refused. */
const input = z.strictObject({
  name: text(120),
  email,
  topic: z.enum(CONTACT_TOPICS, "Choose a topic."),
  message: text(5000, 10),
});

export const POST = route(async (request) => {
  await rateLimit(`contact:${clientIp(request)}`, 30, 3600);
  await ContactMessage.create(await readBody(request, input));
  return { ok: true };
}, 201);
