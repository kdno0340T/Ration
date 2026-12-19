import { ApiError, createItemHandlers } from "@/lib/api-server";

const handlers = createItemHandlers("recipes", {
  beforeDelete: async (supabase, id) => {
    const { count, error } = await supabase
      .from("animals")
      .select("id", { count: "exact", head: true })
      .eq("recipe_id", id);

    if (error) throw error;
    if (count > 0) {
      throw new ApiError(
        "Remove this recipe from assigned animals before deleting it.",
        409,
      );
    }
  },
});

export const GET = handlers.GET;
export const PUT = handlers.PUT;
export const PATCH = handlers.PATCH;
export const DELETE = handlers.DELETE;
