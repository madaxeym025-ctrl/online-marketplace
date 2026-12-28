import "server-only";
import type { Model, Types } from "mongoose";
import { z } from "zod";
import { Branch } from "@/models";
import { idFrom, objectId, pageQuery, readBody, readQuery, route, text } from "./api";
import { branchScope, requireRole } from "./auth";
import { INBOX_STATUSES } from "./constants";
import { HttpError, notFound } from "./errors";

interface InboxItem {
  assignedBranchId?: Types.ObjectId | null;
  assignedBy?: Types.ObjectId | null;
  assignedAt?: Date | null;
  replies: { authorId: Types.ObjectId; branchId: Types.ObjectId | null; body: string }[];
  status: string;
}
type Id = { id: string };

/**
 * The staff inbox. Contact messages and quote requests follow the same rules:
 * - A new item is unassigned, and only Super Admins see it.
 * - A Super Admin assigns it to a branch, moves it, or takes it back.
 * - A branch sees and answers only what is assigned to it now.
 * - Suspending a branch changes nothing here. Its items stay assigned to it.
 */
export function inboxRoutes(source: unknown, what: string) {
  const Item = source as Model<InboxItem>;
  const scope = (actor: Parameters<typeof branchScope>[0]) => branchScope(actor, "assignedBranchId");

  const list = route(async (request) => {
    const actor = await requireRole("SUPER_ADMIN", "SUB_ADMIN");
    const { page, limit, status, branchId } = readQuery(
      request,
      z.object({ ...pageQuery, status: z.enum(INBOX_STATUSES).optional(), branchId: objectId.optional() }),
    );
    const filter = {
      ...(status && { status }),
      ...(branchId && { assignedBranchId: branchId }),
      ...scope(actor),
    };
    const [items, total, waiting] = await Promise.all([
      Item.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      Item.countDocuments(filter),
      Item.countDocuments({ status: { $in: ["UNASSIGNED", "ASSIGNED"] }, ...scope(actor) }),
    ]);
    return { items, total, waiting, page, limit };
  });

  const read = route<Id>(async (_request, params) => {
    const actor = await requireRole("SUPER_ADMIN", "SUB_ADMIN");
    const item = await Item.findOne({ _id: idFrom(params, what), ...scope(actor) }).lean();
    if (!item) throw notFound(what);
    return item;
  });

  const assign = route<Id>(async (request, params) => {
    const actor = await requireRole("SUPER_ADMIN");
    const { branchId } = await readBody(request, z.object({ branchId: objectId.nullable() }));
    const item = await Item.findById(idFrom(params, what));
    if (!item) throw notFound(what);
    if (branchId && !(await Branch.exists({ _id: branchId, status: "ACTIVE" }))) {
      throw new HttpError(400, "Check the marked fields.", { branchId: "Choose an active branch." });
    }
    item.assignedBranchId = branchId;
    item.assignedBy = branchId ? actor.id : null;
    item.assignedAt = branchId ? new Date() : null;
    return item.save();
  });

  const reply = route<Id>(async (request, params) => {
    const actor = await requireRole("SUPER_ADMIN", "SUB_ADMIN");
    const { body } = await readBody(request, z.object({ body: text(5000) }));
    const item = await Item.findOne({ _id: idFrom(params, what), ...scope(actor) });
    if (!item) throw notFound(what);
    item.replies.push({ authorId: actor.id, branchId: actor.branchId, body });
    return item.save();
  }, 201);

  return { list, read, assign, reply };
}
