"use client";

import { Minus, Plus, X } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { setPrefs, usePrefs, useToast } from "@/lib/browser-store";
import { cx } from "./ui";

export function Segmented<T extends string>({ label, options, value, onChange, small, full }: {
  label: string;
  options: readonly (readonly [T, string])[];
  value: T;
  onChange: (value: T) => void;
  small?: boolean;
  full?: boolean;
}) {
  return (
    <div role="group" aria-label={label} className={cx("rounded-control bg-canvas p-0.5 inset-ring", small ? "inset-ring-border" : "inset-ring-border-strong", full ? "flex" : "inline-flex")}>
      {options.map(([id, text]) => (
        <button
          key={id}
          type="button"
          aria-pressed={value === id}
          onClick={() => onChange(id)}
          className={cx(
            "flex-1 cursor-pointer rounded-[6px] font-semibold whitespace-nowrap text-text-secondary hover:text-text-primary pointer-coarse:h-10",
            small
              ? "h-7 px-1 text-[12px] aria-pressed:bg-surface aria-pressed:text-text-primary aria-pressed:ring-1 aria-pressed:ring-border-strong"
              : "h-9 px-3 aria-pressed:bg-text-primary aria-pressed:text-surface",
          )}
        >
          {text}
        </button>
      ))}
    </div>
  );
}
export const VIEWS = [["unit", "Unit price"], ["bulk", "Bulk total"]] as const;

export function ModeSwitch() {
  const { mode } = usePrefs();
  return <Segmented label="Shop as" options={[["retail", "Retail"], ["wholesale", "Wholesale"]]} value={mode} onChange={(m) => setPrefs({ mode: m })} />;
}
export function ViewSwitch() {
  const { view } = usePrefs();
  return <Segmented label="Show prices as" options={VIEWS} value={view} onChange={(v) => setPrefs({ view: v })} />;
}

/** Typing is free. The value is checked when the box loses focus. */
export function Stepper({ name, value, onChange, min = 1, max, step = 1 }: {
  name: string; value: number; onChange: (value: number) => void; min?: number; max: number; step?: number;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const commit = () => {
    if (draft) onChange(Math.max(1, Math.min(Number(draft), 1_000_000)));
    setDraft(null);
  };
  const button = "grid w-11 shrink-0 cursor-pointer place-items-center hover:bg-canvas focus-visible:-outline-offset-2 disabled:cursor-not-allowed disabled:text-text-muted";
  return (
    <div role="group" aria-label={`Quantity of ${name}`} className="inline-flex h-11 w-[148px] overflow-hidden rounded-control border border-border-strong bg-surface">
      <button type="button" aria-label="Decrease quantity" className={button} disabled={value <= min} onClick={() => onChange(Math.max(min, value - step))}><Minus size={16} aria-hidden /></button>
      <input
        aria-label={`Quantity of ${name}`}
        inputMode="numeric"
        value={draft ?? value}
        onChange={(e) => setDraft(e.target.value.replace(/\D/g, "").slice(0, 7))}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            commit();
          }
        }}
        className="w-full min-w-0 flex-1 border-x border-border text-center font-semibold tabular-nums focus-visible:-outline-offset-2 pointer-coarse:text-[16px]"
      />
      <button type="button" aria-label="Increase quantity" className={button} disabled={value >= max} onClick={() => onChange(Math.min(max, value + step))}><Plus size={16} aria-hidden /></button>
    </div>
  );
}

/** A native modal dialog. Escape and a click on the backdrop close it. */
export function Dialog({ title, onClose, children, side }: { title: string; onClose: () => void; children: ReactNode; side?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => e.target === ref.current && onClose()}
      className={cx("bg-surface text-text-primary shadow-raised backdrop:bg-scrim", side ? "mr-0 ml-auto h-full max-h-none w-[min(360px,100vw)] max-w-none" : "m-auto w-[min(480px,calc(100vw-32px))] rounded-card")}
    >
      <div className={cx("flex flex-col", side && "h-full")}>
        <div className="flex items-center justify-between gap-4 border-b border-border py-3 pr-3 pl-6">
          <h2 className="text-card-title-h3">{title}</h2>
          <button type="button" aria-label="Close" onClick={onClose} className="grid size-11 cursor-pointer place-items-center rounded-control hover:bg-canvas"><X size={18} aria-hidden /></button>
        </div>
        <div className={cx("p-6", side && "flex-1 overflow-y-auto")}>{children}</div>
      </div>
    </dialog>
  );
}

export function Toaster() {
  const message = useToast();
  const [hidden, setHidden] = useState(0);
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setHidden(message.id), 4000);
    return () => clearTimeout(timer);
  }, [message]);
  return (
    <div role="status" className="pointer-events-none fixed inset-x-0 bottom-20 z-50 flex justify-center px-4 min-[640px]:bottom-6">
      {message && message.id !== hidden && <div className="rounded-control bg-text-primary px-4 py-3 font-medium text-surface shadow-raised">{message.text}</div>}
    </div>
  );
}
