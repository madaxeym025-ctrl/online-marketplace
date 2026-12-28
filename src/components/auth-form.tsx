"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type SubmitEvent } from "react";
import { send } from "@/lib/request";
import { Button, cx, Note, panel, TextField } from "./ui";

export function AuthForm({ register }: { register?: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [fields, setFields] = useState<Record<string, string>>({});

  async function submit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    const result = await send<{ role?: string }>("POST", register ? "/api/auth/register" : "/api/auth/login", Object.fromEntries(new FormData(e.currentTarget)));
    if (result.ok) {
      const staff = result.data.role === "SUPER_ADMIN" || result.data.role === "SUB_ADMIN";
      router.replace(staff ? "/admin" : "/account");
      router.refresh();
      return;
    }
    setBusy(false);
    setError(result.error);
    setFields(result.fields);
  }
  const link = "font-semibold text-primary hover:underline";
  return (
    <div className="mx-auto flex w-full max-w-[440px] flex-col gap-6 px-4 py-12">
      <h1 className="text-section-h2">{register ? "Create an account" : "Sign in"}</h1>
      <form method="post" onSubmit={submit} noValidate className={cx(panel, "flex flex-col gap-4 p-6")}>
        {register && <TextField id="auth-name" name="name" label="Name" autoComplete="name" error={fields.name} />}
        <TextField id="auth-email" name="email" label="Email" type="email" autoComplete="email" error={fields.email} />
        <TextField id="auth-password" name="password" label="Password" type="password" autoComplete={register ? "new-password" : "current-password"} hint={register ? "At least 10 characters." : undefined} error={fields.password} />
        {error && <Note tone="bad">{error}</Note>}
        <Button type="submit" size="lg" loading={busy}>{register ? "Create account" : "Sign in"}</Button>
      </form>
      <p className="text-text-secondary">{register ? <>Already have an account? <Link href="/login" className={link}>Sign in</Link></> : <>New here? <Link href="/register" className={link}>Create an account</Link></>}. You can also check out as a guest.</p>
      {!register && <p className="text-text-secondary">Forgot your password? <Link href="/contact" className={link}>Contact us</Link> and we will call you to set a new one.</p>}
    </div>
  );
}
