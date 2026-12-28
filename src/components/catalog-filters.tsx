"use client";

import { Check, SlidersHorizontal } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useOptimistic, useRef, useState, useTransition } from "react";
import type { Facets } from "@/lib/catalog";
import { MOQ_BANDS, SORTS, type CatalogQuery } from "@/lib/catalog-params";
import { Dialog } from "./controls";
import { Button, cx, panel, SelectField } from "./ui";

/** Every filter lives in the URL, so that a result can be shared, reloaded and gone back to. */
function useFilters() {
  const router = useRouter();
  // Shows a click at once, before the server has answered.
  const [params, setParams] = useOptimistic(useSearchParams().toString());
  const [pending, start] = useTransition();
  const update = (change: (next: URLSearchParams) => void) => {
    const next = new URLSearchParams(params);
    change(next);
    next.delete("page");
    start(() => {
      setParams(next.toString());
      router.push(`/products?${next}`, { scroll: false });
    });
  };
  const toggle = (key: string, value: string) =>
    update((next) => (next.has(key, value) ? next.delete(key, value) : next.append(key, value)));
  const isOn = (key: string, value: string) => new URLSearchParams(params).has(key, value);
  return { update, toggle, isOn, pending };
}

function PriceRange({ max, query }: { max: number; query: CatalogQuery }) {
  const { update } = useFilters();
  const [range, setRange] = useState<[number, number]>([Math.min(query.min ?? 0, max), Math.min(query.max ?? max, max)]);
  const clamp = (i: number, v: number): [number, number] =>
    i ? [range[0], Math.min(max, Math.max(v, range[0]))] : [Math.max(0, Math.min(v, range[1])), range[1]];
  const apply = ([low, high]: [number, number]) =>
    update((next) => {
      if (low > 0) next.set("min", String(low));
      else next.delete("min");
      if (high < max) next.set("max", String(high));
      else next.delete("max");
    });
  const names = ["Minimum price", "Maximum price"];
  const percent = (v: number) => (max ? (v / max) * 100 : 0);
  return (
    <div>
      <div className="relative h-8">
        <div className="absolute inset-x-0 top-3.5 h-1 rounded-pill bg-border" />
        <div className="absolute top-3.5 h-1 rounded-pill bg-primary" style={{ left: `${percent(range[0])}%`, right: `${100 - percent(range[1])}%` }} />
        {range.map((v, i) => (
          <input
            key={i}
            type="range"
            min={0}
            max={max}
            value={v}
            aria-label={names[i]}
            aria-valuetext={`$${v}`}
            onChange={(e) => setRange(clamp(i, Number(e.target.value)))}
            onPointerUp={() => apply(range)}
            onKeyUp={() => apply(range)}
            style={{ zIndex: i === 0 && percent(v) > 50 ? 2 : 1 }}
            className="range-thumb absolute inset-0 w-full"
          />
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2">
        {range.map((v, i) => (
          <label key={i} className="flex h-8 items-center gap-2 rounded-control border border-border-strong px-2 text-text-secondary focus-within:border-primary focus-within:ring-1 focus-within:ring-primary pointer-coarse:h-11">
            $
            <input
              key={v}
              aria-label={names[i]}
              inputMode="numeric"
              defaultValue={v}
              onBlur={(e) => {
                const typed = Number(e.target.value.replace(/[^\d.]/g, ""));
                const next = clamp(i, Math.round(typed || (i && !e.target.value ? max : 0)));
                e.target.value = String(next[i]);
                if (next[i] !== v) {
                  setRange(next);
                  apply(next);
                }
              }}
              onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
              className="w-full min-w-0 text-text-primary tabular-nums outline-none pointer-coarse:text-[16px]"
            />
          </label>
        ))}
      </div>
    </div>
  );
}

const isNarrowed = (q: CatalogQuery) => q.category.length + q.moq.length + q.stock.length > 0 || q.deals || q.min !== null || q.max !== null;

export function Filters({ facets, query, bare }: { facets: Facets; query: CatalogQuery; bare?: boolean }) {
  const { toggle, update, isOn, pending } = useFilters();
  const groups = [
    { key: "category", label: "Category", options: facets.category },
    { key: "moq", label: "Minimum order (MOQ)", options: facets.moq },
    { key: "stock", label: "Availability", options: facets.stock },
    { key: "deals", label: "Offers", options: facets.deals },
  ];
  return (
    <section aria-label="Filters" aria-busy={pending} className={cx(!bare && cx(panel, "p-4"))}>
      <div className={cx("flex items-center justify-between", !bare && "min-h-8")}>
        {!bare && <h2 className="text-card-title-h3">Filters</h2>}
        {isNarrowed(query) && <Button size="sm" variant="ghost" onClick={() => update((n) => ["category", "moq", "stock", "deals", "min", "max"].forEach((k) => n.delete(k)))}>Clear all</Button>}
      </div>
      {groups.map((g) => (
        <fieldset key={g.key} className={cx(bare && g.key === "category" ? "pt-1" : "mt-3 border-t border-border pt-4")}>
          <legend className="float-left mb-1 w-full font-semibold">{g.label}</legend>
          <div className="clear-both">
            {g.options.map((o) => (
              <label key={o.value} className="flex min-h-8 cursor-pointer items-center gap-2 pointer-coarse:min-h-11">
                <input type="checkbox" checked={isOn(g.key, o.value)} onChange={() => toggle(g.key, o.value)} className="size-4 cursor-pointer accent-primary" />
                <span className="flex-1">{o.label}</span>
                <small className="text-small text-text-secondary tabular-nums">{o.count}</small>
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      {facets.maxPrice > 0 && (
        <fieldset className="mt-3 border-t border-border pt-4">
          <legend className="float-left mb-1 w-full font-semibold">Retail unit price</legend>
          <div className="clear-both"><PriceRange key={`${query.min}-${query.max}-${facets.maxPrice}`} max={facets.maxPrice} query={query} /></div>
        </fieldset>
      )}
    </section>
  );
}

/** One category at a time. The checkboxes in Filters can combine several. */
export function CategoryBar({ facets }: { facets: Facets }) {
  const { update, isOn, pending } = useFilters();
  const chosen = facets.category.find((c) => isOn("category", c.value))?.value;
  const bar = useRef<HTMLDivElement>(null);
  // On a phone the row scrolls sideways: keep the chosen category in view.
  useEffect(() => {
    const row = bar.current;
    const button = row?.querySelector<HTMLElement>("[aria-pressed=true]");
    if (row && button) row.scrollLeft += button.getBoundingClientRect().left - row.getBoundingClientRect().left - (row.clientWidth - button.offsetWidth) / 2;
  }, [chosen]);
  const all = { value: "", label: "All", count: facets.category.reduce((sum, c) => sum + c.count, 0) };
  return (
    <div ref={bar} role="group" aria-label="Category" aria-busy={pending} className="-m-1 flex gap-2 p-1 [scrollbar-width:none] max-[639px]:overflow-x-auto min-[640px]:flex-wrap">
      {[all, ...facets.category].map((c) => (
        <button
          key={c.value}
          type="button"
          aria-pressed={c.value ? isOn("category", c.value) : !chosen}
          onClick={() => update((n) => (c.value ? n.set("category", c.value) : n.delete("category")))}
          className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-pill border border-border-strong bg-surface px-4 font-semibold whitespace-nowrap hover:border-text-primary aria-pressed:border-text-primary aria-pressed:bg-text-primary aria-pressed:text-surface pointer-coarse:h-11"
        >
          {c.label}<small className="text-small tabular-nums">{c.count}</small>
        </button>
      ))}
    </div>
  );
}

export function FilterDrawer({ facets, query, total }: { facets: Facets; query: CatalogQuery; total: number }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="min-[900px]:hidden">
      <Button variant="secondary" onClick={() => setOpen(true)}><SlidersHorizontal size={16} aria-hidden />Filters</Button>
      {open && (
        <Dialog side title="Filters" onClose={() => setOpen(false)}>
          <Filters bare facets={facets} query={query} />
          <div className="sticky -bottom-6 -mx-6 mt-6 -mb-6 border-t border-border bg-surface px-6 py-4"><Button size="lg" className="w-full" onClick={() => setOpen(false)}>Show {total} products</Button></div>
        </Dialog>
      )}
    </div>
  );
}

export function SortSelect({ query }: { query: CatalogQuery }) {
  const { update } = useFilters();
  return <SelectField id="sort" label="Sort" value={query.sort} onChange={(e) => update((n) => n.set("sort", e.target.value))}>{SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}</SelectField>;
}

/** Categories are left out: CategoryBar already shows them. */
export function ActiveFilters({ query }: { query: CatalogQuery }) {
  const { toggle, update } = useFilters();
  const pills = [
    ...(query.q ? [{ id: "q", label: `Search: ${query.q}`, off: () => update((n) => n.delete("q")) }] : []),
    ...query.moq.map((v) => ({ id: v, label: MOQ_BANDS.find((b) => b.value === v)!.label as string, off: () => toggle("moq", v) })),
    ...query.stock.map((v) => ({ id: v, label: v, off: () => toggle("stock", v) })),
    ...(query.deals ? [{ id: "deals", label: "Flash Deals", off: () => toggle("deals", "1") }] : []),
  ];
  if (!pills.length) return null;
  return (
    <div className="flex flex-wrap gap-2">
      {pills.map((p) => (
        <button key={p.id} type="button" aria-pressed onClick={p.off} className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-pill border border-primary bg-primary-soft px-3 font-medium text-primary-hover pointer-coarse:h-11"><Check size={16} aria-hidden />{p.label}</button>
      ))}
    </div>
  );
}
