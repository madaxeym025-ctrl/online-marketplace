"use client";

import { CircleCheck, Landmark, Package, Smartphone, Timer, Truck, type LucideIcon } from "lucide-react";
import { useEffect, useRef, useState, type SubmitEvent } from "react";
import { clearCart } from "@/lib/browser-store";
import { MOBILE_MONEY_PROVIDERS, PAYMENT_HOURS } from "@/lib/constants";
import { money, num } from "@/lib/format";
import { send } from "@/lib/request";
import { cartTotals, useCartLines } from "@/lib/use-cart-lines";
import { CartProblem } from "./cart-view";
import { OrderSummary } from "./order-summary";
import { Button, ButtonLink, cx, Note, panel, Photo, SelectField, TextField } from "./ui";

const COUNTRIES = ["Somalia", "Kenya", "Djibouti", "Ethiopia", "Uganda", "Tanzania", "Rwanda", "United Kingdom", "United States"];

function Choice<T extends string>({ name, legend, options, value, onChange }: {
  name: string; legend: string; options: { id: T; icon: LucideIcon; title: string; text: string }[]; value: T; onChange: (v: T) => void;
}) {
  return (
    <fieldset className="grid gap-2">
      <legend className="sr-only">{legend}</legend>
      {options.map(({ id, icon: Icon, title, text }) => (
        <label key={id} className="flex min-h-[60px] cursor-pointer items-center gap-3 rounded-control border border-border-strong px-4 py-2 has-checked:border-primary has-checked:bg-primary-soft has-checked:ring-1 has-checked:ring-primary">
          <input type="radio" name={name} checked={value === id} onChange={() => onChange(id)} className="size-[18px] accent-primary" />
          <Icon size={20} className="shrink-0" aria-hidden />
          <span><b className="block font-semibold">{title}</b><small className="text-small text-text-secondary">{text}</small></span>
        </label>
      ))}
    </fieldset>
  );
}

const payWithin = (method: string) => (method === "BANK_TRANSFER" ? `${PAYMENT_HOURS.BANK_TRANSFER / 24} days` : `${PAYMENT_HOURS.MOBILE_MONEY} hours`);

interface Placed {
  reference: string;
  totalCents: number;
  contact: { phone: string };
  payment: { method: string };
}

export function CheckoutForm() {
  const cart = useCartLines();
  const { lines, gone, shipping } = cart;
  const [speed, setSpeed] = useState<"STANDARD" | "EXPRESS">("STANDARD");
  const [method, setMethod] = useState<"MOBILE_MONEY" | "BANK_TRANSFER">("MOBILE_MONEY");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [fields, setFields] = useState<Record<string, string>>({});
  const [placed, setPlaced] = useState<Placed | null>(null);
  const form = useRef<HTMLFormElement>(null);

  // Take the reader to the first problem.
  useEffect(() => {
    if (Object.keys(fields).length) form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [fields]);

  if (placed) {
    return (
      <div className={cx(panel, "mx-auto my-6 flex max-w-[560px] flex-col items-center gap-3 px-6 py-12 text-center")}>
        <CircleCheck size={40} className="text-success" aria-hidden />
        <h2 className="text-section-h2">Order {placed.reference} received</h2>
        <p>The total is <b className="tabular-nums">{money(placed.totalCents)}</b>. It is not paid yet. We will contact you on {placed.contact.phone} with the {placed.payment.method === "MOBILE_MONEY" ? "Mobile Money" : "bank transfer"} details, and ship after the payment arrives.</p>
        <p>Pay within {payWithin(placed.payment.method)}. After that the order ends and its units go back on sale.</p>
        <p className="text-text-secondary">Write down the order number. We do not send a confirmation email.</p>
        <ButtonLink href="/products">Keep shopping</ButtonLink>
      </div>
    );
  }
  if (!lines.length && !gone.length) return <CartProblem cart={cart} />;
  if (gone.length || lines.some((l) => l.short)) {
    return <Note tone="bad" action={<ButtonLink href="/cart" size="sm" variant="secondary">Back to cart</ButtonLink>}>Something in your cart is out of stock or no longer for sale.</Note>;
  }

  const totals = cartTotals(lines, speed, shipping);
  async function submit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const data = new FormData(e.currentTarget);
    const get = (k: string) => String(data.get(k) ?? "").trim();
    setBusy(true);
    const result = await send<Placed>("POST", "/api/orders", {
      items: lines.map((l) => ({ productId: l.product.id, quantity: l.quantity })),
      contact: {
        name: get("name"),
        email: get("email"),
        phone: get("phone"),
        company: get("company") || undefined,
        purchaseOrder: get("purchaseOrder") || undefined,
      },
      shippingAddress: { street: get("street"), city: get("city"), country: get("country") },
      shippingSpeed: speed,
      expectedTotalCents: totals.total,
      payment: method === "MOBILE_MONEY"
        ? { method, mobileMoney: { provider: get("provider"), phone: get("payPhone"), currencyNote: get("currencyNote") || undefined } }
        : { method },
    });
    setBusy(false);
    if (result.ok) {
      setPlaced(result.data);
      clearCart();
      window.scrollTo(0, 0);
      return;
    }
    setError(result.error);
    setFields(result.fields);
    if (result.status === 409) cart.reload(); // Stock or a price changed: show the new state.
  }
  const field = (path: string, name: string, label: string, more: object = {}) => <TextField id={`checkout-${name}`} name={name} label={label} error={fields[path]} {...more} />;
  const two = "grid items-start gap-4 min-[640px]:grid-cols-2";
  const section = cx(panel, "flex flex-col gap-4 p-4 min-[640px]:p-6");

  return (
    <form ref={form} onSubmit={submit} noValidate className="grid items-start gap-6 min-[900px]:grid-cols-[minmax(0,1fr)_360px]">
      <div className="flex min-w-0 flex-col gap-6">
        <section className={section}>
          <h2 className="text-card-title-h3">Contact and address</h2>
          <p className="text-text-secondary">You do not need an account to order.</p>
          <div className={two}>
            {field("contact.name", "name", "Full name", { autoComplete: "name" })}
            {field("contact.email", "email", "Email", { type: "email", autoComplete: "email" })}
            {field("contact.phone", "phone", "Phone", { type: "tel", autoComplete: "tel" })}
            <SelectField id="checkout-country" name="country" label="Country" autoComplete="country-name" error={fields["shippingAddress.country"]}>{COUNTRIES.map((c) => <option key={c}>{c}</option>)}</SelectField>
            {field("shippingAddress.street", "street", "Street address", { autoComplete: "street-address" })}
            {field("shippingAddress.city", "city", "Town or city", { autoComplete: "address-level2" })}
            {totals.wholesale > 0 && field("contact.company", "company", "Company", { optional: true, autoComplete: "organization" })}
            {totals.wholesale > 0 && field("contact.purchaseOrder", "purchaseOrder", "Purchase order number", { optional: true })}
          </div>
        </section>
        <section className={section}>
          <h2 className="text-card-title-h3">Shipping</h2>
          {totals.retail > 0 && <Choice name="speed" legend="Parcel speed" value={speed} onChange={setSpeed} options={[
            { id: "STANDARD", icon: Truck, title: `Standard parcel, ${totals.retail >= shipping.freeStandardFromCents ? "free" : money(shipping.standardCents)}`, text: "3 to 5 working days" },
            { id: "EXPRESS", icon: Timer, title: `Express parcel, ${money(shipping.expressCents)}`, text: "1 to 2 working days" },
          ]} />}
          {totals.freight > 0 && <div className="flex items-center gap-3 rounded-control bg-canvas px-3 py-2 inset-ring inset-ring-border"><Package size={16} className="shrink-0" aria-hidden />Wholesale items ship by freight for {money(totals.freight)}{totals.retail > 0 && ", separately from your retail items"}.</div>}
        </section>
        <section className={section}>
          <h2 className="text-card-title-h3">Payment</h2>
          <Choice name="method" legend="Payment method" value={method} onChange={setMethod} options={[
            { id: "MOBILE_MONEY", icon: Smartphone, title: "Mobile Money", text: MOBILE_MONEY_PROVIDERS.map((p) => p.label).join(", ") },
            { id: "BANK_TRANSFER", icon: Landmark, title: "Bank transfer", text: `Transfer the money within ${payWithin("BANK_TRANSFER")}. The order ships after it arrives.` },
          ]} />
          {method === "MOBILE_MONEY" && (
            <div className={two}>
              <SelectField id="checkout-provider" name="provider" label="Provider" error={fields["payment.mobileMoney.provider"]}>{MOBILE_MONEY_PROVIDERS.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}</SelectField>
              {field("payment.mobileMoney.phone", "payPhone", "Mobile Money number", { type: "tel", hint: "With the country code, such as +252 61 1234567." })}
              <div className="min-[640px]:col-span-2">{field("payment.mobileMoney.currencyNote", "currencyNote", "Local currency note", { optional: true, maxLength: 200, hint: "If you will not pay in US dollars, say which currency." })}</div>
            </div>
          )}
        </section>
      </div>
      <OrderSummary lines={lines} speed={speed} shipping={shipping}>
        <ul className="flex flex-col gap-2 border-t border-border pt-3 text-small">
          {lines.map((l) => <li key={l.product.id} className="grid grid-cols-[40px_minmax(0,1fr)_auto] items-center gap-2"><Photo src={l.product.images[0]?.url} width={160} className="size-10" /><span className="truncate">{l.product.title}</span><b className="tabular-nums">{num(l.quantity)} × {money(l.unitPriceCents)}</b></li>)}
        </ul>
        {error && <Note tone="bad">{error}</Note>}
        <Button type="submit" size="lg" loading={busy}>Place order</Button>
      </OrderSummary>
    </form>
  );
}
