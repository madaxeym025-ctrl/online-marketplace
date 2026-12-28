"use client";

import { useRouter } from "next/navigation";
import { useState, type SubmitEvent } from "react";
import { toast } from "@/lib/browser-store";
import { send } from "@/lib/request";
import { Button, cx, Note, panel, TextField } from "./ui";

export function SignOutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <Button variant="secondary" loading={busy} onClick={async () => {
      setBusy(true);
      const result = await send("POST", "/api/auth/logout");
      setBusy(false);
      if (!result.ok) return toast(result.error);
      router.replace("/");
      router.refresh();
    }}>Sign out</Button>
  );
}

export function PasswordForm() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [fields, setFields] = useState<Record<string, string>>({});
  async function submit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const form = e.currentTarget;
    setBusy(true);
    const result = await send("POST", "/api/auth/password", Object.fromEntries(new FormData(form)));
    setBusy(false);
    setError(result.ok ? "" : result.error);
    setFields(result.ok ? {} : result.fields);
    if (result.ok) {
      form.reset();
      toast("Password changed. Other devices are signed out.");
    }
  }
  return (
    <form method="post" onSubmit={submit} noValidate className={cx(panel, "flex flex-col gap-4 p-6")}>
      <h2 className="text-card-title-h3">Change password</h2>
      <TextField id="password-current" name="currentPassword" label="Current password" type="password" autoComplete="current-password" error={fields.currentPassword} />
      <TextField id="password-new" name="newPassword" label="New password" type="password" autoComplete="new-password" hint="At least 10 characters." error={fields.newPassword} />
      {error && <Note tone="bad">{error}</Note>}
      <div><Button type="submit" loading={busy}>Change password</Button></div>
    </form>
  );
}
