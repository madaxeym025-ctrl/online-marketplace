import "server-only";
import type { Types } from "mongoose";
import { Product } from "@/models";

export type StockLine = { productId: Types.ObjectId; quantity: number };

export const returnStock = (lines: readonly StockLine[]) =>
  Promise.all(
    lines.map((l) => Product.updateOne({ _id: l.productId }, { $inc: { stock: l.quantity } })),
  );
