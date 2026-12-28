"use client";

import { useRouter } from "next/navigation";
import { useState, type SubmitEvent } from "react";
import { toast } from "@/lib/browser-store";
import { SITE_NAME } from "@/lib/constants";
import { send } from "@/lib/request";
import { Button, SelectField, TextArea } from "../ui";

export function AssignSelect({ url, value, branches }: { url: string; value: string; branches: { value: string; label: string }[] }) {
  const router = useRouter();
  const [picked, setPicked] = useState(value);
  const [error, setError] = useState("");
  async function assign(branchId: string) {
    const before = picked;
    setPicked(branchId);
    const result = await send("PUT", url, { branchId: branchId || null });
    setError(result.ok ? "" : (result.fields.branchId ?? result.error));
    if (!result.ok) return setPicked(before);
    toast(branchId ? `Assigned to ${branches.find((b) => b.value === branchId)?.label}.` : "Assignment removed.");
    router.refresh();
  }
  return (
    <div className="max-w-[340px]">
      <SelectField id="inbox-assign" label="Assigned to" value={picked} error={error} onChange={(e) => assign(e.target.value)}>
        <option value="">Not assigned</option>
        {branches.map((b) => <option key={b.value} value={b.value}>{b.label}</option>)}
      </SelectField>
    </div>
  );
}

/** The store sends no email yet, so this keeps a record and opens the person's own mail program. */
export function ReplyForm({ url, email, subject }: { url: string; email: string; subject: string }) {
  const router = useRouter();
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    if (!text.trim()) return setError("Write a reply first.");
    setBusy(true);
    const result = await send("POST", url, { body: text });
    setBusy(false);
    setError(result.ok ? "" : result.error);
    if (!result.ok) return;
    setText("");
    toast("Reply saved.");
    router.refresh();
  }
  const mail = `mailto:${encodeURIComponent(email).replace("%40", "@")}?subject=${encodeURIComponent(`Re: ${subject} | ${SITE_NAME}`)}&body=${encodeURIComponent(text)}`;
  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-3 border-t border-border pt-4">
      <TextArea id="inbox-reply" label="Reply" maxLength={5000} value={text} onChange={(e) => setText(e.target.value)} error={error} hint="Saving does not send an email yet. Open it in your email first, then save it here as a record." />
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" loading={busy}>Save reply</Button>
        <a href={mail} className="font-semibold text-primary hover:underline">Open in email</a>
      </div>
    </form>
  );
}
