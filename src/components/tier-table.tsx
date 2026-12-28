import { money, num, percentBelow } from "@/lib/format";
import type { PriceTier } from "@/lib/pricing";
import { cx } from "./ui";

export function TierTable({ retailPriceCents, tiers, view = "unit", quantity, stock, onPick }: {
  retailPriceCents: number;
  tiers: PriceTier[];
  view?: "unit" | "bulk";
  quantity?: number;
  stock?: number;
  onPick?: (quantity: number) => void;
}) {
  const rows = [{ minQty: 1, unitPriceCents: retailPriceCents }, ...tiers];
  const current = quantity === undefined ? -1 : rows.findLastIndex((r) => quantity >= r.minQty);
  const pad = "px-3 py-2 min-[640px]:px-4";
  const cell = cx(pad, "text-right");
  const small = "block text-small text-text-secondary";
  return (
    <div className="overflow-hidden rounded-card border border-border bg-surface">
      <table className="w-full tabular-nums">
        <caption className="sr-only">Price by quantity</caption>
        <thead className="bg-canvas text-small text-text-secondary">
          <tr>
            <th scope="col" className={cx(pad, "text-left font-medium")}>Quantity</th>
            <th scope="col" className={cx(cell, "font-medium")}>{view === "bulk" ? "Total" : "Unit price"}</th>
            <th scope="col" className={cx(cell, "font-medium")}>Below retail</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => {
            const next = rows.at(i + 1);
            const range = next ? `${num(r.minQty)} to ${num(next.minQty - 1)}` : `${num(r.minQty)} or more`;
            return (
              <tr key={r.minQty} aria-current={i === current || undefined} className="border-t border-border aria-[current]:bg-primary-soft">
                <th scope="row" className={cx(pad, "text-left")}>
                  {onPick ? <button type="button" disabled={r.minQty > (stock ?? 0)} onClick={() => onPick(r.minQty)} className="min-h-7 cursor-pointer font-semibold text-primary hover:underline disabled:cursor-not-allowed disabled:text-text-secondary disabled:no-underline">{range}</button> : range}
                  <small className={small}>{i === 0 ? "Retail" : i === 1 ? "Wholesale, MOQ" : "Wholesale"}</small>
                </th>
                <td className={cell}>
                  <b className="text-price">{money(view === "bulk" ? r.minQty * r.unitPriceCents : r.unitPriceCents)}</b>
                  <small className={small}>{view === "bulk" ? `for ${num(r.minQty)}` : "each"}</small>
                </td>
                <td className={cell}>{i === 0 ? "Retail price" : `${percentBelow(r.unitPriceCents, retailPriceCents)}%`}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
