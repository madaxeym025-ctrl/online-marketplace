"use client";

import { useState, type SubmitEvent } from "react";
import { toast } from "@/lib/browser-store";
import type { CatalogProduct } from "@/lib/catalog-params";
import { send } from "@/lib/request";
import { Dialog } from "./controls";
import { Button, Note, TextArea, TextField } from "./ui";

export function QuoteDialog({ product, quantity, onClose }: { product: CatalogProduct; quantity: number; onClose: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [fields, setFields] = useState<Record<string, string>>({});

  async function submit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const form = new FormData(e.currentTarget);
    const target = String(form.get("target")).trim();
    const quantityText = String(form.get("quantity")).trim();
    const problems: Record<string, string> = {};
    if (!/^[1-9]\d{0,8}$/.test(quantityText)) problems.quantity = "Enter how many units you need.";
    if (target && !(Number(target) > 0)) problems.targetUnitPriceCents = "Enter a price above $0, or leave this empty.";
    setFields(problems);
    if (Object.keys(problems).length) return;
    setBusy(true);
    const result = await send("POST", "/api/quotes", {
      productId: product.id,
      quantity: Number(quantityText),
      targetUnitPriceCents: target ? Math.max(1, Math.round(Number(target) * 100)) : null,
      email: form.get("email"),
      note: form.get("note"),
    });
    setBusy(false);
    if (result.ok) {
      toast("Quote request sent.");
      return onClose();
    }
    setError(result.error);
    setFields(result.fields);
  }

  return (
    <Dialog title="Request a quote" onClose={onClose}>
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <p className="text-text-secondary">{product.title}. A quote covers larger orders, custom print and delivery dates.</p>
        <div className="grid gap-4 min-[640px]:grid-cols-2">
          <TextField id="quote-quantity" name="quantity" label="Quantity" inputMode="numeric" defaultValue={quantity} error={fields.quantity} />
          <TextField id="quote-target" name="target" label="Target unit price ($)" optional inputMode="decimal" error={fields.targetUnitPriceCents} />
        </div>
        <TextField id="quote-email" name="email" label="Email" type="email" autoComplete="email" error={fields.email} />
        <TextArea id="quote-note" name="note" label="What do you need?" optional maxLength={5000} error={fields.note} />
        {error && <Note tone="bad">{error}</Note>}
        <div className="flex justify-end gap-2"><Button variant="secondary" onClick={onClose}>Cancel</Button><Button type="submit" loading={busy}>Request Quote</Button></div>
      </form>
    </Dialog>
  );
}
