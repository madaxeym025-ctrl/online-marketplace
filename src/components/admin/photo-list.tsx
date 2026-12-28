"use client";

import { ImageUp, Link2, LoaderCircle, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { PHOTO_TYPES, uploadPhoto } from "@/lib/upload";
import { Badge, Button, cx, Note, Photo, TextField } from "../ui";

export interface PhotoRow {
  key: number;
  url: string;
  alt: string;
  /** Added by link, so the link can be edited. */
  link?: boolean;
  busy?: boolean;
}
const MAX = 8;
const showable = (url: string) => (/^(https:\/\/|\/samples\/)/.test(url.trim()) ? url.trim() : undefined);

/** The first photo is the main one. `canUpload` is false until Cloudinary is set up. */
export function PhotoList({ rows, setRows, canUpload, fields }: {
  rows: PhotoRow[];
  setRows: (change: (rows: PhotoRow[]) => PhotoRow[]) => void;
  canUpload: boolean;
  fields: Record<string, string>;
}) {
  const picker = useRef<HTMLInputElement>(null);
  const nextKey = useRef(1000);
  const [over, setOver] = useState(false);
  const [problems, setProblems] = useState<string[]>([]);
  const set = (key: number, change: Partial<PhotoRow>) => setRows((all) => all.map((r) => (r.key === key ? { ...r, ...change } : r)));
  const remove = (key: number) => setRows((all) => all.filter((r) => r.key !== key));

  function add(files: File[]) {
    const room = MAX - rows.length;
    setProblems(files.length > room ? [`A product can have ${MAX} photos. The rest were left out.`] : []);
    for (const file of files.slice(0, room)) {
      const key = nextKey.current++;
      setRows((all) => [...all, { key, url: "", alt: "", busy: true }]);
      uploadPhoto(file).then((result) => {
        if ("url" in result) return set(key, { url: result.url, busy: false });
        remove(key);
        setProblems((all) => [...all, result.error]);
      });
    }
  }
  return (
    <>
      {canUpload ? (
        <div
          onDragOver={(e) => { e.preventDefault(); setOver(true); }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => { e.preventDefault(); setOver(false); add([...e.dataTransfer.files]); }}
          className={cx("flex flex-col items-center gap-2 rounded-card border border-dashed px-4 py-6 text-center", over ? "border-primary bg-primary-soft" : "border-border-strong bg-canvas")}
        >
          <ImageUp size={24} className="text-text-secondary" aria-hidden />
          <Button variant="secondary" disabled={rows.length >= MAX} onClick={() => picker.current?.click()}>Choose photos</Button>
          <span className="text-small text-text-secondary">Or drop them here. JPG, PNG or WebP, up to 10 MB each.</span>
          <input ref={picker} type="file" multiple hidden accept={PHOTO_TYPES} aria-label="Product photos" onChange={(e) => { add([...(e.target.files ?? [])]); e.target.value = ""; }} />
        </div>
      ) : <p className="text-text-secondary">Paste links to photos that are already online. Uploads start working once Cloudinary is set up.</p>}
      {problems.length > 0 && <Note tone="bad">{problems.join(" ")}</Note>}
      {rows.length > 0 && (
        <ul className="flex flex-col gap-4">
          {rows.map((r, i) => (
            <li key={r.key} className="grid grid-cols-[80px_minmax(0,1fr)_40px] items-start gap-3">
              <div className="grid size-20 place-items-center overflow-hidden rounded-control bg-canvas inset-ring inset-ring-border">
                {r.busy ? <span role="status"><LoaderCircle size={20} className="text-text-secondary motion-safe:animate-spin" aria-hidden /><span className="sr-only">Uploading</span></span> : <Photo src={showable(r.url)} width={160} className="size-20" />}
              </div>
              <div className="flex min-w-0 flex-col gap-3">
                {r.link && <TextField id={`p-image-${r.key}`} label={`Photo ${i + 1} link`} inputMode="url" value={r.url} placeholder="https://" onChange={(e) => set(r.key, { url: e.target.value })} error={fields[`images.${r.key}.url`]} />}
                <TextField id={`p-alt-${r.key}`} label={`What photo ${i + 1} shows`} optional maxLength={200} value={r.alt} onChange={(e) => set(r.key, { alt: e.target.value })} error={fields[`images.${r.key}.alt`] ?? (r.link ? undefined : fields[`images.${r.key}.url`])} />
                <div>{i === 0 ? <Badge>Main photo</Badge> : <Button size="sm" variant="ghost" disabled={r.busy} onClick={() => setRows((all) => [r, ...all.filter((x) => x.key !== r.key)])}>Make main</Button>}</div>
              </div>
              <button type="button" aria-label={`Remove photo ${i + 1}`} onClick={() => remove(r.key)} className="grid size-10 cursor-pointer place-items-center rounded-control text-text-secondary hover:bg-canvas hover:text-text-primary pointer-coarse:size-11"><Trash2 size={16} aria-hidden /></button>
            </li>
          ))}
        </ul>
      )}
      <div><Button size="sm" variant="ghost" disabled={rows.length >= MAX} onClick={() => setRows((all) => [...all, { key: nextKey.current++, url: "", alt: "", link: true }])}><Link2 size={16} aria-hidden />Add by link</Button></div>
    </>
  );
}
