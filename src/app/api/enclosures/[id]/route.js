import { ApiError, createItemHandlers } from "@/lib/api-server";

const handlers = createItemHandlers("enclosures", {
  beforeDelete: async (supabase, id) => {
    const { count, error } = await supabase
      .from("animals")
      .select("id", { count: "exact", head: true })
      .eq("enclosure_id", id);

    if (error) throw error;
    if (count > 0) {
      throw new ApiError(
        "Move the animals to another enclosure before removing this one.",
        409,
      );
    }
  },
});

export const GET = handlers.GET;
export const PUT = handlers.PUT;
export const PATCH = handlers.PATCH;
export const DELETE = handlers.DELETE;
