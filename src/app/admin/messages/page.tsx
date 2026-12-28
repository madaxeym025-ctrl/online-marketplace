import type { Metadata } from "next";
import { InboxPage } from "@/components/admin/inbox-page";
import { requireStaff, type SearchParams } from "@/lib/admin";

export const metadata: Metadata = { title: "Messages" };

export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  return <InboxPage actor={await requireStaff()} kind="messages" searchParams={searchParams} />;
}
