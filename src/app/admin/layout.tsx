import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { SignOutButton } from "@/components/account-actions";
import { AdminNav } from "@/components/admin/nav";
import { AskWidget } from "@/components/ask-widget";
import { Toaster } from "@/components/controls";
import { Brand } from "@/components/brand";
import { Badge, Loading } from "@/components/ui";
import { branchNames, requireStaff, waitingCounts } from "@/lib/admin";

export const metadata: Metadata = { title: { default: "Dashboard", template: "%s | Dashboard" }, robots: { index: false } };

async function Shell({ children }: { children: React.ReactNode }) {
  const actor = await requireStaff();
  const superAdmin = actor.role === "SUPER_ADMIN";
  const [counts, names] = await Promise.all([waitingCounts(actor), superAdmin ? null : branchNames()]);
  return (
    <div className="min-h-screen min-[900px]:grid min-[900px]:grid-cols-[232px_minmax(0,1fr)]">
      {/* The space at the bottom keeps Sign out clear of the Next.js badge, which widens when it has something to report. */}
      <aside className="top-0 z-20 flex min-[900px]:sticky flex-col gap-2 border-border bg-surface px-4 py-3 max-[899px]:border-b min-[900px]:h-screen min-[900px]:gap-6 min-[900px]:overflow-y-auto min-[900px]:border-r min-[900px]:px-3 min-[900px]:pt-6 min-[900px]:pb-16">
        <div className="flex items-center gap-3 min-[900px]:flex-col min-[900px]:items-start min-[900px]:gap-2 min-[900px]:px-3">
          <Link href="/admin" className="flex items-center gap-2 text-[18px] font-bold tracking-tight whitespace-nowrap"><Brand /></Link>
          <Badge>{superAdmin ? "Super Admin" : "Sub-Admin"}</Badge>
        </div>
        <AdminNav superAdmin={superAdmin} counts={counts} />
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-border min-[900px]:mt-auto min-[900px]:flex-col min-[900px]:items-start min-[900px]:border-t min-[900px]:px-3 min-[900px]:pt-4">
          <div className="flex min-w-0 flex-col max-[899px]:hidden"><b className="truncate">{actor.name}</b><span className="text-small text-text-secondary">{superAdmin ? "Full access" : names?.get(String(actor.branchId))}</span></div>
          <Link href="/" className="font-semibold text-primary hover:underline">View store</Link>
          <Link href="/account" className="font-semibold text-primary hover:underline">Change password</Link>
          <SignOutButton />
        </div>
      </aside>
      <main className="flex w-full max-w-[1280px] min-w-0 flex-col gap-6 px-4 py-6 pb-12 min-[900px]:px-8">{children}</main>
      <AskWidget placeholder="How can I help you?" />
      <Toaster />
    </div>
  );
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<Loading className="min-h-screen" />}><Shell>{children}</Shell></Suspense>;
}
