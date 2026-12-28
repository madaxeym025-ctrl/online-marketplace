import type { Types } from "mongoose";
import Link from "next/link";
import { branchList, branchNames, PAGE_SIZE, readParams, toId, type SearchParams, type Staff } from "@/lib/admin";
import { branchScope } from "@/lib/auth";
import { formatDate, money, num, units } from "@/lib/format";
import { ContactMessage, QuoteRequest } from "@/models";
import { cx, Empty, panel } from "../ui";
import { AssignSelect, ReplyForm } from "./inbox-actions";
import { hrefWith, PageTitle, Pager, Tabs } from "./list";
import { StatusBadge } from "./status";

type Kind = "messages" | "quotes";
interface Entry {
  id: string;
  from: string;
  email: string;
  title: string;
  text: string;
  facts?: string;
  productId?: string;
  date: Date;
  status: "UNASSIGNED" | "ASSIGNED" | "REPLIED";
  branchId: string | null;
  assignedAt?: Date | null;
  replies: { branchId?: Types.ObjectId | null; body: string; createdAt: Date }[];
}
type Filter = Record<string, unknown>;

/** Both kinds follow the same inbox rules, so they are shown the same way. */
const SOURCES = {
  messages: {
    title: "Messages",
    empty: "Messages from the Contact page appear here.",
    count: (f: Filter) => ContactMessage.countDocuments(f),
    find: async (f: Filter, skip: number): Promise<Entry[]> =>
      (await ContactMessage.find(f).sort({ createdAt: -1 }).skip(skip).limit(PAGE_SIZE).lean()).map((m) => ({
        id: String(m._id), from: m.name, email: m.email, title: m.topic, text: m.message, date: m.createdAt, status: m.status,
        branchId: m.assignedBranchId ? String(m.assignedBranchId) : null, assignedAt: m.assignedAt, replies: m.replies,
      })),
  },
  quotes: {
    title: "Quote requests",
    empty: "Quote requests from product pages appear here.",
    count: (f: Filter) => QuoteRequest.countDocuments(f),
    find: async (f: Filter, skip: number): Promise<Entry[]> =>
      (await QuoteRequest.find(f).sort({ createdAt: -1 }).skip(skip).limit(PAGE_SIZE).lean()).map((q) => ({
        id: String(q._id), from: q.email, email: q.email, title: q.productTitle, text: q.note || "No note.", date: q.createdAt, status: q.status,
        facts: q.targetUnitPriceCents ? `${units(q.quantity)}, wants to pay ${money(q.targetUnitPriceCents)} each (${money(q.targetUnitPriceCents * q.quantity)})` : `${num(q.quantity)} units, no target price`,
        productId: String(q.productId), branchId: q.assignedBranchId ? String(q.assignedBranchId) : null, assignedAt: q.assignedAt, replies: q.replies,
      })),
  },
};

export async function InboxPage({ actor, kind, searchParams }: { actor: Staff; kind: Kind; searchParams: SearchParams }) {
  const source = SOURCES[kind];
  const path = `/admin/${kind}`;
  const { get, oneOf, page, skip } = await readParams(searchParams);
  const superAdmin = actor.role === "SUPER_ADMIN";
  const show = oneOf("show", ["open", "unassigned"]);
  const VIEWS: Record<string, Filter> = { open: { status: { $in: ["UNASSIGNED", "ASSIGNED"] } }, unassigned: { status: "UNASSIGNED" } };
  // The scope comes last: a branch reaches only what is assigned to it now.
  const scoped = (filter: Filter) => ({ ...filter, ...branchScope(actor, "assignedBranchId") });
  const id = toId(get("id"));

  const [list, picked, names, branches, total, all, open, unassigned] = await Promise.all([
    source.find(scoped(show ? VIEWS[show] : {}), skip),
    id ? source.find(scoped({ _id: id }), 0) : [],
    branchNames(),
    superAdmin ? branchList() : [],
    source.count(scoped(show ? VIEWS[show] : {})),
    source.count(scoped({})),
    source.count(scoped(VIEWS.open)),
    superAdmin ? source.count(VIEWS.unassigned) : 0,
  ]);
  const current = picked[0] ?? list[0];
  const chosen = picked.length > 0; // On a phone, the list and the message take turns.
  const params = { show, page: page > 1 ? String(page) : undefined };
  const nameOf = (branchId: string | null) => (branchId ? (names.get(branchId) ?? "Removed branch") : "Super Admin");
  const box = "rounded-control bg-canvas px-4 py-3 inset-ring inset-ring-border";
  return (
    <>
      <PageTitle title={source.title} />
      <div><Tabs label="Show" path={path} name="show" params={params} options={[{ value: "", label: "All", count: all }, { value: "open", label: "No reply", count: open }, ...(superAdmin ? [{ value: "unassigned", label: "Unassigned", count: unassigned }] : [])]} /></div>
      {!current ? <div className={panel}><Empty title="Nothing here">{superAdmin ? source.empty : "What the Super Admin assigns to your branch appears here."}</Empty></div> : (
        <div className={cx(panel, "grid overflow-hidden min-[900px]:grid-cols-[320px_minmax(0,1fr)]")}>
          <ul className={cx("divide-y divide-border border-border min-[900px]:max-h-[720px] min-[900px]:overflow-y-auto min-[900px]:border-r", chosen && "max-[899px]:hidden")}>
            {list.map((e) => (
              <li key={e.id}>
                <Link href={hrefWith(path, { ...params, id: e.id })} scroll={false} aria-current={e.id === current.id ? "true" : undefined} className="flex flex-col gap-1 px-4 py-3 hover:bg-canvas focus-visible:-outline-offset-2 min-[900px]:aria-[current]:bg-primary-soft">
                  <span className="flex items-baseline justify-between gap-3"><b className="truncate font-semibold">{e.from}</b><span className="shrink-0 text-small text-text-secondary">{formatDate(e.date)}</span></span>
                  <span className="truncate text-text-secondary">{kind === "quotes" ? e.title : e.text}</span>
                  <span className="flex items-center gap-2"><StatusBadge status={e.status} />{superAdmin && e.branchId && <span className="truncate text-small text-text-secondary">{nameOf(e.branchId)}</span>}</span>
                </Link>
              </li>
            ))}
          </ul>
          <article key={current.id} className={cx("flex min-w-0 flex-col gap-4 p-4 min-[640px]:p-6", !chosen && "max-[899px]:hidden")}>
            <Link href={hrefWith(path, params)} className="self-start font-semibold text-primary hover:underline min-[900px]:hidden">Back to the list</Link>
            <div>
              <h2 className="text-card-title-h3">{current.title}</h2>
              <p className="text-text-secondary wrap-anywhere">{current.from !== current.email && `${current.from}, `}{current.email}, {formatDate(current.date)}</p>
            </div>
            {superAdmin && <AssignSelect key={current.branchId} url={`/api${path}/${current.id}/assignment`} value={current.branchId ?? ""} branches={branches.filter((b) => b.status === "ACTIVE" || b.id === current.branchId).map((b) => ({ value: b.id, label: b.status === "ACTIVE" ? b.name : `${b.name} (not active)` }))} />}
            {current.facts && <p className="font-semibold tabular-nums">{current.facts}. <Link href={`/products/${current.productId}`} className="text-primary hover:underline">View product</Link></p>}
            <p className="max-w-[65ch] text-[16px]/[26px] whitespace-pre-line wrap-anywhere">{current.text}</p>
            {current.branchId && current.assignedAt && <p className="text-text-secondary">Assigned to {nameOf(current.branchId)} on {formatDate(current.assignedAt)}.</p>}
            {current.replies.map((r, i) => (
              <div key={i} className={box}>
                <div className="flex justify-between gap-3"><b className="font-semibold">{nameOf(r.branchId ? String(r.branchId) : null)}</b><span className="text-small text-text-secondary">{formatDate(r.createdAt)}</span></div>
                <p className="whitespace-pre-line wrap-anywhere">{r.body}</p>
              </div>
            ))}
            <ReplyForm url={`/api${path}/${current.id}/replies`} email={current.email} subject={current.title} />
          </article>
        </div>
      )}
      <Pager path={path} params={{ show }} page={page} total={total} size={PAGE_SIZE} />
    </>
  );
}
