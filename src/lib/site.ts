/** The store's public address. On Vercel it is found by itself; SITE_URL overrides it. */
export const siteUrl = () =>
  new URL(
    process.env.SITE_URL ||
      (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000"),
  );
