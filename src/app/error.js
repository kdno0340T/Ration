"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";

export default function Error({ error, reset }) {
  useEffect(() => {
    console.error("Page rendering failed:", error);
  }, [error]);

  return (
    <section className="mx-auto grid max-w-2xl gap-6 py-8">
      <PageHeader
        eyebrow="Something went wrong"
        title="This page could not be loaded"
        description="Try loading the page again. If the problem continues, return to the dashboard."
      />
      <div className="flex flex-col-reverse gap-2 sm:flex-row">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center justify-center rounded-control border border-border bg-surface px-4 text-sm font-medium text-ink transition-colors hover:border-primary/40 hover:bg-tinted-panel"
        >
          Return to dashboard
        </Link>
        <Button onClick={reset}>Try again</Button>
      </div>
    </section>
  );
}
