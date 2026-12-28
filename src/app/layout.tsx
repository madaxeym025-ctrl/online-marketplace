import type { Metadata } from "next";
import localFont from "next/font/local";
import { SITE_NAME } from "@/lib/constants";
import { siteUrl } from "@/lib/site";
import "./globals.css";

const inter = localFont({
  src: "./fonts/InterVariable.woff2",
  weight: "100 900",
  variable: "--font-inter",
});

export const metadata: Metadata = {
  metadataBase: siteUrl(),
  title: { default: SITE_NAME, template: `%s | ${SITE_NAME}` },
  description: "Buy one at the retail price, or order by the case at wholesale.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  // Browser extensions add attributes to these two tags before React starts. This covers only the tags
  // themselves, so a real mismatch anywhere inside the page is still reported.
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
