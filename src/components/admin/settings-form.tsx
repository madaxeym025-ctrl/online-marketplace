"use client";

import { useRouter } from "next/navigation";
import { useState, type SubmitEvent } from "react";
import { toast } from "@/lib/browser-store";
import type { ShippingPrices } from "@/lib/constants";
import { moneyInput, parseMoney } from "@/lib/format";
import { send } from "@/lib/request";
import { Button, cx, Note, panel, TextField } from "../ui";

const PRICES: { name: keyof ShippingPrices; label: string; hint?: string }[] = [
  { name: "standardCents", label: "Standard parcel ($)" },
  { name: "expressCents", label: "Express parcel ($)" },
  { name: "freeStandardFromCents", label: "Free standard parcel from ($)", hint: "Counts retail items only." },
  { name: "freightCents", label: "Freight for wholesale ($)", hint: "Once for each order." },
];

export function SettingsForm({ settings }: { settings: { commissionBps: number; shipping: ShippingPrices } }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [fields, setFields] = useState<Record<string, string>>({});

  async function submit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const form = new FormData(e.currentTarget);
    const problems: Record<string, string> = {};
    const commissionBps = parseMoney(String(form.get("commission"))); // "12.5" percent is 1250 basis points.
    if (commissionBps === null || commissionBps > 5000) problems.commission = "Enter a rate from 0 to 50.";
    const shipping: Record<string, number | null> = {};
    for (const { name } of PRICES) {
      shipping[name] = parseMoney(String(form.get(name)));
      if (shipping[name] === null) problems[name] = "Enter $0 or more.";
    }
    setFields(problems);
    setError("");
    if (Object.keys(problems).length) return;
    setBusy(true);
    const result = await send("PUT", "/api/admin/settings", { commissionBps, shipping });
    setBusy(false);
    if (!result.ok) return setError(Object.values(result.fields)[0] ?? result.error);
    toast("Settings saved.");
    router.refresh();
  }
  const section = cx(panel, "flex flex-col gap-4 p-4 min-[640px]:p-6");
  return (
    <form method="post" onSubmit={submit} noValidate className="flex max-w-[760px] flex-col gap-6">
      <p className="text-text-secondary">Changes apply to new orders. Orders already placed keep their commission and shipping.</p>
      <section className={section}>
        <h2 className="text-card-title-h3">Commission</h2>
        <div className="max-w-[340px]"><TextField id="set-commission" name="commission" label="Commission (%)" inputMode="decimal" defaultValue={String(settings.commissionBps / 100)} hint="Your share of the items, not of the shipping." error={fields.commission} /></div>
      </section>
      <section className={section}>
        <h2 className="text-card-title-h3">Shipping prices</h2>
        <div className="grid items-start gap-4 min-[640px]:grid-cols-2">
          {PRICES.map((p) => <TextField key={p.name} id={`set-${p.name}`} name={p.name} label={p.label} hint={p.hint} inputMode="decimal" defaultValue={moneyInput(settings.shipping[p.name])} error={fields[p.name]} />)}
        </div>
      </section>
      {error && <Note tone="bad">{error}</Note>}
      <div><Button type="submit" size="lg" loading={busy}>Save settings</Button></div>
    </form>
  );
}
