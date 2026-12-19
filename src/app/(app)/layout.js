import { AppShell } from "@/components/layout/app-shell";
import { FeedingProvider } from "@/context/feeding-context";

export default function ShelterAppLayout({ children }) {
  return (
    <FeedingProvider>
      <AppShell>{children}</AppShell>
    </FeedingProvider>
  );
}
