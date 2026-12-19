import Link from "next/link";
import { PageHeader } from "@/components/ui/page-header";

export const metadata = {
  title: "Page not found",
  description: "The requested page could not be found.",
};

export default function NotFound() {
  return (
    <section className="mx-auto grid max-w-2xl gap-6 py-8">
      <PageHeader
        eyebrow="404"
        title="Page not found"
        description="That page may have moved, or the address may be incorrect."
      />
      <Link
        href="/"
        className="inline-flex min-h-11 w-fit items-center rounded-control border border-border bg-surface px-4 text-sm font-medium text-ink transition-colors hover:border-primary/40 hover:bg-tinted-panel"
      >
        Return to dashboard
      </Link>
    </section>
  );
}
