import { ChevronDown, Info, LoaderCircle, Star, TriangleAlert } from "lucide-react";
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import type { StockStatus } from "@/lib/pricing";
import { PasswordInput } from "./password-input";

export const cx = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(" ");

/* ---------- Buttons ---------- */
const VARIANT = {
  primary: "border-primary bg-primary text-on-primary hover:border-primary-hover hover:bg-primary-hover",
  secondary: "border-border-strong bg-surface text-text-primary hover:border-text-primary hover:bg-canvas",
  ghost: "border-transparent text-primary hover:bg-primary-soft hover:text-primary-hover",
  danger: "border-danger bg-danger text-on-primary hover:border-danger-text hover:bg-danger-text",
};
const SIZE = { sm: "h-8 px-3", md: "h-10 px-4", lg: "h-12 px-6 text-[16px]" };
interface Look {
  variant?: keyof typeof VARIANT;
  size?: keyof typeof SIZE;
}
const buttonClass = ({ variant = "primary", size = "md" }: Look, className?: string) =>
  cx(
    "inline-flex cursor-pointer items-center justify-center gap-2 rounded-control border font-semibold whitespace-nowrap transition-colors pointer-coarse:min-h-11",
    "disabled:cursor-not-allowed disabled:border-border disabled:bg-canvas disabled:text-text-muted",
    VARIANT[variant],
    SIZE[size],
    className,
  );

export function Button({ variant, size, loading, className, children, onClick, ...rest }: ComponentProps<"button"> & Look & { loading?: boolean }) {
  return (
    <button
      type="button"
      {...rest}
      aria-disabled={loading || undefined}
      aria-busy={loading || undefined}
      onClick={(e) => (loading ? e.preventDefault() : onClick?.(e))}
      className={buttonClass({ variant, size }, className)}
    >
      {loading && <LoaderCircle size={16} className="motion-safe:animate-spin" aria-hidden />}
      {children}
    </button>
  );
}
export function ButtonLink({ variant, size, className, ...rest }: ComponentProps<typeof Link> & Look) {
  return <Link {...rest} className={buttonClass({ variant, size }, className)} />;
}

/* ---------- Badges and ratings ---------- */
const TONE = {
  neutral: ["bg-canvas text-text-secondary inset-ring inset-ring-border", ""],
  success: ["bg-success-soft text-success-text", "bg-success"],
  warning: ["bg-warning-soft text-warning-text", "bg-warning"],
  danger: ["bg-danger-soft text-danger-text", "bg-danger"],
  accent: ["bg-accent text-on-accent", ""],
};
export function Badge({ tone = "neutral", dot, children }: { tone?: keyof typeof TONE; dot?: boolean; children: ReactNode }) {
  return (
    <span className={cx("inline-flex items-center gap-1 rounded-pill px-2 py-0.5 text-small whitespace-nowrap", TONE[tone][0])}>
      {dot && <i className={cx("size-1.5 rounded-pill", TONE[tone][1])} aria-hidden />}
      {children}
    </span>
  );
}
const STOCK_TONE = { "In Stock": "success", "Low Stock": "warning", "Out of Stock": "danger" } as const;
export const StockBadge = ({ status }: { status: StockStatus }) => <Badge tone={STOCK_TONE[status]} dot>{status}</Badge>;
export const PromoBadge = ({ badge }: { badge: "TOP_SELLER" | "FLASH_SALE" }) => (
  <Badge tone="accent">{badge === "TOP_SELLER" ? "Top Seller" : "Flash Sale"}</Badge>
);

export function StarRating({ value, count }: { value: number; count: number }) {
  if (!count) return <span className="text-small text-text-secondary">No reviews yet</span>;
  const stars = [0, 1, 2, 3, 4].map((i) => <Star key={i} size={14} fill="currentColor" className="shrink-0" />);
  return (
    <span className="inline-flex items-center gap-1 text-small whitespace-nowrap text-text-secondary tabular-nums">
      <span className="sr-only">{`Rated ${value.toFixed(1)} out of 5 from ${count} reviews`}</span>
      <span className="relative inline-flex text-border" aria-hidden>
        {stars}
        <span className="absolute inset-y-0 left-0 flex overflow-hidden text-accent" style={{ width: `${(value / 5) * 100}%` }}>{stars}</span>
      </span>
      <b className="font-semibold text-text-primary" aria-hidden>{value.toFixed(1)}</b>
      <span aria-hidden>({count.toLocaleString("en-US")})</span>
    </span>
  );
}

/* ---------- Layout pieces ---------- */
export const panel = "rounded-card border border-border bg-surface shadow-rest";
export const wrap = "mx-auto w-full max-w-[1280px] px-4 min-[900px]:px-8";

export function Note({ tone = "neutral", children, action }: { tone?: "neutral" | "good" | "bad"; children: ReactNode; action?: ReactNode }) {
  return (
    <div
      role={tone === "bad" ? "alert" : undefined}
      className={cx(
        "flex flex-wrap items-center gap-x-3 gap-y-2 rounded-control px-3 py-2",
        tone === "neutral" && "bg-canvas inset-ring inset-ring-border",
        tone === "good" && "bg-success-soft text-success-text",
        tone === "bad" && "bg-danger-soft text-danger-text",
      )}
    >
      <Info size={16} className="shrink-0" aria-hidden />
      <span className="flex-[1_1_180px]">{children}</span>
      {action}
    </div>
  );
}
export function Empty({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 px-6 py-16 text-center">
      <b className="text-card-title-h3">{title}</b>
      <span className="text-text-secondary">{children}</span>
      {action}
    </div>
  );
}
/** Shown while a part of the page loads. */
export const Loading = ({ className = "min-h-[60vh]" }: { className?: string }) => (
  <div role="status" className={cx("grid place-items-center text-text-secondary", className)}>
    <span className="inline-flex items-center gap-2"><LoaderCircle size={16} className="motion-safe:animate-spin" aria-hidden />Loading</span>
  </div>
);

/** Cloudinary sends a photo of this width, in the lightest format the browser reads. Other hosts have no such option. */
const sized = (src: string, width: number) =>
  src.startsWith("https://res.cloudinary.com/") ? src.replace("/image/upload/", `/image/upload/c_limit,w_${width},f_auto,q_auto/`) : src;

/** Product photos can come from any https host, so they bypass next/image, which needs a host list. */
export function Photo({ src, alt = "", width = 640, className }: { src?: string; alt?: string; width?: number; className?: string }) {
  if (!src) return <div className={cx("bg-canvas", className)} />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={sized(src, width)} alt={alt} loading="lazy" className={cx("object-contain mix-blend-multiply", className)} />;
}

/* ---------- Form fields ---------- */
const control =
  "w-full rounded-control border border-border-strong bg-surface text-text-primary placeholder:text-text-secondary hover:border-text-primary focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary aria-invalid:border-danger pointer-coarse:text-[16px]";
interface FieldProps {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  optional?: boolean;
}
function Field({ id, label, error, hint, optional, children }: FieldProps & { children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <label htmlFor={id} className="font-semibold">{label}{optional && <small className="text-small text-text-secondary"> (optional)</small>}</label>
      {children}
      {error ? (
        <div id={`${id}-note`} className="flex gap-1 text-small text-danger-text"><TriangleAlert size={14} className="shrink-0" aria-hidden />{error}</div>
      ) : hint && <div id={`${id}-note`} className="text-small text-text-secondary">{hint}</div>}
    </div>
  );
}
const aria = ({ id, error, hint }: FieldProps) => ({
  id,
  "aria-invalid": error ? true : undefined,
  "aria-describedby": error || hint ? `${id}-note` : undefined,
});
export function TextField({ label, error, hint, optional, ...rest }: ComponentProps<"input"> & FieldProps) {
  const field = { id: rest.id, label, error, hint, optional };
  const input = { ...rest, ...aria(field) };
  const size = "h-10 pointer-coarse:h-11 [&::-ms-reveal]:hidden"; // Edge draws its own eye otherwise.
  return (
    <Field {...field}>
      {rest.type === "password" ? <PasswordInput {...input} className={cx(control, size, "pl-3 pr-11")} /> : <input {...input} className={cx(control, size, "px-3")} />}
    </Field>
  );
}
export function TextArea({ label, error, hint, optional, ...rest }: ComponentProps<"textarea"> & FieldProps) {
  const field = { id: rest.id, label, error, hint, optional };
  return <Field {...field}><textarea rows={4} {...rest} {...aria(field)} className={cx(control, "min-h-20 px-3 py-2")} /></Field>;
}
export function SelectField({ label, error, hint, optional, children, ...rest }: ComponentProps<"select"> & FieldProps) {
  const field = { id: rest.id, label, error, hint, optional };
  return (
    <Field {...field}>
      <div className="relative">
        <select {...rest} {...aria(field)} className={cx(control, "h-10 cursor-pointer appearance-none pl-3 pr-8 pointer-coarse:h-11")}>{children}</select>
        <ChevronDown size={16} className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2" aria-hidden />
      </div>
    </Field>
  );
}
