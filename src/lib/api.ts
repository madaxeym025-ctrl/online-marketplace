import "server-only";
import mongoose from "mongoose";
import { connection, type NextRequest } from "next/server";
import { z } from "zod";
import { HttpError } from "./errors";
import { connectToDatabase } from "./mongodb";

const MAX_BODY = 100_000;

/** Browsers send Origin with every cross-site write. Together with SameSite=Lax this stops CSRF. */
function checkOrigin(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (["GET", "HEAD", "OPTIONS"].includes(request.method) || !origin) return;
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!URL.canParse(origin) || new URL(origin).host !== host) {
    throw new HttpError(403, "Request from another site refused.");
  }
}

function toHttpError(error: unknown): HttpError {
  if (error instanceof HttpError) return error;
  if (error instanceof z.ZodError) {
    const fields: Record<string, string> = {};
    for (const issue of error.issues) fields[issue.path.join(".") || "body"] ??= issue.message;
    return new HttpError(400, "Check the marked fields.", fields);
  }
  if (error instanceof mongoose.Error.ValidationError) {
    const fields = Object.fromEntries(Object.entries(error.errors).map(([k, e]) => [k, e.message]));
    return new HttpError(400, "Check the marked fields.", fields);
  }
  if (error instanceof mongoose.Error.VersionError) {
    return new HttpError(409, "Someone else just changed this. Reload and try again.");
  }
  if ((error as { code?: number } | null)?.code === 11000) {
    const keys = Object.keys((error as { keyPattern?: object }).keyPattern ?? {});
    return new HttpError(409, "Already in use.", Object.fromEntries(keys.map((k) => [k, "Already in use."])));
  }
  console.error(error);
  return new HttpError(500, "Something went wrong. Try again.");
}

/** Wraps a handler: database connection, CSRF check, JSON reply and error replies. */
export function route<P = unknown>(
  handler: (request: NextRequest, params: P) => Promise<unknown>,
  status = 200,
  { connect = true } = {}, // Only the health check connects by itself, to say why it could not.
) {
  return async (request: NextRequest, context: { params: Promise<P> }) => {
    await connection(); // Never prerender. Must stay outside the try block.
    const headers = { "Cache-Control": "no-store" };
    try {
      checkOrigin(request);
      if (connect) await connectToDatabase();
      return Response.json(await handler(request, await context.params), { status, headers });
    } catch (error) {
      const { status, message, fields } = toHttpError(error);
      return Response.json({ error: message, fields }, { status, headers });
    }
  };
}

export async function readBody<T extends z.ZodType>(request: NextRequest, schema: T): Promise<z.output<T>> {
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    throw new HttpError(415, "Send JSON.");
  }
  if (Number(request.headers.get("content-length")) > MAX_BODY) throw new HttpError(413, "Too large.");
  const text = await request.text();
  if (text.length > MAX_BODY) throw new HttpError(413, "Too large.");
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    throw new HttpError(400, "This is not valid JSON.");
  }
  return schema.parse(json);
}

export function readQuery<T extends z.ZodType>(request: NextRequest, schema: T): z.output<T> {
  return schema.parse(Object.fromEntries(request.nextUrl.searchParams));
}

/* Building blocks for request schemas. */
export const objectId = z
  .string()
  .regex(/^[0-9a-f]{24}$/i, "This is not a valid id.")
  .transform((v) => new mongoose.Types.ObjectId(v));
export const text = (max: number, min = 1) => z.string().trim().min(min, min > 1 ? `Use at least ${min} characters.` : "Fill this in.").max(max);
export const email = z.string().trim().toLowerCase().max(254).pipe(z.email("Enter an email such as name@example.com."));
export const wholeNumber = (min: number) => z.number().int("Enter a whole number.").min(min).max(1_000_000_000);
export const pageQuery = {
  page: z.coerce.number().int().min(1).max(10_000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(24),
};
/** Reads the id from the path. A malformed id is simply not found. */
export function idFrom(params: { id: string }, what: string) {
  const id = objectId.safeParse(params.id);
  if (!id.success) throw new HttpError(404, `${what} not found.`);
  return id.data;
}
