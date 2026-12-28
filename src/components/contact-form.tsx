"use client";

import { CircleCheck } from "lucide-react";
import { useState, type SubmitEvent } from "react";
import { CONTACT_TOPICS } from "@/lib/constants";
import { send } from "@/lib/request";
import { Button, cx, Note, panel, SelectField, TextArea, TextField } from "./ui";

/** Name, Email, Topic and Message only. */
export function ContactForm() {
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [fields, setFields] = useState<Record<string, string>>({});

  async function submit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    const result = await send("POST", "/api/contact", Object.fromEntries(new FormData(e.currentTarget)));
    setBusy(false);
    if (result.ok) return setSent(true);
    setError(result.error);
    setFields(result.fields);
  }

  if (sent) {
    return (
      <div role="status" className={cx(panel, "flex flex-col items-start gap-3 p-6")}>
        <CircleCheck size={32} className="text-success" aria-hidden />
        <h2 className="text-card-title-h3">Message sent</h2>
        <p className="text-text-secondary">We read every message and pass it to the right team.</p>
        <Button variant="secondary" onClick={() => { setSent(false); setError(""); setFields({}); }}>Send another</Button>
      </div>
    );
  }
  return (
    <form onSubmit={submit} noValidate className={cx(panel, "flex flex-col gap-4 p-4 min-[640px]:p-6")}>
      <div className="grid items-start gap-4 min-[640px]:grid-cols-2">
        <TextField id="contact-name" name="name" label="Name" autoComplete="name" error={fields.name} />
        <TextField id="contact-email" name="email" label="Email" type="email" autoComplete="email" error={fields.email} />
      </div>
      <SelectField id="contact-topic" name="topic" label="Topic" defaultValue="" error={fields.topic}><option value="" disabled>Choose a topic</option>{CONTACT_TOPICS.map((t) => <option key={t}>{t}</option>)}</SelectField>
      <TextArea id="contact-message" name="message" label="Message" rows={6} maxLength={5000} error={fields.message} />
      {error && <Note tone="bad">{error}</Note>}
      <div><Button type="submit" size="lg" loading={busy}>Send message</Button></div>
    </form>
  );
}
