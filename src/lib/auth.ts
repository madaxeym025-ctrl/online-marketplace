import "server-only";
import type { Types } from "mongoose";
import { Branch, User } from "@/models";
import type { Role } from "./constants";
import { HttpError } from "./errors";
import { connectToDatabase } from "./mongodb";
import { readSession } from "./session";

interface Identity {
  id: Types.ObjectId;
  name: string;
  email: string;
}
export type Actor =
  | (Identity & { role: "SUPER_ADMIN" | "CUSTOMER"; branchId: null })
  | (Identity & { role: "SUB_ADMIN"; branchId: Types.ObjectId });
type ActorWith<R extends Role> = Extract<Actor, { role: R }> extends never ? Actor : Actor & { role: R };

/** Who may sign in: an ACTIVE account and, for a SUB_ADMIN, an ACTIVE branch. */
export async function mayAccess(user: { status: string; role: string; branchId?: Types.ObjectId | null }) {
  if (user.status !== "ACTIVE") return false;
  if (user.role !== "SUB_ADMIN") return true;
  return !!user.branchId && !!(await Branch.exists({ _id: user.branchId, status: "ACTIVE" }));
}

/**
 * The signed-in user, or null. It reads the database every time, so a suspension or a new
 * role applies on the very next request, whatever the cookie says.
 */
export async function getActor(): Promise<Actor | null> {
  const session = await readSession();
  if (!session) return null;
  await connectToDatabase();
  const user = await User.findById(session.userId).select("+sessionVersion").lean();
  if (!user || user.sessionVersion !== session.version || !(await mayAccess(user))) return null;
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    branchId: user.branchId ?? null,
  } as Actor;
}

/** Use at the top of every protected handler. 401 = not signed in, 403 = wrong role. */
export async function requireRole<R extends Role>(...roles: R[]): Promise<ActorWith<R>> {
  const actor = await getActor();
  if (!actor) throw new HttpError(401, "Sign in to continue.");
  if (!(roles as Role[]).includes(actor.role)) throw new HttpError(403, "Your account cannot do this.");
  return actor as ActorWith<R>;
}

/**
 * The part of a query that keeps a SUB_ADMIN inside their branch. Spread it LAST into every
 * staff query, so that nothing from the request can replace it.
 */
export function branchScope(actor: Actor, field: "branchId" | "assignedBranchId" = "branchId") {
  if (actor.role === "SUPER_ADMIN") return {};
  if (actor.role === "SUB_ADMIN") return { [field]: actor.branchId };
  throw new HttpError(403, "Your account cannot do this.");
}
