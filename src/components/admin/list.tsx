import { Search, TrendingDown, TrendingUp } from "lucide-react";
import Form from "next/form";
import Link from "next/link";
import type { ReactNode } from "react";
import { Badge, ButtonLink, cx, Empty, panel } from "../ui";

type Params = Record<string, string | undefined>;
export function hrefWith(path: string, params: Params) {
  const query = new URLSearchParams(Object.entries(params).filter((e): e is [string, string] => !!e[1]));
  return query.size ? `${path}?${query}` : path;
}

export function PageTitle({ title, children }: { title: string; children?: ReactNode }) {
  return <div className="flex min-h-10 flex-wrap items-center justify-between gap-3"><h1 className="text-section-h2">{title}</h1>{children}</div>;
}

/** Filters that are plain links, so that each view has its own address. */
export function Tabs({ label, path, params, name, options }: { label: string; path: string; params?: Params; name: string; options: { value: string; label: string; count?: number }[] }) {
  const current = params?.[name] ?? "";
  return (
    <nav aria-label={label} className="flex w-fit max-w-full gap-0.5 overflow-x-auto rounded-control bg-canvas p-0.5 inset-ring inset-ring-border-strong">
      {options.map((o) => (
        <Link key={o.value} href={hrefWith(path, { ...params, page: undefined, id: undefined, [name]: o.value })} aria-current={o.value === current ? "true" : undefined} className="inline-flex h-9 items-center rounded-[6px] px-3 font-semibold whitespace-nowrap text-text-secondary tabular-nums hover:text-text-primary focus-visible:-outline-offset-2 aria-[current]:bg-text-primary aria-[current]:text-surface pointer-coarse:h-10">
          {o.label}{o.count !== undefined && ` (${o.count})`}
        </Link>
      ))}
    </nav>
  );
}

export function SearchForm({ path, params, label }: { path: string; params: Params; label: string }) {
  return (
    <Form action={path} role="search" className="flex h-10 min-w-0 flex-[0_1_300px] rounded-control border border-border-strong bg-surface focus-within:border-primary focus-within:ring-1 focus-within:ring-primary pointer-coarse:h-11">
      {Object.entries(params).map(([k, v]) => v && k !== "q" && k !== "page" && <input key={k} type="hidden" name={k} value={v} />)}
      <input key={params.q} type="search" name="q" defaultValue={params.q} maxLength={100} aria-label={label} placeholder={label} className="min-w-0 flex-1 px-3 outline-none placeholder:text-text-secondary pointer-coarse:text-[16px]" />
      <button type="submit" aria-label="Search" className="grid w-10 cursor-pointer place-items-center text-text-secondary hover:text-text-primary"><Search size={16} aria-hidden /></button>
    </Form>
  );
}

export interface Column {
  label: string;
  numeric?: boolean;
  /** Shown to screen readers only. */
  quiet?: boolean;
}
/** Narrow screens scroll the table sideways. No column is hidden. */
export function Table({ caption, columns, rows, empty }: { caption: string; columns: Column[]; rows: { key: string; cells: ReactNode[] }[]; empty: { title: string; text: string } }) {
  if (!rows.length) return <div className={panel}><Empty title={empty.title}>{empty.text}</Empty></div>;
  return (
    <div className={cx(panel, "relative overflow-x-auto")} tabIndex={0} role="region" aria-label={caption}>
      <table className="w-full tabular-nums">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-canvas text-small text-text-secondary">
          <tr>{columns.map((c) => <th key={c.label} scope="col" className={cx("px-3 py-2 font-medium whitespace-nowrap", c.numeric ? "text-right" : "text-left")}>{c.quiet ? <span className="sr-only">{c.label}</span> : c.label}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r) => <tr key={r.key} className="border-t border-border hover:bg-canvas">{r.cells.map((cell, i) => <td key={columns[i].label} className={cx("px-3 py-2", columns[i].numeric && "text-right whitespace-nowrap")}>{cell}</td>)}</tr>)}
        </tbody>
      </table>
    </div>
  );
}

export function Pager({ path, params, page, total, size }: { path: string; params: Params; page: number; total: number; size: number }) {
  const pages = Math.max(1, Math.ceil(total / size));
  if (pages === 1 && page === 1) return null;
  const go = (n: number) => hrefWith(path, { ...params, page: n > 1 ? String(n) : undefined });
  return (
    <nav aria-label="Pages" className="flex items-center justify-end gap-3 tabular-nums">
      <span className="text-text-secondary">Page {page} of {pages}</span>
      {page > 1 && <ButtonLink size="sm" variant="secondary" href={go(Math.min(page - 1, pages))}>Previous</ButtonLink>}
      {page < pages && <ButtonLink size="sm" variant="secondary" href={go(page + 1)}>Next</ButtonLink>}
    </nav>
  );
}

export function Stat({ title, value, note, trend }: { title: string; value: string; note: string; trend?: number | null }) {
  const Arrow = trend && trend < 0 ? TrendingDown : TrendingUp;
  return (
    <div className={cx(panel, "flex flex-col gap-1 p-3 min-[640px]:p-4")}>
      <span className="text-text-secondary">{title}</span>
      <b className="text-stat-value tabular-nums">{value}</b>
      <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-small text-text-secondary">
        {trend != null && <Badge tone={trend < 0 ? "danger" : "success"}><Arrow size={12} aria-hidden />{trend > 0 && "+"}{trend.toFixed(1)}%</Badge>}
        {note}
      </span>
    </div>
  );
}
export const statGrid = "grid grid-cols-2 gap-3 min-[640px]:gap-4 min-[1160px]:grid-cols-4";
