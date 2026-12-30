import Image from "next/image";
import { SITE_NAME } from "@/lib/constants";

export const LOGOS = [
  { src: "/logos/haano-light.jpg", label: "Stacked, on white", width: 1479, height: 1064 },
  { src: "/logos/haano-dark.jpg", label: "Stacked, on black", width: 1536, height: 1024 },
  { src: "/logos/haano-wide-dark.jpg", label: "Wide, on black", width: 1536, height: 1024 },
];

/** The bag symbol and the name. The symbol is decoration: the name beside it is what gets read out. */
export function Brand() {
  return (
    <>
      <Image src="/logos/mark.png" alt="" width={32} height={32} loading="eager" className="size-8 shrink-0" />
      <span>{SITE_NAME}</span>
    </>
  );
}
