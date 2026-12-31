import { route } from "@/lib/api";
import { HttpError } from "@/lib/errors";
import { connectToDatabase } from "@/lib/mongodb";
import { Settings } from "@/models";

/** A fixed sentence per cause: the real message can hold the database address. */
function cause(error: Error) {
  if (error.message.startsWith("MONGODB_URI is not set")) return "MONGODB_URI is not set.";
  if (/bad auth|authentication failed/i.test(error.message)) return "The database refused the user name or password in MONGODB_URI.";
  if (error.name === "MongoParseError") return "MONGODB_URI is not a valid connection string.";
  if (error.name === "MongooseServerSelectionError" || /ENOTFOUND|ECONNREFUSED|ETIMEOUT/.test(error.message)) {
    return "The database cannot be reached. Check Atlas Network Access and the address in MONGODB_URI.";
  }
  return "The database did not answer.";
}

/** For an uptime monitor: 200 when the site and its database answer, otherwise 503 and what to fix. */
export const GET = route(async () => {
  try {
    await connectToDatabase();
    await Settings.exists({ _id: "store" });
  } catch (error) {
    console.error("health:", error);
    throw new HttpError(503, cause(error as Error));
  }
  if ((process.env.AUTH_SECRET?.length ?? 0) < 32) throw new HttpError(503, "AUTH_SECRET is missing or shorter than 32 characters.");
  return { ok: true };
}, 200, { connect: false });
