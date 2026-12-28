import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PageTitle, Stat, statGrid, Table, Tabs } from "@/components/admin/list";
import { SalesChart } from "@/components/admin/sales-chart";
import { branchList, readParams, requireStaff, salesReport, type SearchParams } from "@/lib/admin";
import { money, num } from "@/lib/format";

export const metadata: Metadata = { title: "Overview" };

const change = (now: number, before: number) => (before ? (now / before - 1) * 100 : null);

export default async function OverviewPage({ searchParams }: { searchParams: SearchParams }) {
  const actor = await requireStaff();
  if (actor.role !== "SUPER_ADMIN") redirect("/admin/products");
  const span = (await readParams(searchParams)).oneOf("months", ["3", "6"]) ?? "";
  const months = Number(span || 12);
  const [report, branches] = await Promise.all([salesReport(months), branchList()]);
  const { current: c, previous: p } = report;
  const note = p.orders ? `vs the ${months} months before` : "paid orders, without shipping";
  return (
    <>
      <PageTitle title="Overview">
        <Tabs label="Period" path="/admin" name="months" params={{ months: span }} options={[{ value: "3", label: "3 months" }, { value: "6", label: "6 months" }, { value: "", label: "12 months" }]} />
      </PageTitle>
      <div className={statGrid}>
        <Stat title="Sales" value={money(c.sales)} trend={change(c.sales, p.sales)} note={note} />
        <Stat title="Commission" value={money(c.commission)} trend={change(c.commission, p.commission)} note={p.orders ? note : "the platform's share"} />
        <Stat title="Paid orders" value={num(c.orders)} trend={change(c.orders, p.orders)} note={p.orders ? note : `in ${months} months`} />
        <Stat title="Active branches" value={num(branches.filter((b) => b.status === "ACTIVE").length)} note={`of ${num(branches.length)}`} />
      </div>
      <SalesChart rows={report.months} />
      <section className="flex flex-col gap-3">
        <h2 className="text-card-title-h3">Sales by branch</h2>
        <Table
          caption="Sales by branch"
          columns={[{ label: "Branch" }, { label: "Paid orders", numeric: true }, { label: "Sales", numeric: true }, { label: "Commission", numeric: true }, { label: "Branch share", numeric: true }]}
          rows={report.branches.map((b) => ({ key: b.id, cells: [b.name, num(b.orders), money(b.sales), money(b.commission), <b key="p">{money(b.payout)}</b>] }))}
          empty={{ title: "No sales yet", text: "An order counts here once it is marked as paid." }}
        />
      </section>
    </>
  );
}
