import type { Metadata } from "next";
import Image from "next/image";
import { LOGOS } from "@/components/brand";
import { cx, panel, wrap } from "@/components/ui";
import { SITE_NAME } from "@/lib/constants";

export const metadata: Metadata = { title: "Our logo" };

export default function LogosPage() {
  return (
    <div className={cx(wrap, "flex flex-col gap-6 py-8 min-[640px]:py-12")}>
      <h1 className="text-display-h1">Our logo</h1>
      <ul className="grid gap-4 min-[640px]:grid-cols-2 min-[900px]:grid-cols-3">
        {LOGOS.map((logo) => (
          <li key={logo.src} className={cx(panel, "flex flex-col gap-3 p-4")}>
            <Image src={logo.src} loading="eager" alt={`${SITE_NAME} logo: ${logo.label.toLowerCase()}`} width={logo.width} height={logo.height} sizes="(min-width: 900px) 400px, (min-width: 640px) 50vw, 100vw" className="aspect-[3/2] w-full rounded-control border border-border object-contain" />
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-card-title-h3">{logo.label}</h2>
              <a href={logo.src} download className="font-semibold text-primary hover:underline">Download</a>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
