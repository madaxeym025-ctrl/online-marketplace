import "server-only";
import { CATEGORIES, MOBILE_MONEY_PROVIDERS, PAYMENT_HOURS, SITE_NAME } from "./constants";
import { HttpError } from "./errors";
import { money } from "./format";
import { getSettings } from "./settings";

const ENDPOINT = "https://openrouter.ai/api/v1/chat/completions";
const TIMEOUT_MS = 45_000;
const UNAVAILABLE = "The assistant is not available right now. Try again, or use the Contact page.";

export type ChatMessage = { role: "user" | "assistant"; content: string };

/** Only what is true of this store. The assistant cannot see products, stock, orders or accounts. */
async function instructions() {
  const { shipping } = await getSettings();
  return [
    `You are the shop assistant of ${SITE_NAME}, one online store that sells at retail and wholesale prices.`,
    `Categories: ${CATEGORIES.join(", ")}.`,
    "Quantity alone decides the price. Each product has its own minimum order quantity (MOQ); reaching it applies the wholesale price. Different products cannot be mixed to reach it.",
    `Payment: Mobile Money (${MOBILE_MONEY_PROVIDERS.map((p) => p.label).join(", ")}) or bank transfer. Cards are not accepted. An unpaid order ends after ${PAYMENT_HOURS.MOBILE_MONEY} hours (Mobile Money) or ${PAYMENT_HOURS.BANK_TRANSFER / 24} days (bank transfer).`,
    `Shipping of retail items: standard ${money(shipping.standardCents)} (free from ${money(shipping.freeStandardFromCents)}), express ${money(shipping.expressCents)}. Wholesale items go by freight, ${money(shipping.freightCents)}.`,
    "Guests can check out. For large or custom orders, ask for a quote. For anything about a particular order or account, send the person to the Contact page.",
    "You cannot see products, prices, stock, orders or accounts: say so and point to the Products page. Never invent them, and never invent a policy. Never ask for passwords or payment PINs.",
    "Answer in the language of the question, briefly, in plain text without Markdown. Only help with shopping at this store.",
  ].join("\n");
}

export async function reply(messages: ChatMessage[]): Promise<string> {
  const key = process.env.OPENROUTER_API_KEY;
  if (!key) throw new HttpError(503, UNAVAILABLE);
  const system = { role: "system", content: await instructions() };
  let response: Response;
  let data: { choices?: { message?: { content?: unknown } }[]; error?: unknown };
  try {
    response = await fetch(ENDPOINT, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", "X-Title": SITE_NAME },
      body: JSON.stringify({ model: process.env.OPENROUTER_MODEL || "openrouter/free", messages: [system, ...messages], max_tokens: 1500 }),
      signal: AbortSignal.timeout(TIMEOUT_MS), // Also covers reading the body.
    });
    data = await response.json();
  } catch (error) {
    if ((error as Error).name === "TimeoutError") throw new HttpError(504, "The assistant took too long. Try again.");
    console.error("assistant: no usable reply", (error as Error).message);
    throw new HttpError(502, UNAVAILABLE);
  }
  if (response.status === 429) throw new HttpError(429, "The assistant is busy. Try again in a minute.");
  const content = data.choices?.[0]?.message?.content;
  if (!response.ok || typeof content !== "string" || !content.trim()) {
    // The provider's message is for the log only. It never holds the key.
    console.error("assistant: refused or empty", response.status, JSON.stringify(data.error ?? null).slice(0, 300));
    throw new HttpError(502, UNAVAILABLE);
  }
  return content.trim().slice(0, 4000);
}
