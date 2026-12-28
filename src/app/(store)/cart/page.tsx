import type { Metadata } from "next";
import { CartView } from "@/components/cart-view";
import { cx, wrap } from "@/components/ui";

export const metadata: Metadata = { title: "Cart" };

export default function CartPage() {
  return <div className={cx(wrap, "flex flex-col gap-6 py-6 pb-12")}><h1 className="text-section-h2">Cart</h1><CartView /></div>;
}
