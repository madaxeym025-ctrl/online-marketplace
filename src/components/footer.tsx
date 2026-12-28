import Image from "next/image";
import Link from "next/link";
import { CATEGORIES, SITE_NAME } from "@/lib/constants";
import { Brand, LOGOS } from "./brand";
import { cx, wrap } from "./ui";

export const categoryHref = (name: string) => `/products?category=${encodeURIComponent(name)}`;

export function Footer() {
  const column = "flex flex-col items-start gap-2 [&_a:hover]:underline";
  return (
    <footer className="border-t border-border bg-surface text-text-secondary">
      <div className={cx(wrap, "grid grid-cols-2 gap-8 py-12 min-[900px]:grid-cols-[2fr_1fr_1fr_1fr]")}>
        <div className="max-[899px]:col-span-2">
          <Link href="/" className="inline-flex items-center gap-2 text-section-h2 font-bold tracking-tight text-text-primary"><Brand /></Link>
          <p className="mt-2 max-w-[34ch]">Buy one at the retail price, or order by the case at wholesale.</p>
          <Link href="/logos" aria-label={`${SITE_NAME} logo gallery`} className="mt-4 flex w-fit gap-2">
            {LOGOS.map((logo) => <Image key={logo.src} src={logo.src} alt="" width={72} height={48} className="h-12 w-[72px] rounded-control border border-border object-contain" />)}
          </Link>
        </div>
        <div className={column}>
          <h2 className="font-semibold text-text-primary">Shop</h2>
          <Link href="/products">All products</Link>
          {CATEGORIES.map((c) => <Link key={c} href={categoryHref(c)}>{c}</Link>)}
        </div>
        <div className={column}>
          <h2 className="font-semibold text-text-primary">Buying</h2>
          <Link href="/products?deals=1">Flash Deals</Link>
          <Link href="/products?sort=save">Bulk Lots</Link>
          <Link href="/cart">Cart</Link>
          <Link href="/account">Your orders</Link>
        </div>
        <div className={column}>
          <h2 className="font-semibold text-text-primary">Company</h2>
          <Link href="/about">About</Link>
          <Link href="/contact">Contact</Link>
          <Link href="/logos">Our logo</Link>
        </div>
      </div>
    </footer>
  );
}
