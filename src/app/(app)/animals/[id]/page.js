import { Suspense } from "react";
import { AnimalDetail } from "@/components/features/animal-detail";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata = {
  title: "Animal profile",
  description: "Animal profile, feeding plan, and feeding history.",
};

function AnimalPageSkeleton() {
  return (
    <>
      <PageHeader
        title="Animal profile"
        description="Feeding details and history for this animal."
        eyebrow="Shelter records"
      />
      <div className="grid gap-4" aria-label="Loading animal profile">
        <Skeleton className="h-7 w-28" />
        <Card className="grid gap-3 p-5">
          <Skeleton className="h-7 w-48" />
          <Skeleton className="h-4 w-64" />
          <Skeleton className="h-4 w-44" />
        </Card>
      </div>
    </>
  );
}

async function AnimalPageContent({ params }) {
  const { id } = await params;

  return (
    <>
      <PageHeader
        title="Animal profile"
        description="Feeding details and history for this animal."
        eyebrow="Shelter records"
      />
      <AnimalDetail animalId={id} />
    </>
  );
}

export default function AnimalPage({ params }) {
  return (
    <Suspense fallback={<AnimalPageSkeleton />}>
      <AnimalPageContent params={params} />
    </Suspense>
  );
}
