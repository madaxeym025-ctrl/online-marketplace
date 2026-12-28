"use client";

import { Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode, type SubmitEvent } from "react";
import { toast } from "@/lib/browser-store";
import type { CatalogProduct } from "@/lib/catalog-params";
import { CATEGORIES } from "@/lib/constants";
import { moneyInput, num, parseMoney, percentBelow } from "@/lib/format";
import { tierProblem } from "@/lib/pricing";
import { send } from "@/lib/request";
import { Button, ButtonLink, cx, Note, panel, Photo, SelectField, TextArea, TextField } from "../ui";

type Editable = Pick<CatalogProduct, "id" | "branchName" | "title" | "description" | "category" | "retailPriceCents" | "compareAtCents" | "tiers" | "stock" | "images" | "specs" | "badge">;

/** Rows that can be added and removed. Each keeps an id, so that React does not mix up their text boxes. */
function useRows<T extends object>(initial: T[]) {
  const [rows, setRows] = useState(() => initial.map((r, i) => ({ ...r, key: i })));
  const nextKey = useRef(initial.length);
  return {
    rows,
    add: (row: T) => setRows([...rows, { ...row, key: nextKey.current++ }]),
    remove: (key: number) => setRows(rows.filter((r) => r.key !== key)),
    set: (key: number, change: Partial<T>) => setRows(rows.map((r) => (r.key === key ? { ...r, ...change } : r))),
  };
}
const Section = ({ title, children }: { title: string; children: ReactNode }) => <section className={cx(panel, "flex flex-col gap-4 p-4 min-[640px]:p-6")}><h2 className="text-card-title-h3">{title}</h2>{children}</section>;
const Remove = ({ label, onClick, disabled }: { label: string; onClick: () => void; disabled?: boolean }) => (
  <button type="button" aria-label={label} disabled={disabled} onClick={onClick} className="mt-6 grid size-10 shrink-0 cursor-pointer place-items-center rounded-control text-text-secondary hover:bg-canvas hover:text-text-primary disabled:cursor-not-allowed disabled:text-text-muted pointer-coarse:size-11"><Trash2 size={16} aria-hidden /></button>
);
const Add = ({ children, onClick, disabled }: { children: ReactNode; onClick: () => void; disabled?: boolean }) => <div><Button size="sm" variant="ghost" disabled={disabled} onClick={onClick}><Plus size={16} aria-hidden />{children}</Button></div>;
const wholeNumber = (text: string) => (/^\d{1,9}$/.test(text.trim()) ? Number(text) : null);

export function ProductForm({ product, branches }: { product?: Editable; branches?: { value: string; label: string }[] }) {
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [fields, setFields] = useState<Record<string, string>>({});
  const [bulk, setBulk] = useState(!product || product.tiers.length > 0);
  const [price, setPrice] = useState(moneyInput(product?.retailPriceCents));
  const tiers = useRows(product?.tiers.length ? product.tiers.map((t) => ({ min: String(t.minQty), price: moneyInput(t.unitPriceCents) })) : [{ min: "", price: "" }]);
  const images = useRows(product?.images ?? [{ url: "", alt: "" }]);
  const specs = useRows(product?.specs ?? []);
  const retail = parseMoney(price) ?? 0;

  useEffect(() => {
    if (Object.keys(fields).length) form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [fields]);

  // The gap below the MOQ where buying more costs less.
  const first = { min: wholeNumber(tiers.rows[0]?.min ?? ""), price: parseMoney(tiers.rows[0]?.price ?? "") };
  const overlap = bulk && retail && first.min && first.price && first.price < retail ? Math.floor((first.min * first.price) / retail) + 1 : 0;

  async function submit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const data = new FormData(e.currentTarget);
    const get = (k: string) => String(data.get(k) ?? "").trim();
    const problems: Record<string, string> = {};
    if (!get("title")) problems.title = "Enter a product name.";
    if (!retail) problems.retailPriceCents = "Enter a price above $0.";
    const compareAt = get("compareAt") ? parseMoney(get("compareAt")) : null;
    if (get("compareAt") && !(compareAt && compareAt > retail)) problems.compareAtCents = "Enter a price above the retail price, or leave this empty.";
    const stock = wholeNumber(get("stock"));
    if (stock === null) problems.stock = "Enter a whole number, 0 or more.";
    if (branches && !get("branchId")) problems.branchId = "Choose a branch.";
    const ladder = bulk ? tiers.rows.map((t) => ({ minQty: wholeNumber(t.min) ?? 0, unitPriceCents: parseMoney(t.price) ?? 0 })) : [];
    ladder.forEach((t, i) => {
      if (t.minQty < 2) problems[`tiers.${i}.minQty`] = "Enter 2 units or more.";
      if (!t.unitPriceCents) problems[`tiers.${i}.unitPriceCents`] = "Enter a price above $0.";
    });
    const ladderProblem = retail && !Object.keys(problems).some((k) => k.startsWith("tiers")) ? tierProblem(retail, ladder) : null;
    if (ladderProblem) problems.tiers = ladderProblem;
    setFields(problems);
    setError(Object.keys(problems).length ? "Fix the marked fields to save." : "");
    if (Object.keys(problems).length) return;

    // Empty rows are dropped here, and errors come back by position among the rows that were sent.
    const sentImages = images.rows.filter((r) => r.url.trim());
    const sentSpecs = specs.rows.filter((r) => r.label.trim() || r.value.trim());
    setBusy(true);
    const result = await send(product ? "PATCH" : "POST", product ? `/api/admin/products/${product.id}` : "/api/admin/products", {
      title: get("title"),
      description: get("description"),
      category: get("category"),
      retailPriceCents: retail,
      compareAtCents: compareAt,
      tiers: ladder,
      // Orders may have changed the stock since this page opened, so send it only if it was edited.
      ...(stock !== product?.stock && { stock }),
      images: sentImages.map((r) => ({ url: r.url.trim(), alt: r.alt.trim() })),
      specs: sentSpecs.map((r) => ({ label: r.label.trim(), value: r.value.trim() })),
      badge: get("badge") || null,
      ...(branches && { branchId: get("branchId") }),
    });
    if (result.ok) {
      toast(product ? "Product saved." : "Product added.");
      router.push("/admin/products");
      router.refresh();
      return;
    }
    setBusy(false);
    setError(result.error);
    const rowKey = (key: string) => {
      const [group, index, name] = key.split(".");
      if (group === "images" && sentImages[Number(index)]) return `images.${sentImages[Number(index)].key}.${name}`;
      if (group === "specs" && sentSpecs[Number(index)]) return `specs.${sentSpecs[Number(index)].key}.${name}`;
      return key;
    };
    setFields(Object.fromEntries(Object.entries(result.fields).map(([k, v]) => [rowKey(k), v])));
  }

  return (
    <form ref={form} method="post" onSubmit={submit} noValidate className="flex max-w-[760px] flex-col gap-6">
      <Section title="Product">
        {branches && <SelectField id="p-branch" name="branchId" label="Branch" defaultValue="" error={fields.branchId}><option value="" disabled>Choose a branch</option>{branches.map((b) => <option key={b.value} value={b.value}>{b.label}</option>)}</SelectField>}
        {product && <p className="text-text-secondary">Sold by {product.branchName}</p>}
        <TextField id="p-title" name="title" label="Name" maxLength={200} defaultValue={product?.title} error={fields.title} />
        <div className="grid items-start gap-4 min-[640px]:grid-cols-2">
          <SelectField id="p-category" name="category" label="Category" defaultValue={product?.category} error={fields.category}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</SelectField>
          <SelectField id="p-badge" name="badge" label="Label on the photo" defaultValue={product?.badge ?? ""} error={fields.badge}><option value="">None</option><option value="TOP_SELLER">Top Seller</option><option value="FLASH_SALE">Flash Sale</option></SelectField>
        </div>
        <TextArea id="p-description" name="description" label="Description" optional maxLength={5000} defaultValue={product?.description} error={fields.description} />
      </Section>
      <Section title="Retail price and stock">
        <div className="grid items-start gap-4 min-[640px]:grid-cols-3">
          <TextField id="p-price" name="price" label="Retail price ($)" inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} error={fields.retailPriceCents} />
          <TextField id="p-was" name="compareAt" label="Old price ($)" optional inputMode="decimal" defaultValue={moneyInput(product?.compareAtCents)} hint="Shows the product in Flash Deals." error={fields.compareAtCents} />
          <TextField id="p-stock" name="stock" label="Units in stock" inputMode="numeric" defaultValue={product?.stock} error={fields.stock} />
        </div>
      </Section>
      <Section title="Wholesale prices">
        <label className="flex min-h-8 cursor-pointer items-center gap-2 self-start pointer-coarse:min-h-11"><input type="checkbox" checked={bulk} onChange={(e) => setBulk(e.target.checked)} className="size-4 accent-primary" />Sell this product wholesale</label>
        {bulk && (
          <>
            {tiers.rows.map((t, i) => {
              const cents = parseMoney(t.price);
              const off = cents && retail > cents ? `${percentBelow(cents, retail)}% below retail` : undefined;
              return (
                <div key={t.key} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_40px] items-start gap-3">
                  <TextField id={`p-tier-min-${t.key}`} label={i ? "From quantity" : "MOQ (units)"} inputMode="numeric" value={t.min} onChange={(e) => tiers.set(t.key, { min: e.target.value })} error={fields[`tiers.${i}.minQty`]} />
                  <TextField id={`p-tier-price-${t.key}`} label="Unit price ($)" inputMode="decimal" value={t.price} onChange={(e) => tiers.set(t.key, { price: e.target.value })} hint={off} error={fields[`tiers.${i}.unitPriceCents`]} />
                  <Remove label={`Remove tier ${i + 1}`} disabled={tiers.rows.length === 1} onClick={() => tiers.remove(t.key)} />
                </div>
              );
            })}
            <Add disabled={tiers.rows.length >= 5} onClick={() => tiers.add({ min: "", price: "" })}>Add tier</Add>
            {fields.tiers && <Note tone="bad">{fields.tiers}</Note>}
            {first.min && overlap > 1 && overlap < first.min ? <Note>{num(overlap)} to {num(first.min - 1)} units at retail cost more than {num(first.min)} at wholesale. The store tells buyers to order {num(first.min)} instead.</Note> : null}
          </>
        )}
      </Section>
      <Section title="Photos">
        <p className="text-text-secondary">Paste links to photos that are already online. The first one is the main photo.</p>
        {images.rows.map((r, i) => (
          <div key={r.key} className="grid grid-cols-[64px_minmax(0,1fr)_40px] items-start gap-3">
            <Photo src={/^(https:\/\/|\/samples\/)/.test(r.url.trim()) ? r.url.trim() : undefined} className="mt-6 size-16 rounded-control bg-canvas" />
            <div className="grid items-start gap-3 min-[640px]:grid-cols-2">
              <TextField id={`p-image-${r.key}`} label={`Photo ${i + 1} link`} inputMode="url" value={r.url} placeholder="https://" onChange={(e) => images.set(r.key, { url: e.target.value })} error={fields[`images.${r.key}.url`]} />
              <TextField id={`p-alt-${r.key}`} label="What it shows" optional maxLength={200} value={r.alt} onChange={(e) => images.set(r.key, { alt: e.target.value })} error={fields[`images.${r.key}.alt`]} />
            </div>
            <Remove label={`Remove photo ${i + 1}`} onClick={() => images.remove(r.key)} />
          </div>
        ))}
        <Add disabled={images.rows.length >= 8} onClick={() => images.add({ url: "", alt: "" })}>Add photo</Add>
      </Section>
      <Section title="Details">
        {specs.rows.map((r, i) => (
          <div key={r.key} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_40px] items-start gap-3">
            <TextField id={`p-spec-${r.key}`} label="Name" placeholder="Material" maxLength={60} value={r.label} onChange={(e) => specs.set(r.key, { label: e.target.value })} error={fields[`specs.${r.key}.label`]} />
            <TextField id={`p-value-${r.key}`} label="Value" placeholder="Cotton" maxLength={200} value={r.value} onChange={(e) => specs.set(r.key, { value: e.target.value })} error={fields[`specs.${r.key}.value`]} />
            <Remove label={`Remove detail ${i + 1}`} onClick={() => specs.remove(r.key)} />
          </div>
        ))}
        <Add disabled={specs.rows.length >= 30} onClick={() => specs.add({ label: "", value: "" })}>Add detail</Add>
      </Section>
      {error && <Note tone="bad">{error}</Note>}
      <div className="flex gap-3"><Button type="submit" size="lg" loading={busy}>{product ? "Save product" : "Add product"}</Button><ButtonLink href="/admin/products" size="lg" variant="secondary">Cancel</ButtonLink></div>
    </form>
  );
}
