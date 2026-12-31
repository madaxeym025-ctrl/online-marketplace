"use client";

import { catchError, type ErrorInfo } from "next/error";
import type { ReactNode } from "react";
import { Button, Note } from "./ui";

function Fallback({ fallback }: { fallback?: ReactNode }, { retry }: ErrorInfo) {
  if (fallback !== undefined) return fallback;
  return <Note tone="bad" action={<Button variant="secondary" size="sm" onClick={() => retry()}>Try again</Button>}>Products did not load. Try again in a moment.</Note>;
}

/** Keeps the rest of the page when one part that reads the database fails. */
export const SectionBoundary = catchError(Fallback);
