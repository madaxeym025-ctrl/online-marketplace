import type { ReactNode } from "react";
import type { ShippingPrices } from "@/lib/constants";
import { money } from "@/lib/format";
import { cartTotals, type CartLine } from "@/lib/use-cart-lines";
import { cx, panel } from "./ui";

export function OrderSummary({ lines, shipping, speed = "STANDARD", children }: { lines: CartLine[]; shipping: ShippingPrices; speed?: "STANDARD" | "EXPRESS"; children: ReactNode }) {
  const t = cartTotals(lines, speed, shipping);
  const row = (label: string, value: string) => <div className="flex justify-between py-1.5"><dt>{label}</dt><dd>{value}</dd></div>;
  return (
    <aside className={cx(panel, "flex flex-col gap-4 p-4 min-[640px]:p-6 min-[900px]:sticky min-[900px]:top-28")}>
      <h2 className="text-card-title-h3">Order summary</h2>
      <dl className="tabular-nums">
        {t.retail > 0 && row("Retail items", money(t.retail))}
        {t.wholesale > 0 && row("Wholesale items", money(t.wholesale))}
        {t.retail > 0 && row(speed === "EXPRESS" ? "Express parcel" : "Standard parcel", t.parcel ? money(t.parcel) : "Free")}
        {t.freight > 0 && row("Freight", money(t.freight))}
        <div className="mt-2 flex justify-between border-t border-border pt-3 text-stat-value"><dt>Total</dt><dd>{money(t.total)}</dd></div>
      </dl>
      {t.saved > 0 && <p className="font-medium text-success-text tabular-nums">Wholesale prices save you {money(t.saved)} against retail.</p>}
      <p className="text-text-secondary">Prices are in US dollars. Tax is not included.</p>
      {children}
    </aside>
  );
}
