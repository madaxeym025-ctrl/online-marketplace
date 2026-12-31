"use client";

import { MessageCircle, SendHorizontal } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { send } from "@/lib/request";
import { Dialog } from "./controls";
import { cx } from "./ui";

type Message = { role: "user" | "assistant"; content: string };

const bubble = "max-w-[85%] rounded-card px-3 py-2 break-words whitespace-pre-wrap";

/** A floating button that opens a chat. The conversation lasts until the page is reloaded. */
export function AskWidget({ placeholder = "Your question" }: { placeholder?: string }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const end = useRef<HTMLDivElement>(null);

  const box = useRef<HTMLTextAreaElement>(null);

  // Runs after the dialog has opened, which would otherwise leave focus on its Close button.
  useEffect(() => {
    if (open) box.current?.focus();
  }, [open]);
  useEffect(() => {
    end.current?.scrollIntoView({ block: "end" }); // Returns a promise in new browsers: do not return it.
  }, [open, messages, busy, error]);

  async function ask() {
    const content = draft.trim();
    if (!content || busy) return;
    const next: Message[] = [...messages, { role: "user", content }];
    setMessages(next);
    setDraft("");
    setError("");
    setBusy(true);
    const result = await send<{ reply: string }>("POST", "/api/chat", { messages: next.slice(-11) });
    setBusy(false);
    if (result.ok) return setMessages([...next, { role: "assistant", content: result.data.reply }]);
    // The question goes back into the box, so that it can be sent again.
    setMessages(messages);
    setDraft(content);
    setError(result.error);
  }

  return (
    <>
      <button type="button" aria-haspopup="dialog" onClick={() => setOpen(true)} className="fixed right-4 bottom-4 z-30 inline-flex h-12 cursor-pointer items-center gap-2 rounded-pill bg-primary px-5 font-semibold text-on-primary shadow-raised hover:bg-primary-hover">
        <MessageCircle size={20} aria-hidden />Ask
      </button>
      {open && (
        <Dialog side title="Ask" onClose={() => setOpen(false)}>
          <div className="flex min-h-full flex-col gap-3">
            <div role="log" aria-label="Conversation" className="flex flex-1 flex-col gap-3">
              <p className={cx(bubble, "self-start bg-canvas")}>Hello. Ask about ordering, wholesale prices, payment or delivery.</p>
              {messages.map((m, i) => (
                <p key={i} className={cx(bubble, m.role === "user" ? "self-end bg-text-primary text-surface" : "self-start bg-canvas")}>
                  <span className="sr-only">{m.role === "user" ? "You: " : "Assistant: "}</span>{m.content}
                </p>
              ))}
              {busy && <p className={cx(bubble, "self-start bg-canvas text-text-secondary")}>Writing…</p>}
            </div>
            <div ref={end} />
            <div className="sticky -bottom-6 -mx-6 -mb-6 flex flex-col gap-2 border-t border-border bg-surface px-4 py-3">
              {error && <p role="alert" className="text-small text-danger-text">{error}</p>}
              <form onSubmit={(e) => { e.preventDefault(); ask(); }} className="flex items-end gap-2">
                <textarea
                  ref={box}
                  rows={2}
                  maxLength={1000}
                  aria-label="Your question"
                  placeholder={placeholder}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                      e.preventDefault();
                      ask();
                    }
                  }}
                  className="min-w-0 flex-1 resize-none rounded-control border border-border-strong bg-surface px-3 py-2 placeholder:text-text-secondary focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none pointer-coarse:text-[16px]"
                />
                <button type="submit" aria-label="Send" disabled={busy || !draft.trim()} className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-control bg-primary text-on-primary hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50">
                  <SendHorizontal size={18} aria-hidden />
                </button>
              </form>
              <p className="text-small text-text-secondary">An AI service answers and can be wrong. Do not share passwords or PINs.</p>
            </div>
          </div>
        </Dialog>
      )}
    </>
  );
}
