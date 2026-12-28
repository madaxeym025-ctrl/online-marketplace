"use client";

import { Menu, Search, ShoppingCart, User, X } from "lucide-react";
import Form from "next/form";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { useCart } from "@/lib/browser-store";
import { Brand } from "./brand";
import { ModeSwitch } from "./controls";
import { cx, wrap } from "./ui";

/** These three only. The brand name links home, categories live on the Products page, checkout opens from the cart. */
const NAV = [["/products", "Products"], ["/about", "About"], ["/contact", "Contact"]] as const;

function NavLinks({ path, className, onClick }: { path?: string; className: string; onClick?: () => void }) {
  return NAV.map(([href, label]) => (
    <Link key={href} href={href} onClick={onClick} aria-current={path === href ? "page" : undefined} className={className}>{label}</Link>
  ));
}
function CurrentNavLinks(props: { className: string; onClick?: () => void }) {
  return <NavLinks path={usePathname()} {...props} />;
}
const Nav = (props: { className: string; onClick?: () => void }) => (
  <Suspense fallback={<NavLinks {...props} />}><CurrentNavLinks {...props} /></Suspense>
);

/** A search on the Products page stays inside the chosen categories. */
function SearchBox({ q = "", categories = [] }: { q?: string; categories?: string[] }) {
  return (
    <Form action="/products" role="search" className="flex h-11 rounded-control border border-border-strong bg-surface focus-within:border-primary focus-within:ring-1 focus-within:ring-primary">
      <input key={q} name="q" type="search" defaultValue={q} maxLength={100} aria-label="Search products" placeholder="Search products" className="min-w-0 flex-1 px-3 outline-none placeholder:text-text-secondary pointer-coarse:text-[16px]" />
      {categories.map((c) => <input key={c} type="hidden" name="category" value={c} />)}
      <button type="submit" aria-label="Search" className="grid w-12 cursor-pointer place-items-center rounded-r-[7px] bg-primary text-on-primary hover:bg-primary-hover"><Search size={20} aria-hidden /></button>
    </Form>
  );
}
function CurrentSearch() {
  const params = useSearchParams();
  return <SearchBox q={params.get("q") ?? ""} categories={params.getAll("category")} />;
}

const tool = "inline-flex h-11 min-w-11 items-center justify-center gap-2 rounded-control px-2 font-semibold hover:bg-canvas";

export function Header() {
  const [open, setOpen] = useState(false);
  const count = useCart().length;
  return (
    <header className="sticky top-0 z-20 border-b border-border bg-surface max-[1023px]:-top-[52px]">
      <div className="flex h-[52px] items-center justify-between border-b border-border bg-canvas px-4 font-semibold min-[1024px]:hidden"><span>Shop as</span><ModeSwitch /></div>
      <div className={cx(wrap, "flex items-center gap-x-2 min-[1160px]:gap-x-4 max-[1023px]:flex-wrap max-[1023px]:gap-x-0 max-[1023px]:py-1 min-[1024px]:h-[72px]")}>
        <button type="button" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)} className={cx(tool, "-ml-2 cursor-pointer min-[1024px]:hidden")}>
          {open ? <X size={22} aria-hidden /> : <Menu size={22} aria-hidden />}
        </button>
        <Link href="/" className="flex items-center gap-2 text-section-h2 font-bold tracking-tight whitespace-nowrap max-[419px]:text-[18px] max-[359px]:gap-1.5 max-[359px]:text-[16px] max-[359px]:[&_img]:size-6 min-[1024px]:max-[1159px]:text-[18px] max-[1023px]:flex-1"><Brand /></Link>
        <nav aria-label="Main" className="flex gap-1 max-[1023px]:hidden">
          <Nav className="rounded-control px-3 py-2.5 font-medium text-text-secondary hover:bg-canvas hover:text-text-primary aria-[current]:font-semibold aria-[current]:text-text-primary" />
        </nav>
        <div className="min-w-0 flex-1 max-[1023px]:order-1 max-[1023px]:basis-full max-[1023px]:pb-2"><Suspense fallback={<SearchBox />}><CurrentSearch /></Suspense></div>
        <div className="max-[1023px]:hidden"><ModeSwitch /></div>
        <Link href="/account" aria-label="Account" className={tool}><User size={22} aria-hidden /><span className="max-[1159px]:hidden">Account</span></Link>
        <Link href="/cart" aria-label={`Cart, ${count} ${count === 1 ? "product" : "products"}`} className={tool}>
          <span className="relative">
            <ShoppingCart size={22} aria-hidden />
            {count > 0 && <b className="absolute -top-2 -right-2 min-w-[18px] rounded-pill bg-primary px-1 text-center text-[12px]/[18px] text-on-primary tabular-nums ring-2 ring-surface">{count}</b>}
          </span>
          <span className="max-[1159px]:hidden">Cart</span>
        </Link>
      </div>
      {open && (
        <nav aria-label="Menu" className="absolute inset-x-0 top-full flex flex-col border-t border-border bg-surface p-2 shadow-raised min-[1024px]:hidden">
          <Nav onClick={() => setOpen(false)} className="rounded-control px-3 text-[16px]/[48px] font-medium hover:bg-canvas aria-[current]:font-semibold" />
        </nav>
      )}
    </header>
  );
}
