"use client";

import { ClipboardList, FileText, Inbox, LayoutDashboard, Package, Receipt, Store } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, superOnly: true },
  { href: "/admin/orders", label: "Orders", icon: Receipt, count: "orders" },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/restock", label: "Restock", icon: ClipboardList, count: "restock" },
  { href: "/admin/messages", label: "Messages", icon: Inbox, count: "messages" },
  { href: "/admin/quotes", label: "Quotes", icon: FileText, count: "quotes" },
  { href: "/admin/branches", label: "Branches and staff", icon: Store, superOnly: true },
] as const;

export function AdminNav({ superAdmin, counts }: { superAdmin: boolean; counts: Record<"orders" | "restock" | "messages" | "quotes", number> }) {
  const path = usePathname();
  return (
    <nav aria-label="Dashboard" className="relative flex gap-0.5 max-[899px]:overflow-x-auto min-[900px]:flex-col">
      {ITEMS.filter((i) => superAdmin || !("superOnly" in i)).map((item) => {
        const waiting = "count" in item ? counts[item.count] : 0;
        const on = item.href === "/admin" ? path === "/admin" : path.startsWith(item.href);
        return (
          <Link key={item.href} href={item.href} aria-current={on ? "page" : undefined} className="group flex h-11 shrink-0 items-center gap-3 rounded-control px-3 font-medium whitespace-nowrap text-text-secondary hover:bg-canvas hover:text-text-primary focus-visible:-outline-offset-2 aria-[current]:bg-text-primary aria-[current]:text-surface">
            <item.icon size={18} aria-hidden />
            <span>{item.label}</span>
            {waiting > 0 && <span className="ml-auto min-w-5 rounded-pill bg-text-secondary px-1.5 text-center text-[12px]/[20px] font-semibold text-surface tabular-nums group-aria-[current]:bg-surface group-aria-[current]:text-text-primary">{waiting}<span className="sr-only"> waiting</span></span>}
          </Link>
        );
      })}
    </nav>
  );
}
