/**
 * Creates the first Super Admin. No API route can do this. In PowerShell:
 *   $env:ADMIN_NAME="..."; $env:ADMIN_EMAIL="..."; $env:ADMIN_PASSWORD="..."; npm run admin:create
 */
import { connectToDatabase } from "../src/lib/mongodb";
import { hashPassword, passwordSchema } from "../src/lib/password";
import { User } from "../src/models";

async function main() {
  const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
    throw new Error("Set ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD first.");
  }
  const password = passwordSchema.safeParse(ADMIN_PASSWORD);
  if (!password.success) throw new Error(`ADMIN_PASSWORD: ${password.error.issues[0].message}`);

  const db = await connectToDatabase();
  try {
    await User.init(); // The unique email index must exist first.
    await User.create({
      name: ADMIN_NAME,
      email: ADMIN_EMAIL,
      role: "SUPER_ADMIN",
      passwordHash: await hashPassword(password.data),
    });
    console.log("Super Admin created.");
  } finally {
    await db.disconnect();
  }
}

main().catch((error) => {
  console.error(error?.code === 11000 ? "An account with this email already exists." : error.message);
  process.exitCode = 1;
});
