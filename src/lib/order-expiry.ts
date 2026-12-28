import "server-only";
import mongoose from "mongoose";
import { after } from "next/server";
import { Order } from "@/models";
import { returnStock } from "./checkout-stock";
import { PAYMENT_HOURS } from "./constants";
import { connectToDatabase } from "./mongodb";

const EVERY_MS = 60_000;
let nextRun = 0;
let running: Promise<void> | null = null;

async function sweep() {
  await connectToDatabase();
  const now = Date.now();
  const overdue = (method: keyof typeof PAYMENT_HOURS) => ({
    "payment.method": method,
    createdAt: { $lt: new Date(now - PAYMENT_HOURS[method] * 3_600_000) },
  });
  const late = await Order.find({
    "payment.status": "PENDING",
    $or: [overdue("MOBILE_MONEY"), overdue("BANK_TRANSFER")],
  }).sort({ createdAt: 1 }).limit(200);
  for (const order of late) {
    if (!order.payment) continue;
    order.payment.status = "FAILED";
    order.payment.expiredAt = new Date(now);
    try {
      await order.save();
    } catch (error) {
      // Someone recorded the payment, or another server got here first. Leave it to them.
      if (error instanceof mongoose.Error.VersionError) continue;
      console.error(`Order ${order.reference} could not expire.`, error);
      continue;
    }
    await returnStock(order.items);
  }
}

/** Ends unpaid orders whose time is up and returns their stock. Does nothing if it ran in the last minute. */
export async function expireOrders() {
  if (running) return running;
  if (Date.now() < nextRun) return;
  nextRun = Date.now() + EVERY_MS;
  running = sweep()
    .catch((error) => console.error("Order expiry failed.", error))
    .finally(() => {
      running = null;
    });
  return running;
}
/** The same, once the visitor has their answer. Store and dashboard traffic drive it, so no scheduler is needed. */
export const expireOrdersLater = () => after(expireOrders);
