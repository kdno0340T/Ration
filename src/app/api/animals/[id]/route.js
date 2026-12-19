import { ApiError, createItemHandlers } from "@/lib/api-server";

const handlers = createItemHandlers("animals", {
  beforeDelete: async (supabase, id) => {
    const { count, error } = await supabase
      .from("feeding_logs")
      .select("id", { count: "exact", head: true })
      .eq("animal_id", id);

    if (error) throw error;
    if (count > 0) {
      throw new ApiError(
        "This animal has feeding history and cannot be removed.",
        409,
      );
    }
  },
});

export const GET = handlers.GET;
export const PUT = handlers.PUT;
export const PATCH = handlers.PATCH;
export const DELETE = handlers.DELETE;
