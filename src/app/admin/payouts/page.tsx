import type { Metadata } from "next";
import { FormDialog } from "@/components/admin/form-dialog";
import { PageTitle, Pager, Table } from "@/components/admin/list";
import { Badge } from "@/components/ui";
import { branchList, PAGE_SIZE, readParams, requireSuperAdmin, type SearchParams } from "@/lib/admin";
import { formatDate, money, moneyInput } from "@/lib/format";
import { branchBalances } from "@/lib/payouts";
import { Payout } from "@/models";

export const metadata: Metadata = { title: "Payouts" };

export default async function PayoutsPage({ searchParams }: { searchParams: SearchParams }) {
  await requireSuperAdmin();
  const { page, skip } = await readParams(searchParams);
  const [branches, balanceOf, payouts, total] = await Promise.all([
    branchList(),
    branchBalances(),
    Payout.find().sort({ createdAt: -1 }).skip(skip).limit(PAGE_SIZE).lean(),
    Payout.countDocuments(),
  ]);
  const names = new Map(branches.map((b) => [b.id, b.name]));
  return (
    <>
      <PageTitle title="Payouts" />
      <p className="-mt-4 max-w-[75ch] text-text-secondary">A branch earns its share when an order is paid. Send the money yourself, then record it here.</p>
      <Table
        caption="Branch balances"
        columns={[{ label: "Branch" }, { label: "Earned", numeric: true }, { label: "Paid out", numeric: true }, { label: "To pay", numeric: true }, { label: "Not delivered yet", numeric: true }, { label: "Actions", quiet: true }]}
        rows={branches.map((b) => {
          const { earned, paid, owed, undelivered, nextSequence } = balanceOf(b.id);
          return {
            key: b.id,
            cells: [
              <b key="n" className="font-semibold">{b.name}</b>, money(earned), money(paid),
              owed < 0 ? <span key="o" className="text-danger-text">{money(-owed)} overpaid</span> : <b key="o">{money(owed)}</b>,
              money(undelivered),
              <span key="a" className="flex justify-end">
                {owed > 0 && (
                  <FormDialog
                    key={nextSequence} variant="primary" label="Record payout" title={`Record a payout to ${b.name}`} submit="Record payout" method="POST" url="/api/admin/payouts" body={{ branchId: b.id, sequence: nextSequence }} done={`Payout to ${b.name} recorded.`}
                    fields={[
                      { name: "amountCents", label: "Amount sent ($)", type: "money", value: moneyInput(owed), hint: undelivered > 0 ? `${money(undelivered)} of the earnings is for orders not delivered yet.` : undefined },
                      { name: "reference", label: "Receipt number", optional: true },
                      { name: "note", label: "Note", optional: true },
                    ]}
                  >
                    This only records money you have already sent.
                  </FormDialog>
                )}
              </span>,
            ],
          };
        })}
        empty={{ title: "No branches yet", text: "Balances appear here once a branch has sales." }}
      />
      <h2 className="mt-6 text-section-h2">History</h2>
      <Table
        caption="Payout history"
        columns={[{ label: "Date" }, { label: "Branch" }, { label: "Amount", numeric: true }, { label: "Receipt" }, { label: "Note" }, { label: "Status" }, { label: "Actions", quiet: true }]}
        rows={payouts.map((p) => {
          const name = names.get(String(p.branchId)) ?? "Removed branch";
          return {
            key: String(p._id),
            cells: [
              <span key="d" className="whitespace-nowrap">{formatDate(p.createdAt)}</span>, name, money(p.amountCents), p.reference ?? "", p.note ?? "",
              p.voidedAt ? <Badge key="s">Void</Badge> : <Badge key="s" tone="success" dot>Paid</Badge>,
              <span key="a" className="flex justify-end">{!p.voidedAt && <FormDialog label="Void" title={`Void the payout of ${money(p.amountCents)}?`} submit="Void payout" url={`/api/admin/payouts/${p._id}`} body={{ status: "VOID" }} danger done="Payout is void.">Use this for a payout recorded by mistake. {money(p.amountCents)} goes back on the balance of {name}. It cannot be undone.</FormDialog>}</span>,
            ],
          };
        })}
        empty={{ title: "No payouts yet", text: "Payouts you record appear here." }}
      />
      <Pager path="/admin/payouts" params={{}} page={page} total={total} size={PAGE_SIZE} />
    </>
  );
}
