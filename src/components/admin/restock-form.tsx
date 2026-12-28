"use client";

import { Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type SubmitEvent } from "react";
import { toast } from "@/lib/browser-store";
import { send } from "@/lib/request";
import { Button, cx, Note, panel, SelectField, TextField } from "../ui";

const blank = { productId: "", quantity: "" };

export function RestockForm({ products }: { products: { value: string; label: string }[] }) {
  const router = useRouter();
  const [rows, setRows] = useState([blank]);
  const [note, setNote] = useState("");
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const set = (i: number, change: Partial<typeof blank>) => setRows(rows.map((r, n) => (n === i ? { ...r, ...change } : r)));
  const wrong = (r: typeof blank) => ({
    product: !r.productId ? "Choose a product." : rows.filter((x) => x.productId === r.productId).length > 1 ? "This product is listed twice." : "",
    quantity: /^[1-9]\d{0,8}$/.test(r.quantity.trim()) ? "" : "Enter 1 unit or more.",
  });

  async function submit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    setTried(true);
    if (rows.some((r) => wrong(r).product || wrong(r).quantity)) return;
    setBusy(true);
    const result = await send("POST", "/api/admin/branch-orders", { items: rows.map((r) => ({ productId: r.productId, quantity: Number(r.quantity) })), note });
    setBusy(false);
    setError(result.ok ? "" : result.error);
    if (!result.ok) return;
    setRows([blank]);
    setNote("");
    setTried(false);
    toast("Request sent to the Super Admin.");
    router.refresh();
  }
  if (!products.length) return <Note>Add a product first. Then you can ask for more of it here.</Note>;
  return (
    <form onSubmit={submit} noValidate className={cx(panel, "flex flex-col gap-4 p-4 min-[640px]:p-6")}>
      <h2 className="text-card-title-h3">New request</h2>
      {rows.map((r, i) => (
        <div key={i} className="grid grid-cols-[minmax(0,1fr)_96px_40px] items-start gap-3">
          <SelectField id={`restock-product-${i}`} label="Product" value={r.productId} onChange={(e) => set(i, { productId: e.target.value })} error={tried ? wrong(r).product : ""}><option value="">Choose a product</option>{products.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}</SelectField>
          <TextField id={`restock-units-${i}`} label="Units" inputMode="numeric" value={r.quantity} onChange={(e) => set(i, { quantity: e.target.value })} error={tried ? wrong(r).quantity : ""} />
          <button type="button" aria-label={`Remove product ${i + 1}`} disabled={rows.length === 1} onClick={() => setRows(rows.filter((_, n) => n !== i))} className="mt-6 grid size-10 cursor-pointer place-items-center rounded-control text-text-secondary hover:bg-canvas disabled:cursor-not-allowed disabled:text-text-muted pointer-coarse:size-11"><Trash2 size={16} aria-hidden /></button>
        </div>
      ))}
      <div><Button size="sm" variant="ghost" disabled={rows.length >= Math.min(products.length, 100)} onClick={() => setRows([...rows, blank])}><Plus size={16} aria-hidden />Add another product</Button></div>
      <TextField id="restock-note" label="Note for the Super Admin" optional maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} />
      {error && <Note tone="bad">{error}</Note>}
      <div><Button type="submit" loading={busy}>Send request</Button></div>
    </form>
  );
}
