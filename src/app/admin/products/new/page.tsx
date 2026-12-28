import type { Metadata } from "next";
import { PageTitle } from "@/components/admin/list";
import { ProductForm } from "@/components/admin/product-form";
import { Note } from "@/components/ui";
import { branchList, requireStaff } from "@/lib/admin";
import { uploadsEnabled } from "@/lib/cloudinary";

export const metadata: Metadata = { title: "Add product" };

export default async function NewProductPage() {
  const actor = await requireStaff();
  const branches = actor.role === "SUPER_ADMIN" ? await branchList() : undefined;
  return (
    <>
      <PageTitle title="Add product" />
      {branches && !branches.length ? <Note>Add a branch first. Every product belongs to one.</Note> : <ProductForm canUpload={uploadsEnabled()} branches={branches?.map((b) => ({ value: b.id, label: b.status === "ACTIVE" ? b.name : `${b.name} (not active)` }))} />}
    </>
  );
}
