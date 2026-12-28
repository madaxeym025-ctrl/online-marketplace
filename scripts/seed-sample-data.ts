/** Fills an EMPTY database with the prototype's three branches and 24 products. `npm run db:seed` */
import { connectToDatabase } from "../src/lib/mongodb";
import { Branch, Product } from "../src/models";
import data from "./sample-data.json";

async function main() {
  const db = await connectToDatabase();
  try {
    if ((await Branch.exists({})) || (await Product.exists({}))) {
      throw new Error("This database already has branches or products. Nothing was changed.");
    }
    await Promise.all([Branch.init(), Product.init()]);
    const branches = await Branch.create(
      data.branches.map((b) => ({
        ...b,
        slug: b.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        status: "ACTIVE" as const,
      })),
    );
    // One at a time and in reverse, so that "newest first" matches the order in the file.
    for (const { branch, image, badge, ...product } of [...data.products].reverse()) {
      await Product.create({
        ...product,
        category: product.category as "Kitchen",
        badge: badge as "TOP_SELLER" | null,
        branchId: branches[branch]._id,
        images: [{ url: `/samples/${image}.svg`, alt: product.title }],
      });
    }
    console.log(`Added ${branches.length} branches and ${data.products.length} products.`);
  } finally {
    await db.disconnect();
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
