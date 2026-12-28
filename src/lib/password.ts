import { compare, hash } from "bcryptjs";
import { z } from "zod";

const COST = 12;

/** bcrypt ignores everything after 72 bytes, so longer passwords are refused. */
export const passwordSchema = z
  .string()
  .min(10, "Use at least 10 characters.")
  .refine((v) => Buffer.byteLength(v) <= 72, "Use at most 72 characters.");

export const hashPassword = (password: string) => hash(password, COST);

// Compared against when the account does not exist, so that both cases take the same time.
let dummyHash: Promise<string> | undefined;

export async function verifyPassword(password: string, passwordHash?: string | null) {
  const matches = await compare(password, passwordHash ?? (await (dummyHash ??= hash("no account", COST))));
  return matches && !!passwordHash;
}
