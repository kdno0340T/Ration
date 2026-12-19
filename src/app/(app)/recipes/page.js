import { RecipeLibrary } from "@/components/features/recipe-library";

export const metadata = {
  title: "Recipes",
  description: "Meal recipes, ingredients, and portion guidance.",
};

export default function RecipesPage() {
  return <RecipeLibrary />;
}
