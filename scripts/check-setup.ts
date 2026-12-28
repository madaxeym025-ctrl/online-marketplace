/**
 * Checks everything the live store needs, and creates the database indexes. It changes nothing else.
 *   npm run live:check   (reads .env.live)
 */
import mongoose from "mongoose";
import { connectToDatabase } from "../src/lib/mongodb";
import * as models from "../src/models";
import sample from "./sample-data.json";

let problems = 0;
const good = (text: string) => console.log(`OK       ${text}`);
const warn = (text: string) => console.log(`WARNING  ${text}`);
const bad = (text: string) => {
  problems++;
  console.log(`PROBLEM  ${text}`);
};

async function checkCloudinary() {
  const value = process.env.CLOUDINARY_URL;
  if (!value) return warn("CLOUDINARY_URL is not set. Staff can only add photos by link.");
  if (!URL.canParse(value) || !value.startsWith("cloudinary://")) return bad("CLOUDINARY_URL should look like cloudinary://KEY:SECRET@CLOUD_NAME.");
  const { username, password, hostname } = new URL(value);
  const auth = Buffer.from(`${decodeURIComponent(username)}:${decodeURIComponent(password)}`).toString("base64");
  try {
    const response = await fetch(`https://api.cloudinary.com/v1_1/${hostname}/ping`, { headers: { Authorization: `Basic ${auth}` }, signal: AbortSignal.timeout(10_000) });
    if (response.ok) good("Cloudinary accepts the key.");
    else bad(`Cloudinary refused the key (${response.status}). Copy CLOUDINARY_URL again.`);
  } catch {
    warn("Cloudinary did not answer, so its key was not checked.");
  }
}

async function checkDatabase() {
  const uri = process.env.MONGODB_URI;
  if (!uri) return bad("MONGODB_URI is not set.");
  if (!URL.canParse(uri) || new URL(uri).pathname.length < 2) return bad("MONGODB_URI has no database name. End it with /marketplace, before any question mark.");
  try {
    await connectToDatabase();
  } catch (error) {
    return bad(`No connection to MongoDB: ${(error as Error).message}`);
  }
  good(`Connected to the database "${mongoose.connection.name}".`);
  const { User, Branch, Product } = models;
  for (const model of [models.Branch, models.User, models.Product, models.BranchOrder, models.Order, models.ContactMessage, models.QuoteRequest, models.RateLimit, models.Settings, models.Payout]) {
    try {
      await model.init();
    } catch (error) {
      bad(`Indexes of ${model.modelName}: ${(error as Error).message}`);
    }
  }
  good("Database indexes are in place.");
  const admins = await User.countDocuments({ role: "SUPER_ADMIN", status: "ACTIVE" });
  if (admins) good(`${admins} Super Admin.`);
  else bad("There is no Super Admin yet. Run npm run live:admin.");
  if (await Branch.exists({ email: { $in: sample.branches.map((b) => b.email) } })) warn("The sample branches are in this database, with made-up products and ratings.");
  const active = await Branch.find({ status: "ACTIVE" }).select("_id").lean();
  const forSale = await Product.countDocuments({ branchId: { $in: active.map((b) => b._id) } });
  if (forSale) good(`${forSale} products for sale.`);
  else warn("No products for sale yet. Add a branch and products in the dashboard.");
}

async function main() {
  const secret = process.env.AUTH_SECRET ?? "";
  if (secret.length < 32) bad("AUTH_SECRET needs 32 characters or more.");
  else good("AUTH_SECRET is long enough.");
  await Promise.all([checkCloudinary(), checkDatabase()]);
  await mongoose.disconnect();
  console.log(problems ? `\n${problems} to fix before launch.` : "\nReady to launch.");
  process.exitCode = problems ? 1 : 0;
}
main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
