import { z } from "zod";
import { readBody, route, text } from "@/lib/api";
import { reply } from "@/lib/assistant";
import { clientIp, rateLimit } from "@/lib/rate-limit";

const message = z.discriminatedUnion("role", [
  z.strictObject({ role: z.literal("user"), content: text(1000) }),
  z.strictObject({ role: z.literal("assistant"), content: text(4000) }),
]);
/** The browser keeps the conversation and sends its last part. A "system" message is refused. */
const input = z.strictObject({
  messages: z.array(message).min(1).max(12).refine((m) => m.at(-1)?.role === "user", "End with a question."),
});

export const POST = route(async (request) => {
  const { messages } = await readBody(request, input);
  await rateLimit(`chat:${clientIp(request)}`, 30, 600);
  await rateLimit("chat:all", 600, 3600); // An address can be faked. This still protects the key's quota.
  return { reply: await reply(messages) };
});
