"use client";

import { Button, Empty } from "@/components/ui";

export default function StoreError() {
  return <Empty title="This page did not load" action={<Button onClick={() => location.reload()}>Try again</Button>}>Something went wrong on our side.</Empty>;
}
