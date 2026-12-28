"use client";

import { useState } from "react";
import { cx, panel, Photo, PromoBadge } from "./ui";

export function Gallery({ images, badge }: { images: { url: string; alt: string }[]; badge: "TOP_SELLER" | "FLASH_SALE" | null }) {
  const [at, setAt] = useState(0);
  const image = images.at(at);
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className={cx(panel, "relative overflow-hidden")}>
        <Photo src={image?.url} alt={image?.alt} width={1200} className="aspect-square w-full p-6 min-[900px]:max-h-[560px]" />
        {badge && <span className="absolute top-4 left-4"><PromoBadge badge={badge} /></span>}
      </div>
      {images.length > 1 && (
        <div className="grid grid-cols-4 gap-3">
          {images.map((im, i) => (
            <button key={im.url} type="button" aria-label={`Show image ${i + 1}`} aria-pressed={i === at} onClick={() => setAt(i)} className="cursor-pointer rounded-control border border-border bg-surface p-2 aria-pressed:border-text-primary aria-pressed:ring-1 aria-pressed:ring-text-primary">
              <Photo src={im.url} width={300} className="aspect-[4/3] w-full" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
