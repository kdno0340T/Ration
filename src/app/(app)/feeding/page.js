import { PageHeader } from "@/components/ui/page-header";
import { FeedingBoard } from "@/components/features/feeding-board";

export const metadata = {
  title: "Feeding",
  description: "Record meals by session and enclosure.",
};

export default function FeedingPage() {
  return (
    <>
      <PageHeader
        title="Feeding"
        description="Record today's meals by session and enclosure."
        eyebrow="Daily work"
      />
      <FeedingBoard />
    </>
  );
}
