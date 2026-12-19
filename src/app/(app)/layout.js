import { Suspense } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { RefreshToDashboard } from "@/components/layout/refresh-to-dashboard";
import { FeedingProvider } from "@/context/feeding-context";

export default function ShelterAppLayout({ children }) {
  return (
    <FeedingProvider>
      <Suspense
        fallback={
          <div
            role="status"
            className="grid min-h-screen place-items-center bg-paper"
          >
            <span className="rounded-card border border-border bg-surface px-4 py-3 text-sm text-muted">
              Loading shelter workspace
            </span>
          </div>
        }
      >
        <RefreshToDashboard>
          <AppShell>{children}</AppShell>
        </RefreshToDashboard>
      </Suspense>
    </FeedingProvider>
  );
}
