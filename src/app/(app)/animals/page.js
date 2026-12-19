import { AnimalRegistry } from "@/components/features/animal-registry";

export const metadata = {
  title: "Animals",
  description: "Animal records, assigned recipes, and meal portions.",
};

export default function AnimalsPage() {
  return <AnimalRegistry />;
}
