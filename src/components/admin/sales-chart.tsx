"use client";

import { useState } from "react";
import { money } from "@/lib/format";
import { Button, cx, panel } from "../ui";

interface Month {
  label: string;
  year: number;
  retail: number;
  wholesale: number;
}
const compact = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", notation: "compact", minimumFractionDigits: 0, maximumFractionDigits: 2 });
const SERIES = [["retail", "Retail", "bg-chart-retail"], ["wholesale", "Wholesale", "bg-chart-wholesale"]] as const;
const Key = ({ color }: { color: string }) => <i className={cx("inline-block size-2.5 shrink-0 rounded-[2px]", color)} aria-hidden />;

/** The smallest round step that needs five lines or fewer. */
function stepFor(peak: number) {
  for (let power = 1000; ; power *= 10) for (const n of [1, 2, 2.5, 5]) if (peak / (n * power) <= 5) return n * power;
}

/** Stacked columns on one axis, with a table of the same figures. */
export function SalesChart({ rows }: { rows: Month[] }) {
  const [hot, setHot] = useState<number | null>(null);
  const [table, setTable] = useState(false);
  const total = (r: Month) => r.retail + r.wholesale;
  const peak = Math.max(...rows.map(total));
  const step = stepFor(peak);
  const top = Math.max(1, Math.ceil(peak / step)) * step;
  const on = hot === null ? null : rows[hot];
  return (
    <section className={cx(panel, "flex flex-col gap-4 p-4 min-[640px]:p-6")}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-card-title-h3">Sales by month</h2>
        <div className="flex items-center gap-4 text-small">
          {SERIES.map(([id, name, color]) => <span key={id} className="inline-flex items-center gap-1.5"><Key color={color} />{name}</span>)}
          {peak > 0 && <Button size="sm" variant="ghost" onClick={() => setTable(!table)}>{table ? "Show chart" : "Show table"}</Button>}
        </div>
      </div>
      {peak === 0 ? <p className="py-12 text-center text-text-secondary">No paid orders in this period.</p> : table ? (
        <div className="overflow-x-auto">
          <table className="w-full text-right tabular-nums [&_td]:py-2 [&_th]:py-2">
            <thead className="text-small text-text-secondary"><tr><th scope="col" className="text-left">Month</th><th scope="col">Retail</th><th scope="col">Wholesale</th><th scope="col">Total</th></tr></thead>
            <tbody>{rows.map((r) => <tr key={r.label + r.year} className="border-t border-border"><th scope="row" className="text-left font-medium">{r.label} {r.year}</th><td>{money(r.retail)}</td><td>{money(r.wholesale)}</td><td>{money(total(r))}</td></tr>)}</tbody>
          </table>
        </div>
      ) : (
        <div className="relative h-[280px] pt-2 pl-12" onMouseLeave={() => setHot(null)}>
          <div className="absolute inset-x-0 top-2 bottom-6 left-12" aria-hidden>
            {Array.from({ length: Math.round(top / step) + 1 }, (_, i) => (
              <div key={i} className="absolute inset-x-0 border-t border-border" style={{ bottom: `${((i * step) / top) * 100}%` }}><span className="absolute -top-2 right-full pr-2 text-small text-text-secondary tabular-nums">{compact.format((i * step) / 100)}</span></div>
            ))}
          </div>
          <div className="relative flex h-full">
            {rows.map((r, i) => (
              <button
                key={r.label + r.year}
                type="button"
                aria-label={`${r.label} ${r.year}: retail ${money(r.retail)}, wholesale ${money(r.wholesale)}`}
                onMouseEnter={() => setHot(i)}
                onFocus={() => setHot(i)}
                onBlur={() => setHot(null)}
                onClick={() => setHot(i)}
                className={cx("flex min-w-0 flex-1 flex-col rounded-[4px]", hot === i && "bg-text-primary/5")}
              >
                <span className="flex w-full flex-1 flex-col-reverse items-center gap-0.5">
                  {SERIES.filter(([id]) => r[id] > 0).map(([id, , color]) => <i key={id} className={cx("block w-[min(24px,64%)] last:rounded-t-[4px]", color)} style={{ height: `${(r[id] / top) * 100}%` }} />)}
                </span>
                <span className={cx("h-6 w-full text-center text-small leading-6 text-text-secondary", rows.length > 6 && i % 2 === 0 && "max-[639px]:invisible")}>{r.label}</span>
              </button>
            ))}
          </div>
          {on && hot !== null && (
            <div className="pointer-events-none absolute top-0 z-10 flex min-w-[190px] -translate-x-1/2 flex-col gap-0.5 rounded-control border border-border bg-surface p-3 shadow-raised tabular-nums" style={{ left: `clamp(100px, calc(48px + (100% - 48px) * ${(hot + 0.5) / rows.length}), calc(100% - 100px))` }}>
              <b>{on.label} {on.year}</b>
              {SERIES.map(([id, name, color]) => <span key={id} className="flex items-center gap-1.5 text-text-secondary"><Key color={color} />{name}<b className="ml-auto text-text-primary">{money(on[id])}</b></span>)}
              <span className="flex text-text-secondary">Total<b className="ml-auto text-text-primary">{money(total(on))}</b></span>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
