import { PageHeader } from "@/components/ui/page-header";
import { Planner } from "@/components/features/planner";

export const metadata = {
  title: "Planner",
  description: "Calculate and print meal batch quantities.",
};

export default function PlannerPage() {
  return (
    <>
      <PageHeader
        title="Planner"
        description="Calculate and print the batch quantities for a feeding session."
      />
      <Planner />
    </>
  );
}
