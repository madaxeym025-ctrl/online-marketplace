import type { Metadata } from "next";
import { PageTitle } from "@/components/admin/list";
import { SettingsForm } from "@/components/admin/settings-form";
import { requireSuperAdmin } from "@/lib/admin";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  await requireSuperAdmin();
  return <><PageTitle title="Settings" /><SettingsForm settings={await getSettings()} /></>;
}
