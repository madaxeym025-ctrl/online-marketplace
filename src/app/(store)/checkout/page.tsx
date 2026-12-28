import type { Metadata } from "next";
import { CheckoutForm } from "@/components/checkout-form";
import { cx, wrap } from "@/components/ui";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default function CheckoutPage() {
  return <div className={cx(wrap, "flex flex-col gap-6 py-6 pb-12")}><h1 className="text-section-h2">Checkout</h1><CheckoutForm /></div>;
}
