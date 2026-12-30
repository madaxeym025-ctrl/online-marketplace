"use client";

import { Eye, EyeOff } from "lucide-react";
import { useState, type ComponentProps } from "react";

/** A password input with a button that shows what was typed. */
export function PasswordInput(props: ComponentProps<"input">) {
  const [shown, setShown] = useState(false);
  const Icon = shown ? EyeOff : Eye;
  return (
    <div className="relative">
      <input {...props} type={shown ? "text" : "password"} autoCapitalize="none" autoCorrect="off" spellCheck={false} />
      {/* The name stays the same: aria-pressed already says whether it is on. */}
      <button type="button" aria-label="Show password" aria-pressed={shown} aria-controls={props.id} onClick={() => setShown(!shown)} className="absolute inset-y-0 right-0 grid w-11 cursor-pointer place-items-center rounded-control text-text-secondary hover:text-text-primary">
        <Icon size={18} aria-hidden />
      </button>
    </div>
  );
}
