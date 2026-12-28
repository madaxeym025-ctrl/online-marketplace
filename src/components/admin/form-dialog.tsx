"use client";

import { useRouter } from "next/navigation";
import { useState, type ComponentProps, type ReactNode, type SubmitEvent } from "react";
import { toast } from "@/lib/browser-store";
import { parseMoney } from "@/lib/format";
import { send } from "@/lib/request";
import { Dialog } from "../controls";
import { Button, Note, SelectField, TextArea, TextField } from "../ui";

export interface FieldSpec {
  name: string;
  label: string;
  type?: "text" | "email" | "tel" | "password" | "area" | "select" | "whole" | "decimal" | "money";
  options?: { value: string; label: string }[];
  value?: string;
  hint?: string;
  /** Left out of the request when empty. */
  optional?: boolean;
}

/** A button that opens a dialog, sends one request and refreshes the page. Without fields it only asks. */
export function FormDialog({ label, variant = "secondary", title, children, fields = [], method = "PATCH", url, body, submit = label, danger, done, next }: {
  label: string;
  variant?: ComponentProps<typeof Button>["variant"];
  title: string;
  /** What will happen, and whether it can be undone. */
  children?: ReactNode;
  fields?: FieldSpec[];
  method?: "POST" | "PATCH" | "DELETE";
  url: string;
  /** Sent along with the fields. */
  body?: Record<string, unknown>;
  submit?: string;
  danger?: boolean;
  /** The message shown afterwards. */
  done: string;
  /** Where to go afterwards. */
  next?: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [marks, setMarks] = useState<Record<string, string>>({});

  function show() {
    setError("");
    setMarks({});
    setOpen(true);
  }
  async function save(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const form = new FormData(e.currentTarget);
    const values: Record<string, unknown> = {};
    const problems: Record<string, string> = {};
    for (const f of fields) {
      const raw = String(form.get(f.name) ?? "");
      const text = f.type === "password" ? raw : raw.trim(); // Spaces can be part of a password.
      if (!text && f.optional) continue;
      if (f.type === "whole") {
        if (/^\d{1,9}$/.test(text)) values[f.name] = Number(text);
        else problems[f.name] = "Enter a whole number, 0 or more.";
      } else if (f.type === "decimal") {
        if (Number(text) > 0) values[f.name] = Number(text);
        else problems[f.name] = "Enter an amount above 0.";
      } else if (f.type === "money") {
        values[f.name] = parseMoney(text);
        if (!values[f.name]) problems[f.name] = "Enter a price above $0.";
      } else values[f.name] = text;
    }
    setMarks(problems);
    if (Object.keys(problems).length) return;
    setBusy(true);
    const payload = { ...body, ...values };
    const result = await send(method, url, method === "DELETE" ? undefined : payload);
    setBusy(false);
    if (result.ok) {
      setOpen(false);
      toast(done);
      if (next) router.push(next);
      router.refresh();
      return;
    }
    // The server may name a field by its full path, such as payment.mobileMoney.transactionId.
    const found = fields.flatMap((f) => {
      const key = Object.keys(result.fields).find((k) => k === f.name || k.endsWith(`.${f.name}`));
      return key ? [[f.name, result.fields[key]]] : [];
    });
    setMarks(Object.fromEntries(found));
    setError(found.length ? result.error : (Object.values(result.fields)[0] ?? result.error));
  }

  return (
    <>
      <Button size="sm" variant={variant} onClick={show}>{label}</Button>
      {open && (
        <Dialog title={title} onClose={() => !busy && setOpen(false)}>
          <form method="post" onSubmit={save} noValidate className="flex flex-col gap-4 text-left whitespace-normal">
            {children && <div className="text-text-secondary">{children}</div>}
            {fields.map(({ type = "text", options, value, optional, ...f }) => {
              const common = { ...f, id: `field-${f.name}`, defaultValue: value, optional, error: marks[f.name] };
              if (type === "select") return <SelectField key={f.name} {...common}>{options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</SelectField>;
              if (type === "area") return <TextArea key={f.name} {...common} />;
              const inputMode = type === "whole" ? "numeric" : type === "money" || type === "decimal" ? "decimal" : undefined;
              return <TextField key={f.name} {...common} inputMode={inputMode} type={["email", "tel", "password"].includes(type) ? type : "text"} autoComplete={type === "password" ? "new-password" : "off"} />;
            })}
            {error && <Note tone="bad">{error}</Note>}
            <div className="flex justify-end gap-2"><Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button><Button type="submit" variant={danger ? "danger" : "primary"} loading={busy}>{submit}</Button></div>
          </form>
        </Dialog>
      )}
    </>
  );
}
