"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type SubmitEvent } from "react";
import { send } from "@/lib/request";
import { Button, Note, TextField } from "./ui";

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
  const link = "font-semibold text-text-primary underline underline-offset-2";
  return (
    <div className="glass-backdrop grid min-h-[calc(100svh-72px)] place-items-center px-4 py-12">
      <div className="glass flex w-full max-w-[420px] flex-col gap-6 px-6 py-8 min-[480px]:px-10 min-[480px]:py-10">
        <div className="flex flex-col gap-2 text-center">
          <h1 className="text-display-h1">{register ? "Create an account" : "Sign in"}</h1>
          {/* These stay above the fields, so that nothing follows the submit button. */}
          <p className="text-text-secondary">{register ? <>Already have an account? <Link href="/login" className={link}>Sign in</Link></> : <>New here? <Link href="/register" className={link}>Create an account</Link></>}</p>
        </div>
        <form method="post" onSubmit={submit} noValidate className="flex flex-col gap-4">
          {register && <TextField id="auth-name" name="name" label="Name" autoComplete="name" error={fields.name} />}
          <TextField id="auth-email" name="email" label="Email" type="email" autoComplete="email" error={fields.email} />
          <TextField id="auth-password" name="password" label="Password" type="password" autoComplete={register ? "new-password" : "current-password"} hint={register ? "At least 10 characters." : undefined} error={fields.password} />
          {!register && <Link href="/contact" className="self-end text-small text-text-secondary underline underline-offset-2">Forgot your password?</Link>}
          {error && <Note tone="bad">{error}</Note>}
          <Button type="submit" size="lg" loading={busy} className="mt-2">{register ? "Create account" : "Sign in"}</Button>
        </form>
      </div>
    </div>
  );
}
