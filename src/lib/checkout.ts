import "server-only";
import type { Types } from "mongoose";
import { Branch, Order, Product } from "@/models";
import { returnStock, type StockLine } from "./checkout-stock";
import { HttpError } from "./errors";
import { expireOrders } from "./order-expiry";
import { priceFor, shippingFor } from "./pricing";
import { getSettings } from "./settings";

/** What a customer may see of an order: not the commission or the branch payouts. */
export const CUSTOMER_FIELDS =
  "-commissionBps -commissionCents -branches.commissionCents -branches.payoutCents -__v";

interface CheckoutInput {
  items: StockLine[];
  shippingSpeed: "STANDARD" | "EXPRESS";
  contact: object;
  shippingAddress: object;
  payment: object;
  /** The total the buyer saw. The order is refused if prices have changed since. */
  expectedTotalCents?: number;
}

/** Prices come from the database, never from the request. `customerId` null = guest. */
export async function placeOrder(input: CheckoutInput, customerId: Types.ObjectId | null) {
  await expireOrders(); // Units held by orders that ran out of time can be sold again.
  const { shipping, commissionBps } = await getSettings();
  const products = await Product.find({ _id: { $in: input.items.map((i) => i.productId) } }).lean();
  const active = await Branch.find({ _id: { $in: products.map((p) => p.branchId) }, status: "ACTIVE" })
    .select("_id")
    .lean();
  const live = new Set(active.map((b) => String(b._id)));

  const lines = input.items.map((item, i) => {
    const product = products.find((p) => p._id.equals(item.productId));
    if (!product || !live.has(String(product.branchId))) {
      throw new HttpError(409, "A product is no longer for sale.", { [`items.${i}`]: "No longer for sale." });
    }
    const { unitPriceCents, totalCents, pricing } = priceFor(
      product.retailPriceCents,
      product.tiers,
      item.quantity,
    );
    return {
      productId: product._id,
      branchId: product.branchId,
      title: product.title,
      quantity: item.quantity,
      unitPriceCents,
      totalCents,
      pricing,
    };
  });

  const shippingCents = shippingFor(lines, input.shippingSpeed, shipping);
  const totalCents = lines.reduce((sum, l) => sum + l.totalCents, shippingCents);
  if (input.expectedTotalCents !== undefined && input.expectedTotalCents !== totalCents) {
    throw new HttpError(409, "A price changed since you opened this page. Check the new total and try again.");
  }

  // Take stock one product at a time, each only if enough is left. Undo all of it on failure.
  const taken: StockLine[] = [];
  try {
    for (const [i, line] of lines.entries()) {
      const result = await Product.updateOne(
        { _id: line.productId, stock: { $gte: line.quantity } },
        { $inc: { stock: -line.quantity } },
      );
      if (!result.modifiedCount) {
        throw new HttpError(409, `Not enough stock of ${line.title}.`, { [`items.${i}`]: "Not enough stock." });
      }
      taken.push(line);
    }
    const order = await Order.create({
      customerId,
      contact: input.contact,
      shippingAddress: input.shippingAddress,
      payment: input.payment,
      items: lines,
      shippingCents,
      commissionBps,
    });
    return order._id;
  } catch (error) {
    await returnStock(taken);
    throw error;
  }
}
