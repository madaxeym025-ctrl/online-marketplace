import { z } from "zod";
import { email, objectId, pageQuery, readBody, readQuery, route, text, wholeNumber } from "@/lib/api";
import { getActor, requireRole } from "@/lib/auth";
import { CUSTOMER_FIELDS, placeOrder } from "@/lib/checkout";
import { CHECKOUT_PAYMENT_METHODS, MOBILE_MONEY_PROVIDERS, normalizeProvider } from "@/lib/constants";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { Order } from "@/models";

const [MOBILE_MONEY, BANK_TRANSFER] = CHECKOUT_PAYMENT_METHODS;
const providers: string[] = MOBILE_MONEY_PROVIDERS.map((p) => p.id);

const input = z.strictObject({
  items: z
    .array(z.strictObject({ productId: objectId, quantity: wholeNumber(1) }))
    .min(1, "Your cart is empty.")
    .max(100)
    .refine((v) => new Set(v.map((i) => String(i.productId))).size === v.length, "A product is listed twice."),
  contact: z.strictObject({
    name: text(120),
    email,
    phone: text(32, 7),
    company: text(120).optional(),
    purchaseOrder: text(60).optional(),
  }),
  shippingAddress: z.strictObject({ street: text(200), city: text(120), country: text(80) }),
  expectedTotalCents: wholeNumber(0).optional(),
  shippingSpeed: z.enum(["STANDARD", "EXPRESS"]).default("STANDARD"),
  payment: z.discriminatedUnion("method", [
    z.strictObject({
      method: z.literal(MOBILE_MONEY),
      mobileMoney: z.strictObject({
        provider: z
          .string()
          .transform(normalizeProvider)
          .refine((v) => providers.includes(v), "Choose a Mobile Money provider."),
        phone: z
          .string()
          .transform((v) => v.replace(/[\s()-]/g, ""))
          .pipe(z.string().regex(/^\+[1-9]\d{6,14}$/, "Use the international format, such as +252611234567.")),
        currencyNote: text(200).optional(),
      }),
    }),
    z.strictObject({ method: z.literal(BANK_TRANSFER) }),
  ]),
});

/** Checkout. Open to guests. A signed-in customer also finds the order in their account. */
export const POST = route(async (request) => {
  await rateLimit(`order:${clientIp(request)}`, 100, 3600);
  const body = await readBody(request, input);
  const actor = await getActor();
  const id = await placeOrder(body, actor?.role === "CUSTOMER" ? actor.id : null);
  return Order.findById(id).select(CUSTOMER_FIELDS).lean();
}, 201);

/** The signed-in customer's own orders. */
export const GET = route(async (request) => {
  const actor = await requireRole("CUSTOMER");
  const { page, limit } = readQuery(request, z.object(pageQuery));
  const filter = { customerId: actor.id };
  const [items, total] = await Promise.all([
    Order.find(filter).select(CUSTOMER_FIELDS).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Order.countDocuments(filter),
  ]);
  return { items, total, page, limit };
});
