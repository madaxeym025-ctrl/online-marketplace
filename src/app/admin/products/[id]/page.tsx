import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FormDialog } from "@/components/admin/form-dialog";
import { PageTitle } from "@/components/admin/list";
import { ProductForm } from "@/components/admin/product-form";
import { branchNames, requireStaff, toId } from "@/lib/admin";
import { branchScope } from "@/lib/auth";
import { uploadsEnabled } from "@/lib/cloudinary";
import { Product } from "@/models";

export const metadata: Metadata = { title: "Edit product" };

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const actor = await requireStaff();
  const id = toId((await params).id);
  const [p, names] = await Promise.all([id && Product.findOne({ _id: id, ...branchScope(actor) }).lean(), branchNames()]);
  if (!p) notFound();
  return (
    <>
      <PageTitle title="Edit product">
        <FormDialog variant="secondary" label="Delete product" title={`Delete ${p.title}?`} method="DELETE" url={`/api/admin/products/${id}`} danger done="Product deleted." next="/admin/products">
          It leaves the store and every cart. Past orders keep its name and price. This cannot be undone.
        </FormDialog>
      </PageTitle>
      <ProductForm
        canUpload={uploadsEnabled()}
        product={{
          id: String(p._id),
          branchName: names.get(String(p.branchId)) ?? "",
          title: p.title,
          description: p.description,
          category: p.category,
          retailPriceCents: p.retailPriceCents,
          compareAtCents: p.compareAtCents ?? null,
          tiers: p.tiers.map((t) => ({ minQty: t.minQty, unitPriceCents: t.unitPriceCents })),
          stock: p.stock,
          images: p.images.map((i) => ({ url: i.url, alt: i.alt })),
          specs: p.specs.map((s) => ({ label: s.label, value: s.value })),
          badge: p.badge ?? null,
        }}
      />
    </>
  );
}
